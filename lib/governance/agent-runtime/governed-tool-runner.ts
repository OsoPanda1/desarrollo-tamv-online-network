/**
 * Native governed-tool runner.
 *
 * It forges the operational patterns described in the agent-governance
 * notebook into local TypeScript controls: deterministic intent routing,
 * capability scopes, kill switch, credential references, budget metering,
 * redaction, approval downgrade, LGS ledger, Merkle checkpoint and a
 * pre-effect gate. It has no built-in tool, network client or persistence.
 * An effect runs only when the caller injects one and the final verdict is
 * ALLOW; credential material is passed to that effect and never serialized.
 */

import {
  buildMerkleTree,
  createMerkleInclusionProof,
  verifyMerkleInclusionProof,
} from "../../lgs/merkle.ts";
import type { LgsAuditEvent } from "../../lgs/audit-chain.ts";
import type {
  ImpactLevel,
  Jurisdiction,
  RegulatoryGene,
  RuleCondition,
} from "../latamv-v2.ts";
import type { DecisionReceipt } from "../decision-receipt.ts";
import type { UnifiedDecision } from "../unified-policy.ts";
import { createUnifiedGovernance } from "../unified.ts";
import type { UnifiedGovernanceCard } from "../unified-card.ts";
import {
  createBudgetMeter,
  type BudgetUsage,
} from "./budget-meter.ts";
import {
  isPathAllowed,
  isToolAllowed,
  requiresCredential,
  requiresHumanApproval,
  type AgentCapabilityContract,
} from "./capability-contract.ts";
import {
  createCredentialBroker,
  type CredentialHandle,
  type CredentialProvider,
} from "./credential-broker.ts";
import { createKillSwitch, type KillSwitchState } from "./kill-switch.ts";
import { routeIntent, type IntentRoute } from "./intent-router.ts";
import { redactSensitiveText, safeLabel } from "./redaction.ts";

const REQUEST_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,119}$/;
type GateVerdict = Extract<UnifiedDecision["verdict"], "DENY" | "REQUIRE_APPROVAL" | "HOLD">;

export interface MerkleCheckpoint {
  algorithm: "SHA-256";
  leafCount: number;
  root: string;
  lastLeafHash: string | null;
  verified: boolean;
}

export interface GovernedEffectInput {
  requestId: string;
  args: unknown;
  credentialHandles: readonly CredentialHandle[];
}

export interface GovernedInvocation {
  requestId: string;
  intentText?: string;
  action?: string;
  tool: string;
  subjectRef?: string;
  paths?: readonly string[];
  estimatedCostUsd?: number;
  evaluatedAt: string;
  jurisdiction?: Jurisdiction;
  condition?: RuleCondition;
  impact?: ImpactLevel;
  consensusApprovals?: number;
  credentialRefs?: readonly string[];
  context?: Record<string, unknown>;
  args?: unknown;
  effect?: (input: GovernedEffectInput) => unknown | Promise<unknown>;
}

export interface GovernedInvocationResult {
  requestId: string;
  intent: IntentRoute;
  action: string;
  decision: UnifiedDecision;
  executed: boolean;
  effectStatus: "not-run" | "succeeded" | "failed";
  effectSummary: string | null;
  approvalQueued: boolean;
  receipt: DecisionReceipt;
  lgsEvent: LgsAuditEvent;
  ledgerIntegrity: boolean;
  receiptChainIntegrity: boolean;
  merkle: MerkleCheckpoint;
  redactions: string[];
  budget: BudgetUsage;
  killSwitch: KillSwitchState;
}

export interface AgentRuntimeState {
  lgsEvents: readonly LgsAuditEvent[];
  receipts: readonly DecisionReceipt[];
  approvalQueue: readonly {
    actor: string;
    action: string;
    subjectRef: string;
    verdict: "REQUIRE_APPROVAL";
    receiptId: string;
    evaluatedAt: string;
  }[];
  budget: BudgetUsage;
  killSwitch: KillSwitchState;
  merkle: MerkleCheckpoint;
}

export interface AgentRuntimeOptions {
  card: UnifiedGovernanceCard;
  contract: AgentCapabilityContract;
  credentialProvider?: CredentialProvider;
  genes?: readonly RegulatoryGene[];
  initialKillSwitch?: { halted?: boolean; reason?: string | null; changedAt: string };
}

function unique(values: readonly string[]): string[] {
  return [...new Set(values)];
}

function gateDecision(
  base: UnifiedDecision,
  verdict: GateVerdict,
  matchedRuleId: string,
  reason: string,
): UnifiedDecision {
  return { ...base, allowed: false, verdict, matchedRuleId, reason, source: "card" };
}

function buildCheckpoint(events: readonly LgsAuditEvent[]): MerkleCheckpoint {
  const hashes = events.map((event) => event.eventHash);
  const tree = buildMerkleTree(hashes);
  if (hashes.length === 0) {
    return { algorithm: "SHA-256", leafCount: 0, root: tree.root, lastLeafHash: null, verified: false };
  }
  const lastIndex = hashes.length - 1;
  const proof = createMerkleInclusionProof(hashes, lastIndex);
  return {
    algorithm: "SHA-256",
    leafCount: tree.leafCount,
    root: tree.root,
    lastLeafHash: hashes[lastIndex],
    verified: verifyMerkleInclusionProof(hashes[lastIndex], proof, tree.root),
  };
}

function summarizeOutput(
  value: unknown,
  handles: readonly CredentialHandle[],
  redactions: string[],
): string {
  let raw: string;
  if (typeof value === "string") raw = value;
  else {
    try {
      raw = JSON.stringify(value) ?? "null";
    } catch {
      raw = "[unserializable-effect-output]";
    }
  }

  for (const handle of handles) {
    if (handle.material.length > 0 && raw.includes(handle.material)) {
      raw = raw.split(handle.material).join("[REDACTED:credential-material]");
      if (!redactions.includes("credential-material")) redactions.push("credential-material");
    }
  }

  const result = redactSensitiveText(raw);
  for (const label of result.redactions) {
    if (!redactions.includes(label)) redactions.push(label);
  }
  return result.text.slice(0, 240);
}

/**
 * Creates one in-memory runtime. Every invocation is recorded before any
 * injected effect; all control decisions are deterministic for a given input.
 */
export function createAgentGovernanceRuntime(options: AgentRuntimeOptions) {
  const governance = createUnifiedGovernance(options.card);
  const budget = createBudgetMeter(options.contract);
  const killSwitch = createKillSwitch(
    options.initialKillSwitch ?? {
      halted: options.contract.requireKillSwitch,
      reason: options.contract.requireKillSwitch
        ? "default-deny: kill switch starts halted"
        : null,
      changedAt: options.card.updatedAt,
    },
  );
  const broker = createCredentialBroker(options.credentialProvider);

  async function invoke(request: GovernedInvocation): Promise<GovernedInvocationResult> {
    if (typeof request.requestId !== "string" || !REQUEST_ID.test(request.requestId)) {
      throw new TypeError("requestId is invalid");
    }
    if (typeof request.tool !== "string" || request.tool.length === 0) {
      throw new TypeError("tool must be a non-empty string");
    }

    const intent = request.intentText !== undefined
      ? routeIntent(request.intentText)
      : {
          intent: "unclassified" as const,
          action: request.action ?? "unclassified.intent",
          matchedRuleId: null,
          deterministic: true as const,
        };
    const action = request.action ?? intent.action;
    const redactions: string[] = [];
    const subject = safeLabel(request.subjectRef ?? request.requestId, 120);
    redactions.push(...subject.redactions);
    const credentialHandles: CredentialHandle[] = [];
    let executed = false;
    let effectStatus: GovernedInvocationResult["effectStatus"] = "not-run";
    let effectSummary: string | null = null;

    const result = governance.evaluateBeforeEffect({
      actor: options.contract.agentId,
      action,
      subjectRef: subject.text,
      evaluatedAt: request.evaluatedAt,
      eventId: request.requestId,
      receiptId: request.requestId,
      genes: options.genes ? [...options.genes] : undefined,
      context: {
        ...(request.context ?? {}),
        jurisdiction: request.jurisdiction ?? "LATAM",
        condition: request.condition ?? "high_impact_action",
        impact: request.impact ?? 2,
        identity: true,
        authority: true,
        policy: true,
        evidence: true,
        safety: true,
        consensusApprovals: request.consensusApprovals ?? 2,
        tool: request.tool,
        paths: (request.paths ?? []).map((path) => safeLabel(path, 120).text),
      },
      decisionTransform: (base) => {
        if (base.verdict !== "ALLOW") return base;

        if (intent.intent === "unclassified") {
          return gateDecision(base, "DENY", "CAP-UNCLASSIFIED-INTENT", "Intent was not classified by the deterministic router.");
        }
        if (!isToolAllowed(options.contract, request.tool)) {
          return gateDecision(base, "DENY", "CAP-TOOL-NOT-ALLOWED", `Tool '${request.tool}' is outside the capability contract.`);
        }
        for (const candidate of request.paths ?? []) {
          if (!isPathAllowed(options.contract, candidate)) {
            const label = safeLabel(candidate, 120);
            redactions.push(...label.redactions);
            return gateDecision(base, "DENY", "CAP-PATH-OUT-OF-SCOPE", `Path '${label.text}' is outside the capability contract.`);
          }
        }
        if (killSwitch.snapshot().halted) {
          return gateDecision(base, "DENY", "CAP-KILL-SWITCH", "The governed runtime is halted.");
        }
        if (requiresCredential(options.contract, request.tool)) {
          const allowedRefs = (request.credentialRefs ?? []).filter((ref) =>
            options.contract.credentialRefs.includes(ref),
          );
          for (const ref of allowedRefs) {
            const resolution = broker.resolve(ref);
            if (resolution.ok && resolution.handle) credentialHandles.push(resolution.handle);
          }
          if (credentialHandles.length === 0) {
            return gateDecision(base, "DENY", "CAP-CREDENTIAL-UNAVAILABLE", "No usable credential handle was injected for this tool.");
          }
        }

        const reservation = budget.reserve(request.estimatedCostUsd ?? 0);
        if (!reservation.allowed) {
          return gateDecision(base, "DENY", "CAP-BUDGET", reservation.reason);
        }
        if (requiresHumanApproval(options.contract, action)) {
          return gateDecision(base, "REQUIRE_APPROVAL", "CAP-HUMAN-APPROVAL", `Action '${action}' requires human approval.`);
        }
        return base;
      },
    });

    if (result.decision.allowed && request.effect) {
      try {
        const output = await request.effect({
          requestId: request.requestId,
          args: request.args ?? null,
          credentialHandles,
        });
        executed = true;
        effectStatus = "succeeded";
        effectSummary = summarizeOutput(output, credentialHandles, redactions);
      } catch (error) {
        executed = true;
        effectStatus = "failed";
        const message = error instanceof Error ? error.message : String(error);
        effectSummary = summarizeOutput(message, credentialHandles, redactions);
      }
    }

    const state = governance.getState();
    return {
      requestId: request.requestId,
      intent,
      action,
      decision: result.decision,
      executed,
      effectStatus,
      effectSummary,
      approvalQueued: result.approvalQueued,
      receipt: result.receipt,
      lgsEvent: result.lgsEvent,
      ledgerIntegrity: result.ledgerIntegrity,
      receiptChainIntegrity: result.receiptChainIntegrity,
      merkle: buildCheckpoint(state.lgsEvents),
      redactions: unique(redactions),
      budget: budget.usage(),
      killSwitch: killSwitch.snapshot(),
    };
  }

  return {
    routeIntent,

    async invoke(request: GovernedInvocation): Promise<GovernedInvocationResult> {
      return invoke(request);
    },

    halt(reason: string, changedAt: string): KillSwitchState {
      return killSwitch.halt(reason, changedAt);
    },

    resume(changedAt: string): KillSwitchState {
      return killSwitch.resume(changedAt);
    },

    getState(): AgentRuntimeState {
      const state = governance.getState();
      return {
        lgsEvents: state.lgsEvents,
        receipts: state.receipts,
        approvalQueue: state.approvalQueue,
        budget: budget.usage(),
        killSwitch: killSwitch.snapshot(),
        merkle: buildCheckpoint(state.lgsEvents),
      };
    },
  };
}

export type AgentGovernanceRuntime = ReturnType<typeof createAgentGovernanceRuntime>;
