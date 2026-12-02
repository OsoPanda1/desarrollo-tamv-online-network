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

export function buildCorpus(projectRoot = root) {
  const documents = [];
  for (const source of SOURCES) {
    const absolute = join(projectRoot, source.path);
    if (!existsSync(absolute)) continue;
    const text = readFileSync(absolute, "utf8").replace(/\r\n/gu, "\n").slice(0, MAX_CHARS);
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
  return { schemaVersion: 1, semantics: "Índice local de documentos versionados; no es evidencia de producción.", documents };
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
