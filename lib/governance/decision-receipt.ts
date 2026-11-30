/**
 * Internal decision receipt: `tamv-governance-decision/v1`.
 *
 * It is deliberately NOT a TPVA receipt and NOT a CEV. The schema discriminator
 * rejects cross-protocol payloads. Hashes are SHA-256 over canonical JSON with
 * a dedicated domain separator; `receipt_hash` is excluded from its own input.
 * There is no signature, trusted timestamp, external witness, SLSA attestation
 * or post-quantum primitive.
 */

import { createHash } from "node:crypto";
import type { LgsAuditEvent } from "../lgs/audit-chain.ts";
import { canonicalizeMerkleRecord } from "../lgs/merkle.ts";
import { z } from "zod";
import type { UnifiedDecision } from "./unified-policy.ts";

const HEX_256 = /^[a-f0-9]{64}$/;
const UTC_MS = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
const ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,119}$/;
const DOMAIN = "TAMV-GOV-DECISION-V1\0";

function sha256Hex(value: unknown): string {
  return createHash("sha256")
    .update(`${DOMAIN}${canonicalizeMerkleRecord(value)}`, "utf8")
    .digest("hex");
}

const decisionSchema = z
  .object({
    allowed: z.boolean(),
    verdict: z.enum(["ALLOW", "DENY", "REQUIRE_APPROVAL", "HOLD"]),
    matchedRuleId: z.string().regex(ID).nullable(),
    reason: z.string().min(1).max(500),
    source: z.enum(["latamv", "card", "composed"]),
    requiredApprovals: z.number().int().min(0).max(10),
    evaluatedAt: z.string().regex(UTC_MS),
  })
  .strict();

const verificationSchema = z
  .object({
    scheme: z.literal("canonical-json-sha256-chain"),
    offlineVerifiable: z.literal(true),
    signature: z.literal("not-integrated"),
    external: z.literal("not-requested"),
    pqc: z.literal("not-used"),
  })
  .strict();

const receiptBaseSchema = z
  .object({
    schema: z.literal("tamv-governance-decision/v1"),
    receiptId: z.string().regex(ID),
    issuedAt: z.string().regex(UTC_MS),
    actor: z.string().min(1).max(200),
    action: z.string().min(1).max(200),
    decision: decisionSchema,
    payloadDigest: z.string().regex(HEX_256),
    previousReceiptHash: z.union([z.literal("GENESIS_RECEIPT"), z.string().regex(HEX_256)]),
    lgsEventHash: z.string().regex(HEX_256),
    verification: verificationSchema,
  })
  .strict();

export const decisionReceiptSchema = receiptBaseSchema.extend({
  receiptHash: z.string().regex(HEX_256),
});

export type DecisionReceipt = z.infer<typeof decisionReceiptSchema>;

export interface DecisionReceiptInput {
  receiptId: string;
  issuedAt: string;
  actor: string;
  action: string;
  decision: UnifiedDecision;
  lgsEventHash: string;
}

/**
 * The receipt hash deliberately excludes `lgsEventHash`. That breaks the
 * circular dependency: the receipt is hashed first, the LGS event embeds that
 * hash, and the final event hash is then bound to the receipt as a separate
 * field that cross-reference verification checks against the stored ledger.
 */
type ReceiptHashInput = Omit<DecisionReceipt, "receiptHash" | "lgsEventHash">;

function hashInput(receipt: ReceiptHashInput): ReceiptHashInput {
  return {
    schema: receipt.schema,
    receiptId: receipt.receiptId,
    issuedAt: receipt.issuedAt,
    actor: receipt.actor,
    action: receipt.action,
    decision: receipt.decision,
    payloadDigest: receipt.payloadDigest,
    previousReceiptHash: receipt.previousReceiptHash,
    verification: receipt.verification,
  };
}

export function computeDecisionReceiptHash(receipt: ReceiptHashInput): string {
  return sha256Hex(hashInput(receipt));
}

/** Parses strictly; TPVA, CEV and future schemas are rejected. */
export function parseDecisionReceipt(input: unknown): DecisionReceipt {
  const parsed = decisionReceiptSchema.safeParse(input);
  if (!parsed.success) throw new TypeError("invalid or cross-protocol decision receipt");
  return parsed.data;
}

export function issueDecisionReceipt(
  previous: DecisionReceipt | null,
  input: DecisionReceiptInput,
): DecisionReceipt {
  const base: ReceiptHashInput = {
    schema: "tamv-governance-decision/v1",
    receiptId: input.receiptId,
    issuedAt: input.issuedAt,
    actor: input.actor,
    action: input.action,
    decision: input.decision,
    payloadDigest: sha256Hex({
      actor: input.actor,
      action: input.action,
      decision: input.decision,
    }),
    previousReceiptHash: previous?.receiptHash ?? "GENESIS_RECEIPT",
    verification: {
      scheme: "canonical-json-sha256-chain",
      offlineVerifiable: true,
      signature: "not-integrated",
      external: "not-requested",
      pqc: "not-used",
    },
  };
  return parseDecisionReceipt({
    ...base,
    lgsEventHash: input.lgsEventHash,
    receiptHash: computeDecisionReceiptHash(base),
  });
}

export function verifyDecisionReceipt(input: unknown): boolean {
  try {
    const receipt = parseDecisionReceipt(input);
    return computeDecisionReceiptHash(receipt) === receipt.receiptHash;
  } catch {
    return false;
  }
}

export function verifyDecisionReceiptChain(
  receipts: readonly unknown[],
): { valid: boolean; index: number | null; reason: string | null } {
  let previous: DecisionReceipt | null = null;
  for (let index = 0; index < receipts.length; index += 1) {
    let receipt: DecisionReceipt;
    try {
      receipt = parseDecisionReceipt(receipts[index]);
    } catch {
      return { valid: false, index, reason: "invalid-receipt" };
    }
    const expectedPrevious = previous?.receiptHash ?? "GENESIS_RECEIPT";
    if (receipt.previousReceiptHash !== expectedPrevious) {
      return { valid: false, index, reason: "previous-hash-mismatch" };
    }
    if (computeDecisionReceiptHash(receipt) !== receipt.receiptHash) {
      return { valid: false, index, reason: "receipt-hash-mismatch" };
    }
    previous = receipt;
  }
  return { valid: true, index: null, reason: null };
}

/** A receipt is only meaningful when its `lgsEventHash` resolves to a stored event. */
export function verifyDecisionReceiptLedgerBinding(
  receipts: readonly unknown[],
  events: readonly LgsAuditEvent[],
): { valid: boolean; index: number | null; reason: string | null } {
  const byHash = new Map(events.map((event) => [event.eventHash, event]));
  for (let index = 0; index < receipts.length; index += 1) {
    let receipt: DecisionReceipt;
    try {
      receipt = parseDecisionReceipt(receipts[index]);
    } catch {
      return { valid: false, index, reason: "invalid-receipt" };
    }
    const event = byHash.get(receipt.lgsEventHash);
    if (!event) return { valid: false, index, reason: "lgs-event-not-found" };
    if (event.metadata?.receiptHash !== receipt.receiptHash) {
      return { valid: false, index, reason: "receipt-hash-mismatch" };
    }
  }
  return { valid: true, index: null, reason: null };
}
