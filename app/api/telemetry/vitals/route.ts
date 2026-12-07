import { pool } from "@/lib/db"
import { isSameOriginRequest, readJsonBody, RequestBodyError } from "@/lib/http"
import { parseWebVitalSample } from "@/lib/observability/web-vitals"
import { enforcePublicRateLimit } from "@/lib/rate-limit/server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const revalidate = 0

const NO_STORE = {
  "Cache-Control": "no-store, max-age=0",
  "X-Content-Type-Options": "nosniff",
}

function errorResponse(error: string, status: number) {
  return Response.json({ error }, { status, headers: NO_STORE })
}

/**
 * Accept one anonymous Core Web Vitals beacon.
 *
 * Consent is enforced in the browser before this component mounts; the server
 * still validates the payload, requires a same-origin (or same-site navigation)
 * request, rate-limits writes, and stores only the pathname. Without
 * DATABASE_URL the route accepts and discards the sample so a preview
 * deployment never fails the page because storage is absent.
 */
export async function POST(request: Request) {
  if (!process.env.DATABASE_URL) {
    return new Response(null, { status: 204, headers: NO_STORE })
  }

  const fetchSite = request.headers.get("sec-fetch-site")
  const trusted =
    isSameOriginRequest(request) ||
    (!request.headers.get("origin") && (fetchSite === "same-origin" || fetchSite === "none"))
  if (!trusted) return errorResponse("forbidden", 403)

  const rateLimited = await enforcePublicRateLimit(request, {
    scope: "web-vitals",
    limit: 120,
    windowMs: 10 * 60 * 1000,
  })
  if (rateLimited) return rateLimited

  let payload: unknown
  try {
    payload = await readJsonBody(request, 2_048)
  } catch (error) {
    if (error instanceof RequestBodyError) {
      const status =
        error.code === "payload_too_large" ? 413 : error.code === "unsupported_media_type" ? 415 : 400
      return errorResponse(error.code, status)
    }
    return errorResponse("request_body_unreadable", 400)
  }

  const parsed = parseWebVitalSample(payload)
  if (!parsed.ok) return errorResponse(parsed.reason, 400)

  const { name, value, rating, navigationType, path, locale } = parsed.sample

  try {
    await pool.query(
      `INSERT INTO public.web_vitals_samples
         (metric, value, rating, navigation_type, path, locale)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [name, value, rating, navigationType, path, locale],
    )
  } catch {
    // Never echo driver text: it can contain host or credential fragments.
    return errorResponse("storage_unavailable", 503)
  }

  return new Response(null, { status: 204, headers: NO_STORE })
}
