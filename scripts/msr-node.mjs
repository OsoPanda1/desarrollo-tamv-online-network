#!/usr/bin/env node
/**
 * Arranca el nodo piloto MSR.
 *
 * Variables:
 *   TAMV_MSR_TOKEN              token Bearer (obligatorio si no es loopback)
 *   TAMV_MSR_DATA_FILE          snapshot JSON (por defecto data/msr/ledger.json)
 *   TAMV_MSR_HOST               host (por defecto 127.0.0.1)
 *   TAMV_MSR_PORT               puerto (por defecto 8787)
 *   TAMV_MSR_CHAIN              chain id de 64 hex (opcional)
 *   TAMV_MSR_COUNCIL_FILE       JSON { councilId: publicKeyPem } (opcional)
 *   TAMV_MSR_GUARDIAN_KEY_FILE  PEM de la clave pública de Guardianía (opcional)
 *
 * Uso:
 *   node --experimental-strip-types scripts/msr-node.mjs
 *   TAMV_MSR_TOKEN=... TAMV_MSR_DATA_FILE=... node --experimental-strip-types scripts/msr-node.mjs
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { MsrFileStore } from "../lib/msr/store.ts";
import { MsrLedger, isValidPublicKey } from "../lib/msr/ledger.ts";
import { createMsrServer } from "../lib/msr/server.ts";

const root = fileURLToPath(new URL("..", import.meta.url));
const host = process.env.TAMV_MSR_HOST ?? "127.0.0.1";
const port = Number(process.env.TAMV_MSR_PORT ?? 8787);
const token = process.env.TAMV_MSR_TOKEN;
const dataFile = process.env.TAMV_MSR_DATA_FILE ?? join(root, "data", "msr", "ledger.json");
const chainId = process.env.TAMV_MSR_CHAIN;

if (!Number.isInteger(port) || port < 1 || port > 65_535) {
  process.stderr.write("TAMV_MSR_PORT no es un puerto válido.\n");
  process.exit(1);
}
const loopback = host === "127.0.0.1" || host === "::1" || host === "localhost";
if (!loopback && (!token || token.length < 32)) {
  process.stderr.write("Sin TAMV_MSR_TOKEN de al menos 32 caracteres, el nodo sólo puede escuchar en loopback.\n");
  process.exit(1);
}
if (token && token.length < 32) {
  process.stderr.write("TAMV_MSR_TOKEN debe tener al menos 32 caracteres.\n");
  process.exit(1);
}

function readJsonFile(path) {
  if (!path) return undefined;
  if (!existsSync(path)) throw new Error(`No existe el archivo ${path}.`);
  return JSON.parse(readFileSync(path, "utf8"));
}

let council;
let guardianPublicKey;
try {
  const councilRaw = readJsonFile(process.env.TAMV_MSR_COUNCIL_FILE);
  if (councilRaw) {
    council = {};
    for (const [id, publicKey] of Object.entries(councilRaw)) {
      if (typeof publicKey !== "string" || !isValidPublicKey(publicKey)) {
        throw new Error(`La clave del consejero ${id} no es Ed25519 válida.`);
      }
      council[id] = publicKey;
    }
    if (Object.keys(council).length < 3) throw new Error("El Consejo necesita al menos 3 claves para 2-de-3.");
  }
  if (process.env.TAMV_MSR_GUARDIAN_KEY_FILE) {
    guardianPublicKey = readFileSync(process.env.TAMV_MSR_GUARDIAN_KEY_FILE, "utf8");
    if (!isValidPublicKey(guardianPublicKey)) throw new Error("La clave de Guardianía no es Ed25519 válida.");
  }
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
}

const ledger = new MsrLedger({
  store: new MsrFileStore(dataFile),
  chainId: chainId && /^[a-f0-9]{64}$/u.test(chainId) ? chainId : undefined,
  council,
  guardianPublicKey,
});
const server = createMsrServer(ledger, { token });
server.listen(port, host, () => {
  const info = ledger.info();
  process.stdout.write(`MSR pilot listening on http://${host}:${port} chain=${info.chain.slice(0, 12)}… auth=${token ? "bearer" : "loopback-only"}\n`);
  process.stdout.write(`Data file: ${dataFile}\n`);
});

function shutdown(signal) {
  process.stdout.write(`\n${signal} recibido; cerrando nodo MSR.\n`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 5_000).unref();
}
process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
