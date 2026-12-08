import assert from "node:assert/strict";
import test from "node:test";
import { generateKeyPairSync } from "node:crypto";

import {
  createIsabellaGovernanceGate,
  LATAMV_POLICY_PURPOSE,
  LATAMV_SIGNED_POLICY_SCHEMA,
} from "../lib/governance/isabella-policy-gate.ts";
import { HEPTAFEDERATED_POLICY_SCHEMA } from "../lib/governance/heptafederated-policy-adapter.ts";
import { signMsrValue } from "../lib/msr/v2/crypto.ts";
import { handleIsabellaRequest } from "../lib/isabella/api.ts";

const NOW = new Date("2026-12-07T12:00:00.000Z");
const CAPABILITY = {
  federation: "cognition",
  surface: "network",
  action: "simulate",
  principalId: "service:tamv-isabella-api",
  tenantId: "tamv",
  resourceId: "service:latido-g:toy-run",
  riskScore: 25,
  mfaVerified: false,
};

function signedEnv(rules, revision = 1, mutateEnvelope = (value) => value, ttlMs = 240_000) {
  const policy = {
    schema: HEPTAFEDERATED_POLICY_SCHEMA,
    revision,
    issuedAt: new Date(NOW.getTime() - 1_000).toISOString(),
    expiresAt: new Date(NOW.getTime() + ttlMs).toISOString(),
    rules,
  };
  const signers = ["governance-a", "governance-b"].map((key_id) => {
    const pair = generateKeyPairSync("ed25519");
    return {
      key_id,
      privateKeyPem: pair.privateKey.export({ type: "pkcs8", format: "pem" }).toString(),
      publicKeyPem: pair.publicKey.export({ type: "spki", format: "pem" }).toString(),
    };
  });
  const signatures = signers.map((signer) => ({
    scheme: "Ed25519",
    key_id: signer.key_id,
    context: LATAMV_POLICY_PURPOSE,
    signature: signMsrValue(LATAMV_POLICY_PURPOSE, policy.schema, policy, signer.privateKeyPem),
  }));
  const envelope = mutateEnvelope({
    schema: LATAMV_SIGNED_POLICY_SCHEMA,
    policy,
    signatures,
  });
  return {
    TAMV_TENANT_ID: "tamv",
    LATAMV_GOVERNANCE_POLICY_JSON: JSON.stringify(envelope),
    LATAMV_GOVERNANCE_KEY_MANIFEST_JSON: JSON.stringify({
      keys: signers.map((signer, index) => ({
        key_id: signer.key_id,
        algorithm: "Ed25519",
        public_key: signer.publicKeyPem,
        federation: index === 0 ? "governance" : "identity",
        status: "active",
      })),
    }),
  };
}

const allowToy = {
  id: "allow-toy-run",
  federation: "cognition",
  surface: "network",
  effect: "ALLOW",
  actions: ["simulate"],
  principals: ["service:tamv-isabella-api"],
  tenants: ["tamv"],
  resources: ["service:latido-g:toy-run"],
  maxRiskScore: 50,
};

test("signed policy requires a valid two-key Ed25519 quorum and permits an explicit capability", () => {
  const gate = createIsabellaGovernanceGate();
  const result = gate(CAPABILITY, signedEnv([allowToy]), NOW);
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.allowed, true);
    assert.equal(result.revision, 1);
    assert.deepEqual(result.matchedRuleIds, ["allow-toy-run"]);
  }
});

test("default deny rejects capabilities with no matching ALLOW", () => {
  const gate = createIsabellaGovernanceGate();
  const result = gate(CAPABILITY, signedEnv([]), NOW);
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.status, 403);
    assert.equal(result.code, "LATAMV_GOVERNANCE_DENIED");
    assert.equal(result.reason, "DEFAULT_DENY");
  }
});

test("DENY overrides ALLOW regardless of rule order", () => {
  const gate = createIsabellaGovernanceGate();
  const deny = { ...allowToy, id: "deny-toy-run", effect: "DENY" };
  const result = gate(CAPABILITY, signedEnv([deny, allowToy]), NOW);
  assert.equal(result.ok, false);
  if (!result.ok) assert.equal(result.reason, "DENY_RULE_MATCHED");
});

test("modified policy payload is rejected when its signatures no longer match", () => {
  const gate = createIsabellaGovernanceGate();
  const env = signedEnv([allowToy], 1, (envelope) => ({
    ...envelope,
    policy: { ...envelope.policy, rules: [] },
  }));
  const result = gate(CAPABILITY, env, NOW);
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.status, 503);
    assert.equal(result.code, "LATAMV_GOVERNANCE_POLICY_SIGNATURE_INVALID");
  }
});

test("missing policy configuration fails closed before calling LATIDO-G", async () => {
  const token = "t".repeat(40);
  const response = await handleIsabellaRequest(
    new Request("http://tamv.internal/api/v1/isabella/latido/status", {
      headers: { Authorization: `Bearer ${token}` },
    }),
    ["latido", "status"],
    { env: { TAMV_INTERNAL_API_TOKEN: token } },
  );
  assert.equal(response.status, 503);
  assert.equal((await response.json()).error, "LATAMV_GOVERNANCE_NOT_CONFIGURED_OR_INVALID");
});

test("verified signed policy renews its runtime lease while the signature is valid and fails closed after signature expiry", () => {
  const gate = createIsabellaGovernanceGate();
  const env = signedEnv([allowToy], 1, (value) => value, 60 * 60 * 1_000);
  const first = gate(CAPABILITY, env, NOW);
  assert.equal(first.ok, true);
  // The runtime lease is capped at MAX_SNAPSHOT_AGE_MS (5 min); inside it the policy still allows.
  const withinLease = gate(CAPABILITY, env, new Date(NOW.getTime() + 60_000));
  assert.equal(withinLease.ok, true);
  // Past the runtime lease, a still-valid signature renews the lease instead of re-installing a revision.
  const afterLease = gate(CAPABILITY, env, new Date(NOW.getTime() + 301_000));
  assert.equal(afterLease.ok, true);
  // Once the signed policy itself expires, the gate fails closed.
  const afterSignatureExpiry = gate(CAPABILITY, env, new Date(NOW.getTime() + 3_601_000));
  assert.equal(afterSignatureExpiry.ok, false);
  if (!afterSignatureExpiry.ok) assert.equal(afterSignatureExpiry.status, 503);
});
