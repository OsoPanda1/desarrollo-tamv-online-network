import json
import subprocess
import sys
from pathlib import Path

import pytest

from tts_ledger.stress import StressError, run_stress

ROOT = Path(__file__).resolve().parents[1]


def test_small_stress_is_consistent():
    result = run_stress(blocks=2, items=3, validators=3, threshold=2, tamper=5, seed=7)
    values = result.results
    assert values["records"] == 6
    assert values["blocks_created"] == 2
    assert values["chain_valid"] is True
    assert values["chain_valid_after_tamper_restore"] is True
    assert values["tamper_total"] == 5
    assert values["tamper_all_detected"] is True
    assert values["threshold_rejected_below_t"] is True
    assert values["outsider_rejected"] is True
    assert values["duplicate_signer_counts_once"] is True
    assert values["merkle_proof_valid"] is True
    assert values["merkle_tamper_rejected"] is True
    assert len(values["head"]) == 64


@pytest.mark.parametrize(
    "kwargs",
    [
        {"blocks": 0},
        {"items": 0},
        {"validators": 0},
        {"validators": 2, "threshold": 3},
        {"threshold": 0},
        {"tamper": -1},
    ],
)
def test_stress_rejects_invalid_parameters(kwargs):
    with pytest.raises(StressError):
        run_stress(**kwargs)


def test_cli_stress_outputs_json():
    completed = subprocess.run(
        [
            sys.executable,
            "-m",
            "tts_ledger",
            "stress",
            "--blocks",
            "1",
            "--items",
            "2",
            "--validators",
            "3",
            "--threshold",
            "2",
            "--tamper",
            "2",
            "--json",
        ],
        cwd=ROOT,
        capture_output=True,
        text=True,
        timeout=60,
        check=False,
    )
    assert completed.returncode == 0, completed.stderr
    data = json.loads(completed.stdout)
    assert data["schema"] == "tamv-tts-stress-result/v1"
    assert data["results"]["chain_valid"] is True


def test_cli_demo_export_verify_and_prove(tmp_path):
    bundle = tmp_path / "bundle.json"
    demo = subprocess.run(
        [sys.executable, "-m", "tts_ledger", "demo", "--out", str(bundle)],
        cwd=ROOT,
        capture_output=True,
        text=True,
        timeout=60,
        check=False,
    )
    assert demo.returncode == 0, demo.stderr
    summary = json.loads(demo.stdout)
    assert summary["chain_valid"] is True
    assert bundle.exists()

    verify = subprocess.run(
        [sys.executable, "-m", "tts_ledger", "verify", str(bundle)],
        cwd=ROOT,
        capture_output=True,
        text=True,
        timeout=60,
        check=False,
    )
    assert verify.returncode == 0, verify.stderr
    assert json.loads(verify.stdout)["valid"] is True

    prove = subprocess.run(
        [
            sys.executable,
            "-m",
            "tts_ledger",
            "prove",
            str(bundle),
            "--block",
            "0",
            "--item",
            "0",
            "--verify",
        ],
        cwd=ROOT,
        capture_output=True,
        text=True,
        timeout=60,
        check=False,
    )
    assert prove.returncode == 0, prove.stderr
    assert json.loads(prove.stdout)["valid"] is True
