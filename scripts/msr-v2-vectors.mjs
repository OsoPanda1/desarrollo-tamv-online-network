#!/usr/bin/env node
/**
 * Genera los vectores de prueba de MSR v2.
 *
 * Las claves se derivan de semillas públicas y fijas. Son claves de prueba:
 * sirven para reproducir vectores, nunca para custodiar valor ni firmar
 * documentos reales. La semilla está a la vista a propósito.
 *
 * Uso:
 *   node --experimental-strip-types scripts/msr-v2-vectors.mjs
 *   node --experimental-strip-types scripts/msr-v2-vectors.mjs --check
 */
import { createPrivateKey, createPublicKey } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import {
  CHECKPOINT_VERSION,
  MSR_CANONICALIZATION,
  MSR_DOMAIN,
  RECEIPT_VERSION,
  domainDigest,
  merkleProof,
  merkleRoot,
  sealPolicy,
  sealReceipt,
  signCheckpoint,
} from "../lib/msr/v2/index.ts";

const projectRoot = fileURLToPath(new URL("..", import.meta.url));
export const VECTOR_DIR = "docs/specs/msr-v2-test-vectors";
const NOW = new Date("2026-11-30T12:00:00.000Z");
const CHECKPOINT_TIME = new Date(NOW.getTime() - 30_000).toISOString();
const CHAIN_ID = `sha256:${"c".repeat(64)}`;
const PKCS8_ED25519_PREFIX = Buffer.from("302e020100300506032b657004220420", "hex");

/** Clave Ed25519 determinista a partir de una semilla pública de 32 bytes. */
function testKey(seedByte) {
  const seed = Buffer.alloc(32, seedByte);
  const privateKey = createPrivateKey({
    key: Buffer.concat([PKCS8_ED25519_PREFIX, seed]),
    format: "der",
    type: "pkcs8",
  });
  return {
    private: privateKey.export({ type: "pkcs8", format: "pem" }).toString(),
    public: createPublicKey(privateKey).export({ type: "spki", format: "pem" }).toString(),
  };
}

const issuer = testKey(1);
const checkpointSigner = testKey(2);
const policySigner = testKey(3);

const keys = {
  keys: [
    { key_id: "test-issuer-1", algorithm: "Ed25519", public_key: issuer.public, status: "active" },
    { key_id: "test-checkpoint-1", algorithm: "Ed25519", public_key: checkpointSigner.public, status: "active" },
    { key_id: "test-policy-1", algorithm: "Ed25519", public_key: policySigner.public, status: "active" },
  ],
};

const REQUEST_DIGEST = domainDigest("REQUEST", "MSR-OPERATION-V2", {
  operation: "REGISTER_RECORD",
  tenant: "test-tenant",
});

const leaves = [
  { event_id: "evt-1", operation_id: "op-1", sequence: 1, request_digest: REQUEST_DIGEST },
  { event_id: "evt-2", operation_id: "op-2", sequence: 2, request_digest: REQUEST_DIGEST },
  { event_id: "evt-3", operation_id: "op-3", sequence: 3, request_digest: REQUEST_DIGEST },
];
const root = merkleRoot(leaves);
const proof = merkleProof(leaves, 0);

const policy = sealPolicy(
  {
    policy_id: "MSR-POLICY-TEST-VECTORS",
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
  },
  { key_id: "test-policy-1", private_key: policySigner.private },
);

const checkpoint = signCheckpoint(
  {
    checkpoint_version: CHECKPOINT_VERSION,
    checkpoint_id: "cp-test-1",
    chain_id: CHAIN_ID,
    partition_id: "partition-test",
    sequence_from: 1,
    sequence_to: leaves.length,
    merkle_root: root,
    issued_at: CHECKPOINT_TIME,
    key_id: "test-checkpoint-1",
    scheme: "Ed25519",
  },
  checkpointSigner.private,
);

const receipt = sealReceipt(
  {
    receipt_version: RECEIPT_VERSION,
    receipt_id: "receipt-test-1",
    operation_id: "op-1",
    tenant_reference: "tenant-opaque-test",
    principal_reference: "principal-opaque-test",
    operation_type: "REGISTER_RECORD",
    request_digest: REQUEST_DIGEST,
    canonicalization: MSR_CANONICALIZATION,
    domain_separator: MSR_DOMAIN,
    policy: {
      policy_id: policy.policy_id,
      policy_version: policy.version,
      policy_digest: policy.content_digest,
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
      checkpoint_url: "/api/v2/msr/checkpoints/cp-test-1",
    },
  },
  { key_id: "test-issuer-1", private_key: issuer.private },
);

function bundle(overrides = {}) {
  return {
    schema: "tamv.msr.v2.test_vector.v1",
    generated_by: "scripts/msr-v2-vectors.mjs",
    notice:
      "Claves de prueba derivadas de semillas públicas. No usar fuera de tests. " +
      "Los vectores prueban el verificador, no la verdad del contenido ni un despliegue real.",
    now: NOW.toISOString(),
    acceptance: { expected_chain_id: CHAIN_ID },
    keys,
    receipt,
    proof,
    checkpoint,
    policy,
    ...overrides,
  };
}

export function buildVectors() {
  const valid = bundle({ expected_result: "VALID", expected_failures: [] });

  const invalidMerkle = bundle({
    ...valid,
    proof: { ...proof, leaf: { ...proof.leaf, sequence: 99 } },
    expected_result: "INVALID",
    expected_failures: ["MERKLE_PROOF_INVALID"],
  });

  const invalidSignature = bundle({
    ...valid,
    receipt: {
      ...receipt,
      signature_set: [{ ...receipt.signature_set[0], signature: "AAAA" }],
    },
    expected_result: "INVALID",
    expected_failures: ["SIGNATURE_SET_INVALID"],
  });

  const revokedKey = bundle({
    ...valid,
    keys: {
      keys: keys.keys.map((key) =>
        key.key_id === "test-issuer-1" ? { ...key, status: "revoked" } : key,
      ),
    },
    expected_result: "KEY_REVOKED",
    expected_failures: ["KEY_REVOKED"],
  });

  const staleCheckpoint = bundle({
    ...valid,
    acceptance: { expected_chain_id: CHAIN_ID, max_checkpoint_age_seconds: 1 },
    expected_result: "CHECKPOINT_STALE",
    expected_failures: ["CHECKPOINT_STALE"],
  });

  return {
    valid,
    "invalid-merkle": invalidMerkle,
    "invalid-signature": invalidSignature,
    "revoked-key": revokedKey,
    "stale-checkpoint": staleCheckpoint,
  };
}

function main() {
  const check = process.argv.includes("--check");
  const vectors = buildVectors();
  const target = join(projectRoot, VECTOR_DIR);
  mkdirSync(target, { recursive: true });
  let stale = 0;
  for (const [name, value] of Object.entries(vectors)) {
    const serialized = `${JSON.stringify(value, null, 2)}\n`;
    const file = join(target, `${name}.json`);
    if (check) {
      const current = existsSync(file) ? readFileSync(file, "utf8") : "";
      if (current !== serialized) {
        process.stderr.write(`Vector desactualizado: ${name}.json\n`);
        stale += 1;
      }
      continue;
    }
    writeFileSync(file, serialized, "utf8");
  }
  if (check) {
    if (stale > 0) {
      process.stderr.write("Ejecuta: pnpm msr:v2:vectors\n");
      process.exitCode = 1;
      return;
    }
    process.stdout.write(`Vectores MSR v2 actualizados: ${Object.keys(vectors).length}.\n`);
    return;
  }
  process.stdout.write(`Vectores MSR v2 escritos en ${VECTOR_DIR} (${Object.keys(vectors).length}).\n`);
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) main();
