import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

export const REVIEW_STATES = Object.freeze([
  "proposal",
  "in_review",
  "changes_requested",
  "approved_for_limited_implementation",
  "implemented_pending_validation",
  "validated",
  "paused",
  "rejected",
]);

const GATES = Object.freeze(["G0", "G1", "G2", "G3", "G4", "G5", "G6"]);
const GATE_STATES = new Set(["pending", "passed", "failed", "not_applicable"]);

export function validateReviewRecord(record) {
  const errors = [];
  if (!record || typeof record !== "object" || Array.isArray(record)) {
    return ["record must be a JSON object"];
  }

  for (const field of ["id", "title", "proposer", "status", "scope", "decision", "rollbackPlan"]) {
    if (typeof record[field] !== "string" || !record[field].trim()) {
      errors.push(field + " must be a non-empty string");
    }
  }
  if (typeof record.id === "string" && !/^TAMV-RI-\d{3}(?:-CR-\d{3})?$/.test(record.id)) {
    errors.push("id must follow TAMV-RI-NNN or TAMV-RI-NNN-CR-NNN");
  }
  if (!REVIEW_STATES.includes(record.status)) {
    errors.push("status must be one of: " + REVIEW_STATES.join(", "));
  }
  if (!record.gates || typeof record.gates !== "object" || Array.isArray(record.gates)) {
    errors.push("gates must contain G0 through G6");
  } else {
    for (const gate of GATES) {
      if (!GATE_STATES.has(record.gates[gate])) {
        errors.push("gates." + gate + " must be pending, passed, failed, or not_applicable");
      }
    }
  }
  if (!Array.isArray(record.reviewers)) errors.push("reviewers must be an array");
  if (!Array.isArray(record.evidence)) errors.push("evidence must be an array");
  if (typeof record.conflictsDeclared !== "boolean") errors.push("conflictsDeclared must be boolean");

  if (record.status === "approved_for_limited_implementation" || record.status === "implemented_pending_validation" || record.status === "validated") {
    if (record.decision !== "approved_for_limited_implementation") {
      errors.push("implementation states require an explicit approved_for_limited_implementation decision");
    }
    if (record.conflictsDeclared !== true) errors.push("implementation states require conflict-of-interest declaration");
    if (!Array.isArray(record.reviewers) || !record.reviewers.some((reviewer) =>
      reviewer && typeof reviewer.id === "string" && reviewer.id.trim() &&
      reviewer.id !== record.proposer && reviewer.independent === true
    )) {
      errors.push("implementation states require at least one independent reviewer distinct from the proposer");
    }
    if (!record.gates || !GATES.filter((gate) => gate !== "G6").every((gate) => record.gates[gate] === "passed" || record.gates[gate] === "not_applicable")) {
      errors.push("implementation approval requires G0-G5 passed or explicitly not_applicable; G6 is post-implementation validation");
    }
    if (!Array.isArray(record.evidence) || record.evidence.length === 0 ||
      !record.evidence.every((item) => item && typeof item.uri === "string" && item.uri.trim() &&
        typeof item.description === "string" && item.description.trim())) {
      errors.push("implementation states require traceable evidence items with uri and description");
    }
    if (typeof record.approvedCommit !== "string" || !/^[a-f0-9]{40}$/i.test(record.approvedCommit)) {
      errors.push("implementation states require a full 40-character approvedCommit SHA");
    }
    if (typeof record.rollbackPlan !== "string" || record.rollbackPlan.trim().length < 20) {
      errors.push("implementation states require a concrete rollbackPlan of at least 20 characters");
    }
  }

  if (record.status === "validated") {
    if (!record.gates || record.gates.G6 !== "passed") errors.push("validated status requires G6=passed");
    if (record.decision !== "approved_for_limited_implementation") errors.push("validated status requires an approved decision");
    if (!record.validation || typeof record.validation !== "object") {
      errors.push("validated status requires a validation object");
    } else {
      for (const field of ["environment", "result", "validatedAt"]) {
        if (typeof record.validation[field] !== "string" || !record.validation[field].trim()) {
          errors.push("validation." + field + " must be a non-empty string");
        }
      }
      if (record.validation.result !== "passed") errors.push("validated status requires validation.result=passed");
    }
  }

  return errors;
}

async function main() {
  const inputPath = process.argv[2];
  if (!inputPath) {
    process.stderr.write("Usage: node scripts/validate-research-review.mjs <review-record.json>\n");
    process.exitCode = 2;
    return;
  }
  let record;
  try {
    record = JSON.parse(await readFile(resolve(inputPath), "utf8"));
  } catch (error) {
    process.stderr.write("Cannot read/parse review record: " + error.message + "\n");
    process.exitCode = 2;
    return;
  }
  const errors = validateReviewRecord(record);
  if (errors.length) {
    process.stderr.write("Research review record INVALID:\n- " + errors.join("\n- ") + "\n");
    process.exitCode = 1;
    return;
  }
  process.stdout.write("Research review record structurally valid: " + record.id + " [" + record.status + "]\n");
}

if (process.argv[1] && import.meta.url === new URL("file://" + resolve(process.argv[1])).href) {
  await main();
}
