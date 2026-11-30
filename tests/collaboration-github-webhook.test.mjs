import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import {
  evaluateGithubEvidenceUpdate,
  matchesGithubRepository,
  normalizeGithubWebhookEvent,
  parseGithubPullRequestUrl,
  verifyGithubWebhookSignature,
} from "../lib/collaboration/github-webhook.ts";

const TEST_SECRET = "unit-test-webhook-secret-2026-long-enough";

function signatureFor(body, secret = TEST_SECRET) {
  return `sha256=${createHmac("sha256", secret).update(body).digest("hex")}`;
}

function makePayload() {
  return {
    eventName: "pull_request",
    deliveryId: "delivery-123",
    action: "opened",
    repository: { full_name: "tamv/staging", default_branch: "main" },
    pull_request: {
      number: 42,
      html_url: "https://github.com/tamv/staging/pull/42",
      state: "open",
      merged: false,
      merge_commit_sha: null,
      head: { sha: "a".repeat(40), ref: "feature/external" },
      base: { sha: "b".repeat(40), ref: "main" },
      user: { login: "external-dev" },
    },
    sender: { login: "external-dev" },
  };
}

test("extrae solo URLs canónicas de pull request de GitHub", () => {
  assert.deepEqual(parseGithubPullRequestUrl("https://github.com/TAMV/staging/pull/42"), {
    repository: "TAMV/staging",
    number: 42,
    url: "https://github.com/TAMV/staging/pull/42",
  });
  for (const value of [
    null,
    "http://github.com/tamv/staging/pull/42",
    "https://github.com/tamv/staging/pull/0",
    "https://github.com/tamv/staging/pull/42?token=value",
    "https://github.com.evil.example/tamv/staging/pull/42",
    "https://github.com/tamv/staging/issues/42",
    "https://github.com/tamv/staging/pull/9007199254740992",
  ]) {
    assert.equal(parseGithubPullRequestUrl(value), null, String(value));
  }
});

test("compara repositorios completos o nombres cortos con propietario explícito", () => {
  assert.equal(matchesGithubRepository("TAMV/staging", "tamv/staging"), true);
  assert.equal(matchesGithubRepository("tamv/staging", "other/staging"), false);
  assert.equal(matchesGithubRepository("staging", "tamv/staging", "TAMV"), true);
  assert.equal(matchesGithubRepository("staging", "other/staging", "tamv"), false);
  assert.equal(matchesGithubRepository("staging", "tamv/staging"), false);
});

test("invalida la revisión y la autorización solo cuando cambia el head o base vinculado", () => {
  const currentHeadSha = "a".repeat(40);
  const currentBaseSha = "b".repeat(40);
  const unchanged = evaluateGithubEvidenceUpdate({
    currentHeadSha,
    currentBaseSha,
    nextHeadSha: currentHeadSha.toUpperCase(),
    nextBaseSha: currentBaseSha,
    state: "authorization",
  });
  assert.deepEqual(unchanged, { gitContextChanged: false, invalidatesEvidence: false, nextState: "authorization" });

  const firstLink = evaluateGithubEvidenceUpdate({
    currentHeadSha: null,
    currentBaseSha: null,
    nextHeadSha: currentHeadSha,
    nextBaseSha: currentBaseSha,
    state: "review",
  });
  assert.deepEqual(firstLink, { gitContextChanged: false, invalidatesEvidence: false, nextState: "review" });

  for (const state of ["development", "review", "authorization"]) {
    const changed = evaluateGithubEvidenceUpdate({
      currentHeadSha,
      currentBaseSha,
      nextHeadSha: "d".repeat(40),
      nextBaseSha: currentBaseSha,
      state,
    });
    assert.deepEqual(changed, { gitContextChanged: true, invalidatesEvidence: true, nextState: "development" });
  }
});

test("invalida la evidencia cuando cambia el repositorio o el número de pull request vinculado", () => {
  const currentHeadSha = "a".repeat(40);
  const currentBaseSha = "b".repeat(40);
  const changedRepository = evaluateGithubEvidenceUpdate({
    currentHeadSha,
    currentBaseSha,
    nextHeadSha: currentHeadSha,
    nextBaseSha: currentBaseSha,
    currentRepository: "tamv/staging",
    nextRepository: "tamv/other-staging",
    currentPullRequestNumber: 42,
    nextPullRequestNumber: 42,
    state: "review",
  });
  assert.deepEqual(changedRepository, { gitContextChanged: true, invalidatesEvidence: true, nextState: "development" });

  const changedNumber = evaluateGithubEvidenceUpdate({
    currentHeadSha,
    currentBaseSha,
    nextHeadSha: currentHeadSha,
    nextBaseSha: currentBaseSha,
    currentRepository: "TAMV/staging",
    nextRepository: "tamv/staging",
    currentPullRequestNumber: 42,
    nextPullRequestNumber: 43,
    state: "authorization",
  });
  assert.deepEqual(changedNumber, { gitContextChanged: true, invalidatesEvidence: true, nextState: "development" });
});

test("verifies a valid HMAC-SHA256 webhook signature", () => {
  const body = new TextEncoder().encode('{"action":"opened"}');
  assert.equal(verifyGithubWebhookSignature(body, signatureFor(body), TEST_SECRET), true);
});

test("rejects tampered bodies, malformed signatures and missing headers", () => {
  const body = new TextEncoder().encode('{"action":"opened"}');
  const valid = signatureFor(body);
  const tamperedBody = new TextEncoder().encode('{"action":"closed"}');

  assert.equal(verifyGithubWebhookSignature(tamperedBody, valid, TEST_SECRET), false);
  assert.equal(verifyGithubWebhookSignature(body, "sha256=abc", TEST_SECRET), false);
  assert.equal(verifyGithubWebhookSignature(body, "sha1=abc", TEST_SECRET), false);
  assert.equal(verifyGithubWebhookSignature(body, null, TEST_SECRET), false);
});

test("rejects absent and short webhook secrets", () => {
  const body = new TextEncoder().encode("payload");
  assert.equal(verifyGithubWebhookSignature(body, signatureFor(body), ""), false);
  assert.equal(verifyGithubWebhookSignature(body, signatureFor(body), "short"), false);
});

test("normaliza un pull request abierto sin aplicar un allowlist de repositorios", () => {
  const payload = makePayload();
  payload.repository.full_name = "external/staging";
  payload.pull_request.html_url = "https://github.com/external/staging/pull/42";
  const normalized = normalizeGithubWebhookEvent(payload);

  assert.deepEqual(normalized, {
    eventName: "pull_request",
    action: "opened",
    repository: "external/staging",
    deliveryId: "delivery-123",
    pullRequest: {
      number: 42,
      url: "https://github.com/external/staging/pull/42",
      state: "open",
      merged: false,
      mergeCommitSha: null,
      headSha: "a".repeat(40),
      baseSha: "b".repeat(40),
      headRef: "feature/external",
      baseRef: "main",
      authorLogin: "external-dev",
    },
  });
});

test("accepts a GitHub bot as the pull-request author", () => {
  const payload = makePayload();
  payload.pull_request.user.login = "dependabot[bot]";
  assert.equal(normalizeGithubWebhookEvent(payload)?.pullRequest?.authorLogin, "dependabot[bot]");
});

test("normalizes a merged pull request and its merge commit", () => {
  const payload = makePayload();
  payload.action = "closed";
  payload.pull_request.state = "closed";
  payload.pull_request.merged = true;
  payload.pull_request.merge_commit_sha = "C".repeat(40);
  const normalized = normalizeGithubWebhookEvent(payload);

  assert.equal(normalized?.action, "closed");
  assert.equal(normalized?.pullRequest?.merged, true);
  assert.equal(normalized?.pullRequest?.mergeCommitSha, "c".repeat(40));
});

test("no atribuye el pull request al sender cuando falta el autor", () => {
  const payload = makePayload();
  delete payload.pull_request.user;
  assert.equal(normalizeGithubWebhookEvent(payload), null);
});

test("rechaza acciones no soportadas y estados incompatibles", () => {
  for (const mutate of [
    (payload) => { payload.action = "labeled"; },
    (payload) => { payload.action = "opened"; payload.pull_request.state = "closed"; },
    (payload) => { payload.action = "closed"; payload.pull_request.state = "open"; },
    (payload) => { payload.pull_request.html_url = "https://github.com/otro/staging/pull/42"; },
  ]) {
    const payload = makePayload();
    mutate(payload);
    assert.equal(normalizeGithubWebhookEvent(payload), null);
  }
});

test("ignores non-PR events and payloads without pull-request data", () => {
  const push = makePayload();
  push.eventName = "push";
  const missingPullRequest = makePayload();
  delete missingPullRequest.pull_request;

  assert.equal(normalizeGithubWebhookEvent(push), null);
  assert.equal(normalizeGithubWebhookEvent(missingPullRequest), null);
});

test("requires the pull-request base ref to be main", () => {
  const payload = makePayload();
  payload.pull_request.base.ref = "develop";
  assert.equal(normalizeGithubWebhookEvent(payload), null);
});

test("rejects invalid PR numbers and malformed SHAs", () => {
  for (const number of [0, -1, 1.5, Number.NaN]) {
    const payload = makePayload();
    payload.pull_request.number = number;
    assert.equal(normalizeGithubWebhookEvent(payload), null);
  }

  for (const sha of ["abc123", "g".repeat(40), "a".repeat(41)]) {
    const headPayload = makePayload();
    headPayload.pull_request.head.sha = sha;
    const basePayload = makePayload();
    basePayload.pull_request.base.sha = sha;
    const mergePayload = makePayload();
    mergePayload.pull_request.merge_commit_sha = sha;
    assert.equal(normalizeGithubWebhookEvent(headPayload), null);
    assert.equal(normalizeGithubWebhookEvent(basePayload), null);
    assert.equal(normalizeGithubWebhookEvent(mergePayload), null);
  }
});

test("accepts only credential-free HTTPS GitHub URLs", () => {
  const invalidUrls = [
    "http://github.com/tamv/staging/pull/42",
    "https://user:pass@github.com/tamv/staging/pull/42",
    "https://github.com.evil.example/tamv/staging/pull/42",
    "https://github.com:8443/tamv/staging/pull/42",
    "https://github.com/tamv/staging/pull/42?secret=1",
    "https://github.com/",
    "/tamv/staging/pull/42",
  ];

  for (const url of invalidUrls) {
    const payload = makePayload();
    payload.pull_request.html_url = url;
    assert.equal(normalizeGithubWebhookEvent(payload), null, url);
  }
});

test("rejects missing or malformed required event metadata", () => {
  const mutations = [
    (payload) => { delete payload.eventName; },
    (payload) => { payload.action = ""; },
    (payload) => { delete payload.deliveryId; },
    (payload) => { payload.deliveryId = "bad delivery"; },
    (payload) => { payload.repository.full_name = "not-a-repository"; },
    (payload) => { payload.pull_request.state = "unknown"; },
    (payload) => { delete payload.pull_request.head.ref; },
    (payload) => { delete payload.pull_request.base.sha; },
    (payload) => { delete payload.pull_request.user; delete payload.sender; },
  ];

  for (const mutate of mutations) {
    const payload = makePayload();
    mutate(payload);
    assert.equal(normalizeGithubWebhookEvent(payload), null);
  }
});
