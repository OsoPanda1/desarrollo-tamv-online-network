import { randomUUID } from "node:crypto";
import { pool } from "@/lib/db";
import { getRequestSession } from "@/lib/auth-helpers";
import { apiError, apiJson, isSameOriginRequest, readJsonBody, RequestBodyError } from "@/lib/http";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
const categories = ["general", "research", "projects", "community"] as const;

function parseOffset(value: string | null): number {
  const offset = Number(value ?? 0);
  return Number.isSafeInteger(offset) && offset >= 0 ? Math.min(offset, 100_000) : 0;
}

export async function GET(request: Request) {
  try {
    const offset = parseOffset(new URL(request.url).searchParams.get("offset"));
    const result = await pool.query(
      `SELECT t.id, t.title, t.body, t.category, t.status,
              t.created_at AS "createdAt", t.last_activity_at AS "lastActivityAt",
              u.name AS "authorName", COUNT(r.id)::int AS "replyCount"
         FROM public.forum_topics t
         JOIN public."user" u ON u.id = t.user_id
         LEFT JOIN public.forum_replies r
           ON r.topic_id = t.id AND r.moderation_status = 'visible'
        WHERE t.moderation_status = 'visible'
        GROUP BY t.id, u.name
        ORDER BY t.last_activity_at DESC, t.id DESC
        LIMIT 51 OFFSET $1`,
      [offset],
    );
    const hasMore = result.rows.length > 50;
    return apiJson({ topics: result.rows.slice(0, 50), nextOffset: hasMore ? offset + 50 : null });
  } catch (error) {
    console.error("Community forum list failed", error instanceof Error ? error.message : "unknown error");
    return apiError("El foro no está disponible temporalmente.", 503);
  }
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return apiError("Origen no autorizado.", 403);
  const session = await getRequestSession(request.headers);
  if (!session?.user) return apiError("Inicia sesión para abrir una conversación.", 401);

  let input: unknown;
  try {
    input = await readJsonBody(request, 12_288);
  } catch (error) {
    return apiError(error instanceof RequestBodyError ? error.message : "Solicitud no válida.", 400);
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) return apiError("Contenido no válido.", 400);
  const data = input as Record<string, unknown>;
  const title = typeof data.title === "string" ? data.title.trim() : "";
  const body = typeof data.body === "string" ? data.body.trim() : "";
  const category = data.category;
  if (title.length < 5 || title.length > 180 || body.length < 10 || body.length > 6000 || typeof category !== "string" || !categories.includes(category as (typeof categories)[number])) {
    return apiError("Completa un título (5–180), un mensaje (10–6000) y una categoría válida.", 400);
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query('SELECT id FROM public."user" WHERE id=$1 FOR UPDATE', [session.user.id]);
    const recent = await client.query(
      "SELECT count(*)::int AS total FROM public.forum_topics WHERE user_id=$1 AND created_at >= now() - interval '1 hour'",
      [session.user.id],
    );
    if (Number(recent.rows[0]?.total ?? 0) >= 5) {
      await client.query("ROLLBACK");
      return apiError("Alcanzaste el límite de cinco conversaciones nuevas por hora.", 429);
    }
    const id = randomUUID();
    const inserted = await client.query(
      `INSERT INTO public.forum_topics (id, user_id, title, body, category)
       VALUES ($1,$2,$3,$4,$5)
       RETURNING id, title, body, category, status, created_at AS "createdAt", last_activity_at AS "lastActivityAt"`,
      [id, session.user.id, title, body, category],
    );
    await client.query("COMMIT");
    return apiJson({ topic: { ...inserted.rows[0], authorName: session.user.name, replyCount: 0 } }, 201);
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    console.error("Community forum topic create failed", error instanceof Error ? error.message : "unknown error");
    return apiError("No fue posible guardar la conversación. Inténtalo más tarde.", 503);
  } finally {
    client.release();
  }
}
