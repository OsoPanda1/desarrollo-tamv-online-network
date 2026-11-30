/**
 * Native orchestrator for pre-effect governance decisions.
 *
 * State lives only in memory for the lifetime of this object. Nothing is
 * persisted, fetched, signed, approved or executed. Consumers must still
 * perform their own authorization, storage and review outside this module.
 */

import type { LgsAuditEvent } from "../lgs/audit-chain.ts";
import {
  appendDecisionEvent,
  verifyDecisionChain,
} from "./decision-log.ts";
import {
  issueDecisionReceipt,
  verifyDecisionReceiptChain,
  type DecisionReceipt,
} from "./decision-receipt.ts";
import {
  evaluateUnifiedPolicy,
  type UnifiedDecision,
  type UnifiedEvaluationContext,
} from "./unified-policy.ts";
import type { UnifiedGovernanceCard } from "./unified-card.ts";

export interface ApprovalRequest {
  actor: string;
  action: string;
  subjectRef: string;
  verdict: "REQUIRE_APPROVAL";
  receiptId: string;
  evaluatedAt: string;
}

/** Runtime policies may only downgrade a decision; they can never grant access. */
export type DecisionTransform = (decision: UnifiedDecision) => UnifiedDecision;

function applyDecisionTransform(
  base: UnifiedDecision,
  transform: DecisionTransform | undefined,
): UnifiedDecision {
  if (!transform) return base;
  const next = transform(base);
  if (base.verdict === "DENY" && next.verdict !== "DENY") {
    throw new Error("a runtime transform cannot upgrade a LATAMV DENY");
  }
  if (!base.allowed && next.allowed) {
    throw new Error("a runtime transform cannot grant an effect");
  }
  return next;
}

export interface PreEffectInput {
  actor: string;
  action: string;
  subjectRef?: string;
  context: UnifiedEvaluationContext;
  evaluatedAt: string;
  eventId?: string;
  receiptId?: string;
  genes?: Parameters<typeof evaluateUnifiedPolicy>[4];
  decisionTransform?: DecisionTransform;
}

export interface PreEffectResult {
  decision: UnifiedDecision;
  lgsEvent: LgsAuditEvent;
  receipt: DecisionReceipt;
  approvalQueued: boolean;
  ledgerIntegrity: boolean;
  receiptChainIntegrity: boolean;
}

export interface UnifiedRuntimeState {
  lgsEvents: readonly LgsAuditEvent[];
  receipts: readonly DecisionReceipt[];
  approvalQueue: readonly ApprovalRequest[];
}

export function createUnifiedGovernance(card: UnifiedGovernanceCard) {
  let lgsEvents: LgsAuditEvent[] = [];
  let receipts: DecisionReceipt[] = [];
  let approvalQueue: ApprovalRequest[] = [];

  return {
    getState(): UnifiedRuntimeState {
      return {
        lgsEvents: [...lgsEvents],
        receipts: [...receipts],
        approvalQueue: [...approvalQueue],
      };
    },

    evaluateBeforeEffect(input: PreEffectInput): PreEffectResult {
      const baseDecision = evaluateUnifiedPolicy(
        card,
        input.action,
        input.context,
        input.evaluatedAt,
        input.genes,
      );
      const decision = applyDecisionTransform(baseDecision, input.decisionTransform);
      const sequence = lgsEvents.length + 1;
      const event = appendDecisionEvent(lgsEvents.at(-1) ?? null, {
        eventId: `${input.eventId ?? "decision"}-${sequence}`,
        decision,
        actorRef: input.actor,
        action: input.action,
        subjectRef: input.subjectRef ?? input.action,
        receiptHash: "pending",
        policyVersion: card.version,
      });

      const receipt = issueDecisionReceipt(receipts.at(-1) ?? null, {
        receiptId: `${input.receiptId ?? "rcpt"}-${sequence}`,
        issuedAt: input.evaluatedAt,
        actor: input.actor,
        action: input.action,
        decision,
        lgsEventHash: event.eventHash,
      });

      const recordedEvent = appendDecisionEvent(lgsEvents.at(-1) ?? null, {
        eventId: `${input.eventId ?? "decision"}-${sequence}`,
        decision,
        actorRef: input.actor,
        action: input.action,
        subjectRef: input.subjectRef ?? input.action,
        receiptHash: receipt.receiptHash,
        policyVersion: card.version,
      });

      lgsEvents = [...lgsEvents, recordedEvent];
      receipts = [...receipts, receipt];

      const approvalQueued = decision.verdict === "REQUIRE_APPROVAL";
      if (approvalQueued) {
        approvalQueue = [
          ...approvalQueue,
          {
            actor: input.actor,
            action: input.action,
            subjectRef: input.subjectRef ?? input.action,
            verdict: "REQUIRE_APPROVAL",
            receiptId: receipt.receiptId,
            evaluatedAt: input.evaluatedAt,
          },
        ];
      }

      return {
        decision,
        lgsEvent: recordedEvent,
        receipt,
        approvalQueued,
        ledgerIntegrity: verifyDecisionChain(lgsEvents).valid,
        receiptChainIntegrity: verifyDecisionReceiptChain(receipts).valid,
      };
    },
  };
}
