/**
 * ANUBIS SENTINEL policy kernel (defensive-only, pure and deterministic).
 *
 * This module does not execute actions, access the network, or grant permissions.
 * A server route must authenticate the actor and independently verify target ownership,
 * approvals, the kill switch, idempotency and current policy before invoking an adapter.
 */
export const ANUBIS_DEFENSIVE_ACTIONS = [
  "observe",
  "open_incident",
  "revoke_own_session",
  "apply_owned_edge_rate_limit",
  "isolate_owned_workload",
  "preserve_evidence",
  "restore_from_verified_backup",
] as const;

export type AnubisDefensiveAction = (typeof ANUBIS_DEFENSIVE_ACTIONS)[number];
export type AnubisImpact = "P0_observe" | "P1_recommend" | "P2_reversible" | "P3_high_impact";

export interface AnubisApproval {
  actorId: string;
  decision: "approve" | "reject";
  decidedAt: string;
  reason: string;
}

export interface AnubisResponseRequest {
  action: AnubisDefensiveAction | string;
  impact: AnubisImpact;
  targetAssetId: string;
  authorizedAssetIds: readonly string[];
  actorId: string;
  justification: string;
  killSwitchEnabled: boolean;
  approvals: readonly AnubisApproval[];
  now?: string;
}

export interface AnubisPolicyDecision {
  allowed: boolean;
  executable: boolean;
  requiresHumanApproval: boolean;
  requiredApprovals: number;
  reasonCodes: string[];
  policyVersion: "anubis-defensive-policy/1.0.0";
}

const POLICY_VERSION = "anubis-defensive-policy/1.0.0" as const;
const KNOWN_ACTIONS = new Set<string>(ANUBIS_DEFENSIVE_ACTIONS);
const NON_EXECUTABLE_IMPACTS = new Set<AnubisImpact>(["P0_observe", "P1_recommend"]);
const HIGH_IMPACT = new Set<AnubisImpact>(["P3_high_impact"]);
const MAX_JUSTIFICATION_LENGTH = 2000;

function isNonEmpty(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isValidTimestamp(value: string): boolean {
  return Number.isFinite(Date.parse(value));
}

/**
 * Evaluates a proposed defensive action. Unknown values and missing proof fail closed.
 * The function is a policy decision helper, not an authorization system by itself.
 */
export function evaluateAnubisResponse(input: AnubisResponseRequest): AnubisPolicyDecision {
  const reasons: string[] = [];
  const requiredApprovals = input.impact === "P3_high_impact" ? 2 : 1;
  const requiresHumanApproval = !NON_EXECUTABLE_IMPACTS.has(input.impact);

  if (!KNOWN_ACTIONS.has(input.action)) reasons.push("ACTION_NOT_ALLOWLISTED");
  if (!["P0_observe", "P1_recommend", "P2_reversible", "P3_high_impact"].includes(input.impact)) {
    reasons.push("IMPACT_CLASS_INVALID");
  }
  if (!isNonEmpty(input.actorId)) reasons.push("ACTOR_REQUIRED");
  if (!isNonEmpty(input.targetAssetId)) reasons.push("TARGET_REQUIRED");
  if (!input.authorizedAssetIds.includes(input.targetAssetId)) reasons.push("TARGET_NOT_AUTHORIZED");
  if (!isNonEmpty(input.justification) || input.justification.trim().length < 10 ||
      input.justification.trim().length > MAX_JUSTIFICATION_LENGTH) {
    reasons.push("JUSTIFICATION_INVALID");
  }
  if (input.killSwitchEnabled) reasons.push("KILL_SWITCH_ENABLED");

  if (input.impact === "P0_observe" && input.action !== "observe" && input.action !== "preserve_evidence") {
    reasons.push("P0_ACTION_MUST_BE_OBSERVATIONAL");
  }
  if (input.impact === "P1_recommend" && input.action !== "observe" && input.action !== "open_incident" &&
      input.action !== "preserve_evidence") {
    reasons.push("P1_ACTION_MUST_NOT_MUTATE_TARGET");
  }
  if (input.impact === "P3_high_impact" && input.action !== "isolate_owned_workload" &&
      input.action !== "restore_from_verified_backup") {
    reasons.push("P3_ACTION_OUTSIDE_HIGH_IMPACT_ALLOWLIST");
  }

  const approvals = input.approvals.filter((approval) => {
    return approval && approval.decision === "approve" &&
      isNonEmpty(approval.actorId) &&
      approval.actorId !== input.actorId &&
      isNonEmpty(approval.reason) && approval.reason.trim().length >= 5 &&
      isValidTimestamp(approval.decidedAt) &&
      (!input.now || Date.parse(approval.decidedAt) <= Date.parse(input.now));
  });
  const distinctApprovers = new Set(approvals.map((approval) => approval.actorId));
  const rejected = input.approvals.some((approval) => approval?.decision === "reject");
  if (rejected) reasons.push("APPROVAL_REJECTED");
  if (requiresHumanApproval && distinctApprovers.size < requiredApprovals) reasons.push("APPROVAL_QUORUM_NOT_MET");

  const allowed = reasons.length === 0;
  return {
    allowed,
    // P0/P1 are intentionally recommendation-only; no executor should run them.
    executable: allowed && requiresHumanApproval,
    requiresHumanApproval,
    requiredApprovals,
    reasonCodes: allowed ? ["POLICY_ACCEPTED"] : [...new Set(reasons)],
    policyVersion: POLICY_VERSION,
  };
}

export function isAnubisDefensiveAction(value: unknown): value is AnubisDefensiveAction {
  return typeof value === "string" && KNOWN_ACTIONS.has(value);
}
