import { Buffer } from "node:buffer"
import { createHash } from "node:crypto"
import { normalizeRepositoryPath } from "./policy.ts"

export const GITHUB_EVIDENCE_VERSION = "TAMV-GITHUB-PR-EVIDENCE-1.0.0"
export const GITHUB_MAX_FILES = 200
export const GITHUB_MAX_FILE_BYTES = 512 * 1024

export interface GithubEvidenceFile {
  path: string
  previousPath: string | null
  status: "added" | "removed" | "modified" | "renamed" | "copied"
  blobSha: string
  contentSha256: string
  content: string
}

export interface GithubPullRequestSnapshot {
  repository: string
  number: number
  headSha: string
  baseSha: string
  diffSha256: string
  files: GithubEvidenceFile[]
  authorLogin: string
  state: "open" | "closed"
  merged: boolean
  evidenceVersion: typeof GITHUB_EVIDENCE_VERSION
}

export type DatabaseMigrationClassification = "required" | "not_required" | "unknown"

export interface DatabaseMigrationEvidence {
  classification: DatabaseMigrationClassification
  required: boolean
  reason: string
}

export class GithubEvidenceError extends Error {
  readonly code: GithubEvidenceErrorCode

  constructor(code: GithubEvidenceErrorCode) {
    super(code)
    this.name = "GithubEvidenceError"
    this.code = code
  }
}

export type GithubEvidenceErrorCode =
  | "configuration_missing"
  | "invalid_repository"
  | "request_failed"
  | "response_too_large"
  | "invalid_response"
  | "head_sha_mismatch"
  | "base_sha_mismatch"
  | "file_limit_exceeded"
  | "invalid_file"
  | "blob_too_large"
  | "blob_sha_mismatch"
  | "invalid_base64"
  | "unsupported_binary"

const REPOSITORY_PATTERN = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/u
const LOGIN_PATTERN = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?(?:\[bot\])?$/u
const SHA_PATTERN = /^[a-fA-F0-9]{40}$/u
const FILE_STATUSES = new Set(["added", "removed", "modified", "renamed", "copied"])
const CONTROL_CHARACTERS = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/u
const SQL_PATH = /\.sql$/iu
const MIGRATION_PATH = /(?:^|\/)(?:migrations?|drizzle)(?:\/|$)/iu
const SCHEMA_PATH = /(?:^|\/)(?:db|database)\/schema\.[cm]?[jt]s$/iu
const DDL_CONTENT = /\b(?:CREATE(?:\s+(?:OR\s+REPLACE|UNIQUE|TEMP|TEMPORARY|MATERIALIZED))*|ALTER|DROP|TRUNCATE|RENAME)\s+(?:TABLE|INDEX|VIEW|SEQUENCE|TYPE|TRIGGER|FUNCTION|SCHEMA|DATABASE)\b/iu

export async function fetchGithubPullRequestSnapshot(input: {
  repository: string
  number: number
  headSha?: string
  baseSha?: string
  token?: string
  fetchImpl?: typeof fetch
}): Promise<GithubPullRequestSnapshot> {
  const repository = input.repository.trim()
  if (!REPOSITORY_PATTERN.test(repository)) throw new GithubEvidenceError("invalid_repository")
  if (!Number.isSafeInteger(input.number) || input.number <= 0) throw new GithubEvidenceError("invalid_response")
  if ((input.headSha !== undefined && !SHA_PATTERN.test(input.headSha))
    || (input.baseSha !== undefined && !SHA_PATTERN.test(input.baseSha))) {
    throw new GithubEvidenceError("invalid_response")
  }

  const token = input.token?.trim() || process.env.GITHUB_TOKEN?.trim()
  if (!token) throw new GithubEvidenceError("configuration_missing")
  const fetchImpl = input.fetchImpl ?? fetch
  const request = async (path: string): Promise<unknown> => {
    let response: Response
    try {
      response = await fetchImpl(`https://api.github.com${path}`, {
        headers: {
          Accept: "application/vnd.github+json",
          Authorization: `Bearer ${token}`,
          "X-GitHub-Api-Version": "2022-11-28",
        },
        cache: "no-store",
        signal: AbortSignal.timeout(15_000),
      })
    } catch {
      throw new GithubEvidenceError("request_failed")
    }
    if (!response.ok) throw new GithubEvidenceError("request_failed")
    const text = await response.text()
    if (Buffer.byteLength(text, "utf8") > 8 * 1024 * 1024) throw new GithubEvidenceError("response_too_large")
    try {
      return JSON.parse(text) as unknown
    } catch {
      throw new GithubEvidenceError("invalid_response")
    }
  }

  const pullRequest = asRecord(await request(`/repos/${repository}/pulls/${input.number}`))
  const headSha = readSha(asRecord(pullRequest.head).sha)
  const baseSha = readSha(asRecord(pullRequest.base).sha)
  const authorLogin = readString(asRecord(pullRequest.user).login)
  const state = readString(pullRequest.state)
  const merged = pullRequest.merged
  if (!headSha || !baseSha || !authorLogin || !LOGIN_PATTERN.test(authorLogin)
    || (state !== "open" && state !== "closed") || typeof merged !== "boolean") {
    throw new GithubEvidenceError("invalid_response")
  }
  if (input.headSha && headSha !== input.headSha.toLowerCase()) throw new GithubEvidenceError("head_sha_mismatch")
  if (input.baseSha && baseSha !== input.baseSha.toLowerCase()) throw new GithubEvidenceError("base_sha_mismatch")

  const changedFiles: Array<Record<string, unknown>> = []
  for (let page = 1; page <= 3; page += 1) {
    const payload = await request(`/repos/${repository}/pulls/${input.number}/files?per_page=100&page=${page}`)
    if (!Array.isArray(payload)) throw new GithubEvidenceError("invalid_response")
    if (payload.length > 100) throw new GithubEvidenceError("response_too_large")
    if (page === 3 && payload.length > 0) throw new GithubEvidenceError("file_limit_exceeded")
    for (const entry of payload) {
      const file = asRecord(entry)
      changedFiles.push(file)
      if (changedFiles.length > GITHUB_MAX_FILES) throw new GithubEvidenceError("file_limit_exceeded")
    }
    if (payload.length < 100) break
  }
  if (changedFiles.length === 0) throw new GithubEvidenceError("invalid_response")

  const files: GithubEvidenceFile[] = []
  const seenPaths = new Set<string>()
  for (const file of changedFiles) {
    const path = normalizeRepositoryPath(readString(file.filename) ?? "")
    const previousPath = normalizeRepositoryPath(readOptionalString(file.previous_filename) ?? "")
    const status = readString(file.status)
    const blobSha = readSha(file.sha)
    if (!path || seenPaths.has(path) || !blobSha || !status || !FILE_STATUSES.has(status)) throw new GithubEvidenceError("invalid_file")
    if (previousPath === null && file.previous_filename !== undefined && file.previous_filename !== null) throw new GithubEvidenceError("invalid_file")
    seenPaths.add(path)

    let content = ""
    let contentSha256: string
    if (status === "removed") {
      contentSha256 = createHash("sha256").update("", "utf8").digest("hex")
    } else {
      const blob = asRecord(await request(`/repos/${repository}/git/blobs/${blobSha}`))
      if (readSha(blob.sha) !== blobSha) throw new GithubEvidenceError("blob_sha_mismatch")
      if (blob.encoding !== "base64") throw new GithubEvidenceError("invalid_base64")
      const size = readNonNegativeInteger(blob.size)
      const encoded = typeof blob.content === "string" ? blob.content : null
      if (size === null || size > GITHUB_MAX_FILE_BYTES || encoded === null) throw new GithubEvidenceError("blob_too_large")
      const normalized = encoded.replace(/\s/gu, "")
      if (normalized.length % 4 !== 0 || !/^[A-Za-z0-9+/]*={0,2}$/u.test(normalized)) {
        throw new GithubEvidenceError("invalid_base64")
      }
      const bytes = Buffer.from(normalized, "base64")
      if (bytes.length !== size || bytes.toString("base64") !== normalized) throw new GithubEvidenceError("invalid_base64")
      try {
        content = new TextDecoder("utf-8", { fatal: true }).decode(bytes)
      } catch {
        throw new GithubEvidenceError("unsupported_binary")
      }
      if (CONTROL_CHARACTERS.test(content)) throw new GithubEvidenceError("unsupported_binary")
      contentSha256 = createHash("sha256").update(bytes).digest("hex")
    }

    files.push({
      path,
      previousPath,
      status: status as GithubEvidenceFile["status"],
      blobSha,
      contentSha256,
      content,
    })
  }

  files.sort((left, right) => (
    left.path.localeCompare(right.path, "en")
    || (left.previousPath ?? "").localeCompare(right.previousPath ?? "", "en")
    || left.status.localeCompare(right.status, "en")
  ))
  const diffSha256 = hashDiff(files)
  return {
    repository,
    number: input.number,
    headSha,
    baseSha,
    diffSha256,
    files,
    authorLogin,
    state,
    merged,
    evidenceVersion: GITHUB_EVIDENCE_VERSION,
  }
}

export function hashGithubDiff(files: readonly GithubEvidenceFile[]): string {
  return hashDiff(files)
}

export function classifyDatabaseMigration(files: readonly GithubEvidenceFile[]): DatabaseMigrationEvidence {
  if (files.length === 0) {
    return { classification: "unknown", required: true, reason: "diff_sin_archivos" }
  }
  for (const file of files) {
    const paths = file.previousPath ? [file.path, file.previousPath] : [file.path]
    if (paths.some((path) => SQL_PATH.test(path)
      || MIGRATION_PATH.test(path)
      || SCHEMA_PATH.test(path))
      || DDL_CONTENT.test(file.content)) {
      return { classification: "required", required: true, reason: `archivo:${file.path}` }
    }
  }
  return { classification: "not_required", required: false, reason: "sin_evidencia_de_migracion" }
}

export function readScannedDiffSha256(value: unknown): string | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null
  const candidate = (value as Record<string, unknown>).diffSha256
  return typeof candidate === "string" && /^[a-f0-9]{64}$/u.test(candidate) ? candidate : null
}

function hashDiff(files: readonly GithubEvidenceFile[]): string {
  const canonical = [...files]
    .sort((left, right) => (
      left.path.localeCompare(right.path, "en")
      || (left.previousPath ?? "").localeCompare(right.previousPath ?? "", "en")
      || left.status.localeCompare(right.status, "en")
    ))
    .map((file) => ({
      path: file.path,
      previousPath: file.previousPath,
      status: file.status,
      blobSha: file.blobSha,
      contentSha256: file.contentSha256,
    }))
  return createHash("sha256").update(JSON.stringify(canonical), "utf8").digest("hex")
}

function asRecord(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new GithubEvidenceError("invalid_response")
  return value as Record<string, unknown>
}

function readString(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null
}

function readOptionalString(value: unknown): string | null {
  return value === undefined || value === null ? null : readString(value)
}

function readSha(value: unknown): string | null {
  return typeof value === "string" && SHA_PATTERN.test(value) ? value.toLowerCase() : null
}

function readNonNegativeInteger(value: unknown): number | null {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : null
}
