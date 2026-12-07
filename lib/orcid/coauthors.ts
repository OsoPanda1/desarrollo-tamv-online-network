import "server-only"

import { createHash, randomBytes, randomUUID } from "node:crypto"
import { and, desc, eq, gt, inArray, sql } from "drizzle-orm"
import { db } from "@/lib/db"
import {
  orcidApiEvents,
  orcidCoauthorInvitations,
  researchProposals,
} from "@/lib/db/schema"
import { getActiveOrcidConnectionSecrets } from "./store.ts"

export const ORCID_INVITATION_TTL_MS = 14 * 24 * 60 * 60 * 1000
export const ORCID_INVITATION_TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/u
/** Cota para exportaciones por lote; evita respuestas sin límite. */
export const PUBLIC_COAUTHOR_LIMIT = 1_000
const EMAIL_PATTERN = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,63}$/u

export type OrcidInvitationErrorCode =
  | "proposal_not_found"
  | "proposal_not_published"
  | "invalid_email"
  | "too_many_invitations"
  | "invitation_invalid"
  | "invitation_expired"
  | "invitation_already_claimed"
  | "orcid_not_linked"
  | "storage_unavailable"

export class OrcidInvitationError extends Error {
  readonly code: OrcidInvitationErrorCode

  constructor(code: OrcidInvitationErrorCode, message: string) {
    super(message)
    this.name = "OrcidInvitationError"
    this.code = code
  }
}

export interface OrcidInvitationView {
  readonly id: string
  readonly email: string
  readonly displayName: string | null
  readonly status: "pending" | "authenticated" | "declined" | "expired"
  readonly orcid: string | null
  readonly expiresAtUtc: string
  readonly authenticatedAtUtc: string | null
  readonly createdAtUtc: string
}

export interface OrcidInvitationCreated extends OrcidInvitationView {
  /** Token en claro; se devuelve una sola vez al propietario. */
  readonly token: string
  readonly invitePath: string
}

function hashToken(token: string): string {
  return createHash("sha256").update("TAMV-ORCID-COAUTHOR-INVITE-V1\0", "utf8").update(token, "ascii").digest("hex")
}

function maskEmail(email: string): string {
  const [local, domain] = email.split("@")
  if (!local || !domain) return "***"
  const visible = local.slice(0, 1)
  return `${visible}${"*".repeat(Math.min(6, Math.max(1, local.length - 1)))}@${domain}`
}

/** Enmascara el correo en vistas de lectura; solo el propietario ve el valor completo. */
export function maskInvitationEmail(email: string): string {
  return maskEmail(email)
}

function toView(row: typeof orcidCoauthorInvitations.$inferSelect): OrcidInvitationView {
  return {
    id: row.id,
    email: row.email,
    displayName: row.displayName,
    status: row.status as OrcidInvitationView["status"],
    orcid: row.orcid,
    expiresAtUtc: row.expiresAt.toISOString(),
    authenticatedAtUtc: row.authenticatedAt?.toISOString() ?? null,
    createdAtUtc: row.createdAt.toISOString(),
  }
}

async function requireOwnedPublishedProposal(ownerUserId: string, proposalId: string) {
  const [proposal] = await db
    .select({ id: researchProposals.id, status: researchProposals.status, title: researchProposals.title })
    .from(researchProposals)
    .where(and(eq(researchProposals.id, proposalId), eq(researchProposals.userId, ownerUserId)))
    .limit(1)
  if (!proposal) throw new OrcidInvitationError("proposal_not_found", "La propuesta no existe o no te pertenece.")
  if (proposal.status !== "published") {
    throw new OrcidInvitationError("proposal_not_published", "Solo una propuesta publicada puede invitar coautores.")
  }
  return proposal
}

export async function createCoauthorInvitation(input: {
  ownerUserId: string
  proposalId: string
  email: string
  displayName?: string | null
}): Promise<OrcidInvitationCreated> {
  await requireOwnedPublishedProposal(input.ownerUserId, input.proposalId)
  const email = input.email.trim().toLowerCase()
  if (!EMAIL_PATTERN.test(email)) {
    throw new OrcidInvitationError("invalid_email", "El correo del coautor no tiene un formato válido.")
  }
  const displayName = input.displayName?.trim().slice(0, 200) || null

  const [pending] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(orcidCoauthorInvitations)
    .where(and(
      eq(orcidCoauthorInvitations.proposalId, input.proposalId),
      eq(orcidCoauthorInvitations.status, "pending"),
    ))
  if ((pending?.total ?? 0) >= 50) {
    throw new OrcidInvitationError("too_many_invitations", "Hay demasiadas invitaciones pendientes para esta obra.")
  }

  const token = randomBytes(32).toString("base64url")
  const now = new Date()
  const expiresAt = new Date(now.getTime() + ORCID_INVITATION_TTL_MS)

  try {
    const [row] = await db
      .insert(orcidCoauthorInvitations)
      .values({
        id: randomUUID(),
        proposalId: input.proposalId,
        ownerUserId: input.ownerUserId,
        email,
        displayName,
        tokenHash: hashToken(token),
        status: "pending",
        orcid: null,
        expiresAt,
        authenticatedAt: null,
        createdAt: now,
        updatedAt: now,
      })
      .returning()

    await db.insert(orcidApiEvents).values({
      id: randomUUID(),
      userId: input.ownerUserId,
      orcid: null,
      operation: "coauthor.invite",
      status: "ok",
      httpStatus: null,
      putCode: null,
      proposalId: input.proposalId,
    }).catch(() => undefined)

    if (!row) throw new OrcidInvitationError("storage_unavailable", "No se pudo guardar la invitación.")
    return {
      ...toView(row),
      token,
      invitePath: `/portal/invitaciones/orcid/${token}`,
    }
  } catch (error) {
    if (error instanceof OrcidInvitationError) throw error
    throw new OrcidInvitationError("storage_unavailable", "No se pudo guardar la invitación.")
  }
}

export async function listCoauthorInvitations(ownerUserId: string, proposalId: string): Promise<OrcidInvitationView[]> {
  await requireOwnedPublishedProposal(ownerUserId, proposalId)
  const rows = await db
    .select()
    .from(orcidCoauthorInvitations)
    .where(and(
      eq(orcidCoauthorInvitations.proposalId, proposalId),
      eq(orcidCoauthorInvitations.ownerUserId, ownerUserId),
    ))
    .orderBy(desc(orcidCoauthorInvitations.createdAt))
    .limit(100)
  return rows.map(toView)
}

export interface OrcidInvitationPublicView {
  readonly invitation: OrcidInvitationView
  readonly proposalTitle: string
  readonly maskedEmail: string
  readonly expired: boolean
}

/** Vista para la persona invitada; no expone el token ni el correo completo. */
export async function getCoauthorInvitationByToken(token: string): Promise<OrcidInvitationPublicView | null> {
  if (!ORCID_INVITATION_TOKEN_PATTERN.test(token)) return null
  const [row] = await db
    .select({
      invitation: orcidCoauthorInvitations,
      proposalTitle: researchProposals.title,
    })
    .from(orcidCoauthorInvitations)
    .innerJoin(researchProposals, eq(researchProposals.id, orcidCoauthorInvitations.proposalId))
    .where(eq(orcidCoauthorInvitations.tokenHash, hashToken(token)))
    .limit(1)
  if (!row) return null
  return {
    invitation: toView(row.invitation),
    proposalTitle: row.proposalTitle,
    maskedEmail: maskEmail(row.invitation.email),
    expired: row.invitation.status === "pending" && row.invitation.expiresAt.getTime() <= Date.now(),
  }
}

export async function claimCoauthorInvitation(userId: string, token: string): Promise<OrcidInvitationView> {
  if (!ORCID_INVITATION_TOKEN_PATTERN.test(token)) {
    throw new OrcidInvitationError("invitation_invalid", "La invitación no es válida.")
  }
  const secrets = await getActiveOrcidConnectionSecrets(userId)
  if (!secrets) {
    throw new OrcidInvitationError("orcid_not_linked", "Vincula tu ORCID antes de confirmar la coautoría.")
  }

  const tokenHash = hashToken(token)
  const now = new Date()
  const [existing] = await db
    .select()
    .from(orcidCoauthorInvitations)
    .where(eq(orcidCoauthorInvitations.tokenHash, tokenHash))
    .limit(1)
  if (!existing) throw new OrcidInvitationError("invitation_invalid", "La invitación no existe.")
  if (existing.status === "authenticated") {
    if (existing.orcid === secrets.orcid) return toView(existing)
    throw new OrcidInvitationError("invitation_already_claimed", "La invitación ya fue confirmada por otra identidad.")
  }
  if (existing.status !== "pending") {
    throw new OrcidInvitationError("invitation_invalid", "La invitación ya no está disponible.")
  }
  if (existing.expiresAt.getTime() <= now.getTime()) {
    await db.update(orcidCoauthorInvitations)
      .set({ status: "expired", updatedAt: now })
      .where(eq(orcidCoauthorInvitations.id, existing.id))
    throw new OrcidInvitationError("invitation_expired", "La invitación caducó.")
  }

  const [row] = await db
    .update(orcidCoauthorInvitations)
    .set({
      status: "authenticated",
      orcid: secrets.orcid,
      authenticatedAt: now,
      updatedAt: now,
    })
    .where(and(
      eq(orcidCoauthorInvitations.id, existing.id),
      eq(orcidCoauthorInvitations.status, "pending"),
      gt(orcidCoauthorInvitations.expiresAt, now),
    ))
    .returning()
  if (!row) throw new OrcidInvitationError("invitation_invalid", "La invitación ya no está disponible.")

  await db.insert(orcidApiEvents).values({
    id: randomUUID(),
    userId,
    orcid: secrets.orcid,
    operation: "coauthor.claim",
    status: "ok",
    httpStatus: null,
    putCode: null,
    proposalId: row.proposalId,
  }).catch(() => undefined)

  return toView(row)
}

/** Lista de coautores autenticados para exportación/metadatos. */
export async function listAuthenticatedCoauthors(proposalId: string): Promise<Array<{ email: string; orcid: string }>> {
  const rows = await db
    .select({ email: orcidCoauthorInvitations.email, orcid: orcidCoauthorInvitations.orcid })
    .from(orcidCoauthorInvitations)
    .where(and(
      eq(orcidCoauthorInvitations.proposalId, proposalId),
      eq(orcidCoauthorInvitations.status, "authenticated"),
    ))
    .limit(100)
  return rows.filter((row): row is { email: string; orcid: string } => Boolean(row.orcid))
}

/**
 * Variante por lote para exportaciones: evita una consulta por obra. Solo
 * incluye invitaciones confirmadas con un ORCID concreto.
 */
export async function listAuthenticatedCoauthorsForProposals(
  proposalIds: readonly string[],
): Promise<Map<string, Array<{ email: string; orcid: string }>>> {
  const result = new Map<string, Array<{ email: string; orcid: string }>>()
  if (proposalIds.length === 0) return result
  const rows = await db
    .select({
      proposalId: orcidCoauthorInvitations.proposalId,
      email: orcidCoauthorInvitations.email,
      orcid: orcidCoauthorInvitations.orcid,
    })
    .from(orcidCoauthorInvitations)
    .where(and(
      inArray(orcidCoauthorInvitations.proposalId, [...new Set(proposalIds)]),
      eq(orcidCoauthorInvitations.status, "authenticated"),
    ))
    .limit(PUBLIC_COAUTHOR_LIMIT)
  for (const row of rows) {
    if (!row.orcid) continue
    const list = result.get(row.proposalId) ?? []
    list.push({ email: row.email, orcid: row.orcid })
    result.set(row.proposalId, list)
  }
  return result
}
