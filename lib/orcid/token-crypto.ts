import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto"

/**
 * Cifrado de tokens ORCID en reposo.
 *
 * Los tokens son credenciales de acceso al registro del usuario. Se guardan
 * cifrados con AES-256-GCM y un AAD que los ata al usuario y al ORCID concreto:
 * mover el ciphertext a otra fila no permite descifrarlo. Este módulo no lee
 * variables de entorno por sí mismo; recibe la clave ya cargada.
 */

export const ORCID_TOKEN_KEY_BYTES = 32
export const ORCID_TOKEN_ENVELOPE_VERSION = "v1"
const IV_BYTES = 12
const TAG_BYTES = 16
const ENVELOPE_PARTS = 4
const KEY_HEX_PATTERN = /^[a-f0-9]{64}$/iu
const BASE64URL_PATTERN = /^[A-Za-z0-9_-]+$/u
const TOKEN_MIN_LENGTH = 8
const TOKEN_MAX_LENGTH = 4096

export type OrcidTokenKeyReason = "not_configured" | "invalid_key"

export type OrcidTokenKeyResult =
  | { readonly ok: true; readonly key: Buffer }
  | { readonly ok: false; readonly reason: OrcidTokenKeyReason }

export interface OrcidTokenContext {
  readonly userId: string
  readonly orcid: string
}

function decodeBase64Url(value: string): Buffer | null {
  if (!value || !BASE64URL_PATTERN.test(value)) return null
  try {
    const decoded = Buffer.from(value, "base64url")
    return decoded.toString("base64url") === value ? decoded : null
  } catch {
    return null
  }
}

function decodeBase64(value: string): Buffer | null {
  try {
    const decoded = Buffer.from(value, "base64")
    return decoded.toString("base64").replace(/=+$/u, "") === value.replace(/=+$/u, "") ? decoded : null
  } catch {
    return null
  }
}

/**
 * Acepta una clave de 32 bytes en hexadecimal (64 caracteres), base64url (43
 * caracteres) o base64 estándar (44 caracteres con relleno). Cualquier otra
 * forma se rechaza sin incluir el valor en el error.
 */
export function parseOrcidTokenEncryptionKey(raw: string | undefined): Buffer | null {
  const value = raw?.trim() ?? ""
  if (!value) return null

  let decoded: Buffer | null = null
  if (KEY_HEX_PATTERN.test(value)) {
    decoded = Buffer.from(value, "hex")
  } else if (value.length === 43) {
    decoded = decodeBase64Url(value)
  } else if (value.length === 44) {
    decoded = decodeBase64(value)
  }

  return decoded && decoded.length === ORCID_TOKEN_KEY_BYTES ? decoded : null
}

export function loadOrcidTokenEncryptionKey(
  env: Readonly<Record<string, string | undefined>>,
): OrcidTokenKeyResult {
  const raw = env.ORCID_TOKEN_ENCRYPTION_KEY
  if (!raw?.trim()) return { ok: false, reason: "not_configured" }
  const key = parseOrcidTokenEncryptionKey(raw)
  return key ? { ok: true, key } : { ok: false, reason: "invalid_key" }
}

function assertKey(key: Buffer): void {
  if (!Buffer.isBuffer(key) || key.length !== ORCID_TOKEN_KEY_BYTES) {
    throw new TypeError("orcid_token_key_invalid")
  }
}

function assertContext(context: OrcidTokenContext): void {
  if (!/^[A-Za-z0-9._:@-]{1,128}$/u.test(context.userId ?? "")) {
    throw new TypeError("orcid_token_context_invalid")
  }
  if (!/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/u.test(context.orcid ?? "")) {
    throw new TypeError("orcid_token_context_invalid")
  }
}

function additionalData(context: OrcidTokenContext): Buffer {
  return Buffer.from(`TAMV-ORCID-TOKEN-V1\0${context.userId}\0${context.orcid}`, "utf8")
}

function assertTokenShape(token: string): void {
  if (
    typeof token !== "string"
    || token.length < TOKEN_MIN_LENGTH
    || token.length > TOKEN_MAX_LENGTH
    || /[\s\u0000-\u001f\u007f]/u.test(token)
  ) {
    throw new TypeError("orcid_token_invalid")
  }
}

export function isOrcidTokenEnvelope(value: unknown): boolean {
  if (typeof value !== "string") return false
  const parts = value.split(".")
  if (parts.length !== ENVELOPE_PARTS || parts[0] !== ORCID_TOKEN_ENVELOPE_VERSION) return false
  const iv = decodeBase64Url(parts[1] ?? "")
  const tag = decodeBase64Url(parts[2] ?? "")
  const ciphertext = decodeBase64Url(parts[3] ?? "")
  return Boolean(iv && iv.length === IV_BYTES && tag && tag.length === TAG_BYTES && ciphertext && ciphertext.length > 0)
}

export function encryptOrcidToken(token: string, key: Buffer, context: OrcidTokenContext): string {
  assertKey(key)
  assertContext(context)
  assertTokenShape(token)

  const iv = randomBytes(IV_BYTES)
  const cipher = createCipheriv("aes-256-gcm", key, iv)
  cipher.setAAD(additionalData(context))
  const ciphertext = Buffer.concat([cipher.update(token, "utf8"), cipher.final()])
  const tag = cipher.getAuthTag()
  return [
    ORCID_TOKEN_ENVELOPE_VERSION,
    iv.toString("base64url"),
    tag.toString("base64url"),
    ciphertext.toString("base64url"),
  ].join(".")
}

/**
 * Devuelve null ante un sobre malformado, manipulado o descifrado con otro AAD.
 * No lanza por datos no confiables: el llamador falla cerrado y no conserva el
 * token. Una clave mal formada sí es un error de programación y lanza.
 */
export function decryptOrcidToken(
  envelope: string,
  key: Buffer,
  context: OrcidTokenContext,
): string | null {
  assertKey(key)
  assertContext(context)
  if (!isOrcidTokenEnvelope(envelope)) return null

  const [, rawIv, rawTag, rawCiphertext] = envelope.split(".")
  const iv = decodeBase64Url(rawIv ?? "")
  const tag = decodeBase64Url(rawTag ?? "")
  const ciphertext = decodeBase64Url(rawCiphertext ?? "")
  if (!iv || iv.length !== IV_BYTES || !tag || tag.length !== TAG_BYTES || !ciphertext) return null

  try {
    const decipher = createDecipheriv("aes-256-gcm", key, iv)
    decipher.setAAD(additionalData(context))
    decipher.setAuthTag(tag)
    const plaintext = Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString("utf8")
    assertTokenShape(plaintext)
    return plaintext
  } catch {
    return null
  }
}
