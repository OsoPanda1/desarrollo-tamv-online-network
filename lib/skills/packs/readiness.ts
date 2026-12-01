/**
 * Skill de lectura del marcador de preparación.
 *
 * Convierte los cuatro estados del marcador en porcentajes y en una lista de
 * bloqueos. No redondea hacia arriba y no convierte lo desconocido en aprobado.
 */
import { makeResult, type SkillContext, type SkillEvidence, type TamvSkill } from "../contracts.ts";

export interface ReadinessInput {
  verified: number;
  declared: number;
  unknown: number;
  missing: number;
}

export interface ReadinessOutput {
  total: number;
  verifiedPct: number;
  ceilingPct: number;
  heuristicPct: number;
  blockingPoints: number;
  verdict: "verified-only" | "conditional" | "not-ready";
}

const round1 = (value: number) => Math.round(value * 10) / 10;

export function computeReadiness(input: ReadinessInput): ReadinessOutput {
  const total = input.verified + input.declared + input.unknown + input.missing;
  if (total <= 0) throw new Error("El marcador no tiene puntos que sumar.");
  const verifiedPct = round1((input.verified / total) * 100);
  const ceilingPct = round1(((input.verified + input.declared) / total) * 100);
  const heuristicPct = round1(((input.verified + input.declared * 0.5) / total) * 100);
  const verdict =
    input.unknown === 0 && input.missing === 0
      ? "verified-only"
      : input.verified + input.declared === total
        ? "conditional"
        : "not-ready";
  return {
    total,
    verifiedPct,
    ceilingPct,
    heuristicPct,
    blockingPoints: input.unknown + input.missing,
    verdict,
  };
}

const scorecardEvidence = (): SkillEvidence => ({
  id: "readiness-scorecard",
  source: "docs/production/readiness-scorecard.md",
  uri: "docs/production/readiness-scorecard.md",
  excerpt: "Marcador generado por scripts/production-readiness-report.mjs.",
  verified: true,
});

export const readinessSkill: TamvSkill<ReadinessInput, ReadinessOutput> = {
  id: "governance.readiness-scorecard",
  name: "Marcador de preparación",
  version: "1.0.0",
  federation: "SOVEREIGNTY",
  risk: "medium",
  description:
    "Traduce el marcador de preparación en porcentajes verificados, techo condicional y bloqueos pendientes, sin inflar lo desconocido.",
  canRun: (input) =>
    [input.verified, input.declared, input.unknown, input.missing].every(
      (value) => Number.isFinite(value) && value >= 0,
    ) && input.verified + input.declared + input.unknown + input.missing > 0,
  run: async (input, context: SkillContext) => {
    const output = computeReadiness(input);
    return makeResult<ReadinessOutput>({
      skillId: "governance.readiness-scorecard",
      status: "success",
      summary: `${output.verifiedPct} % verificado; techo condicional ${output.ceilingPct} %; ${output.blockingPoints} puntos bloqueados.`,
      data: output,
      evidence: [scorecardEvidence(), ...(context.evidence ?? [])],
      warnings:
        output.blockingPoints > 0
          ? ["El porcentaje verificado no es una certificación de producción."]
          : [],
      requiresHumanReview: true,
    });
  },
};
