/**
 * ARGUS — simulación prudencial de impacto.
 *
 * No es un simulador físico ni un oráculo. Es un modelo heurístico declarado
 * que ordena riesgos, hace explícitos los supuestos y recomienda detenerse
 * cuando falta evidencia. Nunca ejecuta la acción.
 */
import { clamp, round } from "./text.ts";
import type { ArgusInput, ArgusOutput, RiskItem, ScenarioResult } from "./types.ts";

const HORIZON_FACTOR = { short: 0.6, medium: 1, long: 1.4 } as const;

function band(score: number): RiskItem["band"] {
  if (score >= 0.75) return "critical";
  if (score >= 0.5) return "high";
  if (score >= 0.25) return "medium";
  return "low";
}

function toRiskItem(dimension: ArgusInput["dimensions"][number]): RiskItem {
  const probability = clamp(dimension.probability, 0, 1);
  const severity = clamp(-dimension.impact / 5, 0, 1);
  const score = round(probability * severity * clamp(dimension.confidence, 0, 1));
  return { dimension: dimension.name, probability, severity: round(severity), score, band: band(score) };
}

export function validateArgusInput(input: ArgusInput): string[] {
  const problems: string[] = [];
  if (input.title.trim().length === 0) problems.push("El escenario necesita un título.");
  if (input.dimensions.length === 0) problems.push("El escenario necesita al menos una dimensión.");
  if (input.assumptions.length === 0) problems.push("Declara al menos un supuesto; sin supuestos no hay simulación honesta.");
  for (const dimension of input.dimensions) {
    if (!Number.isFinite(dimension.impact) || dimension.impact < -5 || dimension.impact > 5) {
      problems.push(`La dimensión ${dimension.name} necesita impact entre -5 y 5.`);
    }
    if (!Number.isFinite(dimension.probability) || dimension.probability < 0 || dimension.probability > 1) {
      problems.push(`La dimensión ${dimension.name} necesita probability entre 0 y 1.`);
    }
    if (!Number.isFinite(dimension.confidence) || dimension.confidence < 0 || dimension.confidence > 1) {
      problems.push(`La dimensión ${dimension.name} necesita confidence entre 0 y 1.`);
    }
  }
  return problems;
}

export function simulate(input: ArgusInput): ArgusOutput {
  const horizon = HORIZON_FACTOR[input.horizon];
  const scenarios: ScenarioResult[] = ([
    { name: "base", factor: 1 },
    { name: "optimistic", factor: 0.6 },
    { name: "adverse", factor: 1.5 },
  ] as const).map(({ name, factor }) => {
    const dimensions = input.dimensions.map((dimension) => {
      const expected = round(clamp(dimension.impact * factor * horizon, -5, 5));
      const spread = round((1 - clamp(dimension.confidence, 0, 1)) * 1.5);
      return {
        name: dimension.name,
        expected,
        low: round(clamp(expected - spread, -5, 5)),
        high: round(clamp(expected + spread, -5, 5)),
      };
    });
    const aggregate = round(dimensions.reduce((sum, dimension) => sum + dimension.expected, 0) / dimensions.length);
    return { name, factor, dimensions, aggregate };
  });

  const items = input.dimensions.map(toRiskItem).sort((a, b) => b.score - a.score || a.dimension.localeCompare(b.dimension));
  const maxBand = items.reduce<RiskItem["band"]>((worst, item) => {
    const order = { low: 0, medium: 1, high: 2, critical: 3 } as const;
    return order[item.band] > order[worst] ? item.band : worst;
  }, "low");

  const recommendations: string[] = [];
  if (!input.reversible) recommendations.push("La acción es irreversible: exige aprobación humana explícita antes de ejecutar.");
  if (items.some((item) => item.band === "critical" || item.band === "high")) {
    recommendations.push("Mitiga o reduce el alcance en las dimensiones de riesgo alto antes de continuar.");
  }
  if (input.dimensions.some((dimension) => dimension.confidence < 0.5)) {
    recommendations.push("Recolecta evidencia adicional: hay dimensiones con confianza menor a 0,5.");
  }
  if (scenarios[2].aggregate < -1) {
    recommendations.push("El escenario adverso tiene impacto agregado negativo; prepara un plan de reversión.");
  }
  if (recommendations.length === 0) recommendations.push("Riesgo acotado según el modelo; mantén monitoreo y revisa los supuestos.");

  return {
    scenarios,
    riskProfile: { model: "heuristic-v1", items, maxBand },
    recommendations,
    assumptions: [...input.assumptions, ...(input.constraints ?? []).map((constraint) => `Restricción: ${constraint}`)],
    limits: [
      "Modelo heurístico declarado; no es una predicción validada.",
      "Los resultados dependen de los supuestos y de las probabilidades aportadas.",
      "ARGUS aconseja; no ejecuta acciones ni sustituye una revisión humana.",
    ],
  };
}
