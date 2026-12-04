import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { buildIntegrationRegistry } from "../lib/integrations/registry.ts";

test("integration registry distinguishes missing, partial and complete server configuration", () => {
  const empty = buildIntegrationRegistry({});
  assert.equal(empty.find((item) => item.id === "github-collaboration")?.state, "pending");
  assert.equal(empty.find((item) => item.id === "orcid-oauth")?.state, "pending");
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
