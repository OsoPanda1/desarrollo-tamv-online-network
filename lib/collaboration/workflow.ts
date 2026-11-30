export type ContributionState =
  | "submitted"
  | "analysis"
  | "development"
  | "review"
  | "authorization"
  | "migration"
  | "closed"
  | "rejected"

export type ReviewKind = "security" | "license" | "interface" | "general"
export type ReviewOutcome = "approved" | "changes_requested" | "rejected" | "recused"

export interface WorkflowContribution {
  state: ContributionState
  revision: number
  scanStatus: "pending" | "passed" | "failed"
  scanEvidenceSha256: string | null
  externalCode: boolean
  proposerId: string
  stagingPrNumber: number | null
  headSha: string | null
  baseSha: string | null
}

export interface WorkflowReview {
  kind: ReviewKind
  outcome: ReviewOutcome
  reviewerId: string
  revision: number
  conflictOfInterest: boolean
}

export type WorkflowDecisionReason =
  | "escaneo_requerido"
  | "evidencia_git_requerida"
  | "revisiones_incompletas"
  | "revision_independiente_requerida"
  | "revisiones_completas"
  | "transicion_no_permitida"
  | "pull_request_requerido"
  | "promocion_produccion_verificada_requerida"
  | "transicion_permitida"

export interface WorkflowDecision {
  allowed: boolean
  reason: WorkflowDecisionReason
}

export const CONTRIBUTION_TRANSITIONS: Record<ContributionState, readonly ContributionState[]> = {
  submitted: ["analysis", "rejected"],
  analysis: ["development", "rejected"],
  development: ["review", "rejected"],
  review: ["development", "authorization", "rejected"],
  authorization: ["migration", "review", "rejected"],
  migration: ["authorization", "closed", "rejected"],
  closed: [],
  rejected: [],
}

const REQUIRED_REVIEWS: Record<"external" | "internal", readonly ReviewKind[]> = {
  external: ["security", "license", "interface", "general"],
  internal: ["security", "general"],
}

export function requiredReviewKinds(externalCode: boolean): readonly ReviewKind[] {
  return externalCode ? REQUIRED_REVIEWS.external : REQUIRED_REVIEWS.internal
}

export function reviewGate(contribution: WorkflowContribution, reviews: WorkflowReview[]): WorkflowDecision & {
  missingKinds: ReviewKind[]
  independentReviewers: number
} {
  const required = requiredReviewKinds(contribution.externalCode)
  const approved = reviews.filter((review) => (
    review.revision === contribution.revision &&
    review.outcome === "approved" &&
    !review.conflictOfInterest &&
    review.reviewerId !== contribution.proposerId &&
    required.includes(review.kind)
  ))
  const missingKinds = required.filter((kind) => !approved.some((review) => review.kind === kind))
  const independentReviewers = new Set(approved.map((review) => review.reviewerId)).size
  if (contribution.scanStatus !== "passed") {
    return { allowed: false, reason: "escaneo_requerido", missingKinds, independentReviewers }
  }
  if (!contribution.headSha || !contribution.baseSha || !contribution.scanEvidenceSha256) {
    return { allowed: false, reason: "evidencia_git_requerida", missingKinds, independentReviewers }
  }
  if (missingKinds.length > 0) {
    return { allowed: false, reason: "revisiones_incompletas", missingKinds, independentReviewers }
  }
  if (independentReviewers < 2) {
    return { allowed: false, reason: "revision_independiente_requerida", missingKinds, independentReviewers }
  }
  return { allowed: true, reason: "revisiones_completas", missingKinds, independentReviewers }
}

export function canTransitionContribution(input: {
  contribution: WorkflowContribution
  toState: ContributionState
  reviews?: WorkflowReview[]
  productionVerified?: boolean
}): WorkflowDecision {
  const { contribution, toState } = input
  if (!CONTRIBUTION_TRANSITIONS[contribution.state].includes(toState)) {
    return { allowed: false, reason: "transicion_no_permitida" }
  }
  if (toState === "review") {
    if (contribution.scanStatus !== "passed") return { allowed: false, reason: "escaneo_requerido" }
    if (!contribution.headSha || !contribution.baseSha || !contribution.scanEvidenceSha256) return { allowed: false, reason: "evidencia_git_requerida" }
  }
  if (toState === "authorization") {
    if (!contribution.stagingPrNumber) return { allowed: false, reason: "pull_request_requerido" }
    const gate = reviewGate(contribution, input.reviews ?? [])
    if (!gate.allowed) return { allowed: false, reason: gate.reason }
  }
  if (toState === "migration") {
    const gate = reviewGate(contribution, input.reviews ?? [])
    if (!gate.allowed) return { allowed: false, reason: gate.reason }
  }
  if (toState === "closed" && !input.productionVerified) {
    return { allowed: false, reason: "promocion_produccion_verificada_requerida" }
  }
  return { allowed: true, reason: "transicion_permitida" }
}
