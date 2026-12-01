/**
 * Memoria operativa nativa de TAMV.
 *
 * Convierte notas de sesión externas en registros versionados, saneados y
 * consultables. No es un diario ni una fuente de autoridad: cada registro
 * declara su estado (`verified`, `declared`, `unknown`, `absent`) y su
 * procedencia. La puerta `scripts/check-operations-memory.mjs` rechaza
 * secretos, datos personales, rutas absolutas y afirmaciones sin evidencia.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { canonicalJson, sha256Hex } from "../isabella/mnemos.ts";
import { scanForSecrets } from "../skills/output-gate.ts";

export const OPERATIONAL_MEMORY_SCHEMA_VERSION = 1;
export const OPERATIONAL_MEMORY_PATH = "data/operations/memory.json";

export type MemoryKind = "decision" | "blocker" | "fact" | "risk" | "procedure" | "reference";
export type MemoryStatus = "verified" | "declared" | "unknown" | "absent";
export type MemorySensitivity = "public" | "internal";

export const MEMORY_KINDS: readonly MemoryKind[] = [
  "decision",
  "blocker",
  "fact",
  "risk",
  "procedure",
  "reference",
];
export const MEMORY_STATUSES: readonly MemoryStatus[] = ["verified", "declared", "unknown", "absent"];
export const MEMORY_SENSITIVITIES: readonly MemorySensitivity[] = ["public", "internal"];

export interface MemorySource {
  collection: string;
  ref: string;
  captured_at: string;
}

export interface OperationalMemoryRecord {
  id: string;
  kind: MemoryKind;
  topic: string;
  statement: string;
  status: MemoryStatus;
  sensitivity: MemorySensitivity;
  owner_action: boolean;
  source: MemorySource;
  evidence: string[];
  tags: string[];
  last_reviewed: string;
}

export interface OperationalMemoryRegistry {
  schema_version: number;
  notice: string;
  records: OperationalMemoryRecord[];
}

export interface OperationalMemoryHit {
  record: OperationalMemoryRecord;
  score: number;
  matched_terms: string[];
}

export interface OperationalMemorySearchResult {
  query: string;
  terms: string[];
  unmatched_terms: string[];
  total: number;
  results: OperationalMemoryHit[];
}

export interface OperationalMemorySummary {
  total: number;
  by_kind: Record<string, number>;
  by_status: Record<string, number>;
  by_sensitivity: Record<string, number>;
  owner_action: number;
}

export interface LoadedOperationalMemory {
  registry: OperationalMemoryRegistry;
  digest: string;
  problems: string[];
}

const MAX_TOPIC = 160;
const MAX_STATEMENT = 600;
const MAX_EVIDENCE = 8;
const MAX_TAGS = 10;
const MAX_SEARCH_RESULTS = 20;

const ID_PATTERN = /^ops:[a-z][a-z0-9-]{2,40}:[a-z0-9][a-z0-9-]{2,60}$/u;
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/u;
const TAG_PATTERN = /^[a-z0-9][a-z0-9-]{1,30}$/u;
const REPO_REFERENCE = /^(?:docs|lib|app|scripts|tests|data|migrations|public|\.github)\/[^\s]+$/u;
const ROOT_FILE = /^(?:README\.md|AGENTS\.md|package\.json|tsconfig\.json|\.env\.example)$/u;
const COMMIT_HASH = /^[0-9a-f]{7,40}$/u;
const EMAIL = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/u;
const WINDOWS_PATH = /(?:^|[\s"'(])(?:[A-Za-z]:\\|\\\\)[^\s"')]+/u;
const UNIX_HOME_PATH = /(?:^|[\s"'(])\/(?:Users|home|root|mnt)\/[^\s"')]+/u;

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function nonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export function validIsoDate(value: string): boolean {
  const match = DATE_PATTERN.exec(value);
  if (!match) return false;
  const year = Number.parseInt(match[1], 10);
  const month = Number.parseInt(match[2], 10);
  const day = Number.parseInt(match[3], 10);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function sensitiveProblem(value: string): string | null {
  const scan = scanForSecrets(value);
  if (!scan.clean) return `contiene ${scan.findings.map((finding) => finding.label).join(", ")}`;
  if (EMAIL.test(value)) return "contiene un correo electrónico";
  if (WINDOWS_PATH.test(value)) return "contiene una ruta absoluta de Windows";
  if (UNIX_HOME_PATH.test(value)) return "contiene una ruta absoluta de usuario";
  return null;
}

function validEvidence(value: string): boolean {
  if (COMMIT_HASH.test(value)) return true;
  if (REPO_REFERENCE.test(value)) return true;
  if (ROOT_FILE.test(value)) return true;
  if (!value.startsWith("https://")) return false;
  try {
    const url = new URL(value);
    return !url.username && !url.password && url.search === "" && url.hash === "";
  } catch {
    return false;
  }
}

function evidenceCountsAsVerification(value: string): boolean {
  return COMMIT_HASH.test(value) || REPO_REFERENCE.test(value) || ROOT_FILE.test(value);
}

export function validateMemoryRecord(value: unknown, index = 0): string[] {
  const prefix = `records[${index}]`;
  if (!isRecord(value)) return [`${prefix} debe ser un objeto`];
  const problems: string[] = [];

  const id = value.id;
  if (!nonEmptyString(id) || !ID_PATTERN.test(id)) {
    problems.push(`${prefix}.id debe cumplir ops:<ámbito>:<slug>`);
  }
  for (const [key, allowed, label] of [
    ["kind", MEMORY_KINDS, "kind"],
    ["status", MEMORY_STATUSES, "status"],
    ["sensitivity", MEMORY_SENSITIVITIES, "sensitivity"],
  ] as const) {
    if (typeof value[key] !== "string" || !(allowed as readonly string[]).includes(value[key] as string)) {
      problems.push(`${prefix}.${label} no es válido`);
    }
  }

  if (!nonEmptyString(value.topic) || value.topic.trim().length > MAX_TOPIC) {
    problems.push(`${prefix}.topic debe ser texto de 1 a ${MAX_TOPIC} caracteres`);
  }
  if (!nonEmptyString(value.statement) || value.statement.trim().length > MAX_STATEMENT) {
    problems.push(`${prefix}.statement debe ser texto de 1 a ${MAX_STATEMENT} caracteres`);
  }
  if (typeof value.owner_action !== "boolean") {
    problems.push(`${prefix}.owner_action debe ser booleano`);
  }
  if (!nonEmptyString(value.last_reviewed) || !validIsoDate(value.last_reviewed)) {
    problems.push(`${prefix}.last_reviewed debe ser una fecha calendario válida YYYY-MM-DD`);
  }

  if (!isRecord(value.source)) {
    problems.push(`${prefix}.source debe ser un objeto`);
  } else {
    if (!nonEmptyString(value.source.collection) || !/^[a-z][a-z0-9-]{2,40}$/u.test(value.source.collection)) {
      problems.push(`${prefix}.source.collection no es válido`);
    }
    if (!nonEmptyString(value.source.ref) || !/^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/u.test(value.source.ref)) {
      problems.push(`${prefix}.source.ref no es válido`);
    }
    if (!nonEmptyString(value.source.captured_at) || !validIsoDate(value.source.captured_at)) {
      problems.push(`${prefix}.source.captured_at debe ser una fecha calendario válida YYYY-MM-DD`);
    } else if (
      nonEmptyString(value.last_reviewed) &&
      validIsoDate(value.last_reviewed) &&
      value.last_reviewed < value.source.captured_at
    ) {
      problems.push(`${prefix}.last_reviewed no puede ser anterior a source.captured_at`);
    }
  }

  const evidence = value.evidence;
  if (!Array.isArray(evidence) || evidence.length > MAX_EVIDENCE) {
    problems.push(`${prefix}.evidence debe ser una lista de hasta ${MAX_EVIDENCE} elementos`);
  } else {
    for (const [position, item] of evidence.entries()) {
      if (!nonEmptyString(item) || !validEvidence(item)) {
        problems.push(`${prefix}.evidence[${position}] debe ser una ruta del repositorio, un commit o una URL HTTPS sin credenciales`);
      } else {
        const problem = sensitiveProblem(item);
        if (problem) problems.push(`${prefix}.evidence[${position}] ${problem}`);
      }
    }
    if (value.status === "verified" && !evidence.some((item) => typeof item === "string" && evidenceCountsAsVerification(item))) {
      problems.push(`${prefix}: el estado verified exige evidencia del repositorio o un commit`);
    }
  }

  const tags = value.tags;
  if (!Array.isArray(tags) || tags.length === 0 || tags.length > MAX_TAGS) {
    problems.push(`${prefix}.tags debe ser una lista de 1 a ${MAX_TAGS} etiquetas`);
  } else {
    const seen = new Set<string>();
    for (const [position, item] of tags.entries()) {
      if (!nonEmptyString(item) || !TAG_PATTERN.test(item)) {
        problems.push(`${prefix}.tags[${position}] no es una etiqueta válida`);
      } else if (seen.has(item)) {
        problems.push(`${prefix}.tags[${position}] está duplicada`);
      } else {
        const problem = sensitiveProblem(item);
        if (problem) problems.push(`${prefix}.tags[${position}] ${problem}`);
        seen.add(item);
      }
    }
  }

  for (const [key, item] of Object.entries(value)) {
    if (typeof item === "string") {
      const problem = sensitiveProblem(item);
      if (problem) problems.push(`${prefix}.${key} ${problem}`);
    }
  }

  return problems;
}

export function validateOperationalMemory(value: unknown): string[] {
  if (!isRecord(value)) return ["la raíz debe ser un objeto"];
  const problems: string[] = [];
  if (value.schema_version !== OPERATIONAL_MEMORY_SCHEMA_VERSION) {
    problems.push(`schema_version debe ser ${OPERATIONAL_MEMORY_SCHEMA_VERSION}`);
  }
  if (!nonEmptyString(value.notice) || value.notice.length > 300) {
    problems.push("notice debe ser texto de 1 a 300 caracteres");
  }
  if (!Array.isArray(value.records) || value.records.length === 0) {
    problems.push("records debe ser una lista no vacía");
    return problems;
  }

  const ids = new Set<string>();
  const topics = new Set<string>();
  for (const [index, record] of value.records.entries()) {
    problems.push(...validateMemoryRecord(record, index));
    if (!isRecord(record)) continue;
    if (typeof record.id === "string") {
      if (ids.has(record.id)) problems.push(`records[${index}].id está duplicado: ${record.id}`);
      ids.add(record.id);
    }
    if (typeof record.topic === "string") {
      const topic = record.topic.trim().toLowerCase();
      if (topics.has(topic)) problems.push(`records[${index}].topic está duplicado`);
      topics.add(topic);
    }
  }
  return problems;
}

export function memoryDigest(registry: OperationalMemoryRegistry): string {
  const records = [...registry.records].sort((a, b) => a.id.localeCompare(b.id));
  return `sha256:${sha256Hex(canonicalJson({ schema_version: registry.schema_version, records }))}`;
}

export function loadOperationalMemory(root = process.cwd()): LoadedOperationalMemory | null {
  const absolute = join(root, OPERATIONAL_MEMORY_PATH);
  if (!existsSync(absolute)) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(absolute, "utf8")) as unknown;
  } catch {
    return null;
  }
  const problems = validateOperationalMemory(parsed);
  if (problems.length > 0 || !isRecord(parsed)) {
    return isRecord(parsed) && Array.isArray(parsed.records)
      ? {
          registry: parsed as unknown as OperationalMemoryRegistry,
          digest: memoryDigest(parsed as unknown as OperationalMemoryRegistry),
          problems,
        }
      : null;
  }
  const registry = parsed as unknown as OperationalMemoryRegistry;
  return { registry, digest: memoryDigest(registry), problems: [] };
}

export function normalizeMemoryText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

export function memoryTerms(value: string): string[] {
  const terms = normalizeMemoryText(value)
    .split(/[^a-z0-9]+/u)
    .filter((term) => term.length >= 2);
  return [...new Set(terms)];
}

export interface MemorySearchOptions {
  kinds?: readonly MemoryKind[];
  statuses?: readonly MemoryStatus[];
  limit?: number;
}

export function searchOperationalMemory(
  registry: OperationalMemoryRegistry,
  query: string,
  options: MemorySearchOptions = {},
): OperationalMemorySearchResult {
  const terms = memoryTerms(query);
  const limit = Math.min(Math.max(Math.trunc(options.limit ?? 5), 1), MAX_SEARCH_RESULTS);
  if (terms.length === 0) {
    return { query, terms: [], unmatched_terms: [], total: 0, results: [] };
  }

  const kinds = options.kinds && options.kinds.length > 0 ? new Set(options.kinds) : null;
  const statuses = options.statuses && options.statuses.length > 0 ? new Set(options.statuses) : null;
  const candidates = registry.records.filter(
    (record) => (!kinds || kinds.has(record.kind)) && (!statuses || statuses.has(record.status)),
  );

  const hits: OperationalMemoryHit[] = [];
  const matched = new Set<string>();
  for (const record of candidates) {
    const topic = normalizeMemoryText(record.topic);
    const statement = normalizeMemoryText(record.statement);
    const id = normalizeMemoryText(record.id);
    const tags = record.tags.map(normalizeMemoryText);
    let score = 0;
    const matchedTerms: string[] = [];
    for (const term of terms) {
      let termScore = 0;
      if (topic.includes(term)) termScore += 6;
      if (tags.some((tag) => tag === term || tag.includes(term))) termScore += 4;
      if (statement.includes(term)) termScore += 2;
      if (id.includes(term)) termScore += 1;
      if (termScore > 0) {
        score += termScore;
        matchedTerms.push(term);
        matched.add(term);
      }
    }
    if (score > 0) hits.push({ record, score, matched_terms: matchedTerms });
  }

  hits.sort((a, b) => b.score - a.score || a.record.id.localeCompare(b.record.id));
  return {
    query,
    terms,
    unmatched_terms: terms.filter((term) => !matched.has(term)),
    total: hits.length,
    results: hits.slice(0, limit),
  };
}

export function summarizeOperationalMemory(registry: OperationalMemoryRegistry): OperationalMemorySummary {
  const byKind: Record<string, number> = {};
  const byStatus: Record<string, number> = {};
  const bySensitivity: Record<string, number> = {};
  let ownerAction = 0;
  for (const record of registry.records) {
    byKind[record.kind] = (byKind[record.kind] ?? 0) + 1;
    byStatus[record.status] = (byStatus[record.status] ?? 0) + 1;
    bySensitivity[record.sensitivity] = (bySensitivity[record.sensitivity] ?? 0) + 1;
    if (record.owner_action) ownerAction += 1;
  }
  return {
    total: registry.records.length,
    by_kind: byKind,
    by_status: byStatus,
    by_sensitivity: bySensitivity,
    owner_action: ownerAction,
  };
}
