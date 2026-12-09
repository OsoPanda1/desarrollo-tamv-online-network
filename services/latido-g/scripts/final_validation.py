"""Validacion criptografica final de extremo a extremo. Uso: PYTHONPATH=src python scripts/final_validation.py"""
import json, os, tempfile
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
from cryptography.hazmat.primitives.asymmetric.x25519 import X25519PrivateKey
from cryptography.hazmat.primitives import serialization
from latido_g.federations import CANONICAL_FEDERATION_IDS, validate_canonical_roster
from latido_g.ledger import *
from latido_g.zo_c8 import *
from latido_g.envelope import seal, open_
from latido_g.timeup import *
from latido_g.governance import *
from latido_g import toy

th0,loss,val,can=toy.make(); ad=C8Adapter(th0,0.01); prod=C8Adapter(th0,0.01)
log=[zo_step(ad,loss,s,7,1e-2,0.02,0.0005) for s in range(1500)]
cfg=json.load(open(os.path.join(os.path.dirname(__file__),"..","config","federations.json")))
defined=validate_canonical_roster(cfg["defined"])
keys={f:[Ed25519PrivateKey.generate() for _ in range(2)] for f in defined}
fed={f:{pub_hex(k) for k in ks} for f,ks in keys.items()}
allk=[k for ks in keys.values() for k in ks]
chain=Chain(allk,federated_quorum(fed,cfg["per_federation_threshold"],cfg["min_federations"]))
tmp=tempfile.mkdtemp(); tkey=Ed25519PrivateKey.generate(); sink=FileSink(os.path.join(tmp,"sink.jsonl"))
tu=TimeUpConnector(tkey,[sink],os.path.join(tmp,"outbox.jsonl"),sleep=lambda s:None)
ev=Evaluator({"op1"},{"R1":"HUMAN_APPROVED"},val,can,drift_limit=10.0)
signers=[keys[f][0] for f in defined]
pr=Promoter(chain,signers,ev,tu)
rep={}
ok,blk=pr.promote("op1","R1",ad,prod,log); rep["promocion_aprobada"]=ok
ok2,_=pr.promote("op1","R2-sin-aprobacion",ad,prod,log); rep["promocion_sin_aprobacion_denegada"]=(not ok2)
rep["timeup_pendientes"]=tu.pending(); tu.flush(); rep["timeup_entregados"]=tu.pending()==0
sent=[json.loads(l) for l in open(sink.path)]; rep["timeup_firma_valida"]=all(verify_signed(s,{pub_hex(tkey)}) for s in sent)
rep["timeup_destinatario"]=sent[0]["event"]["recipient"]
rep["replay_exacto"]=replay(th0,0.01,256,log).state_hash()==prod.state_hash()
rep["cadena_verificada"]=chain.verify()
valid_signers=chain.valid_signers(blk)
attested=sorted(f for f in defined if fed[f] & valid_signers)
rep["federaciones_atestadas"]=len(attested); rep["federaciones_atestadas_ids"]=attested
rep["quorum_federado_7"]=bool(chain.quorum(valid_signers)) and len(attested)==len(CANONICAL_FEDERATION_IDS)
p=merkle_proof([x.encode() for x in blk.payload],5); rep["prueba_merkle_paso"]=verify_merkle_proof(blk.payload[5].encode(),p,bytes.fromhex(blk.merkle_root))
rx=X25519PrivateKey.generate(); rpub=rx.public_key().public_bytes(serialization.Encoding.Raw,serialization.PublicFormat.Raw)
env=seal(json.dumps({"cand_hash":prod.state_hash()}).encode(),rpub,keys[defined[0]][0],blk.hybrid_hash.encode())
rep["sobre_3_capas_abre"]=json.loads(open_(env,rx,{env["signer"]}))["cand_hash"]==prod.state_hash()
rep["loss_inicial"]=loss(th0); rep["loss_final"]=loss(prod.effective()); rep["bytes_estado_adaptador"]=prod.nbytes_state()
rep["federaciones_definidas"]=defined; rep["federaciones_pendientes_de_definicion"]=cfg.get("pending_definition_count",0)
rep["TODO_OK"]=all(v for k,v in rep.items() if isinstance(v,bool))
print(json.dumps(rep,indent=1)); json.dump(rep,open("validation_report.json","w"),indent=1)
assert rep["TODO_OK"]
