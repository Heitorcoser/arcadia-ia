# Planta v2: cada andar tem forma própria. Gera planta.json e confere tudo (sobreposição, portas, ligação entre andares).
import json, random, math
from collections import deque, Counter
import numpy as np
from shapely.geometry import Polygon, LineString, Point, box, MultiPolygon
from shapely.ops import unary_union, nearest_points
from shapely import affinity, contains_xy
random.seed(77)
V1=json.load(open('planta_v1.json')); TIPOS=V1['tipos']; W,H=300,180
def elipse(cx,cy,rx,ry,n=96): return Polygon([(cx+rx*math.cos(2*math.pi*i/n),cy+ry*math.sin(2*math.pi*i/n)) for i in range(n)])
def curva(P,n=14): # Catmull-Rom
    P=[P[0]]+P+[P[-1]]; o=[]
    for i in range(1,len(P)-2):
        a,b,c,d=[np.array(p,float) for p in P[i-1:i+3]]
        for k in range(n): t=k/n; o.append(tuple(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)))
    return LineString(o+[tuple(P[-1])])
def maior(g):
    if g.is_empty: return None
    if g.geom_type!='Polygon':
        q=[x for x in g.geoms if x.geom_type=='Polygon']
        if not q: return None
        g=max(q,key=lambda x:x.area)
    return Polygon(g.exterior)
PESO=[ # tema de cada andar
 {'hortifruti':6,'padaria e doces':6,'bebidas':5,'móveis':6,'cama e banho':6,'utilidades':7,'farmácia':8,'pet':5,'iluminação':5,'camping e lanternas':3,'sapato':3,'roupa':3,'celular e jogos':2},
 {'roupa':14,'sapato':9,'joias e relógios':10,'perfume':8,'televisões e som':4,'celular e jogos':5,'livros e presentes':5,'móveis':5,'iluminação':3,'camping e lanternas':3,'bebidas':2},
 {'brinquedo':9,'celular e jogos':8,'livros e presentes':7,'camping e lanternas':8,'joias e relógios':4,'roupa':7,'sapato':5,'televisões e som':5,'iluminação':5,'pet':3,'utilidades':4,'padaria e doces':3}]
def saco(p):
    s=[t for t,n in p.items() for _ in range(n)]; u=None
    while True:
        random.shuffle(s)
        for t in s:
            if t!=u: u=t; yield t
ESC=[box(x-3,y-3,x+3,y+3) for x,y in((100,20),(222,28),(78,152),(200,160))]
ROL={0:[box(114,87.5,130,92.5),box(170,87.5,186,92.5)],1:[box(136,64,152,68),box(148,112,164,116)]}
class Andar:
    def __init__(s,i,nome,ape,fora,anda,vao=None):
        s.i=i; s.nome=nome; s.ape=ape; s.fora=fora; s.anda=unary_union(anda).intersection(fora); s.vao=vao or Polygon(); s.loja=[]; s.wc=[]; s.quiosque=[]; s.saco=saco(PESO[i])
        s.serv=[]
        for e in ESC:
            a,b=nearest_points(e.centroid,s.anda); s.serv.append(LineString([a,(b.x+(b.x-a.x)*.02,b.y+(b.y-a.y)*.02)]).buffer(1.4,cap_style=2))
        s.oc=unary_union([s.anda]+s.serv+ESC)
    def poe(s,g,tipo=None,ancora=0,amin=42,frente=3.4,nome=None):
        g=maior(g.intersection(s.fora.buffer(-1.2)).difference(s.oc.buffer(.12)).buffer(-.5,join_style=2).buffer(.5,join_style=2))
        if g is None or g.area<amin: return
        f=g.boundary.intersection(s.anda.buffer(.4)); f=[f] if f.geom_type=='LineString' else [x for x in getattr(f,'geoms',[]) if x.length>0]
        from shapely.ops import linemerge
        m=linemerge([x for x in f if x.geom_type=='LineString']) if len(f)>1 else (f[0] if f else None)
        if m is None or m.is_empty: return
        f=max(m.geoms,key=lambda x:x.length) if m.geom_type!='LineString' else m
        if f.length<frente: return
        c=list(f.coords); run=[c[0]]; runs=[]
        for a,b in zip(c,c[1:]): # a porta fica no maior trecho reto da frente
            if math.dist(a,b)<1e-6: continue
            if len(run)>1:
                t=abs(math.degrees(math.atan2(b[1]-a[1],b[0]-a[0])-math.atan2(run[-1][1]-run[-2][1],run[-1][0]-run[-2][0]))+180)%360-180
                if 25<abs(t)<335: runs.append(run); run=[a]
            run.append(b)
        runs.append(run); f=max((LineString(r) for r in runs if len(r)>1),key=lambda x:x.length)
        if f.length<frente*.85: return
        # compacto o bastante para ser loja
        if g.area/ g.minimum_rotated_rectangle.area<.45: return
        L=f.length; q=min(L*.42,14 if ancora else 1.6); p=LineString([f.interpolate(L/2+t) for t in np.linspace(-q,q,7)])
        l=dict(g=g,tipo=tipo or next(s.saco),porta=p,ancora=ancora,nome=nome); s.loja.append(l); s.oc=s.oc.union(g); return l
    def faixa(s,linha,w,fundo,lados=(1,-1),larg=(8,14),ini=0,fim=None,**k):
        T=linha.length if fim is None else fim
        def pt(u,o):
            u=max(0,min(linha.length,u)); a=linha.interpolate(max(0,u-.4)); b=linha.interpolate(min(linha.length,u+.4)); p=linha.interpolate(u); dx,dy=b.x-a.x,b.y-a.y; n=math.hypot(dx,dy); return (p.x-dy/n*o,p.y+dx/n*o)
        for l in lados:
            u=ini
            while u<T-3:
                v=min(T,u+random.uniform(*larg)); 
                if T-v<larg[0]*.6: v=T
                U=np.linspace(u,v,6); f=fundo if not isinstance(fundo,tuple) else random.uniform(*fundo)
                s.poe(Polygon([pt(x,l*w) for x in U]+[pt(x,l*(w+f)) for x in U[::-1]]).buffer(0),**k); u=v
    def fecha(s):
        # banheiros: 4 lojas comuns bem espalhadas
        c=[l for l in s.loja if not l['ancora'] and 55<l['g'].area<330 and l['tipo']!='restaurante']; alvo=[(75,45),(225,45),(75,135),(225,135)]
        for t in alvo:
            l=min(c,key=lambda l:l['g'].centroid.distance(Point(t))); c.remove(l); s.loja.remove(l); s.wc.append(l)
        # serviço atrás das lojas
        L=s.fora.difference(s.oc.buffer(.3)); r=L.intersection(unary_union([l['g'] for l in s.loja+s.wc]).buffer(4)).buffer(-1.1).buffer(1.1)
        s.fundos=[g for g in (r.geoms if r.geom_type=='MultiPolygon' else [r]) if g.area>25]
C=Point(150,90)
# ---------- Térreo: A Avenida
fora=Polygon([(0,14),(14,0),(286,0),(300,14),(300,166),(286,180),(14,180),(0,166)])
av=curva([(0,150),(46,148),(92,124),(124,98),(176,82),(208,56),(254,32),(300,30)]); sul=curva([(150,180),(158,146),(150,104)]); nor=curva([(150,76),(139,46),(146,0)])
co=curva([(92,124),(82,88),(94,52),(139,44)]); cl=curva([(208,56),(220,92),(204,130),(157,144)])
praca=elipse(150,90,42,25)
T=Andar(0,'Térreo','A Avenida',fora,[av.buffer(7),sul.buffer(5.5),nor.buffer(4.5),co.buffer(4),cl.buffer(4),praca])
T.poe(Polygon([(5,5),(90,5),(90,30),(84,60),(86,88),(90,110),(60,116),(5,121)]),'mercado',1,nome='Supermercado')
T.poe(Polygon([(295,175),(216,175),(200,134),(212,112),(216,92),(214,72),(240,62),(295,59)]),'construção',1,nome='Casa e construção')
T.faixa(av,7,(17,22)); T.faixa(sul,5.5,(16,20)); T.faixa(nor,4.5,(16,20)); T.faixa(co,4,(13,17)); T.faixa(cl,4,(13,17))
for u in np.linspace(26,av.length-24,9):
    p=av.interpolate(u)
    if not praca.buffer(6).contains(p): T.quiosque.append(affinity.rotate(box(p.x-2.2,p.y-1.3,p.x+2.2,p.y+1.3),-25))
T.jardim=[elipse(150,90,9,6),elipse(136,103,6,3),elipse(165,76,6,3)]
T.fecha()
# ---------- 1º andar: O Anel
fora1=Polygon([(150+148*np.sign(math.cos(a))*abs(math.cos(a))**.8,90+88*np.sign(math.sin(a))*abs(math.sin(a))**.8) for a in np.linspace(0,2*math.pi,120,endpoint=False)])
vao=elipse(150,90,36,18).difference(box(147,60,153,120)); roda=elipse(150,90,103,63).exterior; dentro=elipse(150,90,50,31)
raios=[LineString([(150+44*math.cos(math.radians(a)),90+26*math.sin(math.radians(a))),(150+104*math.cos(math.radians(a)),90+64*math.sin(math.radians(a)))]) for a in(0,180,58,122,238,302)]
A=Andar(1,'1º andar','O Anel',fora1,[dentro,roda.buffer(4.5)]+[r.buffer(5 if i<2 else 3.5,cap_style=2) for i,r in enumerate(raios)],vao)
def setor(a0,a1,r0=1.0,r1=1.6): U=np.radians(np.linspace(a0,a1,30)); return Polygon([(150+107.5*r0*math.cos(a),90+67.5*r0*math.sin(a)) for a in U]+[(150+107*r1*math.cos(a),90+67*r1*math.sin(a)) for a in U[::-1]])
A.poe(setor(142,218),'televisões e som',1,nome='Tevês e som'); A.poe(setor(-38,38),'roupa',1,nome='Loja de roupa')
def anel(rx,ry): return LineString(list(elipse(150,90,rx,ry,160).exterior.coords))
A.faixa(anel(107.5,67.5),0,(17,30),lados=(-1,),larg=(9,15)); A.faixa(anel(50,31),0,13.5,lados=(-1,),larg=(8,12)); A.faixa(anel(98.5,58.5),0,(12,15),lados=(1,),larg=(8,13))
for r in raios: A.faixa(r,5,12)
A.fecha()
# ---------- 2º andar: O Labirinto
fora2=Polygon([(6,40),(58,40),(64,10),(110,4),(190,4),(236,10),(242,48),(294,48),(294,146),(240,150),(236,176),(66,176),(60,152),(6,152)]).intersection(fora1.buffer(-1))
furo=elipse(150,90,13,11); lua=elipse(150,88,74,68).intersection(box(0,0,300,88)); hall=elipse(150,92,44,32)
B=[] ; ruas=[]
def corta(x0,y0,x1,y1,n=0): # quarteirões tortos, ruas estreitas
    w,h=x1-x0,y1-y0
    if (w<17 and h<17) or (n>3 and w<20 and h<20 and random.random()<.35): B.append(box(x0,y0,x1,y1)); return
    r=random.choice([3,3,3.6,4.4]) if n else 4.4
    if w*random.uniform(.8,1.2)>h: m=x0+w*random.uniform(.36,.64); ruas.append(box(m-r/2,y0,m+r/2,y1)); corta(x0,y0,m-r/2,y1,n+1); corta(m+r/2,y0,x1,y1,n+1)
    else: m=y0+h*random.uniform(.36,.64); ruas.append(box(x0,m-r/2,x1,m+r/2)); corta(x0,y0,x1,m-r/2,n+1); corta(x0,m+r/2,x1,y1,n+1)
corta(72,94,228,174)
leste=[box(66,84,72,174),box(228,84,234,174),box(66,84,234,94)]
D=Andar(2,'2º andar','O Labirinto',fora2,[lua,hall]+leste+ruas,furo)
D.poe(box(8,42,66,150),'cinema',1,nome='Cinema'); D.poe(box(234,50,292,146),'fliperama',1,nome='Fliperama')
D.faixa(LineString([(150+74*math.cos(a),88+68*math.sin(a)) for a in np.linspace(math.pi*1.02,math.pi*1.98,90)]),0,12,lados=(-1,1),larg=(10,14),tipo='restaurante')
for b in B:
    if b.area>150 and random.random()<.75: # box duplo, costas com costas
        x0,y0,x1,y1=b.bounds; m=random.uniform(.42,.58)
        for q in ([box(x0,y0,x0+(x1-x0)*m,y1),box(x0+(x1-x0)*m,y0,x1,y1)] if x1-x0>y1-y0 else [box(x0,y0,x1,y0+(y1-y0)*m),box(x0,y0+(y1-y0)*m,x1,y1)]): D.poe(q,amin=22,frente=3)
    else: D.poe(b,amin=22,frente=3)
D.mesas=[Point(x+random.uniform(-1,1),y+random.uniform(-1,1)) for x in np.arange(88,213,4.6) for y in np.arange(28,86,4.4) if lua.buffer(-5).contains(Point(x,y)) and not furo.buffer(5).contains(Point(x,y)) and not ROL[1][0].buffer(4).contains(Point(x,y)) and random.random()<.8]
D.fecha(); AND=[T,A,D]
# ---------- conferência
for a in AND:
    G=[l['g'] for l in a.loja+a.wc]
    for i in range(len(G)):
        assert G[i].intersection(a.anda).area<.3 and G[i].difference(a.fora).area<.01,(a.nome,i,G[i].intersection(a.anda).area,G[i].difference(a.fora).area)
        for j in range(i): assert G[i].buffer(-.05).intersection(G[j]).area<.01,(a.nome,i,j)
    a.anda=a.anda.difference(a.vao)
assert praca.contains(vao) and all(vao.buffer(.6).contains(r) and praca.contains(r) for r in ROL[0]),'rolante 0'
assert unary_union([A.anda,A.vao]).contains(furo) and all(A.anda.contains(r) and D.anda.contains(r) for r in ROL[1]),'rolante 1'
print([(x.bounds,x.buffer(-1).within(f)) for f in(fora1,fora2) for x in ESC if not x.buffer(-1).within(f)],fora.contains(fora1.buffer(-.5)))
assert all(x.buffer(-1).within(f) for f in(fora1,fora2) for x in ESC) and fora.contains(fora1.buffer(-.5)) and fora1.buffer(6).contains(fora2),'contorno'
R=.5; xs=np.arange(0,W,R)+R/2; ys=np.arange(0,H,R)+R/2; X,Y=np.meshgrid(xs,ys); M=[]
for a in AND:
    m=contains_xy(a.anda.buffer(.05),X,Y)
    for g in a.serv+ESC: m|=contains_xy(g,X,Y)
    for k in ROL:
        if k in(a.i,a.i-1):
            for r in ROL[k]: m&=~contains_xy(r,X,Y)
    M.append(m)
lig={} # (andar,célula)->(andar,célula)
cel=lambda x,y:(int(y/R),int(x/R))
def une(a,p,b,q): lig.setdefault((a,)+cel(*p),[]).append((b,)+cel(*q)); lig.setdefault((b,)+cel(*q),[]).append((a,)+cel(*p))
une(0,(131.5,90),1,(112.5,90)); une(0,(168.5,90),1,(187.5,90)); une(1,(134.5,66),2,(153.5,66)); une(1,(165.5,114),2,(146.5,114))
def anda(so_rolante):
    s=(0,)+cel(150,176); vis={s}; q=deque([s])
    esc=[e.centroid for e in ESC]; L={k:list(v) for k,v in lig.items()}
    if not so_rolante:
        L={}
        for e in esc:
            for i in range(2): L.setdefault((i,)+cel(e.x,e.y),[]).append((i+1,)+cel(e.x,e.y)); L.setdefault((i+1,)+cel(e.x,e.y),[]).append((i,)+cel(e.x,e.y))
    while q:
        f,y,x=q.popleft()
        for n in [(f,y+1,x),(f,y-1,x),(f,y,x+1),(f,y,x-1)]+L.get((f,y,x),[]):
            g,b,c=n
            if n not in vis and 0<=b<M[0].shape[0] and 0<=c<M[0].shape[1] and M[g][b,c]: vis.add(n); q.append(n)
    return vis
for so,txt in((True,'só rolante'),(False,'só escada de emergência')):
    v=anda(so); ruim=0
    for a in AND:
        for l in a.loja+a.wc:
            p=l['porta'].interpolate(.5,normalized=True); cy,cx=cel(p.x,p.y)
            if not any((a.i,cy+dy,cx+dx) in v for dy in range(-4,5) for dx in range(-4,5)): ruim+=1
    print(txt,': lojas sem acesso',ruim,'| piso solto',[int(M[i].sum()-sum(1 for n in v if n[0]==i)) for i in range(3)])
ct=Counter(l['tipo'] for a in AND for l in a.loja); print({a.nome:(len(a.loja),len(a.wc)) for a in AND},'total',sum(ct.values())); print(ct,'\nfaltando',[t for t in TIPOS if t not in ct]); print('área lojas',round(sum(l['g'].area for a in AND for l in a.loja)))
pol=lambda g:[[round(x,2),round(y,2)] for x,y in g.exterior.coords[:-1]]
mult=lambda g:[dict(fora=pol(p),furos=[[[round(x,2),round(y,2)] for x,y in r.coords[:-1]] for r in p.interiors]) for p in (g.geoms if hasattr(g,'geoms') else [g]) if not p.is_empty]
lo=lambda l:dict(forma=pol(l['g']),tipo=l['tipo'],nome=l['nome'],ancora=l['ancora'],porta=[[round(x,2),round(y,2)] for x,y in l['porta'].coords])
J=dict(versao=2,W=W,H=H,altura=6,tipos=TIPOS,subsolo=V1['subsolo'],escadas=[list(e.bounds) for e in ESC],rolantes={k:[list(r.bounds) for r in v] for k,v in ROL.items()},andares=[dict(nome=a.nome,apelido=a.ape,contorno=pol(a.fora),piso=mult(a.anda),vao=mult(a.vao),loja=[lo(l) for l in a.loja],banheiro=[lo(l) for l in a.wc],passagem=[pol(g) for g in a.serv],servico=[pol(g) for g in a.fundos],quiosque=[pol(g) for g in a.quiosque],jardim=[pol(g) for g in getattr(a,'jardim',[])],mesa=[[round(p.x,1),round(p.y,1)] for p in getattr(a,'mesas',[])]) for a in AND])
json.dump(J,open('planta.json','w'),ensure_ascii=False)
