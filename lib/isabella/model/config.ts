/**
 * Carga y valida la configuración del backend DeepSeek.
 *
 * La configuración es fail-closed: una URL fuera del proveedor permitido, un
 * modelo desconocido, enteros con notación no decimal o una clave inválida se
 * rechazan. El detalle del error nunca incluye la clave.
 */
import type {
  DeepSeekConfig,
  DeepSeekModel,
  DeepSeekReasoning,
  ModelConfigResult,
} from "./types.ts";

type Env = Readonly<Record<string, string | undefined>>;

const ALLOWED_HOST = "api.deepseek.com";
export const DEFAULT_ALLOWED_MODELS: readonly DeepSeekModel[] = [
  "deepseek-flash",
  "deepseek-v4-pro",
  "deepseek-chat",
  "deepseek-reasoner",
];
const REASONING: readonly DeepSeekReasoning[] = ["off", "low", "medium", "high"];
const STRICT_INT = /^[0-9]+$/u;

function parseStrictInteger(value: string | undefined, fallback: number, min: number, max: number): number | null {
  if (value === undefined) return fallback;
  const trimmed = value.trim();
  if (trimmed === "") return fallback;
  if (!STRICT_INT.test(trimmed)) return null;
  const parsed = Number.parseInt(trimmed, 10);
  if (!Number.isSafeInteger(parsed) || parsed < min || parsed > max) return null;
  return parsed;
}

function normalizeBaseUrl(value: string | undefined): string | null {
  const raw = value?.trim() || `https://${ALLOWED_HOST}`;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;
  if (url.hostname !== ALLOWED_HOST) return null;
  if (url.port !== "") return null;
  if (url.username || url.password) return null;
  if (url.search || url.hash) return null;
  const path = url.pathname.replace(/\/+$/u, "");
  if (path !== "" && path !== "/") return null;
  return `https://${ALLOWED_HOST}`;
}

export function loadDeepSeekConfig(env: Env): ModelConfigResult {
  const apiKey = env.DEEPSEEK_API_KEY?.trim() ?? "";
  if (apiKey === "") {
    return { ok: false, reason: "not_configured", detail: "DEEPSEEK_API_KEY no está configurada." };
  }
  if (apiKey.length < 20 || /\s/u.test(apiKey)) {
    return { ok: false, reason: "invalid_config", detail: "DEEPSEEK_API_KEY es inválida o demasiado corta." };
  }

  const baseUrl = normalizeBaseUrl(env.DEEPSEEK_BASE_URL);
  if (!baseUrl) {
    return {
      ok: false,
      reason: "invalid_config",
      detail: "DEEPSEEK_BASE_URL debe ser https://api.deepseek.com sin ruta, puerto, credenciales ni parámetros.",
    };
  }

  const modelValue = (env.DEEPSEEK_MODEL?.trim().toLowerCase() || "deepseek-flash") as DeepSeekModel;
  if (!DEFAULT_ALLOWED_MODELS.includes(modelValue)) {
    return {
      ok: false,
      reason: "invalid_config",
      detail: `DEEPSEEK_MODEL debe ser uno de: ${DEFAULT_ALLOWED_MODELS.join(", ")}.`,
    };
  }

  const timeoutMs = parseStrictInteger(env.DEEPSEEK_TIMEOUT_MS, 30_000, 1_000, 120_000);
  if (timeoutMs === null) {
    return {
      ok: false,
      reason: "invalid_config",
      detail: "DEEPSEEK_TIMEOUT_MS debe ser un entero decimal entre 1000 y 120000.",
    };
  }

  const maxTokens = parseStrictInteger(env.DEEPSEEK_MAX_TOKENS, 1_024, 64, 8_192);
  if (maxTokens === null) {
    return {
      ok: false,
      reason: "invalid_config",
      detail: "DEEPSEEK_MAX_TOKENS debe ser un entero decimal entre 64 y 8192.",
    };
  }

  const reasoningValue = (env.DEEPSEEK_REASONING?.trim().toLowerCase() || "off") as DeepSeekReasoning;
  if (!REASONING.includes(reasoningValue)) {
    return {
      ok: false,
      reason: "invalid_config",
      detail: `DEEPSEEK_REASONING debe ser uno de: ${REASONING.join(", ")}.`,
    };
  }

  const config: DeepSeekConfig = {
    apiKey,
    baseUrl,
    model: modelValue,
    timeoutMs,
    maxTokens,
    reasoning: reasoningValue,
    allowedModels: DEFAULT_ALLOWED_MODELS,
  };
  return { ok: true, config };
}

export function isDeepSeekModel(value: unknown, allowed: readonly DeepSeekModel[] = DEFAULT_ALLOWED_MODELS): value is DeepSeekModel {
  return typeof value === "string" && allowed.includes(value.trim().toLowerCase() as DeepSeekModel);
}
