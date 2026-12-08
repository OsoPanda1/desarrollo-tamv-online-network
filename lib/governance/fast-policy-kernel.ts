/**
 * LATAMV Fast Governance Kernel — deterministic in-memory authorization.
 *
 * Acceleration layer only. The caller MUST verify the source policy signature,
 * key status, scope and revocation state before compiling/installing a snapshot.
 * No network, filesystem or audit I/O occurs during decide().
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
    && (!rule.actions.includes("*") || rule.actions.length === 1)
    && Array.isArray(rule.principals) && rule.principals.length > 0 && rule.principals.every(nonEmpty)
    && Array.isArray(rule.tenants) && rule.tenants.length > 0 && rule.tenants.every(nonEmpty)
    && Array.isArray(rule.resources) && rule.resources.length > 0 && rule.resources.every(nonEmpty)
    && (rule.maxRiskScore === undefined || (Number.isFinite(rule.maxRiskScore) && rule.maxRiskScore >= 0 && rule.maxRiskScore <= 100))
    && (rule.requireMfa === undefined || typeof rule.requireMfa === "boolean");
}

function snapshotDigest(snapshot: FastGovernanceSnapshot): string {
  return sha256Hex(canonicalJson(snapshot));
}

function deepFreeze<T>(value: T): T {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const child of Object.values(value as unknown as Record<string, unknown>)) deepFreeze(child);
  }
  return value;
}

function validSnapshot(snapshot: FastGovernanceSnapshot, nowMs: number, maxAgeMs: number): boolean {
  if (!snapshot || snapshot.schema !== FAST_GOVERNANCE_SCHEMA) return false;
  if (!Number.isSafeInteger(snapshot.revision) || snapshot.revision < 1) return false;
  if (!Array.isArray(snapshot.rules) || snapshot.rules.length > MAX_POLICY_RULES) return false;
  if (!snapshot.rules.every(validRule)) return false;
  if (new Set(snapshot.rules.map((rule) => rule.id)).size !== snapshot.rules.length) return false;
  const issuedAt = Date.parse(snapshot.issuedAt);
  const expiresAt = Date.parse(snapshot.expiresAt);
  if (!Number.isFinite(issuedAt) || !Number.isFinite(expiresAt) || expiresAt <= issuedAt) return false;
  if (issuedAt > nowMs || nowMs - issuedAt > maxAgeMs) return false;
  if (nowMs >= expiresAt || expiresAt - nowMs > maxAgeMs) return false;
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
 * Indexed in-memory decision engine. Evaluation is O(k) for rules indexed to
 * the requested action plus wildcard rules, with a hard maximum of 2,048 rules.
 */
export class FastGovernanceKernel {
  private snapshot: FastGovernanceSnapshot | null = null;
  private snapshotDigest: string | null = null;
  private lastInstalledRevision = 0;
  private rulesByAction = new Map<string, FastGovernanceRule[]>();
  private wildcardRules: FastGovernanceRule[] = [];
  private minimumRevision = 0;
  private readonly maxSnapshotAgeMs: number;

  constructor(maxSnapshotAgeMs = MAX_SNAPSHOT_AGE_MS) {
    this.maxSnapshotAgeMs = maxSnapshotAgeMs;
    if (!Number.isSafeInteger(maxSnapshotAgeMs) || maxSnapshotAgeMs < 1 || maxSnapshotAgeMs > MAX_SNAPSHOT_AGE_MS) {
      throw new RangeError("maxSnapshotAgeMs out of range");
    }
    this.maxSnapshotAgeMs = maxSnapshotAgeMs;
  }

  installSnapshot(snapshot: FastGovernanceSnapshot, now = new Date()): SnapshotInstallResult {
    const nowMs = now.getTime();
    if (!validSnapshot(snapshot, nowMs, this.maxSnapshotAgeMs)) {
      return { installed: false, reason: "INVALID_SNAPSHOT", revision: this.snapshot?.revision ?? null };
    }
    if (snapshot.revision < this.minimumRevision || snapshot.revision < this.lastInstalledRevision) {
      return { installed: false, reason: "REVISION_ROLLBACK", revision: this.snapshot?.revision ?? null };
    }
    const digest = snapshotDigest(snapshot);
    if (this.lastInstalledRevision === snapshot.revision && this.snapshotDigest !== digest) {
      return { installed: false, reason: "REVISION_CONFLICT", revision: this.snapshot?.revision ?? snapshot.revision };
    }

    // Clone and freeze to prevent mutation through caller-owned objects.
    const ownedSnapshot = deepFreeze(structuredClone(snapshot));
    const byAction = new Map<string, FastGovernanceRule[]>();
    const wildcard: FastGovernanceRule[] = [];
    for (const rule of ownedSnapshot.rules) {
      if (rule.actions.includes("*")) {
        wildcard.push(rule);
        continue;
      }
      for (const action of rule.actions) {
        const bucket = byAction.get(action) ?? [];
        bucket.push(rule);
        byAction.set(action, bucket);
      }
    }
    this.snapshot = ownedSnapshot;
    this.snapshotDigest = digest;
    this.lastInstalledRevision = snapshot.revision;
    this.rulesByAction = byAction;
    this.wildcardRules = wildcard;
    return { installed: true, reason: "INSTALLED", revision: snapshot.revision };
  }

  /**
   * Renew the runtime lease of the snapshot that is already installed, without
   * replacing its revision or its rule set. This never accepts caller-supplied
   * policy content: the signed policy is still verified by the caller, and
   * installSnapshot keeps rejecting a same-revision snapshot with a different
   * digest. Renewal is limited to the policy that is already in memory.
   */
  renewSnapshot(now = new Date()): SnapshotInstallResult {
    const current = this.snapshot;
    if (!current || current.revision < this.minimumRevision) {
      return { installed: false, reason: "INVALID_SNAPSHOT", revision: this.snapshot?.revision ?? null };
    }
    const renewed: FastGovernanceSnapshot = {
      ...current,
      issuedAt: now.toISOString(),
      expiresAt: new Date(now.getTime() + this.maxSnapshotAgeMs).toISOString(),
    };
    if (!validSnapshot(renewed, now.getTime(), this.maxSnapshotAgeMs)) {
      return { installed: false, reason: "INVALID_SNAPSHOT", revision: current.revision };
    }
    const ownedSnapshot = deepFreeze(structuredClone(renewed));
    this.snapshot = ownedSnapshot;
    this.snapshotDigest = snapshotDigest(ownedSnapshot);
    return { installed: true, reason: "INSTALLED", revision: ownedSnapshot.revision };
  }

  /** Advance the trusted monotonic revocation fence before/alongside a refresh. */
  advanceRevocationFence(minimumRevision: number): boolean {
    if (!Number.isSafeInteger(minimumRevision) || minimumRevision < this.minimumRevision) return false;
    this.minimumRevision = minimumRevision;
    if (this.snapshot && this.snapshot.revision < minimumRevision) this.clearSnapshot();
    return true;
  }

  private clearSnapshot(): void {
    this.snapshot = null;
    // Retain last revision/digest as a rollback and same-revision equivocation fence.
    this.rulesByAction.clear();
    this.wildcardRules = [];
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
      return { allowed: false, reason: "SNAPSHOT_EXPIRED", revision: null, matchedRuleIds: [] };
    }
    if (snapshot.revision < this.minimumRevision) {
      return { allowed: false, reason: "REVOCATION_FENCE", revision: snapshot.revision, matchedRuleIds: [] };
    }

    const denies: string[] = [];
    const allows: string[] = [];
    const actionRules = this.rulesByAction.get(request.action) ?? [];
    for (const rule of this.wildcardRules) {
      if (!ruleMatches(rule, request)) continue;
      if (rule.effect === "DENY") denies.push(rule.id);
      else allows.push(rule.id);
    }
    for (const rule of actionRules) {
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
