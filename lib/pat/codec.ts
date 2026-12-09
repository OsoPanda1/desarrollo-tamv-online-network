import { mat } from "./linalg.ts";
import type { Matrix } from "./types.ts";

export function encodeFloat32LE(values: ArrayLike<number>): Uint8Array {
 if (values.length === 0) throw new RangeError("PAT_VECTOR_EMPTY"); const buffer = new ArrayBuffer(values.length * 4); const view = new DataView(buffer);
 for (let i = 0; i < values.length; i++) { if (!Number.isFinite(values[i])) throw new TypeError("PAT_VECTOR_NONFINITE"); view.setFloat32(i * 4, values[i], true); }
 return new Uint8Array(buffer);
}
export function decodeFloat32LE(bytes: Uint8Array, dimension: number): number[] {
 if (!Number.isSafeInteger(dimension) || dimension <= 0 || bytes.byteLength !== dimension * 4) throw new RangeError("PAT_FLOAT32_BYTE_LENGTH_MISMATCH");
 const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), out = new Array<number>(dimension);
 for (let i = 0; i < dimension; i++) { out[i] = view.getFloat32(i * 4, true); if (!Number.isFinite(out[i])) throw new TypeError("PAT_VECTOR_NONFINITE"); } return out;
}
export function encodeFloat64LE(matrix: Matrix): Uint8Array {
 const buffer = new ArrayBuffer(matrix.data.length * 8), view = new DataView(buffer); for (let i = 0; i < matrix.data.length; i++) { if (!Number.isFinite(matrix.data[i])) throw new TypeError("PAT_MATRIX_NONFINITE"); view.setFloat64(i * 8, matrix.data[i], true); } return new Uint8Array(buffer);
}
export function decodeFloat64LE(bytes: Uint8Array, rows: number, cols: number): Matrix {
 if (!Number.isSafeInteger(rows) || rows <= 0 || !Number.isSafeInteger(cols) || cols <= 0 || bytes.byteLength !== rows * cols * 8) throw new RangeError("PAT_FLOAT64_BYTE_LENGTH_MISMATCH");
 const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), values = new Float64Array(rows * cols); for (let i = 0; i < values.length; i++) { values[i] = view.getFloat64(i * 8, true); if (!Number.isFinite(values[i])) throw new TypeError("PAT_MATRIX_NONFINITE"); } return mat(rows, cols, values);
}
