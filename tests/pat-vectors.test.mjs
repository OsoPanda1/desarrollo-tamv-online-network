import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  add,
  cosineSimilarity,
  decodeFloat32LE,
  decodeFloat64LE,
  encodeFloat32LE,
  encodeFloat64LE,
  fitOrthogonalProcrustes,
  fitRidge,
  fromRows,
  identity,
  mat,
  mul,
  rankByCosine,
  toRows,
  transpose,
} from "../lib/pat/index.ts";

const fixtures = JSON.parse(readFileSync("data/pat/tamv-pat-vectors-1.json", "utf8"));
const tolerance = fixtures.tolerance;
function assertClose(actual, expected, tol = tolerance) {
  assert.equal(actual.length, expected.length);
  for (let i = 0; i < actual.length; i++) {
    if (Array.isArray(expected[i])) assertClose(actual[i], expected[i], tol);
    else assert.ok(Math.abs(actual[i] - expected[i]) <= tol, "value at index " + i + ": " + actual[i] + " versus " + expected[i]);
  }
}

test("PAT numerical vectors declare a stable version and tolerance", () => {
  assert.equal(fixtures.version, "tamv-pat-vectors-1");
  assert.match(fixtures.generator, /numpy float64/);
  assert.equal(tolerance, 5e-6);
});

test("ridge regression matches the independent NumPy float64 reference", () => {
  const fit = fitRidge(fromRows(fixtures.ridge.X), fromRows(fixtures.ridge.Y), fixtures.ridge.lambda);
  assert.deepEqual(toRows(fit.weights).length, 3);
  assert.deepEqual([fit.weights.rows, fit.weights.cols], [3, 4]);
  assertClose(toRows(fit.weights), fixtures.ridge.W);
  assert.equal(fit.trainingRows, 6);
  assert.throws(() => fitRidge(fromRows(fixtures.ridge.X), fromRows(fixtures.ridge.Y), -1), /PAT_LAMBDA_INVALID/);
});

test("orthogonal Procrustes aligns Y to X and matches the reference rotation", () => {
  const fit = fitOrthogonalProcrustes(fromRows(fixtures.procrustes.Y), fromRows(fixtures.procrustes.X));
  assert.deepEqual([fit.rotation.rows, fit.rotation.cols], [3, 3]);
  assertClose(toRows(fit.rotation), fixtures.procrustes.Q);
  const gram = mul(transpose(fit.rotation), fit.rotation);
  assertClose(toRows(gram), toRows(identity(3)), 1e-10);
  assert.ok(Number.isFinite(fit.residualFrobenius));
});

test("cosine retrieval scores and deterministic descending order match reference", () => {
  const hits = rankByCosine(fixtures.retrieval.corpus, fixtures.retrieval.query);
  assertClose(hits.map((hit) => hit.score), fixtures.retrieval.order.map((index) => fixtures.retrieval.cosine[index]));
  assert.deepEqual(hits.map((hit) => hit.index), fixtures.retrieval.order);
});

test("matrix operations reject malformed, mismatched and non-finite inputs", () => {
  assert.throws(() => fromRows([[1, 2], [3]]), /PAT_MATRIX_RAGGED/);
  assert.throws(() => fromRows([[1, Number.NaN]]), /finite/);
  assert.throws(() => mul(mat(2, 3), mat(2, 2)), /PAT_DIMENSION_MISMATCH/);
  assert.throws(() => cosineSimilarity([0, 0], [1, 2]), /PAT_ZERO_NORM_VECTOR/);
  assert.throws(() => cosineSimilarity([1, 2], [1]), /PAT_VECTOR_DIMENSION_MISMATCH/);
  assert.throws(() => rankByCosine([[1, 2]], [1, 2], 0), /PAT_RETRIEVAL_LIMIT_INVALID/);
});

test("Procrustes fails closed for rank-deficient pairs", () => {
  const source = fromRows([[1, 0], [2, 0], [3, 0]]);
  const target = fromRows([[0, 1], [0, 2], [0, 3]]);
  assert.throws(() => fitOrthogonalProcrustes(source, target), /PAT_PROCRUSTES_RANK_DEFICIENT/);
});

test("portable vector and matrix codecs preserve declared little-endian dimensions", () => {
  const vector = [0.25, -1.5, 3.125];
  assertClose(decodeFloat32LE(encodeFloat32LE(vector), 3), vector, 1e-7);
  const original = fromRows([[1 / 3, -2.25], [8.5, 0]]);
  assertClose(toRows(decodeFloat64LE(encodeFloat64LE(original), 2, 2)), toRows(original), 1e-15);
  assert.throws(() => decodeFloat32LE(new Uint8Array(8), 3), /PAT_FLOAT32_BYTE_LENGTH_MISMATCH/);
  assert.throws(() => decodeFloat64LE(new Uint8Array(8), 2, 2), /PAT_FLOAT64_BYTE_LENGTH_MISMATCH/);
});

test("ridge model maps source feature vectors to target vectors", () => {
  const fit = fitRidge(fromRows(fixtures.ridge.X), fromRows(fixtures.ridge.Y), fixtures.ridge.lambda);
  const firstSource = fixtures.ridge.X[0];
  const predictedTarget = fit.weights.data;
  assert.equal(predictedTarget.length, 12);
  const firstPrediction = Array.from({ length: fit.weights.rows }, (_, row) =>
    fit.weights.data.slice(row * fit.weights.cols, (row + 1) * fit.weights.cols)
      .reduce((sum, weight, col) => sum + weight * firstSource[col], 0));
  assert.equal(firstPrediction.length, fixtures.ridge.Y[0].length);
  assert.ok(firstPrediction.every(Number.isFinite));
});
