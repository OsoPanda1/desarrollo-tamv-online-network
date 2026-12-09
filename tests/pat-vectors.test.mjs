import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  cosineSimilarity,
  decodeFloat32LE,
  decodeFloat64LE,
  encodeFloat32LE,
  encodeFloat64LE,
  fitRotation,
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
  const W = fitRidge(fromRows(fixtures.ridge.X), fromRows(fixtures.ridge.Y), fixtures.ridge.lambda);
  assert.deepEqual([W.rows, W.cols], [3, 4]);
  assertClose(toRows(W), fixtures.ridge.W);
  assert.throws(() => fitRidge(fromRows(fixtures.ridge.X), fromRows(fixtures.ridge.Y), -1), /PAT_LAMBDA_INVALID/);
});

test("Higham orthogonal Procrustes matches Q = polar(Y^T X)", () => {
  const X = fromRows(fixtures.procrustes.X);
  const Y = fromRows(fixtures.procrustes.Y);
  const Q = fitRotation(X, Y);
  assert.deepEqual([Q.rows, Q.cols], [3, 3]);
  assertClose(toRows(Q), fixtures.procrustes.Q);
  assertClose(toRows(mul(transpose(Q), Q)), toRows(identity(3)), 1e-9);
  const transformed = mul(Y, Q);
  assert.equal(transformed.rows, X.rows);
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
  const X = fromRows([[1, 0], [2, 0], [3, 0]]);
  const Y = fromRows([[0, 1], [0, 2], [0, 3]]);
  assert.throws(() => fitRotation(X, Y), /PAT_PROCRUSTES_RANK_DEFICIENT/);
});

test("portable vector and matrix codecs preserve declared little-endian dimensions", () => {
  const vector = [0.25, -1.5, 3.125];
  assertClose(decodeFloat32LE(encodeFloat32LE(vector), 3), vector, 1e-7);
  const original = fromRows([[1 / 3, -2.25], [8.5, 0]]);
  assertClose(toRows(decodeFloat64LE(encodeFloat64LE(original), 2, 2)), toRows(original), 1e-15);
  assert.throws(() => decodeFloat32LE(new Uint8Array(8), 3), /PAT_FLOAT32_BYTE_LENGTH_MISMATCH/);
  assert.throws(() => decodeFloat64LE(new Uint8Array(8), 2, 2), /PAT_FLOAT64_BYTE_LENGTH_MISMATCH/);
});

test("ridge model maps source anchor vectors into target embedding dimensions", () => {
  const W = fitRidge(fromRows(fixtures.ridge.X), fromRows(fixtures.ridge.Y), fixtures.ridge.lambda);
  const x = fixtures.ridge.X[0];
  const predicted = Array.from({ length: W.rows }, (_, row) =>
    W.data.slice(row * W.cols, (row + 1) * W.cols).reduce((sum, weight, col) => sum + weight * x[col], 0));
  assert.equal(predicted.length, fixtures.ridge.Y[0].length);
  assert.ok(predicted.every(Number.isFinite));
});
