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
  parseDecisionReceipt,
  verifyDecisionReceiptChain,
  verifyDecisionReceiptLedgerBinding,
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
  const verdictAllowsEffect = next.verdict === "ALLOW";
  if (next.allowed !== verdictAllowsEffect) {
    throw new Error("a decision verdict and its effect flag must agree");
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
  receiptLedgerIntegrity: boolean;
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
      const eventId = `${input.eventId ?? "decision"}-${sequence}`;
      const receiptId = `${input.receiptId ?? "rcpt"}-${sequence}`;

      // The receipt hash excludes `lgsEventHash`, so it can be finalized before
      // the LGS event exists. The event then embeds the receipt hash and the
      // receipt is rebound to that exact stored event hash.
      const receiptDraft = issueDecisionReceipt(receipts.at(-1) ?? null, {
        receiptId,
        issuedAt: input.evaluatedAt,
        actor: input.actor,
        action: input.action,
        decision,
        lgsEventHash: "0".repeat(64),
      });

      const recordedEvent = appendDecisionEvent(lgsEvents.at(-1) ?? null, {
        eventId,
        decision,
        actorRef: input.actor,
        action: input.action,
        subjectRef: input.subjectRef ?? input.action,
        receiptHash: receiptDraft.receiptHash,
        policyVersion: card.version,
      });

      const receipt = parseDecisionReceipt({
        ...receiptDraft,
        lgsEventHash: recordedEvent.eventHash,
      });
      if (receipt.receiptHash !== receiptDraft.receiptHash) {
        throw new Error("rebinding a receipt changed its hash");
      }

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
        receiptLedgerIntegrity: verifyDecisionReceiptLedgerBinding(receipts, lgsEvents).valid,
      };
    },
  };
}
