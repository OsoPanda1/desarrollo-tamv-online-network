import type { CosineHit } from "./types.ts";
import { cosineSimilarity } from "./linalg.ts";

export function cosineScores(corpus: readonly (readonly number[])[], query: readonly number[]): number[] {
 if (!Array.isArray(corpus) || corpus.length === 0) throw new RangeError("PAT_CORPUS_EMPTY"); if (!Array.isArray(query) || query.length === 0) throw new RangeError("PAT_QUERY_EMPTY");
 return corpus.map((vector, index) => { try { return cosineSimilarity(vector, query); } catch (error) { if (error instanceof RangeError && error.message === "PAT_VECTOR_DIMENSION_MISMATCH") throw new RangeError("PAT_CORPUS_DIMENSION_MISMATCH:" + index); throw error; } });
}
/** Stable descending rank; ties preserve their original corpus order. */
export function rankByCosine(corpus: readonly (readonly number[])[], query: readonly number[], limit = corpus.length): CosineHit[] {
 if (!Number.isSafeInteger(limit) || limit < 1 || limit > 1000) throw new RangeError("PAT_RETRIEVAL_LIMIT_INVALID");
 const scores = cosineScores(corpus, query); return scores.map((score, index) => ({ index, score })).sort((a, b) => b.score - a.score || a.index - b.index).slice(0, Math.min(limit, scores.length));
}


/** Candidate shape consumed by the PAT read API. */
export interface PatRetrievalCandidate {
  readonly corpusId: string;
  readonly ordinal: number;
  readonly text: string;
  readonly vec: readonly number[];
  readonly provenance?: Readonly<Record<string, unknown>>;
}

export interface PatRankedCandidate extends PatRetrievalCandidate {
  readonly score: number;
}

/**
 * Rank corpus records against a projected query vector. Ties are stable by
 * original corpus order; scores are cosine similarity, not probabilities.
 */
export function topK(
  query: readonly number[],
  corpus: readonly PatRetrievalCandidate[],
  limit = 5,
): PatRankedCandidate[] {
  if (!Array.isArray(query) || query.length === 0) throw new RangeError("PAT_QUERY_EMPTY");
  if (!query.every(Number.isFinite)) throw new TypeError("PAT_QUERY_NONFINITE");
  if (!Array.isArray(corpus) || corpus.length === 0) throw new RangeError("PAT_CORPUS_EMPTY");
  if (!Number.isSafeInteger(limit) || limit < 1 || limit > 1000) throw new RangeError("PAT_RETRIEVAL_LIMIT_INVALID");
  const ranked = corpus.map((candidate, index) => {
    if (!Array.isArray(candidate.vec) || candidate.vec.length !== query.length) {
      throw new RangeError("PAT_CORPUS_DIMENSION_MISMATCH:" + index);
    }
    if (!candidate.vec.every(Number.isFinite)) throw new TypeError("PAT_CORPUS_NONFINITE:" + index);
    return { ...candidate, score: cosineSimilarity(candidate.vec, query), _index: index };
  });
  return ranked
    .sort((a, b) => b.score - a.score || a._index - b._index)
    .slice(0, Math.min(limit, ranked.length))
    .map((candidate) => ({
      corpusId: candidate.corpusId,
      ordinal: candidate.ordinal,
      text: candidate.text,
      vec: candidate.vec,
      ...(candidate.provenance === undefined ? {} : { provenance: candidate.provenance }),
      score: candidate.score,
    }));
}
