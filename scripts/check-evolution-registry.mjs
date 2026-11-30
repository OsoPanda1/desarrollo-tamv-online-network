#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const DEFAULT_PATH = "docs/governance/evolution-registry.json";
const ALLOWED = new Set(["proposed","reported_risk_unverified","not_assessed","implemented_unverified","tested","deployed","externally_verified","blocked"]);

export function validateRegistry(registry) {
  const errors = [];
  if (!registry || typeof registry !== "object" || Array.isArray(registry)) return ["root must be an object"];
  if (registry.schema_version !== "tamv-evolution-registry/v1") errors.push("schema_version must be tamv-evolution-registry/v1");
  if (!Array.isArray(registry.systems) || registry.systems.length === 0) errors.push("systems must be a non-empty array");
  if (!registry.policy || typeof registry.policy !== "object") errors.push("policy must be an object");
  const ids = new Set();
  for (const [index, item] of (Array.isArray(registry.systems) ? registry.systems : []).entries()) {
    const prefix = `systems[${index}]`;
    if (!item || typeof item !== "object" || Array.isArray(item)) { errors.push(`${prefix} must be an object`); continue; }
    for (const key of ["id","name","domain","severity","status","scope","next_action"]) {
      if (typeof item[key] !== "string" || item[key].trim() === "") errors.push(`${prefix}.${key} is required`);
    }
    if (typeof item.id === "string") { if (ids.has(item.id)) errors.push(`duplicate system id: ${item.id}`); ids.add(item.id); }
    if (!ALLOWED.has(item.status)) errors.push(`${prefix}.status is not an allowed status`);
    for (const key of ["code_paths","test_paths","evidence","blockers"]) {
      if (!Array.isArray(item[key]) || item[key].some((value) => typeof value !== "string" || value.trim() === "")) errors.push(`${prefix}.${key} must be an array of non-empty strings`);
    }
    if (item.status === "tested" && (!item.test_paths?.length || !item.commit || !item.evidence?.length)) errors.push(`${prefix}: tested status requires test_paths, commit and evidence`);
    if (item.status === "deployed" && (!item.environment || !item.commit || !item.evidence?.length)) errors.push(`${prefix}: deployed status requires environment, commit and evidence`);
    if (item.status === "externally_verified" && (!item.third_party_verification || !item.evidence?.length)) errors.push(`${prefix}: externally_verified status requires third_party_verification and evidence`);
    if (/(?:gh[pousr]_[A-Za-z0-9]{20,}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----)/u.test(JSON.stringify(item))) errors.push(`${prefix}: potential secret/private key material is forbidden`);
  }
  return errors;
}

export function readAndValidateRegistry(path = DEFAULT_PATH) {
  let registry;
  try { registry = JSON.parse(readFileSync(resolve(process.cwd(), path), "utf8")); }
  catch (error) { return { registry: null, errors: [`cannot read/parse ${path}: ${error.message}`] }; }
  return { registry, errors: validateRegistry(registry) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const path = process.argv[2] ?? DEFAULT_PATH;
  const { registry, errors } = readAndValidateRegistry(path);
  if (errors.length) {
    console.error("TAMV evolution registry: INVALID");
    for (const error of errors) console.error(`- ${error}`);
    process.exitCode = 1;
  } else console.log(`TAMV evolution registry: VALID — ${registry.systems.length} systems; schema ${registry.schema_version}`);
}
