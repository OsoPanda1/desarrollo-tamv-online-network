import { z } from "zod"
import { isValidAllowedPathPattern, isValidIsoTimestamp, normalizeRepositoryPath } from "./collaboration/policy.ts"
import { COMMUNITY_MEMBERSHIP_LIMITS } from "./community/membership.ts"

export function isSafeReferenceUrl(value: string) {
  try {
    const url = new URL(value)
    if (url.protocol !== "http:" && url.protocol !== "https:") return false
    if (url.username || url.password) return false

    const hostname = url.hostname.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "")
    if (
      hostname === "localhost" ||
      hostname.endsWith(".localhost") ||
      hostname.endsWith(".local") ||
      hostname.endsWith(".internal") ||
      hostname.endsWith(".test")
    ) return false

    const octets = hostname.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/)
    if (octets) {
      const [a, b, c, d] = octets.slice(1).map(Number)
      if ([a, b, c, d].some((part) => part > 255)) return false
      if (
        a === 0 || a === 10 || a === 127 || a >= 224 ||
        (a === 169 && b === 254) ||
        (a === 172 && b >= 16 && b <= 31) ||
        (a === 192 && b === 168) ||
        (a === 100 && b >= 64 && b <= 127) ||
        (a === 192 && b === 0 && (c === 0 || c === 2)) ||
        (a === 198 && (b === 18 || b === 19)) ||
        (a === 198 && b === 51 && c === 100) ||
        (a === 203 && b === 0 && c === 113)
      ) return false
      // Keep the last octet referenced so the complete address is validated.
      if (d < 0 || d > 255) return false
    }

    // Only globally routable IPv6 unicast space (2000::/3) is accepted.
    if (hostname.includes(":") && (!/^[23][0-9a-f:]+$/i.test(hostname) || /^2001:db8:/i.test(hostname))) return false
    return true
  } catch {
    return false
  }
}

const safeHttpUrl = z.string().trim().url().max(2048).refine(
  isSafeReferenceUrl,
  "Usa una URL HTTP/HTTPS pública válida, sin credenciales ni direcciones locales.",
)

export const proposalSchema = z.object({
  topicId: z.string().trim().min(1).max(120).nullable().optional(),
  title: z.string().trim().min(8).max(160),
  abstract: z.string().trim().min(100).max(5000),
  proposalType: z.enum(["article", "dataset", "thesis", "report", "prototype", "course", "other"]),
  license: z.string().trim().max(80).optional().nullable(),
  sourceUrl: safeHttpUrl.optional().nullable(),
  shareConsent: z.boolean().default(false),
})

export const interestSchema = z.object({
  topicId: z.string().trim().min(1).max(120),
  interestType: z.enum(["join", "cocreate", "publish", "funding"]),
  message: z.string().trim().min(10).max(1200),
  consentToShare: z.boolean().default(false),
})

export const profileSchema = z.object({
  publicName: z.string().trim().min(2).max(100),
  affiliation: z.string().trim().max(180).nullable().optional(),
  orcid: z.string().trim().max(19).nullable().optional(),
  isni: z.string().trim().max(19).nullable().optional(),
  researchLines: z.array(z.string().trim().min(2).max(80)).max(12),
  isPublic: z.boolean().default(false),
})

export const evidenceSchema = z.object({
  label: z.string().trim().min(2).max(120),
  kind: z.enum(["article", "dataset", "repository", "thesis", "report", "other"]),
  url: safeHttpUrl,
  description: z.string().trim().max(600).optional().nullable(),
  license: z.string().trim().max(80).optional().nullable(),
})

export const appealSchema = z.object({
  reason: z.string().trim().min(30).max(2000),
})

export const moderationSchema = z.object({
  outcome: z.enum(["triage", "review", "changes_requested", "accepted", "rejected", "published", "recusal"]),
  feedback: z.string().trim().min(10).max(3000),
  conflictOfInterest: z.boolean().default(false),
})

export const communityApplicationSchema = z.object({
  track: z.enum(["member", "research"]),
  displayName: z.string().trim().min(COMMUNITY_MEMBERSHIP_LIMITS.displayNameMin).max(COMMUNITY_MEMBERSHIP_LIMITS.displayNameMax),
  statement: z.string().trim().min(COMMUNITY_MEMBERSHIP_LIMITS.statementMin).max(COMMUNITY_MEMBERSHIP_LIMITS.statementMax),
  contribution: z.string().trim().min(COMMUNITY_MEMBERSHIP_LIMITS.contributionMin).max(COMMUNITY_MEMBERSHIP_LIMITS.contributionMax),
  links: z.array(safeHttpUrl).max(COMMUNITY_MEMBERSHIP_LIMITS.linksMax).default([]),
  publicDisplay: z.boolean().default(false),
}).strict()

export const communityApplicationReviewSchema = z.object({
  outcome: z.enum(["under_review", "accepted", "declined"]),
  note: z.string().trim().min(COMMUNITY_MEMBERSHIP_LIMITS.decisionNoteMin).max(COMMUNITY_MEMBERSHIP_LIMITS.decisionNoteMax),
}).strict()

export const communityApplicationWithdrawSchema = z.object({
  note: z.string().trim().max(500).optional(),
}).strict()

export const simulationSchema = z.object({
  modelProfile: z.enum(["federations-v1", "public-graph-v1"]).default("public-graph-v1"),
  scenario: z.enum(["baseline", "conservative", "collaborative"]),
  startYear: z.number().int().min(2026).max(2050),
  endYear: z.number().int().min(2026).max(2050),
  seed: z.number().int().min(0).max(2_147_483_647),
  mcRuns: z.number().int().min(20).max(200),
  shocks: z.array(z.object({
    atomId: z.string().min(1).max(120),
    year: z.number().int().min(2026).max(2050),
    intensity: z.number().min(-1).max(1),
  })).max(16),
  quarantine: z.array(z.string().min(1).max(120)).max(64),
})

const uniqueAtomIds = (ids: string[]) => new Set(ids).size === ids.length

export const hcuAtomSchema = z.object({
  domainId: z.string().trim().min(1).max(120),
  nameEs: z.string().trim().min(2).max(80),
  nameEn: z.string().trim().min(2).max(80).optional(),
  descriptionEs: z.string().trim().min(10).max(500),
  descriptionEn: z.string().trim().min(10).max(500).optional(),
  influenceX: z.number().finite().min(0).max(100),
  riskY: z.number().finite().min(0).max(100),
  evidenceZ: z.number().finite().min(0).max(100),
})

export const hcuHyperedgeSchema = z.object({
  sourceAtomIds: z.array(z.string().trim().min(1).max(120)).min(1).max(32).refine(uniqueAtomIds),
  targetAtomIds: z.array(z.string().trim().min(1).max(120)).min(1).max(32).refine(uniqueAtomIds),
  sourceTitle: z.string().trim().min(2).max(160),
  sourceUrl: safeHttpUrl.optional().nullable(),
  weight: z.number().finite().min(0.05).max(1),
  sign: z.union([z.literal(1), z.literal(-1)]),
  delayYears: z.number().int().min(1).max(15),
  tqafLevel: z.enum(["N1", "N2", "N3"]).nullable().optional(),
  evidenceStatus: z.enum(["hypothesis", "declared", "external"]).default("hypothesis"),
})

export const tqafAssessmentSchema = z.object({
  criterionCode: z.enum(["TQAF-01", "TQAF-02", "TQAF-03", "TQAF-04", "TQAF-05", "TQAF-06", "TQAF-07", "TQAF-08", "TQAF-09", "TQAF-10"]),
  status: z.enum(["verified", "declared", "partial", "pending", "external"]),
  rationale: z.string().trim().max(1200).optional(),
  evidenceUrl: safeHttpUrl.optional().nullable(),
})

const sha256Hex = z.string().regex(/^[a-f0-9]{64}$/)
const sha512Hex = z.string().regex(/^[a-f0-9]{128}$/)
const safeUtcTimestamp = z.string().refine(isValidIsoTimestamp, "Usa una fecha UTC válida.")

function isSafePathPattern(value: string) {
  if (!value || value.length > 512 || value.startsWith("/") || /^[A-Za-z]:/.test(value)) return false
  if (value.includes("\\") || value.includes("//") || value.endsWith("/") || /[\u0000-\u001f\u007f]/.test(value)) return false
  return value.split("/").every((segment) => segment.length > 0 && segment !== "." && segment !== "..")
}

const safePathPattern = z.string().max(512).refine(
  (value) => isSafePathPattern(value) && isValidAllowedPathPattern(value),
  "La ruta debe ser relativa, canónica y no contener recorrido.",
)

const safeRepositoryPath = z.string().max(512).refine(
  (value) => normalizeRepositoryPath(value) !== null,
  "La ruta debe ser relativa, canónica y no contener recorrido.",
)

export const collaboratorRegistrationSchema = z.object({
  githubHandle: z.string().trim().min(1).max(39).regex(/^[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?$/).nullable().optional(),
})

export const claAcceptanceSchema = z.object({
  version: z.string().trim().min(1).max(80),
  sha512: sha512Hex,
  accepted: z.literal(true),
})

export const collaboratorStatusSchema = z.object({
  status: z.enum(["active", "suspended", "revoked", "alumni"]),
  reason: z.string().trim().min(10).max(1000),
})

export const collaborationGrantSchema = z.object({
  collaboratorId: z.string().trim().min(1).max(120),
  projectId: z.string().trim().min(1).max(120),
  role: z.enum(["admin", "project_owner", "developer", "reviewer", "read_only", "external_cocreator"]),
  allowedPaths: z.array(safePathPattern).min(1).max(64),
  startsAtUtc: safeUtcTimestamp.optional(),
  expiresAtUtc: safeUtcTimestamp.nullable().optional(),
}).superRefine((input, context) => {
  if (new Set(input.allowedPaths).size !== input.allowedPaths.length) {
    context.addIssue({ code: "custom", path: ["allowedPaths"], message: "No repitas rutas autorizadas." })
  }
  if (input.expiresAtUtc && Date.parse(input.expiresAtUtc) <= Date.now()) {
    context.addIssue({ code: "custom", path: ["expiresAtUtc"], message: "La concesión debe vencer en el futuro." })
  }
  if (input.expiresAtUtc && input.startsAtUtc && Date.parse(input.expiresAtUtc) <= Date.parse(input.startsAtUtc)) {
    context.addIssue({ code: "custom", path: ["expiresAtUtc"], message: "El vencimiento debe ser posterior al inicio." })
  }
})

export const projectAccessCheckSchema = z.object({
  collaboratorId: z.string().trim().min(1).max(120),
  projectId: z.string().trim().min(1).max(120),
  requestedPath: safeRepositoryPath,
  requestedAction: z.enum(["read", "write", "review"]),
})

export const grantRevocationSchema = z.object({
  reason: z.string().trim().min(10).max(1000),
})

export const connectorManifestSchema = z.object({
  allowedDomains: z.array(z.string().trim().min(1).max(253)).max(64),
  allowedEnvVars: z.array(z.string().trim().min(1).max(120).regex(/^[A-Z_][A-Z0-9_]*$/)).max(64).optional(),
})

export const contributionCreateSchema = z.object({
  projectId: z.string().trim().min(1).max(120),
  title: z.string().trim().min(8).max(160),
  summary: z.string().trim().min(40).max(5000),
  requestedPath: safeRepositoryPath,
  contributionType: z.enum(["feature", "fix", "documentation", "dataset", "other"]),
  sourceUrl: safeHttpUrl.optional().nullable(),
  connectorManifest: connectorManifestSchema.nullable().optional(),
})

export const contributionScanSchema = z.object({
  contributionId: z.string().trim().min(1).max(120),
  connectorManifest: connectorManifestSchema.optional(),
}).strict()

export const githubPullRequestSyncSchema = z.object({
  pullRequestUrl: safeHttpUrl,
}).strict()

export const contributionTransitionSchema = z.object({
  toState: z.enum(["analysis", "development", "review", "authorization", "migration", "closed", "rejected"]),
  feedback: z.string().trim().max(2000).optional(),
})

export const contributionReviewSchema = z.object({
  kind: z.enum(["security", "license", "interface", "general"]),
  outcome: z.enum(["approved", "changes_requested", "rejected", "recused"]),
  feedback: z.string().trim().min(10).max(3000),
  evidenceUrl: safeHttpUrl.optional().nullable(),
  evidenceSha256: sha256Hex.optional().nullable(),
  conflictOfInterest: z.boolean().default(false),
})

export const governanceMigrationSchema = z.object({
  projectId: z.string().trim().min(1).max(120),
  contributionId: z.string().trim().min(1).max(120).nullable().optional(),
  environment: z.enum(["staging", "production"]),
  migrationName: z.string().trim().regex(/^\d{4}_[a-z0-9_-]+\.sql$/).max(160),
  sha256: sha256Hex,
  planDigest: sha256Hex.optional().nullable(),
  rollbackPlan: z.string().trim().min(20).max(3000),
})

export const governanceMigrationActionSchema = z.object({
  action: z.enum(["authorize", "applied", "verified", "rolled_back", "failed"]),
  note: z.string().trim().min(10).max(3000),
  stagingMergeSha: z.string().regex(/^[a-fA-F0-9]{7,40}$/).optional().nullable(),
  productionPromotionSha: z.string().regex(/^[a-fA-F0-9]{7,40}$/).optional().nullable(),
})

export const governancePromotionSchema = z.object({
  contributionId: z.string().trim().min(1).max(120),
  sourceSha256: sha256Hex,
  stagingMergeSha: z.string().regex(/^[a-fA-F0-9]{7,40}$/),
  rollbackPlan: z.string().trim().min(20).max(3000),
})

export const governancePromotionActionSchema = z.object({
  action: z.enum(["authorize", "promoted", "verified", "rolled_back", "failed"]),
  note: z.string().trim().min(10).max(3000),
  productionSha: z.string().regex(/^[a-fA-F0-9]{7,40}$/).optional().nullable(),
})

export type ProposalInput = z.infer<typeof proposalSchema>
export type InterestInput = z.infer<typeof interestSchema>
export type ProfileInput = z.infer<typeof profileSchema>
export type EvidenceInput = z.infer<typeof evidenceSchema>
export type SimulationInput = z.infer<typeof simulationSchema>
