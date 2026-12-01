#!/usr/bin/env node
/**
 * Verificador externo de un bundle MSR v2.
 *
 * Uso:
 *   node --experimental-strip-types scripts/msr-v2-verify.mjs <bundle.json>
 *
 * El bundle contiene `receipt`, `keys`, `proof`, `checkpoint`, `policy`,
 * `now` y `acceptance`. El comando no consulta base de datos, sesión ni red.
 * Sale con 0 sólo si el resultado es VALID o VALID_WITH_WARNINGS.
 */
import { readFileSync } from "node:fs";

import { verifyReceipt } from "../lib/msr/v2/index.ts";

const file = process.argv[2];
if (!file) {
  process.stderr.write("Uso: msr-v2-verify <bundle.json>\n");
  process.exit(2);
}

let bundle;
try {
  bundle = JSON.parse(readFileSync(file, "utf8"));
} catch (error) {
  process.stderr.write(`No se pudo leer el bundle: ${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(2);
}

if (!bundle || typeof bundle !== "object" || !bundle.receipt || !bundle.keys) {
  process.stderr.write("El bundle debe incluir al menos `receipt` y `keys`.\n");
  process.exit(2);
}

const report = verifyReceipt(bundle.receipt, {
  keys: bundle.keys,
  now: bundle.now ? new Date(bundle.now) : new Date(),
  proof: bundle.proof,
  checkpoint: bundle.checkpoint,
  policy: bundle.policy,
  acceptance: bundle.acceptance,
});

process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
process.exitCode = report.result === "VALID" || report.result === "VALID_WITH_WARNINGS" ? 0 : 1;
