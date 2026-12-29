"""As músicas. Um tema só (o "tema da Shizuka": resposta seca, depois a volta macia), vestido de sete jeitos.
   python3 musicas.py casa oficina ...   -> ../som/musica/<nome>.mp3 e o tempo da volta em ../js/tempos.js (junta.py)"""
import sys,os,json,subprocess,numpy as np
from banda import *
N=dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11)
Q={'':[0,4,7],'m':[0,3,7],'7':[0,4,7,10],'m7':[0,3,7,10],'M7':[0,4,7,11],'6':[0,4,7,9],'9':[0,4,7,14],'sus':[0,5,7],'m6':[0,3,7,9]}
def cif(c):
    r=N[c[0]];c=c[1:]
    if c[:1] in '#b' and c: r+=1 if c[0]=='#' else -1;c=c[1:]
    return r%12,Q[c]
def nota(s): # 'G4' 'F#5'
    b=N[s[0]];i=1
    if s[1] in '#b': b+=1 if s[1]=='#' else -1;i=2
    return b+12*(int(s[i:])+1)
def mel(s):
    o=[];t=0
    for p in s.replace('|',' ').split():
        a,l=p.split('/');l=float(l)
        if a!='r': o.append((t,nota(a),l))
        t+=l
    return o,t
def voz(ac,base=52):  # abre o acorde perto da mão
    r,q=ac;return [base+((r+x-base)%12)+(12 if i>2 else 0) for i,x in enumerate(q)]
# o tema, em sol maior, colcheias. A = seca (tsun). B = macia (dere). A última nota só chega no final.
TA='D5/1 D5/1 r/1 B4/1 E5/1 D5/1 r/2 | C5/1 C5/1 r/1 A4/1 D5/1 C5/1 r/2 | B4/1.5 C5/.5 D5/2 G5/3 F#5/1 | E5/2 D5/1 B4/1 A4/4'
TB='B4/1 C5/1 D5/2 G5/4 | F#5/1 E5/1 D5/2 B4/4 | C5/1 D5/1 E5/2 A5/3 G5/1 | F#5/2 E5/2 D5/4'
TF='B4/1 C5/1 D5/2 G5/4 | F#5/1 E5/1 D5/2 B4/4 | C5/1 D5/1 E5/2 F#5/3 A5/1 | G5/8'
CA='G Em7 C D';CB='G B7 C D7'
class M:
    def __init__(s,bpm,comp,sw=0): s.b=60/bpm;s.comp=comp;s.d=comp*4*s.b;s.m=Mesa(s.d*2+3);s.sw=sw;s.g=np.random.default_rng(comp*7+int(bpm))
    def t(s,comp,col): 
        c=col+(s.sw if abs(col%2-1)<.01 else 0);return (comp*4+c/2)*s.b
    def p(s,x,comp,col,vol,pan=0,eco=.12,hum=.006):
        for v in (0,1): s.m.poe(x,max(0,s.t(comp+v*s.comp,col)+s.g.normal(0,hum)),vol*(1+s.g.normal(0,.06)),pan,eco)
    def melodia(s,txt,comp,ins,vol,pan=0,eco=.25,tr=0,d=1.4,dob=0):
        o,_=mel(txt)
        for i,(t,n,l) in enumerate(o):
            s.p(ins(n+tr,max(.35,l*s.b/2*d),i%3),comp,t,vol,pan,eco,.009)
            if dob: s.p(ins(n+tr+dob,max(.35,l*s.b/2*d),(i+1)%3),comp,t,vol*.35,-pan,eco,.012)
    def salva(s,nome,alvo=.17):
        y=s.m.fim(1.3,alvo);a=int((s.d-.3)*R);y=y[a:a+int((s.d+.6)*R)]
        o='../som/musica/';os.makedirs(o,exist_ok=True)
        subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar','44100','-ac','2','-i','-','-b:a','96k',o+nome+'.mp3'],input=y.astype(np.float32).tobytes(),check=True);json.dump(round(s.d,5),open(f'.{nome}.json','w'));print(nome,round(s.d,2))
def dedilha(s,C,comp,vol,ins=violao,padrao=(0,2,3,1,2,3,1,2),base=52,pan=-.25,passo=1,d=1.5):
    for i,c in enumerate(C):
        v=voz(cif(c),base);v=v+[v[0]+12,v[1]+12]
        for k,q in enumerate(padrao):
            if q is not None: s.p(ins(v[q%len(v)],d,k%3),comp+i,k*passo,vol*(1.15 if k==0 else 1),pan,.2)
def batida(s,C,comp,vol,cols,ins=violao,base=52,pan=-.25,d=.9):
    for i,c in enumerate(C):
        for k,(col,f) in enumerate(cols):
            for j,n in enumerate(voz(cif(c),base)): s.p(ins(n,d,(k+j)%3),comp+i,col+j*.05,vol*f,pan,.12,.003)
def grave(s,C,comp,vol,cols,d=.7):
    for i,c in enumerate(C):
        r=cif(c)[0];n=36+(r-4)%12+4
        for col,x in cols: s.p(baixo(n+x,d,0),comp+i,col,vol,0,.03,.003)
def tapete(s,C,comp,vol,base=57):
    for i,c in enumerate(C):
        for n in voz(cif(c),base): s.p(cama(n,4*s.b+.5),comp+i,0,vol,.2*((n%3)-1),.3,0)
def lofi(s,comp,n,v=1):
    for i in range(comp,comp+n):
        for col in (0,5): s.p(bumbo(i),i,col,.5*v,0,.04)
        for col in (2,6): s.p(vassoura(i+col),i,col,.32*v,.1,.12)
        for col in range(8): s.p(ganza(col,.03),i,col,(.09 if col%2 else .05)*v,.35,.05)
def casa():
    s=M(92,16,.16);A=CA.split();B=CB.split();C=A+B+['C','D','Bm7','Em7','C','D7','G6','G6']
    batida(s,C,0,.17,[(0,1),(3,.7),(6,.85)],violao,54,-.3);grave(s,C,0,.55,[(0,0),(3,7),(6,0)]);lofi(s,0,16)
    s.melodia(TA,0,pianinho,.36,.2);s.melodia(TB,4,pianinho,.36,.2);s.melodia('E5/2 D5/1 C5/1 F#5/2 E5/1 D5/1 | r/1 D5/1 B4/1 D5/1 G5/4',8,kalimba,.42,.1);s.melodia('F#5/1 F#5/1 r/1 D5/1 G5/1 E5/1 r/2 | r/8 | B4/1 C5/1 D5/2 r/4 | r/4 D5/1 D5/1 r/2',10,pianinho,.34,.2)
    for i in (3,7,11,15): s.p(vidro(79,2),i,4,.06,-.5,.5)
    s.salva('casa')
def oficina():
    s=M(116,16,.12);C=['E','E','A','E','A','B7','E','B7']*2;C=['G','G','C','G','C','D7','G','D7','Em7','Em7','C','C','Am7','D7','G','D7']
    grave(s,C,0,.55,[(0,0),(2,4),(4,7),(6,9)],.45);batida(s,C,0,.15,[(1,1),(3,.8),(5,1),(7,.8)],cavaco,57,-.35,.3)
    for i in range(16):
        for c in (0,4): s.p(bumbo(i),i,c,.55,0,.04)
        for c in (2,6): s.p(caixa(i),i,c,.22,.05,.12)
        for c in (3,7): s.p(agogo(88 if c==3 else 93,.3),i,c,.12,.5,.2)          # chave de boca na bancada
        if i%4==3: s.p(reco(.22,9),i,6,.16,-.5,.15)                               # catraca
    s.melodia(TA,0,marimba,.42,.2,.15);s.melodia(TA.replace('A4/4','D5/4'),4,marimba,.42,.2,.15,dob=-12)
    s.melodia('E5/1 G5/1 r/1 E5/1 G5/1 B5/1 r/2 | B5/1 A5/1 G5/1 E5/1 r/4 | C5/1 E5/1 r/1 C5/1 E5/1 G5/1 r/2 | G5/1 F#5/1 E5/1 C5/1 r/4 | A4/1 C5/1 E5/2 G5/2 E5/2 | F#5/2 D5/2 A5/4 | G5/1 G5/1 r/1 D5/1 B5/1 G5/1 r/2 | r/4 D5/1 D5/1 r/2',8,marimba,.38,.2,.15);s.salva('oficina')
def chuva():
    s=M(80,12);C=['Em7','C','G','D']*3
    dedilha(s,C,0,.24,kalimba,(0,2,1,3,2,4,3,1),64,.3);tapete(s,C,0,.10);grave(s,C,0,.4,[(0,0),(5,7)],1.1)
    s.melodia(TB,4,pianinho,.3,-.2,.4);s.melodia('B4/3 D5/1 E5/4 | D5/3 C5/1 G4/4 | B4/2 C5/2 D5/4 | A4/8',8,vidro,.2,-.1,.5)
    for i in range(12):
        for c in (2,6): s.p(vassoura(i),i,c,.13,.1,.2)
    x=filtro(ruido(int((s.d*2+4)*R)),'band',[900,6500],1)*.035;s.m.L+=x[:len(s.m.L)];s.m.D+=np.roll(x,911)[:len(s.m.D)]
    s.salva('chuva',.13)
def triste():
    s=M(60,8);C=['Em','C','G','D','Em','C','Am7','B7'];tapete(s,C,0,.12,52);grave(s,C,0,.25,[(0,0)],2)
    s.melodia('B4/2 B4/1 G4/1 A4/4 | G4/2 G4/1 E4/1 F#4/4 | D4/1 G4/1 B4/2 D5/4 | C5/2 B4/2 A4/4 | B4/2 B4/1 G4/1 A4/4 | G4/2 E4/2 C5/4 | B4/2 A4/2 G4/2 A4/2 | F#4/8',0,vidro,.3,0,.6,tr=12);s.salva('triste',.10)
def ternura():
    s=M(72,16);C=CB.split()+['Em7','C','G','D']+['C','D','Bm7','Em7','Am7','D7','G','G']
    dedilha(s,C,0,.26,violao,(0,2,3,4,3,2,3,1),50);tapete(s,C,0,.075);grave(s,C,0,.34,[(0,0),(4,7)],1.2)
    s.melodia(TB,0,pianinho,.32,.15,.4);s.melodia('B4/3 D5/1 G5/4 | E5/3 D5/1 C5/4 | B4/2 D5/2 G5/2 B5/2 | A5/8',4,vidro,.2,.2,.5);s.melodia('E5/2 G5/2 F#5/2 A5/2 | D5/3 F#5/1 G5/4 | E5/2 C5/2 F#5/2 D5/2 | r/8',8,pianinho,.3,.15,.4);s.melodia(TF.split('|',2)[2],14-2,pianinho,.0) if 0 else None
    s.salva('ternura',.13)
def festa():
    s=M(126,16);C=['G','C','G','D7','G','C','D7','G','Em7','C','G','D7','C','D7','G','G']
    grave(s,C,0,.5,[(0,0),(3,7),(4,0),(7,7)],.4);batida(s,C,0,.17,[(2,1),(3,.6),(6,1)],cavaco,57,-.35,.25)
    for i in range(16):
        s.p(surdo(i),i,0,.4,0,.08);s.p(surdo(i,80),i,4,.45,0,.08)
        for c in (3,6,7): s.p(tamborim(c),i,c,.18,.4,.1)
        for c in (2,6): s.p(palma(i),i,c,.2,-.2,.15)
        for c in range(8): s.p(platinela(c),i,c,.06 if c%2 else .09,.5,.08)
        if i%2: s.p(triangulo(i),i,6,.07,-.5,.2)
    s.melodia(TA,0,marimba,.42,.15,.15,dob=12);s.melodia('D5/1 D5/1 r/1 B4/1 E5/1 D5/1 r/2 | E5/1 E5/1 r/1 C5/1 G5/1 E5/1 r/2 | F#5/1 F#5/1 A5/1 F#5/1 D5/2 A4/2 | G5/4 r/4',4,marimba,.42,.15,.15,dob=12)
    s.melodia('G5/2 E5/1 G5/1 B5/2 A5/2 | G5/2 E5/1 C5/1 E5/4 | D5/2 B4/1 D5/1 G5/2 B5/2 | A5/4 F#5/4 | E5/2 G5/2 C5/1 E5/1 G5/2 | F#5/2 A5/2 D5/1 F#5/1 A5/2 | G5/1 G5/1 r/1 D5/1 B5/1 G5/1 r/2 | G5/2 r/6',8,fole,.26,.1,.15,d=.9);s.salva('festa')
def final():
    s=M(88,16,.06);C=CA.split()+CB.split()+['C','D','Bm7','Em7','Am7','D7','G','G']
    dedilha(s,C,0,.2,violao,(0,2,3,4,3,2,3,1),50);tapete(s,C,0,.08);grave(s,C,0,.45,[(0,0),(3,7),(4,0)],.9)
    for i in range(4,16):
        s.p(bumbo(i),i,0,.4,0,.05);s.p(bumbo(i),i,5,.3,0,.05);s.p(vassoura(i),i,2,.28,.1,.15);s.p(caixa(i,.5),i,6,.13,.1,.2)
        for c in range(8): s.p(ganza(c,.03),i,c,.07 if c%2 else .04,.35,.05)
    s.melodia(TA,0,pianinho,.34,.15,.35);s.melodia(TB,4,pianinho,.34,.15,.35,dob=-12);s.melodia('E5/2 G5/2 F#5/2 A5/2 | D5/3 F#5/1 G5/4',8,assobio2,.12,.1,.4,d=1)
    s.melodia('C5/1 D5/1 E5/2 F#5/3 A5/1 | r/8 | G5/8',12,pianinho,.38,.1,.4,dob=12) if 0 else s.melodia('C5/1 D5/1 E5/2 A5/2 G5/2 | F#5/3 A5/1 D5/4 | G5/8 | r/8',12,pianinho,.38,.1,.4,dob=12)
    for n,c in ((67,0),(71,1),(74,2),(79,3),(83,4)): s.p(vidro(n+12,2.5),14,c,.08,.3,.6)
    s.salva('final',.16)
assobio2=lambda m,d,v=0: assobio(m,d)
if __name__=='__main__':
    for n in sys.argv[1:]: globals()[n]()
