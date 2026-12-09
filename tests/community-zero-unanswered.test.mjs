import assert from "node:assert/strict";
import test from "node:test";

import { EscalationPolicyError, planEscalations } from "../lib/community/zero-unanswered.ts";

const NOW = "2026-12-09T12:00:00.000Z";
const NOW_MS = Date.parse(NOW);
const SLA = 120;

function minutesAgo(minutes) {
  return new Date(NOW_MS - minutes * 60_000).toISOString();
}

function thread(overrides = {}) {
  return {
    id: "t1",
    federationCode: "F7",
    createdAt: minutesAgo(180),
    replyCount: 0,
    assignedMentor: null,
    escalatedAt: null,
    ...overrides,
  };
}

function plan(threads, policy = {}) {
  return planEscalations(threads, { slaMinutes: SLA, now: NOW, ...policy });
}

test("un hilo sin respuestas que superó el umbral se marca para revisión humana", () => {
  const result = plan([thread()]);
  assert.equal(result.evaluated, 1);
  assert.equal(result.holds.length, 0);
  assert.equal(result.escalations.length, 1);

  const decision = result.escalations[0];
  assert.equal(decision.threadId, "t1");
  assert.equal(decision.action, "escalate");
  assert.equal(decision.reason, "zero-replies-past-sla");
  assert.equal(decision.federationCode, "F7");
  assert.equal(decision.ageMinutes, 180);
  assert.equal(decision.assignment, "unassigned");
  assert.equal(decision.mentor, null);
  assert.equal(decision.severity, "normal");
  assert.equal(decision.dueAt, new Date(Date.parse(thread().createdAt) + SLA * 60_000).toISOString());
  assert.deepEqual(result.byFederation, { F7: 1 });
});

test("el umbral exacto ya escala y un minuto menos no", () => {
  assert.equal(plan([thread({ createdAt: minutesAgo(SLA) })]).escalations.length, 1);
  assert.equal(plan([thread({ createdAt: minutesAgo(SLA - 1) })]).escalations.length, 0);
  assert.equal(plan([thread({ createdAt: minutesAgo(SLA - 1) })]).holds[0].reason, "within-sla");
});

test("un hilo con respuestas no se escala", () => {
  const decision = plan([thread({ replyCount: 2 })]).holds[0];
  assert.equal(decision.reason, "has-replies");
  assert.equal(decision.action, "hold");
});

test("un hilo ya escalado no se vuelve a escalar", () => {
  const decision = plan([thread({ escalatedAt: minutesAgo(30) })]).holds[0];
  assert.equal(decision.reason, "already-escalated");
  assert.equal(plan([thread({ escalatedAt: minutesAgo(30) })]).escalations.length, 0);
});

test("una federación inválida no se inventa: se retiene con código nulo", () => {
  const decision = plan([thread({ federationCode: "F9" })]).holds[0];
  assert.equal(decision.reason, "invalid-federation");
  assert.equal(decision.federationCode, null);
});

test("una fecha inválida se retiene y no produce una edad falsa", () => {
  const decision = plan([thread({ createdAt: "no-es-fecha" })]).holds[0];
  assert.equal(decision.reason, "invalid-timestamp");
  assert.equal(decision.ageMinutes, null);
  assert.equal(decision.dueAt, null);
});

test("un conteo de respuestas inválido se retiene sin escalar", () => {
  const decision = plan([thread({ replyCount: -1 })]).holds[0];
  assert.equal(decision.reason, "invalid-reply-count");
});

test("un mentor registrado se conserva; su ausencia se declara como unassigned", () => {
  const withMentor = plan([thread({ assignedMentor: "  ada  " })]).escalations[0];
  assert.equal(withMentor.assignment, "mentor");
  assert.equal(withMentor.mentor, "ada");

  const withoutMentor = plan([thread({ assignedMentor: "   " })]).escalations[0];
  assert.equal(withoutMentor.assignment, "unassigned");
  assert.equal(withoutMentor.mentor, null);
});

test("tres veces el umbral se marca como vencido", () => {
  const decision = plan([thread({ createdAt: minutesAgo(SLA * 3) })]).escalations[0];
  assert.equal(decision.severity, "overdue");
  assert.equal(decision.ageMinutes, SLA * 3);
});

test("el plan es determinista y ordena por identificador", () => {
  const result = plan([
    thread({ id: "zeta" }),
    thread({ id: "alfa" }),
    thread({ id: "beta", replyCount: 1 }),
  ]);
  assert.deepEqual(result.escalations.map((decision) => decision.threadId), ["alfa", "zeta"]);
  assert.deepEqual(result.holds.map((decision) => decision.threadId), ["beta"]);
});

test("el límite de escalaciones reporta truncamiento y cuenta sólo las conservadas", () => {
  const result = plan(
    [thread({ id: "a" }), thread({ id: "b", federationCode: "F3" }), thread({ id: "c", federationCode: "F3" })],
    { maxEscalations: 2 },
  );
  assert.equal(result.escalations.length, 2);
  assert.equal(result.truncated, 1);
  assert.deepEqual(result.byFederation, { F3: 1, F7: 1 });
  assert.equal(result.evaluated, 3);
});

test("una política inválida falla cerrado", () => {
  for (const policy of [
    { slaMinutes: 0, now: NOW },
    { slaMinutes: 1.5, now: NOW },
    { slaMinutes: SLA, now: "ayer" },
    { slaMinutes: SLA, now: NOW, maxEscalations: 0 },
  ]) {
    assert.throws(
      () => planEscalations([], policy),
      (error) => error instanceof EscalationPolicyError && error.code === "INVALID_POLICY",
    );
  }
});

test("una lista vacía produce un plan vacío sin lanzar", () => {
  const result = plan([]);
  assert.equal(result.evaluated, 0);
  assert.deepEqual(result.escalations, []);
  assert.deepEqual(result.holds, []);
  assert.deepEqual(result.byFederation, {});
});
