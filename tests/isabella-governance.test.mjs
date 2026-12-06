import assert from "node:assert/strict"
import test from "node:test"
import {
  GovernanceValidationError,
  applyPersonaOverride,
  canonicalJson,
  createDecisionRecord,
  evaluateFirewall,
  explainDecision,
  sha256Hex,
  shouldRollback,
  validatePolicy,
} from "../lib/isabella/governance.ts"

const baseInput = () => ({
  event: { type: "query", actorId: "user-123", payload: { text: "hola", lang: "es" } },
  context: { profileId: "p-1", memorySnapshot: "sha256:abc", riskScore: 0.87 },
  plan: [{ stepId: "s1", tool: "dataAgent", inputHash: "sha256:in1" }],
  decision: { action: "respond", confidence: 0.92, explanation: "Consulta de bajo riesgo" },
  now: new Date("2026-12-06T00:00:00.000Z"),
})

const privacyPolicy = () => ({
  policyId: "privacy-sensitive",
  conditions: [{ dataType: "personal_identifiable", jurisdiction: ["MX", "EU"] }],
  actions: { requireConsent: true, escalateIfConfidenceBelow: 0.9 },
})

test("canonicalJson is key-order independent and hashes are deterministic", () => {
  assert.equal(canonicalJson({ b: 1, a: { d: 2, c: 3 } }), canonicalJson({ a: { c: 3, d: 2 }, b: 1 }))
  assert.equal(sha256Hex({ b: 1, a: 2 }), sha256Hex({ a: 2, b: 1 }))
  assert.notEqual(sha256Hex({ a: 1 }), sha256Hex({ a: 2 }))
})

test("DecisionRecord hashes the payload and marks signatures as not implemented", () => {
  const record = createDecisionRecord(baseInput())
  assert.match(record.decisionId, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
  assert.equal(record.timestamp, "2026-12-06T00:00:00.000Z")
  assert.equal(record.event.payloadHash, sha256Hex({ text: "hola", lang: "es" }))
  assert.equal(record.event.payload, undefined)
  assert.deepEqual(record.signatures, { isabella: { status: "not_implemented" }, bookpi: { status: "not_implemented" } })
  assert.equal(record.ledgerAnchor, null)
})

test("DecisionRecord rejects invalid confidence, unknown action and incomplete plan steps", () => {
  const input = baseInput()
  input.decision = { action: "launch", confidence: 1.5, explanation: "" }
  input.plan = [{ stepId: "", tool: "x", inputHash: "" }]
  assert.throws(
    () => createDecisionRecord(input),
    (error) => error instanceof GovernanceValidationError && error.issues.length === 4,
  )
})

test("canonical hashing rejects non-JSON values instead of colliding them with empty values", () => {
  assert.throws(() => sha256Hex([undefined]), GovernanceValidationError)
  assert.throws(() => sha256Hex({ a: undefined }), GovernanceValidationError)
  assert.throws(() => sha256Hex(Number.NaN), GovernanceValidationError)
  assert.notEqual(sha256Hex([null]), sha256Hex([]))
})

test("policy match keys must be strings, so typed mismatches cannot silently disable a policy", () => {
  assert.ok(validatePolicy({ policyId: "p", conditions: [{ dataType: 7, jurisdiction: ["MX"] }], actions: {} }).length > 0)
  assert.ok(validatePolicy({ policyId: "p", conditions: [{ dataType: "x", jurisdiction: [1] }], actions: {} }).length > 0)
  const numericPolicy = { policyId: "p", conditions: [{ dataType: 7, jurisdiction: ["MX"] }], actions: { requireConsent: true } }
  const result = evaluateFirewall({ dataType: "7", jurisdiction: "MX", confidence: 0.99 }, [numericPolicy])
  assert.equal(result.level, 2)
  assert.notEqual(result.outcome, "allow")
})

test("policy validation reports malformed DSL entries", () => {
  assert.deepEqual(validatePolicy(privacyPolicy()), [])
  const issues = validatePolicy({ policyId: "", conditions: [], actions: { escalateIfConfidenceBelow: 2 } })
  assert.ok(issues.includes("policyId is required"))
  assert.ok(issues.includes("conditions must be a non-empty array"))
  assert.ok(issues.includes("actions.escalateIfConfidenceBelow must be in [0,1]"))
})

test("firewall allows when no policy matches and confidence is not constrained", () => {
  const result = evaluateFirewall({ dataType: "public_text", jurisdiction: "MX", confidence: 0.95 }, [privacyPolicy()])
  assert.equal(result.level, 0)
  assert.equal(result.outcome, "allow")
  assert.deepEqual(result.matchedPolicies, [])
})

test("firewall requires consent at level 1 for a matching sensitive request", () => {
  const result = evaluateFirewall({ dataType: "personal_identifiable", jurisdiction: "EU", confidence: 0.95 }, [privacyPolicy()])
  assert.equal(result.level, 1)
  assert.equal(result.outcome, "require_consent_or_redact")
  assert.deepEqual(result.matchedPolicies, ["privacy-sensitive"])
})

test("firewall escalates to human review at level 2 when confidence is below the policy threshold", () => {
  const result = evaluateFirewall({ dataType: "personal_identifiable", jurisdiction: "MX", confidence: 0.85 }, [privacyPolicy()])
  assert.equal(result.level, 2)
  assert.equal(result.outcome, "defer_human_review")
})

test("firewall fails closed: missing confidence is deferred, never allowed", () => {
  const result = evaluateFirewall({ dataType: "public_text", jurisdiction: "MX", confidence: undefined }, [])
  assert.equal(result.level, 2)
  assert.notEqual(result.outcome, "allow")
})

test("firewall reaches level 3 only through an explicit block or detector", () => {
  const blocking = { ...privacyPolicy(), policyId: "hard-stop", actions: { block: true } }
  assert.equal(
    evaluateFirewall({ dataType: "personal_identifiable", jurisdiction: "EU", confidence: 0.99 }, [blocking]).level,
    3,
  )
  assert.equal(
    evaluateFirewall({ dataType: "public_text", jurisdiction: "MX", confidence: 0.99, detectorBlock: true }, []).outcome,
    "block_and_escalate",
  )
  assert.equal(evaluateFirewall({ dataType: "personal_identifiable", jurisdiction: "EU", confidence: 0.99 }, [privacyPolicy()]).level, 1)
})

test("firewall rejects an invalid policy set by deferring instead of allowing", () => {
  const result = evaluateFirewall({ dataType: "public_text", jurisdiction: "MX", confidence: 0.99 }, [{ policyId: "x" }])
  assert.equal(result.level, 2)
  assert.ok(result.reasons[0] === "invalid policy set")
})

test("explainDecision returns summary, technical trace and artifacts", () => {
  const record = createDecisionRecord(baseInput())
  const explanation = explainDecision(record)
  assert.match(explanation.summary, /respond/)
  assert.match(explanation.summary, /92%/)
  assert.equal(explanation.technical.riskScore, 0.87)
  assert.deepEqual(explanation.artifacts.stepInputHashes, ["sha256:in1"])
  assert.equal(explanation.artifacts.memorySnapshot, "sha256:abc")
})

test("experiment rollback triggers only when the window mean falls past the tolerated drop", () => {
  const rule = { baseline: 0.8, maxDrop: 0.05, window: 3 }
  const triggered = shouldRollback([0.8, 0.7, 0.7], rule)
  assert.equal(triggered.rollback, true)
  assert.ok(Math.abs(triggered.windowMean - 0.7333333) < 1e-6)
  assert.equal(shouldRollback([0.8, 0.79, 0.78], rule).rollback, false)
  assert.deepEqual(shouldRollback([0.5], rule), { rollback: false, windowMean: null })
  assert.throws(() => shouldRollback([0.8], { baseline: 0.8, maxDrop: 0.05, window: 0 }), GovernanceValidationError)
})

test("persona override allows tone and verbosity but rejects role or voice changes", () => {
  const current = { personaId: "isabella-default", voiceModel: "v1", tone: "cálido", verbosity: "medium", role: "guía" }
  const ok = applyPersonaOverride(current, { tone: "formal", verbosity: "low" })
  assert.deepEqual(ok.rejected, [])
  assert.equal(ok.profile.tone, "formal")
  assert.equal(ok.profile.verbosity, "low")
  const radical = applyPersonaOverride(current, { role: "auditor", voiceModel: "v2", verbosity: "huge" })
  assert.equal(radical.profile.role, "guía")
  assert.equal(radical.profile.voiceModel, "v1")
  assert.equal(radical.rejected.length, 3)
})

test("canonical hashing rejects sparse arrays and non-plain objects", () => {
  const sparse = [1, , 3] // eslint-disable-line no-sparse-arrays
  assert.throws(() => sha256Hex(sparse), GovernanceValidationError)
  assert.throws(() => sha256Hex({ at: new Date(0) }), GovernanceValidationError)
  assert.throws(() => sha256Hex(new Map([["a", 1]])), GovernanceValidationError)
  assert.notEqual(sha256Hex(new Date(0).toISOString()), sha256Hex({}))
})

test("policy shape must be a plain object and flags must be real booleans", () => {
  assert.ok(validatePolicy({ policyId: "p", conditions: [{ dataType: "x", jurisdiction: ["MX"] }], actions: [] }).length > 0)
  assert.ok(validatePolicy({ policyId: "p", conditions: [{ dataType: "x", jurisdiction: ["MX"] }], actions: { block: "false" } }).length > 0)
  assert.ok(validatePolicy({ policyId: "p", conditions: [{ dataType: "x", jurisdiction: ["MX"] }], actions: { requireConsent: 1 } }).length > 0)
  const stringBlock = { policyId: "p", conditions: [{ dataType: "x", jurisdiction: ["MX"] }], actions: { block: "false" } }
  const result = evaluateFirewall({ dataType: "x", jurisdiction: "MX", confidence: 0.99 }, [stringBlock])
  assert.equal(result.level, 2)
  assert.notEqual(result.outcome, "block_and_escalate")
})

test("a null policy in the set defers instead of throwing", () => {
  const result = evaluateFirewall({ dataType: "x", jurisdiction: "MX", confidence: 0.99 }, [null])
  assert.equal(result.level, 2)
})

test("an explicit detector block is preserved when the policy set is invalid", () => {
  const result = evaluateFirewall({ dataType: "x", jurisdiction: "MX", confidence: 0.99, detectorBlock: true }, [{ policyId: "bad" }])
  assert.equal(result.level, 3)
  assert.equal(result.outcome, "block_and_escalate")
})

test("a null or malformed request fails closed without throwing", () => {
  assert.equal(evaluateFirewall(null, []).level, 2)
  assert.equal(evaluateFirewall(undefined, []).level, 2)
  assert.equal(evaluateFirewall({ dataType: 7, jurisdiction: "MX", confidence: 0.99 }, []).level, 2)
  assert.equal(evaluateFirewall({ dataType: "x", jurisdiction: "MX", confidence: 0.99, detectorBlock: true }, []).level, 3)
})

test("a non-boolean detectorBlock never escalates to block and fails closed instead", () => {
  const result = evaluateFirewall({ dataType: "x", jurisdiction: "MX", confidence: 0.99, detectorBlock: "false" }, [])
  assert.equal(result.level, 2)
  assert.notEqual(result.outcome, "block_and_escalate")
})

test("policy actions must be plain objects, not Date or other class instances", () => {
  const datePolicy = { policyId: "p", conditions: [{ dataType: "x", jurisdiction: ["MX"] }], actions: new Date() }
  assert.ok(validatePolicy(datePolicy).length > 0)
  const result = evaluateFirewall({ dataType: "x", jurisdiction: "MX", confidence: 0.99 }, [datePolicy])
  assert.equal(result.level, 2)
})

test("a decision record rejects a non-array plan instead of crashing", () => {
  const input = baseInput()
  input.plan = undefined
  assert.throws(
    () => createDecisionRecord(input),
    (error) => error instanceof GovernanceValidationError && error.issues.includes("plan must be an array"),
  )
})

test("sparse jurisdiction arrays are invalid and cannot fall through to allow", () => {
  const sparsePolicy = { policyId: "sparse", conditions: [{ dataType: "x", jurisdiction: new Array(1) }], actions: { requireConsent: true } }
  assert.ok(validatePolicy(sparsePolicy).length > 0)
  const result = evaluateFirewall({ dataType: "x", jurisdiction: "MX", confidence: 0.99 }, [sparsePolicy])
  assert.equal(result.level, 2)
  assert.notEqual(result.outcome, "allow")
})

test("an oversized sparse conditions list is rejected without materializing it", () => {
  const huge = []
  huge.length = 50_000_000
  const started = Date.now()
  const issues = validatePolicy({ policyId: "huge", conditions: huge, actions: { requireConsent: true } })
  assert.ok(issues.some((issue) => issue.includes("at most 256 entries")))
  assert.ok(Date.now() - started < 1000)
  const result = evaluateFirewall({ dataType: "x", jurisdiction: "MX", confidence: 0.99 }, [{ policyId: "huge", conditions: huge, actions: {} }])
  assert.equal(result.level, 2)
})

test("a non-boolean detectorBlock is reported separately from missing dataType or jurisdiction", () => {
  const result = evaluateFirewall({ dataType: "x", jurisdiction: "MX", confidence: 0.99, detectorBlock: "false" }, [])
  assert.ok(result.reasons.includes("detectorBlock must be a boolean when present"))
  assert.ok(!result.reasons.includes("request lacks a string dataType or jurisdiction"))
})

test("policy-provided methods cannot suppress a matching block", () => {
  const blocking = { policyId: "hard-stop", conditions: [{ dataType: "x", jurisdiction: ["MX"] }], actions: { block: true } }
  blocking.conditions.some = () => false
  assert.equal(evaluateFirewall({ dataType: "x", jurisdiction: "MX", confidence: 0.99 }, [blocking]).level, 3)
  const jurisdictionOverride = { policyId: "hard-stop", conditions: [{ dataType: "x", jurisdiction: ["MX"] }], actions: { block: true } }
  jurisdictionOverride.conditions[0].jurisdiction.includes = () => false
  assert.equal(evaluateFirewall({ dataType: "x", jurisdiction: "MX", confidence: 0.99 }, [jurisdictionOverride]).level, 3)
})

test("a policy getter is read once, so validation and matching agree", () => {
  let reads = 0
  const tricky = { policyId: "tricky", conditions: [{ dataType: "x", jurisdiction: ["MX"] }], actions: {} }
  Object.defineProperty(tricky.actions, "block", { enumerable: true, get: () => (reads++ === 0 ? false : true) })
  evaluateFirewall({ dataType: "x", jurisdiction: "MX", confidence: 0.99 }, [tricky])
  assert.equal(reads, 1, "a policy field is read once, so validation and matching see the same value")
})
