/**
 * Contratos del backend de modelo externo de Isabella.
 *
 * El modelo es opcional. Sin credencial configurada, Isabella sigue siendo
 * determinista y local. Ninguna estructura de este archivo se expone al
 * navegador ni transporta la clave del proveedor.
 */
import type { DataClass, RiskLevel } from "../types.ts";

export type DeepSeekModel = "deepseek-flash" | "deepseek-v4-pro" | "deepseek-chat" | "deepseek-reasoner";
export type DeepSeekReasoning = "off" | "low" | "medium" | "high";

export interface DeepSeekConfig {
  apiKey: string;
  baseUrl: string;
  model: DeepSeekModel;
  timeoutMs: number;
  maxTokens: number;
  reasoning: DeepSeekReasoning;
  allowedModels: readonly DeepSeekModel[];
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
  signal?: AbortSignal;
}

export interface ModelUsage {
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
}

export interface RedactionSummary {
  categories: string[];
  total_matches: number;
  stripped_query_params_in_urls: number;
}

export interface ModelAudit {
  provider: "deepseek";
  model: DeepSeekModel;
  reasoning: DeepSeekReasoning;
  max_tokens: number;
  purpose: string;
  request_digest: string;
  response_digest: string;
  input_chars: number;
  sanitized_input_chars: number;
  context_items: number;
  redactions: string[];
  redaction_summary: RedactionSummary;
  has_reasoning_content: boolean;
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
  | "CONSENT_REQUIRED"
  | "SECRET_MATERIAL"
  | "MODEL_TIMEOUT"
  | "MODEL_AUTH_FAILED"
  | "MODEL_RATE_LIMITED"
  | "MODEL_UPSTREAM_ERROR"
  | "MODEL_INVALID_RESPONSE"
  | "AI_PRICING_NOT_CONFIGURED"
  | "AI_BUDGET_EXCEEDED"
  | "AI_BUDGET_NOT_CONFIGURED"
  | "AI_BILLING_UNAVAILABLE"
  | "AI_CREDIT_POOL_NOT_CONFIGURED"
  | "AI_CREDIT_POOL_EXHAUSTED"
  | "AI_USAGE_RECONCILIATION_REQUIRED";

export type ModelChatResult =
  | {
      ok: true;
      content: string;
      reasoningContent?: string;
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
  signal?: AbortSignal;
}

export interface DeepSeekCallResult {
  ok: boolean;
  content?: string;
  reasoningContent?: string;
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
