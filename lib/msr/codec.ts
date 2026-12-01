/**
 * Códec canónico y criptografía del nodo MSR.
 *
 * Se usa Ed25519 nativo de Node. No se declara firma híbrida post-cuántica:
 * ML-DSA no está implementado en este nodo y el verificador lo rechaza si se
 * solicita. Esa limitación se publica, no se esconde.
 */
import {
  createHash,
  createPrivateKey,
  createPublicKey,
  generateKeyPairSync,
  sign,
  verify,
  type KeyObject,
} from "node:crypto";

export const GENESIS_HASH = "0".repeat(64);

export function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  const entries = Object.entries(value as Record<string, unknown>)
    .filter(([, item]) => item !== undefined)
    .sort(([left], [right]) => left.localeCompare(right));
  return `{${entries.map(([key, item]) => `${JSON.stringify(key)}:${canonicalJson(item)}`).join(",")}}`;
}

export function sha256Hex(value: string): string {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

export interface KeyMaterial {
  publicKeyPem: string;
  privateKeyPem: string;
}

export function generateKeyMaterial(): KeyMaterial {
  const { publicKey, privateKey } = generateKeyPairSync("ed25519");
  return {
    publicKeyPem: publicKey.export({ type: "spki", format: "pem" }).toString(),
    privateKeyPem: privateKey.export({ type: "pkcs8", format: "pem" }).toString(),
  };
}

export function didFromPublicKey(publicKeyPem: string): string {
  return `did:tamv:${sha256Hex(publicKeyPem).slice(0, 40)}`;
}

export function signCanonical(value: unknown, privateKeyPem: string): string {
  const key: KeyObject = createPrivateKey(privateKeyPem);
  return sign(null, Buffer.from(canonicalJson(value), "utf8"), key).toString("base64");
}

export function verifyCanonical(value: unknown, signature: string, publicKeyPem: string): boolean {
  try {
    const key: KeyObject = createPublicKey(publicKeyPem);
    return verify(null, Buffer.from(canonicalJson(value), "utf8"), key, Buffer.from(signature, "base64"));
  } catch {
    return false;
  }
}

export function isValidEd25519PublicKey(publicKeyPem: string): boolean {
  try {
    const key = createPublicKey(publicKeyPem);
    return key.asymmetricKeyType === "ed25519";
  } catch {
    return false;
  }
}
