/**
 * Carga y valida la configuración del backend DeepSeek.
 *
 * La configuración es fail-closed: una URL fuera del proveedor permitido, un
 * modelo desconocido o una clave demasiado corta se rechazan. El detalle del
 * error nunca incluye la clave.
 */
import type {
  DeepSeekConfig,
  DeepSeekModel,
  DeepSeekReasoning,
  ModelConfigResult,
} from "./types.ts";

type Env = Readonly<Record<string, string | undefined>>;

const ALLOWED_HOST = "api.deepseek.com";
const MODELS: readonly DeepSeekModel[] = ["deepseek-flash", "deepseek-v4-pro"];
const REASONING: readonly DeepSeekReasoning[] = ["off", "low", "medium", "high"];

function parseInteger(value: string | undefined, fallback: number, min: number, max: number): number | null {
  if (value === undefined || value.trim() === "") return fallback;
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < min || parsed > max) return null;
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
  if (apiKey.length < 20) {
    return { ok: false, reason: "invalid_config", detail: "DEEPSEEK_API_KEY es demasiado corta." };
  }

  const baseUrl = normalizeBaseUrl(env.DEEPSEEK_BASE_URL);
  if (!baseUrl) {
    return {
      ok: false,
      reason: "invalid_config",
      detail: "DEEPSEEK_BASE_URL debe ser https://api.deepseek.com sin ruta, credenciales ni parámetros.",
    };
  }

  const modelValue = (env.DEEPSEEK_MODEL?.trim() || "deepseek-flash") as DeepSeekModel;
  if (!MODELS.includes(modelValue)) {
    return {
      ok: false,
      reason: "invalid_config",
      detail: `DEEPSEEK_MODEL debe ser uno de: ${MODELS.join(", ")}.`,
    };
  }

  const timeoutMs = parseInteger(env.DEEPSEEK_TIMEOUT_MS, 30_000, 1_000, 120_000);
  if (timeoutMs === null) {
    return {
      ok: false,
      reason: "invalid_config",
      detail: "DEEPSEEK_TIMEOUT_MS debe ser un entero entre 1000 y 120000.",
    };
  }

  const maxTokens = parseInteger(env.DEEPSEEK_MAX_TOKENS, 1_024, 64, 8_192);
  if (maxTokens === null) {
    return {
      ok: false,
      reason: "invalid_config",
      detail: "DEEPSEEK_MAX_TOKENS debe ser un entero entre 64 y 8192.",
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
  };
  return { ok: true, config };
}

export function isDeepSeekModel(value: unknown): value is DeepSeekModel {
  return typeof value === "string" && MODELS.includes(value as DeepSeekModel);
}
