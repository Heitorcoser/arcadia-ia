"""Último a Sair · sons: coisas batendo, grade correndo, dedos na parede, garganta de bicho, música de alto-falante velho."""
import sys, os, json, shutil; NC=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../../noite-em-claro/estudio'); sys.path.insert(0,NC)
import base_som as bs; from base_som import *; AQ=os.path.dirname(os.path.abspath(__file__)); bs.SAI=AQ+'/../som'; pi=np.pi
src=open(NC+'/musica.py').read(); k=src.index('T1 ='); exec(src[:k].replace('cache=True','')); src2=open(NC+'/sons.py').read(); a=src2.index('def batida'); b=src2.index('# ---- grava'); exec(src2[a:b])
# do Noite em Claro (gravações CC0 e sons próprios): só copia
for n in 'agua gole1 gole2 gole3 mastiga pano pano2 clique fraco buzina sino coracao luzVolta respira bate1 bate2 bate3 pe1 pe2 pe3 pe4 pe5 pe6 pp1 pp2 pp3 pp4 pp5 pp6 bip'.split(): shutil.copy(f'{NC}/../som/{n}.mp3',bs.SAI)
C=json.load(open(NC+'/../som/creditos.json')); json.dump([q for q in C if q['u'].split('/')[-2] in '87565 140841 108451 112557 144510 169907 175855 179984 198962 202298 261068 51149'.split()],open(bs.SAI+'/creditos.json','w'),ensure_ascii=False)
salao=lambda x,q=.3: sala(x,.9,q,3200)
def jt(*L):
    n=max(len(x) for x in L); return sum(np.pad(x,(0,n-len(x))) for x in L)
def env2(d,sobe,desce): t=tempo(d); return np.minimum(1,t/sobe)*np.minimum(1,(d-t)/desce).clip(0)
# garganta: pulso com rouquidão passando pelas ressonâncias
def garganta(d,f,forma,sopro=.5,rouco=.25,vol=None):
    t=tempo(d); n=len(t); fr=f(t) if callable(f) else np.full(n,f); fr=fr*(1+rouco*.12*np.interp(t,np.linspace(0,d,int(d*40)+2),rng.standard_normal(int(d*40)+2))); ph=np.cumsum(fr)/SR; g=np.maximum(0,np.sin(2*pi*ph))**3; am=1-rouco*np.maximum(0,np.interp(t,np.linspace(0,d,int(d*70)+2),rng.random(int(d*70)+2))); y=g*am+ruido(d,200,6000)*sopro*(.3+.7*g); out=np.zeros(n)
    for fc,bw,gn in forma: out+=sosfilt(butter(1,[max(30,fc-bw),fc+bw],'bp',fs=SR,output='sos'),y)*gn
    return out*(vol(t) if vol else 1)
F1=[(320,60,1),(780,110,.7),(2100,240,.25)]; F2=[(190,50,1),(560,90,.9),(1500,260,.35),(2900,400,.15)]
for i in range(4): grava(f'toque{i+1}',salao(soma(1.1,*[(j*(.085+rng.uniform(-.012,.02))+(.0 if j<4 else .22),modos(.16,[(1450*rng.uniform(.85,1.2),.5,.018),(620*rng.uniform(.9,1.1),1,.03),(210,.7,.04)],estalo=.7),rng.uniform(.45,1)) for j in range(4+i%3)]),.4),.8,'48k')
for i in range(3): d=1.5; grava(f'fareja{i+1}',borda(soma(d,*[(j*.27+rng.uniform(0,.05),filtro(ruido(.19,500,4200)*env2(.19,.03,.09)+garganta(.19,70,F2,.6)*.25*env2(.19,.02,.1),250,5200),rng.uniform(.5,1)) for j in range(3+i)]),.01,.1),.6,'48k')
for i in range(3): d=1.3+.2*i; grava(f'rosna{i+1}',salao(garganta(d,lambda t:46+16*np.sin(pi*t/d)+rng.uniform(-3,3),F2,.55,.7,lambda t:np.sin(pi*np.clip(t/d,0,1))**.6)+estalos(d,60,600,2600,.004)*.25,.2),.9)
d=1.9; grava('ouviu',salao(garganta(d,lambda t:150+420*np.clip(t/.5,0,1)**.7-230*np.clip((t-.9)/1,0,1),[(700,120,1),(1350,160,.9),(2900,300,.5)],.7,.8,lambda t:np.minimum(1,t/.12)*np.clip((d-t)/.8,0,1))+garganta(d,61,F2,.4,.8,lambda t:np.minimum(1,t/.3)*np.clip((d-t)/.6,0,1))*.8,.45),.95)
grava('estala',salao(soma(1.,*[(j*.07+rng.uniform(0,.03),modos(.05,[(900*rng.uniform(.7,1.4),1,.012),(2400,.5,.006)],estalo=.9),rng.uniform(.4,1)) for j in range(9)]),.35),.7,'48k')
d=2.; grava('gemido',salao(garganta(d,lambda t:120-50*t/d+8*np.sin(2*pi*5*t),F1,.5,.6,lambda t:np.minimum(1,t/.15)*np.clip((d-t)/1.1,0,1)),.4),.85)
for i in range(4): grava(f'pata{i+1}',salao(soma(.4,(0,batida(rng.uniform(58,74),.22,700),1),(rng.uniform(.05,.08),batida(rng.uniform(70,90),.18,900),.7),(.02,modos(.08,[(1700*rng.uniform(.8,1.2),.5,.01),(3300,.3,.006)],estalo=.6),.35)),.25),.85,'48k')
grava('escala',salao(soma(1.4,*[(j*.21+rng.uniform(0,.05),jt(batida(rng.uniform(80,120),.2,1400)*.7,estalos(.18,90,700,3000,.006)*.8),rng.uniform(.6,1)) for j in range(6)]),.3),.85)
grava('vento_golpe',borda(filtro(ruido(.38),300,3800)*np.sin(np.linspace(0,pi,int(.38*SR)))**2.5,.01,.05),.7,'48k'); grava('golpe',soma(.7,(0,batida(62,.4,1300),1),(.01,filtro(ruido(.16),500,5000)*np.exp(-tempo(.16)/.03),.6),(.05,estalos(.3,120,500,2500,.006),.4)),.95)
grava('ai',filtro(garganta(.42,lambda t:210-70*t/.42,[(760,110,1),(1250,140,.8),(2700,250,.3)],.45,.5,lambda t:np.minimum(1,t/.02)*np.clip((.42-t)/.25,0,1)),90,5000),.75,'48k')
d=1.1; grava('ufa',borda(filtro(ruido(d),350,3400)*np.sin(np.linspace(0,pi,int(d*SR)))**1.6*(1-.35*np.linspace(0,1,int(d*SR))),.03,.2),.4,'48k')
# móveis, grade, base
for i in range(3): grava(f'larga{i+1}',salao(soma(.6,(0,madeira(rng.uniform(105,150),.4),1),(0,batida(70,.3,900),.8),(.055+.02*i,madeira(rng.uniform(170,240),.3),.45)),.22),.9)
t=tempo(.6); grava('arrasta',borda(filtro(ruido(.6)*(.5+.5*np.abs(np.interp(t,np.linspace(0,.6,24),rng.random(24)))),180,2400)*env2(.6,.08,.2)+madeira(140,.6)*.25,.01,.05),.6,'48k')
grava('martelo',salao(soma(1.25,*[(j*.36+rng.uniform(-.01,.01),jt(ferro(rng.uniform(1500,1750),.3)*.5,madeira(230,.25),batida(110,.2,1800)*.6),.8+.1*j) for j in range(3)]),.28),.9)
def corre_grade(d): # ripas de ferro passando na guia
    P=[]; u=0
    while u<d-.12: P.append((u,jt(ferro(rng.uniform(380,620),.25)*.35,modos(.12,[(rng.uniform(1800,2600),.4,.03),(rng.uniform(240,330),.8,.05)],estalo=.5)),rng.uniform(.45,.9))); u+=.052*rng.uniform(.8,1.3)
    return soma(d+.4,*P,(d-.05,jt(ferro(210,.45),batida(75,.4,900)),1.3))
grava('grade',salao(filtro(corre_grade(1.15),120,7000),.35),.9); grava('gradebate',salao(soma(1.2,(0,batida(66,.4,900),.9),*[(rng.uniform(0,.35),ferro(rng.uniform(300,700),.6),rng.uniform(.3,.7)) for _ in range(12)]),.35),.95)
for i in range(3): grava(f'pancada{i+1}',salao(soma(.7,(0,batida(rng.uniform(58,72),.4,1000),1),(0,madeira(rng.uniform(130,180),.35),.9),(.02,estalos(.25,80,400,2200,.008),.5)),.3),.95)
grava('quebra',salao(soma(1.5,(0,batida(55,.4,1200),1),(.0,madeira(120,.5),1),*[(rng.uniform(.02,.7)**1.3,madeira(rng.uniform(220,700),.25),rng.uniform(.25,.8)) for _ in range(16)],(.02,estalos(.9,160,500,4200,.006),.7)),.3),.98)
grava('baque',salao(soma(.45,(0,batida(82,.28,1100),1),(.02,madeira(240,.2),.35)),.25),.85,'48k'); grava('pousa',soma(.25,(0,madeira(420,.15),.6),(0,batida(140,.12,1500),.5)),.6,'48k'); grava('acha',soma(.4,(0,filtro(ruido(.14),700,5000)*env2(.14,.02,.08),.35),(.09,madeira(620,.15),.5),(.16,ferro(1300,.2),.15)),.6,'48k'); grava('nao',soma(.22,(0,madeira(180,.12),.8),(.09,madeira(150,.12),.7)),.5,'48k')
grava('spray',borda(filtro(ruido(.7),2500,9000)*env2(.7,.03,.2),.01,.05),.5,'48k'); grava('jato',borda(filtro(ruido(1.3),400,7000)*env2(1.3,.04,.5)+batida(60,1.3,300)*.4,.01,.1),.85)
t=tempo(.95); f=1500+700*np.clip(t/.18,0,1)-250*np.clip((t-.3)/.12,0,1)+900*np.clip((t-.45)/.25,0,1); ph=2*pi*np.cumsum(f)/SR; grava('assobio',salao((np.sin(ph)+.12*filtro(ruido(.95),1500,5000))*env2(.95,.03,.2)*(1-.85*np.exp(-((t-.4)/.03)**2)),.4),.7)
t=tempo(3.4); y=sum(np.sin(2*pi*k*60*t*(1-.35*np.clip((t-.25)/2.6,0,1)))*g for k,g in((2,1),(4,.5),(6,.3),(8,.15)))*np.exp(-np.clip(t-.2,0,9)/.8)*np.minimum(1,t/.01); grava('apagao',salao(filtro(y,60,3000)*.5+soma(3.4,(0,batida(44,.9,400),1.4),(.02,ferro(170,1.6),.6),(.5,batida(46,.7,300),.7),(.52,ferro(230,1),.3),(1.15,batida(48,.6,300),.5)),.5),.95)
grava('zumbe',borda(filtro(sum(np.sin(2*pi*120*k*tempo(1.6))/k for k in range(1,9))*(np.interp(tempo(1.6),np.linspace(0,1.6,30),(rng.random(30)>.45).astype(float))),100,5000),.01,.1),.4,'48k')
# chamada do alto-falante: três notas de sino de metal, sem voz
def vox(x): return filtro(filtro(x,380,3400,3),380,3400)
c=lambda m,d=2.: modos(d,[(hz(m),1,1.4),(hz(m)*2.0,.35,.8),(hz(m)*3.01,.18,.5)],a=.006,estalo=.02)
grava('chamada',sala(vox(soma(4.6,(0,c(76),.8),(.55,c(72),.8),(1.1,c(67,3),.9),(1.9,filtro(ruido(1.9),500,2500),.02))),1.3,.7,2600),.8)
d=.8; grava('papel',borda(filtro(ruido(d),900,7000)*np.abs(np.interp(tempo(d),np.linspace(0,d,26),rng.random(26)**2))*env2(d,.05,.3)+estalos(d,90,1500,5200,.003)*.5,.01,.1),.7,'48k')
d=1.5; grava('revela',salao(garganta(d,lambda t:190+260*np.clip(t/1.1,0,1)**2+14*np.sin(2*pi*9*t),[(620,120,1),(1180,150,.9),(2600,260,.5)],.6,.9,lambda t:np.minimum(1,t/.2)*np.clip((d-t)/.4,0,1))+estalos(d,55,500,2200,.006)*.6,.35),.95)
t=tempo(2.4); grava('visto',salao((filtro(sum(np.sin(2*pi*f*t*(1+.003*np.sin(2*pi*5*t+f)))*g for f,g in((58.3,1),(61.7,.8),(87.3,.4))),30,700)+vidro(74,2.4,.12)[:len(t)]+vidro(75,2.4,.12)[:len(t)])*env2(2.4,.35,1.6),.4),.8)
# laços de ambiente
t=tempo(9); grava_laco('ar',filtro(ruido(9),40,420)*.9+np.sin(2*pi*58*t)*.10+np.sin(2*pi*87.3*t)*.05,.35,1.); t=tempo(6); grava_laco('lampadas',filtro(sum(np.sin(2*pi*120*k*t+k)*g for k,g in((1,.7),(2,1),(3,.35),(5,.3),(8,.12)))*(1+.05*np.sin(2*pi*.7*t)),150,3500)+ruido(6,3000,8000)*.03,.25,.6); t=tempo(6); grava_laco('rolante',filtro(ruido(6),80,900)*(.6+.4*np.abs(np.sin(2*pi*.655*t)))+soma(6,*[(j*.763,modos(.2,[(340,.5,.04),(910,.3,.02)],estalo=.4),.5) for j in range(7)]),.4,.5)
t=tempo(16); y=sum(np.sin(2*pi*f*t+rng.uniform(0,6)+.6*np.sin(2*pi*rng.uniform(.03,.08)*t))*g for f,g in((41.2,1),(43.6,.7),(61.7,.45),(82.9,.25),(123.6,.12)))+filtro(ruido(16),60,260)*.5*(1+.6*np.sin(2*pi*t/16)); grava_laco('m_noite',filtro(y,30,900)+soma(16,(3.2,arco(40,5,.5),.5),(9.6,arco(41,5,.5),.5),(12.,vidro(75,3.5),.25)),.5,1.5)
t=tempo(8); grava_laco('m_medo',filtro(sum(np.sin(2*pi*f*t*(1+.004*np.sin(2*pi*5.3*t+f)))*g for f,g in((466,.5),(493,.5),(523,.35),(233,.4),(69,1),(73.5,.9))),50,2400)*(1+.35*np.sin(2*pi*1.1*t)),.5,.8); grava_laco('radio',vox(soma(8,*[(j*.5+(.25 if j%2 else 0),violao([64,67,71,72,71,67,64,62,60,64,67,69,67,64,62,59][j],.6,.8),.8) for j in range(16)],*[(j*1.,violao([40,45,38,43,36,41,38,43][j],1.,.8),.9) for j in range(8)]))+filtro(ruido(8),700,3000)*.05,.6,.05)
grava_laco('despertar',filtro(soma(2,*[(k+j*.045,jt(ferro(2100*(1+.02*(j%2)),.12)*.6,modos(.04,[(3900,.4,.01)],estalo=.4)),1) for k in(0,1) for j in range(15)]),600,9000),.7,.05); grava_laco('cordinha',soma(2,*[(j*.0835,modos(.06,[(1400*rng.uniform(.95,1.05),.6,.01),(3100,.3,.006)],estalo=.6),.7) for j in range(23)]),.45,.05)
# música do shopping: um bolero-bossa de elevador, tocado por caixa de som velha
def orgao(m,d,v=.3): t=tempo(d); f=hz(m)*(1+.0035*np.sin(2*pi*5.6*t)); ph=2*pi*np.cumsum(f)/SR; return (np.sin(ph)+.5*np.sin(2*ph)+.22*np.sin(3*ph)+.1*np.sin(4*ph))*np.minimum(1,t/.03)*np.minimum(1,(d-t)/.08).clip(0)*v
BPM=92; q=60/BPM; AC2=[(45,60,64,67,71),(50,60,65,69,72),(43,59,62,65,69),(48,59,64,67,71),(41,57,60,64,69),(47,57,62,65,69),(40,56,62,64,71),(45,60,64,67,72)]; MEL=[[(0,1.5,76),(1.5,.5,74),(2,1,72),(3,1,71)],[(0,2.5,69),(2.5,.5,71),(3,1,72)],[(0,1.5,74),(1.5,.5,72),(2,1,71),(3,1,69)],[(0,3,67),(3.5,.5,71)],[(0,1.5,72),(1.5,.5,71),(2,1,69),(3,1,67)],[(0,2,65),(2,1,69),(3,1,72)],[(0,1.5,71),(1.5,.5,68),(2,1,64),(3,1,68)],[(0,3.5,69)]]
def bossa(voltas=2):
    P=[]; 
    for v in range(voltas):
        for c_,(ac,ml) in enumerate(zip(AC2,MEL)):
            t0=(v*8+c_)*4*q; [P.append((t0+b*q,violao(ac[0]+(7 if b==2 else 0),1.7*q,.75),.9)) for b in(0,2)]; [P.append((t0+b*q+j*.012,violao(m,.5*q,.45),.5)) for b in(.5,1.5,2.5,3) for j,m in enumerate(ac[1:4])]; [P.append((t0+b*q,filtro(ruido(.06),5000,9000)*np.exp(-tempo(.06)/.012),.10 if b%1 else .16)) for b in np.arange(0,4,.5)]; [P.append((t0+b*q,modos(.08,[(1650,.6,.02),(2500,.3,.012)],estalo=.3),.16)) for b in((0,1.5,3) if c_%2==0 else (1,2.5))]
            [P.append((t0+b*q,(orgao(m,d*q*.96) if v==0 else jt(vidro(m,d*q*1.5,.5),caixa(m-12,.35))),.8)) for b,d,m in ml]
    return soma(voltas*32*q+.6,*P)
x=bossa(2); n=len(x); tt=np.arange(n)/SR; dl=(np.arange(n)+SR*.0016*np.sin(2*pi*.62*tt)+SR*.0004*np.sin(2*pi*6.1*tt)); x=np.interp(dl,np.arange(n),x); limpo=x.copy(); x=filtro(x,260,3600); x=np.tanh(x*2.2/np.abs(x).max()); grava_laco('m_dia',sala(x,1.4,.55,2600)[:n],.6,.5,'72k')
# menu: a mesma melodia, sozinha e devagar, como se viesse de longe
q2=60/54; P=[]
for c_,(ac,ml) in enumerate(zip(AC2,MEL)): t0=c_*4*q2; [P.append((t0+b*q2,caixa(m,.6),.7)) for b,d,m in ml]; P.append((t0,arco(ac[0]-0,4*q2,.45,1.2),.6)); P.append((t0+.05,arco(ac[2],4*q2,.3,1.6),.45))
grava_laco('m_menu',sala(soma(32*q2+1.2,*P),1.6,.7,2400)[:int((32*q2+1.2)*SR)],.6,1.,'80k')
json.dump(dict(lacos=LACOS),open(bs.SAI+'/lacos.json','w')); print(len(os.listdir(bs.SAI)),'arquivos',sum(os.path.getsize(bs.SAI+'/'+f) for f in os.listdir(bs.SAI))//1024,'KB',LACOS)
