"""Árbol Merkle con separación de dominios y ascenso de nodos impares.

Convención:
- hoja = SHA-256(0x00 || valor)
- nodo = SHA-256(0x01 || izquierda || derecha)
- un nodo impar asciende sin duplicarse

La convención de no duplicar el último nodo evita la ambigüedad clásica de
árboles que duplican hojas para completar pares. No se declara resistencia a
colisiones más allá de SHA-256 ni se sustituye una auditoría criptográfica.
"""

from __future__ import annotations

from collections.abc import Sequence
from typing import TypedDict

from .canonical import H

EMPTY_ROOT = H(b"TAMV:TTS:EMPTY-MERKLE:v1")
MAX_PROOF_STEPS = 64


class MerkleStep(TypedDict):
    sibling: str
    left: bool


def leaf(value: bytes) -> bytes:
    if not isinstance(value, bytes):
        raise TypeError("la hoja debe ser bytes")
    return H(b"\x00" + value)


def node(left: bytes, right: bytes) -> bytes:
    if not isinstance(left, bytes) or not isinstance(right, bytes):
        raise TypeError("los nodos deben ser bytes")
    return H(b"\x01" + left + right)


def root(values: Sequence[bytes]) -> bytes:
    if not values:
        return EMPTY_ROOT
    level = [leaf(value) for value in values]
    while len(level) > 1:
        next_level = [
            node(level[index], level[index + 1])
            for index in range(0, len(level) - 1, 2)
        ]
        if len(level) % 2:
            next_level.append(level[-1])
        level = next_level
    return level[0]


def proof(values: Sequence[bytes], index: int) -> list[MerkleStep]:
    if not isinstance(index, int) or isinstance(index, bool):
        raise TypeError("el índice debe ser entero")
    if not 0 <= index < len(values):
        raise IndexError("índice fuera del árbol Merkle")
    level = [leaf(value) for value in values]
    current = index
    path: list[MerkleStep] = []
    while len(level) > 1:
        sibling = current ^ 1
        if sibling < len(level):
            path.append({"sibling": level[sibling].hex(), "left": sibling < current})
        next_level = [
            node(level[position], level[position + 1])
            for position in range(0, len(level) - 1, 2)
        ]
        if len(level) % 2:
            next_level.append(level[-1])
        level = next_level
        current //= 2
    if len(path) > MAX_PROOF_STEPS:
        raise ValueError("prueba Merkle demasiado profunda")
    return path


def verify(value: bytes, path: Sequence[MerkleStep], expected_root: str) -> bool:
    try:
        if not isinstance(expected_root, str) or len(expected_root) != 64:
            return False
        bytes.fromhex(expected_root)
        if len(path) > MAX_PROOF_STEPS:
            return False
        current = leaf(value)
        for step in path:
            if not isinstance(step, dict):
                return False
            sibling = step.get("sibling")
            left = step.get("left")
            if not isinstance(sibling, str) or len(sibling) != 64:
                return False
            if not isinstance(left, bool):
                return False
            sibling_bytes = bytes.fromhex(sibling)
            current = node(sibling_bytes, current) if left else node(current, sibling_bytes)
        return current.hex() == expected_root.lower()
    except (TypeError, ValueError):
        return False
