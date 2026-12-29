"""Último a Sair · luz calculada antes (meio metro por ponto) e o que cada trecho enxerga.
luz.webp: por andar, R lâmpada fria, G lâmpada quente, B céu. teto.webp: desenho das lâmpadas e claraboias, para o reflexo no piso. ver.bin: visão."""
import pickle, numpy as np, math, os, json, struct, gzip
from numba import njit, prange
from shapely import contains_xy
from shapely.geometry import Polygon, LineString, Point, box
from shapely.ops import unary_union
from scipy import ndimage as nd
from PIL import Image
AQ=os.path.dirname(os.path.abspath(__file__)); Z=pickle.load(open('/tmp/reg.pkl','rb')); REG,SAI=Z['REG'],Z['SAI']; R=.5; NX,NZ=600,360
xs=np.arange(NX)*R+R/2; zs=np.arange(NZ)*R+R/2; X,Y=np.meshgrid(xs,zs)
F=4 # malha fina para bloquear a luz: 0,125 m
fx=(np.arange(NX*F)+.5)*R/F; fz=(np.arange(NZ*F)+.5)*R/F; FX,FY=np.meshgrid(fx,fz)
@njit(fastmath=True)
def livre(S,x0,z0,x1,z1,esc):
    dx=x1-x0; dz=z1-z0; L=math.sqrt(dx*dx+dz*dz); n=int(L*esc)+1; 
    for i in range(1,n):
        t=i/n
        if S[int((z0+dz*t)*esc),int((x0+dx*t)*esc)]: return False
    return True
@njit(parallel=True,fastmath=True)
def ilumina(S,sol,LP,alc,esc,R):
    H,W=sol.shape; O=np.zeros((H,W,2),np.float32)
    for j in prange(H):
        for i in range(W):
            if not sol[j,i]: continue
            x=(i+.5)*R; z=(j+.5)*R; a=0.; b=0.
            for k in range(LP.shape[0]):
                dx=LP[k,0]-x; dz=LP[k,1]-z; d2=dx*dx+dz*dz
                if d2>alc*alc: continue
                h=LP[k,2]-.4; f=h*h/(h*h+d2); f=f*f*LP[k,3]*max(0.,1.-d2/(alc*alc))
                if f<.004: continue
                if not livre(S,x,z,LP[k,0],LP[k,1],esc): continue
                if LP[k,4]>.5: b+=f
                else: a+=f
            O[j,i,0]=a; O[j,i,1]=b
    return O
PAR=[]; ALTA=[]; SOLO=[]; saida=np.zeros((3*NZ,NX,3),np.float32); teto=np.zeros((3*NZ*2,NX*2,3),np.uint8)
for a,r in enumerate(REG):
    par=[]; abre=[]
    lojas=r['lojas']
    linhas_=[LineString([p[:2],p[2:]]) for p in r['D']['muro']] if 'D' in r else []
    D=SAI['andares'][a]
    W_=[LineString([m[:2],m[2:]]).buffer(.13) for m in D['muro']+D['saida']+D['escada']]
    for l in D['loja']:
        W_+=[LineString([m[:2],m[2:]]).buffer(.13) for m in l['mu']]
        W_+=[LineString([m[:2],m[2:4]]).buffer(.13) for m in l.get('in',[])]
    for g in D['servico']: W_+=[LineString([m[:2],m[2:]]).buffer(.13) for m in g['muro']]
    U=unary_union(W_); S=contains_xy(U,FX,FY); PAR.append(S); W2=[LineString([m[:2],m[2:]]).buffer(.13) for m in D['muro']+D['saida']+D['escada']+[m for g in D['servico'] for m in g['muro']]+[[*m[:4]] for l in D['loja'] if not l['b'] for m in l['mu']+l.get('in',[])]]; ALTA.append(contains_xy(unary_union(W2),FX,FY) if a==2 else S) # por cima das caixas do labirinto se vê longe
    chao=unary_union([r['piso'],r['vao'],r['sv']]+[box(*e) for e in SAI['escadas']]+[g for g,*_ in lojas]).buffer(.4); sol=contains_xy(chao,X,Y); SOLO.append(sol)
    LP=np.array([[l[0],l[1],l[3],l[4]*(1.0 if l[5]!=2 else .9),1. if l[5]==1 else 0.] for l in D['lamp'] if l[4]],np.float32)
    O=ilumina(S,sol,LP,11.,R and F/R,R)
    if a==0: # lâmpadas do teto do 1º andar que iluminam o térreo pelo vão
        v_=REG[1]['vao']; LA=np.array([[l[0],l[1],l[3]+6,.17,0.] for l in SAI['andares'][1]['lamp'] if l[4] and l[6]==-1 and v_.buffer(1).contains(Point(l[0],l[1]))],np.float32); O=O+ilumina(S,sol,LA,24.,F/R,R)
    # céu: vão do 1º andar recebe da claraboia pelo furo; 2º andar tem teto de vidro na praça
    from shapely.geometry import Polygon as Pg
    alto=Pg(SAI['andares'][2]['alto']); furo=REG[2]['vao']; v1=REG[1]['vao']
    src=[]; g=np.random.default_rng(1)
    def pontos(pg,h,n,f):
        x0,z0,x1,z1=pg.bounds; k=0; P_=[]
        while k<n:
            x,z=g.uniform(x0,x1),g.uniform(z0,z1)
            if pg.contains(Point(x,z)): P_.append([x,z,h,f,0]); k+=1
        return P_
    if a==2: src=pontos(alto,8.,260,.035)
    elif a==1: src=pontos(furo,7.5,50,.05)+pontos(v1,5.,20,.004)
    else: src=pontos(furo,13.,40,.03)+pontos(v1,8.,60,.007)+[[150+u,z,5.,.10,0] for u in np.linspace(-5,5,8) for z in(179.2,)]+[[146+u,.8,5.,.10,0] for u in np.linspace(-4,4,7)]+[[.8,150+u,5.,.10,0] for u in np.linspace(-6,6,8)]+[[299.2,30+u,5.,.10,0] for u in np.linspace(-6,6,8)]
    C=ilumina(S,sol,np.array(src,np.float32),46. if a==2 else 34.,F/R,R)[...,0]
    L=np.dstack([O[...,0],O[...,1],C])
    # rebatida: difunde sem atravessar parede
    par2=S.reshape(NZ,F,NX,F).mean((1,3))>.3; ok=(sol&~par2).astype(np.float32); B=L*ok[...,None]
    for _ in range(26):
        num=sum(np.roll(B*ok[...,None],s,ax) for s,ax in((1,0),(-1,0),(1,1),(-1,1))); den=sum(np.roll(ok,s,ax) for s,ax in((1,0),(-1,0),(1,1),(-1,1)))[...,None]; B=np.where(ok[...,None]>0,.35*B+.65*num/np.maximum(den,1),0)
    B1=B
    for _ in range(170): # rebatida larga: canto com lâmpada queimada fica escuro, não preto
        num=sum(np.roll(B*ok[...,None],s,ax) for s,ax in((1,0),(-1,0),(1,1),(-1,1))); den=sum(np.roll(ok,s,ax) for s,ax in((1,0),(-1,0),(1,1),(-1,1)))[...,None]; B=np.where(ok[...,None]>0,.35*B+.65*num/np.maximum(den,1),0)
    L=(L+B1*.5+B*.42)*ok[...,None]
    for _ in range(3): # estica para dentro da parede, para a borda não escurecer
        m=ok>0; num=nd.uniform_filter(L*m[...,None],(3,3,1)); den=nd.uniform_filter(m.astype(np.float32),3)[...,None]; L=np.where(m[...,None],L,num/np.maximum(den,1e-3)); ok=np.maximum(ok,(den[...,0]>.05).astype(np.float32))
    print(D['nome'],'máx',L.max((0,1)),'média no piso',L[sol].mean(0)); saida[a*NZ:(a+1)*NZ]=L
    T=teto[a*NZ*2:(a+1)*NZ*2]; q=R/2
    for l in D['lamp']:
        if l[4]: i,j=int(l[0]/q),int(l[1]/q); T[max(0,j-1):j+1,max(0,i-2):i+3,1 if l[5]==1 else 0]=255
    gx,gz=np.meshgrid((np.arange(NX*2)+.5)*q,(np.arange(NZ*2)+.5)*q); cs=contains_xy(alto if a==2 else (furo if a==1 else v1.intersection(furo.buffer(6))),gx,gz)
    if a==2: cs&=((gx%4)>.35)&((gz%4)>.35)
    T[...,2]=np.where(cs,255 if a==2 else 190,0)
im=(np.sqrt(np.clip(saida/2.2,0,1))*255+.5).astype(np.uint8); Image.fromarray(im).save(AQ+'/../dados/luz.png',optimize=True); Image.fromarray(teto).save(AQ+'/../dados/teto.png',optimize=True); Image.fromarray(im).resize((900,1620)).save('/tmp/l.jpg')
# ---------- visão: células de 5 m; blocos = lojas + corredor em quadros de 20 m
CE=5; cx,cz=NX*R/CE,NZ*R/CE; cx,cz=int(cx),int(cz); QB=20; qx,qz=300//QB,180//QB
MAXL=max(len(D['loja']) for D in SAI['andares']); NB=MAXL+qx*qz
ID=[]
for a,r in enumerate(REG):
    I=np.full((NZ,NX),-1,np.int32); corr=contains_xy(unary_union([r['piso'],r['vao'],r['sv']]).buffer(.3),X,Y); I[corr]=(MAXL+(Y//QB)*qx+(X//QB)).astype(np.int32)[corr]
    for k,(g,*_) in enumerate(r['lojas']): I[contains_xy(g.buffer(.1),X,Y)]=k
    ID.append(I)
@njit(parallel=True)
def ve(S,I,NB,CE,cx,cz,esc,R):
    O=np.zeros((cz*cx,NB),np.uint8)
    for c in prange(cz*cx):
        for s in range(16):
            x0=(c%cx+(s%4+.5)/4)*CE; z0=(c//cx+(s//4+.5)/4)*CE; i0=I[int(z0/R),int(x0/R)]
            if i0<0 or S[int(z0*esc),int(x0*esc)]: continue
            O[c,i0]=1
            for k in range(1440):
                an=k*math.pi/720+s*.0003; dx=math.cos(an)*.12; dz=math.sin(an)*.12; x=x0; z=z0
                for t in range(2600):
                    x+=dx; z+=dz
                    if x<0 or z<0 or x>=300 or z>=180: break
                    if S[int(z*esc),int(x*esc)]: break
                    b=I[int(z/R),int(x/R)]
                    if b>=0: O[c,b]=1
    return O
V=[ve(ALTA[a],ID[a],NB,CE,cx,cz,F/R,R) for a in range(3)]; BAIXA=ve(PAR[2],ID[2],NB,CE,cx,cz,F/R,R) # esta só serve para os móveis, que não passam das caixas
# pelos vãos: quem enxerga o quadro do vão também enxerga o que se vê do vão no outro andar
def cel(pg): M=contains_xy(pg.buffer(3),X,Y)[::10,::10] ; return np.array([contains_xy(pg.buffer(4),*np.meshgrid([(i+.5)*CE],[(j+.5)*CE]))[0,0] for j in range(cz) for i in range(cx)])
v1=cel(REG[1]['vao']); v2=cel(REG[2]['vao']); hall=lambda a,m: V[a][m].max(0)
O=np.zeros((3,cz*cx,3,NB),np.uint8)
for a in range(3): O[a,:,a]=V[a]
def abre_(a,b,m,larg): # do andar a para o b pelas células m
    alvo=hall(b,m); perto=[]; Q=np.unique(ID[a][contains_xy(larg,X,Y)]); Q=Q[Q>=0] # quadros por onde o vão passa
    for c in range(cx*cz):
        x,z=(c%cx+.5)*CE,(c//cx+.5)*CE
        if V[a][c].any() and Point(x,z).distance(larg)<(95 if abs(a-b)==1 else 60) and V[a][c][Q].any(): O[a,c,b]|=alvo
abre_(0,1,v1,REG[1]['vao']); abre_(1,0,v1,REG[1]['vao']); abre_(1,2,v2,REG[2]['vao']); abre_(2,1,v2,REG[2]['vao']); abre_(0,2,v2,REG[2]['vao']); abre_(2,0,v2,REG[2]['vao'])
bits=np.packbits(O.reshape(3*cz*cx,3*NB),axis=1,bitorder='little'); gz=gzip.compress(bits.tobytes()+np.packbits(BAIXA,axis=1,bitorder='little').tobytes(),9); open(AQ+'/../dados/ver.bin','wb').write(gz)
SAI['ver']=dict(ce=CE,cx=cx,cz=cz,maxl=MAXL,nb=NB,q=QB,qx=qx,qz=qz,passo=bits.shape[1]); json.dump(SAI,open(AQ+'/../dados/mundo.json','w'),ensure_ascii=False,separators=(',',':'))
n=O.reshape(-1,3*NB).sum(1); print('blocos vistos: média',n[n>0].mean().round(1),'máx',n.max(),'| ver.bin',len(gz)//1024,'KB')
for f in('luz.png','teto.png'): print(f,os.path.getsize(AQ+'/../dados/'+f)//1024,'KB')
