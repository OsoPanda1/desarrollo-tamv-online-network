from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from .ledger import GovernanceLedger
from .models import GovernancePosture, UnifiedGovernanceCard, Verdict
from .receipts import ExecutionReceipt, ReceiptChain

POSTURE_ORDER: dict[GovernancePosture, int] = {
    GovernancePosture.PROTOTYPE: 1,
    GovernancePosture.PRODUCTION: 2,
    GovernancePosture.ENTERPRISE: 3,
}

# Lower values degrade authority more strongly. Declaration order and broad
# prefixes must never shadow a more restrictive matching rule.
VERDICT_PRECEDENCE: dict[Verdict, int] = {
    Verdict.DENY: 0,
    Verdict.HOLD: 1,
    Verdict.REQUIRE_APPROVAL: 2,
    Verdict.ALLOW: 3,
}


@dataclass
class GovernanceDecision:
    allowed: bool
    verdict: Verdict
    matched_rule_id: str | None
    reason: str
    receipt: ExecutionReceipt


class UnifiedGovernanceEngine:
    """Pre-effect policy evaluator: logs to a ledger and issues a receipt."""

    def __init__(
        self,
        card: UnifiedGovernanceCard,
        ledger: GovernanceLedger | None = None,
        receipt_chain: ReceiptChain | None = None,
    ) -> None:
        self.card = card
        self.ledger = ledger or GovernanceLedger()
        self.receipt_chain = receipt_chain or ReceiptChain()
        self.approval_queue: list[dict[str, Any]] = []
        self.ledger.append(
            "CARD_INITIALIZED",
            {
                "card_id": card.card_id,
                "version": card.version,
                "posture": card.posture.value,
            },
        )

    def set_posture(self, posture: GovernancePosture) -> None:
        posture = GovernancePosture(posture)
        previous = self.card.posture.value
        self.card.posture = posture
        self.card.touch()
        self.ledger.append("POSTURE_TRANSITION", {"from": previous, "to": posture.value})

    def evaluate_before_effect(
        self,
        actor: str,
        action: str,
        context: dict[str, Any] | None = None,
        receipt_id: str = "rcpt",
        expected_step_index: int | None = None,
    ) -> GovernanceDecision:
        ctx = context or {}
        active_rank = POSTURE_ORDER[self.card.posture]

        matching: list[tuple[int, int, str, Any]] = []
        for rule in self.card.rules:
            if not action.startswith(rule.action_prefix):
                continue
            if active_rank < POSTURE_ORDER[rule.min_posture]:
                continue

            condition_met = True
            if rule.condition_key is not None:
                condition_met = ctx.get(rule.condition_key) == rule.expected_value

            if condition_met:
                matching.append(
                    (
                        VERDICT_PRECEDENCE[rule.verdict],
                        -len(rule.action_prefix),
                        rule.rule_id,
                        rule,
                    )
                )

        verdict: Verdict | None = None
        matched_rule_id: str | None = None
        reason = ""

        if matching:
            matching.sort(key=lambda item: (item[0], item[1], item[2]))
            rule = matching[0][3]
            verdict = rule.verdict
            matched_rule_id = rule.rule_id
            reason = (
                f"Rule '{rule.rule_id}' ({rule.description}) applied in "
                f"posture '{self.card.posture.value}'."
            )
        else:
            verdict = Verdict.DENY
            reason = (
                f"Default deny in '{self.card.posture.value}' posture "
                "with no explicit allow rule."
            )

        receipt = self.receipt_chain.issue(
            receipt_id=f"{receipt_id}-{len(self.receipt_chain.receipts) + 1}",
            actor=actor,
            action=action,
            verdict=verdict.value,
            policy_version=self.card.version,
            payload={"actor": actor, "action": action, "context": ctx},
            expected_step_index=expected_step_index,
        )

        final_verdict = Verdict.DENY if receipt.verdict == "DENY_OUT_OF_ORDER" else verdict
        if receipt.verdict == "DENY_OUT_OF_ORDER":
            reason = (
                "Blocked by out-of-order execution "
                f"(expected={expected_step_index}, actual={receipt.step_index})."
            )

        if final_verdict == Verdict.REQUIRE_APPROVAL:
            self.approval_queue.append(
                {
                    "actor": actor,
                    "action": action,
                    "context": ctx,
                    "receipt_id": receipt.receipt_id,
                }
            )

        self.ledger.append(
            "PRE_EFFECT_DECISION",
            {
                "actor": actor,
                "action": action,
                "verdict": final_verdict.value,
                "matched_rule_id": matched_rule_id,
                "receipt_hash": receipt.receipt_hash,
            },
        )

        return GovernanceDecision(
            allowed=(final_verdict == Verdict.ALLOW),
            verdict=final_verdict,
            matched_rule_id=matched_rule_id,
            reason=reason,
            receipt=receipt,
        )
