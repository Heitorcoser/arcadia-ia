"""Músicas do Kyonara. Cada fase = cifras + ritmo + melodia + falas + caminho. Sai: som/<id>.mp3 e dados/fases.json"""
import sys, os, json, re, subprocess, numpy as np, soundfile as sf
from banda import *
MAIOR=[0,2,4,5,7,9,11]; MIXO=[0,2,4,5,7,9,10]; MENOR=[0,2,3,5,7,8,10]
NOTA=dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11)
def cifra(c):
    r=NOTA[c[0]]; c=c[1:]
    if c[:1]=='#': r+=1;c=c[1:]
    elif c[:1]=='b': r-=1;c=c[1:]
    q={'':[0,4,7],'m':[0,3,7],'7':[0,4,7,10],'m7':[0,3,7,10],'M7':[0,4,7,11],'6':[0,4,7,9],'5':[0,7,12]}[c]; return r%12,q
def grau(g,tom,esc=MAIOR):
    m=re.match(r"([#b]?)(\d)([',]*)",g); i=int(m[2])-1; return tom+esc[i]+(m[1]=='#')-(m[1]=='b')+12*m[3].count("'")-12*m[3].count(',')
def mel(s,tom,esc=MAIOR):
    """'5,/1 1/1 r/2' -> [(nota|None, colcheias)]"""
    o=[]
    for t in s.replace('|',' ').split():
        g,l=t.split('/'); o.append((None if g=='r' else grau(g,tom,esc),float(l)))
    return o
TEMA="5,/1 1/1 3/2 2/1 1/1 2/2 | 1/1 6,/1 5,/2 5,/1 r/3 | 6,/1 1/1 2/2 1/1 2/1 3/2 | 2/3 r/5"
TEMB="5,/1 1/1 3/2 2/1 1/1 2/2 | 1/1 6,/1 5,/2 1/1 r/3 | 6,/1 1/1 2/2 3/1 2/1 7,/2 | 1/3 r/5"

class Fase:
    def __init__(s,id,nome,bpm,tom,esc=MAIOR,bpb=4,voz=0):
        s.id,s.nome,s.bpm,s.tom,s.esc,s.bpb=id,nome,bpm,tom,esc,bpb; s.voz=tom+voz; s.b=60/bpm; s.partes=[]; s.falas=[]; s.mapa=[]; s.tot=0
    def parte(s,nome,comp,cif='',**k):
        cif=cif.replace('|',' ').split(); c=[cif[i%len(cif)].split('-') for i in range(comp)] if cif else [['C']]*comp
        p=dict(nome=nome,ini=s.tot,comp=comp,cif=c,**k); s.partes.append(p); s.tot+=comp; return p
    def t(s,comp,col=0): return (comp*s.bpb+col/2)*s.b
    def fala(s,quem,comp,col,silabas,melodia,texto=None,**k):
        """sílabas separadas por espaço; '_' cola duas palavras cantadas juntas; melodia no mesmo número de notas"""
        sl=silabas.split(); m=[x for x in mel(melodia,s.voz,s.esc)]; n=[x for x in m if x[0] is not None]
        if len(sl)!=len(n): print('!!',s.id,comp,silabas,len(sl),melodia,len(n)); return
        N=[]; col0=None; c=0
        for a,l in m:
            if a is None:
                if N: N[-1][2]+=l
            else:
                if col0 is None: col0=c
                N.append([a,l,0])
            c+=l
        s.falas.append(dict(quem=quem,t=s.t(comp,col+col0),sil=sl,notas=[(a,l*s.b/2,p*s.b/2) for a,l,p in N],texto=texto,**k))
    def caminho(s,comp,txt,div=8):
        """8 (ou 6) colcheias por compasso: C caixa B buraco L laço S serra; 1=CB 2=CL 3=CS 4=BL 5=BS 6=LS"""
        K=dict(C=1,B=2,L=4,S=8); K.update({'1':3,'2':5,'3':9,'4':6,'5':10,'6':12})
        for i,b in enumerate(x for x in txt.replace('\n',' ').split('|') if x.strip()):
            b=b.replace(' ',''); assert len(b)==s.bpb*2,(s.id,b)
            for j,ch in enumerate(b):
                if ch!='.': s.mapa.append((((comp+i)*s.bpb)+j/2,K[ch]))

# ---------------- arranjo: toca cada parte conforme o jeito da fase
def arranja(f,jeito):
    M=Mesa(f.t(f.tot)+3); b=f.b; bb=f.bpb
    for p in f.partes:
        e=p.get('e',2)
        for i in range(p['comp']):
            t0=f.t(p['ini']+i); cs=p['cif'][i]; meio=bb/len(cs)
            for q,c in enumerate(cs): jeito(M,f,p,i,t0+q*meio*b,cifra(c),meio,e,q)
        if 'mel' in p:
            c=0; ant=None
            for a,l in mel(p['mel'],f.tom+p.get('oit',12),f.esc):
                tt=f.t(p['ini'])+c*b/2
                if a is not None: p.get('inst',lambda M,m,t,d,ant:M.poe(kalimba(m,1.2),t,.3))(M,a,tt,l*b/2,ant)
                ant=a; c+=l
        if p.get('vira') : 
            t0=f.t(p['ini']+p['comp'])-b
            for k in range(4): M.poe(caixa(k),t0+k*b/4,.18+.07*k,.1)
        if p.get('prato'): M.poe(prato(),f.t(p['ini']),.3,-.3)
    return M
def acorde(r,q,base): 
    """mãozinha perto da base"""
    return sorted(base+((r+x-base)%12) for x in q)
def bx(r,base=36): return base+((r-base)%12)

def j_padaria(M,f,p,i,t,c,n,e,q):       # baião manhoso
    r,qq=c; b=f.b; w=bx(r,38); ac=acorde(r,qq,62)
    for k,v,m in ((0,1,w),(1.5,.8,w),(2,.9,w-5 if w>42 else w+7),(3.5,.6,w)):
        if k<n: M.poe(baixo(m,b*.9,i%3),t+k*b,.5*v,0,.03)
    if e>=1:
        for k in range(int(n*4)):
            if '#..#..#.#..#..#.'[k%16]=='#': 
                for z,m in enumerate(ac): M.poe(cavaco(m,.4,(i+k)%4),t+k*b/4+z*.006,.13,-.35,.1)
    if e>=2:
        for k in (0,1.5,2.0,3.5):
            if k<n: M.poe(surdo(0,66) if k in(0,2) else bumbo(),t+k*b,.5 if k in(0,2) else .32,0,.04)
        for k in range(int(n*4)): M.poe(ganza(k),t+k*b/4,.10+.09*(k%4==2),.4,.05)
        for k in (1,3):
            if k<n: M.poe(palma() if e>=3 else vassoura(),t+k*b,.24,.15,.2)
        if q==0: 
            for k in (0,.75,1.5,2.25,3): M.poe(triangulo(0,k!=1.5),t+k*b,.07,.5,.1)
    if e>=3 :
        for m in ac[:3]: M.poe(fole(m+12,n*b*.95,m,.4),t,.10,.3,.25)
def j_praia(M,f,p,i,t,c,n,e,q):         # samba-reggae com guitarra de surfe
    r,qq=c; b=f.b; w=bx(r,36); ac=acorde(r,qq,60)
    for k,m in ((0,w),(1,w),(1.5,w+7),(2.5,w+12 if w<44 else w),(3,w+7)):
        if k<n: M.poe(baixo(m,b*.7,i%3),t+k*b,.46,0,.03)
    if e>=1:
        for k in (.5,1.5,2.5,3.5):
            if k<n:
                for z,m in enumerate(ac): M.poe(filtro(corda(m,.35,.6,.4,i%3),'high',300,1),t+k*b+z*.004,.15,-.4,.22)
    if e>=2:
        for k,v in ((0,.5),(1,.35),(2,.5),(2.75,.3),(3,.35),(3.5,.3)):
            if k<n: M.poe(surdo(0,58 if k in(0,2) else 74),t+k*b,v,0,.05)
        for k in range(int(n*4)):
            if '#.#.##.##.#.##.#'[k%16]=='#': M.poe(tamborim(k),t+k*b/4,.12+.05*(k%4==0),.45,.12)
            M.poe(ganza(k,.03),t+k*b/4,.07+.05*(k%2),-.45,.04)
        for k in (1,3):
            if k<n: M.poe(caixa(k),t+k*b,.26,.05,.16)
    if e>=3:
        for z,m in enumerate(ac): M.poe(cama(m,n*b),t,.16,-.2+.2*z,.3)
def j_trem(M,f,p,i,t,c,n,e,q):          # trem: vassourinha sem parar, contrabaixo andando
    r,qq=c; b=f.b; w=bx(r,38); ac=acorde(r,qq,62); L=[w,w+4 if qq[1]==4 else w+3,w+7,w+9]
    for k in range(int(n)): M.poe(baixo(L[k%4],b*.85,i%3),t+k*b,.5,0,.03)
    if e>=1:
        for k in range(int(n*2)):
            if k%2: 
                for z,m in enumerate(ac): M.poe(cavaco(m,.22,(i+k)%4),t+k*b/2+z*.004,.15,-.35,.1)
    if e>=2:
        for k in range(int(n*4)): M.poe(vassoura(k),t+k*b/4,(.30 if k%4==2 else .12 if k%2==0 else .16),.2,.06)
        for k in range(int(n)): M.poe(bumbo(),t+k*b,.36,0,.03)
        if q==0 and i%4==3: M.poe(assobio(f.tom+31,.5*b),t+3*b,.05,.5,.5); M.poe(assobio(f.tom+28,.5*b),t+3*b,.05,.5,.5)
    if e>=3:
        for k in range(int(n*2)):
            if k%2:
                for m in ac[:3]: M.poe(fole(m,b*.28,m,.5),t+k*b/2,.13,.35,.15)
        for k in range(1,int(n),2): M.poe(caixa(k),t+k*b,.22,.05,.14)
def j_parque(M,f,p,i,t,c,n,e,q):        # valsinha de realejo
    r,qq=c; b=f.b; w=bx(r,41); ac=acorde(r,qq,65)
    M.poe(baixo(w if i%2==0 else w-5 if w>45 else w+7,b*1.2,i%3),t,.55,0,.05)
    if e>=1:
        for k in (1,2):
            for z,m in enumerate(ac): M.poe(fole(m,b*.4,m,.45),t+k*b,.14,-.3,.15)
    if e>=2:
        M.poe(surdo(0,64),t,.42,0,.05)
        for k in (1,2): M.poe(caixa(k,.6),t+k*b,.15,.15,.12); M.poe(platinela(k),t+k*b,.16,.45,.1)
        if i%4==0: M.poe(triangulo(),t,.12,.5,.2)
    if e>=3:
        for z in range(6): M.poe(pianinho(ac[[0,1,2,1,2,1][z]%len(ac)]+12,.6),t+z*b/2,.10,-.45+.15*z,.25)
def j_lua(M,f,p,i,t,c,n,e,q):           # sem peso: batida atrás, vidro e cama
    r,qq=c; b=f.b; w=bx(r,33); ac=acorde(r,qq,60)
    for k,m in ((0,w),(1.75,w),(2.5,w+7)):
        if k<n: M.poe(baixo(m,b*1.4,i%3),t+k*b,.52,0,.05)
    for z,m in enumerate(ac): M.poe(cama(m,n*b+.3),t,.20,-.4+.25*z,.45)
    if e>=1:
        for k,m in ((0,ac[0]),(.75,ac[2]),(1.5,ac[1]+12),(2.25,ac[-1]),(3,ac[2]+12)):
            if k<n: M.poe(vidro(m+12,1.6),t+k*b,.10,.35-.2*k/2,.5)
    if e>=2:
        for k in (0,1.75,2.5): 
            if k<n: M.poe(bumbo(),t+k*b,.42,0,.05)
        for k in (1,3):
            if k<n: M.poe(caixa(k,.8),t+k*b+.012,.27,.05,.3)
        for k in range(int(n*2)): M.poe(ganza(k,.025),t+k*b/2+(.018 if k%2 else 0),.10+.05*(k%2),.4,.1)
    if e>=3:
        for k in range(int(n*4)):
            if k%3==0: M.poe(kalimba(ac[(k//3)%len(ac)]+12,.7,k%3),t+k*b/4,.13,-.4,.35)
def j_borracha(M,f,p,i,t,c,n,e,q):      # rock torto com batucada
    r,qq=c; b=f.b; g=bx(r,40); w=bx(r,28); ac=acorde(r,qq,64); modo=p.get('modo','')
    if modo=='escuro':                  # só coração e baixo
        for k in (0,2): 
            if k<n: M.poe(bumbo(),t+k*b,.5,0,.1); M.poe(bumbo(),t+k*b+b*.28,.25,0,.1)
        M.poe(baixo(w+12,b*2,i%3),t,.35,0,.2)
        for k in range(int(n*2)): M.poe(ganza(k,.02),t+k*b/2,.05,.3,.2)
        return
    for k in range(int(n*2)): M.poe(baixo(w+12 if k%4!=3 else w+19,b*.45,(i+k)%3),t+k*b/2,.42 if k%2==0 else .33,0,.02)
    if e>=1:
        for k in range(int(n*4)):
            x='#.##.##.#.##.#.#'[k%16]
            if x=='#' and e<3: M.poe(guitarra((g,g+7),.16,True,k%3),t+k*b/4,.17,-.5 if k%2 else .5,.06)
    if e>=3:
        for s,pn in ((0,-.6),(5,.6)): M.poe(guitarra((g,g+7,g+12),n*b*.96,False,s),t,.17,pn,.1)
    if e>=2:
        for k in (0,.75,2,2.5):
            if k<n: M.poe(bumbo(),t+k*b,.55,0,.04)
        for k in (1,3):
            if k<n: M.poe(caixa(k),t+k*b,.5,0,.18)
        for k in range(int(n*4)): M.poe(tamborim(k) if '#.#.##.##.#.##.#'[k%16]=='#' else ganza(k,.03),t+k*b/4,.10,.5,.08)
    if e>=4:
        for m in ac[:3]: M.poe(fole(m+12,n*b*.95,m,.55),t,.09,.25,.25); 
        for z in range(int(n*2)): M.poe(kalimba(ac[z%len(ac)]+24,.4),t+z*b/2,.09,-.3,.3)
# quem toca a melodia
i_kal=lambda M,m,t,d,a:(M.poe(kalimba(m,1.2),t,.34,.1,.25),M.poe(marimba(m-12,.7),t,.20,-.1,.15))
i_ass=lambda M,m,t,d,a:(M.poe(assobio(m,max(.12,d*.95),a),t,.17,.1,.4),M.poe(kalimba(m,.6),t,.12,-.1,.2))
i_sur=lambda M,m,t,d,a:M.poe(corda(m,max(.4,d*1.4),.8,1.0,int(m)%3,.1)*(1+.25*np.sin(2*np.pi*7*T(max(.4,d*1.4)))),t,.30,.2,.45)
i_fol=lambda M,m,t,d,a:(M.poe(fole(m,d*.92,m,.6),t,.24,.15,.25),M.poe(cavaco(m,.4),t,.12,-.2,.1))
i_pia=lambda M,m,t,d,a:(M.poe(pianinho(m+12,1.),t,.24,.15,.3),M.poe(assobio(m,max(.12,d*.9),a),t,.08,-.2,.4))
i_vid=lambda M,m,t,d,a:(M.poe(vidro(m,2.),t,.24,.1,.6),M.poe(kalimba(m,1.),t,.16,-.15,.4))
i_gui=lambda M,m,t,d,a:M.poe(guitarra((m-12,),max(.2,d*1.05),False,int(m)%3),t,.26,.05,.3)

F=[]
# ---------- 0 AULA
f=Fase('aula','PRIMEIRO PASSO',104,60); F.append(f); f.jeito=j_padaria
f.parte('fala',2,'C F-G',e=1); f.fala('k',0,0,'Oi! Eu sou o Ky_o na ra!','3/2 1/1 2/1 3/1 5/2 3/2 5/3','OI! EU SOU O KYONARA!',diz='Oi! Eu sou o Quionara!')
f.parte('canta',2,'Am F-G',e=1); f.fala('k',2,0,'An da co mi go na li nha!','3/1 3/1 3/1 5/2 3/1 2/2 4/2 5/2')
for z,let in enumerate('CBLS'):
    k=4+z*4; f.parte('canta',2,['C G','Am F','F G','C G'][z],e=2); f.parte('anda',2,['C G','Am F','F G','C G'][z],e=3)
    S=['VEIO A CAIXA! APERTA A CAIXA!','OLHA O BURACO! APERTA O BURACO!','LAÇO NO CAMINHO! APERTA O LAÇO!','SERRA BEM NA FRENTE! APERTA A SERRA!'][z]
    sil={0:'Vei_o_a cai xa! A per ta_a cai xa!',1:'O lha_o bu ra co! A per ta_o bu ra co!',2:'La ço no ca mi nho! A per ta_o la ço!',3:'Ser ra bem na fren te! A per ta_a ser ra!'}[z]
    m={0:'3/2 5/2 3/3 r/1 2/1 2/1 2/2 4/2 2/2',1:'1/1 1/1 1/1 3/2 1/2 r/1 4/1 4/1 4/1 4/1 6/2 4/2',2:'6,/2 6,/1 1/1 1/1 4/2 1/1 2/1 2/1 2/2 5/2 2/2',3:'3/2 3/1 3/1 1/1 5/2 3/1 2/1 2/1 2/2 4/2 2/2'}[z]
    f.fala('k',k,0,sil,m,S); f.caminho(k+2,(let+'...'+let+'...|')*2)
f.parte('canta',2,'F G',e=2); f.fala('k',20,0,'Vei_o du as jun tas? A per ta_as du as!','1/1 4/2 4/1 6/2 4/2 5/1 5/1 5/2 7/2 5/2','VEIO DUAS JUNTAS? APERTA AS DUAS!',diz='Veio duas juntas? Aperta as duas!')
f.parte('anda',2,'C G',e=3); f.caminho(22,'1...6...|2...5...|')
f.parte('anda',4,'C Am F G',e=3,mel=TEMA,inst=i_kal,vira=1); f.caminho(24,'C...B...|L...S...|C.C.B...|L...6...|')
f.parte('fim',3,'C F-G C',e=2); f.fala('k',28,0,'Mui to bem! Já sa be_an dar!',"3/1 3/1 5/3 r/1 4/1 4/1 5/2 1'/4",'MUITO BEM! JÁ SABE ANDAR!',diz='Muito bem! Já sabe andar!')
# ---------- 1 PADARIA
f=Fase('padaria','PADARIA',112,55); F.append(f); f.jeito=j_padaria
f.parte('fala',2,'G D',e=1); f.fala('k',0,0,'Bom di a, li nha! Bom di a, sol!','5,/1 1/1 3/2 2/1 1/2 r/1 5,/1 1/1 3/2 5/3')
f.parte('anda',8,'G Em C D G Em C-D G',e=2,mel=TEMA+' '+TEMB,inst=i_kal,vira=1)
f.caminho(2,'C...C...|B...B...|C...B...|L.......|C...C.C.|B...B...|C...B.B.|L...L...|')
CH='G Em C D G Em C D-G'
def canto1(k):
    f.fala('k',k,0,'Pão quen ti nho, bom di a, vi zi nho!','5/2 5/2 6/1 5/3 3/1 4/1 5/2 3/1 2/1 1/2'); f.fala('k',k+2,0,'Eu vou re to, re to, sem pre no ca mi nho!','4/1 4/1 6/2 4/1 6/2 4/1 5/1 5/1 5/1 6/1 7/2 5/2')
    f.fala('k',k+4,0,'Pão quen ti nho, chei ro de ca fé!','5/2 5/2 6/1 5/3 3/1 4/1 5/1 5/1 6/4'); f.fala('k',k+6,0,'Eu vou re to, re to, eu vou a pé!','4/1 4/1 6/2 4/1 6/2 4/1 2/1 2/1 7,/2 1/4')
f.parte('canta',8,CH,e=3,prato=1); canto1(10)
f.caminho(10,'C...B...|C.C.B...|S...S...|S.S.B...|C...B...|C.C.B...|S...L...|S.S.L...|')
f.parte('chega',2,'C D',e=1); f.fala('k',18,0,'Che guei na pa da ri a!','6,/1 1/1 1/1 1/1 1/1 4/2 4/1'); f.fala('p',19,0,'Pe ga_o pão no rit mo!','5,/1 5,/1 5,/1 5,/1 7,/1 5,/1','PEGA O PÃO NO RITMO!')
f.parte('mini',12,'G C G D',e=2,mini='pao'); f.fala('k',32,0,'Hum! Que de lí ci a!','3/2 4/1 4/1 6/2 5/1 4/1')
f.parte('volta',2,'C D',e=2,vira=1)
f.parte('anda',8,'G Em C D G Em C-D G',e=3,mel=TEMA+' '+TEMB,inst=i_fol)
f.caminho(34,'C.C.B...|C.B.C...|S...L...|S.S.S...|C.C.B.B.|L...L...|C.B.S...|C.C.L...|')
f.parte('canta',8,CH,e=3,prato=1); canto1(42)
f.caminho(42,'C.B.C.B.|S...S.S.|L...C.C.|B.B.S...|C.B.C.B.|S.S.S...|L...L...|C.B.C.L.|')
f.parte('fim',3,'G C-D G',e=1); f.fala('k',50,0,'Tchau, pa da ri a!','5/2 3/1 3/1 4/2 3/2')
# ---------- 2 PRAIA
f=Fase('praia','PRAIA',126,60); F.append(f); f.jeito=j_praia
f.parte('fala',2,'C G',e=1); f.fala('k',0,0,'Que ca lor bom! Que ven to bom!','3/1 3/1 5/2 3/3 r/1 2/1 4/1 4/2 2/3')
f.parte('anda',8,'C G Am F C G F C',e=2,mel="5/2 3/1 5/1 1'/2 5/2 | 4/2 2/1 4/1 5/3 r/1 | 3/2 1/1 3/1 6/2 5/1 3/1 | 4/6 r/2 | 5/2 3/1 5/1 1'/2 5/2 | 4/2 2/1 4/1 7/3 r/1 | 6/1 5/1 4/2 3/1 2/3 | 1/5 r/3",oit=12,inst=i_sur,vira=1)
f.caminho(2,'S...B...|S.S.B...|S...C...|L...L...|S...B...|S.S.B...|C.C.S...|L...L...|')
def canto2(k):
    f.fala('k',k,0,'Pé na_a rei a, sol na ca be ça!','3/2 3/2 5/2 3/2 2/1 2/1 4/2 3/2 2/2',diz='Pé na areia, sol na cabeça!'); f.fala('k',k+2,0,'Se_a on da vem, eu dan ço com e la!','6,/1 6,/1 1/2 3/4 4/1 4/1 4/1 3/1 2/2 1/2',diz='Se a onda vem, eu danço com ela!')
    f.fala('k',k+4,0,'Pé na_a rei a, sor ri so na ca ra!','3/2 3/2 5/2 3/2 2/1 2/1 4/1 4/1 5/2 5/2',diz='Pé na areia, sorriso na cara!'); f.fala('k',k+6,0,'Se_a on da cres ce, nin guém me pa ra!','6/1 6/1 5/2 4/2 4/2 3/1 2/1 2/2 1/2 1/2',diz='Se a onda cresce, ninguém me para!')
f.parte('canta',8,'C G Am F C G F C',e=3,prato=1); canto2(10)
f.caminho(10,'S...S...|B...C...|S.S.B...|C...L...|S...S.S.|B.B.C...|S.S.S...|L...L...|')
f.parte('chega',2,'F G',e=1); f.fala('k',18,0,'O lha_o si ri! Quer jo gar?','4/1 4/1 4/1 6/3 r/2 5/1 5/1 7/3'); 
f.parte('mini',12,'C Am F G',e=2,mini='altinha'); f.fala('s',32,0,'Boa! Be lo pé!','5,/2 r/1 5,/1 6,/1 5,/2','BOA! BELO PÉ!')
f.parte('volta',2,'F G',e=2,vira=1)
f.parte('anda',8,'C G Am F C G F C',e=3,mel=TEMA+' '+TEMB,inst=i_ass)
f.caminho(34,'S.B.S.B.|C...C...|5...B...|L.L.S...|S.B.S.B.|C.C.C...|5...5...|L...L...|')
f.parte('canta',8,'C G Am F C G F C',e=3,prato=1); canto2(42)
f.caminho(42,'S.S.B.C.|S.S.B...|5...C.C.|L...L...|S.S.B.C.|S.S.L...|5...5...|C.B.L...|')
f.parte('fim',3,'C F-G C',e=1); f.fala('k',50,0,'Tem a rei a no pé!','3/1 3/1 4/2 4/1 5/1 5/3')
# ---------- 3 TREM
f=Fase('trem','TREM',138,62,MIXO); F.append(f); f.jeito=j_trem
f.parte('fala',2,'D A',e=1); f.fala('k',0,0,'Pi u í! Se gu ra_o cha péu!','5,/1 5,/1 1/3 r/1 2/1 2/1 2/1 4/1 2/3')
f.parte('anda',8,'D C G D D C G-A D',e=2,mel="1/1 1/1 3/1 5/2 3/1 5/2 | 4/1 4/1 2/1 7,/3 r/2 | 1/1 1/1 4/1 6/2 4/1 6/2 | 5/5 r/3 | 1/1 1/1 3/1 5/2 3/1 5/2 | 4/1 4/1 2/1 7,/3 r/2 | 4/2 3/2 2/2 7,/2 | 1/5 r/3",inst=i_fol,vira=1)
f.caminho(2,'C.C.C...|L...L...|C.C.C...|S...S...|C.C.C.C.|L...L...|B...B...|3...3...|')
def canto3(k):
    f.fala('k',k,0,'O trem não pa ra, eu tam bém não!','1/1 3/2 3/1 5/2 3/2 2/1 2/1 4/2 2/4'); f.fala('k',k+2,0,'Fir me no tri lho, ba ten do na mão!','4/1 4/1 4/2 6/2 4/2 3/1 3/1 2/1 2/1 1/4')
    f.fala('k',k+4,0,'O trem não pa ra, nem na_es ta ção!','1/1 3/2 3/1 5/2 3/2 2/1 2/1 4/2 2/4',diz='O trem não para, nem na estação!'); f.fala('k',k+6,0,'Quem tá na li nha é_o co ra ção!','4/1 4/1 4/2 6/2 4/2 2/1 2/1 2/2 1/4',diz='Quem tá na linha é o coração!')
f.parte('canta',8,'D C G D D C G A-D',e=3,prato=1); canto3(10)
f.caminho(10,'C.C.B...|C.C.B...|L...S...|3...C...|C.C.B...|C.C.B...|L...L...|3...3...|')
f.parte('chega',2,'G A',e=1); f.fala('k',18,0,'Lá vem tú nel! A bai xa_e se gu ra!','4/1 4/1 6/1 4/2 r/1 2/1 2/1 5/1 5/1 5/1 5/1','LÁ VEM TÚNEL! ABAIXA E SEGURA!',diz='Lá vem túnel! Abaixa e segura!')
f.parte('mini',12,'D C G D',e=2,mini='tunel'); f.fala('k',32,0,'Fi quei to do_es cu ro!','4/1 4/1 6/2 4/1 4/2 2/1','FIQUEI TODO ESCURO!')
f.parte('volta',2,'G A',e=2,vira=1)
f.parte('anda',8,'D C G D D C G-A D',e=3,mel=TEMA+' '+TEMB.replace('7,','b7,').replace('b7,/2 | 1','2/2 | 1'),inst=i_fol)
f.caminho(34,'C.B.C.B.|3...3...|L.L.S.S.|6...6...|C.B.C.B.|3...L...|CCB.CCB.|L...6...|')
f.parte('canta',8,'D C G D D C G A-D',e=3,prato=1); canto3(42)
f.caminho(42,'CCB.CCB.|3...L...|S.S.L.L.|6...3...|CCB.CCB.|3...6...|S.S.L.L.|C.B.6...|')
f.parte('fim',3,'D G-A D',e=1); f.fala('k',50,0,'Pi u í! Des ci no pon to!','5,/1 5,/1 1/2 r/1 2/1 4/1 4/1 4/2 5/3')
# ---------- 4 PARQUE (valsa)
f=Fase('parque','PARQUE',168,65,bpb=3); f.voz=53; F.append(f); f.jeito=j_parque
f.parte('fala',4,'F Bb F C',e=1); f.fala('k',0,0,'Ro da gi gan te! Al go dão do ce!','3/4 3/2 5/2 5/2 3/1 r/1 1/1 3/1 5/2 4/4 2/4')
W='F F C C Gm C F F F F C C Gm C F F'
f.parte('anda',16,W,e=2,mel="3/4 5/2 | 5/2 6/2 5/2 | 4/4 2/2 | 2/6 | 2/4 4/2 | 4/2 5/2 4/2 | 3/4 1/2 | 1/6 | 3/4 5/2 | 1'/2 7/2 6/2 | 5/4 4/2 | 2/6 | 4/2 5/2 6/2 | 5/2 4/2 7,/2 | 1/6 | r/6",inst=i_pia,vira=0)
f.caminho(4,'L.....|......|C.....|......|L.....|......|S.....|..S...|L.....|......|C.....|..C...|B.....|B.....|L.....|......|')
def canto4(k):
    f.fala('k',k,0,'Ro da que ro da, gi ra que gi ra!','1/4 3/2 5/2 5/2 3/2 2/4 2/2 2/2 4/2 2/2'); f.fala('k',k+4,0,'A li nha me gui a, nin guém me ti ra!','4/2 4/2 4/2 5/2 5/2 5/2 3/2 3/2 2/2 1/4 1/2')
    f.fala('k',k+8,0,'Ro da que ro da, so be que so be!','1/4 3/2 5/2 5/2 3/2 2/4 2/2 2/2 4/2 2/2'); f.fala('k',k+12,0,'Eu fi co ton to, cai o sor rin do!','4/2 4/2 4/2 5/4 5/2 3/2 3/2 2/2 1/4 1/2')
f.parte('canta',16,W,e=3,prato=1); canto4(20)
f.caminho(20,'L.....|C.....|L.....|C.....|B.....|S.....|B.....|S.....|L.....|C.....|L.....|C.C...|2.....|......|2.....|......|')
f.parte('chega',4,'Bb C F C',e=1); f.fala('k',36,0,'O lha_o pa lha ço! Fa la_e_eu re pi to!','4/2 4/2 4/2 6/4 4/2 2/2 2/2 2/4 5/2 2/2','OLHA O PALHAÇO! FALA E EU REPITO!',diz='Olha o palhaço! Fala, e eu repito!')
f.parte('mini',24,'F F Bb Bb C C F F',e=2,mini='palhaco'); f.fala('c',64,0,'Me mó ri a de_e le fan te!','1/2 3/2 3/1 3/1 2/1 2/1 4/2 2/3','MEMÓRIA DE ELEFANTE!')
f.parte('volta',4,'Bb C F C',e=2)
f.parte('anda',16,W,e=3,mel="5,/2 1/2 3/2 | 3/2 2/2 1/2 | 2/4 1/2 | 6,/2 5,/4 | 6,/2 1/2 2/2 | 2/2 1/2 2/2 | 3/6 | r/6 | 5,/2 1/2 3/2 | 5/2 3/2 1/2 | 2/4 1/2 | 6,/2 5,/4 | 6,/2 1/2 2/2 | 3/2 2/2 7,/2 | 1/6 | r/6",inst=i_ass)
f.caminho(68,'L.....|C.C...|L.....|S.S...|B.....|C.C...|4.....|......|L.....|C.C...|L.....|S.S...|2.....|2.....|4.....|......|')
f.parte('canta',16,W,e=3,prato=1); canto4(84)
f.caminho(84,'C.B.C.|L.....|C.B.C.|L.....|S.S.S.|4.....|S.S.S.|4.....|C.B.C.|L.....|C.B.C.|2.....|S.S.S.|6.....|2.....|......|')
f.parte('fim',4,'Gm C F F',e=1); f.fala('k',100,0,'O chão tá gi ran do!','4/2 4/2 4/2 2/2 5/2 3/4')
# ---------- 5 LUA
f=Fase('lua','LUA',96,60); F.append(f); f.jeito=j_lua
f.parte('fala',2,'FM7 G',e=1); f.fala('k',0,0,'Nos sa... Que si lên ci o...','4/2 6/4 r/2 2/1 2/1 5/2 4/1 2/3','NOSSA... QUE SILÊNCIO...',diz='Nossa... que silêncio...')
f.parte('anda',8,'FM7 Em7 Dm7 CM7 FM7 Em7 Dm7-G CM7',e=2,mel="6/2 5/1 3/1 5/3 r/1 | 5/2 3/1 2/1 3/3 r/1 | 4/2 3/1 1/1 2/3 r/1 | 3/6 r/2 | 6/2 5/1 3/1 1'/3 r/1 | 7/2 5/1 3/1 5/3 r/1 | 4/1 3/1 2/2 7,/1 2/3 | 1/6 r/2",inst=i_vid)
f.caminho(2,'L.......|B...B...|L.......|S...S...|L...L...|B...B...|C...S...|4.......|')
def canto5(k):
    f.fala('k',k,2,'Sem pe so, sem pres sa,','5/2 6/2 5/2 r/2 3/2 5/2 3/2'); f.fala('k',k+2,0,'a lu a tá per to, a noi te co me ça.','2/1 4/1 4/2 2/1 4/2 2/1 3/1 3/1 3/1 2/1 3/2 1/2')
    f.fala('k',k+4,2,'Sem pe so, sem me do,','5/2 6/2 5/2 r/2 3/2 5/2 3/2'); f.fala('k',k+6,0,'pu lei_u ma_es tre la, guar dei no de do.','4/1 4/2 4/1 5/2 4/2 3/1 3/1 2/2 3/2 1/2',diz='pulei uma estrela, guardei no dedo.')
f.parte('canta',8,'FM7 Em7 Dm7 CM7 FM7 Em7 Dm7-G CM7',e=3); canto5(10)
f.caminho(10,'L...B...|L...B...|S.S.C...|4.......|L...B...|L...B...|S.S.S...|4...4...|')
f.parte('chega',2,'FM7 G',e=1); f.fala('k',18,0,'Cor da de_es tre la! Pu la jun to!','4/1 4/1 4/1 6/2 4/1 r/2 2/1 2/1 5/2 2/2','CORDA DE ESTRELA! PULA JUNTO!')
f.parte('mini',10,'CM7 Am7 FM7 G',e=2,mini='corda'); f.fala('e',30,0,'Bi pi bi pi! De no vo!','3/1 5/1 3/1 5/2 r/1 3/1 5/1 3/2')
f.parte('volta',2,'FM7 G',e=1)
f.parte('anda',8,'FM7 Em7 Dm7 CM7 FM7 Em7 Dm7-G CM7',e=3,mel=TEMA+' '+TEMB,inst=i_vid)
f.caminho(32,'L.L.B...|4...C...|S.S.S.S.|5...4...|L.L.B...|4...C.C.|S.S.5...|L...6...|')
f.parte('canta',8,'FM7 Em7 Dm7 CM7 FM7 Em7 Dm7-G CM7',e=3); canto5(40)
f.caminho(40,'L.B.L.B.|4...4...|S.C.S.C.|5...5...|L.B.L.B.|6...6...|C.S.B.L.|1...6...|')
f.parte('fim',3,'FM7 G CM7',e=1); f.fala('k',48,0,'Que ba ru lho é_e sse?','4/1 4/1 6/2 4/2 2/1 4/3','QUE BARULHO É ESSE?',diz='Que barulho é esse?')
# ---------- 6 BORRACHA
f=Fase('borracha','A BORRACHA',152,64); f.voz=52; F.append(f); f.jeito=j_borracha
f.parte('fala',4,'Em Em C B',e=1); f.fala('b',0,0,'EU... A PA GO... TU DO!','1/3 r/3 1/1 1/1 1/3 r/1 b3/2 1/4','EU... APAGO... TUDO!',diz='Eu... apago... tudo!'); f.fala('k',2,3,'O i! Quer dan çar?','b3/1 5/3 r/2 2/2 2/2 5/3','OI! QUER DANÇAR?',diz='Oi! Quer dançar?')
f.parte('foge',16,'Em Em C D Em Em C B Em G C D Em G C B',e=2,prato=1,mel="r/8 "*8+'b3/2 b3/1 5/1 3/2 1/2 | b7,/2 b7,/1 2/1 b7,/3 r/1 | 1/2 1/1 b3/1 1/2 b6,/2 | 2/5 r/3 | b3/2 b3/1 5/1 3/2 1/2 | b7,/2 b7,/1 2/1 5/3 r/1 | b6/2 5/1 b3/1 1/2 b6,/2 | 7,/5 r/3',inst=i_gui,vira=1)
f.caminho(4,'C...B...|C.C.B...|S...L...|S.S.L...|C.B.C.B.|3...3...|S.S.S...|L...L...|C.C.B.B.|S.S.L...|1...1...|6...6...|C.B.S...|C.B.S...|5...5...|6...L...|')
f.parte('chega',2,'Em B',e=1); f.fala('b',20,0,'RE PE TE IS SO!','1/2 1/1 1/2 r/2 b3/2 1/4','REPETE ISSO!',diz='Repete... isso!')
f.parte('duelo',16,'Em Em C D Em Em C B',e=2,mini='duelo')
f.parte('chega',2,'Am B',modo='escuro',e=0); f.fala('b',38,0,'A PA GUEI A LUZ!','1/1 1/1 1/2 b3/2 1/4','APAGUEI A LUZ!',diz='Apaguei a luz!')
f.parte('escuro',12,'Em Em Am B',modo='escuro',e=0,mini='escuro'); f.fala('k',39,2,'Eu can to no_es cu ro!','4/1 4/1 4/1 2/1 5/2 2/1','EU CANTO NO ESCURO!',diz='Eu canto no escuro!')
f.parte('vira',2,'C D',e=3,vira=1); f.fala('k',52,0,'De se nha tu do de no vo!','1/1 1/1 1/1 1/2 1/1 2/1 5/2 2/2','DESENHA TUDO DE NOVO!')
E2='E C#m A B E C#m A B-E'
f.parte('final',8,E2,e=4,prato=1); 
def canto6(k):
    f.fala('k',k,0,'Po de_a pa gar, eu de se nho de no vo!','5/1 5/1 6/2 5/4 3/1 3/1 3/1 2/1 1/1 2/2 1/1','PODE APAGAR, EU DESENHO DE NOVO!',diz='Pode apagar, eu desenho de novo!'); f.fala('k',k+2,0,'Um ris co_um ri so, vem dan çar, meu po vo!','4/1 4/1 4/2 6/2 4/2 5/1 5/1 5/2 5/1 5/2 4/1','UM RISCO, UM RISO, VEM DANÇAR, MEU POVO!',diz='Um risco, um riso, vem dançar, meu povo!')
    f.fala('k',k+4,0,'Po de_a pa gar, o ri so não sai!','5/1 5/1 6/2 5/4 3/1 3/1 3/1 2/1 1/4','PODE APAGAR, O RISO NÃO SAI!',diz='Pode apagar, o riso não sai!'); f.fala('k',k+6,0,'A li nha tre me, mas e la não cai!','4/1 4/1 4/2 6/2 4/2 5/1 5/1 2/1 2/1 1/4')
canto6(54)
f.caminho(54,'C.B.C.B.|L...L...|S.S.S.S.|5...5...|C.B.C.B.|L.L.L...|S.S.C.C.|6...6...|')
f.parte('final',8,E2,e=4,prato=1); canto6(62)
f.caminho(62,'CCB.CCB.|L.L.S.S.|2...2...|5...5...|CCB.CCB.|L.L.S.S.|1.1.6...|2.4.6...|')
f.parte('fim',4,'E A B E',e=3); f.fala('b',70,0,'IS SO... FAZ... CÓ CE GAS!','3/1 1/2 r/1 3/2 r/2 4/1 3/1 1/3','ISSO... FAZ... CÓCEGAS!',diz='Isso... faz... cócegas!')
# ---------- créditos (volta mudado)
f=Fase('fim','TODO MUNDO NA LINHA',100,55); F.append(f); f.jeito=j_padaria
f.parte('fala',2,'G D',e=1); f.fala('k',0,0,'Ca be to do mun do na li nha!','5,/1 5,/1 1/1 1/1 3/2 1/2 2/2 4/2 2/2')
f.parte('canta',8,'G Em C D G Em C-D G',e=3,mel=TEMA+' '+TEMB,inst=i_fol)
f.fala('k',2,0,'Ky o na ra! An da na li nha!','5/1 5/1 6/2 5/4 3/1 3/1 2/2 3/2 1/2','KYONARA! ANDA NA LINHA!',diz='Quionara! Anda na linha!'); f.fala('k',4,0,'Quem ri tam bém ca i, le van ta_e ca mi nha!','4/1 4/1 6/1 4/1 6/2 4/2 5/1 5/1 5/1 5/1 2/2 5/2','QUEM RI TAMBÉM CAI, LEVANTA E CAMINHA!',diz='Quem ri também cai, levanta e caminha!')
f.fala('k',6,0,'Ky o na ra! Sor ri so tor to!','5/1 5/1 6/2 5/4 3/1 3/1 2/2 3/2 1/2','KYONARA! SORRISO TORTO!',diz='Quionara! Sorriso torto!'); f.fala('k',8,0,'Um tra ço no_es cu ro já é_um con for to!','4/1 4/1 6/1 4/1 5/2 5/2 2/1 2/1 2/1 1/2 1/2','UM TRAÇO NO ESCURO JÁ É UM CONFORTO!',diz='Um traço no escuro já é um conforto!')
f.parte('fim',3,'C-D G G',e=2); f.fala('k',10,0,'A té a ma nhã!','6,/1 1/2 2/1 2/2 1/5','ATÉ AMANHÃ!')

if __name__=='__main__':
    for f in F: print(f.id,f.tot,'comp',round(f.t(f.tot),1),'s',len(f.mapa),'obst',len(f.falas),'falas', 'vozes',round(min(n[0] for a in f.falas for n in a['notas'])),round(max(n[0] for a in f.falas for n in a['notas'])))
