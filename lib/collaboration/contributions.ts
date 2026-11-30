import { and, asc, desc, eq } from "drizzle-orm"
import { db } from "@/lib/db"
import {
  collaborationContributions,
  collaborationMigrations,
  collaborationPromotions,
  collaborationReviews,
} from "@/lib/db/schema"
import { canAdministerProject, evaluateProjectAccess, hasActiveCollaboratorIdentity } from "@/lib/collaboration/access"
import type { CollaborationTransaction } from "@/lib/collaboration/store"

export type ContributionRecord = typeof collaborationContributions.$inferSelect
export type ReviewRecord = typeof collaborationReviews.$inferSelect
export type MigrationRecord = typeof collaborationMigrations.$inferSelect
export type PromotionRecord = typeof collaborationPromotions.$inferSelect

export function serializeContribution(contribution: ContributionRecord) {
  return {
    id: contribution.id,
    projectId: contribution.projectId,
    proposerId: contribution.proposerId,
    title: contribution.title,
    summary: contribution.summary,
    requestedPath: contribution.requestedPath,
    contributionType: contribution.contributionType,
    requiresDatabaseMigration: contribution.requiresDatabaseMigration,
    state: contribution.state,
    revision: contribution.revision,
    externalCode: contribution.externalCode,
    securityReviewRequired: contribution.securityReviewRequired,
    sourceUrl: contribution.sourceUrl,
    connectorManifest: contribution.connectorManifest,
    scanStatus: contribution.scanStatus,
    scanEvidenceSha256: contribution.scanEvidenceSha256,
    scanResult: contribution.scanResult,
    stagingPrNumber: contribution.stagingPrNumber,
    stagingPrUrl: contribution.stagingPrUrl,
    baseSha: contribution.baseSha,
    headSha: contribution.headSha,
    createdAtUtc: contribution.createdAt.toISOString(),
    updatedAtUtc: contribution.updatedAt.toISOString(),
    closedAtUtc: contribution.closedAt?.toISOString() ?? null,
  }
}

export function serializeReview(review: ReviewRecord) {
  return {
    id: review.id,
    contributionId: review.contributionId,
    reviewerId: review.reviewerId,
    kind: review.kind,
    outcome: review.outcome,
    feedback: review.feedback,
    evidenceUrl: review.evidenceUrl,
    evidenceSha256: review.evidenceSha256,
    conflictOfInterest: review.conflictOfInterest,
    revision: review.revision,
    createdAtUtc: review.createdAt.toISOString(),
  }
}

export function serializeMigration(migration: MigrationRecord) {
  return {
    id: migration.id,
    projectId: migration.projectId,
    contributionId: migration.contributionId,
    contributionRevision: migration.contributionRevision,
    scanEvidenceSha256: migration.scanEvidenceSha256,
    headSha: migration.headSha,
    baseSha: migration.baseSha,
    environment: migration.environment,
    status: migration.status,
    migrationName: migration.migrationName,
    sha256: migration.sha256,
    planDigest: migration.planDigest,
    rollbackPlan: migration.rollbackPlan,
    requestedBy: migration.requestedBy,
    authorizedBy: migration.authorizedBy,
    appliedBy: migration.appliedBy,
    stagingMergeSha: migration.stagingMergeSha,
    productionPromotionSha: migration.productionPromotionSha,
    appliedAtUtc: migration.appliedAt?.toISOString() ?? null,
    verifiedAtUtc: migration.verifiedAt?.toISOString() ?? null,
    createdAtUtc: migration.createdAt.toISOString(),
    updatedAtUtc: migration.updatedAt.toISOString(),
  }
}

export function serializePromotion(promotion: PromotionRecord) {
  return {
    id: promotion.id,
    projectId: promotion.projectId,
    contributionId: promotion.contributionId,
    contributionRevision: promotion.contributionRevision,
    scanEvidenceSha256: promotion.scanEvidenceSha256,
    headSha: promotion.headSha,
    baseSha: promotion.baseSha,
    status: promotion.status,
    sourceSha256: promotion.sourceSha256,
    stagingMergeSha: promotion.stagingMergeSha,
    productionSha: promotion.productionSha,
    rollbackPlan: promotion.rollbackPlan,
    requestedBy: promotion.requestedBy,
    authorizedBy: promotion.authorizedBy,
    promotedBy: promotion.promotedBy,
    verifiedBy: promotion.verifiedBy,
    createdAtUtc: promotion.createdAt.toISOString(),
    updatedAtUtc: promotion.updatedAt.toISOString(),
    promotedAtUtc: promotion.promotedAt?.toISOString() ?? null,
    verifiedAtUtc: promotion.verifiedAt?.toISOString() ?? null,
  }
}

export async function getContributionById(id: string, transaction?: CollaborationTransaction) {
  const query = transaction ?? db
  const [contribution] = await query.select().from(collaborationContributions)
    .where(eq(collaborationContributions.id, id))
    .limit(1)
  return contribution ?? null
}

export async function getContributionReviews(contributionId: string, transaction?: CollaborationTransaction) {
  const query = transaction ?? db
  return query.select().from(collaborationReviews)
    .where(eq(collaborationReviews.contributionId, contributionId))
    .orderBy(asc(collaborationReviews.createdAt))
    .limit(500)
}

export async function hasVerifiedProductionPromotion(contribution: ContributionRecord, transaction?: CollaborationTransaction) {
  if (!contribution.headSha || !contribution.baseSha || !contribution.scanEvidenceSha256) return false
  const query = transaction ?? db
  const [promotion] = await query.select().from(collaborationPromotions)
    .where(and(
      eq(collaborationPromotions.contributionId, contribution.id),
      eq(collaborationPromotions.contributionRevision, contribution.revision),
      eq(collaborationPromotions.scanEvidenceSha256, contribution.scanEvidenceSha256),
      eq(collaborationPromotions.headSha, contribution.headSha),
      eq(collaborationPromotions.baseSha, contribution.baseSha),
      eq(collaborationPromotions.status, "verified"),
    ))
    .orderBy(desc(collaborationPromotions.verifiedAt))
    .limit(1)
  return Boolean(promotion?.productionSha && promotion.verifiedAt)
}

export async function canReadContribution(input: {
  userId: string
  appRole: string
  contribution: ContributionRecord
  transaction?: CollaborationTransaction
}): Promise<boolean> {
  if (!await hasActiveCollaboratorIdentity(input.userId, input.transaction)) return false
  if (input.contribution.proposerId === input.userId) return true
  if (await canAdministerProject({ userId: input.userId, projectId: input.contribution.projectId, appRole: input.appRole, transaction: input.transaction })) return true
  const access = await evaluateProjectAccess({
    collaboratorId: input.userId,
    projectId: input.contribution.projectId,
    requestedPath: input.contribution.requestedPath,
    requestedAction: "read",
    transaction: input.transaction,
  })
  return access.allowed
}

export async function canWriteContribution(input: {
  userId: string
  appRole: string
  contribution: ContributionRecord
  transaction?: CollaborationTransaction
}): Promise<boolean> {
  return canWriteContributionPath({ ...input, requestedPath: input.contribution.requestedPath })
}

export async function canWriteContributionPath(input: {
  userId: string
  appRole: string
  contribution: ContributionRecord
  requestedPath: string
  transaction?: CollaborationTransaction
}): Promise<boolean> {
  if (await canAdministerProject({ userId: input.userId, projectId: input.contribution.projectId, appRole: input.appRole, transaction: input.transaction })) return true
  if (input.contribution.proposerId !== input.userId) return false
  const access = await evaluateProjectAccess({
    collaboratorId: input.userId,
    projectId: input.contribution.projectId,
    requestedPath: input.requestedPath,
    requestedAction: "write",
    transaction: input.transaction,
  })
  return access.allowed
}

export async function canReviewContribution(input: {
  userId: string
  appRole: string
  contribution: ContributionRecord
  transaction?: CollaborationTransaction
}): Promise<boolean> {
  if (await canAdministerProject({ userId: input.userId, projectId: input.contribution.projectId, appRole: input.appRole, transaction: input.transaction })) return true
  const access = await evaluateProjectAccess({
    collaboratorId: input.userId,
    projectId: input.contribution.projectId,
    requestedPath: input.contribution.requestedPath,
    requestedAction: "review",
    transaction: input.transaction,
  })
  return access.allowed
}
