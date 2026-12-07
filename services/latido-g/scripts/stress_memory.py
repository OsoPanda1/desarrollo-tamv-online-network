"""Prueba de estres de memoria y velocidad de los contadores int8. Uso: PYTHONPATH=src python scripts/stress_memory.py"""
import time, resource, json, numpy as np
from latido_g.zo_c8 import C8Adapter, stochastic_round, apply_update, zo_step
from latido_g import toy
from latido_g.ledger import Chain, threshold_quorum
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey

def rss_mb(): return resource.getrusage(resource.RUSAGE_SELF).ru_maxrss/1024
out={}
# 1) memoria real del estado
rows=[]
for n in (1_000_000,10_000_000,50_000_000):
    c=np.zeros(n,np.int8); sc=np.zeros(-(-n//256),np.float32)
    rows.append({"params":n,"int8_MB":c.nbytes/1e6,"scales_MB":sc.nbytes/1e6,"fp32_adam_state_MB(m+v)":n*8/1e6,"ratio":round(n*8/(c.nbytes+sc.nbytes),2)}); del c,sc
out["estado_real"]=rows
# 2) kernel de actualizacion por bloques (50M params)
n=50_000_000; chunk=4_000_000; c=np.zeros(n,np.int8); rng=np.random.default_rng(0); t=time.perf_counter(); steps=3
for s in range(steps):
    for o in range(0,n,chunk):
        m=min(chunk,n-o); z=rng.standard_normal(m,dtype=np.float32)
        d=stochastic_round(-0.02*0.5*z/0.01,rng); v=c[o:o+m].astype(np.int16)+d
        v=v-np.sign(v)*(rng.random(m,dtype=np.float32)<0.002); c[o:o+m]=np.clip(v,-127,127)
dt=time.perf_counter()-t
out["kernel_50M"]={"s_por_paso":round(dt/steps,3),"Mparam_por_s":round(n*steps/dt/1e6,1),"maxrss_MB":round(rss_mb())}
# 3) saturacion: deriva sesgada con y sin decaimiento
res={}
for leak in (0.0,0.002,0.35):
    c=np.zeros(200_000,np.int8); r=np.random.default_rng(1)
    for s in range(600):
        v=c.astype(np.int16)+stochastic_round(r.standard_normal(c.size,dtype=np.float32)*0.8+0.3,r)
        v=v-np.sign(v)*(r.random(c.size,dtype=np.float32)<leak); c=np.clip(v,-127,127).astype(np.int8)
    res[f"leak={leak}"]=float(np.mean(np.abs(c.astype(np.int16))>=127))
out["saturacion_sesgo0.3_600pasos"]=res
# 4) pasos ZO completos en tarea de referencia + ledger
th0,loss,val,can=toy.make(); ad=C8Adapter(th0,0.01); t=time.perf_counter(); log=[zo_step(ad,loss,s,7,1e-2,0.02,0.0005) for s in range(1500)]; dt=time.perf_counter()-t
out["zo_toy"]={"pasos_por_s":round(1500/dt),"loss_inicial":loss(th0),"loss_final":loss(ad.effective()),"saturacion":ad.saturation()}
ks=[Ed25519PrivateKey.generate() for _ in range(3)]; ch=Chain(ks,threshold_quorum(2)); t=time.perf_counter()
for i in range(200): ch.add([json.dumps(r) for r in log[i*7:i*7+7]],["p"],ks[:2])
out["ledger"]={"bloques_por_s":round(200/(time.perf_counter()-t)),"verify":ch.verify()}
# 5) capacidad teorica en 40 GB (nominal, sin activaciones transitorias ni overhead)
bytes_pp={"AdamW fp32 (w+g+m+v)":16,"fp16 w+g + AdamW 8-bit (aprox.)":6,"LATIDO-G: base fp16 + int8 + escalas":2+1+4/256,"LATIDO-G: base int8 + int8":2+4/256}
out["capacidad_40GB_Mparams"]={k:round(40e9/v/1e6) for k,v in bytes_pp.items()}
out["16.11B_params_GB"]={k:round(16.11e9*v/1e9,1) for k,v in bytes_pp.items()}
print(json.dumps(out,indent=1)); json.dump(out,open("stress_results.json","w"),indent=1)
