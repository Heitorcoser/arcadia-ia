"""Folha de efeitos: cada som pensado como um objeto. Uso: python3 sons.py [pasta do jogo]"""
import json,os,subprocess,sys
import numpy as np, soundfile as sf
from banda import *
OUT=sys.argv[1] if len(sys.argv)>1 else os.path.dirname(os.path.abspath(__file__))+'/../'
rng=np.random.default_rng(12)
def soma(*p):
    n=max(int(t*R)+len(y) for t,y in p); o=np.zeros(n)
    for t,y in p: k=int(t*R); o[k:k+len(y)]+=y
    return o
def garganta(f0,formas,sopro=.15):
    """pulso de garganta passando por ressonâncias; f0 em Hz por amostra"""
    n=len(f0); fa=np.cumsum(f0*(1+.02*filtro(rng.standard_normal(n),'low',60)*6))/R%1; g=np.where(fa<.6,np.sin(np.pi*fa/.6)**2,0); g=np.diff(g,prepend=0)*8+filtro(rng.standard_normal(n),'band',[600,5000])*sopro
    return sum(a*filtro(g,'band',[f*.86,f*1.16]) for f,a in formas)
S={}
t=T(.09); S['passo']=(np.sin(2*np.pi*np.cumsum(70+80*np.exp(-t/.012))/R)*np.exp(-t/.022)+filtro(ruido(len(t)),'band',[500,2600])*np.exp(-t/.008)*.35,.4)
t=T(.22); S['pulo']=(filtro(ruido(len(t)),'band',[500,1800])*np.hanning(len(t))*.8+np.sin(2*np.pi*np.cumsum(190+520*(t/.22)**.8)/R)*np.hanning(len(t))*.35,.35)
t=T(.7); S['mola']=(np.sin(2*np.pi*np.cumsum(210+150*np.exp(-t/.25)*np.sin(2*np.pi*17*t))/R)*np.exp(-t/.2)+.4*np.sin(2*np.pi*np.cumsum(560+330*np.exp(-t/.2)*np.sin(2*np.pi*17*t))/R)*np.exp(-t/.11),.45)
def au(d,f): u=np.linspace(0,1,int(d*R)); return garganta(f*(.75+.5*np.sin(np.pi*u)**.7),[(620,1),(1150,.8),(2500,.35)],.5)*np.sin(np.pi*u)**.5
S['cao']=(soma((0,au(.13,330)),(.2,au(.16,300))),.55)
def co(d,f,k): u=np.linspace(0,1,int(d*R)); return garganta(f*(1+k*u),[(900,1),(1700,.9),(3100,.4)],.25)*np.minimum(1,u*14)*(1-u)**.6
S['galinha']=(soma((0,co(.06,420,.1)),(.11,co(.06,440,.1)),(.22,co(.26,470,.75))),.45)
S['bom']=(triangulo(0,True),.35)
bo=T(.4); S['erro']=(ataque(np.sin(2*np.pi*np.cumsum(160+90*np.sin(2*np.pi*9*bo)*np.exp(-bo/.14)+120*np.exp(-bo/.05))/R)*np.exp(-bo/.11)+filtro(ruido(len(bo)),'band',[300,1600])*np.exp(-bo/.03)*.5,2),.6)
S['forno']=(modos(1650,.5,[(1,1,.16),(2.7,.4,.07),(4.4,.2,.03)]),.45); t=T(.12); S['pao']=(filtro(ruido(len(t)),'low',900)*np.exp(-t/.03),.6)
S['chute']=(bumbo()[:int(.2*R)]*solta(np.ones(int(.2*R)),60)+filtro(ruido(int(.2*R)),'band',[500,2200])*np.exp(-T(.2)/.015)*.4,.7)
S['apito']=(assobio(86,.16)+assobio(90,.16),.18); ap=T(1.2); S['tunel']=(filtro(ruido(len(ap)),'low',500)*np.minimum(1,ap/.1)*np.minimum(1,(1.2-ap)/.4)*(1+.4*np.sin(2*np.pi*9*ap)),.5)
ex=T(.55); S['apaga']=(filtro(ruido(len(ex)),'band',[500,2600])*np.abs(np.sin(2*np.pi*5.5*ex))**.6*np.hanning(len(ex)),.6); S['risco']=(filtro(ruido(int(.12*R)),'band',[2200,7000])*np.hanning(int(.12*R)),.4)
S['sobe']=(np.concatenate([kalimba(m,.11) for m in (67,71,74,79)]+[kalimba(83,.8)]),.5); S['desce']=(np.concatenate([marimba(m,.09) for m in (67,64,60)]+[marimba(55,.4)]),.5)
S['lapis']=(filtro(ruido(int(.05*R)),'band',[1800,6500])*np.hanning(int(.05*R)),.35); S['escolhe']=(kalimba(76,.3),.45); S['volta']=(kalimba(67,.3),.4)
S['palmas']=(soma(*[(k,palma(i%5)) for i,k in enumerate(np.random.default_rng(5).uniform(0,1.3,34))]),.5)
folha=[]; M={}; pos=0
for n,(y,v) in S.items():
    y=solta(ataque(np.array(y,float).copy(),.5),8); y=y/np.abs(y).max()*v; M[n]=[round(pos/R,4),round(len(y)/R,3)]; g=np.zeros(int(.08*R)); folha+=[y,g]; pos+=len(y)+len(g)
y=np.concatenate(folha); a=np.zeros(int(.5*R)); k=int(.05*R); a[k-1:k+2]=[.35,.95,.35]; sf.write('/tmp/sons.wav',np.concatenate([a,y]),R); os.makedirs(OUT+'dados',exist_ok=True)
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/sons.wav','-codec:a','libmp3lame','-b:a','72k','-ac','1',OUT+'som/sons.mp3'],check=True); json.dump(M,open(OUT+'dados/sons.json','w'),separators=(',',':')); print(M)
