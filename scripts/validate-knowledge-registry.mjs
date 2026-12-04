#!/usr/bin/env node
/**
 * Validate the TAMV web-knowledge source registry and coverage ledger.
 * Dependency-free; run with: node scripts/validate-knowledge-registry.mjs
 */
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
const warnings = [];

async function readJson(relativePath) {
  try {
    return JSON.parse(await readFile(resolve(root, relativePath), "utf8"));
  } catch (error) {
    errors.push(`${relativePath}: ${error.message}`);
    return null;
  }
}

const registry = await readJson("docs/knowledge-base/source-registry.json");
const ledger = await readJson("docs/knowledge-base/coverage-ledger.json");

if (registry) {
  if (registry.schemaVersion !== "1.0.0") errors.push("source-registry.json: unsupported schemaVersion");
  if (!Array.isArray(registry.sources)) errors.push("source-registry.json: sources must be an array");
  if (!Array.isArray(registry.requiredRecordFields) || registry.requiredRecordFields.length === 0) {
    errors.push("source-registry.json: requiredRecordFields must be a non-empty array");
  }

  const ids = new Set();
  for (const [index, source] of (registry.sources ?? []).entries()) {
    const label = `sources[${index}]`;
    for (const field of ["id", "name", "url", "kind", "authority", "scope", "capture", "licenseStatus", "cadence", "status"]) {
      if (typeof source[field] !== "string" || source[field].trim() === "") {
        errors.push(`${label}: missing or invalid ${field}`);
      }
    }
    if (typeof source.id === "string") {
      if (ids.has(source.id)) errors.push(`${label}: duplicate id ${source.id}`);
      ids.add(source.id);
    }
    if (!Array.isArray(source.scope) || source.scope.length === 0) {
      errors.push(`${label}: scope must be a non-empty array`);
    }
    if (typeof source.url === "string") {
      try {
        const url = new URL(source.url);
        if (url.protocol !== "https:") errors.push(`${label}: URL must use HTTPS`);
        if (url.username || url.password) errors.push(`${label}: URL must not contain embedded credentials`);
      } catch {
        errors.push(`${label}: invalid URL ${source.url}`);
      }
    }
    if (source.status === "registered-record-id-needs-resolution") {
      warnings.push(`${source.id}: canonical record URL still needs resolution`);
    }
    if (source.licenseStatus?.includes("must-be-verified") || source.licenseStatus?.includes("read-record-license")) {
      warnings.push(`${source.id}: license review is required before full-content capture`);
    }
  }

  if (registry.requiredRecordFields?.some((field) => ![
    "id", "canonicalUrl", "sourceType", "retrievedAt", "httpStatus", "contentType",
    "contentHashSha256", "license", "captureMode", "provenance", "reviewStatus"
  ].includes(field))) {
    warnings.push("Some requiredRecordFields are not included in the validator's baseline record contract.");
  }
}

if (ledger && registry) {
  if (!ledger.sources || typeof ledger.sources !== "object" || Array.isArray(ledger.sources)) {
    errors.push("coverage-ledger.json: sources must be an object keyed by source id");
  } else {
    const registryIds = new Set((registry.sources ?? []).map((source) => source.id));
    for (const id of Object.keys(ledger.sources)) {
      if (!registryIds.has(id)) errors.push(`coverage-ledger.json: unknown source id ${id}`);
    }
    for (const [id, item] of Object.entries(ledger.sources)) {
      for (const field of ["itemsCaptured", "itemsRightsCleared", "itemsReviewed", "itemsIndexed"]) {
        if (!Number.isInteger(item[field]) || item[field] < 0) {
          errors.push(`coverage-ledger.json: ${id}.${field} must be a non-negative integer`);
        }
      }
      if (item.itemsRightsCleared > item.itemsCaptured) {
        errors.push(`coverage-ledger.json: ${id} has more rights-cleared items than captured items`);
      }
      if (item.itemsReviewed > item.itemsCaptured) {
        errors.push(`coverage-ledger.json: ${id} has more reviewed items than captured items`);
      }
      if (item.itemsIndexed > item.itemsReviewed) {
        errors.push(`coverage-ledger.json: ${id} has more indexed items than reviewed items`);
      }
    }
    if (ledger.summary?.registeredSources !== registry.sources.length) {
      errors.push("coverage-ledger.json: summary.registeredSources does not match source-registry.json");
    }
  }
}

if (errors.length) {
  console.error("TAMV knowledge registry validation FAILED");
  for (const error of errors) console.error(`ERROR: ${error}`);
  for (const warning of warnings) console.warn(`WARN: ${warning}`);
  process.exitCode = 1;
} else {
  console.log("TAMV knowledge registry validation PASSED");
  console.log(`Registered sources: ${registry.sources.length}`);
  console.log(`Sources with coverage entries: ${Object.keys(ledger?.sources ?? {}).length}`);
  console.log(`Warnings: ${warnings.length}`);
  for (const warning of warnings) console.warn(`WARN: ${warning}`);
}
