import pytest
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
from cryptography.hazmat.primitives.asymmetric.x25519 import X25519PrivateKey

from latido_g.envelope import open_, seal
from latido_g.ledger import federated_quorum, leaf, merkle_root, verify_merkle_proof, pub_hex


def test_malformed_merkle_proof_fails_closed():
    root = merkle_root([b"a", b"b"])
    assert verify_merkle_proof(b"a", [("zz", True)], root) is False  # hex inválido
    assert verify_merkle_proof(b"a", [(None, True)], root) is False  # tipo inválido
    assert verify_merkle_proof(b"a", [("00" * 32)], root) is False  # forma inválida


def test_overlapping_federation_memberships_are_rejected():
    k1, k2, k3 = "k1", "k2", "k3"
    with pytest.raises(ValueError):
        federated_quorum({"identidad": {k1, k2}, "gobernanza": {k2, k3}}, 1, 2)


def test_disjoint_federations_still_build_and_count_each_once():
    q = federated_quorum({"identidad": {"k1"}, "gobernanza": {"k2"}}, 1, 2)
    assert q({"k1", "k2"}) is True
    assert q({"k1"}) is False


def test_envelope_rejects_unsupported_version():
    recipient = X25519PrivateKey.generate()
    signer = Ed25519PrivateKey.generate()
    rpub = recipient.public_key().public_bytes(serialization.Encoding.Raw, serialization.PublicFormat.Raw)
    env = seal(b"payload", rpub, signer)
    trusted = {env["signer"]}
    assert open_(env, recipient, trusted) == b"payload"
    env["v"] = 2
    with pytest.raises(ValueError):
        open_(env, recipient, trusted)

def test_merkle_rejects_non_boolean_orientation_and_bad_sibling():
    from latido_g.ledger import merkle_proof, merkle_root, verify_merkle_proof
    items = [b"a", b"b", b"c", b"d"]
    root = merkle_root(items)
    proof = merkle_proof(items, 1)
    assert verify_merkle_proof(items[1], proof, root) is True
    assert verify_merkle_proof(items[1], [(sh, "false") for sh, _ in proof], root) is False
    assert verify_merkle_proof(items[1], [("ab", left) for _, left in proof], root) is False
