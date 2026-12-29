"""Esculpe a família, o tio, a Zuleide, o Caio e as crianças. Cada roupa é uma peça de barro à parte.
Uso: python3 gente.py [nome...]  grava /tmp/gente/<nome>.npz e junta todos em ../dados/gente.bin"""
import numpy as np, math, sys, os, json, struct, gzip, subprocess, tempfile
from barro import _grade, _pontos, ruido, rot
from skimage.measure import marching_cubes
from oficina import Peca, IDX, MET, rgb, AQUI, uni
v3 = lambda *a: np.array(a, float); st = lambda a, b, x: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a), 0, 1)); g = math.pi/180
OSSOS = ['quadril', 'espinha', 'peito', 'pescoco', 'cabeca', 'queixo', 'olhoE', 'olhoD', 'palpE', 'palpD', 'sobrE', 'sobrD', 'bracoE', 'antE', 'maoE', 'bracoD', 'antD', 'maoD', 'coxaE', 'canelaE', 'peE', 'coxaD', 'canelaD', 'peD', 'extra']
PAI = dict(quadril=None, espinha='quadril', peito='espinha', pescoco='peito', cabeca='pescoco', queixo='cabeca', olhoE='cabeca', olhoD='cabeca', palpE='cabeca', palpD='cabeca', sobrE='cabeca', sobrD='cabeca', bracoE='peito', antE='bracoE', maoE='antE', bracoD='peito', antD='bracoD', maoD='antD', coxaE='quadril', canelaE='coxaE', peE='canelaE', coxaD='quadril', canelaD='coxaD', peD='canelaD', extra='cabeca')
class Parte:
    def __init__(s, cam, cor, lus, passo, tris, osso=None, desl=None, pinta=None, uv='caixa', esc=1., macio=.05, veio=0, some=0, chao=None): s.P = []; s.__dict__.update({k: v for k, v in locals().items() if k != 's'}); s.P = []
    def cap(s, a, b, ra, rb=None, k=.03, op=0): s.P.append([0, *a, ra, *b, ra if rb is None else rb, k, op, 0, *([0]*9)]); return s
    def cil(s, a, b, r, rd=.004, k=.004, op=0): s.P.append([3, *a, r, *b, rd, k, op, 0, *([0]*9)]); return s
    def tubo(s, pts, raios, k=.02, op=0): [s.cap(pts[i], pts[i+1], raios[i], raios[i+1], k, op) for i in range(len(pts)-1)]; return s
    def elip(s, c, r, k=.04, op=0, R=None): s.P.append([1, *c, 0, *r, 0, k, op, 0, *(np.eye(3) if R is None else R).flatten()]); return s
    def caixa(s, c, h, r=.01, k=.02, op=0, R=None): s.P.append([2, *c, 0, *h, r, k, op, 0, *(np.eye(3) if R is None else R).flatten()]); return s
    def arr(s): return np.array(s.P, np.float64)
class Boneco:
    def __init__(s, nome, alt=1.72, omb=.18, bra=(.27, .24), perna=1., cab=1.15, pesc=.03):
        q = alt/1.72; s.nome = nome; s.q = q; s.cab = cab; J = s.J = {}; L = perna; yq = .93*q*L; t = (1.41*q-.93*q); J['quadril'] = v3(0, yq, 0); J['espinha'] = v3(0, yq+t*.27, 0); J['peito'] = v3(0, yq+t*.62, -.005); J['pescoco'] = v3(0, yq+t, -.012); J['cabeca'] = v3(0, yq+t+.06*q+pesc, .0)
        for n, x in (('E', 1), ('D', -1)):
            o = v3(x*omb*q, yq+t*.9, -.012); d = v3(x*math.sin(20*g), -math.cos(20*g), .03); d /= np.linalg.norm(d); J['braco'+n] = o; J['ant'+n] = o+d*bra[0]*q; d2 = v3(x*math.sin(16*g), -math.cos(16*g), .14); d2 /= np.linalg.norm(d2); J['mao'+n] = J['ant'+n]+d2*bra[1]*q
            J['coxa'+n] = v3(x*.09*q, yq-.02*q, 0); J['canela'+n] = v3(x*.098*q, .5*q*L, .012); J['pe'+n] = v3(x*.1*q, .085*q, -.012)
        s.c = J['cabeca']+v3(0, .125*cab, .012); C = s.c; e = cab; s.eye = [C+e*v3(x*.041, .012, .088) for x in (1, -1)]; s.re = .0265*e
        for i, n in enumerate('ED'): J['olho'+n] = s.eye[i]; J['palp'+n] = s.eye[i]; J['sobr'+n] = C+e*v3((1, -1)[i]*.044, .052, .1)
        J['queixo'] = C+e*v3(0, -.03, .02); J['extra'] = C; s.partes = []; s.det = []; s.r = np.random.default_rng(sum(map(ord, nome)))
    def parte(s, *a, **k): p = Parte(*a, **k); s.partes.append(p); return p
    def det_(s, osso, f):
        """detalhe feito na oficina (botão, bobe, olho) preso num osso só"""
        p = Peca(len(s.det)+7); f(p); s.det.append((osso, p.junta()))
    def segs(s):
        J = s.J; q = s.q; R = [('quadril', J['quadril']-v3(0, .03*q, 0), J['espinha'], .13*q), ('espinha', J['espinha'], J['peito'], .13*q), ('peito', J['peito'], J['pescoco']-v3(0, .03, 0), .13*q), ('pescoco', J['pescoco'], J['cabeca'], .05*q), ('cabeca', s.c-v3(0, .05, 0), s.c+v3(0, .05, 0), .11*s.cab)]
        for n in 'ED': d = J['mao'+n]-J['ant'+n]; d = d/np.linalg.norm(d); R += [('braco'+n, J['braco'+n], J['ant'+n], .045*q), ('ant'+n, J['ant'+n], J['mao'+n], .035*q), ('mao'+n, J['mao'+n], J['mao'+n]+d*.12*q, .03*q), ('coxa'+n, J['coxa'+n]-v3(0, .05*q, 0), J['canela'+n], .07*q), ('canela'+n, J['canela'+n], J['pe'+n], .05*q), ('pe'+n, J['pe'+n], J['pe'+n]+v3(0, -.05, .12)*q, .04*q)]
        return R
    def pesos(s, V, p):
        W = np.zeros((len(V), len(OSSOS)), np.float32)
        if isinstance(p.osso, str) and p.osso not in ('rosto', 'saia', 'cabelao'): W[:, OSSOS.index(p.osso)] = 1; return W
        if p.osso == 'rosto':
            L = (V-s.c)/s.cab; jaw = st(-.047, -.054, L[:, 1])*st(.0, .055, L[:, 2])*(1-st(-.13, -.15, L[:, 1])); pe = st(-.105, -.15, L[:, 1])*(1-jaw); W[:, 5] = jaw; W[:, 3] = pe; W[:, 4] = 1-jaw-pe; return W
        if p.osso == 'cabelao': f = st(s.c[1]-.1*s.cab, s.c[1]-.24*s.cab, V[:, 1])*.75; W[:, 4] = 1-f; W[:, 2] = f; return W
        for b, A, B, r in s.segs():
            if p.osso == 'saia' and b[:2] in ('ca', 'pe', 'co') and b not in ('coxaE', 'coxaD', 'pescoco', 'peito'): continue
            ab = B-A; h = np.clip(((V-A)@ab)/(ab@ab), 0, 1); d = np.linalg.norm(V-A-h[:, None]*ab, axis=1)-r; W[:, OSSOS.index(b)] = np.exp(-np.clip(d, -.02, 2)/(p.macio*.55))
        # braço não puxa o lado de lá nem a barriga
        for n, x in (('E', 1), ('D', -1)):
            for b in ('coxa', 'canela', 'pe', 'braco', 'ant', 'mao'): W[:, OSSOS.index(b+n)] *= st(-.03, .035, V[:, 0]*x)
        if p.osso == 'saia': # o vestido segue as duas pernas
            y0 = s.J['quadril'][1]; f = st(y0+.02, y0-.35*s.q, V[:, 1]); lado = st(-.12*s.q, .12*s.q, V[:, 0]); T = W.sum(1, keepdims=True)+1e-9; W = W/T; W[:, 18] = 0; W[:, 21] = 0; W[:, :3] += 1e-6; W /= W.sum(1, keepdims=True); W *= (1-f*.8)[:, None]; W[:, 18] += f*.8*lado; W[:, 21] += f*.8*(1-lado)
        return W/(W.sum(1, keepdims=True)+1e-9)
    def frente(s, p, x, y, z0=.35, de=(0, 0, -1)):
        A = p.arr(); P = v3(x, y, z0); d = v3(*de)
        for _ in range(90):
            q = _pontos(A, P[None].astype('f8'))[0]
            if q < .0006: break
            P = P+d*q*.8
        return P
    def casca(s, p, d, extra=0., base=None): # ponto da pele na direção d a partir do meio da cabeça
        d = uni(v3(*d)); o = (s.c if base is None else base); P = s.frente(p, *(o+d*.4*s.cab)[:2], (o+d*.4*s.cab)[2], -d); return P+d*extra
    def olhos(s, iris='#5a3a22', pele='#c98f68', cilio=0, branco='#e9e0cf', olheira=0, r=None):
        r = s.re if r is None else r
        for i, n in enumerate('ED'):
            c = s.eye[i]
            def f(p):
                p.r = np.random.default_rng(5)
                for a0, a1, cor, br in ((0, 17, '#0b0808', 0), (17, 36, iris, 1), (36, 44, iris, 0), (44, 180, branco, 0)):
                    cc = rgb(cor)*(.62 if (a0, a1) == (36, 44) else 1); A = np.linspace(a0, a1, 3 if a1 < 90 else 9)*g; T = np.linspace(0, 2*math.pi, 25); a, t = np.meshgrid(A, T, indexing='ij'); N = np.stack([np.sin(a)*np.cos(t), np.sin(a)*np.sin(t), np.cos(a)], -1); P = c+N*r*(1.035 if a1 < 60 else 1) if a1 < 44 else c+N*r*np.where(a[..., None] < 45*g, 1.035, 1.); k = np.repeat(cc[None], a.size, 0); 
                    if a1 == 180: k = k*(1-.3*st(50*g, 100*g, a.ravel())[:, None]*np.array([.4, 1, 1]))
                    nu = len(T); I, J = np.meshgrid(np.arange(len(A)-1), np.arange(nu-1), indexing='ij'); q = (I*nu+J).ravel(); F = np.concatenate([np.stack([q, q+nu, q+nu+1], 1), np.stack([q, q+nu+1, q+1], 1)]); p.mat('liso', '#fff', 2., brilho=br, grupo=9 if br else 0); p.poe(P.reshape(-1, 3), N.reshape(-1, 3), P.reshape(-1, 3)[:, :2]*3, F, cor=k, var=0)
            s.det_('olho'+n, f)
            def palp(p):
                R = r*1.13; A = np.linspace(0, math.pi, 17); B = np.linspace(-.02, math.pi*.62, 9); a, b = np.meshgrid(A, B, indexing='ij'); N = np.stack([np.cos(a), np.sin(a)*np.sin(b), np.sin(a)*np.cos(b)], -1); P = c+N*R; nu = len(B); I, J = np.meshgrid(np.arange(len(A)-1), np.arange(nu-1), indexing='ij'); q = (I*nu+J).ravel(); F = np.concatenate([np.stack([q, q+nu, q+nu+1], 1), np.stack([q, q+nu+1, q+1], 1)])[:, ::-1]; k = rgb(pele)[None]*(1-.16*np.exp(-(b.ravel()/.35)**2)-olheira*.25)[:, None]; p.mat('pele', pele, .5); p.poe(P.reshape(-1, 3), N.reshape(-1, 3), P.reshape(-1, 3)[:, :2]/.3, F, cor=k, var=0); 
                Q = np.stack([np.cos(A), 0*A, np.sin(A)], 1); p.mat('liso', '#1c100c' if cilio else np.array(rgb(pele))*.72, .5); p.tubo((c+Q*R*1.005)[1:-1], .0016 if cilio else .0014, 5, 1)
                if cilio: [p.tubo([c+Q[j]*R, c+Q[j]*(R+.004)+v3(0, .001, 0), c+Q[j]*(R+.009)+v3(0, .006, 0)], .0007, 4, 1) for j in range(3, 14, 2)]
            s.det_('palp'+n, palp)
    def esculpe(s, fator=1.):
        TODOS = np.concatenate([p.arr() for p in s.partes if len(p.P)]); R = [[] for _ in range(11)]; o = 0
        def poe(V, N, uv, cor, cam, lus, gru, bri, W, F):
            nonlocal o; idx = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, idx, 1); w[w < .02] = 0; w = w/(w.sum(1, keepdims=True)+1e-9); wi = np.round(w*255).astype(int); wi[:, 0] += 255-wi.sum(1)
            for i, a in enumerate((V, N, uv, np.clip(cor, 0, 1), cam, lus, gru, bri, idx, np.clip(wi, 0, 255), F+o)): R[i].append(a)
            o += len(V)
        for p in s.partes:
            A = p.arr(); lo = np.full(3, 1e9); hi = -lo
            for q in A:
                if q[10]: continue
                for c, r in ([(q[1:4], q[4]), (q[5:8], q[8])] if q[0] == 0 else [(q[1:4], q[4]), (q[5:8], q[4])] if q[0] == 3 else [(q[1:4], max(q[5:8])*(1.75 if q[0] == 2 else 1))]): lo = np.minimum(lo, c-r); hi = np.maximum(hi, c+r)
            ps = p.passo*fator; lo = lo-ps*4-.02; hi = hi+ps*4+.02; n = np.ceil((hi-lo)/ps).astype(np.int64)+1; V, F, _, _ = marching_cubes(_grade(A, lo, ps, n), 0.); V = (V*ps+lo).astype('f8'); F = F[:, ::-1].copy(); e = ps*.7
            N = np.stack([_pontos(A, V+np.eye(3)[a]*e)-_pontos(A, V-np.eye(3)[a]*e) for a in range(3)], 1); N = uni(N); dv = .0011*ruido(V, (30, 30, 30), 5, 3)+.0016*ruido(V, (9, 9, 9), 6, 2)
            if p.desl: dv = dv+p.desl(V, N)
            V2 = V+N*np.asarray(dv)[:, None]; fn = np.cross(V2[F[:, 1]]-V2[F[:, 0]], V2[F[:, 2]]-V2[F[:, 0]]); Nm = np.zeros_like(V2); [np.add.at(Nm, F[:, a], fn) for a in range(3)]; Nm = uni(Nm)
            if (Nm*N).sum() < 0: Nm = -Nm; F = F[:, ::-1].copy()
            ao = np.ones(len(V)); esc = 1.
            for h in (.006, .015, .04, .09): ao -= esc*np.clip((h-_pontos(TODOS, V2+N*h))/h, 0, 1)*.34; esc *= .75
            ao = np.clip(ao, p.chao if p.chao is not None else (.42 if p.cam in ('trico', 'tecido', 'florzinha', 'croche', 'renda') else .12), 1); C = np.repeat(rgb(p.cor)[None], len(V), 0)
            if p.pinta: C = p.pinta(V, N, C)
            C = C*np.sqrt(ao)[:, None]*(1+.035*ruido(V, (12, 12, 12), 77, 3))[:, None]
            d = tempfile.mkdtemp(); V2.astype('<f4').tofile(d+'/v'); Nm.astype('<f4').tofile(d+'/n'); F.astype('<u4').tofile(d+'/f'); subprocess.run(['node', AQUI+'/simplifica.mjs', d, str(min(p.tris, len(F)))], check=True, env={**os.environ, 'NOITE_NODE': '/home/claude/t/x.js'}); F = np.fromfile(d+'/f2', '<u4').reshape(-1, 3).astype(int)
            fn = np.abs(np.cross(V2[F[:, 1]]-V2[F[:, 0]], V2[F[:, 2]]-V2[F[:, 0]])); eixo = fn.argmax(1); ch = F*3+eixo[:, None]; u, inv = np.unique(ch, return_inverse=True); vi = u//3; ei = u % 3; Q = V2[vi]; m = MET[IDX[p.cam]]*p.esc
            uv = np.where((ei == 2)[:, None], np.stack([Q[:, 0], -Q[:, 1]], 1), np.where((ei == 0)[:, None], np.stack([Q[:, 2], -Q[:, 1]], 1), np.stack([Q[:, 0], Q[:, 2]], 1)))/m
            if p.veio: uv = uv[:, ::-1]
            n_ = len(vi); poe(Q, Nm[vi], uv, C[vi], np.full(n_, IDX[p.cam]), np.full(n_, min(1, p.lus/2)), np.zeros(n_), np.zeros(n_), s.pesos(V[vi], p), inv.reshape(-1, 3))
        for osso, r in s.det: W = np.zeros((len(r[0]), len(OSSOS)), 'f4'); W[:, OSSOS.index(osso)] = 1; poe(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], W, r[9])
        r = [np.concatenate(a) for a in R]; os.makedirs('/tmp/gente', exist_ok=True); np.savez('/tmp/gente/'+s.nome+'.npz', *r, J=np.array([s.J[b] for b in OSSOS])); print(s.nome, len(r[0]), 'vértices', len(r[10]), 'triângulos', flush=True)
# ================= pedaços que se repetem =================
def rosto(b, p, bochecha=1., queixo=1., nariz=1., narizL=1., testa=1., labio=1., fundo=1., orelha=1., papada=0, larg=1., ossudo=0):
    c, e = b.c, b.cab; P = lambda x, y, z: c+e*v3(x*larg, y, z); r = lambda *a: [e*q for q in a]
    p.elip(P(0, .03, -.012), r(.1*larg, .112*testa, .112), .03); p.elip(P(0, -.055, .025), r(.076*larg*queixo, .066, .078), .05); [p.elip(P(x*.052, -.028, .066), r(.034*bochecha, .03*bochecha, .028*bochecha), .035) for x in (1, -1)]; p.elip(P(0, -.098, .072), r(.026*queixo, .019, .02), .035)
    if papada: p.elip(P(0, -.115, .03), r(.07*papada, .035*papada, .06*papada), .04)
    p.cap(P(-.05, .042, .083), P(.05, .042, .083), .014*e, k=.03); p.cap(P(0, .03, .094), P(0, -.008, .118+.012*narizL), .0105*e*nariz, .0135*e*nariz, .02); p.elip(P(0, -.013, .121+.014*narizL), r(.0175*nariz, .015*nariz, .0165*nariz), .012); [p.elip(P(x*.0155*nariz, -.017, .111+.008*narizL), r(.0105*nariz, .0095*nariz, .0125*nariz), .01) for x in (1, -1)]
    [p.elip(P(x*.042, .012, .1), r(.0255, .02*fundo, .021), .022, 1) for x in (1, -1)]; [p.elip(P(x*.0085*nariz, -.0265, .116+.01*narizL), r(.0045*nariz, .004, .006*nariz), .005, 1) for x in (1, -1)]
    # boca: rolinhos dos lábios e o corte
    X = np.linspace(-1, 1, 9); W = .031; zb = lambda t: .1045-.017*t*t; cima = [P(t*W, -.0435+.0025*(1-t*t)-.0022*math.exp(-(t/.18)**2), zb(t)+.0035) for t in X]; baixo = [P(t*W*.92, -.0555-.0028*(1-t*t), zb(t)+.0025) for t in X]; ra = [e*(.0032+.0042*labio*(1-t*t)) for t in X]; p.tubo(cima, ra, .01); p.tubo(baixo, [q*1.12 for q in ra], .01)
    p.elip(P(0, -.0492, .085), r(.0325, .0016, .036), .003, 1); p.elip(P(0, -.0492, .07), r(.026, .010, .024), .004, 1)
    for x in (1, -1): R = rot(0, x*.35, -x*.12); p.elip(P(x*.104, -.002, -.012), r(.0085, .031*orelha, .021*orelha), .008, R=R); p.elip(P(x*.1115, .002, -.006), r(.006, .019*orelha, .0115*orelha), .006, 1, R=R)
    p.cap(P(0, -.06, -.02), b.J['pescoco']+v3(0, -.02, 0), .052*e*larg, .056*b.q*1.05, .04)
def pele_(b, cor, corado=.12, barba=0, corb='#5a5048', labio='#a85a4a', olheira=.25, creme=None):
    c, e = b.c, b.cab
    def f(V, N, C):
        L = (V-c)/e; x, y, z = L.T; ax = abs(x); k = C.copy(); m = lambda a, corx: k*(1-np.asarray(a)[:, None])+rgb(corx)[None]*np.asarray(a)[:, None]
        k = m(corado*np.exp(-((ax-.055)**2+(y+.028)**2)/.0006)*(z > 0), '#c2523f'); k = m(corado*1.1*np.exp(-((ax)**2+(y+.014)**2)/.00035)*(z > .1), '#b8483a'); k = m(corado*.9*(ax > .097)*(abs(y) < .04), '#c2523f')
        if barba: k = m(barba*st(-.018, -.05, y)*st(-.04, .03, z)*(1-.8*np.exp(-((ax/.034)**2+((y+.049)/.013)**2)))*st(-.15, -.115, y), corb)
        k = m(olheira*np.exp(-(((ax-.042)/.024)**2+((y+.012)/.013)**2))*(z > .05), '#6a3f4a')
        if creme: cr = st(-.13, -.11, y)*st(-.02, .02, z)*(1-st(.075, .09, y))*(1-np.exp(-(((ax-.042)/.026)**2+((y-.012)/.02)**2)*1.2)*1.6).clip(0, 1)*(1-1.6*np.exp(-((ax/.034)**2+((y+.049)/.014)**2))).clip(0, 1); cr = st(.35, .55, cr+.12*ruido(V, (60, 60, 60), 4, 2)); k = m(cr*.95, creme)
        lb = np.exp(-(np.maximum(ax-.024, 0)/.006)**2-((y+.0495)/.0085)**2)*(z > .088); k = m(np.clip(lb*1.1, 0, .8), labio); k = m((abs(y+.0492) < .0095)*(ax < .031)*st(.0985, .094, z)*(z > .03), '#2a0c0c'); return k
    return f
def mao(p, b, n, s=1., aperta=0):
    J = b.J; x = 1 if n == 'E' else -1; w = J['mao'+n]; d = uni(w-J['ant'+n]); lado = uni(np.cross(d, v3(0, 0, 1)))*x; fr = uni(np.cross(lado*x, d)); s = s*b.q
    p.elip(w+d*.05*s, (.022*s, .05*s, .036*s), .03, R=np.stack([lado, d, fr], 1))
    for i in range(4):
        z = (.027-.018*i)*s; L = (.034, .039, .037, .029)[i]*s; a = w+d*.085*s+fr*z; c1 = a+d*L*.95-lado*.006*s*(1+aperta*3); c2 = c1+d*L*.75*(1-aperta*.6)-lado*(.014+.02*aperta)*s; p.tubo([a, c1, c2], [.0105*s, .0095*s, .008*s], .008)
    a = w+d*.03*s+fr*.03*s; p.tubo([a, a+d*.032*s+fr*.026*s-lado*.006*s, a+d*.066*s+fr*.032*s-lado*.014*s], [.0135*s, .011*s, .009*s], .012)
def braco(p, b, n, r=(.045, .034, .03, .024)): J = b.J; q = b.q; M = (J['ant'+n]+J['mao'+n])/2; p.tubo([J['braco'+n], J['ant'+n], J['ant'+n]*.65+J['mao'+n]*.35, J['mao'+n]], [k*q for k in r], .03)
def perna(p, b, n, r=(.07, .046, .05, .03)): J = b.J; q = b.q; a, k, t = J['coxa'+n], J['canela'+n], J['pe'+n]; p.tubo([a, k, k*.68+t*.32+v3(0, 0, -.012*q), t], [x*q for x in r], .035)
def pe(p, b, n, s=1.):
    t = b.J['pe'+n]; x = 1 if n == 'E' else -1; q = b.q*s; p.tubo([t+v3(0, 0, -.004*q), t+v3(0, -.045*q, -.022*q)], [.031*q, .03*q], .02); p.tubo([t+v3(0, -.05*q, -.02*q), t+v3(x*.006*q, -.052*q, .09*q)], [.031*q, .03*q], .03)
    for i in range(5): p.cap(t+v3(x*(-.022+.0125*i)*q, -.06*q, (.108-.006*i)*q), t+v3(x*(-.024+.0135*i)*q, -.066*q, (.138-.011*i)*q), (.014-.0014*i)*q, k=.008)
def sobr(b, p, cor, gro=.0052, arco=.006, junta_=0, longe=.026, lus=.5, n=11):
    for i, nm in enumerate('ED'):
        x = (1, -1)[i]
        def f(q):
            q.mat('cabelo', cor, lus, gira=1); pts = [b.frente(p, b.c[0]+b.cab*x*(.018-junta_+t*(longe+.022+junta_)), b.c[1]+b.cab*(.0475+arco*math.sin(t*math.pi*.85)-.004*t)) for t in np.linspace(0, 1, 7)]; q.tubo(pts, np.array([.55, .95, 1.1, 1.05, .9, .65, .25])*gro*b.cab, 7, 2, chato=1.)
            for k in range(n): t = k/n*5.6; a = pts[int(t)]*(1-t % 1)+pts[int(t)+1]*(t % 1); q.tubo([a+v3(0, -gro*.5, .001), a+v3(x*.004, gro*.7, .0035), a+v3(x*.009, gro*1.5, .003)], .0009*b.cab, 4, 1)
        b.det_('sobr'+nm, f)
def mechas(p, b, linhas_, r0, r1, k=.006): [p.tubo(L, np.linspace(r0, r1, len(L))*b.cab, k) for L in linhas_]
fio = lambda b, amp=.0016, f=95: (lambda V, N: amp*np.sin((V[:, 0]-b.c[0])*f+ruido(V, (14, 14, 14), 3, 2)*3+np.sin(V[:, 2]*40)))
ruga = lambda amp=.004, e=(11, 17, 11), s=9: (lambda V, N: -amp*np.exp(-(ruido(V, e, s, 2)/.13)**2)+amp*.4*ruido(V, (6, 6, 6), s+1, 2))
B = {}
def quem(f): B[f.__name__] = f; return f
@quem
def pai():
    b = Boneco('pai', 1.76, .215, (.28, .25), 1., 1.2, .0); J = b.J; q = b.q; PEL = '#cf9873'; c, e = b.c, b.cab
    p = b.parte('pele', PEL, .75, .0036, 4600, 'rosto', pinta=pele_(b, PEL, .2, .8, '#5d5a58', '#a8604e', .3)); rosto(b, p, 1.22, 1.2, 1.35, 1.25, 1.02, .8, .95, 1.15, 1.05, 1.08); b.olhos('#4a2f1c', PEL, olheira=.25); sobr(b, p, '#2a211d', .0085, .004, .004, .03, n=16)
    # bigodão
    h = b.parte('cabelo', '#2e2521', .6, .0026, 1500, 'cabeca', veio=1, desl=fio(b, .0013, 160)); F = lambda x, y: b.frente(p, c[0]+e*x, c[1]+e*y)+v3(0, 0, .002)
    for x in (1, -1): [h.tubo([F(x*(.002+t*.03), -.029-.002*t), F(x*(.006+t*.04), -.04-.004*t)+v3(0, 0, .006), F(x*(.008+t*.05), -.05-.013*t)+v3(0, 0, .005)], [.0065*e, .0072*e, .003*e], .006) for t in np.linspace(0, 1, 8)]
    # careca com cabelo dos lados
    k = b.parte('cabelo', '#33291f', .5, .0036, 1500, 'cabeca', veio=1, desl=fio(b, .002, 120))
    for a in np.linspace(-150, 150, 27):
        s_ = math.sin(a*g); co = -math.cos(a*g); y1 = .052 if abs(a) > 75 else .062; k.tubo([c+e*v3(s_*.1, y1, co*.108-.012), c+e*v3(s_*.114, .01, co*.122-.012), c+e*v3(s_*.106, -.045 if abs(a) < 95 else -.018, co*.112-.012)], [.011*e, .013*e, .006*e], .012) if abs(a) < 112 else None
    b.det_('cabeca', lambda q_: (q_.mat('cabelo', '#33291f', .5), [q_.tubo([b.casca(p, (math.sin(a), math.cos(a)*(1.1), .02+i*.05+.1*math.sin(a+1.4)), .001+.0025*(j % 2)*(i % 2)) for j, a in enumerate(np.linspace(1.35, -1.25, 9))], .0011*e, 4, 2) for i in range(10)]))
    t = b.parte('pele', PEL, .6, .0062, 4200, macio=.055, pinta=lambda V, N, C: C*(1-.10*np.exp(-((V[:, 1]-J['antE'][1])/.03)**2))[:, None]); y = J['peito'][1]
    t.elip((0, y+.05, -.01), (.17, .15, .105), .06); [t.elip((x*.085, y+.055, .07), (.075, .055, .04), .05) for x in (1, -1)]; t.cap(J['pescoco']-v3(0, .03, 0), J['pescoco']+v3(0, .04, 0), .066, .06, .05); [t.cap(J['pescoco']-v3(-x*.05, .02, 0), J['braco'+n], .045, .056, .05) for n, x in (('E', 1), ('D', -1))]
    for n in 'ED': braco(t, b, n, (.058, .043, .046, .03)); mao(t, b, n, 1.12); perna(t, b, n, (.08, .054, .06, .034)); pe(t, b, n, 1.08)
    # regata de trico esticada na barriga
    r = b.parte('trico', '#f1ead9', .35, .0056, 4200, macio=.07, esc=.55, desl=ruga(.0035), pinta=lambda V, N, C: C*(1-.14*st(.5, .75, ruido(V, (7, 7, 7), 31, 3)+.5)*(V[:, 2] > .05))[:, None]*np.where((ruido(V, (5, 5, 5), 40, 2) > .42)[:, None], np.array([1, .93, .8]), 1)); yq = J['quadril'][1]
    r.elip((0, y+.02, -.008), (.183, .17, .118), .06); r.elip((0, yq+.15, .062), (.175, .15, .165), .08); r.elip((0, yq+.02, .0), (.165, .09, .125), .06); [r.elip((x*.085, y+.045, .073), (.08, .06, .045), .05) for x in (1, -1)]; [r.cap((x*.095, y+.1, .05), (x*.088, y+.185, -.012), .024, .02, .03) for x in (1, -1)]; [r.cap((x*.088, y+.185, -.012), (x*.09, y+.08, -.085), .02, .03, .03) for x in (1, -1)]
    [r.elip((x*.225, y+.1, -.01), (.085, .11, .12), .03, 1) for x in (1, -1)]; r.elip((0, y+.17, .08), (.062, .1, .1), .03, 1); r.elip((0, y+.2, -.1), (.06, .07, .1), .03, 1)
    # samba-canção listrada
    k = b.parte('tecido', '#7c8fae', .3, .006, 2600, macio=.06, desl=ruga(.0032, (8, 12, 8), 14), pinta=lambda V, N, C: np.where((V[:, 1] < yq-.268)[:, None], rgb('#d9dce0'), C)); k.elip((0, yq, .012), (.168, .075, .13), .05); k.cil((0, yq+.035, .012), (0, yq+.062, .012), .155, .012, .02)
    for n, x in (('E', 1), ('D', -1)): a = J['coxa'+n]; kk = J['canela'+n]; k.cap(a+v3(x*.0, -.02, .0), a*.36+kk*.64+v3(x*.012, 0, .004), .1, .096, .05); k.elip(kk*.8+a*.2+v3(x*.012, -.03, .004), (.088, .1, .088), .008, 1)
    chinelo(b, '#2f5f86', '#e8e2d2'); return b
def chinelo(b, tira, sola, s=1.08):
    for n, x in (('E', 1), ('D', -1)):
        t = b.J['pe'+n]; q = b.q*s
        def f(p): p.mat('liso', sola, .5); P = [[t[0]+(math.sin(a)*(.042 if math.cos(a) > 0 else .034)+x*.004)*q, .0, t[2]+(.052+math.cos(a)*.098)*q] for a in np.linspace(0, 2*math.pi, 23)[:-1]]; V = np.array(P); T = V+v3(0, .016, 0); n_ = len(V); cen = V.mean(0); p.poe(np.concatenate([T, [cen+v3(0, .016, 0)]]), np.tile([0, 1, 0], (n_+1, 1)), np.concatenate([T, [cen]])[:, ::2]*4, [[i, (i+1) % n_, n_] for i in range(n_)], cor=rgb(sola)); N = uni(V-cen); p.poe(np.concatenate([V, T]), np.concatenate([N, N]), np.zeros((2*n_, 2)), [t_ for i in range(n_) for t_ in ([i, (i+1) % n_, n_+i], [(i+1) % n_, n_+(i+1) % n_, n_+i])], cor=rgb(tira)*.9); p.mat('liso', tira, .8); [p.tubo([t+v3(x*-.012, -.056, .125)*q, t+v3(k*.018+x*.0, -.02, .088)*q, t+v3(k*.04+x*.004, -.05, .03)*q], .0055, 7, 6, chato=1) for k in (-1, 1)]
        b.det_('pe'+n, f)
exec(open(AQUI+'/gente2.py').read()) if os.path.exists(AQUI+'/gente2.py') else None
if __name__ == '__main__':
    nomes = [a for a in sys.argv[1:] if a in B] or ([] if '--junta' in sys.argv else list(B)); f = float(os.environ.get('GROSSO', 1))
    for n in nomes: B[n]().esculpe(f)
    itens = {}; buf = b''
    def poe(a):
        global buf
        b = a.reshape(len(a), -1); t = b.dtype; q = np.diff(b.astype('i8'), axis=0, prepend=np.zeros((1, b.shape[1]), 'i8')); q = (q & ((1 << (t.itemsize*8))-1)).astype('u'+str(t.itemsize)); o = len(buf); buf += q.T.tobytes(); buf += b'\0'*((-len(buf)) % 4); return o
    for n in B:
        if not os.path.exists(f'/tmp/gente/{n}.npz'): continue
        z = np.load(f'/tmp/gente/{n}.npz'); V, N, uv, cor, cam, lus, gru, bri, idx, w, F, = [z[f'arr_{i}'] for i in range(11)]; J = z['J']; m0 = V.min(0); e = (V.max(0)-m0)/65535; c = (V[F].mean(1)-m0)/(V.max(0)-m0); F = F[np.lexsort((c[:, 0], (c[:, 2]*5).astype(int), (c[:, 1]*14).astype(int)))]; ordem = F.ravel()[np.sort(np.unique(F.ravel(), return_index=True)[1])]; m = np.full(len(V), -1); m[ordem] = np.arange(len(ordem)); F = m[F]
        A = [((V-m0)/e+.5).astype('u2'), np.clip(np.round(N*127), -127, 127).astype('i1'), np.clip(np.round(uv*1024), -32768, 32767).astype('i2'), np.concatenate([(cor*255+.5).astype('u1'), cam[:, None].astype('u1')], 1), np.stack([np.clip(lus, 0, 1)*255, gru*16+np.round(bri*15), 0*lus], 1).astype('u1'), np.concatenate([idx, w], 1).astype('u1')]
        itens[n] = dict(m0=[round(float(x), 5) for x in m0], e=[float(x) for x in e], n=len(ordem), f=len(F), osso=1, o=[poe(a[ordem]) for a in A]+[poe(F.astype('u4').reshape(-1, 1))], J=[[round(float(x), 4) for x in q] for q in J])
    j = json.dumps(dict(itens=itens, ossos=OSSOS, pai=[OSSOS.index(PAI[b]) if PAI[b] else -1 for b in OSSOS]), separators=(',', ':')).encode(); j += b' '*((-len(j)) % 4); z = gzip.compress(struct.pack('<I', len(j))+j+buf, 9, mtime=0); open(AQUI+'/../dados/gente.bin', 'wb').write(z); print('gente.bin', len(z)//1024, 'KB', sum(i['f'] for i in itens.values()), 'triângulos')
