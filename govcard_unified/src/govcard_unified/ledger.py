from __future__ import annotations

import hashlib
import json
from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Any


def canonical_json(data: Any) -> str:
    """Deterministic JSON: sorted keys, compact separators, UTF-8 preserved."""
    return json.dumps(data, sort_keys=True, ensure_ascii=False, separators=(",", ":"))


def sha256_hex(data: Any) -> str:
    """SHA-256 over canonical JSON, or over raw bytes when already encoded."""
    raw = data if isinstance(data, bytes) else canonical_json(data).encode("utf-8")
    return hashlib.sha256(raw).hexdigest()


@dataclass
class LedgerEntry:
    index: int
    timestamp: str
    event_type: str
    payload: dict[str, Any]
    prev_hash: str
    entry_hash: str = ""

    def compute_hash(self) -> str:
        # entry_hash is deliberately excluded from its own hash input.
        return sha256_hex(
            {
                "index": self.index,
                "timestamp": self.timestamp,
                "event_type": self.event_type,
                "payload": self.payload,
                "prev_hash": self.prev_hash,
            }
        )


@dataclass
class GovernanceLedger:
    entries: list[LedgerEntry] = field(default_factory=list)

    def append(self, event_type: str, payload: dict[str, Any]) -> LedgerEntry:
        prev_hash = self.entries[-1].entry_hash if self.entries else "GENESIS"
        entry = LedgerEntry(
            index=len(self.entries),
            timestamp=datetime.now(timezone.utc).isoformat(),
            event_type=event_type,
            payload=payload,
            prev_hash=prev_hash,
        )
        entry.entry_hash = entry.compute_hash()
        self.entries.append(entry)
        return entry

    def verify_integrity(self) -> bool:
        for index, entry in enumerate(self.entries):
            expected_prev = self.entries[index - 1].entry_hash if index > 0 else "GENESIS"
            if entry.prev_hash != expected_prev:
                return False
            if entry.entry_hash != entry.compute_hash():
                return False
        return True


class DualMemoryLedger:
    """Separates high-frequency operational records from a hash-chained archive."""

    def __init__(self, archive_ledger: GovernanceLedger | None = None) -> None:
        self.operational_buffer: list[dict[str, Any]] = []
        self.archive = archive_ledger or GovernanceLedger()

    def record_operational(
        self, event_type: str, payload: dict[str, Any]
    ) -> dict[str, Any]:
        record = {
            "seq": len(self.operational_buffer),
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "event_type": event_type,
            "payload": payload,
            "digest": sha256_hex(payload),
        }
        self.operational_buffer.append(record)
        return record

    def commit_to_archive(self, clear_buffer: bool = False) -> LedgerEntry | None:
        if not self.operational_buffer:
            return None
        # Digest of digests: a bounded batch root, not a Merkle proof.
        batch_root = sha256_hex([record["digest"] for record in self.operational_buffer])
        entry = self.archive.append(
            "DUAL_MEMORY_BATCH_COMMIT",
            {
                "count": len(self.operational_buffer),
                "merkle_like_root": batch_root,
                "records": list(self.operational_buffer),
            },
        )
        if clear_buffer:
            self.operational_buffer.clear()
        return entry
