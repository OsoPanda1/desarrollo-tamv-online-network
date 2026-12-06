#!/usr/bin/env node
// Release gate: fails unless every check run on a candidate commit completed
// with an acceptable conclusion. Fail-closed: no checks at all is a failure.
//
// Usage: node scripts/check-candidate-ci.mjs <owner/repo> <sha>
// Reads check runs through the GitHub REST API via the gh CLI.

import { execFileSync } from "node:child_process"
import { pathToFileURL } from "node:url"

export const ACCEPTED_CONCLUSIONS = new Set(["success", "neutral", "skipped"])

// Pure evaluation so it can be tested without network access.
export function evaluateCheckRuns(runs) {
  if (!Array.isArray(runs) || runs.length === 0) {
    return { ok: false, reason: "no-check-runs", problems: [] }
  }
  const problems = []
  for (const run of runs) {
    const name = String(run?.name ?? "unnamed")
    if (run?.status !== "completed") {
      problems.push({ name, state: run?.status ?? "unknown", kind: "not-completed" })
      continue
    }
    if (!ACCEPTED_CONCLUSIONS.has(run.conclusion)) {
      problems.push({ name, state: run.conclusion ?? "unknown", kind: "not-accepted" })
    }
  }
  return problems.length === 0
    ? { ok: true, reason: "all-accepted", problems }
    : { ok: false, reason: "blocking-checks", problems }
}

function fetchCheckRuns(repo, sha) {
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo) || !/^[0-9a-f]{7,40}$/i.test(sha)) {
    throw new Error("usage: check-candidate-ci.mjs <owner/repo> <sha>")
  }
  const raw = execFileSync(
    "gh",
    ["api", `repos/${repo}/commits/${sha}/check-runs?per_page=100`, "--jq", ".check_runs"],
    { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 },
  )
  return JSON.parse(raw)
}

function main() {
  const [repo, sha] = process.argv.slice(2)
  const result = evaluateCheckRuns(fetchCheckRuns(repo, sha))
  if (result.ok) {
    console.log(`candidate CI gate: PASS (${sha.slice(0, 8)})`)
    return 0
  }
  console.error(`candidate CI gate: FAIL (${sha.slice(0, 8)}) reason=${result.reason}`)
  for (const problem of result.problems) {
    console.error(`  - ${problem.name}: ${problem.kind} (${problem.state})`)
  }
  return 1
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  try {
    process.exitCode = main()
  } catch (error) {
    console.error(`candidate CI gate: ERROR ${error.message}`)
    process.exitCode = 2
  }
}
