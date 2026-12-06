import { test } from "node:test"
import assert from "node:assert/strict"
import { scanAddedLine, isReviewed, REVIEWED_FINDINGS } from "../scripts/scan-secret-history.mjs"

const meta = { commit: "abcdef123456", file: "lib/x.ts", line: 1 }

test("detects a live-shaped GitHub token added to history", () => {
  const token = "ghp_" + "a".repeat(36)
  const hits = scanAddedLine(`const t = "${token}"`, meta)
  assert.equal(hits.length, 1)
  assert.equal(hits[0].id, "github-token")
})

test("ignores documented AWS placeholders but still flags a real-looking key", () => {
  assert.equal(scanAddedLine("AKIAIOSFODNN7EXAMPLE", meta).length, 0)
  // Built at runtime so this file does not itself contain a credential-shaped literal.
  assert.equal(scanAddedLine("AKIA" + "ABCDEFGHIJKLMNOP", meta).length, 1)
})

test("reviewed exceptions match only their exact rule, path and commit prefix", () => {
  const entry = REVIEWED_FINDINGS[0]
  assert.equal(isReviewed({ id: entry.id, file: entry.file, commit: entry.commit + "ffff" }), true)
  assert.equal(isReviewed({ id: entry.id, file: "other/file.md", commit: entry.commit }), false)
  assert.equal(isReviewed({ id: "github-token", file: entry.file, commit: entry.commit }), false)
})
