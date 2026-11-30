import assert from "node:assert/strict";
import test from "node:test";
import {
  CollaborationApiError,
  collaborationFetch,
  getMigrationActions,
  getPromotionActions,
  getReviewAvailability,
  getTransitionOptions,
  isGithubAuthorizationUrl,
  parseLineList,
  safeExternalUrl,
  utcDateTimeLocalToIso,
} from "../components/portal/collaboration-utils.ts";

function contribution(overrides = {}) {
  return {
    id: "contribution-1",
    projectId: "project-1",
    proposerId: "author",
    title: "Contribución de prueba",
    summary: "Resumen de prueba con suficiente longitud para el contrato.",
    requestedPath: "apps/example/",
    contributionType: "feature",
    requiresDatabaseMigration: false,
    state: "review",
    revision: 2,
    externalCode: true,
    securityReviewRequired: true,
    sourceUrl: null,
    connectorManifest: null,
    scanStatus: "passed",
    scanEvidenceSha256: "c".repeat(64),
    scanResult: null,
    stagingPrNumber: 42,
    stagingPrUrl: null,
    baseSha: "a".repeat(40),
    headSha: "b".repeat(40),
    createdAtUtc: "2026-01-01T00:00:00.000Z",
    updatedAtUtc: "2026-01-01T00:00:00.000Z",
    closedAtUtc: null,
    ...overrides,
  };
}

function review(overrides = {}) {
  return {
    id: "review-1",
    contributionId: "contribution-1",
    reviewerId: "reviewer",
    kind: "security",
    outcome: "approved",
    feedback: "Revisión de prueba con feedback suficiente.",
    evidenceUrl: null,
    evidenceSha256: null,
    conflictOfInterest: false,
    revision: 2,
    createdAtUtc: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

test("normaliza listas sin duplicados y convierte fechas locales como UTC", () => {
  assert.deepEqual(parseLineList(" apps/one/\napps/two/, apps/one/ "), ["apps/one/", "apps/two/"]);
  assert.equal(utcDateTimeLocalToIso("2026-11-16T12:30"), "2026-11-16T12:30:00.000Z");
  assert.equal(utcDateTimeLocalToIso("no-es-fecha"), null);
});

test("solo acepta enlaces externos seguros y la URL real de autorización de GitHub", () => {
  assert.equal(safeExternalUrl("https://example.com/evidencia"), "https://example.com/evidencia");
  assert.equal(safeExternalUrl("javascript:alert(1)"), null);
  assert.equal(safeExternalUrl("file:///tmp/privado"), null);
  assert.equal(isGithubAuthorizationUrl("https://github.com/login/oauth/authorize?state=test"), true);
  assert.equal(isGithubAuthorizationUrl("https://github.com.ejemplo.com/login/oauth/authorize"), false);
  assert.equal(isGithubAuthorizationUrl("http://github.com/login/oauth/authorize"), false);
});

test("expone únicamente acciones de gobernanza válidas para cada estado", () => {
  assert.deepEqual(getMigrationActions("planned"), ["authorize", "failed"]);
  assert.deepEqual(getMigrationActions("applied"), ["verified", "rolled_back", "failed"]);
  assert.deepEqual(getMigrationActions("rolled_back"), []);
  assert.deepEqual(getPromotionActions("authorized"), ["promoted", "rolled_back", "failed"]);
  assert.deepEqual(getPromotionActions("promoted"), ["verified", "rolled_back", "failed"]);
  assert.deepEqual(getPromotionActions("failed"), []);
});

test("la revisión local respeta estado, escaneo, autoría y categorías ya registradas", () => {
  const current = contribution();
  assert.deepEqual(getReviewAvailability(current, [], "reviewer").kinds, ["security", "license", "interface", "general"]);
  assert.equal(getReviewAvailability(current, [], "author").available, false);
  assert.equal(getReviewAvailability(contribution({ state: "development" }), [], "reviewer").available, false);
  assert.equal(getReviewAvailability(contribution({ scanStatus: "failed" }), [], "reviewer").available, false);
  assert.deepEqual(getReviewAvailability(current, [review()], "reviewer").kinds, ["license", "interface", "general"]);
});

test("las transiciones locales reutilizan el flujo real y no autorizan por sí solas", () => {
  const ready = getTransitionOptions(contribution({ state: "development" }), [], false);
  assert.equal(ready.find((option) => option.toState === "review")?.allowed, true);
  const blocked = getTransitionOptions(contribution({ state: "development", headSha: null }), [], false);
  assert.equal(blocked.find((option) => option.toState === "review")?.allowed, false);
  const closed = getTransitionOptions(contribution({ state: "migration" }), [], false);
  assert.equal(closed.find((option) => option.toState === "closed")?.allowed, false);
});

test("collaborationFetch fija same-origin y no refleja cuerpos de error privados", async () => {
  const originalFetch = globalThis.fetch;
  let capturedInit;
  globalThis.fetch = async (_url, init) => {
    capturedInit = init;
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { "Content-Type": "application/json" } });
  };
  try {
    const result = await collaborationFetch("/api/v1/collaboration/projects");
    assert.deepEqual(result, { ok: true });
    assert.equal(capturedInit.credentials, "same-origin");
    assert.equal(capturedInit.cache, "no-store");
    assert.equal(capturedInit.headers.get("Accept"), "application/json");
  } finally {
    globalThis.fetch = originalFetch;
  }

  globalThis.fetch = async () => new Response(JSON.stringify({ secret: "dato-privado" }), { status: 403 });
  try {
    await assert.rejects(collaborationFetch("/api/v1/collaboration/grants"), (error) => {
      assert.ok(error instanceof CollaborationApiError);
      assert.equal(error.status, 403);
      assert.equal(error.message, "No tienes permiso para esta acción.");
      assert.ok(!error.message.includes("dato-privado"));
      return true;
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});
