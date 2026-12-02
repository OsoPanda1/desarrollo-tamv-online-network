import { getRequestSession } from "@/lib/auth-helpers"
import { apiError, apiJson, isSameOriginRequest } from "@/lib/http"
import { disconnectOrcidAccount, OrcidServiceError } from "@/lib/orcid/service"
import { enforcePublicRateLimit } from "@/lib/rate-limit/server"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return apiError("Origen no autorizado.", 403)

  const rateLimited = await enforcePublicRateLimit(request, {
    scope: "orcid-disconnect",
    limit: 10,
    windowMs: 10 * 60 * 1000,
  })
  if (rateLimited) return rateLimited

  const session = await getRequestSession(request.headers)
  if (!session?.user) return apiError("Inicia sesión para revocar tu vínculo con ORCID.", 401)

  try {
    const result = await disconnectOrcidAccount(session.user.id)
    return apiJson({
      revoked: true,
      orcid: result.orcid,
      remoteAttempted: result.remoteAttempted,
      remoteRevoked: result.remoteRevoked,
    })
  } catch (error) {
    if (error instanceof OrcidServiceError && error.code === "orcid_not_linked") {
      return apiError("No hay una cuenta ORCID vinculada.", 404)
    }
    return apiError("No se pudo revocar el vínculo con ORCID.", 503)
  }
}
