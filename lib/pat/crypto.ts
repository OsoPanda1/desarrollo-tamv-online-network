import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

export const PAT_ENVELOPE_VERSION = "TAMV-PAT-A256GCM-V1" as const;
export const PAT_KEY_BYTES = 32;
export const PAT_NONCE_BYTES = 12;
export const PAT_TAG_BYTES = 16;
export const PAT_OVERHEAD_BYTES = PAT_NONCE_BYTES + PAT_TAG_BYTES;

export type PatKeyResult =
  | { readonly ok: true; readonly key: Buffer }
  | { readonly ok: false; readonly reason: "not_configured" | "invalid_key" };

type Env = Readonly<Record<string, string | undefined>>;

function decodeBase64Url(value: string): Buffer | null {
  if (!/^[A-Za-z0-9_-]{43}$/u.test(value)) return null;
  try {
    const decoded = Buffer.from(value, "base64url");
    return decoded.length === PAT_KEY_BYTES && decoded.toString("base64url") === value ? decoded : null;
  } catch { return null; }
}
function decodeBase64(value: string): Buffer | null {
  if (!/^[A-Za-z0-9+/]{43}=$/u.test(value)) return null;
  try {
    const decoded = Buffer.from(value, "base64");
    return decoded.length === PAT_KEY_BYTES && decoded.toString("base64") === value ? decoded : null;
  } catch { return null; }
}

/** Parses a 32-byte AES key supplied as 64 hex, 43 base64url, or 44 base64 characters. */
export function parsePatStorageEncryptionKey(raw: string | undefined): Buffer | null {
  const value = raw?.trim() ?? "";
  if (/^[A-Fa-f0-9]{64}$/u.test(value)) return Buffer.from(value, "hex");
  return value.length === 43 ? decodeBase64Url(value) : value.length === 44 ? decodeBase64(value) : null;
}

export function loadPatStorageEncryptionKey(env: Env = process.env): PatKeyResult {
  const raw = env.PAT_STORAGE_ENCRYPTION_KEY;
  if (typeof raw !== "string" || raw.trim() === "") return { ok: false, reason: "not_configured" };
  const key = parsePatStorageEncryptionKey(raw);
  return key ? { ok: true, key } : { ok: false, reason: "invalid_key" };
}

function assertKey(key: Buffer): void {
  if (!Buffer.isBuffer(key) || key.length !== PAT_KEY_BYTES) throw new TypeError("PAT_ENCRYPTION_KEY_INVALID");
}
function aad(context: string): Buffer {
  if (typeof context !== "string" || context.trim() === "" || context.length > 1024 || context.includes("\0")) {
    throw new TypeError("PAT_ENCRYPTION_CONTEXT_INVALID");
  }
  return Buffer.from(PAT_ENVELOPE_VERSION + "\0" + context, "utf8");
}

/**
 * Authenticated encryption for bytes at rest.
 * Stored format: nonce(12) || tag(16) || ciphertext. AAD binds the ciphertext
 * to an exact record ID, type, dimensions and schema. Key material stays in
 * the server environment/secret manager; this module never generates or persists the key.
 */
export function encryptPatBytes(plaintext: Uint8Array, key: Buffer, context: string): Buffer {
  assertKey(key);
  if (!(plaintext instanceof Uint8Array) || plaintext.byteLength === 0) throw new TypeError("PAT_PLAINTEXT_EMPTY_OR_INVALID");
  const nonce = randomBytes(PAT_NONCE_BYTES);
  const cipher = createCipheriv("aes-256-gcm", key, nonce, { authTagLength: PAT_TAG_BYTES });
  cipher.setAAD(aad(context));
  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([nonce, tag, ciphertext]);
}

/** Returns null for tampered, truncated, wrong-context or wrong-key ciphertext. */
export function decryptPatBytes(envelope: Uint8Array, key: Buffer, context: string): Buffer | null {
  assertKey(key);
  if (!(envelope instanceof Uint8Array) || envelope.byteLength <= PAT_OVERHEAD_BYTES) return null;
  const bytes = Buffer.from(envelope);
  const nonce = bytes.subarray(0, PAT_NONCE_BYTES);
  const tag = bytes.subarray(PAT_NONCE_BYTES, PAT_OVERHEAD_BYTES);
  const ciphertext = bytes.subarray(PAT_OVERHEAD_BYTES);
  try {
    const decipher = createDecipheriv("aes-256-gcm", key, nonce, { authTagLength: PAT_TAG_BYTES });
    decipher.setAAD(aad(context));
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  } catch { return null; }
}

export function encryptPatText(text: string, key: Buffer, context: string): Buffer {
  if (typeof text !== "string" || text.length === 0) throw new TypeError("PAT_TEXT_EMPTY_OR_INVALID");
  return encryptPatBytes(Buffer.from(text, "utf8"), key, context);
}
export function decryptPatText(envelope: Uint8Array, key: Buffer, context: string): string | null {
  const bytes = decryptPatBytes(envelope, key, context);
  if (!bytes) return null;
  const text = bytes.toString("utf8");
  // Buffer's UTF-8 decoder replaces malformed sequences. Reject non-round-tripping encodings.
  return Buffer.from(text, "utf8").equals(bytes) && text.length > 0 ? text : null;
}
