import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { buildIntegrationRegistry } from "../lib/integrations/registry.ts";

test("integration registry distinguishes missing, partial and complete server configuration", () => {
  const empty = buildIntegrationRegistry({});
  assert.equal(empty.find((item) => item.id === "github-collaboration")?.state, "pending");
  assert.equal(empty.find((item) => item.id === "orcid-oauth")?.state, "pending");
  assert.equal(empty.find((item) => item.id === "neon")?.state, "pending");
  assert.equal(empty.find((item) => item.id === "supabase")?.state, "pending");
  assert.equal(empty.find((item) => item.id === "stripe")?.state, "pending");
  assert.equal(empty.find((item) => item.id === "ai-gateway")?.state, "pending");
  assert.equal(empty.find((item) => item.id === "prisma")?.state, "pending");
  const partial = buildIntegrationRegistry({ GITHUB_WEBHOOK_SECRET: "server-secret" });
  assert.equal(partial.find((item) => item.id === "github-collaboration")?.state, "partial");
  const configured = buildIntegrationRegistry({
    GITHUB_WEBHOOK_SECRET: "server-secret", GITHUB_TOKEN: "server-token",
    ORCID_CLIENT_ID: "client", ORCID_CLIENT_SECRET: "secret",
    ORCID_REDIRECT_URI: "https://example.org/api/v1/orcid/oauth/callback",
    ORCID_TOKEN_ENCRYPTION_KEY: "key",
  });
  assert.equal(configured.find((item) => item.id === "github-collaboration")?.state, "configured");
  assert.equal(configured.find((item) => item.id === "orcid-oauth")?.state, "configured");
});

test("integration registry reports core platform adapters without exposing credentials", () => {
  const registry = buildIntegrationRegistry({
    DATABASE_URL: "postgres://db.example.invalid/private",
    SUPABASE_URL: "https://project.example.invalid",
    SUPABASE_JWT_SECRET: "supabase-secret",
    STRIPE_SECRET_KEY: "sk_test_private",
    STRIPE_WEBHOOK_SECRET: "whsec_private",
    TAMV_BILLING_MODE: "test",
    VERCEL_OIDC_TOKEN: "oidc-private",
  });
  const byId = Object.fromEntries(registry.map((item) => [item.id, item]));

  assert.equal(byId.neon.state, "configured");
  assert.equal(byId.supabase.state, "partial");
  assert.equal(byId.stripe.state, "configured");
  assert.equal(byId["ai-gateway"].state, "configured");
  assert.equal(byId.prisma.state, "pending");
  const serialized = JSON.stringify(registry);
  for (const secret of ["postgres://", "supabase-secret", "sk_test_private", "whsec_private", "oidc-private"]) {
    assert.equal(serialized.includes(secret), false);
  }
});

test("Stripe remains partial when a key exists but webhook or explicit billing mode is missing", () => {
  const stripe = buildIntegrationRegistry({ STRIPE_SECRET_KEY: "sk_test_private" }).find((item) => item.id === "stripe");
  assert.equal(stripe?.state, "partial");
  assert.match(stripe?.stateLabel ?? "", /deshabilitado/i);
});

test("public metadata search is not described as provider write or webhook access", () => {
  const registry = buildIntegrationRegistry({});
  for (const id of ["zenodo", "figshare"]) {
    const item = registry.find((entry) => entry.id === id);
    assert.equal(item?.state, "available");
    assert.match(item?.detail ?? "", /No se declara webhook|no confirma acceso/i);
  }
});

test("integration hub is authenticated and documents honest state semantics", () => {
  const root = process.cwd();
  const page = readFileSync(resolve(root, "app/portal/integraciones/page.tsx"), "utf8");
  const docs = readFileSync(resolve(root, "docs/integrations/integration-hub.md"), "utf8");
  const css = readFileSync(resolve(root, "app/portal/integraciones/integration-hub.css"), "utf8");
  assert.match(page, /requireUser\("\/portal\/integraciones"\)/);
  assert.match(docs, /does not prove/i);
  assert.match(css, /\.hcu-status-tag\.is-quarantined/);
  assert.match(css, /prefers-reduced-motion/);
});
