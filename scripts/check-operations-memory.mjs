#!/usr/bin/env node
/**
 * Puerta de la memoria operativa.
 *
 * Valida esquema, unicidad, estados y saneado. Falla si un registro contiene
 * credenciales, correo, rutas absolutas o un estado `verified` sin evidencia
 * del repositorio. No comprueba la verdad del mundo: eso exige una sonda.
 *
 * Uso:
 *   node --experimental-strip-types scripts/check-operations-memory.mjs
 *   node --experimental-strip-types scripts/check-operations-memory.mjs --json
 */
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

import {
  loadOperationalMemory,
  summarizeOperationalMemory,
} from "../lib/operations/memory.ts";

export function checkOperationsMemory(root = process.cwd()) {
  const loaded = loadOperationalMemory(root);
  if (!loaded) {
    return {
      ok: false,
      problems: ["no se pudo leer o parsear data/operations/memory.json"],
      digest: null,
      summary: null,
    };
  }
  return {
    ok: loaded.problems.length === 0,
    problems: loaded.problems,
    digest: loaded.digest,
    summary: summarizeOperationalMemory(loaded.registry),
  };
}

function main() {
  const result = checkOperationsMemory(resolve(process.cwd()));
  if (process.argv.includes("--json")) {
    console.log(JSON.stringify(result, null, 2));
  } else if (!result.ok) {
    console.error("Memoria operativa: INVÁLIDA");
    for (const problem of result.problems) console.error(`- ${problem}`);
  } else if (result.summary) {
    const status = result.summary.by_status;
    console.log(
      `Memoria operativa: VÁLIDA — ${result.summary.total} registros; ` +
        `verified=${status.verified ?? 0}, declared=${status.declared ?? 0}, ` +
        `unknown=${status.unknown ?? 0}, absent=${status.absent ?? 0}; ` +
        `owner_action=${result.summary.owner_action}`,
    );
    console.log(`Digest: ${result.digest}`);
  }
  if (!result.ok) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main();
}
