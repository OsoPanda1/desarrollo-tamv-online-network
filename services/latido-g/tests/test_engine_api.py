import base64
import hashlib
import json
import os
import time
import urllib.error
import urllib.request
from pathlib import Path

import pytest
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey

from latido_g import http_api
from latido_g.engine_api import EngineAPI, request_signing_bytes
from latido_g.federations import CANONICAL_FEDERATION_IDS
from latido_g.ledger import Block, GENESIS


def _public_hex(key):
    return key.public_key().public_bytes(
        serialization.Encoding.Raw, serialization.PublicFormat.Raw
    ).hex()


def _signed_headers(key_id, private_key, method, path, body=b"", server_epoch="", nonce=None):
    timestamp = str(int(time.time()))
    nonce = nonce or base64.urlsafe_b64encode(os.urandom(18)).decode().rstrip("=")
    body_hash = hashlib.sha256(body).hexdigest()
    message = request_signing_bytes(method, path, timestamp, nonce, body_hash, key_id, server_epoch)
    signature = base64.urlsafe_b64encode(private_key.sign(message)).decode().rstrip("=")
    return {
        "X-TAMV-Server-Epoch": server_epoch,
        "X-TAMV-Key-ID": key_id,
        "X-TAMV-Timestamp": timestamp,
        "X-TAMV-Nonce": nonce,
        "X-TAMV-Body-SHA256": body_hash,
        "X-TAMV-Signature": signature,
    }


def _call(base, path, method="GET", body=b"", headers=None):
    data = body if method != "GET" else None
    request = urllib.request.Request(base + path, data=data, method=method)
    if method == "POST":
        request.add_header("Content-Type", "application/json")
    for key, value in (headers or {}).items():
        request.add_header(key, value)
    try:
        with urllib.request.urlopen(request, timeout=10) as response:
            return response.status, response.read(), dict(response.headers)
    except urllib.error.HTTPError as error:
        return error.code, error.read(), dict(error.headers)


def _node_key(federation):
    key = Ed25519PrivateKey.generate()
    return key, {
        "key_id": f"node-{federation}",
        "public_key": _public_hex(key),
        "role": "node",
        "federation": federation,
        "status": "active",
    }


@pytest.fixture
def configured_server(monkeypatch, tmp_path):
    reader = Ed25519PrivateKey.generate()
    operator = Ed25519PrivateKey.generate()
    timeup = Ed25519PrivateKey.generate()
    nodes = {federation: _node_key(federation) for federation in CANONICAL_FEDERATION_IDS}
    keys = [
        {"key_id": "reader-1", "public_key": _public_hex(reader), "role": "reader", "status": "active"},
        {"key_id": "operator-1", "public_key": _public_hex(operator), "role": "operator", "status": "active"},
        *[record for _, record in nodes.values()],
    ]
    monkeypatch.setenv("LATIDO_G_API_KEYS_JSON", json.dumps({"keys": keys}))
    monkeypatch.setenv("LATIDO_G_FEDERATIONS_JSON", json.dumps({
        "defined": list(CANONICAL_FEDERATION_IDS),
        "pending_definition_count": 0,
        "require_all_defined_populated": True,
        "per_federation_threshold": 1,
        "min_federations": 2,
    }))
    monkeypatch.setenv("LATIDO_G_TIMEUP_PRIVATE_KEY_PEM",
                       timeup.private_bytes(serialization.Encoding.PEM,
                                            serialization.PrivateFormat.PKCS8,
                                            serialization.NoEncryption()).decode())
    ledger_path = tmp_path / "ledger.jsonl"
    monkeypatch.setenv("LATIDO_G_LEDGER_PATH", str(ledger_path))
    monkeypatch.setenv("LATIDO_G_TOKEN", "t" * 40)

    server = http_api.make_server("127.0.0.1", 0)
    import threading
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    fixture = {
        "base": f"http://127.0.0.1:{server.server_address[1]}",
        "server": server,
        "reader": reader,
        "operator": operator,
        "node_keys": nodes,
        "node_identity": nodes[CANONICAL_FEDERATION_IDS[0]][0],
        "node_governance": nodes[CANONICAL_FEDERATION_IDS[2]][0],
        "keys": keys,
        "ledger_path": ledger_path,
        "timeup_path": tmp_path / "timeup-events.jsonl",
    }
    yield fixture
    server.shutdown()
    server.server_close()


def _proposal(validators, index=0, prev_hash=GENESIS, payload=None):
    block = Block(index, int(time.time() * 1000), prev_hash,
                  payload or ["latido-g:proposal-approved"], ["asset_capability=NONE"])
    block.compute()
    block.signatures = {
        _public_hex(private_key): private_key.sign(block.sig_message()).hex()
        for private_key in validators
    }
    return {
        "index": block.index,
        "timestamp_ms": block.timestamp_ms,
        "prev_hash": block.prev_hash,
        "payload": block.payload,
        "state": block.state,
        "merkle_root": block.merkle_root,
        "md_a": block.md_a,
        "md_b": block.md_b,
        "hybrid_hash": block.hybrid_hash,
        "signatures": block.signatures,
    }


def test_signed_version_endpoint_and_single_use_nonce(configured_server):
    base = configured_server["base"]
    headers = _signed_headers("reader-1", configured_server["reader"], "GET", "/v1.1/version", server_epoch=configured_server["server"].engine_api.boot_epoch)
    status, raw, response_headers = _call(base, "/v1.1/version", headers=headers)
    assert status == 200
    assert json.loads(raw)["data"]["api_version"] == "1.1.0"
    assert response_headers["Cache-Control"] == "no-store, max-age=0"

    replay_status, replay_raw, _ = _call(base, "/v1.1/version", headers=headers)
    assert replay_status == 401
    assert json.loads(replay_raw)["error"] == "REPLAY_DETECTED"
    assert configured_server["timeup_path"].exists()


def test_unsigned_v11_request_is_rejected_and_emits_signed_timeup(configured_server):
    status, raw, _ = _call(configured_server["base"], "/v1.1/version")
    assert status == 401
    assert json.loads(raw)["error"] == "AUTH_HEADERS_MISSING"
    events = configured_server["timeup_path"].read_text(encoding="utf-8").splitlines()
    assert len(events) == 1
    signed = json.loads(events[0])
    assert signed["event"]["reason"] == "VERIFY_FAIL"
    assert signed["signer"]
    assert signed["sig"]


def test_federated_quorum_commits_jsonl_block_and_exposes_attestations(configured_server):
    validators = [key for key, _ in configured_server["node_keys"].values()]
    assert len(validators) == 7
    proposal = _proposal(validators)
    body = json.dumps(proposal, sort_keys=True, separators=(",", ":")).encode()
    headers = _signed_headers("operator-1", configured_server["operator"], "POST", "/v1.1/blocks", body, server_epoch=configured_server["server"].engine_api.boot_epoch)
    headers["Content-Type"] = "application/json"
    status, raw, _ = _call(configured_server["base"], "/v1.1/blocks", "POST", body, headers)
    assert status == 201
    committed = json.loads(raw)["data"]
    assert committed["index"] == 0
    assert committed["hash"] == proposal["hybrid_hash"]
    assert set(committed["federations_attested"]) == set(CANONICAL_FEDERATION_IDS)

    reader_headers = _signed_headers("reader-1", configured_server["reader"], "GET", "/v1.1/events", server_epoch=configured_server["server"].engine_api.boot_epoch)
    events_status, events_raw, events_headers = _call(configured_server["base"], "/v1.1/events", headers=reader_headers)
    assert events_status == 200
    assert events_headers["Content-Type"].startswith("application/jsonl")
    assert json.loads(events_raw.decode().splitlines()[0])["type"] == "block.committed"

    attestation_path = "/v1.1/blocks/0/attestations"
    attestation_headers = _signed_headers("reader-1", configured_server["reader"], "GET", attestation_path, server_epoch=configured_server["server"].engine_api.boot_epoch)
    attest_status, attest_raw, _ = _call(configured_server["base"], attestation_path, headers=attestation_headers)
    assert attest_status == 200
    attestations = json.loads(attest_raw)["data"]["attestations"]
    assert len(attestations) == 7
    assert {item["federation"] for item in attestations} == set(CANONICAL_FEDERATION_IDS)

    reloaded = http_api.EngineAPI.from_env()
    assert reloaded.chain is not None
    assert len(reloaded.chain.blocks) == 1
    assert reloaded.chain.verify() is True


def test_insufficient_federated_quorum_rejects_block_and_emits_timeup(configured_server):
    proposal = _proposal([configured_server["node_identity"]])
    body = json.dumps(proposal, sort_keys=True, separators=(",", ":")).encode()
    headers = _signed_headers("operator-1", configured_server["operator"], "POST", "/v1.1/blocks", body, server_epoch=configured_server["server"].engine_api.boot_epoch)
    headers["Content-Type"] = "application/json"
    status, raw, _ = _call(configured_server["base"], "/v1.1/blocks", "POST", body, headers)
    assert status == 409
    assert json.loads(raw)["error"] == "QUORUM_FAIL"
    assert not configured_server["ledger_path"].read_text(encoding="utf-8").strip()
    events = [json.loads(line) for line in configured_server["timeup_path"].read_text(encoding="utf-8").splitlines()]
    assert any(item["event"]["reason"] == "QUORUM_FAIL" for item in events)


def test_ledger_tampering_prevents_restart(configured_server):
    proposal = _proposal([configured_server["node_identity"], configured_server["node_governance"]])
    body = json.dumps(proposal, sort_keys=True, separators=(",", ":")).encode()
    headers = _signed_headers("operator-1", configured_server["operator"], "POST", "/v1.1/blocks", body, server_epoch=configured_server["server"].engine_api.boot_epoch)
    headers["Content-Type"] = "application/json"
    status, _, _ = _call(configured_server["base"], "/v1.1/blocks", "POST", body, headers)
    assert status == 201

    ledger = configured_server["ledger_path"]
    text = ledger.read_text(encoding="utf-8")
    ledger.write_text(text.replace("latido-g:proposal-approved", "latido-g:tampered"), encoding="utf-8")
    with pytest.raises(RuntimeError, match="configuration is invalid|integrity verification failed|anchor mismatch"):
        http_api.EngineAPI.from_env()


def test_unsupported_version_returns_400_and_unprefixed_alias_is_deprecated(configured_server):
    status, raw, _ = _call(configured_server["base"], "/v2/version")
    assert status == 400
    assert json.loads(raw)["error"] == "API_VERSION_UNSUPPORTED"

    headers = _signed_headers("reader-1", configured_server["reader"], "GET", "/version", server_epoch=configured_server["server"].engine_api.boot_epoch)
    alias_status, alias_raw, alias_headers = _call(configured_server["base"], "/version", headers=headers)
    assert alias_status == 200
    assert alias_headers["Deprecation"] == "true"
    assert json.loads(alias_raw)["data"]["api_version"] == "1.1.0"

def test_old_boot_epoch_cannot_replay_a_pre_restart_request(configured_server):
    old_epoch = "old-server-epoch-that-is-no-longer-current"
    headers = _signed_headers("reader-1", configured_server["reader"], "GET", "/v1.1/version",
                              server_epoch=old_epoch)
    status, raw, _ = _call(configured_server["base"], "/v1.1/version", headers=headers)
    assert status == 401
    assert json.loads(raw)["error"] == "SERVER_EPOCH_MISMATCH"


def test_public_challenge_exposes_only_ephemeral_epoch(configured_server):
    status, raw, headers = _call(configured_server["base"], "/v1.1/challenge")
    assert status == 200
    assert headers["Cache-Control"] == "no-store, max-age=0"
    data = json.loads(raw)["data"]
    assert data["server_epoch"] == configured_server["server"].engine_api.boot_epoch
    assert data["signature_scheme"] == "Ed25519"


def _engine_keys(federations, prefix):
    reader = Ed25519PrivateKey.generate()
    operator = Ed25519PrivateKey.generate()
    keys = [
        {"key_id": f"reader-{prefix}", "public_key": _public_hex(reader), "role": "reader", "status": "active"},
        {"key_id": f"operator-{prefix}", "public_key": _public_hex(operator), "role": "operator", "status": "active"},
    ]
    for federation in federations:
        _, record = _node_key(federation)
        record["key_id"] = f"{record['key_id']}-{prefix}"
        keys.append(record)
    return keys


def test_engine_rejects_a_roster_that_is_not_the_canonical_seven(tmp_path):
    keys = _engine_keys(CANONICAL_FEDERATION_IDS, "roster")
    with pytest.raises(ValueError, match="FEDERATION_CONFIGURATION_INVALID"):
        EngineAPI(ledger_path=tmp_path / "ledger.jsonl", keys=keys, federation_config={
            "defined": list(CANONICAL_FEDERATION_IDS[:3]),
            "per_federation_threshold": 1,
            "min_federations": 2,
        })


def test_engine_refuses_a_defined_federation_without_active_validators(tmp_path):
    keys = _engine_keys(CANONICAL_FEDERATION_IDS[:-1], "empty")
    with pytest.raises(ValueError, match="FEDERATION_WITHOUT_VALIDATORS"):
        EngineAPI(ledger_path=tmp_path / "ledger.jsonl", keys=keys, federation_config={
            "defined": list(CANONICAL_FEDERATION_IDS),
            "require_all_defined_populated": True,
            "per_federation_threshold": 1,
            "min_federations": 2,
        })
