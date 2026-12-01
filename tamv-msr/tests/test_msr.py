"""Pruebas funcionales y suite de ataques."""
import copy
import json
import sqlite3

import pytest
from starlette.testclient import TestClient

from msr import merkle
from msr.api import create_app
from msr.cli import audit, local_entries
from msr.client import Client
from msr.codec import Rejected, loads
from msr.crypto import Keypair
from msr.ledger import verify_proof

REPAIR = {"intent_id": "i1", "offender_cell_id": "b", "amount": 850, "reason": "plagio"}


def rejects(code, fn, *args, **kwargs):
    with pytest.raises(Rejected) as info:
        fn(*args, **kwargs)
    assert info.value.code == code, str(info.value)


def snapshot(world):
    return json.dumps([world.ledger.state.tables, world.ledger.core.seq], sort_keys=True)


def test_quantum_split(world):
    world.pay()
    assert [world.balance(c) for c in ("a", "b", "cell-fondo-fenix", "cell-infraestructura")] \
        == [9000, 850, 50, 100]
    clocks = {world.ledger.state.tables["cells"][c]["height"] for c in ("a", "b")}
    assert len(clocks) == 1
    world.ledger.state.check_conservation()


@pytest.mark.parametrize("kwargs,code", [
    ({"risk": 151}, "REJECTED_EOCT"), ({"risk": -1}, "REJECTED_EOCT"),
    ({"evaluator": "operator-1"}, "EOCT_UNTRUSTED"),
    ({"creator_bps": 7499}, "CREATOR_FLOOR"), ({"fenix_bps": 0}, "FENIX_SHARE"),
    ({"creator_bps": 9600}, "SPLIT_OVERFLOW"), ({"total": 10_001}, "INSUFFICIENT_FUNDS"),
    ({"total": -5}, "BAD_AMOUNT"), ({"total": 0}, "BAD_AMOUNT"),
    ({"total": 1}, "CREATOR_FLOOR"), ({"total": True}, "BAD_SCHEMA"),
    ({"tamvcrumbs_commitment": ""}, "BAD_COMMITMENT"),
])
def test_intent_fails_closed(world, kwargs, code):
    before = snapshot(world)
    rejects(code, world.pay, **kwargs)
    assert snapshot(world) == before


def test_attestation_cannot_be_reused_for_other_amount(world):
    payload = world.pay_payload(total=10)
    payload["total_tc"] = 5000
    rejects("BAD_SIGNATURE", world.do, "intent", payload, "alice")


def test_cannot_spend_someone_elses_cell(world):
    rejects("NOT_OWNER", world.pay, who="bob")


def test_replay_and_wrong_chain(world):
    tx = world.tx("intent", world.pay_payload(), "alice")
    world.ledger.submit(tx)
    rejects("BAD_NONCE", world.ledger.submit, tx)
    rejects("WRONG_CHAIN", world.do, "create_cell",
            {"cell_id": "z", "federation": "IdentityNvida"}, "alice", chain="0" * 64)
    rejects("EXPIRED", world.do, "create_cell",
            {"cell_id": "z", "federation": "IdentityNvida"}, "alice", expires=world.now - 1)


@pytest.mark.parametrize("algorithm", ["ed25519", "mldsa65"])
def test_both_signatures_required(world, algorithm):
    tx = world.tx("intent", world.pay_payload(), "alice")
    raw = tx["signatures"][0][algorithm]
    tx["signatures"][0][algorithm] = ("0" if raw[0] != "0" else "1") + raw[1:]
    rejects("BAD_SIGNATURE", world.ledger.submit, tx)


def test_identity_cannot_be_impersonated(world):
    mallory = Keypair.generate()
    world.k["mallory"] = mallory
    rejects("DID_MISMATCH", world.do, "register_identity",
            {"public": world.k["alice"].public}, "mallory")


def test_no_free_money(world):
    rejects("BAD_SCHEMA", world.do, "create_cell",
            {"cell_id": "z", "federation": "IdentityNvida", "initial_balance_tc": 10**6}, "alice")
    rejects("QUORUM", world.do, "mint", {"cell_id": "a", "amount": 1, "reason": "x"}, "treasury-1")
    rejects("QUORUM", world.do, "mint", {"cell_id": "a", "amount": 1, "reason": "x"}, "alice")
    rejects("BAD_SIGNATURE", world.do, "mint", {"cell_id": "a", "amount": 1, "reason": "x"},
            "treasury-1 treasury-1")


def test_system_funds_are_not_spendable(world):
    world.pay()
    rejects("NOT_OWNER", world.pay, who="council-1", intent_id="i2", total=10,
            source_cell_id="cell-fondo-fenix")


def test_guard_rules(world):
    world.do("set_guard_rules", {"cell_id": "a", "rules": {"daily_limit": 1500,
                                                           "whitelist": ["b"]}}, "alice")
    world.pay()
    rejects("GUARD_DAILY_LIMIT", world.pay, intent_id="i2")
    world.now += 86400
    world.pay(intent_id="i2")
    world.user("carol", "c")
    rejects("GUARD_WHITELIST", world.pay, intent_id="i3", creator_cell_id="c")


def test_freeze(world):
    world.do("freeze", {"cell_id": "a", "reason": "r"}, "guardian-1")
    rejects("FROZEN_GUARDIANIA", world.pay)
    rejects("QUORUM", world.do, "unfreeze", {"cell_id": "a", "reason": "r"}, "alice")
    world.do("unfreeze", {"cell_id": "a", "reason": "r"}, "guardian-2")
    world.pay()


def test_reparation_labels_without_erasing(world):
    original = world.pay()
    before = world.ledger.by_hash(original["entry_hash"])
    rejects("QUORUM", world.do, "reparation", REPAIR, "council-1")
    world.do("reparation", REPAIR, "council-1 council-2")
    assert (world.balance("a"), world.balance("b")) == (9850, 0)
    assert world.ledger.state.tables["intents"]["i1"]["status"] == "NOT_APPROVED_BY_TAMV"
    assert world.ledger.by_hash(original["entry_hash"]) == before
    rejects("OVER_RECOVERY", world.do, "reparation", {**REPAIR, "amount": 1},
            "council-1 council-3")
    world.ledger.state.check_conservation()


def test_partial_recovery_records_shortfall(world):
    world.pay()
    world.user("carol", "c")
    world.do("intent", world.pay_payload("i2", 800, source_cell_id="b", creator_cell_id="c"), "bob")
    world.do("reparation", REPAIR, "council-1 council-2")
    note = world.ledger.state.tables["intents"]["i1"]["reparations"][0]
    assert (note["recovered"], note["shortfall"]) == (50, 800)


def test_restricted_federations(world):
    cert = {"evidence_id": "c1", "federation": "AcademyUtamv", "payload_sha3_512": "ef" * 64}
    rejects("ISSUER_NOT_AUTHORIZED", world.do, "evidence", cert, "alice")
    world.do("evidence", cert, "academy-1")
    rejects("EVIDENCE_EXISTS", world.do, "evidence", cert, "academy-1")


def test_epoch_and_proofs(world):
    hashes = [world.pay(intent_id=f"i{n}", total=100)["entry_hash"] for n in range(5)]
    world.do("seal_epoch", {"epoch": 1}, "operator-1")
    root = world.ledger.state.tables["anchors"]["1"]["master_msr_root"]
    for entry_hash in hashes:
        proof = world.ledger.inclusion_proof(entry_hash)
        assert verify_proof(proof, root, entry_hash)
        assert not verify_proof(proof, root, "1" * 64)
        forged = copy.deepcopy(proof)
        forged["entry_hash"] = "0" * 64
        assert not verify_proof(forged, root, forged["entry_hash"])
    rejects("EMPTY_EPOCH", world.do, "seal_epoch", {"epoch": 2}, "operator-1")


@pytest.mark.parametrize("size", range(1, 18))
def test_merkle_all_shapes(size):
    values = [f"v{i}" for i in range(size)]
    for i, value in enumerate(values):
        assert merkle.climb(value, merkle.proof(values, i)) == merkle.root(values)
    assert merkle.root(values + [values[-1]]) != merkle.root(values)


def test_restart_rebuilds_identical_state(world):
    world.pay()
    world.do("reparation", REPAIR, "council-1 council-2")
    before = snapshot(world)
    world.ledger.close()
    world.open()
    assert snapshot(world) == before


def test_second_writer_is_refused(world):
    rejects("ALREADY_RUNNING", world.open)


def test_database_is_append_only(world):
    for statement in ("UPDATE entries SET data='{}'", "DELETE FROM entries"):
        with pytest.raises(sqlite3.IntegrityError):
            world.ledger.db.execute(statement)


def test_tampering_is_detected(world):
    world.pay()
    entries = list(local_entries(world.path))
    genesis = world.genesis()
    assert audit(genesis, entries)["ok"]
    forged = copy.deepcopy(entries)
    forged[-1]["tx"]["body"]["payload"]["total_tc"] = 9999
    rejects("BAD_SIGNATURE", audit, genesis, forged)
    rejects("CHAIN_GAP", audit, genesis, entries[:1] + entries[2:])
    rejects("GENESIS_MISMATCH", audit, genesis, entries, "0" * 64)
    # truncar solo se detecta contra un punto de control externo
    last = entries[-1]
    assert audit(genesis, entries[:-1])["ok"]
    rejects("HISTORY_REWRITTEN", audit, genesis, entries[:-1], None,
            (last["seq"], last["entry_hash"]))


@pytest.mark.parametrize("raw", ['{"a":1,"a":2}', '{"a":1.5}', '{"a":NaN}', "[" * 5000, "{",
                                 '{"a":99999999999999999999}', '"\\ud800"'])
def test_strict_json(raw):
    rejects("BAD_JSON", loads, raw)


def test_http_api(world):
    http = TestClient(create_app(world.ledger))
    tx = world.tx("intent", world.pay_payload(), "alice")
    sim = {"body": tx["body"],
           "signatures": [world.k["alice"].sign("tx-sim", tx["body"])]}
    assert http.post("/v3/tx", json=sim).status_code == 401
    assert http.post("/v3/guard/simulate", json=tx).status_code == 401
    assert http.post("/v3/guard/simulate", json=sim).json()["status"] == "WOULD_APPROVE"
    assert world.balance("a") == 10_000
    assert http.post("/v3/msr/mint", json=tx).status_code == 400
    created = http.post("/v3/msr/intents", json=tx)
    assert created.status_code == 201
    assert http.post("/v3/msr/intents", json=tx).status_code == 422
    assert http.get("/v3/msr/balance/a").json()["balance_tc"] == 9000
    assert http.get("/v3/msr/cells/nope").status_code == 404
    assert len(http.get("/v3/msr/cells/b/history").json()) == 2
    assert http.get("/v3/explorer/stats").json()["supply_tc"] == 10_000
    assert "msr_ledger_size" in http.get("/metrics").text
    assert "default-src 'none'" in http.get("/").headers["content-security-policy"]
    assert http.post("/v3/tx", content=b"x" * 70_000).status_code == 413
    for garbage in (b"[]", b"{}", b'{"body":1,"signatures":[]}', b'{"body":{"type":[]}}'):
        assert 400 <= http.post("/v3/tx", content=garbage).status_code < 500
        assert 400 <= http.post("/v3/msr/intents", content=garbage).status_code < 500


def test_rate_limit(world):
    http = TestClient(create_app(world.ledger, rate_per_minute=3))
    assert [http.get("/health").status_code for _ in range(5)].count(429) == 2


def test_malformed_transactions_never_crash(world):
    """Sustituye cada campo por valores hostiles: siempre debe haber rechazo limpio."""
    good = world.tx("intent", world.pay_payload(), "alice")
    junk = [None, True, -1, 0, "", "x" * 200, [], {}, [{}], {"a": 1}]

    def paths(node, prefix=()):
        if isinstance(node, (dict, list)):
            for key, child in (node.items() if isinstance(node, dict) else enumerate(node)):
                yield (*prefix, key)
                yield from paths(child, (*prefix, key))

    http = TestClient(create_app(world.ledger, rate_per_minute=10**6),
                      raise_server_exceptions=False)
    before = snapshot(world)
    count = 0
    for path in paths(good):
        for value in junk:
            tx = copy.deepcopy(good)
            node = tx
            for key in path[:-1]:
                node = node[key]
            node[path[-1]] = value
            assert http.post("/v3/tx", json=tx).status_code < 500, (path, value)
            count += 1
    assert count > 200 and snapshot(world) == before


# --- regresiones de la revisión adversarial ----------------------------------
@pytest.mark.parametrize("federation", ["AcademyUtamv", "GovernanceCouncil", "CognitiveIsabella"])
def test_users_cannot_write_into_restricted_federations(world, federation):
    rejects("ISSUER_NOT_AUTHORIZED", world.do, "create_cell",
            {"cell_id": "fake", "federation": federation}, "alice")


def test_council_evidence_needs_quorum(world):
    doc = {"evidence_id": "g1", "federation": "GovernanceCouncil", "payload_sha3_512": "ef" * 64}
    rejects("QUORUM", world.do, "evidence", doc, "council-3")
    world.do("evidence", doc, "council-3 council-1")


def test_fenix_share_cannot_be_avoided_by_splitting(world):
    world.pay(total=19, creator_bps=9500)
    assert world.balance("cell-fondo-fenix") == 1


def test_padded_hex_is_rejected(world):
    tx = world.tx("intent", world.pay_payload(), "alice")
    tx["signatures"][0]["mldsa65"] += "  "
    rejects("BAD_SIGNATURE", world.ledger.submit, tx)
    new = Keypair.generate()
    world.k["new"] = new
    rejects("BAD_SIGNATURE", world.do, "register_identity",
            {"public": {**new.public, "mldsa65": new.public["mldsa65"] + " "}}, "new")


def test_client_refuses_to_sign_for_another_chain(world):
    client = Client("http://127.0.0.1:1", "a" * 64)
    client.call = lambda path, data=None: {"chain": "b" * 64}
    rejects("WRONG_CHAIN", client.build, "mint", {}, [world.k["treasury-1"]])
