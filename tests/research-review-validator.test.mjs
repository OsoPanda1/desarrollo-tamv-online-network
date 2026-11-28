import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { validateReviewRecord } from "../scripts/validate-research-review.mjs";

const template = JSON.parse(await readFile(new URL("../docs/research/review-record-template.json", import.meta.url), "utf8"));

test("the published review template is valid as an unapproved proposal", () => {
  assert.deepEqual(validateReviewRecord(template), []);
  assert.equal(template.status, "proposal");
  assert.equal(template.decision, "pending");
});

test("approval cannot be granted from a proposal without independent review and evidence", () => {
  const record = {
    ...template,
    status: "approved_for_limited_implementation",
    decision: "approved_for_limited_implementation",
  };
  const errors = validateReviewRecord(record);
  assert.ok(errors.some((error) => error.includes("independent reviewer")));
  assert.ok(errors.some((error) => error.includes("G0-G6")));
  assert.ok(errors.some((error) => error.includes("traceable evidence")));
  assert.ok(errors.some((error) => error.includes("approvedCommit")));
});

test("a fully evidenced limited approval requires every gate, a separate reviewer and a pinned commit", () => {
  const record = {
    ...template,
    status: "approved_for_limited_implementation",
    decision: "approved_for_limited_implementation",
    conflictsDeclared: true,
    reviewers: [{ id: "reviewer-2", independent: true }],
    gates: Object.fromEntries(["G0", "G1", "G2", "G3", "G4", "G5", "G6"].map((gate) => [gate, "passed"])),
    evidence: [{ uri: "https://github.com/OsoPanda1/desarrollo-tamv-online-network/commit/0123456789012345678901234567890123456789", description: "Pinned commit and reproducible test evidence" }],
    approvedCommit: "0123456789012345678901234567890123456789",
    rollbackPlan: "Revert the approved commit and verify health checks before reopening the change.",
  };
  assert.deepEqual(validateReviewRecord(record), []);
});

test("G6 is post-implementation and must not block a valid pre-implementation approval", () => {
  const record = {
    ...template,
    status: "approved_for_limited_implementation",
    decision: "approved_for_limited_implementation",
    conflictsDeclared: true,
    reviewers: [{ id: "reviewer-2", independent: true }],
    gates: { G0: "passed", G1: "passed", G2: "passed", G3: "passed", G4: "passed", G5: "passed", G6: "pending" },
    evidence: [{ uri: "https://example.invalid/evidence", description: "Illustrative evidence record" }],
    approvedCommit: "0123456789012345678901234567890123456789",
    rollbackPlan: "Revert the approved commit and verify health checks before reopening the change.",
  };
  assert.deepEqual(validateReviewRecord(record), []);
});

test("the proposer cannot act as their own independent reviewer", () => {
  const record = {
    ...template,
    status: "approved_for_limited_implementation",
    decision: "approved_for_limited_implementation",
    conflictsDeclared: true,
    reviewers: [{ id: template.proposer, independent: true }],
    gates: Object.fromEntries(["G0", "G1", "G2", "G3", "G4", "G5", "G6"].map((gate) => [gate, "passed"])),
    evidence: [{ uri: "https://example.invalid/evidence", description: "Illustrative evidence record" }],
    approvedCommit: "0123456789012345678901234567890123456789",
    rollbackPlan: "Revert the approved commit and verify health checks before reopening the change.",
  };
  assert.ok(validateReviewRecord(record).some((error) => error.includes("independent reviewer")));
});

test("validated status cannot pass without an explicit successful environment result", () => {
  const record = {
    ...template,
    status: "validated",
    decision: "approved_for_limited_implementation",
    conflictsDeclared: true,
    reviewers: [{ id: "reviewer-2", independent: true }],
    gates: Object.fromEntries(["G0", "G1", "G2", "G3", "G4", "G5", "G6"].map((gate) => [gate, "passed"])),
    evidence: [{ uri: "https://example.invalid/evidence", description: "Illustrative evidence record" }],
    approvedCommit: "0123456789012345678901234567890123456789",
    rollbackPlan: "Revert the approved commit and verify health checks before reopening the change.",
    validation: { environment: "staging", result: "failed", validatedAt: "2026-11-28T00:00:00Z" },
  };
  assert.ok(validateReviewRecord(record).some((error) => error.includes("validation.result=passed")));
});
