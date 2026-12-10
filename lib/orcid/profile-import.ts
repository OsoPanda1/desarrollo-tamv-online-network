import type { OrcidPublicRecord } from "./public-record.ts"

export type OrcidProfileSuggestions = {
  readonly publicName: string | null
  readonly affiliation: string | null
  readonly researchLines: readonly string[]
  readonly sourceOrcid: string
  readonly fetchedAt: string
}

/**
 * Convert only public ORCID fields into user-reviewable suggestions.
 * This function never writes a TAMV profile and never asserts institutional
 * affiliation as verified; it returns a proposal for the researcher to review.
 */
export function toOrcidProfileSuggestions(record: OrcidPublicRecord): OrcidProfileSuggestions {
  const firstEmployment = record.employments.find((employment) => employment.endYear === null) ?? record.employments[0]
  return {
    publicName: record.name,
    affiliation: firstEmployment?.organization ?? null,
    researchLines: [...new Set(record.keywords.map((value) => value.trim()).filter(Boolean))].slice(0, 12),
    sourceOrcid: record.orcid,
    fetchedAt: record.fetchedAt,
  }
}
