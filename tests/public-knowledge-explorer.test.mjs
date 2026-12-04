import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";

const root = process.cwd();
const page = readFileSync(resolve(root, "app/multiverso/page.tsx"), "utf8");
const explorer = readFileSync(resolve(root, "components/knowledge/public-knowledge-explorer.tsx"), "utf8");
const navigation = readFileSync(resolve(root, "lib/navigation.ts"), "utf8");
const styles = readFileSync(resolve(root, "app/pearl.css"), "utf8");
const sitemap = readFileSync(resolve(root, "app/sitemap.ts"), "utf8");

test("public knowledge multiverse page is routed and discoverable", () => {
  assert.match(page, /PublicKnowledgeExplorer/);
  assert.match(page, /\/api\/public\/knowledge-graph/);
  assert.match(navigation, /href: "\/multiverso"/);
  assert.match(styles, /\.knowledge-observatory__hero/);
  assert.match(sitemap, /"\/enciclopedia"/);
  assert.match(sitemap, /"\/multiverso"/);
  assert.match(sitemap, /"\/enciclopedia\/16-arquitectura-multiuniverso-conocimiento-abierto"/);
});

test("explorer loads the real JSON-LD endpoint and supports search, type filters and reload", () => {
  assert.match(explorer, /fetch\("\/api\/public\/knowledge-graph"/);
  assert.match(explorer, /setQuery/);
  assert.match(explorer, /setTypeFilter/);
  assert.match(explorer, /setReload/);
  assert.match(explorer, /AbortController/);
  assert.match(explorer, /payload\["@graph"\]/);
});

test("explorer exposes explicit graph relationships and record provenance limits", () => {
  assert.match(explorer, /tamv:KnowledgeRelation/);
  assert.match(explorer, /related\.slice\(0, 80\)/);
  assert.match(explorer, /not fully verified/);
  assert.match(explorer, /synthetic\/provisional/);
  assert.match(explorer, /role="note"/);
  assert.match(explorer, /aria-pressed/);
});
