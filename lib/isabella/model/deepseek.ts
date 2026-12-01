/**
 * Cliente mínimo del API compatible con OpenAI de DeepSeek.
 *
 * No usa SDK, no reintenta, no transmite herramientas ni persiste la
 * conversación. Una llamada equivale a una petición HTTP con tiempo límite.
 * El cuerpo de error del proveedor no se propaga para no filtrar detalles.
 */
import type {
  DeepSeekCallInput,
  DeepSeekCallResult,
  ModelErrorCode,
  ModelUsage,
} from "./types.ts";

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function parseUsage(value: unknown): ModelUsage {
  const usage = isRecord(value) ? value : {};
  const number = (item: unknown) => (typeof item === "number" && Number.isFinite(item) ? item : 0);
  return {
    prompt_tokens: number(usage.prompt_tokens),
    completion_tokens: number(usage.completion_tokens),
    total_tokens: number(usage.total_tokens),
  };
}

function statusCode(status: number): ModelErrorCode {
  if (status === 401 || status === 403) return "MODEL_AUTH_FAILED";
  if (status === 429) return "MODEL_RATE_LIMITED";
  return "MODEL_UPSTREAM_ERROR";
}

function isAbortError(cause: unknown): boolean {
  return (
    (cause instanceof DOMException && cause.name === "AbortError") ||
    (cause instanceof Error && cause.name === "AbortError")
  );
}

export interface DeepSeekCallOptions {
  config: import("./types.ts").DeepSeekConfig;
  fetchImpl?: typeof fetch;
}

export async function callDeepSeek(
  input: DeepSeekCallInput,
  options: DeepSeekCallOptions,
): Promise<DeepSeekCallResult> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.config.timeoutMs);

  const payload: Record<string, unknown> = {
    model: input.model,
    messages: input.messages,
    stream: false,
    max_tokens: input.maxTokens,
    temperature: input.temperature ?? 0.2,
  };
  if (input.reasoning !== "off") {
    payload.thinking = { type: "enabled" };
    payload.reasoning_effort = input.reasoning;
  }

  try {
    const response = await fetchImpl(`${options.config.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${options.config.apiKey}`,
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        ok: false,
        status: response.status,
        code: statusCode(response.status),
        detail: `El proveedor respondió HTTP ${response.status}.`,
      };
    }

    let parsed: unknown;
    try {
      parsed = await response.json();
    } catch {
      return {
        ok: false,
        status: 502,
        code: "MODEL_INVALID_RESPONSE",
        detail: "La respuesta del proveedor no es JSON válido.",
      };
    }

    if (!isRecord(parsed) || !Array.isArray(parsed.choices) || parsed.choices.length === 0) {
      return {
        ok: false,
        status: 502,
        code: "MODEL_INVALID_RESPONSE",
        detail: "La respuesta no contiene elecciones.",
      };
    }
    const choice = parsed.choices[0];
    if (!isRecord(choice) || !isRecord(choice.message) || typeof choice.message.content !== "string") {
      return {
        ok: false,
        status: 502,
        code: "MODEL_INVALID_RESPONSE",
        detail: "La respuesta no contiene contenido textual.",
      };
    }
    const content = choice.message.content.trim();
    if (content === "") {
      return {
        ok: false,
        status: 502,
        code: "MODEL_INVALID_RESPONSE",
        detail: "La respuesta contiene contenido vacío.",
      };
    }

    return {
      ok: true,
      content,
      usage: parseUsage(parsed.usage),
      status: response.status,
    };
  } catch (cause) {
    if (isAbortError(cause)) {
      return {
        ok: false,
        status: 504,
        code: "MODEL_TIMEOUT",
        detail: "El proveedor no respondió dentro del tiempo límite.",
      };
    }
    return {
      ok: false,
      status: 502,
      code: "MODEL_UPSTREAM_ERROR",
      detail: "No se pudo contactar al proveedor.",
    };
  } finally {
    clearTimeout(timer);
  }
}
