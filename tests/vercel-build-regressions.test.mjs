import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";

const root = process.cwd();
const files = [
  "components/encyclopedia/encyclopedia-library.tsx",
  "app/enciclopedia/privado/page.tsx",
  "app/comunidad/proponer/page.tsx",
  "app/api/public/knowledge-graph/route.ts",
];

function read(path) {
  return readFileSync(resolve(root, path), "utf8");
}

test("Vercel build regression: encyclopedia link template is valid JSX", () => {
  const source = read(files[0]);
  assert.match(source, /href=\{`\/enciclopedia\/\$\{CHAPTER_SLUGS\[chapter\.id\]\}`\}/);
  assert.doesNotMatch(source, /href=\{\\`/);
});

test("Vercel build regression: private encyclopedia imports Link only once", () => {
  const source = read(files[1]);
  assert.equal((source.match(/import Link from "next\/link"/g) ?? []).length, 1);
});

test("Vercel build regression: proposal page uses only available icon exports", () => {
  const source = read(files[2]);
  assert.doesNotMatch(source, /\bGithub\b/);
  assert.match(source, /issues\/new\?template=community-project-submission\.yml/);
});

test("knowledge graph uses statically analyzable JSON imports instead of dynamic filesystem paths", () => {
  const source = read(files[3]);
  assert.match(source, /public-knowledge-graph-inputs/);
  assert.doesNotMatch(source, /readFile|process\.cwd\(\)|join\(process/);
});
