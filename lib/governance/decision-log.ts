/**
 * Thin adapter from unified decisions to the existing LGS hash chain.
 *
 * It deliberately reuses `lib/lgs/audit-chain.ts` instead of creating a second
 * ledger. `REQUIRE_APPROVAL` maps to `denied` with `pendingApproval: true`
 * because the LGS outcome enum has no queued state. This records intent only;
 * it does not execute, approve or authorize anything.
 */

import {
  appendAuditEvent,
  verifyAuditChain,
  type LgsAuditEvent,
  type LgsAuditEventInput,
} from "../lgs/audit-chain.ts";
import type { UnifiedDecision } from "./unified-policy.ts";

export interface DecisionLogInput {
  eventId: string;
  decision: UnifiedDecision;
  actorRef: string;
  action: string;
  subjectRef: string;
  receiptHash: string;
  policyVersion: string;
}

export type DecisionChainResult = ReturnType<typeof verifyAuditChain>;

export function lgsOutcomeFor(decision: UnifiedDecision): LgsAuditEventInput["outcome"] {
  return decision.verdict === "ALLOW" && decision.allowed ? "success" : "denied";
}

export function appendDecisionEvent(
  previous: LgsAuditEvent | null,
  input: DecisionLogInput,
): LgsAuditEvent {
  const pendingApproval = input.decision.verdict === "REQUIRE_APPROVAL";
  return appendAuditEvent(previous, {
    eventId: input.eventId,
    occurredAt: input.decision.evaluatedAt,
    actorRef: input.actorRef,
    action: input.action,
    subjectRef: input.subjectRef,
    outcome: lgsOutcomeFor(input.decision),
    policyVersion: input.policyVersion,
    metadata: {
      verdict: input.decision.verdict,
      matchedRuleId: input.decision.matchedRuleId,
      source: input.decision.source,
      reason: input.decision.reason,
      requiredApprovals: input.decision.requiredApprovals,
      pendingApproval,
      receiptHash: input.receiptHash,
    },
  });
}

export function verifyDecisionChain(events: readonly LgsAuditEvent[]): DecisionChainResult {
  return verifyAuditChain(events);
}
