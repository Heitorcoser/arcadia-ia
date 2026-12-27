"""FNIF · as coisas: gerador, picape, pedras, tocos, rádio, lampião... mesma argila dos bichos."""
import numpy as np, sys, math
from escultura import Bicho, ruido, rot
from bichos import casca, pele, pano
A = np.array; rng = np.random.default_rng(7)
liso = lambda V: .0015*ruido(V,(20,20,20),3,2)
amassa = lambda V: .006*ruido(V,(3,3,3),3,2)+.0015*ruido(V,(30,30,30),4,2)
def novo(n): b = Bicho(n); b.junta('raiz', None, (0,0,0)); return b
def cores(b):
    b.cor('verm', (.24,.03,.018), .5, liso); b.cor('preto', (.018,.018,.018), .55, liso); b.cor('cinza', (.17,.17,.165), .45, liso); b.cor('ferrugem', (.15,.06,.025), .95, amassa); b.cor('claro', (.5,.47,.38), .6, liso); b.cor('latao', (.42,.29,.09), .3, liso); b.cor('verde', (.055,.08,.05), .5, liso); b.cor('amarelo', (.5,.3,.035), .5, liso); b.cor('madeira', (.2,.115,.06), .8, liso); b.cor('vidro', (.03,.04,.045), .1); b.cor('azul', (.05,.1,.14), .45, amassa); b.cor('pedra', (.17,.17,.16), .95); b.cor('casca', (.1,.078,.06), .95, casca); b.cor('cerne', (.27,.18,.1), .9); b.cor('couro', (.07,.04,.022), .6, pele); b.cor('esmalte', (.42,.42,.38), .3, liso); b.cor('pano', (.13,.12,.075), .95, pano); b.cor('borracha',(.014,.014,.014),.9,liso)
def gerador():
    b = novo('gerador'); cores(b); ca = b.caixa
    for x in (-.42,.42):
        for z in (-.26,.26): b.cap((x,.06,z),(x,.66,z),.018,.018,'raiz','preto',.012)
        b.cap((x,.66,-.26),(x,.66,.26),.018,.018,'raiz','preto',.012); b.cap((x,.07,-.26),(x,.07,.26),.018,.018,'raiz','preto',.012)
    for z in (-.26,.26): b.cap((-.42,.07,z),(.42,.07,z),.018,.018,'raiz','preto',.012); b.cap((-.42,.66,z),(.42,.66,z),.018,.018,'raiz','preto',.012)
    ca((0,.56,0),(.33,.085,.21),'raiz','verm',r=.05,k=.01); b.cap((.1,.63,0),(.1,.69,0),.045,.045,'raiz','preto',.006); b.cap((.1,.68,0),(.1,.7,0),.055,.05,'raiz','preto',.004)
    ca((-.2,.27,0),(.13,.13,.13),'raiz','cinza',r=.03,k=.02)
    for i in range(6): ca((-.2,.2+i*.035,0),(.15,.007,.15),'raiz','cinza',r=.004,k=.004)
    b.cil((-.2,.27,.1),(-.2,.27,.222),.115,'raiz','preto',.02) # partida de corda
    for i in range(8): a = i*math.pi/4; b.cap((-.2+.05*math.cos(a),.27+.05*math.sin(a),.225),(-.2+.09*math.cos(a),.27+.09*math.sin(a),.222),.008,.008,'raiz','cinza',.003)
    ca((-.2,.4,.23),(.045,.012,.014),'raiz','preto',r=.01,k=.004)
    b.cil((-.06,.26,0),(.34,.26,0),.13,'raiz','cinza',.02); b.cil((.33,.26,0),(.37,.26,0),.1,'raiz','preto',.012)
    ca((.12,.38,.2),(.17,.075,.035),'raiz','preto',r=.012,k=.006); ca((.03,.385,.235),(.03,.03,.006),'raiz','claro',r=.006,k=.003); ca((.14,.385,.235),(.03,.03,.006),'raiz','amarelo',r=.006,k=.003); b.cap((.24,.385,.23),(.24,.385,.25),.016,.016,'raiz','verm',.003)
    b.cil((-.36,.4,-.17),(-.36,.4,.12),.055,'raiz','ferrugem',.015)
    b.esculpe(.0068,9000,macio=.012)
def picape():
    b = novo('picape'); cores(b); ca = b.caixa
    ca((0,.82,1.35),(.82,.2,.75),'raiz','azul',r=.1,k=.06); ca((0,.72,0),(.86,.3,.8),'raiz','azul',r=.08,k=.05); ca((0,1.28,-.02),(.72,.34,.56),'raiz','azul',r=.14,k=.08)
    ca((0,1.32,.5),(.6,.2,.12),'raiz','vidro',R=rot(-.5,0,0),r=.03,k=.01,op=1); ca((0,1.32,-.57),(.52,.16,.1),'raiz','vidro',r=.03,k=.01,op=1)
    for l in (1,-1): ca((l*.74,1.32,.0),(.09,.18,.36),'raiz','vidro',r=.04,k=.01,op=1); ca((l*.855,.9,-.24),(.012,.012,.06),'raiz','cinza',r=.006,k=.003)
    ca((0,1.2,0),(.6,.36,.44),'raiz','preto',r=.05,k=.01,op=1)
    ca((0,.78,-1.6),(.86,.26,.85),'raiz','azul',r=.05,k=.04); ca((0,1.0,-1.6),(.77,.28,.76),'raiz','ferrugem',r=.03,k=.02,op=1)
    ca((0,.72,2.1),(.7,.15,.05),'raiz','preto',r=.02,k=.02,op=1)
    for i in range(6): ca((0,.6+i*.05,2.07),(.66,.009,.02),'raiz','cinza',r=.006,k=.003)
    for l in (1,-1):
        b.elip((l*.55,.73,2.1),(.12,.12,.05),'raiz','claro',k=.006); b.cap((l*.55,.73,2.06),(l*.55,.73,2.12),.135,.13,'raiz','cinza',.004)
        for z in (1.35,-1.55): b.elip((l*.84,.46,z),(.2,.46,.46),'raiz','preto',k=.03,op=1)
    b.agora = 'rodas'
    for l in (1,-1):
        for z,y,r in ((1.35,.33,.36),(-1.55,.3 if l>0 else .24,.36 if l>0 else .27)): b.cil((l*.7,y,z),(l*.9,y,z),r,'raiz','borracha',.05); b.cil((l*.86,y,z),(l*.95,y,z),r*.62,'raiz','borracha',.01,.01,1); b.cil((l*.76,y,z),(l*.875,y,z),r*.6,'raiz','ferrugem',.02); b.cil((l*.8,y,z),(l*.9,y,z),r*.22,'raiz','cinza',.02)
    b.agora = 'corpo'
    for l in (1,-1): b.elip((l*.78,.98,1.36),(.13,.08,.5),'raiz','azul',k=.08); b.elip((l*.82,1.0,-1.55),(.08,.07,.5),'raiz','azul',k=.05)
    ca((0,.48,2.2),(.88,.07,.05),'raiz','cinza',R=rot(0,0,.05),r=.03,k=.01); ca((0,.48,-2.48),(.84,.07,.04),'raiz','ferrugem',r=.03,k=.01)
    def ferr(V,N,C,W,m):
        k = np.clip(ruido(V,(2.2,3,2.2),5,4)*2.2+.55*(1-V[:,1])+.15,0,1)[:,None]; C[:,:3] = C[:,:3]*(1-k)+np.array([.11,.042,.018])*k; u = np.clip(N[:,1]*1.8-.6+ruido(V,(5,5,5),6,3)*1.3,0,1)[:,None]*.85; C[:,:3] = C[:,:3]*(1-u)+np.array([.05,.062,.02])*u; C[:,3] = np.maximum(C[:,3],np.maximum(k,u)[:,0]*.95); return C
    b.esculpe(.0235,13000,{'rodas':(.0235,2500,.03)},pinta=ferr,macio=.03)
def pedra(n, s, r):
    b = novo(n); b.cor('pedra',(.165,.16,.15),.95,lambda V: .09*ruido(V,(1.6,2.2,1.6),s,5)-.03*np.abs(ruido(V,(5,5,5),s+3,3))); g = np.random.default_rng(s)
    for i in range(6): b.caixa(g.uniform(-.4,.4,3)*A(r)+A([0,r[1]*.45,0]),A(r)*g.uniform(.45,.75,3),'raiz','pedra',R=rot(*g.uniform(-.5,.5,3)),r=.12,k=.16)
    def p(V,N,C,W,m): k = np.clip(N[:,1]*1.6-.5+ruido(V,(3,3,3),s,4)*1.5,0,1)[:,None]*.9; C[:,:3] = C[:,:3]*(1-k)+np.array([.045,.06,.018])*k; return C
    b.esculpe(.035,2200,pinta=p,macio=.1)
def toco():
    b = novo('toco'); cores(b); b.cap((0,.0,0),(0,.62,0),.36,.3,'raiz','casca',.05); b.caixa((.05,.83,0),(.6,.2,.6),'raiz','cerne',R=rot(.12,0,.2),r=.02,k=.01,op=1)
    for i in range(7): a = i*.9+.2; b.tubo([(.2*math.cos(a),.25,.2*math.sin(a)),(.5*math.cos(a),.06,.5*math.sin(a)),(.95*math.cos(a+.2),-.08,.95*math.sin(a+.2))],[.13,.1,.03],'raiz','casca',.1)
    for i in range(5): a = 2.6+i*.22; b.cap((.24*math.cos(a),.5,.24*math.sin(a)),(.25*math.cos(a),.8+rng.random()*.3,.25*math.sin(a)),.06,.008,'raiz','cerne' if i%2 else 'casca',.04)
    def p(V,N,C,W,m): k = np.clip(N[:,1]*1.2-.3+ruido(V,(4,4,4),2,4)*1.4,0,1)[:,None]*np.where(V[:,1]<.5,.9,.2)[:,None]; C[:,:3] = C[:,:3]*(1-k)+np.array([.04,.058,.016])*k; return C
    b.esculpe(.02,3200,pinta=p)
def tronco():
    b = novo('tronco'); cores(b); b.tubo([(-3.2,.42,0),(-1,.36,.12),(1.2,.34,.05),(3.4,.3,-.1)],[.36,.33,.3,.24],'raiz','casca',.05); b.elip((-3.5,.42,0),(.3,.25,.25),'raiz','cerne',k=.05,op=1)
    for x in (-1.6,-.2,.9,2.2): a = rng.uniform(.3,2.6); b.cap((x,.4,0),(x+.15,.4+.6*math.sin(a),.65*math.cos(a)),.075,.03,'raiz','casca',.06)
    for i in range(9): x = rng.uniform(-3,3); b.elip((x,.5+rng.uniform(-.1,.12),.3),(.12,.025,.1),'raiz','cerne',R=rot(0,rng.uniform(-.4,.4),0),k=.02)
    def p(V,N,C,W,m): k = np.clip(N[:,1]*1.5-.35+ruido(V,(2.5,2.5,2.5),2,4)*1.5,0,1)[:,None]*.95; C[:,:3] = C[:,:3]*(1-k)+np.array([.045,.065,.018])*k; return C
    b.esculpe(.026,4200,pinta=p)
def radio():
    b = novo('radio'); cores(b); ca = b.caixa
    ca((0,.085,0),(.21,.08,.13),'raiz','preto',r=.012,k=.006); ca((0,.085,.128),(.2,.07,.006),'raiz','cinza',r=.006,k=.004); ca((-.1,.1,.134),(.07,.034,.006),'raiz','claro',r=.004,k=.002)
    for i in range(7): ca((.1,.13-i*.0115,.134),(.075,.0028,.005),'raiz','preto',r=.002,k=.002)
    for x,r in ((-.155,.015),(-.1,.022),(-.03,.015)): b.cap((x,.04,.13),(x,.04,.158),r,r*.92,'raiz','preto',.003)
    b.tubo([(.21,.05,.08),(.27,.02,.13),(.25,.012,.2),(.3,.012,.24)],[.006,.006,.006,.006],'raiz','borracha',.003); ca((.335,.028,.25),(.033,.022,.05),'raiz','preto',R=rot(0,.5,0),r=.014,k=.004); ca((.337,.05,.255),(.022,.004,.03),'raiz','cinza',R=rot(0,.5,0),r=.003,k=.002)
    b.esculpe(.0042,4500,macio=.006)
def lampiao():
    b = novo('lampiao'); cores(b); b.cil((0,.0,0),(0,.07,0),.085,'raiz','verde',.018); b.cil((0,.065,0),(0,.1,0),.052,'raiz','latao',.008); b.cil((0,.295,0),(0,.315,0),.08,'raiz','verde',.008); b.cil((0,.31,0),(0,.35,0),.05,'raiz','verde',.015); b.cil((0,.345,0),(0,.365,0),.058,'raiz','verde',.008)
    for i in range(4): a = i*math.pi/2+.4; b.cap((.066*math.cos(a),.09,.066*math.sin(a)),(.066*math.cos(a),.31,.066*math.sin(a)),.0042,.0042,'raiz','latao',.004)
    b.tubo([(-.075,.3,0),(-.09,.4,0),(0,.47,0),(.09,.4,0),(.075,.3,0)],[.0042]*5,'raiz','cinza',.004); b.esculpe(.0036,3000,macio=.006)
def botas():
    b = novo('botas'); b.cor('couro',(.06,.034,.018),.55,lambda V: .003*ruido(V,(25,25,25),3,3)); b.cor('preto',(.015,.015,.015),.8)
    for x,r,z in ((-.08,.12,0),(.09,-.2,.03)):
        R = rot(0,r,0); q = lambda v: A([x,0,z])+R@A(v); b.tubo([q((0,.32,-.04)),q((.0,.2,-.035)),q((0,.08,-.03))],[.055,.05,.05],'raiz','couro',.02); b.elip(q((0,.34,-.04)),(.045,.06,.045),'raiz','preto',k=.01,op=1); b.tubo([q((0,.07,-.03)),q((0,.055,.07)),q((0,.045,.14))],[.05,.045,.04],'raiz','couro',.02); b.caixa(q((0,.012,.05)),(.048,.013,.14),'raiz','preto',R=R,r=.012,k=.004)
    b.esculpe(.005,2600,macio=.008)
def chaleira():
    b = novo('chaleira'); cores(b); b.elip((0,.09,0),(.1,.085,.1),'raiz','esmalte',k=.01); b.caixa((0,.0,0),(.2,.02,.2),'raiz','esmalte',r=.01,k=.004,op=1); b.elip((0,.165,0),(.055,.018,.055),'raiz','esmalte',k=.006); b.elip((0,.19,0),(.012,.012,.012),'raiz','preto',k=.004); b.tubo([(.08,.08,0),(.14,.12,0),(.165,.165,0)],[.022,.014,.011],'raiz','esmalte',.012); b.tubo([(-.075,.15,0),(-.06,.235,0),(.05,.24,0),(.075,.15,0)],[.005,.008,.008,.005],'raiz','preto',.004)
    def p(V,N,C,W,m): k = np.clip(ruido(V,(14,14,14),3,3)*3-1.1,0,1)[:,None]; C[:,:3] = C[:,:3]*(1-k)+np.array([.03,.025,.02])*k; return C
    b.esculpe(.005,2400,pinta=p,macio=.006)
def caneca():
    b = novo('caneca'); cores(b); b.cil((0,0,0),(0,.088,0),.042,'raiz','esmalte',.005); b.cil((0,.012,0),(0,.12,0),.0375,'raiz','preto',.004,.002,1); b.tubo([(.038,.07,0),(.068,.065,0),(.068,.03,0),(.038,.022,0)],[.005]*4,'raiz','esmalte',.004); b.esculpe(.0026,1500,macio=.004)
def goniometro(): # mesa de mira para achar fogo, centro de toda torre de vigia
    b = novo('goniometro'); cores(b); b.cil((0,0,0),(0,.03,0),.2,'raiz','preto',.012); b.cap((0,.05,0),(0,.86,0),.045,.04,'raiz','verde',.03); b.cil((0,.9,0),(0,.935,0),.35,'raiz','madeira',.01)
    b.cil((0,.86,0),(0,.9,0),.13,'raiz','verde',.015)
    n = 40
    for i in range(n): a,c = i*2*math.pi/n,(i+1)*2*math.pi/n; b.cap((.335*math.cos(a),.945,.335*math.sin(a)),(.335*math.cos(c),.945,.335*math.sin(c)),.0125,.0125,'raiz','latao',.003)
    b.caixa((0,.965,0),(.33,.004,.012),'raiz','latao',R=rot(0,.6,0),r=.003,k=.003)
    for s in (1,-1): v = rot(0,.6,0)@A([s*.31,0,0]); b.caixa(v+A([0,1.03,0]),(.006,.07,.02),'raiz','latao',R=rot(0,.6,0),r=.003,k=.004); b.caixa(v+A([0,1.045,0]),(.02,.04,.0035),'raiz','latao',R=rot(0,.6,0),r=.001,k=.001,op=1)
    b.esculpe(.0065,6000,macio=.008)
def barraca():
    b = novo('barraca'); cores(b); q = [(-1.0,0,-.95),(1.0,0,-.95),(1.0,0,.95),(-1.0,0,.95)]
    b.cor('lona',(.2,.105,.035),.95,lambda V: .03*ruido(V,(2,2,2),3,3)-.02*np.abs(ruido(V,(4,1.5,4),5,2)))
    for l in (1,-1): b.caixa((l*.47,.47,0),(.018,.66,1.15),'raiz','lona',R=rot(0,0,l*.72),r=.015,k=.03)
    b.elip((.62,.72,.5),(.3,.12,.42),'raiz','lona',R=rot(0,.5,-.7),k=.05,op=1); b.cap((0,0,1.12),(0,1.02,1.12),.02,.018,'raiz','madeira',.01); b.cap((0,0,-1.12),(.04,.8,-1.12),.02,.018,'raiz','madeira',.01)
    b.esculpe(.02,3800,macio=.03)
if __name__ == '__main__':
    T = dict(gerador=gerador,picape=picape,pedra1=lambda: pedra('pedra1',3,(1.1,.9,.9)),pedra2=lambda: pedra('pedra2',8,(.7,1.3,.75)),toco=toco,tronco=tronco,radio=radio,lampiao=lampiao,botas=botas,chaleira=chaleira,caneca=caneca,goniometro=goniometro,barraca=barraca)
    for n in (sys.argv[1:] or T): T[n]()
