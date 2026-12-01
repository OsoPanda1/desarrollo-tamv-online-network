/**
 * Claves, firmas y conjuntos de firmas de MSR v2.
 *
 * Sólo Ed25519 está implementado. ML-DSA y SLH-DSA se reconocen como
 * algoritmos declarados pero el verificador los rechaza: no hay dependencia
 * criptográfica poscuántica en este repositorio. Esa carencia se publica.
 */
import { createPrivateKey, createPublicKey, sign, verify, type KeyObject } from "node:crypto";

import { signableBytes } from "./canonical.ts";

export const SUPPORTED_SIGNATURE_SCHEMES = ["Ed25519"] as const;
export const DECLARED_UNSUPPORTED_SCHEMES = ["ML-DSA-65", "ML-DSA-87", "SLH-DSA-SHA2-128s"] as const;

export type KeyStatus = "active" | "revoked" | "expired" | "pending";
export type SignatureAcceptance =
  | "REQUIRE_ALL_ACTIVE_SIGNATURES"
  | "REQUIRE_QUORUM"
  | "REQUIRE_ANY_VALID";

export interface MsrKeyEntry {
  key_id: string;
  algorithm: string;
  public_key: string;
  status: KeyStatus;
  valid_from?: string;
  valid_until?: string;
  revoked_at?: string;
  custody_model?: string;
}

export interface MsrKeyManifest {
  keys: MsrKeyEntry[];
}

export interface MsrSignature {
  scheme: string;
  key_id: string;
  context: string;
  signature: string;
}

export interface SignatureCheck {
  key_id: string;
  scheme: string;
  ok: boolean;
  detail?: string;
  unsupported?: boolean;
}

export interface SignatureSetResult {
  ok: boolean;
  satisfied: number;
  checks: SignatureCheck[];
  failures: string[];
  warnings: string[];
}

export function isSupportedScheme(scheme: string): boolean {
  return (SUPPORTED_SIGNATURE_SCHEMES as readonly string[]).includes(scheme);
}

export function signWithKey(text: Buffer, privateKeyPem: string): string {
  const key: KeyObject = createPrivateKey(privateKeyPem);
  return sign(null, text, key).toString("base64url");
}

export function verifyWithKey(text: Buffer, signature: string, publicKeyPem: string): boolean {
  try {
    const key: KeyObject = createPublicKey(publicKeyPem);
    if (key.asymmetricKeyType !== "ed25519") return false;
    return verify(null, text, key, Buffer.from(signature, "base64url"));
  } catch {
    return false;
  }
}

export function signMsrValue(
  purpose: string,
  schema: string,
  value: unknown,
  privateKeyPem: string,
): string {
  return signWithKey(signableBytes(purpose, schema, value), privateKeyPem);
}

export function verifyMsrValue(
  purpose: string,
  schema: string,
  value: unknown,
  signature: string,
  publicKeyPem: string,
): boolean {
  return verifyWithKey(signableBytes(purpose, schema, value), signature, publicKeyPem);
}

export function findKey(manifest: MsrKeyManifest, keyId: string): MsrKeyEntry | null {
  return manifest.keys.find((key) => key.key_id === keyId) ?? null;
}

export type KeyEligibility = "active" | "revoked" | "expired" | "not_yet_valid" | "unknown";

export function keyEligibility(key: MsrKeyEntry | null, now: Date): KeyEligibility {
  if (!key) return "unknown";
  if (key.status === "revoked") return "revoked";
  if (key.status === "expired") return "expired";
  if (key.status === "pending") return "not_yet_valid";
  if (key.valid_from && Date.parse(key.valid_from) > now.getTime()) return "not_yet_valid";
  if (key.valid_until && Date.parse(key.valid_until) <= now.getTime()) return "expired";
  return "active";
}

export interface VerifySignatureSetOptions {
  purpose: string;
  schema: string;
  value: unknown;
  keys: MsrKeyManifest;
  now: Date;
  acceptance?: SignatureAcceptance;
  quorum?: number;
}

/**
 * Verifica un `signature_set`. Es fail-closed:
 *  - sin firmas no hay éxito;
 *  - una firma de algoritmo no soportado no cuenta;
 *  - una clave revocada, expirada o desconocida no cuenta;
 *  - la política de aceptación decide cuántas firmas válidas bastan.
 */
export function verifySignatureSet(
  signatures: MsrSignature[],
  options: VerifySignatureSetOptions,
): SignatureSetResult {
  const checks: SignatureCheck[] = [];
  const failures: string[] = [];
  const warnings: string[] = [];

  if (!Array.isArray(signatures) || signatures.length === 0) {
    return { ok: false, satisfied: 0, checks: [], failures: ["SIGNATURE_SET_EMPTY"], warnings: [] };
  }

  const accepted = new Set<string>();
  const acceptedKeys = new Set<string>();

  for (const signature of signatures) {
    const scheme = signature.scheme;
    const key = findKey(options.keys, signature.key_id);
    if (!isSupportedScheme(scheme)) {
      checks.push({
        key_id: signature.key_id,
        scheme,
        ok: false,
        unsupported: true,
        detail: `Algoritmo no implementado: ${scheme}.`,
      });
      failures.push(`UNSUPPORTED_SCHEME:${scheme}`);
      continue;
    }
    if (signature.context !== options.purpose) {
      checks.push({
        key_id: signature.key_id,
        scheme,
        ok: false,
        detail: `Contexto de firma inesperado: ${signature.context}.`,
      });
      failures.push(`SIGNATURE_CONTEXT_MISMATCH:${signature.key_id}`);
      continue;
    }
    const eligibility = keyEligibility(key, options.now);
    if (!key || eligibility !== "active") {
      checks.push({
        key_id: signature.key_id,
        scheme,
        ok: false,
        detail: `Clave ${eligibility}.`,
      });
      failures.push(
        eligibility === "revoked" ? `KEY_REVOKED:${signature.key_id}` : `KEY_NOT_ELIGIBLE:${signature.key_id}:${eligibility}`,
      );
      continue;
    }
    const ok = verifyMsrValue(
      options.purpose,
      options.schema,
      options.value,
      signature.signature,
      key.public_key,
    );
    checks.push({ key_id: signature.key_id, scheme, ok });
    if (ok) {
      accepted.add(signature.key_id);
      acceptedKeys.add(key.key_id);
    } else {
      failures.push(`INVALID_SIGNATURE:${signature.key_id}`);
    }
  }

  let satisfied = acceptedKeys.size;
  if (signatures.some((signature) => accepted.has(signature.key_id) === false && isSupportedScheme(signature.scheme))) {
    // Las firmas inválidas se informan, pero no invalidan por sí solas un
    // conjunto cuando la política acepta un subconjunto. Se conserva el detalle.
    satisfied = acceptedKeys.size;
  }

  const acceptance = options.acceptance ?? "REQUIRE_ALL_ACTIVE_SIGNATURES";
  const supported = signatures.filter((signature) => isSupportedScheme(signature.scheme));
  let ok = false;
  if (acceptance === "REQUIRE_ALL_ACTIVE_SIGNATURES") {
    // Un conjunto híbrido incompleto no se acepta: si se declara un algoritmo
    // que este verificador no implementa, la política "todas" no puede cumplirse.
    ok = satisfied > 0 && satisfied === signatures.length && supported.length === signatures.length;
  } else if (acceptance === "REQUIRE_ANY_VALID") {
    ok = satisfied >= 1;
  } else {
    const quorum = options.quorum ?? 2;
    ok = satisfied >= quorum;
    if (satisfied < quorum) failures.push(`QUORUM_NOT_MET:${satisfied}/${quorum}`);
  }

  if (supported.length < signatures.length) {
    warnings.push("El conjunto incluye algoritmos declarados pero no implementados.");
  }

  return { ok, satisfied, checks, failures: [...new Set(failures)], warnings };
}
