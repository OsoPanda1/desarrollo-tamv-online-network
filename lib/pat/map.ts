import type { Matrix } from "./types.ts";
import { add, assertMatrix, identity, mat, mul, inverse, solve, transpose } from "./linalg.ts";

export interface ProcrustesFit {
  readonly rotation: Matrix;
  readonly trainingRows: number;
  readonly residualFrobenius: number;
  readonly iterations: number;
}

/** X=n×d anchor features; Y=n×k text features. Returns W=k×d. */
export function fitRidge(X: Matrix, Y: Matrix, lambda: number): Matrix {
  assertMatrix(X); assertMatrix(Y);
  if (X.rows !== Y.rows || X.rows < 2) throw new RangeError("PAT_PAIRED_ROW_COUNT_MISMATCH");
  if (!Number.isFinite(lambda) || lambda < 0) throw new RangeError("PAT_LAMBDA_INVALID");
  const Xt = transpose(X);
  const gram = add(mul(Xt, X), identity(X.cols), lambda);
  // Solve the normal system rather than computing an inverse explicitly.
  return transpose(solve(gram, mul(Xt, Y)));
}

/** Metadata-bearing form used by the API and audit layer. */
export function fitRidgeWithMetadata(X: Matrix, Y: Matrix, lambda: number): {
  readonly weights: Matrix; readonly lambda: number; readonly trainingRows: number;
} {
  return { weights: fitRidge(X, Y, lambda), lambda, trainingRows: X.rows };
}

/**
 * Higham polar iteration for orthogonal Procrustes.
 * X is the anchor (n×d), Y is the text-side representation (n×d).
 * Q = polar(YᵀX) minimizes ||YQ-X||_F; as column vectors, Q maps anchor -> text.
 * No centering, scaling, or translation is silently applied.
 */
function fitRotationInternal(X: Matrix, Y: Matrix, maxIter = 100, tol = 1e-13): { rotation: Matrix; iterations: number } {
  assertMatrix(X); assertMatrix(Y);
  if (X.rows !== Y.rows || X.rows < 2) throw new RangeError("PAT_PAIRED_ROW_COUNT_MISMATCH");
  if (X.cols !== Y.cols) throw new RangeError("PAT_PROCRUSTES_DIMENSION_MISMATCH");
  if (!Number.isSafeInteger(maxIter) || maxIter < 1 || maxIter > 1000) throw new RangeError("PAT_ROTATION_ITERATIONS_INVALID");
  if (!Number.isFinite(tol) || tol <= 0 || tol > 1e-3) throw new RangeError("PAT_ROTATION_TOLERANCE_INVALID");

  let Q = mul(transpose(Y), X);
  for (let iteration = 0; iteration < maxIter; iteration++) {
    let inverseTranspose: Matrix;
    try {
      inverseTranspose = transpose(inverse(Q));
    } catch {
      throw new Error("PAT_PROCRUSTES_RANK_DEFICIENT");
    }
    const next = mat(Q.rows, Q.cols);
    let difference = 0;
    for (let i = 0; i < next.data.length; i++) {
      next.data[i] = 0.5 * (Q.data[i] + inverseTranspose.data[i]);
      difference = Math.max(difference, Math.abs(next.data[i] - Q.data[i]));
    }
    if (!Array.from(next.data).every(Number.isFinite)) throw new Error("PAT_ROTATION_NONFINITE");
    Q = next;
    if (difference < tol) return { rotation: Q, iterations: iteration + 1 };
  }
  throw new Error("PAT_ROTATION_DID_NOT_CONVERGE");
}

export function fitRotation(X: Matrix, Y: Matrix, maxIter = 100, tol = 1e-13): Matrix {
  return fitRotationInternal(X, Y, maxIter, tol).rotation;
}

export function fitOrthogonalProcrustes(X: Matrix, Y: Matrix, maxIter = 100, tol = 1e-13): ProcrustesFit {
  const { rotation, iterations } = fitRotationInternal(X, Y, maxIter, tol);
  const transformedText = mul(Y, rotation);
  let residualSquared = 0;
  for (let i = 0; i < transformedText.data.length; i++) {
    const delta = transformedText.data[i] - X.data[i];
    residualSquared += delta * delta;
  }
  return { rotation, trainingRows: X.rows, residualFrobenius: Math.sqrt(residualSquared), iterations };
}

/** Apply a targetDim×sourceDim map to one source column-vector. */
export function applyMap(W: Matrix, x: ArrayLike<number>): Float64Array {
  assertMatrix(W);
  if (x.length !== W.cols) throw new RangeError("PAT_MAP_INPUT_DIMENSION_MISMATCH");
  for (let i = 0; i < x.length; i++) if (!Number.isFinite(x[i])) throw new TypeError("PAT_VECTOR_NONFINITE");
  const out = new Float64Array(W.rows);
  for (let i = 0; i < W.rows; i++) {
    let sum = 0;
    for (let j = 0; j < W.cols; j++) sum += W.data[i * W.cols + j] * x[j];
    out[i] = sum;
  }
  if (!Array.from(out).every(Number.isFinite)) throw new RangeError("PAT_MAP_NONFINITE_RESULT");
  return out;
}
