/**
 * Skill de compuerta de evidencia.
 *
 * Una afirmación sólo alcanza `success` si cada evidencia declarada está
 * verificada y tiene una referencia localizable. Si falta evidencia, el
 * resultado se bloquea en lugar de rebajarse a una opinión.
 */
import { makeResult, type SkillContext, type SkillEvidence, type TamvSkill } from "../contracts.ts";

export interface ClaimInput {
  claim: string;
  evidence: SkillEvidence[];
}

export interface ClaimOutput {
  claim: string;
  accepted: boolean;
  verifiedSources: string[];
  rejectedSources: string[];
}

export const evidenceGateSkill: TamvSkill<ClaimInput, ClaimOutput> = {
  id: "governance.evidence-gate",
  name: "Compuerta de evidencia",
  version: "1.0.0",
  federation: "ETHICS",
  risk: "medium",
  description:
    "Exige evidencia verificada y localizable antes de aceptar una afirmación institucional.",
  canRun: (input) => typeof input.claim === "string" && input.claim.trim().length > 0 && Array.isArray(input.evidence),
  run: async (input, _context: SkillContext) => {
    const verified = input.evidence.filter((item) => item.verified && typeof item.uri === "string" && item.uri.trim().length > 0);
    const rejected = input.evidence.filter((item) => !verified.includes(item));
    const data: ClaimOutput = {
      claim: input.claim.trim(),
      accepted: verified.length > 0 && rejected.length === 0,
      verifiedSources: verified.map((item) => item.uri as string),
      rejectedSources: rejected.map((item) => item.source),
    };

    if (verified.length === 0) {
      return makeResult<ClaimOutput>({
        skillId: "governance.evidence-gate",
        status: "blocked",
        summary: "La afirmación no tiene evidencia verificada con referencia localizable.",
        data,
        evidence: [],
        warnings: ["Sin evidencia no se acepta la afirmación."],
        requiresHumanReview: true,
      });
    }

    if (rejected.length > 0) {
      return makeResult<ClaimOutput>({
        skillId: "governance.evidence-gate",
        status: "partial",
        summary: `Evidencia parcial: ${verified.length} fuente(s) verificada(s), ${rejected.length} sin verificar.`,
        data,
        evidence: verified,
        warnings: ["Algunas fuentes citadas no están verificadas."],
        requiresHumanReview: true,
      });
    }

    return makeResult<ClaimOutput>({
      skillId: "governance.evidence-gate",
      status: "success",
      summary: `Afirmación respaldada por ${verified.length} fuente(s) verificada(s).`,
      data,
      evidence: verified,
      warnings: [],
      requiresHumanReview: false,
    });
  },
};
