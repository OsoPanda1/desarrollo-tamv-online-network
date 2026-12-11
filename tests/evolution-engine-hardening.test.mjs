import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";

const read = (path) => readFileSync(resolve(process.cwd(), path), "utf8");

test("the evolution health probe never echoes the driver error in the response", () => {
  const source = read("app/api/evolution-engine/health/route.ts");
  assert.equal(/e\.message|error\.message|stack/.test(source), false, "must not expose raw error text");
  assert.match(source, /checks\.database = "error"/);
  assert.match(source, /cache-control|Cache-Control/);
  assert.match(source, /no-store/);
});

test("the evolution webhook fails closed, bounds the body and handles bad JSON", () => {
  const source = read("app/api/evolution-engine/webhook/route.ts");
  assert.match(source, /readRawBody\(request, MAX_WEBHOOK_BYTES\)/);
  assert.match(source, /GITHUB_WEBHOOK_SECRET/);
  assert.match(source, /secret\.length < 32/);
  assert.match(source, /validatePushScan\(payload/);
  assert.match(source, /GITHUB_OWNER/);
  assert.match(source, /, 503\)/);
  assert.match(source, /, 413\)/);
  assert.match(source, /try \{\s*payload = JSON\.parse/);
  assert.equal(/await request\.text\(\)/.test(source), false, "must not read an unbounded body");
  assert.match(source, /try \{\s*await enqueueWebhookScan/);
});
