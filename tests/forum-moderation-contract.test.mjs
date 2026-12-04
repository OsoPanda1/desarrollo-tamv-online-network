import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

test("forum moderation route requires same-origin authenticated moderator and validates state/reason", async () => {
  const route = await read("../app/api/forum/topics/[id]/moderation/route.ts");
  assert.match(route, /isSameOriginRequest\(request\)/);
  assert.match(route, /getRequestSession\(request\.headers\)/);
  assert.match(route, /getAppRole\(session\.user\.id\)/);
  assert.match(route, /new Set\(\["admin", "editor", "reviewer"\]\)/);
  assert.match(route, /reason\.length < 10 \|\| reason\.length > 1000/);
  assert.match(route, /FOR UPDATE/);
  assert.match(route, /forum_moderation_events/);
  assert.match(route, /export async function GET/);
  assert.match(route, /MODERATOR_ROLES\.has\(role\)/);
  assert.match(route, /await client\.query\("COMMIT"\)/);\n  assert.match(route, /last_activity_at = now\(\) WHERE id = \$2 RETURNING id, status, last_activity_at AS "lastActivityAt"/);
});

test("forum moderation audit migration is append-only and retains actor, transition and reason", async () => {
  const migration = await read("../migrations/0017_forum_moderation_audit.sql");
  assert.match(migration, /CREATE TABLE IF NOT EXISTS public\.forum_moderation_events/);
  assert.match(migration, /actor_user_id text NOT NULL/);
  assert.match(migration, /previous_status text NOT NULL/);
  assert.match(migration, /new_status text NOT NULL/);
  assert.match(migration, /reason text NOT NULL/);
  assert.match(migration, /BEFORE UPDATE OR DELETE/);
  assert.match(migration, /BEFORE TRUNCATE/);
});

test("forum moderation panel is a separately permission-gated page component and requires reasons", async () => {
  const panel = await read("../components/forum/forum-moderation-panel.tsx");
  const page = await read("../app/foro/page.tsx");
  assert.match(panel, /forum\/topics\/\$\{topic\.id\}\/moderation/);
  assert.match(panel, /reason\.length < 10/);
  assert.match(page, /ForumModerationPanel/);
  assert.match(page, /admin.*editor.*reviewer/);
});
