import assert from "node:assert/strict";
import test from "node:test";
import {
  ANUBIS_DEFENSIVE_ACTIONS,
  evaluateAnubisResponse,
  isAnubisDefensiveAction,
} from "../lib/security/anubis-policy.ts";

const base = {
  action: "apply_owned_edge_rate_limit",
  impact: "P2_reversible",
  targetAssetId: "tamv-edge-prod",
  authorizedAssetIds: ["tamv-edge-prod", "tamv-app-prod"],
  actorId: "operator-1",
  justification: "Rate-limit suspicious requests to an owned edge asset.",
  killSwitchEnabled: false,
  approvals: [{
    actorId: "reviewer-2",
    decision: "approve",
    decidedAt: "2026-12-09T12:00:00.000Z",
    reason: "Evidence and rollback plan reviewed.",
  }],
  now: "2026-12-09T12:01:00.000Z",
};

test("defensive action allowlist contains no offensive retaliation capabilities", () => {
  assert.ok(ANUBIS_DEFENSIVE_ACTIONS.includes("preserve_evidence"));
  assert.equal(isAnubisDefensiveAction("ddos_attacker"), false);
  assert.equal(isAnubisDefensiveAction("exfiltrate_attacker"), false);
  assert.equal(isAnubisDefensiveAction("run_shell"), false);
});

test("authorized reversible defensive action requires a distinct, valid approver", () => {
  const decision = evaluateAnubisResponse(base);
  assert.equal(decision.allowed, true);
  assert.equal(decision.executable, true);
  assert.deepEqual(decision.reasonCodes, ["POLICY_ACCEPTED"]);
});

test("unknown action fails closed", () => {
  const decision = evaluateAnubisResponse({ ...base, action: "execute_arbitrary_command" });
  assert.equal(decision.allowed, false);
  assert.ok(decision.reasonCodes.includes("ACTION_NOT_ALLOWLISTED"));
});

test("a target outside the explicit asset allowlist fails closed", () => {
  const decision = evaluateAnubisResponse({ ...base, targetAssetId: "third-party-host" });
  assert.equal(decision.allowed, false);
  assert.ok(decision.reasonCodes.includes("TARGET_NOT_AUTHORIZED"));
});

test("kill switch blocks all proposed response actions", () => {
  const decision = evaluateAnubisResponse({ ...base, killSwitchEnabled: true });
  assert.equal(decision.allowed, false);
  assert.ok(decision.reasonCodes.includes("KILL_SWITCH_ENABLED"));
});

test("operator cannot approve their own action", () => {
  const decision = evaluateAnubisResponse({
    ...base,
    approvals: [{ ...base.approvals[0], actorId: "operator-1" }],
  });
  assert.equal(decision.allowed, false);
  assert.ok(decision.reasonCodes.includes("APPROVAL_QUORUM_NOT_MET"));
});

test("high impact action requires two distinct independent approvers", () => {
  const oneApproval = evaluateAnubisResponse({
    ...base,
    action: "isolate_owned_workload",
    impact: "P3_high_impact",
  });
  assert.equal(oneApproval.allowed, false);
  assert.ok(oneApproval.reasonCodes.includes("APPROVAL_QUORUM_NOT_MET"));

  const twoApprovals = evaluateAnubisResponse({
    ...base,
    action: "isolate_owned_workload",
    impact: "P3_high_impact",
    approvals: [
      base.approvals[0],
      { actorId: "reviewer-3", decision: "approve", decidedAt: "2026-12-09T12:00:30.000Z", reason: "Second independent review completed." },
    ],
  });
  assert.equal(twoApprovals.allowed, true);
  assert.equal(twoApprovals.requiredApprovals, 2);
});

test("P0 and P1 never authorize execution", () => {
  const observe = evaluateAnubisResponse({
    ...base, action: "observe", impact: "P0_observe", approvals: [],
  });
  assert.equal(observe.allowed, true);
  assert.equal(observe.executable, false);

  const recommend = evaluateAnubisResponse({
    ...base, action: "open_incident", impact: "P1_recommend", approvals: [],
  });
  assert.equal(recommend.allowed, true);
  assert.equal(recommend.executable, false);
});

test("invalid justification and future approvals fail closed", () => {
  const invalidJustification = evaluateAnubisResponse({ ...base, justification: "bad" });
  assert.equal(invalidJustification.allowed, false);
  assert.ok(invalidJustification.reasonCodes.includes("JUSTIFICATION_INVALID"));

  const futureApproval = evaluateAnubisResponse({
    ...base,
    approvals: [{ ...base.approvals[0], decidedAt: "2026-12-10T12:00:00.000Z" }],
  });
  assert.equal(futureApproval.allowed, false);
  assert.ok(futureApproval.reasonCodes.includes("APPROVAL_QUORUM_NOT_MET"));
});
