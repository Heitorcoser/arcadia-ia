"""Último a Sair · quem se mexe: sobreviventes, o Tateante e o Sacola. Esculpidos com o mesmo barro do Noite em Claro.
python3 vivos.py [nome...] esculpe; sem nome, todos; junta em ../dados/vivos.bin"""
import sys, os, json, struct, gzip, math, numpy as np
NC=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../../noite-em-claro/estudio'); AQ=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,NC)
import oficina; C=json.load(open(AQ+'/../dados/camadas.json')); oficina.IDX.clear(); oficina.IDX.update({n:i for i,n in enumerate(C['nomes'])}); oficina.IDX.update(cabelo=C['nomes'].index('tecido'),florzinha=C['nomes'].index('tecido'),colcha=C['nomes'].index('trico'),papeis=10); oficina.MET[:]=C['metros']
ARGS=sys.argv[1:]; sys.argv=[NC+'/gente.py']; __file__0=__file__
src=open(NC+'/gente.py').read().split("if __name__ == '__main__':")[0]; g_={'__name__':'gente','__file__':NC+'/gente.py'}; exec(compile(src,NC+'/gente.py','exec'),g_); globals().update({k:v for k,v in g_.items() if not k.startswith('__')}); B.clear(); os.makedirs('/tmp/gente',exist_ok=True)
A8=8 # marca: cor de quem joga
class Gente(Boneco):
    tinta=()
def cabeca(b,PEL,corado=.1,barba=0,labio='#a85a4a',olheira=.4,iris='#3a2416',**k):
    p=b.parte('pele',PEL,.6,.0036,3000,'rosto',pinta=pele_(b,PEL,corado,barba,'#4d443e',labio,olheira)); rosto(b,p,**k); b.olhos(iris,PEL,olheira=olheira); return p
def corpo(b,PEL,cor,calc,sap,larg=1.,busto=0,manga=1.05,gola=1):
    J=b.J; q=b.q; t=b.parte('pele',PEL,.5,.006,1500,macio=.05); pesco(t,b,.048); [(braco(t,b,n,(.046,.036,.036,.026)),mao(t,b,n,1.05)) for n in 'ED']
    s=camisa(b,'tecido',cor,larg,manga,gola,busto,tris=3000,solta=.015); s.tint=1; c=calca(b,'tecido',calc,1.0,1.02,tris=2000); sapato(b,sap); return s
def mochila(b,cor='#4a4238'):
    J=b.J; q=b.q; y=J['peito'][1]; m=b.parte('tecido',cor,.4,.006,900,'peito',desl=ruga(.004)); m.caixa((0,y+.02*q,-.17*q),(.13*q,.17*q,.06*q),.05*q,.03); m.caixa((0,y-.05*q,-.235*q),(.09*q,.08*q,.03*q),.03*q,.03)
    for x in(1,-1): m.tubo([v3(x*.09,y+.17,-.1)*[q,1,q],v3(x*.098,y+.185*q,.0),v3(x*.1,y+.08*q,.112*q),v3(x*.115,y-.08*q,.07*q),v3(x*.12,y-.1*q,-.1*q)],[.017*q]*5,.01)
@quem
def ana(): # rabo de cavalo, moletom
    b=Gente('ana',1.67,.172,(.262,.232),1.,1.,.012); PEL='#b57a55'; p=cabeca(b,PEL,.14,labio='#a5504a',bochecha=1.08,queixo=.86,nariz=.85,narizL=.6,labio_=1) if 0 else cabeca(b,PEL,.14,labio='#a5504a',queixo=.86,nariz=.85,narizL=.6); c,e=b.c,b.cab; sobr(b,p,'#1c1310',.0044,.006,0,.026,n=6)
    h=b.parte('cabelo','#1f1512',.7,.0036,2400,'cabeca',veio=1,desl=fio(b,.0016,140)); h.elip(c+e*v3(0,.04,-.018),(.108*e,.11*e,.113*e),.03); h.elip(c+e*v3(0,-.03,.1),(.09*e,.105*e,.088*e),.02,1); h.elip(c+e*v3(0,-.11,-.02),(.12*e,.055*e,.12*e),.02,1); h.tubo([c+e*v3(0,.075,-.11),c+e*v3(0,.07,-.17),c+e*v3(.006,-.02,-.2),c+e*v3(.01,-.13,-.185),c+e*v3(.006,-.2,-.165)],[.03*e,.04*e,.042*e,.032*e,.008*e],.02)
    corpo(b,PEL,'#ffffff','#3d4658','#d8d2c4',.95,.75); mochila(b); return b
@quem
def beto(): # barba, gorro
    b=Gente('beto',1.78,.2,(.275,.245),1.,1.03,.004); PEL='#c9946c'; p=cabeca(b,PEL,.12,.95,olheira=.45,queixo=1.05,nariz=1.1); c,e=b.c,b.cab; sobr(b,p,'#241a14',.006,.004,.002,.028,n=10)
    q=b.parte('cabelo','#2c211a',.4,.0032,1500,'rosto',desl=lambda V,N:.0035*ruido(V,(90,90,90),3,2)); [q.elip(c+e*v3(math.sin(a)*.082,-.078-.012*math.cos(a),.03+math.cos(a)*.066),(.024*e,.03*e,.022*e),.02) for a in np.linspace(-1.5,1.5,11)]; q.elip(c+e*v3(0,-.049,.115),(.032*e,.012*e,.03*e),.008,1); F=lambda x,y:b.frente(p,c[0]+e*x,c[1]+e*y); q.tubo([F(-.036,-.04),F(-.018,-.031),F(0,-.03),F(.018,-.031),F(.036,-.04)],[.006*e]*5,.006)
    k=b.parte('trico','#5b2f2a',.2,.0036,1500,'cabeca',desl=lambda V,N:.0014*np.sin(np.arctan2(V[:,0]-c[0],V[:,2]-c[2])*44)); k.elip(c+e*v3(0,.05,-.014),(.117*e,.115*e,.121*e),.02); k.caixa(c+e*v3(0,-.045,0),(.2*e,.075*e,.2*e),.005,.008,1,R=rot(-.1)); k.tubo([c+e*v3(math.sin(a)*.112,.036+.008*math.cos(a),math.cos(a)*.114-.012) for a in np.linspace(0,2*math.pi,19)],[.015*e]*19,.01)
    corpo(b,PEL,'#ffffff','#4a4036','#3a2c22',1.08); mochila(b,'#33433a'); return b
@quem
def caua(): # cabelo crespo, camiseta
    b=Gente('caua',1.72,.182,(.27,.24),1.,1.,.01); PEL='#6d4630'; p=cabeca(b,PEL,.06,0,labio='#6e3a34',iris='#1d120c',queixo=.98,nariz=1.15,narizL=.5,labio_=1) if 0 else cabeca(b,PEL,.06,0,labio='#6e3a34',iris='#1d120c',queixo=.98,nariz=1.15,narizL=.5); c,e=b.c,b.cab; sobr(b,p,'#120c0a',.005,.005,0,.026,n=0)
    h=b.parte('cabelo','#17100d',.3,.0038,2400,'cabeca',desl=lambda V,N:.007*ruido(V,(55,55,55),3,2)); h.elip(c+e*v3(0,.062,-.02),(.122*e,.112*e,.122*e),.03); h.elip(c+e*v3(0,-.036,.098),(.092*e,.112*e,.09*e),.02,1); [h.elip(c+e*v3(x*.118,-.02,.0),(.03*e,.04*e,.03*e),.01,1) for x in(1,-1)]; h.elip(c+e*v3(0,-.1,-.03),(.125*e,.05*e,.13*e),.02,1)
    corpo(b,PEL,'#ffffff','#2f3f5e','#e0ddd6',1.,manga=.62); mochila(b,'#5a4a2c'); return b
@quem
def dora(): # cabelo curto grisalho, óculos
    b=Gente('dora',1.62,.168,(.255,.228),1.,1.01,.01); PEL='#dbb08e'; p=cabeca(b,PEL,.2,0,labio='#b8685c',olheira=.55,queixo=.9,nariz=.95); c,e=b.c,b.cab; sobr(b,p,'#6d625a',.004,.005,0,.026,n=4)
    h=b.parte('cabelo','#a59a90',.5,.0036,2400,'cabeca',veio=1,desl=fio(b,.002,120)); h.elip(c+e*v3(0,.04,-.022),(.114*e,.116*e,.118*e),.03); h.elip(c+e*v3(0,-.04,.105),(.088*e,.106*e,.09*e),.02,1); [h.tubo([c+e*v3(x*.03,.13,.05),c+e*v3(x*.085,.1,.075),c+e*v3(x*.112,.02,.04),c+e*v3(x*.108,-.05,.01)],[.014*e,.02*e,.02*e,.008*e],.02) for x in(1,-1)]; h.elip(c+e*v3(0,-.12,-.02),(.12*e,.05*e,.12*e),.02,1)
    def oc(q):
        q.mat('metal','#2a2422',1.2)
        for x in(1,-1): m=c+e*v3(x*.042,.008,.123); q.tubo([m+e*v3(math.cos(a)*.03,math.sin(a)*.024,-abs(math.cos(a))*.004*0) for a in np.linspace(0,2*math.pi,17)],.0021*e,5,2); q.tubo([c+e*v3(x*.072,.012,.121),c+e*v3(x*.1,.012,.07),c+e*v3(x*.108,.006,-.02)],.002*e,4,2)
        q.tubo([c+e*v3(-.012,.012,.127),c+e*v3(.012,.012,.127)],.002*e,4,1)
    b.det_('cabeca',oc); corpo(b,PEL,'#ffffff','#4b3b45','#8a7a68',1.02,.9); mochila(b,'#4c3844'); return b
@quem
def tateante(): # sem olhos, orelhas fundas, dedos que tateiam
    b=Gente('tateante',2.34,.158,(.415,.43),1.05,1.02,.12); J=b.J; q=b.q; c,e=b.c,b.cab; PEL='#84766a'
    veia=lambda V: np.exp(-(ruido(V,(9,14,9),21,3)/.045)**2)
    def pinta(V,N,C):
        k=C*(1-.42*veia(V)[:,None]*np.array([.35,1,.95])); m=st(.15,.75,ruido(V,(4,4,4),33,3)); k=k*(1-m[:,None]*np.array([.18,.30,.34])); s_=st(J['maoE'][1]+.12,J['maoE'][1]-.16,V[:,1])*(abs(V[:,0])>.2*q); k=k*(1-s_[:,None]*np.array([.62,.72,.74])); f=st(.22,.02,V[:,1]); return k*(1-f[:,None]*np.array([.55,.62,.64]))
    p=b.parte('pele',PEL,1.25,.0044,3400,'rosto',macio=.05,desl=lambda V,N:-.0035*np.exp(-(ruido(V,(24,38,24),4,2)/.12)**2),pinta=lambda V,N,C:pinta(V,N,C)*np.where(((abs(V[:,0]-c[0])<.052*e)&(abs(V[:,1]-c[1]+.064*e+.10*((V[:,0]-c[0])/e)**2*18*.1)<.011*e)&(V[:,2]>c[2]+.03*e))[:,None],np.array([.22,.10,.10]),1))
    P=lambda x,y,z:c+e*v3(x,y,z); r=lambda *a:[e*t for t in a]
    p.elip(P(0,.05,-.02),r(.092,.135,.118),.04); p.elip(P(0,-.06,.03),r(.062,.085,.07),.05); p.elip(P(0,-.122,.046),r(.034,.034,.034),.03)
    for x in(1,-1): p.elip(P(x*.043,.012,.098),r(.034,.03,.03),.035,1); p.elip(P(x*.043,.01,.074),r(.026,.022,.018),.02); p.cap(P(x*.018,.062,.092),P(x*.066,.04,.07),.013*e,.011*e,.03); p.elip(P(x*.05,-.026,.07),r(.026,.014,.03),.03); p.elip(P(x*.0085,-.03,.105),r(.0042,.015,.012),.005,1); p.elip(P(x*.098,.0,-.02),r(.016,.06,.03),.02); p.elip(P(x*.118,.0,-.012),r(.03,.042,.017),.012,1)
    p.cap(P(0,.02,.09),P(0,-.026,.103),.011*e,.012*e,.02); X=np.linspace(-1,1,13); p.tubo([P(t*.056,-.064-.018*t*t+.004,.098-.045*t*t) for t in X],[.0045*e]*13,.012); p.tubo([P(t*.056,-.064-.018*t*t,.094-.045*t*t) for t in X],[.0052*e]*13,.004,1)
    p.cap(P(0,-.07,-.02),J['pescoco']+v3(0,-.03,0),.036*e,.05*q,.04); [p.cap(P(x*.05,-.06,-.01),J['pescoco']+v3(x*.022,-.0,.035),.009,.012,.02) for x in(1,-1)]
    t=b.parte('pele',PEL,1.,.0072,6200,macio=.06,desl=lambda V,N:-.004*np.exp(-(ruido(V,(12,20,12),8,2)/.13)**2),pinta=pinta); y=J['peito'][1]; yq=J['quadril'][1]
    t.elip((0,y+.05,-.012),(.158,.2,.112),.06); t.elip((0,(y+yq)/2+.02,-.005),(.098,.17,.078),.08); t.elip((0,yq,0),(.125,.085,.085),.05); [t.elip((x*.085,yq+.045,.03),(.022,.06,.03),.03) for x in(1,-1)]
    for i in range(6): # costelas
        yy=y+.17-i*.052; L=.148-.012*abs(i-1.5); [t.tubo([v3(x*math.sin(a)*L,yy-.03*a,math.cos(a)*(.112-.004*i)-.01) for a in np.linspace(.12,2.5,9)],[.0085]*9,.012) for x in(1,-1)]
    [t.elip((0,yq+.06+i*.062,-.092-.02*math.sin(i/9*math.pi)),(.016,.022,.022),.02) for i in range(11)]; t.cap(J['pescoco']-v3(0,.06,0),J['pescoco']+v3(0,.04,0),.055,.045,.05)
    for n,x in(('E',1),('D',-1)):
        t.cap(J['pescoco']-v3(-x*.03,.05,-.0),J['braco'+n],.034,.05,.05); t.elip(J['braco'+n],(.052,.052,.05),.04); t.cap(v3(x*.02,y+.2,.075),J['braco'+n]+v3(0,.012,.03),.012,.014,.02); A_,M=J['ant'+n],J['mao'+n]; t.tubo([J['braco'+n],J['braco'+n]*.5+A_*.5,A_,A_*.6+M*.4,M],[.044,.04,.036,.034,.024],.03); t.elip(A_+v3(0,0,-.012),(.03,.036,.034),.02)
        K,F=J['canela'+n],J['pe'+n]; t.tubo([J['coxa'+n],J['coxa'+n]*.5+K*.5,K,K*.6+F*.4,F],[.066,.06,.045,.044,.028],.035); t.elip(K+v3(0,.01,.02),(.036,.05,.034),.02)
    b_mao=b.parte('pele',PEL,1.2,.0046,3000,macio=.03,pinta=pinta)
    for n,x in(('E',1),('D',-1)):
        w=J['mao'+n]; d=uni(w-J['ant'+n]); lado=uni(np.cross(d,v3(0,0,1)))*x; fr=uni(np.cross(lado*x,d)); b_mao.elip(w+d*.055,(.02,.075,.042),.03,R=np.stack([lado,d,fr],1))
        for i in range(4): z=.034-.0225*i; L=(.105,.125,.12,.095)[i]; a=w+d*.11+fr*z; c1=a+d*L-lado*.004+fr*z*.25; c2=c1+d*L*.8-lado*.022; c3=c2+d*L*.45-lado*.03; b_mao.tubo([a,c1,c2,c3],[.0125,.0092,.0078,.0088],.008); b_mao.elip(c1,(.0125,)*3,.01); b_mao.elip(c2,(.0105,)*3,.01); b_mao.elip(c3,(.0125,.0145,.0125),.008)
        a=w+d*.03+fr*.036; b_mao.tubo([a,a+d*.07+fr*.045,a+d*.15+fr*.062-lado*.018],[.014,.01,.0095],.012)
    pp=b.parte('pele',PEL,1.,.006,1400,macio=.03,pinta=pinta)
    for n,x in(('E',1),('D',-1)):
        t_=J['pe'+n]; pp.tubo([t_,t_+v3(0,-.07,-.03)],[.03,.032],.02); pp.tubo([t_+v3(0,-.075,-.03),t_+v3(x*.004,-.085,.13)],[.03,.024],.03); [pp.tubo([t_+v3(x*(-.024+.016*i),-.09,.13),t_+v3(x*(-.034+.022*i),-.098,.21-.012*abs(i-1.4))],[.013,.009],.008) for i in range(4)]
    return b
@quem
def sacola(): # o que segue de longe: casaco comprido e sacola de papel na cabeça
    b=Gente('sacola',2.02,.19,(.31,.285),1.03,1.2,.02); J=b.J; q=b.q; c,e=b.c,b.cab; yq=J['quadril'][1]; y=J['peito'][1]
    s=b.parte('papel','#c29a68',.5,.0044,2600,'cabeca',desl=lambda V,N:.007*ruido(V,(9,7,9),5,3)-.004*np.exp(-(ruido(V,(14,9,14),6,2)/.08)**2),pinta=lambda V,N,C:C*(1-.25*st(.3,.7,ruido(V,(6,6,6),9,3))[:,None]*np.array([.7,.9,1])))
    s.caixa(c+e*v3(0,.035,-.005),(.118*e,.175*e,.098*e),.012*e,.01); 
    for x,h_ in((.043,.0),(-.04,-.008)): s.elip(c+e*v3(x,.018+h_,.1),(.0215*e,.017*e,.03*e),.006,1)
    f=b.parte('liso','#070606',.1,.006,500,'cabeca'); f.caixa(c+e*v3(0,.02,-.0),(.108*e,.14*e,.088*e),.01*e,.01)
    b.det_('cabeca',lambda k:[(k.mat('liso','#fff1d0',.1,brilho=.9,grupo=6),k.bola(.0045*e,*(c+e*v3(x,.018,.0895)),8,6)) for x in(.043,-.04)]); b.det_('cabeca',lambda k:(k.mat('papel','#8a6a42',.4),[k.tubo([c+e*v3(x*.05,.208,z),c+e*v3(x*.045,.26,z*1.1),c+e*v3(0,.275,z*1.1)],.004*e,5,1) for x in(1,-1) for z in(.06,-.07)]))
    k=b.parte('tecido','#2b2a30',.25,.0068,5200,macio=.06,desl=ruga(.007,(7,13,7),14)); tronco(k,b,1.12); k.cap((0,yq,0),(0,yq-.52*q,.0),.15*q,.2*q,.08); k.caixa((0,yq-.68*q,0),(.4,.1*q,.4),.01,.02,1); [k.elip((0,yq-.42*q,z*.2),(.02,.32,.09),.05,1) for z in(1,)]
    for n,x in(('E',1),('D',-1)): k.cap(J['pescoco']-v3(-x*.06,.05,0)*q,J['braco'+n],.055*q,.062*q,.05); A_,M=J['ant'+n],J['mao'+n]; k.tubo([J['braco'+n],A_,A_+(M-A_)*1.02],[.062*q,.052*q,.05*q],.03); d=uni(M-A_); k.elip(M+d*.03*q,(.038*q,)*3,.006,1); k.tubo([v3(x*.03,J['pescoco'][1]+.05,.06),v3(x*.09,y+.13*q,.12*q),v3(x*.05,y-.02*q,.125*q)],[.016,.03,.012],.015)
    calca(b,'tecido','#1d1c20',1.0,.95,tris=1500); sapato(b,'#151214',1.1); t=b.parte('pele','#8d7f78',.5,.0052,1500,macio=.03,pinta=lambda V,N,C:C*(1-.4*st(.2,.7,ruido(V,(9,9,9),4,2))[:,None])); [(t.cap(J['ant'+n]*.4+J['mao'+n]*.6,J['mao'+n],.028*q,.026*q,.02),mao(t,b,n,1.16)) for n in 'ED']; t.cap(J['pescoco']-v3(0,.03,0),c-v3(0,.1,0),.05*q,.05*q,.03); return b
if __name__=='__main__':
    nomes=[a for a in ARGS if a in B] or ([] if '--junta' in ARGS else list(B))
    if len(nomes)>1:
        import subprocess; ps=[subprocess.Popen([sys.executable,os.path.abspath(__file__0),n,'--so']) for n in nomes]; assert all(p.wait()==0 for p in ps)
    else:
        for n in nomes:
            b=B[n](); 
            # a camisa leva a cor de quem joga: marcada pelo branco puro
            b.esculpe(float(os.environ.get('GROSSO',1)))
    if '--so' in ARGS: sys.exit()
    itens={}; buf=b''
    def poe(a):
        global buf
        buf+=b'\0'*((-len(buf))%4); o=len(buf); buf+=a.tobytes(); return o
    for n in B:
        f=f'/tmp/gente/{n}.npz'
        if not os.path.exists(f): continue
        z=np.load(f); V,N,uv,cor,cam,lus,gru,bri,idx,w,F=[z[f'arr_{i}'] for i in range(11)]; J=z['J']; m0=V.min(0); e=(V.max(0)-m0)/65535; tec=oficina.IDX['tecido']; branco=(cam==tec)&(V[:,1]<J[OSSOS.index('pescoco')][1]+.03)&(cor.min(1)>.2)&(np.ptp(cor,axis=1)<.07) if n in('ana','beto','caua','dora') else np.zeros(len(V),bool); gru=np.where(branco,8,gru)
        itens[n]=dict(m0=[float(x) for x in m0],e=[float(x) for x in e],n=len(V),f=len(F),o=[poe(((V-m0)/e+.5).astype('u2')),poe(np.concatenate([np.clip(np.round(N*127),-127,127).astype('i1'),np.zeros((len(N),1),'i1')],1)),poe(uv.astype('f4')),poe(np.concatenate([(cor*255+.5).astype('u1'),cam[:,None].astype('u1')],1)),poe(np.stack([np.clip(lus,0,1)*255,gru,np.clip(bri,0,1)*255,0*lus],1).astype('u1')),poe(np.concatenate([idx,w],1).astype('u1')),poe(F.astype('u4').reshape(-1))],J=[[round(float(x),4) for x in q] for q in J])
        print(n,len(V),len(F),'tinta',int(branco.sum()))
    j=json.dumps(dict(itens=itens,ossos=OSSOS,pai=[OSSOS.index(PAI[b]) if PAI[b] else -1 for b in OSSOS]),separators=(',',':')).encode(); j+=b' '*((-len(j))%4); z=gzip.compress(struct.pack('<I',len(j))+j+buf,9,mtime=0); open(AQ+'/../dados/vivos.bin','wb').write(z); print('vivos.bin',len(z)//1024,'KB')
