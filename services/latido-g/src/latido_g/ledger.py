"""ledger.py - doble cadena de hash (A/B) + Merkle + Ed25519 con quorum pluggable (umbral o federado)."""
import hashlib, time
from dataclasses import dataclass, field
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey, Ed25519PublicKey
from cryptography.hazmat.primitives import serialization
from cryptography.exceptions import InvalidSignature

def H(b): return hashlib.sha256(b).digest()
def u64(n): return n.to_bytes(8, "big")
def lp(b): return u64(len(b)) + b
TAG_A=b"TAMV:MD-BRANCH-A:PAYLOAD:v1"; TAG_B=b"TAMV:MD-BRANCH-B:STATE:v1"
TAG_BIND=b"TAMV:HYBRID_BIND:v1"; TAG_SIG=b"TAMV:BLOCK-SIG:v1"; GENESIS="00"*32

def md_chain(items, tag):
    s = H(tag)
    for i, it in enumerate(items): s = H(tag + s + u64(i) + lp(it))
    return H(tag + b"FINAL" + s + u64(len(items)))
def leaf(b): return H(b"\x00"+b)
def node(l, r): return H(b"\x01"+l+r)
def merkle_root(items):
    if not items: return H(b"TAMV:EMPTY-MERKLE")
    lvl=[leaf(x) for x in items]
    while len(lvl)>1:
        if len(lvl)%2: lvl.append(lvl[-1])
        lvl=[node(lvl[i],lvl[i+1]) for i in range(0,len(lvl),2)]
    return lvl[0]
def merkle_proof(items, index):
    lvl=[leaf(x) for x in items]; proof=[]; idx=index
    while len(lvl)>1:
        if len(lvl)%2: lvl.append(lvl[-1])
        sib=idx^1; proof.append((lvl[sib].hex(), sib<idx))
        lvl=[node(lvl[i],lvl[i+1]) for i in range(0,len(lvl),2)]; idx//=2
    return proof
def verify_merkle_proof(item, proof, root):
    """Devuelve False ante cualquier prueba malformada: nunca lanza excepciones."""
    try:
        cur=leaf(item)
        for sh, left in proof:
            if not isinstance(left,bool) or not isinstance(sh,str) or len(sh)!=64: return False
            sib=bytes.fromhex(sh); cur=node(sib,cur) if left else node(cur,sib)
        return cur==root
    except (TypeError, ValueError, AttributeError):
        return False
def pub_hex(priv): return priv.public_key().public_bytes(serialization.Encoding.Raw, serialization.PublicFormat.Raw).hex()

@dataclass
class Block:
    index: int; timestamp_ms: int; prev_hash: str; payload: list; state: list
    merkle_root: str=""; md_a: str=""; md_b: str=""; hybrid_hash: str=""
    signatures: dict=field(default_factory=dict)
    def compute(self):
        pa=[p.encode() for p in self.payload]; sb=[s.encode() for s in self.state]
        self.merkle_root=merkle_root(pa).hex(); self.md_a=md_chain(pa,TAG_A).hex(); self.md_b=md_chain(sb,TAG_B).hex()
        self.hybrid_hash=H(TAG_BIND+bytes.fromhex(self.md_a)+bytes.fromhex(self.md_b)+bytes.fromhex(self.merkle_root)
                           +bytes.fromhex(self.prev_hash)+u64(self.index)+u64(self.timestamp_ms)).hex()
    def sig_message(self): return TAG_SIG+bytes.fromhex(self.hybrid_hash)
    def sign(self, priv): self.signatures[pub_hex(priv)]=priv.sign(self.sig_message()).hex()

def threshold_quorum(t):
    return lambda valid: len(valid) >= t

def federated_quorum(federations, per_fed, min_fed):
    """federations: {nombre: set(pubkeys_hex)}; exige >=per_fed firmas validas en >=min_fed federaciones distintas.
    Una misma llave no puede pertenecer a dos federaciones: cada firma cuenta una sola vez."""
    seen=set()
    for members in federations.values():
        if seen & set(members): raise ValueError("membresias de federacion solapadas")
        seen|=set(members)
    def q(valid):
        ok=sum(1 for members in federations.values() if len(valid & members) >= per_fed)
        return ok >= min_fed
    return q

class Chain:
    def __init__(self, validators, quorum):
        self.validators={v if isinstance(v,str) else pub_hex(v) for v in validators}
        self.quorum=quorum; self.blocks=[]
    def valid_signers(self, b):
        ok=set()
        for pk,sig in b.signatures.items():
            if pk not in self.validators: continue
            try:
                Ed25519PublicKey.from_public_bytes(bytes.fromhex(pk)).verify(bytes.fromhex(sig), b.sig_message()); ok.add(pk)
            except (InvalidSignature, ValueError): pass
        return ok
    def add(self, payload, state, signers, ts_ms=None):
        prev=self.blocks[-1].hybrid_hash if self.blocks else GENESIS
        b=Block(len(self.blocks), ts_ms or int(time.time()*1000), prev, list(payload), list(state)); b.compute()
        for s in signers: b.sign(s)
        if not self.quorum(self.valid_signers(b)): raise PermissionError("quorum insuficiente: bloque rechazado (fail-closed)")
        self.blocks.append(b); return b
    def verify(self):
        prev=GENESIS
        for i,b in enumerate(self.blocks):
            if b.index!=i or b.prev_hash!=prev: return False
            c=Block(b.index,b.timestamp_ms,b.prev_hash,b.payload,b.state); c.compute()
            if (c.hybrid_hash,c.merkle_root,c.md_a,c.md_b)!=(b.hybrid_hash,b.merkle_root,b.md_a,b.md_b): return False
            if not self.quorum(self.valid_signers(b)): return False
            prev=b.hybrid_hash
        return True
