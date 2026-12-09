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
