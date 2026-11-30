import test from "node:test";
import assert from "node:assert/strict";
import { readAndValidateRegistry, validateRegistry } from "../scripts/check-evolution-registry.mjs";

test("the committed evolution registry satisfies its schema and evidence gates", () => {
  const { registry, errors } = readAndValidateRegistry();
  assert.ok(registry, "registry should load");
  assert.deepEqual(errors, []);
});

test("duplicate system IDs are rejected", () => {
  const item = { id:"DUPLICATE", name:"System", domain:"security", severity:"high", status:"proposed", scope:"scope", next_action:"inspect", code_paths:[], test_paths:[], evidence:[], blockers:[] };
  const errors = validateRegistry({ schema_version:"tamv-evolution-registry/v1", policy:{}, systems:[item,{...item}] });
  assert.ok(errors.some((error) => error.includes("duplicate system id")));
});

test("tested status cannot be declared without test paths, commit and evidence", () => {
  const item = { id:"TEST-GATE", name:"System", domain:"security", severity:"high", status:"tested", scope:"scope", next_action:"inspect", code_paths:[], test_paths:[], evidence:[], blockers:[], commit:null };
  const errors = validateRegistry({ schema_version:"tamv-evolution-registry/v1", policy:{}, systems:[item] });
  assert.ok(errors.some((error) => error.includes("tested status requires")));
});

test("secret-like token and private-key material are rejected", () => {
  const item = { id:"SECRET-CHECK", name:"System", domain:"security", severity:"critical", status:"proposed", scope:"scope", next_action:"rotate", code_paths:[], test_paths:[], evidence:[], blockers:[], accidental:["ghp_","123456789012345678901234567890"].join("") };
  const errors = validateRegistry({ schema_version:"tamv-evolution-registry/v1", policy:{}, systems:[item] });
  assert.ok(errors.some((error) => error.includes("secret/private key material")));
});
