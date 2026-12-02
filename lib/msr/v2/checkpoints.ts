import { createHash } from "node:crypto";
import { canonicalJson, sha256Hex } from "./canonical.ts";

export const CHECKPOINT_MAX_LEAVES = 500 as const;
export const CHECKPOINT_TREE_VERSION = "TAMV-MSR-MERKLE-V1" as const;

const HEX_256 = /^[a-f0-9]{64}$/u;
const LEAF_DOMAIN = "TAMV-MSR-MERKLE-LEAF-V1";
const NODE_DOMAIN = "TAMV-MSR-MERKLE-NODE-V1";

/**
 * A checkpoint proves inclusion/integrity of a bounded receipt batch.
 * It does not assert that the referenced action was authorized or true.
 * Domain separation prevents a leaf from being confused with an internal node.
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
  treeVersion: typeof CHECKPOINT_TREE_VERSION;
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
  if (!HEX_256.test(left) || !HEX_256.test(right)) {
    throw new Error("MERKLE_PROOF_INVALID_HASH");
  }
  return createHash("sha256")
    .update(NODE_DOMAIN, "utf8")
    .update(String.fromCharCode(0), "utf8")
    .update(Buffer.from(left, "hex"))
    .update(Buffer.from(right, "hex"))
    .digest("hex");
}

function receiptLeafHash(receiptId: string, receiptDigest: string): string {
  if (
    typeof receiptId !== "string" ||
    receiptId.length < 1 ||
    receiptId.length > 128 ||
    receiptId.trim() !== receiptId ||
    !HEX_256.test(receiptDigest)
  ) {
    throw new Error("CHECKPOINT_LEAF_INPUT_INVALID");
  }
  return hashDomain(LEAF_DOMAIN, {
    receipt_id: receiptId,
    receipt_digest: receiptDigest,
  });
}

export function buildReceiptCheckpoint(inputs: CheckpointLeafInput[]): BuiltCheckpoint {
  if (
    !Array.isArray(inputs) ||
    inputs.length < 1 ||
    inputs.length > CHECKPOINT_MAX_LEAVES
  ) {
    throw new Error("CHECKPOINT_BATCH_SIZE_OUT_OF_RANGE");
  }

  const seen = new Set<string>();
  const leaves: CheckpointLeaf[] = inputs.map((input, index) => {
    if (
      !input ||
      typeof input !== "object" ||
      typeof input.receiptId !== "string" ||
      input.receiptId.length < 1 ||
      input.receiptId.length > 128 ||
      input.receiptId.trim() !== input.receiptId ||
      seen.has(input.receiptId)
    ) {
      throw new Error("CHECKPOINT_RECEIPT_ID_INVALID_OR_DUPLICATE");
    }
    seen.add(input.receiptId);

    const receiptDigest = sha256Hex(canonicalJson(input.receipt));
    return {
      receiptId: input.receiptId,
      index,
      receiptDigest,
      leafHash: receiptLeafHash(input.receiptId, receiptDigest),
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
    treeVersion: CHECKPOINT_TREE_VERSION,
    root: level[0],
    leafCount: leaves.length,
    leaves,
  };
}

export interface MerkleProofStep {
  side: "left" | "right";
  hash: string;
}

/** Builds a proof from the exact ordered leaf list persisted with a checkpoint. */
export function buildMerkleProof(leafHashes: string[], leafIndex: number): MerkleProofStep[] {
  if (
    !Array.isArray(leafHashes) ||
    leafHashes.length < 1 ||
    leafHashes.length > CHECKPOINT_MAX_LEAVES ||
    !Number.isInteger(leafIndex) ||
    leafIndex < 0 ||
    leafIndex >= leafHashes.length
  ) {
    throw new Error("MERKLE_PROOF_INDEX_OUT_OF_RANGE");
  }
  if (leafHashes.some((hash) => typeof hash !== "string" || !HEX_256.test(hash))) {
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

/**
 * Generic proof verification. Use verifyReceiptInclusionProof when the leaf's
 * position and original tree width are available: that verifier binds sibling
 * orientation and odd-width duplication to the index and leaf count.
 */
export function verifyMerkleProof(
  leafHash: string,
  proof: MerkleProofStep[],
  expectedRoot: string,
): boolean {
  if (
    typeof leafHash !== "string" ||
    !HEX_256.test(leafHash) ||
    typeof expectedRoot !== "string" ||
    !HEX_256.test(expectedRoot) ||
    !Array.isArray(proof) ||
    proof.length > 9
  ) {
    return false;
  }

  let current = leafHash;
  for (const step of proof) {
    if (
      !step ||
      typeof step !== "object" ||
      (step.side !== "left" && step.side !== "right") ||
      typeof step.hash !== "string" ||
      !HEX_256.test(step.hash)
    ) {
      return false;
    }
    current = step.side === "left"
      ? hashPair(step.hash, current)
      : hashPair(current, step.hash);
  }
  return current === expectedRoot;
}

export interface ReceiptInclusionVerificationInput {
  receiptId: string;
  receiptDigest: string;
  leafHash: string;
  proof: MerkleProofStep[];
  leafIndex: number;
  leafCount: number;
  expectedRoot: string;
}

/**
 * Verifies the receipt-to-leaf binding, tree position, proof depth, sibling
 * direction, odd-width duplication rule and final root. This proves inclusion
 * relative to the supplied root; it does not verify the checkpoint signature,
 * a witness, an external anchor, authorization, or the truth of the receipt.
 */
export function verifyReceiptInclusionProof(
  input: ReceiptInclusionVerificationInput,
): boolean {
  if (
    !input ||
    typeof input.receiptId !== "string" ||
    input.receiptId.length < 1 ||
    input.receiptId.length > 128 ||
    input.receiptId.trim() !== input.receiptId ||
    typeof input.receiptDigest !== "string" ||
    !HEX_256.test(input.receiptDigest) ||
    typeof input.leafHash !== "string" ||
    !HEX_256.test(input.leafHash) ||
    typeof input.expectedRoot !== "string" ||
    !HEX_256.test(input.expectedRoot) ||
    !Array.isArray(input.proof) ||
    !Number.isInteger(input.leafCount) ||
    input.leafCount < 1 ||
    input.leafCount > CHECKPOINT_MAX_LEAVES ||
    !Number.isInteger(input.leafIndex) ||
    input.leafIndex < 0 ||
    input.leafIndex >= input.leafCount
  ) {
    return false;
  }

  let expectedLeafHash: string;
  try {
    expectedLeafHash = receiptLeafHash(input.receiptId, input.receiptDigest);
  } catch {
    return false;
  }
  if (expectedLeafHash !== input.leafHash) return false;

  let expectedDepth = 0;
  for (let width = input.leafCount; width > 1; width = Math.ceil(width / 2)) {
    expectedDepth += 1;
  }
  if (input.proof.length !== expectedDepth) return false;

  let current = input.leafHash;
  let index = input.leafIndex;
  let width = input.leafCount;

  for (const step of input.proof) {
    if (
      !step ||
      typeof step !== "object" ||
      (step.side !== "left" && step.side !== "right") ||
      typeof step.hash !== "string" ||
      !HEX_256.test(step.hash)
    ) {
      return false;
    }

    const expectedSide = index % 2 === 1 ? "left" : "right";
    if (step.side !== expectedSide) return false;

    // A final unpaired node is duplicated by the canonical V1 tree algorithm.
    // Reject a caller-supplied sibling that would describe a different tree.
    if (expectedSide === "right" && index + 1 >= width && step.hash !== current) {
      return false;
    }

    current = expectedSide === "left"
      ? hashPair(step.hash, current)
      : hashPair(current, step.hash);
    index = Math.floor(index / 2);
    width = Math.ceil(width / 2);
  }

  return current === input.expectedRoot;
}
