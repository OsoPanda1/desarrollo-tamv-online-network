"""Recorrido completo contra un nodo temporal real (HTTP, firmas, auditoría)."""
import socket
import tempfile
import threading
import time
from pathlib import Path

import uvicorn

from .api import create_app
from .cli import audit, init_network, remote_entries
from .client import Client
from .codec import Rejected
from .crypto import Keypair
from .ledger import Ledger, verify_proof


def main():
    with tempfile.TemporaryDirectory() as tmp:
        chain = init_network(tmp, "demo", plaintext=True)
        k = lambda name: Keypair.load(Path(tmp) / "keys" / f"{name}.key")
        ledger = Ledger(tmp, k("node"))
        sock = socket.socket()
        sock.bind(("127.0.0.1", 0))
        server = uvicorn.Server(uvicorn.Config(create_app(ledger), log_level="error"))
        thread = threading.Thread(target=server.run, kwargs={"sockets": [sock]}, daemon=True)
        thread.start()
        while not server.started:
            time.sleep(0.05)
        client = Client(f"http://127.0.0.1:{sock.getsockname()[1]}", chain)
        step = lambda text: print("✓", text)

        buyer, creator = Keypair.generate(), Keypair.generate()
        client.register(buyer, "comprador-demo")
        client.register(creator, "creadora-demo")
        client.send("create_cell", {"cell_id": "cell-comprador", "federation": "IdentityNvida"}, buyer)
        client.send("create_cell", {"cell_id": "cell-creadora", "federation": "IdentityNvida"}, creator)
        client.send("mint", {"cell_id": "cell-comprador", "amount": 5000, "reason": "demo"},
                    k("treasury-1"), k("treasury-2"))
        step("identidades híbridas, células y emisión con quórum 2-de-3")

        def pay(intent_id, risk):
            intent = {"intent_id": intent_id, "source_cell_id": "cell-comprador",
                      "creator_cell_id": "cell-creadora", "total_tc": 1000, "creator_bps": 8500,
                      "fenix_bps": 500, "tamvcrumbs_commitment": "ab" * 64}
            return client.send("intent", client.intent_payload(
                intent, k("evaluator-1"), risk, "política demo"), buyer)

        paid = pay("int-001", 12)
        step("Quantum-Split 850 / 50 / 100 aplicado")
        try:
            pay("int-002", 900)
        except Rejected as exc:
            step(f"riesgo 900 rechazado sin mutar estado ({exc.code})")
        client.send("evidence", {"evidence_id": "obra-001", "federation": "MemoryBookPi",
                                 "payload_sha3_512": "cd" * 64}, creator)
        client.send("reparation", {"intent_id": "int-001", "offender_cell_id": "cell-creadora",
                                   "amount": 850, "reason": "caso simulado de plagio"},
                    k("council-1"), k("council-2"))
        status = client.call("/v3/msr/intents/int-001")["status"]
        step(f"reparación sin borrado: int-001 ahora es {status}")
        client.send("seal_epoch", {"epoch": 1}, k("operator-1"))
        proof = client.call("/v3/bookpi/verify/" + paid["entry_hash"])
        assert verify_proof(proof, proof["master_msr_root"], paid["entry_hash"])
        step(f"época sellada, inclusión verificada. Raíz {proof['master_msr_root'][:24]}…")
        result = audit(client.call("/v3/genesis"), remote_entries(client), client.chain)
        step(f"auditoría independiente: {result['seq']} entradas re-ejecutadas, "
             f"{result['supply_tc']} TC conservados")
        server.should_exit = True
        thread.join(5)
        ledger.close()


if __name__ == "__main__":
    main()
