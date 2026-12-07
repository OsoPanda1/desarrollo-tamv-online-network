/**
 * Cliente interno de LATIDO-G (sidecar en services/latido-g).
 *
 * Reglas:
 * - Fail-closed: sin LATIDO_G_URL o LATIDO_G_TOKEN (>= 32 caracteres) no hay llamadas.
 * - Solo http(s). Se exige https salvo en hosts internos de un solo segmento
 *   (nombres de servicio de Docker Compose), localhost o 127.0.0.1.
 * - Timeout corto, respuesta acotada en bytes y errores normalizados: nunca se
 *   reenvía el cuerpo ni la cabecera de autorización del upstream al cliente.
 */

export type LatidoEnv = Readonly<Record<string, string | undefined>>;

export type LatidoResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: number; code: string };

export interface LatidoToyRun {
  task: string;
  steps: number;
  seed: number;
  loss_initial: number;
  loss_final: number;
  state_sha256: string;
  replay_exact: boolean;
  auto_deploy: false;
}

export interface LatidoClientOptions {
  env?: LatidoEnv;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

export const LATIDO_TOY_MAX_STEPS = 500;
const MIN_TOKEN_LENGTH = 32;
const MAX_RESPONSE_BYTES = 65_536;
const DEFAULT_TIMEOUT_MS = 5_000;

export interface LatidoConfig {
  baseUrl: URL;
  token: string;
}

export function loadLatidoConfig(env: LatidoEnv): { ok: true; config: LatidoConfig } | { ok: false; code: string } {
  const rawUrl = env.LATIDO_G_URL?.trim();
  const token = env.LATIDO_G_TOKEN;
  if (!rawUrl || typeof token !== "string" || token.length < MIN_TOKEN_LENGTH) {
    return { ok: false, code: "LATIDO_G_NOT_CONFIGURED" };
  }
  let baseUrl: URL;
  try {
    baseUrl = new URL(rawUrl);
  } catch {
    return { ok: false, code: "LATIDO_G_NOT_CONFIGURED" };
  }
  if (baseUrl.protocol !== "http:" && baseUrl.protocol !== "https:") {
    return { ok: false, code: "LATIDO_G_NOT_CONFIGURED" };
  }
  const host = baseUrl.hostname;
  const internal = host === "localhost" || host === "127.0.0.1" || !host.includes(".");
  if (baseUrl.protocol === "http:" && !internal) {
    return { ok: false, code: "LATIDO_G_NOT_CONFIGURED" };
  }
  return { ok: true, config: { baseUrl, token } };
}

async function callUpstream<T>(
  options: LatidoClientOptions,
  method: "GET" | "POST",
  path: string,
  body?: unknown,
): Promise<LatidoResult<T>> {
  const loaded = loadLatidoConfig(options.env ?? process.env);
  if (!loaded.ok) return { ok: false, status: 503, code: loaded.code };

  const fetchImpl = options.fetchImpl ?? fetch;
  const url = new URL(path, loaded.config.baseUrl);
  const headers: Record<string, string> = {
    Accept: "application/json",
    Authorization: `Bearer ${loaded.config.token}`,
  };
  if (body !== undefined) headers["Content-Type"] = "application/json";

  let response: Response;
  try {
    response = await fetchImpl(url, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      redirect: "error",
      signal: AbortSignal.timeout(options.timeoutMs ?? DEFAULT_TIMEOUT_MS),
    });
  } catch (error) {
    const timedOut = error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError");
    return { ok: false, status: 504, code: timedOut ? "LATIDO_G_TIMEOUT" : "LATIDO_G_UNAVAILABLE" };
  }

  const text = await response.text().catch(() => "");
  if (new TextEncoder().encode(text).byteLength > MAX_RESPONSE_BYTES) {
    return { ok: false, status: 502, code: "LATIDO_G_RESPONSE_TOO_LARGE" };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, status: 502, code: "LATIDO_G_BAD_RESPONSE" };
  }
  if (!response.ok) {
    const upstreamCode =
      parsed && typeof parsed === "object" && typeof (parsed as { error?: unknown }).error === "string"
        ? (parsed as { error: string }).error
        : "LATIDO_G_REJECTED";
    return { ok: false, status: response.status === 401 ? 503 : response.status >= 500 ? 502 : response.status, code: upstreamCode };
  }
  return { ok: true, data: parsed as T };
}

export function latidoHealth(options: LatidoClientOptions = {}): Promise<LatidoResult<Record<string, unknown>>> {
  return callUpstream<Record<string, unknown>>(options, "GET", "/healthz");
}

export async function latidoToyRun(
  input: { steps: number; seed: number },
  options: LatidoClientOptions = {},
): Promise<LatidoResult<LatidoToyRun>> {
  const result = await callUpstream<{ success: boolean; data: LatidoToyRun }>(options, "POST", "/v1/toy/run", input);
  if (!result.ok) return result;
  const data = result.data?.data;
  if (!data || data.auto_deploy !== false || typeof data.replay_exact !== "boolean") {
    return { ok: false, status: 502, code: "LATIDO_G_BAD_RESPONSE" };
  }
  return { ok: true, data };
}
