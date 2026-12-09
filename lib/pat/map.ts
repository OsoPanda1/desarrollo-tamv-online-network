import type { Matrix } from "./types.ts";
import { add, assertMatrix, identity, mat, mul, solve, transpose } from "./linalg.ts";

export interface RidgeFit { readonly weights: Matrix; readonly lambda: number; readonly trainingRows: number; }
export interface ProcrustesFit { readonly rotation: Matrix; readonly trainingRows: number; readonly residualFrobenius: number; }
function assertPairedRows(x: Matrix, y: Matrix): void { assertMatrix(x); assertMatrix(y); if (x.rows !== y.rows || x.rows < 2) throw new RangeError("PAT_PAIRED_ROW_COUNT_MISMATCH"); }

/** Closed-form ridge map W = ((X'X + lambda I)^-1 X'Y)'. No intercept is fitted. */
export function fitRidge(X: Matrix, Y: Matrix, lambda: number): RidgeFit {
 assertPairedRows(X, Y); if (!Number.isFinite(lambda) || lambda < 0) throw new RangeError("PAT_LAMBDA_INVALID");
 const xt = transpose(X); const gram = add(mul(xt, X), identity(X.cols), lambda); const rhs = mul(xt, Y);
 // Solve the linear system rather than explicitly forming a matrix inverse.
 const coefficients = solve(gram, rhs); return { weights: transpose(coefficients), lambda, trainingRows: X.rows };
}

/** Jacobi eigen decomposition for a small real symmetric matrix. Eigenvectors are columns. */
function symmetricEigen(input: Matrix): { values: number[]; vectors: Matrix } {
 assertMatrix(input); if (input.rows !== input.cols) throw new RangeError("PAT_EIGEN_REQUIRES_SQUARE_MATRIX");
 const n = input.rows, a = Float64Array.from(input.data), vectors = identity(n); const maxIterations = Math.max(32, 100 * n * n); let converged = false;
 for (let iteration = 0; iteration < maxIterations; iteration++) {
  let p = 0, q = 1, largest = 0;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const value = Math.abs(a[i * n + j]); if (value > largest) { largest = value; p = i; q = j; } }
  if (largest < 1e-14) { converged = true; break; }
  const app = a[p * n + p], aqq = a[q * n + q], apq = a[p * n + q]; const theta = 0.5 * Math.atan2(2 * apq, aqq - app); const c = Math.cos(theta), s = Math.sin(theta);
  for (let k = 0; k < n; k++) { if (k === p || k === q) continue; const akp = a[k * n + p], akq = a[k * n + q]; const newKp = c * akp - s * akq, newKq = s * akp + c * akq; a[k * n + p] = a[p * n + k] = newKp; a[k * n + q] = a[q * n + k] = newKq; }
  a[p * n + p] = c * c * app - 2 * s * c * apq + s * s * aqq; a[q * n + q] = s * s * app + 2 * s * c * apq + c * c * aqq; a[p * n + q] = a[q * n + p] = 0;
  for (let k = 0; k < n; k++) { const vkp = vectors.data[k * n + p], vkq = vectors.data[k * n + q]; vectors.data[k * n + p] = c * vkp - s * vkq; vectors.data[k * n + q] = s * vkp + c * vkq; }
 }
 if (!converged) throw new Error("PAT_EIGEN_DID_NOT_CONVERGE");
 const order = Array.from({ length: n }, (_, i) => i).sort((i, j) => a[j * n + j] - a[i * n + i]); const values = order.map((index) => Math.max(0, a[index * n + index])); const sorted = mat(n, n);
 for (let col = 0; col < n; col++) for (let row = 0; row < n; row++) sorted.data[row * n + col] = vectors.data[row * n + order[col]];
 return { values, vectors: sorted };
}

/**
 * Find Q minimizing ||source·Q - target||_F for equal-dimensional paired rows.
 * No centering, scaling or translation is performed. A rank-deficient cross-covariance fails closed.
 */
export function fitOrthogonalProcrustes(source: Matrix, target: Matrix): ProcrustesFit {
 assertPairedRows(source, target); if (source.cols !== target.cols) throw new RangeError("PAT_PROCRUSTES_DIMENSION_MISMATCH");
 const cross = mul(transpose(source), target); const gram = mul(transpose(cross), cross); const eig = symmetricEigen(gram); const singular = eig.values.map((value) => Math.sqrt(value)); const maxSingular = singular[0] ?? 0;
 if (maxSingular <= 1e-14 || singular.some((value) => value <= maxSingular * 1e-12)) throw new Error("PAT_PROCRUSTES_RANK_DEFICIENT");
 const U = mat(source.cols, source.cols);
 for (let col = 0; col < source.cols; col++) { const sigma = singular[col]; for (let row = 0; row < source.cols; row++) { let value = 0; for (let k = 0; k < source.cols; k++) value += cross.data[row * source.cols + k] * eig.vectors.data[k * source.cols + col]; U.data[row * source.cols + col] = value / sigma; } }
 // For full-rank inputs this is the polar/SVD factor U V^T. Reflection is allowed, as in standard Procrustes.
 const rotation = mul(U, transpose(eig.vectors)); const transformed = mul(source, rotation); let sum = 0;
 for (let i = 0; i < transformed.data.length; i++) { const delta = transformed.data[i] - target.data[i]; sum += delta * delta; }
 return { rotation, trainingRows: source.rows, residualFrobenius: Math.sqrt(sum) };
}

export function applyMap(map: Matrix, vector: ArrayLike<number>): number[] {
 assertMatrix(map); if (vector.length !== map.cols) throw new RangeError("PAT_MAP_INPUT_DIMENSION_MISMATCH");
 const output = new Array<number>(map.rows).fill(0);
 for (let i = 0; i < vector.length; i++) if (!Number.isFinite(vector[i])) throw new TypeError("PAT_VECTOR_NONFINITE");
 for (let row = 0; row < map.rows; row++) for (let col = 0; col < map.cols; col++) output[row] += map.data[row * map.cols + col] * vector[col];
 if (!output.every(Number.isFinite)) throw new RangeError("PAT_MAP_NONFINITE_RESULT"); return output;
}
