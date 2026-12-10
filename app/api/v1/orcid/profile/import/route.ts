import { getRequestSession } from "@/lib/auth-helpers"
import { apiError, apiJson, isSameOriginRequest } from "@/lib/http"
import { getOrcidConnectionView } from "@/lib/orcid/service"
import { loadOrcidConfig } from "@/lib/orcid/config"
import { fetchOrcidPublicRecord } from "@/lib/orcid/public-record"
import { toOrcidProfileSuggestions } from "@/lib/orcid/profile-import"
import { enforcePublicRateLimit } from "@/lib/rate-limit/server"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"
export const revalidate = 0

/**
 * Read-only preview of public ORCID data for the signed-in owner of an active
 * OAuth connection. Suggestions are not persisted: the researcher must review,
 * apply, and explicitly save them through the profile form.
 */
export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return apiError("Origen no autorizado.", 403)

  const limited = await enforcePublicRateLimit(request, {
    scope: "orcid-profile-import-preview",
    limit: 6,
    windowMs: 10 * 60 * 1000,
  })
  if (limited) return limited

  const session = await getRequestSession(request.headers)
  if (!session?.user) return apiError("Inicia sesión para importar sugerencias ORCID.", 401)

  try {
    const connection = await getOrcidConnectionView(session.user.id)
    if (!connection || connection.status !== "active") {
      return apiError("Vincula primero tu ORCID mediante OAuth; no se aceptan identificadores escritos manualmente para esta operación.", 409)
    }

    const config = loadOrcidConfig(process.env, { allowLoopbackRedirect: process.env.NODE_ENV === "development" })
    if (!config.ok) return apiError("La integración ORCID no está configurada correctamente.", 503)

    const result = await fetchOrcidPublicRecord(connection.orcid, { baseUrl: config.config.publicApiBaseUrl })
    if (!result.ok) {
      const message = result.reason === "invalid_orcid"
        ? "El identificador de la conexión ORCID no supera la validación."
        : result.reason === "invalid_response"
          ? "ORCID devolvió una respuesta pública que no se pudo interpretar."
          : "El registro público ORCID no está disponible en este momento."
      return apiError(message, result.reason === "invalid_orcid" ? 409 : 502)
    }

    return apiJson({
      suggestions: toOrcidProfileSuggestions(result.record),
      persisted: false,
      verificationStatusChanged: false,
      note: "Son sugerencias basadas en datos públicos. Revisa cada campo y guarda el perfil explícitamente; una afiliación importada no queda verificada por TAMV.",
    })
  } catch {
    return apiError("No se pudo preparar la importación pública de ORCID.", 503)
  }
}
