from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Any

from .ledger import canonical_json, sha256_hex


@dataclass
class ExecutionReceipt:
    receipt_id: str
    timestamp: str
    actor: str
    action: str
    verdict: str
    step_index: int
    expected_step_index: int | None
    policy_version: str
    prev_receipt_hash: str
    payload_digest: str
    verification: dict[str, Any] = field(default_factory=dict)
    receipt_hash: str = ""

    def compute_hash(self) -> str:
        # receipt_hash is excluded from its own hash input, matching TPVA rules.
        return sha256_hex(
            {
                "receipt_id": self.receipt_id,
                "timestamp": self.timestamp,
                "actor": self.actor,
                "action": self.action,
                "verdict": self.verdict,
                "step_index": self.step_index,
                "expected_step_index": self.expected_step_index,
                "policy_version": self.policy_version,
                "prev_receipt_hash": self.prev_receipt_hash,
                "payload_digest": self.payload_digest,
                "verification": self.verification,
            }
        )

    def to_canonical_json(self) -> str:
        return canonical_json(
            {
                "receipt_id": self.receipt_id,
                "timestamp": self.timestamp,
                "actor": self.actor,
                "action": self.action,
                "verdict": self.verdict,
                "step_index": self.step_index,
                "expected_step_index": self.expected_step_index,
                "policy_version": self.policy_version,
                "prev_receipt_hash": self.prev_receipt_hash,
                "payload_digest": self.payload_digest,
                "verification": self.verification,
                "receipt_hash": self.receipt_hash,
            }
        )


@dataclass
class ReceiptChain:
    receipts: list[ExecutionReceipt] = field(default_factory=list)

    def issue(
        self,
        receipt_id: str,
        actor: str,
        action: str,
        verdict: str,
        policy_version: str,
        payload: dict[str, Any],
        expected_step_index: int | None = None,
    ) -> ExecutionReceipt:
        step_index = len(self.receipts)
        prev_hash = (
            self.receipts[-1].receipt_hash if self.receipts else "GENESIS_RECEIPT"
        )
        payload_digest = sha256_hex(payload)

        out_of_order = (
            expected_step_index is not None and step_index != expected_step_index
        )
        effective_verdict = "DENY_OUT_OF_ORDER" if out_of_order else verdict

        receipt = ExecutionReceipt(
            receipt_id=receipt_id,
            timestamp=datetime.now(timezone.utc).isoformat(),
            actor=actor,
            action=action,
            verdict=effective_verdict,
            step_index=step_index,
            expected_step_index=expected_step_index,
            policy_version=policy_version,
            prev_receipt_hash=prev_hash,
            payload_digest=payload_digest,
            verification={
                "scheme": "canonical-json-sha256-chain",
                "offline_verifiable": True,
                "out_of_order": out_of_order,
                "signature": "not-integrated",
            },
        )
        receipt.receipt_hash = receipt.compute_hash()
        self.receipts.append(receipt)
        return receipt

    def verify_chain(self) -> bool:
        for index, receipt in enumerate(self.receipts):
            expected_prev = (
                self.receipts[index - 1].receipt_hash
                if index > 0
                else "GENESIS_RECEIPT"
            )
            if receipt.prev_receipt_hash != expected_prev:
                return False
            if receipt.receipt_hash != receipt.compute_hash():
                return False
        return True
