"""Os sons da casa: madeira, metal, água, frigideira, gato, motor. python3 sons.py -> ../som/efeitos/*.mp3"""
import os,subprocess,numpy as np
from banda import *
O='../som/efeitos/';os.makedirs(O,exist_ok=True)
def poe(b,x,t,v=1):
    i=int(t*R);x=x[:max(0,len(b)-i)];b[i:i+len(x)]+=x*v;return b
def vaz(d): return np.zeros(int(d*R))
def env(t,a,q): return np.minimum(1,t/a)*np.exp(-t/q)
def estalo(q=.006,b=(1500,8000)): t=T(.05);return filtro(ruido(len(t)),'band',b)*np.exp(-t/q)
def salva(n,x,pico=.7,volta=0):
    if not volta: x=solta(x.copy(),12)
    x=x/np.abs(x).max()*pico
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar','44100','-ac','1','-i','-','-b:a','64k',O+n+'.mp3'],input=x.astype(np.float32).tobytes(),check=True)
def volta(x,d,c=.25): # emenda macia do fim com o começo; a sobra vai nas pontas
    n=int(d*R);k=int(c*R);y=x[:n].copy();y[:k]=y[:k]*np.linspace(0,1,k)+x[n:n+k]*np.linspace(1,0,k);return np.concatenate([y[-int(.2*R):],y,y[:int(.2*R)]])
S={}
def som(f): S[f.__name__]=f;return f
@som
def toque(): x=vaz(.12);poe(x,modos(520,.1,[(1,1,.018),(2.4,.5,.01),(4.1,.25,.006)]),0);poe(x,estalo(.004),0,.35);return x,.4
@som
def papel():
    t=T(.32);n=filtro(ruido(len(t)),'band',[1800,9000]);e=np.sin(np.pi*np.clip(t/.3,0,1))**1.5*(1+.7*np.sin(2*np.pi*23*t+3*np.sin(40*t)));return n*e,.3
@som
def certo():
    x=vaz(1.3)
    for i,m in enumerate((79,83,86,91)): poe(x,kalimba(m,.9),i*.075,.8)
    return x,.5
@som
def errado(): x=vaz(.5);poe(x,modos(170,.4,[(1,1,.07),(1.52,.6,.05),(2.7,.3,.03)]),0);poe(x,modos(140,.4,[(1,1,.08),(1.52,.6,.05)]),.13);poe(x,estalo(.01,(300,2000)),0,.5);return x,.5
@som
def coracao(): x=vaz(.7);poe(x,surdo(0,58)[:int(.3*R)],0,.8);poe(x,surdo(0,50)[:int(.3*R)],.19,.6);poe(x,kalimba(86,.5),.02,.15);return x,.55
@som
def flagra(): x=vaz(.9);[poe(x,vidro(m,.8),0,.5) for m in (74,75,80)];poe(x,estalo(.02,(700,5000)),0,.8);return x,.45
@som
def catraca(): x=vaz(.07);poe(x,modos(2300,.06,[(1,1,.007),(1.61,.6,.005),(2.7,.4,.004)]),0);poe(x,estalo(.004,(2500,9000)),0,.7);return x,.35
@som
def firme(): x=vaz(.5);poe(x,modos(840,.4,[(1,1,.09),(2.31,.6,.06),(3.9,.35,.04),(6.2,.2,.02)]),0);poe(x,modos(190,.2,[(1,1,.04)]),0,.9);poe(x,estalo(.006),0,.6);return x,.6
@som
def espana(): x=vaz(.55);[poe(x,modos(1500+rng.uniform(-300,500),.06,[(1,1,.01),(1.7,.6,.006)]),k*.028,.9-k*.05) for k in range(13)];return x,.5
@som
def solta_oleo(): t=T(.4);return filtro(ruido(len(t)),'low',900)*env(t,.05,.1),.3
@som
def fritar():
    n=int(3.4*R);x=filtro(ruido(n),'band',[3500,11000])*.12
    for i in range(330): poe(x,estalo(rng.uniform(.001,.006),(2000,10000)),rng.uniform(0,3.3),rng.uniform(.1,.8))
    return volta(x,3.),.3,1
@som
def vira(): x=vaz(.5);t=T(.18);poe(x,filtro(ruido(len(t)),'band',[600,3500])*np.sin(np.pi*t/.18)**2,0,.5);poe(x,estalo(.03,(2500,9000)),.27,1);poe(x,modos(210,.15,[(1,1,.03)]),.27,.5);return x,.45
@som
def ovo(): x=vaz(.4);[poe(x,estalo(.004,(1200,6000)),t,v) for t,v in((0,1),(.03,.6),(.07,.8),(.09,.4))];t=T(.2);poe(x,filtro(ruido(len(t)),'low',700)*env(t,.02,.05),.16,.9);return x,.45
@som
def faca(): x=vaz(.12);poe(x,modos(330,.1,[(1,1,.02),(2.2,.5,.012)]),0);poe(x,estalo(.005,(2000,7000)),0,.5);return x,.4
@som
def pingo(): t=T(.14);f=700+900*(t/.14)**1.6;return np.sin(2*np.pi*np.cumsum(f)/R)*env(t,.004,.035),.35
@som
def agua():
    n=int(2.4*R);x=filtro(ruido(n),'band',[500,3500])*.15*(1+.4*np.sin(2*np.pi*3*np.arange(n)/R))
    for i in range(80):
        d=rng.uniform(.03,.08);t=T(d);f=rng.uniform(380,1100)*(1+t/d*.7);poe(x,np.sin(2*np.pi*np.cumsum(f)/R)*np.sin(np.pi*t/d)**2,rng.uniform(0,2.3),rng.uniform(.1,.45))
    return volta(x,2.),.35,1
@som
def splash(): t=T(.8);x=filtro(ruido(len(t)),'band',[350,5000])*env(t,.03,.16);[poe(x,(lambda q:np.sin(2*np.pi*np.cumsum(rng.uniform(500,1200)*(1+q*6))/R)*env(q,.004,.02))(T(.08)),rng.uniform(.1,.6),.25) for _ in range(12)];return x,.55
@som
def chuvinha():
    n=int(4.4*R);x=filtro(ruido(n),'band',[700,7500],1)*.10
    for i in range(500): poe(x,estalo(rng.uniform(.001,.003),(1500,7000)),rng.uniform(0,4.3),rng.uniform(.05,.4))
    return volta(x,4.),.3,1
@som
def disco(): x=vaz(.18);poe(x,modos(1150,.15,[(1,1,.02),(1.9,.6,.013),(3.3,.3,.008)]),0);poe(x,estalo(.004),0,.6);return x,.5
@som
def tabela(): x=vaz(.15);poe(x,modos(430,.12,[(1,1,.02),(2.6,.5,.01)]),0);return x,.35
@som
def gol(): x=vaz(1.);poe(x,modos(230,.2,[(1,1,.05),(1.7,.5,.03)]),0);[poe(x,agogo(m,.4),.12+i*.09,.5) for i,m in enumerate((79,83,86,86))];return x,.5
@som
def ronrom():
    n=int(3.4*R);t=np.arange(n)/R;r=np.sin(2*np.pi*.62*t);p=np.maximum(0,np.sin(2*np.pi*np.cumsum(25+2.5*r)/R))**6
    return volta(filtro(ruido(n),'band',[70,420],1)*p*(.7+.3*r)+filtro(ruido(n),'band',[900,2500],1)*p*.05,3.2,.1),.5,1
def _miau(d,f0,abre):
    t=T(d);u=t/d;f=f0*(1+.22*np.sin(np.pi*u**.7)-.18*u**3)*(1+.008*np.sin(2*np.pi*7*t));ph=2*np.pi*np.cumsum(f)/R;F1=400+abre*np.sin(np.pi*u)**1.2;F2=2300-900*u;y=np.zeros(len(t))
    for h in range(1,16): a=f*h;y+=np.sin(ph*h)*(np.exp(-((a-F1)/260)**2)+.55*np.exp(-((a-F2)/420)**2)+.12*np.exp(-((a-3600)/600)**2)+.02)
    y+=filtro(ruido(len(t)),'band',[1500,5000])*.06;return y*np.minimum(1,t/.05)*np.minimum(1,(d-t)/.16)
@som
def miau(): return _miau(.62,560,650),.4
@som
def miadinha(): return _miau(.3,680,350),.35
@som
def bravo_gato(): t=T(.5);return filtro(ruido(len(t)),'band',[2200,8500])*np.minimum(1,t/.03)*np.minimum(1,(.5-t)/.2)*(1+.3*np.sin(2*np.pi*33*t)),.3
def _motor(d,f,forca=1):
    t=T(d);ph=np.cumsum(f if np.ndim(f) else np.full(len(t),f))/R;y=np.zeros(len(t));k=np.floor(ph);w=ph-k;jit=np.random.default_rng(4).uniform(.75,1.1,int(k.max())+2)[k.astype(int)]
    y=np.exp(-w*7)*np.sin(2*np.pi*w*3.1)*jit;y=y+filtro(ruido(len(t)),'band',[120,1800],1)*np.exp(-w*9)*.5*forca;y=filtro(np.tanh(y*1.8),'low',1500,2);return y+.4*np.sin(2*np.pi*ph)
@som
def quase(): d=1.1;t=T(d);y=_motor(d,9+3*np.sin(9*t),.8)*np.minimum(1,(d-t)/.3);return y,.6
@som
def pegou(): d=2.6;t=T(d);f=np.interp(t,[0,.5,.8,1.1,1.6,2.6],[9,11,38,62,44,24]);return _motor(d,f)*np.minimum(1,(d-t)/.12),.7
@som
def motor(): return volta(_motor(3.6,24.),24*3/24.,.2),.45,1
@som
def foguete(): d=.95;t=T(d);f=900+1500*(t/d)**.6;y=np.sin(2*np.pi*np.cumsum(f*(1+.02*np.sin(2*np.pi*19*t)))/R)*.35+filtro(ruido(len(t)),'band',[1500,6000])*.4;return y*np.sin(np.pi*np.clip(t/d,0,1))**.7*np.linspace(1,.25,len(t)),.25
@som
def estouro():
    t=T(2.);x=np.sin(2*np.pi*np.cumsum(48+60*np.exp(-t/.05))/R)*np.exp(-t/.25)+filtro(ruido(len(t)),'low',700)*np.exp(-t/.2)*.9
    for i in range(130): poe(x,estalo(.004,(2500,9000)),.25+rng.exponential(.35),rng.uniform(.03,.25))
    return x,.65
@som
def porta(): x=vaz(.7);t=T(.35);poe(x,filtro(ruido(len(t)),'band',[300,900])*np.sin(np.pi*t/.35)*(1+.8*np.sin(2*np.pi*17*t)),0,.25);poe(x,modos(120,.3,[(1,1,.06),(2.3,.5,.03)]),.36);poe(x,estalo(.008,(900,5000)),.36,.5);return x,.5
@som
def passo(): x=vaz(.15);poe(x,modos(105,.13,[(1,1,.025)]),0);poe(x,estalo(.008,(400,2500)),0,.35);return x,.3
@som
def louca(): x=vaz(.5);poe(x,modos(1900,.45,[(1,1,.12),(1.47,.6,.08),(2.6,.3,.05)]),0);poe(x,modos(2100,.3,[(1,1,.08)]),.08,.5);return x,.3
@som
def estrela(): x=vaz(1.1);poe(x,vidro(91,1),0,.7);poe(x,vidro(98,.9),.06,.5);return x,.4
if __name__=='__main__':
    V={}
    for n,f in S.items():
        o=f();salva(n,o[0],o[1],len(o)>2)
        if len(o)>2: V[n]=round(len(o[0])/R-.4,5)
    import json,glob
    M={os.path.basename(p)[1:-5]:json.load(open(p)) for p in glob.glob('.*.json')}
    open('../js/tempos.js','w').write('/* Feito por estudio/sons.py: quanto dura a volta de cada música e de cada som contínuo, em segundos. */\nexport const MUSICAS = '+json.dumps(M)+';\nexport const VOLTAS = '+json.dumps(V)+';\nexport const EFEITOS = '+json.dumps(list(S))+';\n')
    print(len(S),V,M)
