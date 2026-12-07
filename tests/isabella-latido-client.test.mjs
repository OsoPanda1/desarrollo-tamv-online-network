import assert from "node:assert/strict";
import test from "node:test";

import { handleIsabellaRequest } from "../lib/isabella/api.ts";
import { latidoHealth, latidoToyRun, loadLatidoConfig } from "../lib/isabella/latido.ts";

const TOKEN = "k".repeat(40);
const ENV = { LATIDO_G_URL: "http://latido-g:8080", LATIDO_G_TOKEN: TOKEN };
const TAMV_TOKEN = "a".repeat(40);

function fakeFetch(handler) {
  const calls = [];
  const fn = async (url, init) => {
    calls.push({ url: String(url), init });
    return handler(String(url), init);
  };
  fn.calls = calls;
  return fn;
}

const json = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

test("client fails closed without URL or token of at least 32 characters", () => {
  assert.deepEqual(loadLatidoConfig({}), { ok: false, code: "LATIDO_G_NOT_CONFIGURED" });
  assert.deepEqual(loadLatidoConfig({ LATIDO_G_URL: "http://latido-g:8080", LATIDO_G_TOKEN: "short" }), {
    ok: false,
    code: "LATIDO_G_NOT_CONFIGURED",
  });
});

test("client refuses cleartext http to public hosts and non-http schemes", () => {
  const publicHttp = loadLatidoConfig({ LATIDO_G_URL: "http://example.com", LATIDO_G_TOKEN: TOKEN });
  assert.equal(publicHttp.ok, false);
  const ftp = loadLatidoConfig({ LATIDO_G_URL: "ftp://latido-g:8080", LATIDO_G_TOKEN: TOKEN });
  assert.equal(ftp.ok, false);
  assert.equal(loadLatidoConfig({ LATIDO_G_URL: "https://latido.example.com", LATIDO_G_TOKEN: TOKEN }).ok, true);
  assert.equal(loadLatidoConfig({ LATIDO_G_URL: "http://127.0.0.1:8080", LATIDO_G_TOKEN: TOKEN }).ok, true);
});

test("health call sends bearer token, disables redirects and never calls without config", async () => {
  const fetchImpl = fakeFetch(() => json(200, { status: "ok", auto_deploy: false }));
  const result = await latidoHealth({ env: ENV, fetchImpl });
  assert.equal(result.ok, true);
  assert.equal(fetchImpl.calls[0].url, "http://latido-g:8080/healthz");
  assert.equal(fetchImpl.calls[0].init.headers.Authorization, `Bearer ${TOKEN}`);
  assert.equal(fetchImpl.calls[0].init.redirect, "error");

  const unconfigured = fakeFetch(() => json(200, {}));
  const none = await latidoHealth({ env: {}, fetchImpl: unconfigured });
  assert.deepEqual(none, { ok: false, status: 503, code: "LATIDO_G_NOT_CONFIGURED" });
  assert.equal(unconfigured.calls.length, 0);
});

test("toy run returns upstream data only when auto_deploy is false and shape is valid", async () => {
  const good = fakeFetch(() =>
    json(200, {
      success: true,
      data: { task: "toy-mlp-reference", steps: 10, seed: 7, loss_initial: 3, loss_final: 1, state_sha256: "ab", replay_exact: true, auto_deploy: false },
    }),
  );
  const ok = await latidoToyRun({ steps: 10, seed: 7 }, { env: ENV, fetchImpl: good });
  assert.equal(ok.ok, true);
  assert.equal(ok.data.replay_exact, true);
  assert.deepEqual(JSON.parse(good.calls[0].init.body), { steps: 10, seed: 7 });

  const unsafe = fakeFetch(() =>
    json(200, { success: true, data: { auto_deploy: true, replay_exact: true } }),
  );
  const rejected = await latidoToyRun({ steps: 10, seed: 7 }, { env: ENV, fetchImpl: unsafe });
  assert.deepEqual(rejected, { ok: false, status: 502, code: "LATIDO_G_BAD_RESPONSE" });
});

test("upstream errors are normalized and bodies are not forwarded", async () => {
  const unauthorized = fakeFetch(() => json(401, { success: false, error: "UNAUTHORIZED", secret: "x" }));
  const r1 = await latidoHealth({ env: ENV, fetchImpl: unauthorized });
  assert.deepEqual(r1, { ok: false, status: 503, code: "UNAUTHORIZED" });
  assert.equal("secret" in r1, false);

  const down = fakeFetch(() => {
    throw new TypeError("fetch failed");
  });
  assert.deepEqual(await latidoHealth({ env: ENV, fetchImpl: down }), {
    ok: false,
    status: 504,
    code: "LATIDO_G_UNAVAILABLE",
  });

  const huge = fakeFetch(() => new Response("x".repeat(70_000), { status: 200 }));
  assert.equal((await latidoHealth({ env: ENV, fetchImpl: huge })).code, "LATIDO_G_RESPONSE_TOO_LARGE");
});

test("ISA-API latido routes require the internal token and fail closed without LATIDO-G", async () => {
  const env = { TAMV_INTERNAL_API_TOKEN: TAMV_TOKEN };
  const unauth = await handleIsabellaRequest(
    new Request("http://t/api/v1/isabella/latido/status"),
    ["latido", "status"],
    { env },
  );
  assert.equal(unauth.status, 401);

  const status = await handleIsabellaRequest(
    new Request("http://t/api/v1/isabella/latido/status", { headers: { Authorization: `Bearer ${TAMV_TOKEN}` } }),
    ["latido", "status"],
    { env },
  );
  assert.equal(status.status, 503);
  assert.equal((await status.json()).error, "LATIDO_G_NOT_CONFIGURED");

  const badSteps = await handleIsabellaRequest(
    new Request("http://t/api/v1/isabella/latido/toy-run", {
      method: "POST",
      headers: { Authorization: `Bearer ${TAMV_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify({ steps: 100000 }),
    }),
    ["latido", "toy-run"],
    { env },
  );
  assert.equal(badSteps.status, 422);
  assert.equal((await badSteps.json()).error, "INVALID_STEPS");
});
