export { loadDeepSeekConfig, isDeepSeekModel } from "./config.ts";
export { callDeepSeek } from "./deepseek.ts";
export { chatWithDeepSeek } from "./gateway.ts";
export type {
  DeepSeekConfig,
  DeepSeekModel,
  DeepSeekReasoning,
  ModelAudit,
  ModelChatInput,
  ModelChatResult,
  ModelContextItem,
  ModelErrorCode,
  ModelGovernance,
  ModelRuntime,
  ModelUsage,
} from "./types.ts";
