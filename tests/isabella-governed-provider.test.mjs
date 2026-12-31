import assert from "node:assert/strict";
import test from "node:test";

import { deepseekInferenceConfigured, governedInferenceProvider } from "../lib/api/capabilities.ts";
import { buildIsabellaStatus } from "../lib/isabella/status.ts";

const gatewayKey = "vck_" + "a".repeat(64);
const deepseekKey = "sk-" + "b".repeat(32);

test("sin credenciales no hay proveedor gobernado", () => {
  assert.equal(governedInferenceProvider({}), null);
  assert.equal(governedInferenceProvider({ DEEPSEEK_API_KEY: "replace-with-your-deepseek-key-123" }), null);
  assert.equal(deepseekInferenceConfigured({ DEEPSEEK_API_KEY: "corta" }), false);
});

test("DeepSeek solo basta para el chat gobernado y AI Gateway tiene prioridad", () => {
  assert.equal(governedInferenceProvider({ DEEPSEEK_API_KEY: deepseekKey }), "deepseek");
  assert.equal(governedInferenceProvider({ AI_GATEWAY_API_KEY: gatewayKey }), "vercel-ai-gateway");
  assert.equal(
    governedInferenceProvider({ AI_GATEWAY_API_KEY: gatewayKey, DEEPSEEK_API_KEY: deepseekKey }),
    "vercel-ai-gateway",
  );
});

test("el estado público declara el proveedor sin exponer claves", () => {
  const status = buildIsabellaStatus({ env: { DEEPSEEK_API_KEY: deepseekKey }, corpus: null, corpusLoadMs: 0 });
  assert.equal(status.governedChatProvider, "deepseek");
  assert.equal(status.externalInference, "not_configured"); // /api/assistant sigue exigiendo Gateway
  assert.equal(JSON.stringify(status).includes(deepseekKey), false);
  const none = buildIsabellaStatus({ env: {}, corpus: null, corpusLoadMs: 0 });
  assert.equal(none.governedChatProvider, null);
});
