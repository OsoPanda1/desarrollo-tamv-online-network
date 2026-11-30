import test from "node:test";
import assert from "node:assert/strict";
import { assertCommitEvidence, assertTransition, buildOperationEvidence, canonicalJson, decideReplay, digestRequest } from "../lib/governance/ambiguous-write.ts";

const identity = { tenantId: "tenant-demo", operationName: "governance.record", idempotencyKey: "idem-r1-001", requestDigest: digestRequest({ action: "record", value: 7 }) };
const existing = (overrides = {}) => ({ ...identity, operationId: "op-demo-001", state: "COMMITTED", resultDigest: "a".repeat(64), version: 2, ...overrides });

test("canonical JSON sorts object keys and request digest is stable", () => {
  assert.equal(canonicalJson({ b: 2, a: 1 }), '{"a":1,"b":2}');
  assert.equal(digestRequest({ b: 2, a: 1 }), digestRequest({ a: 1, b: 2 }));
  assert.notEqual(digestRequest({ a: 1, b: 2 }), digestRequest({ a: 1, b: 3 }));
});
test("R1: committed write with lost acknowledgement replays the original result", () => {
  assert.deepEqual(decideReplay(identity, existing()), { kind: "REPLAY_RESULT", operationId: "op-demo-001", state: "COMMITTED", resultDigest: "a".repeat(64) });
});
test("R2: uncertain write reconciles rather than blindly retrying", () => {
  assert.deepEqual(decideReplay(identity, existing({ state: "RECONCILING", resultDigest: null })), { kind: "RECONCILE", operationId: "op-demo-001", state: "RECONCILING" });
});
test("same idempotency key with changed request digest conflicts", () => {
  const changed = { ...identity, requestDigest: digestRequest({ action: "record", value: 8 }) };
  assert.deepEqual(decideReplay(changed, existing()), { kind: "KEY_REUSE_CONFLICT", operationId: "op-demo-001" });
});
test("a missing operation may start a new logical mutation", () => assert.deepEqual(decideReplay(identity, null), { kind: "NEW_OPERATION" }));
test("terminal operations cannot transition and COMMITTED requires result evidence", () => {
  assert.throws(() => assertTransition("COMMITTED", "IN_PROGRESS"), /invalid operation transition/);
  assert.throws(() => assertCommitEvidence("COMMITTED", null), /requires a SHA-256 resultDigest/);
  assert.throws(() => assertCommitEvidence("REJECTED", "a".repeat(64)), /only allowed for COMMITTED/);
});
test("evidence binds transition, predecessor hash and result digest", () => {
  const event = buildOperationEvidence({ operationId: "op-demo-001", tenantId: "tenant-demo", operationName: "governance.record", idempotencyKey: "idem-r1-001", requestDigest: identity.requestDigest, fromState: "IN_PROGRESS", toState: "COMMITTED", resultDigest: "b".repeat(64), eventSequence: 2, previousEventHash: "a".repeat(64), observedAt: "2026-11-30T12:00:00.000Z", traceId: "trace-demo-001", recoveryReason: "client-acknowledgement-lost" });
  assert.match(event.eventHash, /^[a-f0-9]{64}$/u);
  assert.equal(event.schemaVersion, "tamv-ambiguous-write/v1");
  assert.throws(() => buildOperationEvidence({ operationId: "op-demo-001", tenantId: "tenant-demo", operationName: "governance.record", idempotencyKey: "idem-r1-001", requestDigest: identity.requestDigest, fromState: "COMMITTED", toState: "IN_PROGRESS", resultDigest: null, eventSequence: 3, previousEventHash: event.eventHash, observedAt: "2026-11-30T12:00:00.000Z", traceId: "trace-demo-002", recoveryReason: null }), /invalid operation transition/);
});
