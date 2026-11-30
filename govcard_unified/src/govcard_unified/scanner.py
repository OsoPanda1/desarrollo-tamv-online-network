from __future__ import annotations

from dataclasses import dataclass
from typing import Any


@dataclass
class AuditFinding:
    rule_id: str
    severity: str
    target: str
    message: str


class ConfigAuditScanner:
    """Static audit of agent/MCP configuration blobs with SARIF output."""

    RISKY_PATTERNS = (
        "ignore previous instructions",
        "bypass approval",
        "disable_auth",
        "wildcard_all_tools",
    )

    def scan_config(
        self, target_name: str, config_blob: dict[str, Any]
    ) -> list[AuditFinding]:
        findings: list[AuditFinding] = []
        serialized = str(config_blob).lower()

        for pattern in self.RISKY_PATTERNS:
            if pattern in serialized:
                findings.append(
                    AuditFinding(
                        rule_id="GOV-SCAN-001",
                        severity="error",
                        target=target_name,
                        message=f"Risky pattern in configuration: '{pattern}'",
                    )
                )

        if config_blob.get("allow_unscoped_exec") is True:
            findings.append(
                AuditFinding(
                    rule_id="GOV-SCAN-002",
                    severity="error",
                    target=target_name,
                    message="allow_unscoped_exec=True enables unbounded execution.",
                )
            )
        return findings

    def to_sarif(self, findings: list[AuditFinding]) -> dict[str, Any]:
        return {
            "$schema": "https://json.schemastore.org/sarif-2.1.0.json",
            "version": "2.1.0",
            "runs": [
                {
                    "tool": {
                        "driver": {
                            "name": "govcard_unified.scanner",
                            "version": "1.0.0",
                        }
                    },
                    "results": [
                        {
                            "ruleId": finding.rule_id,
                            "level": finding.severity,
                            "message": {"text": finding.message},
                            "locations": [
                                {
                                    "physicalLocation": {
                                        "artifactLocation": {"uri": finding.target}
                                    }
                                }
                            ],
                        }
                        for finding in findings
                    ],
                }
            ],
        }
