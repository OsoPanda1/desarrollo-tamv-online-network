import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";

const read = (path) => readFileSync(resolve(process.cwd(), path), "utf8");

test("header reflects the authenticated session and exposes sign-out", () => {
  const header = read("components/tamv-site-header.tsx");
  assert.match(header, /authClient\.useSession\(\)/);
  assert.match(header, /authClient\.signOut\(\)/);
  assert.match(header, /account\.name \|\| account\.email/);
  assert.match(header, /signInHref/);
  assert.match(header, /localizedPath\("\/portal", locale\)/);
});

test("forum board connects filters, pagination and authenticated writes", () => {
  const board = read("components/forum/forum-board.tsx");
  assert.match(board, /authClient\.useSession\(\)/);
  assert.match(board, /params\.set\("category", categoryFilter\)/);
  assert.match(board, /params\.set\("q", searchQuery\)/);
  assert.match(board, /\/foro\/\$\{topic\.id\}/);
  assert.match(board, /limit=\$\{PAGE_SIZE\}&offset=\$\{offset\}/);
  assert.match(board, /credentials: "same-origin"/);
});

test("forum topic detail is public, bounded and paginated", () => {
  const route = read("app/api/forum/topics/[id]/route.ts");
  const page = read("app/foro/[id]/page.tsx");
  const view = read("components/forum/forum-topic-view.tsx");
  assert.match(route, /isValidForumId\(id\)/);
  assert.match(route, /getVisibleTopic\(id, session\?\.user\?\.id \?\? null\)/);
  assert.match(page, /UUID_PATTERN/);
  assert.match(view, /nextOffset/);
  assert.match(view, /\/sign-in\?next=/);
});

test("reply moderation uses the canonical moderation API", () => {
  const moderation = read("app/api/forum/moderation/route.ts");
  const board = read("components/forum/forum-moderation-board.tsx");
  assert.match(moderation, /topicId/);
  assert.match(moderation, /FROM public\.forum_replies/);
  assert.match(board, /entityType: "reply"/);
  assert.match(board, /Moderar respuesta/);
});
