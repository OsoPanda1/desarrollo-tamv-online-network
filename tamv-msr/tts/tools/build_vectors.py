#!/usr/bin/env python3
"""Genera los vectores de conformidad del ledger híbrido TTS.

Los vectores son la fuente de verdad compartida entre la implementación Python
(`tamv-msr/tts/`) y la implementación TypeScript (`lib/tts-ledger/`). Fijan
semillas Ed25519, registros, canonicalización, Merkle, bloques y una cadena
completa. No contienen claves privadas: solo semillas de prueba públicas y
firmas deterministas.

Uso (desde la raíz del repositorio):

    python tamv-msr/tts/tools/build_vectors.py
    python tamv-msr/tts/tools/build_vectors.py --check
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any

from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from tts_ledger.bridge import EvidenceAnchor, PolicyState, to_payload  # noqa: E402
from tts_ledger.canonical import canonical_str, sha256_hex  # noqa: E402
from tts_ledger.chain import (  # noqa: E402
    GENESIS_PREV,
    SCHEMA,
    Chain,
    block_inclusion_proof,
    verify_inclusion_proof,
)
from tts_ledger.merkle import proof as merkle_proof  # noqa: E402
from tts_ledger.merkle import root as merkle_root  # noqa: E402

ROOT = Path(__file__).resolve().parents[3]
OUT = ROOT / "docs" / "specs" / "tts-hybrid-ledger" / "vectors" / "conformance.json"
VECTOR_SCHEMA = "tamv-tts-conformance-vectors/v1"
TIMESTAMP_MS = 1_764_936_000_000  # 2026-12-05T12:00:00Z


def seed(byte: int) -> str:
    return (bytes([byte]) * 32).hex()


def key(byte: int) -> Ed25519PrivateKey:
    return Ed25519PrivateKey.from_private_bytes(bytes([byte]) * 32)


def record(index: int, decision: str = "ALLOW") -> dict[str, Any]:
    return {
        "timestamp": f"2026-12-05T12:00:0{index}.000Z",
        "requestId": f"req-{index:08d}",
        "actorId": f"actor-{index:03d}",
        "decision": decision,
        "reason": "POLICY_ALLOW" if decision == "ALLOW" else "POLICY_DENY",
        "textHash": sha256_hex(f"texto-de-prueba-{index}".encode("utf-8")),
        "fftPeakBin": 40 + index,
        "quarantine": [] if decision == "ALLOW" else ["REVIEW"],
    }


def public_hex(private: Ed25519PrivateKey) -> str:
    from cryptography.hazmat.primitives import serialization

    return private.public_key().public_bytes(
        serialization.Encoding.Raw,
        serialization.PublicFormat.Raw,
    ).hex()


def build() -> dict[str, Any]:
    keys = [key(0x00), key(0x01), key(0x02)]
    records = [record(0, "ALLOW"), record(1, "DENY"), record(2, "ALLOW")]
    payloads = [to_payload(item) for item in records]

    canonical_cases = [
        {"b": 2, "a": 1, "n": None, "t": True, "z": [1, "á", "•"]},
        {"unicode": "ñandú — ≥ ×", "escape": "línea\nsalto\t\"comillas\"\\"},
        {"array": [None, False, True, 0, -1, 9007199254740991]},
    ]
    canonical = [
        {"value": value, "json": canonical_str(value)} for value in canonical_cases
    ]

    merkle_values = [payload.encode("utf-8") for payload in payloads] + [
        b"alpha",
        b"beta",
    ]
    merkle = {
        "values_hex": [value.hex() for value in merkle_values],
        "root": merkle_root(merkle_values).hex(),
        "proofs": [
            {
                "index": index,
                "steps": merkle_proof(merkle_values, index),
                "valid": True,
            }
            for index in range(len(merkle_values))
        ],
    }

    policy = PolicyState()
    chain = Chain(keys, 2)
    first = chain.add(
        payloads,
        [
            canonical_str(policy.to_dict()),
            canonical_str({"schema": "tamv-tts-batch/v1", "batch": 3}),
        ],
        keys[:2],
        ts_ms=TIMESTAMP_MS,
    )
    second = chain.add(
        [to_payload(record(3, "ALLOW"))],
        [
            canonical_str(policy.to_dict()),
            canonical_str({"schema": "tamv-tts-batch/v1", "batch": 1}),
        ],
        keys[1:3],
        ts_ms=TIMESTAMP_MS + 1,
    )
    if not chain.verify():
        raise SystemExit("la cadena de vectores no verifica")

    inclusion = block_inclusion_proof(first, 1)
    if not verify_inclusion_proof(inclusion):
        raise SystemExit("la prueba de inclusión de vectores no verifica")

    anchor = EvidenceAnchor(chain, keys[:2], batch_size=2)
    # No se usa para anclar: solo se declara el contrato de política.
    del anchor

    return {
        "schema": VECTOR_SCHEMA,
        "notice": "Vectores de prueba. No usar fuera de tests.",
        "ledger_schema": SCHEMA,
        "genesis_prev": GENESIS_PREV,
        "timestamp_ms": TIMESTAMP_MS,
        "keys": [
            {"seed": seed(byte), "public_key": public_hex(key(byte))}
            for byte in (0x00, 0x01, 0x02)
        ],
        "records": records,
        "payloads": payloads,
        "canonical": canonical,
        "merkle": merkle,
        "policy": policy.to_dict(),
        "block": first.to_dict(),
        "export": chain.to_export(),
        "inclusion_proof": inclusion,
        "heads": {"block_0": first.hybrid_hash, "block_1": second.hybrid_hash},
    }


def render() -> str:
    return json.dumps(build(), ensure_ascii=False, indent=2, sort_keys=True) + "\n"


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Vectores de conformidad del ledger TTS.")
    parser.add_argument("--check", action="store_true", help="comprueba sin escribir")
    args = parser.parse_args(argv)
    text = render()
    if args.check:
        if not OUT.exists():
            print(f"Faltan los vectores: {OUT}")
            return 1
        current = OUT.read_text(encoding="utf-8")
        if current != text:
            print("Los vectores están desactualizados. Ejecuta build_vectors.py.")
            return 1
        print(f"Vectores actualizados: {OUT}")
        return 0
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(text, encoding="utf-8", newline="\n")
    print(f"Vectores escritos: {OUT}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
