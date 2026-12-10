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

/** Candidate shape consumed by the PAT read API; vectors may be typed arrays. */
export interface PatRetrievalCandidate {
  readonly corpusId: string;
  readonly ordinal: number;
  readonly text: string;
  readonly vec: ArrayLike<number>;
  readonly provenance?: Readonly<Record<string, unknown>>;
}

export interface PatRankedCandidate extends Omit<PatRetrievalCandidate, "vec"> {
  readonly vec: readonly number[];
  readonly score: number;
}

/**
 * Rank corpus records against a projected query vector. Ties are stable by
 * original corpus order; scores are cosine similarity, not probabilities.
 * ArrayLike support is intentional: PAT's matrix operations return Float64Array.
 */
export function topK(
  query: ArrayLike<number>,
  corpus: readonly PatRetrievalCandidate[],
  limit = 5,
): PatRankedCandidate[] {
  if (!query || !Number.isSafeInteger(query.length) || query.length === 0) throw new RangeError("PAT_QUERY_EMPTY");
  const normalizedQuery = Array.from(query);
  if (!normalizedQuery.every(Number.isFinite)) throw new TypeError("PAT_QUERY_NONFINITE");
  if (!Array.isArray(corpus) || corpus.length === 0) throw new RangeError("PAT_CORPUS_EMPTY");
  if (!Number.isSafeInteger(limit) || limit < 1 || limit > 1000) throw new RangeError("PAT_RETRIEVAL_LIMIT_INVALID");
  const ranked = corpus.map((candidate, index) => {
    if (!candidate?.vec || !Number.isSafeInteger(candidate.vec.length) || candidate.vec.length !== normalizedQuery.length) {
      throw new RangeError("PAT_CORPUS_DIMENSION_MISMATCH:" + index);
    }
    const vec: number[] = [];
    for (let index = 0; index < candidate.vec.length; index += 1) vec.push(candidate.vec[index]);
    if (!vec.every(Number.isFinite)) throw new TypeError("PAT_CORPUS_NONFINITE:" + index);
    return { ...candidate, vec, score: cosineSimilarity(vec, normalizedQuery), _index: index };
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
