import { isReceiptShape, verifyReceipt } from "@/lib/msr/v2/index.ts";
import type { MsrKeyManifest } from "@/lib/msr/v2/crypto.ts";
import type { MerkleProof, MsrCheckpoint, MsrReceipt } from "@/lib/msr/v2/index.ts";
import { enforcePublicRateLimit } from "@/lib/rate-limit/server.ts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const MAX_BODY_BYTES = 256 * 1024;
const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
  Pragma: "no-cache",
  "X-Content-Type-Options": "nosniff",
};

type ReadBodyResult =
  | { kind: "ok"; text: string }
  | { kind: "too_large" }
  | { kind: "invalid_utf8" }
  | { kind: "read_error" };

async function readLimitedBody(request: Request): Promise<ReadBodyResult> {
  const declaredLength = request.headers.get("content-length");
  if (declaredLength && /^\d+$/u.test(declaredLength) && Number(declaredLength) > MAX_BODY_BYTES) {
    return { kind: "too_large" };
  }
  if (!request.body) return { kind: "ok", text: "" };

  let reader: ReadableStreamDefaultReader<Uint8Array>;
  try {
    reader = request.body.getReader();
  } catch {
    return { kind: "read_error" };
  }

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > MAX_BODY_BYTES) {
        try {
          await reader.cancel();
        } catch {
          // Preserve the bounded-body result if cancellation fails.
        }
        return { kind: "too_large" };
      }
      chunks.push(value);
    }
  } catch {
    return { kind: "read_error" };
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  try {
    return { kind: "ok", text: new TextDecoder("utf-8", { fatal: true }).decode(bytes) };
  } catch {
    return { kind: "invalid_utf8" };
  }
}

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
export async function POST(request: Request): Promise<Response> {
  const rateLimited = await enforcePublicRateLimit(request, {
    scope: "msr-v2-receipt-verify",
    limit: 30,
    windowMs: 10 * 60 * 1000,
  });
  if (rateLimited) return rateLimited;

  const contentType = request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase();
  if (contentType !== "application/json") {
    return problem(415, "UNSUPPORTED_MEDIA_TYPE", "Envía el paquete como application/json.");
  }

  const body = await readLimitedBody(request);
  if (body.kind === "too_large") {
    return problem(413, "PAYLOAD_TOO_LARGE", "El paquete supera el límite de 256 KiB.");
  }
  if (body.kind === "invalid_utf8") {
    return problem(400, "INVALID_UTF8", "El cuerpo no es UTF-8 válido.");
  }
  if (body.kind === "read_error") {
    return problem(400, "BODY_UNREADABLE", "No se pudo leer el cuerpo de la solicitud.");
  }

  let input: unknown;
  try {
    input = JSON.parse(body.text);
  } catch {
    return problem(400, "INVALID_JSON", "El cuerpo no contiene JSON válido.");
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return problem(400, "INVALID_BUNDLE", "Se esperaba un objeto con receipt y keys.");
  }

  const bundle = input as Record<string, unknown>;
  const receiptInput: unknown = bundle.receipt;
  if (!isReceiptShape(receiptInput)) {
    return problem(422, "RECEIPT_SCHEMA_INVALID", "El recibo no cumple el esquema mínimo MSR-RECEIPT-V2.");
  }
  if (
    !bundle.keys ||
    typeof bundle.keys !== "object" ||
    Array.isArray(bundle.keys) ||
    !Array.isArray((bundle.keys as Record<string, unknown>).keys) ||
    (bundle.keys as MsrKeyManifest).keys.length > 256
  ) {
    return problem(422, "KEY_MANIFEST_INVALID", "Se requiere un manifiesto de claves con un máximo de 256 entradas.");
  }

  const manifest = bundle.keys as MsrKeyManifest;
  const keyEntries: unknown[] = manifest.keys;
  const keyEntriesValid = keyEntries.every((entry) => {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) return false;
    const key = entry as Record<string, unknown>;
    const keyId = key.key_id;
    const algorithm = key.algorithm;
    const publicKey = key.public_key;
    const status = key.status;
    return typeof keyId === "string" &&
      keyId.trim().length > 0 &&
      typeof algorithm === "string" &&
      algorithm.trim().length > 0 &&
      typeof publicKey === "string" &&
      ["active", "revoked", "expired", "pending"].includes(String(status));
  });
  if (!keyEntriesValid) {
    return problem(422, "KEY_ENTRY_INVALID", "Una o más entradas del manifiesto no cumplen el esquema de clave.");
  }
  const keyIds = manifest.keys.map((entry) => entry.key_id);
  if (new Set(keyIds).size !== keyIds.length) {
    return problem(422, "KEY_ID_DUPLICATE", "El manifiesto no puede repetir key_id.");
  }

  const receipt: MsrReceipt = receiptInput;
  const signatures: unknown[] = receipt.signature_set;
  if (!Array.isArray(signatures) || signatures.length > 256) {
    return problem(422, "SIGNATURE_SET_INVALID", "El recibo debe contener un máximo de 256 firmas.");
  }
  if (!signatures.every((entry) =>
    Boolean(entry) &&
    typeof entry === "object" &&
    !Array.isArray(entry) &&
    typeof (entry as Record<string, unknown>).scheme === "string" &&
    typeof (entry as Record<string, unknown>).key_id === "string" &&
    typeof (entry as Record<string, unknown>).context === "string" &&
    typeof (entry as Record<string, unknown>).signature === "string"
  )) {
    return problem(422, "SIGNATURE_ENTRY_INVALID", "Una o más firmas no cumplen el esquema mínimo.");
  }

  const manifestById = new Map(keyEntries.map((entry) => {
    const key = entry as Record<string, unknown>;
    return [key.key_id as string, key];
  }));
  const signatureSchemeMismatch = signatures.some((entry) => {
    const signature = entry as Record<string, unknown>;
    const key = manifestById.get(signature.key_id as string);
    return !key || key.algorithm !== signature.scheme;
  });
  if (signatureSchemeMismatch) {
    return problem(422, "SIGNATURE_KEY_SCHEME_MISMATCH", "Cada firma debe corresponder a una clave del manifiesto con el mismo algoritmo declarado.");
  }

  for (const evidenceName of ["proof", "checkpoint"] as const) {
    if (Object.hasOwn(bundle, evidenceName)) {
      const evidence = bundle[evidenceName];
      if (!evidence || typeof evidence !== "object" || Array.isArray(evidence)) {
        return problem(422, "OPTIONAL_EVIDENCE_INVALID", `El campo ${evidenceName} debe ser un objeto cuando se proporciona.`);
      }
    }
  }

  const expectedChainId = process.env.MSR_V2_EXPECTED_CHAIN_ID?.trim();
  let report: ReturnType<typeof verifyReceipt>;
  try {
    report = verifyReceipt(receipt, {
      keys: manifest,
      now: new Date(),
      ...(bundle.proof && typeof bundle.proof === "object" && !Array.isArray(bundle.proof)
        ? { proof: bundle.proof as MerkleProof }
        : {}),
      ...(bundle.checkpoint && typeof bundle.checkpoint === "object" && !Array.isArray(bundle.checkpoint)
        ? { checkpoint: bundle.checkpoint as MsrCheckpoint }
        : {}),
      ...(expectedChainId ? { acceptance: { expected_chain_id: expectedChainId } } : {}),
    });
  } catch {
    return problem(422, "VERIFICATION_INPUT_INVALID", "La evidencia tiene una estructura que el verificador no puede procesar.");
  }

  const cryptographicallyValid = report.result === "VALID" || report.result === "VALID_WITH_WARNINGS";
  return Response.json(
    {
      valid: cryptographicallyValid,
      verification: report,
      trust_model: "caller_supplied_key_manifest",
      authoritative_identity_verified: false,
      note: "La integridad criptográfica no demuestra la veracidad del contenido ni la identidad legal del emisor.",
    },
    { status: cryptographicallyValid ? 200 : 422, headers: NO_STORE_HEADERS },
  );
}
