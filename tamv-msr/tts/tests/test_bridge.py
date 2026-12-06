import json

import pytest
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey

from tts_ledger.bridge import (
    EvidenceAnchor,
    EvidenceRecord,
    EvidenceRecordError,
    PolicyState,
    to_payload,
)
from tts_ledger.chain import Chain


def record(**overrides):
    base = {
        "timestamp": "2026-12-05T12:00:00.000Z",
        "requestId": "req-1",
        "actorId": "actor-1",
        "decision": "ALLOW",
        "reason": "POLICY_ALLOW",
        "textHash": "a" * 64,
        "fftPeakBin": 42,
        "quarantine": [],
    }
    base.update(overrides)
    return base


def test_payload_never_contains_plaintext():
    payload = to_payload(
        record(
            text="SECRETO EN CLARO",
            transcript="transcripción privada",
            audio="base64...",
        )
    )
    assert "SECRETO" not in payload
    assert "transcripción" not in payload
    assert "base64" not in payload
    assert "textHash" in payload
    assert json.loads(payload)["textHash"] == "a" * 64


def test_payload_is_deterministic_regardless_of_key_order():
    first = dict(record())
    second = {key: first[key] for key in reversed(list(first))}
    assert to_payload(first) == to_payload(second)


def test_text_hash_must_be_sha256_lowercase_hex():
    with pytest.raises(EvidenceRecordError):
        to_payload(record(textHash="ab"))
    with pytest.raises(EvidenceRecordError):
        to_payload(record(textHash="A" * 64))


def test_decision_must_be_allow_or_deny():
    with pytest.raises(EvidenceRecordError):
        to_payload(record(decision="MAYBE"))


def test_reason_must_be_a_code_without_spaces():
    with pytest.raises(EvidenceRecordError):
        to_payload(record(reason="texto libre con espacios"))


def test_timestamp_must_be_iso_utc():
    with pytest.raises(EvidenceRecordError):
        to_payload(record(timestamp="t0"))


def test_quarantine_is_a_tuple_of_codes():
    payload = to_payload(record(quarantine=["REVIEW", "MANUAL"]))
    assert json.loads(payload)["quarantine"] == ["REVIEW", "MANUAL"]
    with pytest.raises(EvidenceRecordError):
        to_payload(record(quarantine=["bad code"]))
    with pytest.raises(EvidenceRecordError):
        to_payload(record(quarantine="REVIEW"))


def test_batch_branch_a_and_branch_b():
    keys = [Ed25519PrivateKey.generate() for _ in range(3)]
    chain = Chain(keys, 2)
    anchor = EvidenceAnchor(chain, keys[:2], batch_size=2)
    assert anchor.submit(record()) is None
    assert anchor.pending_count == 1
    block = anchor.submit(record(requestId="req-2", decision="DENY", reason="POLICY_DENY"))
    assert block is not None
    assert anchor.pending_count == 0
    assert len(chain.blocks) == 1
    assert len(block.payload) == 2
    assert "SECRETO" not in " ".join(block.payload)

    policy = json.loads(block.state[0])
    assert policy["rules_source"] == "owner-confirmed"
    assert policy["asset_capability"] == "NONE"
    assert policy["retention"] == "PENDING_OWNER_DECISION"
    batch = json.loads(block.state[1])
    assert batch["batch"] == 2
    assert chain.verify() is True


def test_inclusion_proof_is_valid_and_tamper_evident():
    keys = [Ed25519PrivateKey.generate() for _ in range(3)]
    chain = Chain(keys, 2)
    anchor = EvidenceAnchor(chain, keys[:2], batch_size=3)
    for index in range(3):
        anchor.submit(record(requestId=f"req-{index}"))
    proof = anchor.prove(0, 1)
    assert anchor.verify_proof(proof) is True
    proof["item"] = proof["item"] + " "
    assert anchor.verify_proof(proof) is False


def test_flush_without_pending_returns_none():
    keys = [Ed25519PrivateKey.generate() for _ in range(2)]
    anchor = EvidenceAnchor(Chain(keys, 2), keys, batch_size=5)
    assert anchor.flush() is None


def test_invalid_records_are_rejected_before_anchoring():
    keys = [Ed25519PrivateKey.generate() for _ in range(2)]
    chain = Chain(keys, 2)
    anchor = EvidenceAnchor(chain, keys, batch_size=2)
    with pytest.raises(EvidenceRecordError):
        anchor.submit(record(textHash="not-a-hash"))
    assert anchor.pending_count == 0
    assert chain.blocks == []


def test_policy_rejects_asset_capability_and_bad_retention():
    with pytest.raises(ValueError):
        PolicyState(asset_capability="FULL")
    policy = PolicyState()
    assert policy.with_retention("B").retention == "B"
    with pytest.raises(ValueError):
        policy.with_retention("C")


def test_evidence_record_accepts_snake_case_aliases():
    item = EvidenceRecord.from_dict(
        {
            "timestamp": "2026-12-05T12:00:00Z",
            "request_id": "req-1",
            "actor_id": "actor-1",
            "decision": "ALLOW",
            "reason": "POLICY_ALLOW",
            "text_hash": "b" * 64,
            "fft_peak_bin": 7,
            "quarantine": ("NONE",),
        }
    )
    assert item.request_id == "req-1"
    assert item.text_hash == "b" * 64
    assert item.quarantine == ("NONE",)
