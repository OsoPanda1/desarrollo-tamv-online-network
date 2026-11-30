import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { readAndValidateAuditResponse } from "../scripts/check-audit-response.mjs";

const read = (path) => readFileSync(resolve(process.cwd(), path), "utf8");

test("the 2026-11-30 audit response satisfies its machine-readable contract", () => {
  const { document, errors } = readAndValidateAuditResponse();
  assert.deepEqual(errors, []);
  assert.equal(document.schema_version, "tamv-audit-response/v1");
  assert.equal(document.audit.independent_estimate_percent, 60);
  assert.equal(document.findings.length, 10);
});

test("the audit response records the implemented and pending findings without overclaiming", () => {
  const { document } = readAndValidateAuditResponse();
  const byId = new Map(document.findings.map((finding) => [finding.id, finding]));
  assert.equal(byId.get("A-01").status, "partially_implemented");
  assert.ok(byId.get("A-01").remaining.length > 0);
  assert.equal(byId.get("A-02").status, "implemented");
  assert.equal(byId.get("A-05").status, "implemented");
  assert.equal(byId.get("A-06").status, "not_verifiable_in_repo");
  assert.equal(byId.get("A-10").status, "implemented");

  const narrative = read("docs/governance/audit-2026-11-30-response.md");
  assert.match(narrative, /no es una certificaci[oó]n/iu);
  assert.match(narrative, /implemented_unverified/);
});

test("the internal evolution endpoint is classified as a private GET route", () => {
  const contract = read("tests/public-api-openapi.test.mjs");
  assert.match(contract, /privateGets = new Set\(\[[\s\S]*"\/api\/v1\/governance\/evolution"[\s\S]*\]\)/u);
});

test("the ambiguous-write migration keeps valid PL/pgSQL dollar quoting", () => {
  const migration = read("migrations/0009_ambiguous_write_recovery.sql");
  assert.match(migration, /AS \$\$\nBEGIN RAISE EXCEPTION 'governance ledger tables cannot be truncated'/u);
  assert.doesNotMatch(migration, /AS \$\n/u);
  assert.match(migration, /CREATE TABLE IF NOT EXISTS public\.governance_operations/u);
  assert.match(migration, /UNIQUE \(tenant_id, operation_name, idempotency_key\)/u);
  assert.match(migration, /governance_operation_events_no_update/u);
});

test("CI caches the Next.js build and runs the audit response check", () => {
  const ci = read(".github/workflows/ci.yml");
  assert.match(ci, /\.next\/cache/u);
  assert.match(ci, /governance:audit-check/u);
  assert.match(ci, /pnpm install --frozen-lockfile/u);
  assert.match(ci, /pnpm typecheck/u);
  assert.match(ci, /pnpm build/u);
});

test("every action used by the license and SBOM workflow is pinned to a full commit SHA", () => {
  const workflow = read(".github/workflows/license-compliance.yml");
  const references = [...workflow.matchAll(/uses:\s*([^\s#]+)/gu)].map((match) => match[1]);
  assert.ok(references.length >= 9);
  for (const reference of references) {
    assert.match(reference, /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+)?@[a-f0-9]{40}$/u, `unpinned action: ${reference}`);
  }
});
