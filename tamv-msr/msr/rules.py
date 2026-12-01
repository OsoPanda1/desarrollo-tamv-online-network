"""Reglas constitucionales. Cada manejador es PURO: valida contra el estado y
devuelve los cambios [tabla, clave, valor]. Si algo falla, no se muta nada."""
import re

from . import crypto, merkle
from .codec import Rejected, hobj

FEDERATIONS = ["IdentityNvida", "EconomyNubiwallet", "CognitiveIsabella", "MemoryBookPi",
               "TerritorialRdm", "GovernanceCouncil", "AcademyUtamv"]
RESTRICTED_FEDERATIONS = {"CognitiveIsabella", "GovernanceCouncil", "AcademyUtamv"}
ID_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._:-]{0,95}\Z")
HEX64 = re.compile(r"^[0-9a-f]{64}\Z")
HEX128 = re.compile(r"^[0-9a-f]{128}\Z")
MAX_TTL = 86400
MAX_AMOUNT = 10**15


def need(condition, code, detail=""):
    if not condition:
        raise Rejected(code, detail)


def fields(obj, required: dict, optional: dict | None = None):
    optional = optional or {}
    need(isinstance(obj, dict), "BAD_SCHEMA", "se esperaba un objeto")
    need(set(required) <= set(obj), "BAD_SCHEMA", f"faltan: {sorted(set(required) - set(obj))}")
    need(set(obj) <= set(required) | set(optional), "BAD_SCHEMA",
         f"sobran: {sorted(set(obj) - set(required) - set(optional))}")
    for key, value in obj.items():
        kind = required.get(key, optional.get(key))
        need(type(value) is kind, "BAD_SCHEMA", f"{key} debe ser {kind.__name__}")
    return obj


def ident(value):
    need(isinstance(value, str) and ID_RE.match(value), "BAD_ID", str(value)[:100])
    return value


def amount(value):
    need(type(value) is int and 0 < value <= MAX_AMOUNT, "BAD_AMOUNT")
    return value


class State:
    def __init__(self, genesis: dict):
        self.genesis = genesis
        self.chain = hobj("genesis", genesis)
        self.params = genesis["params"]
        self.tables = {name: {} for name in
                       ("identities", "aliases", "cells", "intents", "evidence", "anchors", "meta")}
        for public in genesis["identities"]:
            self.tables["identities"][crypto.did_of(public)] = {"public": public, "nonce": 0}
        council = genesis["roles"]["council"]["members"][0]
        for cell_id in (genesis["fenix_cell"], genesis["infra_cell"]):
            self.tables["cells"][cell_id] = self._new_cell(
                cell_id, "EconomyNubiwallet", council, system=True)
        self.tables["meta"] = {"supply": 0, "epoch": 0}
        self.pending: list[tuple[str, str]] = []  # (federación, entry_hash) sin sellar

    @staticmethod
    def _new_cell(cell_id, federation, owner, system=False):
        return {"cell_id": cell_id, "federation": federation, "owner": owner, "balance": 0,
                "height": 0, "frozen": False, "system": system, "rules": {}, "day": 0,
                "spent_today": 0, "state_root": hobj("cell-new", [cell_id, owner])}

    def get(self, table, key, code):
        value = self.tables[table].get(key)
        need(value is not None, code, str(key)[:100])
        return value

    def cell(self, cell_id):
        return dict(self.get("cells", ident(cell_id), "UNKNOWN_CELL"))

    def apply(self, changes):
        for table, key, value in changes:
            self.tables[table][key] = value

    def check_conservation(self):
        total = sum(c["balance"] for c in self.tables["cells"].values())
        need(total == self.tables["meta"]["supply"], "INVARIANT_SUPPLY")


def _tick(cells: list[dict], tx_hash: str):
    """Reloj de Lamport: las células que interactúan comparten el nuevo instante."""
    clock = max(c["height"] for c in cells) + 1
    for c in cells:
        c["height"] = clock
        c["state_root"] = hobj("cell", [c["cell_id"], c["balance"], c["frozen"], clock,
                                        c["state_root"], tx_hash])
    return [["cells", c["cell_id"], c] for c in cells]


def _role(state, signers, role):
    spec = state.genesis["roles"][role]
    have = len(set(signers) & set(spec["members"]))
    need(have >= spec["threshold"], "QUORUM", f"{role}: {have}/{spec['threshold']} firmas")


def _issuer(state, ctx, federation):
    need(ctx["actor"] in state.genesis["issuers"].get(federation, []),
         "ISSUER_NOT_AUTHORIZED", federation)
    if federation == "GovernanceCouncil":
        _role(state, ctx["signers"], "council")


# --- manejadores -----------------------------------------------------------
def register_identity(state, ctx, p):
    fields(p, {"public": dict}, {"alias": str})
    fields(p["public"], {"ed25519": str, "mldsa65": str})
    need(crypto.did_of_safe(p["public"]) == ctx["actor"], "DID_MISMATCH")
    need(ctx["actor"] not in state.tables["identities"], "IDENTITY_EXISTS")
    changes = []
    if "alias" in p:
        need(ident(p["alias"]) not in state.tables["aliases"], "ALIAS_TAKEN")
        changes.append(["aliases", p["alias"], ctx["actor"]])
    return changes, "IdentityNvida"


def create_cell(state, ctx, p):
    fields(p, {"cell_id": str, "federation": str})
    need(p["federation"] in FEDERATIONS, "BAD_FEDERATION")
    need(ident(p["cell_id"]) not in state.tables["cells"], "CELL_EXISTS")
    if p["federation"] in RESTRICTED_FEDERATIONS:
        _issuer(state, ctx, p["federation"])
    # Saldo inicial siempre 0: solo la tesorería (con quórum) puede emitir TC.
    cell = state._new_cell(p["cell_id"], p["federation"], ctx["actor"])
    return [["cells", p["cell_id"], cell]], p["federation"]


def mint(state, ctx, p):
    fields(p, {"cell_id": str, "amount": int, "reason": str})
    _role(state, ctx["signers"], "treasury")
    cell, value = state.cell(p["cell_id"]), amount(p["amount"])
    need(not cell["frozen"], "FROZEN_GUARDIANIA", cell["cell_id"])
    need(0 < len(p["reason"]) <= 280, "BAD_SCHEMA", "reason")
    supply = state.tables["meta"]["supply"] + value
    need(supply <= MAX_AMOUNT, "SUPPLY_LIMIT")
    cell["balance"] += value
    return _tick([cell], ctx["tx_hash"]) + [["meta", "supply", supply]], "EconomyNubiwallet"


def set_guard_rules(state, ctx, p):
    fields(p, {"cell_id": str, "rules": dict})
    cell = state.cell(p["cell_id"])
    need(cell["owner"] == ctx["actor"] and not cell["system"], "NOT_OWNER")
    need(not cell["frozen"], "FROZEN_GUARDIANIA")
    rules = fields(p["rules"], {}, {"daily_limit": int, "whitelist": list})
    if "daily_limit" in rules:
        amount(rules["daily_limit"])
    if "whitelist" in rules:
        need(len(rules["whitelist"]) <= 100, "BAD_SCHEMA", "whitelist")
        for item in rules["whitelist"]:
            ident(item)
    cell["rules"] = rules
    return _tick([cell], ctx["tx_hash"]), "EconomyNubiwallet"


def attestation_body(chain: str, intent: dict, att: dict) -> dict:
    return {"chain": chain, "intent": intent, "risk_score": att["risk_score"],
            "policy_hash": att["policy_hash"], "expires": att["expires"]}


INTENT_FIELDS = {"intent_id": str, "source_cell_id": str, "creator_cell_id": str, "total_tc": int,
                 "creator_bps": int, "fenix_bps": int, "tamvcrumbs_commitment": str}


def intent(state, ctx, p):
    fields(p, {**INTENT_FIELDS, "eoct": dict})
    att = fields(p["eoct"], {"risk_score": int, "policy_hash": str, "expires": int,
                             "signature": dict})
    need(ident(p["intent_id"]) not in state.tables["intents"], "INTENT_EXISTS")
    source, creator = state.cell(p["source_cell_id"]), state.cell(p["creator_cell_id"])
    fenix = state.cell(state.genesis["fenix_cell"])
    infra = state.cell(state.genesis["infra_cell"])
    need(source["owner"] == ctx["actor"] and not source["system"], "NOT_OWNER")
    need(source["cell_id"] != creator["cell_id"] and not creator["system"], "BAD_CREATOR")
    need(creator["owner"] != source["owner"], "SELF_DEALING")
    for c in (source, creator, fenix, infra):
        need(not c["frozen"], "FROZEN_GUARDIANIA", c["cell_id"])
    need(HEX128.match(p["tamvcrumbs_commitment"]), "BAD_COMMITMENT", "SHA-512/SHA3-512 en hex")

    # EOCT: el riesgo lo atestigua un evaluador autorizado, no el propio usuario.
    evaluator = att["signature"].get("signer")
    need(evaluator in state.genesis["roles"]["evaluators"]["members"], "EOCT_UNTRUSTED")
    body = attestation_body(state.chain, {k: p[k] for k in INTENT_FIELDS}, att)
    crypto.verify(state.get("identities", evaluator, "UNKNOWN_IDENTITY")["public"],
                  "eoct", body, att["signature"])
    need(HEX64.match(att["policy_hash"]), "BAD_SCHEMA", "policy_hash")
    need(ctx["ts"] <= att["expires"] <= ctx["ts"] + MAX_TTL, "EOCT_EXPIRED")
    need(0 <= att["risk_score"] <= state.params["eoct_max_risk"], "REJECTED_EOCT",
         f"riesgo {att['risk_score']}")

    total = amount(p["total_tc"])
    creator_bps, fenix_bps = p["creator_bps"], p["fenix_bps"]
    need(state.params["creator_min_bps"] <= creator_bps <= 10000, "CREATOR_FLOOR")
    need(fenix_bps == state.params["fenix_bps"], "FENIX_SHARE")
    need(creator_bps + fenix_bps <= 10000, "SPLIT_OVERFLOW")
    creator_share = total * creator_bps // 10000
    fenix_share = (total * fenix_bps + 9999) // 10000  # hacia arriba: fraccionar no la evita
    infra_share = total - creator_share - fenix_share
    need(infra_share >= 0, "SPLIT_OVERFLOW", "el redondeo excede el total")
    # El piso se comprueba sobre importes reales, no solo sobre porcentajes.
    need(creator_share * 10000 >= total * state.params["creator_min_bps"], "CREATOR_FLOOR",
         "el redondeo deja al creador bajo el mínimo")
    need(source["balance"] >= total, "INSUFFICIENT_FUNDS")

    rules, day = source["rules"], ctx["ts"] // 86400
    spent = source["spent_today"] if source["day"] == day else 0
    if "whitelist" in rules:
        need(creator["cell_id"] in rules["whitelist"], "GUARD_WHITELIST")
    if "daily_limit" in rules:
        need(spent + total <= rules["daily_limit"], "GUARD_DAILY_LIMIT")
    source["day"], source["spent_today"] = day, spent + total

    source["balance"] -= total
    creator["balance"] += creator_share
    fenix["balance"] += fenix_share
    infra["balance"] += infra_share
    record = {"intent_id": p["intent_id"], "status": "APPROVED", "source": source["cell_id"],
              "creator": creator["cell_id"], "total": total, "tx_hash": ctx["tx_hash"],
              "shares": {creator["cell_id"]: creator_share, fenix["cell_id"]: fenix_share,
                         infra["cell_id"]: infra_share},
              "recovered": {}, "reparations": []}
    return (_tick([source, creator, fenix, infra], ctx["tx_hash"])
            + [["intents", p["intent_id"], record]]), "EconomyNubiwallet"


def _set_frozen(state, ctx, p, frozen):
    fields(p, {"cell_id": str, "reason": str})
    _role(state, ctx["signers"], "guardians")
    cell = state.cell(p["cell_id"])
    need(not cell["system"], "SYSTEM_CELL")
    need(cell["frozen"] is not frozen, "NO_CHANGE")
    need(0 < len(p["reason"]) <= 280, "BAD_SCHEMA", "reason")
    cell["frozen"] = frozen
    return _tick([cell], ctx["tx_hash"]), "GovernanceCouncil"


def freeze(state, ctx, p):
    return _set_frozen(state, ctx, p, True)


def unfreeze(state, ctx, p):
    return _set_frozen(state, ctx, p, False)


def reparation(state, ctx, p):
    """Reparar sin borrar: etiqueta el original y añade el movimiento compensatorio."""
    fields(p, {"intent_id": str, "offender_cell_id": str, "amount": int, "reason": str})
    _role(state, ctx["signers"], "council")
    record = dict(state.get("intents", ident(p["intent_id"]), "UNKNOWN_INTENT"))
    offender_id = ident(p["offender_cell_id"])
    need(offender_id in record["shares"], "NOT_A_RECIPIENT")
    need(0 < len(p["reason"]) <= 280, "BAD_SCHEMA", "reason")
    offender, victim = state.cell(offender_id), state.cell(record["source"])
    already = record["recovered"].get(offender_id, 0)
    requested = amount(p["amount"])
    need(requested <= record["shares"][offender_id] - already, "OVER_RECOVERY")
    moved = min(requested, offender["balance"])
    offender["balance"] -= moved
    victim["balance"] += moved
    if not offender["system"]:
        offender["frozen"] = True
    record["recovered"] = {**record["recovered"], offender_id: already + moved}
    record["status"] = "NOT_APPROVED_BY_TAMV"
    record["reparations"] = record["reparations"] + [{
        "tx_hash": ctx["tx_hash"], "offender": offender_id, "requested": requested,
        "recovered": moved, "shortfall": requested - moved, "reason": p["reason"]}]
    return (_tick([offender, victim], ctx["tx_hash"])
            + [["intents", record["intent_id"], record]]), "GovernanceCouncil"


def evidence(state, ctx, p):
    fields(p, {"evidence_id": str, "federation": str, "payload_sha3_512": str},
           {"doi_or_uri": str})
    need(p["federation"] in FEDERATIONS, "BAD_FEDERATION")
    if p["federation"] in RESTRICTED_FEDERATIONS:
        _issuer(state, ctx, p["federation"])
    need(ident(p["evidence_id"]) not in state.tables["evidence"], "EVIDENCE_EXISTS")
    need(HEX128.match(p["payload_sha3_512"]), "BAD_HASH", "SHA3-512 en hex")
    need(len(p.get("doi_or_uri", "")) <= 512, "BAD_SCHEMA", "doi_or_uri")
    record = {**p, "author": ctx["actor"], "ts": ctx["ts"], "tx_hash": ctx["tx_hash"]}
    return [["evidence", p["evidence_id"], record]], p["federation"]


def seal_epoch(state, ctx, p):
    fields(p, {"epoch": int})
    _role(state, ctx["signers"], "operators")
    epoch = state.tables["meta"]["epoch"] + 1
    need(p["epoch"] == epoch, "BAD_EPOCH", f"se esperaba {epoch}")
    need(state.pending, "EMPTY_EPOCH")
    leaves = {f: [h for fed, h in state.pending if fed == f] for f in FEDERATIONS}
    roots = {f: merkle.root(leaves[f], f) for f in FEDERATIONS}
    master = merkle.root([f"{f}:{roots[f]}" for f in FEDERATIONS])
    anchor = {"epoch": epoch, "federation_roots": roots, "master_msr_root": master,
              "sealed_records_count": len(state.pending), "leaves": leaves, "ts": ctx["ts"]}
    return [["anchors", str(epoch), anchor], ["meta", "epoch", epoch]], None


HANDLERS = {f.__name__: f for f in (register_identity, create_cell, mint, set_guard_rules, intent,
                                    freeze, unfreeze, reparation, evidence, seal_epoch)}


def evaluate(state: State, tx: dict, ts: int, domain: str = "tx"):
    """Autentica y valida una transacción. No muta. Devuelve (tx_hash, cambios, federación)."""
    fields(tx, {"body": dict, "signatures": list})
    body = fields(tx["body"], {"chain": str, "type": str, "actor": str, "nonce": int,
                               "expires": int, "payload": dict})
    need(body["chain"] == state.chain, "WRONG_CHAIN")
    need(body["type"] in HANDLERS, "UNKNOWN_TYPE")
    need(ts <= body["expires"] <= ts + MAX_TTL, "EXPIRED")
    need(1 <= len(tx["signatures"]) <= 10, "BAD_SIGNATURE", "número de firmas")
    registering = body["type"] == "register_identity"
    signers = []
    for sig in tx["signatures"]:
        fields(sig, {"signer": str, "ed25519": str, "mldsa65": str})
        did = sig["signer"]
        need(did not in signers, "BAD_SIGNATURE", "firmante repetido")
        if registering:
            need(did == body["actor"], "BAD_SIGNATURE", "solo firma la propia identidad")
            public = fields(body["payload"].get("public"), {"ed25519": str, "mldsa65": str})
            need(crypto.did_of_safe(public) == did, "DID_MISMATCH")
        else:
            public = state.get("identities", did, "UNKNOWN_IDENTITY")["public"]
        crypto.verify(public, domain, body, sig)
        signers.append(did)
    need(body["actor"] in signers, "BAD_SIGNATURE", "falta la firma del actor")
    expected = state.tables["identities"].get(body["actor"], {}).get("nonce", 0)
    need(body["nonce"] == expected, "BAD_NONCE", f"se esperaba {expected}")

    tx_hash = hobj("tx", body)
    ctx = {"actor": body["actor"], "signers": signers, "ts": ts, "tx_hash": tx_hash}
    changes, federation = HANDLERS[body["type"]](state, ctx, body["payload"])
    identity = state.tables["identities"].get(body["actor"]) or {
        "public": body["payload"]["public"], "nonce": 0}
    changes = changes + [["identities", body["actor"], {**identity, "nonce": expected + 1}]]
    return tx_hash, changes, federation
