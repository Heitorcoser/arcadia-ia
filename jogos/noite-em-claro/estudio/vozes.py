"""Vozes: sopro nas cordas passando por uma boca que muda de forma, letra por letra. Sem voz pronta e sem gravar ninguém."""
from base_som import *; import json, sys, numba as nb
pi = np.pi
V = {'a': (760, 1300, 2550, 3400), 'A': (560, 1350, 2500, 3400), 'e': (400, 2050, 2650, 3500), 'E': (560, 1850, 2550, 3500), 'i': (285, 2250, 3000, 3600), 'o': (420, 820, 2450, 3300), 'O': (590, 960, 2450, 3300), 'u': (310, 760, 2300, 3300), 'I': (330, 2050, 2750, 3500), 'U': (350, 850, 2350, 3300)}
# consoante: (duração, formantes, sonoro, nasal, chiado: (centro, largura, força), fecha)
C = {'p': (.085, (300, 700, 2300, 3300), 0, 0, (700, 900, .5), 1), 'b': (.075, (250, 700, 2300, 3300), .5, 0, (600, 700, .25), 1), 't': (.08, (300, 1750, 2650, 3400), 0, 0, (4200, 2600, .6), 1), 'd': (.065, (260, 1700, 2600, 3400), .5, 0, (3400, 2400, .22), 1), 'k': (.09, (300, 1500, 2300, 3300), 0, 0, (1900, 1100, .6), 1), 'g': (.075, (260, 1500, 2300, 3300), .5, 0, (1700, 1000, .25), 1),
     's': (.11, (320, 1700, 2600, 3500), 0, 0, (6200, 3400, .55), 0), 'z': (.085, (280, 1700, 2600, 3500), .55, 0, (6000, 3400, .3), 0), 'x': (.115, (320, 1900, 2600, 3500), 0, 0, (3300, 2200, .7), 0), 'j': (.09, (280, 1900, 2600, 3500), .6, 0, (3000, 2000, .32), 0), 'f': (.095, (320, 1100, 2400, 3300), 0, 0, (4500, 6000, .22), 0), 'v': (.07, (280, 1100, 2400, 3300), .7, 0, (4000, 5000, .10), 0),
     'm': (.075, (270, 950, 2200, 3300), .75, 1, None, 0), 'n': (.065, (270, 1500, 2500, 3300), .75, 1, None, 0), 'N': (.085, (280, 2050, 2700, 3400), .75, 1, None, 0), 'l': (.06, (360, 1150, 2700, 3400), .85, 0, None, 0), 'L': (.07, (300, 1950, 2700, 3400), .8, 0, None, 0), 'r': (.028, (400, 1450, 2350, 3300), .45, 0, None, 0), 'h': (.075, (520, 1350, 2450, 3400), .15, 0, (1500, 2200, .4), 0), 'T': (.11, (300, 1950, 2650, 3500), 0, 0, (3500, 2300, .7), 1), 'D': (.09, (270, 1950, 2650, 3500), .45, 0, (3100, 2100, .35), 1), 'w': (.05, (330, 780, 2300, 3300), .9, 0, None, 0), 'y': (.045, (300, 2150, 2850, 3500), .9, 0, None, 0)}
AC = {'á': 'a', 'â': 'a', 'ã': 'a', 'à': 'a', 'é': 'E', 'ê': 'e', 'í': 'i', 'ó': 'O', 'ô': 'o', 'õ': 'o', 'ú': 'u'}
def fonemas(p): # palavra → [(som, tônica, nasal, esticada)]
    p = p.lower(); L = []; n = len(p); i = 0; vog = 'aeiouáâãàéêíóôõú'
    nuc = [k for k, c in enumerate(p) if c in vog and not (c in 'iu' and k and p[k-1] in 'aeoáéóâêãõ' and p[k-1] != c) and not (k and p[k-1] == c)]
    ac = [k for k in nuc if p[k] in 'áâéêíóôúãõ']; agu = [k for k in ac if p[k] not in 'ãõ'] or ac
    if agu: st = agu[0]
    elif not nuc: st = -1
    elif len(nuc) == 1 or re.search(r'([rlzxiu]|im|um|ei|ou|eu|ão)$', p): st = nuc[-1]
    else: st = nuc[-2]
    if p in ('de', 'que', 'do', 'da', 'no', 'na', 'o', 'a', 'e', 'se', 'um', 'me', 'te', 'pra', 'em', 'feito'): st = -1 if len(p) < 5 else st
    while i < n:
        c = p[i]; q = p[i+1] if i+1 < n else ''; r = p[i-1] if i else ''
        if c in vog:
            k = i
            while k+1 < n and p[k+1] == c: k += 1
            est = 1+(k-i)*.8; i = k; q = p[i+1] if i+1 < n else ''; b = AC.get(c, c); nas = c in 'ãõ' or (q in 'mn' and (i+2 >= n or p[i+2] not in vog+'h')); fim = i == n-1 or (i == n-2 and q == 's'); t = (i-(k-i)) <= st <= i
            if fim and not t: b = {'e': 'I', 'o': 'U', 'a': 'A'}.get(b, b)
            if b in 'iu' and r and r in 'aeoáéóâêãõ' and c in 'iu': L.append(('y' if b == 'i' else 'w', 0, 0, 1.2))
            elif c == 'o' and r == 'ã': L.append(('w', 0, 1, 1.4))
            else: L.append((b, t, nas, est))
        elif c == 'h': pass
        elif c in 'cs' and q == 'h' or c == 'x': L.append(('x', 0, 0, 1)); i += (q == 'h')
        elif c == 'n' and q == 'h': L.append(('N', 0, 1, 1)); i += 1
        elif c == 'l' and q == 'h': L.append(('L', 0, 0, 1)); i += 1
        elif c in 'mn' and (i+1 >= n or q not in vog): pass
        elif c == 'r': L.append(('h' if i == 0 or q == 'r' or i == n-1 else 'r', 0, 0, .8)); i += (q == 'r')
        elif c == 's': L.append(('z' if r and r in vog and q and q in vog else 's', 0, 0, 1)); i += (q == 's')
        elif c == 'c': L.append(('s' if q and q in 'eiéíê' else 'k', 0, 0, 1))
        elif c == 'ç': L.append(('s', 0, 0, 1))
        elif c == 'q': L.append(('k', 0, 0, 1)); i += 1 if q == 'u' and i+2 < n and p[i+2] in 'eiéê' else 0
        elif c == 'g': L.append(('j' if q and q in 'eiéíê' else 'g', 0, 0, 1)); i += 1 if q == 'u' and i+2 < n and p[i+2] in 'eiéê' else 0
        elif c in 'td' and (q in 'ií' and q or q == 'e' and i+2 == n): L.append(('T' if c == 't' else 'D', 0, 0, 1))
        elif c == 'l' and (i+1 >= n or q not in vog): L.append(('w', 0, 0, 1.1))
        elif c in C: L.append((c, 0, 0, 1))
        i += 1
    return L
@nb.njit(cache=True)
def boca(fonte, chiado, F, B, G, nas, anti, passo, sr):
    n = len(fonte); y = np.zeros(n); z = np.zeros((6, 2)); za = np.zeros(2); zn = np.zeros(2); nf = F.shape[1]; q = len(F)-1
    for i in range(n):
        p = i/passo; k = min(int(p), q-1); u = p-k; x = fonte[i]
        for j in range(nf):
            f = F[k, j]*(1-u)+F[k+1, j]*u; b = B[k, j]*(1-u)+B[k+1, j]*u; r = np.exp(-np.pi*b/sr); a1 = 2*r*np.cos(2*np.pi*f/sr); a2 = -r*r; g = 1-a1-a2; v = g*x+a1*z[j, 0]+a2*z[j, 1]; z[j, 1] = z[j, 0]; z[j, 0] = v; x = v
        m = nas[k]*(1-u)+nas[k+1]*u # nariz: um polo grave e um buraco perto de 550
        r = np.exp(-np.pi*90/sr); a1 = 2*r*np.cos(2*np.pi*270/sr); a2 = -r*r; v = (1-a1-a2)*x+a1*zn[0]+a2*zn[1]; zn[1] = zn[0]; zn[0] = v
        fa = anti; ra = np.exp(-np.pi*160/sr); c1 = -2*ra*np.cos(2*np.pi*fa/sr); c2 = ra*ra; w = (v*.9+x*.5+c1*za[0]+c2*za[1])/(1+c1+c2); za[1] = za[0]; za[0] = v*.9+x*.5; y[i] = x*(1-m)+w*m*.55+chiado[i]
    return y
def diz(txt, f0=110, esc=1., vel=1., rouco=.02, sopro=.05, forca=1., canta=1., seed=1):
    g = np.random.default_rng(seed); P = []; frase = re.findall(r"[\wáâãàéêíóôõúç]+|[.!?,…]+", txt); perg = txt.strip().endswith('?'); excl = '!' in txt; tot = max(1, sum(1 for w in frase if w[0].isalpha())); iw = 0
    for w in frase:
        if not w[0].isalpha(): P.append(('_', .09 if ',' in w else .22 if len(P) and w is not frase[-1] else .05, 0, 0, iw/tot)); continue
        gr = w.isupper() and len(w) > 1
        for s, t, na, e in fonemas(w):
            if s in V: P.append((s, (.165 if t else .085)*e*(1.15 if gr else 1), 1+t+gr*.6, na, iw/tot))
            else: P.append((s, C[s][0]*(e if s in 'wy' else 1), .8, na, iw/tot))
        iw += 1
    pas = int(.005*SR); F, B, A, H, N, FC, ST = [], [], [], [], [], [], []
    for k, (s, d, st, na, pos) in enumerate(P):
        d = d/vel*g.uniform(.93, 1.08); n = max(2, int(d/.005))
        for i in range(n):
            u = i/n
            if s == '_': F.append(F[-1] if F else np.array([500., 1400, 2500, 3400])); A.append(0); H.append((0, 1000, 500)); N.append(0); FC.append(pos); ST.append(0); continue
            if s in V: fo, so, nz, ch, fe = V[s], 1, .55*na, None, 0
            else: _, fo, so, nz, ch, fe = C[s]; nz = .85 if nz else 0
            F.append(np.array(fo, float)); a = so; h = (0, 1000, 500)
            if fe:
                if u < .62: a = so*.35
                else: h = (ch[2]*(1-(u-.62)/.38*.6), ch[0], ch[1]); a = so
            elif ch: h = (ch[2]*np.sin(pi*(u*.86+.07))**.5, ch[0], ch[1])
            A.append(a*(1 if s not in V else .82+.12*min(st, 2.4))); H.append(h); N.append(nz); FC.append(pos); ST.append(st if s in V else 0)
    m = len(F); F = np.array(F); A = np.array(A, float); N = np.array(N, float); ST = np.array(ST, float)
    def lisa(x, w): k = np.hanning(w*2+1); k /= k.sum(); return np.apply_along_axis(lambda c: np.convolve(np.pad(c, w, 'edge'), k, 'valid'), 0, x) if x.ndim > 1 else np.convolve(np.pad(x, w, 'edge'), k, 'valid')
    F = lisa(F, 7)*esc; N = lisa(N, 5); A = lisa(A, 3); ST = lisa(ST, 9); pos = lisa(np.array(FC, float), 12); F[:, 0] *= 1+(forca-1)*.18
    F = np.hstack([F, np.full((m, 1), 4400*esc**.5)]); BW = np.column_stack([np.full(m, 75.)+N*70, np.full(m, 95.)+N*60, np.full(m, 140.), np.full(m, 220.), np.full(m, 320.)])*(1.1)
    x = np.linspace(0, 1, m); f = f0*(1+canta*(.10-.24*x+.11*ST/2)); f *= (1+canta*.42*np.clip((x-.72)/.28, 0, 1)**1.3) if perg else 1
    if excl: f *= 1.16+.10*np.sin(pi*x)
    f *= 1+lisa(g.standard_normal(m), 14)*.10*canta; n = m*pas; fi = np.interp(np.arange(n)/pas, np.arange(m), f); ai = np.interp(np.arange(n)/pas, np.arange(m), A)
    src = np.zeros(n); i = 0; por = np.zeros(n) # pulsos das cordas, um diferente do outro
    while i < n-8:
        T = SR/fi[i]*(1+g.normal(0, .009+rouco*.35)); To = int(T*.62); Ta = max(3, int(T*.10)); am = 1+g.normal(0, .035+rouco)
        if rouco > .05 and g.random() < rouco: am *= .55
        k = np.arange(To); p = np.sin(pi*k/To)**2*(k/To)**.7; dp = np.diff(p, prepend=0); r = np.exp(-np.arange(Ta*5)/Ta)*dp.min()*.6; j = min(n, i+To); src[i:j] += dp[:j-i]*am*T; j2 = min(n, i+To+len(r)); src[min(n, i+To):j2] += r[:max(0, j2-i-To)]*am*T; por[i:j] = p[:j-i]; i += max(8, int(T))
    ar = filtro(g.standard_normal(n), 500, 7000)*(.25+.75*por); fonte = (src*(1-sopro)*.22+ar*sopro*1.7)*ai; fonte = filtro(fonte, None, 3200+2600*(forca-.6), 1)
    ch = np.zeros(n); w = g.standard_normal(n)
    for a, b in {(c[1], c[2]) for c in H if c[0]}: e = np.interp(np.arange(n)/pas, np.arange(m), lisa(np.array([c[0] if (c[1], c[2]) == (a, b) else 0. for c in H]), 2)); ch += filtro(w, max(200, (a-b/2)*esc**.4), min(12000, (a+b/2)*esc**.4))*e*.10
    y = boca(fonte, ch*.5, np.vstack([F, F[-1:]]), np.vstack([BW, BW[-1:]]), 0., np.append(N, N[-1]), 560.*esc, pas, SR); y = filtro(np.diff(y, prepend=0)*2.2+y*.35, 70, 7800); y *= 1/(np.abs(y).max()+1e-9); return borda(np.tanh(y*1.5), .01, .05)
QUEM = {'pai': dict(f0=98, esc=.97, vel=1.02, rouco=.06, sopro=.07, forca=1.15), 'mae': dict(f0=192, esc=1.14, vel=1.1, rouco=.015, sopro=.09), 'irma': dict(f0=292, esc=1.34, vel=1.02, rouco=.01, sopro=.11, forca=1.05), 'tio': dict(f0=112, esc=.95, vel=1.0, rouco=.04, sopro=.05, forca=1.1), 'zuleide': dict(f0=168, esc=1.1, vel=1.08, rouco=.09, sopro=.08), 'caio': dict(f0=205, esc=1.2, vel=1.18, rouco=.03, sopro=.08), 'menino': dict(f0=232, esc=1.24, vel=1.12, rouco=.02, sopro=.13)}
js = lambda f: open('../js/'+f).read(); S, J, K = js('sim.js'), js('jogo.js'), js('celular.js'); cad = lambda t: re.findall(r"'((?:[^'\\]|\\.)*)'", t); FALAS = {k: [] for k in QUEM}
for m in re.finditer(r"this\.fala\('(pai|mae|irma)', ([^;]*?)\)[;,]", S): FALAS[m[1]] += [c for c in cad(m[2]) if ' ' in c or '!' in c or '?' in c]
for m in re.finditer(r"this\.fala\(n\.id, ([^;]*?)\);", S+';'):
    for c in cad(m[1]):
        if len(c) > 5: [FALAS[k].append(c) for k in (('pai', 'mae', 'irma'))]
for m in re.finditer(r"q: 'fala', txt: '([^']+)'", S): FALAS['pai'].append(m[1])
b = J[J.index('const BRONCA'):]; b = b[:b.index('};')]
for m in re.finditer(r"(pai|mae|irma): \[(.*?)\]", b): FALAS[m[1]] += cad(m[2])
FALAS['menino'] += cad(J[J.index('FRASES = ['):][:400].split(']')[0]); 
for m in re.finditer(r"legenda\('(Zuleide|Caio)', um\((.*?)\)\); som", K): FALAS[m[1].lower()] += cad(m[2])
AUD = {'pai': 'Tô no banheiro!', 'mae': 'Tô no banheiro, já saio!', 'irma': 'Tô no banheeeiro!'}; FALAS['tio'] += ['Encontrei o seu menino na rua, de madrugada.']
idx = {}
for q, L in FALAS.items():
    L = list(dict.fromkeys(L+([AUD[q]] if q in AUD else []))); y = [np.zeros(int(.15*SR))]; t = .15; idx[q] = {}
    for i, f in enumerate(L):
        o = dict(QUEM[q]); gr = f.isupper() or 'AAA' in f or f.startswith('MÃÃÃE')
        if f.endswith('.') and q != 'zuleide': o['forca'] = .85; o['sopro'] += .06; o['f0'] *= .95
        if '!' in f: o['forca'] = 1.35; o['f0'] *= 1.1; o['vel'] *= .97
        if gr or f.startswith(('MÃÃÃE', 'EI!')): o['forca'] = 1.6; o['f0'] *= 1.3; o['rouco'] += .05
        x = diz(f, seed=i*7+len(q), **o); x = sala(x*.8, .16, .10, 4500); idx[q][f] = [round(t, 3), round(len(x)/SR, 3)]; y += [x, np.zeros(int(.18*SR))]; t += len(x)/SR+.18
    grava('voz_'+q, np.concatenate(y), .85, '56k')
json.dump(idx, open(SAI+'/vozes.json', 'w'), ensure_ascii=False)
# resmungos de quem se mexe dormindo
for q, f0, e in (('pai', 88, .97), ('mae', 170, 1.14), ('irma', 250, 1.34)): grava('resmungo_'+q, sala(np.concatenate([diz('hmm', f0, e, .55, .05, .16, .7) if False else diz('ããã', f0, e, .8, .05, .2, .6, .6, 3), diz('nãum', f0*.92, e, .7, .06, .22, .55, .5, 5)*.7]), .16, .1, 2500), .45)
grava('gritoIrma', sala(diz('MÃÃÃÃÃE!', 420, 1.34, .62, .06, .06, 1.8, .7, 9), .4, .25), .95); grava('suspiro', filtro(real('1-18631-A', 0, 1.6, 1), 200, 4000), .35)
# as vozes da TV, longe e abafadas: ninguém entende, só o clima
rng2 = np.random.default_rng(3); SIL = 'ba ma no ta rei lho si do pa que ve ri ção nha tem gu lo da per mo'.split()
def papo(d, pares):
    y = np.zeros(int((d+4)*SR)); t = 0; k = 0
    while t < d: f0, e = pares[k % len(pares)]; w = ' '.join(''.join(rng2.choice(SIL, rng2.integers(1, 4))) for _ in range(rng2.integers(3, 8)))+rng2.choice(['.', '?', '!', '.']); x = diz(w, f0, e, 1.12, .03, .06, 1., 1.2, int(rng2.integers(1e6))); i = int(t*SR); y[i:i+len(x)] += x[:len(y)-i]; t += len(x)/SR+rng2.uniform(.15, .7); k += 1
    return y[:int(d*SR)]
caixinha = lambda x: np.tanh(filtro(x, 260, 3300)*2)*.6
grava_laco('tv_filme', caixinha(papo(15, [(105, .96), (182, 1.12), (128, 1.0)])), .6, .5, '40k'); grava_laco('tv_novela', caixinha(papo(14, [(200, 1.14), (118, .98)])), .6, .5, '40k'); grava_laco('tv_oferta', caixinha(papo(13, [(150, 1.02)])*1.1), .6, .5, '40k'); grava_laco('tv_jogo', caixinha(papo(14, [(140, 1.0), (140, 1.0), (108, .96)])+filtro(rng.standard_normal(14*SR), 300, 2200)*.09), .6, .5, '40k')
L = json.load(open(SAI+'/lacos.json')); L['lacos'].update(LACOS); json.dump(L, open(SAI+'/lacos.json', 'w')); C0 = json.load(open(SAI+'/creditos.json')); C0 += [c for c in creditos() if c not in C0]; json.dump(C0, open(SAI+'/creditos.json', 'w'), ensure_ascii=False)
print({k: len(v) for k, v in idx.items()}, sum(os.path.getsize(SAI+'/'+f) for f in os.listdir(SAI))//1024, 'KB')
