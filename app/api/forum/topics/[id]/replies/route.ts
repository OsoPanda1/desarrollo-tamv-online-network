import { randomUUID } from "node:crypto";
import { pool } from "@/lib/db";
import { getRequestSession } from "@/lib/auth-helpers";
import { apiError, apiJson, isSameOriginRequest, readJsonBody, RequestBodyError } from "@/lib/http";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function parseOffset(value: string | null): number {
  const offset = Number(value ?? 0);
  return Number.isSafeInteger(offset) && offset >= 0 ? Math.min(offset, 100_000) : 0;
}

function parseLimit(value: string | null): number {
  const limit = Number(value ?? 50);
  return Number.isSafeInteger(limit) ? Math.min(Math.max(limit, 1), 100) : 50;
}

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!UUID_PATTERN.test(id)) return apiError("Conversación no encontrada.", 404);
  const url = new URL(request.url);
  const offset = parseOffset(url.searchParams.get("offset"));
  const limit = parseLimit(url.searchParams.get("limit"));
  try {
    const topic = await pool.query(
      "SELECT id FROM public.forum_topics WHERE id=$1 AND moderation_status='visible'",
      [id],
    );
    if (!topic.rowCount) return apiError("Conversación no encontrada.", 404);
    const session = await getRequestSession(request.headers);
    const result = await pool.query(
      `SELECT r.id, r.body, r.created_at AS "createdAt", u.name AS "authorName",
              COALESCE(r.user_id = $4::text, false) AS "isOwn"
         FROM public.forum_replies r
         JOIN public."user" u ON u.id = r.user_id
        WHERE r.topic_id = $1 AND r.moderation_status = 'visible'
        ORDER BY r.created_at ASC, r.id ASC
        LIMIT $2 OFFSET $3`,
      [id, limit + 1, offset, session?.user?.id ?? null],
    );
    const hasMore = result.rows.length > limit;
    return apiJson({
      replies: result.rows.slice(0, limit),
      nextOffset: hasMore ? offset + limit : null,
    });
  } catch (error) {
    console.error("Community forum replies list failed", error instanceof Error ? error.message : "unknown error");
    return apiError("No fue posible cargar las respuestas.", 503);
  }
}

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!isSameOriginRequest(request)) return apiError("Origen no autorizado.", 403);
  const session = await getRequestSession(request.headers);
  if (!session?.user) return apiError("Inicia sesión para responder en el foro.", 401);
  const { id } = await context.params;
  if (!UUID_PATTERN.test(id)) return apiError("Conversación no encontrada.", 404);

  let input: unknown;
  try {
    input = await readJsonBody(request, 8_192);
  } catch (error) {
    return apiError(error instanceof RequestBodyError ? error.message : "Solicitud no válida.", 400);
  }
  if (!input || typeof input !== "object" || Array.isArray(input) || typeof (input as Record<string, unknown>).body !== "string") {
    return apiError("El texto de la respuesta es obligatorio.", 400);
  }
  const body = ((input as { body: string }).body).trim();
  if (body.length < 2 || body.length > 4000) return apiError("La respuesta debe tener entre 2 y 4000 caracteres.", 400);

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query('SELECT id FROM public."user" WHERE id=$1 FOR UPDATE', [session.user.id]);
    const recent = await client.query(
      "SELECT count(*)::int AS total FROM public.forum_replies WHERE user_id=$1 AND created_at >= now() - interval '1 hour'",
      [session.user.id],
    );
    if (Number(recent.rows[0]?.total ?? 0) >= 20) {
      await client.query("ROLLBACK");
      return apiError("Alcanzaste el límite de veinte respuestas por hora.", 429);
    }
    const topic = await client.query(
      "SELECT id, status FROM public.forum_topics WHERE id=$1 AND moderation_status='visible' FOR UPDATE",
      [id],
    );
    if (!topic.rowCount) {
      await client.query("ROLLBACK");
      return apiError("Conversación no encontrada.", 404);
    }
    if (topic.rows[0].status !== "open") {
      await client.query("ROLLBACK");
      return apiError("Esta conversación está cerrada para nuevas respuestas.", 409);
    }
    const inserted = await client.query(
      `INSERT INTO public.forum_replies (id, topic_id, user_id, body)
       VALUES ($1,$2,$3,$4)
       RETURNING id, body, created_at AS "createdAt"`,
      [randomUUID(), id, session.user.id, body],
    );
    await client.query("UPDATE public.forum_topics SET last_activity_at=now() WHERE id=$1", [id]);
    await client.query("COMMIT");
    return apiJson({ reply: { ...inserted.rows[0], authorName: session.user.name } }, 201);
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    console.error("Community forum reply create failed", error instanceof Error ? error.message : "unknown error");
    return apiError("No fue posible guardar la respuesta. Inténtalo más tarde.", 503);
  } finally {
    client.release();
  }
}
