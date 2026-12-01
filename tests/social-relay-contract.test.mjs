import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";

const read = (path) => readFileSync(resolve(process.cwd(), path), "utf8");
const migration = read("migrations/0011_social_relay_publications.sql");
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

test("Social Relay persistence has canonical publications, immutable revisions, adapters and audit events", () => {
  assert.match(migration, /CREATE TABLE IF NOT EXISTS public\.social_relay_publications/);
  assert.match(migration, /CREATE TABLE IF NOT EXISTS public\.social_relay_publication_revisions/);
  assert.match(migration, /CREATE TABLE IF NOT EXISTS public\.social_relay_versions/);
  assert.match(migration, /CREATE TABLE IF NOT EXISTS public\.social_relay_events/);
  assert.match(migration, /UNIQUE \(publication_id, revision, network\)/);
  assert.match(migration, /REFERENCES public\."user"\(id\) ON DELETE CASCADE/);
  assert.equal((migration.match(/CREATE TABLE IF NOT EXISTS/g) ?? []).length, 4);
});

test("Canonical hashing has a fixed field order and includes image digest", () => {
  assert.match(hashHelper, /function canonicalizePublication/);
  assert.match(hashHelper, /imageSha256: input\.imageSha256/);
  assert.match(hashHelper, /createHash\("sha256"\)/);
  assert.match(createRoute, /canonicalPublicationHash\(canonical\)/);
  assert.match(createRoute, /imageType\(imageBytes, image\.type\)/);
  assert.match(revisionRoute, /verify-integrity/);
});

test("Ten platform adapters exist and Threads/X are constrained", () => {
  for (const network of ["facebook", "instagram", "threads", "tiktok", "youtube", "telegram", "reddit", "linkedin", "x", "whatsapp"]) {
    assert.ok(helper.includes(`${network}: {`));
  }
  assert.match(helper, /limit: 500/);
  assert.match(helper, /limit: 280/);
  assert.match(helper, /durationSeconds: 55/);
  assert.match(helper, /function fitText/);
});

test("Mutations require same-origin authenticated sessions and enforce owner access", () => {
  assert.match(createRoute, /isSameOriginRequest\(request\)/);
  assert.match(createRoute, /getRequestSession\(request\.headers\)/);
  assert.match(revisionRoute, /isSameOriginRequest\(request\)/);
  assert.match(revisionRoute, /getRequestSession\(request\.headers\)/);
  assert.match(revisionRoute, /WHERE id=\$1 AND user_id=\$2 FOR UPDATE/);
  assert.match(imageRoute, /user_id/);
});

test("Manual outcomes and evidence are not presented as platform-verified publication", () => {
  assert.match(revisionRoute, /user_reported_published/);
  assert.match(revisionRoute, /user_reported_not_platform_verified/);
  assert.match(revisionRoute, /verifiedByPlatform: false/);
  assert.match(revisionRoute, /record-evidence/);
  assert.match(revisionRoute, /record-failure/);
  assert.match(revisionRoute, /set-ready/);
  assert.match(imageRoute, /X-Content-Type-Options/);
  assert.doesNotMatch(createRoute, /fetch\(["']https:\/\/(?:graph\.facebook|api\.threads|api\.x)/);
});

test("Authenticated portal exposes composer, queue, repeater panel, integrity and revision history", () => {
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
