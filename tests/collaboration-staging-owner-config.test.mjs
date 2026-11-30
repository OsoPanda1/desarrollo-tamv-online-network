import assert from "node:assert/strict";
import test from "node:test";
import {
  matchesGithubRepository,
  resolveConfiguredStagingRepositoryOwner,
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
