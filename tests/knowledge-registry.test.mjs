import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

test("TAMV knowledge source registry passes its structural validator", () => {
  const result = spawnSync(
    process.execPath,
    ["scripts/validate-knowledge-registry.mjs"],
    { encoding: "utf8", timeout: 10_000 }
  );

  assert.equal(result.error, undefined, result.error?.message);
  assert.equal(result.status, 0, [
    result.stdout,
    result.stderr,
    `exit status: ${result.status}`
  ].filter(Boolean).join("\n"));
  assert.match(result.stdout, /TAMV knowledge registry validation PASSED/);
  assert.match(result.stdout, /Registered sources: 27/);
});
