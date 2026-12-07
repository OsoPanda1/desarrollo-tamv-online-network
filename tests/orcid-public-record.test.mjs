import assert from "node:assert/strict"
import test from "node:test"

import {
  fetchOrcidPublicRecord,
  parseOrcidEmployments,
  parseOrcidPerson,
  parseOrcidWorks,
} from "../lib/orcid/public-record.ts"

const ORCID = "0000-0002-1825-0097"

test("ORCID public: el nombre prefiere credit-name y compone given/family", () => {
  assert.deepEqual(
    parseOrcidPerson({
      name: {
        "credit-name": { value: "Ada Lovelace" },
        "given-names": { value: "Ada" },
        "family-name": { value: "Byron" },
      },
      keywords: { keyword: [{ content: "computación" }, { content: "  " }] },
    }),
    { name: "Ada Lovelace", keywords: ["computación"] },
  )
  assert.deepEqual(
    parseOrcidPerson({ name: { "given-names": { value: "Ada" }, "family-name": { value: "Byron" } } }),
    { name: "Ada Byron", keywords: [] },
  )
  assert.deepEqual(parseOrcidPerson(null), { name: null, keywords: [] })
})

test("ORCID public: empleos y obras se leen de los grupos de ORCID", () => {
  assert.deepEqual(
    parseOrcidEmployments({
      "affiliation-group": [{
        summaries: [{
          "employment-summary": {
            organization: { name: "TAMV" },
            "role-title": "Investigadora",
            "department-name": "Ciencia abierta",
            "start-date": { year: { value: "2024" } },
          },
        }],
      }],
    }),
    [{
      organization: "TAMV",
      role: "Investigadora",
      department: "Ciencia abierta",
      startYear: 2024,
      endYear: null,
    }],
  )

  assert.deepEqual(
    parseOrcidWorks({
      group: [{
        "work-summary": [{
          title: { title: { value: "Una obra" } },
          type: "journal-article",
          "publication-date": { year: { value: "2026" } },
          "external-ids": {
            "external-id": [
              { "external-id-type": "doi", "external-id-value": "10.1234/ABC" },
            ],
          },
        }],
      }],
    }),
    [{ title: "Una obra", type: "journal-article", year: 2026, doi: "10.1234/ABC" }],
  )
})

test("ORCID public: un iD inválido no genera tráfico de red", async () => {
  let called = false
  const result = await fetchOrcidPublicRecord("0000-0000-0000-0000", {
    fetchImpl: async () => {
      called = true
      return new Response("{}", { status: 200 })
    },
  })
  assert.deepEqual(result, { ok: false, reason: "invalid_orcid" })
  assert.equal(called, false)
})

test("ORCID public: consulta person, employments y works sin Authorization", async () => {
  const calls = []
  const result = await fetchOrcidPublicRecord(ORCID, {
    baseUrl: "https://public.example/v3.0/",
    now: 0,
    fetchImpl: async (url, init) => {
      calls.push({ url: String(url), init })
      const path = new URL(String(url)).pathname
      const payload = path.endsWith("/person")
        ? { name: { "credit-name": { value: "Ada Lovelace" } }, keywords: { keyword: [] } }
        : path.endsWith("/employments")
          ? { "affiliation-group": [] }
          : { group: [] }
      return new Response(JSON.stringify(payload), { status: 200 })
    },
  })

  assert.equal(calls.length, 3)
  for (const call of calls) {
    assert.equal(call.init.headers.Authorization, undefined)
    assert.match(call.url, new RegExp(`^https://public\\.example/v3\\.0/${ORCID}/(person|employments|works)$`, "u"))
  }
  assert.deepEqual(result, {
    ok: true,
    record: {
      orcid: ORCID,
      name: "Ada Lovelace",
      keywords: [],
      employments: [],
      works: [],
      fetchedAt: "1970-01-01T00:00:00.000Z",
    },
  })
})

test("ORCID public: un fallo HTTP o un cuerpo no JSON se devuelve como motivo cerrado", async () => {
  const unavailable = await fetchOrcidPublicRecord(ORCID, {
    fetchImpl: async () => new Response("{}", { status: 503 }),
  })
  assert.deepEqual(unavailable, { ok: false, reason: "unavailable" })

  const invalid = await fetchOrcidPublicRecord(ORCID, {
    fetchImpl: async () => new Response("no-json", { status: 200 }),
  })
  assert.deepEqual(invalid, { ok: false, reason: "invalid_response" })

  const network = await fetchOrcidPublicRecord(ORCID, {
    fetchImpl: async () => { throw new Error("offline") },
  })
  assert.deepEqual(network, { ok: false, reason: "unavailable" })
})
