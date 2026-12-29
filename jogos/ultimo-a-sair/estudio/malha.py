"""Último a Sair · malha de meio metro: onde se anda, de que loja é cada ponto, sombra de canto e lado das escadas."""
import pickle, numpy as np, os, json, gzip, math
from shapely import contains_xy, distance, points
from shapely.geometry import LineString, box, Point
from shapely.ops import unary_union
from scipy import ndimage as nd
from PIL import Image
AQ=os.path.dirname(os.path.abspath(__file__)); Z=pickle.load(open('/tmp/reg.pkl','rb')); REG=Z['REG']; SAI=json.load(open(AQ+'/../dados/mundo.json')); NX,NZ,R=600,360,.5
X,Y=np.meshgrid((np.arange(NX)+.5)*R,(np.arange(NZ)+.5)*R); G=np.zeros((3,2,NZ,NX),np.uint8); AO=np.zeros((3*NZ,NX),np.uint8); F=4; fx,fy=np.meshgrid((np.arange(NX*F)+.5)*R/F,(np.arange(NZ*F)+.5)*R/F)
esc=SAI['escadas']; dentro=unary_union([box(*e).buffer(-.35) for e in esc])
def corta(L): # tira pedaço de parede que ficou dentro da caixa da escada
    o=[]
    for m in L:
        g=LineString([m[:2],m[2:4]]).difference(dentro)
        for q in (g.geoms if hasattr(g,'geoms') else [g]):
            if q.length>.1 or g.length>=math.dist(m[:2],m[2:4])-.001 and q.length>.004: o.append([round(v,2) for v in (*q.coords[0],*q.coords[-1])]+m[4:])
    return o
for a,r in enumerate(REG):
    D=SAI['andares'][a]; I=np.full((NZ,NX),255,np.uint8); I[contains_xy(r['sv'].buffer(.05),X,Y)]=251; I[contains_xy(unary_union([r['piso'],r['vao']]).buffer(.3),X,Y)]=250
    for k,(g,*_) in enumerate(r['lojas']): I[contains_xy(g.buffer(.05),X,Y)]=k
    D['muro']=corta(D['muro'])
    for g in D['servico']: g['muro']=corta(g['muro'])
    I[contains_xy(unary_union([box(*e) for e in esc]),X,Y)]=251
    par=[LineString([m[:2],m[2:]]) for m in D['muro']+D['saida']+D['escada']]; baixo=[]
    for l in D['loja']:
        q=[LineString([m[:2],m[2:4]]) for m in l['mu']+l['vi']+l.get('in',[])]; (baixo if l['b'] else par).extend(q)
    for g in D['servico']: par+=[LineString([m[:2],m[2:]]) for m in g['muro']]
    U=unary_union(par); B=unary_union(baixo); P=points(X,Y); d=distance(P,U); db=distance(P,B) if baixo else np.full_like(d,9)
    anda=(I<255)&(d>.27); vao=contains_xy(r['vao'],X,Y); C=np.where(~anda,0,np.where(vao,3,np.where(db<=.27,2,1))).astype(np.uint8) # 0 parede 1 livre 2 parede baixa 3 vão
    G[a,0]=I; G[a,1]=C
    S=contains_xy(unary_union([U.buffer(.07),B.buffer(.07)]),fx,fy); e=nd.distance_transform_edt(~S)*R/F; ao=1-.62*np.exp(-e/.42); AO[a*NZ:(a+1)*NZ]=(ao.reshape(NZ,F,NX,F).mean((1,3))*255).astype(np.uint8)
    print(D['nome'],'anda',round(anda.mean(),3),'parede baixa',(C==2).sum())
SAI['lado']=[3,3,2,2] # patamar de entrada: 2 = z menor, 3 = z maior; o primeiro lance fica sempre do lado de x maior
SAI['sobe']={}
for a in(0,1):
    q=[]
    for x0,z0,x1,z1 in SAI['rolantes'][str(a)]:
        f=lambda b,x: ''.join(str(G[b,1,int(z*2),int(x*2)]) for z in np.arange(z0+.4,z1,.5)); e=[f(a,x0-1),f(a,x1+1),f(a+1,x0-1),f(a+1,x1+1),f(a+1,(x0+x1)/2),f(a+1,x0+1),f(a+1,x1-1)]; q.append(1 if '3' in e[2] else (-1 if '3' in e[3] else 0)); print('rolante',a,x0,z0,e,q[-1])
    SAI['sobe'][str(a)]=q
open(AQ+'/../dados/malha.bin','wb').write(gzip.compress(G.tobytes(),9)); Image.fromarray(AO).save(AQ+'/../dados/canto.png',optimize=True)
json.dump(SAI,open(AQ+'/../dados/mundo.json','w'),ensure_ascii=False,separators=(',',':')); print({f:os.path.getsize(AQ+'/../dados/'+f)//1024 for f in os.listdir(AQ+'/../dados')})
# ---------- pisos, forros e furos já recortados
SAI['sobe']={'0':[-1,1],'1':[1,-1]}; ALT=SAI['alt']
Pg2=lambda g: unary_union([g.buffer(0)])
def lance2(n): x0,z0,x1,z1=esc[n]; return box(x0+.0,z0+1.15,x0+2.9,z1-1.15) # só o segundo lance precisa de furo no andar de cima
rol1=unary_union([box(*q) for q in SAI['rolantes']['1']]); esL=unary_union([lance2(n) for n in range(4)]); ESCB=unary_union([box(*e) for e in esc])
arr=lambda c: [[round(x,2),round(y,2)] for x,y in list(c)[:-1]]
def lista(g,mn=.05):
    g=[g] if g.geom_type=='Polygon' else [q for q in getattr(g,'geoms',[]) if q.geom_type=='Polygon']
    return [dict(fora=arr(q.exterior.coords),furos=[arr(r.coords) for r in q.interiors]) for q in g if q.area>mn]
furo=[None]+[Pg2(q.simplify(.02)) for q in (REG[1]['vao'],unary_union([REG[2]['vao'],rol1]))] # um contorno só para piso, teto e beirada
for a,r in enumerate(REG):
    D=SAI['andares'][a]; from shapely.geometry import Polygon as Pg
    corr=unary_union([Pg(p['fora'],p['furos']) for p in D['piso']]+([r['vao']] if a else [])); sv=unary_union([Pg(g['forma'],g['furos']) for g in D['servico']]+[ESCB]).buffer(.02)
    lojas_=unary_union([g for g,*_ in r['lojas']]); corr=corr.difference(ESCB)
    cb=unary_union([corr.buffer(.03,join_style=2),unary_union([corr,lojas_]).buffer(.6).buffer(-.6).difference(lojas_.buffer(-.02)).intersection(corr.buffer(1.4)).difference(sv)]).buffer(0); # tapa o vãozinho entre a fachada reta e a curva do corredor
    ch=cb if a==0 else cb.simplify(.01).difference(furo[a]); D['chao']=lista(ch); s2=sv.difference(corr); s3=unary_union([sv.buffer(.4,join_style=2)]).difference(corr); D['chao_sv']=lista((s3 if a==0 else s3.difference(esL)).simplify(.01),.0005)
    if a<2: D['forro']=lista(cb.simplify(.01).difference(furo[a+1])); D['forro_sv']=lista(sv.buffer(.1,join_style=2).difference(ESCB).simplify(.01))
    else:
        alto=Pg(D['alto']); tudo=unary_union([corr,lojas_,sv]).buffer(.3); D['forro']=lista(tudo.difference(alto).simplify(.03)); D['forro_sv']=lista(sv.buffer(.1,join_style=2).difference(ESCB).simplify(.01)); D['alto']=arr(alto.simplify(.02).exterior.coords)
    D['furo']=lista(furo[a]) if a else []
    if a<2: print('furo de cima sobre loja:',[(round(furo[a+1].intersection(g).area,2)) for g,*_ in r['lojas'] if furo[a+1].intersection(g).area>.05])
    print(D['nome'],{k:len(D[k]) for k in('chao','chao_sv','forro','forro_sv','furo')})
for D in SAI['andares']:
    D.pop('piso',None); D.pop('vao',None)
    for g in D['servico']: g.pop('forma',None); g.pop('furos',None)
json.dump(SAI,open(AQ+'/../dados/mundo.json','w'),ensure_ascii=False,separators=(',',':')); print(os.path.getsize(AQ+'/../dados/mundo.json')//1024,'KB',len(gzip.compress(open(AQ+'/../dados/mundo.json','rb').read()))//1024,'KB gz')
