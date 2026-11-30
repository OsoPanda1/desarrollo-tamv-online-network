/**
 * Native composition of LATAMV 2.0 and the unified governance card.
 *
 * LATAMV 2.0 remains the default-deny policy floor. Card rules can add holds
 * or approval requirements, but can never turn a LATAMV denial into ALLOW.
 * This module evaluates only; it never executes the action, signs anything,
 * grants production authorization or contacts an external service.
 */

import {
  evaluateConstitution,
  LATAMV_V2_DEMO_GENES,
  type GovernanceContext,
  type RegulatoryGene,
} from "./latamv-v2.ts";
import {
  findCardRule,
  type UnifiedGovernanceCard,
  type UnifiedVerdict,
} from "./unified-card.ts";

export interface UnifiedEvaluationContext extends GovernanceContext {
  [key: string]: unknown;
}

export interface UnifiedDecision {
  allowed: boolean;
  verdict: UnifiedVerdict;
  matchedRuleId: string | null;
  reason: string;
  source: "latamv" | "card" | "composed";
  requiredApprovals: number;
  evaluatedAt: string;
}

const UTC_MS = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;

/**
 * Deterministic pre-effect decision. The returned timestamps and approval
 * counts are arithmetic metadata, not cryptographic signatures or verified
 * stakeholder identities.
 */
export function evaluateUnifiedPolicy(
  card: UnifiedGovernanceCard,
  action: string,
  context: UnifiedEvaluationContext,
  evaluatedAt: string,
  genes: readonly RegulatoryGene[] = LATAMV_V2_DEMO_GENES,
): UnifiedDecision {
  if (!UTC_MS.test(evaluatedAt)) throw new TypeError("evaluatedAt must be UTC with milliseconds");
  if (typeof action !== "string" || action.trim().length === 0) {
    throw new TypeError("action must be a non-empty string");
  }
  if (typeof context.condition !== "string" || typeof context.impact !== "number") {
    throw new TypeError("incomplete governance context");
  }

  const latamv = evaluateConstitution([...genes], context, evaluatedAt);
  const cardRule = findCardRule(card, action, context);

  if (!latamv.allowed) {
    return {
      allowed: false,
      verdict: "DENY",
      matchedRuleId: latamv.matchedRuleId ?? cardRule?.ruleId ?? null,
      reason: `LATAMV 2.0 default-deny: ${latamv.reason}`,
      source: "latamv",
      requiredApprovals: latamv.requiredApprovals,
      evaluatedAt,
    };
  }

  if (cardRule && cardRule.verdict !== "ALLOW") {
    return {
      allowed: false,
      verdict: cardRule.verdict,
      matchedRuleId: cardRule.ruleId,
      reason: `Rule '${cardRule.ruleId}' (${cardRule.description}) applied in posture '${card.posture}'.`,
      source: "card",
      requiredApprovals: latamv.requiredApprovals,
      evaluatedAt,
    };
  }

  if (card.posture === "enterprise" && !cardRule) {
    return {
      allowed: false,
      verdict: "DENY",
      matchedRuleId: null,
      reason: "Default deny in 'enterprise' posture with no explicit allow rule.",
      source: "card",
      requiredApprovals: latamv.requiredApprovals,
      evaluatedAt,
    };
  }

  return {
    allowed: true,
    verdict: "ALLOW",
    matchedRuleId: cardRule?.ruleId ?? latamv.matchedRuleId,
    reason: cardRule
      ? `Rule '${cardRule.ruleId}' allowed the action; LATAMV 2.0 factors were satisfied.`
      : `LATAMV 2.0 factors were satisfied in posture '${card.posture}'.`,
    source: cardRule ? "composed" : "latamv",
    requiredApprovals: latamv.requiredApprovals,
    evaluatedAt,
  };
}
