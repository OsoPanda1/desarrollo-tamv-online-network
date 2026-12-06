"""Canonicalización restringida y utilidades de hash del ledger TTS.

No se declara compatibilidad completa con RFC 8785/JCS. El subconjunto aceptado
es deliberadamente pequeño: null, booleanos, enteros seguros, cadenas UTF-8,
listas y objetos con claves textuales. No se aceptan flotantes, NaN, infinitos
ni enteros fuera del rango seguro de JavaScript.
"""

from __future__ import annotations

import hashlib
import json
from typing import Any

MAX_DEPTH = 8
MAX_STRING = 8192
MAX_SAFE_INTEGER = 2**53 - 1


class CanonicalError(ValueError):
    """El valor no pertenece al subconjunto canónico admitido."""


def _check(value: Any, depth: int = 0) -> None:
    if depth > MAX_DEPTH:
        raise CanonicalError("anidamiento excesivo")
    if value is None or isinstance(value, bool):
        return
    if isinstance(value, int):
        if not -MAX_SAFE_INTEGER <= value <= MAX_SAFE_INTEGER:
            raise CanonicalError("entero fuera del rango seguro")
        return
    if isinstance(value, float):
        raise CanonicalError("no se admiten flotantes")
    if isinstance(value, str):
        if len(value) > MAX_STRING:
            raise CanonicalError("cadena demasiado larga")
        try:
            value.encode("utf-8")
        except UnicodeError as error:
            raise CanonicalError("cadena no codificable en UTF-8") from error
        return
    if isinstance(value, list):
        for item in value:
            _check(item, depth + 1)
        return
    if isinstance(value, dict):
        for key, item in value.items():
            if not isinstance(key, str):
                raise CanonicalError("clave no textual")
            _check(key, depth + 1)
            _check(item, depth + 1)
        return
    raise CanonicalError(f"tipo no admitido: {type(value).__name__}")


def canonical_bytes(value: Any) -> bytes:
    """Devuelve JSON canónico restringido, codificado en UTF-8."""

    _check(value)
    return json.dumps(
        value,
        sort_keys=True,
        separators=(",", ":"),
        ensure_ascii=False,
        allow_nan=False,
    ).encode("utf-8")


def canonical_str(value: Any) -> str:
    return canonical_bytes(value).decode("utf-8")


def H(data: bytes) -> bytes:
    return hashlib.sha256(data).digest()


def sha256_hex(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def u64(number: int) -> bytes:
    if isinstance(number, bool) or not isinstance(number, int):
        raise ValueError("u64 requiere un entero")
    if not 0 <= number < 2**64:
        raise ValueError("u64 fuera de rango")
    return number.to_bytes(8, "big")


def lp(data: bytes) -> bytes:
    if not isinstance(data, bytes):
        raise TypeError("lp requiere bytes")
    return u64(len(data)) + data
