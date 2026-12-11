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
const MAX_CHARS = 48_000;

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
  { path: "data/isabella/capabilities.json", tags: ["isabella", "capacidades", "heptafederacion", "estado"], render: renderCapabilities },
  { path: "docs/isabella/heptafederacion.md", tags: ["isabella", "heptafederacion", "arquitectura"] },
  { path: "docs/isabella/nanolize.md", tags: ["isabella", "nanolize", "codigo", "verificacion"] },
  { path: "docs/community/preguntas-frecuentes.md", tags: ["preguntas", "tamv", "isabella", "ayuda"] },
  { path: "docs/community/foro-tamv.md", tags: ["foro", "comunidad", "reglas", "permisos"] },
  { path: "docs/community/governance-charter.md", tags: ["comunidad", "gobernanza"] },
  { path: "docs/community/research-integrity.md", tags: ["comunidad", "investigacion", "integridad"] },
  { path: "docs/architecture/community-forum-moderation.md", tags: ["foro", "moderacion"] },
  { path: "docs/architecture/isabella-unified-model.md", tags: ["isabella", "arquitectura"] },
  { path: "docs/architecture/isabella-governance-core.md", tags: ["isabella", "gobernanza"] },
  { path: "docs/architecture/federation-reconciliation.md", tags: ["federacion", "arquitectura"] },
  { path: "docs/architecture/federation-contract.md", tags: ["federacion", "contrato"] },
  { path: "GOVERNANCE.md", tags: ["gobernanza"] },
];

/** El registro de capacidades se indexa como texto: una sola fuente, sin copia que se desactualice. */
function renderCapabilities(raw) {
  const registry = JSON.parse(raw);
  const label = { implemented: "implementada", partial: "parcial", not_implemented: "no implementada" };
  const sections = registry.federations.map((federation) => {
    const items = registry.capabilities
      .filter((item) => item.federation === federation.id)
      .map((item) => `### ${item.name} (${label[item.status]})\nQué existe: ${item.exists}\nQué falta: ${item.gap}\nEvidencia: ${item.evidence.join(", ")}`);
    return `## Federación ${federation.id} ${federation.name}\n\n${items.join("\n\n")}`;
  });
  const total = (status) => registry.capabilities.filter((item) => item.status === status).length;
  return `# Capacidades de Isabella y su estado real\n\nRevisión ${registry.reviewedAt}. ${registry.semantics}\n\n`
    + `De ${registry.capabilities.length} capacidades: ${total("implemented")} implementadas, ${total("partial")} parciales y ${total("not_implemented")} no implementadas.\n\n${sections.join("\n\n")}\n`;
}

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
    const raw = readFileSync(absolute, "utf8").replace(/\r\n/gu, "\n");
    const text = (source.render ? source.render(raw) : raw).slice(0, MAX_CHARS);
    const hash = createHash("sha256").update(text, "utf8").digest("hex");
    const slug = source.path.replace(/[^a-z0-9]+/giu, "-").replace(/^-|-$/gu, "").toLowerCase();
    documents.push({
      id: `doc:${slug}`,
      title: titleOf(text, source.path),
      path: source.path,
      text,
      tags: source.tags,
      sha256: hash,
      verified: true,
    });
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
