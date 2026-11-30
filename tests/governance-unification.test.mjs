import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";

import { checkEvidenceArtifacts, guardPublicClaim } from "../lib/governance/claim-guard.ts";
import {
  appendDecisionEvent,
  verifyDecisionChain,
} from "../lib/governance/decision-log.ts";
import {
  parseDecisionReceipt,
  verifyDecisionReceipt,
  verifyDecisionReceiptChain,
  verifyDecisionReceiptLedgerBinding,
} from "../lib/governance/decision-receipt.ts";
import { evaluateUnifiedPolicy } from "../lib/governance/unified-policy.ts";
import { createUnifiedGovernance } from "../lib/governance/unified.ts";
import {
  parseUnifiedGovernanceCard,
} from "../lib/governance/unified-card.ts";

const AT = "2026-11-30T00:00:00.000Z";

function card(overrides = {}) {
  return parseUnifiedGovernanceCard({
    schema: "tamv-governance-card/v1",
    cardId: "unified-test",
    version: "1.0.0",
    posture: "production",
    project: {
      name: "Demostración sintética",
      goals: ["Evaluar antes del efecto"],
      participantsAndRoles: { "agent-1": "operator" },
      decisionProcess: "open-working-groups",
    },
    data: {
      sources: ["Synthetic"],
      consentAndOptOut: "not-applicable",
      piiHandling: "none",
      accessPolicy: "gated",
    },
    model: {
      license: "Apache-2.0",
      attributionMechanism: "none",
      evaluationSuites: [],
      buildProvenance: "illustrative-label-only",
    },
    rules: [],
    frameworks: ["NIST AI RMF"],
    metadata: { source: "synthetic" },
    updatedAt: AT,
    ...overrides,
  });
}

function context(overrides = {}) {
  return {
    jurisdiction: "LATAM",
    condition: "high_impact_action",
    impact: 2,
    identity: true,
    authority: true,
    policy: true,
    evidence: true,
    safety: true,
    consensusApprovals: 2,
    reviewed: false,
    ...overrides,
  };
}

test("unified card rejects duplicate rule ids and cross-protocol fields", () => {
  const rule = {
    ruleId: "R-EXPORT",
    description: "Bloquear exportación sin revisión",
    actionPrefix: "data.export",
    minPosture: "production",
    verdict: "DENY",
    conditionKey: "reviewed",
    expectedValue: false,
  };
  assert.throws(() => card({ rules: [rule, { ...rule }] }), /invalid unified governance card/);
  assert.throws(
    () => card({ schema: "tpva-receipt/v1" }),
    /invalid unified governance card/,
  );
});

test("default deny applies without an active LATAMV rule", () => {
  const decision = evaluateUnifiedPolicy(
    card(),
    "data.export.csv",
    context({ condition: "restricted_dataset", jurisdiction: "US" }),
    AT,
  );
  assert.equal(decision.verdict, "DENY");
  assert.equal(decision.allowed, false);
  assert.equal(decision.source, "latamv");
  assert.match(decision.reason, /default-deny/);
});

test("a card ALLOW rule cannot override a LATAMV DENY", () => {
  const allowRule = {
    ruleId: "R-ALLOW-EXPORT",
    description: "Permitir exportación",
    actionPrefix: "data.export",
    minPosture: "production",
    verdict: "ALLOW",
    conditionKey: null,
    expectedValue: null,
  };
  const decision = evaluateUnifiedPolicy(
    card({ rules: [allowRule] }),
    "data.export.csv",
    context({ jurisdiction: "EU", condition: "pii_without_consent" }),
    AT,
  );
  assert.equal(decision.verdict, "DENY");
  assert.equal(decision.allowed, false);
  assert.equal(decision.source, "latamv");
});

test("REQUIRE_APPROVAL is queued in memory without effects or authorization", () => {
  const approvalRule = {
    ruleId: "R-APPROVAL",
    description: "Exigir aprobación humana",
    actionPrefix: "data.export",
    minPosture: "production",
    verdict: "REQUIRE_APPROVAL",
    conditionKey: "reviewed",
    expectedValue: false,
  };
  const runtime = createUnifiedGovernance(card({ rules: [approvalRule] }));
  const before = runtime.getState();

  const result = runtime.evaluateBeforeEffect({
    actor: "agent-1",
    action: "data.export.csv",
    context: context(),
    evaluatedAt: AT,
  });
  const after = runtime.getState();

  assert.equal(result.decision.verdict, "REQUIRE_APPROVAL");
  assert.equal(result.decision.allowed, false);
  assert.equal(result.approvalQueued, true);
  assert.equal(result.ledgerIntegrity, true);
  assert.equal(result.receiptChainIntegrity, true);
  assert.deepEqual(before.approvalQueue, []);
  assert.equal(after.approvalQueue.length, 1);
  assert.equal(after.approvalQueue[0].receiptId, result.receipt.receiptId);
  assert.equal(result.receipt.verification.signature, "not-integrated");
  assert.equal(result.receipt.verification.pqc, "not-used");
  assert.equal(result.lgsEvent.metadata.pendingApproval, true);
  assert.equal(result.lgsEvent.outcome, "denied");
});

test("tampering is detected in the LGS chain and in the decision receipt chain", () => {
  const rule = {
    ruleId: "R-DENY",
    description: "Bloquear exportación",
    actionPrefix: "data.export",
    minPosture: "production",
    verdict: "DENY",
    conditionKey: null,
    expectedValue: null,
  };
  const runtime = createUnifiedGovernance(card({ rules: [rule] }));
  const result = runtime.evaluateBeforeEffect({
    actor: "agent-1",
    action: "data.export.csv",
    context: context(),
    evaluatedAt: AT,
  });

  const tamperedEvent = {
    ...result.lgsEvent,
    metadata: { ...result.lgsEvent.metadata, verdict: "ALLOW" },
  };
  assert.equal(verifyDecisionChain([tamperedEvent]).valid, false);

  const tamperedReceipt = { ...result.receipt, verdict: "ALLOW" };
  assert.equal(verifyDecisionReceipt(result.receipt), true);
  assert.equal(verifyDecisionReceipt(tamperedReceipt), false);
  assert.equal(verifyDecisionReceiptChain([tamperedReceipt]).valid, false);
});

test("decision receipts reject TPVA and CEV schemas", () => {
  assert.throws(
    () => parseDecisionReceipt({ schema: "tpva-receipt/v1" }),
    /cross-protocol decision receipt/,
  );
  assert.throws(
    () => parseDecisionReceipt({ schema: "tamv.evidence_receipt.v1" }),
    /cross-protocol decision receipt/,
  );
});

test("claim guard blocks premature assertions but allows negated limits", () => {
  const pending = ["human_oversight_signoff"];
  const blocked = guardPublicClaim("El sistema está verificado y certificado.", pending);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.violations.length >= 1);

  const negated = guardPublicClaim(
    "Sin verificación externa emitida por tercero.",
    pending,
  );
  assert.equal(negated.allowed, true);

  const noPending = guardPublicClaim("Evaluación local determinista.", []);
  assert.equal(noPending.allowed, true);

  const evidence = checkEvidenceArtifacts(
    ["governance_card", "audit_ledger"],
    new Set(["governance_card"]),
  );
  assert.equal(evidence.complete, false);
  assert.deepEqual(evidence.missing, ["audit_ledger"]);
});

test("appendDecisionEvent maps non-allow verdicts to LGS denied", () => {
  const decision = evaluateUnifiedPolicy(
    card(),
    "data.export.csv",
    context({ condition: "restricted_dataset", jurisdiction: "US" }),
    AT,
  );
  const event = appendDecisionEvent(null, {
    eventId: "decision-1",
    decision,
    actorRef: "agent-1",
    action: "data.export.csv",
    subjectRef: "data.export.csv",
    receiptHash: "a".repeat(64),
    policyVersion: "1.0.0",
  });
  assert.equal(event.outcome, "denied");
  assert.equal(event.metadata.pendingApproval, false);
  assert.equal(verifyDecisionChain([event]).valid, true);
});

test("operational documentation states the non-certification boundaries", () => {
  const doc = readFileSync(
    resolve(process.cwd(), "docs/governance/operational-unification.md"),
    "utf8",
  );
  for (const phrase of [
    "No certificación",
    "nunca puede convertir un `DENY` de LATAMV en `ALLOW`",
    "not-integrated",
    "63",
    "Marca institucional: **TAMV ONLINE NETWORK**",
  ]) {
    assert.ok(doc.includes(phrase), `missing boundary: ${phrase}`);
  }
  assert.equal(doc.includes("PLAY & GO"), false);
});

test("a specific card DENY is not shadowed by a broad ALLOW", () => {
  const broadAllow = {
    ruleId: "R-ALLOW-BROAD",
    description: "Regla amplia",
    actionPrefix: "data.",
    minPosture: "production",
    verdict: "ALLOW",
    conditionKey: null,
    expectedValue: null,
  };
  const specificDeny = {
    ruleId: "R-DENY-ADMIN",
    description: "Regla específica",
    actionPrefix: "data.admin",
    minPosture: "production",
    verdict: "DENY",
    conditionKey: null,
    expectedValue: null,
  };
  const decision = evaluateUnifiedPolicy(
    card({ rules: [broadAllow, specificDeny] }),
    "data.admin.delete",
    context(),
    AT,
  );
  assert.equal(decision.verdict, "DENY");
  assert.equal(decision.allowed, false);
  assert.equal(decision.matchedRuleId, "R-DENY-ADMIN");
});

test("every posture defaults to deny without an explicit allow rule", () => {
  for (const posture of ["prototype", "production", "enterprise"]) {
    const decision = evaluateUnifiedPolicy(card({ posture }), "data.export.csv", context(), AT);
    assert.equal(decision.verdict, "DENY");
    assert.equal(decision.allowed, false);
    assert.match(decision.reason, /Default deny/);
  }
});

test("runtime transforms cannot leave REQUIRE_APPROVAL with an effect flag", () => {
  const allowRule = {
    ruleId: "R-ALLOW-EXPORT",
    description: "Permitir exportación",
    actionPrefix: "data.export",
    minPosture: "production",
    verdict: "ALLOW",
    conditionKey: null,
    expectedValue: null,
  };
  const runtime = createUnifiedGovernance(card({ rules: [allowRule] }));
  assert.throws(
    () => runtime.evaluateBeforeEffect({
      actor: "agent-1",
      action: "data.export.csv",
      context: context(),
      evaluatedAt: AT,
      decisionTransform: (decision) => ({ ...decision, verdict: "REQUIRE_APPROVAL" }),
    }),
    /verdict and its effect flag must agree/,
  );
});

test("decision receipts resolve to the stored LGS event they reference", () => {
  const allowRule = {
    ruleId: "R-ALLOW-EXPORT",
    description: "Permitir exportación",
    actionPrefix: "data.export",
    minPosture: "production",
    verdict: "ALLOW",
    conditionKey: null,
    expectedValue: null,
  };
  const runtime = createUnifiedGovernance(card({ rules: [allowRule] }));
  const result = runtime.evaluateBeforeEffect({
    actor: "agent-1",
    action: "data.export.csv",
    context: context(),
    evaluatedAt: AT,
  });
  const state = runtime.getState();

  assert.equal(result.receiptLedgerIntegrity, true);
  assert.equal(
    verifyDecisionReceiptLedgerBinding([result.receipt], state.lgsEvents).valid,
    true,
  );
  assert.equal(
    verifyDecisionReceiptLedgerBinding([result.receipt], []).valid,
    false,
  );
});

test("claim guard applies negation per clause instead of to the whole text", () => {
  const pending = ["human_oversight_signoff"];
  const blocked = guardPublicClaim("Not audited; fully verified and certified.", pending);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.violations.length, 1);

  const negated = guardPublicClaim("Sin auditoría; sin verificación externa.", pending);
  assert.equal(negated.allowed, true);
});
