import assert from "node:assert/strict"
import { test } from "node:test"
import { ACCEPTED_CONCLUSIONS, evaluateCheckRuns } from "../scripts/check-candidate-ci.mjs"

test("fails closed when a commit has no check runs", () => {
  const result = evaluateCheckRuns([])
  assert.equal(result.ok, false)
  assert.equal(result.reason, "no-check-runs")
})

test("passes when every run completed with an accepted conclusion", () => {
  const result = evaluateCheckRuns([
    { name: "Typecheck and production build", status: "completed", conclusion: "success" },
    { name: "Optional lint", status: "completed", conclusion: "skipped" },
  ])
  assert.equal(result.ok, true)
  assert.deepEqual(result.problems, [])
})

test("blocks on the failure pattern seen on PR 127 (account locked by billing)", () => {
  const result = evaluateCheckRuns([
    { name: "Typecheck and production build", status: "completed", conclusion: "failure" },
    { name: "Detect committed secrets", status: "completed", conclusion: "failure" },
    { name: "Test, typecheck and build", status: "completed", conclusion: "success" },
  ])
  assert.equal(result.ok, false)
  assert.equal(result.reason, "blocking-checks")
  assert.deepEqual(
    result.problems.map((problem) => problem.name),
    ["Typecheck and production build", "Detect committed secrets"],
  )
})

test("treats cancelled, timed out and action-required conclusions as blocking", () => {
  for (const conclusion of ["cancelled", "timed_out", "action_required", null]) {
    const result = evaluateCheckRuns([{ name: "job", status: "completed", conclusion }])
    assert.equal(result.ok, false, `conclusion ${conclusion} must block`)
  }
})

test("blocks runs that have not completed yet", () => {
  const result = evaluateCheckRuns([{ name: "job", status: "in_progress", conclusion: null }])
  assert.equal(result.ok, false)
  assert.equal(result.problems[0].kind, "not-completed")
})

test("the accepted set is exactly success, neutral and skipped", () => {
  assert.deepEqual([...ACCEPTED_CONCLUSIONS].sort(), ["neutral", "skipped", "success"])
})
