import { apiError, apiJson } from "@/lib/http";
import { collectCommunityModules } from "@/lib/community/modules-probe";
import { enforcePublicRateLimit } from "@/lib/rate-limit/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

/**
 * Registro legible por máquina de los módulos comunitarios.
 *
 * Reporta el estado declarado y el verificado. El verificado nunca supera al
 * declarado: si falta un archivo o una prueba, la etiqueta baja. No expone
 * errores internos ni credenciales.
 */
export async function GET(request: Request) {
  const limited = await enforcePublicRateLimit(request, {
    scope: "community-modules",
    limit: 60,
    windowMs: 60_000,
  });
  if (limited) return limited;

  try {
    const modules = await collectCommunityModules();
    return apiJson({ success: true, data: modules });
  } catch {
    return apiError("El registro de módulos comunitarios no está disponible.", 503);
  }
}
