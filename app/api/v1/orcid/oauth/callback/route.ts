import { cookies } from "next/headers"
import { getRequestSession } from "@/lib/auth-helpers"
import { apiError } from "@/lib/http"
import { loadOrcidConfig } from "@/lib/orcid/config"
import { ORCID_PKCE_COOKIE } from "@/lib/orcid/oauth"
import { completeOrcidLink, OrcidServiceError } from "@/lib/orcid/service"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

function redirect(request: Request, outcome: string) {
  let origin: string
  try {
    const configured = loadOrcidConfig(process.env)
    origin = configured.ok ? new URL(configured.config.redirectUri).origin : new URL(request.url).origin
  } catch {
    origin = new URL(request.url).origin
  }
  const destination = new URL("/portal/perfil", origin)
  destination.searchParams.set("orcid", outcome)
  return new Response(null, {
    status: 303,
    headers: { Location: destination.toString(), "Cache-Control": "no-store" },
  })
}

export async function GET(request: Request) {
  const cookieStore = await cookies()
  const codeVerifier = cookieStore.get(ORCID_PKCE_COOKIE)?.value ?? ""
  cookieStore.delete(ORCID_PKCE_COOKIE)

  const url = new URL(request.url)
  const state = url.searchParams.get("state") ?? ""
  const code = url.searchParams.get("code") ?? ""
  const oauthError = url.searchParams.get("error")
  if (oauthError) return redirect(request, "cancelled")
  if (!state || !code) return apiError("Respuesta de ORCID incompleta.", 400)

  const session = await getRequestSession(request.headers)
  if (!session?.user) return apiError("Se requiere la misma sesión que inició el vínculo con ORCID.", 401)

  try {
    await completeOrcidLink({
      userId: session.user.id,
      state,
      codeVerifier,
      code,
    })
    return redirect(request, "linked")
  } catch (error) {
    if (error instanceof OrcidServiceError) {
      if (error.code === "orcid_already_linked") return redirect(request, "conflict")
      if (error.code === "orcid_not_configured" || error.code === "orcid_storage_not_configured") {
        return redirect(request, "unavailable")
      }
    }
    return redirect(request, "failed")
  }
}
