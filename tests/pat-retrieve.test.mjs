import test from "node:test";
import assert from "node:assert/strict";
import { topK } from "../lib/pat/retrieve.ts";

const corpus = [
  { corpusId: "c1", ordinal: 0, text: "aligned", vec: [1, 0], provenance: { source: "a" } },
  { corpusId: "c1", ordinal: 1, text: "orthogonal", vec: [0, 1] },
  { corpusId: "c1", ordinal: 2, text: "opposed", vec: [-1, 0] },
];

test("PAT topK ranks by cosine similarity and respects the requested limit", () => {
  const result = topK([1, 0], corpus, 2);
  assert.deepEqual(result.map((item) => item.text), ["aligned", "orthogonal"]);
  assert.equal(result[0].score, 1);
  assert.equal(result[1].score, 0);
  assert.equal(result[0].provenance?.source, "a");
});

test("PAT topK preserves original order for score ties", () => {
  const tied = [
    { corpusId: "c1", ordinal: 0, text: "first", vec: [1, 0] },
    { corpusId: "c1", ordinal: 1, text: "second", vec: [-1, 0] },
  ];
  assert.deepEqual(topK([0, 1], tied, 2).map((item) => item.text), ["first", "second"]);
});

test("PAT topK rejects empty corpora, non-finite queries and invalid limits", () => {
  assert.throws(() => topK([1, 0], []), /PAT_CORPUS_EMPTY/);
  assert.throws(() => topK([Number.NaN, 0], corpus), /PAT_QUERY_NONFINITE/);
  assert.throws(() => topK([1, 0], corpus, 0), /PAT_RETRIEVAL_LIMIT_INVALID/);
});

test("PAT topK rejects corpus dimension mismatches and non-finite vectors", () => {
  assert.throws(() => topK([1, 0], [{ corpusId: "c1", ordinal: 0, text: "bad", vec: [1] }]), /PAT_CORPUS_DIMENSION_MISMATCH/);
  assert.throws(() => topK([1, 0], [{ corpusId: "c1", ordinal: 0, text: "bad", vec: [1, Number.POSITIVE_INFINITY] }]), /PAT_CORPUS_NONFINITE/);
});

test("PAT topK accepts Float64Array query and corpus vectors from the map runtime", () => {
  const query = new Float64Array([1, 0]);
  const typedCorpus = [
    { corpusId: "c1", ordinal: 0, text: "typed-aligned", vec: new Float64Array([1, 0]) },
    { corpusId: "c1", ordinal: 1, text: "typed-orthogonal", vec: new Float64Array([0, 1]) },
  ];
  const result = topK(query, typedCorpus, 1);
  assert.equal(result.length, 1);
  assert.equal(result[0].text, "typed-aligned");
  assert.deepEqual(result[0].vec, [1, 0]);
});
