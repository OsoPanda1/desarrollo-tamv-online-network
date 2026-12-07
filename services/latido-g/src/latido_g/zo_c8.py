"""zo_c8.py - Orden cero (MeZO/SPSA) + adaptador de contadores int8 con redondeo estocastico, decaimiento y replay por semilla.
El estado del adaptador ES: theta0 (congelado, solo lectura) + escala_por_bloque * contador_int8. Sin copia fp32 del adaptador."""
import hashlib, math
import numpy as np

class C8Adapter:
    def __init__(self, theta0, scale=0.01, block=256):
        self.theta0=np.asarray(theta0,np.float32).copy(); self.theta0.setflags(write=False)
        self.n=self.theta0.size; self.block=block
        self.c=np.zeros(self.n,np.int8); self.scales=np.full(math.ceil(self.n/block),scale,np.float32)
    def scale_vec(self): return np.repeat(self.scales,self.block)[:self.n]
    def effective(self): return self.theta0+self.scale_vec()*self.c.astype(np.float32)
    def saturation(self): return float(np.mean(np.abs(self.c.astype(np.int16))>=127))
    def state_hash(self): return hashlib.sha256(self.c.tobytes()+self.scales.tobytes()).hexdigest()
    def snapshot(self): return self.c.copy(), self.scales.copy()
    def restore(self, snap): self.c=snap[0].copy(); self.scales=snap[1].copy()
    def nbytes_state(self): return self.c.nbytes+self.scales.nbytes

def stochastic_round(x, rng):
    return np.floor(x + rng.random(x.shape, dtype=np.float32)).astype(np.int16)

def apply_update(ad, step, seed, g, lr, leak_p):
    """Determinista: depende solo de (seed, step, g, lr, leak_p). Es lo que se registra y se re-ejecuta en auditoria."""
    z=np.random.default_rng([seed,step,0]).standard_normal(ad.n).astype(np.float32)
    rng=np.random.default_rng([seed,step,1])
    delta=-np.float32(lr)*np.float32(g)*z/ad.scale_vec()
    new=ad.c.astype(np.int16)+stochastic_round(delta.astype(np.float32),rng)
    leak=(rng.random(ad.n,dtype=np.float32)<np.float32(leak_p))
    new=new-np.sign(new)*leak
    ad.c=np.clip(new,-127,127).astype(np.int8)

def zo_step(ad, loss_fn, step, seed, eps=1e-2, lr=0.05, leak_p=0.002):
    z=np.random.default_rng([seed,step,0]).standard_normal(ad.n).astype(np.float32)
    th=ad.effective()
    lp_=loss_fn(th+np.float32(eps)*z); lm=loss_fn(th-np.float32(eps)*z)
    g=np.float32((lp_-lm)/(2*eps))
    apply_update(ad,step,seed,g,lr,leak_p)
    return {"step":step,"seed":seed,"g":float(g),"lr":lr,"leak_p":leak_p,"eps":eps}

def replay(theta0, scale, block, log):
    """Reconstruye el estado final desde el registro. Prueba igualdad de ESTADO, no de registro:
    campos sin efecto sobre el estado (p. ej. eps) no se validan aquí. El registro completo queda
    comprometido por hash en el bloque firmado (log_sha256) y por la cadena del ledger."""
    ad=C8Adapter(theta0,scale,block)
    for r in log: apply_update(ad,r["step"],r["seed"],np.float32(r["g"]),r["lr"],r["leak_p"])
    return ad
