import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { buildCodeContextIndex, searchCodeContext } from "../scripts/context-index.mjs";

function fixture() {
  const root = mkdtempSync(join(tmpdir(), "tamv-context-index-"));
  mkdirSync(join(root, "lib"), { recursive: true });
  mkdirSync(join(root, "node_modules", "fake"), { recursive: true });
  writeFileSync(join(root, "lib", "bookpi.ts"), [
    "export function verifyLedger(input: string) { return input; }",
    "export class LedgerVerifier {}",
    "export const HASH_ALGORITHM = \"sha256\";",
  ].join("\n"));
  writeFileSync(join(root, "lib", "router.py"), "class SemanticRouter:\n    def resolve_intent(self, intent):\n        return intent\n");
  writeFileSync(join(root, "lib", "credentials.ts"), "export const PRIVATE_CREDENTIAL = \"SENSITIVE_TEST_FIXTURE\";");
  writeFileSync(join(root, "lib", "token-dump.ts"), "export const TOKEN_DUMP = \"SENSITIVE_TEST_FIXTURE\";");
  writeFileSync(join(root, "lib", ".env.local"), "API_TOKEN=do-not-index");
  writeFileSync(join(root, "lib", "private-key.pem"), "PRIVATE KEY MATERIAL");
  writeFileSync(join(root, "node_modules", "fake", "ignored.ts"), "export function shouldNotAppear() {}");
  return root;
}

test("code context index is deterministic and records symbol paths, line numbers and hashes", () => {
  const root = fixture();
  try {
    const first = buildCodeContextIndex(root);
    const second = buildCodeContextIndex(root);
    assert.deepEqual(first, second);
    assert.equal(first.networkAccess, false);
    assert.ok(first.symbols.some((item) => item.name === "verifyLedger" && item.path === "lib/bookpi.ts" && item.line === 1));
    assert.ok(first.symbols.some((item) => item.name === "SemanticRouter" && item.kind === "python-class"));
    assert.match(first.symbols[0].fileSha256, /^[a-f0-9]{64}$/u);
    assert.ok(first.symbols.every((item) => !("source" in item) && !("body" in item)));
    assert.ok(!JSON.stringify(first).includes("return input"), "index must not expose source bodies");
    assert.ok(!JSON.stringify(first).includes("SENSITIVE_TEST_FIXTURE"), "index must not expose fixture values");
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test("search ranks matching symbols and supports compound and Spanish-English terms", () => {
  const root = fixture();
  try {
    const index = buildCodeContextIndex(root);
    const results = searchCodeContext(index, "ledger verifier");
    assert.ok(results.length > 0);
    assert.ok(results.some((item) => item.name === "LedgerVerifier"));
    const spanishResults = searchCodeContext(index, "registro");
    assert.ok(spanishResults.some((item) => item.name === "LedgerVerifier"), "Spanish query should find ledger symbols");
    assert.ok(results.every((item) => Number.isInteger(item.score) && item.score > 0));
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test("sensitive filenames, hidden env files and dependency directories are excluded", () => {
  const root = fixture();
  try {
    const index = buildCodeContextIndex(root);
    const paths = index.symbols.map((item) => item.path);
    assert.ok(paths.every((path) => !path.includes("node_modules")));
    assert.ok(paths.every((path) => !/\.env|private-key|credentials|token-dump/iu.test(path)));
    assert.ok(!paths.includes("node_modules/fake/ignored.ts"));
    assert.ok(!paths.includes("lib/credentials.ts"));
    assert.ok(!paths.includes("lib/token-dump.ts"));
  } finally { rmSync(root, { recursive: true, force: true }); }
});
