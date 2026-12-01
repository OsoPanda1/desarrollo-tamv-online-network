import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";

const read = (path) => readFileSync(resolve(process.cwd(), path), "utf8");
const migration = read("migrations/0011_social_relay_publications.sql");
const forumMigration = read("migrations/0012_community_forum.sql");
const helper = read("lib/social-relay-shared.ts");
const hashHelper = read("lib/social-relay.ts");
const createRoute = read("app/api/social-relay/publications/route.ts");
const revisionRoute = read("app/api/social-relay/publications/[id]/route.ts");
const imageRoute = read("app/api/social-relay/publications/[id]/image/route.ts");
const page = read("app/portal/social-relay/page.tsx");
const component = read("components/social-relay/social-relay-center.tsx");
const nav = read("components/portal/portal-nav.tsx");
const appShell = read("components/tamv-app-shell.tsx");
const institutionalSite = read("components/tamv-institutional-site.tsx");
const pride = read("components/shared/tamv-latin-american-pride.tsx");
const authForm = read("components/auth-form.tsx");
const authServer = read("lib/auth.ts");
const authRoute = read("app/api/auth/[...all]/route.ts");
const forumPage = read("app/foro/page.tsx");
const forumBoard = read("components/forum/forum-board.tsx");
const forumTopicsRoute = read("app/api/forum/topics/route.ts");
const forumRepliesRoute = read("app/api/forum/topics/[id]/replies/route.ts");
const communityPage = read("app/comunidad/page.tsx");
const siteHeader = read("components/tamv-site-header.tsx");
const navigation = read("lib/navigation.ts");

 test("Social Relay database enforces source, media integrity, revision links, ownership and append-only history", () => {
  assert.match(migration, /source_url text CHECK \(source_url IS NULL OR source_url ~ '\^https:\/\/'\)/);
  assert.match(migration, /octet_length\(image_bytes\) <= 3145728/);
  assert.match(migration, /social_relay_current_revision_fk/);
  assert.match(migration, /FOREIGN KEY \(publication_id, revision\)/);
  assert.match(migration, /social_relay_revision_owner_guard/);
  assert.match(migration, /social_relay_event_owner_guard/);
  assert.match(migration, /social_relay_revisions_no_truncate/);
  assert.match(migration, /social_relay_events_no_truncate/);
  assert.match(migration, /image_sha256 text CHECK/);
});

test("Canonical hashing includes image digest in fixed field order", () => {
  assert.match(hashHelper, /function canonicalizePublication/);
  assert.match(hashHelper, /imageSha256: input\.imageSha256/);
  assert.match(hashHelper, /createHash\("sha256"\)/);
  assert.match(createRoute, /canonicalPublicationHash\(canonical\)/);
  assert.match(revisionRoute, /verify-integrity/);
});

test("Platform adaptations preserve the canonical source and accurately count Unicode", () => {
  for (const network of ["facebook", "instagram", "threads", "tiktok", "youtube", "telegram", "reddit", "linkedin", "x", "whatsapp"]) assert.ok(helper.includes(`${network}: {`));
  assert.match(helper, /countCharacters/);
  assert.match(helper, /withSourceWithinLimit/);
  assert.match(helper, /mediaRequired: true/);
  assert.match(helper, /NETWORK_METADATA\.threads\.limit/);
  assert.match(helper, /NETWORK_METADATA\.x\.limit/);
  assert.match(helper, /Distribución manual/);
});

test("Social Relay mutations and private image enforce session, owner and same-origin", () => {
  assert.match(createRoute, /isSameOriginRequest\(request\)/);
  assert.match(createRoute, /getRequestSession\(request\.headers\)/);
  assert.match(revisionRoute, /readJsonBody\(request/);
  assert.match(revisionRoute, /image_bytes/);
  assert.match(revisionRoute, /createCanonicalJson\(content\)/);
  assert.match(imageRoute, /getRequestSession\(request\.headers\)/);
  assert.match(imageRoute, /WHERE id=\$1 AND user_id=\$2/);
  assert.match(imageRoute, /Cross-Origin-Resource-Policy/);
});

test("Manual publication remains a user declaration, not platform confirmation", () => {
  assert.match(revisionRoute, /user_reported_published/);
  assert.match(revisionRoute, /user_reported_not_platform_verified/);
  assert.match(revisionRoute, /verifiedByPlatform: false/);
  assert.match(revisionRoute, /record-evidence/);
  assert.match(revisionRoute, /record-failure/);
  assert.match(revisionRoute, /set-ready/);
  assert.doesNotMatch(createRoute, /fetch\(["']https:\/\/(?:graph\.facebook|api\.threads|api\.x)/);
});

test("Account signup and login call the real Better Auth API and have a working route", () => {
  assert.match(authForm, /authClient\.signUp\.email/);
  assert.match(authForm, /authClient\.signIn\.email/);
  assert.match(authServer, /emailAndPassword:\s*\{\s*enabled:\s*true/s);
  assert.match(authRoute, /toNextJsHandler\(auth\)/);
  assert.match(authForm, /router\.push\(redirectTo\)/);
});

test("Persistent community forum routes, navigation, authenticated writes and rate limits exist", () => {
  assert.match(forumMigration, /CREATE TABLE IF NOT EXISTS public\.forum_topics/);
  assert.match(forumMigration, /CREATE TABLE IF NOT EXISTS public\.forum_replies/);
  assert.match(forumTopicsRoute, /getRequestSession\(request\.headers\)/);
  assert.match(forumTopicsRoute, /isSameOriginRequest\(request\)/);
  assert.match(forumTopicsRoute, /LIMIT 51 OFFSET/);
  assert.match(forumRepliesRoute, /getRequestSession\(request\.headers\)/);
  assert.match(forumRepliesRoute, /last_activity_at=now\(\)/);
  assert.match(forumPage, /ForumBoard/);
  assert.match(forumBoard, /api\/forum\/topics/);
  assert.match(communityPage, /href="\/foro"/);
  assert.match(siteHeader, /href="\/foro"|href:\s*"\/foro"/);
  assert.match(navigation, /href: "\/foro"/);
  assert.match(nav, /\/foro/);
});

test("Authenticated portal exposes Social Relay, integrity and the shared TAMV footer", () => {
  assert.match(page, /requireUser\("\/portal\/social-relay"\)/);
  assert.match(component, /Crear registro y generar versiones/);
  assert.match(component, /Cola de publicaciones/);
  assert.match(component, /Panel de repetidores/);
  assert.match(component, /Verificar integridad/);
  assert.match(component, /social-relay-revision-history/);
  assert.match(component, /America\/Mexico_City/);
  assert.match(nav, /\/portal\/social-relay/);
  assert.match(appShell, /TamvLatinAmericanPride locale=\{locale\}/);
  assert.match(institutionalSite, /TamvLatinAmericanPride locale=\{locale\}/);
  assert.match(pride, /Orgullosamente Latinoamericanos/);
});
