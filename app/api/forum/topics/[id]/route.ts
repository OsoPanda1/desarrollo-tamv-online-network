import { getRequestSession } from "@/lib/auth-helpers"
import { getVisibleTopic, isValidForumId, toPublicTopic } from "@/lib/forum/read"
import { apiError, apiJson } from "@/lib/http"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params
  if (!isValidForumId(id)) return apiError("Conversación no encontrada.", 404)

  try {
    const topic = await getVisibleTopic(id)
    if (!topic) return apiError("Conversación no encontrada.", 404)

    const session = await getRequestSession(request.headers)
    return apiJson({
      topic: toPublicTopic(topic),
      viewer: {
        authenticated: Boolean(session?.user),
        isAuthor: Boolean(session?.user && session.user.id === topic.userId),
      },
    })
  } catch (error) {
    console.error("Community forum topic read failed", error instanceof Error ? error.message : "unknown error")
    return apiError("La conversación no está disponible temporalmente.", 503)
  }
}
