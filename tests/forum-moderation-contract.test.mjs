import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";

const read = (path) => readFileSync(resolve(process.cwd(), path), "utf8");
const migration = read("migrations/0016_community_forum_moderation.sql");
const moderation = read("app/api/forum/moderation/route.ts");
const topics = read("app/api/forum/topics/route.ts");
const replies = read("app/api/forum/topics/[id]/replies/route.ts");
const page = read("app/portal/moderacion/foro/page.tsx");
const board = read("components/forum/forum-moderation-board.tsx");

test("forum moderation migration is additive and preserves existing content", () => {
  assert.match(migration, /ADD COLUMN IF NOT EXISTS moderation_status text NOT NULL DEFAULT 'visible'/);
  assert.match(migration, /CREATE TABLE IF NOT EXISTS public\.forum_moderation_events/);
  assert.match(migration, /previous_state jsonb NOT NULL/);
  assert.match(migration, /new_state jsonb NOT NULL/);
  assert.match(migration, /reason text NOT NULL/);
  assert.doesNotMatch(migration, /DROP TABLE|DELETE FROM|TRUNCATE|UPDATE public\.forum_(topics|replies)/i);
});

test("moderation queue and writes require server-verified editorial roles", () => {
  assert.match(moderation, /requireModeratorRequest\(request\.headers\)/);
  assert.match(moderation, /if \(!moderator\) return apiError/);
  assert.match(moderation, /isSameOriginRequest\(request\)/);
  assert.match(moderation, /reason\.length < 10/);
  assert.match(moderation, /BEGIN/);
  assert.match(moderation, /INSERT INTO public\.forum_moderation_events/);
  assert.match(moderation, /previous_status, new_status/);
  assert.match(moderation, /changedLock \? current\.status/);
  assert.match(moderation, /changedLock \? nextLockStatus/);
  assert.match(moderation, /COMMIT/);
  assert.match(moderation, /ROLLBACK/);
});

test("public forum lists exclude hidden and removed topics and replies", () => {
  assert.match(topics, /WHERE t\.moderation_status = 'visible'/);
  assert.match(topics, /r\.moderation_status = 'visible'/);
  assert.match(replies, /moderation_status='visible'/);
  assert.match(replies, /r\.moderation_status = 'visible'/);
  assert.match(replies, /topic\.rows\[0\]\.status !== "open"/);
});

test("moderation UI is protected and records an explicit reason", () => {
  assert.match(page, /requireModeratorPage\(\)/);
  assert.match(board, /Motivo obligatorio/);
  assert.match(board, /entityType: "topic"/);
  assert.match(board, /visibility:/);
  assert.match(board, /lockStatus:/);
});


test("topic lock moderation writes the canonical shared event schema", () => {
  const topicModeration = read("app/api/forum/topics/[id]/moderation/route.ts");
  assert.match(topicModeration, /entity_type, entity_id, topic_id, action/);
  assert.match(topicModeration, /previous_state, new_state, reason, previous_status, new_status/);
  assert.match(topicModeration, /JSON\.stringify\(previousState\)/);
  assert.match(topicModeration, /JSON\.stringify\(newState\)/);
  assert.match(topicModeration, /await client\.query\("COMMIT"\)/);
});

test("compatibility migration reconciles topic-lock columns without destructive operations", () => {
  const compatibility = read("migrations/0018_forum_moderation_audit_compatibility.sql");
  assert.match(compatibility, /ADD COLUMN IF NOT EXISTS entity_type text/);
  assert.match(compatibility, /ADD COLUMN IF NOT EXISTS previous_state jsonb/);
  assert.match(compatibility, /ADD COLUMN IF NOT EXISTS previous_status text/);
  assert.match(compatibility, /ALTER COLUMN previous_status DROP NOT NULL/);
  assert.match(compatibility, /ADD COLUMN IF NOT EXISTS new_status text/);
  assert.match(compatibility, /forum_moderation_events_status_pair_ck/);
  assert.doesNotMatch(compatibility, /DROP TABLE|DELETE FROM|TRUNCATE|UPDATE public\.forum_moderation_events/i);
});
