import { apiError, apiJson } from "@/lib/http"
import { listPublicCommunityMembers } from "@/lib/community/membership-queries"
import { enforcePublicRateLimit } from "@/lib/rate-limit/server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

/**
 * Public directory of accepted community members who explicitly opted in.
 * Only the display name chosen in the application and a public research
 * profile are returned. Emails, private profiles and application bodies never
 * leave the server.
 */
export async function GET(request: Request) {
  const limited = await enforcePublicRateLimit(request, {
    scope: "community-members",
    limit: 60,
    windowMs: 60_000,
  })
  if (limited) return limited

  try {
    const members = await listPublicCommunityMembers(60)
    return apiJson({
      success: true,
      data: {
        members,
        summary: {
          total: members.length,
          members: members.filter((member) => member.track === "member").length,
          research: members.filter((member) => member.track === "research").length,
        },
      },
    })
  } catch {
    return apiError("El directorio de miembros no está disponible.", 503)
  }
}
