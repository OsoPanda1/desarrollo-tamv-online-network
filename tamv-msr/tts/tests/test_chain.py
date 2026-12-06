import pytest
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey

from tts_ledger import EMPTY_ROOT, CanonicalError
from tts_ledger.canonical import canonical_bytes, u64
from tts_ledger.chain import (
    GENESIS_PREV,
    TAG_A,
    TAG_B,
    Chain,
    block_inclusion_proof,
    md_chain,
    pub_hex,
    verify_inclusion_proof,
)
from tts_ledger.merkle import proof as merkle_proof
from tts_ledger.merkle import root as merkle_root
from tts_ledger.merkle import verify as verify_merkle


def keys(count=3):
    return [Ed25519PrivateKey.generate() for _ in range(count)]


def chain_with_blocks(threshold=2):
    validators = keys(3)
    chain = Chain(validators, threshold)
    chain.add(["a", "b"], ["state-1"], validators[:threshold], ts_ms=1)
    chain.add(["c"], ["state-2"], validators[:threshold], ts_ms=2)
    return chain, validators


def test_valid_chain_verifies_and_links():
    chain, _ = chain_with_blocks()
    assert chain.verify() is True
    assert len(chain.blocks) == 2
    assert chain.blocks[0].prev_hash == GENESIS_PREV
    assert chain.blocks[1].prev_hash == chain.blocks[0].hybrid_hash
    assert chain.head() == chain.blocks[-1].hybrid_hash


def test_threshold_enforced():
    validators = keys(3)
    with pytest.raises(PermissionError):
        Chain(validators, 2).add(["a"], ["s"], validators[:1])


def test_outsider_signature_does_not_count():
    validators = keys(3)
    outsider = Ed25519PrivateKey.generate()
    with pytest.raises(PermissionError):
        Chain(validators, 1).add(["a"], ["s"], [outsider])


def test_duplicate_signer_counts_once():
    validators = keys(3)
    with pytest.raises(PermissionError):
        Chain(validators, 2).add(["a"], ["s"], [validators[0], validators[0]])
    single = Chain(validators, 1)
    block = single.add(["a"], ["s"], [validators[0], validators[0]])
    assert single.valid_sigs(block) == 1
    assert single.verify() is True


def test_tamper_payload_is_detected():
    chain, _ = chain_with_blocks()
    chain.blocks[0].payload[0] = "changed"
    assert chain.verify() is False


def test_tamper_state_is_detected():
    chain, _ = chain_with_blocks()
    chain.blocks[1].state[0] = "changed"
    assert chain.verify() is False


def test_tamper_signature_is_detected():
    chain, _ = chain_with_blocks()
    public_key = next(iter(chain.blocks[1].signatures))
    chain.blocks[1].signatures[public_key] = "00" * 64
    assert chain.verify() is False


def test_tamper_hybrid_hash_is_detected():
    chain, _ = chain_with_blocks()
    chain.blocks[0].hybrid_hash = "11" * 32
    assert chain.verify() is False


def test_tamper_previous_hash_is_detected():
    chain, _ = chain_with_blocks()
    chain.blocks[0].prev_hash = "11" * 32
    assert chain.verify() is False


def test_domain_separation_a_and_b():
    assert md_chain([b"x"], TAG_A) != md_chain([b"x"], TAG_B)


def test_empty_chain_is_not_a_literal_item():
    assert md_chain([], TAG_A) != md_chain([b"EMPTY_A"], TAG_A)


def test_empty_payload_is_rejected():
    validators = keys(3)
    with pytest.raises(ValueError):
        Chain(validators, 2).add([], ["s"], validators[:2])


def test_export_roundtrip_and_public_only_verification():
    chain, validators = chain_with_blocks()
    exported = chain.to_export()
    assert exported["threshold"] == 2
    assert len(exported["validators"]) == 3
    assert "private" not in str(exported).lower()

    public_chain = Chain([pub_hex(key) for key in validators], 2)
    assert public_chain.verify() is True
    restored = Chain.from_export(exported)
    assert restored.verify() is True
    assert restored.head() == chain.head()


def test_export_tamper_is_rejected():
    chain, _ = chain_with_blocks()
    exported = chain.to_export()
    exported["blocks"][0]["payload"][0] = "changed"
    with pytest.raises(ValueError):
        Chain.from_export(exported)


def test_inclusion_proof_valid_and_tampered():
    chain, _ = chain_with_blocks()
    proof = block_inclusion_proof(chain.blocks[0], 1)
    assert verify_inclusion_proof(proof) is True
    tampered = dict(proof)
    tampered["item"] = "changed"
    assert verify_inclusion_proof(tampered) is False


@pytest.mark.parametrize("size", range(1, 9))
def test_merkle_proofs_for_odd_and_even_trees(size):
    values = [f"leaf-{index}".encode() for index in range(size)]
    expected = merkle_root(values)
    for index in range(size):
        path = merkle_proof(values, index)
        assert verify_merkle(values[index], path, expected.hex()) is True
        assert verify_merkle(b"other", path, expected.hex()) is False


def test_empty_merkle_root():
    assert merkle_root([]) == EMPTY_ROOT


def test_canonical_rejects_floats_and_unsafe_integers():
    with pytest.raises(CanonicalError):
        canonical_bytes({"x": 1.5})
    with pytest.raises(CanonicalError):
        canonical_bytes({"x": 2**53})
    with pytest.raises(CanonicalError):
        canonical_bytes({1: "x"})


def test_u64_rejects_negative_and_overflow():
    with pytest.raises(ValueError):
        u64(-1)
    with pytest.raises(ValueError):
        u64(2**64)
