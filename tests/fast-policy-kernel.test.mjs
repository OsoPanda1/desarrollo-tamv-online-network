import assert from "node:assert/strict";
import test from "node:test";

import {
  FAST_GOVERNANCE_SCHEMA,
  FastGovernanceKernel,
} from "../lib/governance/fast-policy-kernel.ts";

const NOW = new Date("2026-12-07T12:00:00.000Z");

function snapshot(rules = [], revision = 1) {
  return {
    schema: FAST_GOVERNANCE_SCHEMA,
    revision,
    issuedAt: NOW.toISOString(),
    expiresAt: new Date(NOW.getTime() + 240_000).toISOString(),
    rules,
  };
}

const request = {
  action: "bookpi.append",
  principalId: "service:isabella",
  tenantId: "tamv",
  resource: "ledger:primary",
  riskScore: 10,
  mfaVerified: true,
};

function rule(overrides = {}) {
  return {
    id: "allow-ledger",
    effect: "ALLOW",
    actions: ["bookpi.append"],
    principals: ["service:isabella"],
    tenants: ["tamv"],
    resources: ["ledger:primary"],
    ...overrides,
  };
}

test("sin snapshot verificado, el kernel deniega por defecto", () => {
  const kernel = new FastGovernanceKernel();
  assert.deepEqual(kernel.decide(request, NOW), {
    allowed: false,
    reason: "SNAPSHOT_UNAVAILABLE",
    revision: null,
    matchedRuleIds: [],
  });
});

test("sin regla ALLOW explícita, aplica default deny", () => {
  const kernel = new FastGovernanceKernel();
  assert.equal(kernel.installSnapshot(snapshot(), NOW).installed, true);
  assert.equal(kernel.decide(request, NOW).reason, "DEFAULT_DENY");
});

test("DENY prevalece aunque también coincida una regla ALLOW", () => {
  const kernel = new FastGovernanceKernel();
  const policy = snapshot([
    rule(),
    rule({ id: "deny-ledger", effect: "DENY", resources: ["*"] }),
  ]);
  assert.equal(kernel.installSnapshot(policy, NOW).installed, true);
  const result = kernel.decide(request, NOW);
  assert.equal(result.allowed, false);
  assert.equal(result.reason, "DENY_RULE_MATCHED");
  assert.deepEqual(result.matchedRuleIds, ["deny-ledger"]);
});

test("permite solo coincidencia explícita y exige MFA cuando se configura", () => {
  const kernel = new FastGovernanceKernel();
  assert.equal(kernel.installSnapshot(snapshot([rule({ requireMfa: true })]), NOW).installed, true);
  assert.equal(kernel.decide(request, NOW).reason, "ALLOW_RULE_MATCHED");
  assert.equal(kernel.decide({ ...request, mfaVerified: false }, NOW).reason, "DEFAULT_DENY");
  assert.equal(kernel.decide({ ...request, resource: "ledger:other" }, NOW).reason, "DEFAULT_DENY");
});

test("rechaza contexto incompleto o riesgo fuera de rango", () => {
  const kernel = new FastGovernanceKernel();
  kernel.installSnapshot(snapshot([rule()]), NOW);
  assert.equal(kernel.decide({ ...request, principalId: "" }, NOW).reason, "INVALID_REQUEST");
  assert.equal(kernel.decide({ ...request, riskScore: 101 }, NOW).reason, "INVALID_REQUEST");
});

test("no acepta snapshots caducados, demasiado antiguos ni con reglas duplicadas", () => {
  const kernel = new FastGovernanceKernel();
  const expired = { ...snapshot([rule()]), expiresAt: new Date(NOW.getTime() - 1).toISOString() };
  assert.equal(kernel.installSnapshot(expired, NOW).reason, "INVALID_SNAPSHOT");
  const duplicate = snapshot([rule(), rule()]);
  assert.equal(kernel.installSnapshot(duplicate, NOW).reason, "INVALID_SNAPSHOT");
  assert.equal(kernel.installSnapshot(snapshot([rule()]), new Date(NOW.getTime() + 301_000)).reason, "INVALID_SNAPSHOT");
});

test("la caducidad posterior a la instalación falla cerrada", () => {
  const kernel = new FastGovernanceKernel();
  kernel.installSnapshot(snapshot([rule()]), NOW);
  const result = kernel.decide(request, new Date(NOW.getTime() + 240_000));
  assert.equal(result.allowed, false);
  assert.equal(result.reason, "SNAPSHOT_EXPIRED");
  assert.equal(result.revision, null);
});

test("la barrera de revocación invalida snapshots antiguos y no retrocede", () => {
  const kernel = new FastGovernanceKernel();
  kernel.installSnapshot(snapshot([rule()], 1), NOW);
  assert.equal(kernel.advanceRevocationFence(2), true);
  assert.equal(kernel.decide(request, NOW).reason, "SNAPSHOT_UNAVAILABLE");
  assert.equal(kernel.installSnapshot(snapshot([rule()], 1), NOW).reason, "REVISION_ROLLBACK");
  assert.equal(kernel.advanceRevocationFence(1), false);
  assert.equal(kernel.installSnapshot(snapshot([rule()], 2), NOW).installed, true);
});

test("no permite alterar el snapshot instalado a través del objeto original", () => {
  const kernel = new FastGovernanceKernel();
  const policy = snapshot([rule()]);
  kernel.installSnapshot(policy, NOW);
  policy.rules[0].effect = "DENY";
  assert.equal(kernel.decide(request, NOW).reason, "ALLOW_RULE_MATCHED");
});

test("una revisión idéntica es idempotente y una revisión con contenido distinto se rechaza", () => {
  const kernel = new FastGovernanceKernel();
  assert.equal(kernel.installSnapshot(snapshot([rule()], 7), NOW).installed, true);
  assert.equal(kernel.installSnapshot(snapshot([rule()], 7), NOW).installed, true);
  assert.equal(kernel.installSnapshot(snapshot([rule({ id: "changed" })], 7), NOW).reason, "REVISION_CONFLICT");
  assert.equal(kernel.installSnapshot(snapshot([rule()], 6), NOW).reason, "REVISION_ROLLBACK");
});

test("conserva la barrera de revisión incluso después de expirar el snapshot", () => {
  const kernel = new FastGovernanceKernel();
  kernel.installSnapshot(snapshot([rule()], 9), NOW);
  kernel.decide(request, new Date(NOW.getTime() + 240_000));
  const refreshedSameRevision = {
    ...snapshot([rule()], 9),
    issuedAt: new Date(NOW.getTime() + 240_000).toISOString(),
    expiresAt: new Date(NOW.getTime() + 480_000).toISOString(),
  };
  assert.equal(kernel.installSnapshot(refreshedSameRevision, new Date(NOW.getTime() + 240_000)).reason, "REVISION_CONFLICT");
});

test("renueva el lease del snapshot instalado sin aceptar contenido nuevo en la misma revisión", () => {
  const kernel = new FastGovernanceKernel();
  assert.equal(kernel.installSnapshot(snapshot([rule()], 9), NOW).installed, true);
  const later = new Date(NOW.getTime() + 240_000);
  assert.equal(kernel.decide(request, later).reason, "SNAPSHOT_EXPIRED");
  const renewed = kernel.renewSnapshot(later);
  assert.equal(renewed.installed, true);
  assert.equal(kernel.decide(request, later).reason, "ALLOW_RULE_MATCHED");
  // Renewal does not weaken the same-revision equivocation fence for external installs.
  const changedSameRevision = {
    ...snapshot([rule({ id: "changed" })], 9),
    issuedAt: later.toISOString(),
    expiresAt: new Date(later.getTime() + 240_000).toISOString(),
  };
  assert.equal(kernel.installSnapshot(changedSameRevision, later).reason, "REVISION_CONFLICT");
});
