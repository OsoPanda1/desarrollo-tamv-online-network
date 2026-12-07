/**
 * Escritura de obras en el registro ORCID mediante la API de miembro v3.0.
 *
 * Solo se usa con un access token obtenido por OAuth y con el alcance
 * `/activities/update`. El `put-code` que devuelve ORCID se conserva para que
 * una nueva sincronización actualice la misma obra en lugar de duplicarla.
 *
 * Este módulo no registra tokens ni cuerpos de respuesta. La validación ocurre
 * antes de cualquier petición y los fallos se devuelven como un motivo cerrado.
 */

import { isValidOrcid, normalizeOrcid } from "../identifiers.ts"
import type { OrcidOAuthConfig } from "./config.ts"

export const ORCID_WORK_TYPES = [
  "journal-article",
  "conference-paper",
  "book",
  "book-chapter",
  "data-set",
  "software",
  "dissertation",
  "report",
  "other",
] as const

export type OrcidWorkType = (typeof ORCID_WORK_TYPES)[number]
export type OrcidWorkVisibility = "public" | "limited" | "private"

export interface OrcidWorkInput {
  readonly title: string
  readonly type: OrcidWorkType
  readonly year: number
  readonly month?: number | null
  readonly day?: number | null
  readonly doi?: string | null
  readonly url: string
  readonly journalTitle?: string | null
}

export type OrcidWorkWriteReason =
  | "invalid_input"
  | "unauthorized"
  | "unavailable"
  | "invalid_response"

export type OrcidWorkWriteResult =
  | { readonly ok: true; readonly putCode: string }
  | { readonly ok: false; readonly reason: OrcidWorkWriteReason }

type FetchImplementation = typeof fetch

interface OrcidWorkWriteOptions {
  readonly fetchImpl?: FetchImplementation
  readonly putCode?: string | null
  readonly visibility?: OrcidWorkVisibility
}

const MAX_TITLE = 500
const MAX_JOURNAL = 300
const MAX_URL = 2_000
const PUT_CODE_PATTERN = /^[0-9]{1,20}$/u
const TOKEN_PATTERN = /^[A-Za-z0-9._~-]{8,4096}$/u
const DOI_PATTERN = /^10\.[0-9]{4,9}\/[-._;()/:A-Z0-9]+$/iu

function cleanText(value: string | null | undefined, max: number): string | null {
  if (typeof value !== "string") return null
  const trimmed = value.trim()
  if (!trimmed) return null
  return trimmed.slice(0, max)
}

function validHttpUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return (url.protocol === "https:" || url.protocol === "http:")
      && !url.username
      && !url.password
      && value.length <= MAX_URL
  } catch {
    return false
  }
}

function validYear(value: number): boolean {
  return Number.isInteger(value) && value >= 1000 && value <= 9999
}

/** Normaliza y valida la entrada antes de construir el cuerpo ORCID. */
export function normalizeOrcidWorkInput(input: OrcidWorkInput): OrcidWorkInput | null {
  const title = cleanText(input.title, MAX_TITLE)
  const url = cleanText(input.url, MAX_URL)
  if (!title || !url || !validHttpUrl(url)) return null
  if (!ORCID_WORK_TYPES.includes(input.type)) return null
  if (!validYear(input.year)) return null
  if (input.month != null && (!Number.isInteger(input.month) || input.month < 1 || input.month > 12)) return null
  if (input.day != null && (!Number.isInteger(input.day) || input.day < 1 || input.day > 31)) return null

  const doi = cleanText(input.doi, 255)
  if (doi && !DOI_PATTERN.test(doi)) return null

  return {
    title,
    type: input.type,
    year: input.year,
    month: input.month ?? null,
    day: input.day ?? null,
    doi: doi ? doi.toLowerCase() : null,
    url,
    journalTitle: cleanText(input.journalTitle, MAX_JOURNAL),
  }
}

/** Cuerpo JSON tal como lo espera `POST/PUT /v3.0/{orcid}/work`. */
export function toOrcidWorkPayload(input: OrcidWorkInput): Record<string, unknown> {
  const normalized = normalizeOrcidWorkInput(input)
  if (!normalized) throw new TypeError("orcid_work_invalid")

  const externalIds: Record<string, unknown>[] = []
  if (normalized.doi) {
    externalIds.push({
      "external-id-type": "doi",
      "external-id-value": normalized.doi,
      "external-id-url": { value: `https://doi.org/${normalized.doi}` },
      "external-id-relationship": "self",
    })
  }
  externalIds.push({
    "external-id-type": "uri",
    "external-id-value": normalized.url,
    "external-id-url": { value: normalized.url },
    "external-id-relationship": "self",
  })

  const publicationDate: Record<string, unknown> = {
    year: { value: String(normalized.year) },
  }
  if (normalized.month != null) publicationDate.month = { value: String(normalized.month).padStart(2, "0") }
  if (normalized.day != null) publicationDate.day = { value: String(normalized.day).padStart(2, "0") }

  return {
    title: { title: { value: normalized.title } },
    type: normalized.type,
    "publication-date": publicationDate,
    "external-ids": { "external-id": externalIds },
    url: { value: normalized.url },
    ...(normalized.journalTitle ? { "journal-title": { value: normalized.journalTitle } } : {}),
  }
}

function readPutCode(response: Response): string | null {
  const location = response.headers.get("location")
  if (!location) return null
  const candidate = location.split("/").filter(Boolean).at(-1) ?? ""
  return PUT_CODE_PATTERN.test(candidate) ? candidate : null
}

function workUrl(config: OrcidOAuthConfig, orcid: string, putCode: string | null): string {
  const base = `${config.memberApiBaseUrl.replace(/\/+$/u, "")}/${orcid}/work`
  return putCode ? `${base}/${putCode}` : base
}

async function callOrcid(
  config: OrcidOAuthConfig,
  orcid: string,
  accessToken: string,
  input: OrcidWorkInput,
  options: OrcidWorkWriteOptions,
  method: "POST" | "PUT",
): Promise<OrcidWorkWriteResult> {
  const normalizedOrcid = normalizeOrcid(orcid)
  if (!isValidOrcid(normalizedOrcid)) return { ok: false, reason: "invalid_input" }
  if (!TOKEN_PATTERN.test(accessToken)) return { ok: false, reason: "unauthorized" }
  if (options.putCode && !PUT_CODE_PATTERN.test(options.putCode)) {
    return { ok: false, reason: "invalid_input" }
  }
  if (options.visibility && !["public", "limited", "private"].includes(options.visibility)) {
    return { ok: false, reason: "invalid_input" }
  }

  let body: string
  try {
    body = JSON.stringify(toOrcidWorkPayload(input))
  } catch {
    return { ok: false, reason: "invalid_input" }
  }

  const target = new URL(workUrl(config, normalizedOrcid, options.putCode ?? null))
  if (options.visibility) target.searchParams.set("visibility", options.visibility)

  let response: Response
  try {
    response = await (options.fetchImpl ?? fetch)(target.toString(), {
      method,
      headers: {
        Accept: "application/vnd.orcid+json",
        "Content-Type": "application/vnd.orcid+json",
        Authorization: `Bearer ${accessToken}`,
      },
      body,
      signal: AbortSignal.timeout(15_000),
      cache: "no-store",
    })
  } catch {
    return { ok: false, reason: "unavailable" }
  }

  if (response.status === 401 || response.status === 403) return { ok: false, reason: "unauthorized" }
  if (method === "POST" && response.status !== 201) return { ok: false, reason: "unavailable" }
  if (method === "PUT" && response.status !== 200) return { ok: false, reason: "unavailable" }

  const putCode = response.headers.get("location")
    ? readPutCode(response)
    : options.putCode ?? null
  if (!putCode) return { ok: false, reason: "invalid_response" }
  return { ok: true, putCode }
}

/** Crea una obra nueva. Devuelve el `put-code` del encabezado Location. */
export async function createOrcidWork(
  config: OrcidOAuthConfig,
  orcid: string,
  accessToken: string,
  input: OrcidWorkInput,
  options: Omit<OrcidWorkWriteOptions, "putCode"> = {},
): Promise<OrcidWorkWriteResult> {
  return callOrcid(config, orcid, accessToken, input, { ...options, putCode: null }, "POST")
}

/** Actualiza una obra existente usando el `put-code` guardado. */
export async function updateOrcidWork(
  config: OrcidOAuthConfig,
  orcid: string,
  accessToken: string,
  putCode: string,
  input: OrcidWorkInput,
  options: Omit<OrcidWorkWriteOptions, "putCode"> = {},
): Promise<OrcidWorkWriteResult> {
  return callOrcid(config, orcid, accessToken, input, { ...options, putCode }, "PUT")
}

export type OrcidWorkDeleteResult =
  | { readonly ok: true }
  | { readonly ok: false; readonly reason: OrcidWorkWriteReason }

/** Elimina una obra creada por TAMV para no dejar duplicados al desvincular. */
export async function deleteOrcidWork(
  config: OrcidOAuthConfig,
  orcid: string,
  accessToken: string,
  putCode: string,
  options: { readonly fetchImpl?: FetchImplementation } = {},
): Promise<OrcidWorkDeleteResult> {
  const normalizedOrcid = normalizeOrcid(orcid)
  if (!isValidOrcid(normalizedOrcid) || !PUT_CODE_PATTERN.test(putCode)) {
    return { ok: false, reason: "invalid_input" }
  }
  if (!TOKEN_PATTERN.test(accessToken)) return { ok: false, reason: "unauthorized" }

  let response: Response
  try {
    response = await (options.fetchImpl ?? fetch)(workUrl(config, normalizedOrcid, putCode), {
      method: "DELETE",
      headers: {
        Accept: "application/vnd.orcid+json",
        Authorization: `Bearer ${accessToken}`,
      },
      signal: AbortSignal.timeout(15_000),
      cache: "no-store",
    })
  } catch {
    return { ok: false, reason: "unavailable" }
  }
  if (response.status === 401 || response.status === 403) return { ok: false, reason: "unauthorized" }
  if (response.status !== 204) return { ok: false, reason: "unavailable" }
  return { ok: true }
}
