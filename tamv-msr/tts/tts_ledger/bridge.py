"""Puente entre el registro de evidencia TTS y la cadena híbrida.

El registro de evidencia es un contrato de datos, no un motor de voz. La cadena
ancla únicamente metadatos y el hash SHA-256 del texto. El texto en claro, el
audio y la transcripción no forman parte del payload.

La política vigente y la fuente declarada de las reglas (`owner-confirmed`) se
guardan en la rama B. `owner-confirmed` significa que el titular declaró la
regla; no significa que un tercero independiente la haya verificado.
"""

from __future__ import annotations

import re
from collections.abc import Iterable, Mapping
from dataclasses import dataclass, replace
from typing import Any

from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey

from .canonical import canonical_str
from .chain import (
    MAX_PAYLOAD_ITEMS,
    Block,
    Chain,
    block_inclusion_proof,
    verify_inclusion_proof,
)

_ID_RE = re.compile(r"^[A-Za-z0-9._:-]{1,128}$")
_REASON_RE = re.compile(r"^[A-Za-z0-9._:-]{1,64}$")
_TS_RE = re.compile(r"^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?Z$")
_HASH_RE = re.compile(r"^[0-9a-f]{64}$")
_DECISIONS = {"ALLOW", "DENY"}
_MAX_QUARANTINE = 8


class EvidenceRecordError(ValueError):
    """Registro de evidencia inválido; se rechaza antes de anclarlo."""


def _pick(mapping: Mapping[str, Any], *names: str) -> Any:
    for name in names:
        if name in mapping:
            return mapping[name]
    return None


@dataclass(frozen=True)
class EvidenceRecord:
    timestamp: str
    request_id: str
    actor_id: str
    decision: str
    reason: str
    text_hash: str
    fft_peak_bin: int = -1
    quarantine: tuple[str, ...] = ()

    def __post_init__(self) -> None:
        if not isinstance(self.timestamp, str) or not _TS_RE.fullmatch(self.timestamp):
            raise EvidenceRecordError("timestamp debe ser ISO 8601 UTC con Z")
        if not isinstance(self.request_id, str) or not _ID_RE.fullmatch(self.request_id):
            raise EvidenceRecordError("requestId inválido")
        if not isinstance(self.actor_id, str) or not _ID_RE.fullmatch(self.actor_id):
            raise EvidenceRecordError("actorId inválido")
        if self.decision not in _DECISIONS:
            raise EvidenceRecordError("decision debe ser ALLOW o DENY")
        if not isinstance(self.reason, str) or not _REASON_RE.fullmatch(self.reason):
            raise EvidenceRecordError("reason debe ser un código sin espacios")
        if not isinstance(self.text_hash, str) or not _HASH_RE.fullmatch(self.text_hash):
            raise EvidenceRecordError("textHash debe ser SHA-256 hexadecimal en minúsculas")
        if (
            isinstance(self.fft_peak_bin, bool)
            or not isinstance(self.fft_peak_bin, int)
            or self.fft_peak_bin < -1
            or self.fft_peak_bin > 2**31 - 1
        ):
            raise EvidenceRecordError("fftPeakBin debe ser un entero >= -1")
        if not isinstance(self.quarantine, tuple):
            raise EvidenceRecordError("quarantine debe ser una tupla de códigos")
        if len(self.quarantine) > _MAX_QUARANTINE:
            raise EvidenceRecordError("quarantine supera el máximo de 8 códigos")
        for code in self.quarantine:
            if not isinstance(code, str) or not _REASON_RE.fullmatch(code):
                raise EvidenceRecordError("código de cuarentena inválido")

    @classmethod
    def from_dict(cls, raw: Mapping[str, Any]) -> "EvidenceRecord":
        if not isinstance(raw, Mapping):
            raise EvidenceRecordError("el registro debe ser un objeto")
        quarantine = _pick(raw, "quarantine")
        if quarantine is None:
            quarantine = ()
        if isinstance(quarantine, str):
            raise EvidenceRecordError("quarantine debe ser una lista de códigos")
        if not isinstance(quarantine, (list, tuple)):
            raise EvidenceRecordError("quarantine debe ser una lista de códigos")
        fft_peak_bin = _pick(raw, "fft_peak_bin", "fftPeakBin")
        if fft_peak_bin is None:
            fft_peak_bin = -1
        return cls(
            timestamp=_pick(raw, "timestamp"),
            request_id=_pick(raw, "request_id", "requestId"),
            actor_id=_pick(raw, "actor_id", "actorId"),
            decision=_pick(raw, "decision"),
            reason=_pick(raw, "reason"),
            text_hash=_pick(raw, "text_hash", "textHash"),
            fft_peak_bin=fft_peak_bin,
            quarantine=tuple(quarantine),
        )

    def to_payload_dict(self) -> dict[str, Any]:
        """Contrato exacto de la rama A. No incluye texto ni audio."""

        return {
            "timestamp": self.timestamp,
            "requestId": self.request_id,
            "actorId": self.actor_id,
            "decision": self.decision,
            "reason": self.reason,
            "textHash": self.text_hash,
            "fftPeakBin": self.fft_peak_bin,
            "quarantine": list(self.quarantine),
        }

    def to_payload(self) -> str:
        return canonical_str(self.to_payload_dict())


def to_payload(raw: Mapping[str, Any] | EvidenceRecord) -> str:
    """Canonicaliza un registro y descarta cualquier campo no permitido."""

    record = raw if isinstance(raw, EvidenceRecord) else EvidenceRecord.from_dict(raw)
    return record.to_payload()


@dataclass(frozen=True)
class PolicyState:
    schema: str = "tamv-tts-policy/v1"
    policy: str = "isabella-tts-gate:v1"
    rules_source: str = "owner-confirmed"
    asset_capability: str = "NONE"
    alert_recipient: str = "tamvonlinenetwork@outlook.es"
    retention: str = "PENDING_OWNER_DECISION"
    voice_parameters: str = "PENDING"
    time_up_thresholds: str = "PENDING"

    def __post_init__(self) -> None:
        for name in (
            "schema",
            "policy",
            "rules_source",
            "asset_capability",
            "alert_recipient",
            "retention",
            "voice_parameters",
            "time_up_thresholds",
        ):
            value = getattr(self, name)
            if not isinstance(value, str) or not value or "\n" in value or len(value) > 256:
                raise ValueError(f"campo de política inválido: {name}")
        if self.rules_source != "owner-confirmed":
            raise ValueError("rules_source debe ser owner-confirmed en este piloto")
        if self.asset_capability != "NONE":
            raise ValueError("el módulo TTS no puede declarar capacidad sobre activos")

    def to_dict(self) -> dict[str, Any]:
        return {
            "schema": self.schema,
            "policy": self.policy,
            "rules_source": self.rules_source,
            "asset_capability": self.asset_capability,
            "alert_recipient": self.alert_recipient,
            "retention": self.retention,
            "voice_parameters": self.voice_parameters,
            "time_up_thresholds": self.time_up_thresholds,
        }

    def with_retention(self, decision: str) -> "PolicyState":
        if decision not in {"PENDING_OWNER_DECISION", "A", "B"}:
            raise ValueError("decisión de retención no admitida")
        return replace(self, retention=decision)


class EvidenceAnchor:
    """Agrupa registros y los ancla en bloques de la cadena híbrida."""

    def __init__(
        self,
        chain: Chain,
        signers: Iterable[Ed25519PrivateKey],
        batch_size: int = 50,
        policy: PolicyState | None = None,
    ) -> None:
        if not isinstance(chain, Chain):
            raise TypeError("chain debe ser una Chain")
        if isinstance(batch_size, bool) or not isinstance(batch_size, int):
            raise ValueError("batch_size inválido")
        if not 1 <= batch_size <= MAX_PAYLOAD_ITEMS:
            raise ValueError("batch_size fuera de rango")
        signer_list = list(signers)
        if not signer_list:
            raise ValueError("se requiere al menos un firmante")
        if not all(isinstance(signer, Ed25519PrivateKey) for signer in signer_list):
            raise TypeError("los firmantes deben ser claves privadas Ed25519")
        self.chain = chain
        self.signers = signer_list
        self.batch_size = batch_size
        self.policy = policy or PolicyState()
        self.pending: list[str] = []

    @property
    def pending_count(self) -> int:
        return len(self.pending)

    def submit(self, record: Mapping[str, Any] | EvidenceRecord) -> Block | None:
        self.pending.append(to_payload(record))
        if len(self.pending) >= self.batch_size:
            return self.flush()
        return None

    def flush(self) -> Block | None:
        if not self.pending:
            return None
        state = [
            canonical_str(self.policy.to_dict()),
            canonical_str({"schema": "tamv-tts-batch/v1", "batch": len(self.pending)}),
        ]
        block = self.chain.add(self.pending, state, self.signers)
        self.pending = []
        return block

    def prove(self, block_index: int, item_index: int) -> dict[str, Any]:
        if not 0 <= block_index < len(self.chain.blocks):
            raise IndexError("bloque fuera de rango")
        return block_inclusion_proof(self.chain.blocks[block_index], item_index)

    @staticmethod
    def verify_proof(document: dict[str, Any]) -> bool:
        return verify_inclusion_proof(document)
