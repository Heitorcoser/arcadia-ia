"""Último a Sair · do mapa para o jogo: paredes, vitrines, móveis, lâmpadas, luz calculada e o que cada ponto enxerga.
Lê planta.json, grava ../dados/mundo.json, luz.webp, ver.bin. Metros; x e z do mapa, y para cima, 6 m por andar."""
import json, math, os, random, sys
import numpy as np
from numba import njit, prange
from shapely.geometry import Polygon, LineString, Point, box, MultiPolygon
from shapely.ops import unary_union, linemerge, nearest_points
from shapely import affinity, contains_xy, STRtree
from PIL import Image
AQ=os.path.dirname(os.path.abspath(__file__)); P=json.load(open(AQ+'/planta.json')); random.seed(4); np.random.seed(4)
W,H,ALT=300,180,6.
# nome: (largura, altura, fundo, pode pegar, dureza)
PEC={ 'gondola':(2.4,1.7,.8,1,60),'estante':(1.2,2.0,.36,1,50),'prateleira':(1.8,2.2,.42,1,55),'geladeira':(1.3,2.05,.72,1,90),'freezer':(1.9,.92,.8,1,80),'caixa_mercado':(2.3,1.05,1.0,0,120),'carrinho':(.6,1.02,.95,1,40),'banca':(1.9,.95,1.1,1,45),
'balcao':(1.8,1.0,.6,1,80),'vitrine_doce':(1.7,1.25,.75,1,60),'mesinha':(.8,.74,.8,1,30),'cadeira':(.46,.88,.5,1,20),'forno':(1.0,1.75,.9,1,120),'fogao':(1.1,.92,.75,1,100),'pia':(1.4,.95,.62,1,70),'estante_metal':(1.3,1.9,.5,1,60),
'sofa':(2.0,.84,.92,1,70),'poltrona':(.9,.88,.88,1,45),'mesa':(1.6,.76,.9,1,55),'cadeira_mad':(.46,.95,.5,1,24),'cama':(1.5,.98,2.05,1,75),'guarda_roupa':(1.5,2.1,.58,1,85),'rack':(1.7,.52,.44,1,45),'tapete':(2.2,.02,1.6,1,5),'abajur':(.42,1.55,.42,1,15),'criado':(.5,.55,.42,1,25),
'colchao':(1.4,.24,1.9,1,30),'pilha_colchao':(1.45,.96,1.95,1,70),'cesto':(.5,.6,.5,1,12),'baldes':(.5,.9,.5,1,10),'porta_pallet':(2.7,3.0,1.0,0,300),'tabuas':(2.4,.42,.8,1,60),'porta_solta':(.86,2.1,.09,1,60),'tijolos':(1.1,.85,1.1,1,150),'escada_mao':(.55,2.0,.2,1,25),'pallet':(1.2,.15,1.0,1,40),
'tv':(1.25,.8,.22,1,25),'tv_rack':(1.5,1.32,.46,1,40),'caixa_som':(.4,1.0,.36,1,30),'mesa_expo':(1.7,.86,.8,1,50),'mesa_abajur':(1.4,1.35,.6,1,35),'barraca':(2.0,1.3,1.8,1,25),'caixote':(.6,.5,.45,1,25),'papelao':(.55,.45,.45,1,10),
'arara':(1.5,1.5,.55,1,35),'manequim':(.5,1.82,.4,1,20),'mesa_roupa':(1.4,.95,.9,1,45),'provador':(1.1,2.1,1.1,1,40),'espelho':(.7,1.8,.12,1,15),'banco':(1.6,.46,.5,1,45),'estante_sapato':(1.8,2.1,.4,1,50),
'vitrine_joia':(1.2,1.02,.6,1,40),'ilha':(1.3,1.35,1.3,1,55),'urso':(1.0,1.5,.9,1,25),'cavalinho':(.4,.85,1.0,1,20),'casinha':(.8,.85,.9,1,35),'aquario':(1.3,1.35,.5,1,50),'maquina':(.72,1.8,.85,1,95),'air_hockey':(1.3,.85,2.3,1,90),'poltrona_cine':(.6,1.0,.75,1,45),'pipoca':(.9,1.75,.7,1,60),
'vaso':(.9,1.9,.9,1,40),'lixeira':(.5,.95,.5,1,25),'totem':(.9,2.1,.3,1,60),'bebedouro':(.5,1.05,.4,0,80),'quiosque':(3.0,2.6,2.0,0,300),'coluna':(.8,4.6,.8,0,999),'sanitario':(.42,.8,.68,0,90),'cabine':(1.0,2.0,1.5,0,120),'lavatorio':(1.6,.9,.55,0,120),'maquina_venda':(.95,1.85,.85,1,110),'mesa_praca':(.8,.75,.8,1,35),'cadeira_praca':(.46,.86,.48,1,20),'canteiro':(3.0,.55,1.6,0,300),'extintor':(.2,.6,.2,0,40)}
MER={'gondola':'caixas'}
def pol(p): return Polygon(p).buffer(0)
AND=P['andares']; ESC=[box(*e) for e in P['escadas']]; ROL={int(k):[box(*r) for r in v] for k,v in P['rolantes'].items()}
SAI=dict(alt=ALT,pecas={k:list(v) for k,v in PEC.items()},escadas=P['escadas'],rolantes=P['rolantes'],andares=[])
r2=lambda v: round(float(v),2)
linhas=lambda g: [] if g.is_empty else ([g] if g.geom_type=='LineString' else [x for q in getattr(g,'geoms',[]) for x in linhas(q)])
def segs(g,mn=.06):
    o=[]
    m=linhas(g); m=linhas(linemerge(m)) if len(m)>1 else m
    for l in m:
        l=l.simplify(.025); c=list(l.coords)
        for a,b in zip(c,c[1:]):
            if math.dist(a,b)>mn: o.append([r2(a[0]),r2(a[1]),r2(b[0]),r2(b[1])])
    return o
def sentido(sg,g): # deixa o lado de dentro à esquerda de quem vai de a para b
    o=[]
    for x0,z0,x1,z1 in sg:
        L=math.hypot(x1-x0,z1-z0); nx,nz=-(z1-z0)/L,(x1-x0)/L; ok=g.contains(Point((x0+x1)/2+nx*.05,(z0+z1)/2+nz*.05)); o.append([x0,z0,x1,z1] if ok else [x1,z1,x0,z0])
    return o
def apara(f,t): # a frente da loja: tira das pontas os pedacinhos que já são parede do lado
    o=[]
    for l in linhas(linemerge(linhas(f)) if len(linhas(f))>1 else f):
        c=list(l.simplify(.01).coords)
        def vira(a,b,q): u=((b[0]-a[0]),(b[1]-a[1])); v=((q[0]-b[0]),(q[1]-b[1])); L=math.hypot(*u); return L<.75 and abs(u[0]*v[0]+u[1]*v[1])<.72*L*max(1e-6,math.hypot(*v))
        while len(c)>2 and vira(c[0],c[1],c[2]): c=c[1:]
        while len(c)>2 and vira(c[-1],c[-2],c[-3]): c=c[:-1]
        if math.dist(c[0],c[-1])>.4: o.append(LineString(c))
    return unary_union(o)
class Loja:
    def __init__(s,l,anda,box_=False):
        s.g=pol(l['forma']); s.tipo=l['tipo']; s.anc=l['ancora']; s.p=LineString(l['porta']); a,b=s.p.coords[0],s.p.coords[-1]; L=math.dist(a,b); s.t=((b[0]-a[0])/L,(b[1]-a[1])/L); m=s.p.interpolate(.5,normalized=True); s.m=(m.x,m.y); s.LP=L
        n=(-s.t[1],s.t[0]); s.n=n if s.g.contains(Point(m.x+n[0]*.6,m.y+n[1]*.6)) else (-n[0],-n[1]); s.box=box_; s.pc=[]; s.oc=[]; s.cut=[]
        s.livre=[Polygon([(m.x+s.t[0]*u*(L/2+.1)+s.n[0]*v,m.y+s.t[1]*u*(L/2+.1)+s.n[1]*v) for u,v in((-1,-.5),(1,-.5),(1,3.2 if s.anc else (1.3 if box_ else 1.9)),(-1,3.2 if s.anc else (1.3 if box_ else 1.9)))])]
        q=[(x-m.x)*s.n[0]+(y-m.y)*s.n[1] for x,y in s.g.exterior.coords]; s.prof=max(q); q=[(x-m.x)*s.t[0]+(y-m.y)*s.t[1] for x,y in s.g.exterior.coords]; s.u0,s.u1=min(q),max(q); s.int=s.g.buffer(-.1)
        s.f=apara(s.g.boundary.intersection(anda.buffer(.45)),s.t)
    def xy(s,u,v): return (s.m[0]+s.t[0]*u+s.n[0]*v,s.m[1]+s.t[1]*u+s.n[1]*v)
    def poe(s,nome,x,z,yaw,folga=.04,var=0,forca=0): # yaw em rad: frente da peça = (sin,cos)
        w,h,d=PEC[nome][:3]; c,q=math.cos(yaw),math.sin(yaw); r=Polygon([(x+a*w/2*c+b*d/2*q,z-a*w/2*q+b*d/2*c) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))])
        if not forca:
            if not s.int.contains(r): return 0
            e=r.buffer(folga,join_style=2)
            if any(e.intersects(o) for o in s.oc) or any(r.intersects(o) for o in s.livre): return 0
        if nome!='tapete': s.oc.append(r)
        s.pc.append([nome,x,z,yaw,var]); return 1
    def uv(s,nome,u,v,g=0,**k): # g em graus; 0 = de frente para o corredor
        x,z=s.xy(u,v); return s.poe(nome,x,z,math.atan2(-s.n[0],-s.n[1])+math.radians(g),**k)
    def parede(s,nomes,passo=.12,chance=1.,maxi=99,tras=1,var=None): # encosta nas paredes, sem ser na frente
        k=0; b=s.g.boundary.difference(s.f.buffer(.3))
        for x0,z0,x1,z1 in sentido(segs(b,.8),s.g):
            L=math.hypot(x1-x0,z1-z0); tx,tz=(x1-x0)/L,(z1-z0)/L; nx,nz=-tz,tx; u=.25
            while u<L:
                n=random.choice(nomes) if isinstance(nomes,list) else nomes; w,_,d=PEC[n][:3]
                if u+w>L-.1: 
                    u+=.5; continue
                if random.random()<chance and s.poe(n,x0+tx*(u+w/2)+nx*(d/2+.13),z0+tz*(u+w/2)+nz*(d/2+.13),math.atan2(nx,nz),folga=.02,var=var if var is not None else 0): k+=1; u+=w+passo
                else: u+=.4
                if k>=maxi: return k
        return k
    def filas(s,nome,pu,pv,g=0,v0=3.,var=0,chance=.95,margem=.9,maxi=999,troca=None):
        k=0; v=v0
        while v<s.prof-margem:
            u=s.u0+margem; 
            while u<s.u1-margem:
                n=troca(k) if troca else nome
                if random.random()<chance and k<maxi: k+=s.uv(n,u,v,g+(random.uniform(-2,2)),folga=.1,var=var if not callable(var) else var(k))
                u+=pu
            v+=pv
        return k
    def solta(s,nomes,n,folga=.35,gira=1,var=0,tent=14):
        for _ in range(n):
            nm=random.choice(nomes) if isinstance(nomes,list) else nomes
            for _ in range(tent):
                u=random.uniform(s.u0,s.u1); v=random.uniform(.4,s.prof)
                if s.uv(nm,u,v,random.uniform(-180,180) if gira==1 else random.choice([0,90,180,270])+random.uniform(-5,5),folga=folga,var=var): break
def mobilia(s):
    t=s.tipo; A=s.g.area; b=lambda: s.parede('balcao',maxi=2)
    if t=='mercado':
        for u in np.arange(-12,13,3.6): s.uv('caixa_mercado',u,6.5,90)
        s.parede(['geladeira','geladeira','freezer'],.05,var=1); s.filas('gondola',2.42,3.3,0,11,var=lambda k:[0,1,0,2,5][k//9%5],chance=.93); s.solta('banca',14,.9,2); s.solta('carrinho',22,.3); s.solta('papelao',30,.2)
    elif t=='construção':
        for u in np.arange(-9,10,3.6): s.uv('caixa_mercado',u,6.5,90)
        s.parede(['porta_pallet'],.05); s.filas('porta_pallet',2.75,5.2,0,13,chance=.86); s.solta('tabuas',26,.5,2); s.solta('porta_solta',16,.4,2); s.solta('tijolos',14,.6,2); s.solta('escada_mao',9,.3); s.solta('pallet',16,.3); s.solta('carrinho',10,.3)
    elif t=='hortifruti': s.parede('geladeira',maxi=2,var=1); s.parede('prateleira',.1,.6,var=0); s.filas('banca',2.6,2.7,0,2.6); s.solta('caixote',8,.1); b()
    elif t=='padaria e doces': s.parede('forno',maxi=2); [s.uv('vitrine_doce',u,s.prof*.58,0) for u in np.arange(s.u0+1.2,s.u1-1,1.75)]; s.parede('prateleira',.1,.6,var=0); conj(s,4,'mesinha','cadeira')
    elif t=='bebidas': s.parede('geladeira',.04,.75,var=1); s.filas('gondola',2.6,2.9,0,3,var=2); s.solta('papelao',10,.1); b()
    elif t=='restaurante': [s.uv('balcao',u,1.6,180,forca=0) for u in np.arange(s.u0+1.3,s.u1-.9,1.85)] or 0; s.parede(['fogao','pia','geladeira','estante_metal','fogao'],.05,var=1); s.solta('estante_metal',1); s.solta('caixote',2,.1)
    elif t=='móveis':
        s.parede(['guarda_roupa','estante','guarda_roupa','rack'],.5,.8,var=3); n=int(A/11)
        for _ in range(n):
            u,v=random.uniform(s.u0+1.6,s.u1-1.6),random.uniform(2.4,s.prof-1.8); g=random.choice([0,90,180,270]); q=random.random(); R=math.radians(g); L=lambda a,b_: (u+a*math.cos(R)-b_*math.sin(R),v-a*math.sin(R)-b_*math.cos(R)) # local -> loja
            if q<.45:
                if s.uv('sofa',u,v,g,folga=.5): x=L(0,1.5); s.uv('tapete',*x,g); s.uv('mesinha',*x,g,folga=.05); x=L(1.7,.9); s.uv('poltrona',*x,g-70,folga=.05); x=L(-1.35,0); s.uv('abajur',*x,0)
            elif q<.75:
                if s.uv('mesa',u,v,g,folga=.6): [s.uv('cadeira_mad',*L(a,b_),g+r_,folga=0) for a,b_,r_ in((-.4,.62,180),(.4,.62,180),(-.4,-.62,0),(.4,-.62,0))]
            elif s.uv('cama',u,v,g,folga=.4): s.uv('criado',*L(1.1,-.8),g); s.uv('abajur',*L(-1.1,-.8),g)
    elif t=='cama e banho': s.parede('prateleira',.1,.9,var=6); s.solta('cama',int(A/45)+1,.5,2); s.solta('pilha_colchao',int(A/60)+1,.5,2); s.solta('cesto',5,.2); s.solta('mesa_roupa',2,.5,2); b()
    elif t=='utilidades': s.parede('prateleira',.08,.9,var=0); s.filas('gondola',2.7,2.8,0,3,var=lambda k:k%2); s.solta('baldes',7,.15); b()
    elif t=='televisões e som':
        if s.anc: [s.uv('caixa_mercado',u,6.5,90) for u in(-9,-5.4,5.4,9)]; s.parede(['tv_rack','tv_rack','prateleira','caixa_som','geladeira'],.25,.9,var=9); s.filas('gondola',2.6,4.2,0,12,var=9,chance=.55); s.solta('mesa_expo',22,.8,2); s.solta('sofa',6,.8,2); s.solta('tv_rack',26,.8,2); s.solta('caixa_som',26,.3); s.solta('papelao',24,.1)
        else: s.parede(['tv_rack','caixa_som','tv_rack','prateleira'],.15,.9,var=9); s.solta('mesa_expo',int(A/50)+1,.7,2); s.solta('tv_rack',2,.7,2); s.solta('papelao',5,.1); b()
    elif t=='celular e jogos': s.parede('prateleira',.1,.8,var=9); s.filas('mesa_expo',2.8,2.6,0,2.8); b()
    elif t=='iluminação': s.parede(['mesa_abajur','prateleira'],.2,.9,var=0); s.solta('abajur',int(A/14),.4); s.solta('mesa_abajur',int(A/40),.6,2); b()
    elif t=='camping e lanternas': s.parede('prateleira',.1,.85,var=0); s.solta('barraca',int(A/70)+1,.4,2); s.filas('mesa_expo',3.2,3.4,0,3.4,chance=.6); s.solta(['caixote','cadeira','papelao'],6,.2); b()
    elif t=='roupa':
        if s.anc: [s.uv('caixa_mercado',u,6.5,90) for u in(-9,-5.4,5.4,9)]; s.parede(['prateleira','arara','provador','provador','espelho'],.1,.85,var=6); s.filas('arara',2.3,2.7,0,11,chance=.72,troca=lambda k:'mesa_roupa' if k%6==5 else 'arara'); s.solta('manequim',34,.4); s.solta('banco',8,.6,2); s.solta('papelao',18,.1)
        else: [s.uv('manequim',u,.75,random.uniform(-20,20)) for u in np.arange(s.u0+.7,s.u1-.5,1.5)]; s.parede(['prateleira','arara','arara','espelho'],.12,.85,var=6); s.parede('provador',.05,maxi=2); s.filas('arara',2.2,2.1,0,2.9,chance=.62,troca=lambda k:'mesa_roupa' if k%4==3 else 'arara'); b()
    elif t=='sapato': s.parede('estante_sapato',.08,.9,var=5); s.filas('banco',2.6,2.4,0,3.0,chance=.8); s.solta('papelao',8,.05); b()
    elif t=='farmácia': s.parede('prateleira',.08,.9,var=7); s.filas('gondola',2.7,2.6,0,3,var=lambda k:7 if k%2 else 0); s.uv('balcao',0,s.prof-1.8,0); s.uv('balcao',1.85,s.prof-1.8,0)
    elif t=='perfume': s.parede('prateleira',.12,.8,var=7); s.filas('ilha',2.9,2.9,0,3,chance=.85); b()
    elif t=='brinquedo': s.parede('prateleira',.08,.9,var=8); s.filas('gondola',2.8,3,0,3,var=8,chance=.7); s.solta('urso',2,.2); s.solta('cavalinho',2,.2); b()
    elif t=='livros e presentes': s.parede('estante',.03,.93,var=4); s.filas('estante',1.22,2.9,0,3.4,var=4,chance=.75); s.solta('poltrona',2,.4); s.solta('mesa_expo',2,.6,2); b()
    elif t=='pet': s.parede(['prateleira','aquario','prateleira'],.1,.85,var=0); s.solta('casinha',4,.3); s.filas('gondola',2.8,3,0,3.2,var=0,chance=.6); b()
    elif t=='joias e relógios': s.parede('vitrine_joia',.1,.8); s.filas('vitrine_joia',1.9,2.3,0,2.6,chance=.85); s.solta('poltrona',1,.3)
    elif t=='fliperama': s.parede('maquina',.12,.9); s.filas('maquina',.78,3.4,0,9,chance=.82,margem=1.2,var=lambda k:k%4); s.solta('air_hockey',7,.9,2); s.solta(['banco','caixote','lixeira'],14,.4); [s.uv('balcao',u,6,0) for u in np.arange(-6,-1,1.85)]
    elif t=='cinema': cinema(s)
    if A>50 and t not in('cinema',): s.solta(['papelao','caixote'],int(min(6,A/60)),.05)
def conj(s,n,mesa,cad):
    for _ in range(n):
        for _ in range(12):
            u,v=random.uniform(s.u0+1,s.u1-1),random.uniform(1.8,s.prof*.5); g=random.uniform(-10,10)
            if s.uv(mesa,u,v,g,folga=.5):
                for a in random.sample([0,90,180,270],random.randint(1,3)): R=math.radians(a); s.uv(cad,u+math.sin(R)*.62,v-math.cos(R)*.62*-1,a+180+random.uniform(-25,25) if 0 else a+random.uniform(-25,25)+(0),folga=0)
                break
def cinema(s): # hall de entrada e quatro salas com arquibancada plana
    s.muro=[]; hall=13.; ls=(s.u1-s.u0)/4
    s.livre.append(Polygon([s.xy(s.u0,hall-1.5),s.xy(s.u1,hall-1.5),s.xy(s.u1,hall+3),s.xy(s.u0,hall+3)]))
    [s.uv('vitrine_doce',u,7.5,0) for u in np.arange(-5,5,1.75)]; [s.uv('pipoca',u,9.6,0) for u in(-4,-1,2,5)]; s.solta('banco',5,.8,2); s.solta('lixeira',4,.4); s.solta('totem',3,1.)
    for i in range(4):
        a,b=s.u0+i*ls,s.u0+(i+1)*ls; m=(a+b)/2; pu=m+(-1)**i*ls*.28
        s.muro+=[(s.xy(a,hall),s.xy(pu-1.1,hall)),(s.xy(pu+1.1,hall),s.xy(b,hall))]
        if i: s.muro.append((s.xy(a,hall),s.xy(a,s.prof)))
        for v in np.arange(hall+7,s.prof-6,1.55):
            for u in np.arange(a+2.2,b-2.,.66):
                if abs(u-m)>.85 and random.random()<.9: s.uv('poltrona_cine',u,v,180+random.uniform(-3,3),folga=0)
        s.muro.append(('tela',s.xy(a+2.5,s.prof-1.2),s.xy(b-2.5,s.prof-1.2)))
def banheiro(s):
    s.parede('cabine',.0,1,var=0); s.filas('lavatorio',1.65,9,180,min(3.2,s.prof*.35),maxi=3); s.solta('lixeira',1,.1)
LADO=[3,3,2,2]; ESCU=unary_union(ESC); ENTRA=unary_union([LineString([(e.bounds[0],e.bounds[1] if l==2 else e.bounds[3]),(e.bounds[2],e.bounds[1] if l==2 else e.bounds[3])]) for e,l in zip(ESC,LADO)]) # por onde se entra em cada escada
REG=[]  # todas as regiões, para luz e visão
for i,A in enumerate(AND):
    piso=unary_union([Polygon(p['fora'],p['furos']) for p in A['piso']]); vaos=[pol(v['fora']) for v in A['vao']]; vao=unary_union(vaos) if vaos else Polygon(); fora=pol(A['contorno'])
    anda=unary_union([piso,vao]).buffer(.02).buffer(-.02).difference(ESCU); piso=piso.difference(ESCU); lj=[Loja(l,anda,i==2 and not l['ancora'] and l['tipo']!='restaurante') for l in A['loja']]; wc=[Loja(l,anda,i==2) for l in A['banheiro']]
    todas=lj+wc; solo=unary_union([s.g for s in todas]).buffer(.12,join_style=2)
    # serviço: passagens, fundos e caixas de escada
    pas=unary_union([pol(p) for p in A['passagem']]+ESC); fun=unary_union([pol(p).buffer(.32,join_style=2) for p in A['servico']]) if A['servico'] else Polygon()
    sv=unary_union([pas,fun]).difference(solo).difference(anda).intersection(fora.buffer(-.6)).buffer(-.45).buffer(.45,join_style=2); sv=[g for g in (sv.geoms if sv.geom_type=='MultiPolygon' else [sv]) if any(g.buffer(.3).intersects(e) for e in ESC)]; sv=[q for g in sv for q in (lambda k: k.geoms if hasattr(k,'geoms') else [k])(g.difference(ESCU)) if q.area>3]; sv=[k for q in sv for k in (lambda u: u.geoms if hasattr(u,'geoms') else [u])(q.buffer(-.4,join_style=2).buffer(.43,join_style=2).intersection(q)) if k.area>3]; SV=unary_union(sv); print(A['nome'],'serviço',round(SV.area),'m²')
    esc_livre=unary_union([e.buffer(-.3) for e in ESC])
    boca=[]
    for p in A['passagem']:
        g=pol(p); a,b=nearest_points(g.intersection(SV) if g.intersects(SV) else g,anda); boca.append(Point(b.x,b.y).buffer(1.25))
    boca=unary_union(boca)
    # portas dos fundos
    fundos=[]
    for s in todas:
        q=[x for x in linhas(s.g.boundary.difference(s.f.buffer(1.)).intersection(SV.buffer(.6))) if x.length>1.8]
        if q and (s.anc or random.random()<.55):
            ret=[LineString(c) for x in q for K in [list(x.simplify(.06).coords)] for c in zip(K,K[1:]) if math.dist(*c)>1.9] # porta só em trecho reto, longe das quinas
            if not ret: continue
            l=max(ret,key=lambda x:x.length)
            for k in ([.2,.8] if s.anc and l.length>30 else [.5]):
                c=l.interpolate(k,normalized=True); a=l.interpolate(max(0,l.length*k-.3)); L_=math.dist((a.x,a.y),(c.x,c.y)); t=((c.x-a.x)/L_,(c.y-a.y)/L_); n=(-t[1],t[0])
                cor=Polygon([(c.x+t[0]*u*.55+n[0]*v,c.y+t[1]*u*.55+n[1]*v) for u,v in((-1,-.8),(1,-.8),(1,.8),(-1,.8))])
                if cor.intersects(SV) : s.cut.append(cor); s.livre.append(cor.buffer(.6)); fundos.append([r2(c.x),r2(c.y),r2(math.atan2(n[0],n[1]))])
    cf=unary_union([c for s in todas for c in s.cut]) if fundos else Polygon()
    for s in lj: mobilia(s)
    for s in wc: banheiro(s)
    # paredes
    entra=fora.boundary.buffer(.3) if i==0 else Polygon()
    # Tudo que é aberto fecha por fora: vão da frente (P), corredor, loja e serviço dividem as mesmas linhas, então não sobra fresta.
    EP=.012; caixas=[s for s in todas if s.box]; SG=unary_union([s.g for s in todas]); FR=unary_union([(s.p if s in wc else s.f) for s in todas if not s.box]) # por onde se passa ou se vê
    ACH=dict(cap_style=2,join_style=2); limpo=lambda g,mn=.004: unary_union([q for q in (g.geoms if hasattr(g,'geoms') else [g]) if q.geom_type=='Polygon' and q.area>mn])
    PF=limpo(unary_union([(s.p if s in wc else s.f).buffer(.47,**ACH) for s in todas if not s.box]).difference(SG).difference(anda).difference(ESCU).intersection(anda.buffer(.6)))
    PS=limpo(SV.buffer(.46,join_style=2).intersection(anda.buffer(.46,join_style=2)).intersection(boca).difference(SV).difference(anda).difference(SG).difference(ESCU).difference(PF)) if not SV.is_empty else Polygon()
    EN=unary_union([ENTRA]+([LineString([(e.bounds[2],e.bounds[1]),(e.bounds[2],e.bounds[3])]).intersection(boca.buffer(1.2)) for e in ESC] if i==2 else [])) # no último andar também se entra pelo lado, onde tem piso
    PE=limpo(EN.buffer(.46,**ACH).intersection(anda.buffer(.46,join_style=2)).difference(SV).difference(anda).difference(SG).difference(ESCU).difference(unary_union([PF,PS])))
    PU=unary_union([PF,PS,PE]); abre_e=EN.intersection(unary_union([anda,SV,PU]).buffer(EP)); pe_=abre_e.buffer(EP)
    toca=(SV.boundary.intersection(boca).intersection(anda.buffer(EP)) if not SV.is_empty else Polygon()) # serviço que encosta direto no corredor
    longe=lambda l: l.difference(unary_union([s.g for s in caixas]).buffer(.13)) if caixas else l
    def atras(l): # corredor do labirinto: onde do outro lado tem caixa baixa, a parede é a da caixa
        if not caixas: return l
        cx=unary_union([s.g for s in caixas]); o=[]
        for q in linhas(l):
            n=max(1,int(q.length/.2)); pe=[]
            for k in range(n):
                a,b=q.interpolate(k/n,normalized=True),q.interpolate((k+1)/n,normalized=True)
                L=math.dist((a.x,a.y),(b.x,b.y)) or 1; nx,nz=-(b.y-a.y)/L,(b.x-a.x)/L; m=((a.x+b.x)/2,(a.y+b.y)/2); lado=1 if not anda.contains(Point(m[0]+nx*.05,m[1]+nz*.05)) else -1
                if not LineString([m,(m[0]+nx*lado*.6,m[1]+nz*lado*.6)]).intersects(cx): pe.append(LineString([a,b]))
            o+=pe
        return unary_union([l for l in linhas(linemerge(o)) if l.length>.7 or l.distance(cx)>.3]) if len(o)>1 else unary_union(o)
    entra=fora.boundary.buffer(.02) if i==0 else Polygon(); sai_=anda.boundary.intersection(entra)
    mc=atras(anda.boundary.difference(PU.buffer(EP)).difference(toca.buffer(EP*2)).difference(entra).difference(pe_))
    lado_=PU.boundary.difference(FR.buffer(EP*2)).difference(pe_).difference(anda.buffer(EP)).difference(SV.buffer(EP) if not SV.is_empty else Polygon())
    msv=lambda g: g.boundary.difference(PS.buffer(EP)).difference(toca.buffer(EP*2)).difference(cf).difference(pe_)
    vg=unary_union([SV.boundary.intersection(PS.buffer(EP)),toca]) if not SV.is_empty else Polygon()
    if caixas: # por cima das caixas do labirinto se vê longe: fecha até o teto tudo que não é corredor nem caixa
        OA=unary_union([anda]+[s.g for s in caixas]).buffer(.36,join_style=2).buffer(-.36,join_style=2); fd=sentido(segs(OA.boundary.difference(mc.buffer(.02)).difference(abre_e.buffer(.6)).difference(PU.buffer(.05)).difference(FR.buffer(.3))),OA)
    else: fd=[]
    print('fundo',len(fd)); D=dict(nome=A['nome'],apelido=A['apelido'],fundo=fd,loja=[],muro=sentido(segs(mc,.02),anda)+sentido(segs(lado_,.02),PU),verga=[[*q[2:],*q[:2]] for q in sentido(segs(vg),SV)]+sentido(segs(unary_union([anda.boundary.intersection(pe_),abre_e.intersection(PU.buffer(EP)) if not PE.is_empty else Polygon()])),unary_union([anda,PU])),escada=sentido(segs(ESCU.boundary.difference(abre_e.buffer(EP*1.5)),.02),ESCU),saida=sentido(segs(sai_,1.),anda),servico=[],porta_fundos=fundos,peca=[],lamp=[],vao=[[[r2(x),r2(y)] for x,y in v.exterior.coords[:-1]] for v in vaos])
    for g in sv: D['servico'].append(dict(forma=[[r2(x),r2(y)] for x,y in g.exterior.coords[:-1]],furos=[[[r2(x),r2(y)] for x,y in r.coords[:-1]] for r in g.interiors],muro=sentido(segs(msv(g),.02),g)))
    D['piso']=[dict(fora=[[r2(x),r2(y)] for x,y in g.exterior.coords[:-1]],furos=[[[r2(x),r2(y)] for x,y in r.coords[:-1]] for r in g.interiors]) for g in [anda.buffer(.45,join_style=2).difference(vao)] for g in (g.geoms if g.geom_type=='MultiPolygon' else [g])]
    ids=list(PEC)
    for k,s in enumerate(todas):
        vid=s.f.difference(s.p.buffer(.05,cap_style=2)) if not s.box else Polygon(); frente=s.f if not s.box else s.p.buffer(.05).intersection(s.g.boundary)
        par=s.g.boundary.difference(s.p.buffer(.06) if s.box or s in wc else s.f.buffer(.02)).difference(unary_union(s.cut) if s.cut else Polygon())
        d=dict(c=[[r2(x),r2(y)] for x,y in s.g.buffer(.07 if not s.box else .0,join_style=2).exterior.coords[:-1]],t=s.tipo if s in lj else 'banheiro',f=[[r2(x),r2(y)] for x,y in s.g.exterior.coords[:-1]],p=[r2(v) for v in (*s.p.coords[0],*s.p.coords[-1])],n=[round(v,3) for v in s.n],a=s.anc,b=int(s.box),mu=sentido(segs(par),s.g),vi=sentido(segs(vid,.15),s.g) if s not in wc and not s.box else [])
        if s.box: K=s.g.buffer(.11,join_style=2); d['co']=[[*q[2:],*q[:2]] for q in sentido(segs(K.boundary.difference(LineString(s.p).buffer(.2,cap_style=2))),K)]
        if getattr(s,'muro',None): d['in']=[[r2(v) for v in (*m[-2],*m[-1])]+([1] if m[0]=='tela' else [0]) for m in s.muro]
        D['loja'].append(d)
        for n,x,z,y,v in s.pc: D['peca'].append([ids.index(n),r2(x),r2(z),r2(y%(2*math.pi)),k,v])
    # corredor: bancos, vasos, lixeiras, colunas, mapas
    o=[]; esc_=unary_union([boca.buffer(.8)]+[s.livre[0].buffer(.5) for s in todas]+[r.buffer(2.6) for v in ROL.values() for r in v]+[pol(q).buffer(.6) for q in A['quiosque']]+[pol(q) for q in A['jardim']]+([Point(150,176).buffer(3)] if i==0 else []))
    def cor(nome,x,z,yaw,folga=.5):
        w,h,d=PEC[nome][:3]; r=affinity.rotate(box(x-w/2,z-d/2,x+w/2,z+d/2),-math.degrees(yaw)); 
        if not piso.contains(r) or r.buffer(folga).intersects(esc_) or any(r.buffer(folga).intersects(q) for q in o): return 0
        o.append(r); D['peca'].append([ids.index(nome),r2(x),r2(z),r2(yaw%(2*math.pi)),-1,random.randint(0,3)]); return 1
    for q in A['quiosque']: g=pol(q); c=g.centroid; D['peca'].append([ids.index('quiosque'),r2(c.x),r2(c.y),.44,-1,random.randint(0,3)]); o.append(g.buffer(1.))
    for q in A['jardim']: c=pol(q).centroid; D.setdefault('jardim',[]).append([[r2(x),r2(y)] for x,y in q])
    for s in wc: x,z=s.xy(s.LP/2+.55,-.32); D['peca'].append([ids.index('bebedouro'),r2(x),r2(z),r2(math.atan2(-s.n[0],-s.n[1])%(2*math.pi)),-1,0])
    for x,z in A['mesa']:
        if cor('mesa_praca',x,z,random.uniform(-.2,.2),.8):
            for a in random.sample([0,1,2,3],random.randint(2,4)): yw=a*math.pi/2+random.uniform(-.3,.3); xx,zz=x-math.sin(yw)*.68,z-math.cos(yw)*.68; D['peca'].append([ids.index('cadeira_praca'),r2(xx),r2(zz),r2(yw%(2*math.pi)),-1,random.randint(0,3)]); o.append(Point(xx,zz).buffer(.3))
    bordas=linhas(piso.buffer(-.75).boundary)
    for l in bordas: # encostados nas bordas, a cada tantos metros
        u=random.uniform(2,6)
        while u<l.length-1:
            c=l.interpolate(u); e=l.interpolate(min(l.length,u+.3)); t=math.atan2(e.x-c.x,e.y-c.y); n=t+math.pi/2; q=Point(c.x+math.sin(n)*.5,c.y+math.cos(n)*.5); n=n if piso.buffer(-1).contains(q) else n+math.pi
            cor(random.choice(['banco','vaso','lixeira','vaso','banco','lixeira','totem','maquina_venda']) if i<2 else random.choice(['lixeira','vaso','caixote','papelao','maquina_venda']),c.x,c.y,n,.35); u+=random.uniform(5,11) if i<2 else random.uniform(9,17)
    mn,mz,mx,mm=piso.bounds
    if i<2:
        for x in np.arange(mn+4,mx,9.):
            for z in np.arange(mz+4,mm,9.):
                p=Point(x,z)
                if piso.buffer(-3.2).contains(p) and vao.distance(p)>1.2: cor('coluna' if random.random()<.45 else random.choice(['banco','vaso','banco']),x,z,random.choice([0,math.pi/2]),1.1)
    # lâmpadas: [x,z,ângulo,altura,força(0 queimada),cor,região]
    def lamp(g,passo,alt,cor_,reg,viva,mg=.9,jit=.0):
        x0,z0,x1,z1=g.bounds; gi=g.buffer(-mg)
        for x in np.arange(x0+passo*.5,x1,passo):
            for z in np.arange(z0+passo*.5,z1,passo):
                if gi.contains(Point(x,z)): D['lamp'].append([r2(x),r2(z),0,alt,1 if random.random()<viva else 0,cor_,reg])
    alto=unary_union([]) 
    if i==2: lua=Polygon([(150+74*math.cos(a),88+68*math.sin(a)) for a in np.linspace(-math.pi,0,60)]); hall=Polygon([(150+44*math.cos(a),92+32*math.sin(a)) for a in np.linspace(0,2*math.pi,60)]); alto=unary_union([lua,hall]).intersection(anda.buffer(.5)).buffer(.3)
    D['alto']=[[r2(x),r2(y)] for x,y in alto.exterior.coords[:-1]] if i==2 else []
    lamp(piso.difference(alto) if i==2 else piso,4.4 if i<2 else 5.2,4.55 if i<2 else 4.35,0,-1,.72 if i<2 else .5,1.0 if i<2 else .5)
    for k,s in enumerate(todas): lamp(s.g,4.2 if not s.anc else 6.,3.55 if not s.box else 4.35,1 if s.tipo in('móveis','livros e presentes','joias e relógios','perfume','padaria e doces','iluminação','cinema') else 2,k,.62 if s.tipo!='cinema' else .2,.7) if not s.box else (D['lamp'].append([r2(s.g.centroid.x),r2(s.g.centroid.y),0,4.35,1 if random.random()<.55 else 0,1,k]))
    for g in sv: lamp(g,5.,2.95,2,-2,.35,.3)
    SAI['andares'].append(D); REG.append(dict(anda=anda,piso=piso,vao=vao,lojas=todas,sv=SV,fora=fora,alto=alto,D=D,boca=boca,cf=cf))
    print(A['nome'],'peças',len(D['peca']),'lâmpadas',len(D['lamp']),'portas de fundos',len(fundos),'muro',len(D['muro']))
# ---------- lâmpada só onde existe teto por cima: nada solto no vão, na caixa da escada nem abaixo do forro
rl=random.Random(41); ESCB_=unary_union(ESC); FURO=[None,REG[1]['vao'],unary_union([REG[2]['vao'],*ROL[1]])]
for a,r in enumerate(REG):
    D=r['D']; cr=unary_union([r['piso'],r['vao']]).difference(ESCB_); ceu=cr.difference(FURO[a+1]) if a<2 else cr.difference(r['alto']); sv_=unary_union([r['sv'] if hasattr(r['sv'],'area') else unary_union(r['sv'])]).difference(ESCB_).buffer(.02); L=[]; fora_=[0,0]
    for l in D['lamp']:
        x,z,g=l[0],l[1],l[6]
        if g==-1:
            if not ceu.contains(box(x-.7,z-.4,x+.7,z+.4)): fora_[0]+=1; continue
        elif g==-2:
            if not sv_.contains(box(x-.62,z-.1,x+.62,z+.1)): fora_[1]+=1; continue
        elif D['loja'][g]['a']: l[3]=4.15
        L.append(l)
    novas=0
    if a==1:
        x0,z0,x1,z1=r['piso'].bounds; v=r['vao'].buffer(.9)
        for x in np.arange(x0+2.2,x1,4.4):
            for z in np.arange(z0+2.2,z1,4.4):
                if v.contains(Point(x,z)) and ceu.contains(box(x-.8,z-.5,x+.8,z+.5)) and all(abs(l[0]-x)+abs(l[1]-z)>1 for l in L): L.append([r2(x),r2(z),0,4.55,1 if rl.random()<.72 else 0,0,-1]); novas+=1
    D['lamp']=L; tr=0
    if a<2: # coluna que iria até um teto que não existe vira vaso
        nm=list(PEC); 
        for p in D['peca']:
            if nm[p[0]]=='coluna' and not ceu.contains(box(p[1]-.4,p[2]-.4,p[1]+.4,p[2]+.4)): p[0]=nm.index('vaso'); tr+=1
    if a: # nada em cima do buraco da escada de emergência
        for p in D['peca']:
            for e in ESC:
                if e.contains(Point(p[1],p[2])): p[1]=r2(e.bounds[0]-.7); print('saiu da escada',p)
    print(D['nome'],'lâmpadas tiradas do vão',fora_,'novas sobre o vão',novas,'colunas trocadas',tr)
from collections import Counter
print(Counter(list(PEC)[p[0]] for D in SAI['andares'] for p in D['peca']))
print('lojas quase vazias:',[(D['nome'],l['t'],sum(1 for p in D['peca'] if p[4]==k)) for D in SAI['andares'] for k,l in enumerate(D['loja']) if sum(1 for p in D['peca'] if p[4]==k)<3])
# solda: ponta de parede que quase encosta em outra passa a encostar
def solda(S,r=.09):
    P=[(s,k) for s in S for k in(0,2)]; usado=[None]*len(P); n=0
    for i,(s,k) in enumerate(P):
        if usado[i]: continue
        g=[i]+[j for j in range(i+1,len(P)) if not usado[j] and P[j][0] is not s and math.dist(P[j][0][P[j][1]:P[j][1]+2],s[k:k+2])<r]
        if len(g)>1:
            for j in g: usado[j]=1
            for j in g[1:]:
                t,m=P[j]
                if t[m:m+2]!=s[k:k+2]: t[m:m+2]=s[k:k+2]; n+=1
    return n
for D in SAI['andares']: print(D['nome'],'pontas soldadas',sum(solda([l['p']]+l['vi']+l['mu']) for l in D['loja'] if not l['b']),solda(D['muro']+[m for g in D['servico'] for m in g['muro']]+D['escada'],.06))
for D in SAI['andares']: # o que a solda encolheu até sumir
    ok=lambda L: [m for m in L if math.dist(m[:2],m[2:4])>.004]; D['muro']=ok(D['muro']); D['escada']=ok(D['escada'])
    for g in D['servico']: g['muro']=ok(g['muro'])
    for l in D['loja']: l['mu']=ok(l['mu']); l['vi']=ok(l['vi'])
# ponta de parede que ficou solta: fecha com um pedaço até a parede mais próxima
def fecha(D):
    from shapely.strtree import STRtree
    M=D['muro']+[m for g in D['servico'] for m in g['muro']]+D['escada']; T=M+D['saida']+[m for l in D['loja'] for m in l['mu']+l['vi']]; G_=[LineString([m[:2],m[2:4]]) for m in T]; t=STRtree(G_); novo=[]
    for i,m in enumerate(D['muro']+[m for g in D['servico'] for m in g['muro']]+D['escada']):
        for k in(0,2):
            p=Point(m[k:k+2]); viz=[j for j in t.query(p.buffer(.5)) if j!=i]; d=[(G_[j].distance(p),j) for j in viz]
            if not d or min(d)[0]<=.002 or min(d)[0]>(.45 if i<len(D['muro']) else .08): continue
            q=G_[min(d)[1]]; c=min([Point(q.coords[0]),Point(q.coords[-1])],key=p.distance); c=c if p.distance(c)<min(d)[0]+.05 else q.interpolate(q.project(p)); novo.append([*m[k:k+2],r2(c.x),r2(c.y)])
    D['muro']+=novo; return len(novo)
for D in SAI['andares']: print(D['nome'],'pontas fechadas',fecha(D))
# fachada reta na frente de loja curva: a fatia entre as duas também é loja, com piso e forro dela
from shapely.ops import polygonize
for D in SAI['andares']:
    for l in D['loja']:
        if l['b']: continue
        g=Polygon(l['f']).buffer(0); F_=[LineString([m[:2],m[2:4]]) for m in l['vi']+[l['p']]]; q=[k for k in polygonize(unary_union([g.boundary]+F_)) if k.area>.02 and k.difference(g).area>k.area*.5]
        if q: c=unary_union([g]+q).buffer(.07,join_style=2); c=max(c.geoms,key=lambda k:k.area) if hasattr(c,'geoms') else c; l['c']=[[r2(x),r2(y)] for x,y in c.exterior.coords[:-1]]
# móvel que ficou encravado na parede: puxa para fora, ou tira se não houver folga
def desencrava(D):
    from shapely.strtree import STRtree
    nm=list(PEC); M=D['muro']+D['escada']+D['saida']+[m for g in D['servico'] for m in g['muro']]+[m for l in D['loja'] for m in l['mu']+l['vi']]; W=[LineString([m[:2],m[2:4]]) for m in M if math.dist(m[:2],m[2:4])>.004]; tw=STRtree(W)
    def caixa(p,x,z,f):
        w,_,d=PEC[nm[p[0]]][:3]; c,s=math.cos(p[3]),math.sin(p[3]); hx,hz=max(.02,w/2-f),max(.02,d/2-f); return Polygon([(x+a*hx*c+b*hz*s,z-a*hx*s+b*hz*c) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))])
    G_=[caixa(p,p[1],p[2],.03) for p in D['peca']]; tp=STRtree(G_); bate=lambda g: any(W[j].intersects(g) for j in tw.query(g)); fora=[]; mexe=0
    for i,p in enumerate(D['peca']):
        if not bate(G_[i]): continue
        vale=None
        for r in(.04,.08,.12,.18,.25,.35,.5):
            for k in range(16):
                x,z=p[1]+r*math.cos(k*math.pi/8),p[2]+r*math.sin(k*math.pi/8); g=caixa(p,x,z,.03)
                if any(W[j].intersects(LineString([(p[1],p[2]),(x,z)])) for j in tw.query(g)) or bate(g): continue
                if any(j!=i and G_[j].intersection(g).area>G_[j].intersection(G_[i]).area+.01 for j in tp.query(g)): continue
                vale=(x,z,g); break
            if vale: break
        if vale: p[1],p[2]=r2(vale[0]),r2(vale[1]); G_[i]=vale[2]; mexe+=1
        else: fora.append(i)
    D['peca']=[p for i,p in enumerate(D['peca']) if i not in set(fora)]; return mexe,len(fora)
for D in SAI['andares']: print(D['nome'],'móveis desencravados e tirados',desencrava(D))
import pickle; pickle.dump(dict(REG=[{k:v for k,v in r.items() if k not in('lojas','D')}|dict(lojas=[(s.g,s.p,s.box,s.cut,s.f,getattr(s,'muro',[])) for s in r['lojas']]) for r in REG],SAI=SAI),open('/tmp/reg.pkl','wb'))
json.dump(SAI,open(AQ+'/../dados/mundo.json','w'),ensure_ascii=False,separators=(',',':')); print(os.path.getsize(AQ+'/../dados/mundo.json')//1024,'KB')
