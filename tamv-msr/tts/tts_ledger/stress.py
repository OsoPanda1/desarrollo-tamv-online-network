"""Prueba de estrés reproducible del ledger híbrido TTS.

Uso:
    python -m tts_ledger stress --blocks 60 --items 50 \
        --validators 5 --threshold 3 --tamper 50

Los resultados son de una sola ejecución en un solo equipo. No son un
benchmark de red distribuida, no miden latencia entre nodos y no acreditan
producción.
"""

from __future__ import annotations

import argparse
import json
import math
import os
import platform
import random
import statistics
import sys
import time
from dataclasses import asdict, dataclass
from datetime import datetime, timedelta, timezone
from typing import Any

from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey

from .bridge import EvidenceAnchor, EvidenceRecord
from .canonical import canonical_bytes, sha256_hex
from .chain import Chain

BASE_TIMESTAMP = datetime(2026, 12, 5, 12, 0, 0, tzinfo=timezone.utc)


class StressError(ValueError):
    """Parámetros de estrés inválidos."""


@dataclass
class StressResult:
    schema: str
    measured_at: str
    parameters: dict[str, int]
    environment: dict[str, Any]
    results: dict[str, Any]
    notes: list[str]

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


def _validate(blocks: int, items: int, validators: int, threshold: int, tamper: int) -> None:
    for name, value in (
        ("blocks", blocks),
        ("items", items),
        ("validators", validators),
    ):
        if isinstance(value, bool) or not isinstance(value, int) or value < 1:
            raise StressError(f"{name} debe ser un entero >= 1")
    if isinstance(threshold, bool) or not isinstance(threshold, int):
        raise StressError("threshold debe ser un entero")
    if not 1 <= threshold <= validators:
        raise StressError("threshold debe cumplir 1 <= threshold <= validators")
    if isinstance(tamper, bool) or not isinstance(tamper, int) or tamper < 0:
        raise StressError("tamper debe ser un entero >= 0")


def _timestamp(index: int) -> str:
    moment = BASE_TIMESTAMP + timedelta(milliseconds=index)
    return moment.strftime("%Y-%m-%dT%H:%M:%S.") + f"{moment.microsecond // 1000:03d}Z"


def _record(index: int, seed: int) -> EvidenceRecord:
    allow = index % 9 != 0
    return EvidenceRecord(
        timestamp=_timestamp(index),
        request_id=f"req-{index:08d}",
        actor_id=f"actor-{index % 17:03d}",
        decision="ALLOW" if allow else "DENY",
        reason="POLICY_ALLOW" if allow else "POLICY_DENY",
        # El texto original no se guarda ni se transporta: solo su hash.
        text_hash=sha256_hex(f"tts-secret:{seed}:{index}".encode("utf-8")),
        fft_peak_bin=index % 1024,
        quarantine=() if allow else ("REVIEW",),
    )


def _p95(values: list[float]) -> float:
    if not values:
        return 0.0
    ordered = sorted(values)
    position = max(0, math.ceil(0.95 * len(ordered)) - 1)
    return ordered[position]


def _tamper_once(chain: Chain, rng: random.Random) -> bool:
    """Altera un campo, verifica y restaura. Devuelve True si se detectó."""

    if not chain.blocks:
        return False
    block = rng.choice(chain.blocks)
    operation = rng.choice(("payload", "state", "signature", "hybrid_hash", "prev_hash"))
    if operation == "payload":
        index = rng.randrange(len(block.payload))
        old = block.payload[index]
        block.payload[index] = old + " "
        try:
            return not chain.verify()
        finally:
            block.payload[index] = old
    if operation == "state":
        index = rng.randrange(len(block.state))
        old = block.state[index]
        block.state[index] = old + " "
        try:
            return not chain.verify()
        finally:
            block.state[index] = old
    if operation == "signature":
        if not block.signatures:
            return False
        public_key = rng.choice(list(block.signatures))
        old = block.signatures[public_key]
        block.signatures[public_key] = "00" * 64
        try:
            return not chain.verify()
        finally:
            block.signatures[public_key] = old
    if operation == "hybrid_hash":
        old = block.hybrid_hash
        block.hybrid_hash = "11" * 32
        try:
            return not chain.verify()
        finally:
            block.hybrid_hash = old
    old = block.prev_hash
    block.prev_hash = "11" * 32
    try:
        return not chain.verify()
    finally:
        block.prev_hash = old


def run_stress(
    blocks: int = 60,
    items: int = 50,
    validators: int = 5,
    threshold: int = 3,
    tamper: int = 50,
    seed: int = 0,
) -> StressResult:
    _validate(blocks, items, validators, threshold, tamper)
    rng = random.Random(seed)
    keys = [Ed25519PrivateKey.generate() for _ in range(validators)]
    chain = Chain(keys, threshold)
    anchor = EvidenceAnchor(chain, keys[:threshold], batch_size=items)

    total_records = blocks * items
    latencies: list[float] = []
    start = time.perf_counter()
    for index in range(total_records):
        record = _record(index, seed)
        tick = time.perf_counter()
        anchor.submit(record)
        elapsed = time.perf_counter() - tick
        if anchor.pending_count == 0:
            latencies.append(elapsed)
    if anchor.pending:
        anchor.flush()
    elapsed_total = time.perf_counter() - start

    verify_start = time.perf_counter()
    chain_valid = chain.verify()
    verify_elapsed = time.perf_counter() - verify_start

    tamper_detected = 0
    tamper_total = 0
    for _ in range(tamper):
        tamper_total += 1
        if _tamper_once(chain, rng):
            tamper_detected += 1
    restored = chain.verify()

    threshold_rejections: list[bool] = []
    for count in range(threshold):
        fresh = Chain(keys, threshold)
        try:
            fresh.add(["x"], ["s"], keys[:count])
            threshold_rejections.append(False)
        except PermissionError:
            threshold_rejections.append(True)

    outsider = Ed25519PrivateKey.generate()
    try:
        Chain(keys, threshold).add(["x"], ["s"], [outsider])
        outsider_rejected = False
    except PermissionError:
        outsider_rejected = True

    if validators >= 2:
        try:
            Chain(keys, 2).add(["x"], ["s"], [keys[0], keys[0]])
            duplicate_counts_once = False
        except PermissionError:
            duplicate_counts_once = True
    else:
        duplicate_counts_once = None

    proof = anchor.prove(0, 0)
    proof_valid = anchor.verify_proof(proof)
    tampered_proof = dict(proof)
    tampered_proof["item"] = tampered_proof["item"] + " "
    proof_tamper_rejected = not anchor.verify_proof(tampered_proof)

    latencies_ms = [value * 1000.0 for value in latencies]
    results = {
        "records": total_records,
        "blocks_created": len(chain.blocks),
        "elapsed_seconds": round(elapsed_total, 6),
        "records_per_second": round(total_records / elapsed_total, 2) if elapsed_total else None,
        "block_latency_ms": {
            "mean": round(statistics.fmean(latencies_ms), 4) if latencies_ms else None,
            "p95": round(_p95(latencies_ms), 4) if latencies_ms else None,
            "max": round(max(latencies_ms), 4) if latencies_ms else None,
        },
        "chain_verify_seconds": round(verify_elapsed, 6),
        "chain_valid": chain_valid,
        "tamper_detected": tamper_detected,
        "tamper_total": tamper_total,
        "tamper_all_detected": tamper_detected == tamper_total,
        "chain_valid_after_tamper_restore": restored,
        "threshold_rejections": threshold_rejections,
        "threshold_rejected_below_t": all(threshold_rejections),
        "outsider_rejected": outsider_rejected,
        "duplicate_signer_counts_once": duplicate_counts_once,
        "merkle_proof_valid": proof_valid,
        "merkle_tamper_rejected": proof_tamper_rejected,
        "head": chain.head(),
        "policy_digest": sha256_hex(canonical_bytes(anchor.policy.to_dict())),
    }

    return StressResult(
        schema="tamv-tts-stress-result/v1",
        measured_at=datetime.now(timezone.utc).isoformat(),
        parameters={
            "blocks": blocks,
            "items": items,
            "validators": validators,
            "threshold": threshold,
            "tamper": tamper,
            "seed": seed,
        },
        environment={
            "python": sys.version.split()[0],
            "platform": platform.platform(),
            "machine": platform.machine(),
            "processor": platform.processor(),
            "cpu_count": os.cpu_count(),
        },
        results=results,
        notes=[
            "Una sola ejecución en un solo equipo; no es un benchmark de red distribuida.",
            "Los registros son sintéticos y solo contienen metadatos y hashes SHA-256.",
            "No se midió consenso, replicación, latencia entre nodos ni disponibilidad.",
            "El resultado no acredita producción, auditoría externa ni valor real.",
        ],
    )


def result_to_json(result: StressResult) -> str:
    return json.dumps(result.to_dict(), ensure_ascii=False, indent=2) + "\n"


def _print_human(result: StressResult) -> None:
    parameters = result.parameters
    results = result.results
    print(
        "registros={records} bloques={blocks_created} tiempo={elapsed_seconds:.2f}s "
        "{records_per_second:.0f} reg/s".format(**results)
    )
    latency = results["block_latency_ms"]
    print(
        "latencia por bloque ms: media={mean:.2f} p95={p95:.2f} max={max:.2f}".format(
            **latency
        )
    )
    print(
        "verify cadena completa: {chain_valid} en {chain_verify_seconds:.4f}s".format(
            **results
        )
    )
    print(
        "manipulaciones detectadas: {tamper_detected}/{tamper_total}".format(**results)
    )
    print(
        "umbral <{threshold}: rechazo {threshold_rejected_below_t}; "
        "firmante ajeno rechazado: {outsider_rejected}".format(
            threshold=parameters["threshold"], **results
        )
    )
    print(
        "firma repetida cuenta una vez: {duplicate_signer_counts_once}".format(**results)
    )
    print(
        "Merkle valido: {merkle_proof_valid}; prueba alterada rechazada: "
        "{merkle_tamper_rejected}".format(**results)
    )
    print("cabeza: " + results["head"])
    print(
        "Nota: una sola ejecución y un solo equipo; no representa una red distribuida."
    )


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="python -m tts_ledger stress",
        description="Prueba de estrés del ledger híbrido TTS.",
    )
    parser.add_argument("--blocks", type=int, default=60)
    parser.add_argument("--items", type=int, default=50)
    parser.add_argument("--validators", type=int, default=5)
    parser.add_argument("--threshold", type=int, default=3)
    parser.add_argument("--tamper", type=int, default=50)
    parser.add_argument("--seed", type=int, default=0)
    parser.add_argument("--json", action="store_true", help="salida JSON")
    parser.add_argument("--out", help="escribe el resultado JSON en este archivo")
    return parser


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    try:
        result = run_stress(
            blocks=args.blocks,
            items=args.items,
            validators=args.validators,
            threshold=args.threshold,
            tamper=args.tamper,
            seed=args.seed,
        )
    except (StressError, ValueError) as error:
        print(f"error: {error}", file=sys.stderr)
        return 2
    text = result_to_json(result)
    if args.out:
        with open(args.out, "w", encoding="utf-8") as handle:
            handle.write(text)
    if args.json:
        print(text, end="")
    else:
        _print_human(result)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
