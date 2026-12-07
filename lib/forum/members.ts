import "server-only"

import { pool } from "@/lib/db"
import { isValidForumId } from "@/lib/forum/read"

export type PublicMemberProfile = {
  id: string
  publicName: string
  affiliation: string | null
  orcid: string | null
  researchLines: string[]
  verificationStatus: string
  recentTopics: { id: string; title: string; category: string; createdAt: string; replyCount: number }[]
}

function isoString(value: unknown): string {
  if (value instanceof Date) return value.toISOString()
  const parsed = new Date(String(value))
  return Number.isNaN(parsed.getTime()) ? new Date(0).toISOString() : parsed.toISOString()
}

/**
 * Public member profile. Returns null unless the owner set the research profile to
 * public, so private profiles are indistinguishable from missing ones. The owner's
 * user id never leaves this function.
 */
export async function getPublicMemberProfile(profileId: string): Promise<PublicMemberProfile | null> {
  if (!isValidForumId(profileId)) return null
  const profile = await pool.query(
    `SELECT rp.id, rp.user_id AS "userId", rp.public_name AS "publicName", rp.affiliation,
            rp.orcid, rp.research_lines AS "researchLines", rp.verification_status AS "verificationStatus"
       FROM public.researcher_profiles rp
      WHERE rp.id = $1 AND rp.is_public = true
      LIMIT 1`,
    [profileId],
  )
  const row = profile.rows[0]
  if (!row) return null

  const topics = await pool.query(
    `SELECT t.id, t.title, t.category, t.created_at AS "createdAt",
            (SELECT count(*)::int FROM public.forum_replies r
              WHERE r.topic_id = t.id AND r.moderation_status = 'visible') AS "replyCount"
       FROM public.forum_topics t
      WHERE t.user_id = $1 AND t.moderation_status = 'visible'
      ORDER BY t.created_at DESC, t.id DESC
      LIMIT 5`,
    [row.userId],
  )

  return {
    id: row.id,
    publicName: row.publicName,
    affiliation: row.affiliation ?? null,
    orcid: row.orcid ?? null,
    researchLines: Array.isArray(row.researchLines) ? row.researchLines : [],
    verificationStatus: row.verificationStatus,
    recentTopics: topics.rows.map((topic) => ({
      id: topic.id,
      title: topic.title,
      category: topic.category,
      createdAt: isoString(topic.createdAt),
      replyCount: topic.replyCount,
    })),
  }
}
