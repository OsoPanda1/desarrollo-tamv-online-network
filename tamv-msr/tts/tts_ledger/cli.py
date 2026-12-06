"""CLI del ledger híbrido TTS."""

from __future__ import annotations

import argparse
import json
import sys
from typing import Any

from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey

from . import __version__
from .bridge import EvidenceAnchor
from .chain import Chain, block_inclusion_proof, verify_inclusion_proof
from .stress import StressError, _print_human, _record, result_to_json, run_stress


def _load_bundle(path: str) -> Chain:
    with open(path, encoding="utf-8") as handle:
        document = json.load(handle)
    return Chain.from_export(document)


def _demo(out: str | None) -> int:
    keys = [Ed25519PrivateKey.generate() for _ in range(3)]
    chain = Chain(keys, 2)
    anchor = EvidenceAnchor(chain, keys[:2], batch_size=2)
    for index in range(5):
        anchor.submit(_record(index, seed=2026))
    if anchor.pending:
        anchor.flush()
    proof = anchor.prove(0, 0)
    summary: dict[str, Any] = {
        "schema": "tamv-tts-demo/v1",
        "chain_valid": chain.verify(),
        "blocks": len(chain.blocks),
        "records": sum(len(block.payload) for block in chain.blocks),
        "threshold": chain.threshold,
        "validators": len(chain.validators),
        "head": chain.head(),
        "merkle_root": chain.blocks[0].merkle_root,
        "hybrid_hash": chain.blocks[0].hybrid_hash,
        "merkle_proof_valid": verify_inclusion_proof(proof),
        "policy_digest_branch_b": chain.blocks[0].md_b,
        "note": (
            "Demo local. No hay texto en claro en la rama A. "
            "No es producción ni consenso distribuido."
        ),
    }
    if out:
        with open(out, "w", encoding="utf-8") as handle:
            json.dump(chain.to_export(), handle, ensure_ascii=False, indent=2)
            handle.write("\n")
        summary["export"] = out
    print(json.dumps(summary, ensure_ascii=False, indent=2))
    return 0


def _stress(args: argparse.Namespace) -> int:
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


def _verify(args: argparse.Namespace) -> int:
    try:
        chain = _load_bundle(args.bundle)
    except (OSError, ValueError, TypeError, json.JSONDecodeError) as error:
        print(json.dumps({"valid": False, "error": str(error)}, ensure_ascii=False))
        return 1
    print(
        json.dumps(
            {
                "valid": True,
                "schema": "tamv-tts-hybrid-ledger/v1",
                "blocks": len(chain.blocks),
                "threshold": chain.threshold,
                "validators": len(chain.validators),
                "head": chain.head(),
            },
            ensure_ascii=False,
            indent=2,
        )
    )
    return 0


def _prove(args: argparse.Namespace) -> int:
    try:
        chain = _load_bundle(args.bundle)
        proof = block_inclusion_proof(chain.blocks[args.block], args.item)
    except (OSError, ValueError, TypeError, IndexError, json.JSONDecodeError) as error:
        print(f"error: {error}", file=sys.stderr)
        return 1
    if args.verify:
        proof["valid"] = verify_inclusion_proof(proof)
        if not proof["valid"]:
            return 1
    print(json.dumps(proof, ensure_ascii=False, indent=2))
    return 0


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="python -m tts_ledger",
        description="Ledger híbrido de evidencia TTS (piloto local).",
    )
    parser.add_argument("--version", action="version", version=__version__)
    subparsers = parser.add_subparsers(dest="command", required=True)

    demo = subparsers.add_parser("demo", help="crea una cadena de demostración")
    demo.add_argument("--out", help="exporta la cadena a JSON")

    stress = subparsers.add_parser("stress", help="ejecuta la prueba de estrés")
    stress.add_argument("--blocks", type=int, default=60)
    stress.add_argument("--items", type=int, default=50)
    stress.add_argument("--validators", type=int, default=5)
    stress.add_argument("--threshold", type=int, default=3)
    stress.add_argument("--tamper", type=int, default=50)
    stress.add_argument("--seed", type=int, default=0)
    stress.add_argument("--json", action="store_true")
    stress.add_argument("--out", help="escribe el resultado JSON")

    verify = subparsers.add_parser("verify", help="verifica una cadena exportada")
    verify.add_argument("bundle")

    prove = subparsers.add_parser("prove", help="genera una prueba de inclusión")
    prove.add_argument("bundle")
    prove.add_argument("--block", type=int, default=0)
    prove.add_argument("--item", type=int, default=0)
    prove.add_argument("--verify", action="store_true")

    return parser


def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    if args.command == "demo":
        return _demo(args.out)
    if args.command == "stress":
        return _stress(args)
    if args.command == "verify":
        return _verify(args)
    if args.command == "prove":
        return _prove(args)
    parser.error("comando desconocido")
    return 2


if __name__ == "__main__":
    raise SystemExit(main())
