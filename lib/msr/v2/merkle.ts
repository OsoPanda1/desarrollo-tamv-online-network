/**
 * Árbol de Merkle y checkpoints firmados de MSR v2.
 *
 * Hojas: SHA-256(0x00 || canonicalJson(hoja)).
 * Nodos: SHA-256(0x01 || hash_izquierdo || hash_derecho).
 * Cuando un nivel tiene un número impar de nodos, el último se duplica. Esta
 * regla es explícita para que el verificador sea reproducible; no se afirma
 * compatibilidad con RFC 6962 ni con otro árbol concreto.
 */
import { createHash } from "node:crypto";

import { canonicalJson } from "./canonical.ts";
import {
  keyEligibility,
  signMsrValue,
  verifyMsrValue,
  type MsrKeyManifest,
} from "./crypto.ts";

export const CHECKPOINT_VERSION = "MSR-CHECKPOINT-V2" as const;
export const CHECKPOINT_PURPOSE = "CHECKPOINT_SIGNATURE" as const;

export interface MerkleStep {
  position: "left" | "right";
  hash: string;
}

export interface MerkleProof {
  leaf: unknown;
  path: MerkleStep[];
  root: string;
}

export interface MsrCheckpoint {
  checkpoint_version: typeof CHECKPOINT_VERSION;
  checkpoint_id: string;
  chain_id: string;
  partition_id: string;
  sequence_from: number;
  sequence_to: number;
  merkle_root: string;
  issued_at: string;
  key_id: string;
  scheme: string;
  signature: string;
}

function hashBytes(bytes: Buffer): string {
  return createHash("sha256").update(bytes).digest("hex");
}

export function leafHash(leaf: unknown): string {
  return hashBytes(Buffer.concat([Buffer.from([0x00]), Buffer.from(canonicalJson(leaf), "utf8")]));
}

function nodeHash(leftHex: string, rightHex: string): string {
  return hashBytes(
    Buffer.concat([Buffer.from([0x01]), Buffer.from(leftHex, "hex"), Buffer.from(rightHex, "hex")]),
  );
}

export function merkleRoot(leaves: unknown[]): string {
  if (!Array.isArray(leaves) || leaves.length === 0) {
    throw new Error("El árbol Merkle necesita al menos una hoja.");
  }
  let level = leaves.map(leafHash);
  while (level.length > 1) {
    const next: string[] = [];
    for (let index = 0; index < level.length; index += 2) {
      const left = level[index];
      const right = level[index + 1] ?? left;
      next.push(nodeHash(left, right));
    }
    level = next;
  }
  return `sha256:${level[0]}`;
}

export function merkleProof(leaves: unknown[], index: number): MerkleProof {
  if (!Array.isArray(leaves) || leaves.length === 0) {
    throw new Error("El árbol Merkle necesita al menos una hoja.");
  }
  if (!Number.isInteger(index) || index < 0 || index >= leaves.length) {
    throw new Error("Índice fuera del árbol Merkle.");
  }
  const proof: MerkleStep[] = [];
  let level = leaves.map(leafHash);
  let position = index;
  while (level.length > 1) {
    const siblingIndex = position % 2 === 0 ? position + 1 : position - 1;
    const sibling = level[siblingIndex] ?? level[position];
    proof.push({
      position: position % 2 === 0 ? "right" : "left",
      hash: `sha256:${sibling}`,
    });
    const next: string[] = [];
    for (let cursor = 0; cursor < level.length; cursor += 2) {
      next.push(nodeHash(level[cursor], level[cursor + 1] ?? level[cursor]));
    }
    level = next;
    position = Math.floor(position / 2);
  }
  return { leaf: leaves[index], path: proof, root: `sha256:${level[0]}` };
}

export function recomputeRoot(proof: MerkleProof): { root: string; problems: string[] } {
  const problems: string[] = [];
  if (typeof proof.leaf === "undefined") problems.push("La prueba no contiene hoja.");
  if (!Array.isArray(proof.path)) problems.push("La prueba no contiene ruta.");
  if (problems.length > 0) return { root: "", problems };

  let current = leafHash(proof.leaf);
  for (const [index, step] of proof.path.entries()) {
    if (!step || (step.position !== "left" && step.position !== "right")) {
      problems.push(`Paso ${index}: posición inválida.`);
      return { root: "", problems };
    }
    if (typeof step.hash !== "string" || !/^sha256:[a-f0-9]{64}$/u.test(step.hash)) {
      problems.push(`Paso ${index}: hash inválido.`);
      return { root: "", problems };
    }
    const sibling = step.hash.slice("sha256:".length);
    current = step.position === "left" ? nodeHash(sibling, current) : nodeHash(current, sibling);
  }
  return { root: `sha256:${current}`, problems: [] };
}

export function verifyMerkleProof(proof: MerkleProof): boolean {
  const { root, problems } = recomputeRoot(proof);
  return problems.length === 0 && root === proof.root;
}

export function checkpointBody(checkpoint: Omit<MsrCheckpoint, "signature">): Omit<MsrCheckpoint, "signature"> {
  return {
    checkpoint_version: checkpoint.checkpoint_version,
    checkpoint_id: checkpoint.checkpoint_id,
    chain_id: checkpoint.chain_id,
    partition_id: checkpoint.partition_id,
    sequence_from: checkpoint.sequence_from,
    sequence_to: checkpoint.sequence_to,
    merkle_root: checkpoint.merkle_root,
    issued_at: checkpoint.issued_at,
    key_id: checkpoint.key_id,
    scheme: checkpoint.scheme,
  };
}

export function signCheckpoint(
  checkpoint: Omit<MsrCheckpoint, "signature">,
  privateKeyPem: string,
): MsrCheckpoint {
  const signature = signMsrValue(
    CHECKPOINT_PURPOSE,
    CHECKPOINT_VERSION,
    checkpointBody(checkpoint),
    privateKeyPem,
  );
  return { ...checkpointBody(checkpoint), signature };
}

export interface CheckpointVerification {
  ok: boolean;
  problems: string[];
  stale: boolean;
}

export function verifyCheckpoint(
  checkpoint: MsrCheckpoint,
  keys: MsrKeyManifest,
  options: { now: Date; expectedChainId?: string; maxAgeSeconds?: number },
): CheckpointVerification {
  const problems: string[] = [];
  if (checkpoint.checkpoint_version !== CHECKPOINT_VERSION) {
    problems.push(`Versión de checkpoint no reconocida: ${checkpoint.checkpoint_version}.`);
  }
  if (options.expectedChainId && checkpoint.chain_id !== options.expectedChainId) {
    problems.push("El chain_id del checkpoint no coincide.");
  }
  if (!Number.isInteger(checkpoint.sequence_from) || checkpoint.sequence_from < 1) {
    problems.push("sequence_from inválido.");
  }
  if (!Number.isInteger(checkpoint.sequence_to) || checkpoint.sequence_to < checkpoint.sequence_from) {
    problems.push("sequence_to inválido.");
  }
  const key = keys.keys.find((entry) => entry.key_id === checkpoint.key_id) ?? null;
  const eligibility = keyEligibility(key, options.now);
  if (eligibility !== "active") problems.push(`Clave del checkpoint ${eligibility}.`);
  if (key && key.algorithm !== checkpoint.scheme) {
    problems.push("El algoritmo declarado por la clave no coincide con el esquema del checkpoint.");
  }
  if (key && checkpoint.scheme !== "Ed25519") {
    problems.push(`Esquema de checkpoint no implementado: ${checkpoint.scheme}.`);
  }
  if (key && checkpoint.scheme === "Ed25519") {
    const body = checkpointBody(checkpoint);
    if (!verifyMsrValue(CHECKPOINT_PURPOSE, CHECKPOINT_VERSION, body, checkpoint.signature, key.public_key)) {
      problems.push("La firma del checkpoint no verifica.");
    }
  }
  const issued = Date.parse(checkpoint.issued_at);
  if (!Number.isFinite(issued)) problems.push("issued_at del checkpoint inválido.");
  const stale = Number.isFinite(issued) && typeof options.maxAgeSeconds === "number"
    ? options.now.getTime() - issued > options.maxAgeSeconds * 1000
    : false;
  return { ok: problems.length === 0, problems, stale };
}
