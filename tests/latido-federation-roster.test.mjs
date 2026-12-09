import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const read = (path) => readFileSync(join(root, path), "utf8");
const readJson = (path) => JSON.parse(read(path));

const config = readJson("services/latido-g/config/federations.json");
const seed = readJson("data/seed/hcu-federation-model.json");
const canonicalIds = seed.domains.map((domain) => domain.id);

test("LATIDO-G define exactamente las siete federaciones canónicas, sin pendientes", () => {
  assert.equal(config.schema, "tamv-latido-g-federations/v2");
  assert.equal(config.defined.length, 7);
  assert.deepEqual(config.defined, canonicalIds);
  assert.equal(config.pending_definition_count, 0);
  assert.equal(config.require_all_defined_populated, true);
  assert.equal(new Set(config.defined).size, 7);
});

test("el roster se apoya en el mapa canónico, no en una taxonomía paralela", () => {
  assert.match(config.source, /federation-reconciliation\.md/);
  assert.match(config.source, /hcu-federation-model\.json/);
  assert.match(config.note, /fi.*(?:falla cerrado|si una queda vacía)/i);
  assert.equal(config.per_federation_threshold, 1);
  assert.ok(Number.isInteger(config.min_federations) && config.min_federations >= 1);
  assert.ok(config.min_federations <= config.defined.length);
});

test("el motor rechaza rosters parciales y federaciones sin validadores", () => {
  const engine = read("services/latido-g/src/latido_g/engine_api.py");
  const roster = read("services/latido-g/src/latido_g/federations.py");
  assert.match(engine, /validate_canonical_roster\(federation_config\.get\("defined"\)\)/);
  assert.match(engine, /FEDERATION_WITHOUT_VALIDATORS/);
  assert.match(engine, /require_all_defined_populated/);
  assert.match(engine, /"populated_count"/);
  assert.match(roster, /CANONICAL_FEDERATION_IDS/);
  assert.match(roster, /CANONICAL_FEDERATION_COUNT == 7/);
  assert.match(roster, /FEDERATION_ROSTER_MUST_MATCH_CANONICAL_SEVEN/);
});

test("la validación de extremo a extremo firma con las siete federaciones", () => {
  const validation = read("services/latido-g/scripts/final_validation.py");
  assert.match(validation, /CANONICAL_FEDERATION_IDS/);
  assert.match(validation, /signers=\[keys\[f\]\[0\] for f in defined\]/);
  assert.match(validation, /federaciones_atestadas/);
  assert.match(validation, /quorum_federado_7/);
  assert.doesNotMatch(validation, /federaciones_pendientes_de_definicion"\]\s*=\s*cfg\[/);
});

test("el manual ya no declara tres federaciones ni cuatro pendientes", () => {
  const manual = read("services/latido-g/docs/MANUAL.md");
  assert.doesNotMatch(manual, /solo define 3 federaciones/i);
  assert.doesNotMatch(manual, /4 federaciones pendientes/i);
  assert.doesNotMatch(manual, /tres federaciones: identidad/i);
  assert.doesNotMatch(manual, /Cuatro federaciones adicionales/i);
  assert.match(manual, /Siete federaciones canónicas|siete federaciones canónicas/);
});
