import {
  createLocalJWKSet,
  createRemoteJWKSet,
  decodeProtectedHeader,
  jwtVerify,
  type JWTPayload,
} from "jose";
import {
  TAMV_PASS_SUPPORTED_SCOPES,
  TAMV_PASS_TOKEN_TTL_SECONDS,
  isTamvPassRole,
  type TamvPassClaims,
  type TamvPassScope,
} from "./contract.ts";

const TOKEN_TYPE = "tamv-pass+jwt";
const TOKEN_PURPOSE = "tamv_pass";
const ALGORITHM = "RS256";
const MAX_TOKEN_BYTES = 8_192;
const MAX_LOCAL_KEYS = 16;
const ISSUER_KEYS = new Map<string, ReturnType<typeof createRemoteJWKSet>>();

type KeyResolver = ReturnType<typeof createRemoteJWKSet> | ReturnType<typeof createLocalJWKSet>;

function normalizeOrigin(value: string, label: string): string {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(label + " must be an absolute HTTP(S) origin.");
  }

  if (
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    (url.pathname !== "/" && url.pathname !== "")
  ) {
    throw new Error(label + " must be an origin without credentials, path, query, or fragment.");
  }

  const isLocalHttp =
    url.protocol === "http:" &&
    ["localhost", "127.0.0.1", "::1"].includes(url.hostname);
  if (url.protocol !== "https:" && !isLocalHttp) {
    throw new Error(label + " must use HTTPS outside local development.");
  }
  if (process.env.NODE_ENV === "production" && url.protocol !== "https:") {
    throw new Error(label + " must use HTTPS in production.");
  }
  return url.origin;
}

function getIssuer(): string {
  const raw = process.env.TAMV_PASS_ISSUER?.trim()
    || process.env.APP_URL?.trim()
    || process.env.BETTER_AUTH_URL?.trim();
  if (!raw) throw new Error("TAMV_PASS_ISSUER is not configured.");
  return normalizeOrigin(raw, "TAMV_PASS_ISSUER");
}

function getJwks(issuer: string): ReturnType<typeof createRemoteJWKSet> {
  const cached = ISSUER_KEYS.get(issuer);
  if (cached) return cached;

  const url = new URL("/.well-known/jwks.json", issuer);
  const resolver = createRemoteJWKSet(url, {
    timeoutDuration: 3_000,
    cooldownDuration: 1_000,
    cacheMaxAge: 60_000,
  });
  ISSUER_KEYS.set(issuer, resolver);
  return resolver;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Local JWKS mode: the caller supplies public verification keys only. Private
 * key material, signing capabilities and non-RSA keys are rejected so the
 * verifier cannot become an issuer or leak secrets through configuration.
 */
function getLocalJwks(value: unknown): ReturnType<typeof createLocalJWKSet> {
  if (!isRecord(value) || !Array.isArray(value.keys) || value.keys.length === 0) {
    throw new Error("TAMV_PASS_LOCAL_JWKS_JSON must contain a non-empty keys array.");
  }
  if (value.keys.length > MAX_LOCAL_KEYS) {
    throw new Error("TAMV_PASS_LOCAL_JWKS_JSON exceeds the key limit.");
  }
  const privateParameters = ["d", "p", "q", "dp", "dq", "qi", "oth"];
  for (const key of value.keys) {
    if (
      !isRecord(key) ||
      key.kty !== "RSA" ||
      typeof key.n !== "string" ||
      typeof key.e !== "string" ||
      privateParameters.some((parameter) => parameter in key)
    ) {
      throw new Error("Local JWKS entries must be public RSA verification keys only.");
    }
    if (
      (Array.isArray(key.key_ops) && key.key_ops.some((operation) => operation !== "verify")) ||
      (typeof key.key_ops === "string" && key.key_ops !== "verify")
    ) {
      throw new Error("Local JWKS entries may only permit verification.");
    }
    if (key.use !== undefined && key.use !== "sig") {
      throw new Error("Local JWKS entries may only be used for signatures.");
    }
  }
  return createLocalJWKSet(
    { keys: value.keys } as Parameters<typeof createLocalJWKSet>[0],
  );
}

export interface TamvPassConsumerOptions {
  /** Explicit trusted issuer origin. Never accept this from a request parameter. */
  issuer?: string;
  /** Public JWKS object. When present, no HTTP request is made. */
  localJwks?: unknown;
}

export interface VerifiedTamvPassIdentity {
  subject: string;
  scopes: TamvPassScope[];
  claims: TamvPassClaims;
}

/**
 * Consumer-side verifier. It never loads or requires the issuer's private key.
 * By default it fetches public keys from the configured trusted issuer; an
 * explicit `localJwks` switches it to an offline, fail-closed key source.
 * Never derive issuer or audience from an untrusted HTTP request parameter.
 */
export async function verifyTamvPassAccessToken(
  token: string,
  expectedAudience: string,
  options: TamvPassConsumerOptions = {},
): Promise<VerifiedTamvPassIdentity> {
  if (typeof token !== "string" || token.length === 0 || Buffer.byteLength(token, "utf8") > MAX_TOKEN_BYTES) {
    throw new Error("TAMV Pass token is missing or too large.");
  }
  if (!isRecord(options)) throw new Error("Invalid TAMV Pass verifier options.");

  const issuerOption: unknown = options.issuer;
  const issuer = typeof issuerOption === "string"
    ? normalizeOrigin(issuerOption, "issuer option")
    : getIssuer();
  if (typeof expectedAudience !== "string" || expectedAudience.length === 0) {
    throw new Error("Expected audience is missing.");
  }
  const audience = normalizeOrigin(expectedAudience, "expected audience");
  const untrustedHeader = decodeProtectedHeader(token);
  if (
    untrustedHeader.alg !== ALGORITHM ||
    untrustedHeader.typ !== TOKEN_TYPE ||
    typeof untrustedHeader.kid !== "string" ||
    untrustedHeader.kid.length === 0 ||
    untrustedHeader.kid.length > 64
  ) {
    throw new Error("Invalid TAMV Pass token header.");
  }

  const keyResolver: KeyResolver = options.localJwks !== undefined
    ? getLocalJwks(options.localJwks)
    : getJwks(issuer);

  const { payload, protectedHeader } = await jwtVerify(token, keyResolver, {
    algorithms: [ALGORITHM],
    issuer,
    audience,
    clockTolerance: 5,
    maxTokenAge: String(TAMV_PASS_TOKEN_TTL_SECONDS) + "s",
  });

  if (
    protectedHeader.alg !== ALGORITHM ||
    protectedHeader.typ !== TOKEN_TYPE ||
    payload.token_use !== TOKEN_PURPOSE ||
    payload.tamv_version !== 1 ||
    typeof payload.sub !== "string" ||
    payload.sub.length === 0 ||
    typeof payload.scope !== "string" ||
    typeof payload.jti !== "string" ||
    payload.jti.length === 0
  ) {
    throw new Error("TAMV Pass token claims are invalid.");
  }

  const rawScopes = payload.scope.split(" ").filter(Boolean);
  const scopes = [...new Set(rawScopes)];
  if (
    scopes.length === 0 ||
    scopes.length !== rawScopes.length ||
    scopes.some((scope) => !TAMV_PASS_SUPPORTED_SCOPES.includes(scope as TamvPassScope))
  ) {
    throw new Error("TAMV Pass token has unsupported or duplicated scopes.");
  }

  if (
    (scopes.includes("tamv:read") && !isTamvPassRole(payload.tamv_role)) ||
    (!scopes.includes("tamv:read") && payload.tamv_role !== undefined)
  ) {
    throw new Error("TAMV Pass token role claim is invalid.");
  }

  if (
    typeof payload.iat !== "number" ||
    typeof payload.exp !== "number" ||
    payload.exp <= payload.iat ||
    payload.exp - payload.iat > TAMV_PASS_TOKEN_TTL_SECONDS
  ) {
    throw new Error("TAMV Pass token lifetime is invalid.");
  }

  return {
    subject: payload.sub,
    scopes: scopes as TamvPassScope[],
    claims: payload as JWTPayload & TamvPassClaims,
  };
}
