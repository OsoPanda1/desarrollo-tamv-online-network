import { randomUUID } from "node:crypto";
import { pool } from "@/lib/db";

export type AiBudgetScope = "organization" | "team" | "user";
export type AiBudgetPeriod = "daily" | "monthly";

export interface AiUsageInput {
  actorUserId?: string | null;
  scopeType?: AiBudgetScope;
  scopeId?: string;
  provider: string;
  model: string;
  promptTokens: number;
  completionTokens: number;
}

export interface AiReservation {
  allowed: boolean;
  reservationId?: string;
  estimatedCostUsd?: number;
  code?: "billing_disabled" | "pricing_not_configured" | "budget_not_configured" | "budget_exceeded" | "credit_pool_not_configured" | "credit_pool_exhausted" | "database_unavailable";
}

function rate(raw: string | undefined): number | null {
  if (!raw || raw.trim() === "") return null;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

export function calculateAiCostUsd(promptTokens: number, completionTokens: number): number | null {
  const inputRate = rate(process.env.TAMV_AI_INPUT_USD_PER_MILLION_TOKENS);
  const outputRate = rate(process.env.TAMV_AI_OUTPUT_USD_PER_MILLION_TOKENS);
  if (inputRate === null || outputRate === null) return null;
  if (!Number.isSafeInteger(promptTokens) || promptTokens < 0 ||
      !Number.isSafeInteger(completionTokens) || completionTokens < 0) return null;
  return Number(((promptTokens * inputRate + completionTokens * outputRate) / 1_000_000).toFixed(8));
}

export function isAiBudgetEnforcementEnabled(): boolean {
  return process.env.TAMV_AI_BILLING_ENFORCEMENT === "true";
}

function validTokens(value: number): boolean {
  return Number.isSafeInteger(value) && value >= 0 && value <= 10_000_000;
}

export async function reserveAiUsage(input: AiUsageInput): Promise<AiReservation> {
  if (!isAiBudgetEnforcementEnabled()) return { allowed: true, code: "billing_disabled" };
  if (!validTokens(input.promptTokens) || !validTokens(input.completionTokens)) {
    return { allowed: false, code: "database_unavailable" };
  }
  const estimatedCostUsd = calculateAiCostUsd(input.promptTokens, input.completionTokens);
  const creditsPerUsd = rate(process.env.TAMV_AI_CREDITS_PER_USD);
  if (estimatedCostUsd === null || creditsPerUsd === null || creditsPerUsd <= 0) return { allowed: false, code: "pricing_not_configured" };
  const estimatedCredits = Number((estimatedCostUsd * creditsPerUsd).toFixed(6));

  const scopeType = input.scopeType ?? "organization";
  const scopeId = input.scopeId ?? "tamv";
  const reservationId = randomUUID();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    // Lock active policies in a stable order so concurrent reservations cannot overspend.
    const budgets = await client.query(
      `SELECT id, scope_type, scope_id, period, limit_usd, hard_limit
       FROM public.ai_usage_budgets
       WHERE active = true AND ((scope_type = 'organization' AND scope_id = 'tamv')
         OR (scope_type = 'user' AND scope_id = $1))
       ORDER BY scope_type, period FOR UPDATE`,
      [input.actorUserId ?? ""],
    );
    const orgBudget = budgets.rows.some((row) => row.scope_type === "organization" && row.scope_id === "tamv");
    if (!orgBudget) {
      await client.query("ROLLBACK");
      return { allowed: false, code: "budget_not_configured" };
    }

    for (const budget of budgets.rows) {
      const periodStart = budget.period === "daily"
        ? "date_trunc('day', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC'"
        : "date_trunc('month', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC'";
      const spent = await client.query(
        `SELECT COALESCE(SUM(COALESCE(actual_cost_usd, estimated_cost_usd, 0)), 0)::numeric AS spent
         FROM public.ai_usage_events
         WHERE (($1 = 'user' AND actor_user_id = $2)
           OR ($1 <> 'user' AND scope_type = $1 AND scope_id = $2))
           AND created_at >= ${periodStart}
           AND status IN ('reserved', 'succeeded', 'failed')`,
        [budget.scope_type, budget.scope_id],
      );
      const current = Number(spent.rows[0]?.spent ?? 0);
      const limit = Number(budget.limit_usd);
      if (budget.hard_limit && (!Number.isFinite(current) || current + estimatedCostUsd > limit)) {
        await client.query("ROLLBACK");
        return { allowed: false, code: "budget_exceeded" };
      }
    }

    const creditPool = await client.query(
      `SELECT granted_credits, consumed_credits FROM public.ai_credit_pools
       WHERE scope_type = 'organization' AND scope_id = 'tamv' FOR UPDATE`,
    );
    if (!creditPool.rows[0]) {
      await client.query("ROLLBACK");
      return { allowed: false, code: "credit_pool_not_configured" };
    }
    const availableCredits = Number(creditPool.rows[0].granted_credits) - Number(creditPool.rows[0].consumed_credits);
    if (!Number.isFinite(availableCredits) || availableCredits < estimatedCredits) {
      await client.query("ROLLBACK");
      return { allowed: false, code: "credit_pool_exhausted" };
    }
    await client.query(
      `UPDATE public.ai_credit_pools SET consumed_credits = consumed_credits + $1, updated_at = now()
       WHERE scope_type = 'organization' AND scope_id = 'tamv'`,
      [estimatedCredits],
    );
    await client.query(
      `INSERT INTO public.ai_usage_events
       (id, reservation_id, actor_user_id, scope_type, scope_id, provider, model,
        prompt_tokens, completion_tokens, total_tokens, estimated_cost_usd, estimated_credits, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $8 + $9, $10, $11, 'reserved')`,
      [reservationId, reservationId, input.actorUserId ?? null, scopeType, scopeId,
       input.provider, input.model, input.promptTokens, input.completionTokens, estimatedCostUsd, estimatedCredits],
    );
    await client.query("COMMIT");
    return { allowed: true, reservationId, estimatedCostUsd };
  } catch {
    try { await client.query("ROLLBACK"); } catch { /* connection may already be aborted */ }
    return { allowed: false, code: "database_unavailable" };
  } finally {
    client.release();
  }
}

export async function completeAiUsage(
  reservationId: string | undefined,
  input: AiUsageInput,
  status: "succeeded" | "failed",
): Promise<void> {
  const actualCost = calculateAiCostUsd(input.promptTokens, input.completionTokens);
  if (reservationId) {
    const creditsPerUsd = rate(process.env.TAMV_AI_CREDITS_PER_USD);
    const actualCredits = actualCost === null || creditsPerUsd === null
      ? null
      : Number((actualCost * creditsPerUsd).toFixed(6));
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const reserved = await client.query(
        `SELECT estimated_credits FROM public.ai_usage_events
         WHERE reservation_id = $1 AND status = 'reserved' FOR UPDATE`,
        [reservationId],
      );
      if (!reserved.rows[0]) {
        await client.query("ROLLBACK");
        return;
      }
      if (actualCredits !== null) {
        const delta = actualCredits - Number(reserved.rows[0].estimated_credits ?? 0);
        await client.query(
          `UPDATE public.ai_credit_pools SET consumed_credits = GREATEST(0, consumed_credits + $1), updated_at = now()
           WHERE scope_type = 'organization' AND scope_id = 'tamv'`,
          [delta],
        );
      }
      await client.query(
        `UPDATE public.ai_usage_events
         SET prompt_tokens = $2, completion_tokens = $3, total_tokens = $2 + $3,
             actual_cost_usd = $4, actual_credits = $5, status = $6, completed_at = now()
         WHERE reservation_id = $1 AND status = 'reserved'`,
        [reservationId, input.promptTokens, input.completionTokens, actualCost, actualCredits, status],
      );
      await client.query("COMMIT");
    } catch (error) {
      try { await client.query("ROLLBACK"); } catch { /* preserve original failure */ }
      throw error;
    } finally {
      client.release();
    }
    return;
  }
  const creditsPerUsd = rate(process.env.TAMV_AI_CREDITS_PER_USD);
  const actualCredits = actualCost === null || creditsPerUsd === null || creditsPerUsd <= 0
    ? null
    : Number((actualCost * creditsPerUsd).toFixed(6));
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(
      `INSERT INTO public.ai_usage_events
       (id, actor_user_id, scope_type, scope_id, provider, model, prompt_tokens,
        completion_tokens, total_tokens, actual_cost_usd, actual_credits, status, completed_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $7 + $8, $9, $10, $11, now())`,
      [randomUUID(), input.actorUserId ?? null, input.scopeType ?? "organization",
       input.scopeId ?? "tamv", input.provider, input.model, input.promptTokens,
       input.completionTokens, actualCost, actualCredits, status],
    );
    if (actualCredits !== null) {
      await client.query(
        `UPDATE public.ai_credit_pools SET consumed_credits = consumed_credits + $1, updated_at = now()
         WHERE scope_type = 'organization' AND scope_id = 'tamv'`,
        [actualCredits],
      );
    }
    await client.query("COMMIT");
  } catch (error) {
    try { await client.query("ROLLBACK"); } catch { /* preserve original failure */ }
    throw error;
  } finally {
    client.release();
  }
}

export async function recordAiUsageDenial(input: AiUsageInput, code: string): Promise<void> {
  const estimatedCost = calculateAiCostUsd(input.promptTokens, input.completionTokens);
  const creditsPerUsd = rate(process.env.TAMV_AI_CREDITS_PER_USD);
  const estimatedCredits = estimatedCost === null || creditsPerUsd === null || creditsPerUsd <= 0
    ? null
    : Number((estimatedCost * creditsPerUsd).toFixed(6));
  await pool.query(
    `INSERT INTO public.ai_usage_events
     (id, actor_user_id, scope_type, scope_id, provider, model, prompt_tokens,
      completion_tokens, total_tokens, estimated_cost_usd, estimated_credits, status, denial_code, completed_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $7 + $8, $9, $10, 'denied', $11, now())`,
    [randomUUID(), input.actorUserId ?? null, input.scopeType ?? "organization",
     input.scopeId ?? "tamv", input.provider, input.model, input.promptTokens,
     input.completionTokens, estimatedCost, estimatedCredits, code.slice(0, 100)],
  );
}

export async function getAiUsageSnapshot() {
  const [budgets, totals, recent, creditPool] = await Promise.all([
    pool.query(`SELECT id, scope_type, scope_id, period, limit_usd, hard_limit, active, updated_at
      FROM public.ai_usage_budgets ORDER BY scope_type, scope_id, period`),
    pool.query(`SELECT COUNT(*)::int AS requests,
      COALESCE(SUM(total_tokens) FILTER (WHERE status <> 'denied'), 0)::bigint AS tokens,
      SUM(COALESCE(actual_cost_usd, estimated_cost_usd)) FILTER (WHERE status <> 'denied')::numeric(18,8) AS cost_usd,
      COUNT(*) FILTER (WHERE status = 'denied')::int AS denied
      FROM public.ai_usage_events WHERE created_at >= date_trunc('month', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC'`),
    pool.query(`SELECT id, provider, model, prompt_tokens, completion_tokens,
      total_tokens, actual_cost_usd, estimated_cost_usd, actual_credits, estimated_credits, status, denial_code, created_at
      FROM public.ai_usage_events ORDER BY created_at DESC LIMIT 50`),
    pool.query(`SELECT granted_credits, consumed_credits, updated_at FROM public.ai_credit_pools WHERE scope_type = 'organization' AND scope_id = 'tamv' LIMIT 1`),
  ]);
  return { budgets: budgets.rows, month: totals.rows[0], recent: recent.rows, creditPool: creditPool.rows[0] ?? null };
}
