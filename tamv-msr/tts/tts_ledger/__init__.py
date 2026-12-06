"""Ledger híbrido de evidencia TTS de TAMV MSR.

Piloto local: doble rama A/B, Merkle SHA-256, firmas Ed25519 con umbral t-de-n.
No es una red distribuida, no tiene consenso, no custodia claves y no ha sido
auditado externamente.
"""

from .bridge import EvidenceAnchor, EvidenceRecord, EvidenceRecordError, PolicyState
from .canonical import CanonicalError, canonical_bytes, canonical_str, sha256_hex
from .chain import (
    GENESIS_PREV,
    SCHEMA,
    Block,
    Chain,
    block_inclusion_proof,
    md_chain,
    verify_inclusion_proof,
)
from .merkle import EMPTY_ROOT, proof as merkle_proof, root as merkle_root, verify as verify_merkle

__version__ = "0.1.0"

__all__ = [
    "Block",
    "CanonicalError",
    "Chain",
    "EMPTY_ROOT",
    "EvidenceAnchor",
    "EvidenceRecord",
    "EvidenceRecordError",
    "GENESIS_PREV",
    "PolicyState",
    "SCHEMA",
    "block_inclusion_proof",
    "canonical_bytes",
    "canonical_str",
    "md_chain",
    "merkle_proof",
    "merkle_root",
    "sha256_hex",
    "verify_inclusion_proof",
    "verify_merkle",
]
