from __future__ import annotations

from typing import Any, Callable

from .engine import GovernanceDecision, UnifiedGovernanceEngine


class GovernanceBlockedError(PermissionError):
    def __init__(self, decision: GovernanceDecision) -> None:
        self.decision = decision
        super().__init__(
            f"Action blocked ({decision.verdict.value}): {decision.reason}"
        )


def pre_tool_use_hook(
    engine: UnifiedGovernanceEngine,
    actor: str,
    tool_name: str,
    args: dict[str, Any],
    executor: Callable[[dict[str, Any]], Any],
    expected_step_index: int | None = None,
) -> tuple[GovernanceDecision, Any]:
    """PreToolUse-style hook: evaluate before the tool produces any effect."""
    decision = engine.evaluate_before_effect(
        actor=actor,
        action=f"tool.{tool_name}",
        context=args,
        expected_step_index=expected_step_index,
    )
    if not decision.allowed:
        raise GovernanceBlockedError(decision)
    return decision, executor(args)
