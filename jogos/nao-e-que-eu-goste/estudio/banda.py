"""Instrumentos feitos por conta: corda, madeira, pele, metal, fole. Nada de onda quadrada nem dente de serra."""
import numpy as np, functools
from scipy.signal import lfilter, butter, sosfilt, fftconvolve
R=44100; rng=np.random.default_rng(7)
hz=lambda m:440*2**((m-69)/12)
def T(d): return np.arange(int(d*R))/R
def filtro(x,tipo,f,o=2):
    f=np.array(f)/(R/2); return sosfilt(butter(o,np.clip(f,1e-4,.99),tipo,output='sos'),x)
def ruido(n): return rng.standard_normal(n)
def modos(f,d,M):
    t=T(d); return sum(a*np.sin(2*np.pi*f*r*(1+rng.normal(0,.0015))*t+rng.uniform(0,.4))*np.exp(-t/q) for r,a,q in M)
def ataque(x,ms=2):
    n=int(ms*R/1000); x[:n]*=np.linspace(0,1,n); return x
def solta(x,ms=15):
    n=min(len(x),int(ms*R/1000)); x[-n:]*=np.linspace(1,0,n); return x
@functools.lru_cache(4000)
def corda(m,d,brilho=.5,vida=.6,var=0,pal=.18):
    f=hz(m); P=R/f; N=int(P-.5); fr=P-.5-N; g=10**(-3/(vida*f*3.2)) if vida else .99
    n=int(d*R); x=np.zeros(n); e=ruido(N+2); e=filtro(e,'low',900+9000*brilho,1); e-=e.mean(); k=int(N*pal)+1; e=e-np.roll(e,k)*.9; x[:len(e)]=e/np.abs(e).max()
    a=np.zeros(N+3); a[0]=1; b=.5
    a[N]-=g*(1-fr)*b; a[N+1]-=g*((1-fr)*(1-b)+fr*b); a[N+2]-=g*fr*(1-b)
    y=lfilter([1.],a,x); y=solta(y,40); return y/np.abs(y).max()
def cavaco(m,d=.5,v=0): y=corda(m,d,.75,.28,v,.12); return filtro(y,'high',350,1)
def violao(m,d=1.2,v=0): return corda(m,d,.42,.8,v)
def baixo(m,d=.5,v=0):
    t=T(d); y=corda(m,d,.10,.7,v,.3)*.6+np.sin(2*np.pi*hz(m)*t)*np.exp(-t/.5)*.75; return solta(ataque(filtro(y,'low',900,1),3),30)
def kalimba(m,d=.9,v=0): return ataque(modos(hz(m),d,[(1,1,.35),(2.01,.12,.18),(5.42,.22,.05),(8.9,.07,.02)]),1)
def marimba(m,d=.6,v=0): return ataque(modos(hz(m),d,[(1,1,.16),(3.93,.28,.05),(9.2,.09,.015)]),1)
def pianinho(m,d=.9,v=0): return ataque(modos(hz(m),d,[(1,1,.3),(2.76,.35,.16),(5.4,.2,.07),(8.93,.1,.03)]),1)
def vidro(m,d=2.,v=0): return ataque(modos(hz(m),d,[(1,1,.8),(2.32,.25,.5),(4.25,.12,.25),(6.63,.05,.1)]),6)
def fole(m,d,v=0,b=.5):
    t=T(d+.08); o=np.zeros(len(t)); vb=1+.004*np.sin(2*np.pi*5.1*t+v)
    for det in (-.0025,.003):
        ph=2*np.pi*np.cumsum(hz(m)*(1+det)*vb)/R
        for h in range(1,11): o+=np.sin(ph*h+h*h*.7+det*900)*[1,.6,.75,.35,.4,.18,.2,.1,.08,.05][h-1]*(b*1.1)**(h*.35)
    e=np.minimum(1,t/.03)*np.minimum(1,np.maximum(0,(d+.08-t))/.08); return o*e*.25*(1+.06*np.sin(2*np.pi*4.3*t))
def assobio(m,d,ant=None):
    t=T(d); al=hz(m); f=np.full(len(t),al); 
    if ant: f=al*(hz(ant)/al)**np.exp(-t/.03)
    f=f*(1+.008*np.sin(2*np.pi*5.5*t)*np.clip((t-.12)/.15,0,1)); y=np.sin(2*np.pi*np.cumsum(f)/R); s=filtro(ruido(len(t)),'band',[al*.8,min(al*1.3,18000)],1)*.10
    e=np.minimum(1,t/.035)*np.minimum(1,(d-t)/.05); return (y+s)*e
def cama(m,d):
    t=T(d); o=sum(np.sin(2*np.pi*hz(m)*h*(1+q)*t+h+q*999)*a for h,a in ((1,1),(2,.35),(3,.12)) for q in (-.002,.0017)); e=np.minimum(1,t/.35)*np.minimum(1,(d-t)/.35); return o*e*.3
def guitarra(ms,d,abafa=False,v=0):
    y=sum(corda(m,d,.7,.25 if abafa else 2.2,v+i,.15) for i,m in enumerate(ms)); 
    if abafa: y=y*np.exp(-T(d)[:len(y)]/.07)
    y=np.tanh(y*(5 if abafa else 7)); y=filtro(filtro(y,'low',3800,3),'high',90,2); return solta(y,25)*.7
# --- peles, madeiras e metais
def bumbo(v=0): t=T(.38); f=50+75*np.exp(-t/.028); y=np.sin(2*np.pi*np.cumsum(f)/R)*np.exp(-t/.13); c=filtro(ruido(len(t)),'band',[1200,4200])*np.exp(-t/.005)*.35; return ataque(y+c,1)
def surdo(v=0,f0=62): t=T(.7); f=f0+38*np.exp(-t/.05); y=np.sin(2*np.pi*np.cumsum(f)/R)*np.exp(-t/.24)+.35*np.sin(2*np.pi*np.cumsum(f*1.59)/R)*np.exp(-t/.1); c=filtro(ruido(len(t)),'low',900)*np.exp(-t/.02)*.5; return ataque(y+c,2)
def caixa(v=0,b=1): t=T(.24); y=modos(185,.24,[(1,.6,.05),(1.6,.4,.04)]); n=filtro(ruido(len(t)),'band',[1500,8000])*(np.exp(-t/.05)*.8+np.exp(-t/.012)*.6); return ataque(y*.7+n*b*.7,1)
def vassoura(v=0): t=T(.2); return ataque(filtro(ruido(len(t)),'band',[2200,9000])*np.exp(-t/.05)*np.minimum(1,t/.012)*.7,1)
def palma(v=0):
    t=T(.25); n=filtro(ruido(len(t)),'band',[900,3500]); e=sum((t>=k)*np.exp(-np.maximum(0,t-k)/q) for k,q in ((0,.006),(.011,.006),(.021,.007),(.032,.05))); return n*e*.8
def tamborim(v=0): t=T(.12); return ataque(modos(640,.12,[(1,1,.03),(1.83,.6,.02),(2.9,.4,.012)])+filtro(ruido(len(t)),'high',2500)*np.exp(-t/.006)*.5,1)
def ganza(v=0,l=.05): t=T(.14); return filtro(ruido(len(t)),'band',[5200,13000])*np.minimum(1,t/.012)*np.exp(-t/l)
def platinela(v=0): t=T(.22); return sum(np.sin(2*np.pi*f*t+f)*.22 for f in (6120,7340,8810,9970))*np.exp(-t/.045)*(1+.6*np.sin(2*np.pi*31*t))+filtro(ruido(len(t)),'high',7000)*np.exp(-t/.03)*.5
def triangulo(v=0,ab=False): return ataque(modos(4150,.12 if ab else .7,[(1,.5,.03 if ab else .25),(1.52,.4,.03 if ab else .2),(2.37,.25,.02 if ab else .12)]),1)
def prato(v=0): t=T(1.4); return ataque(filtro(ruido(len(t)),'high',4200)*np.exp(-t/.38)*.6+sum(np.sin(2*np.pi*f*t)*.04 for f in (3190,4470,5230,6810))*np.exp(-t/.5),2)
# --- as quatro percussões dos obstáculos
def agogo(m=86,d=.4): return ataque(modos(hz(m),d,[(1,1,.12),(2.72,.55,.07),(4.1,.3,.04),(5.9,.15,.02)])+0,1)          # CAIXA
def poço(m=43,d=.5): t=T(d); f=hz(m)*(1+.9*np.exp(-t/.045)); return ataque(np.sin(2*np.pi*np.cumsum(f)/R)*np.exp(-t/.16)+filtro(ruido(len(t)),'low',700)*np.exp(-t/.02)*.6,1)  # BURACO
def cuica(m=70,d=.32,sobe=9):                                                                                            # LAÇO
    t=T(d); f=hz(m)*2**(sobe/12*np.sin(np.pi*np.clip(t/d,0,1))**1.2)*(1+.012*np.sin(2*np.pi*38*t)); ph=2*np.pi*np.cumsum(f)/R; y=sum(np.sin(ph*h)*np.exp(-((f*h-1100)/900)**2) for h in range(1,8)); y+=filtro(ruido(len(t)),'band',[700,2600])*.08; return y*np.minimum(1,t/.015)*np.minimum(1,(d-t)/.05)
def reco(d=.24,n=11):                                                                                                    # SERRA
    y=np.zeros(int(d*R)); t=T(.03)
    for i in range(n):
        k=int((i/n)**.85*(d-.035)*R); c=filtro(ruido(len(t)),'band',[1900+90*i,5200])*np.exp(-t/.005)*(.55+.45*i/n); y[k:k+len(t)]+=c[:len(y)-k]
    return y
# --- mesa
class Mesa:
    def __init__(s,dur): s.n=int(dur*R); s.L=np.zeros(s.n); s.D=np.zeros(s.n); s.e=np.zeros(s.n)
    def poe(s,x,t,vol=1,pan=0,eco=.12):
        i=int(round(t*R)); 
        if i<0 or i>=s.n: return
        x=x[:s.n-i]*vol; a=(pan+1)*np.pi/4; s.L[i:i+len(x)]+=x*np.cos(a)*1.414; s.D[i:i+len(x)]+=x*np.sin(a)*1.414; s.e[i:i+len(x)]+=x*eco
    def fim(s,sala=.9,alvo=.21):
        t=T(sala); o=[]
        for c in (s.L,s.D):
            ir=filtro(rng.standard_normal(len(t)),'band',[250,6500],1)*np.exp(-t/(sala/5)); ir[:int(.012*R)]=0; ir/=np.sqrt((ir**2).sum()); o.append(c+fftconvolve(s.e,ir)[:s.n]*.9)
        y=np.array(o).T; y=np.array([filtro(q,'high',32,2) for q in y.T]).T
        b=int(.4*R); cs=np.cumsum(np.append(np.zeros(b),(y**2).mean(1))); rm=np.sqrt(np.maximum(0,cs[b:]-cs[:-b])/b); ref=np.percentile(rm,75); y*=alvo/ref
        # compressor calmo e teto macio
        env=np.abs(y).max(1); k=int(.004*R); env=np.maximum.reduceat(env,np.arange(0,len(env),k)); g=1/np.maximum(1,(env/.62)**.45); g=np.minimum.reduce([g,np.append(g[1:],1),np.append(1,g[:-1])]); g=lfilter([.08],[1,-.92],g[::-1])[::-1]; g=lfilter([.35],[1,-.65],g); y*=np.interp(np.arange(len(y)),np.arange(len(g))*k,g)[:,None]
        return np.tanh(y*1.05)*.93
# guarda cada nota já tocada (até 5 variações) para não calcular de novo
def _guarda(fn):
    c={}
    def g(*a,**k):
        a=tuple(round(x,3) if isinstance(x,float) else x for x in a); q=(a,tuple(sorted(k.items())))
        if q not in c: c[q]=fn(*a,**k)
        return c[q]
    return g
def _var(fn):
    g=_guarda(fn); return lambda v=0,*a,**k: g(int(v)%5,*a,**k)
for _n in 'bumbo caixa vassoura palma tamborim ganza platinela triangulo prato'.split(): globals()[_n]=_var(globals()[_n])
for _n in 'surdo cavaco violao baixo kalimba marimba pianinho vidro fole assobio cama guitarra agogo cuica reco'.split(): globals()[_n]=_guarda(globals()[_n])
