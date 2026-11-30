import { requireCollaboratorRequest } from "@/lib/collaboration/access"
import { buildGithubAuthorizationUrl, createGithubLinkState, githubOAuthRedirectUri } from "@/lib/collaboration/github-oauth"
import { PKCE_COOKIE } from "@/lib/collaboration/pkce"
import { apiError, apiJson, isSameOriginRequest } from "@/lib/http"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return apiError("Origen no autorizado.", 403)
  const principal = await requireCollaboratorRequest(request.headers)
  if (!principal) return apiError("Se requiere una sesión autenticada.", 401)
  if (principal.collaborator.status !== "active") return apiError("La identidad no está activa.", 403)
  if (principal.collaborator.githubVerificationStatus === "verified") {
    return apiError("La identidad de GitHub ya está verificada.", 409)
  }
  try {
    const redirectUri = githubOAuthRedirectUri(request)
    const { state, codeChallenge, codeVerifier, expiresAt } = await createGithubLinkState(principal.user.id)
    const response = apiJson({
      authorizationUrl: buildGithubAuthorizationUrl(state, redirectUri, codeChallenge),
      expiresAtUtc: expiresAt.toISOString(),
    })
    response.cookies.set({
      name: PKCE_COOKIE,
      value: codeVerifier,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: Math.floor((expiresAt.getTime() - Date.now()) / 1000),
    })
    return response
  } catch {
    return apiError("GitHub OAuth no está configurado correctamente.", 503)
  }
}
