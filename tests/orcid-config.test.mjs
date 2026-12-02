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
  assert.deepEqual(status, { configured: true, reason: null });
  const serialized = JSON.stringify(status);
  assert.equal(serialized.includes(CLIENT_SECRET), false);
  assert.equal(serialized.includes(CLIENT_ID), false);

  const disabled = orcidConfigStatus({});
  assert.deepEqual(disabled, { configured: false, reason: "not_configured" });
});
