import importlib.util
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
VECTORS = ROOT / "docs" / "specs" / "tts-hybrid-ledger" / "vectors" / "conformance.json"
TOOL = ROOT / "tamv-msr" / "tts" / "tools" / "build_vectors.py"


def _load_tool():
    spec = importlib.util.spec_from_file_location("tts_build_vectors", TOOL)
    assert spec and spec.loader
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def test_vectors_on_disk_match_python():
    assert VECTORS.exists(), "faltan los vectores de conformidad"
    disk = json.loads(VECTORS.read_text(encoding="utf-8"))
    generated = _load_tool().build()
    assert disk == generated


def test_vectors_declare_their_limits():
    disk = json.loads(VECTORS.read_text(encoding="utf-8"))
    assert disk["schema"] == "tamv-tts-conformance-vectors/v1"
    assert "No usar fuera de tests" in disk["notice"]
    assert len(disk["keys"]) == 3
    assert disk["export"]["schema"] == "tamv-tts-hybrid-ledger/v1"
    assert disk["export"]["threshold"] == 2
    assert len(disk["export"]["blocks"]) == 2


def test_vectors_chain_and_proof_verify():
    from tts_ledger.chain import Chain, verify_inclusion_proof

    disk = json.loads(VECTORS.read_text(encoding="utf-8"))
    chain = Chain.from_export(disk["export"])
    assert chain.verify() is True
    assert chain.head() == disk["heads"]["block_1"]
    assert verify_inclusion_proof(disk["inclusion_proof"]) is True


def test_vectors_do_not_contain_plaintext_fields():
    disk = json.loads(VECTORS.read_text(encoding="utf-8"))
    serialized = json.dumps(disk["export"], ensure_ascii=False)
    for forbidden in ("SECRETO EN CLARO", "transcripción privada", "base64"):
        assert forbidden not in serialized
    for block in disk["export"]["blocks"]:
        for item in block["payload"]:
            payload = json.loads(item)
            assert "text" not in payload
            assert "audio" not in payload
            assert "transcript" not in payload
