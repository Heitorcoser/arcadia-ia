# Onda mergulhante 2D: escoamento potencial totalmente não linear, periódico em x, fundo plano (fontes dessingularizadas).
import numpy as np, sys, json
from scipy.interpolate import CubicSpline
g=1.0; KD=0.5
def geom(x,y):
    # s por comprimento, periódico: x[n]=x[0]+2pi
    X=np.r_[x,x[0]+2*np.pi]; Y=np.r_[y,y[0]]; ds=np.hypot(np.diff(X),np.diff(Y)); s=np.r_[0,np.cumsum(ds)]
    return X,Y,s
def tang(x,y):
    X,Y,s=geom(x,y); cx=CubicSpline(s,X-s/s[-1]*2*np.pi,bc_type='periodic') if False else None
    fx=CubicSpline(s,np.r_[X[:-1]-2*np.pi*s[:-1]/s[-1],X[0]],bc_type='periodic'); fy=CubicSpline(s,Y,bc_type='periodic')
    tx=fx(s[:-1],1)+2*np.pi/s[-1]; ty=fy(s[:-1],1); n=np.hypot(tx,ty); return tx/n,ty/n,s,fx,fy
def vel(x,y,phi,d,off=0.9):
    tx,ty,s,_,_=tang(x,y); nx,ny=-ty,tx   # normal para cima/fora
    ds=np.diff(s); h=0.5*(ds+np.roll(ds,1))
    kap=(np.roll(tx,-1)*np.roll(ty,1)-np.roll(ty,-1)*np.roll(tx,1))/(2*h); kk=np.abs(kap); kk=np.maximum(kk,np.maximum(np.roll(kk,1),np.roll(kk,-1))); o=np.minimum(h*off,0.35/(kk+1e-6)); xs=x+nx*o; ys=y+ny*o
    DX=x[:,None]-xs[None]; DY=y[:,None]-ys[None]; DI=y[:,None]+ys[None]+2*d
    c1=np.cosh(DY)-np.cos(DX); c2=np.cosh(DI)-np.cos(DX)
    A=0.5*np.log(2*c1)+0.5*np.log(2*c2)-(d+0)   # constante cai fora
    N=len(x); M=np.zeros((N+1,N+1)); M[:N,:N]=A; M[:N,N]=1; M[N,:N]=1
    q=np.linalg.solve(M,np.r_[phi,0])
    sx=np.sin(DX); u=(0.5*sx/c1+0.5*sx/c2)@q[:N]; v=(0.5*np.sinh(DY)/c1+0.5*np.sinh(DI)/c2)@q[:N]
    return u,v
def regrid(x,y,phi,N,dens):
    tx,ty,s,fx,fy=tang(x,y); fp=CubicSpline(s,np.r_[phi,phi[0]],bc_type='periodic')
    # densidade: mais pontos onde curva e no alto
    m=4*N; ss=np.linspace(0,s[-1],m+1); X1=fx(ss,1)+2*np.pi/s[-1]; Y1=fy(ss,1); X2=fx(ss,2); Y2=fy(ss,2); k=np.abs(X1*Y2-Y1*X2)/(X1**2+Y1**2)**1.5
    k=np.minimum(k,60); Yh=fy(ss); w=1+dens*np.maximum(0,(Yh-Yh.mean())/(Yh.max()-Yh.mean()))+KD*k
    for _ in range(40): w=0.25*np.roll(w[:-1],1)[np.r_[0:m,0]]+0.5*w+0.25*np.roll(w[:-1],-1)[np.r_[0:m,0]]
    c=np.r_[0,np.cumsum(0.5*(w[1:]+w[:-1]))]; c/=c[-1]; sn=np.interp(np.arange(N)/N,c,ss)
    return fx(sn)+2*np.pi*sn/s[-1],fy(sn),fp(sn)
def smooth5(f): return f-( -np.roll(f,2)+4*np.roll(f,1)-10*f*0-0+4*np.roll(f,-1)-np.roll(f,-2)-6*f)/(-16)*1.0 if False else (-np.roll(f,2)+4*np.roll(f,1)+10*f+4*np.roll(f,-1)-np.roll(f,-2))/16
def run(a,d,N=320,dt0=0.02,tmax=12,amp=1.0,every=4):
    x=np.arange(N)/N*2*np.pi; om=np.sqrt(g*np.tanh(d)); y=a*np.cos(x); phi=amp*a*g/om*np.cosh(y+d)/np.cosh(d)*np.sin(x)
    x,y,phi=regrid(x,y,phi,N,2); t=0; fr=[]; n=0; E0=None
    def rhs(x,y,phi):
        u,v=vel(x,y,phi,d); return u,v,0.5*(u*u+v*v)-g*y
    while t<tmax:
        u,v,p=rhs(x,y,phi); _,_,s,_,_=tang(x,y); ds=np.diff(s).min(); sp=np.hypot(u,v).max(); dt=min(dt0,0.35*np.sqrt(ds),0.45*ds/sp*3)
        if n%every==0: fr.append((t,x.copy(),y.copy(),u.copy(),v.copy()))
        try:
         k1=(u,v,p); k2=rhs(x+dt/2*k1[0],y+dt/2*k1[1],phi+dt/2*k1[2]); k3=rhs(x+dt/2*k2[0],y+dt/2*k2[1],phi+dt/2*k2[2]); k4=rhs(x+dt*k3[0],y+dt*k3[1],phi+dt*k3[2])
         x,y,phi=[q+dt/6*(a1+2*a2+2*a3+a4) for q,a1,a2,a3,a4 in zip((x,y,phi),k1,k2,k3,k4)]
        except Exception as e: print('quebrou',a,d,'t',round(t,3)); break
        if not np.isfinite(x).all(): print('nan',a,d,round(t,3)); break
        t+=dt; n+=1
        if n%3==0:
            r=x-np.arange(N)*2*np.pi/N; x=smooth5(r)+np.arange(N)*2*np.pi/N; y=smooth5(y); phi=smooth5(phi)
        if n%2==0: x,y,phi=regrid(x,y,phi,N,2.5)
        if not np.isfinite(x).all(): print('nan',t); break
        dx=np.diff(np.r_[x,x[0]+2*np.pi]); ov=np.where(dx<0)[0]
        if len(ov)>4:
            i0,i1=ov[0],ov[-1]+1
            if i0<N//8: # recomeça a numeração longe da crista
                k=N//2; x=np.r_[x[k:],x[:k]+2*np.pi]; y=np.roll(y,-k); phi=np.roll(phi,-k); continue
            oh=x[i0]-x[min(i1,N-1)]; H=y.max()-y.min()
            fx_=x[i1:]; fy_=y[i1:]
            if oh>0.12*H and len(fx_)>5:
                yf=np.interp(x[i0:i1],fx_,fy_)
                if (y[i0:i1]<yf+0.015*H)[:max(3,(i1-i0)//2)].any(): fr.append((t,x.copy(),y.copy(),u.copy(),v.copy())); print('toque',a,d,'t=%.2f'%t,'oh/H=%.2f'%(oh/H)); break
    return fr
if __name__=='__main__':
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    P=[(0.42,0.9),(0.35,0.7),(0.3,0.55),(0.5,1.2),(0.54,3.0),(0.25,0.4)]
    f,ax=plt.subplots(3,2,figsize=(16,13)); ax=ax.ravel()
    for q,(a,d) in enumerate(P):
        try: fr=run(a,d,N=260)
        except Exception as e: print('erro',a,d,e); continue
        print(a,d,'t',fr[-1][0],len(fr)); np.savez(f'r{q}.npz',t=[z[0] for z in fr],X=[z[1] for z in fr],Y=[z[2] for z in fr],a=a,d=d)
        for z in fr[max(0,len(fr)-60)::6]+[fr[-1]]:
            i=np.argmax(z[2]); x0=z[1][i]*0; ax[q].plot(np.r_[z[1],z[1]+2*np.pi]-z[0]*0,np.r_[z[2],z[2]],lw=.8)
        z=fr[-1]; i=np.argmax(z[2]); ax[q].set_xlim(z[1][i]%(2*np.pi)+(z[1][i]//(2*np.pi))*2*np.pi-1.5,z[1][i]+2); ax[q].set_aspect('equal'); ax[q].set_title(f'a={a} d={d}')
    plt.tight_layout(); plt.savefig('s.png',dpi=70)
