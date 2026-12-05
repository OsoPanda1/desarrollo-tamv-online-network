import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const recordsPath = resolve(root, "data/governance/encyclopedia-expansion-bibliography.json");
const summaryPath = resolve(root, "docs/encyclopedia/evidence/bibliography-import-2026-12-05.json");
const evidencePath = resolve(root, "docs/encyclopedia/evidence/bibliography-expansion-2026-12-05.md");
const readme = resolve(root, "docs/encyclopedia/README.md");

const data = JSON.parse(readFileSync(recordsPath, "utf8"));
const summary = JSON.parse(readFileSync(summaryPath, "utf8"));
const SENSITIVE = /recovery[-_ ]?codes?|password|contrase[ñn]a|api[-_ ]?key|secret|token|2fa|two[- ]factor|backup[-_ ]?codes?/i;
const CLASSES = new Set(["academic", "project-own"]);

test("expansion records are well formed and match the summary", () => {
  assert.equal(data.recordCount, data.records.length);
  assert.equal(summary.importedRecords, data.records.length);
  assert.equal(summary.byClass.academic + summary.byClass["project-own"], data.records.length);
  const ids = new Set(data.records.map((r) => r.id));
  assert.equal(ids.size, data.records.length, "record ids must be unique");
});

test("every record is unverified, classified and has a title", () => {
  for (const r of data.records) {
    assert.ok(CLASSES.has(r.class), `unknown class for ${r.id}`);
    assert.equal(r.status, "imported-unverified");
    assert.ok(r.title && r.title.trim().length > 0, `missing title for ${r.id}`);
  }
});

test("DOIs are unique among imported records", () => {
  const dois = data.records.map((r) => r.doi).filter(Boolean);
  assert.equal(new Set(dois).size, dois.length);
});

test("no sensitive material leaks into the committed records", () => {
  for (const r of data.records) {
    assert.doesNotMatch(r.title, SENSITIVE, `sensitive title in ${r.id}`);
    if (r.url) assert.doesNotMatch(r.url, SENSITIVE, `sensitive url in ${r.id}`);
  }
});

test("project-own works are never presented as independent evidence", () => {
  for (const r of data.records.filter((x) => x.class === "project-own")) {
    assert.ok(r.doi || /TAMV|LATAMV|Isabella/i.test(r.title), `unexpected project-own record ${r.id}`);
  }
});

test("evidence note exists, states the unverified status and is linked from the encyclopedia index", () => {
  assert.ok(existsSync(evidencePath));
  const note = readFileSync(evidencePath, "utf8");
  assert.match(note, /no verificados/i);
  assert.match(note, /bibliography-import-2026-12-05\.json/);
  assert.match(readFileSync(readme, "utf8"), /bibliography-expansion-2026-12-05\.md/);
});
