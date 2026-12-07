import { createHash, randomBytes } from "node:crypto"
import {
  createPkceChallenge,
  createPkceVerifier,
  isPkceChallenge,
  isPkceVerifier,
} from "../collaboration/pkce.ts"
import { isValidOrcid, normalizeOrcid } from "../identifiers.ts"
import type { OrcidOAuthConfig } from "./config.ts"

/**
 * Flujo OAuth 2.0 de ORCID con state de un solo uso y PKCE.
 *
 * ORCID no anuncia `code_challenge_methods_supported` en su documento de
 * descubrimiento. Enviamos igualmente los parámetros PKCE: si el servidor los
 * admite, el código queda ligado al verificador; si los ignora, el state sigue
 * ligado al verificador mediante `hashOrcidOAuthState` y el callback no puede
 * completarse sin la cookie HttpOnly del navegador que inició el flujo.
 */

export const ORCID_OAUTH_STATE_TTL_MS = 10 * 60 * 1000
export const ORCID_PKCE_COOKIE = "tamv_orcid_pkce"
export const ORCID_PKCE_METHOD = "S256"
export const ORCID_OAUTH_SCOPE = "/authenticate"

const STATE_PATTERN = /^[A-Za-z0-9_-]{43}$/u
const AUTHORIZATION_CODE_PATTERN = /^[A-Za-z0-9._~-]{4,512}$/u
const TOKEN_PATTERN = /^[A-Za-z0-9._~-]{8,4096}$/u
const SCOPE_PATTERN = /^[\x20-\x7e]{1,1000}$/u
const MAX_TOKEN_LIFETIME_SECONDS = 100 * 365 * 24 * 60 * 60

export interface OrcidOAuthAttempt {
  readonly state: string
  readonly codeVerifier: string
  readonly codeChallenge: string
  readonly stateHash: string
  readonly expiresAt: Date
}

export interface OrcidTokenSet {
  readonly accessToken: string
  readonly refreshToken: string | null
  readonly tokenType: "bearer"
  readonly scope: string
  readonly orcid: string
  readonly expiresIn: number
  readonly expiresAt: Date
}

type FetchImplementation = typeof fetch

export interface OrcidFetchOptions {
  readonly fetchImpl?: FetchImplementation
  readonly now?: number
}

export function isOrcidOAuthState(value: unknown): value is string {
  return typeof value === "string" && STATE_PATTERN.test(value)
}

export function isOrcidAuthorizationCode(value: unknown): value is string {
  return typeof value === "string" && AUTHORIZATION_CODE_PATTERN.test(value)
}

/**
 * Separa el dominio de ORCID del de GitHub: un state_hash de una integración no
 * puede reutilizarse en la otra aunque el state y el verificador coincidan.
 */
export function hashOrcidOAuthState(state: string, verifier: string): string {
  if (!isOrcidOAuthState(state) || !isPkceVerifier(verifier)) {
    throw new TypeError("orcid_oauth_state_invalid")
  }
  return createHash("sha256")
    .update("TAMV-ORCID-OAUTH-PKCE-V1\0", "utf8")
    .update(state, "ascii")
    .update(Buffer.from([0]))
    .update(verifier, "ascii")
    .digest("hex")
}

export function createOrcidOAuthAttempt(now = Date.now()): OrcidOAuthAttempt {
  const state = randomBytes(32).toString("base64url")
  const codeVerifier = createPkceVerifier()
  const codeChallenge = createPkceChallenge(codeVerifier)
  return {
    state,
    codeVerifier,
    codeChallenge,
    stateHash: hashOrcidOAuthState(state, codeVerifier),
    expiresAt: new Date(now + ORCID_OAUTH_STATE_TTL_MS),
  }
}

export function buildOrcidAuthorizationUrl(
  config: OrcidOAuthConfig,
  state: string,
  codeChallenge: string,
): string {
  if (!isOrcidOAuthState(state)) throw new TypeError("orcid_oauth_state_invalid")
  if (!isPkceChallenge(codeChallenge)) throw new TypeError("orcid_oauth_pkce_invalid")

  const url = new URL(config.authorizeUrl)
  url.searchParams.set("client_id", config.clientId)
  url.searchParams.set("response_type", "code")
  url.searchParams.set("scope", config.scopes.join(" "))
  url.searchParams.set("redirect_uri", config.redirectUri)
  url.searchParams.set("state", state)
  url.searchParams.set("code_challenge", codeChallenge)
  url.searchParams.set("code_challenge_method", ORCID_PKCE_METHOD)
  return url.toString()
}

export function orcidTokenExpiry(expiresIn: number, now = Date.now()): Date {
  if (!Number.isSafeInteger(expiresIn) || expiresIn <= 0 || expiresIn > MAX_TOKEN_LIFETIME_SECONDS) {
    throw new TypeError("orcid_token_expiry_invalid")
  }
  return new Date(now + expiresIn * 1000)
}

function readExpiresIn(value: unknown): number {
  if (typeof value === "number" && Number.isSafeInteger(value)) return value
  if (typeof value === "string" && /^\d{1,10}$/u.test(value)) return Number(value)
  throw new TypeError("orcid_oauth_exchange_failed")
}

function readOptionalRefreshToken(value: unknown): string | null {
  if (value === undefined || value === null) return null
  if (typeof value !== "string" || !TOKEN_PATTERN.test(value)) {
    throw new TypeError("orcid_oauth_exchange_failed")
  }
  return value
}

/**
 * Valida la respuesta del token endpoint antes de que cualquier capa la guarde
 * o la registre. El nombre público de ORCID no se conserva: solo el iD y los
 * tokens necesarios para el vínculo.
 */
export function parseOrcidTokenResponse(payload: unknown, now = Date.now()): OrcidTokenSet {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new TypeError("orcid_oauth_exchange_failed")
  }
  const record = payload as Record<string, unknown>
  if (record.error !== undefined && record.error !== null && record.error !== "") {
    throw new TypeError("orcid_oauth_exchange_failed")
  }

  const accessToken = record.access_token
  if (typeof accessToken !== "string" || !TOKEN_PATTERN.test(accessToken)) {
    throw new TypeError("orcid_oauth_exchange_failed")
  }
  const tokenType = record.token_type
  if (typeof tokenType !== "string" || tokenType.length > 32 || tokenType.toLowerCase() !== "bearer") {
    throw new TypeError("orcid_oauth_exchange_failed")
  }
  const scope = record.scope
  if (typeof scope !== "string" || !scope.trim() || !SCOPE_PATTERN.test(scope.trim())) {
    throw new TypeError("orcid_oauth_exchange_failed")
  }
  const orcid = normalizeOrcid(typeof record.orcid === "string" ? record.orcid : "")
  if (!isValidOrcid(orcid)) throw new TypeError("orcid_oauth_exchange_failed")

  const expiresIn = readExpiresIn(record.expires_in)
  let expiresAt: Date
  try {
    expiresAt = orcidTokenExpiry(expiresIn, now)
  } catch {
    throw new TypeError("orcid_oauth_exchange_failed")
  }
  return {
    accessToken,
    refreshToken: readOptionalRefreshToken(record.refresh_token),
    tokenType: "bearer",
    scope: scope.trim().replace(/\s+/gu, " "),
    orcid,
    expiresIn,
    expiresAt,
  }
}

export async function exchangeOrcidCode(
  config: OrcidOAuthConfig,
  code: string,
  codeVerifier: string,
  options: OrcidFetchOptions = {},
): Promise<OrcidTokenSet> {
  if (!isOrcidAuthorizationCode(code)) throw new TypeError("orcid_oauth_code_invalid")
  if (!isPkceVerifier(codeVerifier)) throw new TypeError("orcid_oauth_pkce_invalid")
  const fetchImpl = options.fetchImpl ?? fetch
  const now = options.now ?? Date.now()

  const body = new URLSearchParams({
    client_id: config.clientId,
    client_secret: config.clientSecret,
    grant_type: "authorization_code",
    code,
    redirect_uri: config.redirectUri,
    code_verifier: codeVerifier,
  })

  let response: Response
  try {
    response = await fetchImpl(config.tokenUrl, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: body.toString(),
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    })
  } catch {
    throw new TypeError("orcid_oauth_exchange_failed")
  }
  if (!response.ok) throw new TypeError("orcid_oauth_exchange_failed")

  let payload: unknown
  try {
    payload = await response.json()
  } catch {
    throw new TypeError("orcid_oauth_exchange_failed")
  }
  return parseOrcidTokenResponse(payload, now)
}

/**
 * Renueva un access token con el refresh token. ORCID puede omitir `orcid` en
 * la respuesta de refresco; en ese caso se usa el iD ya vinculado y se exige
 * que cualquier iD devuelto coincida con él para no cruzar identidades.
 */
export function parseOrcidRefreshResponse(
  payload: unknown,
  expectedOrcid: string,
  now = Date.now(),
): OrcidTokenSet {
  const expected = normalizeOrcid(expectedOrcid)
  if (!isValidOrcid(expected)) throw new TypeError("orcid_oauth_refresh_failed")
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new TypeError("orcid_oauth_refresh_failed")
  }
  const record = payload as Record<string, unknown>
  if (record.orcid !== undefined && record.orcid !== null && record.orcid !== "") {
    if (normalizeOrcid(typeof record.orcid === "string" ? record.orcid : "") !== expected) {
      throw new TypeError("orcid_oauth_refresh_failed")
    }
  }
  try {
    return parseOrcidTokenResponse({ ...record, orcid: expected }, now)
  } catch {
    throw new TypeError("orcid_oauth_refresh_failed")
  }
}

export async function refreshOrcidAccessToken(
  config: OrcidOAuthConfig,
  refreshToken: string,
  options: OrcidFetchOptions & { readonly expectedOrcid?: string } = {},
): Promise<OrcidTokenSet> {
  if (!TOKEN_PATTERN.test(refreshToken)) throw new TypeError("orcid_oauth_refresh_failed")
  const fetchImpl = options.fetchImpl ?? fetch
  const now = options.now ?? Date.now()

  const body = new URLSearchParams({
    client_id: config.clientId,
    client_secret: config.clientSecret,
    grant_type: "refresh_token",
    refresh_token: refreshToken,
  })

  let response: Response
  try {
    response = await fetchImpl(config.tokenUrl, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: body.toString(),
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    })
  } catch {
    throw new TypeError("orcid_oauth_refresh_failed")
  }
  if (!response.ok) throw new TypeError("orcid_oauth_refresh_failed")

  let payload: unknown
  try {
    payload = await response.json()
  } catch {
    throw new TypeError("orcid_oauth_refresh_failed")
  }
  if (!options.expectedOrcid) {
    try {
      return parseOrcidTokenResponse(payload, now)
    } catch {
      throw new TypeError("orcid_oauth_refresh_failed")
    }
  }
  return parseOrcidRefreshResponse(payload, options.expectedOrcid, now)
}

/**
 * Revoca un token en ORCID. Un fallo remoto se devuelve como `false` para que
 * el llamador pueda revocar igualmente en local y borrar el ciphertext.
 */
export async function revokeOrcidToken(
  config: OrcidOAuthConfig,
  token: string,
  options: Omit<OrcidFetchOptions, "now"> = {},
): Promise<boolean> {
  if (!TOKEN_PATTERN.test(token)) return false
  const fetchImpl = options.fetchImpl ?? fetch
  const body = new URLSearchParams({
    client_id: config.clientId,
    client_secret: config.clientSecret,
    token,
  })

  try {
    const response = await fetchImpl(config.revokeUrl, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: body.toString(),
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    })
    return response.ok
  } catch {
    return false
  }
}
