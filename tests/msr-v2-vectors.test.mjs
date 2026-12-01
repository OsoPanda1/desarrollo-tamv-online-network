import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";

import { verifyReceipt } from "../lib/msr/v2/index.ts";
import { VECTOR_DIR, buildVectors } from "../scripts/msr-v2-vectors.mjs";

function load(name) {
  return JSON.parse(readFileSync(resolve(process.cwd(), VECTOR_DIR, `${name}.json`), "utf8"));
}

function verify(bundle) {
  return verifyReceipt(bundle.receipt, {
    keys: bundle.keys,
    now: new Date(bundle.now),
    proof: bundle.proof,
    checkpoint: bundle.checkpoint,
    policy: bundle.policy,
    acceptance: bundle.acceptance,
  });
}

test("los vectores MSR v2 son reproducibles byte a byte", () => {
  const generated = buildVectors();
  for (const [name, bundle] of Object.entries(generated)) {
    const onDisk = load(name);
    assert.deepEqual(onDisk, bundle, `El vector ${name}.json está desactualizado.`);
    assert.equal(onDisk.schema, "tamv.msr.v2.test_vector.v1");
    assert.match(onDisk.notice, /No usar fuera de tests/u);
  }
});

test("cada vector produce el resultado declarado", () => {
  const generated = buildVectors();
  for (const [name, bundle] of Object.entries(generated)) {
    const report = verify(bundle);
    assert.equal(report.result, bundle.expected_result, `${name}: ${report.failures.join(", ")}`);
    for (const failure of bundle.expected_failures) {
      assert.ok(report.failures.includes(failure), `${name} no incluye ${failure}`);
    }
  }
});

test("el vector válido no arrastra fallos ni advertencias", () => {
  const report = verify(load("valid"));
  assert.equal(report.result, "VALID");
  assert.deepEqual(report.failures, []);
  assert.deepEqual(report.warnings, []);
  assert.ok(report.checks.every((check) => check.result !== "FAIL"));
});
