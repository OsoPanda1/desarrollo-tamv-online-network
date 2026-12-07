import { createHash, randomUUID } from "node:crypto";

/**
 * Isabella governance core (pure, dependency-free).
 *
 * Implements the verifiable part of the Isabella/Kórima Nexus design:
 * DecisionRecord, policy DSL validation, the ethical firewall with
 * degradation levels 0-3, decision explanations, the experiment rollback
 * rule and the persona override constraint.
 *
 * Not implemented here (and reported as `not_implemented` in records):
 * Dilithium-5 / Kyber signatures, BookPI or ledger anchoring, IPFS
 * publication and Fénix federation. Nothing in this module signs, anchors
 * or publishes anything.
 */

export type DecisionAction = "respond" | "allow" | "require_consent" | "defer_human_review" | "block";
export type FirewallLevel = 0 | 1 | 2 | 3;
export type FirewallOutcome = "allow" | "require_consent_or_redact" | "defer_human_review" | "block_and_escalate";

export interface PolicyCondition {
  dataType: string;
  jurisdiction: string[];
}

export interface PolicyActions {
  requireConsent?: boolean;
  escalateIfConfidenceBelow?: number;
  /** Extension beyond the design text: level 3 is reached only with an explicit block. */
  block?: boolean;
}

export interface FirewallPolicy {
  policyId: string;
  conditions: PolicyCondition[];
  actions: PolicyActions;
}

export interface PlanStep {
  stepId: string;
  tool: string;
  inputHash: string;
}

export interface DecisionRecordInput {
  event: { type: string; actorId: string; payload: unknown };
  context: { profileId: string; memorySnapshot?: string; riskScore: number };
  plan: PlanStep[];
  decision: { action: DecisionAction; confidence: number; explanation: string };
  now?: Date;
}

export interface DecisionRecord {
  decisionId: string;
  timestamp: string;
  event: { type: string; actorId: string; payloadHash: string };
  context: { profileId: string; memorySnapshot: string | null; riskScore: number };
  plan: PlanStep[];
  decision: { action: DecisionAction; confidence: number; explanation: string };
  signatures: { isabella: { status: "not_implemented" }; bookpi: { status: "not_implemented" } };
  ledgerAnchor: null;
}

export class GovernanceValidationError extends Error {
  readonly issues: string[];
  constructor(issues: string[]) {
    super(`Governance validation failed: ${issues.join("; ")}`);
    this.name = "GovernanceValidationError";
    this.issues = issues;
  }
}

const DECISION_ACTIONS: readonly DecisionAction[] = ["respond", "allow", "require_consent", "defer_human_review", "block"];

/** Deterministic JSON: object keys sorted recursively, so equal data hashes equally. */
export function canonicalJson(value: unknown): string {
  if (value === null) return "null";
  if (typeof value === "string" || typeof value === "boolean") return JSON.stringify(value);
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new GovernanceValidationError(["non-finite numbers are not JSON values"]);
    return JSON.stringify(value);
  }
  if (typeof value !== "object") {
    // undefined, functions, symbols and bigints have no JSON form; hashing them would collide.
    throw new GovernanceValidationError([`value of type ${typeof value} is not a JSON value`]);
  }
  if (Array.isArray(value)) {
    const items: string[] = [];
    for (let index = 0; index < value.length; index += 1) {
      // Sparse holes have no value; encoding them as null would still be ambiguous, so reject.
      if (!(index in value)) throw new GovernanceValidationError([`array hole at index ${index} is not a JSON value`]);
      items.push(canonicalJson(value[index]));
    }
    return `[${items.join(",")}]`;
  }
  // Only plain objects (or null-prototype objects) are JSON data. Date, Map, Set and class
  // instances would enumerate as {} and collide, so reject them.
  const prototype = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null) {
    throw new GovernanceValidationError([`non-plain object ${(value as object).constructor?.name ?? "unknown"} is not a JSON value`]);
  }
  const entries = Object.keys(value as Record<string, unknown>)
    .sort()
    .map((key) => `${JSON.stringify(key)}:${canonicalJson((value as Record<string, unknown>)[key])}`);
  return `{${entries.join(",")}}`;
}

export function sha256Hex(value: unknown): string {
  return `sha256:${createHash("sha256").update(canonicalJson(value)).digest("hex")}`;
}

function isUnitInterval(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 1;
}

function policyIdOf(policy: unknown): string {
  if (policy && typeof policy === "object" && typeof (policy as { policyId?: unknown }).policyId === "string") {
    return (policy as { policyId: string }).policyId || "?";
  }
  return "?";
}

/** Validates the input and returns a DecisionRecord with hashed payload and an explicit unsigned status. */
export function createDecisionRecord(input: DecisionRecordInput): DecisionRecord {
  const issues: string[] = [];
  if (!input.event?.type) issues.push("event.type is required");
  if (!input.event?.actorId) issues.push("event.actorId is required");
  if (!input.context?.profileId) issues.push("context.profileId is required");
  if (!isUnitInterval(input.context?.riskScore)) issues.push("context.riskScore must be a number in [0,1]");
  if (!DECISION_ACTIONS.includes(input.decision?.action)) issues.push("decision.action is not a known action");
  if (!isUnitInterval(input.decision?.confidence)) issues.push("decision.confidence must be a number in [0,1]");
  if (!input.decision?.explanation?.trim()) issues.push("decision.explanation is required");
  if (!Array.isArray(input.plan)) {
    issues.push("plan must be an array");
  } else {
    input.plan.forEach((step, index) => {
      if (!step || typeof step !== "object" || !step.stepId || !step.tool || !step.inputHash) {
        issues.push(`plan[${index}] needs stepId, tool and inputHash`);
      }
    });
  }
  let payloadHash = "";
  try {
    payloadHash = sha256Hex(input.event?.payload);
  } catch (error) {
    issues.push(error instanceof GovernanceValidationError ? `event.payload: ${error.issues.join(", ")}` : "event.payload must be JSON");
  }
  if (issues.length > 0) throw new GovernanceValidationError(issues);

  return {
    decisionId: randomUUID(),
    timestamp: (input.now ?? new Date()).toISOString(),
    event: { type: input.event.type, actorId: input.event.actorId, payloadHash },
    context: {
      profileId: input.context.profileId,
      memorySnapshot: input.context.memorySnapshot ?? null,
      riskScore: input.context.riskScore,
    },
    plan: input.plan.map((step) => ({ ...step })),
    decision: { ...input.decision },
    signatures: { isabella: { status: "not_implemented" }, bookpi: { status: "not_implemented" } },
    ledgerAnchor: null,
  };
}

/** Upper bound for policy lists, so a hostile length cannot exhaust memory during validation. */
const MAX_LIST_LENGTH = 256;

/** True when every slot (including holes, read as undefined) passes the test. Never copies the array. */
function everySlot(list: readonly unknown[], test: (value: unknown) => boolean): boolean {
  for (let index = 0; index < list.length; index++) {
    if (!test(list[index])) return false;
  }
  return true;
}

/** Validates a policy written in the design's DSL shape. Returns the list of issues (empty when valid). */
export function validatePolicy(policy: FirewallPolicy): string[] {
  const issues: string[] = [];
  if (!policy || typeof policy !== "object") return ["policy must be an object"];
  if (!policy.policyId || typeof policy.policyId !== "string") issues.push("policyId is required");
  if (!Array.isArray(policy.conditions) || policy.conditions.length === 0) {
    issues.push("conditions must be a non-empty array");
  } else if (policy.conditions.length > MAX_LIST_LENGTH) {
    issues.push(`conditions must have at most ${MAX_LIST_LENGTH} entries`);
  } else {
    for (let index = 0; index < policy.conditions.length; index++) {
      // Reading a hole yields undefined, so holes are reported instead of skipped.
      const condition: unknown = policy.conditions[index];
      const dataType = (condition as { dataType?: unknown } | undefined)?.dataType;
      const jurisdiction = (condition as { jurisdiction?: unknown } | undefined)?.jurisdiction;
      if (typeof dataType !== "string" || dataType === "") {
        issues.push(`conditions[${index}].dataType must be a non-empty string`);
      }
      if (!Array.isArray(jurisdiction) || jurisdiction.length === 0) {
        issues.push(`conditions[${index}].jurisdiction must be a non-empty array`);
      } else if (jurisdiction.length > MAX_LIST_LENGTH) {
        issues.push(`conditions[${index}].jurisdiction must have at most ${MAX_LIST_LENGTH} entries`);
      } else if (!everySlot(jurisdiction, (code) => typeof code === "string" && code !== "")) {
        issues.push(`conditions[${index}].jurisdiction entries must be non-empty strings`);
      }
    }
  }
  const actions: unknown = policy.actions;
  const actionsPrototype = actions && typeof actions === "object" ? Object.getPrototypeOf(actions) : undefined;
  if (
    !actions ||
    typeof actions !== "object" ||
    Array.isArray(actions) ||
    (actionsPrototype !== Object.prototype && actionsPrototype !== null)
  ) {
    issues.push("actions must be a plain object");
  } else {
    const typed = actions as PolicyActions;
    if (typed.requireConsent !== undefined && typeof typed.requireConsent !== "boolean") {
      issues.push("actions.requireConsent must be boolean");
    }
    if (typed.block !== undefined && typeof typed.block !== "boolean") {
      issues.push("actions.block must be boolean");
    }
    if (typed.escalateIfConfidenceBelow !== undefined && !isUnitInterval(typed.escalateIfConfidenceBelow)) {
      issues.push("actions.escalateIfConfidenceBelow must be in [0,1]");
    }
  }
  return issues;
}

export interface FirewallRequest {
  dataType: string;
  jurisdiction: string;
  /** Model confidence for the proposed action. Missing or invalid confidence fails closed. */
  confidence: number | undefined;
  /** Explicit block requested by a detector (abuse, privacy leak, adversarial prompt). */
  detectorBlock?: boolean;
}

export interface FirewallResult {
  level: FirewallLevel;
  outcome: FirewallOutcome;
  matchedPolicies: string[];
  reasons: string[];
}

const LEVEL_OUTCOMES: Record<FirewallLevel, FirewallOutcome> = {
  0: "allow",
  1: "require_consent_or_redact",
  2: "defer_human_review",
  3: "block_and_escalate",
};

/** Copies the slots of a bounded array by index. Holes become undefined. Never calls methods on the source. */
function copySlots(list: unknown[]): unknown[] {
  const copy: unknown[] = [];
  for (let index = 0; index < list.length; index++) copy.push(list[index]);
  return copy;
}

/**
 * Reads one policy into fresh objects, so validation and matching see the same data.
 * Policy-provided getters or overridden methods cannot change the outcome after this point.
 * Shapes that cannot be copied safely become undefined, which validation rejects.
 */
function snapshotPolicy(policy: unknown): FirewallPolicy {
  if (!policy || typeof policy !== "object") return policy as FirewallPolicy;
  const source = policy as Record<string, unknown>;
  const rawConditions = source.conditions;
  const conditions =
    Array.isArray(rawConditions) && rawConditions.length <= MAX_LIST_LENGTH
      ? copySlots(rawConditions).map((condition) => snapshotCondition(condition))
      : undefined;
  const rawActions = source.actions;
  const actionsPrototype = rawActions && typeof rawActions === "object" ? Object.getPrototypeOf(rawActions) : undefined;
  const actionsArePlain =
    !!rawActions &&
    typeof rawActions === "object" &&
    !Array.isArray(rawActions) &&
    (actionsPrototype === Object.prototype || actionsPrototype === null);
  const actions = actionsArePlain ? snapshotActions(rawActions as Record<string, unknown>) : undefined;
  return { policyId: source.policyId, conditions, actions } as unknown as FirewallPolicy;
}

function snapshotCondition(condition: unknown): { dataType: unknown; jurisdiction: unknown } {
  const source = condition && typeof condition === "object" ? (condition as Record<string, unknown>) : {};
  const rawJurisdiction = source.jurisdiction;
  return {
    dataType: source.dataType,
    jurisdiction:
      Array.isArray(rawJurisdiction) && rawJurisdiction.length <= MAX_LIST_LENGTH
        ? copySlots(rawJurisdiction)
        : undefined,
  };
}

function snapshotActions(source: Record<string, unknown>): Record<string, unknown> {
  return {
    requireConsent: source.requireConsent,
    block: source.block,
    escalateIfConfidenceBelow: source.escalateIfConfidenceBelow,
  };
}

/**
 * Ethical firewall. Returns the highest level required by any matching policy.
 * Invalid input never yields level 0: it is deferred to human review (fail closed).
 */
export function evaluateFirewall(request: FirewallRequest, policies: FirewallPolicy[]): FirewallResult {
  // An explicit detector block survives every fail-closed path: it is never downgraded.
  const detectorBlocked = request?.detectorBlock === true;
  const policyListIssue = !Array.isArray(policies)
    ? "policy set must be an array"
    : policies.length > MAX_LIST_LENGTH
      ? `policy set must have at most ${MAX_LIST_LENGTH} policies`
      : null;
  // Validate and match the same copies, never the caller's objects.
  const snapshots = policyListIssue === null ? copySlots(policies).map((policy) => snapshotPolicy(policy)) : [];
  const invalid =
    policyListIssue !== null
      ? [policyListIssue]
      : snapshots.flatMap((policy) => validatePolicy(policy).map((issue) => `${policyIdOf(policy)}: ${issue}`));
  const requestIsObject = !!request && typeof request === "object";
  const fieldsAreValid =
    requestIsObject &&
    typeof request.dataType === "string" &&
    request.dataType !== "" &&
    typeof request.jurisdiction === "string" &&
    request.jurisdiction !== "";
  const detectorFieldIsValid =
    requestIsObject && (request.detectorBlock === undefined || typeof request.detectorBlock === "boolean");
  const requestIsValid = fieldsAreValid && detectorFieldIsValid;

  if (invalid.length > 0 || !requestIsValid) {
    const level: FirewallLevel = detectorBlocked ? 3 : 2;
    const reasons: string[] = [];
    if (invalid.length > 0) reasons.push("invalid policy set", ...invalid);
    if (!fieldsAreValid) reasons.push("request lacks a string dataType or jurisdiction");
    if (!detectorFieldIsValid) reasons.push("detectorBlock must be a boolean when present");
    if (detectorBlocked) reasons.push("detector requested block");
    return { level, outcome: LEVEL_OUTCOMES[level], matchedPolicies: [], reasons };
  }

  let level: FirewallLevel = 0;
  const matchedPolicies: string[] = [];
  const reasons: string[] = [];
  const raise = (next: FirewallLevel, reason: string) => {
    if (next > level) level = next;
    reasons.push(reason);
  };

  if (detectorBlocked) raise(3, "detector requested block");

  if (!isUnitInterval(request.confidence)) {
    raise(2, "confidence missing or invalid");
  }

  for (const policy of snapshots) {
    const matches = policy.conditions.some(
      (condition) => condition.dataType === request.dataType && condition.jurisdiction.includes(request.jurisdiction),
    );
    if (!matches) continue;
    matchedPolicies.push(policy.policyId);
    if (policy.actions.block) raise(3, `policy ${policy.policyId} blocks this request`);
    if (policy.actions.requireConsent) raise(1, `policy ${policy.policyId} requires consent or redaction`);
    const threshold = policy.actions.escalateIfConfidenceBelow;
    if (threshold !== undefined && isUnitInterval(request.confidence) && request.confidence < threshold) {
      raise(2, `policy ${policy.policyId}: confidence below ${threshold}`);
    }
  }

  if (reasons.length === 0) reasons.push("no policy matched");
  return { level, outcome: LEVEL_OUTCOMES[level], matchedPolicies, reasons };
}

export interface DecisionExplanation {
  summary: string;
  technical: { action: DecisionAction; confidence: number; plan: PlanStep[]; riskScore: number };
  artifacts: { payloadHash: string; memorySnapshot: string | null; stepInputHashes: string[] };
}

/** Explain API payload in the three levels the design specifies. */
export function explainDecision(record: DecisionRecord): DecisionExplanation {
  const percent = Math.round(record.decision.confidence * 100);
  return {
    summary: `Acción "${record.decision.action}" con confianza ${percent}%. ${record.decision.explanation}`,
    technical: {
      action: record.decision.action,
      confidence: record.decision.confidence,
      plan: record.plan.map((step) => ({ ...step })),
      riskScore: record.context.riskScore,
    },
    artifacts: {
      payloadHash: record.event.payloadHash,
      memorySnapshot: record.context.memorySnapshot,
      stepInputHashes: record.plan.map((step) => step.inputHash),
    },
  };
}

export interface RollbackRule {
  baseline: number;
  /** Maximum tolerated drop of the window mean below baseline. */
  maxDrop: number;
  /** Number of most recent samples that must all be evaluated. */
  window: number;
}

/**
 * Experiment auto-rollback: roll back when the mean of the last `window` samples
 * falls more than `maxDrop` below `baseline`. Not enough samples means no rollback.
 */
export function shouldRollback(samples: number[], rule: RollbackRule): { rollback: boolean; windowMean: number | null } {
  if (!Number.isInteger(rule.window) || rule.window < 1) throw new GovernanceValidationError(["window must be a positive integer"]);
  if (!Number.isFinite(rule.baseline) || !Number.isFinite(rule.maxDrop) || rule.maxDrop < 0) {
    throw new GovernanceValidationError(["baseline must be finite and maxDrop non-negative"]);
  }
  if (samples.length < rule.window || samples.slice(-rule.window).some((value) => !Number.isFinite(value))) {
    return { rollback: false, windowMean: null };
  }
  const recent = samples.slice(-rule.window);
  const windowMean = recent.reduce((sum, value) => sum + value, 0) / recent.length;
  return { rollback: windowMean < rule.baseline - rule.maxDrop, windowMean };
}

export interface PersonaProfile {
  personaId: string;
  voiceModel: string;
  tone: string;
  verbosity: "low" | "medium" | "high";
  role: string;
}

export interface PersonaOverride {
  tone?: string;
  verbosity?: PersonaProfile["verbosity"];
  voiceModel?: string;
  role?: string;
}

/** Single Persona Principle: session overrides may adjust tone and verbosity only. */
export function applyPersonaOverride(current: PersonaProfile, override: PersonaOverride): { profile: PersonaProfile; rejected: string[] } {
  const rejected: string[] = [];
  const profile: PersonaProfile = { ...current };
  if (override.voiceModel !== undefined && override.voiceModel !== current.voiceModel) rejected.push("voiceModel cannot change in an override");
  if (override.role !== undefined && override.role !== current.role) rejected.push("role cannot change in an override");
  if (override.tone !== undefined) profile.tone = override.tone;
  if (override.verbosity !== undefined) {
    if (["low", "medium", "high"].includes(override.verbosity)) profile.verbosity = override.verbosity;
    else rejected.push("verbosity must be low, medium or high");
  }
  return { profile, rejected };
}
