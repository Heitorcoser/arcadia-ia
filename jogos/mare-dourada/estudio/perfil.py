import numpy as np, base64, json
from scipy.interpolate import PchipInterpolator, CubicSpline
from scipy.ndimage import gaussian_filter1d
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
z=np.load('fase1.npz'); FR=z['fr']; T=z['t']; k=z['k']; NS=128; a=np.arange(NS)
st=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
T0=2.42; DT=1.45                     # fase 0 = parede vertical, 1 = o lábio toca
sim=lambda ph: np.stack([[np.interp(T0+ph*DT,T,FR[:,s,c]) for c in (0,1)] for s in range(NS)])
# --- estende as pontas: costas até u=-4 e frente até u=4, y -> 0
def pontas(P,altF=0.):
    P=P.copy(); b=k[1]; r=(P[:b+1,0]-P[0,0])/(P[b,0]-P[0,0]); un=-4.2+(P[b,0]+4.2)*(1-(1-np.linspace(0,1,b+1))**1.7)
    yo=PchipInterpolator(P[:b+1,0],P[:b+1,1]); yy=np.where(un>P[0,0],yo(np.maximum(un,P[0,0])),0); y0=P[0,1]; t=np.clip((un+4.2)/(P[0,0]+4.2),0,1); yy=np.where(un<=P[0,0],y0*t**1.6,yy)
    yy=gaussian_filter1d(np.r_[yy[0],yy,yy[-1]],.6)[1:-1]; yy[0]=0; yy[-1]=P[b,1]; P[:b+1,0]=un; P[:b+1,1]=yy
    f=k[4]; n=NS-f; q=np.linspace(0,1,n); un=P[f,0]+(4.0-P[f,0])*q**1.7; yo=PchipInterpolator(P[f:,0],P[f:,1]); yy=np.where(un<P[-1,0],yo(np.minimum(un,P[-1,0])),P[-1,1]); yy=yy*(1-st(.9,2.6,un)); P[f:,0]=un; P[f:,1]=yy; return P
def chave(m):
    """m = lista (marco, [(u,y)...]) : pontos entre marcos; junta numa curva só, com os nós dentro de cada trecho por comprimento"""
    out=[]; segs=m
    pts=[]; ids=[0]
    for s in segs: pts+=s; ids.append(len(pts)-1)
    p=np.array(pts,float); s=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T)**.75)]; fx=CubicSpline(s,p[:,0]); fy=CubicSpline(s,p[:,1])
    ss=np.linspace(0,s[-1],4000); X=fx(ss); Y=fy(ss); L=np.r_[0,np.cumsum(np.hypot(np.diff(X),np.diff(Y)))]; Lk=np.interp(s[ids],ss,L); kk=k.astype(float).copy(); kk[-1]-=1
    g=PchipInterpolator(kk,Lk)(a); f=k[4]; q=(a[f:]-f)/(NS-1-f); g[f:]=Lk[4]+(Lk[5]-Lk[4])*(q+.55*(q**2.6-q)*1.0); sn=np.interp(g,L,ss); return np.stack([fx(sn),fy(sn)],1)
# segmentos: costas->crista | crista->ponta | ponta->parede | parede->pé | pé->frente
K1=chave([[(-4.2,0),(-3,.05),(-2,.2),(-1.2,.46),(-.6,.74),(-.08,.95)],
 [(.25,.935),(.55,.83),(.84,.60),(1.05,.31),(1.17,.02)],
 [(1.10,.045),(1.0,.26),(.81,.49),(.53,.675),(.24,.70),(.05,.58),(-.02,.40)],
 [(.03,.22),(.17,.09),(.42,.015)],
 [(.8,-.035),(1.3,-.03),(2,0),(3,0),(4,0)]])
K2=chave([[(-4.2,0),(-3,.05),(-2,.19),(-1.2,.43),(-.6,.68),(-.05,.87)],
 [(.3,.86),(.62,.76),(.92,.55),(1.14,.33),(1.26,.12)],
 [(1.17,.13),(1.04,.24),(.84,.42),(.60,.565),(.34,.59),(.17,.50),(.10,.35)],
 [(.15,.20),(.28,.09),(.55,.03)],
 [(1.0,.03),(1.22,.2),(1.42,.40),(1.62,.36),(1.8,.12),(2.05,.01),(3,0),(4,0)]])
K3=chave([[(-4.2,0),(-3,.05),(-2,.18),(-1.2,.39),(-.6,.60),(-.02,.77)],
 [(.35,.77),(.7,.69),(1.0,.55),(1.22,.44),(1.38,.32)],
 [(1.27,.29),(1.12,.30),(.94,.36),(.75,.42),(.58,.42),(.47,.36),(.43,.28)],
 [(.47,.19),(.58,.12),(.8,.08)],
 [(1.15,.14),(1.32,.32),(1.50,.50),(1.74,.53),(1.95,.34),(2.08,.10),(2.3,.01),(3,0),(4,0)]])
K4=chave([[(-4.2,0),(-3,.05),(-2,.17),(-1.2,.35),(-.6,.53),(0,.67)],
 [(.4,.70),(.8,.68),(1.1,.63),(1.32,.55),(1.45,.44)],
 [(1.36,.36),(1.24,.32),(1.08,.29),(.95,.26),(.86,.23),(.8,.2),(.78,.17)],
 [(.8,.14),(.9,.12),(1.08,.13)],
 [(1.3,.26),(1.42,.42),(1.58,.56),(1.80,.56),(1.99,.38),(2.12,.14),(2.33,.01),(3,0),(4,0)]])
K5=chave([[(-4.2,0),(-3,.05),(-2,.15),(-1.2,.31),(-.6,.47),(0,.60)],
 [(.4,.64),(.8,.65),(1.15,.63),(1.4,.57),(1.55,.46)],
 [(1.45,.38),(1.33,.33),(1.2,.29),(1.1,.26),(1.02,.23),(.97,.2),(.95,.17)],
 [(.97,.15),(1.05,.14),(1.2,.15)],
 [(1.4,.28),(1.5,.44),(1.64,.56),(1.86,.55),(2.05,.38),(2.18,.14),(2.4,.01),(3,0),(4,0)]])
PH0,PH1,NP=-2.2,2.7,99; ph=np.linspace(PH0,PH1,NP); out=np.zeros((NP,NS,2))
P0=pontas(sim(0)); V0=(pontas(sim(0))-pontas(sim(-.12)))/.12; V0*=np.array([1,1]); V0[:,1]*=.6
PS=pontas(sim(-.2))
# nós do morro: mesmo lugar relativo, sem amontoar
us=np.interp(a,np.r_[k[:5],NS-1],[-4.2,-.05,.55,.95,1.55,4.0]); us=gaussian_filter1d(np.r_[2*us[0]-us[1:9][::-1],us,2*us[-1]-us[-9:-1][::-1]],3)[8:-8]; us[0]=-4.2; us[-1]=4.0
MORRO=np.stack([us,np.where(us>0,np.exp(-(us/1.3)**2),np.exp(-(us/1.9)**2))],1); MORRO[:,1]*=(1-st(2.6,4,us))*(1-st(-3.2,-4.2,us) if False else 1-st(3.2,4.2,-us))
for i,p in enumerate(ph):
    if p<=-.2: m=st(-2.2,-.2,p); m=m**1.15; out[i]=MORRO*(1-m)+PS*m
    elif p<=0: out[i]=pontas(sim(p))
    elif p<=1: q=P0+V0*p+(K1-P0-V0)*p*p; out[i]=q
V1=(out[ph<=1][-1]-out[ph<=1][-2])/(ph[1]-ph[0])
KT=np.array([1,1.35,1.75,2.2,2.7]); KK=np.stack([K1,K2,K3,K4,K5])
# continuação suave (Hermite cúbica com a velocidade da chegada limitada)
for s in range(NS):
    for c in (0,1):
        sl=np.zeros(5); d=np.diff(KK[:,s,c])/np.diff(KT); sl[1:4]=[(d[j]+d[j+1])/2 if d[j]*d[j+1]>0 else 0 for j in range(3)]; sl[0]=d[0]*.8+.2*V1[s,c]
        from scipy.interpolate import CubicHermiteSpline as H
        f=H(KT,KK[:,s,c],sl); out[ph>1,s,c]=f(ph[ph>1])
out=gaussian_filter1d(out,.7,axis=0,mode='nearest'); out[:,0]=[-4.2,0]; out[:,-1]=[4,0]
# superfície onde se pisa/surfa: H[fase][u]
NU=256; U0,U1=-4.2,4.0; uu=np.linspace(U0,U1,NU); HF=np.zeros((NP,NU)); EN=np.zeros((NP,NU)); CE=np.full((NP,NU),1.6)
fino=np.linspace(0,NS-1,9000)
def topo(P,baixo=False):
    X=np.interp(fino,a,P[:,0]); Y=np.interp(fino,a,P[:,1]); ix=np.clip(((X-U0)/(U1-U0)*(NU-1)).round().astype(int),0,NU-1); e=np.full(NU,-9.); np.maximum.at(e,ix,Y); b=e<-8; e[b]=np.interp(uu[b],uu[~b],e[~b]); return e
for i in range(NP):
    P=out[i]; EN[i]=topo(P); w=k[2]+np.argmin(P[k[2]:k[4]+1,0])
    if ph[i]<=0.02 or P[k[2]:k[4]+1,0].min()>P[k[2],0]-.004: HF[i]=EN[i]; continue
    Xf=np.interp(fino[fino>=w],a,P[:,0]); Yf=np.interp(fino[fino>=w],a,P[:,1]); ix=((Xf-U0)/(U1-U0)*(NU-1)).round().astype(int); lo=np.full(NU,-9.); np.maximum.at(lo,ix,Yf); b=lo<-8; lo[b]=np.interp(uu[b],uu[~b],lo[~b])
    face=np.where(uu>=P[w,0],lo,EN[i]); m=st(1.35,1.9,ph[i]); HF[i]=face*(1-m)+EN[i]*m
    # teto do tubo: parte de baixo do lábio, da ponta até a parede
    q=(fino>=k[2]-3)&(fino<=w); X=np.interp(fino[q],a,P[:,0]); Y=np.interp(fino[q],a,P[:,1]); ix=((X-U0)/(U1-U0)*(NU-1)).round().astype(int); c=np.full(NU,9.); np.minimum.at(c,ix,Y); 
    # de baixo: menor y dos nós acima da parede
    top=np.where((c<8)&(c>=lo-.02),c,1.6); CE[i]=top if ph[i]<1.8 else 1.6
HF=gaussian_filter1d(HF,.6,axis=1,mode='nearest')
# espuma por nó e por u
FO=np.zeros((NP,NS)); n=a
for i,p_ in enumerate(ph):
    P=out[i]; u=P[:,0]; f=np.zeros(NS)
    f+=.38*st(-.5,.0,p_)*(1-st(.6,1.1,p_))*np.exp(-((n-k[1]-3)/4.)**2)               # crista começando a esfarelar
    f+=st(-.05,.35,p_)*(.55+.5*st(.4,1,p_))*np.exp(-((n-k[2])/3.6)**2)*(1-st(1.6,2.0,p_))   # ponta do lábio
    f+=.30*st(.3,.9,p_)*st(k[1]+4,k[2],n)*(n<=k[2])                                    # lençol de fora
    ag=st(.93,1.18,p_)
    f+=ag*1.25*(n>k[2])*st(.75,1.05,u)*(1-st(2.05+.25*st(1.2,2.2,p_),2.5+.3*st(1.2,2.2,p_),u))*np.where(n>=k[4],1,.7)
    f+=st(1.05,1.9,p_)*1.15*((n>=k[1]-14*st(1.3,2.4,p_))&(n<=k[2]))*np.clip((n-(k[1]-14*st(1.3,2.4,p_)))/8+st(1.4,2.2,p_)*.4,0,1)
    f+=st(1.1,1.7,p_)*.9*((n>k[2])&(n<k[4]))
    f+=.5*st(1.5,2.4,p_)*np.exp(-(np.minimum(u+.4,0)/1.1)**2)*(n<k[1])
    FO[i]=gaussian_filter1d(f,1.0)
FU=np.zeros((NP,NU))
for i in range(NP):
    P=out[i]; w=k[2]+np.argmin(P[k[2]:k[4]+1,0]); fr=np.interp(uu,P[k[4]:,0],FO[i,k[4]:]); tr=np.interp(uu,P[:k[2]+1,0],FO[i,:k[2]+1]); m=st(1.2,1.7,ph[i]); uw=P[w,0] if ph[i]>0 else P[k[2],0]
    base=np.where(uu>=uw,np.where(uu>=P[k[4],0],fr,FO[i,k[4]]*.8 if ph[i]>1 else 0),tr); FU[i]=base*(1-m)+np.maximum(fr*(uu>P[k[4],0]),tr*(uu<=P[k[2],0]))*m
# rótulo da água (textura presa na água, esticada na parede)
LB=us.copy(); d=np.diff(LB); w_=np.ones(NS-1); w_[k[1]-4:k[3]+4]=.42; w_=gaussian_filter1d(w_,4); LB=np.r_[0,np.cumsum(d*w_)]; LB=LB/LB[-1]*8.2-4.2
np.savez('final.npz',out=out,HF=HF,ph=ph,EN=EN,CE=CE,FO=FO,FU=FU)
q=lambda A,e: base64.b64encode(np.clip(np.round(A*e),-32767,32767).astype('<i2').tobytes()).decode()
q8=lambda A,e: base64.b64encode(np.clip(np.round(A*e),0,255).astype('u1').tobytes()).decode()
tip=out[:,k[2]]; wall=np.array([out[i,k[2]+np.argmin(out[i,k[2]:k[4]+1,0])] for i in range(NP)]); teto=np.array([out[i,k[2]:k[3]+1,1].max() for i in range(NP)])
json.dump(dict(np=NP,ns=NS,nu=NU,ph0=PH0,ph1=PH1,u0=U0,u1=U1,k=[int(x) for x in k],P=q(out,7000),F=q8(FO,150),L=np.round(LB,3).tolist(),H=q(HF,20000),FU=q8(FU,150),EN=q8(EN+.1,200),CE=q8(CE,150),ponta=np.round(tip,3).tolist(),parede=np.round(wall,3).tolist(),teto=np.round(teto,3).tolist()),open('perfil.json','w'),separators=(',',':'))
f,ax=plt.subplots(2,1,figsize=(15,14))
for i in range(0,NP,3): ax[0 if ph[i]<=1.0 else 1].plot(out[i,:,0],out[i,:,1],'.-',ms=3,lw=.8,label='%.2f'%ph[i])
for x in ax: x.set_aspect('equal'); x.grid(alpha=.3); x.set_xlim(-2,3); x.legend(fontsize=8)
plt.tight_layout(); plt.savefig('p2.png',dpi=65)
