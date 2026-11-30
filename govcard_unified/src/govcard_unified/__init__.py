from __future__ import annotations

from typing import Any

from .compliance import (
    ClaimGuard,
    EvidenceConsistencyGate,
    RiskClassification,
    RegulatoryMapper,
)
from .engine import GovernanceDecision, UnifiedGovernanceEngine
from .exporters import to_json, to_markdown
from .hooks import GovernanceBlockedError, pre_tool_use_hook
from .identity_delegation import ChannelGuard, DelegationGrant
from .ledger import DualMemoryLedger, GovernanceLedger, LedgerEntry, canonical_json, sha256_hex
from .models import (
    DataGovernance,
    GovernancePosture,
    ModelGovernance,
    PolicyRule,
    ProjectGovernance,
    UnifiedGovernanceCard,
    Verdict,
)
from .receipts import ExecutionReceipt, ReceiptChain
from .scanner import AuditFinding, ConfigAuditScanner
from .telemetry_decay import (
    DecayFinding,
    DomainTelemetryGate,
    DomainThreshold,
    GovernanceDecayMonitor,
)


def govern(
    engine: UnifiedGovernanceEngine,
    actor: str,
    action: str,
    context: dict[str, Any] | None = None,
    expected_step_index: int | None = None,
) -> GovernanceDecision:
    """Unified entry point: evaluate an action before it produces an effect."""
    return engine.evaluate_before_effect(
        actor=actor,
        action=action,
        context=context,
        expected_step_index=expected_step_index,
    )


__all__ = [
    "AuditFinding",
    "ChannelGuard",
    "ClaimGuard",
    "ConfigAuditScanner",
    "DataGovernance",
    "DecayFinding",
    "DelegationGrant",
    "DomainTelemetryGate",
    "DomainThreshold",
    "DualMemoryLedger",
    "EvidenceConsistencyGate",
    "ExecutionReceipt",
    "GovernanceBlockedError",
    "GovernanceDecayMonitor",
    "GovernanceDecision",
    "GovernanceLedger",
    "GovernancePosture",
    "LedgerEntry",
    "ModelGovernance",
    "PolicyRule",
    "ProjectGovernance",
    "ReceiptChain",
    "RegulatoryMapper",
    "RiskClassification",
    "UnifiedGovernanceCard",
    "UnifiedGovernanceEngine",
    "Verdict",
    "canonical_json",
    "govern",
    "pre_tool_use_hook",
    "sha256_hex",
    "to_json",
    "to_markdown",
]
