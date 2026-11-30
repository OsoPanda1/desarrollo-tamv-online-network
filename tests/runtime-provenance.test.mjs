import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";
import { verifyRuntimeProvenance } from "../lib/governance/runtime-provenance.ts";

const AT = "2026-11-30T00:00:00.000Z";

test("runtime provenance is always fail-closed even when local checks pass", () => {
  const status = verifyRuntimeProvenance({
    evaluatedAt: AT,
    receiptChainIntegrity: true,
    ledgerIntegrity: true,
    receiptLedgerIntegrity: true,
  });

  assert.equal(status.verified, false);
  assert.equal(status.status, "not-integrated");
  assert.equal(status.evaluatedAt, AT);
  assert.deepEqual(status.checks, {
    receiptChainIntegrity: true,
    ledgerIntegrity: true,
    receiptLedgerIntegrity: true,
  });
  assert.ok(status.reasons.includes("external-anchor-not-integrated"));
  assert.ok(status.reasons.includes("signature-not-integrated"));
  assert.ok(status.reasons.includes("pqc-not-used"));
  assert.equal(JSON.stringify(status).includes("true"), true);
});

test("invalid local inputs are reported as unavailable instead of trusted", () => {
  const status = verifyRuntimeProvenance({
    evaluatedAt: "30/11/2026",
    receiptChainIntegrity: "yes",
    ledgerIntegrity: 1,
  });

  assert.equal(status.verified, false);
  assert.equal(status.evaluatedAt, null);
  assert.deepEqual(status.checks, {
    receiptChainIntegrity: null,
    ledgerIntegrity: null,
    receiptLedgerIntegrity: null,
  });
  assert.ok(status.reasons.includes("evaluated-at-invalid"));
  assert.ok(status.reasons.includes("receipt-ledger-binding-not-available"));
});

test("the documented contract is wired to a public read-only route", () => {
  const route = readFileSync(
    resolve(process.cwd(), "app/api/v1/governance/provenance/route.ts"),
    "utf8",
  );
  assert.match(route, /export async function GET/);
  assert.match(route, /verifyRuntimeProvenance/);
  assert.match(route, /new Date\(\)\.toISOString\(\)/);
  assert.doesNotMatch(route, /fetch\(|process\.env\./);
});
