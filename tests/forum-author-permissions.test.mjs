import assert from "node:assert/strict"
import test from "node:test"
import {
  AUTHOR_REMOVAL_REASON,
  canRemoveForumContent,
  isForumModeratorRole,
  resolveRemovalReason,
} from "../lib/forum/permissions.ts"

test("an author may remove their own content regardless of role", () => {
  assert.equal(canRemoveForumContent({ actorId: "u1", actorRole: "member", ownerId: "u1" }), true)
})

test("another member cannot remove content they did not write", () => {
  assert.equal(canRemoveForumContent({ actorId: "u2", actorRole: "member", ownerId: "u1" }), false)
})

test("moderators may remove any content, and only the moderator roles qualify", () => {
  for (const role of ["admin", "editor", "reviewer"]) {
    assert.equal(canRemoveForumContent({ actorId: "m1", actorRole: role, ownerId: "u1" }), true, role)
  }
  assert.equal(isForumModeratorRole("member"), false)
  assert.equal(isForumModeratorRole("reviewer"), true)
})

test("anonymous or empty actors can never remove content, even when owner ids match", () => {
  assert.equal(canRemoveForumContent({ actorId: null, actorRole: "admin", ownerId: "u1" }), false)
  assert.equal(canRemoveForumContent({ actorId: undefined, actorRole: "admin", ownerId: "u1" }), false)
  assert.equal(canRemoveForumContent({ actorId: "", actorRole: "admin", ownerId: "" }), false)
})

test("an author may omit the reason and gets the fixed audit reason", () => {
  assert.deepEqual(resolveRemovalReason({}, true), { ok: true, reason: AUTHOR_REMOVAL_REASON })
  assert.deepEqual(resolveRemovalReason(undefined, true), { ok: true, reason: AUTHOR_REMOVAL_REASON })
})

test("a moderator removing someone else's content must justify it", () => {
  const missing = resolveRemovalReason({}, false)
  assert.equal(missing.ok, false)
  assert.match(missing.error, /10 a 1000/)
  const justified = resolveRemovalReason({ reason: "  Contenido de acoso confirmado.  " }, false)
  assert.deepEqual(justified, { ok: true, reason: "Contenido de acoso confirmado." })
})

test("a supplied reason must stay within the audit bounds", () => {
  assert.equal(resolveRemovalReason({ reason: "corto" }, true).ok, false)
  assert.equal(resolveRemovalReason({ reason: "x".repeat(1001) }, true).ok, false)
  assert.equal(resolveRemovalReason({ reason: "x".repeat(10) }, false).ok, true)
})

test("non-object bodies are treated as having no reason", () => {
  assert.equal(resolveRemovalReason("texto", true).ok, true)
  assert.equal(resolveRemovalReason(["reason"], false).ok, false)
  assert.equal(resolveRemovalReason(42, false).ok, false)
})
