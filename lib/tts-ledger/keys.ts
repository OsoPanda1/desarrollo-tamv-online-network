/**
 * Claves y firmas Ed25519 del ledger híbrido TTS.
 *
 * Las semillas son de 32 bytes y las claves públicas son hex de 32 bytes, tal
 * como las serializa `cryptography` en Python. Esto permite vectores de
 * conformidad byte a byte entre ambas implementaciones.
 *
 * No hay custodia de claves, HSM, rotación ni revocación. Este módulo solo
 * demuestra posesión de una clave en el momento de firmar.
 */
import {
  createPrivateKey,
  createPublicKey,
  generateKeyPairSync,
  sign,
  verify,
  type KeyObject,
} from "node:crypto";

export const ED25519_SEED_BYTES = 32;
export const ED25519_PUBLIC_BYTES = 32;
export const ED25519_SIGNATURE_BYTES = 64;

const PKCS8_PREFIX = Buffer.from("302e020100300506032b657004220420", "hex");
const SPKI_PREFIX = Buffer.from("302a300506032b6570032100", "hex");
const HEX64 = /^[0-9a-f]{64}$/u;

export function privateKeyFromSeed(seed: string | Uint8Array): KeyObject {
  const bytes = typeof seed === "string" ? Buffer.from(seed, "hex") : Buffer.from(seed);
  if (bytes.byteLength !== ED25519_SEED_BYTES) {
    throw new Error("la semilla Ed25519 debe tener 32 bytes");
  }
  if (typeof seed === "string" && !/^[0-9a-f]{64}$/u.test(seed)) {
    throw new Error("la semilla Ed25519 debe ser hexadecimal en minúsculas");
  }
  return createPrivateKey({
    key: Buffer.concat([PKCS8_PREFIX, bytes]),
    format: "der",
    type: "pkcs8",
  });
}

export function publicKeyFromHex(hex: string): KeyObject {
  if (!HEX64.test(hex)) throw new Error("clave pública Ed25519 hexadecimal inválida");
  return createPublicKey({
    key: Buffer.concat([SPKI_PREFIX, Buffer.from(hex, "hex")]),
    format: "der",
    type: "spki",
  });
}

export function publicKeyHex(privateKey: KeyObject): string {
  const publicKey = createPublicKey(privateKey);
  const der = publicKey.export({ format: "der", type: "spki" }) as Buffer;
  return der.subarray(der.byteLength - ED25519_PUBLIC_BYTES).toString("hex");
}

export function signHex(message: Uint8Array, privateKey: KeyObject): string {
  return sign(null, Buffer.from(message), privateKey).toString("hex");
}

export function verifyHex(message: Uint8Array, signatureHex: string, publicKeyHexValue: string): boolean {
  try {
    if (!/^[0-9a-f]{128}$/u.test(signatureHex)) return false;
    if (!HEX64.test(publicKeyHexValue)) return false;
    return verify(
      null,
      Buffer.from(message),
      publicKeyFromHex(publicKeyHexValue),
      Buffer.from(signatureHex, "hex"),
    );
  } catch {
    return false;
  }
}

/** Genera una clave nueva; útil para demos locales, no para custodia real. */
export function generatePrivateKey(): { privateKey: KeyObject; publicKey: string; seed: string } {
  const { privateKey } = generateKeyPairSync("ed25519");
  const der = privateKey.export({ format: "der", type: "pkcs8" }) as Buffer;
  const seed = der.subarray(der.byteLength - ED25519_SEED_BYTES).toString("hex");
  return { privateKey, publicKey: publicKeyHex(privateKey), seed };
}

export { HEX64 };
