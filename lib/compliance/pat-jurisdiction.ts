export const PAT_JURISDICTIONS = ["MX","EU","UK","BR","US-CA","CA","CH","GLOBAL"] as const;
export type PatJurisdiction = typeof PAT_JURISDICTIONS[number];
export type PatLegalBasis = "consent" | "contract" | "legal_obligation" | "vital_interests" | "public_task" | "legitimate_interests" | "not_applicable" | "manual_review_required";
export type PatRight = "access" | "rectification" | "erasure" | "restriction" | "objection" | "portability" | "opt_out_admt";

export interface PatComplianceProfile {
  readonly jurisdiction: PatJurisdiction;
  readonly instruments: readonly string[];
  readonly privacyByDesign: true;
  readonly minimizationDefault: true;
  readonly externalAiDisclosure: true;
  readonly restrictedDataRequiresDocumentedBasis: true;
  readonly crossBorderReview: true;
  readonly rights: readonly PatRight[];
  readonly manualLegalReviewForUnknowns: true;
  readonly sourceClass: "official";
}

/**
 * Internal engineering baseline derived from the named legal instruments.
 * This module is not a legal determination and does not infer territorial scope.
 */
const PROFILES: Record<PatJurisdiction, PatComplianceProfile> = {
  MX: {
    jurisdiction: "MX",
    instruments: ["LFPDPPP-2025"],
    privacyByDesign: true,
    minimizationDefault: true,
    externalAiDisclosure: true,
    restrictedDataRequiresDocumentedBasis: true,
    crossBorderReview: true,
    rights: ["access","rectification","erasure","objection","restriction","portability"],
    manualLegalReviewForUnknowns: true,
    sourceClass: "official",
  },
  EU: {
    jurisdiction: "EU",
    instruments: ["GDPR-2016/679","EU-AI-ACT"],
    privacyByDesign: true,
    minimizationDefault: true,
    externalAiDisclosure: true,
    restrictedDataRequiresDocumentedBasis: true,
    crossBorderReview: true,
    rights: ["access","rectification","erasure","restriction","objection","portability"],
    manualLegalReviewForUnknowns: true,
    sourceClass: "official",
  },
  UK: {
    jurisdiction: "UK",
    instruments: ["UK-GDPR","Data-Protection-Act-2018"],
    privacyByDesign: true,
    minimizationDefault: true,
    externalAiDisclosure: true,
    restrictedDataRequiresDocumentedBasis: true,
    crossBorderReview: true,
    rights: ["access","rectification","erasure","restriction","objection","portability"],
    manualLegalReviewForUnknowns: true,
    sourceClass: "official",
  },
  BR: {
    jurisdiction: "BR",
    instruments: ["LGPD-13.709/2018"],
    privacyByDesign: true,
    minimizationDefault: true,
    externalAiDisclosure: true,
    restrictedDataRequiresDocumentedBasis: true,
    crossBorderReview: true,
    rights: ["access","rectification","erasure","restriction","objection","portability"],
    manualLegalReviewForUnknowns: true,
    sourceClass: "official",
  },
  "US-CA": {
    jurisdiction: "US-CA",
    instruments: ["CCPA","CPRA-Regulations"],
    privacyByDesign: true,
    minimizationDefault: true,
    externalAiDisclosure: true,
    restrictedDataRequiresDocumentedBasis: true,
    crossBorderReview: true,
    rights: ["access","rectification","erasure","objection","opt_out_admt"],
    manualLegalReviewForUnknowns: true,
    sourceClass: "official",
  },
  CA: {
    jurisdiction: "CA",
    instruments: ["PIPEDA"],
    privacyByDesign: true,
    minimizationDefault: true,
    externalAiDisclosure: true,
    restrictedDataRequiresDocumentedBasis: true,
    crossBorderReview: true,
    rights: ["access","rectification","erasure","objection","portability"],
    manualLegalReviewForUnknowns: true,
    sourceClass: "official",
  },
  CH: {
    jurisdiction: "CH",
    instruments: ["revFADP"],
    privacyByDesign: true,
    minimizationDefault: true,
    externalAiDisclosure: true,
    restrictedDataRequiresDocumentedBasis: true,
    crossBorderReview: true,
    rights: ["access","rectification","erasure","objection","portability"],
    manualLegalReviewForUnknowns: true,
    sourceClass: "official",
  },
  GLOBAL: {
    jurisdiction: "GLOBAL",
    instruments: ["TAMV-Global-Privacy-Baseline"],
    privacyByDesign: true,
    minimizationDefault: true,
    externalAiDisclosure: true,
    restrictedDataRequiresDocumentedBasis: true,
    crossBorderReview: true,
    rights: ["access","rectification","erasure","objection","restriction","portability","opt_out_admt"],
    manualLegalReviewForUnknowns: true,
    sourceClass: "official",
  },
};

export function isPatJurisdiction(value: unknown): value is PatJurisdiction {
  return typeof value === "string" && (PAT_JURISDICTIONS as readonly string[]).includes(value);
}

export function getPatComplianceProfile(jurisdiction: PatJurisdiction): PatComplianceProfile {
  return PROFILES[jurisdiction];
}

export function resolvePatJurisdiction(input: unknown, fallback?: string): PatJurisdiction | null {
  const candidate = typeof input === "string" ? input.trim().toUpperCase() : "";
  if (isPatJurisdiction(candidate)) return candidate;
  const configured = typeof fallback === "string" ? fallback.trim().toUpperCase() : "";
  return isPatJurisdiction(configured) ? configured : null;
}

export function assertPatRightAllowed(jurisdiction: PatJurisdiction, right: PatRight): void {
  if (!getPatComplianceProfile(jurisdiction).rights.includes(right)) {
    throw new Error("PAT_RIGHT_NOT_SUPPORTED_FOR_JURISDICTION");
  }
}
