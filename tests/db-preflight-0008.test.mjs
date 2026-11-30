import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";
import {
  EXPECTED_0008_SCHEMA,
  parsePreflightArgs,
  REQUIRED_SCHEMA,
  schemaProfiles,
} from "../scripts/db-preflight.mjs";

const read = (path) => readFileSync(resolve(process.cwd(), path), "utf8");

test("preflight arguments fail closed on unknown switches", () => {
  assert.deepEqual(parsePreflightArgs([]), { strict: false, expect0008: false });
  assert.deepEqual(parsePreflightArgs(["--strict"]), { strict: true, expect0008: false });
  assert.deepEqual(
    parsePreflightArgs(["--strict", "--expect-0008"]),
    { strict: true, expect0008: true },
  );
  assert.throws(() => parsePreflightArgs(["--yolo"]), /Unknown preflight argument/);
});

test("the 0008 profile is opt-in and covers every declared table", () => {
  assert.equal(schemaProfiles(false).length, 1);
  assert.deepEqual(schemaProfiles(true), [REQUIRED_SCHEMA, EXPECTED_0008_SCHEMA]);

  const migration = read("migrations/0008_collaboration_governance.sql");
  const declared = [...migration.matchAll(/CREATE TABLE IF NOT EXISTS public\.([a-z0-9_]+)/gi)]
    .map((match) => match[1]);
  assert.equal(declared.length, 11);
  assert.deepEqual(Object.keys(EXPECTED_0008_SCHEMA).sort(), declared.sort());
  assert.ok(Object.values(EXPECTED_0008_SCHEMA).every((columns) => columns.length > 0));
});

test("the preflight stays read-only and is exposed as an operator script", () => {
  const source = read("scripts/db-preflight.mjs");
  assert.match(source, /SET default_transaction_read_only = on/);
  assert.match(source, /SET statement_timeout = '15000ms'/);
  assert.doesNotMatch(source, /\bINSERT\s+INTO\b|\bUPDATE\s+\w+\s+SET\b|\bDELETE\s+FROM\b/i);
  const pkg = JSON.parse(read("package.json"));
  assert.equal(
    pkg.scripts["db:preflight:0008"],
    "node scripts/db-preflight.mjs --strict --expect-0008",
  );
});
