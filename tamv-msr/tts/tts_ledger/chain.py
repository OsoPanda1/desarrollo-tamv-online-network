"""Cadena híbrida de doble rama para evidencia TTS.

Rama A: payload canónico de los registros de evidencia (solo metadatos y el
hash del texto; nunca el texto en claro).
Rama B: estado de gobernanza y política vigente.

Cada bloque compromete md_a, md_b, la raíz Merkle del payload, el hash previo,
el índice y la marca de tiempo. Las firmas Ed25519 cubren ese compromiso. Un
bloque se acepta solo con al menos `threshold` firmas válidas, distintas y de
validadores autorizados. Si no se alcanza el umbral, se rechaza.

Esto es un piloto local. No hay consenso distribuido, resolución de
bifurcaciones, rotación/revocación de claves, HSM, anclaje externo ni auditoría
criptográfica independiente.
"""

from __future__ import annotations

import re
import time
from dataclasses import asdict, dataclass, field
from typing import Any, Iterable

from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric.ed25519 import (
    Ed25519PrivateKey,
    Ed25519PublicKey,
)

from .canonical import H, lp, u64
from .merkle import proof as merkle_proof
from .merkle import root as merkle_root
from .merkle import verify as verify_merkle_proof

SCHEMA = "tamv-tts-hybrid-ledger/v1"
TAG_A = b"TAMV:TTS:BRANCH-A:PAYLOAD:v1"
TAG_B = b"TAMV:TTS:BRANCH-B:STATE:v1"
TAG_BIND = b"TAMV:TTS:HYBRID-BIND:v1"
TAG_SIG = b"TAMV:TTS:BLOCK-SIG:v1"
GENESIS_PREV = "00" * 32
MAX_PAYLOAD_ITEMS = 100_000
MAX_STATE_ITEMS = 32
HEX64 = re.compile(r"^[0-9a-f]{64}$")


def md_chain(items: Iterable[bytes], tag: bytes) -> bytes:
    """Cadena de hashes con etiqueta de dominio, índice, longitud y conteo final."""

    values = list(items)
    state = H(tag)
    for index, item in enumerate(values):
        if not isinstance(item, bytes):
            raise TypeError("los elementos de la cadena deben ser bytes")
        state = H(tag + state + u64(index) + lp(item))
    return H(tag + b"FINAL" + state + u64(len(values)))


def pub_hex(key: Ed25519PrivateKey | Ed25519PublicKey | str) -> str:
    if isinstance(key, str):
        normalized = key.lower()
        if not HEX64.fullmatch(normalized):
            raise ValueError("clave pública hexadecimal inválida")
        return normalized
    if isinstance(key, Ed25519PrivateKey):
        key = key.public_key()
    if not isinstance(key, Ed25519PublicKey):
        raise TypeError("se esperaba una clave Ed25519")
    raw = key.public_bytes(
        serialization.Encoding.Raw,
        serialization.PublicFormat.Raw,
    )
    return raw.hex()


def _check_hex64(value: str, label: str) -> None:
    if not isinstance(value, str) or not HEX64.fullmatch(value.lower()):
        raise ValueError(f"{label} debe ser hexadecimal de 32 bytes")
    if value != value.lower():
        raise ValueError(f"{label} debe usar minúsculas")


@dataclass
class Block:
    index: int
    timestamp_ms: int
    prev_hash: str
    payload: list[str]
    state: list[str]
    merkle_root: str = ""
    md_a: str = ""
    md_b: str = ""
    hybrid_hash: str = ""
    signatures: dict[str, str] = field(default_factory=dict)

    def compute(self) -> None:
        if isinstance(self.index, bool) or not isinstance(self.index, int) or self.index < 0:
            raise ValueError("índice de bloque inválido")
        if (
            isinstance(self.timestamp_ms, bool)
            or not isinstance(self.timestamp_ms, int)
            or self.timestamp_ms < 0
        ):
            raise ValueError("marca de tiempo inválida")
        _check_hex64(self.prev_hash, "prev_hash")
        if not 1 <= len(self.payload) <= MAX_PAYLOAD_ITEMS:
            raise ValueError("el payload del bloque debe tener entre 1 y 100000 elementos")
        if not 1 <= len(self.state) <= MAX_STATE_ITEMS:
            raise ValueError("el estado del bloque debe tener entre 1 y 32 elementos")
        if not all(isinstance(item, str) and item for item in self.payload):
            raise ValueError("cada elemento del payload debe ser una cadena no vacía")
        if not all(isinstance(item, str) and item for item in self.state):
            raise ValueError("cada elemento del estado debe ser una cadena no vacía")

        payload_bytes = [item.encode("utf-8") for item in self.payload]
        state_bytes = [item.encode("utf-8") for item in self.state]
        self.merkle_root = merkle_root(payload_bytes).hex()
        self.md_a = md_chain(payload_bytes, TAG_A).hex()
        self.md_b = md_chain(state_bytes, TAG_B).hex()
        self.hybrid_hash = H(
            TAG_BIND
            + bytes.fromhex(self.md_a)
            + bytes.fromhex(self.md_b)
            + bytes.fromhex(self.merkle_root)
            + bytes.fromhex(self.prev_hash)
            + u64(self.index)
            + u64(self.timestamp_ms)
        ).hex()

    def sig_message(self) -> bytes:
        _check_hex64(self.hybrid_hash, "hybrid_hash")
        return TAG_SIG + bytes.fromhex(self.hybrid_hash)

    def sign(self, private_key: Ed25519PrivateKey) -> None:
        if not isinstance(private_key, Ed25519PrivateKey):
            raise TypeError("solo se firma con una clave privada Ed25519")
        self.signatures[pub_hex(private_key)] = private_key.sign(self.sig_message()).hex()

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


class Chain:
    """Cadena local con umbral t-de-n de firmas Ed25519."""

    def __init__(
        self,
        validators: Iterable[Ed25519PrivateKey | Ed25519PublicKey | str],
        threshold: int,
    ) -> None:
        keys = [pub_hex(validator) for validator in validators]
        if len(set(keys)) != len(keys):
            raise ValueError("validadores duplicados")
        if isinstance(threshold, bool) or not isinstance(threshold, int):
            raise ValueError("umbral inválido")
        if not 1 <= threshold <= len(keys):
            raise ValueError("umbral inválido")
        self.validators = set(keys)
        self.threshold = threshold
        self.blocks: list[Block] = []

    def add(
        self,
        payload: Iterable[str],
        state: Iterable[str],
        signers: Iterable[Ed25519PrivateKey],
        ts_ms: int | None = None,
    ) -> Block:
        payload_values = list(payload)
        state_values = list(state)
        if not payload_values:
            raise ValueError("no se ancla un bloque sin registros")
        if ts_ms is None:
            ts_ms = int(time.time() * 1000)
        prev = self.blocks[-1].hybrid_hash if self.blocks else GENESIS_PREV
        block = Block(
            index=len(self.blocks),
            timestamp_ms=ts_ms,
            prev_hash=prev,
            payload=payload_values,
            state=state_values,
        )
        block.compute()
        seen: set[str] = set()
        for signer in signers:
            if not isinstance(signer, Ed25519PrivateKey):
                raise TypeError("los firmantes deben ser claves privadas Ed25519")
            signer_key = pub_hex(signer)
            if signer_key in seen:
                continue  # una firma repetida cuenta una sola vez
            seen.add(signer_key)
            block.sign(signer)
        if self.valid_sigs(block) < self.threshold:
            raise PermissionError("firmas insuficientes: bloque rechazado (fail-closed)")
        self.blocks.append(block)
        return block

    def valid_sigs(self, block: Block) -> int:
        count = 0
        for public_key, signature in block.signatures.items():
            if public_key not in self.validators:
                continue
            try:
                key = Ed25519PublicKey.from_public_bytes(bytes.fromhex(public_key))
                key.verify(bytes.fromhex(signature), block.sig_message())
            except (InvalidSignature, ValueError, TypeError):
                continue
            count += 1
        return count

    def verify(self) -> bool:
        prev = GENESIS_PREV
        for expected_index, block in enumerate(self.blocks):
            if block.index != expected_index or block.prev_hash != prev:
                return False
            try:
                recomputed = Block(
                    index=block.index,
                    timestamp_ms=block.timestamp_ms,
                    prev_hash=block.prev_hash,
                    payload=list(block.payload),
                    state=list(block.state),
                )
                recomputed.compute()
            except (TypeError, ValueError):
                return False
            if (
                recomputed.hybrid_hash,
                recomputed.merkle_root,
                recomputed.md_a,
                recomputed.md_b,
            ) != (
                block.hybrid_hash,
                block.merkle_root,
                block.md_a,
                block.md_b,
            ):
                return False
            if self.valid_sigs(block) < self.threshold:
                return False
            prev = block.hybrid_hash
        return True

    def head(self) -> str:
        return self.blocks[-1].hybrid_hash if self.blocks else GENESIS_PREV

    def to_export(self) -> dict[str, Any]:
        return {
            "schema": SCHEMA,
            "threshold": self.threshold,
            "validators": sorted(self.validators),
            "head": self.head(),
            "blocks": [block.to_dict() for block in self.blocks],
            "note": "Export verificable. No contiene claves privadas.",
        }

    @classmethod
    def from_export(cls, document: dict[str, Any]) -> "Chain":
        if not isinstance(document, dict):
            raise ValueError("el export debe ser un objeto JSON")
        if document.get("schema") != SCHEMA:
            raise ValueError("esquema de export no soportado")
        validators = document.get("validators")
        if not isinstance(validators, list) or not validators:
            raise ValueError("el export no contiene validadores")
        threshold = document.get("threshold")
        chain = cls(validators, threshold)
        blocks = document.get("blocks")
        if not isinstance(blocks, list):
            raise ValueError("el export no contiene bloques")
        for index, raw in enumerate(blocks):
            if not isinstance(raw, dict):
                raise ValueError(f"bloque {index} inválido")
            signatures = raw.get("signatures", {})
            if not isinstance(signatures, dict):
                raise ValueError(f"firmas del bloque {index} inválidas")
            block = Block(
                index=raw.get("index"),
                timestamp_ms=raw.get("timestamp_ms"),
                prev_hash=raw.get("prev_hash"),
                payload=raw.get("payload"),
                state=raw.get("state"),
                merkle_root=raw.get("merkle_root", ""),
                md_a=raw.get("md_a", ""),
                md_b=raw.get("md_b", ""),
                hybrid_hash=raw.get("hybrid_hash", ""),
                signatures=dict(signatures),
            )
            if not isinstance(block.payload, list) or not isinstance(block.state, list):
                raise ValueError(f"payload o estado del bloque {index} inválidos")
            chain.blocks.append(block)
        expected_head = document.get("head")
        if expected_head != chain.head():
            raise ValueError("la cabeza del export no coincide")
        if not chain.verify():
            raise ValueError("la cadena exportada no verifica")
        return chain


def block_inclusion_proof(block: Block, item_index: int) -> dict[str, Any]:
    if not 0 <= item_index < len(block.payload):
        raise IndexError("índice de registro fuera del bloque")
    items = [item.encode("utf-8") for item in block.payload]
    return {
        "schema": "tamv-tts-inclusion-proof/v1",
        "block": block.index,
        "item_index": item_index,
        "item": block.payload[item_index],
        "proof": merkle_proof(items, item_index),
        "merkle_root": block.merkle_root,
        "hybrid_hash": block.hybrid_hash,
    }


def verify_inclusion_proof(document: dict[str, Any]) -> bool:
    if not isinstance(document, dict):
        return False
    if document.get("schema") != "tamv-tts-inclusion-proof/v1":
        return False
    item = document.get("item")
    proof_steps = document.get("proof")
    merkle_root_hex = document.get("merkle_root")
    if not isinstance(item, str) or not isinstance(proof_steps, list):
        return False
    if not isinstance(merkle_root_hex, str):
        return False
    return verify_merkle_proof(item.encode("utf-8"), proof_steps, merkle_root_hex)
