from __future__ import annotations

from dataclasses import dataclass


@dataclass
class DomainThreshold:
    metric_name: str
    max_allowed: float | None = None
    min_allowed: float | None = None
    rationale: str = ""


class DomainTelemetryGate:
    """Evaluates operational thresholds before critical domain transitions."""

    def __init__(self, domain: str, thresholds: list[DomainThreshold]) -> None:
        self.domain = domain
        self.thresholds = thresholds

    def evaluate(self, metrics: dict[str, float]) -> tuple[bool, list[str]]:
        breaches: list[str] = []
        for threshold in self.thresholds:
            if threshold.metric_name not in metrics:
                breaches.append(
                    f"[{self.domain}] {threshold.metric_name} is missing "
                    f"(required threshold: {threshold.rationale or 'unspecified'})"
                )
                continue
            value = metrics[threshold.metric_name]
            if threshold.max_allowed is not None and value > threshold.max_allowed:
                breaches.append(
                    f"[{self.domain}] {threshold.metric_name}={value} > max "
                    f"{threshold.max_allowed} ({threshold.rationale})"
                )
            if threshold.min_allowed is not None and value < threshold.min_allowed:
                breaches.append(
                    f"[{self.domain}] {threshold.metric_name}={value} < min "
                    f"{threshold.min_allowed} ({threshold.rationale})"
                )
        return len(breaches) == 0, breaches


@dataclass
class DecayFinding:
    signal: str
    value: float
    threshold: float
    recommendation: str


class GovernanceDecayMonitor:
    """Detects silent governance degradation and instrumentation bias."""

    def check(
        self,
        override_rate: float,
        unreviewed_exceptions_ratio: float,
        instrumentation_gap_rate: float,
    ) -> list[DecayFinding]:
        findings: list[DecayFinding] = []
        if override_rate > 0.05:
            findings.append(
                DecayFinding(
                    signal="policy_override_rate",
                    value=override_rate,
                    threshold=0.05,
                    recommendation="Restrict automatic overrides and require human review.",
                )
            )
        if unreviewed_exceptions_ratio > 0.02:
            findings.append(
                DecayFinding(
                    signal="unreviewed_exceptions_ratio",
                    value=unreviewed_exceptions_ratio,
                    threshold=0.02,
                    recommendation="Resolve outstanding exceptions before approving new runs.",
                )
            )
        if instrumentation_gap_rate > 0.01:
            findings.append(
                DecayFinding(
                    signal="instrumentation_gap_rate",
                    value=instrumentation_gap_rate,
                    threshold=0.01,
                    recommendation="Fix uninstrumented points to avoid observability bias.",
                )
            )
        return findings
