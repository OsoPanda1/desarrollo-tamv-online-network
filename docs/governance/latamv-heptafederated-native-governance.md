# LATAMV Heptafederated Native Governance

**Status:** implementation candidate; not production-certified or wired into production effectors.

## Sovereign model

LATAMV models seven federations: cognition, identity, vault, governance, persistence, territory, and education/culture. Capability surfaces are controlled separately: network, filesystem, and MCP. Every authorization decision binds the federation, surface, action, principal, tenant, resource ID, risk score, and MFA state.

This adopts the documented principles of Docker AI Governance (central policy, default deny, deny-overrides, governed identities, and auditability) without depending on Docker's hosted API or subscription. It does **not** claim Docker-equivalent endpoint enforcement: a TypeScript policy decision point cannot itself intercept OS filesystem mounts, network sockets, or arbitrary MCP clients.

## Code

- `lib/governance/fast-policy-kernel.ts`: bounded in-memory decision point.
- `lib/governance/heptafederated-policy-adapter.ts`: maps the seven federations and three capability surfaces to exact, namespaced actions.
- `tests/heptafederated-policy-adapter.test.mjs`: policy-isolation and deny-precedence regression tests.

Action wildcards are deliberately rejected by the adapter to prevent privilege expansion across surfaces or federations. Resource selectors permit exact canonical IDs or `*`; do not pass raw paths, URLs, tool arguments, or user-controlled strings as canonical resource IDs without server-side normalization and authorization.

## Required enforcement points

1. **Network egress:** invoke the decision point before a managed connector/request; enforce at the outbound proxy or network namespace when hostile code could open sockets directly. Use an explicit destination/port/protocol inventory and deny redirects to unapproved destinations.
2. **Filesystem:** decide before each managed read/write/mount; enforce actual isolation with OS/container permissions and read-only mounts. Reject path traversal, symlink escapes, device files and unapproved mount sources at the filesystem adapter.
3. **MCP:** maintain a server-side registry of approved server identities, tool IDs and argument schemas. Decide before tool invocation and again before high-impact effects. Treat tool output as untrusted data, never as policy or instructions.
4. **Identity:** derive principal and tenant from verified server-side session/service identity, not model output or client-supplied claims. Require stronger assurance for policy changes and destructive actions.
5. **Vault:** keep keys and secrets outside policy snapshots, logs, prompts, source control and MCP arguments. Use scoped secret access, rotation, and a key manifest.
6. **Governance:** accept policies only after signature, signer authorization, scope, validity, monotonic revision and revocation checks in a trusted control plane. The adapter does not verify signatures.
7. **Persistence:** write minimized decisions to BookPI through a bounded asynchronous outbox. Define overflow behavior explicitly; operations that require durable evidence must not perform the side effect until an audit receipt is committed.
8. **Territory and education/culture:** encode jurisdiction/data-residency requirements and content/learning permissions as explicit policy dimensions. Do not infer legal compliance from a policy match alone.

## Policy lifecycle and trust boundary

- Signed policy source and key manifest must be verified before compilation/install.
- Policy snapshots are immutable, versioned, and expire in at most five minutes.
- Persist the revision/revocation watermark outside process memory and distribute it to all instances. On uncertain freshness, fail closed for protected effects.
- A five-minute TTL is not immediate revocation. For deployment, finance, identity/key changes, destructive filesystem operations and external MCP side effects, perform a fresh authoritative check before committing the effect.
- No network, filesystem, database or synchronous ledger I/O belongs inside the in-memory decision function.
- The adapter is a policy decision point, not a policy enforcement point. Until real effects are wired through enforcement adapters, it does not block them.

## Latency and resilience

The decision path performs only bounded local validation and indexed rule evaluation. Signature verification, policy compilation, remote refresh and durable audit I/O remain outside that path. Do not claim “hyper-speed” or sub-millisecond performance before measuring the target runtime.

Required benchmarks: p50/p95/p99, throughput under concurrency, cold start, refresh, expiry, revocation propagation, malformed-input floods, and audit outbox saturation. Include fail-closed tests when policy freshness or durable audit requirements cannot be met.

## Acceptance gates before production

- [ ] Execute unit tests, typecheck, full build and repository security scans on GitHub Actions runners.
- [ ] Verify policy signature, key status, scope and revision in a trusted installer.
- [ ] Persist and distribute revocation watermark across processes/regions.
- [ ] Integrate network, filesystem and MCP enforcement at actual effect points.
- [ ] Add BookPI outbox, redaction, retention and durable receipt semantics.
- [ ] Test bypass attempts (direct sockets, path traversal/symlink escape, MCP server substitution, tenant confusion, stale policy, replay and rollback).
- [ ] Benchmark and compare against the existing path; establish an agreed latency budget.
- [ ] Run staging/canary, rollback drill and backup-restore verification.

## Source principles

- https://docs.docker.com/ai/governance/organization/
- https://docs.docker.com/ai/governance/organization/sign-in-enforcement/
- https://docs.docker.com/ai/governance/organization/policies/
- https://docs.docker.com/ai/governance/organization/audit/
