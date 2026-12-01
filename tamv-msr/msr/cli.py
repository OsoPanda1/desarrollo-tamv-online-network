"""Línea de comandos del nodo, operadores, usuarios y auditores."""
import argparse
import hashlib
import json
import logging
import os
import sys
import time
from pathlib import Path

from .client import Client
from .codec import Rejected, canonical, hobj, loads
from .crypto import Keypair
from .ledger import Replayer, verify_proof

ROLE_KEYS = ["node", "council-1", "council-2", "council-3", "guardian-1", "guardian-2",
             "treasury-1", "treasury-2", "treasury-3", "evaluator-1", "academy-1", "operator-1"]


def passphrase():
    return os.environ.get("MSR_PASSPHRASE") or None


def load_key(path):
    return Keypair.load(path, passphrase())


def init_network(data_dir, network="tamv-msr-pilot", plaintext=False):
    data, keys_dir = Path(data_dir), Path(data_dir) / "keys"
    if (data / "genesis.json").exists():
        raise Rejected("ALREADY_INITIALIZED", str(data))
    secret = None if plaintext else passphrase()
    if not secret and not plaintext:
        raise Rejected("NO_PASSPHRASE", "define MSR_PASSPHRASE o usa --insecure-plaintext-keys")
    keys_dir.mkdir(parents=True, exist_ok=True, mode=0o700)
    keys = {name: Keypair.generate() for name in ROLE_KEYS}
    for name, key in keys.items():
        key.save(keys_dir / f"{name}.key", secret)
    dids = {name: key.did for name, key in keys.items()}

    def group(prefix, threshold):
        return {"members": [d for n, d in dids.items() if n.startswith(prefix)],
                "threshold": threshold}

    genesis = {
        "network": network, "created": int(time.time()),
        "params": {"eoct_max_risk": 150, "creator_min_bps": 7500, "fenix_bps": 500},
        "fenix_cell": "cell-fondo-fenix", "infra_cell": "cell-infraestructura",
        "node_public": keys["node"].public,
        "identities": [k.public for n, k in keys.items() if n != "node"],
        "roles": {"council": group("council", 2), "guardians": group("guardian", 1),
                  "treasury": group("treasury", 2), "evaluators": group("evaluator", 1),
                  "operators": group("operator", 1)},
        "issuers": {"AcademyUtamv": [dids["academy-1"]],
                    "CognitiveIsabella": [dids["evaluator-1"]],
                    "GovernanceCouncil": group("council", 2)["members"]},
    }
    (data / "genesis.json").write_bytes(canonical(genesis))
    return hobj("genesis", genesis)


def audit(genesis, batches, expected_chain=None, checkpoint=None):
    """Re-ejecuta todo el historial y devuelve un resumen verificable."""
    chain = hobj("genesis", genesis)
    if expected_chain and chain != expected_chain:
        raise Rejected("GENESIS_MISMATCH", chain)
    core, seen = Replayer(genesis), None
    for entry in batches:
        core.replay(entry)
        if checkpoint and entry["seq"] == checkpoint[0]:
            seen = entry["entry_hash"]
    core.state.check_conservation()
    if checkpoint and checkpoint[0] and seen != checkpoint[1]:
        raise Rejected("HISTORY_REWRITTEN", f"no coincide el punto de control seq {checkpoint[0]}")
    return {"ok": True, "chain": chain, "seq": core.seq, "head": core.head,
            "supply_tc": core.state.tables["meta"]["supply"],
            "epochs": core.state.tables["meta"]["epoch"]}


def remote_entries(client):
    after = 0
    while batch := client.call(f"/v3/explorer/ledger?after={after}&limit=200"):
        yield from batch
        after = batch[-1]["seq"]


def local_entries(data_dir):
    import sqlite3
    db = sqlite3.connect(f"file:{Path(data_dir).resolve() / 'ledger.db'}?mode=ro", uri=True)
    try:
        for (data,) in db.execute("SELECT data FROM entries ORDER BY seq"):
            yield loads(data)
    finally:
        db.close()


def build_parser():
    parser = argparse.ArgumentParser(prog="msr", description="Nodo TAMV MSR")
    sub = parser.add_subparsers(dest="cmd", required=True)

    def cmd(name, helptext):
        p = sub.add_parser(name, help=helptext)
        return p

    p = cmd("init", "crear génesis y claves de una red nueva")
    p.add_argument("--data", default="data")
    p.add_argument("--network", default="tamv-msr-pilot")
    p.add_argument("--insecure-plaintext-keys", action="store_true")
    p = cmd("serve", "arrancar el nodo")
    p.add_argument("--data", default="data")
    p.add_argument("--host", default="127.0.0.1")
    p.add_argument("--port", type=int, default=8787)
    p.add_argument("--node-key")
    p = cmd("keygen", "crear una identidad ID-NVIDA")
    p.add_argument("out")
    p.add_argument("--insecure-plaintext-keys", action="store_true")

    def net(p, keys=True):
        p.add_argument("--url", default=os.environ.get("MSR_URL", "http://127.0.0.1:8787"))
        p.add_argument("--chain", default=os.environ.get("MSR_CHAIN"),
                       help="hash de génesis que confías (o MSR_CHAIN)")
        if keys:
            p.add_argument("--key", action="append", required=True,
                           help="repetir para reunir quórum; la primera es el actor")
        return p

    p = net(cmd("register", "registrar identidad"))
    p.add_argument("--alias")
    p = net(cmd("tx", "enviar cualquier transacción firmada"))
    p.add_argument("type")
    p.add_argument("payload", help="JSON, o @archivo.json")
    p.add_argument("--simulate", action="store_true")
    p = net(cmd("pay", "intención soberana (Quantum-Split)"))
    p.add_argument("--id", required=True)
    p.add_argument("--from", dest="source", required=True)
    p.add_argument("--to", required=True)
    p.add_argument("--amount", type=int, required=True)
    p.add_argument("--creator-bps", type=int, default=8500)
    p.add_argument("--crumbs-file", required=True, help="archivo local; solo se envía su hash")
    p.add_argument("--attestation", required=True, help="JSON producido por `attest`")
    p = net(cmd("attest", "evaluador EOCT: firmar el riesgo de una intención"), keys=False)
    p.add_argument("--evaluator-key", required=True)
    p.add_argument("--risk", type=int, required=True)
    p.add_argument("--policy", required=True, help="archivo de la política aplicada")
    p.add_argument("--id", required=True)
    p.add_argument("--from", dest="source", required=True)
    p.add_argument("--to", required=True)
    p.add_argument("--amount", type=int, required=True)
    p.add_argument("--creator-bps", type=int, default=8500)
    p.add_argument("--crumbs-file", required=True)
    p = net(cmd("register-work", "BookPI: registrar la huella de un archivo"))
    p.add_argument("file")
    p.add_argument("--id", required=True)
    p.add_argument("--federation", default="MemoryBookPi")
    p.add_argument("--uri")
    net(cmd("seal", "sellar la época heptafederada"))
    p = net(cmd("audit", "auditar un nodo remoto re-ejecutando todo"), keys=False)
    p.add_argument("--checkpoint", help="archivo de punto de control; se crea o actualiza")
    p = cmd("verify", "auditar el ledger local")
    p.add_argument("--data", default="data")
    p = cmd("backup", "copia consistente del ledger (con el nodo en marcha)")
    p.add_argument("--data", default="data")
    p.add_argument("out", help="directorio nuevo")
    p = cmd("verify-proof", "comprobar una prueba de inclusión")
    p.add_argument("proof")
    p.add_argument("--master-root", required=True)
    p.add_argument("--entry-hash", required=True, help="la entrada que quieres demostrar")
    return parser


def sha3_512_file(path):
    with open(path, "rb") as handle:
        return hashlib.file_digest(handle, "sha3_512").hexdigest()


def run(args):
    if args.cmd == "init":
        chain = init_network(args.data, args.network, args.insecure_plaintext_keys)
        return {"initialized": args.data, "chain": chain,
                "next": "saca las claves de gobierno del servidor (todo salvo keys/node.key)"}
    if args.cmd == "keygen":
        if not passphrase() and not args.insecure_plaintext_keys:
            raise Rejected("NO_PASSPHRASE", "define MSR_PASSPHRASE o usa --insecure-plaintext-keys")
        key = Keypair.generate()
        key.save(args.out, None if args.insecure_plaintext_keys else passphrase())
        return {"did": key.did, "file": args.out}
    if args.cmd == "serve":
        import uvicorn

        from .api import create_app
        from .ledger import Ledger
        logging.basicConfig(level=logging.INFO,
                            format='{"ts":"%(asctime)s","level":"%(levelname)s","msg":"%(message)s"}')
        key = load_key(args.node_key or Path(args.data) / "keys" / "node.key")
        ledger = Ledger(args.data, key)
        print(f"MSR chain={ledger.state.chain} seq={ledger.core.seq}", flush=True)
        uvicorn.run(create_app(ledger), host=args.host, port=args.port, log_level="warning")
        return None
    if args.cmd == "verify":
        genesis = loads((Path(args.data) / "genesis.json").read_bytes())
        return audit(genesis, local_entries(args.data))
    if args.cmd == "backup":
        import sqlite3
        out = Path(args.out)
        out.mkdir(parents=True)
        source = sqlite3.connect(Path(args.data) / "ledger.db")
        target = sqlite3.connect(out / "ledger.db")
        source.backup(target)
        source.close()
        target.close()
        (out / "genesis.json").write_bytes((Path(args.data) / "genesis.json").read_bytes())
        genesis = loads((out / "genesis.json").read_bytes())
        return audit(genesis, local_entries(out))
    if args.cmd == "verify-proof":
        proof = loads(Path(args.proof).read_bytes())
        if not verify_proof(proof, args.master_root, args.entry_hash):
            raise Rejected("PROOF_INVALID")
        return {"ok": True, "entry_hash": args.entry_hash, "federation": proof["federation"]}

    if args.cmd != "audit" and not args.chain:
        raise Rejected("CHAIN_NOT_PINNED", "define MSR_CHAIN o --chain para firmar")
    client = Client(args.url, args.chain)
    if args.cmd == "audit":
        point, path = None, Path(args.checkpoint) if args.checkpoint else None
        if path and path.exists():
            saved = loads(path.read_bytes())
            point = (saved["seq"], saved["head"])
            args.chain = args.chain or saved["chain"]
        result = audit(client.call("/v3/genesis"), remote_entries(client), args.chain, point)
        if path:
            path.write_bytes(canonical({k: result[k] for k in ("chain", "seq", "head")}))
        return result
    if args.cmd == "attest":
        intent = {"intent_id": args.id, "source_cell_id": args.source,
                  "creator_cell_id": args.to, "total_tc": args.amount,
                  "creator_bps": args.creator_bps,
                  "fenix_bps": client.call("/v3/info")["params"]["fenix_bps"],
                  "tamvcrumbs_commitment": sha3_512_file(args.crumbs_file)}
        policy = Path(args.policy).read_text(encoding="utf-8")
        return client.intent_payload(intent, load_key(args.evaluator_key), args.risk, policy)

    keys = [load_key(k) for k in args.key]
    if args.cmd == "register":
        return {"did": keys[0].did, **client.register(keys[0], args.alias)}
    if args.cmd == "tx":
        text = Path(args.payload[1:]).read_bytes() if args.payload.startswith("@") else args.payload
        tx = client.build(args.type, loads(text), keys, simulate=args.simulate)
        return client.call("/v3/guard/simulate" if args.simulate else "/v3/tx", tx)
    if args.cmd == "pay":
        payload = loads(Path(args.attestation).read_bytes())
        wanted = {"intent_id": args.id, "source_cell_id": args.source, "creator_cell_id": args.to,
                  "total_tc": args.amount, "creator_bps": args.creator_bps,
                  "tamvcrumbs_commitment": sha3_512_file(args.crumbs_file)}
        if any(payload.get(k) != v for k, v in wanted.items()):
            raise Rejected("ATTESTATION_MISMATCH", "la atestación es de otra intención")
        return client.send("intent", payload, *keys)
    if args.cmd == "register-work":
        payload = {"evidence_id": args.id, "federation": args.federation,
                   "payload_sha3_512": sha3_512_file(args.file),
                   **({"doi_or_uri": args.uri} if args.uri else {})}
        return client.send("evidence", payload, *keys)
    if args.cmd == "seal":
        epoch = client.call("/v3/explorer/stats")["epochs"] + 1
        return client.send("seal_epoch", {"epoch": epoch}, *keys)


def main(argv=None):
    args = build_parser().parse_args(argv)
    try:
        result = run(args)
    except Rejected as exc:
        print(json.dumps({"status": "REJECTED", "code": exc.code, "detail": exc.detail},
                         ensure_ascii=False), file=sys.stderr)
        return 1
    except FileNotFoundError as exc:
        print(f"no existe el archivo: {exc.filename}", file=sys.stderr)
        return 1
    if result is not None:
        print(json.dumps(result, indent=2, ensure_ascii=False))
    return 0
