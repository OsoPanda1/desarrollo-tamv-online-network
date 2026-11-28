import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { validateReviewRecord } from "../scripts/validate-research-review.mjs";

const template = JSON.parse(await readFile(new URL("../docs/research/review-record-template.json", import.meta.url), "utf8"));
const commitUrl = "https://github.com/OsoPanda1/desarrollo-tamv-online-network/commit/0123456789012345678901234567890123456789";

function approvedRecord(overrides = {}) {
  return {
    ...template,
    status: "approved_for_limited_implementation",
    decision: "approved_for_limited_implementation",
    conflictsDeclared: true,
    reviewers: [{ id: "reviewer-2", independent: true }],
    gates: { G0: "passed", G1: "passed", G2: "passed", G3: "passed", G4: "passed", G5: "passed", G6: "pending" },
    evidence: [{ uri: commitUrl, description: "Pinned commit and reproducible test evidence" }],
    approvedCommit: "0123456789012345678901234567890123456789",
    rollbackPlan: "Revert the approved commit and verify health checks before reopening the change.",
    ...overrides,
  };
}

test("the published review template is valid as an unapproved proposal", () => {
  assert.deepEqual(validateReviewRecord(template), []);
  assert.equal(template.status, "proposal");
  assert.equal(template.decision, "pending");
});

test("approval cannot be granted from a proposal without independent review and evidence", () => {
  const record = { ...template, status: "approved_for_limited_implementation", decision: "approved_for_limited_implementation" };
  const errors = validateReviewRecord(record);
  assert.ok(errors.some((error) => error.includes("independent reviewer")));
  assert.ok(errors.some((error) => error.includes("G0-G5")));
  assert.ok(errors.some((error) => error.includes("evidence URIs")));
  assert.ok(errors.some((error) => error.includes("approvedCommit")));
});

test("a fully evidenced limited approval requires G0-G5, an independent reviewer and a pinned commit", () => {
  assert.deepEqual(validateReviewRecord(approvedRecord()), []);
});

test("G6 is post-implementation and does not block a valid pre-implementation approval", () => {
  assert.deepEqual(validateReviewRecord(approvedRecord({ gates: {
    G0: "passed", G1: "passed", G2: "passed", G3: "passed", G4: "passed", G5: "passed", G6: "pending",
  } })), []);
});

test("approval evidence must pin the exact approved commit", () => {
  const record = approvedRecord({ evidence: [{
    uri: "https://github.com/OsoPanda1/desarrollo-tamv-online-network/commit/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    description: "Evidence points to a different commit",
  }] });
  assert.ok(validateReviewRecord(record).some((error) => error.includes("matching approvedCommit")));
});

test("the proposer cannot act as their own independent reviewer", () => {
  const record = approvedRecord({ reviewers: [{ id: template.proposer, independent: true }] });
  assert.ok(validateReviewRecord(record).some((error) => error.includes("independent reviewer")));
});

test("placeholder and non-HTTP evidence URIs cannot support implementation approval", () => {
  for (const uri of ["https://example.invalid/evidence", "http://github.com/OsoPanda1/desarrollo-tamv-online-network/commit/0123456789012345678901234567890123456789", "http://localhost/private", "file:///etc/passwd", "not a url"]) {
    const record = approvedRecord({ evidence: [{ uri, description: "Evidence description" }] });
    assert.ok(validateReviewRecord(record).some((error) => error.includes("evidence URIs")), uri);
  }
});

test("validated status requires G6, successful result, recognized environment and ISO timestamp", () => {
  const record = approvedRecord({
    status: "validated",
    gates: { G0: "passed", G1: "passed", G2: "passed", G3: "passed", G4: "passed", G5: "passed", G6: "passed" },
    validation: { environment: "staging", result: "failed", validatedAt: "not-a-date" },
  });
  const errors = validateReviewRecord(record);
  assert.ok(errors.some((error) => error.includes("validation.result=passed")));
  assert.ok(errors.some((error) => error.includes("valid ISO 8601 timestamp")));
});

test("validated status rejects unrecognized environment names", () => {
  const record = approvedRecord({
    status: "validated",
    gates: { G0: "passed", G1: "passed", G2: "passed", G3: "passed", G4: "passed", G5: "passed", G6: "passed" },
    validation: { environment: "production-ish", result: "passed", validatedAt: "2026-11-28T12:00:00Z" },
  });
  assert.ok(validateReviewRecord(record).some((error) => error.includes("recognized environment")));
});
