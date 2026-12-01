/**
 * Verificador determinista de recibos MSR v2.
 *
 * El verificador no consulta base de datos, sesión, red ni interfaz. Recibe el
 * recibo y las evidencias (claves, checkpoint, prueba Merkle, política) y
 * devuelve un informe con checks ordenados. Dos verificadores con la misma
 * entrada y el mismo `now` obtienen el mismo resultado.
 */
import { isDigest, MSR_CANONICALIZATION } from "./canonical.ts";
import { verifySignatureSet, type MsrKeyManifest } from "./crypto.ts";
import {
  recomputeRoot,
  verifyCheckpoint,
  type MerkleProof,
  type MsrCheckpoint,
} from "./merkle.ts";
import {
  POLICY_PURPOSE,
  POLICY_SCHEMA,
  policyBody,
  type MsrPolicy,
} from "./policy.ts";
import {
  FINALITY_LEVELS,
  RECEIPT_PURPOSE,
  RECEIPT_VERSION,
  isReceiptShape,
  receiptContentDigest,
  receiptSignable,
  scanReceiptPrivacy,
  type MsrReceipt,
  type ReceiptAcceptance,
} from "./receipts.ts";
import type { FinalityLevel } from "./state.ts";

export const VERIFIER_VERSION = "1.0.0" as const;

export type VerificationResult =
  | "VALID"
  | "VALID_WITH_WARNINGS"
  | "INVALID"
  | "EXPIRED"
  | "KEY_REVOKED"
  | "CHECKPOINT_STALE"
  | "WITNESS_DIVERGENCE"
  | "CHAIN_MISMATCH"
  | "POLICY_SUPERSEDED"
  | "UNSUPPORTED_ALGORITHM";

export interface VerificationCheck {
  check_id: string;
  result: "PASS" | "FAIL" | "SKIP";
  detail?: string;
}

export interface ReceiptVerificationReport {
  receipt_id: string;
  receipt_digest: string;
  result: VerificationResult;
  verified_at: string;
  verifier_version: string;
  canonicalization: string;
  checks: VerificationCheck[];
  warnings: string[];
  failures: string[];
}

export interface VerifyReceiptOptions {
  keys: MsrKeyManifest;
  now?: Date | string;
  proof?: MerkleProof;
  checkpoint?: MsrCheckpoint;
  policy?: MsrPolicy;
  acceptance?: ReceiptAcceptance;
  verifierVersion?: string;
}

export function finalityRank(level: FinalityLevel): number {
  return FINALITY_LEVELS.indexOf(level);
}

export function verifyReceipt(
  receipt: MsrReceipt,
  options: VerifyReceiptOptions,
): ReceiptVerificationReport {
  const now = options.now instanceof Date ? options.now : new Date(options.now ?? Date.now());
  const checks: VerificationCheck[] = [];
  const warnings: string[] = [];
  const failures: string[] = [];

  const pass = (checkId: string, detail?: string) => checks.push({ check_id: checkId, result: "PASS", ...(detail ? { detail } : {}) });
  const skip = (checkId: string, detail?: string) => checks.push({ check_id: checkId, result: "SKIP", ...(detail ? { detail } : {}) });
  const fail = (checkId: string, code: string, detail?: string) => {
    checks.push({ check_id: checkId, result: "FAIL", ...(detail ? { detail } : {}) });
    failures.push(code);
  };

  if (!isReceiptShape(receipt)) {
    fail("SCHEMA_VALID", "RECEIPT_SCHEMA_INVALID", "El recibo no cumple la forma mínima.");
    return buildReport(receipt, now, checks, warnings, failures, options.verifierVersion);
  }
  pass("SCHEMA_VALID");

  if (receipt.canonicalization !== MSR_CANONICALIZATION) {
    fail("CANONICALIZATION_VALID", "CANONICALIZATION_UNSUPPORTED", receipt.canonicalization);
  } else {
    pass("CANONICALIZATION_VALID");
  }

  const privacyFindings = scanReceiptPrivacy(receipt);
  if (privacyFindings.length > 0) {
    fail("PRIVACY_SCAN", "RECEIPT_CONTAINS_FORBIDDEN_DATA", privacyFindings.join("; "));
  } else {
    pass("PRIVACY_SCAN");
  }

  const recomputed = receiptContentDigest(receipt);
  if (recomputed !== receipt.verification.receipt_digest) {
    fail("RECEIPT_DIGEST_VALID", "RECEIPT_DIGEST_MISMATCH", "El digest declarado no corresponde al cuerpo.");
  } else {
    pass("RECEIPT_DIGEST_VALID");
  }

  const acceptance = options.acceptance ?? {};
  const signatureResult = verifySignatureSet(receipt.signature_set, {
    purpose: RECEIPT_PURPOSE,
    schema: RECEIPT_VERSION,
    value: receiptSignable(receipt),
    keys: options.keys,
    now,
    acceptance: acceptance.signature_acceptance ?? "REQUIRE_ALL_ACTIVE_SIGNATURES",
    quorum: acceptance.quorum,
  });
  if (signatureResult.ok) {
    pass("SIGNATURE_SET_VALID", `${signatureResult.satisfied} firma(s) válida(s).`);
  } else {
    const unsupported = signatureResult.failures.some((item) => item.startsWith("UNSUPPORTED_SCHEME"));
    const revoked = signatureResult.failures.some((item) => item.startsWith("KEY_REVOKED"));
    fail(
      "SIGNATURE_SET_VALID",
      unsupported ? "UNSUPPORTED_ALGORITHM" : revoked ? "KEY_REVOKED" : "SIGNATURE_SET_INVALID",
      signatureResult.failures.join("; "),
    );
  }
  warnings.push(...signatureResult.warnings);

  if (acceptance.expected_chain_id) {
    if (receipt.chain_id !== acceptance.expected_chain_id) {
      fail("CHAIN_ID_VALID", "CHAIN_MISMATCH", "chain_id inesperado.");
    } else {
      pass("CHAIN_ID_VALID");
    }
  } else {
    skip("CHAIN_ID_VALID", "No se declaró chain_id esperado.");
  }

  const requiredFinality = acceptance.required_finality
    ?? options.policy?.requires?.required_finality as FinalityLevel | undefined;
  if (requiredFinality) {
    if (!FINALITY_LEVELS.includes(requiredFinality) || finalityRank(receipt.finality_level) < finalityRank(requiredFinality)) {
      fail(
        "FINALITY_ACCEPTABLE",
        "FINALITY_INSUFFICIENT",
        `${receipt.finality_level} < ${requiredFinality}.`,
      );
    } else {
      pass("FINALITY_ACCEPTABLE");
    }
  } else {
    skip("FINALITY_ACCEPTABLE", "Sin finalidad mínima exigida.");
  }

  const checkpoint = options.checkpoint;
  const hasCheckpointEvidence = Boolean(receipt.checkpoint || receipt.event_root || checkpoint);
  if (hasCheckpointEvidence) {
    if (!checkpoint) {
      fail("CHECKPOINT_VALID", "CHECKPOINT_MISSING", "El recibo referencia evidencia Merkle sin checkpoint.");
    } else {
      const maxAge = acceptance.max_checkpoint_age_seconds ?? options.policy?.requires?.max_checkpoint_age_seconds;
      const verified = verifyCheckpoint(checkpoint, options.keys, {
        now,
        expectedChainId: acceptance.expected_chain_id,
        maxAgeSeconds: maxAge,
      });
      if (!verified.ok) {
        fail("CHECKPOINT_VALID", "CHECKPOINT_INVALID", verified.problems.join("; "));
      } else if (verified.stale) {
        fail("CHECKPOINT_VALID", "CHECKPOINT_STALE", "El checkpoint excede la antigüedad aceptada.");
      } else {
        pass("CHECKPOINT_VALID");
      }
      if (receipt.checkpoint) {
        const matches =
          receipt.checkpoint.checkpoint_id === checkpoint.checkpoint_id &&
          receipt.checkpoint.merkle_root === checkpoint.merkle_root &&
          receipt.checkpoint.partition_id === checkpoint.partition_id &&
          receipt.checkpoint.sequence_from === checkpoint.sequence_from &&
          receipt.checkpoint.sequence_to === checkpoint.sequence_to;
        if (!matches) {
          fail("CHECKPOINT_REFERENCE_VALID", "CHECKPOINT_REFERENCE_MISMATCH", "La referencia del recibo no coincide con el checkpoint.");
        } else {
          pass("CHECKPOINT_REFERENCE_VALID");
        }
      } else {
        skip("CHECKPOINT_REFERENCE_VALID", "El recibo no incluye referencia de checkpoint.");
      }
    }

    if (!options.proof) {
      fail("MERKLE_PROOF_VALID", "MERKLE_PROOF_MISSING", "Falta la prueba Merkle del evento.");
    } else {
      const { root, problems } = recomputeRoot(options.proof);
      if (problems.length > 0) {
        fail("MERKLE_PROOF_VALID", "MERKLE_PROOF_INVALID", problems.join("; "));
      } else if (checkpoint && root !== checkpoint.merkle_root) {
        fail("MERKLE_PROOF_VALID", "MERKLE_PROOF_INVALID", "La raíz recalculada no coincide con el checkpoint.");
      } else if (receipt.event_root && root !== receipt.event_root) {
        fail("MERKLE_PROOF_VALID", "MERKLE_PROOF_INVALID", "La raíz recalculada no coincide con event_root.");
      } else {
        pass("MERKLE_PROOF_VALID");
      }
    }
  } else {
    skip("CHECKPOINT_VALID", "Recibo sin evidencia Merkle.");
    skip("MERKLE_PROOF_VALID", "Recibo sin evidencia Merkle.");
  }

  if (!options.policy) {
    skip("POLICY_ACCEPTANCE_VALID", "No se aportó la política referenciada.");
    warnings.push("La política referenciada no fue aportada al verificador.");
  } else {
    const policy = options.policy;
    if (
      policy.policy_id !== receipt.policy.policy_id ||
      policy.version !== receipt.policy.policy_version ||
      policy.content_digest !== receipt.policy.policy_digest
    ) {
      fail("POLICY_ACCEPTANCE_VALID", "POLICY_MISMATCH", "La política aportada no coincide con la referencia del recibo.");
    } else if (policy.status !== "ACTIVE") {
      fail("POLICY_ACCEPTANCE_VALID", "POLICY_SUPERSEDED", `La política está en estado ${policy.status}.`);
    } else if (Date.parse(policy.effective_at) > now.getTime()) {
      fail("POLICY_ACCEPTANCE_VALID", "POLICY_NOT_YET_EFFECTIVE", "La política no estaba vigente al verificar.");
    } else if (policy.expires_at && Date.parse(policy.expires_at) <= now.getTime()) {
      fail("POLICY_ACCEPTANCE_VALID", "POLICY_EXPIRED", "La política caducó.");
    } else {
      const policySignature = verifySignatureSet(policy.signature_set, {
        purpose: POLICY_PURPOSE,
        schema: POLICY_SCHEMA,
        value: { ...policyBody(policy), content_digest: policy.content_digest },
        keys: options.keys,
        now,
        acceptance: policy.requires?.signature_acceptance ?? "REQUIRE_ALL_ACTIVE_SIGNATURES",
      });
      if (!policySignature.ok) {
        fail("POLICY_ACCEPTANCE_VALID", "POLICY_SIGNATURE_INVALID", policySignature.failures.join("; "));
      } else {
        pass("POLICY_ACCEPTANCE_VALID");
      }
    }
  }

  const validWitnesses = (receipt.witnesses ?? []).filter(
    (witness) =>
      witness.verification_result === "VALID" &&
      isDigest(witness.attestation_digest) &&
      Number.isFinite(Date.parse(witness.observed_at)),
  );
  const divergent = (receipt.witnesses ?? []).filter((witness) => witness.verification_result === "DIVERGENT");
  if (divergent.length > 0) {
    fail("WITNESS_VALID", "WITNESS_DIVERGENCE", "Al menos un testigo declara divergencia.");
  } else if (validWitnesses.length > 0) {
    pass("WITNESS_VALID", `${validWitnesses.length} testigo(s) declarados válidos.`);
    warnings.push("Las attestaciones se validan por forma y resultado declarado; no se verifica aquí una firma externa del testigo.");
  } else {
    skip("WITNESS_VALID", "El recibo no incluye testigos.");
  }

  const requireWitness = acceptance.require_witness ?? options.policy?.requires?.require_witness === true;
  if (requireWitness && validWitnesses.length === 0) {
    fail("WITNESS_REQUIRED", "WITNESS_MISSING", "La política exige corroboración de testigos.");
  } else if (requireWitness) {
    pass("WITNESS_REQUIRED");
  } else {
    skip("WITNESS_REQUIRED", "No se exige testigo.");
  }

  const requireAnchor = acceptance.require_external_anchor
    ?? options.policy?.requires?.require_external_anchor === true;
  const anchor = receipt.external_anchor;
  if (requireAnchor) {
    if (!anchor || anchor.anchor_type === "NONE" || !anchor.anchor_reference || !isDigest(anchor.anchor_digest)) {
      fail("EXTERNAL_ANCHOR_VALID", "ANCHOR_MISSING", "La política exige un anclaje externo verificable.");
    } else {
      pass("EXTERNAL_ANCHOR_VALID");
      warnings.push("El anclaje se valida por forma y digest declarado; no se consulta el servicio externo.");
    }
  } else if (anchor && anchor.anchor_type !== "NONE") {
    pass("EXTERNAL_ANCHOR_VALID");
    warnings.push("El anclaje se valida por forma y digest declarado; no se consulta el servicio externo.");
  } else {
    skip("EXTERNAL_ANCHOR_VALID", "Sin anclaje externo.");
  }

  if (receipt.expires_at && Date.parse(receipt.expires_at) <= now.getTime()) {
    fail("RECEIPT_NOT_EXPIRED", "EXPIRED", "El recibo está fuera de vigencia.");
  } else {
    pass("RECEIPT_NOT_EXPIRED");
  }

  return buildReport(receipt, now, checks, warnings, failures, options.verifierVersion);
}

function buildReport(
  receipt: MsrReceipt,
  now: Date,
  checks: VerificationCheck[],
  warnings: string[],
  failures: string[],
  verifierVersion: string = VERIFIER_VERSION,
): ReceiptVerificationReport {
  let result: VerificationResult;
  if (failures.length === 0) {
    result = warnings.length > 0 ? "VALID_WITH_WARNINGS" : "VALID";
  } else if (failures.includes("EXPIRED")) {
    result = "EXPIRED";
  } else if (failures.some((item) => item.startsWith("KEY_REVOKED"))) {
    result = "KEY_REVOKED";
  } else if (failures.includes("UNSUPPORTED_ALGORITHM")) {
    result = "UNSUPPORTED_ALGORITHM";
  } else if (failures.includes("CHECKPOINT_STALE")) {
    result = "CHECKPOINT_STALE";
  } else if (failures.includes("WITNESS_DIVERGENCE")) {
    result = "WITNESS_DIVERGENCE";
  } else if (failures.includes("CHAIN_MISMATCH")) {
    result = "CHAIN_MISMATCH";
  } else if (failures.includes("POLICY_SUPERSEDED")) {
    result = "POLICY_SUPERSEDED";
  } else {
    result = "INVALID";
  }
  return {
    receipt_id: typeof receipt.receipt_id === "string" ? receipt.receipt_id : "",
    receipt_digest: typeof receipt.verification?.receipt_digest === "string" ? receipt.verification.receipt_digest : "",
    result,
    verified_at: now.toISOString(),
    verifier_version: verifierVersion,
    canonicalization: MSR_CANONICALIZATION,
    checks,
    warnings: [...new Set(warnings)],
    failures: [...new Set(failures)],
  };
}
