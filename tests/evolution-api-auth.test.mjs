import test from "node:test";
import assert from "node:assert/strict";
import { authorizeEvolutionApi } from "../lib/governance/evolution-api-auth.ts";

const TOKEN = "tamv-internal-evolution-token-2026-11-30";

test("fails closed when the token is absent or too short", () => {
  assert.deepEqual(authorizeEvolutionApi("Bearer abc", undefined), {
    ok: false,
    reason: "not_configured",
  });
  assert.deepEqual(authorizeEvolutionApi("Bearer abc", "short"), {
    ok: false,
    reason: "not_configured",
  });
});

test("rejects missing, malformed, and incorrect bearer credentials", () => {
  assert.deepEqual(authorizeEvolutionApi(null, TOKEN), { ok: false, reason: "unauthorized" });
  assert.deepEqual(authorizeEvolutionApi(TOKEN, TOKEN), { ok: false, reason: "unauthorized" });
  assert.deepEqual(authorizeEvolutionApi("Bearer tamv-internal-evolution-token-2026-11-31", TOKEN), {
    ok: false,
    reason: "unauthorized",
  });
  assert.deepEqual(authorizeEvolutionApi("Bearer wrong-token-value-which-is-long-enough", TOKEN), {
    ok: false,
    reason: "unauthorized",
  });
});

test("rejects bearer tokens containing unsupported characters", () => {
  assert.deepEqual(authorizeEvolutionApi("Bearer tamv-internal-evolution-token-2026-11:30", TOKEN), {
    ok: false,
    reason: "unauthorized",
  });
});

test("accepts the exact configured bearer token", () => {
  assert.deepEqual(authorizeEvolutionApi(`Bearer ${TOKEN}`, TOKEN), { ok: true });
});

test("does not accept tokens with a different byte length", () => {
  assert.deepEqual(authorizeEvolutionApi(`Bearer ${TOKEN}x`, TOKEN), {
    ok: false,
    reason: "unauthorized",
  });
});
