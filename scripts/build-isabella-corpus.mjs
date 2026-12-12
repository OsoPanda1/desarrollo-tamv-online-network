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
  { path: "docs/production/adopted-capabilities.md", tags: ["skills", "adopcion", "isabella"] },
  { path: "docs/security/release-readiness.md", tags: ["release", "limites"] },
  { path: "docs/governance/agent-governance-notebook.md", tags: ["gobernanza", "agentes", "riesgo"] },
  { path: "docs/governance/operational-unification.md", tags: ["operacion", "incidentes", "evidencia"] },
  { path: "docs/governance/evolution-program.md", tags: ["evolucion", "gobernanza", "roadmap"] },
  { path: "docs/governance/manual-integridad-editorial.md", tags: ["integridad", "evidencia", "publicacion"] },
  { path: "docs/governance/latamv-v2-specification.md", tags: ["latamv", "politicas", "autorizacion"] },
  { path: "docs/architecture/isabella-governance-core.md", tags: ["isabella", "gobernanza", "politicas"] },
  { path: "docs/architecture/isabella-native-ml-runtime.md", tags: ["isabella", "ml", "privacidad"] },
  { path: "docs/architecture/isabella-unified-model.md", tags: ["isabella", "runtime", "arquitectura"] },
  { path: "docs/architecture/tamv-isabella-integration-contract.md", tags: ["isabella", "integracion", "api"] },
  { path: "docs/architecture/tamv-production-integration-v1.md", tags: ["integracion", "produccion", "contratos"] },
  { path: "docs/architecture/tamv-unified-stack-functional-roadmap-2026-11-28.md", tags: ["roadmap", "integracion", "arquitectura"] },
  { path: "docs/encyclopedia/00-prefacio-metodologia.md", tags: ["enciclopedia", "metodologia", "evidencia"] },
  { path: "docs/encyclopedia/01-taxonomia-del-ecosistema.md", tags: ["enciclopedia", "taxonomia", "ecosistema"] },
  { path: "docs/encyclopedia/03-proyectos-y-subproyectos.md", tags: ["enciclopedia", "proyectos", "ecosistema"] },
  { path: "docs/encyclopedia/04-modulos-tecnicos.md", tags: ["enciclopedia", "modulos", "arquitectura"] },
  { path: "docs/encyclopedia/05-gobernanza-identidad-seguridad.md", tags: ["enciclopedia", "gobernanza", "seguridad"] },
  { path: "docs/encyclopedia/06-ciencia-abierta-evidencia.md", tags: ["enciclopedia", "ciencia", "evidencia"] },
  { path: "docs/encyclopedia/09-matriz-trazabilidad.md", tags: ["enciclopedia", "trazabilidad", "evidencia"] },
  { path: "docs/encyclopedia/11-inventario-y-mantenimiento.md", tags: ["enciclopedia", "inventario", "mantenimiento"] },
  { path: "docs/encyclopedia/13-investigacion-y-protocolo-de-consolidacion.md", tags: ["enciclopedia", "investigacion", "protocolo"] },
  { path: "docs/encyclopedia/18-registro-de-integracion-y-reconciliacion.md", tags: ["enciclopedia", "integracion", "reconciliacion"] },
  { path: "docs/encyclopedia/19-secciones-pendientes-de-integracion.md", tags: ["enciclopedia", "brechas", "pendientes"] },
  { path: "docs/encyclopedia/21-sintesis-critica-literatura-y-requisitos.md", tags: ["enciclopedia", "investigacion", "requisitos"] },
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

function chunkSection(section) {
  if (section.text.length <= MAX_CHARS) return [section];
  const chunks = [];
  let start = 0;
  while (start < section.text.length) {
    const hardEnd = Math.min(start + MAX_CHARS, section.text.length);
    let end = hardEnd;
    if (hardEnd < section.text.length) {
      const paragraphEnd = section.text.lastIndexOf("\n\n", hardEnd);
      const lineEnd = section.text.lastIndexOf("\n", hardEnd);
      const boundary = paragraphEnd > start + MAX_CHARS * 0.6 ? paragraphEnd : lineEnd;
      if (boundary > start + MAX_CHARS * 0.6) end = boundary;
    }
    const text = section.text.slice(start, end);
    if (!text) break;
    chunks.push({ ...section, text });
    start = end;
  }
  return chunks;
}

export function splitDocumentSections(text, fallbackTitle) {
  const normalized = text.replace(/\r\n/gu, "\n");
  const headings = [...normalized.matchAll(/^(#{1,4})\s+(.+)\s*$/gmu)];
  if (headings.length === 0) {
    return chunkSection({ title: titleOf(normalized, fallbackTitle), text: normalized.trim(), level: 0, slug: "documento" });
  }

  const sections = [];
  const preamble = normalized.slice(0, headings[0].index).trim();
  if (preamble.length >= 80) {
    sections.push(...chunkSection({ title: fallbackTitle, text: preamble, level: 0, slug: "introduccion" }));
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
    sections.push(...chunkSection({
      title,
      text: sectionText,
      level: heading[1].length,
      slug: occurrence === 1 ? baseSlug : `${baseSlug}-${occurrence}`,
    }));
  });
  return sections;
}

export function buildCorpus(projectRoot = root) {
  const documents = [];
  const sourceManifest = [];
  for (const source of SOURCES) {
    const absolute = join(projectRoot, source.path);
    if (!existsSync(absolute)) continue;
    const text = readFileSync(absolute, "utf8").replace(/\r\n/gu, "\n");
    sourceManifest.push({
      path: source.path,
      sha256: createHash("sha256").update(text, "utf8").digest("hex"),
      byteLength: Buffer.byteLength(text, "utf8"),
      tags: source.tags,
    });
    const sourceSlug = source.path.replace(/[^a-z0-9]+/giu, "-").replace(/^-|-$/gu, "").toLowerCase();
    const sections = splitDocumentSections(text, titleOf(text, source.path));
    const slugCounts = new Map();
    for (const section of sections) {
      const part = (slugCounts.get(section.slug) ?? 0) + 1;
      slugCounts.set(section.slug, part);
      const slug = sections.filter((candidate) => candidate.slug === section.slug).length > 1
        ? `${section.slug}-part-${String(part).padStart(3, "0")}`
        : section.slug;
      const hash = createHash("sha256").update(section.text, "utf8").digest("hex");
      documents.push({
        id: `doc:${sourceSlug}:${slug}`,
        title: section.title,
        path: source.path,
        sectionLevel: section.level,
        text: section.text,
        tags: source.tags,
        sha256: hash,
        verified: true,
      });
    }
  }
  documents.sort((left, right) => left.id.localeCompare(right.id));
  sourceManifest.sort((left, right) => left.path.localeCompare(right.path));
  return {
    schemaVersion: 2,
    semantics: "Índice reproducible de secciones de documentos versionados. verified y sha256 sólo acreditan integridad respecto del archivo local; no verifican la verdad de sus afirmaciones ni evidencia de producción.",
    sourceManifest,
    documents,
  };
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
