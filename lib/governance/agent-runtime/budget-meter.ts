/**
 * In-memory call and estimated-cost meter for one governed run.
 *
 * It is an accounting control, not billing. No payment is made, no provider
 * is contacted and no currency conversion or invoice is produced. Reservations
 * are consumed at gate time even when an injected effect later fails.
 */

import type { AgentCapabilityContract } from "./capability-contract.ts";

export interface BudgetUsage {
  calls: number;
  maxCalls: number;
  spentUsd: number;
  maxUsd: number;
}

export interface BudgetReservation {
  allowed: boolean;
  code: "ok" | "invalid-estimate" | "call-limit" | "cost-limit";
  reason: string;
}

const EPSILON = 1e-9;

export function createBudgetMeter(contract: AgentCapabilityContract) {
  let calls = 0;
  let spentUsd = 0;

  return {
    usage(): BudgetUsage {
      return {
        calls,
        maxCalls: contract.maxCallsPerRun,
        spentUsd,
        maxUsd: contract.maxEstimatedCostUsd,
      };
    },

    reserve(estimatedCostUsd: number): BudgetReservation {
      if (
        typeof estimatedCostUsd !== "number" ||
        !Number.isFinite(estimatedCostUsd) ||
        estimatedCostUsd < 0
      ) {
        return {
          allowed: false,
          code: "invalid-estimate",
          reason: "Estimated cost must be a finite non-negative number.",
        };
      }
      if (calls >= contract.maxCallsPerRun) {
        return {
          allowed: false,
          code: "call-limit",
          reason: `Call limit reached: ${contract.maxCallsPerRun}.`,
        };
      }
      if (spentUsd + estimatedCostUsd > contract.maxEstimatedCostUsd + EPSILON) {
        return {
          allowed: false,
          code: "cost-limit",
          reason: `Estimated cost limit reached: ${contract.maxEstimatedCostUsd} USD.`,
        };
      }
      calls += 1;
      spentUsd += estimatedCostUsd;
      return { allowed: true, code: "ok", reason: "Reservation recorded." };
    },
  };
}

export type BudgetMeter = ReturnType<typeof createBudgetMeter>;
