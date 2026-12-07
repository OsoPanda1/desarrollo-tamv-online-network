import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const runbook = readFileSync("docs/operations/production-runbooks-v1.md", "utf8");
const integration = readFileSync("docs/architecture/tamv-production-integration-v1.md", "utf8");

// Rows of the script index: | `path` | purpose | Existe | ... |  or  **Falta**
const scriptRows = runbook
  .split("\n")
  .filter((line) => line.startsWith("| `scripts/"))
  .map((line) => {
    const cells = line.split("|").map((cell) => cell.trim());
    return { cells, paths: [...line.matchAll(/`(scripts\/[^`]+)`/g)].map((m) => m[1]) };
  });

test("every script declared as existing in the runbook index is present in the repository", () => {
  const declaredExisting = scriptRows.filter(({ cells }) => cells.some((c) => c.startsWith("Existe")));
  assert.ok(declaredExisting.length >= 5, "the index should list the existing scripts");
  for (const { paths } of declaredExisting) {
    for (const path of paths) {
      assert.ok(existsSync(path), `runbook says ${path} exists but it is missing`);
    }
  }
});

test("every script declared as missing is absent, so the runbook never claims a missing tool is available", () => {
  const declaredMissing = scriptRows.filter(({ cells }) => cells.some((c) => c.includes("**Falta**")));
  assert.ok(declaredMissing.length >= 5, "the index should list the missing scripts");
  for (const { paths } of declaredMissing) {
    for (const path of paths) {
      assert.equal(existsSync(path), false, `runbook says ${path} is missing but it exists; update the status`);
    }
  }
});

test("the integration knowledge keeps the honest status legend and the verified exclusions", () => {
  assert.match(integration, /\*\*Presente\*\*/);
  assert.match(integration, /\*\*Planificado\*\*/);
  assert.match(integration, /scripts\/rotate-keys\.sh`\s*\*\*no existe\*\*/);
  assert.match(integration, /No hay rutas `\/dao` en `app\/api\/`/);
});

test("the integration document cites only API route files that exist", () => {
  const routeFiles = [...integration.matchAll(/`(app\/api\/[^`]+?route\.ts)`/g)].map((m) => m[1]);
  assert.ok(routeFiles.length >= 3, "the integration document should cite concrete route files");
  for (const file of routeFiles) {
    assert.ok(existsSync(file), `integration doc cites ${file}, which does not exist`);
  }
});
