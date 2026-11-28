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
const PRE_IMPLEMENTATION_GATES = Object.freeze(["G0", "G1", "G2", "G3", "G4", "G5"]);
const GATE_STATES = new Set(["pending", "passed", "failed", "not_applicable"]);
const PLACEHOLDER_HOSTS = new Set(["example.com", "example.org", "example.net", "example.invalid"]);

function isTraceableEvidenceUri(value) {
  if (typeof value !== "string" || !value.trim()) return false;
  try {
    const uri = new URL(value);
    if (uri.protocol !== "https:") return false;
    if (uri.username || uri.password) return false;
    const hostname = uri.hostname.toLowerCase();
    if (
      PLACEHOLDER_HOSTS.has(hostname) ||
      hostname.endsWith(".example") ||
      hostname.endsWith(".invalid") ||
      hostname === "localhost" ||
      hostname.endsWith(".localhost") ||
      hostname === "127.0.0.1" ||
      hostname === "::1"
    ) return false;
    return true;
  } catch {
    return false;
  }
}

function hasApprovedCommitEvidence(evidence, approvedCommit) {
  if (!Array.isArray(evidence) || typeof approvedCommit !== "string") return false;
  const expectedSuffix = "/commit/" + approvedCommit.toLowerCase();
  return evidence.some((item) => {
    if (!item || typeof item.uri !== "string") return false;
    try {
      const uri = new URL(item.uri);
      return uri.protocol === "https:" && uri.hostname.toLowerCase() === "github.com" &&
        uri.pathname.toLowerCase().endsWith(expectedSuffix);
    } catch {
      return false;
    }
  });
}

function isIsoTimestamp(value) {
  if (typeof value !== "string" || !value.trim()) return false;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) && /^\d{4}-\d{2}-\d{2}T/.test(value);
}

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

  const implementationStates = [
    "approved_for_limited_implementation",
    "implemented_pending_validation",
    "validated",
  ];
  if (implementationStates.includes(record.status)) {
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
    if (!record.gates || !PRE_IMPLEMENTATION_GATES.every((gate) =>
      record.gates[gate] === "passed" || record.gates[gate] === "not_applicable"
    )) {
      errors.push("implementation approval requires G0-G5 passed or explicitly not_applicable; G6 is post-implementation validation");
    }
    if (!Array.isArray(record.evidence) || record.evidence.length === 0 ||
      !record.evidence.every((item) => item &&
        isTraceableEvidenceUri(item.uri) &&
        typeof item.description === "string" && item.description.trim()
      )) {
      errors.push("implementation states require non-placeholder HTTP(S) evidence URIs and non-empty descriptions");
    }
    if (typeof record.approvedCommit !== "string" || !/^[a-f0-9]{40}$/i.test(record.approvedCommit)) {
      errors.push("implementation states require a full 40-character approvedCommit SHA");
    } else if (!hasApprovedCommitEvidence(record.evidence, record.approvedCommit)) {
      errors.push("implementation states require an HTTPS GitHub commit evidence URI matching approvedCommit exactly");
    }
    if (typeof record.rollbackPlan !== "string" || record.rollbackPlan.trim().length < 20) {
      errors.push("implementation states require a concrete rollbackPlan of at least 20 characters");
    }
  }

  if (record.status === "validated") {
    if (!record.gates || record.gates.G6 !== "passed") errors.push("validated status requires G6=passed");
    if (!record.validation || typeof record.validation !== "object" || Array.isArray(record.validation)) {
      errors.push("validated status requires a validation object");
    } else {
      for (const field of ["environment", "result", "validatedAt"]) {
        if (typeof record.validation[field] !== "string" || !record.validation[field].trim()) {
          errors.push("validation." + field + " must be a non-empty string");
        }
      }
      if (record.validation.result !== "passed") errors.push("validated status requires validation.result=passed");
      if (!isIsoTimestamp(record.validation.validatedAt)) {
        errors.push("validation.validatedAt must be a valid ISO 8601 timestamp");
      }
      if (typeof record.validation.environment === "string" &&
        !["local", "ci", "staging", "production", "hardware-test"].includes(record.validation.environment)) {
        errors.push("validation.environment must identify a recognized environment");
      }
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
