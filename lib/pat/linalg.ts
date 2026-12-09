import type { Matrix } from "./types.ts";

const MAX_ELEMENTS = 4_000_000;
const DEFAULT_PIVOT_EPSILON = 1e-12;
function assertPositiveInteger(value: number, label: string): void { if (!Number.isSafeInteger(value) || value <= 0) throw new RangeError(label + " must be a positive safe integer"); }
function assertFiniteArray(values: ArrayLike<number>, label: string): void { for (let i = 0; i < values.length; i++) if (!Number.isFinite(values[i])) throw new TypeError(label + "[" + i + "] must be finite"); }
export function mat(rows: number, cols: number, data?: ArrayLike<number>): Matrix {
 assertPositiveInteger(rows, "rows"); assertPositiveInteger(cols, "cols"); if (rows * cols > MAX_ELEMENTS) throw new RangeError("PAT_MATRIX_TOO_LARGE");
 if (data !== undefined && data.length !== rows * cols) throw new RangeError("PAT_MATRIX_DATA_LENGTH"); if (data) assertFiniteArray(data, "matrix");
 return { rows, cols, data: Float64Array.from(data ?? new Float64Array(rows * cols)) };
}
export function fromRows(rows: readonly (readonly number[])[]): Matrix {
 if (!Array.isArray(rows) || rows.length === 0 || !Array.isArray(rows[0]) || rows[0].length === 0) throw new RangeError("PAT_MATRIX_EMPTY");
 const cols = rows[0].length; if (!rows.every((row) => Array.isArray(row) && row.length === cols)) throw new RangeError("PAT_MATRIX_RAGGED");
 return mat(rows.length, cols, rows.flatMap((row) => [...row]));
}
export function toRows(matrix: Matrix): number[][] {
 assertMatrix(matrix); return Array.from({ length: matrix.rows }, (_, row) => Array.from(matrix.data.subarray(row * matrix.cols, (row + 1) * matrix.cols)));
}
export function assertMatrix(matrix: Matrix): void {
 if (!matrix || !Number.isSafeInteger(matrix.rows) || matrix.rows <= 0 || !Number.isSafeInteger(matrix.cols) || matrix.cols <= 0 || !(matrix.data instanceof Float64Array) || matrix.data.length !== matrix.rows * matrix.cols) throw new TypeError("PAT_MATRIX_INVALID");
 assertFiniteArray(matrix.data, "matrix");
}
const at = (matrix: Matrix, row: number, col: number): number => matrix.data[row * matrix.cols + col];
export function transpose(a: Matrix): Matrix { assertMatrix(a); const out = mat(a.cols, a.rows); for (let i = 0; i < a.rows; i++) for (let j = 0; j < a.cols; j++) out.data[j * a.rows + i] = at(a, i, j); return out; }
export function mul(a: Matrix, b: Matrix): Matrix {
 assertMatrix(a); assertMatrix(b); if (a.cols !== b.rows) throw new RangeError("PAT_DIMENSION_MISMATCH"); const out = mat(a.rows, b.cols);
 for (let i = 0; i < a.rows; i++) for (let k = 0; k < a.cols; k++) { const value = at(a, i, k); if (value === 0) continue; for (let j = 0; j < b.cols; j++) out.data[i * b.cols + j] += value * at(b, k, j); }
 assertFiniteArray(out.data, "product"); return out;
}
export function add(a: Matrix, b: Matrix, scaleB = 1): Matrix { assertMatrix(a); assertMatrix(b); if (a.rows !== b.rows || a.cols !== b.cols || !Number.isFinite(scaleB)) throw new RangeError("PAT_DIMENSION_MISMATCH"); const out = mat(a.rows, a.cols); for (let i = 0; i < out.data.length; i++) out.data[i] = a.data[i] + scaleB * b.data[i]; assertFiniteArray(out.data, "sum"); return out; }
export function identity(n: number): Matrix { assertPositiveInteger(n, "dimension"); const out = mat(n, n); for (let i = 0; i < n; i++) out.data[i * n + i] = 1; return out; }
/** Gaussian elimination with partial pivoting for small dense systems. */
export function solve(a: Matrix, b: Matrix, pivotEpsilon = DEFAULT_PIVOT_EPSILON): Matrix {
 assertMatrix(a); assertMatrix(b); if (a.rows !== a.cols || b.rows !== a.rows) throw new RangeError("PAT_SOLVE_DIMENSION_MISMATCH"); if (!Number.isFinite(pivotEpsilon) || pivotEpsilon <= 0) throw new RangeError("PAT_PIVOT_EPSILON_INVALID");
 const n = a.rows, rhs = b.cols, width = n + rhs, work = new Float64Array(n * width);
 for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) work[i * width + j] = at(a, i, j); for (let j = 0; j < rhs; j++) work[i * width + n + j] = at(b, i, j); }
 for (let col = 0; col < n; col++) { let pivotRow = col; for (let row = col + 1; row < n; row++) if (Math.abs(work[row * width + col]) > Math.abs(work[pivotRow * width + col])) pivotRow = row;
 const pivot = work[pivotRow * width + col]; if (!Number.isFinite(pivot) || Math.abs(pivot) <= pivotEpsilon) throw new Error("PAT_SINGULAR_MATRIX");
 if (pivotRow !== col) for (let j = 0; j < width; j++) { const tmp = work[col * width + j]; work[col * width + j] = work[pivotRow * width + j]; work[pivotRow * width + j] = tmp; }
 const divisor = work[col * width + col]; for (let j = col; j < width; j++) work[col * width + j] /= divisor;
 for (let row = 0; row < n; row++) { if (row === col) continue; const factor = work[row * width + col]; if (factor === 0) continue; for (let j = col; j < width; j++) work[row * width + j] -= factor * work[col * width + j]; }
 }
 const out = mat(n, rhs); for (let i = 0; i < n; i++) for (let j = 0; j < rhs; j++) out.data[i * rhs + j] = work[i * width + n + j]; assertFiniteArray(out.data, "solution"); return out;
}
export function inverse(a: Matrix): Matrix { assertMatrix(a); if (a.rows !== a.cols) throw new RangeError("PAT_INVERSE_REQUIRES_SQUARE_MATRIX"); return solve(a, identity(a.rows)); }
export function dot(a: ArrayLike<number>, b: ArrayLike<number>): number { if (a.length !== b.length || a.length === 0) throw new RangeError("PAT_VECTOR_DIMENSION_MISMATCH"); assertFiniteArray(a, "vectorA"); assertFiniteArray(b, "vectorB"); let total = 0; for (let i = 0; i < a.length; i++) total += a[i] * b[i]; if (!Number.isFinite(total)) throw new RangeError("PAT_NONFINITE_RESULT"); return total; }
export function norm(a: ArrayLike<number>): number { assertFiniteArray(a, "vector"); let sum = 0; for (let i = 0; i < a.length; i++) sum += a[i] * a[i]; return Math.sqrt(sum); }
export function cosineSimilarity(a: ArrayLike<number>, b: ArrayLike<number>): number { if (a.length !== b.length || a.length === 0) throw new RangeError("PAT_VECTOR_DIMENSION_MISMATCH"); const na = norm(a), nb = norm(b); if (na <= Number.EPSILON || nb <= Number.EPSILON) throw new RangeError("PAT_ZERO_NORM_VECTOR"); const score = dot(a, b) / (na * nb); if (!Number.isFinite(score)) throw new RangeError("PAT_NONFINITE_RESULT"); return Math.max(-1, Math.min(1, score)); }
