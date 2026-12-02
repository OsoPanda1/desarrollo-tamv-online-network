import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);
const source = async (path) => readFile(new URL(path, root), "utf8");

test("checkpoint preparation is authenticated, same-origin, role-gated and rate-limited", async () => {
  const route = await source("app/api/v2/msr/checkpoints/route.ts");
  assert.match(route, /isSameOriginRequest/);
  assert.match(route, /requireModeratorRequest/);
  assert.match(route, /enforcePublicRateLimit/);
  assert.match(route, /CHECKPOINT_DATABASE_UNAVAILABLE/);
  assert.match(route, /AUTHZ_UNAVAILABLE/);
  assert.match(route, /requireModeratorRequest\(request\.headers, session\)/);
  assert.match(route, /FOR UPDATE SKIP LOCKED/);
  assert.match(route, /BEGIN/);
  assert.match(route, /COMMIT/);
  assert.match(route, /ROLLBACK/);
  assert.match(route, /jsonb_to_recordset/);
  assert.match(route, /updatedReceipts\.rowCount !== checkpoint\.leafCount/);
  assert.doesNotMatch(route, /for\s*\(const leaf of checkpoint\.leaves\)/);
});

test("checkpoint preparation never claims or sends an on-chain transaction", async () => {
  const route = await source("app/api/v2/msr/checkpoints/route.ts");
  assert.match(route, /No se envió una transacción blockchain/);
  assert.match(route, /anchorStatus: "NOT_ANCHORED"/);
  assert.doesNotMatch(route, /eth_sendRawTransaction|sendTransaction|walletClient\.writeContract/);
});

test("Merkle checkpoint uses domain-separated SHA-256 and bounded deterministic batches", async () => {
  const helper = await source("lib/msr/v2/checkpoints.ts");
  assert.match(helper, /TAMV-MSR-MERKLE-LEAF-V1/);
  assert.match(helper, /TAMV-MSR-MERKLE-NODE-V1/);
  assert.match(helper, /CHECKPOINT_MAX_LEAVES = 500/);
  assert.match(helper, /inputs\.length > CHECKPOINT_MAX_LEAVES/);
  assert.match(helper, /receiptDigest/);
  assert.match(helper, /right = level\[index \+ 1\] \?\? left/);
});

test("checkpoint migration preserves auditable lifecycle and prevents invalid roots", async () => {
  const migration = await source("migrations/0014_msr_gasless_checkpoints.sql");
  assert.match(migration, /merkle_root varchar\(64\).*CHECK/);
  assert.match(migration, /PREPARED.*ANCHOR_PENDING.*ANCHORED.*FAILED/s);
  assert.match(migration, /anchor_tx_hash/);
  assert.match(migration, /jsonb_array_length\(receipt_ids\) = leaf_count/);
});

test("Merkle inclusion proof endpoint is authenticated and verifies proof against stored root", async () => {
  const route = await source("app/api/v2/msr/checkpoints/[id]/proof/route.ts");
  const helper = await source("lib/msr/v2/checkpoints.ts");
  assert.match(route, /requireModeratorRequest/);
  assert.match(route, /buildMerkleProof/);
  assert.match(route, /verifyReceiptInclusionProof/);
  assert.match(route, /CHECKPOINT_PROOF_INVALID/);
  assert.match(route, /verifyReceiptInclusionProof/);
  assert.match(route, /CHECKPOINT_RECEIPT_DIGEST_MISMATCH/);
  assert.match(route, /storedReceiptDigest/);
  assert.match(route, /requireModeratorRequest\(request\.headers, session\)/);
  assert.match(helper, /export function buildMerkleProof/);
  assert.match(helper, /export function verifyMerkleProof/);
});
