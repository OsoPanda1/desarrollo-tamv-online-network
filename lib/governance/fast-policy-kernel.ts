/**
 * LATAMV Fast Governance Kernel — deterministic in-memory authorization.
 *
 * This module is an acceleration layer, not a signature verifier or policy
 * authoring API. Only install snapshots after the caller has verified their
 * canonical digest, signature set, status, scope and revocation state (for
 * example through the MSR v2 verifier). No network, filesystem or audit I/O
 * occurs during decide().
 */
import { canonicalJson, sha256Hex } from "../msr/v2/canonical.ts";

export const FAST_GOVERNANCE_SCHEMA = "LATAMV-FAST-GOVERNANCE-V1" as const;
export const MAX_POLICY_RULES = 2_048;
export const MAX_SNAPSHOT_AGE_MS = 5 * 60 * 1_000;

export type GovernanceEffect = "ALLOW" | "DENY";

export interface FastGovernanceRule {
  readonly id: string;
  readonly effect: GovernanceEffect;
  /** Exact match or "*" only; no regex/glob expansion. */
  readonly actions: readonly string[];
  readonly principals: readonly string[];
  readonly tenants: readonly string[];
  readonly resources: readonly string[];
  readonly maxRiskScore?: number;
  readonly requireMfa?: boolean;
}

export interface FastGovernanceSnapshot {
  readonly schema: typeof FAST_GOVERNANCE_SCHEMA;
  /** Monotonically increasing, centrally assigned revision. */
  readonly revision: number;
  readonly issuedAt: string;
  readonly expiresAt: string;
  readonly rules: readonly FastGovernanceRule[];
}

export interface FastGovernanceRequest {
  readonly action: string;
  readonly principalId: string;
  readonly tenantId: string;
  readonly resource: string;
  readonly riskScore: number;
  readonly mfaVerified: boolean;
}

export type GovernanceReason =
  | "ALLOW_RULE_MATCHED"
  | "DENY_RULE_MATCHED"
  | "DEFAULT_DENY"
  | "SNAPSHOT_UNAVAILABLE"
  | "SNAPSHOT_EXPIRED"
  | "REVOCATION_FENCE"
  | "INVALID_REQUEST";

export interface FastGovernanceDecision {
  readonly allowed: boolean;
  readonly reason: GovernanceReason;
  readonly revision: number | null;
  readonly matchedRuleIds: readonly string[];
}

export interface SnapshotInstallResult {
  readonly installed: boolean;
  readonly reason: "INSTALLED" | "INVALID_SNAPSHOT" | "REVISION_ROLLBACK" | "REVISION_CONFLICT";
  readonly revision: number | null;
}

function nonEmpty(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function matchesSelector(selectors: readonly string[], value: string): boolean {
  return selectors.includes("*") || selectors.includes(value);
}

function validRule(rule: FastGovernanceRule): boolean {
  return !!rule
    && nonEmpty(rule.id)
    && (rule.effect === "ALLOW" || rule.effect === "DENY")
    && Array.isArray(rule.actions) && rule.actions.length > 0 && rule.actions.every(nonEmpty)
    && Array.isArray(rule.principals) && rule.principals.length > 0 && rule.principals.every(nonEmpty)
    && Array.isArray(rule.tenants) && rule.tenants.length > 0 && rule.tenants.every(nonEmpty)
    && Array.isArray(rule.resources) && rule.resources.length > 0 && rule.resources.every(nonEmpty)
    && (rule.maxRiskScore === undefined || (Number.isFinite(rule.maxRiskScore) && rule.maxRiskScore >= 0 && rule.maxRiskScore <= 100))
    && (rule.requireMfa === undefined || typeof rule.requireMfa === "boolean");
}

function snapshotDigest(snapshot: FastGovernanceSnapshot): string {\n  return sha256Hex(canonicalJson(snapshot));\n}\n\nfunction deepFreeze<T>(value: T): T {\n  if (value && typeof value === "object" && !Object.isFrozen(value)) {\n    Object.freeze(value);\n    for (const child of Object.values(value as Record<string, unknown>)) deepFreeze(child);\n  }\n  return value;\n}\n\nfunction validSnapshot(snapshot: FastGovernanceSnapshot, nowMs: number): boolean {
  if (!snapshot || snapshot.schema !== FAST_GOVERNANCE_SCHEMA) return false;
  if (!Number.isSafeInteger(snapshot.revision) || snapshot.revision < 1) return false;
  if (!Array.isArray(snapshot.rules) || snapshot.rules.length > MAX_POLICY_RULES) return false;
  if (!snapshot.rules.every(validRule)) return false;
  if (new Set(snapshot.rules.map((rule) => rule.id)).size !== snapshot.rules.length) return false;
  const issuedAt = Date.parse(snapshot.issuedAt);
  const expiresAt = Date.parse(snapshot.expiresAt);
  if (!Number.isFinite(issuedAt) || !Number.isFinite(expiresAt) || expiresAt <= issuedAt) return false;
  if (issuedAt > nowMs || nowMs - issuedAt > MAX_SNAPSHOT_AGE_MS) return false;
  if (nowMs >= expiresAt || expiresAt - nowMs > MAX_SNAPSHOT_AGE_MS) return false;
  return true;
}

function validRequest(request: FastGovernanceRequest): boolean {
  return !!request
    && nonEmpty(request.action)
    && nonEmpty(request.principalId)
    && nonEmpty(request.tenantId)
    && nonEmpty(request.resource)
    && Number.isFinite(request.riskScore)
    && request.riskScore >= 0
    && request.riskScore <= 100
    && typeof request.mfaVerified === "boolean";
}

function ruleMatches(rule: FastGovernanceRule, request: FastGovernanceRequest): boolean {
  return matchesSelector(rule.actions, request.action)
    && matchesSelector(rule.principals, request.principalId)
    && matchesSelector(rule.tenants, request.tenantId)
    && matchesSelector(rule.resources, request.resource)
    && (rule.maxRiskScore === undefined || request.riskScore <= rule.maxRiskScore)
    && (rule.requireMfa !== true || request.mfaVerified);
}

/**
 * O(n) over a bounded, prevalidated immutable snapshot; no I/O and no
 * user-controlled regexes. Deny rules are always evaluated before allows.
 * The host should atomically swap instances after verifying a new snapshot.
 */
export class FastGovernanceKernel {
  private snapshot: FastGovernanceSnapshot | null = null;
  private minimumRevision = 0;

  constructor(private readonly maxSnapshotAgeMs = MAX_SNAPSHOT_AGE_MS) {
    if (!Number.isSafeInteger(maxSnapshotAgeMs) || maxSnapshotAgeMs < 1 || maxSnapshotAgeMs > MAX_SNAPSHOT_AGE_MS) {
      throw new RangeError("maxSnapshotAgeMs out of range");
    }
  }

  installSnapshot(snapshot: FastGovernanceSnapshot, now = new Date()): SnapshotInstallResult {
    const nowMs = now.getTime();
    if (!validSnapshot(snapshot, nowMs) || nowMs - Date.parse(snapshot.issuedAt) > this.maxSnapshotAgeMs) {
      return { installed: false, reason: "INVALID_SNAPSHOT", revision: this.snapshot?.revision ?? null };
    }
    if (snapshot.revision < this.minimumRevision || (this.snapshot && snapshot.revision < this.snapshot.revision)) {
      return { installed: false, reason: "REVISION_ROLLBACK", revision: this.snapshot?.revision ?? null };
    }
    if (this.snapshot?.revision === snapshot.revision && this.snapshot !== snapshot) {
      // Same revision must be content-identical. Identity equality is used here
      // to avoid pretending this kernel authenticates canonical content.
      return { installed: false, reason: "REVISION_CONFLICT", revision: this.snapshot.revision };
    }
    this.snapshot = snapshot;
    return { installed: true, reason: "INSTALLED", revision: snapshot.revision };
  }

  /** Advance a monotonic revocation fence before/alongside installing a new snapshot. */
  advanceRevocationFence(minimumRevision: number): boolean {
    if (!Number.isSafeInteger(minimumRevision) || minimumRevision < this.minimumRevision) return false;
    this.minimumRevision = minimumRevision;
    if (this.snapshot && this.snapshot.revision < minimumRevision) {\n      this.snapshot = null;\n      this.snapshotDigest = null;\n    }
    return true;
  }

  decide(request: FastGovernanceRequest, now = new Date()): FastGovernanceDecision {
    if (!validRequest(request)) {
      return { allowed: false, reason: "INVALID_REQUEST", revision: this.snapshot?.revision ?? null, matchedRuleIds: [] };
    }
    const snapshot = this.snapshot;
    if (!snapshot) {
      return { allowed: false, reason: "SNAPSHOT_UNAVAILABLE", revision: null, matchedRuleIds: [] };
    }
    if (now.getTime() >= Date.parse(snapshot.expiresAt)
      || now.getTime() - Date.parse(snapshot.issuedAt) > this.maxSnapshotAgeMs) {
      this.snapshot = null;
      return { allowed: false, reason: "SNAPSHOT_EXPIRED", revision: null, matchedRuleIds: [] };
    }
    if (snapshot.revision < this.minimumRevision) {
      return { allowed: false, reason: "REVOCATION_FENCE", revision: snapshot.revision, matchedRuleIds: [] };
    }

    const candidates = [...this.wildcardRules, ...(this.rulesByAction.get(request.action) ?? [])];
    const denies: string[] = [];
    const allows: string[] = [];
    for (const rule of candidates) {
      if (!ruleMatches(rule, request)) continue;
      if (rule.effect === "DENY") denies.push(rule.id);
      else allows.push(rule.id);
    }
    if (denies.length > 0) {
      return { allowed: false, reason: "DENY_RULE_MATCHED", revision: snapshot.revision, matchedRuleIds: denies };
    }
    if (allows.length > 0) {
      return { allowed: true, reason: "ALLOW_RULE_MATCHED", revision: snapshot.revision, matchedRuleIds: allows };
    }
    return { allowed: false, reason: "DEFAULT_DENY", revision: snapshot.revision, matchedRuleIds: [] };
  }
}
