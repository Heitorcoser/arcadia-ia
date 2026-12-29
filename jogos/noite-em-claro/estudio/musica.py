"""Um tema curto que volta mudado. Violão, caixinha de música, arco e taça de vidro, tudo por corda e metal calculados."""
from base_som import *; import json, numba as nb
hz = lambda m: 440*2**((m-69)/12); pi = np.pi
@nb.njit(cache=True)
def corda(n, T, br, dec, ex):
    N = int(T); b = ex[:N+2].copy(); y = np.zeros(n); fr = T-N; k = 0; u = 0.; L = N+1
    for i in range(n):
        a = b[k]; c = b[(k+1) % L]; v = (1-fr)*c+fr*a if fr > 0 else c; y[i] = v; u = (1-br)*v+br*u; b[k] = u*dec; k = (k+1) % L
    return y
def violao(m, d, v=.7):
    f = hz(m); n = int(d*SR); T = SR/f-.5; ex = filtro(rng.standard_normal(int(T)+4), None, 1400+3800*v); p = max(2, int(T*.18)); ex = ex-np.roll(ex, p)*.8; y = corda(n, T, .28-.10*v, .9965-.0009*(f/220), ex); y *= np.minimum(1, (d-tempo(d))*18); c = modos(.25, [(102, .8, .09), (204, .5, .06), (390, .2, .04)], estalo=.05); return filtro(y+.5*filtro(fftconvolve(y, c/np.abs(c).sum()*6)[:n], 60, 900), 60, 7000)*v
def caixa(m, v=.5): f = hz(m+12); return modos(2.6, [(f, 1, 1.5), (f*2.76, .3, .5), (f*5.4, .16, .2), (f*1.003, .3, 1.4)], a=.0015, estalo=.05)*v
def arco(m, d, v=.4, sobe=.7):
    f = hz(m); u = tempo(d); vb = 1+.0045*np.sin(2*pi*5.1*u+rng.uniform(0, 6))*np.clip(u*1.2-.4, 0, 1); ph = 2*pi*np.cumsum(f*vb)/SR; y = sum(np.sin(ph*k+rng.uniform(0, 6))/k**1.35*(1+.4*np.sin(k*2.3+m)) for k in range(1, 12) if f*k < 6000); return filtro((y+ruido(d, 900, 4000)*.10), 60, 3200)*np.minimum(1, u/sobe)*np.minimum(1, (d-u)/min(1.2, d/2))*v*.3
def vidro(m, d, v=.3): f = hz(m); u = tempo(d); return (np.sin(2*pi*f*u)+.5*np.sin(2*pi*f*1.0035*u+1)+.12*np.sin(2*pi*f*2.71*u))*np.sin(np.linspace(0, pi, len(u)))**1.2*v
T1 = [[(0, 1, 76), (1, 2, 81)], [(0, 1, 80), (1, 2, 83)], [(0, 1.5, 84), (1.5, .5, 83), (2, 1, 81)], [(0, 3, 76)], [(0, 1, 77), (1, 2, 81)], [(0, 1, 76), (1, 2, 79)], [(0, 1, 74), (1, 1, 77), (2, 1, 76)], [(0, 3, 71)], [(0, 1, 76), (1, 2, 81)], [(0, 1, 80), (1, 2, 83)], [(0, 1, 84), (1, 1, 86), (2, 1, 88)], [(0, 3, 84)], [(0, 1, 83), (1, 1, 81), (2, 1, 77)], [(0, 2, 76), (2, 1, 80)], [(0, 6, 81)], []]
AC = [(45, 60, 64), (44, 59, 64), (45, 60, 64), (40, 57, 60), (41, 57, 62), (43, 60, 64), (47, 57, 62), (40, 56, 62), (45, 60, 64), (44, 59, 64), (41, 60, 64), (45, 60, 64), (38, 57, 65), (40, 56, 62), (45, 60, 64), (45, 57, 64)]
maior = lambda m: m+(1 if m % 12 in (0, 5, 7) else 0)
def toca(bpm, mel, ac, muda=lambda m: m, arcos=0, ultima=True, compassos=16, rit=0, dedo=1, cauda=4):
    q = 60/bpm; d = compassos*3*q+cauda; y = np.zeros(int(d*SR)); put = lambda t, x, g=1: y.__setitem__(slice(int(t*SR), min(len(y), int(t*SR)+len(x))), y[int(t*SR):min(len(y), int(t*SR)+len(x))]+x[:max(0, len(y)-int(t*SR))]*g)
    for b in range(compassos):
        t0 = b*3*q; a = [muda(m) for m in AC[b]]
        if dedo: 
            for i, m in enumerate([a[0], a[1], a[2], a[1]+0, a[2], a[1]] if dedo == 2 else [a[0], a[1], a[2]]): put(t0+i*q*(.5 if dedo == 2 else 1)+rng.normal(0, .008), violao(m, 2.4, (.62 if i == 0 else .38)*rng.uniform(.9, 1.08)*ac))
        if arcos: put(t0-.15 if b else 0, arco(a[0]+12, 3*q+.8, .34*arcos)); put(t0-.1 if b else 0, arco(a[2], 3*q+.8, .22*arcos))
        for (o, dd, m) in T1[b]:
            if not ultima and b == 14: continue
            put(t0+o*q+rng.normal(0, .012), mel(muda(m), dd*q))
    return y
cx = lambda m, d: caixa(m, .30*rng.uniform(.85, 1.1)); vl = lambda m, d: violao(m, max(2.4, d+1), .8)
# menu: violão e caixinha
y = toca(76, cx, .9, cauda=.6); y = sala(y, .5, .22, 3500); p = int(16*3*60/76*SR); y[:len(y)-p] += y[p:]; grava_laco('m_menu', y[:p+int(.35*SR)] if len(y) > p+int(.35*SR) else np.concatenate([y[:p], y[:int(.35*SR)]]), .7, .35, '72k')
# noite: quase nada, só o ar e uma nota de vez em quando
d = 48; n = np.zeros(d*SR); put = lambda t, x, g: n.__setitem__(slice(int(t*SR), min(len(n), int(t*SR)+len(x))), n[int(t*SR):min(len(n), int(t*SR)+len(x))]+x[:max(0, len(n)-int(t*SR))]*g)
for t, m, L in [(0, 33, 15), (12, 32, 14), (24, 29, 14), (36, 28, 12)]: put(t, vidro(m+12, L, .5), .5); put(t, arco(m+12, L, .5, 3), .8)
for t, m in [(5, 76), (7.4, 81), (17, 80), (19.5, 83), (29.2, 84), (31, 83), (32.8, 81), (42, 76)]: put(t, caixa(m-12, .4), .5); put(t+.4, vidro(m, 3.4, .10), .5)
grava_laco('m_noite', sala(n, .7, .4, 2600)[:d*SR], .55, 1.5, '56k')
# medo: arco raspado parado no lugar e taça
d = 12; n = np.zeros(d*SR); [put(0, arco(m, 12, .5, .5), .7) for m in (33, 34, 45.4)]; [put(rng.uniform(0, 7), vidro(m, 5, .16), .6) for m in (88, 89, 94.3, 95, 83, 82.4)]; n *= 1+.25*np.sin(2*pi*tempo(d)*.75); grava_laco('m_medo', sala(n, .4, .3, 3500)[:d*SR], .7, 1.0, '56k')
# finais: bom em tom maior com a última nota; triste sem ela
grava('m_final', sala(toca(88, vl, .8, maior, .9, True, 16, dedo=2), .5, .25, 4000), .8, '80k'); grava('m_triste', sala(toca(60, cx, .5, arcos=.8, ultima=False, dedo=1, compassos=15), .8, .35, 3000), .75, '72k')
L = json.load(open(SAI+'/lacos.json')); L['lacos'].update(LACOS); json.dump(L, open(SAI+'/lacos.json', 'w')); print(LACOS, sum(os.path.getsize(SAI+'/'+f) for f in os.listdir(SAI))//1024, 'KB')
