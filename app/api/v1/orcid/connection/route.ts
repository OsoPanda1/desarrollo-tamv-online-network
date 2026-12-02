import { getRequestSession } from "@/lib/auth-helpers"
import { apiError, apiJson } from "@/lib/http"
import { getOrcidConnectionView } from "@/lib/orcid/service"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function GET(request: Request) {
  const session = await getRequestSession(request.headers)
  if (!session?.user) return apiError("Inicia sesión para consultar tu vínculo con ORCID.", 401)

  const connection = await getOrcidConnectionView(session.user.id)
  return apiJson({ connection })
}
