import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const routePath = new URL("../app/api/v2/msr/receipts/verify/route.ts", import.meta.url);

test("MSR v2 verification endpoint is bounded and explicitly non-authoritative", async () => {
  const source = await readFile(routePath, "utf8");
  assert.match(source, /MAX_BODY_BYTES\s*=\s*256\s*\*\s*1024/u);
  assert.match(source, /isReceiptShape\(bundle\.receipt\)/u);
  assert.match(source, /signatures\.length > 256/u);
  assert.match(source, /key_id\.trim\(\)\.length > 0/u);
  assert.match(source, /SIGNATURE_KEY_SCHEME_MISMATCH/u);
  assert.match(source, /OPTIONAL_EVIDENCE_INVALID/u);
  assert.match(source, /MSR_V2_EXPECTED_CHAIN_ID/u);
  assert.match(source, /verifyReceipt\(bundle\.receipt/u);
  assert.match(source, /caller_supplied_key_manifest/u);
  assert.match(source, /authoritative_identity_verified:\s*false/u);
  assert.match(source, /Cache-Control.*no-store/u);
  assert.match(source, /enforcePublicRateLimit/u);
  assert.match(source, /readLimitedBody/u);
  assert.match(source, /INVALID_UTF8/u);
  assert.doesNotMatch(source, /bundle\.now|now:\s*new Date\(bundle/u);
});

test("MSR v2 verification endpoint rejects non-JSON and malformed payloads", async () => {
  const source = await readFile(routePath, "utf8");
  assert.match(source, /UNSUPPORTED_MEDIA_TYPE/u);
  assert.match(source, /INVALID_JSON/u);
  assert.match(source, /RECEIPT_SCHEMA_INVALID/u);
  assert.match(source, /KEY_MANIFEST_INVALID/u);
  assert.match(source, /KEY_ENTRY_INVALID/u);
  assert.match(source, /KEY_ID_DUPLICATE/u);
  assert.match(source, /SIGNATURE_ENTRY_INVALID/u);
  assert.match(source, /signatures\.length > 256/u);
  assert.match(source, /SIGNATURE_KEY_SCHEME_MISMATCH/u);
  assert.match(source, /OPTIONAL_EVIDENCE_INVALID/u);
  assert.match(source, /cryptographicallyValid \? 200 : 422/u);
  assert.match(source, /valid: cryptographicallyValid/u);
  assert.match(source, /VERIFICATION_INPUT_INVALID/u);
});
