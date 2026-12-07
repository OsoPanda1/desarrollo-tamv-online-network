import { getRequestSession } from "@/lib/auth-helpers"
import { apiError, apiJson, isSameOriginRequest } from "@/lib/http"
import { getProposalOrcidSync, OrcidSyncError, syncProposalToOrcid } from "@/lib/orcid/sync"
import { enforcePublicRateLimit } from "@/lib/rate-limit/server"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

const SYNC_ERROR_STATUS: Readonly<Record<OrcidSyncError["code"], number>> = {
  orcid_not_configured: 503,
  proposal_not_found: 404,
  proposal_not_published: 409,
  write_not_authorized: 403,
  orcid_not_linked: 409,
  token_expired: 401,
  invalid_source: 422,
  sync_failed: 502,
}

/** Estado local de la última sincronización con ORCID. */
export async function GET(request: Request, context: { params: Promise<{ proposalId: string }> }) {
  const session = await getRequestSession(request.headers)
  if (!session?.user) return apiError("Inicia sesión para consultar la sincronización con ORCID.", 401)
  const { proposalId } = await context.params
  try {
    const sync = await getProposalOrcidSync(session.user.id, proposalId)
    return apiJson({ sync })
  } catch {
    return apiError("No se pudo consultar el estado de la sincronización.", 503)
  }
}

/**
 * Envía una propuesta publicada al registro ORCID del usuario autenticado.
 * El cliente nunca aporta el ORCID ni el token: ambos provienen del vínculo
 * OAuth guardado en el servidor.
 */
export async function POST(request: Request, context: { params: Promise<{ proposalId: string }> }) {
  if (!isSameOriginRequest(request)) return apiError("Origen no autorizado.", 403)

  const rateLimited = await enforcePublicRateLimit(request, {
    scope: "orcid-work-sync",
    limit: 12,
    windowMs: 10 * 60 * 1000,
  })
  if (rateLimited) return rateLimited

  const session = await getRequestSession(request.headers)
  if (!session?.user) return apiError("Inicia sesión para sincronizar con ORCID.", 401)

  const { proposalId } = await context.params
  try {
    const sync = await syncProposalToOrcid(session.user.id, proposalId)
    return apiJson({ sync, verifiedRemotely: true })
  } catch (error) {
    if (error instanceof OrcidSyncError) {
      return apiError(error.message, SYNC_ERROR_STATUS[error.code])
    }
    return apiError("ORCID no confirmó la sincronización de la obra.", 502)
  }
}
