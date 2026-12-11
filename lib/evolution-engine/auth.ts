// Autenticación del motor de evolución. Todas las comparaciones son en tiempo constante.
import { createHmac, timingSafeEqual } from "node:crypto";

const MIN_SECRET_LENGTH = 32;

export function isStrongSecret(secret: string | undefined): secret is string {
  return typeof secret === "string" && secret.length >= MIN_SECRET_LENGTH;
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a, "utf8");
  const right = Buffer.from(b, "utf8");
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

/** Verifica x-hub-signature-256 de GitHub (HMAC SHA-256 del cuerpo crudo). */
export function verifyGitHubSignature(
  rawBody: string,
  header: string | null,
  secret: string | undefined,
): boolean {
  if (!isStrongSecret(secret)) return false;
  if (!header || !header.startsWith("sha256=")) return false;
  const expected = `sha256=${createHmac("sha256", secret).update(rawBody, "utf8").digest("hex")}`;
  return safeEqual(expected, header);
}

/** Acepta Authorization: Bearer <secreto> para CRON_SECRET y para la clave admin. */
export function verifyBearer(header: string | null, secret: string | undefined): boolean {
  if (!isStrongSecret(secret)) return false;
  if (!header) return false;
  const match = /^Bearer (.+)$/u.exec(header);
  if (!match) return false;
  return safeEqual(match[1], secret);
}
