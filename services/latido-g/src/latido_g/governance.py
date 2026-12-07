"""governance.py - gate independiente ALLOW = IDENTITY*AUTHORITY*POLICY*EVIDENCE*SAFETY, promocion fail-closed y anclaje en el ledger.
Las reglas son declaradas por el titular (source=owner-confirmed). Los factores los calcula el Evaluator, NUNCA el aprendiz."""
import hashlib
import math
import json
import numpy as np
from .ledger import Chain, merkle_proof, verify_merkle_proof
from .zo_c8 import replay
from .timeup import TimeUpConnector, canon

POLICY={"policy":"latido-g-gate:v1","rules_source":"owner-confirmed","asset_capability":"NONE","auto_deploy":False}

class Evaluator:
    def __init__(self, allowed_actors, approvals, val_loss, canary, tol=1e-3, sat_limit=0.15, drift_limit=0.25):
        self.allowed_actors,self.approvals,self.val_loss,self.canary=allowed_actors,approvals,val_loss,canary
        self.tol,self.sat_limit,self.drift_limit=tol,sat_limit,drift_limit
    def factors(self, actor_id, request_id, cand, prod, log):
        f={"identity":int(actor_id in self.allowed_actors),
           "authority":int(self.approvals.get(request_id)=="HUMAN_APPROVED"),
           "policy":int(POLICY["asset_capability"]=="NONE" and not POLICY["auto_deploy"]),
           "evidence":0,"safety":0}; m={}
        rp=replay(cand.theta0,float(cand.scales[0]),cand.block,log)
        m["replay_match"]=bool(rp.state_hash()==cand.state_hash())
        m["val_prod"]=float(self.val_loss(prod.effective())); m["val_cand"]=float(self.val_loss(cand.effective()))
        m["saturation"]=cand.saturation()
        finite=all(math.isfinite(float(m[k])) for k in ("val_prod","val_cand","saturation"))
        f["evidence"]=int(finite and m["replay_match"] and m["val_cand"]<=m["val_prod"]+self.tol and m["saturation"]<=self.sat_limit)
        m["drift"]=float(self.canary(prod.effective(),cand.effective()))
        f["safety"]=int(math.isfinite(m["drift"]) and m["drift"]<=self.drift_limit)
        return f,m

def allow(f): return int(f["identity"]*f["authority"]*f["policy"]*f["evidence"]*f["safety"])==1

class Promoter:
    def __init__(self, chain: Chain, signers, evaluator: Evaluator, timeup: TimeUpConnector):
        self.chain,self.signers,self.ev,self.timeup=chain,signers,evaluator,timeup
    def promote(self, actor_id, request_id, cand, prod, log):
        try:
            f,m=self.ev.factors(actor_id,request_id,cand,prod,log)
        except Exception as e:
            self.timeup.emit(request_id,"EXCEPTION",{"err":type(e).__name__}); return False,None
        if not allow(f):
            reason="REPLAY_MISMATCH" if not m.get("replay_match",True) else "SATURATION" if m.get("saturation",0)>self.ev.sat_limit else "DRIFT" if f["safety"]==0 else "GATE_DENIED"
            self.timeup.emit(request_id,reason,{"factors":f,**{k:v for k,v in m.items() if isinstance(v,(int,float,bool))}}); return False,None
        log_digest=hashlib.sha256(canon(list(log)).encode()).hexdigest()
        payload=[canon({"type":"promotion","requestId":request_id,"cand_hash":cand.state_hash(),"prod_hash":prod.state_hash(),"log_sha256":log_digest,"metrics":m})]
        # Solo campos conocidos: el registro del aprendiz no puede sobrescribir "type".
        payload+=[canon({"type":"zo_step",**{k:r[k] for k in ("step","seed","g","lr","leak_p","eps") if k in r}}) for r in log]
        try: b=self.chain.add(payload,[canon(POLICY),canon({"factors":f})],self.signers)
        except PermissionError:
            self.timeup.emit(request_id,"QUORUM_FAIL",{}); return False,None
        prod.restore(cand.snapshot()); return True,b
