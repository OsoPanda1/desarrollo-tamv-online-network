import json
import os
import threading
import urllib.error
import urllib.request

import pytest

from latido_g import http_api

TOKEN = "t" * 40


@pytest.fixture
def server(monkeypatch):
    monkeypatch.setenv("LATIDO_G_TOKEN", TOKEN)
    srv = http_api.make_server("127.0.0.1", 0)
    thread = threading.Thread(target=srv.serve_forever, daemon=True)
    thread.start()
    yield f"http://127.0.0.1:{srv.server_address[1]}"
    srv.shutdown()
    srv.server_close()


def _call(base, path, body=None, token=TOKEN, content_type="application/json"):
    data = None if body is None else (body if isinstance(body, bytes) else json.dumps(body).encode())
    req = urllib.request.Request(base + path, data=data, method="POST" if data is not None else "GET")
    if token is not None:
        req.add_header("Authorization", f"Bearer {token}")
    if content_type and data is not None:
        req.add_header("Content-Type", content_type)
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            return resp.status, json.loads(resp.read()), dict(resp.headers)
    except urllib.error.HTTPError as err:
        return err.code, json.loads(err.read() or b"{}"), dict(err.headers)


def test_health_is_public_and_declares_no_auto_deploy(server):
    status, body, headers = _call(server, "/healthz", token=None)
    assert status == 200
    assert body["auto_deploy"] is False
    assert body["promotion_over_http"] == "disabled"
    assert headers["Cache-Control"] == "no-store, max-age=0"


def test_toy_run_returns_503_over_http_when_server_token_is_unset(monkeypatch):
    monkeypatch.delenv("LATIDO_G_TOKEN", raising=False)
    srv = http_api.make_server("127.0.0.1", 0)
    thread = threading.Thread(target=srv.serve_forever, daemon=True)
    thread.start()
    try:
        base = f"http://127.0.0.1:{srv.server_address[1]}"
        status, body, _ = _call(base, "/v1/toy/run", {"steps": 5}, token=TOKEN)
        assert status == 503
        assert body["error"] == "LATIDO_G_NOT_CONFIGURED"
    finally:
        srv.shutdown()
        srv.server_close()


def test_toy_run_fails_closed_without_configured_token(monkeypatch):
    monkeypatch.delenv("LATIDO_G_TOKEN", raising=False)
    assert http_api._authorized("Bearer " + TOKEN, None) == "not_configured"
    assert http_api._authorized("Bearer short", "short") == "not_configured"


def test_toy_run_rejects_missing_or_wrong_token(server):
    assert _call(server, "/v1/toy/run", {"steps": 5}, token=None)[0] == 401
    assert _call(server, "/v1/toy/run", {"steps": 5}, token="x" * 40)[0] == 401


def test_toy_run_requires_json_and_bounded_inputs(server):
    assert _call(server, "/v1/toy/run", b"{}", content_type="text/plain")[0] == 415
    assert _call(server, "/v1/toy/run", {"steps": 0})[0] == 422
    assert _call(server, "/v1/toy/run", {"steps": http_api.MAX_STEPS + 1})[0] == 422
    assert _call(server, "/v1/toy/run", {"steps": "5"})[0] == 422
    assert _call(server, "/v1/toy/run", {"steps": True})[0] == 422
    assert _call(server, "/v1/toy/run", {"steps": 5, "seed": -1})[0] == 422
    assert _call(server, "/v1/toy/run", b"[1,2]")[0] == 422
    assert _call(server, "/v1/toy/run", b"x" * (http_api.MAX_BODY_BYTES + 1))[0] == 413


def test_toy_run_is_deterministic_and_reduces_loss(server):
    status, body, _ = _call(server, "/v1/toy/run", {"steps": 150, "seed": 7})
    assert status == 200
    data = body["data"]
    assert data["replay_exact"] is True
    assert data["loss_final"] < data["loss_initial"]
    assert data["auto_deploy"] is False
    again = _call(server, "/v1/toy/run", {"steps": 150, "seed": 7})[1]["data"]
    assert again["state_sha256"] == data["state_sha256"]


def test_unknown_routes_return_404(server):
    assert _call(server, "/v1/promote", {"steps": 1})[0] == 404
    assert _call(server, "/nope", token=None)[0] == 404
