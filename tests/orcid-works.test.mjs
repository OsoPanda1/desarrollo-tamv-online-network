import assert from "node:assert/strict"
import test from "node:test"

import {
  createOrcidWork,
  deleteOrcidWork,
  normalizeOrcidWorkInput,
  toOrcidWorkPayload,
  updateOrcidWork,
} from "../lib/orcid/works.ts"

const ORCID = "0000-0002-1825-0097"
const TOKEN = "test-access-token-123"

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
  scopes: ["/authenticate", "/activities/update"],
}

const input = {
  title: "Una obra de prueba",
  type: "journal-article",
  year: 2026,
  month: 12,
  day: 7,
  doi: "10.1234/ABC.2026.1",
  url: "https://example.test/obras/1",
  journalTitle: "Revista TAMV",
}

test("ORCID works: la entrada se normaliza y el DOI pasa a minúsculas", () => {
  const normalized = normalizeOrcidWorkInput(input)
  assert.ok(normalized)
  assert.equal(normalized.doi, "10.1234/abc.2026.1")
  assert.equal(normalized.title, input.title.trim())
})

test("ORCID works: año, mes, URL y DOI inválidos se rechazan antes de la red", () => {
  for (const candidate of [
    { ...input, year: 999 },
    { ...input, year: 2026.5 },
    { ...input, month: 13 },
    { ...input, day: 32 },
    { ...input, url: "javascript:alert(1)" },
    { ...input, url: "https://user:pass@example.test/obra" },
    { ...input, doi: "no-es-un-doi" },
    { ...input, type: "not-a-type" },
    { ...input, title: "   " },
  ]) {
    assert.equal(normalizeOrcidWorkInput(candidate), null)
  }
})

test("ORCID works: el cuerpo usa el formato application/vnd.orcid+json", () => {
  const payload = toOrcidWorkPayload(input)
  assert.equal(payload.title.title.value, input.title)
  assert.equal(payload.type, "journal-article")
  assert.equal(payload["publication-date"].year.value, "2026")
  assert.equal(payload["publication-date"].month.value, "12")
  assert.equal(payload["publication-date"].day.value, "07")
  assert.equal(payload.url.value, input.url)
  assert.equal(payload["journal-title"].value, input.journalTitle)
  const externalIds = payload["external-ids"]["external-id"]
  assert.equal(externalIds[0]["external-id-type"], "doi")
  assert.equal(externalIds[0]["external-id-value"], "10.1234/abc.2026.1")
  assert.equal(externalIds[1]["external-id-type"], "uri")
  assert.equal(externalIds[1]["external-id-value"], input.url)
})

test("ORCID works: create usa POST y lee el put-code del encabezado Location", async () => {
  let captured
  const result = await createOrcidWork(config, ORCID, TOKEN, input, {
    visibility: "private",
    fetchImpl: async (url, init) => {
      captured = { url: String(url), init }
      return new Response(null, {
        status: 201,
        headers: { Location: `https://api.sandbox.orcid.org/v3.0/${ORCID}/work/987654` },
      })
    },
  })
  assert.deepEqual(result, { ok: true, putCode: "987654" })
  assert.match(captured.url, new RegExp(`/${ORCID}/work\\?visibility=private$`, "u"))
  assert.equal(captured.init.method, "POST")
  assert.equal(captured.init.headers.Authorization, `Bearer ${TOKEN}`)
  assert.equal(captured.init.headers["Content-Type"], "application/vnd.orcid+json")
  assert.equal(JSON.parse(captured.init.body).title.title.value, input.title)
})

test("ORCID works: update usa PUT sobre el put-code y conserva el código si no hay Location", async () => {
  let captured
  const result = await updateOrcidWork(config, ORCID, TOKEN, "12345", input, {
    visibility: "public",
    fetchImpl: async (url, init) => {
      captured = { url: String(url), init }
      return new Response(null, { status: 200 })
    },
  })
  assert.deepEqual(result, { ok: true, putCode: "12345" })
  assert.match(captured.url, new RegExp(`/${ORCID}/work/12345\\?visibility=public$`, "u"))
  assert.equal(captured.init.method, "PUT")
})

test("ORCID works: un 403 se devuelve como unauthorized sin reintentar", async () => {
  let calls = 0
  const result = await createOrcidWork(config, ORCID, TOKEN, input, {
    fetchImpl: async () => {
      calls += 1
      return new Response(null, { status: 403 })
    },
  })
  assert.deepEqual(result, { ok: false, reason: "unauthorized" })
  assert.equal(calls, 1)
})

test("ORCID works: un create sin Location es invalid_response", async () => {
  const result = await createOrcidWork(config, ORCID, TOKEN, input, {
    fetchImpl: async () => new Response(null, { status: 201 }),
  })
  assert.deepEqual(result, { ok: false, reason: "invalid_response" })
})

test("ORCID works: errores de red y respuestas no esperadas fallan cerrado", async () => {
  const network = await createOrcidWork(config, ORCID, TOKEN, input, {
    fetchImpl: async () => { throw new Error("offline") },
  })
  assert.deepEqual(network, { ok: false, reason: "unavailable" })

  const wrongStatus = await updateOrcidWork(config, ORCID, TOKEN, "1", input, {
    fetchImpl: async () => new Response(null, { status: 202 }),
  })
  assert.deepEqual(wrongStatus, { ok: false, reason: "unavailable" })
})

test("ORCID works: delete exige 204 y valida el put-code", async () => {
  let captured
  const ok = await deleteOrcidWork(config, ORCID, TOKEN, "777", {
    fetchImpl: async (url, init) => {
      captured = { url: String(url), init }
      return new Response(null, { status: 204 })
    },
  })
  assert.deepEqual(ok, { ok: true })
  assert.equal(captured.init.method, "DELETE")
  assert.match(captured.url, /\/work\/777$/u)

  const invalid = await deleteOrcidWork(config, ORCID, TOKEN, "no-put-code", {
    fetchImpl: async () => new Response(null, { status: 204 }),
  })
  assert.deepEqual(invalid, { ok: false, reason: "invalid_input" })
})

test("ORCID works: un token con forma inválida no llega a la red", async () => {
  let called = false
  const result = await createOrcidWork(config, ORCID, "bad token", input, {
    fetchImpl: async () => {
      called = true
      return new Response(null, { status: 201 })
    },
  })
  assert.deepEqual(result, { ok: false, reason: "unauthorized" })
  assert.equal(called, false)
})
