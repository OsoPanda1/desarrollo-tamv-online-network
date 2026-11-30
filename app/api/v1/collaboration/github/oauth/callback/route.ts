import { cookies } from "next/headers"
import { requireCollaboratorRequest } from "@/lib/collaboration/access"
import { consumeGithubLinkState, exchangeGithubCode, githubOAuthRedirectUri, linkGithubIdentity } from "@/lib/collaboration/github-oauth"
import { PKCE_COOKIE } from "@/lib/collaboration/pkce"
import { apiError } from "@/lib/http"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

function redirect(request: Request, outcome: string) {
  let origin: string
  try {
    origin = new URL(githubOAuthRedirectUri(request)).origin
  } catch {
    origin = new URL(request.url).origin
  }
  const destination = new URL("/portal/colaboracion", origin)
  destination.searchParams.set("github", outcome)
  return new Response(null, { status: 303, headers: { Location: destination.toString(), "Cache-Control": "no-store" } })
}

export async function GET(request: Request) {
  const cookieStore = await cookies()
  const codeVerifier = cookieStore.get(PKCE_COOKIE)?.value ?? ""
  cookieStore.delete(PKCE_COOKIE)

  const url = new URL(request.url)
  const state = url.searchParams.get("state") ?? ""
  const code = url.searchParams.get("code") ?? ""
  const oauthError = url.searchParams.get("error")
  if (oauthError) return redirect(request, "cancelled")
  if (!state || !code) return apiError("Respuesta de GitHub incompleta.", 400)

  const principal = await requireCollaboratorRequest(request.headers)
  if (!principal) return apiError("Se requiere la misma sesión que inició el vínculo.", 401)
  if (principal.collaborator.status !== "active") return apiError("La identidad no está activa.", 403)
  let stateRecord: Awaited<ReturnType<typeof consumeGithubLinkState>>
  try {
    stateRecord = await consumeGithubLinkState(state, codeVerifier)
  } catch {
    return apiError("No se pudo validar el estado de OAuth.", 503)
  }
  if (!stateRecord || stateRecord.userId !== principal.user.id) return apiError("El estado de OAuth no es válido, venció o ya fue utilizado.", 400)
  if (principal.collaborator.githubVerificationStatus === "verified") return apiError("La identidad de GitHub ya está verificada.", 409)

  try {
    const identity = await exchangeGithubCode(code, codeVerifier)
    await linkGithubIdentity(principal.user.id, identity)
    return redirect(request, "linked")
  } catch (error) {
    const message = error instanceof Error ? error.message : ""
    if (message === "github_identity_already_linked") return apiError("Esta cuenta de GitHub ya está vinculada a otra identidad TAMV.", 409)
    if (message === "github_oauth_not_configured") return apiError("GitHub OAuth no está configurado.", 503)
    return redirect(request, "failed")
  }
}
