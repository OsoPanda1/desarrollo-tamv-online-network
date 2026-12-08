import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { parseReactionInput, toggleForumReaction } from "../lib/forum/reactions.ts";
import { FORUM_LIMITS } from "../lib/forum/policy.ts";

const TOPIC = "11111111-1111-4111-8111-111111111111";
const REPLY = "22222222-2222-4222-8222-222222222222";
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("reaction input: empty body targets the topic", () => {
  assert.deepEqual(parseReactionInput(undefined), { ok: true, replyId: null });
  assert.deepEqual(parseReactionInput(null), { ok: true, replyId: null });
  assert.deepEqual(parseReactionInput({}), { ok: true, replyId: null });
});

test("reaction input: a valid reply uuid targets the reply", () => {
  assert.deepEqual(parseReactionInput({ replyId: REPLY }), { ok: true, replyId: REPLY });
});

test("reaction input: malformed targets are rejected", () => {
  assert.equal(parseReactionInput({ replyId: "not-a-uuid" }).ok, false);
  assert.equal(parseReactionInput({ replyId: 42 }).ok, false);
  assert.equal(parseReactionInput([]).ok, false);
  assert.equal(parseReactionInput("topic").ok, false);
});

function fakeClient() {
  const rows = [];
  return {
    rows,
    async query(sql, values = []) {
      if (sql.startsWith("SELECT id FROM public.forum_reactions WHERE user_id=$1 AND topic_id=$2")) {
        const found = rows.filter((r) => r.user_id === values[0] && r.topic_id === values[1] && r.reply_id === null);
        return { rows: found.map((r) => ({ id: r.id })), rowCount: found.length };
      }
      if (sql.startsWith("SELECT id FROM public.forum_reactions WHERE user_id=$1 AND reply_id=$2")) {
        const found = rows.filter((r) => r.user_id === values[0] && r.reply_id === values[1]);
        return { rows: found.map((r) => ({ id: r.id })), rowCount: found.length };
      }
      if (sql.startsWith("DELETE FROM public.forum_reactions WHERE id=$1")) {
        const index = rows.findIndex((r) => r.id === values[0]);
        if (index >= 0) rows.splice(index, 1);
        return { rows: [], rowCount: 1 };
      }
      if (sql.startsWith("INSERT INTO public.forum_reactions")) {
        rows.push({ id: values[0], user_id: values[1], topic_id: values[2], reply_id: values[3] });
        return { rows: [], rowCount: 1 };
      }
      if (sql.includes("WHERE topic_id=$1 AND reply_id IS NULL")) {
        return { rows: [{ total: rows.filter((r) => r.topic_id === values[0] && r.reply_id === null).length }], rowCount: 1 };
      }
      if (sql.includes("WHERE reply_id=$1")) {
        return { rows: [{ total: rows.filter((r) => r.reply_id === values[0]).length }], rowCount: 1 };
      }
      throw new Error(`unexpected query: ${sql}`);
    },
  };
}

test("toggle: the same user likes then unlikes a topic, counts stay per target", async () => {
  const client = fakeClient();
  const base = { userId: "user-a", topicId: TOPIC, replyId: null };
  const first = await toggleForumReaction(client, { ...base, reactionId: "r1" });
  assert.deepEqual(first, { liked: true, likeCount: 1 });
  const second = await toggleForumReaction(client, { ...base, reactionId: "r2" });
  assert.deepEqual(second, { liked: false, likeCount: 0 });
});

test("toggle: likes from two users add up on a reply without touching the topic count", async () => {
  const client = fakeClient();
  await toggleForumReaction(client, { userId: "user-a", topicId: TOPIC, replyId: REPLY, reactionId: "r1" });
  const result = await toggleForumReaction(client, { userId: "user-b", topicId: TOPIC, replyId: REPLY, reactionId: "r2" });
  assert.deepEqual(result, { liked: true, likeCount: 2 });
  const topicLikes = await toggleForumReaction(client, { userId: "user-a", topicId: TOPIC, replyId: null, reactionId: "r3" });
  assert.deepEqual(topicLikes, { liked: true, likeCount: 1 });
});

test("limits and migration: reactions are rate limited and enforced by unique indexes", () => {
  assert.ok(Number.isInteger(FORUM_LIMITS.reactionsPerHour) && FORUM_LIMITS.reactionsPerHour > 0);
  const sql = read("migrations/0024_forum_reactions.sql");
  assert.match(sql, /CREATE TABLE IF NOT EXISTS public\.forum_reactions/);
  assert.match(sql, /forum_reactions_topic_user_uidx[\s\S]*WHERE reply_id IS NULL/);
  assert.match(sql, /forum_reactions_reply_user_uidx[\s\S]*WHERE reply_id IS NOT NULL/);
});

test("route: reactions require same origin, a session, visible targets and a reply that belongs to the topic", () => {
  const route = read("app/api/forum/topics/[id]/reactions/route.ts");
  assert.match(route, /isSameOriginRequest/);
  assert.match(route, /Inicia sesión/);
  assert.match(route, /moderation_status='visible' FOR SHARE/);
  assert.match(route, /WHERE id=\$1 AND topic_id=\$2 AND moderation_status='visible'/);
  assert.match(route, /FOR UPDATE/);
  assert.match(route, /FORUM_LIMITS\.reactionsPerHour/);
});

test("privacy: the author user id never leaves the forum read model or member profile", () => {
  const read_ts = read("lib/forum/read.ts");
  const publicTopic = read_ts.slice(read_ts.indexOf("export function toPublicTopic"), read_ts.indexOf("export type RecentForumTopic"));
  assert.doesNotMatch(publicTopic, /userId/);
  const members = read("lib/forum/members.ts");
  const returned = members.slice(members.indexOf("return {\n    id: row.id"));
  assert.doesNotMatch(returned, /userId/);
  assert.match(members, /rp\.is_public = true/);
});

test("ui: author links and like buttons are wired to the reactions API", () => {
  const view = read("components/forum/forum-topic-view.tsx");
  assert.match(view, /\/api\/forum\/topics\/\$\{topicId\}\/reactions/);
  assert.match(view, /\/miembros\/\$\{profileId\}/);
  assert.match(view, /aria-pressed=\{liked\}/);
});
