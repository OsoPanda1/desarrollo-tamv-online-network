"""End-to-end demonstration of govcard_unified.

All values below are illustrative. No license clearance, certification, legal
compliance, external verification or cryptographic signature is implied.
"""

import sys
from pathlib import Path

# Allow running this demo directly from a source checkout without installation.
sys.path.insert(0, str(Path(__file__).resolve().parent / "src"))

from govcard_unified import (
    ChannelGuard,
    ClaimGuard,
    ConfigAuditScanner,
    DataGovernance,
    DelegationGrant,
    DomainTelemetryGate,
    DomainThreshold,
    DualMemoryLedger,
    EvidenceConsistencyGate,
    GovernanceDecayMonitor,
    GovernancePosture,
    ModelGovernance,
    PolicyRule,
    ProjectGovernance,
    RegulatoryMapper,
    UnifiedGovernanceCard,
    UnifiedGovernanceEngine,
    Verdict,
    govern,
    to_markdown,
)


def main() -> None:
    card = UnifiedGovernanceCard(
        card_id="gov-card-unified-001",
        version="1.0.0",
        posture=GovernancePosture.PRODUCTION,
        project=ProjectGovernance(
            name="Unified Governed AI & Agent Suite",
            goals=[
                "Gobernanza declarativa de datos, modelos y agentes",
                "Control previo a ejecución y trazabilidad criptográfica",
            ],
            participants_and_roles={"governance_lead": "Aprobación y auditoría"},
        ),
        data=DataGovernance(
            sources=["Curated Code & Policy Datasets"],
            consent_and_opt_out="Opt-out y revocación trazable",
            pii_handling="Enmascaramiento y revisión previa obligatoria",
            access_policy="least-privilege-gated",
        ),
        model=ModelGovernance(
            license="Apache-2.0 / OpenRAIL",
            attribution_mechanism="Manifiesto de procedencia y hashes de artefactos",
            build_provenance="illustrative-attestation-label (not a SLSA attestation)",
            evaluation_suite=["Policy Conformance", "Safety & Drift Checks"],
        ),
        rules=[
            PolicyRule(
                rule_id="RULE-01",
                description="Exigir aprobación humana para despliegues externos",
                action_prefix="tool.deploy",
                min_posture=GovernancePosture.PRODUCTION,
                verdict=Verdict.REQUIRE_APPROVAL,
            ),
            PolicyRule(
                rule_id="RULE-02",
                description="Bloquear exportación de datos sin revisión de PII",
                action_prefix="data.export",
                min_posture=GovernancePosture.PRODUCTION,
                verdict=Verdict.DENY,
                condition_key="pii_checked",
                expected_value=False,
            ),
        ],
    )

    mapper = RegulatoryMapper()
    risk = mapper.classify(
        high_impact_domain=True,
        autonomous_external_actions=True,
        processes_sensitive_or_pii=True,
    )
    card.frameworks = risk.frameworks

    ev_ok, missing_ev = EvidenceConsistencyGate().validate(
        required_artifacts=risk.required_evidence,
        present_artifacts={"governance_card", "audit_ledger", "execution_receipts"},
    )
    claim_ok, claim_violations = ClaimGuard().scan_claim(
        claim_text="System is certified and verified for full autonomous deployment.",
        pending_evidence_items=missing_ev,
    )

    dual_ledger = DualMemoryLedger()
    engine = UnifiedGovernanceEngine(card=card, ledger=dual_ledger.archive)

    d1 = govern(
        engine,
        actor="agent-alpha",
        action="data.export.batch",
        context={"pii_checked": False},
        expected_step_index=0,
    )
    d2 = govern(
        engine,
        actor="agent-alpha",
        action="tool.deploy.service",
        context={"env": "staging"},
        expected_step_index=1,
    )

    dual_ledger.record_operational(
        "TOOL_STEP", {"actor": "agent-alpha", "verdict": d2.verdict.value}
    )
    dual_ledger.commit_to_archive(clear_buffer=True)

    grant = DelegationGrant(
        issuer_id="orchestrator",
        delegate_id="worker-1",
        allowed_scopes={"read:docs"},
        parent_scopes={"read:docs", "write:report"},
        channel_type="mcp",
        attested_runtime=True,
    )
    grant_ok, grant_msg = ChannelGuard().authorize_grant(grant, "read:docs")

    dom_ok, dom_breaches = DomainTelemetryGate(
        domain="clinical_and_trust",
        thresholds=[
            DomainThreshold(
                "drift_rate", max_allowed=0.03, rationale="Evitar deriva operativa"
            )
        ],
    ).evaluate({"drift_rate": 0.05})

    decay_alerts = GovernanceDecayMonitor().check(
        override_rate=0.07,
        unreviewed_exceptions_ratio=0.03,
        instrumentation_gap_rate=0.0,
    )

    scan_findings = ConfigAuditScanner().scan_config(
        "mcp.json", {"allow_unscoped_exec": True}
    )

    print("Demo values are illustrative; no certification or signature is implied.")
    print("Decisión 1:", d1.verdict.value, "| Recibo válido:", engine.receipt_chain.verify_chain())
    print("Decisión 2:", d2.verdict.value, "| Cola aprobaciones:", len(engine.approval_queue))
    print("Ledger íntegro:", engine.ledger.verify_integrity())
    print("Evidencias completas:", ev_ok, "| Claim permitido:", claim_ok, claim_violations)
    print("Delegación:", grant_ok, grant_msg)
    print("Umbral dominio:", dom_ok, dom_breaches)
    print("Alertas de decay:", len(decay_alerts), "| Hallazgos scan:", len(scan_findings))
    print("\n" + to_markdown(card))


if __name__ == "__main__":
    main()
