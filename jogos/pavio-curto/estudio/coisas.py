"""O que não é bicho: canhão, mesa, velas, cargas, itens e o paiol do forte."""
from formas import *
R = rot; pi = math.pi; rng = np.random.default_rng(11)
def chapa(P, cor, fase, tom=1., n=None): # polígono plano convexo, em leque
    P = np.array(P, float); c = np.cross(P[1]-P[0], P[2]-P[0]); c /= np.linalg.norm(c); c = np.array(n, float) if n is not None else c; k = len(P); F = np.array([[0, i, i+1] for i in range(1, k-1)]); g = np.cross(P[1]-P[0], P[2]-P[0]); F = F if g@c > 0 else F[:, ::-1]; return dict(v=P, n=np.tile(c, (k, 1)), f=np.asarray(fase(P), float), c=np.full(k, cor), t=np.full(k, tom), i=F)
def disco(r, y, cor, fase, seg=40, r0=0., tom=1., a0=0, a1=2*pi):
    a = np.linspace(a0, a1, seg+1); V = np.concatenate([np.stack([np.cos(a)*r0, a*0+y, np.sin(a)*r0], 1), np.stack([np.cos(a)*r, a*0+y, np.sin(a)*r], 1)]); F = [q for k in range(seg) for q in ([k, k+1, seg+1+k], [k+1, seg+2+k, seg+1+k])]; return dict(v=V, n=np.tile([0, 1., 0], (len(V), 1)), f=np.asarray(fase(V), float), c=np.full(len(V), cor), t=np.full(len(V), tom), i=np.array(F))
def caixote(c, h, cor, fr=46, R_=I3, tom=1.): # caixa de quina viva, veio ao longo do maior lado
    h = np.array(h, float); L = []; e = int(np.argmax(h))
    for ax in range(3):
        for s in (-1, 1):
            u, w = [q for q in range(3) if q != ax]; P = []
            for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1)): p = np.zeros(3); p[ax] = s*h[ax]; p[u] = a*h[u]; p[w] = b*h[w]; P.append(p)
            n = np.zeros(3); n[ax] = s; d = np.zeros(3); d[w if u == e else u] = 1; q = chapa(P, cor, lambda V, d=d: V@d*fr+rng.uniform(), tom, n); L.append(q)
    return move(junta(L), c, R_)
def liso(cor=0): return lambda V: V[:, 0]*0+.5
giraY = lambda a: R(0, a, 0)
M = {}
# ---------------- canhão ----------------
cano = [(0, -.262), (.018, -.262), (.026, -.245), (.018, -.226), (.02, -.215), (.062, -.205), (.092, -.185), (.099, -.17), (.099, -.15), (.09, -.142), (.088, -.05), (.096, -.045), (.096, -.022), (.085, -.016), (.080, .10), (.088, .104), (.088, .124), (.076, .128), (.066, .245), (.072, .25), (.088, .29), (.09, .306), (.082, .318), (.054, .318), (.05, .30), (.05, .20), (0, .20)]
cj = torno(cano[:21], AMARELO, 30, fatia((0, 1, 0), 62), .55, 1., 'z'); boca = torno(cano[20:25], AMARELO, 30, leque((0, 0, 0), 40), .55, 1., 'z'); alma = torno(cano[24:], PRETO, 24, liso(), .5, .35, 'z')
alcas = malha([x for s in (-1, 1) for x in linha(curva([(s*.03, .082, .0), (s*.036, .125, .025), (s*.036, .125, .065), (s*.03, .08, .09)], 4), .011)], AMARELO, fatia((0, 0, 1), 90), 420); mun = torno([(0, -.125), (.03, -.125), (.03, .125), (0, .125)], FERRO, 16, fatia((0, 1, 0), 60)); mun = move(mun, (0, 0, 0), R(0, 0, pi/2))
aneis = [torno([(r, z-.007), (r+.004, z), (r, z+.007)], PRETO, 30, liso(), .5, 1, 'z') for r, z in ((.0935, -.147), (.091, -.018), (.084, .127))]
M['cano'] = junta(cj, boca, alma, alcas, mun, aneis, torno([(.022, 0), (.022, .012), (.012, .014), (.012, .0)], PRETO, 12, liso()) and move(torno([(.024, 0), (.02, .016), (.011, .016), (.011, .004)], FERRO, 12, fatia((0, 1, 0), 90)), (0, .088, -.165)))
def lateral(s):
    P = [(-.21, .0), (.17, .0), (.19, .07), (.13, .115), (.045, .125), (.03, .10), (-.03, .10), (-.05, .115), (-.13, .085), (-.20, .055)]; V = np.array(P); a = [(s*.075, y, z) for z, y in P]; b = [(s*.112, y, z) for z, y in P]; f = lambda V: V[:, 1]*70+V[:, 2]*9; L = [chapa(b, MADEIRA, f, 1, (s, 0, 0)), chapa(a, MADEIRA, f, .8, (-s, 0, 0))]
    for i in range(len(P)): j = (i+1) % len(P); L.append(chapa([a[i], a[j], b[j], b[i]], MADEIRA, lambda V: V[:, 0]*70, 1.1))
    return L
def corrige(m, c): # normal para fora do centro c
    m = dict(m); v = m['v'].mean(0)-c; 
    if m['n'][0]@v < 0: m['n'] = -m['n']; m['i'] = m['i'][:, ::-1]
    return m
cen = lambda s: np.array([s*.0935, .06, 0]); lt = [corrige(m, cen(s)) for s in (-1, 1) for m in lateral(s)]
roda = lambda x, z: move(junta(torno([(0, -.016), (.012, -.02), (.034, -.016), (.036, -.012), (.036, .012), (.034, .016), (.012, .02), (0, .016)], FERRO, 18, anel((0, 0, 0), 110))), (x, .036, z), R(0, 0, pi/2))
M['carreta'] = junta(lt, caixote((0, .045, -.1), (.074, .018, .03), MADEIRA), caixote((0, .045, .12), (.074, .018, .03), MADEIRA), [roda(s*.135, z) for s in (-1, 1) for z in (-.13, .12)], malha([cap((-.08, .10, -.13), (.08, .10, -.13), .012, .012)], FERRO, fatia((1, 0, 0), 80), 80))
# prato giratório com rosa dos ventos
pr = [torno([(.33, -.002), (.345, .012), (.345, .026), (.325, .034)], FERRO, 48, fatia((0, 1, 0), 170)), disco(.325, .034, BARRO, anel((0, 0, 0), 60), 48, .24), disco(.24, .034, CREME, anel((0, 0, 0), 75), 48)]
for i in range(16): a = i*pi/8; g = .315 if i % 4 == 0 else .27 if i % 2 == 0 else .225; b = pi/8 if i % 2 == 0 else pi/12; y = .036+(2-(i % 2 == 0)-(i % 4 == 0))*-.0012+.006; q = lambda r, t: (math.sin(t)*r, y, math.cos(t)*r); pr += [chapa([q(0, 0), q(.105, a-b), q(g, a)], VERMELHO if i % 4 == 0 else AZUL if i % 2 == 0 else PRETO, lambda V: V[:, 0]*70+V[:, 2]*30, 1, (0, 1, 0)), chapa([q(0, 0), q(g, a), q(.105, a+b)], PRETO, liso(), .5, (0, 1, 0))] if i % 2 == 0 else [chapa([q(.12, a-b), q(g, a), q(.12, a+b)], VERMELHO, lambda V: V[:, 0]*70, 1, (0, 1, 0))]
M['prato'] = junta(pr)
M['pavio'] = malha(linha(curva([(0, .09, -.165), (0, .125, -.168), (.012, .15, -.185), (.008, .165, -.21)], 5), .0065), CREME, fatia((0, 1, .5), 170), 260)
# ---------------- mesa ----------------
mz = []; L = 1.07; lar = .165; k = 0
for i in range(-7, 8): # tábuas
    x0, x1 = max(-L, (i-.5)*lar+.0035), min(L, (i+.5)*lar-.0035)
    if x1 <= x0: continue
    ts = np.linspace(x0, x1, 7); zf = [math.sqrt(max(0, L*L-x*x)) for x in ts]; o = rng.uniform(0, 9); w = lambda V, o=o: V[:, 0]*64+np.sin(V[:, 2]*2.2+o)*1.3+ruido(V*1., (3, 3, 1.2), 7+int(o), 2)*3+o
    nz = 14; V, F = [], []
    for a in range(7):
        for b in range(nz+1): V.append((ts[a], 0, -zf[a]+2*zf[a]*b/nz))
    for a in range(6):
        for b in range(nz): p = a*(nz+1)+b; F += [[p, p+1, p+nz+1], [p+1, p+nz+2, p+nz+1]]
    V = np.array(V); mz.append(dict(v=V, n=np.tile([0, 1., 0], (len(V), 1)), f=w(V), c=np.full(len(V), MADEIRA), t=np.full(len(V), rng.uniform(.62, .9)), i=np.array(F)))
mz.append(disco(L, -.004, PRETO, liso(), 48, 0, .3)); mz.append(torno([(1.07, 0), (1.10, -.012), (1.11, -.045), (1.09, -.085), (1.04, -.095)], BARRO, 64, fatia((0, 1, 0), 95), .4)); mz.append(torno([(1.04, -.095), (.5, -.12), (.3, -.4), (.34, -.9)], MADEIRA, 32, fatia((0, 1, 0), 30), .4, .5))
mz += [disco(.985, .0015, AMARELO, anel((0, 0, 0), 60), 64, .97), disco(.425, .0015, PRETO, liso(), 48, .405, .3)]
M['mesa'] = junta(mz)
# ---------------- velas ----------------
M['base'] = junta(torno([(.0, .0), (.075, .0), (.085, .008), (.08, .018), (.03, .022), (.02, .035), (.0, .036)], AMARELO, 24, fatia((0, 1, 0), 120), .4), torno([(.02, .03), (.05, .042), (.054, .05), (.045, .05)], AMARELO, 20, fatia((0, 1, 0), 140), .4))
M['copo'] = torno([(.008, -.016), (.026, -.012), (.034, .0), (.036, .012), (.03, .012), (.028, .004), (0, .004)], AMARELO, 16, fatia((0, 1, 0), 150), .4)
M['vela'] = junta(malha([cil((0, 0, 0), (0, .15, 0), .0215, .006), cap((.018, .13, .006), (.022, .085, .008), .006, .008, .01), cap((-.016, .135, .01), (-.02, .11, .013), .006, .007, .01), cap((.002, .13, -.019), (.002, .06, -.022), .006, .009, .01)], CREME, fatia((.25, 1, 0), 62), 420), malha([cap((0, .148, 0), (.003, .166, .0), .0035, .003)], PRETO, liso(), 40))
M['toco'] = junta(malha([el((0, .012, 0), (.026, .016, .025)), cap((.02, .008, .01), (.03, .002, .014), .006, .007)], CREME, fatia((.25, 1, 0), 62), 160))
red = [(.0, .30)]+[(math.sin(a)*.135, .165+math.cos(a)*.135) for a in np.linspace(.12, pi/2, 9)]+[(.135, .01)]
M['vidro'] = torno(red, AZUL, 28, lambda V: np.arctan2(V[:, 2], V[:, 0])/(2*pi)*20, .5); M['vidroPe'] = junta(torno([(.15, 0), (.155, .012), (.14, .02), (.13, .02)], MADEIRA, 28, fatia((0, 1, 0), 120)), torno([(0, .325), (.016, .32), (.02, .31), (.01, .298), (0, .297)], AMARELO, 12, fatia((0, 1, 0), 120)))
# ---------------- cargas ----------------
saco = lambda c: malha([cil((0, .004, 0), (0, .085, 0), .034, .012), cap((0, .09, 0), (0, .10, 0), .03, .014, .01)], c, fatia((1, .15, 0), 76), 320)
cinta = lambda c, y: torno([(.033, y-.006), (.0365, y), (.033, y+.006)], c, 18, liso() if c == PRETO else fatia((0, 1, 0), 90))
M['bala'] = junta(saco(VERMELHO), cinta(PRETO, .03), cinta(PRETO, .074), malha([el((0, .118, 0), .031)], PRETO, anel((-.02, .14, .02), 85), 260)); M['vazia'] = junta(saco(CREME), cinta(AZUL, .03), malha([cap((0, .10, 0), (0, .118, 0), .008, .02, .01)], CREME, fatia((1, 0, 0), 120), 140))
# ---------------- itens ----------------
I = {}
arco = lambda r, y, e=.006, a0=0, a1=pi, z=0: linha([(math.cos(a)*r, y+math.sin(a)*r, z) for a in np.linspace(a0, a1, 11)], e)
I['lamparina'] = junta(torno([(0, 0), (.05, 0), (.052, .012), (.036, .02), (.03, .03)], FERRO, 20, fatia((0, 1, 0), 130)), torno([(.03, .03), (.043, .05), (.045, .075), (.034, .10)], AMARELO, 20, leque((0, 0, 0), 16, 1), .3, 1.5), torno([(.034, .10), (.046, .104), (.03, .125), (.012, .132), (.014, .145), (0, .147)], VERMELHO, 20, fatia((0, 1, 0), 120)), malha(arco(.052, .10, .0045), PRETO, liso(), 220), [move(caixote((0, .066, 0), (.0025, .038, .0025), PRETO), (math.cos(a)*.044, 0, math.sin(a)*.044)) for a in (.8, 2.4, 3.9, 5.5)])
I['gancho'] = move(junta(malha([cap((0, 0, 0), (0, .15, 0), .011, .011)], MADEIRA, fatia((1, .1, 0), 90), 160), malha([cap((0, .14, 0), (0, .165, 0), .015, .013)], AMARELO, fatia((0, 1, 0), 90), 120), malha(linha(curva([(0, .16, 0), (0, .205, 0), (.03, .235, 0), (.062, .21, 0), (.056, .175, 0), (.034, .172, 0)], 5), .0105, .005), FERRO, fatia((1, 1, 0), 85), 420)), (-.05, .008, 0), R(0, 0, -.5))
I['fosforo'] = junta(caixote((-.012, .024, 0), (.052, .024, .034), VERMELHO, 60, R(0, .3, 0)), caixote((-.012, .024, 0), (.045, .0243, .022), AMARELO, 90, R(0, .3, 0)), move(junta(caixote((0, .062, 0), (.0062, .062, .0062), CREME, 160), malha([el((0, .132, 0), (.0135, .019, .0135))], VERMELHO, fatia((0, 1, 0), 90), 160)), (.052, 0, .025), R(.1, 0, -.42)))
I['polvora'] = junta(torno([(0, 0), (.04, 0), (.053, .035), (.055, .06), (.053, .085), (.04, .12), (0, .12)], MADEIRA, 22, leque((0, 0, 0), 26, 1), .55), torno([(.0445, .012), (.051, .024), (.0535, .036), (.0495, .024)], FERRO, 22, liso()), torno([(.054, .086), (.051, .098), (.0445, .11), (.05, .097)], FERRO, 22, liso()), malha([el((0, .118, 0), (.036, .018, .036)), el((.012, .13, .0), (.018, .014, .018))], PRETO, anel((0, .16, .03), 90), 240), malha([el((s*.02, .06, .0535-abs(s)*.0045), (.014, .02, .006)) for s in (-1, 1)], VERMELHO, fatia((0, 1, 0), 90), 200))
def rede():
    V, F = [], []; n = 12; w = 6
    for i in range(n+1): 
        t = i/n*2-1
        for j in range(w+1): s = j/w*2-1; V.append((t*.085, .045+.052*t*t+.012*s*s*(1-t*t)+.01, s*.042*(1-.72*t*t)))
    for i in range(n):
        for j in range(w): p = i*(w+1)+j; F += [[p, p+1, p+w+1], [p+1, p+w+2, p+w+1]]
    V = np.array(V); o = []
    for i in range(n):
        f = np.array([q for q in F if i*(w+1) <= min(q) < (i+1)*(w+1)]); u = np.unique(f); mp = {a: b for b, a in enumerate(u)}; o.append(dict(v=V[u], n=np.tile([0, 1., 0], (len(u), 1)), f=V[u][:, 0]*120, c=np.full(len(u), [VERMELHO, CREME, AMARELO, CREME][i % 4]), t=np.full(len(u), 1.), i=np.vectorize(mp.get)(f)))
    return [*o, *[move(m, (0, -.004, 0)) | dict(n=-m['n'], i=m['i'][:, ::-1]) for m in o]]
I['rede'] = junta(rede(), [junta(malha([cap((s*.105, 0, 0), (s*.10, .135, 0), .0095, .008)], MADEIRA, fatia((0, 1, 0), 60), 120), malha([cap((s*.10, .12, 0), (s*.084, .108, 0), .004, .004)], CREME, fatia((1, 0, 0), 90), 60), caixote((s*.105, .006, 0), (.012, .006, .045), MADEIRA)) for s in (-1, 1)])
I['espelho'] = move(junta(malha([el((0, .12, 0), (.054, .064, .012))], AMARELO, anel((0, .12, 0), 95), 420), malha([el((0, .12, .006), (.041, .051, .0095))], AZUL, fatia((1, .8, 0), 70), 260, tom=1.5), malha([el((-.012, .135, .013), (.006, .022, .004), R(0, 0, -.6)), el((.008, .12, .0135), (.004, .014, .004), R(0, 0, -.6))], CREME, liso(), 120), malha([cap((0, .062, 0), (0, .004, 0), .010, .013), el((0, .064, 0), (.018, .01, .012))], AMARELO, fatia((0, 1, 0), 90), 260)), (0, .004, 0), R(-.12, 0, .16))
esp = [cap((.055-.105*t, .046-.012*t, .0), (.055-.105*(t+.14), .046-.012*(t+.14), 0), .043*(1-t)**1.0+.004, .043*(1-t-.14 if t < .85 else .01)+.004, .004) for t in np.arange(0, .98, .14)]
I['concha'] = junta(malha(esp+[cap((.05, .046, .0), (.075, .03, .02), .04, .02, .02)]+[cap((.055-.105*t, .046+.04*(1-t), 0), (.053-.105*t, .046+.056*(1-t)+.004, 0), .012*(1-t)+.003, .003, .008) for t in (.05, .25, .45, .65)], CREME, fatia((1, .18, 0), 105), 1100), malha([el((.062, .04, .034), (.034, .021, .014), R(0, .5, .5))], VERMELHO, fatia((1, .5, 0), 90), 260))
gota = lambda y, c, e=.006: malha(E(Campo([el((0, y, -.01), (.05, e, .058), k=.03), cap((0, y, .03), (0, y, .085), .03, .012, .03)]), Campo([cx((0, y, 0), (.2, e, .2), .002)])), c, fatia((1, 0, 0), 80), 300)
I['fole'] = move(junta(gota(.0, MADEIRA), gota(.058, MADEIRA), *[gota(.0115+.0115*i, VERMELHO if i % 2 else PRETO, .0055) for i in range(5)], malha([cap((0, .028, .09), (0, .026, .15), .013, .007)], AMARELO, fatia((0, 0, 1), 90), 160), *[malha([cap((0, y, -.06), (0, y+d, -.115), .009, .011)], MADEIRA, fatia((0, 0, 1), 60), 120) for y, d in ((0, .0), (.058, .012))]), (0, .012, -.015), R(-.0, -.9, 0))
dd = [cap((-.026+.0175*i, .085, 0), (-.034+.0225*i, .142+[.0, .014, .010, -.008][i], .0), .0105, .0095, .006) for i in range(4)]
I['maoleve'] = move(junta(malha([el((0, .068, 0), (.036, .034, .014), k=.01), *dd, cap((.026, .055, .0), (.058, .086, .006), .012, .0105, .012)], AZUL, fatia((.3, 1, 0), 78), 900), malha([cil((0, .008, 0), (0, .04, 0), .036, .006)], CREME, fatia((1, 0, 0), 90), 240), torno([(.036, .034), (.041, .04), (.036, .046)], VERMELHO, 16, fatia((0, 1, 0), 90))), (0, 0, 0), R(-.12, .15, .1))
I['redoma'] = junta(torno([(0, 0), (.054, 0), (.056, .010), (.046, .016)], MADEIRA, 22, fatia((0, 1, 0), 130)), torno([(.046, .016), (.047, .07), (.043, .095), (.030, .115), (.012, .124), (0, .125)], AZUL, 22, leque((0, 0, 0), 16, 1), .2, 1.25), torno([(.006, .123), (.011, .13), (.009, .139), (0, .142)], AMARELO, 12, fatia((0, 1, 0), 100)), malha([el((-.028, .08, .034), (.006, .024, .006), R(0, 0, -.12))], CREME, liso(), 100))
def pa(a, c):
    A = lambda r, t, z: (math.cos(t)*r, .115+math.sin(t)*r, z); q = chapa([A(0, 0, .006), A(.062, a, .004), A(.05, a+.75, .022)], c, lambda V: V[:, 0]*70+V[:, 1]*70, 1.1, None); q = q if q['n'][0][2] > 0 else q | dict(n=-q['n'], i=q['i'][:, ::-1]); return [q, q | dict(n=-q['n'], i=q['i'][:, ::-1], v=q['v']-[0, 0, .001])]
I['catavento'] = junta(malha([cap((0, 0, -.004), (0, .115, -.004), .0065, .0055)], MADEIRA, fatia((0, 1, 0), 60), 100), [pa(i*pi/2, [VERMELHO, AMARELO, AZUL, CREME][i]) for i in range(4)], malha([el((0, .115, .016), .010)], PRETO, liso(), 100), caixote((0, .005, 0), (.03, .005, .03), MADEIRA))
for k, m in I.items(): M['i.'+k] = m
# ---------------- paiol ----------------
def barril(h=.62, r=.24): return junta(torno([(0, 0), (r*.8, 0), (r*.97, h*.3), (r, h*.5), (r*.97, h*.7), (r*.8, h), (r*.74, h), (r*.72, h-.03), (0, h-.03)], MADEIRA, 26, leque((0, 0, 0), 34, 1), .7), [torno([(r*a, h*y-.02), (r*a+.012, h*y), (r*a, h*y+.02)], FERRO, 26, fatia((0, 1, 0), 50), .3, .8) for a, y in ((.84, .1), (.985, .33), (.985, .67), (.84, .9))])
S = []; RR = 3.6; CH = -.95
jan = (2.72, 3.36); # vão da janela em ângulo
for lin in range(11):
    h0 = CH+lin*.36; h1 = h0+.36; n = 26; des = (lin % 2)*.5+rng.uniform(-.1, .1); cort = [i+des+rng.uniform(-.16, .16) for i in range(n)]
    for i in range(n):
        a0 = cort[i]/n*2*pi; a1 = (cort[(i+1) % n]+(n if i == n-1 else 0))/n*2*pi; g = .007
        if math.cos((a0+a1)/2) > .55: continue
        ym = (h0+h1)/2; ja0, ja1 = 3.42-.262, 3.42+.262
        if .0 < ym < 1.42:
            if a0 > ja0 and a1 < ja1: continue
            if a0 < ja0 < a1: a1 = ja0
            if a0 < ja1 < a1: a0 = ja1
            if a1-a0 < .03: continue
        am = (a0+a1)/2 % (2*pi)
        P = [(math.sin(a)*(RR+rng.uniform(-.05, .04)), y+rng.uniform(-.012, .012), math.cos(a)*(RR+rng.uniform(-.05, .04))) for a, y in ((a0+g, h0+g*2), (a1-g, h0+g*2), (a1-g, h1-g*2), (a0+g, h1-g*2))]; t = rng.uniform(-.7, .7); d = np.array([math.cos(am)*math.sin(t), math.cos(t), -math.sin(am)*math.sin(t)]); nrm = np.array([-math.sin(am), rng.uniform(-.2, .25), -math.cos(am)]); nrm /= np.linalg.norm(nrm)
        S.append(chapa(P, BARRO if rng.random() < .8 else FERRO, lambda V, d=d: V@d*rng.uniform(15, 19)+rng.uniform(), rng.uniform(.38, .74), nrm))
fundo = torno([(RR+.09, CH-.1), (RR+.09, 3.1)], PRETO, 48, liso(), .5, .0); f2 = []
S.append(dict(fundo, n=-fundo['n'], i=np.array([t[::-1] for t in fundo['i'] if not abs((math.atan2(*fundo['v'][t].mean(0)[[0, 2]]) % (2*pi))-3.42) < .30])))
# moldura da janela
ja = 3.42; dirj = np.array([math.sin(ja), 0, math.cos(ja)]); lado = np.array([math.cos(ja), 0, -math.sin(ja)]); cj = dirj*(RR-.02); pt = lambda x, y, p=0: cj+lado*x+np.array([0, y, 0])+dirj*p
W, Y0, Y1 = .74, .16, .78
def moldura(A, B, C, D): return corrige(chapa([pt(*A), pt(*B), pt(*C), pt(*D)], CREME, lambda V: V@lado*13+V[:, 1]*17, .8), dirj*9)
for i in range(3): y0 = Y0+(Y1-Y0)*i/3; y1 = Y0+(Y1-Y0)*(i+1)/3-.02; [S.append(moldura((s*W, y0), (s*(W+.17), y0), (s*(W+.17), y1), (s*W, y1))) for s in (-1, 1)]
for i in range(9): a0 = pi*i/9+.02; a1 = pi*(i+1)/9-.02; q = lambda r, a: (math.cos(a)*r*W/.74, Y1+math.sin(a)*r*.78); S.append(moldura(q(.74, a0), q(.92, a0), q(.92, a1), q(.74, a1)))
S.append(moldura((-W-.2, Y0-.13), (W+.2, Y0-.13), (W+.2, Y0-.01), (-W-.2, Y0-.01)))
S += [junta(malha([cil(pt(x, Y0-.02, -.03), pt(x, Y1+math.sqrt(max(0, 1-(x/.74)**2))*.58, -.03), .024, .004)], FERRO, fatia((0, 1, 0), 30), 160, h=.012)) for x in (-.44, -.15, .15, .44)]+[malha([cil(pt(-W, .62, -.03), pt(W, .62, -.03), .02, .004)], FERRO, fatia(lado, 30), 160, h=.012)]
# chão de tábuas
for i in range(-11, 12):
    x = i*.32; S.append(chapa([(x-.152, CH, -3.6), (x+.152, CH, -3.6), (x+.152, CH, 3.6), (x-.152, CH, 3.6)], MADEIRA, lambda V: V[:, 0]*24+V[:, 2]*.6, rng.uniform(.6, .95), (0, 1, 0)))
B = barril()
for x, z, y, a in ((-2.25, -1.9, 0, .3), (-1.72, -2.42, 0, 1), (-2.0, -2.2, .62, 2), (2.45, -1.55, 0, 2.2), (2.62, -.95, 0, .5)): S.append(move(B, (x, CH+y, z), giraY(a), 1.15 if y == 0 else 1.0))
S.append(move(B, (1.55, CH+.27, -2.55), R(pi/2, .5, 0), 1.0))
bala = malha([el((0, 0, 0), .115)], FERRO, anel((.05, .09, .06), 26), 260)
for x, y, z in [(i*.23+j*.115, 0, j*.2) for j in range(3) for i in range(3-j)]+[(.115+i*.23, .19, .067) for i in range(2)]+[(.23, .19, .26), (.23, .37, .14)]: S.append(move(bala, (1.95+x, CH+.115+y, -2.3+z)))
for x, y, z, a, e in ((2.75, .28, -2.0, .3, 1), (2.7, .73, -2.05, .7, .72)): C = [caixote((0, 0, 0), (.27, .24, .27), MADEIRA, 26, tom=.8)]+[caixote((s*.24, 0, .273), (.032, .24, .008), BARRO, 40) for s in (-1, 1)]+[caixote((0, s*.21, .273), (.27, .032, .009), BARRO, 40) for s in (-1, 1)]+[caixote((0, 0, .272), (.035, .29, .006), BARRO, 40, R(0, 0, .85))]; S.append(move(junta(C), (x, CH+y-.04, z), giraY(-a), e))
M['sala'] = junta(S)
# varal de bandeirinhas
V = []; 
for (x0, y0, z0), (x1, y1, z1), n in (((-3.0, 2.25, -1.9), (3.1, 2.35, -2.2), 17), ((-3.2, 2.05, -1.0), (2.0, 2.5, -3.0), 15)):
    P = lambda t: np.array([x0+(x1-x0)*t, y0+(y1-y0)*t-.42*math.sin(pi*t), z0+(z1-z0)*t]); V.append(malha(linha([P(t) for t in np.linspace(0, 1, 15)], .006), CREME, fatia((1, 0, 0), 20), 260, h=.02) if 0 else junta([chapa([P(t), P(t+1/14), P(t+1/14)-[0, .012, 0], P(t)-[0, .012, 0]], CREME, liso(), 1, (0, 0, 1)) for t in np.linspace(0, 13/14, 14)]))
    for i in range(n): t = (i+.5)/n; p = P(t); w, h = .105, .25; o = rng.uniform(-.12, .12); q = lambda x, y: p+[x*math.cos(o), y, x*math.sin(o)]; c = [VERMELHO, AMARELO, AZUL, CREME][(i*3+(n == 15)) % 4]; f = lambda V: V[:, 0]*22+V[:, 1]*7; V += [chapa([q(-w, 0), q(0, 0), q(0, -h+.09), q(-w, -h)], c, f, 1.1, (0, 0, 1)), chapa([q(0, 0), q(w, 0), q(w, -h), q(0, -h+.09)], c, f, 1.1, (0, 0, 1))]
M['varal'] = junta(V)
M['lampiao'] = junta(torno([(0, 0), (.09, 0), (.095, .03), (.07, .045)], FERRO, 20, fatia((0, 1, 0), 60)), torno([(.07, .045), (.10, .10), (.10, .16), (.07, .22)], AMARELO, 20, leque((0, 0, 0), 14, 1), .3, 1.6), torno([(.07, .22), (.11, .23), (.07, .28), (.03, .30), (.03, .33), (0, .335)], FERRO, 20, fatia((0, 1, 0), 60)), [move(caixote((0, .13, 0), (.006, .09, .006), PRETO), (math.cos(a)*.10, 0, math.sin(a)*.10)) for a in (.8, 2.4, 3.9, 5.5)], malha([cap((0, .33, 0), (0, 1.6, 0), .008, .008)], CREME, fatia((0, 1, 0), 60), 60, h=.01))
ITENS3 = list(I)
