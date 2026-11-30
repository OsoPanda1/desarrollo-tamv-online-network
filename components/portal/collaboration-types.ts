export type CollaboratorStatus = "active" | "suspended" | "revoked" | "alumni"
export type GithubVerificationStatus = "unlinked" | "declared" | "verified"
export type ProjectStatus = "pilot" | "active" | "paused"
export type ContributionState = "submitted" | "analysis" | "development" | "review" | "authorization" | "migration" | "closed" | "rejected"
export type ContributionType = "feature" | "fix" | "documentation" | "dataset" | "other"
export type ReviewKind = "security" | "license" | "interface" | "general"
export type ReviewOutcome = "approved" | "changes_requested" | "rejected" | "recused"
export type GrantRole = "admin" | "project_owner" | "developer" | "reviewer" | "read_only" | "external_cocreator"
export type MigrationAction = "authorize" | "applied" | "verified" | "rolled_back" | "failed"
export type PromotionAction = "authorize" | "promoted" | "verified" | "rolled_back" | "failed"

export type ConnectorManifest = {
  allowedDomains: string[]
  allowedEnvVars?: string[]
}

export type ScanFinding = {
  severity: "blocker" | "warning"
  code: string
  messageEs: string
  file: string | null
  line: number | null
}

export type ScanResult = {
  passed: boolean
  scannedFiles: number
  findings: ScanFinding[]
  scannerVersion: string
  source?: "github"
  evidenceVersion?: string
  repository?: string
  pullRequestNumber?: number
  diffSha256?: string
  fileEvidence?: Array<{ path: string; previousPath?: string | null; blobSha: string; contentSha256: string; status: string }>
  databaseMigration?: {
    classification: "required" | "not_required" | "unknown"
    required: boolean
    reason: string
  }
}

export type CollaborationIdentity = {
  collaborator: {
    did: string
    status: CollaboratorStatus
    githubHandle: string | null
    githubVerificationStatus: GithubVerificationStatus
    claVersion: string | null
    claSha512: string | null
    claSignedAtUtc: string | null
  }
  cla: {
    version: string
    sha512: string
    text: string
  }
  didMethodNote: string
}

export type CollaborationProject = {
  id: string
  nameEs: string
  stagingRepo: string
  reachabilityEs: string
  defaultBranch: string
  externalContributionPaths: string[]
  securityReviewRequired: boolean
  tjgScanRequired: boolean
  status: ProjectStatus
}

export type Contribution = {
  id: string
  projectId: string
  proposerId: string
  title: string
  summary: string
  requestedPath: string
  contributionType: ContributionType
  requiresDatabaseMigration: boolean
  state: ContributionState
  revision: number
  externalCode: boolean
  securityReviewRequired: boolean
  sourceUrl: string | null
  connectorManifest: ConnectorManifest | null
  scanStatus: "pending" | "passed" | "failed"
  scanEvidenceSha256: string | null
  scanResult: ScanResult | null
  stagingPrNumber: number | null
  stagingPrUrl: string | null
  baseSha: string | null
  headSha: string | null
  createdAtUtc: string
  updatedAtUtc: string
  closedAtUtc: string | null
}

export type ContributionReview = {
  id: string
  contributionId: string
  reviewerId: string
  kind: ReviewKind
  outcome: ReviewOutcome
  feedback: string
  evidenceUrl: string | null
  evidenceSha256: string | null
  conflictOfInterest: boolean
  revision: number
  createdAtUtc: string
}

export type MigrationRecord = {
  id: string
  projectId: string
  contributionId: string | null
  contributionRevision: number | null
  scanEvidenceSha256: string | null
  headSha: string | null
  baseSha: string | null
  environment: "staging" | "production"
  status: "planned" | "authorized" | "applied" | "verified" | "rolled_back" | "failed"
  migrationName: string
  sha256: string
  planDigest: string | null
  rollbackPlan: string
  requestedBy: string
  authorizedBy: string | null
  appliedBy: string | null
  stagingMergeSha: string | null
  productionPromotionSha: string | null
  appliedAtUtc: string | null
  verifiedAtUtc: string | null
  createdAtUtc: string
  updatedAtUtc: string
}

export type PromotionRecord = {
  id: string
  projectId: string
  contributionId: string
  contributionRevision: number
  scanEvidenceSha256: string
  headSha: string
  baseSha: string
  status: "planned" | "authorized" | "promoted" | "verified" | "rolled_back" | "failed"
  sourceSha256: string
  stagingMergeSha: string
  productionSha: string | null
  rollbackPlan: string
  requestedBy: string
  authorizedBy: string | null
  promotedBy: string | null
  verifiedBy: string | null
  createdAtUtc: string
  updatedAtUtc: string
  promotedAtUtc: string | null
  verifiedAtUtc: string | null
}

export type ContributionDetailResponse = {
  contribution: Contribution
  reviews: ContributionReview[]
  migrations: MigrationRecord[]
  promotions: PromotionRecord[]
  productionVerified: boolean
}

export type GrantRecord = {
  id: string
  collaboratorId: string
  displayName: string | null
  githubHandle: string | null
  collaboratorStatus: CollaboratorStatus
  projectId: string
  role: GrantRole
  allowedPaths: string[]
  status: "active" | "revoked"
  startsAtUtc: string
  expiresAtUtc: string | null
  createdAt: string
  revokedAt: string | null
  revocationReason: string | null
  permissionLevel: "read" | "contribute" | "review"
}

export type AccessDecision = {
  allowed: boolean
  reason: string
  permissionLevel: "read" | "contribute" | "review" | null
  normalizedPath: string | null
}

export type EventVerification = {
  streamKey: string
  verified: boolean
  reason: string | null
  eventCount: number
  headSequence?: number
  headHash?: string | null
  note: string
}

export type CollaborationEvent = {
  id: string
  projectId: string | null
  streamKey: string
  contributionId: string | null
  sequence: number
  eventId: string
  occurredAt: string
  actorRef: string
  action: string
  subjectRef: string
  outcome: string
  policyVersion: string
  metadata: Record<string, string | number | boolean | null>
  previousHash: string
  eventHash: string
}

export type CollaborationEventsResponse = {
  streamKey: string
  contributionId: string | null
  events: CollaborationEvent[]
  nextBeforeSequence: number | null
  note: string
}
