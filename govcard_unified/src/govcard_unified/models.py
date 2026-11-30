from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime, timezone
from enum import Enum
from typing import Any


class GovernancePosture(str, Enum):
    """Quality posture. Higher postures tighten the default verdict."""

    PROTOTYPE = "prototype"
    PRODUCTION = "production"
    ENTERPRISE = "enterprise"


class Verdict(str, Enum):
    ALLOW = "ALLOW"
    DENY = "DENY"
    REQUIRE_APPROVAL = "REQUIRE_APPROVAL"
    HOLD = "HOLD"


@dataclass
class DataGovernance:
    sources: list[str] = field(default_factory=list)
    consent_and_opt_out: str = ""
    pii_handling: str = ""
    access_policy: str = "gated"


@dataclass
class ModelGovernance:
    license: str = ""
    attribution_mechanism: str = ""
    evaluation_suite: list[str] = field(default_factory=list)
    build_provenance: str = ""


@dataclass
class ProjectGovernance:
    name: str
    goals: list[str] = field(default_factory=list)
    participants_and_roles: dict[str, str] = field(default_factory=dict)
    decision_process: str = "open-working-groups"


@dataclass
class PolicyRule:
    rule_id: str
    description: str
    action_prefix: str
    min_posture: GovernancePosture = GovernancePosture.PRODUCTION
    verdict: Verdict = Verdict.DENY
    condition_key: str | None = None
    expected_value: Any = None


@dataclass
class UnifiedGovernanceCard:
    card_id: str
    version: str
    posture: GovernancePosture
    project: ProjectGovernance
    data: DataGovernance
    model: ModelGovernance
    rules: list[PolicyRule] = field(default_factory=list)
    frameworks: list[str] = field(default_factory=list)
    metadata: dict[str, Any] = field(default_factory=dict)
    updated_at: str = field(
        default_factory=lambda: datetime.now(timezone.utc).isoformat()
    )

    def __post_init__(self) -> None:
        if not self.card_id.strip():
            raise ValueError("card_id must not be empty")
        if not self.version.strip():
            raise ValueError("version must not be empty")

        self.posture = GovernancePosture(self.posture)
        seen: set[str] = set()
        for rule in self.rules:
            if not rule.rule_id.strip():
                raise ValueError("rule_id must not be empty")
            if rule.rule_id in seen:
                raise ValueError(f"duplicate rule_id: {rule.rule_id}")
            seen.add(rule.rule_id)
            rule.min_posture = GovernancePosture(rule.min_posture)
            rule.verdict = Verdict(rule.verdict)

    def touch(self) -> None:
        """Refresh the update timestamp after a governance-relevant change."""
        self.updated_at = datetime.now(timezone.utc).isoformat()
