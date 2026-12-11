import { getPublicAttachment } from "@/lib/forum/attachments";
import { apiError } from "@/lib/http";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** Builds a Content-Disposition header that is safe for any filename (RFC 5987). */
function attachmentDisposition(filename: string): string {
  const ascii = filename.replace(/[^\x20-\x7e]/g, "_").replace(/["\\]/g, "_");
  return `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(filename)}`;
}

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!UUID_PATTERN.test(id)) return apiError("Archivo no encontrado.", 404);

  let file: Awaited<ReturnType<typeof getPublicAttachment>>;
  try {
    file = await getPublicAttachment(id);
  } catch (error) {
    console.error("Community forum attachment read failed", error instanceof Error ? error.message : "unknown error");
    return apiError("El archivo no está disponible temporalmente.", 503);
  }
  if (!file) return apiError("Archivo no encontrado.", 404);

  return new Response(new Uint8Array(file.content), {
    status: 200,
    headers: {
      "Content-Type": file.mimeType,
      "Content-Length": String(file.content.length),
      "Content-Disposition": attachmentDisposition(file.filename),
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=300",
      ETag: `"${file.sha256}"`,
    },
  });
}
