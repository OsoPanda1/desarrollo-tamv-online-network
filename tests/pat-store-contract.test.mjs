import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

const store = await readFile("lib/pat/store.ts", "utf8");
const importer = await readFile("scripts/pat-import.mjs", "utf8");
const migration = await readFile("migrations/0029_pat_map_corpus_binding.sql", "utf8");
const readRoute = await readFile("app/api/v1/pat/read/route.ts", "utf8");
const mapsRoute = await readFile("app/api/v1/pat/maps/route.ts", "utf8");

test("PAT store binds reads to the immutable corpus_id", () => {
  assert.match(store, /m\.corpus_id/);
  assert.match(store, /WHERE t\.corpus_id = \$1/);
  assert.match(store, /LIMIT \$2/);
  assert.doesNotMatch(store, /WHERE t\.corpus_id = \$1[\s\S]{0,300}LIMIT \$3/);
});

test("PAT importer requires map.corpusId and writes it", () => {
  assert.match(importer, /map\.corpusId !== corpusId/);
  assert.match(importer, /pat_map \(id, domain, corpus_id,/);
});

test("PAT corpus binding migration is foreign-keyed and immutable", () => {
  assert.match(migration, /ADD COLUMN IF NOT EXISTS corpus_id text/);
  assert.match(migration, /FOREIGN KEY \(corpus_id\)/);
  assert.match(migration, /pat_map_corpus_immutable/);
});

test("PAT HTTP routes remain governed/authenticated by their implementation contract", () => {
  assert.match(readRoute, /authorizePatRequest\(request, \["pat", "read"\]/);
  assert.match(mapsRoute, /authorizePatRequest\(request, \["pat", "maps"\]/);
});
