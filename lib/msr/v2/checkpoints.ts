import { createHash } from "node:crypto";
import { canonicalJson, sha256Hex } from "@/lib/msr/v2/canonical.ts";

/**
 * A checkpoint proves inclusion/integrity of a bounded receipt batch.
 * It does not assert that the referenced action was authorized or true.
 * Domain-separated hashes prevent a leaf from being confused with an internal node.
 */
export interface CheckpointLeafInput {
  receiptId: string;
  receipt: unknown;
}

export interface CheckpointLeaf {
  receiptId: string;
  index: number;
  leafHash: string;
  receiptDigest: string;
}

export interface BuiltCheckpoint {
  algorithm: "SHA-256";
  treeVersion: "TAMV-MSR-MERKLE-V1";
  root: string;
  leafCount: number;
  leaves: CheckpointLeaf[];
}

function hashDomain(domain: string, value: unknown): string {
  return createHash("sha256")
    .update(domain, "utf8")
    .update(String.fromCharCode(0), "utf8")
    .update(canonicalJson(value), "utf8")
    .digest("hex");
}

function hashPair(left: string, right: string): string {
  return createHash("sha256")
    .update("TAMV-MSR-MERKLE-NODE-V1", "utf8")
    .update(String.fromCharCode(0), "utf8")
    .update(Buffer.from(left, "hex"))
    .update(Buffer.from(right, "hex"))
    .digest("hex");
}

export function buildReceiptCheckpoint(inputs: CheckpointLeafInput[]): BuiltCheckpoint {
  if (inputs.length < 1 || inputs.length > 500) {
    throw new Error("CHECKPOINT_BATCH_SIZE_OUT_OF_RANGE");
  }

  const seen = new Set<string>();
  const leaves: CheckpointLeaf[] = inputs.map((input, index) => {
    if (!input.receiptId || input.receiptId.length > 128 || seen.has(input.receiptId)) {
      throw new Error("CHECKPOINT_RECEIPT_ID_INVALID_OR_DUPLICATE");
    }
    seen.add(input.receiptId);
    const receiptDigest = sha256Hex(canonicalJson(input.receipt));
    return {
      receiptId: input.receiptId,
      index,
      receiptDigest,
      leafHash: hashDomain("TAMV-MSR-MERKLE-LEAF-V1", {
        receipt_id: input.receiptId,
        receipt_digest: receiptDigest,
      }),
    };
  });

  let level = leaves.map((leaf) => leaf.leafHash);
  while (level.length > 1) {
    const next: string[] = [];
    for (let index = 0; index < level.length; index += 2) {
      const left = level[index];
      // Deterministically duplicate the final node at odd-width levels.
      const right = level[index + 1] ?? left;
      next.push(hashPair(left, right));
    }
    level = next;
  }

  return {
    algorithm: "SHA-256",
    treeVersion: "TAMV-MSR-MERKLE-V1",
    root: level[0],
    leafCount: leaves.length,
    leaves,
  };
}

export interface MerkleProofStep {
  side: "left" | "right";
  hash: string;
}

/** Builds an inclusion proof from the exact ordered leaf list persisted with a checkpoint. */
export function buildMerkleProof(leafHashes: string[], leafIndex: number): MerkleProofStep[] {
  if (!Number.isInteger(leafIndex) || leafIndex < 0 || leafIndex >= leafHashes.length || leafHashes.length < 1) {
    throw new Error("MERKLE_PROOF_INDEX_OUT_OF_RANGE");
  }
  if (leafHashes.some((hash) => !/^[a-f0-9]{64}$/.test(hash))) {
    throw new Error("MERKLE_PROOF_INVALID_HASH");
  }

  const proof: MerkleProofStep[] = [];
  let index = leafIndex;
  let level = [...leafHashes];
  while (level.length > 1) {
    const isRight = index % 2 === 1;
    const siblingIndex = isRight ? index - 1 : index + 1;
    const sibling = level[siblingIndex] ?? level[index];
    proof.push({ side: isRight ? "left" : "right", hash: sibling });

    const next: string[] = [];
    for (let cursor = 0; cursor < level.length; cursor += 2) {
      next.push(hashPair(level[cursor], level[cursor + 1] ?? level[cursor]));
    }
    level = next;
    index = Math.floor(index / 2);
  }
  return proof;
}

export function verifyMerkleProof(leafHash: string, proof: MerkleProofStep[], expectedRoot: string): boolean {
  if (!/^[a-f0-9]{64}$/.test(leafHash) || !/^[a-f0-9]{64}$/.test(expectedRoot)) return false;
  let current = leafHash;
  for (const step of proof) {
    if (!/^[a-f0-9]{64}$/.test(step.hash)) return false;
    current = step.side === "left" ? hashPair(step.hash, current) : hashPair(current, step.hash);
  }
  return current === expectedRoot;
}
