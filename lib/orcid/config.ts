/**
 * Configuración de la integración ORCID.
 *
 * Las credenciales ORCID son secretos de servidor: se leen del entorno y nunca
 * se registran, serializan ni devuelven en respuestas. Este módulo no realiza
 * llamadas de red; valida la forma de la configuración para que la capa que la
 * use falle cerrada antes de construir una URL o canjear un código.
 *
 * Los valores reales deben vivir en el entorno de ejecución o en `.env.local`
 * (ignorado por git). No se copian a `.env.example`, a la memoria operativa ni
 * a la documentación versionada.
 *
 * `ORCID_ENV` selecciona sandbox o producción. El valor por omisión es
 * `production` para no cambiar el comportamiento de instalaciones existentes.
 * La integración de escritura (obras y afiliaciones) solo se habilita cuando
 * los alcances incluyen los permisos correspondientes y la aplicación ORCID los
 * haya concedido; pedirlos sin aprobación hace fallar la autorización.
 */

export type OrcidEnvironment = "sandbox" | "production";

export type OrcidConfigReason = "not_configured" | "invalid_config";

export interface OrcidOAuthConfig {
  readonly environment: OrcidEnvironment;
  readonly clientId: string;
  readonly clientSecret: string;
  readonly redirectUri: string;
  readonly authorizeUrl: string;
  readonly tokenUrl: string;
  readonly revokeUrl: string;
  readonly publicApiBaseUrl: string;
  readonly memberApiBaseUrl: string;
  readonly scopes: readonly string[];
}

export type OrcidConfigResult =
  | { readonly ok: true; readonly config: OrcidOAuthConfig }
  | { readonly ok: false; readonly reason: OrcidConfigReason; readonly detail: string };

export interface OrcidConfigStatus {
  readonly configured: boolean;
  readonly environment: OrcidEnvironment | null;
  readonly writeEnabled: boolean;
  readonly reason: OrcidConfigReason | null;
}

type Env = Readonly<Record<string, string | undefined>>;

const PRODUCTION_OAUTH_BASE = "https://orcid.org";
const SANDBOX_OAUTH_BASE = "https://sandbox.orcid.org";
const PRODUCTION_API_BASE = "https://api.orcid.org/v3.0";
const SANDBOX_API_BASE = "https://api.sandbox.orcid.org/v3.0";
const PRODUCTION_PUBLIC_API_BASE = "https://pub.orcid.org/v3.0";
const SANDBOX_PUBLIC_API_BASE = "https://pub.sandbox.orcid.org/v3.0";
const DEFAULT_SCOPES = ["/authenticate"] as const;
/** Scopes ORCID que TAMV sabe usar. Cualquier otro se rechaza. */
export const ALLOWED_SCOPES = new Set([
  "/authenticate",
  "/read-limited",
  "/activities/update",
  "/person/update",
]);
export const WRITE_SCOPE = "/activities/update";
const OAUTH_ENDPOINT_PATHS = new Set(["/oauth/authorize", "/oauth/token", "/oauth/revoke"]);
const CLIENT_ID_PATTERN = /^APP-[A-Z0-9]{16}$/u;
const SECRET_MIN_LENGTH = 20;
const SECRET_MAX_LENGTH = 256;

function hasControlCharacters(value: string): boolean {
  return /[\u0000-\u001f\u007f]/u.test(value);
}

function normalizeRedirectUri(raw: string, allowLoopback: boolean): string | null {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.username || url.password || url.hash) return null;
  // A redirect URI is an exact callback, not an authorization request. Reject
  // query strings and the OAuth endpoints themselves to catch pasted
  // authorization URLs before they reach the token exchange.
  if (url.search || OAUTH_ENDPOINT_PATHS.has(url.pathname)) return null;
  if (url.protocol === "https:") return url.toString();
  if (!allowLoopback || url.protocol !== "http:") return null;
  if (url.hostname !== "localhost" && url.hostname !== "127.0.0.1" && url.hostname !== "[::1]") return null;
  return url.toString();
}

function readEnvironment(value: string | undefined): OrcidEnvironment | null {
  const normalized = (value ?? "").trim().toLowerCase();
  if (!normalized) return "production";
  return normalized === "sandbox" || normalized === "production" ? normalized : null;
}

/**
 * Lee y normaliza `ORCID_SCOPES` (separado por espacios). Debe incluir
 * `/authenticate` porque todo el flujo empieza por identificar al titular.
 */
export function parseOrcidScopes(raw: string | undefined): readonly string[] | null {
  const value = (raw ?? "").trim();
  if (!value) return DEFAULT_SCOPES;
  const scopes = [...new Set(value.split(/\s+/u))];
  if (scopes.length === 0 || scopes.length > 8) return null;
  for (const scope of scopes) {
    if (!/^\/[a-z-]+(?:\/[a-z-]+)?$/u.test(scope) || !ALLOWED_SCOPES.has(scope)) return null;
  }
  if (!scopes.includes("/authenticate")) return null;
  return scopes;
}

export function loadOrcidConfig(
  env: Env,
  options: { readonly allowLoopbackRedirect?: boolean } = {},
): OrcidConfigResult {
  const clientId = env.ORCID_CLIENT_ID?.trim() ?? "";
  const clientSecret = env.ORCID_CLIENT_SECRET?.trim() ?? "";
  const redirectUriRaw = env.ORCID_REDIRECT_URI?.trim() ?? "";
  const provided = [clientId, clientSecret, redirectUriRaw].filter((value) => value !== "").length;

  if (provided === 0) {
    return {
      ok: false,
      reason: "not_configured",
      detail: "La integración ORCID no está configurada.",
    };
  }
  if (provided < 3) {
    return {
      ok: false,
      reason: "invalid_config",
      detail: "ORCID_CLIENT_ID, ORCID_CLIENT_SECRET y ORCID_REDIRECT_URI deben configurarse juntas.",
    };
  }
  if (!CLIENT_ID_PATTERN.test(clientId)) {
    return {
      ok: false,
      reason: "invalid_config",
      detail: "ORCID_CLIENT_ID debe tener el formato APP- seguido de 16 caracteres alfanuméricos en mayúsculas.",
    };
  }
  if (
    clientSecret.length < SECRET_MIN_LENGTH
    || clientSecret.length > SECRET_MAX_LENGTH
    || /\s/u.test(clientSecret)
    || hasControlCharacters(clientSecret)
  ) {
    return {
      ok: false,
      reason: "invalid_config",
      detail: "ORCID_CLIENT_SECRET no tiene una forma válida.",
    };
  }

  const environment = readEnvironment(env.ORCID_ENV);
  if (!environment) {
    return {
      ok: false,
      reason: "invalid_config",
      detail: "ORCID_ENV debe ser 'sandbox' o 'production'.",
    };
  }

  const scopes = parseOrcidScopes(env.ORCID_SCOPES);
  if (!scopes) {
    return {
      ok: false,
      reason: "invalid_config",
      detail: "ORCID_SCOPES debe incluir /authenticate y solo alcances admitidos por esta integración.",
    };
  }

  const allowLoopback = options.allowLoopbackRedirect === true;
  const redirectUri = normalizeRedirectUri(redirectUriRaw, allowLoopback);
  if (!redirectUri) {
    return {
      ok: false,
      reason: "invalid_config",
      detail: allowLoopback
        ? "ORCID_REDIRECT_URI debe ser una URL absoluta HTTPS, o HTTP solo en loopback, sin query, credenciales ni fragmento."
        : "ORCID_REDIRECT_URI debe ser una URL absoluta HTTPS sin query, credenciales, fragmento ni ruta de autorización.",
    };
  }

  const sandbox = environment === "sandbox";
  const oauthBase = sandbox ? SANDBOX_OAUTH_BASE : PRODUCTION_OAUTH_BASE;
  return {
    ok: true,
    config: {
      environment,
      clientId,
      clientSecret,
      redirectUri,
      authorizeUrl: `${oauthBase}/oauth/authorize`,
      tokenUrl: `${oauthBase}/oauth/token`,
      revokeUrl: `${oauthBase}/oauth/revoke`,
      publicApiBaseUrl: sandbox ? SANDBOX_PUBLIC_API_BASE : PRODUCTION_PUBLIC_API_BASE,
      memberApiBaseUrl: sandbox ? SANDBOX_API_BASE : PRODUCTION_API_BASE,
      scopes,
    },
  };
}

export function isOrcidConfigured(env: Env): boolean {
  return loadOrcidConfig(env).ok;
}

/** Estado apto para health checks: nunca incluye el identificador ni el secreto. */
export function orcidConfigStatus(env: Env): OrcidConfigStatus {
  const result = loadOrcidConfig(env);
  return result.ok
    ? {
        configured: true,
        environment: result.config.environment,
        writeEnabled: result.config.scopes.includes(WRITE_SCOPE),
        reason: null,
      }
    : { configured: false, environment: null, writeEnabled: false, reason: result.reason };
}
