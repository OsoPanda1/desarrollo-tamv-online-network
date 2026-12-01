import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import test from "node:test";

import {
  CHECKPOINT_VERSION,
  MSR_CANONICALIZATION,
  MSR_DOMAIN,
  POLICY_PURPOSE,
  RECEIPT_PURPOSE,
  RECEIPT_VERSION,
  domainDigest,
  merkleProof,
  merkleRoot,
  sealPolicy,
  sealReceipt,
  signCheckpoint,
  verifyReceipt,
  scanReceiptPrivacy,
} from "../lib/msr/v2/index.ts";

const NOW = new Date("2026-11-30T12:00:00.000Z");
const CHECKPOINT_TIME = new Date(NOW.getTime() - 30_000).toISOString();
const CHAIN_ID = `sha256:${"c".repeat(64)}`;
const REQUEST_DIGEST = domainDigest("REQUEST", "MSR-OPERATION-V2", { operation: "REGISTER_RECORD" });

function keypair() {
  const { publicKey, privateKey } = generateKeyPairSync("ed25519");
  return {
    public: publicKey.export({ type: "spki", format: "pem" }).toString(),
    private: privateKey.export({ type: "pkcs8", format: "pem" }).toString(),
  };
}

const issuer = keypair();
const checkpointSigner = keypair();
const policySigner = keypair();

const keys = {
  keys: [
    { key_id: "issuer-1", algorithm: "Ed25519", public_key: issuer.public, status: "active" },
    { key_id: "checkpoint-1", algorithm: "Ed25519", public_key: checkpointSigner.public, status: "active" },
    { key_id: "policy-1", algorithm: "Ed25519", public_key: policySigner.public, status: "active" },
  ],
};

const leaves = [
  { event_id: "evt-1", operation_id: "op-1", sequence: 1, request_digest: REQUEST_DIGEST },
  { event_id: "evt-2", operation_id: "op-2", sequence: 2, request_digest: REQUEST_DIGEST },
  { event_id: "evt-3", operation_id: "op-3", sequence: 3, request_digest: REQUEST_DIGEST },
];
const root = merkleRoot(leaves);
const proof = merkleProof(leaves, 0);

function policyDraft(overrides = {}) {
  return {
    policy_id: "MSR-POLICY-OPERATIONS",
    version: "2.0.0",
    status: "ACTIVE",
    effective_at: "2026-01-01T00:00:00.000Z",
    expires_at: null,
    decision_class: "D0",
    scope: { tenants: ["*"], operation_types: ["*"] },
    requires: { required_finality: "FINALIZED", max_checkpoint_age_seconds: 3600 },
    default_action: "ALLOW",
    rules: [],
    canonicalization: MSR_CANONICALIZATION,
    ...overrides,
  };
}

const policy = sealPolicy(policyDraft(), { key_id: "policy-1", private_key: policySigner.private });

const checkpoint = signCheckpoint(
  {
    checkpoint_version: CHECKPOINT_VERSION,
    checkpoint_id: "cp-1",
    chain_id: CHAIN_ID,
    partition_id: "p1",
    sequence_from: 1,
    sequence_to: leaves.length,
    merkle_root: root,
    issued_at: CHECKPOINT_TIME,
    key_id: "checkpoint-1",
    scheme: "Ed25519",
  },
  checkpointSigner.private,
);

function receiptDraft(targetPolicy = policy, overrides = {}) {
  return {
    receipt_version: RECEIPT_VERSION,
    receipt_id: "receipt-1",
    operation_id: "op-1",
    tenant_reference: "tenant-opaque-1",
    principal_reference: "principal-opaque-1",
    operation_type: "REGISTER_RECORD",
    request_digest: REQUEST_DIGEST,
    canonicalization: MSR_CANONICALIZATION,
    domain_separator: MSR_DOMAIN,
    policy: {
      policy_id: targetPolicy.policy_id,
      policy_version: targetPolicy.version,
      policy_digest: targetPolicy.content_digest,
    },
    state: "FINALIZED",
    finality_level: "FINALIZED",
    chain_id: CHAIN_ID,
    event_root: root,
    checkpoint: {
      checkpoint_id: checkpoint.checkpoint_id,
      partition_id: checkpoint.partition_id,
      sequence_from: checkpoint.sequence_from,
      sequence_to: checkpoint.sequence_to,
      merkle_root: checkpoint.merkle_root,
      issued_at: checkpoint.issued_at,
    },
    issued_at: NOW.toISOString(),
    expires_at: null,
    verification: {
      public_verification: true,
      proof_url: "/api/v2/msr/proofs/evt-1",
      checkpoint_url: "/api/v2/msr/checkpoints/cp-1",
    },
    ...overrides,
  };
}

const valid = sealReceipt(receiptDraft(), { key_id: "issuer-1", private_key: issuer.private });

function verify(receipt = valid, options = {}) {
  return verifyReceipt(receipt, {
    keys,
    now: NOW,
    proof,
    checkpoint,
    policy,
    acceptance: { expected_chain_id: CHAIN_ID },
    ...options,
  });
}

test("un recibo completo y consistente verifica como VALID", () => {
  const report = verify();
  assert.equal(report.result, "VALID", JSON.stringify(report.failures));
  assert.equal(report.verifier_version, "1.0.0");
  assert.equal(report.canonicalization, MSR_CANONICALIZATION);
  assert.equal(report.checks.find((check) => check.check_id === "MERKLE_PROOF_VALID")?.result, "PASS");
  assert.equal(report.checks.find((check) => check.check_id === "POLICY_ACCEPTANCE_VALID")?.result, "PASS");
});

test("alterar el cuerpo del recibo rompe digest y firma", () => {
  const tampered = { ...valid, operation_type: "UPDATE_RECORD" };
  const report = verify(tampered);
  assert.equal(report.result, "INVALID");
  assert.ok(report.failures.includes("RECEIPT_DIGEST_MISMATCH"));
  assert.ok(report.failures.includes("SIGNATURE_SET_INVALID"));
});

test("alterar la prueba Merkle no produce una raíz válida", () => {
  const tamperedProof = { ...proof, leaf: { ...proof.leaf, sequence: 99 } };
  const report = verify(valid, { proof: tamperedProof });
  assert.equal(report.result, "INVALID");
  assert.ok(report.failures.includes("MERKLE_PROOF_INVALID"));
});

test("falta de prueba o de checkpoint se rechaza", () => {
  assert.ok(verify(valid, { proof: undefined }).failures.includes("MERKLE_PROOF_MISSING"));
  assert.ok(verify(valid, { checkpoint: undefined }).failures.includes("CHECKPOINT_MISSING"));
});

test("una clave revocada no se acepta", () => {
  const revoked = {
    keys: keys.keys.map((key) => key.key_id === "issuer-1" ? { ...key, status: "revoked" } : key),
  };
  const report = verify(valid, { keys: revoked });
  assert.equal(report.result, "KEY_REVOKED");
});

test("un checkpoint antiguo se declara CHECKPOINT_STALE", () => {
  const report = verify(valid, { acceptance: { expected_chain_id: CHAIN_ID, max_checkpoint_age_seconds: 1 } });
  assert.equal(report.result, "CHECKPOINT_STALE");
  assert.ok(report.failures.includes("CHECKPOINT_STALE"));
});

test("un algoritmo declarado pero no implementado invalida el conjunto requerido", () => {
  const hybrid = {
    ...valid,
    signature_set: [
      ...valid.signature_set,
      { scheme: "ML-DSA-65", key_id: "pq-1", context: RECEIPT_PURPOSE, signature: "AA" },
    ],
  };
  const report = verify(hybrid);
  assert.equal(report.result, "UNSUPPORTED_ALGORITHM");
  assert.ok(report.failures.includes("UNSUPPORTED_ALGORITHM"));
});

test("un recibo caducado se declara EXPIRED", () => {
  const expired = sealReceipt(
    receiptDraft(policy, { expires_at: new Date(NOW.getTime() - 1_000).toISOString() }),
    { key_id: "issuer-1", private_key: issuer.private },
  );
  assert.equal(verify(expired).result, "EXPIRED");
});

test("una política sustituida se declara POLICY_SUPERSEDED", () => {
  const superseded = sealPolicy(policyDraft({ status: "SUPERSEDED" }), {
    key_id: "policy-1",
    private_key: policySigner.private,
  });
  const receipt = sealReceipt(receiptDraft(superseded), {
    key_id: "issuer-1",
    private_key: issuer.private,
  });
  const report = verify(receipt, { policy: superseded });
  assert.equal(report.result, "POLICY_SUPERSEDED");
});

test("la política debe coincidir con la referencia del recibo", () => {
  const other = sealPolicy(policyDraft({ policy_id: "MSR-POLICY-OTHER" }), {
    key_id: "policy-1",
    private_key: policySigner.private,
  });
  const report = verify(valid, { policy: other });
  assert.equal(report.result, "INVALID");
  assert.ok(report.failures.includes("POLICY_MISMATCH"));
});

test("el escaneo de privacidad detecta campos y valores prohibidos", () => {
  const findings = scanReceiptPrivacy({ email: "ana@example.org", nested: { phone: "600123456" } });
  assert.ok(findings.some((item) => item.includes("campo prohibido")));
  assert.ok(findings.some((item) => item.includes("correo electrónico")));
  const report = verify({ ...valid, principal_reference: "ana@example.org" });
  assert.equal(report.result, "INVALID");
  assert.ok(report.failures.includes("RECEIPT_CONTAINS_FORBIDDEN_DATA"));
});

test("el propósito de firma no se confunde con el de política", () => {
  assert.notEqual(RECEIPT_PURPOSE, POLICY_PURPOSE);
  assert.equal(valid.signature_set[0].context, RECEIPT_PURPOSE);
  assert.equal(policy.signature_set[0].context, POLICY_PURPOSE);
});
