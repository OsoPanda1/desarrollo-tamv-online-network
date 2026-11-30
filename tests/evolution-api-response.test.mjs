import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { buildEvolutionRegistryResponse } from "../lib/governance/evolution-api-response.ts";

const TOKEN = "tamv-internal-evolution-token-2026-11-30";
const registry = {
  schema_version: "tamv-evolution-registry/v1",
  policy: { rule: "SPECIFIED != IMPLEMENTED" },
  systems: [{ id: "BOOKPI", status: "proposed" }],
};

test("returns 503 and no-store when server token is not configured", async () => {
  const response = buildEvolutionRegistryResponse(new Request("https://tamv.example/api/v1/governance/evolution"), registry, undefined);
  assert.equal(response.status, 503);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.deepEqual(await response.json(), { error: "evolution_api_not_configured" });
});

test("returns 401 and Bearer challenge for missing or wrong credentials", async () => {
  const response = buildEvolutionRegistryResponse(new Request("https://tamv.example/api/v1/governance/evolution", { headers: { authorization: "Bearer wrong-token-value-which-is-long-enough" } }), registry, TOKEN);
  assert.equal(response.status, 401);
  assert.match(response.headers.get("www-authenticate") ?? "", /^Bearer/u);
  assert.deepEqual(await response.json(), { error: "unauthorized" });
});

test("returns the stable registry payload only for valid credentials", async () => {
  const response = buildEvolutionRegistryResponse(new Request("https://tamv.example/api/v1/governance/evolution", { headers: { authorization: `Bearer ${TOKEN}` } }), registry, TOKEN);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "private, no-store");
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  const body = await response.text();
  assert.deepEqual(JSON.parse(body), registry);
  assert.equal(response.headers.get("etag"), `"${createHash("sha256").update(body).digest("hex")}"`);
});

test("returns 304 only when the exact response ETag matches", async () => {
  const first = buildEvolutionRegistryResponse(new Request("https://tamv.example/api/v1/governance/evolution", { headers: { authorization: `Bearer ${TOKEN}` } }), registry, TOKEN);
  const etag = first.headers.get("etag");
  assert.ok(etag);
  const second = buildEvolutionRegistryResponse(new Request("https://tamv.example/api/v1/governance/evolution", { headers: { authorization: `Bearer ${TOKEN}`, "if-none-match": etag! } }), registry, TOKEN);
  assert.equal(second.status, 304);
  assert.equal(await second.text(), "");
});

test("invalid credentials cannot retrieve registry details", async () => {
  const response = buildEvolutionRegistryResponse(new Request("https://tamv.example/api/v1/governance/evolution"), registry, TOKEN);
  const body = await response.text();
  assert.equal(response.status, 401);
  assert.equal(body.includes("BOOKPI"), false);
});
