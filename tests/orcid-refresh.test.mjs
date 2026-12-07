import assert from "node:assert/strict"
import test from "node:test"

import {
  parseOrcidRefreshResponse,
  refreshOrcidAccessToken,
} from "../lib/orcid/oauth.ts"

const ORCID = "0000-0002-1825-0097"
const REFRESH_TOKEN = "test-refresh-token-0123456789"

const config = {
  environment: "sandbox",
  clientId: "APP-0123456789ABCDEF",
  clientSecret: "test-only-secret-0123456789",
  redirectUri: "https://example.test/api/v1/orcid/oauth/callback",
  authorizeUrl: "https://sandbox.orcid.org/oauth/authorize",
  tokenUrl: "https://sandbox.orcid.org/oauth/token",
  revokeUrl: "https://sandbox.orcid.org/oauth/revoke",
  publicApiBaseUrl: "https://pub.sandbox.orcid.org/v3.0",
  memberApiBaseUrl: "https://api.sandbox.orcid.org/v3.0",
  scopes: ["/authenticate"],
}

function tokenPayload(overrides = {}) {
  return {
    access_token: "new-access-token-0123456789",
    refresh_token: "new-refresh-token-0123456789",
    token_type: "bearer",
    scope: "/authenticate",
    orcid: ORCID,
    expires_in: 3600,
    ...overrides,
  }
}

test("ORCID refresh: la respuesta puede omitir el iD y se usa el vinculado", () => {
  const parsed = parseOrcidRefreshResponse(
    { access_token: "new-access-token-0123456789", token_type: "bearer", expires_in: 600, scope: "/authenticate" },
    ORCID,
    0,
  )
  assert.equal(parsed.orcid, ORCID)
  assert.equal(parsed.accessToken, "new-access-token-0123456789")
  assert.equal(parsed.refreshToken, null)
  assert.equal(parsed.expiresAt.toISOString(), "1970-01-01T00:10:00.000Z")
})

test("ORCID refresh: un iD distinto se rechaza para no cruzar identidades", () => {
  assert.throws(
    () => parseOrcidRefreshResponse(tokenPayload({ orcid: "0000-0001-5109-3700" }), ORCID, 0),
    /orcid_oauth_refresh_failed/u,
  )
})

test("ORCID refresh: una respuesta sin access token se rechaza", () => {
  assert.throws(
    () => parseOrcidRefreshResponse(tokenPayload({ access_token: "" }), ORCID, 0),
    /orcid_oauth_refresh_failed/u,
  )
  assert.throws(
    () => parseOrcidRefreshResponse(null, ORCID, 0),
    /orcid_oauth_refresh_failed/u,
  )
})

test("ORCID refresh: envía el formulario con client_secret y refresh_token al endpoint del entorno", async () => {
  let captured
  const result = await refreshOrcidAccessToken(config, REFRESH_TOKEN, {
    expectedOrcid: ORCID,
    now: 0,
    fetchImpl: async (url, init) => {
      captured = { url: String(url), init }
      return new Response(JSON.stringify(tokenPayload()), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    },
  })
  assert.equal(captured.url, config.tokenUrl)
  assert.equal(captured.init.method, "POST")
  const body = new URLSearchParams(captured.init.body)
  assert.equal(body.get("grant_type"), "refresh_token")
  assert.equal(body.get("refresh_token"), REFRESH_TOKEN)
  assert.equal(body.get("client_id"), config.clientId)
  assert.equal(body.get("client_secret"), config.clientSecret)
  assert.equal(result.orcid, ORCID)
  assert.equal(result.accessToken, "new-access-token-0123456789")
})

test("ORCID refresh: un 400, un JSON corrupto o un fallo de red fallan cerrado", async () => {
  for (const fetchImpl of [
    async () => new Response(null, { status: 400 }),
    async () => new Response("no-json", { status: 200 }),
    async () => { throw new Error("offline") },
  ]) {
    await assert.rejects(
      () => refreshOrcidAccessToken(config, REFRESH_TOKEN, { expectedOrcid: ORCID, fetchImpl }),
      /orcid_oauth_refresh_failed/u,
    )
  }
})

test("ORCID refresh: un refresh token con forma inválida no llega a la red", async () => {
  let called = false
  await assert.rejects(
    () => refreshOrcidAccessToken(config, "bad token", {
      fetchImpl: async () => {
        called = true
        return new Response(null, { status: 200 })
      },
    }),
    /orcid_oauth_refresh_failed/u,
  )
  assert.equal(called, false)
})
