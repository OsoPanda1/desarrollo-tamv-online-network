#!/usr/bin/env node
/**
 * Demostración ejecutable del ledger híbrido TTS en TypeScript.
 *
 * Genera claves Ed25519 efímeras, ancla registros de ejemplo, exporta la
 * cadena, la reimporta, verifica firmas y umbral y produce una prueba de
 * inclusión Merkle. No persiste claves privadas ni usa secretos del entorno.
 *
 * Uso:
 *   node --experimental-strip-types scripts/tts-ledger-demo.mjs
 *   node --experimental-strip-types scripts/tts-ledger-demo.mjs --out bundle.json
 */
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";

import {
  Chain,
  EvidenceAnchor,
  generatePrivateKey,
  sha256Hex,
  verifyInclusionProof,
} from "../lib/tts-ledger/index.ts";

function argument(name) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

const out = argument("--out");
const keys = [generatePrivateKey(), generatePrivateKey(), generatePrivateKey()];
const chain = new Chain(keys.map((key) => key.publicKey), 2);
const anchor = new EvidenceAnchor(
  chain,
  keys.slice(0, 2).map((key) => key.privateKey),
  2,
);

const base = Date.parse("2026-12-05T12:00:00Z");
for (let index = 0; index < 5; index += 1) {
  anchor.submit({
    timestamp: new Date(base + index * 1000).toISOString(),
    requestId: `req-${index.toString().padStart(8, "0")}`,
    actorId: `actor-${index.toString().padStart(3, "0")}`,
    decision: index % 4 === 3 ? "DENY" : "ALLOW",
    reason: index % 4 === 3 ? "POLICY_DENY" : "POLICY_ALLOW",
    textHash: sha256Hex(`texto de demostración ${index}`),
    fftPeakBin: 40 + index,
    quarantine: index % 4 === 3 ? ["REVIEW"] : [],
  });
}
if (anchor.pendingCount > 0) anchor.flush();

const exportDocument = chain.toExport();
if (out) writeFileSync(resolve(out), `${JSON.stringify(exportDocument, null, 2)}\n`, "utf8");
const imported = Chain.fromExport(exportDocument);
const proof = anchor.prove(0, 1);

const summary = {
  schema: exportDocument.schema,
  blocks: imported.blocks.length,
  records: imported.blocks.reduce((total, block) => total + block.payload.length, 0),
  threshold: imported.threshold,
  validators: [...imported.validators],
  chain_valid: imported.verify(),
  head: imported.head(),
  proof_valid: verifyInclusionProof(proof),
  proof,
  export: out ?? null,
  limits: [
    "Claves efímeras: no hay custodia, HSM, rotación ni revocación.",
    "No hay consenso distribuido, persistencia durable ni testigos independientes.",
    "La prueba Merkle demuestra inclusión, no verdad, licitud ni autorización.",
  ],
};
if (!summary.chain_valid || !summary.proof_valid) {
  console.error(JSON.stringify(summary, null, 2));
  process.exit(1);
}
console.log(JSON.stringify(summary, null, 2));
