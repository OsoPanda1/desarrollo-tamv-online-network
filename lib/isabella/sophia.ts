/**
 * SOPHIA — síntesis investigativa extractiva.
 *
 * No redacta con un modelo generativo: selecciona oraciones de las fuentes
 * aportadas y las clasifica en hecho, interpretación o especulación. Toda frase
 * queda ligada a su fuente mediante una cita estable.
 */
import { clamp, coverage, round, splitSentences, tokenize } from "./text.ts";
import type {
  CitedSentence,
  ResearchSource,
  SophiaInput,
  SophiaOutput,
  TrustLevel,
} from "./types.ts";

const HEDGE_PATTERN = /\b(podría|podrian|podrían|probable|posible|estimamos|consideramos|suponemos|quizá|quizas|tal vez|creemos|esperamos|tendería|tenderia|aproximadamente)\b/iu;
const SPECULATION_PATTERN = /\b(especul|hipótesis|hipotesis|sin confirmar|no verificado|rumor)\b/iu;

const TRUST_WEIGHT: Record<TrustLevel, number> = {
  primary: 1,
  secondary: 0.7,
  tertiary: 0.4,
};

function selectSentences(source: ResearchSource, requestTerms: string[], perSource: number): CitedSentence[] {
  const citation = `[${source.id}]`;
  const candidates = splitSentences(source.text)
    .map((sentence) => ({ sentence, score: coverage(requestTerms, sentence) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.sentence.localeCompare(b.sentence))
    .slice(0, perSource);
  return candidates.map((item) => ({
    text: item.sentence,
    citation,
    sourceId: source.id,
    score: round(item.score * TRUST_WEIGHT[source.trustLevel]),
  }));
}

function isSpeculative(source: ResearchSource, sentence: string): boolean {
  return !source.verified || SPECULATION_PATTERN.test(sentence);
}

function isInterpretation(sentence: string): boolean {
  return HEDGE_PATTERN.test(sentence);
}

export function synthesize(input: SophiaInput): SophiaOutput {
  const request = input.request.trim();
  const requestTerms = [...new Set(tokenize(request))];
  const depth = clamp(Math.round(input.depthLevel), 1, 5);
  const perSource = Math.max(1, depth);
  const maxSentences = input.constraints?.maxSentences ?? depth * 6;

  const usableSources = input.constraints?.requireVerifiedSources
    ? input.sources.filter((source) => source.verified)
    : input.sources;

  const selected = usableSources.flatMap((source) => selectSentences(source, requestTerms, perSource));
  const findings: CitedSentence[] = [];
  const interpretations: CitedSentence[] = [];
  const speculation: CitedSentence[] = [];
  const seen = new Set<string>();

  for (const item of selected) {
    const source = usableSources.find((candidate) => candidate.id === item.sourceId);
    if (!source) continue;
    const key = item.text.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    if (findings.length + interpretations.length + speculation.length >= maxSentences) break;
    if (isSpeculative(source, item.text)) speculation.push(item);
    else if (isInterpretation(item.text)) interpretations.push(item);
    else findings.push(item);
  }

  const references = usableSources
    .filter((source) => selected.some((item) => item.sourceId === source.id))
    .map((source) => ({
      id: source.id,
      title: source.title,
      path: source.path,
      url: source.url,
      trustLevel: source.trustLevel,
      verified: source.verified,
    }));

  const coveredTerms = new Set(usableSources.flatMap((source) => tokenize(source.text)));
  const knowledgeGaps = requestTerms
    .filter((term) => !coveredTerms.has(term))
    .map((term) => ({ topic: term, reason: "Ninguna fuente aportada cubre este término." }));

  const sentencesSelected = findings.length + interpretations.length + speculation.length;
  const trustScoreAvg = references.length
    ? round(references.reduce((sum, reference) => sum + TRUST_WEIGHT[reference.trustLevel], 0) / references.length)
    : 0;
  const citationDensity = sentencesSelected > 0 ? round(references.length / sentencesSelected) : 0;

  const summaryParts: string[] = [];
  if (findings.length > 0) summaryParts.push(`Hallazgos: ${findings.slice(0, 3).map((item) => item.text).join(" ")}`);
  if (interpretations.length > 0) {
    summaryParts.push(`Interpretaciones: ${interpretations.slice(0, 2).map((item) => item.text).join(" ")}`);
  }
  if (speculation.length > 0) {
    summaryParts.push(`Material sin verificar: ${speculation.slice(0, 2).map((item) => item.text).join(" ")}`);
  }

  const limitations: string[] = [];
  if (usableSources.length === 0) limitations.push("No hay fuentes utilizables para la solicitud.");
  if (references.every((reference) => !reference.verified)) {
    limitations.push("Ninguna fuente está verificada; la síntesis es exploratoria.");
  }
  if (findings.length === 0 && usableSources.length > 0) {
    limitations.push("No se encontraron oraciones con coincidencia suficiente para afirmar hallazgos.");
  }
  limitations.push("La síntesis es extractiva: no infiere hechos que no estén escritos en las fuentes.");

  return {
    synthesis: {
      summary: summaryParts.join(" ") || "Sin contenido suficiente para sintetizar.",
      findings,
      interpretations,
      speculation,
      limitations,
    },
    references,
    knowledgeGaps,
    metrics: {
      citationDensity,
      trustScoreAvg,
      sentencesSelected,
      verifiedSources: references.filter((reference) => reference.verified).length,
    },
  };
}
