import assert from "node:assert/strict";
import test from "node:test";

import { buildCorpus, splitDocumentSections } from "../scripts/build-isabella-corpus.mjs";

test("el corpus se indexa por secciones reales y supera el mínimo de 100 entradas", () => {
  const corpus = buildCorpus();
  assert.ok(corpus.documents.length >= 100, `Se esperaban al menos 100 secciones y se encontraron ${corpus.documents.length}`);
  assert.equal(new Set(corpus.documents.map((document) => document.id)).size, corpus.documents.length);
  assert.ok(corpus.documents.every((document) => document.path && document.text && /^[a-f0-9]{64}$/u.test(document.sha256)));
  assert.match(corpus.semantics, /no son evidencia de producción/u);
});

test("el índice conserva secciones repetidas con identificadores estables y únicos", () => {
  const sections = splitDocumentSections("# Inicio\nTexto inicial.\n## Marco\nContenido A.\n## Marco\nContenido B.", "Documento");
  assert.deepEqual(sections.map(({ slug }) => slug), ["inicio", "marco", "marco-2"]);
  assert.equal(sections[1].level, 2);
  assert.match(sections[2].text, /Contenido B/u);
});
