import { apiError, apiJson } from "@/lib/http";
import { collectCommunityStatus } from "@/lib/community/probe";
import { enforcePublicRateLimit } from "@/lib/rate-limit/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

/**
 * Estado legible por máquina de los siete grupos comunitarios.
 *
 * No usa la API ComponentStatus de Kubernetes (deprecada en v1.19+). Adopta
 * sus nombres de condición y reporta `Unknown` cuando no hay sonda, en lugar
 * de inventar salud. No expone errores internos ni credenciales.
 */
export async function GET(request: Request) {
  const limited = await enforcePublicRateLimit(request, {
    scope: "community-status",
    limit: 60,
    windowMs: 60_000,
  });
  if (limited) return limited;

  try {
    const status = await collectCommunityStatus();
    return apiJson({ success: true, data: status });
  } catch {
    return apiError("El estado de la comunidad no está disponible.", 503);
  }
}
