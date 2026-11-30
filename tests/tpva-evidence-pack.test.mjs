import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";
import { buildLocalEvidencePack } from "../scripts/build-tpva-evidence-pack.mjs";

const root = process.cwd();

test("the local TPVA evidence pack digests checked-in material without signing it", async () => {
  const pack = await buildLocalEvidencePack({ root });

  assert.equal(pack.schema, "tamv-tpva-evidence-pack/v1");
  assert.equal(pack.verification.state, "UNVERIFIED");
  assert.equal(pack.verification.signature, "not-integrated");
  assert.equal(pack.verification.external, "not-requested");
  assert.equal(pack.verification.pqc, "not-used");
  assert.match(pack.manifestSha512, /^[a-f0-9]{128}$/);
  assert.ok(pack.files.some((file) => file.path === "docs/specs/tpva-receipt-v1.schema.json"));
  assert.ok(pack.files.filter((file) => file.path.startsWith("docs/specs/tpva-test-vectors/")).length >= 10);
  for (const file of pack.files) {
    const bytes = readFileSync(resolve(root, file.path));
    assert.equal(file.bytes, bytes.length);
    assert.equal(file.sha256.length, 64);
  }
  assert.deepEqual(pack.checks, {});
  assert.equal(JSON.stringify(pack).includes("PRIVATE KEY"), false);
});

test("evidence packs are deterministic and reject fabricated check states", async () => {
  const first = await buildLocalEvidencePack({
    root,
    checks: { tests: "not_available", typecheck: "not_available" },
  });
  const second = await buildLocalEvidencePack({
    root,
    checks: { typecheck: "not_available", tests: "not_available" },
  });
  assert.equal(first.manifestSha512, second.manifestSha512);

  const passed = await buildLocalEvidencePack({ root, checks: { tests: "passed" } });
  assert.notEqual(passed.manifestSha512, first.manifestSha512);
  await assert.rejects(
    buildLocalEvidencePack({ root, checks: { tests: "verified" } }),
    /unsupported status/,
  );
});

test("the evidence pack is an explicit npm script with no upload step", () => {
  const pkg = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8"));
  assert.equal(pkg.scripts["evidence:pack"], "node scripts/build-tpva-evidence-pack.mjs");
  const source = readFileSync(resolve(root, "scripts/build-tpva-evidence-pack.mjs"), "utf8");
  assert.doesNotMatch(source, /fetch\(|https?:\/\/|writeFile|privateKey/);
});
