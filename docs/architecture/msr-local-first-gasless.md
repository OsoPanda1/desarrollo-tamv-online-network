# MSR local-first / gasless execution model

**Canon:** `CANON-EOC-TAMV-MSR-OPER-2026-V3.1`  
**Status:** Implementation slice; external chain sponsorship is not enabled by this change.

## Operating principle

Routine MSR operations do not need a blockchain transaction. Receipt issuance is authenticated and signed by the server; checkpoint preparation groups unassigned receipts into a deterministic SHA-256 Merkle tree and persists its root and leaf indices in one PostgreSQL transaction. This costs no user gas because no EVM transaction is submitted.

This does not make the entire system cost-free: hosting, database, signing-key operations and any later external anchor still have operating costs. It separates those costs from per-action user gas and avoids paying gas for every receipt.

## Implemented in this change

- `POST /api/v2/msr/checkpoints`: moderator-only, same-origin, rate-limited checkpoint preparation; batch size 1–500; `FOR UPDATE SKIP LOCKED`; transaction rollback on conflicts.
- `GET /api/v2/msr/checkpoints`: moderator-only status query for the latest 100 batches.
- Domain-separated SHA-256 leaves and internal nodes, deterministic handling of odd tree widths, receipt digest per leaf.
- Durable batch metadata, receipt IDs, leaf indexes, lifecycle status and optional anchor transaction fields.
- Explicit `PREPARED` / `NOT_ANCHORED` status; the endpoint never claims blockchain finality.

## Gasless Web3 path (not yet enabled)

For actual EVM transactions paid by TAMV rather than the end user, deployment still needs:
1. A selected chain and deployed, audited checkpoint contract address.
2. A funded relayer or ERC-4337 paymaster/bundler with a strict sponsorship policy.
3. Server-side transaction simulation, allowlisted contract/method selectors, per-user and per-federation caps, nonce/replay protection and emergency stop.
4. A chain-specific signer held outside source control (preferably KMS/HSM), confirmation monitoring and reorg reconciliation.
5. A worker that reads `PREPARED` batches, submits anchors, verifies the receipt/event and only then changes status to `ANCHORED`.

Until those dependencies are configured and tested, the system must not create fake transaction hashes, claim an anchor, or silently spend a treasury budget. The external chain transaction fee remains payable by the sponsor; the user can be gasless, but the network is not economically free.

## Integrity and governance boundaries

A Merkle root proves that a receipt is included in a committed set, assuming the proof and canonicalization are verified. It does not prove that the action was lawful, authorized, true, or community-approved. The existing receipt issuance flow explicitly labels its policy as unevaluated and state as `MANUAL_REVIEW`; this checkpoint feature preserves that distinction.

## Rollout

1. Run `pnpm db:migrate` and inspect the migration plan digest.
2. Apply migration only through the repository's controlled `pnpm db:migrate:apply --plan-digest <digest>` process.
3. Run `pnpm test`, `pnpm typecheck`, and `pnpm build`.
4. In staging, issue several signed receipts and prepare checkpoints with 1, odd, and even leaf counts.
5. Verify root and leaf proofs independently, test concurrent requests, rollback, and authorization failures.
6. Do not enable an on-chain worker until chain, contract, sponsor and key management are explicitly configured and independently reviewed.
