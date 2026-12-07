import assert from "node:assert/strict";
import test from "node:test";

import {
  HEPTAFEDERATED_POLICY_SCHEMA,
  HeptafederatedPolicyAdapter,
} from "../lib/governance/heptafederated-policy-adapter.ts";

const NOW = new Date("2026-12-07T12:00:00.000Z");
const policy = (rules, revision = 1) => ({
  schema: HEPTAFEDERATED_POLICY_SCHEMA,
  revision,
  issuedAt: NOW.toISOString(),
  expiresAt: new Date(NOW.getTime() + 240_000).toISOString(),
  rules,
});
const rule = (overrides = {}) => ({
  id: "allow-mcp-tool",
  federation: "governance",
  surface: "mcp",
  effect: "ALLOW",
  actions: ["invoke"],
  principals: ["service:isabella"],
  tenants: ["tamv"],
  resources: ["mcp:tamv:bookpi-readonly"],
  requireMfa: true,
  maxRiskScore: 20,
  ...overrides,
});
const request = {
  federation: "governance",
  surface: "mcp",
  action: "invoke",
  resourceId: "mcp:tamv:bookpi-readonly",
  principalId: "service:isabella",
  tenantId: "tamv",
  riskScore: 10,
  mfaVerified: true,
};

test("permite una capacidad explícita solo en la federación/superficie/recurso autorizados", () => {
  const adapter = new HeptafederatedPolicyAdapter();
  assert.equal(adapter.installPolicy(policy([rule()]), NOW).installed, true);
  assert.equal(adapter.decide(request, NOW).reason, "ALLOW_RULE_MATCHED");
  assert.equal(adapter.decide({ ...request, surface: "network" }, NOW).reason, "DEFAULT_DENY");
  assert.equal(adapter.decide({ ...request, resourceId: "mcp:tamv:admin" }, NOW).reason, "DEFAULT_DENY");
});

test("DENY prevalece sobre ALLOW en una misma capacidad", () => {
  const adapter = new HeptafederatedPolicyAdapter();
  assert.equal(adapter.installPolicy(policy([
    rule(),
    rule({ id: "deny-all-mcp", effect: "DENY", resources: ["*"] }),
  ]), NOW).installed, true);
  assert.equal(adapter.decide(request, NOW).reason, "DENY_RULE_MATCHED");
});

test("exige MFA y umbral de riesgo cuando la política lo establece", () => {
  const adapter = new HeptafederatedPolicyAdapter();
  adapter.installPolicy(policy([rule()]), NOW);
  assert.equal(adapter.decide({ ...request, mfaVerified: false }, NOW).reason, "DEFAULT_DENY");
  assert.equal(adapter.decide({ ...request, riskScore: 21 }, NOW).reason, "DEFAULT_DENY");
});

test("rechaza comodines de acción para impedir expansión transversal de privilegios", () => {
  const adapter = new HeptafederatedPolicyAdapter();
  assert.equal(adapter.installPolicy(policy([rule({ actions: ["*"] })]), NOW).reason, "INVALID_SNAPSHOT");
});

test("rechaza federaciones desconocidas, reglas duplicadas y contextos malformados", () => {
  const adapter = new HeptafederatedPolicyAdapter();
  assert.equal(adapter.installPolicy(policy([rule({ federation: "unknown" })]), NOW).reason, "INVALID_SNAPSHOT");
  assert.equal(adapter.installPolicy(policy([rule(), rule()]), NOW).reason, "INVALID_SNAPSHOT");
  assert.equal(adapter.decide({ ...request, federation: "unknown" }, NOW).reason, "INVALID_REQUEST");
  assert.equal(adapter.decide({ ...request, resourceId: "" }, NOW).reason, "INVALID_REQUEST");
});

test("la revocación de revisión impide reutilizar políticas antiguas", () => {
  const adapter = new HeptafederatedPolicyAdapter();
  adapter.installPolicy(policy([rule()], 1), NOW);
  adapter.revokeBefore(2);
  assert.equal(adapter.decide(request, NOW).reason, "SNAPSHOT_UNAVAILABLE");
  assert.equal(adapter.installPolicy(policy([rule()], 1), NOW).reason, "REVISION_ROLLBACK");
});

test("network y filesystem requieren permisos explícitos independientes de MCP", () => {
  const adapter = new HeptafederatedPolicyAdapter();
  const networkRule = rule({
    id: "allow-network-egress",
    federation: "territory",
    surface: "network",
    actions: ["connect"],
    resources: ["egress:api.tamv.online:443"],
    requireMfa: false,
  });
  const filesystemRule = rule({
    id: "allow-readonly-vault",
    federation: "vault",
    surface: "filesystem",
    actions: ["read"],
    resources: ["mount:vault:readonly"],
    requireMfa: false,
  });
  assert.equal(adapter.installPolicy(policy([networkRule, filesystemRule]), NOW).installed, true);
  assert.equal(adapter.decide({
    ...request,
    federation: "territory",
    surface: "network",
    action: "connect",
    resourceId: "egress:api.tamv.online:443",
  }, NOW).reason, "ALLOW_RULE_MATCHED");
  assert.equal(adapter.decide({
    ...request,
    federation: "vault",
    surface: "filesystem",
    action: "read",
    resourceId: "mount:vault:readonly",
  }, NOW).reason, "ALLOW_RULE_MATCHED");
  assert.equal(adapter.decide({
    ...request,
    federation: "vault",
    surface: "filesystem",
    action: "write",
    resourceId: "mount:vault:readonly",
  }, NOW).reason, "DEFAULT_DENY");
});
