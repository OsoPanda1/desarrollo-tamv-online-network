/**
 * Canonicalización restringida del ledger híbrido TTS.
 *
 * Debe producir exactamente los mismos bytes que `tts_ledger/canonical.py`:
 * claves ordenadas por punto de código, sin espacios, UTF-8, solo enteros
 * seguros, sin flotantes, sin NaN/Infinity, sin BigInt, sin `undefined` y con
 * profundidad y longitud acotadas. No se declara conformidad con RFC 8785.
 */
import { createHash } from "node:crypto";

export const MAX_DEPTH = 8;
export const MAX_STRING = 8192;
export const MAX_SAFE_INTEGER = Number.MAX_SAFE_INTEGER;

export class CanonicalError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CanonicalError";
  }
}

function fail(path: string, detail: string): never {
  throw new CanonicalError(`Valor no canonalizable en ${path}: ${detail}`);
}

function codePointLength(value: string): number {
  let count = 0;
  for (const _ of value) count += 1;
  return count;
}

function hasLoneSurrogate(value: string): boolean {
  for (let index = 0; index < value.length; index += 1) {
    const unit = value.charCodeAt(index);
    if (unit >= 0xd800 && unit <= 0xdbff) {
      const next = value.charCodeAt(index + 1);
      if (!(next >= 0xdc00 && next <= 0xdfff)) return true;
      index += 1;
    } else if (unit >= 0xdc00 && unit <= 0xdfff) {
      return true;
    }
  }
  return false;
}

/** Compara cadenas por punto de código, como `sort_keys=True` de Python. */
export function compareCodePoints(left: string, right: string): number {
  const leftPoints = [...left];
  const rightPoints = [...right];
  const limit = Math.min(leftPoints.length, rightPoints.length);
  for (let index = 0; index < limit; index += 1) {
    const a = leftPoints[index].codePointAt(0) ?? 0;
    const b = rightPoints[index].codePointAt(0) ?? 0;
    if (a !== b) return a < b ? -1 : 1;
  }
  return leftPoints.length - rightPoints.length;
}

function checkString(value: string, path: string): void {
  if (codePointLength(value) > MAX_STRING) fail(path, "cadena demasiado larga");
  if (hasLoneSurrogate(value)) fail(path, "cadena no codificable en UTF-8");
}

function serialize(value: unknown, depth: number, path: string, seen: Set<object>): string {
  if (depth > MAX_DEPTH) fail(path, "anidamiento excesivo");
  if (value === null) return "null";
  if (typeof value === "boolean") return value ? "true" : "false";
  if (typeof value === "number") {
    if (!Number.isSafeInteger(value)) {
      fail(path, "solo se admiten enteros dentro del rango seguro");
    }
    return String(value);
  }
  if (typeof value === "string") {
    checkString(value, path);
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    if (seen.has(value)) fail(path, "referencia circular");
    seen.add(value);
    try {
      const items = value.map((item, index) => serialize(item, depth + 1, `${path}[${index}]`, seen));
      return `[${items.join(",")}]`;
    } finally {
      seen.delete(value);
    }
  }
  if (typeof value === "object") {
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== null && prototype !== Object.prototype) {
      fail(path, "solo se admiten objetos JSON planos");
    }
    if (seen.has(value)) fail(path, "referencia circular");
    seen.add(value);
    try {
      const record = value as Record<string, unknown>;
      const keys = Object.keys(record);
      for (const key of keys) checkString(key, `${path}.<clave>`);
      keys.sort(compareCodePoints);
      const entries = keys.map((key) => {
        const item = serialize(record[key], depth + 1, `${path}.${key}`, seen);
        return `${JSON.stringify(key)}:${item}`;
      });
      return `{${entries.join(",")}}`;
    } finally {
      seen.delete(value);
    }
  }
  return fail(path, `tipo no admitido: ${typeof value}`);
}

/** Devuelve el JSON canónico restringido; lanza `CanonicalError` si no aplica. */
export function canonicalJson(value: unknown): string {
  return serialize(value, 0, "$", new Set());
}

export function canonicalBytes(value: unknown): Buffer {
  return Buffer.from(canonicalJson(value), "utf8");
}

export function sha256Hex(input: string | Uint8Array): string {
  return createHash("sha256").update(input).digest("hex");
}

/** Hash SHA-256 binario. */
export function H(data: Uint8Array): Buffer {
  return createHash("sha256").update(data).digest();
}

/** Entero de 64 bits big-endian, como `u64()` de Python. */
export function u64(value: number): Buffer {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new CanonicalError("u64 requiere un entero no negativo dentro del rango seguro");
  }
  const buffer = Buffer.alloc(8);
  buffer.writeBigUInt64BE(BigInt(value));
  return buffer;
}

/** Longitud prefijada (u64 big-endian) seguida de los bytes. */
export function lp(data: Uint8Array): Buffer {
  return Buffer.concat([u64(data.byteLength), Buffer.from(data)]);
}
