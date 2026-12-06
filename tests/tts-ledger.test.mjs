import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";

import {
  Chain,
  EvidenceAnchor,
  EvidenceRecord,
  PolicyState,
  TtsBlock,
  canonicalJson,
  merkleProof,
  merkleRoot,
  privateKeyFromSeed,
  publicKeyHex,
  toPayload,
  verifyInclusionProof,
  verifyMerkleProof,
} from "../lib/tts-ledger/index.ts";
import { handleTtsLedgerRequest, ttsLedgerManifest } from "../lib/tts-ledger/api.ts";

const VECTOR_PATH = resolve(
  process.cwd(),
  "docs",
  "specs",
  "tts-hybrid-ledger",
  "vectors",
  "conformance.json",
);
const vectors = JSON.parse(readFileSync(VECTOR_PATH, "utf8"));
const keys = vectors.keys.map((entry) => privateKeyFromSeed(entry.seed));
const validators = vectors.keys.map((entry) => entry.public_key);

function request(path, init = {}) {
  return new Request(`http://localhost/api/v1/tts-ledger/${path}`, init);
}

function authorized(path, body, token) {
  return request(path, {
    method: "POST",
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/json",
    },
    body: JSON.stringify(body),
  });
}

test("la canonicalización coincide con Python en los vectores", () => {
  for (const item of vectors.canonical) {
    assert.equal(canonicalJson(item.value), item.json);
  }
});

test("los registros producen el payload canónico y descartan texto en claro", () => {
  vectors.records.forEach((record, index) => {
    assert.equal(toPayload(record), vectors.payloads[index]);
    const payload = toPayload({
      ...record,
      text: "SECRETO EN CLARO",
      transcript: "transcripción privada",
      audio: "base64...",
    });
    assert.equal(payload, vectors.payloads[index]);
    assert.doesNotMatch(payload, /SECRETO|transcripción|base64/u);
  });
});

test("las semillas Ed25519 producen las mismas claves públicas", () => {
  vectors.keys.forEach((entry, index) => {
    assert.equal(publicKeyHex(keys[index]), entry.public_key);
    assert.equal(publicKeyHex(privateKeyFromSeed(entry.seed)), entry.public_key);
  });
});

test("Merkle coincide con Python y la prueba de inclusión verifica", () => {
  const values = vectors.merkle.values_hex.map((hex) => Buffer.from(hex, "hex"));
  assert.equal(merkleRoot(values).toString("hex"), vectors.merkle.root);
  for (const entry of vectors.merkle.proofs) {
    const path = merkleProof(values, entry.index);
    assert.deepEqual(path, entry.steps);
    assert.equal(verifyMerkleProof(values[entry.index], path, vectors.merkle.root), true);
  }
  assert.equal(verifyInclusionProof(vectors.inclusion_proof), true);
  assert.equal(
    verifyInclusionProof({ ...vectors.inclusion_proof, item: `${vectors.inclusion_proof.item} ` }),
    false,
  );
});

test("el bloque y el compromiso híbrido coinciden byte a byte con Python", () => {
  const block = new TtsBlock(vectors.block);
  block.compute();
  assert.equal(block.merkle_root, vectors.block.merkle_root);
  assert.equal(block.md_a, vectors.block.md_a);
  assert.equal(block.md_b, vectors.block.md_b);
  assert.equal(block.hybrid_hash, vectors.block.hybrid_hash);

  const chain = new Chain(validators, 2);
  assert.equal(chain.validSigs(block), 2);
  block.signatures[validators[0]] = "00".repeat(64);
  assert.equal(chain.validSigs(block), 1);
});

test("la cadena exportada verifica y la política se conserva", () => {
  const chain = Chain.fromExport(vectors.export);
  assert.equal(chain.verify(), true);
  assert.equal(chain.blocks.length, 2);
  assert.equal(chain.head(), vectors.heads.block_1);
  assert.deepEqual(new PolicyState().toDict(), vectors.policy);

  const tampered = structuredClone(vectors.export);
  tampered.blocks[0].payload[0] = tampered.blocks[0].payload[0].replace("ALLOW", "DENY");
  assert.throws(() => Chain.fromExport(tampered), /no verifica/u);
});

test("el umbral falla cerrado con firmas insuficientes, repetidas o ajenas", () => {
  assert.throws(
    () =>
      new Chain(validators, 3).add(vectors.block.payload, vectors.block.state, keys.slice(0, 2)),
    /firmas insuficientes/u,
  );
  assert.throws(
    () =>
      new Chain([validators[0], validators[1]], 2).add(
        vectors.block.payload,
        vectors.block.state,
        [keys[0], keys[0]],
      ),
    /firmas insuficientes/u,
  );
  assert.throws(
    () =>
      new Chain([validators[0], validators[1]], 2).add(
        vectors.block.payload,
        vectors.block.state,
        [keys[0], keys[2]],
      ),
    /firmas insuficientes/u,
  );

  const chain = new Chain([validators[0], validators[1]], 1);
  const block = chain.add(vectors.block.payload, vectors.block.state, [keys[0], keys[0]], 1);
  assert.equal(Object.keys(block.signatures).length, 1);
  assert.equal(chain.validSigs(block), 1);
  assert.equal(chain.verify(), true);
});

test("EvidenceAnchor ancla, prueba inclusión y rechaza registros inválidos", () => {
  const chain = new Chain([validators[0], validators[1]], 2);
  const anchor = new EvidenceAnchor(chain, keys.slice(0, 2), 2);
  assert.equal(anchor.submit(vectors.records[0]), null);
  const block = anchor.submit(vectors.records[1]);
  assert.ok(block);
  assert.equal(block.payload.length, 2);
  const proof = anchor.prove(0, 1);
  assert.equal(EvidenceAnchor.verifyProof(proof), true);
  assert.equal(chain.verify(), true);
  assert.throws(() => anchor.submit({ ...vectors.records[0], textHash: "no-es-hash" }));
  assert.equal(anchor.pendingCount, 0);
});

test("la API del ledger falla cerrada sin token, con token inválido y sin JSON", async () => {
  const unconfigured = await handleTtsLedgerRequest(request("manifest"), ["manifest"], { env: {} });
  assert.equal(unconfigured.status, 503);

  const token = "t".repeat(40);
  const unauthorized = await handleTtsLedgerRequest(request("manifest"), ["manifest"], {
    env: { TAMV_INTERNAL_API_TOKEN: token },
  });
  assert.equal(unauthorized.status, 401);

  const wrongType = await handleTtsLedgerRequest(
    request("validate", {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "text/plain" },
      body: "{}",
    }),
    ["validate"],
    { env: { TAMV_INTERNAL_API_TOKEN: token } },
  );
  assert.equal(wrongType.status, 415);

  const invalid = await handleTtsLedgerRequest(
    authorized("validate", { record: { textHash: "mal" } }, token),
    ["validate"],
    { env: { TAMV_INTERNAL_API_TOKEN: token } },
  );
  assert.equal(invalid.status, 422);
});

test("la API valida, verifica, prueba inclusión y verifica la prueba", async () => {
  const token = "t".repeat(40);
  const env = { TAMV_INTERNAL_API_TOKEN: token };

  const manifest = await handleTtsLedgerRequest(request("manifest", {
    headers: { authorization: `Bearer ${token}` },
  }), ["manifest"], { env });
  assert.equal(manifest.status, 200);
  const manifestBody = await manifest.json();
  assert.equal(manifestBody.data.name, "TTS-HYBRID-LEDGER");
  assert.equal(manifestBody.data.schema, vectors.ledger_schema);
  assert.equal(manifestBody.data.mode, "verify-only");
  assert.equal(ttsLedgerManifest().policy.retention, "PENDING_OWNER_DECISION");

  const validated = await handleTtsLedgerRequest(
    authorized("validate", { record: { ...vectors.records[0], text: "no debe anclarse" } }, token),
    ["validate"],
    { env },
  );
  assert.equal(validated.status, 200);
  const validatedBody = await validated.json();
  assert.equal(validatedBody.data.payload, vectors.payloads[0]);
  assert.deepEqual(validatedBody.data.discardedFields, ["text"]);

  const verified = await handleTtsLedgerRequest(
    authorized("verify", { bundle: vectors.export }, token),
    ["verify"],
    { env },
  );
  assert.equal(verified.status, 200);
  const verifiedBody = await verified.json();
  assert.equal(verifiedBody.data.valid, true);
  assert.equal(verifiedBody.data.head, vectors.heads.block_1);
  assert.equal(verifiedBody.data.records, 4);

  const proved = await handleTtsLedgerRequest(
    authorized("prove", { bundle: vectors.export, block: 0, item: 1 }, token),
    ["prove"],
    { env },
  );
  assert.equal(proved.status, 200);
  const provedBody = await proved.json();
  assert.equal(provedBody.data.valid, true);
  assert.equal(provedBody.data.proof.item, vectors.payloads[1]);

  const proofChecked = await handleTtsLedgerRequest(
    authorized("verify-proof", { proof: provedBody.data.proof }, token),
    ["verify-proof"],
    { env },
  );
  assert.equal(proofChecked.status, 200);
  assert.equal((await proofChecked.json()).data.valid, true);

  const badBundle = await handleTtsLedgerRequest(
    authorized("verify", { bundle: { schema: "otro" } }, token),
    ["verify"],
    { env },
  );
  assert.equal(badBundle.status, 422);
});

test("la política no puede declarar capacidad sobre activos", () => {
  assert.throws(() => new PolicyState({ asset_capability: "FULL" }));
  assert.throws(() => new PolicyState({ rules_source: "self-declared" }));
  assert.equal(new PolicyState().withRetention("B").retention, "B");
  assert.throws(() => new PolicyState().withRetention("C"));
});

test("EvidenceRecord acepta alias snake_case y rechaza decisiones inválidas", () => {
  const record = EvidenceRecord.fromDict({
    timestamp: "2026-12-05T12:00:00Z",
    request_id: "req-1",
    actor_id: "actor-1",
    decision: "ALLOW",
    reason: "POLICY_ALLOW",
    text_hash: "b".repeat(64),
    fft_peak_bin: 7,
  });
  assert.equal(record.requestId, "req-1");
  assert.equal(record.fftPeakBin, 7);
  assert.throws(
    () => EvidenceRecord.fromDict({ ...vectors.records[0], decision: "MAYBE" }),
    /ALLOW o DENY/u,
  );
});
