import assert from "node:assert/strict";
import test from "node:test";

import { handleIsabellaRequest } from "../lib/isabella/api.ts";
import { latidoHealth, latidoToyRun, loadLatidoConfig } from "../lib/isabella/latido.ts";

const TOKEN = "k".repeat(40);
const ENV = { LATIDO_G_URL: "http://latido-g:8080", LATIDO_G_TOKEN: TOKEN };
const TAMV_TOKEN = "a".repeat(40);
const HASH = "ab".repeat(32); // 64 caracteres hexadecimales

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

const validToyRun = {
  task: "toy-mlp-reference",
  steps: 10,
  seed: 7,
  loss_initial: 3.8,
  loss_final: 1.1,
  state_sha256: HASH,
  replay_exact: true,
  auto_deploy: false,
};

test("client fails closed without URL or token of at least 32 characters", () => {
  assert.deepEqual(loadLatidoConfig({}), { ok: false, code: "LATIDO_G_NOT_CONFIGURED" });
  assert.deepEqual(loadLatidoConfig({ LATIDO_G_URL: "http://latido-g:8080", LATIDO_G_TOKEN: "short" }), {
    ok: false,
    code: "LATIDO_G_NOT_CONFIGURED",
  });
});

test("client refuses cleartext http to public hosts, IPv6 literals and non-http schemes", () => {
  assert.equal(loadLatidoConfig({ LATIDO_G_URL: "http://example.com", LATIDO_G_TOKEN: TOKEN }).ok, false);
  assert.equal(loadLatidoConfig({ LATIDO_G_URL: "ftp://latido-g:8080", LATIDO_G_TOKEN: TOKEN }).ok, false);
  assert.equal(loadLatidoConfig({ LATIDO_G_URL: "http://[2001:db8::1]:8080", LATIDO_G_TOKEN: TOKEN }).ok, false);
  assert.equal(loadLatidoConfig({ LATIDO_G_URL: "http://[::1]:8080", LATIDO_G_TOKEN: TOKEN }).ok, false);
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

test("toy run accepts the full advertised shape", async () => {
  const good = fakeFetch(() => json(200, { success: true, data: validToyRun }));
  const ok = await latidoToyRun({ steps: 10, seed: 7 }, { env: ENV, fetchImpl: good });
  assert.equal(ok.ok, true);
  assert.equal(ok.data.state_sha256, HASH);
  assert.equal(ok.data.replay_exact, true);
  assert.equal(good.calls[0].url, "http://latido-g:8080/v1/toy/run");
  assert.equal(good.calls[0].init.method, "POST");
  assert.equal(good.calls[0].init.headers.Authorization, `Bearer ${TOKEN}`);
  assert.equal(good.calls[0].init.headers["Content-Type"], "application/json");
  assert.equal(good.calls[0].init.redirect, "error");
  assert.deepEqual(JSON.parse(good.calls[0].init.body), { steps: 10, seed: 7 });
});

test("toy run rejects missing, mistyped or unsafe fields", async () => {
  const cases = [
    { ...validToyRun, auto_deploy: true },
    { ...validToyRun, replay_exact: "yes" },
    { ...validToyRun, state_sha256: "ab" },
    { ...validToyRun, state_sha256: "Z".repeat(64) },
    { ...validToyRun, loss_final: "1.1" },
    { ...validToyRun, loss_initial: null },
    { ...validToyRun, steps: 1.5 },
    { task: validToyRun.task, auto_deploy: false, replay_exact: true },
  ];
  for (const data of cases) {
    const result = await latidoToyRun({ steps: 10, seed: 7 }, {
      env: ENV,
      fetchImpl: fakeFetch(() => json(200, { success: true, data })),
    });
    assert.deepEqual(result, { ok: false, status: 502, code: "LATIDO_G_BAD_RESPONSE" }, JSON.stringify(data));
  }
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
});

test("oversized responses are rejected while streaming, with or without content-length", async () => {
  const declared = fakeFetch(() => new Response("x".repeat(70_000), { status: 200, headers: { "content-length": "70000" } }));
  assert.equal((await latidoHealth({ env: ENV, fetchImpl: declared })).code, "LATIDO_G_RESPONSE_TOO_LARGE");

  let pulled = 0;
  const chunk = new TextEncoder().encode("x".repeat(16_384));
  const endless = new ReadableStream({
    pull(controller) {
      pulled += 1;
      controller.enqueue(chunk);
    },
  });
  const streaming = fakeFetch(() => new Response(endless, { status: 200 }));
  const result = await latidoHealth({ env: ENV, fetchImpl: streaming });
  assert.equal(result.code, "LATIDO_G_RESPONSE_TOO_LARGE");
  assert.ok(pulled <= 6, `read ${pulled} chunks before cutting off; expected a bounded read`);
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
    { env, governanceAuthorize: () => ({ ok: true, allowed: true, revision: 1, matchedRuleIds: ["test-allow"] }) },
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
    { env, governanceAuthorize: () => ({ ok: true, allowed: true, revision: 1, matchedRuleIds: ["test-allow"] }) },
  );
  assert.equal(badSteps.status, 422);
  assert.equal((await badSteps.json()).error, "INVALID_STEPS");
});
