import assert from "node:assert/strict";
import test from "node:test";

import {
  lumenSkill,
  mnemosSkill,
  orionSkill,
  runSkill,
  sophiaSkill,
} from "../lib/skills/index.ts";

const clock = () => new Date("2026-11-30T12:00:00.000Z");
const context = { requestId: "req-isabella", locale: "es-MX", federation: "SOVEREIGNTY", intent: "test", clock };

const corpus = {
  schemaVersion: 1,
  documents: [
    {
      id: "doc:gobernanza",
      title: "Gobernanza verificable",
      path: "docs/gobernanza.md",
      text: "La gobernanza de TAMV exige evidencia verificable, revisión humana y trazabilidad de cada decisión.",
      tags: ["gobernanza", "evidencia"],
      verified: true,
    },
    {
      id: "doc:territorio",
      title: "Atlas territorial",
      path: "docs/territorio.md",
      text: "El atlas territorial describe el territorio y no afirma causalidad entre variables.",
      tags: ["territorio"],
      verified: true,
    },
  ],
};

test("ORION recupera del corpus y declara los vacíos", async () => {
  const found = await runSkill(orionSkill, { corpus, query: "gobernanza evidencia" }, context);
  assert.equal(found.status, "success");
  assert.ok(found.data.artifacts.length > 0);
  assert.ok(found.evidence.some((item) => item.source === "data/isabella/corpus.json"));

  const empty = await runSkill(orionSkill, { corpus, query: "zzzz" }, context);
  assert.equal(empty.status, "blocked");
  assert.equal(empty.evidence.length, 0);
});

test("SOPHIA separa hallazgos, interpretaciones y especulación", async () => {
  const result = await runSkill(
    sophiaSkill,
    {
      request: "¿Qué exige la gobernanza de TAMV?",
      depthLevel: 2,
      sources: [
        {
          id: "src-1",
          title: "Gobernanza",
          path: "docs/gobernanza.md",
          trustLevel: "primary",
          verified: true,
          text: "La gobernanza exige evidencia verificable. La trazabilidad permite auditar cada decisión.",
        },
      ],
    },
    context,
  );
  assert.ok(result.data.synthesis.findings.length > 0);
  assert.ok(result.data.synthesis.limitations.length > 0);
  assert.equal(result.status, "success");
});

test("LUMEN bloquea datos personales sin consentimiento y permite riesgo bajo", async () => {
  const blocked = await runSkill(
    lumenSkill,
    {
      action: {
        skillId: "skill.orion",
        action: "export",
        target: "external",
        dataClasses: ["personal"],
        reversible: true,
        humanApproved: true,
        territorialImpact: "low",
        riskLevel: "low",
        consentGranted: false,
      },
    },
    context,
  );
  assert.equal(blocked.status, "blocked");
  assert.equal(blocked.data.decision, "block");

  const permitted = await runSkill(
    lumenSkill,
    {
      action: {
        skillId: "skill.orion",
        action: "search",
        target: "internal",
        dataClasses: ["public"],
        reversible: true,
        humanApproved: false,
        territorialImpact: "low",
        riskLevel: "low",
        consentGranted: false,
      },
    },
    context,
  );
  assert.equal(permitted.status, "success");
  assert.equal(permitted.data.decision, "permit");
});

test("MNEMOS exige evidencia y produce un registro con hash", async () => {
  const event = {
    category: "memoria_comunitaria",
    title: "Registro de prueba",
    description: "Un registro con evidencia verificable y consentimiento otorgado.",
    occurredAt: "2026-11-29T12:00:00.000Z",
    actor: "equipo-tamv",
    evidence: [{ id: "ev-1", source: "docs/gobernanza.md", verified: true }],
    retention: "long",
    consent: { required: true, granted: true, scope: "registro público" },
  };
  const result = await runSkill(mnemosSkill, event, context);
  assert.equal(result.status, "success");
  assert.match(result.data.canonicalEntry.hash, /^[a-f0-9]{64}$/u);
  assert.equal(result.requiresHumanReview, true);

  const withoutEvidence = await runSkill(
    mnemosSkill,
    { ...event, evidence: [] },
    context,
  );
  assert.equal(withoutEvidence.status, "blocked");
  assert.equal(withoutEvidence.requiresHumanReview, true);
});
