import { getRequestSession } from "@/lib/auth-helpers"
import { apiError, apiJson, isSameOriginRequest, readJsonBody, RequestBodyError } from "@/lib/http"
import {
  claimCoauthorInvitation,
  ORCID_INVITATION_TOKEN_PATTERN,
  OrcidInvitationError,
} from "@/lib/orcid/coauthors"
import { enforcePublicRateLimit } from "@/lib/rate-limit/server"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

const CLAIM_ERROR_STATUS: Readonly<Record<OrcidInvitationError["code"], number>> = {
  proposal_not_found: 404,
  proposal_not_published: 409,
  invalid_email: 422,
  too_many_invitations: 409,
  invitation_invalid: 400,
  invitation_expired: 410,
  invitation_already_claimed: 409,
  orcid_not_linked: 409,
  storage_unavailable: 503,
}

/**
 * Confirma la coautoría usando el ORCID que la persona ya autenticó por OAuth.
 * La invitación no certifica autoría: solo registra el consentimiento de una
 * identidad ORCID autenticada para aparecer como coautora de la obra.
 */
export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return apiError("Origen no autorizado.", 403)

  const rateLimited = await enforcePublicRateLimit(request, {
    scope: "orcid-coauthor-claim",
    limit: 10,
    windowMs: 10 * 60 * 1000,
  })
  if (rateLimited) return rateLimited

  const session = await getRequestSession(request.headers)
  if (!session?.user) return apiError("Inicia sesión y vincula tu ORCID para confirmar la coautoría.", 401)

  let body: unknown
  try {
    body = await readJsonBody(request, 2_048)
  } catch (error) {
    return apiError(error instanceof RequestBodyError ? error.message : "Solicitud no válida.", 400)
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return apiError("Solicitud no válida.", 400)
  }
  const token = (body as Record<string, unknown>).token
  if (typeof token !== "string" || !ORCID_INVITATION_TOKEN_PATTERN.test(token)) {
    return apiError("La invitación no es válida.", 400)
  }

  try {
    const invitation = await claimCoauthorInvitation(session.user.id, token)
    return apiJson({
      invitation,
      message: "Coautoría confirmada con tu ORCID autenticado.",
    })
  } catch (error) {
    if (error instanceof OrcidInvitationError) {
      return apiError(error.message, CLAIM_ERROR_STATUS[error.code])
    }
    return apiError("No se pudo confirmar la invitación.", 503)
  }
}
