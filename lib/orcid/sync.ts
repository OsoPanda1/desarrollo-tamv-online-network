import "server-only"

import { randomUUID } from "node:crypto"
import { and, desc, eq } from "drizzle-orm"
import { db } from "@/lib/db"
import { orcidApiEvents, orcidWorkSyncs, researchProposals } from "@/lib/db/schema"
import { getSiteOrigin } from "@/lib/seo"
import { loadOrcidConfig, WRITE_SCOPE } from "./config.ts"
import { getOrcidAccessToken } from "./service.ts"
import {
  createOrcidWork,
  normalizeOrcidWorkInput,
  updateOrcidWork,
  type OrcidWorkInput,
  type OrcidWorkType,
  type OrcidWorkVisibility,
} from "./works.ts"

export type OrcidSyncErrorCode =
  | "orcid_not_configured"
  | "proposal_not_found"
  | "proposal_not_published"
  | "write_not_authorized"
  | "orcid_not_linked"
  | "token_expired"
  | "invalid_source"
  | "sync_failed"

export class OrcidSyncError extends Error {
  readonly code: OrcidSyncErrorCode

  constructor(code: OrcidSyncErrorCode, message: string) {
    super(message)
    this.name = "OrcidSyncError"
    this.code = code
  }
}

export interface OrcidWorkSyncView {
  readonly proposalId: string
  readonly status: "pending" | "synced" | "failed" | "deleted"
  readonly putCode: string | null
  readonly visibility: OrcidWorkVisibility | null
  readonly lastHttpStatus: number | null
  readonly lastError: string | null
  readonly lastSyncedAtUtc: string | null
}

const PROPOSAL_TYPE_MAP: Readonly<Record<string, OrcidWorkType>> = {
  article: "journal-article",
  dataset: "data-set",
  thesis: "dissertation",
  report: "report",
  prototype: "software",
  course: "other",
  other: "other",
}

function proposalYear(date: Date | null): number {
  return (date ?? new Date()).getUTCFullYear()
}

function extractDoi(value: string | null): string | null {
  if (!value) return null
  try {
    const url = new URL(value)
    if (url.hostname === "doi.org" || url.hostname === "dx.doi.org") {
      const doi = decodeURIComponent(url.pathname.replace(/^\/+/u, ""))
      return doi || null
    }
  } catch {
    // Fall through to the textual pattern.
  }
  const match = value.match(/10\.[0-9]{4,9}\/[-._;()/:A-Z0-9]+/iu)
  return match?.[0] ?? null
}

/** URL pública y estable para la obra. Usa la fuente si es HTTP(S). */
export function proposalWorkUrl(input: { id: string; sourceUrl: string | null }): string {
  if (input.sourceUrl) {
    try {
      const url = new URL(input.sourceUrl)
      if ((url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password) {
        return input.sourceUrl
      }
    } catch {
      // Ignore malformed source URLs and use the local publication shelf.
    }
  }
  return `${getSiteOrigin()}/investigacion/publicaciones#proposal-${encodeURIComponent(input.id)}`
}

export function toOrcidWorkInput(proposal: {
  id: string
  title: string
  proposalType: string
  sourceUrl: string | null
  publishedAt: Date | null
  updatedAt: Date
}): OrcidWorkInput | null {
  const date = proposal.publishedAt ?? proposal.updatedAt
  return normalizeOrcidWorkInput({
    title: proposal.title,
    type: PROPOSAL_TYPE_MAP[proposal.proposalType] ?? "other",
    year: proposalYear(date),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
    doi: extractDoi(proposal.sourceUrl),
    url: proposalWorkUrl(proposal),
  })
}

function toSyncView(row: typeof orcidWorkSyncs.$inferSelect): OrcidWorkSyncView {
  return {
    proposalId: row.proposalId,
    status: row.status as OrcidWorkSyncView["status"],
    putCode: row.putCode,
    visibility: (row.visibility as OrcidWorkVisibility | null) ?? null,
    lastHttpStatus: row.lastHttpStatus,
    lastError: row.lastError,
    lastSyncedAtUtc: row.lastSyncedAt?.toISOString() ?? null,
  }
}

async function recordEvent(input: {
  userId: string
  orcid: string
  operation: "work.create" | "work.update" | "work.delete"
  status: "ok" | "failed"
  httpStatus: number | null
  putCode: string | null
  proposalId: string
}): Promise<void> {
  try {
    await db.insert(orcidApiEvents).values({
      id: randomUUID(),
      userId: input.userId,
      orcid: input.orcid,
      operation: input.operation,
      status: input.status,
      httpStatus: input.httpStatus,
      putCode: input.putCode,
      proposalId: input.proposalId,
    })
  } catch {
    // The audit log must not turn a successful write into an error for the user.
  }
}

export async function getProposalOrcidSync(userId: string, proposalId: string): Promise<OrcidWorkSyncView | null> {
  const [row] = await db
    .select()
    .from(orcidWorkSyncs)
    .where(and(eq(orcidWorkSyncs.userId, userId), eq(orcidWorkSyncs.proposalId, proposalId)))
    .orderBy(desc(orcidWorkSyncs.updatedAt))
    .limit(1)
  return row ? toSyncView(row) : null
}

/**
 * Sincroniza una propuesta publicada con el registro ORCID del autor. Solo usa
 * el token del usuario; nunca acepta un ORCID o un token desde el cliente.
 */
export async function syncProposalToOrcid(userId: string, proposalId: string): Promise<OrcidWorkSyncView> {
  const [proposal] = await db
    .select({
      id: researchProposals.id,
      title: researchProposals.title,
      proposalType: researchProposals.proposalType,
      status: researchProposals.status,
      visibility: researchProposals.visibility,
      shareConsent: researchProposals.shareConsent,
      sourceUrl: researchProposals.sourceUrl,
      publishedAt: researchProposals.publishedAt,
      updatedAt: researchProposals.updatedAt,
    })
    .from(researchProposals)
    .where(and(eq(researchProposals.id, proposalId), eq(researchProposals.userId, userId)))
    .limit(1)
  if (!proposal) throw new OrcidSyncError("proposal_not_found", "La propuesta no existe o no pertenece al usuario.")
  if (proposal.status !== "published") {
    throw new OrcidSyncError("proposal_not_published", "Solo las propuestas publicadas pueden sincronizarse.")
  }

  const configResult = loadOrcidConfig(process.env, {
    allowLoopbackRedirect: process.env.NODE_ENV === "development",
  })
  if (!configResult.ok) {
    throw new OrcidSyncError("orcid_not_configured", "La integración ORCID no está configurada.")
  }
  const config = configResult.config

  let access: Awaited<ReturnType<typeof getOrcidAccessToken>>
  try {
    access = await getOrcidAccessToken(userId)
  } catch (error) {
    const code = (error as { code?: string } | null)?.code
    if (code === "orcid_token_expired") {
      throw new OrcidSyncError("token_expired", "El acceso a ORCID caducó; vuelve a vincular la cuenta.")
    }
    if (code === "orcid_not_configured" || code === "orcid_storage_not_configured") {
      throw new OrcidSyncError("orcid_not_configured", "La integración ORCID no está configurada o no puede cifrar tokens.")
    }
    throw new OrcidSyncError("orcid_not_linked", "No hay una cuenta ORCID activa.")
  }

  const granted = ` ${access.scope} `.includes(` ${WRITE_SCOPE} `)
  if (!granted || !config.scopes.includes(WRITE_SCOPE)) {
    throw new OrcidSyncError(
      "write_not_authorized",
      "La cuenta ORCID no autorizó la escritura de obras (/activities/update).",
    )
  }

  const input = toOrcidWorkInput(proposal)
  if (!input) throw new OrcidSyncError("invalid_source", "La propuesta no tiene metadatos suficientes para ORCID.")

  const visibility: OrcidWorkVisibility =
    proposal.visibility === "public" && proposal.shareConsent ? "public" : "private"

  const [existing] = await db
    .select({ putCode: orcidWorkSyncs.putCode })
    .from(orcidWorkSyncs)
    .where(and(
      eq(orcidWorkSyncs.proposalId, proposalId),
      eq(orcidWorkSyncs.connectionId, access.connectionId),
    ))
    .limit(1)

  const operation = existing?.putCode ? "work.update" : "work.create"
  const result = existing?.putCode
    ? await updateOrcidWork(config, access.orcid, access.accessToken, existing.putCode, input, { visibility })
    : await createOrcidWork(config, access.orcid, access.accessToken, input, { visibility })

  const now = new Date()
  if (!result.ok) {
    const message = result.reason === "unauthorized"
      ? "ORCID rechazó el permiso de escritura."
      : result.reason === "invalid_input"
        ? "Los metadatos de la obra no son válidos."
        : "ORCID no confirmó la escritura de la obra."
    try {
      await db
        .insert(orcidWorkSyncs)
        .values({
          id: randomUUID(),
          userId,
          connectionId: access.connectionId,
          proposalId,
          orcid: access.orcid,
          putCode: existing?.putCode ?? null,
          status: "failed",
          visibility,
          lastHttpStatus: null,
          lastError: result.reason,
          lastSyncedAt: null,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: [orcidWorkSyncs.proposalId, orcidWorkSyncs.connectionId],
          set: {
            status: "failed",
            lastHttpStatus: null,
            lastError: result.reason,
            updatedAt: now,
          },
        })
    } catch {
      // Keep the original failure even if the local trace cannot be stored.
    }
    await recordEvent({
      userId,
      orcid: access.orcid,
      operation,
      status: "failed",
      httpStatus: null,
      putCode: existing?.putCode ?? null,
      proposalId,
    })
    if (result.reason === "unauthorized") {
      throw new OrcidSyncError("write_not_authorized", message)
    }
    throw new OrcidSyncError("sync_failed", message)
  }

  const [row] = await db
    .insert(orcidWorkSyncs)
    .values({
      id: randomUUID(),
      userId,
      connectionId: access.connectionId,
      proposalId,
      orcid: access.orcid,
      putCode: result.putCode,
      status: "synced",
      visibility,
      lastHttpStatus: operation === "work.create" ? 201 : 200,
      lastError: null,
      lastSyncedAt: now,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: [orcidWorkSyncs.proposalId, orcidWorkSyncs.connectionId],
      set: {
        putCode: result.putCode,
        status: "synced",
        visibility,
        lastHttpStatus: operation === "work.create" ? 201 : 200,
        lastError: null,
        lastSyncedAt: now,
        updatedAt: now,
      },
    })
    .returning()

  await recordEvent({
    userId,
    orcid: access.orcid,
    operation,
    status: "ok",
    httpStatus: operation === "work.create" ? 201 : 200,
    putCode: result.putCode,
    proposalId,
  })

  if (!row) throw new OrcidSyncError("sync_failed", "No se pudo guardar la referencia de la obra.")
  return toSyncView(row)
}
