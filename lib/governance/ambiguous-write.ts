import { createHash } from "node:crypto";

export const AMBIGUOUS_WRITE_SCHEMA = "tamv-ambiguous-write/v1" as const;
const DOMAIN = "TAMV-AMBIGUOUS-WRITE-V1\\0";
const SHA256 = /^[a-f0-9]{64}$/u;
const SAFE_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/u;

export type OperationState = "PENDING" | "IN_PROGRESS" | "RECONCILING" | "COMMITTED" | "REJECTED" | "MANUAL_REVIEW";
export interface OperationIdentity { tenantId: string; operationName: string; idempotencyKey: string; requestDigest: string; }
export interface ExistingOperation extends OperationIdentity { operationId: string; state: OperationState; resultDigest: string | null; version: number; }
export type ReplayDecision =
  | { kind: "NEW_OPERATION" }
  | { kind: "REPLAY_RESULT"; operationId: string; state: "COMMITTED" | "REJECTED"; resultDigest: string | null }
  | { kind: "RECONCILE"; operationId: string; state: "PENDING" | "IN_PROGRESS" | "RECONCILING" | "MANUAL_REVIEW" }
  | { kind: "KEY_REUSE_CONFLICT"; operationId: string };

const transitions: Readonly<Record<OperationState, readonly OperationState[]>> = {
  PENDING: ["IN_PROGRESS", "REJECTED", "MANUAL_REVIEW"],
  IN_PROGRESS: ["COMMITTED", "REJECTED", "RECONCILING", "MANUAL_REVIEW"],
  RECONCILING: ["COMMITTED", "REJECTED", "MANUAL_REVIEW"],
  COMMITTED: [], REJECTED: [], MANUAL_REVIEW: [],
};

function canonical(value: unknown, seen = new Set<object>()): string {
  if (value === null || typeof value === "string" || typeof value === "boolean") {
    const encoded = JSON.stringify(value);
    if (encoded === undefined) throw new TypeError("value is not canonical JSON");
    return encoded;
  }
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new TypeError("non-finite number");
    const encoded = JSON.stringify(value);
    if (encoded === undefined) throw new TypeError("value is not canonical JSON");
    return encoded;
  }
  if (Array.isArray(value)) {
    if (seen.has(value)) throw new TypeError("cyclic JSON value");
    seen.add(value);
    const result = "[" + value.map((item) => canonical(item, seen)).join(",") + "]";
    seen.delete(value);
    return result;
  }
  if (typeof value === "object") {
    const object = value as Record<string, unknown>;
    if (seen.has(object)) throw new TypeError("cyclic JSON value");
    const proto = Object.getPrototypeOf(object);
    if (proto !== Object.prototype && proto !== null) throw new TypeError("plain JSON objects only");
    seen.add(object);
    const result = "{" + Object.keys(object).sort().map((key) => JSON.stringify(key) + ":" + canonical(object[key], seen)).join(",") + "}";
    seen.delete(object);
    return result;
  }
  throw new TypeError("value is not canonical JSON");
}

export function canonicalJson(value: unknown): string { return canonical(value); }
export function digestRequest(value: unknown): string {
  return createHash("sha256").update(DOMAIN, "utf8").update(canonicalJson(value), "utf8").digest("hex");
}
export function validateOperationIdentity(identity: OperationIdentity): void {
  for (const [field, value] of Object.entries({ tenantId: identity.tenantId, operationName: identity.operationName, idempotencyKey: identity.idempotencyKey })) {
    if (typeof value !== "string" || !SAFE_ID.test(value)) throw new TypeError("invalid " + field);
  }
  if (!SHA256.test(identity.requestDigest)) throw new TypeError("invalid requestDigest");
}
export function decideReplay(identity: OperationIdentity, existing: ExistingOperation | null): ReplayDecision {
  validateOperationIdentity(identity);
  if (!existing) return { kind: "NEW_OPERATION" };
  if (existing.tenantId !== identity.tenantId || existing.operationName !== identity.operationName || existing.idempotencyKey !== identity.idempotencyKey) {
    throw new TypeError("existing operation does not match idempotency scope");
  }
  if (!SAFE_ID.test(existing.operationId) || !Number.isSafeInteger(existing.version) || existing.version < 1) {
    throw new TypeError("invalid existing operation record");
  }
  if (existing.state === "COMMITTED" && (typeof existing.resultDigest !== "string" || !SHA256.test(existing.resultDigest))) {
    throw new TypeError("corrupt COMMITTED operation has no valid result digest");
  }
  if (existing.state !== "COMMITTED" && existing.resultDigest !== null) {
    throw new TypeError("non-COMMITTED operation has an unexpected result digest");
  }
  if (existing.requestDigest !== identity.requestDigest) return { kind: "KEY_REUSE_CONFLICT", operationId: existing.operationId };
  if (existing.state === "COMMITTED" || existing.state === "REJECTED") {
    return { kind: "REPLAY_RESULT", operationId: existing.operationId, state: existing.state, resultDigest: existing.resultDigest };
  }
  return { kind: "RECONCILE", operationId: existing.operationId, state: existing.state };
}
export function assertTransition(from: OperationState, to: OperationState): void {
  if (!transitions[from].includes(to)) throw new TypeError("invalid operation transition: " + from + " -> " + to);
}
export function assertCommitEvidence(state: OperationState, resultDigest: string | null): void {
  if (state === "COMMITTED" && (typeof resultDigest !== "string" || !SHA256.test(resultDigest))) throw new TypeError("COMMITTED requires a SHA-256 resultDigest");
  if (state !== "COMMITTED" && resultDigest !== null) throw new TypeError("resultDigest is only allowed for COMMITTED");
}
export function buildOperationEvidence(input: {
  operationId: string; tenantId: string; operationName: string; idempotencyKey: string;
  requestDigest: string; fromState: OperationState | null; toState: OperationState;
  resultDigest: string | null; eventSequence: number; previousEventHash: string | "GENESIS_EVENT";
  observedAt: string; traceId: string; recoveryReason: string | null;
}): { schemaVersion: typeof AMBIGUOUS_WRITE_SCHEMA; eventHash: string } & typeof input {
  for (const value of [input.operationId, input.tenantId, input.operationName, input.idempotencyKey, input.traceId]) if (!SAFE_ID.test(value)) throw new TypeError("invalid evidence identifier");
  if (!SHA256.test(input.requestDigest)) throw new TypeError("invalid requestDigest");
  if (input.resultDigest !== null && !SHA256.test(input.resultDigest)) throw new TypeError("invalid resultDigest");
  if (!Number.isSafeInteger(input.eventSequence) || input.eventSequence < 1) throw new TypeError("invalid eventSequence");
  if (input.previousEventHash !== "GENESIS_EVENT" && !SHA256.test(input.previousEventHash)) throw new TypeError("invalid previousEventHash");
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/u.test(input.observedAt) ||
      !Number.isFinite(Date.parse(input.observedAt)) ||
      new Date(input.observedAt).toISOString() !== input.observedAt) {
    throw new TypeError("observedAt must be canonical UTC milliseconds");
  }
  assertCommitEvidence(input.toState, input.resultDigest);
  if (input.fromState === null) {
    if (input.toState !== "PENDING" || input.eventSequence !== 1 || input.previousEventHash !== "GENESIS_EVENT" || input.resultDigest !== null) {
      throw new TypeError("genesis event must be PENDING version 1");
    }
  } else {
    if (input.eventSequence < 2 || input.previousEventHash === "GENESIS_EVENT") throw new TypeError("non-genesis event requires predecessor");
    assertTransition(input.fromState, input.toState);
  }
  const body = { schemaVersion: AMBIGUOUS_WRITE_SCHEMA, ...input };
  const eventHash = createHash("sha256").update(DOMAIN, "utf8").update(canonicalJson(body), "utf8").digest("hex");
  return { ...body, eventHash };
}
