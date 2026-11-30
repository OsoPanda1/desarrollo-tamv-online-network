import { createHash, randomBytes, timingSafeEqual } from "node:crypto"

/**
 * Minimal PKCE S256 helpers using only Node's standard library. The verifier
 * is a high-entropy secret that must travel in an HttpOnly cookie, never in a
 * URL, response body or database column. The challenge is the only value sent
 * to the authorization server.
 */

export const PKCE_COOKIE = "tamv_oauth_pkce"
export const PKCE_METHOD = "S256"
const VERIFIER = /^[A-Za-z0-9_-]{43}$/
const CHALLENGE = /^[A-Za-z0-9_-]{43}$/

export function createPkceVerifier(): string {
  return randomBytes(32).toString("base64url")
}

export function isPkceVerifier(value: unknown): value is string {
  return typeof value === "string" && VERIFIER.test(value)
}

export function isPkceChallenge(value: unknown): value is string {
  return typeof value === "string" && CHALLENGE.test(value)
}

export function createPkceChallenge(verifier: string): string {
  if (!isPkceVerifier(verifier)) throw new TypeError("pkce_verifier_invalid")
  return createHash("sha256").update(verifier, "ascii").digest("base64url")
}

export function verifyPkceVerifier(verifier: unknown, challenge: unknown): boolean {
  if (!isPkceVerifier(verifier) || !isPkceChallenge(challenge)) return false
  const expected = createPkceChallenge(verifier)
  const left = Buffer.from(expected, "ascii")
  const right = Buffer.from(challenge, "ascii")
  return left.length === right.length && timingSafeEqual(left, right)
}

/**
 * Binds the one-time `state` to its verifier without changing the database
 * schema: the existing `state_hash` column stores a domain-separated hash of
 * both values. A caller cannot consume a state with a different verifier.
 */
export function hashLinkState(state: string, verifier: string): string {
  if (!/^[A-Za-z0-9_-]{43}$/.test(state) || !isPkceVerifier(verifier)) {
    throw new TypeError("github_oauth_pkce_invalid")
  }
  return createHash("sha256")
    .update("TAMV-GITHUB-OAUTH-PKCE-V1\0", "utf8")
    .update(state, "ascii")
    .update(Buffer.from([0]))
    .update(verifier, "ascii")
    .digest("hex")
}
