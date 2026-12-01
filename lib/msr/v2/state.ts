/**
 * Máquina de estados de operaciones MSR v2.
 *
 * Distingue explícitamente persistencia local, envío, compromiso, finalidad,
 * corroboración y anclaje. Una transición ilegal no se corrige en silencio:
 * lanza `MsrProblem` y el llamador debe conciliar o abrir revisión manual.
 */
import { domainDigest } from "./canonical.ts";
import { MsrProblem } from "./errors.ts";

export const OPERATION_STATES = [
  "RECEIVED",
  "VALIDATING",
  "AUTHORIZED",
  "PERSISTED",
  "SUBMITTED",
  "PROVIDER_PENDING",
  "RECONCILING",
  "COMMITTED",
  "FINALIZED",
  "WITNESSED",
  "ANCHORED",
  "REJECTED",
  "RETRY_WAIT",
  "MANUAL_REVIEW",
  "CANCEL_REQUESTED",
  "CANCELLED",
  "COMPENSATION_REQUIRED",
  "INTEGRITY_HOLD",
] as const;

export type OperationState = (typeof OPERATION_STATES)[number];

export const TRANSITIONS: Record<OperationState, OperationState[]> = {
  RECEIVED: ["VALIDATING", "REJECTED"],
  VALIDATING: ["AUTHORIZED", "REJECTED", "MANUAL_REVIEW"],
  AUTHORIZED: ["PERSISTED", "REJECTED"],
  PERSISTED: ["SUBMITTED", "REJECTED", "CANCELLED"],
  SUBMITTED: ["PROVIDER_PENDING", "RECONCILING", "RETRY_WAIT", "MANUAL_REVIEW"],
  PROVIDER_PENDING: ["COMMITTED", "RECONCILING", "RETRY_WAIT", "MANUAL_REVIEW"],
  RECONCILING: ["COMMITTED", "MANUAL_REVIEW", "COMPENSATION_REQUIRED", "INTEGRITY_HOLD", "RETRY_WAIT"],
  COMMITTED: ["FINALIZED", "COMPENSATION_REQUIRED", "INTEGRITY_HOLD"],
  FINALIZED: ["WITNESSED", "COMPENSATION_REQUIRED", "INTEGRITY_HOLD"],
  WITNESSED: ["ANCHORED", "INTEGRITY_HOLD"],
  ANCHORED: ["INTEGRITY_HOLD"],
  REJECTED: [],
  RETRY_WAIT: ["SUBMITTED", "MANUAL_REVIEW", "CANCELLED"],
  MANUAL_REVIEW: ["RECONCILING", "REJECTED", "CANCELLED", "INTEGRITY_HOLD"],
  CANCEL_REQUESTED: ["CANCELLED", "MANUAL_REVIEW"],
  CANCELLED: [],
  COMPENSATION_REQUIRED: ["RECONCILING", "MANUAL_REVIEW", "INTEGRITY_HOLD"],
  INTEGRITY_HOLD: ["MANUAL_REVIEW"],
};

export const TERMINAL_STATES: OperationState[] = ["ANCHORED", "REJECTED", "CANCELLED"];

export type FinalityLevel =
  | "LOCAL_DURABLE"
  | "PROVIDER_SUBMITTED"
  | "PROVIDER_COMMITTED"
  | "FINALIZED"
  | "WITNESSED"
  | "ANCHORED";

export function finalityForState(state: OperationState): FinalityLevel | null {
  switch (state) {
    case "PERSISTED":
      return "LOCAL_DURABLE";
    case "SUBMITTED":
    case "PROVIDER_PENDING":
      return "PROVIDER_SUBMITTED";
    case "COMMITTED":
      return "PROVIDER_COMMITTED";
    case "FINALIZED":
      return "FINALIZED";
    case "WITNESSED":
      return "WITNESSED";
    case "ANCHORED":
      return "ANCHORED";
    default:
      return null;
  }
}

export function canTransition(from: OperationState, to: OperationState): boolean {
  return TRANSITIONS[from]?.includes(to) ?? false;
}

export interface OperationEvent {
  sequence: number;
  from: OperationState;
  to: OperationState;
  actor: string;
  reason: string;
  evidence: string[];
  policy_version: string;
  at: string;
  previous_event_digest: string | null;
  event_digest: string;
}

export interface OperationRecord {
  operation_id: string;
  tenant_id: string;
  principal_id: string;
  idempotency_key: string;
  idempotency_scope: string;
  request_digest: string;
  operation_type: string;
  policy_version: string;
  trace_id: string;
  state: OperationState;
  finality_level: FinalityLevel | null;
  evidence: string[];
  created_at: string;
  updated_at: string;
  events: OperationEvent[];
}

export interface CreateOperationInput {
  operation_id?: string;
  tenant_id: string;
  principal_id: string;
  idempotency_key: string;
  idempotency_scope?: string;
  request_digest: string;
  operation_type: string;
  policy_version: string;
  trace_id?: string;
  now?: Date;
}

function requireText(value: string, field: string): string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new MsrProblem("INVALID_REQUEST", `${field} es obligatorio.`);
  }
  return value.trim();
}

export function createOperation(input: CreateOperationInput): OperationRecord {
  const at = (input.now ?? new Date()).toISOString();
  if (!/^sha256:[a-f0-9]{64}$/u.test(input.request_digest)) {
    throw new MsrProblem("INVALID_REQUEST", "request_digest debe ser sha256:<64 hex>.");
  }
  const id = requireText(input.operation_id ?? crypto.randomUUID(), "operation_id");
  const base = {
    operation_id: id,
    tenant_id: requireText(input.tenant_id, "tenant_id"),
    principal_id: requireText(input.principal_id, "principal_id"),
    idempotency_key: requireText(input.idempotency_key, "idempotency_key"),
    idempotency_scope: requireText(input.idempotency_scope ?? "default", "idempotency_scope"),
    request_digest: input.request_digest,
    operation_type: requireText(input.operation_type, "operation_type"),
    policy_version: requireText(input.policy_version, "policy_version"),
    trace_id: requireText(input.trace_id ?? crypto.randomUUID(), "trace_id"),
    state: "RECEIVED" as OperationState,
    finality_level: null,
    evidence: [] as string[],
    created_at: at,
    updated_at: at,
    events: [] as OperationEvent[],
  };
  const createdEvent: OperationEvent = {
    sequence: 1,
    from: "RECEIVED",
    to: "RECEIVED",
    actor: base.principal_id,
    reason: "operation.created",
    evidence: [],
    policy_version: base.policy_version,
    at,
    previous_event_digest: null,
    event_digest: "",
  };
  const { event_digest: _ignoredDigest, ...createdBody } = createdEvent;
  void _ignoredDigest;
  createdEvent.event_digest = domainDigest("OPERATION_EVENT", "MSR-OPERATION-EVENT-V2", createdBody);
  return { ...base, events: [createdEvent] };
}

export interface TransitionContext {
  actor: string;
  reason: string;
  evidence?: string[];
  policy_version?: string;
  now?: Date;
}

function evidenceRequired(from: OperationState, to: OperationState): boolean {
  return (
    (from === "RECONCILING" && to === "COMMITTED") ||
    (from === "COMMITTED" && to === "FINALIZED") ||
    (from === "FINALIZED" && to === "WITNESSED") ||
    (from === "WITNESSED" && to === "ANCHORED")
  );
}

export function transitionOperation(
  record: OperationRecord,
  to: OperationState,
  context: TransitionContext,
): OperationRecord {
  const from = record.state;
  if (!OPERATION_STATES.includes(to)) {
    throw new MsrProblem("INVALID_REQUEST", `Estado destino desconocido: ${to}.`);
  }
  if (from === to) {
    throw new MsrProblem("INVALID_REQUEST", "La transición debe cambiar de estado.");
  }
  if (!canTransition(from, to)) {
    throw new MsrProblem("INVALID_REQUEST", `Transición no permitida: ${from} -> ${to}.`);
  }
  const evidence = (context.evidence ?? []).filter((item) => typeof item === "string" && item.trim().length > 0);
  if (evidenceRequired(from, to) && evidence.length === 0) {
    throw new MsrProblem(
      "INVALID_REQUEST",
      `La transición ${from} -> ${to} exige al menos una referencia de evidencia.`,
    );
  }
  if (to === "WITNESSED" && !evidence.some((item) => item.startsWith("witness:"))) {
    throw new MsrProblem("INVALID_REQUEST", "WITNESSED exige una referencia witness:<id>.");
  }
  if (to === "ANCHORED" && !evidence.some((item) => item.startsWith("anchor:"))) {
    throw new MsrProblem("INVALID_REQUEST", "ANCHORED exige una referencia anchor:<id>.");
  }

  const at = (context.now ?? new Date()).toISOString();
  const actor = requireText(context.actor, "actor");
  const reason = requireText(context.reason, "reason");
  const previous = record.events.at(-1);
  const event: OperationEvent = {
    sequence: record.events.length + 1,
    from,
    to,
    actor,
    reason,
    evidence,
    policy_version: context.policy_version ?? record.policy_version,
    at,
    previous_event_digest: previous?.event_digest ?? null,
    event_digest: "",
  };
  const { event_digest: _ignoredDigest, ...eventBody } = event;
  void _ignoredDigest;
  event.event_digest = domainDigest("OPERATION_EVENT", "MSR-OPERATION-EVENT-V2", eventBody);
  return {
    ...record,
    state: to,
    finality_level: finalityForState(to),
    evidence: [...new Set([...record.evidence, ...evidence])],
    updated_at: at,
    events: [...record.events, event],
    ...(context.policy_version ? { policy_version: context.policy_version } : {}),
  };
}

export function verifyOperationEvents(record: OperationRecord): { ok: boolean; problems: string[] } {
  const problems: string[] = [];
  let previous: string | null = null;
  record.events.forEach((event, index) => {
    if (event.sequence !== index + 1) problems.push(`Evento ${index + 1}: sequence inconsistente.`);
    if (event.previous_event_digest !== previous) problems.push(`Evento ${index + 1}: no enlaza con el anterior.`);
    const { event_digest: digest, ...body } = event;
    const expected = domainDigest("OPERATION_EVENT", "MSR-OPERATION-EVENT-V2", body);
    if (expected !== digest) problems.push(`Evento ${index + 1}: digest no corresponde.`);
    previous = digest;
  });
  if (record.events.at(-1)?.to !== record.state) problems.push("El estado del registro no coincide con el último evento.");
  return { ok: problems.length === 0, problems };
}
