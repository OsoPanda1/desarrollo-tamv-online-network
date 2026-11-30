import { createHash } from "node:crypto"
import { and, eq } from "drizzle-orm"
import { db } from "@/lib/db"
import {
  collaborationContributions,
  collaborationProjects,
  collaborators,
  githubWebhookEvents,
} from "@/lib/db/schema"
import { isCurrentCla } from "@/lib/collaboration/cla"
import { getContributionReviews } from "@/lib/collaboration/contributions"
import {
  fetchGithubPullRequestSnapshot,
  readScannedDiffSha256,
  type GithubPullRequestSnapshot,
} from "@/lib/collaboration/github-evidence"
import { evaluateGithubEvidenceUpdate, matchesGithubRepository, normalizeGithubWebhookEvent, resolveConfiguredStagingRepositoryOwner, verifyGithubWebhookSignature, type GithubWebhookPayload } from "@/lib/collaboration/github-webhook"
import { matchesAllowedPath } from "@/lib/collaboration/policy"
import { evaluateProjectAccess } from "@/lib/collaboration/access"
import { reviewGate, type WorkflowReview } from "@/lib/collaboration/workflow"
import { appendCollaborationEvent } from "@/lib/collaboration/store"
import { apiError, apiJson, readRawBody, RequestBodyError } from "@/lib/http"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function POST(request: Request) {
  const secret = process.env.GITHUB_WEBHOOK_SECRET
  if (typeof secret !== "string" || secret.length < 32) {
    return apiError("El webhook no está configurado correctamente.", 503)
  }
  let rawBody: Uint8Array
  try {
    rawBody = await readRawBody(request, 1_048_576)
  } catch (error) {
    if (error instanceof RequestBodyError && error.code === "payload_too_large") {
      return apiError("La carga del webhook excede el límite permitido.", 413)
    }
    return apiError("No se pudo leer la carga del webhook.", 400)
  }
  if (!verifyGithubWebhookSignature(rawBody, request.headers.get("x-hub-signature-256"), secret)) {
    return apiError("Firma del webhook no válida.", 401)
  }

  let payload: GithubWebhookPayload
  try {
    payload = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(rawBody)) as GithubWebhookPayload
  } catch {
    return apiError("La carga del webhook no es JSON UTF-8 válido.", 400)
  }
  const eventName = request.headers.get("x-github-event")?.trim() ?? ""
  const deliveryId = request.headers.get("x-github-delivery")?.trim() ?? ""
  const normalized = normalizeGithubWebhookEvent({ ...payload, eventName, deliveryId })
  if (!normalized || !normalized.pullRequest) return apiJson({ ignored: true, reason: "evento_no_soportado" }, 202)
  const pullRequest = normalized.pullRequest

  let mergeSnapshot: GithubPullRequestSnapshot | null = null
  if (normalized.action === "closed" && pullRequest.merged) {
    try {
      mergeSnapshot = await fetchGithubPullRequestSnapshot({
        repository: normalized.repository,
        number: pullRequest.number,
        headSha: pullRequest.headSha,
        baseSha: pullRequest.baseSha,
      })
    } catch {
      return apiError("No se pudo verificar el diff del pull request fusionado.", 503)
    }
  }

  const payloadSha256 = createHash("sha256").update(rawBody).digest("hex")
  try {
    const result = await db.transaction(async (transaction) => {
      const [inserted] = await transaction.insert(githubWebhookEvents).values({
        deliveryId: normalized.deliveryId,
        eventName: normalized.eventName,
        repositoryFullName: normalized.repository,
        action: normalized.action,
        payloadSha256,
        status: "received",
      }).onConflictDoNothing().returning()
      if (!inserted) return { duplicate: true as const }

      const projects = await transaction.select().from(collaborationProjects)
      const stagingOwner = resolveConfiguredStagingRepositoryOwner(process.env.TAMV_COLLAB_STAGING_REPOSITORY_OWNER)
      const project = projects.find((candidate) => matchesGithubRepository(candidate.stagingRepo, normalized.repository, stagingOwner))
      if (!project || project.status === "paused") {
        await transaction.update(githubWebhookEvents).set({ status: "ignored", errorCode: "repository_not_allowed", processedAt: new Date() })
          .where(eq(githubWebhookEvents.deliveryId, normalized.deliveryId))
        return { ignored: true as const, reason: "repositorio_no_permitido" }
      }

      const [contribution] = await transaction.select().from(collaborationContributions)
        .where(and(
          eq(collaborationContributions.projectId, project.id),
          eq(collaborationContributions.stagingPrNumber, pullRequest.number),
        ))
        .for("update")
        .limit(1)
      if (!contribution) {
        await transaction.update(githubWebhookEvents).set({ status: "ignored", errorCode: "contribution_not_found", processedAt: new Date() })
          .where(eq(githubWebhookEvents.deliveryId, normalized.deliveryId))
        return { ignored: true as const, reason: "contribucion_no_encontrada" }
      }

      const [proposer] = await transaction.select().from(collaborators)
        .where(eq(collaborators.id, contribution.proposerId))
        .for("update")
        .limit(1)
      if (!proposer
        || proposer.status !== "active"
        || !isCurrentCla(proposer.claVersion ?? "", proposer.claSha512 ?? "")
        || proposer.githubVerificationStatus !== "verified"
        || !proposer.githubHandle
        || proposer.githubHandle.toLowerCase() !== pullRequest.authorLogin.toLowerCase()) {
        await transaction.update(githubWebhookEvents).set({ status: "failed", errorCode: "author_not_verified", processedAt: new Date() })
          .where(eq(githubWebhookEvents.deliveryId, normalized.deliveryId))
        return { ignored: true as const, reason: "autor_no_verificado" }
      }

      const changedPaths = mergeSnapshot
        ? mergeSnapshot.files.flatMap((file) => file.previousPath ? [file.path, file.previousPath] : [file.path])
        : [contribution.requestedPath]
      for (const path of changedPaths) {
        if (path !== contribution.requestedPath && !path.startsWith(`${contribution.requestedPath}/`)) {
          await transaction.update(githubWebhookEvents).set({ status: "failed", errorCode: "outside_requested_path", processedAt: new Date() })
            .where(eq(githubWebhookEvents.deliveryId, normalized.deliveryId))
          return { ignored: true as const, reason: "fuera_de_la_ruta_solicitada" }
        }
        if (!project.externalContributionPaths.some((pattern) => matchesAllowedPath(path, pattern))) {
          await transaction.update(githubWebhookEvents).set({ status: "failed", errorCode: "outside_project_scope", processedAt: new Date() })
            .where(eq(githubWebhookEvents.deliveryId, normalized.deliveryId))
          return { ignored: true as const, reason: "fuera_del_alcance_del_proyecto" }
        }
        const access = await evaluateProjectAccess({
          collaboratorId: contribution.proposerId,
          projectId: contribution.projectId,
          requestedPath: path,
          requestedAction: "write",
          transaction,
        })
        if (!access.allowed) {
          await transaction.update(githubWebhookEvents).set({ status: "failed", errorCode: "outside_grant", processedAt: new Date() })
            .where(eq(githubWebhookEvents.deliveryId, normalized.deliveryId))
          return { ignored: true as const, reason: "concesion_vigente_requerida" }
        }
      }

      if (normalized.action === "closed" && pullRequest.merged) {
        if (contribution.state !== "authorization") {
          await transaction.update(githubWebhookEvents).set({ status: "failed", errorCode: "invalid_state", processedAt: new Date() })
            .where(eq(githubWebhookEvents.deliveryId, normalized.deliveryId))
          return { ignored: true as const, reason: "estado_no_autorizado" }
        }
        if (!mergeSnapshot
          || !pullRequest.mergeCommitSha
          || contribution.scanStatus !== "passed"
          || !contribution.scanEvidenceSha256
          || !contribution.baseSha) {
          await transaction.update(githubWebhookEvents).set({ status: "failed", errorCode: "merge_evidence_missing", processedAt: new Date() })
            .where(eq(githubWebhookEvents.deliveryId, normalized.deliveryId))
          return { ignored: true as const, reason: "evidencia_de_merge_incompleta" }
        }
        if (contribution.headSha?.toLowerCase() !== pullRequest.headSha.toLowerCase()
          || contribution.baseSha.toLowerCase() !== pullRequest.baseSha.toLowerCase()
          || mergeSnapshot.headSha !== pullRequest.headSha
          || mergeSnapshot.baseSha !== pullRequest.baseSha
          || readScannedDiffSha256(contribution.scanResult) !== mergeSnapshot.diffSha256) {
          await transaction.update(githubWebhookEvents).set({ status: "failed", errorCode: "git_evidence_mismatch", processedAt: new Date() })
            .where(eq(githubWebhookEvents.deliveryId, normalized.deliveryId))
          return { ignored: true as const, reason: "evidencia_git_no_coincide" }
        }
        const reviews = await getContributionReviews(contribution.id, transaction)
        const gate = reviewGate({
          state: contribution.state,
          revision: contribution.revision,
          scanStatus: contribution.scanStatus,
          scanEvidenceSha256: contribution.scanEvidenceSha256,
          externalCode: contribution.externalCode,
          proposerId: contribution.proposerId,
          stagingPrNumber: contribution.stagingPrNumber,
          headSha: contribution.headSha,
          baseSha: contribution.baseSha,
        }, reviews.map((review): WorkflowReview => ({
          kind: review.kind,
          outcome: review.outcome as WorkflowReview["outcome"],
          reviewerId: review.reviewerId,
          revision: review.revision,
          conflictOfInterest: review.conflictOfInterest,
        })))
        if (!gate.allowed) {
          await appendCollaborationEvent(transaction, {
            projectId: project.id,
            contributionId: contribution.id,
            actorRef: `github:${normalized.repository}`,
            action: "external_contribution.merged",
            subjectRef: contribution.id,
            outcome: "denied",
            metadata: { reason: gate.reason, pullRequestNumber: pullRequest.number, mergeCommitSha: pullRequest.mergeCommitSha },
          })
          await transaction.update(githubWebhookEvents).set({ status: "failed", errorCode: gate.reason, processedAt: new Date() })
            .where(eq(githubWebhookEvents.deliveryId, normalized.deliveryId))
          return { ignored: true as const, reason: gate.reason }
        }

        const now = new Date()
        await transaction.update(collaborationContributions).set({
          state: "migration",
          stagingPrNumber: pullRequest.number,
          stagingPrUrl: pullRequest.url,
          baseSha: pullRequest.baseSha,
          headSha: pullRequest.headSha,
          updatedAt: now,
        }).where(eq(collaborationContributions.id, contribution.id))
        await appendCollaborationEvent(transaction, {
          projectId: project.id,
          contributionId: contribution.id,
          actorRef: `github:${normalized.repository}`,
          action: "external_contribution.merged",
          subjectRef: contribution.id,
          metadata: {
            pullRequestNumber: pullRequest.number,
            pullRequestUrl: pullRequest.url,
            mergeCommitSha: pullRequest.mergeCommitSha,
            revision: contribution.revision,
            scanEvidenceSha256: contribution.scanEvidenceSha256,
            headSha: pullRequest.headSha,
            baseSha: pullRequest.baseSha,
            diffSha256: mergeSnapshot.diffSha256,
            authorLogin: pullRequest.authorLogin,
          },
        })
        await transaction.update(githubWebhookEvents).set({ status: "processed", processedAt: new Date() })
          .where(eq(githubWebhookEvents.deliveryId, normalized.deliveryId))
        return { processed: true as const, contributionId: contribution.id, state: "migration" as const }
      }

      if (normalized.action === "closed") {
        await transaction.update(githubWebhookEvents).set({ status: "processed", processedAt: new Date() })
          .where(eq(githubWebhookEvents.deliveryId, normalized.deliveryId))
        return { processed: true as const, contributionId: contribution.id, merged: false }
      }

      if (!["development", "review", "authorization"].includes(contribution.state)) {
        await transaction.update(githubWebhookEvents).set({ status: "ignored", errorCode: "invalid_state", processedAt: new Date() })
          .where(eq(githubWebhookEvents.deliveryId, normalized.deliveryId))
        return { ignored: true as const, reason: "estado_no_actualizable" }
      }

      const gitUpdate = evaluateGithubEvidenceUpdate({
        currentHeadSha: contribution.headSha,
        currentBaseSha: contribution.baseSha,
        nextHeadSha: pullRequest.headSha,
        nextBaseSha: pullRequest.baseSha,
        state: contribution.state as "development" | "review" | "authorization",
      })
      const invalidateAuthorization = gitUpdate.invalidatesEvidence && contribution.state === "authorization"
      const now = new Date()
      await transaction.update(collaborationContributions).set({
        state: gitUpdate.nextState,
        revision: gitUpdate.invalidatesEvidence ? contribution.revision + 1 : contribution.revision,
        scanStatus: gitUpdate.invalidatesEvidence ? "pending" : contribution.scanStatus,
        scanEvidenceSha256: gitUpdate.invalidatesEvidence ? null : contribution.scanEvidenceSha256,
        scanResult: gitUpdate.invalidatesEvidence ? null : contribution.scanResult,
        stagingPrNumber: pullRequest.number,
        stagingPrUrl: pullRequest.url,
        baseSha: pullRequest.baseSha,
        headSha: pullRequest.headSha,
        updatedAt: now,
      }).where(eq(collaborationContributions.id, contribution.id))

      if (!contribution.stagingPrNumber || normalized.action === "reopened") {
        await appendCollaborationEvent(transaction, {
          projectId: project.id,
          contributionId: contribution.id,
          actorRef: `github:${normalized.repository}`,
          action: "external_contribution.pr.opened",
          subjectRef: contribution.id,
          metadata: {
            pullRequestNumber: pullRequest.number,
            pullRequestUrl: pullRequest.url,
            headSha: pullRequest.headSha,
            baseSha: pullRequest.baseSha,
            authorLogin: pullRequest.authorLogin,
          },
        })
      }
      if (gitUpdate.invalidatesEvidence) {
        await appendCollaborationEvent(transaction, {
          projectId: project.id,
          contributionId: contribution.id,
          actorRef: `github:${normalized.repository}`,
          action: "contribution.state_changed",
          subjectRef: contribution.id,
          metadata: {
            fromState: contribution.state,
            toState: "development",
            previousRevision: contribution.revision,
            revision: contribution.revision + 1,
            previousHeadSha: contribution.headSha,
            headSha: pullRequest.headSha,
            previousBaseSha: contribution.baseSha,
            baseSha: pullRequest.baseSha,
            reason: "pull_request_actualizado",
          },
        })
      }
      await transaction.update(githubWebhookEvents).set({ status: "processed", processedAt: new Date() })
        .where(eq(githubWebhookEvents.deliveryId, normalized.deliveryId))
      return { processed: true as const, contributionId: contribution.id, invalidateAuthorization, revisionInvalidated: gitUpdate.invalidatesEvidence }
    })

    if ("duplicate" in result) return apiJson({ duplicate: true })
    if ("ignored" in result) return apiJson(result, 202)
    return apiJson(result)
  } catch {
    return apiError("No se pudo procesar el webhook.", 503)
  }
}
