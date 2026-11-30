import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";
import {
  getHcuSeedSummary,
  summarizeHcuSeedCatalog,
  validateHcuSeedCatalog,
} from "../lib/hcu/seed-catalog.ts";

test("the declared HCU seed is readable as a hypothesis-only summary", () => {
  const summary = getHcuSeedSummary();

  assert.equal(summary.schema, "tamv-hcu-seed-summary/v1");
  assert.equal(summary.status, "declared-hypothesis-seed");
  assert.equal(summary.appliedToDatabase, false);
  assert.match(summary.digestSha256, /^[a-f0-9]{64}$/);
  assert.ok(summary.counts.domains > 0);
  assert.ok(summary.counts.atoms > 0);
  assert.ok(summary.counts.hyperedges > 0);
  assert.ok(summary.counts.preparedFailureCases > 0);
  assert.equal(JSON.stringify(summary).includes("Isabella"), false);
  assert.equal(JSON.stringify(summary).includes("Xclusive"), false);
});

test("seed validation and digests fail closed on malformed or changed data", () => {
  const seed = JSON.parse(
    readFileSync(resolve(process.cwd(), "data/seed/hcu-graph.json"), "utf8"),
  );
  const original = summarizeHcuSeedCatalog(seed);
  const changed = structuredClone(seed);
  changed.hcu_atoms = [...changed.hcu_atoms, { id: "synthetic-addition" }];

  assert.notEqual(summarizeHcuSeedCatalog(changed).digestSha256, original.digestSha256);
  assert.deepEqual(summarizeHcuSeedCatalog(structuredClone(seed)).counts, original.counts);
  assert.throws(() => validateHcuSeedCatalog(null), /must be an object/);
  assert.throws(() => validateHcuSeedCatalog({ ...seed, hcu_domains: [] }), /non-empty array/);
  assert.throws(() => validateHcuSeedCatalog({ ...seed, derivedAggregates: null }), /must be objects/);
});

test("the seed summary is exposed through a bounded read-only route", () => {
  const route = readFileSync(
    resolve(process.cwd(), "app/api/v1/hcu/seed/route.ts"),
    "utf8",
  );
  assert.match(route, /export async function GET/);
  assert.match(route, /getHcuSeedSummary/);
  assert.match(route, /apiError\([^)]*, 503\)/);
  assert.doesNotMatch(route, /insert|update|delete|fetch\(/i);
});
