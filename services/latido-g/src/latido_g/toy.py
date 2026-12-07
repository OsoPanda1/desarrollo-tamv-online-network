"""toy.py - tarea de referencia reproducible (estudiante/maestro MLP) para pruebas y demostracion."""
import numpy as np
din,h=8,16; N=din*h+h+h+1
def fwd(t,X):
    W1=t[:din*h].reshape(din,h); b1=t[din*h:din*h+h]; W2=t[din*h+h:din*h+2*h]; b2=t[-1]
    return np.tanh(X@W1+b1)@W2+b2
def make(seed=0):
    r=np.random.default_rng(seed); X=r.standard_normal((256,din)).astype(np.float32)
    tt=(r.standard_normal(N)*.5).astype(np.float32); Y=fwd(tt,X)
    Xv=r.standard_normal((256,din)).astype(np.float32); Yv=fwd(tt,Xv)
    th0=(r.standard_normal(N)*.3).astype(np.float32); Xc=r.standard_normal((32,din)).astype(np.float32)
    loss=lambda t: float(np.mean((fwd(t,X)-Y)**2)); val=lambda t: float(np.mean((fwd(t,Xv)-Yv)**2))
    canary=lambda a,b: float(np.mean((fwd(a,Xc)-fwd(b,Xc))**2))
    return th0,loss,val,canary
