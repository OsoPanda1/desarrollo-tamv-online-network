import { isReceiptShape, verifyReceipt } from "@/lib/msr/v2/index.ts";
import type { MsrKeyManifest } from "@/lib/msr/v2/crypto.ts";
import type { MerkleProof, MsrCheckpoint } from "@/lib/msr/v2/index.ts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const MAX_BODY_BYTES = 256 * 1024;
const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
  "Pragma": "no-cache",
  "X-Content-Type-Options": "nosniff",
};

function problem(status: number, code: string, detail: string) {
  return Response.json(
    { type: "about:blank", title: code, status, detail, code },
    { status, headers: NO_STORE_HEADERS },
  );
}

/**
 * Verifica un paquete autocontenido sin persistirlo ni confiar en claves
 * aportadas por el cliente. El resultado sólo prueba coherencia criptográfica
 * respecto del manifiesto suministrado; no equivale a una decisión de confianza
 * institucional. Para una verificación autoritativa debe fijarse un manifiesto
 * de claves confiables en el servidor.
 */
export async function POST(request: Request) {
  const contentType = request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase();
  if (contentType !== "application/json") {
    return problem(415, "UNSUPPORTED_MEDIA_TYPE", "Envía el paquete como application/json.");
  }

  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
    return problem(413, "PAYLOAD_TOO_LARGE", "El paquete supera el límite de 256 KiB.");
  }

  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return problem(400, "BODY_UNREADABLE", "No se pudo leer el cuerpo de la solicitud.");
  }
  if (new TextEncoder().encode(raw).byteLength > MAX_BODY_BYTES) {
    return problem(413, "PAYLOAD_TOO_LARGE", "El paquete supera el límite de 256 KiB.");
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return problem(400, "INVALID_JSON", "El cuerpo no contiene JSON válido.");
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return problem(400, "INVALID_BUNDLE", "Se esperaba un objeto con receipt y keys.");
  }

  const bundle = body as Record<string, unknown>;
  if (!isReceiptShape(bundle.receipt)) {
    return problem(422, "RECEIPT_SCHEMA_INVALID", "El recibo no cumple el esquema mínimo MSR-RECEIPT-V2.");
  }
  if (
    !bundle.keys ||
    typeof bundle.keys !== "object" ||
    Array.isArray(bundle.keys) ||
    !Array.isArray((bundle.keys as Record<string, unknown>).keys) ||
    ((bundle.keys as MsrKeyManifest).keys.length > 256)
  ) {
    return problem(422, "KEY_MANIFEST_INVALID", "Se requiere un manifiesto de claves con un máximo de 256 entradas.");
  }

  const expectedChainId = process.env.MSR_V2_EXPECTED_CHAIN_ID?.trim();
  const report = verifyReceipt(bundle.receipt, {
    keys: bundle.keys as MsrKeyManifest,
    now: new Date(),
    ...(bundle.proof && typeof bundle.proof === "object"
      ? { proof: bundle.proof as MerkleProof }
      : {}),
    ...(bundle.checkpoint && typeof bundle.checkpoint === "object"
      ? { checkpoint: bundle.checkpoint as MsrCheckpoint }
      : {}),
    ...(expectedChainId ? { acceptance: { expected_chain_id: expectedChainId } } : {}),
  });

  return Response.json(
    {
      verification: report,
      trust_model: "caller_supplied_key_manifest",
      authoritative_identity_verified: false,
      note: "La integridad criptográfica no demuestra la veracidad del contenido ni la identidad legal del emisor.",
    },
    { status: 200, headers: NO_STORE_HEADERS },
  );
}
