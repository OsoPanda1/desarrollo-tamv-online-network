import { getAppRole, getRequestSession } from "@/lib/auth-helpers";
import { removeForumReply } from "@/lib/forum/removal";
import { apiError, apiJson, isSameOriginRequest, readOptionalJsonBody, RequestBodyError } from "@/lib/http";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function DELETE(request: Request, context: { params: Promise<{ id: string; replyId: string }> }) {
  if (!isSameOriginRequest(request)) return apiError("Origen no autorizado.", 403);
  const session = await getRequestSession(request.headers);
  if (!session?.user) return apiError("Inicia sesión para eliminar una respuesta.", 401);

  const { id, replyId } = await context.params;
  if (!UUID_PATTERN.test(id) || !UUID_PATTERN.test(replyId)) return apiError("Respuesta no encontrada.", 404);

  let input: unknown;
  try {
    input = await readOptionalJsonBody(request);
  } catch (error) {
    return apiError(error instanceof RequestBodyError ? error.message : "Solicitud no válida.", 400);
  }

  // Ownership and the required reason are decided inside the removal transaction.
  const role = await getAppRole(session.user.id);
  const result = await removeForumReply({ id: session.user.id, role }, id, replyId, input);
  if (!result.ok) return apiError(result.error, result.status);
  return apiJson({ removed: true, id: replyId });
}
