/**
 * Skill de estructura de presentación.
 *
 * Adopta el método del skill `pptx` observado en Qoder —entender el material,
 * planear la narrativa, producir páginas con fuente y marcar lo no verificado—
 * sin depender de su motor MCP ni de binarios externos. La salida es un guion
 * estructurado que otro renderizador puede convertir en HTML o PPTX.
 */
import { makeResult, type SkillContext, type TamvSkill } from "../contracts.ts";

export interface DeckFact {
  claim: string;
  source: string;
  verified: boolean;
}

export interface DeckInput {
  title: string;
  audience: string;
  facts: DeckFact[];
}

export interface DeckSlide {
  index: number;
  title: string;
  bullets: string[];
  sources: string[];
}

export interface DeckOutput {
  title: string;
  audience: string;
  slides: DeckSlide[];
  unverified: string[];
}

const CHUNK = 3;

export function buildDeck(input: DeckInput): DeckOutput {
  const slides: DeckSlide[] = [];
  let index = 0;

  slides.push({
    index: index++,
    title: input.title,
    bullets: [`Audiencia: ${input.audience}`, `${input.facts.length} hechos con fuente declarada.`],
    sources: [],
  });

  for (let offset = 0; offset < input.facts.length; offset += CHUNK) {
    const group = input.facts.slice(offset, offset + CHUNK);
    slides.push({
      index: index++,
      title: `Evidencia ${offset / CHUNK + 1}`,
      bullets: group.map((fact) => fact.claim),
      sources: group.map((fact) => fact.source),
    });
  }

  const unverified = input.facts.filter((fact) => !fact.verified).map((fact) => fact.claim);
  slides.push({
    index: index++,
    title: "Límites y siguiente verificación",
    bullets:
      unverified.length > 0
        ? unverified.map((claim) => `Sin verificar: ${claim}`)
        : ["Todos los hechos presentados declaran una fuente verificada."],
    sources: [],
  });

  return { title: input.title, audience: input.audience, slides, unverified };
}

export const presentationOutlineSkill: TamvSkill<DeckInput, DeckOutput> = {
  id: "communication.presentation-outline",
  name: "Guion de presentación",
  version: "1.0.0",
  federation: "EDUCATION",
  risk: "medium",
  description:
    "Convierte hechos con fuente en un guion de presentación que separa lo verificado de lo pendiente.",
  canRun: (input) =>
    typeof input.title === "string" &&
    input.title.trim().length > 0 &&
    Array.isArray(input.facts) &&
    input.facts.length > 0 &&
    input.facts.every((fact) => typeof fact.claim === "string" && typeof fact.source === "string"),
  run: async (input, context: SkillContext) => {
    const deck = buildDeck(input);
    const verified = input.facts.filter((fact) => fact.verified);
    const evidence = verified.map((fact, position) => ({
      id: `deck-fact-${position + 1}`,
      source: fact.source,
      uri: fact.source,
      excerpt: fact.claim,
      verified: true,
    }));

    if (deck.unverified.length > 0) {
      return makeResult<DeckOutput>({
        skillId: "communication.presentation-outline",
        status: "partial",
        summary: `Guion con ${deck.slides.length} páginas; ${deck.unverified.length} hecho(s) sin verificar quedan marcados.`,
        data: deck,
        evidence: [...evidence, ...(context.evidence ?? [])],
        warnings: ["No presentes los hechos marcados como no verificados como si estuvieran confirmados."],
        requiresHumanReview: true,
      });
    }

    return makeResult<DeckOutput>({
      skillId: "communication.presentation-outline",
      status: "success",
      summary: `Guion con ${deck.slides.length} páginas y ${verified.length} hecho(s) verificados.`,
      data: deck,
      evidence: [...evidence, ...(context.evidence ?? [])],
      warnings: [],
      requiresHumanReview: false,
    });
  },
};
