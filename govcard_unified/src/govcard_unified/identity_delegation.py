from __future__ import annotations

from dataclasses import dataclass, field


@dataclass
class DelegationGrant:
    issuer_id: str
    delegate_id: str
    allowed_scopes: set[str] = field(default_factory=set)
    parent_scopes: set[str] | None = None
    channel_type: str = "m2m"  # "mcp", "a2a" or "m2m"
    attested_runtime: bool = True

    def is_monotonically_scoped(self) -> bool:
        """A delegate must never receive authority its issuer does not hold."""
        if self.parent_scopes is None:
            return True
        return self.allowed_scopes.issubset(self.parent_scopes)


class ChannelGuard:
    """Validates machine-to-machine channels and monotonic delegation."""

    def __init__(self, allowed_channels: set[str] | None = None) -> None:
        self.allowed_channels = allowed_channels or {"mcp", "a2a", "m2m"}

    def authorize_grant(
        self, grant: DelegationGrant, required_scope: str
    ) -> tuple[bool, str]:
        if grant.channel_type not in self.allowed_channels:
            return False, f"Channel '{grant.channel_type}' is not allowed."
        if not grant.is_monotonically_scoped():
            return False, "Privilege escalation detected in delegation."
        if required_scope not in grant.allowed_scopes:
            return False, f"Scope '{required_scope}' absent from grant to '{grant.delegate_id}'."
        if not grant.attested_runtime:
            return False, "Runtime is not attested."
        return True, "Delegation and channel are valid."
