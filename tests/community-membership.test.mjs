import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"

import {
  COMMUNITY_APPLICATION_STATUSES,
  COMMUNITY_MEMBERSHIP_LIMITS,
  COMMUNITY_TRACKS,
  applicationIsOpen,
  canTransitionApplication,
  canWithdrawApplication,
  isCommunityApplicationStatus,
  isCommunityReviewerRole,
  membershipIsLive,
  reviewOutcomeToStatus,
  selfReviewForbidden,
} from "../lib/community/membership.ts"

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8")

test("community membership policy exposes only the declared states", () => {
  assert.deepEqual([...COMMUNITY_TRACKS], ["member", "research"])
  assert.deepEqual([...COMMUNITY_APPLICATION_STATUSES], ["submitted", "under_review", "accepted", "declined", "withdrawn"])
  assert.equal(isCommunityApplicationStatus("accepted"), true)
  assert.equal(isCommunityApplicationStatus("published"), false)
  assert.equal(isCommunityReviewerRole("editor"), true)
  assert.equal(isCommunityReviewerRole("member"), false)
})

test("application transitions are explicit and terminal states cannot reopen", () => {
  assert.equal(canTransitionApplication("submitted", "under_review"), true)
  assert.equal(canTransitionApplication("submitted", "accepted"), true)
  assert.equal(canTransitionApplication("submitted", "withdrawn"), true)
  assert.equal(canTransitionApplication("under_review", "declined"), true)
  assert.equal(canTransitionApplication("accepted", "withdrawn"), false)
  assert.equal(canTransitionApplication("declined", "accepted"), false)
  assert.equal(canTransitionApplication("withdrawn", "submitted"), false)
  assert.equal(canWithdrawApplication("under_review"), true)
  assert.equal(canWithdrawApplication("accepted"), false)
  assert.equal(applicationIsOpen("submitted"), true)
  assert.equal(applicationIsOpen("accepted"), false)
  assert.equal(membershipIsLive("active"), true)
  assert.equal(membershipIsLive("revoked"), false)
})

test("review outcomes map one-to-one and self review is forbidden", () => {
  for (const outcome of ["under_review", "accepted", "declined"]) {
    assert.equal(reviewOutcomeToStatus(outcome), outcome)
  }
  assert.equal(selfReviewForbidden("user-1", "user-1"), true)
  assert.equal(selfReviewForbidden("user-1", "user-2"), false)
})

test("declared limits stay within the database constraints", () => {
  assert.equal(COMMUNITY_MEMBERSHIP_LIMITS.displayNameMin >= 2, true)
  assert.equal(COMMUNITY_MEMBERSHIP_LIMITS.statementMin >= 80, true)
  assert.equal(COMMUNITY_MEMBERSHIP_LIMITS.linksMax, 5)
  assert.equal(COMMUNITY_MEMBERSHIP_LIMITS.applicationsPerDay, 3)
})

test("migration creates append-only audit tables without inventing credentials", () => {
  const migration = read("../migrations/0030_community_membership.sql")
  assert.match(migration, /CREATE TABLE IF NOT EXISTS public\.community_applications/)
  assert.match(migration, /CREATE TABLE IF NOT EXISTS public\.community_memberships/)
  assert.match(migration, /CREATE TABLE IF NOT EXISTS public\.community_membership_events/)
  assert.match(migration, /community_applications_open_track_uq/)
  assert.match(migration, /community_memberships_live_track_uq/)
  assert.match(migration, /BEFORE UPDATE OR DELETE ON public\.community_membership_events/)
  assert.match(migration, /BEFORE TRUNCATE ON public\.community_membership_events/)
  assert.match(migration, /append-only/)
  assert.doesNotMatch(migration, /orcid/i)
  assert.doesNotMatch(migration, /certified|certificación aprobada/i)
})

test("drizzle schema declares the three membership tables", () => {
  const schema = read("../lib/db/schema.ts")
  for (const table of ["community_applications", "community_memberships", "community_membership_events"]) {
    assert.match(schema, new RegExp(`pgTable\\("${table}"`), `missing table ${table}`)
  }
})

test("membership API enforces same-origin, authentication and human review", () => {
  const route = read("../app/api/v1/community/membership/route.ts")
  assert.match(route, /isSameOriginRequest/)
  assert.match(route, /communityApplicationSchema\.safeParse/)
  assert.match(route, /db\.transaction/)
  assert.match(route, /already_member/)
  assert.match(route, /communityMembershipEvents/)
  assert.match(route, /applicationsPerDay/)

  const review = read("../app/api/v1/community/membership/[id]/review/route.ts")
  assert.match(review, /requireModeratorRequest/)
  assert.match(review, /selfReviewForbidden/)
  assert.match(review, /canTransitionApplication/)
  assert.match(review, /communityMemberships/)
  assert.match(review, /for\("update"\)/)

  const withdraw = read("../app/api/v1/community/membership/[id]/withdraw/route.ts")
  assert.match(withdraw, /canWithdrawApplication/)
  assert.match(withdraw, /eq\(communityApplications\.userId, session\.user\.id\)/)
})

test("public directory never selects emails or private profiles", () => {
  const queries = read("../lib/community/membership-queries.ts")
  const route = read("../app/api/v1/community/members/route.ts")
  assert.match(queries, /a\.public_display = true/)
  assert.match(queries, /is_public = true/)
  assert.doesNotMatch(queries, /u\.email|user\.email AS/i)
  assert.match(route, /listPublicCommunityMembers/)
  assert.match(route, /enforcePublicRateLimit/)
})

test("community landing links account creation, portal and forum", () => {
  const page = read("../app/comunidad/page.tsx")
  assert.match(page, /getServerSession/)
  for (const path of ["/sign-up?next=%2Fforo", "/sign-in?next=%2Fforo", "/portal/membresia", "/portal/perfil", "/portal/propuestas"]) {
    assert.ok(page.includes(path), `missing community entry ${path}`)
  }
  assert.match(page, /cada solicitud la revisa una persona/)
})

test("portal navigation exposes membership and moderation queues", () => {
  const nav = read("../components/portal/portal-nav.tsx")
  assert.ok(nav.includes('["/portal/membresia", "Comunidad"]'))
  assert.ok(nav.includes('["/portal/moderacion/membresias", "Membresías"]'))
  const page = read("../app/portal/moderacion/membresias/page.tsx")
  assert.match(page, /requireModeratorPage/)
  assert.match(page, /CommunityReviewBoard/)
})
