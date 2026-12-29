# Tabela do perfil da onda: P[fase][s] = (u, y) em unidades da altura; s de trás (0) para a frente (1).
import numpy as np, sys
from scipy.interpolate import CubicSpline, PchipInterpolator
from scipy.ndimage import gaussian_filter1d
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
z=np.load('r3.npz'); T=z['t']; X=z['X']; Y=z['Y']; ok=[i for i in range(len(T)) if np.abs(Y[i]).max()<1.2 and T[i]>1.55]
T0=2.40; NS=128; seg=[26,24,24,18,36]  # trás-crista, crista-ponta, ponta-parede, parede-pé, pé-frente
assert sum(seg)==NS
def arc(x,y): return np.r_[0,np.cumsum(np.hypot(np.diff(x),np.diff(y)))]
st=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def amostra(x,y,L):
    """L = arcos dos 6 marcos; distribui os nós"""
    s=arc(x,y); fx=PchipInterpolator(s,x); fy=PchipInterpolator(s,y); k=np.r_[0,np.cumsum(seg)].astype(float); k[-1]-=1
    g=PchipInterpolator(k,L)(np.arange(NS)); return fx(g),fy(g)
F=[]; tt=[]
for i in ok:
    t=T[i]; x,y=X[i],Y[i]; c=np.argmax(np.where(T[i]<2.2, np.where(x>2.3,y,-9), y)); 
    # crista: antes de tombar, o ombro da frente (y mais alto com x>2.3)
    xc=3.37+.925*(t-T0)+(-.02*(t-T0)**2 if t>T0 else 0); s=arc(x,y); H=1.25; ymin=y.min()
    kmin=c+np.argmin(y[c:]); face=np.arange(c,kmin)
    at=lambda f: np.interp(ymin+f*(y[c]-ymin),y[face][::-1],s[face][::-1])
    dx=np.diff(x); ov=np.where(dx<0)[0]; sT,sW=at(.72),at(.45)
    if len(ov): m=st(T0,T0+.3,t); sT=sT*(1-m)+s[ov[0]]*m; sW=sW*(1-m)+s[ov[-1]+1]*m
    sC=np.interp(xc-.0,x[:c+5],s[:c+5]) if False else s[c]
    sF=at(.07); sB=np.interp(xc-2.6,x[:c],s[:c]); sE=np.interp(xc+3.0,x[kmin:],s[kmin:]) if x.max()>xc+3 else s[-1]
    F.append([sB-s[c],sT-s[c],sW-s[c],sF-s[c],sE-s[c],s[c],xc,ymin]); tt.append(t)
F=np.array(F); tt=np.array(tt)
# suaviza os marcos no tempo
u_=np.linspace(tt[0],tt[-1],80)
def lisa(v,sg=3): w=np.interp(u_,tt,v); return np.interp(tt,u_,gaussian_filter1d(w,sg,mode='nearest'))
for j in range(8): F[:,j]=lisa(F[:,j])
G=[]
for n,i in enumerate(ok):
    b,tp,w,f,e,sc,xc,ym=F[n]; x,y=amostra(X[i],Y[i],np.array([sc+b,sc,sc+tp,sc+w,sc+f,sc+e])); G.append(np.stack([(x-xc)/1.25,(y+.40)/1.23],1))
G=np.array(G)
# interpola em tempo uniforme
tu=np.arange(1.7,3.2,.05); GU=np.stack([[np.interp(tu,tt,G[:,s,k]) for k in (0,1)] for s in range(NS)]).transpose(2,0,1)
GU=gaussian_filter1d(GU,1.0,axis=0,mode='nearest')
# daqui em diante: jato em queda livre, parede parada no referencial da onda
g=1/1.23; U=GU[-1]; V=(GU[-1]-GU[-4])/.15
k=np.r_[0,np.cumsum(seg)]; j=np.zeros(NS); a=np.arange(NS); j[k[1]-6:k[2]]=st(k[1]-6,k[1]+14,a[k[1]-6:k[2]]); j[k[2]:k[3]]=1-st(k[2]+4,k[3]-1,a[k[2]:k[3]])
frames=list(GU); times=list(tu); t=tu[-1]; P=U.copy(); v=V.copy()
while True:
    t+=.05; acc=np.zeros_like(P); acc[:,1]=-g*j
    vv=v*(j[:,None]+(1-j[:,None])*np.exp(-(t-tu[-1])/.35)); P=P+vv*.05; v=v+acc*.05; 
    frames.append(P.copy()); times.append(t); tip=P[k[2]-2:k[2]+3]; 
    if tip[:,1].min()<.05: break
    if t>5: break
frames=np.array(frames); times=np.array(times); T1=times[-1]; print('toque',T1,'ponta',tip[2],'parede',P[k[3]], 'teto min', P[k[1]:k[2],1].max())
np.savez('fase1.npz',fr=frames,t=times,k=k,T1=T1)
if __name__=='__main__':
    f,ax=plt.subplots(1,1,figsize=(17,7)); 
    for i in range(0,len(frames),4): ax.plot(frames[i,:,0],frames[i,:,1],'.-',ms=3,lw=.7)
    ax.plot(frames[-1,:,0],frames[-1,:,1],'k.-',ms=4)
    ax.set_aspect('equal'); ax.grid(alpha=.3); ax.set_xlim(-2.2,2.6); plt.tight_layout(); plt.savefig('p.png',dpi=65)
