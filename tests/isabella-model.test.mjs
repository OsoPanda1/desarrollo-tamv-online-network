import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { chatWithDeepSeek, loadDeepSeekConfig } from "../lib/isabella/model/index.ts";

const { config } = loadDeepSeekConfig({ DEEPSEEK_API_KEY: "x".repeat(32) });

function recorder() {
  const sent = [];
  const fetchImpl = async (_url, init) => {
    sent.push(init.body);
    return new Response(JSON.stringify({ choices: [{ message: { content: "ok" } }] }));
  };
  return { sent, fetchImpl };
}

test("el modelo externo no recibe correos ni parámetros sensibles de URL", async () => {
  const { sent, fetchImpl } = recorder();
  const result = await chatWithDeepSeek(
    {
      message: "escribe a persona@ejemplo.org",
      context: [{ title: "t", text: "copia a a@b.com", url: "https://x.test/p?token=VALOR&q=1" }],
    },
    { config, fetchImpl },
  );
  assert.equal(result.ok, true);
  for (const leaked of ["persona@ejemplo.org", "a@b.com", "VALOR"]) {
    assert.equal(sent[0].includes(leaked), false, leaked);
  }
  assert.equal(result.audit.redaction_summary.stripped_query_params_in_urls, 1);
});

test("los datos personales sin consentimiento no salen", async () => {
  const { sent, fetchImpl } = recorder();
  const result = await chatWithDeepSeek({ message: "dato", dataClasses: ["personal"] }, { config, fetchImpl });
  assert.equal(result.ok, false);
  assert.equal(sent.length, 0);
});

test("sin credencial el modelo queda deshabilitado", () => {
  assert.equal(loadDeepSeekConfig({}).reason, "not_configured");
});

test("el código del modelo y la memoria no contiene caracteres de control", () => {
  for (const file of ["lib/isabella/model/gateway.ts", "lib/operations/memory.ts"]) {
    // eslint-disable-next-line no-control-regex
    assert.equal(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/u.test(readFileSync(file, "utf8")), false, file);
  }
});
