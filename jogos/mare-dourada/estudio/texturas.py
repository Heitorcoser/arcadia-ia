"""Texturas da água, da espuma e dos respingos, feitas por simulação simples (sem fotos nem IA de imagem).
Uso: python3 texturas.py agua|espuma|respingo"""
import numpy as np, sys, os
from PIL import Image
from numba import njit, prange
AQUI=os.path.dirname(os.path.abspath(__file__)); TEX=AQUI+'/../tex/'
rng=np.random.default_rng(11)
def campo(n,esp,s=1):
    r=np.random.default_rng(s); kx=np.fft.fftfreq(n,1/n); K=np.hypot(*np.meshgrid(kx,kx)); f=np.fft.fft2(r.normal(size=(n,n)))*esp(K,*np.meshgrid(kx,kx)); h=np.real(np.fft.ifft2(f)); return h/h.std()
eq=lambda a: (np.argsort(np.argsort(a.ravel()))/a.size).reshape(a.shape)
def agua():
    n=512
    def esp(K,KX,KY):
        k=np.maximum(K,1e-3); a=np.abs(KY)/k; d=.35+.65*a**2     # cristas mais ao longo de x
        return np.where((K>3.5)&(K<150),k**-1.55*d*np.exp(-(k/95.)**2),0)
    h=campo(n,esp,3); h2=campo(n,lambda K,a,b: np.where(K>14,np.maximum(K,1)**-1.2*np.exp(-(K/110)**2),0),5)
    h=np.sign(h)*np.abs(h)**1.0+.32*h2; h=h+.12*(h**2-1)          # cristas pontudas, vales largos
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))/2; gy=(np.roll(h,-1,0)-np.roll(h,1,0))/2; s=np.percentile(np.abs(np.r_[gx.ravel(),gy.ravel()]),99.3)
    e=lambda g:np.clip(127.5+127.5*g/s,0,255); H=np.clip(127.5+42*h/h.std(),0,255); Image.fromarray(np.stack([e(gx),e(gy),H],-1).round().astype('u1')).save(TEX+'agua.webp',quality=90,method=6)
@njit(parallel=True,fastmath=True)
def anda(P,U,V,n,dt):
    for i in prange(P.shape[0]):
        x=P[i,0]; y=P[i,1]; ix=int(x)%n; iy=int(y)%n; fx=x-np.floor(x); fy=y-np.floor(y); jx=(ix+1)%n; jy=(iy+1)%n
        u=(U[iy,ix]*(1-fx)+U[iy,jx]*fx)*(1-fy)+(U[jy,ix]*(1-fx)+U[jy,jx]*fx)*fy; v=(V[iy,ix]*(1-fx)+V[iy,jx]*fx)*(1-fy)+(V[jy,ix]*(1-fx)+V[jy,jx]*fx)*fy
        P[i,0]=(x+u*dt)%n; P[i,1]=(y+v*dt)%n
@njit
def conta(P,n):
    D=np.zeros((n,n))
    for i in range(P.shape[0]):
        x=P[i,0]; y=P[i,1]; ix=int(x)%n; iy=int(y)%n; fx=x-np.floor(x); fy=y-np.floor(y); D[iy,ix]+=(1-fx)*(1-fy); D[iy,(ix+1)%n]+=fx*(1-fy); D[(iy+1)%n,ix]+=(1-fx)*fy; D[(iy+1)%n,(ix+1)%n]+=fx*fy
    return D
def renda(n,sementes,escala,forca,passos,seed):
    """bolhas boiando: a água sobe no meio de cada célula e desce nas bordas; as bolhas se juntam nas bordas e a turbulência entorta tudo"""
    r=np.random.default_rng(seed); C=r.uniform(0,n,(sementes,2)); w=r.uniform(.6,1.5,sementes)
    P=r.uniform(0,n,(n*n*3,2)); ph=[r.uniform(0,6.28,(3,)) for _ in range(9)]
    psi=[campo(n,lambda K,a,b,k0=k0: np.exp(-((K-k0)/(k0*.45))**2),seed*7+j) for j,k0 in enumerate((3,7,14,28))]
    yy,xx=np.mgrid[0:n,0:n].astype('f4')
    for t in range(passos):
        # campo de afastamento das sementes (softmin)
        sx=np.zeros((n,n),'f4'); sy=np.zeros((n,n),'f4'); sw=np.zeros((n,n),'f4')
        sig=n/np.sqrt(sementes)
        for (cx,cy),q in zip(C,w):
            R=int(sig*1.5); ix=np.arange(int(cx)-R,int(cx)+R+1); iy=np.arange(int(cy)-R,int(cy)+R+1); dx=(ix-cx)[None].astype('f4'); dy=(iy-cy)[:,None].astype('f4'); d2=dx*dx+dy*dy; g=np.exp(-d2/(2*(sig*.42*q)**2)); a=np.ix_(iy%n,ix%n); sx[a]+=dx*g; sy[a]+=dy*g; sw[a]+=g
        U=sx/sig*forca; V=sy/sig*forca
        for j,p in enumerate(psi):
            a=(1.5,1.1,.7,.4)[j]*escala; q=np.roll(p,(int(20*np.sin(t*.21+j)),int(20*np.cos(t*.17+j*2))),(0,1)); U=U+a*(np.roll(q,-1,0)-np.roll(q,1,0))*n/60; V=V-a*(np.roll(q,-1,1)-np.roll(q,1,1))*n/60
        anda(P,U.astype('f8'),V.astype('f8'),n,1.0); C=(C+np.stack([U[C[:,1].astype(int)%n,C[:,0].astype(int)%n],V[C[:,1].astype(int)%n,C[:,0].astype(int)%n]],1)*.6+r.normal(0,.6,C.shape))%n
    return conta(P,n)
def borra(a,s): k=np.fft.fftfreq(a.shape[0]); K2=k[:,None]**2+k[None]**2; return np.real(np.fft.ifft2(np.fft.fft2(a)*np.exp(-2*(np.pi*s)**2*K2)))
def espuma():
    n=1024; A=renda(n,150,.55,2.2,26,1); B=renda(n,1400,.35,.9,18,2)
    l=np.log(borra(A,1.6)+.05); l2=np.log(borra(B,.8)+.05); L=eq(l)*.72+eq(l2)*.28; L=eq(L)
    r=np.random.default_rng(4); bol=np.zeros((n,n),'f4'); yy,xx=np.mgrid[-12:13,-12:13]   # bolhas miúdas
    for i in range(26000):
        x,y=r.integers(0,n,2); R=r.choice([1.6,2.2,3.,4.4,6.5],p=[.4,.3,.18,.09,.03]); d=np.hypot(xx,yy); g=np.clip(1-np.abs(d-R)/1.1,0,1)*.9+np.exp(-((xx+R*.35)**2+(yy+R*.35)**2)/(R*.6)**2)*.7; a=np.ix_((yy[:,0]+y)%n,(xx[0]+x)%n); bol[a]=np.maximum(bol[a]*.9,g)
    F=eq(borra(bol,.5)+.15*campo(n,lambda K,a,b: np.exp(-((K-160)/90)**2),9))
    # grumos: couve-flor da água branca (bolas empilhadas em várias escalas)
    H=np.zeros((n,n),'f4')
    for m,R0,amp in ((70,92,1.),(330,44,.62),(1500,20,.36),(5200,10,.2)):
        T=np.zeros((n,n),'f4')
        for i in range(m):
            x,y=r.integers(0,n,2); R=R0*r.uniform(.65,1.35); q=int(R)+1; gx=np.arange(-q,q+1); d2=(gx[None]**2+gx[:,None]**2)/R**2; g=np.sqrt(np.clip(1-d2,0,1))*r.uniform(.7,1); a=np.ix_((gx+y)%n,(gx+x)%n); T[a]=np.maximum(T[a],g)
        H+=amp*T
    H=borra(H,.8); H=(H-H.min())/(H.max()-H.min())
    im=np.stack([L,F,H],-1); Image.fromarray((im*255).round().astype('u1')).save(TEX+'espuma.webp',quality=86,method=6); Image.fromarray((im*255).astype('u1')).save('/tmp/espuma.png')
def respingo():
    """atlas 4x4: 0-5 leque de gotas, 6-9 massa de água branca, 10-13 névoa, 14-15 gota sozinha e pingos. R = cobertura, G = luz (espessura)"""
    n=256; at=np.zeros((4*n,4*n,2),'f4'); r=np.random.default_rng(21); yy,xx=np.mgrid[0:n,0:n].astype('f4'); u=(xx-n/2)/(n/2); v=(yy-n/2)/(n/2)
    nz=lambda s,k0,p=1.7: campo(n,lambda K,a,b: np.where(K>k0,np.maximum(K,1)**-p,0),s)
    for q in range(16):
        cob=np.zeros((n,n),'f4'); esp=np.zeros((n,n),'f4')
        def gota(x,y,R,ang=0,al=1.,f=1.):
            Q=int(R*al+3); ix=np.arange(max(0,int(x)-Q),min(n,int(x)+Q+1)); iy=np.arange(max(0,int(y)-Q),min(n,int(y)+Q+1))
            if len(ix)<1 or len(iy)<1: return
            dx=ix[None]-x; dy=iy[:,None]-y; c,s=np.cos(ang),np.sin(ang); a=(dx*c+dy*s)/(R*al); b=(-dx*s+dy*c)/R; g=np.clip((1-np.hypot(a,b))*R*.9+.35,0,1)*f; k=np.ix_(iy,ix); cob[k]=np.maximum(cob[k],g); esp[k]=np.maximum(esp[k],g*(.6+.4*r.random()))
        if q<6: # dedos de água que se partem em gotas
            for i in range(r.integers(9,15)):
                a=r.normal(0,.95)-np.pi/2; L=r.uniform(.45,.98); w=r.uniform(3.,8.); x,y=n/2+r.normal(0,14),n/2+r.normal(0,12)+16; cu=r.normal(0,.5)
                for t in np.linspace(0,1,46):
                    aa=a+cu*t*t; px=x+np.cos(aa)*L*t*n*.5; py=y+np.sin(aa)*L*t*n*.5; 
                    if t<.5 or r.random()<1.15-t: gota(px+r.normal(0,1.3+5*t),py+r.normal(0,1.3+5*t),max(.7,w*(1-t*.86)*r.uniform(.55,1.15)),aa,1.+1.1*t,1)
            for i in range(300): a=r.uniform(0,6.28); d=abs(r.normal(0,.42)); gota(n/2+np.cos(a)*d*n*.5,n/2+np.sin(a)*d*n*.5,r.choice([.6,.8,1.1,1.6,2.3],p=[.36,.3,.2,.1,.04]))
            m=np.clip(1.15-np.hypot(u,v),0,1)**.4; cob*=m; cob=np.maximum(cob,.5*np.clip(np.exp(-(u*u+(v-.08)**2)/.09)+.16*nz(q+30,3)*np.exp(-(u*u+v*v)/.12),0,1))
        elif q<10: # massa branca rasgada
            h=np.exp(-(u*u*1.25+v*v*1.5)/.33)+.30*nz(q+50,2.2,1.55)*np.exp(-(u*u+v*v)/.5); cob=np.clip((h-.42)*5.5,0,1); 
            for i in range(240): a=r.uniform(0,6.28); d=r.uniform(.5,.95); gota(n/2+np.cos(a)*d*n*.5,n/2+np.sin(a)*d*n*.5,r.choice([.7,1.,1.5,2.2]),a,1.4)
            cob*=np.clip((1-np.hypot(u,v))*6,0,1); esp=np.clip(.5+.5*h+.22*nz(q+80,5,1.4),0,1)
        elif q<14: # névoa
            h=np.exp(-(u*u*1.1+v*v*1.3)/.24)*(1+.45*nz(q+90,1.6,2.0)); cob=np.clip(h*.85,0,1)*np.clip((1-np.hypot(u,v))*2.2,0,1); esp=np.clip(.55+.18*nz(q+70,3,1.8),0,1)
        elif q==14: gota(n/2,n/2,n*.30,np.pi/2,1.35); cob=borra(cob,3); esp=cob
        else:
            for i in range(60): a=r.uniform(0,6.28); d=abs(r.normal(0,.4)); gota(n/2+np.cos(a)*d*n*.5,n/2+np.sin(a)*d*n*.5,r.uniform(1.5,5.5),r.uniform(0,3),1.3)
        b=borra(cob,7)
        if q<6: esp=np.clip(.45+.55*esp*(cob>.05)+.0*b,0,1)
        gy=np.roll(b,-3,0)-np.roll(b,3,0); esp=np.clip(esp+1.6*gy,0,1)     # luz por cima
        at[(q//4)*n:(q//4+1)*n,(q%4)*n:(q%4+1)*n,0]=np.clip(cob,0,1); at[(q//4)*n:(q//4+1)*n,(q%4)*n:(q%4+1)*n,1]=esp
    im=np.zeros((4*n,4*n,3),'u1'); im[...,0]=(at[...,0]*255).round(); im[...,1]=(at[...,1]*255).round(); im[...,2]=im[...,0]; Image.fromarray(im).save(TEX+'respingo.webp',quality=88,method=6); Image.fromarray(im).save('/tmp/respingo.png')
if __name__=='__main__':
    for a in sys.argv[1:]: globals()[a]()
