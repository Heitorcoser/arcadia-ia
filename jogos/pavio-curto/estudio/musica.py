"""Um tema nordestino curto que volta mudado: viola de cordas dobradas, pífano, rabeca, zabumba e triângulo, tudo calculado."""
from base_som import *; import json, numba as nb
hz = lambda m: 440*2**((m-69)/12); pi = np.pi
@nb.njit(cache=True)
def corda(n, T, br, dec, ex):
    N = int(T); b = ex[:N+2].copy(); y = np.zeros(n); fr = T-N; k = 0; u = 0.; L = N+1
    for i in range(n):
        a = b[k]; c = b[(k+1) % L]; v = (1-fr)*c+fr*a if fr > 0 else c; y[i] = v; u = (1-br)*v+br*u; b[k] = u*dec; k = (k+1) % L
    return y
CX = modos(.22, [(148, .8, .08), (262, .6, .06), (470, .3, .04), (890, .12, .03)], estalo=.05); CX /= np.abs(CX).sum()
def fio(m, d, v, br=.20): f = hz(m); n = int(d*SR); T = SR/f-.5; ex = filtro(rng.standard_normal(int(T)+4), None, 2200+5200*v); p = max(2, int(T*.13)); ex = ex-np.roll(ex, p)*.85; return corda(n, T, br, .9970-.0011*(f/220), ex)
def viola(m, d, v=.7): # duas cordas por nota: juntas nas agudas, em oitava nas graves
    y = fio(m, d, v); x = fio(m+rng.uniform(.03, .07), d, v) if m > 58 else fio(m+12.03, d, v)*.6; a = int(rng.uniform(.004, .009)*SR); y[a:] += x[:-a]*.8; y *= np.minimum(1, (d-tempo(d))*14); return filtro(y*.8+fftconvolve(y, CX)[:len(y)]*4, 75, 8000)*v
def rasga(ac, d=1.6, v=.6, sobe=False): # rasgado: as cordas uma atrás da outra
    y = np.zeros(int((d+.1)*SR)); L = ac[::-1] if sobe else ac
    for i, m in enumerate(L): x = viola(m, d, v*rng.uniform(.8, 1)); a = int(i*.011*SR); y[a:a+len(x)] += x[:len(y)-a]
    return y*.55
def pifano(m, d, v=.5, orn=0): # flauta de taquara: tom quase puro, sopro e um apoio que escorrega para a nota
    f = hz(m); u = tempo(d); vb = 1+.006*np.sin(2*pi*5.6*u+1)*np.clip(u*3-.5, 0, 1); ap = 1-.045*np.exp(-u/.028); 
    if orn: ap *= np.where((u > .02) & (u < .075), 2**(2/12), 1)
    ph = 2*pi*np.cumsum(f*vb*ap)/SR; e = np.minimum(1, u/.022)*np.minimum(1, np.maximum(0, d-u)/.05); so = filtro(rng.standard_normal(len(u)), f*.8, f*2.6); y = np.sin(ph)+.30*np.sin(2*ph+.6)+.10*np.sin(3*ph)+so*(.10+.35*np.exp(-u/.03)); return y*e*v*.42
def rabeca(m, d, v=.4, at=.06, trem=0): # arco áspero, sem veludo
    f = hz(m); u = tempo(d); vb = 1+.005*np.sin(2*pi*5.4*u+rng.uniform(0, 6))*np.clip(u*2-.4, 0, 1)+.002*np.interp(u, np.arange(0, d+.1, .03), rng.standard_normal(int((d+.1)/.03)+1)[:len(np.arange(0, d+.1, .03))]); ph = 2*pi*np.cumsum(f*vb)/SR
    y = sum(np.sin(ph*k+k*k*.4)/k**.95*(1+.6*np.cos(k*1.9)) for k in range(1, 15) if f*k < 7000); y += filtro(rng.standard_normal(len(u)), 1500, 5500)*.16; e = np.minimum(1, u/at)*np.minimum(1, np.maximum(0, d-u)/.09)
    if trem: e *= .35+.65*np.abs(np.sin(pi*trem*u))**.7
    return filtro(y, 230, 4200)*e*v*.26
def zab(v=.8, aberto=True): # zabumba: pele grande em cima, bacalhau embaixo
    d = .55 if aberto else .2; t = tempo(d); return np.tanh(2.1*(np.sin(2*pi*(64*t+3.4*(1-np.exp(-t/.022))))*np.exp(-t/(.17 if aberto else .05))+filtro(rng.standard_normal(len(t)), 80, 900)*np.exp(-t/.012)*.8+.16*np.sin(2*pi*171*t)*np.exp(-t/.05)))*.8*v
def bac(v=.4): return modos(.14, [(410, .6, .05), (770, .5, .035), (1290, .3, .02)], estalo=.7, e_hi=7000)*v
def tri(v=.2, aberto=False): return modos(.7 if aberto else .10, [(2510, .6, .7), (4130, .8, .6), (6870, .6, .5), (9300, .3, .3)], estalo=.12, e_hi=12000)*v*(1 if aberto else np.exp(-tempo(.10)/.022))
# tema: 8 compassos de 2/4, em semicolcheias (0 a 7). Modo mixolídio com a quarta aumentada
T = [[(0, 2, 69), (2, 1, 69), (3, 2, 71), (5, 1, 69), (6, 2, 66)], [(0, 3, 68), (3, 5, 69)], [(0, 2, 72), (2, 1, 72), (3, 2, 71), (5, 1, 69), (6, 2, 68)], [(0, 8, 69)], [(0, 2, 74), (2, 1, 72), (3, 2, 71), (5, 1, 69), (6, 2, 71)], [(0, 3, 72), (3, 5, 69)], [(0, 2, 66), (2, 1, 68), (3, 2, 69), (5, 1, 68), (6, 2, 64)], [(0, 8, 62)]]
AC = [(50, 57, 62, 66), (50, 56, 62, 64), (48, 55, 60, 64), (50, 57, 62, 66), (50, 57, 62, 66), (48, 55, 60, 64), (52, 56, 59, 64), (50, 57, 62, 66)]
class Pauta:
    def __init__(s, bpm, comp, cauda=3): s.q = 60/bpm/4; s.comp = comp; s.L = comp*8*s.q; s.y = np.zeros(int((s.L+cauda)*SR))
    def poe(s, c, k, x, g=1, solto=.006): i = max(0, int(((c*8+k)*s.q+rng.normal(0, solto))*SR)); m = min(len(x), len(s.y)-i); s.y[i:i+m] += x[:m]*g
    def baiao(s, c0, c1, v=1, tr=1, cheio=True):
        for c in range(c0, c1):
            s.poe(c, 0, zab(.85, False), v); s.poe(c, 3, zab(.8), v)
            if cheio: s.poe(c, 6, zab(.4, False), v*.8); [s.poe(c, k, bac(.30 if k in (2, 6) else .14), v) for k in (1, 2, 4, 6, 7)]
            if tr: [s.poe(c, k, tri(.10 if k % 4 else .06, k % 4 == 2), tr) for k in range(8)]
    def tema(s, c0, inst, g=1, oit=0, corte=8, muda=lambda m: m):
        for b, L in enumerate(T[:corte]): [s.poe(c0+b, k, inst(muda(m)+oit, d*s.q), g) for k, d, m in L]
    def laco(s, nome, r, pico, q='72k'): # a cauda da última nota cai por cima do começo
        y = sala(s.y, *r); p = int(s.L*SR); z = y[:p].copy(); c = y[p:2*p]; z[:len(c)] += c; f = int(.02*SR); LACOS[nome] = round(p/SR, 5); a = int(.1*SR); grava(nome, np.concatenate([z[-a:], z, z[:a*2]]), pico, q)
    def solta(s, nome, r, pico, fim=None, q='72k'): y = sala(s.y, *r); y = y[:int(fim*SR)] if fim else y; grava(nome, borda(y, .002, .5), pico, q)
vl = lambda m, d: viola(m, max(.8, d+.5), .8*rng.uniform(.88, 1.05)); pf = lambda m, d: pifano(m, d*.93, .5, d > .3); rb = lambda m, d: rabeca(m, d*.97, .5)
if __name__ == '__main__':
    # menu: viola sozinha, depois o pífano canta, depois todo mundo
    p = Pauta(92, 32)
    for c in range(32):
        a = AC[c % 8]; cheio = c >= 8; p.poe(c, 0, viola(a[0]-12 if a[0] > 50 else a[0], 1.4, .75), .75)
        for k, i in ((1.5, 1), (3, 2), (4.5, 3), (6, 2), (7, 1)) if not cheio else ((1, 1), (2, 2), (3, 3), (4, 1), (5, 2), (6, 3), (7, 2)): p.poe(c, k, viola(a[i], .8, .42*rng.uniform(.8, 1.1)), .6)
    p.tema(0, vl, .85); p.tema(8, pf, .75, 12); p.tema(16, rb, .75); p.tema(24, pf, .62, 12); p.tema(24, rb, .5, 0, muda=lambda m: m-(3 if m in (69, 74, 66) else 4)); p.baiao(8, 32, .42, .5); p.laco('m_menu', (.45, .2, 4000), .8, '80k')
    # mesa: anda na ponta do pé. Baixo de viola, pele abafada e pedaços do tema bem longe
    BX = [(0, 38), (3, 38), (6, 45), (8, 38), (11, 41), (14, 44)]
    def mesa(tensa):
        p = Pauta(88, 32)
        for c in range(0, 32, 2):
            t = [0, 0, 0, 0, -2, -2, 1, 0][(c//2) % 8]
            for k, m in BX: p.poe(c, k, viola(m+12+t, 1.0, .5), .8 if not tensa else .5)
            if tensa:
                p.baiao(c, c+2, .55, .8); [p.poe(c, k, viola(62+t+(k % 3 == 1)+(6 if k % 8 == 6 else 0), .22, .4), .45) for k in range(16)]; p.poe(c, 0, rabeca(50+t, p.q*16+.1, .5, .3, 8), .55); p.poe(c, 0, rabeca(51+t if c % 8 == 6 else 57+t, p.q*16+.1, .4, .6, 8), .42)
            else:
                p.poe(c, 0, zab(.5, False), .7); p.poe(c, 11, zab(.42), .7); p.poe(c, 6, bac(.10), .8); p.poe(c, 14, bac(.12), .8)
        if not tensa: [p.poe(c0, k, pifano(m+o, d*p.q*2*.93, .3), g) for c0, o, g in ((8, 0, .55), (24, 0, .5)) for b in range(4) for k, d, m in [(b*16+kk*2, dd, mm) for kk, dd, mm in T[b]]]; p.tema(16, lambda m, d: viola(m-12, d+.6, .5), .6)
        return p
    mesa(0).laco('m_mesa', (.6, .28, 2600), .7); mesa(1).laco('m_tensa', (.45, .2, 3600), .75)
    # vinhetas
    p = Pauta(104, 2, 2.2); p.poe(0, 0, rasga(AC[0], 1.6, .8)); p.poe(0, 0, zab()); p.poe(0, 3, zab()); p.poe(0, 6, rasga(AC[2], .8, .6)); p.poe(1, 0, rasga(AC[0], 2.2, .9)); p.poe(1, 0, zab(1)); p.poe(1, 0, tri(.12, True)); p.solta('rodada', (.3, .2), .8, 2.9)
    p = Pauta(120, 1, 1.0); p.poe(0, 0, viola(69, .9, .7)); p.poe(0, 1.4, viola(74, 1.1, .8)); p.solta('vez', (.25, .2), .6, 1.4)
    p = Pauta(112, 1, 1.6); [p.poe(0, k, zab(.9, k == 3)) for k in (0, 1, 3)]; [p.poe(0, k, bac(.35)) for k in (0, 1, 2)]; n = 1.0; u = tempo(n); f = hz(63)*2**(-9/12*np.clip((u-.15)/.7, 0, 1)); ph = 2*pi*np.cumsum(f)/SR; p.poe(0, 0, filtro(sum(np.sin(ph*k+k)/k for k in range(1, 12))+rng.standard_normal(len(u))*.15, 180, 3600)*np.minimum(1, u/.02)*np.minimum(1, (n-u)*5), .22); p.solta('troco', (.3, .22), .8, 1.6)
    p = Pauta(132, 1, 1.0); [p.poe(0, k*.62, zab(.35+.055*k, False)) for k in range(11)]; [p.poe(0, k*.62, bac(.08+.022*k)) for k in range(11)]; p.poe(0, 7.4, zab(1)); p.solta('virada', (.2, .15), .75, 1.5)
    grava('zabumba', sala(zab(1), .3, .25, 1500), .85, '56k')
    u = tempo(2.4); p = Pauta(100, 1, 2.6); p.poe(0, 0, rabeca(45, 2.4, .6, .1)*np.linspace(1, 0, len(u))); p.poe(0, 0, rabeca(46, 2.4, .5, .3)*np.linspace(1, 0, len(u)), .8); p.poe(0, 0, zab(1)); p.poe(0, 2, zab(.6)); p.solta('escuro', (.6, .35, 2400), .75, 2.9)
    # vitória: o fim do tema com todo mundo, resolvido. Derrota: só a viola, e a última nota não vem
    p = Pauta(112, 5, 2.6); [p.poe(b, k, pf(m+12, d*p.q), .7) for b, i in enumerate((4, 5, 6, 7)) for k, d, m in T[i]]; [p.poe(b, k, rb(m, d*p.q), .55) for b, i in enumerate((4, 5, 6, 7)) for k, d, m in T[i]]; p.baiao(0, 3, .75, .8); [p.poe(b, k, rasga(AC[i], .5, .6, k == 6), .6) for b, i in enumerate((4, 5, 6)) for k in (0, 3, 6)]; p.poe(3, 0, rasga((50, 57, 62, 66, 69, 74), 2.6, 1)); p.poe(3, 0, zab(1)); p.poe(3, 3, zab(1)); p.poe(3, 4, rasga((50, 57, 62, 66, 69, 74), 2.6, .9)); p.poe(3, 4, tri(.2, True)); p.solta('ganha', (.4, .22), .85, 7.0, '80k')
    p = Pauta(58, 2, 3.5); [p.poe(b, k, viola(m-0, 2.6, .6)) for b, i in enumerate((6,)) for k, d, m in T[i]]; p.poe(0, 0, viola(52, 3, .5)); p.poe(1, 0, viola(57, 3, .35), .6); p.solta('perde', (.8, .35, 2800), .7, 5.6)
    L = json.load(open(SAI+'/lacos.json')); L.update(LACOS); json.dump(L, open(SAI+'/lacos.json', 'w')); print(LACOS, len(os.listdir(SAI)), sum(os.path.getsize(SAI+'/'+f) for f in os.listdir(SAI))//1024, 'KB')
