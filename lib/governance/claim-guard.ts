/**
 * Evidence-aware language guard for public prose.
 *
 * It is intentionally applied to declarations only, never to internal enum
 * states such as TPVA `VERIFIED`. Pending evidence blocks assertive completion
 * language; negated wording such as "sin verificación externa" remains allowed.
 * No claim is certified, audited or approved by this module.
 */

const ASSERTIVE_CLAIMS = [
  /\bverified\b/i,
  /\bcertified\b/i,
  /\bcompliant\b/i,
  /\bcompleted\b/i,
  /\battested\b/i,
  /\baudited\b/i,
  /\bverificado\b/i,
  /\bverificada\b/i,
  /\bcertificado\b/i,
  /\bcertificada\b/i,
  /\bcompletado\b/i,
  /\bcompletada\b/i,
  /\bauditado\b/i,
  /\bauditada\b/i,
  /\bcumplimiento\b/i,
  /\bexternally\s+verified\b/i,
  /\bthird[\s-]party\s+verified\b/i,
  /\bproduction[\s-]ready\b/i,
  /\b(?:pqc|post[\s-]cuántic[oa])\s+(?:operativ[oa]|efectiv[oa]|activo|activa)\b/i,
];

const NEGATION = /\b(?:sin|no|not|without|pending|pendiente|ni|nunca|jam[aá]s)\b/i;

export interface ClaimCheck {
  allowed: boolean;
  violations: string[];
}

export interface EvidenceCheck {
  complete: boolean;
  missing: string[];
}

/** Blocks premature claims while required evidence is outstanding. */
export function guardPublicClaim(
  claimText: string,
  pendingEvidence: readonly string[] = [],
): ClaimCheck {
  if (typeof claimText !== "string") throw new TypeError("claimText must be a string");
  if (pendingEvidence.length === 0) return { allowed: true, violations: [] };

  const violations: string[] = [];
  const clauses = claimText
    .split(/[.;!?\n]+/)
    .map((clause) => clause.trim())
    .filter((clause) => clause.length > 0);

  for (const clause of clauses) {
    // Negation is local to a clause: "Not audited; fully verified" must not
    // suppress the second assertion.
    if (NEGATION.test(clause)) continue;
    const asserted = ASSERTIVE_CLAIMS.some((pattern) => pattern.test(clause));
    if (asserted) {
      violations.push(
        `Afirmación bloqueada por evidencia pendiente: ${pendingEvidence.join(", ")}`,
      );
    }
  }
  return { allowed: violations.length === 0, violations };
}

/** Mirrors the reference harness: required artifacts must be present, in full. */
export function checkEvidenceArtifacts(
  requiredArtifacts: readonly string[],
  presentArtifacts: ReadonlySet<string>,
): EvidenceCheck {
  const missing = requiredArtifacts.filter((item) => !presentArtifacts.has(item));
  return { complete: missing.length === 0, missing };
}
