/**
 * Contratos del backend de modelo externo de Isabella.
 *
 * El modelo es opcional. Sin credencial configurada, Isabella sigue siendo
 * determinista y local. Ninguna estructura de este archivo se expone al
 * navegador ni transporta la clave del proveedor.
 */
import type { DataClass, RiskLevel } from "../types.ts";

export type DeepSeekModel = "deepseek-flash" | "deepseek-v4-pro";
export type DeepSeekReasoning = "off" | "low" | "medium" | "high";

export interface DeepSeekConfig {
  apiKey: string;
  baseUrl: string;
  model: DeepSeekModel;
  timeoutMs: number;
  maxTokens: number;
  reasoning: DeepSeekReasoning;
}

export interface ModelConfigResult {
  ok: boolean;
  config?: DeepSeekConfig;
  reason?: "not_configured" | "invalid_config";
  detail?: string;
}

export interface ModelContextItem {
  title: string;
  text: string;
  url?: string;
}

export interface ModelChatInput {
  message: string;
  context?: ModelContextItem[];
  dataClasses?: DataClass[];
  consentGranted?: boolean;
  humanApproved?: boolean;
  riskLevel?: RiskLevel;
  purpose?: string;
  model?: DeepSeekModel;
}

export interface ModelUsage {
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
}

export interface ModelAudit {
  provider: "deepseek";
  model: DeepSeekModel;
  request_digest: string;
  response_digest: string;
  input_chars: number;
  context_items: number;
  redactions: string[];
  untrusted_context: boolean;
  timestamp: string;
}

export interface ModelGovernance {
  decision: string;
  rationale: string;
  policies: string[];
  requiresHumanReview: boolean;
}

export type ModelErrorCode =
  | "MODEL_NOT_CONFIGURED"
  | "MODEL_INVALID_CONFIG"
  | "INVALID_MODEL_REQUEST"
  | "GOVERNANCE_BLOCKED"
  | "HUMAN_APPROVAL_REQUIRED"
  | "SECRET_MATERIAL"
  | "MODEL_TIMEOUT"
  | "MODEL_AUTH_FAILED"
  | "MODEL_RATE_LIMITED"
  | "MODEL_UPSTREAM_ERROR"
  | "MODEL_INVALID_RESPONSE";

export type ModelChatResult =
  | {
      ok: true;
      content: string;
      usage: ModelUsage;
      audit: ModelAudit;
      governance: ModelGovernance;
    }
  | {
      ok: false;
      status: number;
      code: ModelErrorCode;
      detail?: string;
      governance?: ModelGovernance;
    };

export interface DeepSeekMessage {
  role: "system" | "user";
  content: string;
}

export interface DeepSeekCallInput {
  model: DeepSeekModel;
  messages: DeepSeekMessage[];
  maxTokens: number;
  reasoning: DeepSeekReasoning;
  temperature?: number;
}

export interface DeepSeekCallResult {
  ok: boolean;
  content?: string;
  usage?: ModelUsage;
  status?: number;
  code?: ModelErrorCode;
  detail?: string;
}

export interface ModelRuntime {
  config: DeepSeekConfig;
  fetchImpl?: typeof fetch;
  now?: () => Date;
}
