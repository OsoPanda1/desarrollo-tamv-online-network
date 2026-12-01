import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import test from "node:test";

import {
  CanonicalizationError,
  MsrProblem,
  canonicalJson,
  domainDigest,
  leafHash,
  merkleProof,
  merkleRoot,
  signCheckpoint,
  verifyCheckpoint,
  problemResponse,
  recomputeRoot,
  signMsrValue,
  toProblemDetails,
  verifyMerkleProof,
  verifyMsrValue,
} from "../lib/msr/v2/index.ts";

function keypair() {
  const { publicKey, privateKey } = generateKeyPairSync("ed25519");
  return {
    public: publicKey.export({ type: "spki", format: "pem" }).toString(),
    private: privateKey.export({ type: "pkcs8", format: "pem" }).toString(),
  };
}

test("canonicalJson ordena claves y conserva el orden de arreglos", () => {
  assert.equal(
    canonicalJson({ b: 1, a: { d: 2, c: 3 }, list: [3, 1, 2] }),
    '{"a":{"c":3,"d":2},"b":1,"list":[3,1,2]}',
  );
  assert.equal(canonicalJson({ z: "á", a: "ñ" }), '{"a":"ñ","z":"á"}');
  assert.equal(canonicalJson([{ b: 1, a: 2 }]), '[{"a":2,"b":1}]');
  const protoPayload = JSON.parse('{"__proto__":{"admin":true},"a":1}');
  assert.equal(canonicalJson(protoPayload), '{"__proto__":{"admin":true},"a":1}');
});

test("canonicalJson rechaza valores que no son JSON", () => {
  assert.throws(() => canonicalJson({ value: Number.NaN }), CanonicalizationError);
  assert.throws(() => canonicalJson({ value: Number.POSITIVE_INFINITY }), CanonicalizationError);
  assert.throws(() => canonicalJson({ value: undefined }), CanonicalizationError);
  assert.throws(() => canonicalJson({ value: 1n }), CanonicalizationError);
  const cyclic = {};
  cyclic.self = cyclic;
  assert.throws(() => canonicalJson(cyclic), CanonicalizationError);
});

test("el digest incluye dominio y propósito", () => {
  const a = domainDigest("RECEIPT_DIGEST", "MSR-RECEIPT-V2", { a: 1 });
  const b = domainDigest("RECEIPT_DIGEST", "MSR-RECEIPT-V2", { a: 1 });
  const c = domainDigest("CHECKPOINT_SIGNATURE", "MSR-RECEIPT-V2", { a: 1 });
  assert.equal(a, b);
  assert.notEqual(a, c);
  assert.match(a, /^sha256:[a-f0-9]{64}$/u);
});

test("una firma no se reutiliza fuera de su dominio", () => {
  const keys = keypair();
  const value = { amount: 10 };
  const signature = signMsrValue("INTENT", "MSR-INTENT-V2", value, keys.private);
  assert.equal(verifyMsrValue("INTENT", "MSR-INTENT-V2", value, signature, keys.public), true);
  assert.equal(verifyMsrValue("RECEIPT_SIGNATURE", "MSR-INTENT-V2", value, signature, keys.public), false);
  assert.equal(verifyMsrValue("INTENT", "MSR-INTENT-V2", { amount: 11 }, signature, keys.public), false);
});

test("Merkle: toda hoja tiene prueba verificable y la alteración falla", () => {
  const leaves = [
    { event_id: "e1", amount: 10 },
    { event_id: "e2", amount: 20 },
    { event_id: "e3", amount: 30 },
  ];
  const root = merkleRoot(leaves);
  assert.match(root, /^sha256:[a-f0-9]{64}$/u);
  for (let index = 0; index < leaves.length; index += 1) {
    const proof = merkleProof(leaves, index);
    assert.equal(proof.root, root);
    assert.equal(verifyMerkleProof(proof), true);
    assert.equal(recomputeRoot(proof).root, root);
  }
  const tampered = merkleProof(leaves, 1);
  tampered.leaf = { event_id: "e2", amount: 21 };
  assert.equal(verifyMerkleProof(tampered), false);
  tampered.leaf = leaves[1];
  tampered.path[0] = { ...tampered.path[0], hash: `sha256:${"0".repeat(64)}` };
  assert.equal(verifyMerkleProof(tampered), false);
});

test("checkpoint rejects a manifest key whose declared algorithm differs from its signature scheme", () => {
  const keys = keypair();
  const checkpoint = signCheckpoint({
    checkpoint_version: "MSR-CHECKPOINT-V2",
    checkpoint_id: "checkpoint-test",
    chain_id: "chain-test",
    partition_id: "default",
    sequence_from: 1,
    sequence_to: 1,
    merkle_root: "sha256:" + "a".repeat(64),
    issued_at: new Date("2026-12-01T00:00:00.000Z").toISOString(),
    key_id: "test-key",
    scheme: "Ed25519",
  }, keys.private);
  const result = verifyCheckpoint(checkpoint, {
    keys: [{ key_id: "test-key", algorithm: "ML-DSA-65", public_key: keys.public, status: "active" }],
  }, { now: new Date("2026-12-01T00:01:00.000Z") });
  assert.equal(result.ok, false);
  assert.match(result.problems.join(" "), /algoritmo declarado/u);
});

test("Merkle: hoja y nodo usan separación de dominio distinta", () => {
  assert.notEqual(leafHash({ a: 1 }), leafHash({ a: 2 }));
  assert.throws(() => merkleRoot([]), /al menos una hoja/u);
  assert.throws(() => merkleProof([{ a: 1 }], 3), /Índice fuera/u);
});

test("los errores cumplen RFC 9457 sin stack ni datos del proveedor", async () => {
  const problem = new MsrProblem("IDEMPOTENCY_CONFLICT", "Digest distinto.", { existing_digest: "sha256:aa" });
  const details = toProblemDetails(problem, "/api/v2/msr/operations");
  assert.equal(details.type, "https://tamv.online/problems/idempotency-conflict");
  assert.equal(details.status, 409);
  assert.equal(details.code, "IDEMPOTENCY_CONFLICT");
  assert.equal(details.instance, "/api/v2/msr/operations");
  assert.equal("stack" in details, false);

  const response = problemResponse(problem, "/api/v2/msr/operations");
  assert.equal(response.status, 409);
  assert.match(response.headers.get("content-type") ?? "", /application\/problem\+json/u);
  const body = await response.json();
  assert.equal(body.title, "Conflicto de idempotencia");
});
