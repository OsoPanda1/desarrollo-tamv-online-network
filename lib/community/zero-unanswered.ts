/**
 * Planificador de "cero respuestas" — lógica pura.
 *
 * Regla: un hilo sin respuestas que superó el umbral se marca para revisión
 * humana. El planificador NO asigna personas, NO envía notificaciones y NO
 * escribe en la base de datos. Si no hay mentor registrado, la decisión queda
 * como `unassigned`; inventar un nombre o un correo sería peor que declarar el
 * hueco.
 *
 * `slaMinutes` describe el umbral configurado para esta evaluación, no un SLA
 * contractual ni una promesa pública.
 */

export type FederationCode = "F1" | "F2" | "F3" | "F4" | "F5" | "F6" | "F7";

const FEDERATION_PATTERN = /^F[1-7]$/;

export interface ThreadSnapshot {
  id: string;
  federationCode: string;
  createdAt: string;
  replyCount: number;
  assignedMentor: string | null;
  escalatedAt: string | null;
}

export interface EscalationPolicy {
  slaMinutes: number;
  now: string;
  maxEscalations?: number;
}

export type EscalationReason =
  | "zero-replies-past-sla"
  | "already-escalated"
  | "has-replies"
  | "within-sla"
  | "invalid-timestamp"
  | "invalid-reply-count"
  | "invalid-federation";

export interface EscalationDecision {
  threadId: string;
  federationCode: string | null;
  action: "escalate" | "hold";
  reason: EscalationReason;
  ageMinutes: number | null;
  dueAt: string | null;
  assignment: "unassigned" | "mentor";
  mentor: string | null;
  severity: "normal" | "overdue" | null;
}

export interface EscalationPlan {
  generatedAt: string;
  slaMinutes: number;
  evaluated: number;
  escalations: EscalationDecision[];
  holds: EscalationDecision[];
  truncated: number;
  byFederation: Record<string, number>;
}

export class EscalationPolicyError extends Error {
  readonly code: "INVALID_POLICY";

  constructor(message: string) {
    super(`INVALID_POLICY: ${message}`);
    this.name = "EscalationPolicyError";
    this.code = "INVALID_POLICY";
  }
}

function parseTimestamp(value: string | null | undefined): number | null {
  if (typeof value !== "string" || value.trim().length === 0) return null;
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? null : parsed;
}

function hold(
  thread: ThreadSnapshot,
  reason: EscalationReason,
  ageMinutes: number | null,
): EscalationDecision {
  return {
    threadId: thread.id,
    federationCode: FEDERATION_PATTERN.test(thread.federationCode) ? thread.federationCode : null,
    action: "hold",
    reason,
    ageMinutes,
    dueAt: null,
    assignment: thread.assignedMentor?.trim() ? "mentor" : "unassigned",
    mentor: thread.assignedMentor?.trim() ? thread.assignedMentor.trim() : null,
    severity: null,
  };
}

/**
 * Evalúa instantáneas de hilos y devuelve un plan determinista. No modifica
 * las instantáneas.
 */
export function planEscalations(threads: readonly ThreadSnapshot[], policy: EscalationPolicy): EscalationPlan {
  if (!Number.isInteger(policy.slaMinutes) || policy.slaMinutes <= 0) {
    throw new EscalationPolicyError("slaMinutes debe ser un entero positivo.");
  }
  const now = parseTimestamp(policy.now);
  if (now === null) throw new EscalationPolicyError("now debe ser una fecha ISO válida.");

  const maxEscalations = policy.maxEscalations ?? 50;
  if (!Number.isInteger(maxEscalations) || maxEscalations <= 0) {
    throw new EscalationPolicyError("maxEscalations debe ser un entero positivo.");
  }

  const ordered = [...threads].sort((a, b) => a.id.localeCompare(b.id));
  const escalations: EscalationDecision[] = [];
  const holds: EscalationDecision[] = [];

  for (const thread of ordered) {
    if (!FEDERATION_PATTERN.test(thread.federationCode)) {
      holds.push(hold(thread, "invalid-federation", null));
      continue;
    }

    const createdAt = parseTimestamp(thread.createdAt);
    if (createdAt === null) {
      holds.push(hold(thread, "invalid-timestamp", null));
      continue;
    }

    const ageMinutes = Math.floor((now - createdAt) / 60_000);
    if (!Number.isInteger(thread.replyCount) || thread.replyCount < 0) {
      holds.push(hold(thread, "invalid-reply-count", ageMinutes));
      continue;
    }
    if (thread.escalatedAt) {
      holds.push(hold(thread, "already-escalated", ageMinutes));
      continue;
    }
    if (thread.replyCount > 0) {
      holds.push(hold(thread, "has-replies", ageMinutes));
      continue;
    }
    if (ageMinutes < policy.slaMinutes) {
      holds.push(hold(thread, "within-sla", ageMinutes));
      continue;
    }

    const mentor = thread.assignedMentor?.trim() ? thread.assignedMentor.trim() : null;
    const decision: EscalationDecision = {
      threadId: thread.id,
      federationCode: thread.federationCode,
      action: "escalate",
      reason: "zero-replies-past-sla",
      ageMinutes,
      dueAt: new Date(createdAt + policy.slaMinutes * 60_000).toISOString(),
      assignment: mentor ? "mentor" : "unassigned",
      mentor,
      severity: ageMinutes >= policy.slaMinutes * 3 ? "overdue" : "normal",
    };
    escalations.push(decision);
  }

  const kept = escalations.slice(0, maxEscalations);
  const truncated = escalations.length - kept.length;
  const keptByFederation: Record<string, number> = {};
  for (const decision of kept) {
    const code = decision.federationCode ?? "unknown";
    keptByFederation[code] = (keptByFederation[code] ?? 0) + 1;
  }

  return {
    generatedAt: new Date(now).toISOString(),
    slaMinutes: policy.slaMinutes,
    evaluated: threads.length,
    escalations: kept,
    holds,
    truncated,
    byFederation: keptByFederation,
  };
}
