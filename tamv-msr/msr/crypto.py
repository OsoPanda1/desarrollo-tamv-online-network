"""Firma híbrida Ed25519 + ML-DSA-65 (FIPS 204). Ambas deben ser válidas."""
import json
import os
import re

from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives import serialization as ser
from cryptography.hazmat.primitives.asymmetric import ed25519, mldsa
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.scrypt import Scrypt

from .codec import H, Rejected, canonical

DID_PREFIX = "did:tamv:nvida:"


# Hex exacto en minúsculas: sin espacios ni variantes que cambien los bytes guardados.
LENGTHS = {"public": {"ed25519": 64, "mldsa65": 3904},
           "signature": {"ed25519": 128, "mldsa65": 6618}}


def _strict(kind: str, obj: dict):
    for name, length in LENGTHS[kind].items():
        if not re.fullmatch(f"[0-9a-f]{{{length}}}", obj[name]):
            raise ValueError(f"{kind} {name}")


def did_of(public: dict) -> str:
    _strict("public", public)
    raw = bytes.fromhex(public["ed25519"]) + bytes.fromhex(public["mldsa65"])
    return DID_PREFIX + H(b"tamv-msr/did/v1", raw)[:40]


def did_of_safe(public: dict) -> str:
    try:
        return did_of(public)
    except (ValueError, KeyError, TypeError):
        raise Rejected("BAD_SIGNATURE", "clave pública inválida")


def _message(domain: str, value) -> bytes:
    return b"tamv-msr/v1/" + domain.encode() + b"\x00" + canonical(value)


class Keypair:
    def __init__(self, ed_seed: bytes, ml_seed: bytes):
        self._ed_seed, self._ml_seed = ed_seed, ml_seed
        self._ed = ed25519.Ed25519PrivateKey.from_private_bytes(ed_seed)
        self._ml = mldsa.MLDSA65PrivateKey.from_seed_bytes(ml_seed)
        raw = (ser.Encoding.Raw, ser.PublicFormat.Raw)
        self.public = {
            "ed25519": self._ed.public_key().public_bytes(*raw).hex(),
            "mldsa65": self._ml.public_key().public_bytes_raw().hex(),
        }
        self.did = did_of(self.public)

    @classmethod
    def generate(cls):
        return cls(os.urandom(32), os.urandom(32))

    def sign(self, domain: str, value) -> dict:
        message = _message(domain, value)
        return {"signer": self.did, "ed25519": self._ed.sign(message).hex(),
                "mldsa65": self._ml.sign(message).hex()}

    # --- archivos de clave -------------------------------------------------
    def save(self, path, passphrase: str | None):
        secret = self._ed_seed + self._ml_seed
        doc = {"did": self.did, "public": self.public}
        if passphrase:
            salt, nonce = os.urandom(16), os.urandom(12)
            key = Scrypt(salt=salt, length=32, n=2**15, r=8, p=1).derive(passphrase.encode())
            doc["encrypted"] = {"salt": salt.hex(), "nonce": nonce.hex(),
                                "data": AESGCM(key).encrypt(nonce, secret, self.did.encode()).hex()}
        else:
            doc["plaintext_secret"] = secret.hex()
        fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
        with os.fdopen(fd, "w") as handle:
            json.dump(doc, handle, indent=2)

    @classmethod
    def load(cls, path, passphrase: str | None = None):
        with open(path) as handle:
            doc = json.load(handle)
        if "encrypted" in doc:
            if not passphrase:
                raise Rejected("KEY_LOCKED", "define MSR_PASSPHRASE")
            box = doc["encrypted"]
            key = Scrypt(salt=bytes.fromhex(box["salt"]), length=32, n=2**15, r=8,
                         p=1).derive(passphrase.encode())
            try:
                secret = AESGCM(key).decrypt(bytes.fromhex(box["nonce"]),
                                             bytes.fromhex(box["data"]), doc["did"].encode())
            except Exception:
                raise Rejected("KEY_LOCKED", "contraseña incorrecta o archivo alterado")
        else:
            secret = bytes.fromhex(doc["plaintext_secret"])
        pair = cls(secret[:32], secret[32:])
        if pair.did != doc["did"]:
            raise Rejected("KEY_CORRUPT", str(path))
        return pair


def verify(public: dict, domain: str, value, signature: dict) -> None:
    message = _message(domain, value)
    try:
        _strict("public", public)
        _strict("signature", signature)
        ed25519.Ed25519PublicKey.from_public_bytes(bytes.fromhex(public["ed25519"])).verify(
            bytes.fromhex(signature["ed25519"]), message)
        mldsa.MLDSA65PublicKey.from_public_bytes(bytes.fromhex(public["mldsa65"])).verify(
            bytes.fromhex(signature["mldsa65"]), message)
    except (InvalidSignature, ValueError, KeyError, TypeError):
        raise Rejected("BAD_SIGNATURE", "se requieren Ed25519 y ML-DSA-65 válidas")
