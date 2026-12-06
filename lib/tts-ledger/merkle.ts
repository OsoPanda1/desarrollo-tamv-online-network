/**
 * Árbol Merkle del ledger híbrido TTS.
 *
 * Convención idéntica a `tts_ledger/merkle.py`:
 *  - hoja = SHA-256(0x00 || valor)
 *  - nodo = SHA-256(0x01 || izquierda || derecha)
 *  - un nodo impar asciende sin duplicarse
 *
 * La prueba demuestra inclusión en el conjunto comprometido; no demuestra que
 * el registro sea verdadero, lícito o autorizado.
 */
import { H } from "./canonical.ts";

export const EMPTY_ROOT = H(Buffer.from("TAMV:TTS:EMPTY-MERKLE:v1", "utf8"));
export const MAX_PROOF_STEPS = 64;

export interface MerkleStep {
  sibling: string;
  left: boolean;
}

export function leaf(value: Uint8Array): Buffer {
  return H(Buffer.concat([Buffer.from([0x00]), Buffer.from(value)]));
}

export function node(left: Uint8Array, right: Uint8Array): Buffer {
  return H(Buffer.concat([Buffer.from([0x01]), Buffer.from(left), Buffer.from(right)]));
}

export function merkleRoot(values: Uint8Array[]): Buffer {
  if (values.length === 0) return EMPTY_ROOT;
  let level = values.map(leaf);
  while (level.length > 1) {
    const next: Buffer[] = [];
    for (let index = 0; index < level.length - 1; index += 2) {
      next.push(node(level[index], level[index + 1]));
    }
    if (level.length % 2 === 1) next.push(level[level.length - 1]);
    level = next;
  }
  return level[0];
}

export function merkleProof(values: Uint8Array[], index: number): MerkleStep[] {
  if (!Number.isInteger(index) || index < 0 || index >= values.length) {
    throw new RangeError("índice fuera del árbol Merkle");
  }
  let level = values.map(leaf);
  let current = index;
  const path: MerkleStep[] = [];
  while (level.length > 1) {
    const sibling = current ^ 1;
    if (sibling < level.length) {
      path.push({ sibling: level[sibling].toString("hex"), left: sibling < current });
    }
    const next: Buffer[] = [];
    for (let position = 0; position < level.length - 1; position += 2) {
      next.push(node(level[position], level[position + 1]));
    }
    if (level.length % 2 === 1) next.push(level[level.length - 1]);
    level = next;
    current = Math.floor(current / 2);
  }
  if (path.length > MAX_PROOF_STEPS) throw new RangeError("prueba Merkle demasiado profunda");
  return path;
}

export function verifyMerkleProof(
  value: Uint8Array,
  path: MerkleStep[],
  expectedRoot: string,
): boolean {
  try {
    if (!/^[0-9a-f]{64}$/u.test(expectedRoot)) return false;
    if (!Array.isArray(path) || path.length > MAX_PROOF_STEPS) return false;
    let current = leaf(value);
    for (const step of path) {
      if (step === null || typeof step !== "object") return false;
      if (typeof step.sibling !== "string" || !/^[0-9a-f]{64}$/u.test(step.sibling)) return false;
      if (typeof step.left !== "boolean") return false;
      const sibling = Buffer.from(step.sibling, "hex");
      current = step.left ? node(sibling, current) : node(current, sibling);
    }
    return current.toString("hex") === expectedRoot.toLowerCase();
  } catch {
    return false;
  }
}
