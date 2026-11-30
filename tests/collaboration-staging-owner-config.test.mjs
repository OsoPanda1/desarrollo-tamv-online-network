import assert from "node:assert/strict";
import test from "node:test";
import { createHmac } from "node:crypto";
import {
  matchesGithubRepository,
  resolveConfiguredStagingRepositoryOwner,
  normalizeGithubWebhookEvent,
  verifyGithubWebhookSignature,
} from "../lib/collaboration/github-webhook.ts";

test("staging owner must be configured explicitly and be a valid GitHub owner", () => {
  for (const value of [undefined, null, "", "   ", "owner/name", "-owner", "owner-", "owner with spaces", "owner@domain"]) {
    assert.equal(resolveConfiguredStagingRepositoryOwner(value), null, String(value));
  }

  assert.equal(resolveConfiguredStagingRepositoryOwner("TAMVONLINE"), "TAMVONLINE");
  assert.equal(resolveConfiguredStagingRepositoryOwner("  OsoPanda1  "), "OsoPanda1");
});

test("short staging repository names fail closed without an explicit owner", () => {
  assert.equal(matchesGithubRepository("isabella-terminus-v6-staging", "OsoPanda1/isabella-terminus-v6-staging"), false);
  assert.equal(matchesGithubRepository("isabella-terminus-v6-staging", "OsoPanda1/isabella-terminus-v6-staging", null), false);
  assert.equal(matchesGithubRepository("isabella-terminus-v6-staging", "OsoPanda1/isabella-terminus-v6-staging", "OsoPanda1"), true);
  assert.equal(matchesGithubRepository("isabella-terminus-v6-staging", "attacker/isabella-terminus-v6-staging", "OsoPanda1"), false);
});

test("fully qualified staging repositories require an exact owner and repository match", () => {
  assert.equal(matchesGithubRepository("TAMVONLINE/isabella-staging", "tamvonline/isabella-staging"), true);
  assert.equal(matchesGithubRepository("TAMVONLINE/isabella-staging", "attacker/isabella-staging"), false);
  assert.equal(matchesGithubRepository("TAMVONLINE/isabella-staging", "tamvonline/other-staging"), false);
});

test("webhook signature verification rejects secrets shorter than 32 characters", () => {
  const body = new TextEncoder().encode('{"action":"opened"}');
  const shortSecret = "s".repeat(31);
  const shortSignature = "sha256=" + createHmac("sha256", shortSecret).update(body).digest("hex");
  assert.equal(verifyGithubWebhookSignature(body, shortSignature, shortSecret), false);

  const strongSecret = "S7!xQ4#pL9@vR2$kT6%mN8^wB3&dF5*z";
  const validSignature = "sha256=" + createHmac("sha256", strongSecret).update(body).digest("hex");
  assert.equal(verifyGithubWebhookSignature(body, validSignature, strongSecret), true);
});

test("webhook PR references reject abbreviated head and base SHAs", () => {
  const payload = {
    eventName: "pull_request",
    deliveryId: "delivery-security-test",
    action: "opened",
    repository: { full_name: "TAMVONLINE/staging" },
    pull_request: {
      number: 7,
      html_url: "https://github.com/TAMVONLINE/staging/pull/7",
      state: "open",
      merged: false,
      merge_commit_sha: null,
      head: { sha: "abcdef1", ref: "security/test" },
      base: { sha: "b".repeat(40), ref: "main" },
      user: { login: "security-reviewer" },
    },
  };
  assert.equal(normalizeGithubWebhookEvent(payload), null);

  payload.pull_request.head.sha = "a".repeat(40);
  payload.pull_request.base.sha = "abcdef1";
  assert.equal(normalizeGithubWebhookEvent(payload), null);
});
