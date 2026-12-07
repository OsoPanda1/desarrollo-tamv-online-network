import { getRequestSession } from "@/lib/auth-helpers"
import { apiError, apiJson, isSameOriginRequest, readJsonBody, RequestBodyError } from "@/lib/http"
import {
  createCoauthorInvitation,
  listCoauthorInvitations,
  OrcidInvitationError,
} from "@/lib/orcid/coauthors"
import { enforcePublicRateLimit } from "@/lib/rate-limit/server"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

const INVITATION_ERROR_STATUS: Readonly<Record<OrcidInvitationError["code"], number>> = {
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

function proposalIdFrom(value: unknown): string | null {
  return typeof value === "string" && /^[A-Za-z0-9._:-]{1,128}$/u.test(value) ? value : null
}

/** Lista las invitaciones de una obra del usuario. */
export async function GET(request: Request) {
  const session = await getRequestSession(request.headers)
  if (!session?.user) return apiError("Inicia sesión para consultar las invitaciones.", 401)
  const proposalId = proposalIdFrom(new URL(request.url).searchParams.get("proposalId"))
  if (!proposalId) return apiError("Falta el identificador de la propuesta.", 400)
  try {
    const invitations = await listCoauthorInvitations(session.user.id, proposalId)
    return apiJson({
      invitations: invitations.map((invitation) => ({
        ...invitation,
        email: invitation.email,
      })),
    })
  } catch (error) {
    if (error instanceof OrcidInvitationError) {
      return apiError(error.message, INVITATION_ERROR_STATUS[error.code])
    }
    return apiError("No se pudieron consultar las invitaciones.", 503)
  }
}

/**
 * Crea una invitación de coautoría. El enlace se devuelve una sola vez; TAMV no
 * envía correo porque no hay proveedor configurado. El propietario debe
 * entregarlo por un canal que controle.
 */
export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return apiError("Origen no autorizado.", 403)

  const rateLimited = await enforcePublicRateLimit(request, {
    scope: "orcid-coauthor-invite",
    limit: 20,
    windowMs: 10 * 60 * 1000,
  })
  if (rateLimited) return rateLimited

  const session = await getRequestSession(request.headers)
  if (!session?.user) return apiError("Inicia sesión para invitar coautores.", 401)

  let body: unknown
  try {
    body = await readJsonBody(request, 4_096)
  } catch (error) {
    return apiError(error instanceof RequestBodyError ? error.message : "Solicitud no válida.", 400)
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return apiError("Solicitud no válida.", 400)
  }
  const record = body as Record<string, unknown>
  const proposalId = proposalIdFrom(record.proposalId)
  const email = typeof record.email === "string" ? record.email : ""
  const displayName = typeof record.displayName === "string" ? record.displayName : null
  if (!proposalId) return apiError("Falta el identificador de la propuesta.", 400)

  try {
    const invitation = await createCoauthorInvitation({
      ownerUserId: session.user.id,
      proposalId,
      email,
      displayName,
    })
    return apiJson({
      invitation: {
        id: invitation.id,
        email: invitation.email,
        displayName: invitation.displayName,
        status: invitation.status,
        expiresAtUtc: invitation.expiresAtUtc,
        createdAtUtc: invitation.createdAtUtc,
      },
      invitePath: invitation.invitePath,
      token: invitation.token,
      delivery: "manual",
      message: "Copia el enlace ahora: no se envía por correo y no se volverá a mostrar.",
    }, 201)
  } catch (error) {
    if (error instanceof OrcidInvitationError) {
      return apiError(error.message, INVITATION_ERROR_STATUS[error.code])
    }
    return apiError("No se pudo crear la invitación.", 503)
  }
}
