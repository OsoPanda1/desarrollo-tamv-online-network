#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const DEFAULT_PATH = "docs/governance/audit-2026-11-30-response.json";
const DEFAULT_MARKDOWN = "docs/governance/audit-2026-11-30-response.md";
const REQUIRED_IDS = Array.from({ length: 10 }, (_, index) => `A-${String(index + 1).padStart(2, "0")}`);
const STATUSES = new Set(["implemented", "partially_implemented", "tracked", "not_verifiable_in_repo"]);
const SEVERITIES = new Set(["low", "medium", "high", "critical"]);
const SHA256 = /^[a-f0-9]{64}$/u;
const SECRET_PATTERN = /(?:gh[pousr]_[A-Za-z0-9]{20,}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----)/u;

const isNonEmptyString = (value) => typeof value === "string" && value.trim() !== "";

function checkPath(root, path, errors, prefix) {
  if (!isNonEmptyString(path)) {
    errors.push(`${prefix}: evidence path must be a non-empty string`);
    return;
  }
  if (path.startsWith("/") || path.split(/[\\/]/u).includes("..")) {
    errors.push(`${prefix}: evidence path must be repository-relative: ${path}`);
    return;
  }
  const absolute = resolve(root, path);
  if (!existsSync(absolute)) {
    errors.push(`${prefix}: evidence path does not exist: ${path}`);
  }
}

export function validateAuditResponse(document, { root = process.cwd() } = {}) {
  const errors = [];
  if (!document || typeof document !== "object" || Array.isArray(document)) {
    return ["root must be an object"];
  }
  if (document.schema_version !== "tamv-audit-response/v1") {
    errors.push("schema_version must be tamv-audit-response/v1");
  }
  if (!isNonEmptyString(document.policy)) errors.push("policy must be a non-empty string");

  const audit = document.audit;
  if (!audit || typeof audit !== "object" || Array.isArray(audit)) {
    errors.push("audit must be an object");
  } else {
    for (const key of ["id", "artifact", "cutoff", "estimate_kind"]) {
      if (!isNonEmptyString(audit[key])) errors.push(`audit.${key} must be a non-empty string`);
    }
    if (!SHA256.test(audit.sha256 ?? "")) errors.push("audit.sha256 must be a lowercase SHA-256 digest");
    if (!Number.isInteger(audit.independent_estimate_percent) || audit.independent_estimate_percent < 0 || audit.independent_estimate_percent > 100) {
      errors.push("audit.independent_estimate_percent must be an integer between 0 and 100");
    }
    if (audit.estimate_kind !== "weighted_expert_estimate_not_certification") {
      errors.push("audit.estimate_kind must state that the estimate is not a certification");
    }
  }

  if (!Array.isArray(document.findings)) {
    errors.push("findings must be an array");
    return errors;
  }

  const ids = new Set();
  const counts = Object.fromEntries([...STATUSES].map((status) => [status, 0]));
  for (const [index, finding] of document.findings.entries()) {
    const prefix = `findings[${index}]`;
    if (!finding || typeof finding !== "object" || Array.isArray(finding)) {
      errors.push(`${prefix} must be an object`);
      continue;
    }
    if (!isNonEmptyString(finding.id)) {
      errors.push(`${prefix}.id is required`);
    } else if (ids.has(finding.id)) {
      errors.push(`duplicate finding id: ${finding.id}`);
    } else {
      ids.add(finding.id);
    }
    if (!SEVERITIES.has(finding.severity)) errors.push(`${prefix}.severity is not allowed`);
    if (!STATUSES.has(finding.status)) errors.push(`${prefix}.status is not allowed`);
    else counts[finding.status] += 1;
    for (const key of ["title", "disposition"]) {
      if (!isNonEmptyString(finding[key])) errors.push(`${prefix}.${key} is required`);
    }
    if (!Array.isArray(finding.evidence_paths)) {
      errors.push(`${prefix}.evidence_paths must be an array`);
    } else {
      if ((finding.status === "implemented" || finding.status === "partially_implemented") && finding.evidence_paths.length === 0) {
        errors.push(`${prefix}: implemented findings require at least one evidence path`);
      }
      for (const path of finding.evidence_paths) checkPath(root, path, errors, prefix);
    }
    if (!Array.isArray(finding.remaining)) {
      errors.push(`${prefix}.remaining must be an array`);
    } else if (finding.status !== "implemented" && finding.remaining.length === 0) {
      errors.push(`${prefix}: non-implemented findings must state what remains`);
    }
    if (SECRET_PATTERN.test(JSON.stringify(finding))) errors.push(`${prefix}: potential secret/private key material is forbidden`);
  }

  for (const id of REQUIRED_IDS) {
    if (!ids.has(id)) errors.push(`missing required finding: ${id}`);
  }
  return errors;
}

export function readAndValidateAuditResponse(path = DEFAULT_PATH, { root = process.cwd(), markdown = DEFAULT_MARKDOWN } = {}) {
  let document;
  try {
    document = JSON.parse(readFileSync(resolve(root, path), "utf8"));
  } catch (error) {
    return { document: null, errors: [`cannot read/parse ${path}: ${error.message}`], counts: null };
  }
  const errors = validateAuditResponse(document, { root });
  if (!existsSync(resolve(root, markdown))) {
    errors.push(`missing audit response narrative: ${markdown}`);
  } else {
    const narrative = readFileSync(resolve(root, markdown), "utf8");
    for (const id of REQUIRED_IDS) {
      if (!narrative.includes(id)) errors.push(`${markdown}: missing finding ${id}`);
    }
    if (!narrative.includes(String(document.audit?.independent_estimate_percent ?? ""))) {
      errors.push(`${markdown}: missing the independent estimate percentage`);
    }
    if (!/no (?:es|constituye) una certificaci[oó]n/iu.test(narrative)) {
      errors.push(`${markdown}: must state that the estimate is not a certification`);
    }
  }
  const counts = document?.findings?.reduce((accumulator, finding) => {
    accumulator[finding.status] = (accumulator[finding.status] ?? 0) + 1;
    return accumulator;
  }, {}) ?? null;
  return { document, errors, counts };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const path = process.argv[2] ?? DEFAULT_PATH;
  const markdown = process.argv[3] ?? DEFAULT_MARKDOWN;
  const { document, errors, counts } = readAndValidateAuditResponse(path, { markdown });
  if (errors.length) {
    console.error("Audit response contract failed:");
    for (const error of errors) console.error(`- ${error}`);
    process.exitCode = 1;
  } else {
    console.log(`Audit response contract OK: ${document.findings.length} findings (${JSON.stringify(counts)}).`);
  }
}
