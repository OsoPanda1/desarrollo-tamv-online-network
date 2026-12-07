/**
 * Bounded, read-only reader for a public ORCID record.
 *
 * ORCID CSP criteria for Research Information Systems and Repository Systems
 * require reusing data that already lives on the researcher's ORCID record
 * instead of asking them to type it again. This module reads the free Public
 * API (`pub.orcid.org`), which needs no token and therefore cannot expose or
 * leak a member credential.
 *
 * Guarantees:
 * - the identifier is validated (format + check digit) before any request;
 * - the request is bounded by a timeout and sends no Authorization header;
 * - arrays and strings are capped so a hostile or broken response cannot grow
 *   memory without limit;
 * - failures return a closed reason instead of throwing into the caller;
 * - nothing is logged.
 */

import { isValidOrcid, normalizeOrcid } from "../identifiers.ts"

export const ORCID_PUBLIC_API_BASE = "https://pub.orcid.org/v3.0"
export const ORCID_PUBLIC_REQUEST_TIMEOUT_MS = 8_000

const MAX_ITEMS = 50
const MAX_TEXT = 300

type FetchImplementation = typeof fetch

export type OrcidPublicEmployment = {
  organization: string
  role: string | null
  department: string | null
  startYear: number | null
  endYear: number | null
}

export type OrcidPublicWork = {
  title: string
  type: string | null
  year: number | null
  doi: string | null
}

export type OrcidPublicRecord = {
  orcid: string
  name: string | null
  keywords: string[]
  employments: OrcidPublicEmployment[]
  works: OrcidPublicWork[]
  fetchedAt: string
}

export type OrcidPublicRecordResult =
  | { ok: true; record: OrcidPublicRecord }
  | { ok: false; reason: "invalid_orcid" | "unavailable" | "invalid_response" }

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : []
}

function cleanText(value: unknown): string | null {
  if (typeof value !== "string") return null
  const trimmed = value.trim()
  if (!trimmed) return null
  return trimmed.slice(0, MAX_TEXT)
}

/** ORCID returns `{ value: "..." }` nodes for most scalar fields. */
function nodeValue(value: unknown): string | null {
  return isRecord(value) ? cleanText(value.value) : null
}

/** A year may arrive as a node, a number or a numeric string. */
function nodeYear(value: unknown): number | null {
  const raw = isRecord(value) ? value.value : value
  const parsed = typeof raw === "number" ? raw : typeof raw === "string" ? Number(raw) : Number.NaN
  if (!Number.isInteger(parsed) || parsed < 1000 || parsed > 9999) return null
  return parsed
}

function dateYear(value: unknown): number | null {
  if (!isRecord(value)) return null
  return nodeYear(value.year)
}

export function parseOrcidPerson(payload: unknown): { name: string | null; keywords: string[] } {
  if (!isRecord(payload)) return { name: null, keywords: [] }

  const nameRecord = isRecord(payload.name) ? payload.name : null
  let name: string | null = null
  if (nameRecord) {
    const credit = nodeValue(nameRecord["credit-name"])
    const given = nodeValue(nameRecord["given-names"])
    const family = nodeValue(nameRecord["family-name"])
    const composed = [given, family].filter((part): part is string => Boolean(part)).join(" ")
    name = credit ?? (composed || null)
  }

  const keywordNode = isRecord(payload.keywords) ? payload.keywords.keyword : null
  const keywords: string[] = []
  for (const entry of asArray(keywordNode)) {
    const keyword = isRecord(entry) ? cleanText(entry.content) : null
    if (keyword) keywords.push(keyword)
    if (keywords.length >= MAX_ITEMS) break
  }

  return { name, keywords }
}

export function parseOrcidEmployments(payload: unknown): OrcidPublicEmployment[] {
  const employments: OrcidPublicEmployment[] = []
  if (!isRecord(payload)) return employments

  for (const group of asArray(payload["affiliation-group"])) {
    if (!isRecord(group)) continue
    for (const summary of asArray(group.summaries)) {
      if (!isRecord(summary)) continue
      const node = isRecord(summary["employment-summary"]) ? summary["employment-summary"] : null
      if (!node) continue

      const organization = isRecord(node.organization) ? cleanText(node.organization.name) : null
      if (!organization) continue

      employments.push({
        organization,
        role: cleanText(node["role-title"]),
        department: cleanText(node["department-name"]),
        startYear: dateYear(node["start-date"]),
        endYear: dateYear(node["end-date"]),
      })

      if (employments.length >= MAX_ITEMS) return employments
    }
  }

  return employments
}

function doiFromSummary(node: Record<string, unknown>): string | null {
  const external = isRecord(node["external-ids"]) ? node["external-ids"] : null
  if (!external) return null
  for (const entry of asArray(external["external-id"])) {
    if (!isRecord(entry)) continue
    if (cleanText(entry["external-id-type"])?.toLowerCase() !== "doi") continue
    const doi = cleanText(entry["external-id-value"])
    if (doi) return doi
  }
  return null
}

export function parseOrcidWorks(payload: unknown): OrcidPublicWork[] {
  const works: OrcidPublicWork[] = []
  if (!isRecord(payload)) return works

  for (const group of asArray(payload.group)) {
    if (!isRecord(group)) continue
    const summaries = asArray(group["work-summary"])
    const node = summaries.find(isRecord)
    if (!node) continue

    const titleRecord = isRecord(node.title) ? node.title : null
    const title = titleRecord && isRecord(titleRecord.title) ? cleanText(titleRecord.title.value) : null
    if (!title) continue

    works.push({
      title,
      type: cleanText(node.type),
      year: dateYear(node["publication-date"]),
      doi: doiFromSummary(node),
    })

    if (works.length >= MAX_ITEMS) return works
  }

  return works
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json()
  } catch {
    throw new TypeError("orcid_public_invalid_response")
  }
}

/**
 * Fetch the public parts of a record that a research system may reuse: public
 * name, keywords, employments and works. Never called with a token; the Public
 * API is read-only by design.
 */
export async function fetchOrcidPublicRecord(
  orcid: string,
  options: { fetchImpl?: FetchImplementation; now?: number; baseUrl?: string } = {},
): Promise<OrcidPublicRecordResult> {
  const normalized = normalizeOrcid(orcid)
  if (!isValidOrcid(normalized)) return { ok: false, reason: "invalid_orcid" }

  const fetchImpl = options.fetchImpl ?? fetch
  const now = options.now ?? Date.now()
  const baseUrl = (options.baseUrl ?? ORCID_PUBLIC_API_BASE).replace(/\/+$/u, "")
  const request = (path: string) =>
    fetchImpl(`${baseUrl}/${normalized}/${path}`, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(ORCID_PUBLIC_REQUEST_TIMEOUT_MS),
      cache: "no-store",
    })

  try {
    const responses = await Promise.all([request("person"), request("employments"), request("works")])
    if (!responses.every((response) => response.ok)) return { ok: false, reason: "unavailable" }

    const [person, employments, works] = await Promise.all(responses.map(readJson))
    const parsedPerson = parseOrcidPerson(person)

    return {
      ok: true,
      record: {
        orcid: normalized,
        name: parsedPerson.name,
        keywords: parsedPerson.keywords,
        employments: parseOrcidEmployments(employments),
        works: parseOrcidWorks(works),
        fetchedAt: new Date(now).toISOString(),
      },
    }
  } catch (error) {
    if (error instanceof TypeError && error.message === "orcid_public_invalid_response") {
      return { ok: false, reason: "invalid_response" }
    }
    return { ok: false, reason: "unavailable" }
  }
}
