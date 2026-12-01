#!/usr/bin/env node
/**
 * Verifies that a deployed TAMV Online Network instance serves the expected
 * commit and that its public surfaces respond.
 *
 * This is a deployment integrity check, not a security audit, a penetration
 * test, or a certification. A passing run proves only that the responses
 * inspected at that moment matched the expected commit and status codes.
 *
 * Modes:
 *   (default)         run the live check and print a human report
 *   --json            run the live check and print machine-readable output
 *   --write           run the live check and persist docs/production/deployment-verification.json
 *                     (refuses to write when any check fails)
 *   --check-evidence  validate the committed evidence file offline, without network
 *
 * Usage:
 *   node scripts/verify-deployment.mjs
 *   node scripts/verify-deployment.mjs --url https://example.com --expect-commit <sha>
 *   node scripts/verify-deployment.mjs --json
 *   node scripts/verify-deployment.mjs --write
 *   node scripts/verify-deployment.mjs --check-evidence
 *   node scripts/verify-deployment.mjs --require-ready
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const DEFAULT_URL = "https://desarrollo-tamv-online-network.vercel.app";
export const EVIDENCE_PATH = "docs/production/deployment-verification.json";
export const EVIDENCE_SCHEMA = "tamv-deployment-verification/v1";
export const KEY_PATHS = [
  "/",
  "/gobernanza",
  "/arquitectura",
  "/arquitectura/cuantica",
  "/isabella",
  "/estandar",
  "/auditoria-creator",
  "/soberania-digital",
];

const HEX_128 = /^[0-9a-f]{128}$/;
const HEX_40 = /^[0-9a-f]{40}$/;
const MIN_CHECKS = 10;

const root = fileURLToPath(new URL("..", import.meta.url));

export function normalizeBaseUrl(value) {
  const url = new URL(value);
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new TypeError("La URL debe usar http o https.");
  }
  return url.toString().replace(/\/$/, "");
}

export function validateBuildEvidence(payload, expectedCommit) {
  const problems = [];
  if (!payload || typeof payload !== "object") {
    return { ok: false, problems: ["La evidencia de build no es un objeto JSON."] };
  }
  if (payload.schemaVersion !== 1) problems.push(`schemaVersion inesperado: ${payload.schemaVersion}.`);
  if (payload.status !== "generated") problems.push(`status inesperado: ${payload.status}.`);
  if (payload.algorithm !== "SHA-512") problems.push(`algorithm inesperado: ${payload.algorithm}.`);
  if (!HEX_128.test(String(payload.manifestSha512 ?? ""))) {
    problems.push("manifestSha512 no es un digest SHA-512 de 128 caracteres hexadecimales.");
  }
  if (!expectedCommit) {
    problems.push("No se indicó el commit esperado.");
  } else if (payload.commitSha !== expectedCommit) {
    problems.push(`commitSha desplegado ${payload.commitSha ?? "ausente"} no coincide con ${expectedCommit}.`);
  }
  if (payload.environment !== "production") {
    problems.push(`environment inesperado: ${payload.environment}.`);
  }
  return { ok: problems.length === 0, problems };
}

export function classifyReadiness(statusCode, payload) {
  if (statusCode === 200 && payload?.status === "ready") return "ready";
  if (statusCode === 503 && payload?.status === "not_ready") return "not_ready";
  return "unexpected";
}

export function summarize(checks) {
  const failures = checks.filter((check) => !check.ok && !check.warning);
  const warnings = checks.filter((check) => check.warning);
  return {
    total: checks.length,
    passed: checks.filter((check) => check.ok).length,
    warnings: warnings.length,
    failures: failures.length,
    ok: failures.length === 0,
  };
}

/**
 * Validates a persisted deployment-verification record.
 *
 * The record is a point-in-time observation: it says that at `generatedAt`
 * the URL served the recorded commit and that the listed checks passed. It
 * does not say anything about the current HEAD, and it is not re-executed on
 * every build.
 */
export function validateEvidenceRecord(record) {
  const problems = [];
  if (!record || typeof record !== "object") {
    return { ok: false, problems: ["La evidencia de despliegue no es un objeto JSON."] };
  }
  if (record.schema !== EVIDENCE_SCHEMA) problems.push(`schema inesperado: ${record.schema ?? "ausente"}.`);
  if (typeof record.generatedAt !== "string" || Number.isNaN(Date.parse(record.generatedAt))) {
    problems.push("generatedAt no es una fecha ISO válida.");
  }
  let baseUrl = null;
  try {
    baseUrl = new URL(String(record.baseUrl ?? ""));
  } catch {
    problems.push("baseUrl no es una URL válida.");
  }
  if (baseUrl && baseUrl.protocol !== "https:") problems.push("baseUrl debe usar HTTPS.");
  if (!HEX_40.test(String(record.expectedCommit ?? ""))) {
    problems.push("expectedCommit no es un SHA de 40 caracteres hexadecimales.");
  }
  const checks = Array.isArray(record.checks) ? record.checks : null;
  if (!checks) {
    problems.push("checks no es un arreglo.");
  } else {
    if (checks.length < MIN_CHECKS) problems.push(`checks tiene ${checks.length} entradas; se esperan al menos ${MIN_CHECKS}.`);
    if (checks.some((check) => typeof check?.name !== "string" || typeof check?.ok !== "boolean")) {
      problems.push("Cada check debe declarar name y ok.");
    }
    const byName = new Map(checks.map((check) => [check?.name, check]));
    if (byName.get("build-evidence")?.ok !== true) problems.push("El check build-evidence no está aprobado.");
    if (byName.get("liveness")?.ok !== true) problems.push("El check liveness no está aprobado.");
    if (byName.get("page /")?.ok !== true) problems.push("La portada no está aprobada.");
    const readiness = byName.get("readiness");
    if (!readiness || (!readiness.ok && !readiness.warning)) problems.push("El check readiness falta o no es concluyente.");
  }
  const summary = record.summary;
  if (!summary || typeof summary !== "object") {
    problems.push("summary ausente.");
  } else {
    if (summary.ok !== true) problems.push("summary.ok no es true.");
    if (summary.failures !== 0) problems.push(`summary.failures es ${summary.failures}; se espera 0.`);
    if (checks && summary.total !== checks.length) problems.push("summary.total no coincide con checks.length.");
  }
  return { ok: problems.length === 0, problems };
}

export function readEvidence(path = join(root, EVIDENCE_PATH)) {
  if (!existsSync(path)) return null;
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch {
    return null;
  }
}

export function buildEvidenceRecord(report) {
  return {
    schema: EVIDENCE_SCHEMA,
    generatedAt: new Date().toISOString(),
    baseUrl: report.baseUrl,
    expectedCommit: report.expectedCommit,
    summary: report.summary,
    checks: report.checks,
    scope:
      "Observación puntual de respuestas HTTP y de la evidencia de build servida por el despliegue. " +
      "No es una auditoría de seguridad, una prueba de penetración, una certificación ni una garantía de disponibilidad futura. " +
      "No se re-ejecuta en cada build y puede quedar por detrás de HEAD.",
  };
}

async function request(baseUrl, path, timeoutMs) {
  const response = await fetch(`${baseUrl}${path}`, {
    redirect: "follow",
    cache: "no-store",
    headers: { "user-agent": "tamv-deployment-verifier/1.0" },
    signal: AbortSignal.timeout(timeoutMs),
  });
  const text = await response.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = null;
  }
  return { status: response.status, text, json };
}

function readExpectedCommit() {
  try {
    return execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8", cwd: root }).trim();
  } catch {
    return "";
  }
}

function parseArgs(argv) {
  const options = {
    url: DEFAULT_URL,
    expectCommit: "",
    timeoutMs: 15_000,
    requireReady: false,
    json: false,
    write: false,
    checkEvidence: false,
  };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--url") options.url = argv[++index] ?? "";
    else if (arg === "--expect-commit") options.expectCommit = argv[++index] ?? "";
    else if (arg === "--timeout-ms") options.timeoutMs = Number(argv[++index]);
    else if (arg === "--require-ready") options.requireReady = true;
    else if (arg === "--json") options.json = true;
    else if (arg === "--write") options.write = true;
    else if (arg === "--check-evidence") options.checkEvidence = true;
  }
  return options;
}

export async function verifyDeployment(options) {
  const baseUrl = normalizeBaseUrl(options.url);
  const expectedCommit = options.expectCommit || readExpectedCommit();
  const timeoutMs = Number.isFinite(options.timeoutMs) && options.timeoutMs > 0 ? options.timeoutMs : 15_000;
  const checks = [];

  try {
    const evidence = await request(baseUrl, "/build-evidence.json", timeoutMs);
    const validation = validateBuildEvidence(evidence.json, expectedCommit);
    checks.push({
      name: "build-evidence",
      ok: evidence.status === 200 && validation.ok,
      detail: evidence.status === 200
        ? validation.ok
          ? `commit ${evidence.json.commitSha} confirmado`
          : validation.problems.join(" ")
        : `HTTP ${evidence.status}`,
    });
  } catch (error) {
    checks.push({ name: "build-evidence", ok: false, detail: `No se pudo leer: ${error.message}` });
  }

  try {
    const health = await request(baseUrl, "/api/health", timeoutMs);
    checks.push({
      name: "liveness",
      ok: health.status === 200 && health.json?.status === "ok",
      detail: `HTTP ${health.status} status=${health.json?.status ?? "sin JSON"}`,
    });
  } catch (error) {
    checks.push({ name: "liveness", ok: false, detail: `No se pudo leer: ${error.message}` });
  }

  try {
    const ready = await request(baseUrl, "/api/health/ready", timeoutMs);
    const state = classifyReadiness(ready.status, ready.json);
    const ok = state === "ready" || (state === "not_ready" && !options.requireReady);
    checks.push({
      name: "readiness",
      ok,
      warning: state === "not_ready" && !options.requireReady,
      detail: `HTTP ${ready.status} estado=${state}${state === "not_ready" ? " (base de datos no configurada; no es un fallo si se ejecuta sin --require-ready)" : ""}`,
    });
  } catch (error) {
    checks.push({ name: "readiness", ok: false, detail: `No se pudo leer: ${error.message}` });
  }

  for (const path of KEY_PATHS) {
    try {
      const page = await request(baseUrl, path, timeoutMs);
      checks.push({ name: `page ${path}`, ok: page.status === 200, detail: `HTTP ${page.status}` });
    } catch (error) {
      checks.push({ name: `page ${path}`, ok: false, detail: `No se pudo leer: ${error.message}` });
    }
  }

  return { baseUrl, expectedCommit, checks, summary: summarize(checks) };
}

function printReport(report) {
  process.stdout.write(`Verificación de despliegue: ${report.baseUrl}\n`);
  process.stdout.write(`Commit esperado: ${report.expectedCommit || "no disponible"}\n\n`);
  for (const check of report.checks) {
    const marker = check.ok ? (check.warning ? "!" : "OK") : "FALLO";
    process.stdout.write(`[${marker}] ${check.name}: ${check.detail}\n`);
  }
  process.stdout.write(
    `\nResultado: ${report.summary.passed}/${report.summary.total} correctos, ${report.summary.warnings} avisos, ${report.summary.failures} fallos.\n`,
  );
}

function checkCommittedEvidence() {
  const path = join(root, EVIDENCE_PATH);
  if (!existsSync(path)) {
    process.stderr.write(`No existe ${EVIDENCE_PATH}. Ejecuta: pnpm deploy:verify:write\n`);
    process.exitCode = 1;
    return;
  }
  let record;
  try {
    record = JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    process.stderr.write(`Evidencia ilegible en ${EVIDENCE_PATH}: ${error.message}\n`);
    process.exitCode = 1;
    return;
  }
  const validation = validateEvidenceRecord(record);
  if (!validation.ok) {
    process.stderr.write(`Evidencia inválida en ${EVIDENCE_PATH}:\n`);
    for (const problem of validation.problems) process.stderr.write(`- ${problem}\n`);
    process.exitCode = 1;
    return;
  }
  process.stdout.write(
    `Evidencia válida: ${record.baseUrl} sobre ${record.expectedCommit.slice(0, 7)} registrada el ${record.generatedAt} ` +
      `(${record.summary.passed}/${record.summary.total} checks, ${record.summary.warnings} avisos).\n`,
  );
}

async function main() {
  const options = parseArgs(process.argv.slice(2));

  if (options.checkEvidence) {
    checkCommittedEvidence();
    return;
  }

  const report = await verifyDeployment(options);

  if (options.write) {
    if (!report.summary.ok) {
      process.stderr.write("No se escribe evidencia: la verificación tiene fallos.\n");
      printReport(report);
      process.exitCode = 1;
      return;
    }
    const record = buildEvidenceRecord(report);
    const validation = validateEvidenceRecord(record);
    if (!validation.ok) {
      process.stderr.write(`No se escribe evidencia: el registro no valida (${validation.problems.join(" ")}).\n`);
      process.exitCode = 1;
      return;
    }
    const target = join(root, EVIDENCE_PATH);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, `${JSON.stringify(record, null, 2)}\n`, "utf8");
    process.stdout.write(`Evidencia escrita: ${EVIDENCE_PATH} (${report.summary.passed}/${report.summary.total} checks).\n`);
    return;
  }

  if (options.json) {
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  } else {
    printReport(report);
  }

  if (!report.summary.ok) process.exitCode = 1;
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1]);
if (isMain) {
  main().catch((error) => {
    process.stderr.write(`Error inesperado: ${error.message}\n`);
    process.exitCode = 1;
  });
}
