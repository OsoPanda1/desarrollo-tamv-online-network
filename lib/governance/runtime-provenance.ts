/**
 * Local runtime-provenance status for the documented `verifyRuntimeProvenance()`
 * contract. It is deliberately fail-closed: no signature, DID, zero-knowledge
 * proof, trusted timestamp, CI attestation, external witness or post-quantum
 * primitive is checked here. Local chain booleans may be supplied by callers,
 * but they can only narrow the reasoning; they can never produce `verified`.
 */

const UTC_MS = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;

export interface RuntimeProvenanceInput {
  evaluatedAt?: unknown;
  receiptChainIntegrity?: unknown;
  ledgerIntegrity?: unknown;
  receiptLedgerIntegrity?: unknown;
}

export interface RuntimeProvenanceStatus {
  schema: "tamv-runtime-provenance/v1";
  verified: false;
  status: "not-integrated";
  evaluatedAt: string | null;
  checks: {
    receiptChainIntegrity: boolean | null;
    ledgerIntegrity: boolean | null;
    receiptLedgerIntegrity: boolean | null;
  };
  reasons: readonly string[];
  limitations: readonly string[];
}

function readBoolean(value: unknown, label: string, reasons: string[]): boolean | null {
  if (typeof value === "boolean") return value;
  reasons.push(`${label}-not-available`);
  return null;
}

/**
 * Returns a bounded, offline status object. The literal `verified: false` is
 * intentional: current local evidence cannot support a provenance verification
 * claim, regardless of how many local checks pass.
 */
export function verifyRuntimeProvenance(
  input: RuntimeProvenanceInput = {},
): RuntimeProvenanceStatus {
  const reasons: string[] = [];

  const evaluatedAt = typeof input.evaluatedAt === "string" && UTC_MS.test(input.evaluatedAt)
    ? input.evaluatedAt
    : null;
  if (evaluatedAt === null) reasons.push("evaluated-at-invalid");

  const checks = {
    receiptChainIntegrity: readBoolean(input.receiptChainIntegrity, "receipt-chain", reasons),
    ledgerIntegrity: readBoolean(input.ledgerIntegrity, "ledger-chain", reasons),
    receiptLedgerIntegrity: readBoolean(input.receiptLedgerIntegrity, "receipt-ledger-binding", reasons),
  };

  reasons.push(
    "external-anchor-not-integrated",
    "signature-not-integrated",
    "pqc-not-used",
  );

  return {
    schema: "tamv-runtime-provenance/v1",
    verified: false,
    status: "not-integrated",
    evaluatedAt,
    checks,
    reasons: Object.freeze([...new Set(reasons)]),
    limitations: Object.freeze([
      "Local hashes are not signatures, trusted timestamps or external verification.",
      "A passing local chain only proves internal consistency of in-memory records.",
      "No deployment, certification, legal compliance or production authorization is asserted.",
    ]),
  };
}
