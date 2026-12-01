import test from "node:test";
import assert from "node:assert/strict";

import {
  DEFAULT_URL,
  EVIDENCE_SCHEMA,
  buildEvidenceRecord,
  classifyReadiness,
  normalizeBaseUrl,
  readEvidence,
  summarize,
  validateBuildEvidence,
  validateEvidenceRecord,
} from "../scripts/verify-deployment.mjs";

const digest = "a".repeat(128);
const commit = "b".repeat(40);

function buildEvidence(overrides = {}) {
  return {
    schemaVersion: 1,
    status: "generated",
    algorithm: "SHA-512",
    manifestSha512: digest,
    commitSha: commit,
    branch: "main",
    environment: "production",
    generatedAt: "2026-11-30T00:00:00.000Z",
    manifestFiles: [".next/BUILD_ID"],
    scope: "prueba",
    ...overrides,
  };
}

function record(overrides = {}) {
  const checks = [
    { name: "build-evidence", ok: true, detail: "ok" },
    { name: "liveness", ok: true, detail: "ok" },
    { name: "readiness", ok: true, warning: true, detail: "not_ready" },
    { name: "page /", ok: true, detail: "200" },
    ...Array.from({ length: 7 }, (_, index) => ({ name: `page /p${index}`, ok: true, detail: "200" })),
  ];
  return {
    schema: EVIDENCE_SCHEMA,
    generatedAt: "2026-11-30T00:00:00.000Z",
    baseUrl: DEFAULT_URL,
    expectedCommit: commit,
    summary: { total: checks.length, passed: checks.length, warnings: 1, failures: 0, ok: true },
    checks,
    scope: "prueba",
    ...overrides,
  };
}

test("normalizeBaseUrl exige http(s) y quita la barra final", () => {
  assert.equal(normalizeBaseUrl("https://example.test/"), "https://example.test");
  assert.equal(normalizeBaseUrl("https://example.test/base/"), "https://example.test/base");
  assert.throws(() => normalizeBaseUrl("ftp://example.test"), /http o https/);
  assert.throws(() => normalizeBaseUrl("no-es-url"), /Invalid URL|inválida/i);
});

test("validateBuildEvidence acepta el commit esperado y rechaza desviaciones", () => {
  assert.deepEqual(validateBuildEvidence(buildEvidence(), commit), { ok: true, problems: [] });

  const wrongCommit = validateBuildEvidence(buildEvidence({ commitSha: "c".repeat(40) }), commit);
  assert.equal(wrongCommit.ok, false);
  assert.ok(wrongCommit.problems.some((problem) => /no coincide/.test(problem)));

  const wrongEnvironment = validateBuildEvidence(buildEvidence({ environment: "preview" }), commit);
  assert.equal(wrongEnvironment.ok, false);

  const wrongDigest = validateBuildEvidence(buildEvidence({ manifestSha512: "abc" }), commit);
  assert.equal(wrongDigest.ok, false);

  assert.equal(validateBuildEvidence(null, commit).ok, false);
  assert.equal(validateBuildEvidence(buildEvidence(), "").ok, false);
});

test("classifyReadiness distingue listo, no listo e inesperado", () => {
  assert.equal(classifyReadiness(200, { status: "ready" }), "ready");
  assert.equal(classifyReadiness(503, { status: "not_ready" }), "not_ready");
  assert.equal(classifyReadiness(500, { status: "error" }), "unexpected");
  assert.equal(classifyReadiness(200, null), "unexpected");
});

test("summarize separa avisos de fallos", () => {
  const summary = summarize([
    { name: "a", ok: true },
    { name: "b", ok: true, warning: true },
    { name: "c", ok: false },
  ]);
  assert.deepEqual(summary, { total: 3, passed: 2, warnings: 1, failures: 1, ok: false });
  assert.equal(summarize([{ name: "a", ok: true }]).ok, true);
});

test("validateEvidenceRecord acepta la evidencia registrada del repositorio", () => {
  const committed = readEvidence();
  assert.ok(committed, "debe existir docs/production/deployment-verification.json");
  assert.deepEqual(validateEvidenceRecord(committed), { ok: true, problems: [] });
});

test("validateEvidenceRecord rechaza registros incompletos o con fallos", () => {
  const failures = record();
  failures.summary = { ...failures.summary, ok: false, failures: 1 };
  assert.equal(validateEvidenceRecord(failures).ok, false);

  const noPages = record();
  noPages.checks = noPages.checks.filter((check) => check.name !== "page /");
  noPages.summary = { ...noPages.summary, total: noPages.checks.length, passed: noPages.checks.length };
  assert.equal(validateEvidenceRecord(noPages).ok, false);

  const insecure = record({ baseUrl: "http://example.test" });
  assert.equal(validateEvidenceRecord(insecure).ok, false);

  const badCommit = record({ expectedCommit: "abc" });
  assert.equal(validateEvidenceRecord(badCommit).ok, false);

  assert.equal(validateEvidenceRecord(null).ok, false);
});

test("readEvidence devuelve null cuando no existe el archivo", () => {
  assert.equal(readEvidence("docs/production/no-existe.json"), null);
});

test("buildEvidenceRecord produce un registro válido y sin ambigüedad de alcance", () => {
  const checks = [
    { name: "build-evidence", ok: true, detail: "ok" },
    { name: "liveness", ok: true, detail: "ok" },
    { name: "readiness", ok: true, warning: true, detail: "not_ready" },
    { name: "page /", ok: true, detail: "200" },
    ...Array.from({ length: 7 }, (_, index) => ({ name: `page /p${index}`, ok: true, detail: "200" })),
  ];
  const built = buildEvidenceRecord({
    baseUrl: DEFAULT_URL,
    expectedCommit: commit,
    checks,
    summary: summarize(checks),
  });
  assert.equal(built.schema, EVIDENCE_SCHEMA);
  assert.deepEqual(validateEvidenceRecord(built), { ok: true, problems: [] });
  assert.match(built.scope, /No es una auditoría de seguridad/);
});
