import assert from "node:assert/strict";
import test from "node:test";
import {
  buildMerkleProof,
  buildReceiptCheckpoint,
  verifyMerkleProof,
  verifyReceiptInclusionProof,
} from "../lib/msr/v2/checkpoints.ts";
import { canonicalJson } from "../lib/msr/v2/canonical.ts";

function fixture(index) {
  return {
    receiptId: "receipt-" + String(index).padStart(4, "0"),
    receipt: {
      receipt_id: "receipt-" + index,
      operation: "REGISTER_RECORD",
      metadata: { z: index, a: "TAMV" },
    },
  };
}

function verifyEveryLeaf(checkpoint) {
  const hashes = checkpoint.leaves.map((leaf) => leaf.leafHash);
  for (const leaf of checkpoint.leaves) {
    const proof = buildMerkleProof(hashes, leaf.index);
    assert.equal(
      verifyReceiptInclusionProof({
        receiptId: leaf.receiptId,
        receiptDigest: leaf.receiptDigest,
        leafHash: leaf.leafHash,
        proof,
        leafIndex: leaf.index,
        leafCount: checkpoint.leafCount,
        expectedRoot: checkpoint.root,
      }),
      true,
      "valid inclusion proof for leaf " + leaf.index + " of " + checkpoint.leafCount,
    );
    assert.equal(verifyMerkleProof(leaf.leafHash, proof, checkpoint.root), true);
  }
}

test("Merkle checkpoints are deterministic and canonical across object-key order", () => {
  const left = buildReceiptCheckpoint([
    { receiptId: "receipt-stable", receipt: { alpha: 1, beta: { x: true, y: "TAMV" } } },
  ]);
  const right = buildReceiptCheckpoint([
    { receiptId: "receipt-stable", receipt: { beta: { y: "TAMV", x: true }, alpha: 1 } },
  ]);
  assert.equal(canonicalJson({ beta: 2, alpha: 1 }), canonicalJson({ alpha: 1, beta: 2 }));
  assert.equal(left.root, right.root);
  assert.equal(left.leaves[0].receiptDigest, right.leaves[0].receiptDigest);
});

test("valid proofs verify for one, even, odd, and maximum-size bounded trees", () => {
  for (const count of [1, 2, 3, 5, 7, 16, 31, 500]) {
    const checkpoint = buildReceiptCheckpoint(
      Array.from({ length: count }, (_, index) => fixture(index)),
    );
    verifyEveryLeaf(checkpoint);
  }
});

test("proof verification rejects tampering of the digest, leaf, root, index, and sibling", () => {
  const checkpoint = buildReceiptCheckpoint(Array.from({ length: 5 }, (_, index) => fixture(index)));
  const leaf = checkpoint.leaves[4];
  const proof = buildMerkleProof(checkpoint.leaves.map((item) => item.leafHash), leaf.index);
  const valid = {
    receiptId: leaf.receiptId,
    receiptDigest: leaf.receiptDigest,
    leafHash: leaf.leafHash,
    proof,
    leafIndex: leaf.index,
    leafCount: checkpoint.leafCount,
    expectedRoot: checkpoint.root,
  };
  assert.equal(verifyReceiptInclusionProof(valid), true);
  assert.equal(verifyReceiptInclusionProof({ ...valid, receiptDigest: "0".repeat(64) }), false);
  assert.equal(verifyReceiptInclusionProof({ ...valid, leafHash: "0".repeat(64) }), false);
  assert.equal(verifyReceiptInclusionProof({ ...valid, expectedRoot: "0".repeat(64) }), false);
  assert.equal(verifyReceiptInclusionProof({ ...valid, leafIndex: 3 }), false);
  assert.equal(verifyReceiptInclusionProof({ ...valid, leafCount: 4 }), false);
  assert.equal(
    verifyReceiptInclusionProof({
      ...valid,
      proof: proof.map((step, index) => index === 0 ? { ...step, hash: "0".repeat(64) } : step),
    }),
    false,
  );
});

test("proof verifier enforces sibling direction and duplicate-last-node at odd widths", () => {
  const checkpoint = buildReceiptCheckpoint(Array.from({ length: 3 }, (_, index) => fixture(index)));
  const leaf = checkpoint.leaves[2];
  const proof = buildMerkleProof(checkpoint.leaves.map((item) => item.leafHash), leaf.index);
  const valid = {
    receiptId: leaf.receiptId,
    receiptDigest: leaf.receiptDigest,
    leafHash: leaf.leafHash,
    proof,
    leafIndex: leaf.index,
    leafCount: checkpoint.leafCount,
    expectedRoot: checkpoint.root,
  };
  assert.equal(verifyReceiptInclusionProof(valid), true);
  assert.equal(
    verifyReceiptInclusionProof({
      ...valid,
      proof: proof.map((step, index) => index === 0 ? { side: "left", hash: step.hash } : step),
    }),
    false,
  );
  assert.equal(
    verifyReceiptInclusionProof({
      ...valid,
      proof: proof.map((step, index) => index === 0 ? { ...step, hash: "f".repeat(64) } : step),
    }),
    false,
  );
  assert.equal(
    verifyMerkleProof(leaf.leafHash, [{ side: "sideways", hash: "0".repeat(64) }], checkpoint.root),
    false,
  );
});

test("builder rejects empty/oversized batches, duplicate IDs, malformed IDs, and non-JSON values", () => {
  assert.throws(() => buildReceiptCheckpoint([]), /CHECKPOINT_BATCH_SIZE_OUT_OF_RANGE/);
  assert.throws(
    () => buildReceiptCheckpoint(Array.from({ length: 501 }, (_, index) => fixture(index))),
    /CHECKPOINT_BATCH_SIZE_OUT_OF_RANGE/,
  );
  assert.throws(
    () => buildReceiptCheckpoint([fixture(1), { ...fixture(2), receiptId: fixture(1).receiptId }]),
    /CHECKPOINT_RECEIPT_ID_INVALID_OR_DUPLICATE/,
  );
  assert.throws(
    () => buildReceiptCheckpoint([{ receiptId: " padded ", receipt: {} }]),
    /CHECKPOINT_RECEIPT_ID_INVALID_OR_DUPLICATE/,
  );
  assert.throws(
    () => buildReceiptCheckpoint([{ receiptId: "receipt-undefined", receipt: { absent: undefined } }]),
    /no es un valor JSON/,
  );
});

test("proof builder rejects invalid leaf indices, malformed hashes, and unsupported tree widths", () => {
  assert.throws(() => buildMerkleProof([], 0), /MERKLE_PROOF_INDEX_OUT_OF_RANGE/);
  assert.throws(() => buildMerkleProof(["bad"], 0), /MERKLE_PROOF_INVALID_HASH/);
  assert.throws(() => buildMerkleProof(["0".repeat(64)], -1), /MERKLE_PROOF_INDEX_OUT_OF_RANGE/);
  assert.throws(
    () => buildMerkleProof(Array.from({ length: 501 }, () => "0".repeat(64)), 0),
    /MERKLE_PROOF_INDEX_OUT_OF_RANGE/,
  );
});
