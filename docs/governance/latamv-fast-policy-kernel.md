# LATAMV Fast Governance Kernel — architecture and operating contract

**Status:** implementation candidate, not production-certified.  
**Scope:** deterministic in-memory decision acceleration for already authenticated and verified policy snapshots.

## Why this exists

Docker AI Governance documents several reusable principles: centrally managed policies, default-deny, deny-overrides-allow, organization-level guardrails, bounded policy propagation and structured audit records. LATAMV adopts those principles without depending on Docker's paid product or API.

References:
- https://docs.docker.com/ai/governance/organization/
- https://docs.docker.com/ai/governance/organization/policies/
- https://docs.docker.com/ai/governance/organization/audit/
- https://docs.cedarpolicy.com/auth/authorization.html

## Decision contract

`lib/governance/fast-policy-kernel.ts` provides a bounded in-memory evaluator:

1. **Default deny:** no explicit matching ALLOW means DENY.
2. **Deny overrides:** any matching DENY defeats all matching ALLOW rules.
3. **No user-supplied regex or executable conditions:** selectors are exact values or `*`.
4. **Strict request validation:** missing identity, tenant, resource, action, MFA state, or an out-of-range risk score is rejected.
5. **Snapshot lifetime:** snapshots must be current, have a bounded lifetime, and be refreshed at least every five minutes.
6. **Monotonic revision:** older revisions cannot replace newer ones; a revocation fence invalidates older installed snapshots.
7. **Snapshot ownership:** installation clones and freezes policy data so the caller cannot mutate the live snapshot.
8. **No I/O in the decision path:** no database call, network request, filesystem access, or synchronous ledger append occurs inside `decide()`.
9. **Minimal decision output:** returns allow/deny, a reason code, policy revision, and matched rule IDs. It does not copy request payloads or prompts into audit records.

The rule count is capped at 2,048. Evaluation is O(n) in the bounded rule list; with the current cap, it is predictable but not claimed to be sub-millisecond until benchmarked on the target runtime and realistic policy sizes.

## Security boundary — mandatory

This kernel **does not authenticate policy publishers or verify policy signatures**. The caller must verify the signed MSR v2 policy, its key status, validity window, scope, digest, revocation status and authorization to publish before constructing and installing a snapshot. Never expose snapshot installation directly to an untrusted request or model/tool call.

The revision number must come from a trusted, monotonic control plane. A revision fence held only in volatile process memory is not a durable revocation system: production must persist the fence, distribute it to every instance and fail closed when its freshness cannot be established.

A five-minute snapshot TTL is a maximum staleness bound, not immediate revocation. High-impact operations (identity changes, financial actions, key rotation, production deployment, policy changes, destructive filesystem operations and external MCP side effects) must perform a fresh authoritative authorization or use a shorter TTL/explicit revocation check before the effect.

## Performance model

- **Fast path:** validate normalized context and evaluate the in-memory immutable snapshot.
- **Slow path:** policy signature verification, policy compilation, remote control-plane refresh and durable audit persistence happen outside the hot decision path.
- **Audit:** callers should enqueue a compact decision event asynchronously, with bounded buffering and explicit overflow handling. Security-critical operations must not execute if their required durable audit receipt cannot be secured.
- **Cache invalidation:** install a newer snapshot atomically; apply the monotonic revocation fence first when emergency revocation is required.
- **No false performance claims:** the module has unit tests but no benchmark has yet been executed in this environment.

## Required adapter before production

1. Verify the MSR v2 signed policy and key manifest.
2. Compile only supported policy conditions into exact selectors and simple typed constraints; reject unsupported operators rather than approximating them.
3. Resolve tenant/principal/resource identity from trusted server-side sources, never from model output or an untrusted client claim.
4. Install snapshots atomically with a trusted revision and expiry.
5. Emit a privacy-minimized BookPI event containing request ID, actor ID or pseudonymous subject, action, resource classification, decision, matched rule IDs, policy digest/revision, timestamp and correlation ID. Do not include prompts, raw MCP arguments, credentials or payloads.
6. Add integration tests proving that each protected effect is downstream of the decision and cannot bypass it.
7. Benchmark p50/p95/p99 latency and throughput under concurrency; compare against the current path and test cache refresh, expiry, revocation and audit-queue saturation.
8. Validate cross-process revocation and startup behavior before production.

## Validation performed / not performed

Tests added: default deny, deny-overrides, explicit allow, MFA constraint, malformed request, stale/expired snapshot, duplicate rules, revision rollback/conflict, revocation fence and caller mutation.

The repository connector cannot execute the test suite or build in this change flow. Passing CI, typecheck, build, load tests, integration tests and deployment checks remain required. The module must not be described as production-active until an adapter is wired into real effectful paths and the release gates pass.
