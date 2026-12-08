/**
 * Native LATAMV heptafederated policy adapter.
 * Maps capability requests (network/filesystem/MCP) to the seven sovereign
 * federations and delegates to the bounded in-memory kernel. This is a
 * policy adapter, not an OS sandbox or network/filesystem interceptor.
 */
import {
  FastGovernanceKernel,
  type FastGovernanceRule,
  type FastGovernanceSnapshot,
  type FastGovernanceRequest,
  type SnapshotInstallResult,
  type FastGovernanceDecision,
} from "./fast-policy-kernel.ts";

export const HEPTAFEDERATED_POLICY_SCHEMA = "LATAMV-HEPTAFEDERATED-POLICY-V1" as const;

export type Federation =
  | "cognition"
  | "identity"
  | "vault"
  | "governance"
  | "persistence"
  | "territory"
  | "education-culture";

export type CapabilitySurface = "network" | "filesystem" | "mcp";

export interface SovereignPolicyRule {
  readonly id: string;
  readonly federation: Federation;
  readonly surface: CapabilitySurface;
  readonly effect: "ALLOW" | "DENY";
  readonly actions: readonly string[];
  readonly principals: readonly string[];
  readonly tenants: readonly string[];
  /** Exact resource identifiers or '*' only; no URL/path prefix matching. */
  readonly resources: readonly string[];
  readonly maxRiskScore?: number;
  readonly requireMfa?: boolean;
}

export interface HeptafederatedPolicy {
  readonly schema: typeof HEPTAFEDERATED_POLICY_SCHEMA;
  readonly revision: number;
  readonly issuedAt: string;
  readonly expiresAt: string;
  readonly rules: readonly SovereignPolicyRule[];
}

export interface CapabilityRequest extends Omit<FastGovernanceRequest, "action" | "resource"> {
  readonly federation: Federation;
  readonly surface: CapabilitySurface;
  readonly action: string;
  /** Stable canonical ID, never a raw URL, host path or MCP argument payload. */
  readonly resourceId: string;
}

const FEDERATIONS = new Set<Federation>([
  "cognition", "identity", "vault", "governance", "persistence", "territory", "education-culture",
]);
const SURFACES = new Set<CapabilitySurface>(["network", "filesystem", "mcp"]);

function nonEmpty(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.length <= 256;
}

function isRule(rule: SovereignPolicyRule): boolean {
  return !!rule && nonEmpty(rule.id)
    && FEDERATIONS.has(rule.federation) && SURFACES.has(rule.surface)
    && (rule.effect === "ALLOW" || rule.effect === "DENY")
    && Array.isArray(rule.actions) && rule.actions.length > 0 && rule.actions.every((action) => nonEmpty(action) && action !== "*")
    && Array.isArray(rule.principals) && rule.principals.length > 0 && rule.principals.every(nonEmpty)
    && Array.isArray(rule.tenants) && rule.tenants.length > 0 && rule.tenants.every(nonEmpty)
    && Array.isArray(rule.resources) && rule.resources.length > 0 && rule.resources.every(nonEmpty)
    && (!("maxRiskScore" in rule) || (Number.isFinite(rule.maxRiskScore) && rule.maxRiskScore! >= 0 && rule.maxRiskScore! <= 100))
    && (!("requireMfa" in rule) || typeof rule.requireMfa === "boolean");
}

export class HeptafederatedPolicyAdapter {
  private readonly kernel: FastGovernanceKernel;

  constructor(maxSnapshotAgeMs?: number) {
    this.kernel = new FastGovernanceKernel(maxSnapshotAgeMs);
  }

  installPolicy(policy: HeptafederatedPolicy, now = new Date()): SnapshotInstallResult {
    if (!policy || policy.schema !== HEPTAFEDERATED_POLICY_SCHEMA
      || !Array.isArray(policy.rules) || policy.rules.length > 2_048
      || !policy.rules.every(isRule)
      || new Set(policy.rules.map((rule) => rule.id)).size !== policy.rules.length) {
      return { installed: false, reason: "INVALID_SNAPSHOT", revision: policy?.revision ?? null };
    }

    const compiledRules: FastGovernanceRule[] = policy.rules.map((rule) => ({
      id: rule.id,
      effect: rule.effect,
      actions: rule.actions.map((action: string) => `${rule.federation}:${rule.surface}:${action}`),
      principals: [...rule.principals],
      tenants: [...rule.tenants],
      resources: [...rule.resources],
      ...(rule.maxRiskScore === undefined ? {} : { maxRiskScore: rule.maxRiskScore }),
      ...(rule.requireMfa === undefined ? {} : { requireMfa: rule.requireMfa }),
    }));

    const snapshot: FastGovernanceSnapshot = {
      schema: "LATAMV-FAST-GOVERNANCE-V1",
      revision: policy.revision,
      issuedAt: policy.issuedAt,
      expiresAt: policy.expiresAt,
      rules: compiledRules,
    };
    return this.kernel.installSnapshot(snapshot, now);
  }

  /** Extend the runtime lease of the already-verified policy in memory. */
  renewPolicyLease(now = new Date()): SnapshotInstallResult {
    return this.kernel.renewSnapshot(now);
  }

  decide(request: CapabilityRequest, now = new Date()): FastGovernanceDecision {
    if (!request || !FEDERATIONS.has(request.federation) || !SURFACES.has(request.surface)
      || !nonEmpty(request.action) || !nonEmpty(request.resourceId)) {
      return { allowed: false, reason: "INVALID_REQUEST", revision: null, matchedRuleIds: [] };
    }
    const kernelRequest: FastGovernanceRequest = {
      action: `${request.federation}:${request.surface}:${request.action}`,
      principalId: request.principalId,
      tenantId: request.tenantId,
      resource: request.resourceId,
      riskScore: request.riskScore,
      mfaVerified: request.mfaVerified,
    };
    return this.kernel.decide(kernelRequest, now);
  }

  revokeBefore(minimumRevision: number): void {
    this.kernel.advanceRevocationFence(minimumRevision);
  }
}
