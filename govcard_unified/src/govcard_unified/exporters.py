from __future__ import annotations

import json
from dataclasses import asdict

from .models import UnifiedGovernanceCard


def to_json(card: UnifiedGovernanceCard, indent: int = 2) -> str:
    return json.dumps(asdict(card), indent=indent, ensure_ascii=False)


def to_markdown(card: UnifiedGovernanceCard) -> str:
    lines = [
        f"# Unified Governance Card: {card.project.name}",
        "",
        f"- **Card ID:** `{card.card_id}`",
        f"- **Version:** `{card.version}`",
        f"- **Posture:** `{card.posture.value}`",
        f"- **Updated At:** `{card.updated_at}`",
        f"- **Frameworks:** `{', '.join(card.frameworks) or 'None'}`",
        "",
        "## Project Governance",
        f"- **Decision Process:** {card.project.decision_process}",
    ]
    for goal in card.project.goals:
        lines.append(f"- **Goal:** {goal}")
    for role, responsibility in card.project.participants_and_roles.items():
        lines.append(f"- **Role:** `{role}` — {responsibility}")

    lines.extend(
        [
            "",
            "## Data Governance",
            f"- **Access Policy:** {card.data.access_policy}",
            f"- **Consent & Opt-Out:** {card.data.consent_and_opt_out}",
            f"- **PII Handling:** {card.data.pii_handling}",
            f"- **Sources:** {', '.join(card.data.sources) or 'N/A'}",
            "",
            "## Model & Artifact Governance",
            f"- **License:** {card.model.license}",
            f"- **Attribution:** {card.model.attribution_mechanism}",
            f"- **Build Provenance:** {card.model.build_provenance or 'N/A'}",
            f"- **Evaluation Suite:** {', '.join(card.model.evaluation_suite) or 'N/A'}",
            "",
            "## Policy Rules",
        ]
    )
    if not card.rules:
        lines.append("- No rules configured.")
    else:
        for rule in card.rules:
            lines.append(
                f"- `{rule.rule_id}` (`{rule.action_prefix}*`, "
                f"posture>={rule.min_posture.value} -> **{rule.verdict.value}**): "
                f"{rule.description}"
            )

    lines.extend(
        [
            "",
            "## Scope note",
            "This card is a local declaration and evaluation artifact. It is not a "
            "certification, legal compliance statement, external verification or "
            "cryptographic signature.",
        ]
    )
    return "\n".join(lines)
