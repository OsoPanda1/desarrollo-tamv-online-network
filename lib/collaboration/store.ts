import { randomUUID } from "node:crypto"
import { and, asc, desc, eq } from "drizzle-orm"
import { sql } from "drizzle-orm"
import { db } from "@/lib/db"
import {
  collaborationEvents,
  collaborators,
  lgsAuditEvents,
} from "@/lib/db/schema"
import { appendAuditEvent, verifyAuditChain, type LgsAuditEvent } from "@/lib/lgs/audit-chain"

export type CollaborationTransaction = Parameters<Parameters<typeof db.transaction>[0]>[0]
export type GovernanceAction =
  | "collaborator.registered"
  | "collaborator.status_changed"
  | "collaborator.cla.signed"
  | "collaborator.access.granted"
  | "collaborator.access.revoked"
  | "external_contribution.pr.opened"
  | "external_contribution.security_reviewed"
  | "external_contribution.merged"
  | "external_contribution.promoted"
  | "contribution.state_changed"
  | "contribution.reviewed"
  | "contribution.scanned"
  | "migration.authorized"
  | "migration.applied"
  | "migration.verified"
  | "migration.rolled_back"
  | "migration.failed"

export interface AppendCollaborationEventInput {
  projectId?: string | null
  streamKey?: string
  contributionId?: string | null
  actorUserId?: string | null
  actorRef: string
  action: GovernanceAction
  subjectRef: string
  outcome?: "success" | "denied" | "failure"
  metadata?: Record<string, string | number | boolean | null>
}

function asLgsEvent(row: typeof lgsAuditEvents.$inferSelect): LgsAuditEvent {
  return {
    sequence: row.sequence,
    eventId: row.eventId,
    occurredAt: row.occurredAt.toISOString(),
    actorRef: row.actorRef,
    action: row.action,
    subjectRef: row.subjectRef,
    outcome: row.outcome as LgsAuditEvent["outcome"],
    policyVersion: row.policyVersion,
    metadata: row.metadata,
    previousHash: row.previousHash,
    eventHash: row.eventHash,
  }
}

function asCollaborationEvent(row: typeof collaborationEvents.$inferSelect): LgsAuditEvent {
  return {
    sequence: row.sequence,
    eventId: row.eventId,
    occurredAt: row.occurredAt.toISOString(),
    actorRef: row.actorRef,
    action: row.action,
    subjectRef: row.subjectRef,
    outcome: row.outcome as LgsAuditEvent["outcome"],
    policyVersion: row.policyVersion,
    metadata: row.metadata,
    previousHash: row.previousHash,
    eventHash: row.eventHash,
  }
}

export async function ensureCollaborator(
  transaction: CollaborationTransaction,
  userId: string,
  githubHandle?: string | null,
) {
  const [created] = await transaction.insert(collaborators).values({
    id: userId,
    did: `did:tamv:collab:${userId}`,
    githubHandle: githubHandle ?? null,
    githubVerificationStatus: githubHandle ? "declared" : "unlinked",
  }).onConflictDoNothing().returning()
  if (created) {
    await appendCollaborationEvent(transaction, {
      streamKey: "global:collaborators",
      actorUserId: userId,
      actorRef: `user:${userId}`,
      action: "collaborator.registered",
      subjectRef: created.did,
      metadata: { githubDeclared: githubHandle ? true : false },
    })
    return created
  }

  const [existing] = await transaction.select().from(collaborators).where(eq(collaborators.id, userId)).limit(1)
  if (!existing) throw new Error("No se pudo crear ni recuperar la identidad de colaborador.")
  if (githubHandle && !existing.githubHandle && existing.status === "active") {
    const [updated] = await transaction.update(collaborators).set({
      githubHandle,
      githubVerificationStatus: "declared",
      updatedAt: new Date(),
    }).where(and(eq(collaborators.id, userId), sql`${collaborators.githubHandle} IS NULL`)).returning()
    return updated ?? existing
  }
  return existing
}

export async function appendCollaborationEvent(
  transaction: CollaborationTransaction,
  input: AppendCollaborationEventInput,
) {
  const streamKey = input.streamKey ?? (input.projectId ? `project:${input.projectId}` : "global:collaborators")
  if (input.projectId && streamKey !== `project:${input.projectId}`) {
    throw new Error("La clave del flujo no corresponde al proyecto del evento.")
  }
  if (!input.projectId && !["global:collaborators", "global:github"].includes(streamKey)) {
    throw new Error("Los eventos globales requieren un flujo declarado.")
  }

  await transaction.execute(sql`LOCK TABLE public.collaboration_events IN EXCLUSIVE MODE`)
  const [lastRow] = await transaction.select().from(collaborationEvents)
    .where(eq(collaborationEvents.streamKey, streamKey))
    .orderBy(desc(collaborationEvents.sequence))
    .limit(1)
  const previous = lastRow ? asCollaborationEvent(lastRow) : null
  const occurredAt = new Date(Math.max(Date.now(), (lastRow?.occurredAt.getTime() ?? 0) + 1)).toISOString()
  const metadata: Record<string, string | number | boolean | null> = {
    ...input.metadata,
    streamKey,
    projectId: input.projectId ?? null,
    contributionId: input.contributionId ?? null,
  }
  const eventInput = {
    eventId: randomUUID(),
    occurredAt,
    actorRef: input.actorRef,
    action: input.action,
    subjectRef: input.subjectRef,
    outcome: input.outcome ?? "success",
    policyVersion: "TAMV-COL-1.0.0",
    metadata,
  }
  const event = appendAuditEvent(previous, eventInput)

  await transaction.insert(collaborationEvents).values({
    id: randomUUID(),
    projectId: input.projectId ?? null,
    streamKey,
    contributionId: input.contributionId ?? null,
    sequence: event.sequence,
    eventId: event.eventId,
    occurredAt: new Date(event.occurredAt),
    actorUserId: input.actorUserId ?? null,
    actorRef: event.actorRef,
    action: event.action,
    subjectRef: event.subjectRef,
    outcome: event.outcome,
    policyVersion: event.policyVersion,
    metadata: event.metadata ?? {},
    previousHash: event.previousHash,
    eventHash: event.eventHash,
  })

  if (input.actorUserId) {
    await transaction.execute(sql`LOCK TABLE public.lgs_audit_events IN EXCLUSIVE MODE`)
    const [globalHead] = await transaction.select().from(lgsAuditEvents)
      .orderBy(desc(lgsAuditEvents.sequence))
      .limit(1)
    const globalEvent = appendAuditEvent(globalHead ? asLgsEvent(globalHead) : null, eventInput)
    await transaction.insert(lgsAuditEvents).values({
      sequence: globalEvent.sequence,
      eventId: globalEvent.eventId,
      occurredAt: new Date(globalEvent.occurredAt),
      actorUserId: input.actorUserId,
      actorRef: globalEvent.actorRef,
      action: globalEvent.action,
      subjectRef: globalEvent.subjectRef,
      outcome: globalEvent.outcome,
      policyVersion: globalEvent.policyVersion,
      metadata: globalEvent.metadata ?? {},
      previousHash: globalEvent.previousHash,
      eventHash: globalEvent.eventHash,
    })
  }

  return event
}

export async function verifyCollaborationStream(streamKey: string) {
  const rows = await db.select().from(collaborationEvents)
    .where(eq(collaborationEvents.streamKey, streamKey))
    .orderBy(asc(collaborationEvents.sequence))
    .limit(5001)
  if (rows.length > 5000) {
    return { verified: false as const, reason: "ventana_de_verificacion_excedida", eventCount: rows.length }
  }
  const verification = verifyAuditChain(rows.map(asCollaborationEvent))
  return {
    verified: verification.valid,
    reason: verification.reason,
    eventCount: rows.length,
    headSequence: rows.at(-1)?.sequence ?? 0,
    headHash: rows.at(-1)?.eventHash ?? null,
  }
}
