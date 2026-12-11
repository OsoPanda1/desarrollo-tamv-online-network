#!/usr/bin/env node
/**
 * Construye el corpus local de ORION.
 *
 * Sólo indexa documentos versionados del repositorio. Cada entrada guarda ruta,
 * hash y texto; el índice es reproducible y verificable con `--check`.
 *
 * Uso:
 *   node scripts/build-isabella-corpus.mjs
 *   node scripts/build-isabella-corpus.mjs --check
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
export const CORPUS_PATH = "data/isabella/corpus.json";
const MAX_CHARS = 24_000;

const SOURCES = [
  { path: "README.md", tags: ["institucional", "vision", "estado"] },
  { path: "docs/history/unificacion-hub-2026-11-23.md", tags: ["federacion", "arquitectura", "historico"] },
  { path: "SECURITY.md", tags: ["seguridad", "divulgacion"] },
  { path: "AGENTS.md", tags: ["agentes", "gobernanza"] },
  { path: "CITATION.cff", tags: ["cita", "academia"] },
  { path: "docs/production/readiness-scorecard.md", tags: ["preparacion", "evidencia"] },
  { path: "docs/production/deployment-verification.md", tags: ["despliegue", "smoke"] },
  { path: "docs/production/adopted-capabilities.md", tags: ["skills", "adopcion"] },
  { path: "docs/security/release-readiness.md", tags: ["release", "limites"] },
  { path: "docs/governance/agent-governance-notebook.md", tags: ["gobernanza", "agentes"] },
  { path: "docs/governance/operational-unification.md", tags: ["operacion", "incidentes"] },
  { path: "docs/presentation/tamv-executive-brief.md", tags: ["presentacion", "consejo"] },
];

function titleOf(text, fallback) {
  const match = /^#\s+(.+)$/mu.exec(text);
  return match ? match[1].trim() : fallback;
}

function sectionSlug(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/gu, "")
    .replace(/[^a-z0-9]+/giu, "-")
    .replace(/^-|-$/gu, "")
    .toLowerCase() || "seccion";
}

export function splitDocumentSections(text, fallbackTitle) {
  const normalized = text.replace(/\r\n/gu, "\n");
  const headings = [...normalized.matchAll(/^(#{1,4})\s+(.+)\s*$/gmu)];
  if (headings.length === 0) {
    return [{ title: titleOf(normalized, fallbackTitle), text: normalized.trim(), level: 0, slug: "documento" }];
  }

  const sections = [];
  const preamble = normalized.slice(0, headings[0].index).trim();
  if (preamble.length >= 80) {
    sections.push({ title: fallbackTitle, text: preamble, level: 0, slug: "introduccion" });
  }

  const occurrences = new Map();
  headings.forEach((heading, index) => {
    const title = heading[2].trim();
    const start = heading.index;
    const end = index + 1 < headings.length ? headings[index + 1].index : normalized.length;
    const sectionText = normalized.slice(start, end).trim();
    const baseSlug = sectionSlug(title);
    const occurrence = (occurrences.get(baseSlug) ?? 0) + 1;
    occurrences.set(baseSlug, occurrence);
    sections.push({
      title,
      text: sectionText,
      level: heading[1].length,
      slug: occurrence === 1 ? baseSlug : `${baseSlug}-${occurrence}`,
    });
  });
  return sections;
}

export function buildCorpus(projectRoot = root) {
  const documents = [];
  for (const source of SOURCES) {
    const absolute = join(projectRoot, source.path);
    if (!existsSync(absolute)) continue;
    const text = readFileSync(absolute, "utf8").replace(/\r\n/gu, "\n").slice(0, MAX_CHARS);
    const sourceSlug = source.path.replace(/[^a-z0-9]+/giu, "-").replace(/^-|-$/gu, "").toLowerCase();
    for (const section of splitDocumentSections(text, titleOf(text, source.path))) {
      const hash = createHash("sha256").update(section.text, "utf8").digest("hex");
      documents.push({
        id: `doc:${sourceSlug}:${section.slug}`,
        title: section.title,
        path: source.path,
        sectionLevel: section.level,
        text: section.text.slice(0, MAX_CHARS),
        tags: source.tags,
        sha256: hash,
        verified: true,
      });
    }
  }
  documents.sort((left, right) => left.id.localeCompare(right.id));
  return { schemaVersion: 1, semantics: "Índice reproducible de secciones de documentos versionados; sus hashes verifican el texto local, no son evidencia de producción.", documents };
}

function main() {
  const check = process.argv.includes("--check");
  const corpus = buildCorpus();
  if (corpus.documents.length === 0) {
    process.stderr.write("No se encontró ningún documento para indexar.\n");
    process.exitCode = 1;
    return;
  }
  const serialized = `${JSON.stringify(corpus, null, 2)}\n`;
  const target = join(root, CORPUS_PATH);
  if (check) {
    const current = existsSync(target) ? readFileSync(target, "utf8") : "";
    if (current !== serialized) {
      process.stderr.write("El corpus está desactualizado. Ejecuta: pnpm isabella:corpus\n");
      process.exitCode = 1;
      return;
    }
    process.stdout.write(`Corpus actualizado: ${corpus.documents.length} documentos.\n`);
    return;
  }
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, serialized, "utf8");
  process.stdout.write(`Corpus escrito: ${CORPUS_PATH} (${corpus.documents.length} documentos).\n`);
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) main();
