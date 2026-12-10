import "server-only"

import { and, count, desc, eq, inArray } from "drizzle-orm"
import { db, pool } from "@/lib/db"
import {
  communityApplications,
  communityMemberships,
  user,
} from "@/lib/db/schema"
import type {
  CommunityApplicationStatus,
  CommunityMembershipStatus,
  CommunityTrack,
} from "@/lib/community/membership"

export type CommunityApplicationView = {
  id: string
  track: CommunityTrack
  displayName: string
  statement: string
  contribution: string
  links: string[]
  publicDisplay: boolean
  status: CommunityApplicationStatus
  decisionNote: string | null
  decidedAt: Date | null
  createdAt: Date
  updatedAt: Date
}

export type CommunityMembershipView = {
  id: string
  track: CommunityTrack
  status: CommunityMembershipStatus
  acceptedAt: Date
  revokedAt: Date | null
  revocationReason: string | null
}

export type CommunityReviewItem = CommunityApplicationView & {
  accountName: string
}

export type PublicCommunityMember = {
  id: string
  track: CommunityTrack
  displayName: string
  acceptedAt: string
  affiliation: string | null
  orcid: string | null
}

export async function getUserCommunityApplications(userId: string): Promise<CommunityApplicationView[]> {
  return db
    .select({
      id: communityApplications.id,
      track: communityApplications.track,
      displayName: communityApplications.displayName,
      statement: communityApplications.statement,
      contribution: communityApplications.contribution,
      links: communityApplications.links,
      publicDisplay: communityApplications.publicDisplay,
      status: communityApplications.status,
      decisionNote: communityApplications.decisionNote,
      decidedAt: communityApplications.decidedAt,
      createdAt: communityApplications.createdAt,
      updatedAt: communityApplications.updatedAt,
    })
    .from(communityApplications)
    .where(eq(communityApplications.userId, userId))
    .orderBy(desc(communityApplications.createdAt))
}

export async function getUserCommunityMemberships(userId: string): Promise<CommunityMembershipView[]> {
  return db
    .select({
      id: communityMemberships.id,
      track: communityMemberships.track,
      status: communityMemberships.status,
      acceptedAt: communityMemberships.acceptedAt,
      revokedAt: communityMemberships.revokedAt,
      revocationReason: communityMemberships.revocationReason,
    })
    .from(communityMemberships)
    .where(eq(communityMemberships.userId, userId))
    .orderBy(desc(communityMemberships.acceptedAt))
}

export async function getUserCommunityState(userId: string) {
  const [applications, memberships] = await Promise.all([
    getUserCommunityApplications(userId),
    getUserCommunityMemberships(userId),
  ])
  return { applications, memberships }
}

export async function listCommunityReviewQueue(limit = 100): Promise<CommunityReviewItem[]> {
  const bounded = Math.min(Math.max(Math.trunc(limit), 1), 200)
  return db
    .select({
      id: communityApplications.id,
      track: communityApplications.track,
      displayName: communityApplications.displayName,
      statement: communityApplications.statement,
      contribution: communityApplications.contribution,
      links: communityApplications.links,
      publicDisplay: communityApplications.publicDisplay,
      status: communityApplications.status,
      decisionNote: communityApplications.decisionNote,
      decidedAt: communityApplications.decidedAt,
      createdAt: communityApplications.createdAt,
      updatedAt: communityApplications.updatedAt,
      accountName: user.name,
    })
    .from(communityApplications)
    .innerJoin(user, eq(user.id, communityApplications.userId))
    .where(inArray(communityApplications.status, ["submitted", "under_review"]))
    .orderBy(communityApplications.createdAt)
    .limit(bounded)
}

export async function getCommunityMembershipCounts(): Promise<{ members: number; research: number; total: number }> {
  const rows = await db
    .select({ track: communityMemberships.track, total: count() })
    .from(communityMemberships)
    .where(eq(communityMemberships.status, "active"))
    .groupBy(communityMemberships.track)
  const members = Number(rows.find((row) => row.track === "member")?.total ?? 0)
  const research = Number(rows.find((row) => row.track === "research")?.total ?? 0)
  return { members, research, total: members + research }
}

/**
 * Public directory of accepted members who explicitly opted in. Only the
 * display name chosen in the application and a *public* research profile are
 * returned; account emails and private profiles never leave this function.
 */
export async function listPublicCommunityMembers(limit = 60): Promise<PublicCommunityMember[]> {
  const bounded = Math.min(Math.max(Math.trunc(limit), 1), 120)
  const result = await pool.query(
    `SELECT m.id, m.track, m.accepted_at AS "acceptedAt",
            a.display_name AS "displayName",
            rp.affiliation, rp.orcid
       FROM public.community_memberships m
       JOIN public.community_applications a ON a.id = m.application_id
       LEFT JOIN LATERAL (
         SELECT affiliation, orcid
           FROM public.researcher_profiles
          WHERE user_id = m.user_id AND is_public = true
          ORDER BY updated_at DESC
          LIMIT 1
       ) rp ON true
      WHERE m.status = 'active'
        AND a.status = 'accepted'
        AND a.public_display = true
      ORDER BY m.accepted_at DESC, m.id DESC
      LIMIT $1`,
    [bounded],
  )
  return result.rows.map((row) => ({
    id: row.id,
    track: row.track,
    displayName: row.displayName,
    acceptedAt: new Date(row.acceptedAt).toISOString(),
    affiliation: row.affiliation ?? null,
    orcid: row.orcid ?? null,
  }))
}

/** Used by the public researcher directory to avoid a second source of truth. */
export async function isUserCommunityMember(userId: string): Promise<boolean> {
  const [row] = await db
    .select({ id: communityMemberships.id })
    .from(communityMemberships)
    .where(and(eq(communityMemberships.userId, userId), eq(communityMemberships.status, "active")))
    .limit(1)
  return Boolean(row)
}
