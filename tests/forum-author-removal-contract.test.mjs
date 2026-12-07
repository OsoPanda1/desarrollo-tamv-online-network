import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import test from "node:test"

const read = (path) => readFileSync(resolve(process.cwd(), path), "utf8")

test("removal runs in one transaction, locks the row and records a moderation event", () => {
  const removal = read("lib/forum/removal.ts")
  assert.match(removal, /import "server-only"/)
  assert.match(removal, /FOR UPDATE/)
  assert.match(removal, /canRemoveForumContent\(\{ actorId: actor\.id/)
  assert.match(removal, /resolveRemovalReason\(reasonInput, actor\.id === ownerId\)/)
  assert.match(removal, /moderation_status = 'removed'/)
  assert.match(removal, /INSERT INTO public\.forum_moderation_events/)
  assert.match(removal, /'removed', \$6::jsonb/)
  assert.match(removal, /COMMIT/)
  assert.match(removal, /ROLLBACK/)
})

test("topic and reply DELETE routes require origin, session and valid ids", () => {
  const topicRoute = read("app/api/forum/topics/[id]/route.ts")
  const replyRoute = read("app/api/forum/topics/[id]/replies/[replyId]/route.ts")
  for (const route of [topicRoute, replyRoute]) {
    assert.match(route, /export async function DELETE/)
    assert.match(route, /isSameOriginRequest\(request\)/)
    assert.match(route, /getRequestSession\(request\.headers\)/)
    assert.match(route, /UUID_PATTERN|isValidForumId/)
    assert.match(route, /readOptionalJsonBody/)
  }
  assert.match(topicRoute, /removeForumTopic\(\{ id: session\.user\.id, role \}, id, input\)/)
  assert.match(replyRoute, /removeForumReply\(\{ id: session\.user\.id, role \}, id, replyId, input\)/)
})

test("route modules export only Next route handlers and config", () => {
  for (const path of ["app/api/forum/topics/[id]/route.ts", "app/api/forum/topics/[id]/replies/[replyId]/route.ts"]) {
    const exported = [...read(path).matchAll(/^export (?:async )?(?:function|const) (\w+)/gm)].map((match) => match[1])
    const allowed = new Set(["GET", "POST", "PATCH", "PUT", "DELETE", "dynamic", "runtime"])
    for (const name of exported) assert.ok(allowed.has(name), `${path} exports ${name}`)
  }
})

test("list and reply responses expose only a boolean ownership flag, never user ids", () => {
  const topics = read("app/api/forum/topics/route.ts")
  const replies = read("app/api/forum/topics/[id]/replies/route.ts")
  assert.match(topics, /COALESCE\(t\.user_id = \$1::text, false\) AS "isOwn"/)
  assert.match(replies, /COALESCE\(r\.user_id = \$4::text, false\) AS "isOwn"/)
  assert.doesNotMatch(topics, /t\.user_id AS "userId"/)
  assert.doesNotMatch(replies, /r\.user_id AS/)
})

test("forum UI shows author delete actions only for the author's own content", () => {
  const board = read("components/forum/forum-board.tsx")
  const view = read("components/forum/forum-topic-view.tsx")
  assert.match(board, /topic\.isOwn && <button/)
  assert.match(board, /reply\.isOwn && <button/)
  assert.match(board, /method: "DELETE"/)
  assert.match(view, /isAuthor && <button/)
  assert.match(view, /reply\.isOwn && <button/)
  assert.match(view, /router\.push\("\/foro"\)/)
})

test("community landing reads live forum activity with graceful degradation", () => {
  const read_ = read("lib/forum/read.ts")
  const page = read("app/comunidad/page.tsx")
  assert.match(read_, /export async function listRecentVisibleTopics/)
  assert.match(read_, /WHERE t\.moderation_status = 'visible'/)
  assert.match(read_, /LIMIT \$1/)
  assert.doesNotMatch(read_.slice(read_.indexOf("listRecentVisibleTopics")), /t\.body/)
  assert.match(page, /listRecentVisibleTopics\(5\)/)
  assert.match(page, /catch \{/)
  assert.match(page, /href=\{`\/foro\/\$\{topic\.id\}`\}/)
})
