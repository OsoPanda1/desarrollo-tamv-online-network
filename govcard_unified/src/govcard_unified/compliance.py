from __future__ import annotations

import re
from dataclasses import dataclass, field


@dataclass
class RiskClassification:
    tier: str
    frameworks: list[str] = field(default_factory=list)
    required_evidence: list[str] = field(default_factory=list)


class RegulatoryMapper:
    """Maps a use case to risk tiers, reference frameworks and required evidence.

    This is a local triage helper, not a legal opinion or a certification.
    """

    def classify(
        self,
        high_impact_domain: bool = False,
        autonomous_external_actions: bool = False,
        processes_sensitive_or_pii: bool = False,
    ) -> RiskClassification:
        evidence = ["governance_card", "audit_ledger", "execution_receipts"]
        frameworks = ["NIST AI RMF", "ISO/IEC 42001"]

        if processes_sensitive_or_pii:
            evidence.append("pii_and_consent_audit")
            frameworks.append("GDPR / Privacy Controls")

        if high_impact_domain:
            evidence.extend(["human_oversight_signoff", "risk_and_bias_report"])
            frameworks.append("EU AI Act (High-Risk)")
            return RiskClassification(
                tier="high_risk", frameworks=frameworks, required_evidence=evidence
            )

        if autonomous_external_actions:
            evidence.append("pre_effect_policy_and_approval_queue")
            frameworks.append("Agent Execution Governance")
            return RiskClassification(
                tier="governed_operational",
                frameworks=frameworks,
                required_evidence=evidence,
            )

        return RiskClassification(
            tier="minimal_risk", frameworks=frameworks, required_evidence=evidence
        )


class ClaimGuard:
    """Blocks 'completed/verified/certified/compliant' claims while evidence is pending."""

    FORBIDDEN_COMPLETION_TOKENS = (
        "completed",
        "verified",
        "certified",
        "compliant",
        "audited",
        "completado",
        "completada",
        "verificado",
        "verificada",
        "certificado",
        "certificada",
        "auditado",
        "auditada",
        "cumplimiento",
    )
    NEGATION_TOKENS = ("sin", "no ", "not ", "without ", "pending ", "pendiente ", "ni ")

    def scan_claim(
        self, claim_text: str, pending_evidence_items: list[str]
    ) -> tuple[bool, list[str]]:
        violations: list[str] = []
        if not pending_evidence_items:
            return True, violations

        # Negation is local to a clause: "Not audited; fully verified" must
        # still block the second assertion.
        for clause in re.split(r"[.;!?\n]+", claim_text):
            lowered = clause.lower()
            if any(token in lowered for token in self.NEGATION_TOKENS):
                continue
            for token in self.FORBIDDEN_COMPLETION_TOKENS:
                if token in lowered:
                    violations.append(
                        f"Claim '{token}' blocked by pending evidence: {pending_evidence_items}"
                    )
        return len(violations) == 0, violations


class EvidenceConsistencyGate:
    """Checks that required evidence artifacts are present before marking a stage done."""

    def validate(
        self, required_artifacts: list[str], present_artifacts: set[str]
    ) -> tuple[bool, list[str]]:
        missing = [item for item in required_artifacts if item not in present_artifacts]
        return len(missing) == 0, missing
