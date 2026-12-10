import assert from "node:assert/strict";
import test from "node:test";
import { assertPatRightAllowed, getPatComplianceProfile, resolvePatJurisdiction } from "../lib/compliance/pat-jurisdiction.ts";

test("jurisdiction profiles are fail-closed for unknown values", () => {
  assert.equal(resolvePatJurisdiction("mx"), "MX");
  assert.equal(resolvePatJurisdiction("EU"), "EU");
  assert.equal(resolvePatJurisdiction("unknown", "BR"), "BR");
  assert.equal(resolvePatJurisdiction("unknown"), null);
});

test("rights workflow is explicit and bounded", () => {
  const eu = getPatComplianceProfile("EU");
  assert.ok(eu.rights.includes("access"));
  assert.ok(eu.rights.includes("erasure"));
  assert.equal(eu.privacyByDesign, true);
  assert.doesNotThrow(() => assertPatRightAllowed("US-CA", "opt_out_admt"));
  assert.throws(() => assertPatRightAllowed("MX", "opt_out_admt"), /PAT_RIGHT_NOT_SUPPORTED_FOR_JURISDICTION/);
  assert.throws(() => assertPatRightAllowed("MX", "portability"), /PAT_RIGHT_NOT_SUPPORTED_FOR_JURISDICTION/);
  assert.throws(() => assertPatRightAllowed("CA", "erasure"), /PAT_RIGHT_NOT_SUPPORTED_FOR_JURISDICTION/);
});
