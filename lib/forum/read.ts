import "server-only"

import { pool } from "@/lib/db"
import { FORUM_CATEGORY_IDS } from "@/lib/forum/policy"

export const FORUM_CATEGORIES = FORUM_CATEGORY_IDS
export type ForumCategory = (typeof FORUM_CATEGORIES)[number]
export type ForumStatus = "open" | "locked"

export type ForumTopic = {
  id: string
  userId: string
  title: string
  body: string
  category: ForumCategory
  status: ForumStatus
  createdAt: string
  lastActivityAt: string
  authorName: string
  replyCount: number
}

export type PublicForumTopic = Omit<ForumTopic, "userId">

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

function isoString(value: unknown): string {
  if (value instanceof Date) return value.toISOString()
  if (typeof value === "string") return value
  const parsed = new Date(String(value))
  return Number.isNaN(parsed.getTime()) ? new Date(0).toISOString() : parsed.toISOString()
}

export function isValidForumId(value: string): boolean {
  return UUID_PATTERN.test(value)
}

/** Read one public, visible forum conversation. Hidden and removed topics are never returned. */
export async function getVisibleTopic(id: string): Promise<ForumTopic | null> {
  if (!isValidForumId(id)) return null
  const result = await pool.query(
    `SELECT t.id, t.user_id AS "userId", t.title, t.body, t.category, t.status,
            t.created_at AS "createdAt", t.last_activity_at AS "lastActivityAt",
            u.name AS "authorName", COUNT(r.id)::int AS "replyCount"
       FROM public.forum_topics t
       JOIN public."user" u ON u.id = t.user_id
       LEFT JOIN public.forum_replies r
         ON r.topic_id = t.id AND r.moderation_status = 'visible'
      WHERE t.id = $1 AND t.moderation_status = 'visible'
      GROUP BY t.id, u.name
      LIMIT 1`,
    [id],
  )
  const row = result.rows[0]
  if (!row) return null
  return {
    ...row,
    createdAt: isoString(row.createdAt),
    lastActivityAt: isoString(row.lastActivityAt),
  } as ForumTopic
}

export function toPublicTopic(topic: ForumTopic): PublicForumTopic {
  return {
    id: topic.id,
    title: topic.title,
    body: topic.body,
    category: topic.category,
    status: topic.status,
    createdAt: topic.createdAt,
    lastActivityAt: topic.lastActivityAt,
    authorName: topic.authorName,
    replyCount: topic.replyCount,
  }
}

export type RecentForumTopic = Pick<
  PublicForumTopic,
  "id" | "title" | "category" | "createdAt" | "lastActivityAt" | "authorName" | "replyCount"
>

/** Latest visible conversations for the community landing. Bodies are not selected. */
export async function listRecentVisibleTopics(limit = 5): Promise<RecentForumTopic[]> {
  const bounded = Math.min(Math.max(Math.trunc(limit), 1), 10)
  const result = await pool.query(
    `SELECT t.id, t.title, t.category,
            t.created_at AS "createdAt", t.last_activity_at AS "lastActivityAt",
            u.name AS "authorName", COUNT(r.id)::int AS "replyCount"
       FROM public.forum_topics t
       JOIN public."user" u ON u.id = t.user_id
       LEFT JOIN public.forum_replies r
         ON r.topic_id = t.id AND r.moderation_status = 'visible'
      WHERE t.moderation_status = 'visible'
      GROUP BY t.id, u.name
      ORDER BY t.last_activity_at DESC, t.id DESC
      LIMIT $1`,
    [bounded],
  )
  return result.rows.map((row) => ({
    id: row.id,
    title: row.title,
    category: row.category,
    createdAt: isoString(row.createdAt),
    lastActivityAt: isoString(row.lastActivityAt),
    authorName: row.authorName,
    replyCount: row.replyCount,
  }))
}
