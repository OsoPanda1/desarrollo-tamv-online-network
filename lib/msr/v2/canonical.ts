/**
 * Canonicalización JSON para MSR v2.
 *
 * Implementa el subconjunto de RFC 8785 (JCS) que necesita TAMV: claves
 * ordenadas por unidades de código UTF-16, serialización de números de
 * ECMAScript, cadenas escapadas por `JSON.stringify` y rechazo de valores que
 * no pertenecen a JSON (undefined, NaN, Infinity, BigInt, funciones, ciclos).
 *
 * No se declara conformidad formal completa con RFC 8785: no se valida la
 * normalización Unicode de las claves ni se comparan vectores oficiales. La
 * semántica exacta está fijada por las pruebas de `tests/msr-v2-*.test.mjs`.
 */
import { createHash } from "node:crypto";

export const MSR_CANONICALIZATION = "RFC8785-JCS" as const;
export const MSR_DOMAIN = "TAMV-MSR-V2" as const;

export class CanonicalizationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CanonicalizationError";
  }
}

function fail(path: string, detail: string): never {
  throw new CanonicalizationError(`Valor no canonalizable en ${path}: ${detail}`);
}

function sortValue(value: unknown, path: string, seen: Set<object>): unknown {
  if (value === null) return null;
  const type = typeof value;
  if (type === "string" || type === "boolean") return value;
  if (type === "number") {
    if (!Number.isFinite(value as number)) fail(path, "los números deben ser finitos.");
    return value;
  }
  if (type === "undefined") fail(path, "undefined no es un valor JSON.");
  if (type === "bigint") fail(path, "BigInt no es un valor JSON.");
  if (type === "function" || type === "symbol") fail(path, `${type} no es un valor JSON.`);
  if (type !== "object") fail(path, `tipo no soportado: ${type}.`);

  const object = value as object;
  if (seen.has(object)) fail(path, "referencia circular.");
  seen.add(object);
  try {
    if (Array.isArray(object)) {
      return object.map((item, index) => sortValue(item, `${path}[${index}]`, seen));
    }
    const entries = Object.entries(object as Record<string, unknown>).sort(([left], [right]) =>
      left < right ? -1 : left > right ? 1 : 0,
    );
    // Null-prototype objects preserve an own `__proto__` key as JSON data.
    const output = Object.create(null) as Record<string, unknown>;
    for (const [key, item] of entries) {
      if (item === undefined) fail(`${path}.${key}`, "undefined no es un valor JSON.");
      output[key] = sortValue(item, `${path}.${key}`, seen);
    }
    return output;
  } finally {
    seen.delete(object);
  }
}

/** Serializa un valor JSON de forma determinista. */
export function canonicalJson(value: unknown): string {
  return JSON.stringify(sortValue(value, "$", new Set()));
}

export function sha256Hex(input: string | Uint8Array): string {
  return createHash("sha256").update(input).digest("hex");
}

/** Digest con separación de dominio: `sha256:<hex>` sobre el sobre canónico. */
export function domainDigest(purpose: string, schema: string, value: unknown): string {
  return `sha256:${sha256Hex(canonicalJson({ domain: MSR_DOMAIN, purpose, schema, value }))}`;
}

/**
 * Bytes exactos que se firman. El sobre incluye dominio, propósito y esquema
 * para que una firma de recibo no pueda reutilizarse como firma de checkpoint,
 * política o decisión de gobernanza.
 */
export function signableBytes(purpose: string, schema: string, value: unknown): Buffer {
  return Buffer.from(
    canonicalJson({ domain: MSR_DOMAIN, purpose, schema, value }),
    "utf8",
  );
}

/** Comprueba que un digest tiene la forma esperada. */
export function isDigest(value: unknown): value is string {
  return typeof value === "string" && /^sha256:[a-f0-9]{64}$/u.test(value);
}
