"""envelope.py - sobre de 3 capas (interpretacion propuesta; pendiente de la especificacion real de TAMV):
L1 contenido: ChaCha20-Poly1305.  L2 clave: X25519 efimero + HKDF-SHA256 (envoltura por destinatario).
L3 autenticidad/integridad: Ed25519 sobre (aad | nonce | pub efimera | ciphertext) + hash de anclaje para el ledger."""
import os, json, hashlib
from cryptography.hazmat.primitives.asymmetric.x25519 import X25519PrivateKey, X25519PublicKey
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey, Ed25519PublicKey
from cryptography.hazmat.primitives.ciphers.aead import ChaCha20Poly1305
from cryptography.hazmat.primitives.kdf.hkdf import HKDF
from cryptography.hazmat.primitives import hashes, serialization
RAW=dict(encoding=serialization.Encoding.Raw)
def _pub(k): return k.public_key().public_bytes(**RAW, format=serialization.PublicFormat.Raw)
INFO=b"TAMV:ENVELOPE:v1"

def seal(plaintext: bytes, recipient_x25519_pub: bytes, signer: Ed25519PrivateKey, aad: bytes=b""):
    eph=X25519PrivateKey.generate(); shared=eph.exchange(X25519PublicKey.from_public_bytes(recipient_x25519_pub))
    key=HKDF(hashes.SHA256(),32,salt=None,info=INFO).derive(shared)
    nonce=os.urandom(12); ct=ChaCha20Poly1305(key).encrypt(nonce,plaintext,aad)
    epub=_pub(eph); sig=signer.sign(INFO+aad+nonce+epub+ct)
    env={"v":1,"aad":aad.hex(),"nonce":nonce.hex(),"epk":epub.hex(),"ct":ct.hex(),"sig":sig.hex(),"signer":_pub(signer).hex()}
    env["anchor"]=hashlib.sha256(json.dumps(env,sort_keys=True,separators=(",",":")).encode()).hexdigest()
    return env

def open_(env: dict, recipient: X25519PrivateKey, trusted_signers: set):
    if env.get("v")!=1: raise ValueError("version de sobre no soportada")
    if env["signer"] not in trusted_signers: raise PermissionError("firmante no autorizado")
    aad,nonce,epk,ct=(bytes.fromhex(env[k]) for k in ("aad","nonce","epk","ct"))
    Ed25519PublicKey.from_public_bytes(bytes.fromhex(env["signer"])).verify(bytes.fromhex(env["sig"]),INFO+aad+nonce+epk+ct)
    shared=recipient.exchange(X25519PublicKey.from_public_bytes(epk))
    key=HKDF(hashes.SHA256(),32,salt=None,info=INFO).derive(shared)
    return ChaCha20Poly1305(key).decrypt(nonce,ct,aad)
