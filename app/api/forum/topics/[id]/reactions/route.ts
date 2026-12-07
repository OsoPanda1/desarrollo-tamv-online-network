import { randomUUID } from "node:crypto";
import { pool } from "@/lib/db";
import { getRequestSession } from "@/lib/auth-helpers";
import { apiError, apiJson, isSameOriginRequest, readOptionalJsonBody, RequestBodyError } from "@/lib/http";
import { FORUM_LIMITS } from "@/lib/forum/policy";
import { parseReactionInput, toggleForumReaction } from "@/lib/forum/reactions";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * Toggles the signed-in user's "me gusta" on a visible topic, or on one of its
 * visible replies when `replyId` is given. Returns the new state and count only.
 */
export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!isSameOriginRequest(request)) return apiError("Origen no autorizado.", 403);
  const session = await getRequestSession(request.headers);
  if (!session?.user) return apiError("Inicia sesión para reaccionar en el foro.", 401);

  const { id } = await context.params;
  if (!UUID_PATTERN.test(id)) return apiError("Conversación no encontrada.", 404);

  let raw: unknown;
  try {
    raw = await readOptionalJsonBody(request);
  } catch (error) {
    return apiError(error instanceof RequestBodyError ? error.message : "Solicitud no válida.", 400);
  }
  const parsed = parseReactionInput(raw);
  if (!parsed.ok) return apiError(parsed.error, parsed.status);

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query('SELECT id FROM public."user" WHERE id=$1 FOR UPDATE', [session.user.id]);
    const recent = await client.query(
      "SELECT count(*)::int AS total FROM public.forum_reactions WHERE user_id=$1 AND created_at >= now() - interval '1 hour'",
      [session.user.id],
    );
    if (Number(recent.rows[0]?.total ?? 0) >= FORUM_LIMITS.reactionsPerHour) {
      await client.query("ROLLBACK");
      return apiError("Alcanzaste el límite de reacciones por hora.", 429);
    }
    const topic = await client.query(
      "SELECT id FROM public.forum_topics WHERE id=$1 AND moderation_status='visible' FOR SHARE",
      [id],
    );
    if (!topic.rowCount) {
      await client.query("ROLLBACK");
      return apiError("Conversación no encontrada.", 404);
    }
    if (parsed.replyId !== null) {
      const reply = await client.query(
        "SELECT id FROM public.forum_replies WHERE id=$1 AND topic_id=$2 AND moderation_status='visible' FOR SHARE",
        [parsed.replyId, id],
      );
      if (!reply.rowCount) {
        await client.query("ROLLBACK");
        return apiError("Respuesta no encontrada.", 404);
      }
    }
    const result = await toggleForumReaction(client, {
      userId: session.user.id,
      topicId: id,
      replyId: parsed.replyId,
      reactionId: randomUUID(),
    });
    await client.query("COMMIT");
    return apiJson({ ...result, target: parsed.replyId ? "reply" : "topic" });
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    console.error("Community forum reaction failed", error instanceof Error ? error.message : "unknown error");
    return apiError("No fue posible registrar tu reacción. Inténtalo más tarde.", 503);
  } finally {
    client.release();
  }
}
