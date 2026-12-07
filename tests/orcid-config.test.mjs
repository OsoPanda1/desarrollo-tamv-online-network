import test from "node:test";
import assert from "node:assert/strict";

import {
  isOrcidConfigured,
  loadOrcidConfig,
  orcidConfigStatus,
} from "../lib/orcid/config.ts";

const CLIENT_ID = "APP-0123456789ABCDEF";
const CLIENT_SECRET = "test-only-secret-0123456789";
const REDIRECT_URI = "https://example.test/api/v1/orcid/callback";

const validEnv = {
  ORCID_CLIENT_ID: CLIENT_ID,
  ORCID_CLIENT_SECRET: CLIENT_SECRET,
  ORCID_REDIRECT_URI: REDIRECT_URI,
};

test("ORCID: sin variables la integración queda deshabilitada", () => {
  const result = loadOrcidConfig({});
  assert.equal(result.ok, false);
  assert.equal(result.reason, "not_configured");
  assert.equal(isOrcidConfigured({}), false);
});

test("ORCID: una configuración parcial se rechaza", () => {
  const result = loadOrcidConfig({ ORCID_CLIENT_ID: CLIENT_ID });
  assert.equal(result.ok, false);
  assert.equal(result.reason, "invalid_config");
  assert.match(result.detail, /ORCID_CLIENT_ID/);
  assert.match(result.detail, /ORCID_CLIENT_SECRET/);
  assert.match(result.detail, /ORCID_REDIRECT_URI/);
});

test("ORCID: el client id debe usar el formato APP-", () => {
  const result = loadOrcidConfig({
    ...validEnv,
    ORCID_CLIENT_ID: "not-an-orcid-client",
  });
  assert.equal(result.ok, false);
  assert.equal(result.reason, "invalid_config");
  assert.match(result.detail, /APP-/);
});

test("ORCID: el secreto corto o con espacios se rechaza sin filtrar su valor", () => {
  const shortSecret = "short";
  const withSpace = "test-only secret 0123456789";
  for (const secret of [shortSecret, withSpace]) {
    const result = loadOrcidConfig({ ...validEnv, ORCID_CLIENT_SECRET: secret });
    assert.equal(result.ok, false);
    assert.equal(result.reason, "invalid_config");
    assert.equal(result.detail.includes(secret), false);
  }
});

test("ORCID: el redirect URI exige HTTPS fuera de loopback", () => {
  const result = loadOrcidConfig({
    ...validEnv,
    ORCID_REDIRECT_URI: "http://example.test/api/v1/orcid/callback",
  });
  assert.equal(result.ok, false);
  assert.equal(result.reason, "invalid_config");
});

test("ORCID: una URL de autorización o con query no se acepta como redirect", () => {
  for (const redirect of [
    "https://orcid.org/oauth/authorize?client_id=APP-0123456789ABCDEF&response_type=token",
    "https://example.test/api/v1/orcid/oauth/callback?code=stale",
  ]) {
    const result = loadOrcidConfig({ ...validEnv, ORCID_REDIRECT_URI: redirect });
    assert.equal(result.ok, false);
    assert.equal(result.reason, "invalid_config");
  }
});

test("ORCID: loopback HTTP solo se acepta con opción explícita", () => {
  const env = {
    ...validEnv,
    ORCID_REDIRECT_URI: "http://127.0.0.1:3000/api/v1/orcid/callback",
  };
  assert.equal(loadOrcidConfig(env).ok, false);
  const allowed = loadOrcidConfig(env, { allowLoopbackRedirect: true });
  assert.equal(allowed.ok, true);
  assert.equal(allowed.config.redirectUri, env.ORCID_REDIRECT_URI);
});

test("ORCID: una configuración válida fija URLs y alcance", () => {
  const result = loadOrcidConfig(validEnv);
  assert.equal(result.ok, true);
  assert.equal(result.config.clientId, CLIENT_ID);
  assert.equal(result.config.redirectUri, REDIRECT_URI);
  assert.equal(result.config.authorizeUrl, "https://orcid.org/oauth/authorize");
  assert.equal(result.config.tokenUrl, "https://orcid.org/oauth/token");
  assert.equal(result.config.revokeUrl, "https://orcid.org/oauth/revoke");
  assert.equal(result.config.publicApiBaseUrl, "https://pub.orcid.org/v3.0");
  assert.equal(result.config.memberApiBaseUrl, "https://api.orcid.org/v3.0");
  assert.deepEqual(result.config.scopes, ["/authenticate"]);
});

test("ORCID: el estado público no expone el secreto ni el client id", () => {
  const status = orcidConfigStatus(validEnv);
  assert.deepEqual(status, {
    configured: true,
    environment: "production",
    writeEnabled: false,
    reason: null,
  });
  const serialized = JSON.stringify(status);
  assert.equal(serialized.includes(CLIENT_SECRET), false);
  assert.equal(serialized.includes(CLIENT_ID), false);

  const disabled = orcidConfigStatus({});
  assert.deepEqual(disabled, {
    configured: false,
    environment: null,
    writeEnabled: false,
    reason: "not_configured",
  });
});

test("ORCID: ORCID_ENV=sandbox cambia los endpoints de OAuth, API pública y Member API", () => {
  const result = loadOrcidConfig({ ...validEnv, ORCID_ENV: "sandbox" });
  assert.equal(result.ok, true);
  assert.equal(result.config.environment, "sandbox");
  assert.equal(result.config.authorizeUrl, "https://sandbox.orcid.org/oauth/authorize");
  assert.equal(result.config.tokenUrl, "https://sandbox.orcid.org/oauth/token");
  assert.equal(result.config.revokeUrl, "https://sandbox.orcid.org/oauth/revoke");
  assert.equal(result.config.publicApiBaseUrl, "https://pub.sandbox.orcid.org/v3.0");
  assert.equal(result.config.memberApiBaseUrl, "https://api.sandbox.orcid.org/v3.0");
});

test("ORCID: un entorno desconocido se rechaza", () => {
  for (const value of ["staging", "SANDBOX-2", "prod"]) {
    const result = loadOrcidConfig({ ...validEnv, ORCID_ENV: value });
    assert.equal(result.ok, false);
    assert.equal(result.reason, "invalid_config");
    assert.match(result.detail, /ORCID_ENV/);
  }
});

test("ORCID: ORCID_SCOPES exige /authenticate y solo acepta alcances conocidos", () => {
  const withWrite = loadOrcidConfig({
    ...validEnv,
    ORCID_SCOPES: "/authenticate /read-limited /activities/update",
  });
  assert.equal(withWrite.ok, true);
  assert.deepEqual(withWrite.config.scopes, ["/authenticate", "/read-limited", "/activities/update"]);
  assert.equal(orcidConfigStatus({ ...validEnv, ORCID_SCOPES: "/authenticate /activities/update" }).writeEnabled, true);

  for (const scopes of ["/activities/update", "/authenticate /root", "", "   "]) {
    const result = loadOrcidConfig({ ...validEnv, ORCID_SCOPES: scopes });
    if (scopes.trim() === "") {
      assert.equal(result.ok, true);
      assert.deepEqual(result.config.scopes, ["/authenticate"]);
      continue;
    }
    assert.equal(result.ok, false);
    assert.equal(result.reason, "invalid_config");
  }
});

test("ORCID: los alcances duplicados se deduplican sin cambiar su orden", () => {
  const result = loadOrcidConfig({
    ...validEnv,
    ORCID_SCOPES: "/authenticate /authenticate /read-limited",
  });
  assert.equal(result.ok, true);
  assert.deepEqual(result.config.scopes, ["/authenticate", "/read-limited"]);
});
