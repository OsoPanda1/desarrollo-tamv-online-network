/**
 * API HTTP interna del ledger híbrido de evidencia TTS.
 *
 * Se monta en `/api/v1/tts-ledger/*`. Es fail-closed: sin token configurado
 * responde 503; sin autorización 401. No firma, no custodia claves y no
 * persiste nada: valida registros, verifica cadenas exportadas y comprueba
 * pruebas de inclusión.
 *
 * Los endpoints no anclan evidencia nueva en producción. El anclaje con
 * firmas vive en el módulo Python (`tamv-msr/tts/`), que también es local.
 */
import { authorizeEvolutionApi } from "../governance/evolution-api-auth.ts";
import {
  Chain,
  PolicyState,
  SCHEMA,
  blockInclusionProof,
  toPayload,
  verifyInclusionProof,
} from "./index.ts";

type Env = Readonly<Record<string, string | undefined>>;

const MAX_BODY_BYTES = 1_048_576;
const BASE_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
  "X-Content-Type-Options": "nosniff",
};

export interface TtsLedgerApiOptions {
  env?: Env;
}

function json(status: number, body: Record<string, unknown>): Response {
  return Response.json(body, { status, headers: BASE_HEADERS });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function error(status: number, code: string, detail?: string): Response {
  return json(status, { success: false, error: code, ...(detail ? { detail } : {}) });
}

async function readBody(
  request: Request,
): Promise<{ ok: true; value: unknown } | { ok: false; response: Response }> {
  const type = request.headers.get("content-type")?.split(";", 1)[0]?.trim().toLowerCase();
  if (type !== "application/json") return { ok: false, response: error(415, "UNSUPPORTED_MEDIA_TYPE") };
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (Number.isFinite(declared) && declared > MAX_BODY_BYTES) {
    return { ok: false, response: error(413, "REQUEST_TOO_LARGE") };
  }
  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return { ok: false, response: error(400, "REQUEST_BODY_UNREADABLE") };
  }
  if (new TextEncoder().encode(raw).byteLength > MAX_BODY_BYTES) {
    return { ok: false, response: error(413, "REQUEST_TOO_LARGE") };
  }
  try {
    return { ok: true, value: JSON.parse(raw) as unknown };
  } catch {
    return { ok: false, response: error(400, "INVALID_JSON") };
  }
}

export function ttsLedgerManifest() {
  return {
    name: "TTS-HYBRID-LEDGER",
    version: "0.2.0",
    schema: SCHEMA,
    mode: "verify-only",
    capabilities: [
      "Canonicalizar y validar registros de evidencia (ALLOW/DENY) sin texto en claro.",
      "Verificar una cadena exportada de dos ramas, sus firmas Ed25519 y su umbral.",
      "Generar y verificar pruebas de inclusión Merkle sobre un bloque.",
    ],
    endpoints: [
      "GET manifest",
      "POST validate",
      "POST verify",
      "POST prove",
      "POST verify-proof",
    ],
    policy: new PolicyState().toDict(),
    limits: [
      "No ancla evidencia nueva: el anclaje firmado se ejecuta en el módulo Python local.",
      "No persiste cadenas ni pruebas; cada petición es sin estado.",
      "No hay consenso distribuido, bifurcaciones, rotación de claves, HSM, anclaje externo ni auditoría externa.",
      "La prueba Merkle demuestra inclusión, no verdad, licitud ni autorización.",
      "Una firma demuestra posesión de clave, no identidad legal ni custodia.",
      "El token de acceso es el token interno compartido; no hay cuentas ni roles por operación.",
    ],
  };
}

function chainReport(chain: Chain) {
  return {
    valid: true,
    schema: SCHEMA,
    blocks: chain.blocks.length,
    records: chain.blocks.reduce((total, block) => total + block.payload.length, 0),
    threshold: chain.threshold,
    validators: chain.validators.size,
    head: chain.head(),
  };
}

export async function handleTtsLedgerRequest(
  request: Request,
  path: string[],
  options: TtsLedgerApiOptions = {},
): Promise<Response> {
  const env = options.env ?? process.env;
  const auth = authorizeEvolutionApi(request.headers.get("authorization"), env.TAMV_INTERNAL_API_TOKEN);
  if (!auth.ok) {
    return error(
      auth.reason === "not_configured" ? 503 : 401,
      auth.reason === "not_configured" ? "TTS_LEDGER_NOT_CONFIGURED" : "UNAUTHORIZED",
    );
  }

  const method = request.method.toUpperCase();
  const route = path.join("/");

  try {
    if (method === "GET" && route === "manifest") {
      return json(200, { success: true, data: ttsLedgerManifest() });
    }

    if (method === "POST" && route === "validate") {
      const body = await readBody(request);
      if (!body.ok) return body.response;
      if (!isRecord(body.value) || !isRecord(body.value.record)) {
        return error(422, "INVALID_RECORD");
      }
      try {
        const record = body.value.record;
        const payload = toPayload(record);
        return json(200, {
          success: true,
          data: {
            payload,
            bytes: Buffer.byteLength(payload, "utf8"),
            discardedFields: ["text", "transcript", "audio"].filter((key) => key in record),
          },
        });
      } catch (cause) {
        return error(422, "INVALID_RECORD", cause instanceof Error ? cause.message : undefined);
      }
    }

    if (method === "POST" && route === "verify") {
      const body = await readBody(request);
      if (!body.ok) return body.response;
      if (!isRecord(body.value) || !isRecord(body.value.bundle)) {
        return error(422, "INVALID_BUNDLE");
      }
      try {
        const chain = Chain.fromExport(body.value.bundle);
        return json(200, { success: true, data: chainReport(chain) });
      } catch (cause) {
        return error(422, "INVALID_BUNDLE", cause instanceof Error ? cause.message : undefined);
      }
    }

    if (method === "POST" && route === "prove") {
      const body = await readBody(request);
      if (!body.ok) return body.response;
      if (
        !isRecord(body.value) ||
        !isRecord(body.value.bundle) ||
        !Number.isInteger(body.value.block) ||
        !Number.isInteger(body.value.item)
      ) {
        return error(422, "INVALID_PROOF_REQUEST");
      }
      try {
        const chain = Chain.fromExport(body.value.bundle);
        const blockIndex = body.value.block as number;
        const itemIndex = body.value.item as number;
        if (blockIndex < 0 || blockIndex >= chain.blocks.length) {
          return error(422, "INVALID_PROOF_REQUEST", "bloque fuera de rango");
        }
        const block = chain.blocks[blockIndex];
        const proof = blockInclusionProof(block, itemIndex);
        return json(200, {
          success: true,
          data: { proof, valid: verifyInclusionProof(proof) },
        });
      } catch (cause) {
        return error(422, "INVALID_PROOF_REQUEST", cause instanceof Error ? cause.message : undefined);
      }
    }

    if (method === "POST" && route === "verify-proof") {
      const body = await readBody(request);
      if (!body.ok) return body.response;
      if (!isRecord(body.value) || !isRecord(body.value.proof)) {
        return error(422, "INVALID_PROOF");
      }
      return json(200, {
        success: true,
        data: { valid: verifyInclusionProof(body.value.proof) },
      });
    }

    return error(404, "TTS_LEDGER_ROUTE_NOT_FOUND");
  } catch {
    return error(500, "TTS_LEDGER_INTERNAL_ERROR");
  }
}
