"""Esculpe o surfista e a surfista em barro digital (campos de distância), já nas juntas que o jogo usa.
Uso: python3 surfista.py [ele ela] ; grava ../js/surfista.js. As ferramentas de rosto, mão e pé são as da oficina do Noite em Claro."""
import sys, os, json, base64, subprocess, tempfile, math
AQ = os.path.dirname(os.path.abspath(__file__)); OF = AQ+'/../../noite-em-claro/estudio'; sys.path.insert(0, OF); sys.argv = sys.argv[:1]+sys.argv[1:]
import numpy as np
from skimage.measure import marching_cubes
from barro import _grade, _pontos, ruido, rot
import gente as G
from gente import Parte, v3, st, rosto, mao, pe, uni, rgb
g = math.pi/180; ABRE = 40*g                      # braços abertos 40° na pose de escultura
OS = ['hips', 'spine', 'head', 'shL', 'elL', 'shR', 'elR', 'hipL', 'knL', 'hipR', 'knR', 'wrL', 'wrR', 'anL', 'anR', 'mSp', 'mHd', 'mSL', 'mSR', 'mHL', 'mHR', 'mKL', 'mKR', 'mEL', 'mER']; I = {n: i for i, n in enumerate(OS)}
MEIO = [('hips', 'spine', 'mSp'), ('spine', 'head', 'mHd'), ('spine', 'shL', 'mSL'), ('spine', 'shR', 'mSR'), ('hips', 'hipL', 'mHL'), ('hips', 'hipR', 'mHR'), ('hipL', 'knL', 'mKL'), ('hipR', 'knR', 'mKR'), ('shL', 'elL', 'mEL'), ('shR', 'elR', 'mER')]
class Surf(G.Boneco):
    def __init__(s, nome, cab=1.04, q=1., ombro=.235):
        s.nome = nome; s.q = q; s.cab = cab; J = s.J = dict(quadril=v3(0, .95, 0), espinha=v3(0, 1.05, 0), peito=v3(0, 1.30, 0), pescoco=v3(0, 1.545, -.008), cabeca=v3(0, 1.57, 0))
        for n, x in (('E', 1), ('D', -1)):
            d = v3(x*math.sin(ABRE), -math.cos(ABRE), 0); J['braco'+n] = v3(x*ombro, 1.5, 0); J['ant'+n] = J['braco'+n]+d*.3; J['mao'+n] = J['ant'+n]+d*.262
            J['coxa'+n] = v3(x*.095, .92, 0); J['canela'+n] = v3(x*.095, .48, 0); J['pe'+n] = v3(x*.095, .085, -.012)
        s.c = J['cabeca']+v3(0, .128*cab, .018); C = s.c; e = cab; s.eye = [C+e*v3(x*.041, .012, .088) for x in (1, -1)]; s.re = .0255*e; s.partes = []; s.det = []
        J['queixo'] = C
    def parte(s, t, cor, tris, passo=.005, osso=None, desl=None, pinta=None, macio=.05): p = Parte('liso', cor, 1, passo, tris, osso, desl, pinta, macio=macio); p.t = t; s.partes.append(p); return p
    def seg(s):
        J = s.J; R = [('hips', J['quadril']-v3(0, .04, 0), v3(0, 1.0, 0), .13), ('spine', v3(0, 1.12, 0), v3(0, 1.45, 0), .13), ('head', J['cabeca']+v3(0, .02, 0), s.c+v3(0, .05, 0), .09)]
        for n, k in (('E', 'L'), ('D', 'R')):
            d = uni(J['mao'+n]-J['ant'+n]); R += [('sh'+k, J['braco'+n]+d*.02, J['ant'+n]-d*.02, .045), ('el'+k, J['ant'+n]+d*.02, J['mao'+n]-d*.01, .035), ('wr'+k, J['mao'+n]+d*.02, J['mao'+n]+d*.14, .03), ('hip'+k, J['coxa'+n]-v3(0, .09, 0), J['canela'+n]+v3(0, .03, 0), .075), ('kn'+k, J['canela'+n]-v3(0, .03, 0), J['pe'+n]+v3(0, .02, 0), .05), ('an'+k, J['pe'+n]-v3(0, .03, 0), J['pe'+n]+v3(0, -.05, .12), .04)]
        return R
    def pesos(s, V, p):
        W = np.zeros((len(V), len(OS)))
        if p.osso: W[:, I[p.osso]] = 1; return W
        for b, A, B, r in s.seg(): ab = B-A; h = np.clip(((V-A)@ab)/(ab@ab), 0, 1); d = np.linalg.norm(V-A-h[:, None]*ab, axis=1)-r; W[:, I[b]] = np.exp(-np.clip(d, -.02, 2)/(p.macio*.5))
        for k, x in (('L', 1), ('R', -1)):
            for b in ('hip', 'kn', 'an', 'sh', 'el', 'wr'): W[:, I[b+k]] *= st(-.02, .025, V[:, 0]*x)
            W[:, I['sh'+k]] *= st(.10, .24, V[:, 0]*x)
        cb = st(1.56, 1.60, V[:, 1]); 
        W /= W.sum(1, keepdims=True)
        for a, b, m in MEIO: h = 2*np.minimum(W[:, I[a]], W[:, I[b]])*.92; W[:, I[a]] -= h/2; W[:, I[b]] -= h/2; W[:, I[m]] += h
        return W/W.sum(1, keepdims=True)
    def esculpe(s, fator=1.):
        TODOS = np.concatenate([p.arr() for p in s.partes if len(p.P)]); R = []
        for p in s.partes:
            A = p.arr(); lo = np.full(3, 1e9); hi = -lo
            for q in A:
                if q[10]: continue
                for c, r in ([(q[1:4], q[4]), (q[5:8], q[8])] if q[0] == 0 else [(q[1:4], q[4]), (q[5:8], q[4])] if q[0] == 3 else [(q[1:4], max(q[5:8])*(1.75 if q[0] == 2 else 1))]): lo = np.minimum(lo, c-r); hi = np.maximum(hi, c+r)
            ps = p.passo; lo = lo-ps*4-.02; hi = hi+ps*4+.02; n = np.ceil((hi-lo)/ps).astype(np.int64)+1; V, F, _, _ = marching_cubes(_grade(A, lo, ps, n), 0.); V = (V*ps+lo).astype('f8'); F = F[:, ::-1].copy(); e = ps*.7
            N = uni(np.stack([_pontos(A, V+np.eye(3)[a]*e)-_pontos(A, V-np.eye(3)[a]*e) for a in range(3)], 1)); V2 = V+N*(p.desl(V, N) if p.desl else 0*V[:, 0])[:, None]; fn = np.cross(V2[F[:, 1]]-V2[F[:, 0]], V2[F[:, 2]]-V2[F[:, 0]]); Nm = np.zeros_like(V2); [np.add.at(Nm, F[:, a], fn) for a in range(3)]; Nm = uni(Nm)
            if (Nm*N).sum() < 0: Nm = -Nm; F = F[:, ::-1].copy()
            ao = np.ones(len(V)); esc = 1.
            for h in (.006, .015, .04, .09): ao -= esc*np.clip((h-_pontos(TODOS, V2+N*h))/h, 0, 1)*.34; esc *= .75
            ao = np.clip(ao, .3, 1); T = np.full(len(V), p.t); C = np.ones((len(V), 3))
            if p.pinta: r_ = p.pinta(V, N, C); C, T = r_ if isinstance(r_, tuple) else (r_, T)
            C = C*(ao**.7)[:, None]*(1+.03*ruido(V, (12, 12, 12), 77, 3))[:, None]
            d = tempfile.mkdtemp(); V2.astype('<f4').tofile(d+'/v'); Nm.astype('<f4').tofile(d+'/n'); F.astype('<u4').tofile(d+'/f'); subprocess.run(['node', OF+'/simplifica.mjs', d, str(int(min(p.tris*fator, len(F))))], check=True, env={**os.environ, 'NOITE_NODE': '/home/claude/t/x.js'}); F = np.fromfile(d+'/f2', '<u4').reshape(-1, 3).astype(int)
            u, inv = np.unique(F, return_inverse=True); R.append((V2[u], Nm[u], np.clip(C[u], 0, 1), T[u], s.pesos(V[u], p), inv.reshape(-1, 3)))
        for t, osso, r in s.det: W = np.zeros((len(r[0]), len(OS))); W[:, I[osso]] = 1; R.append((r[0], r[1], r[3], np.full(len(r[0]), t), W, r[9]))
        o = 0; X = [[] for _ in range(6)]
        for r in R: [X[i].append(r[i]+(o if i == 5 else 0)) for i in range(6)]; o += len(r[0])
        return [np.concatenate(x) for x in X]
    def det_(s, osso, f):  # olhos, sobrancelhas: cor própria (tinta 0)
        p = G.Peca(len(s.det)+7); f(p); m = {'cabeca': 'head', 'olhoE': 'head', 'olhoD': 'head', 'palpE': 'head', 'palpD': 'head', 'sobrE': 'head', 'sobrD': 'head', 'peD': 'anR', 'peE': 'anL'}; s.det.append((3 if osso[:4] == 'palp' else 0, m.get(osso, osso), p.junta()))
# tintas: 0 cor própria · 1 roupa · 2 detalhe da roupa · 3 pele · 4 cabelo
def pele(b, labio='#b5665a', corado=.16, barba=0):
    """pinta relativa: quanto a pele muda em cada lugar (multiplica o tom de pele escolhido)"""
    c, e = b.c, b.cab
    def f(V, N, C):
        x, y, z = ((V-c)/e).T; ax = abs(x); k = C.copy(); rosto_ = V[:, 1] > 1.55
        m = lambda a, cor: k*(1-np.asarray(a)[:, None])+k*np.array(cor)[None]*np.asarray(a)[:, None]
        k = m(corado*2.2*np.exp(-((ax-.055)**2+(y+.024)**2)/.0007)*(z > 0)*rosto_, [1.1, .74, .68]); k = m(corado*2.4*np.exp(-(ax**2+(y+.012)**2)/.0004)*(z > .1)*rosto_, [1.08, .7, .64])
        if barba: k = m(barba*st(-.022, -.05, y)*st(-.03, .03, z)*(1-.85*np.exp(-((ax/.034)**2+((y+.049)/.013)**2)))*st(-.15, -.115, y)*rosto_, [.62, .58, .56])
        lb = np.exp(-(np.maximum(ax-.024, 0)/.006)**2-((y+.0495)/.0085)**2)*(z > .088)*rosto_; k = m(np.clip(lb*1.1, 0, .85), [.92, .62, .58]); k = m((abs(y+.0492) < .0095)*(ax < .031)*st(.0985, .094, z)*(z > .03)*rosto_, [.25, .12, .12])
        # sol: ombros, nariz e joelhos um pouco mais queimados; palma e sola mais claras
        k = k*(1-.10*st(1.42, 1.52, V[:, 1])*(N[:, 1] > .2)*(V[:, 1] < 1.56))[:, None]; return k
    return f
def corpo_ele(b):
    J = b.J; p = b.parte(3, '#fff', 7600, .0052, pinta=pele(b), macio=.05, desl=lambda V, N: .0006*ruido(V, (40, 40, 40), 5, 2))
    # tronco de quem rema todo dia: costas largas, cintura fina
    p.elip((0, 1.385, -.012), (.158, .125, .098), .05); p.elip((0, 1.24, -.004), (.137, .15, .092), .07); p.elip((0, 1.07, .004), (.128, .11, .09), .06); p.elip((0, .95, 0), (.15, .095, .108), .05)
    for x in (1, -1):
        p.elip((x*.073, 1.405, .062), (.074, .052, .034), .03, R=rot(0, x*.25, x*.16))                       # peitoral
        p.elip((x*.118, 1.33, -.045), (.05, .12, .05), .05); p.cap((x*.03, 1.53, -.03), (x*.185, 1.505, -.012), .04, .042, .05)   # dorsal e trapézio
        for i, y in enumerate((1.265, 1.205, 1.145)): p.elip((x*.031, y, .083-.004*i), (.029, .026, .012), .014)          # barriga
        p.elip((x*.095, 1.17, .05), (.022, .07, .03), .03); p.elip((x*.07, 1.40, -.092), (.05, .07, .022), .03)
        p.cap((x*.016, 1.468, .064), (x*.16, 1.505, .02), .010, .012, .035)                                       # clavícula
        p.elip((x*.07, .95, -.05), (.066, .075, .055), .03)
    p.cap((0, 1.48, -.095), (0, 1.12, -.085), .008, .008, .03, 1); p.cap((0, 1.44, .108), (0, 1.12, .099), .004, .004, .02, 1); p.elip((0, 1.105, .1), (.006, .009, .012), .006, 1)
    p.cap((0, 1.49, -.012), (0, 1.60, .004), .063, .056, .05); [p.cap((x*.048, 1.60, -.02), (x*.016, 1.485, .056), .013, .011, .03) for x in (1, -1)]
    for n, x in (('E', 1), ('D', -1)):
        a, c, m = J['braco'+n], J['ant'+n], J['mao'+n]; d = uni(c-a); lado = v3(math.cos(ABRE)*x, math.sin(ABRE), 0)
        p.elip(a+d*.03+lado*.004, (.056, .075, .057), .035, R=rot(0, 0, x*ABRE*.9)); p.tubo([a, a+d*.12, a+d*.27, c], [.046, .044, .037, .035], .03)
        p.elip(a+d*.17+v3(0, 0, .018), (.032, .065, .03), .02, R=rot(0, 0, x*ABRE)); p.elip(a+d*.15-v3(0, 0, .022), (.034, .075, .028), .02, R=rot(0, 0, x*ABRE))
        p.tubo([c, c+d*.07, c+d*.17, m], [.035, .041, .032, .024], .025); mao(p, b, n, 1.05)
        q, k, t = J['coxa'+n], J['canela'+n], J['pe'+n]; p.tubo([q+v3(x*.004, .01, 0), q*.55+k*.45+v3(x*.006, 0, .006), k+v3(0, .05, 0), k], [.088, .073, .054, .05], .03); p.elip(q*.6+k*.4+v3(x*.012, 0, .035), (.05, .13, .038), .03); p.elip(q*.55+k*.45+v3(0, 0, -.035), (.046, .13, .036), .03)
        p.elip(k+v3(0, .006, .032), (.031, .035, .02), .018); [p.elip(k+v3(o*.017, .05, .036), (.018, .025, .013), .015) for o in (1, -1)]; p.tubo([k, k*.68+t*.32+v3(0, 0, -.014), k*.35+t*.65, t], [.047, .053, .038, .029], .03); [p.elip(k*.72+t*.28+v3(o*.018, 0, -.034), (.026, .068, .026), .02) for o in (1, -1)]; p.cap(t+v3(0, .1, -.026), t+v3(0, -.02, -.026), .012, .013, .015); pe(p, b, n, 1.02); [p.elip(t+v3(o*.028, .002, -.002), (.009, .012, .011), .012) for o in (1, -1)]
    return p
def bermuda(b, ate=.60, folga=.012):
    J = b.J; F = lambda V, N: .0045*np.sin(np.arctan2(V[:, 2], abs(V[:, 0])-.095)*5+ruido(V, (9, 9, 9), 5, 2)*4)*st(.95, .62, V[:, 1])-.004*np.exp(-(ruido(V, (13, 9, 13), 9, 2)/.14)**2)
    def cor(V, N, C):
        a_ = np.maximum.reduce([np.minimum(.42-np.abs(np.arctan2(V[:, 2], (abs(V[:, 0])-.09))), (.985-V[:, 1])*12)*.09, V[:, 1]-1.012, ate+.022-V[:, 1]]); T = 1+st(-.012, .012, a_)
        C = C*(1-.18*np.exp(-((abs(V[:, 1]-1.012))/.004)**2))[:, None]; C = C*(1-.22*np.exp(-((abs(V[:, 1]-ate-.024))/.003)**2))[:, None]; return C, T
    p = b.parte(1, '#fff', 2600, .005, desl=F, pinta=cor, macio=.05); p.elip((0, .965, .002), (.156+folga, .09, .114+folga), .04); [p.elip((x*.07, .945, -.066), (.082, .09, .07), .05) for x in (1, -1)]; p.cil((0, .985, .003), (0, 1.045, .003), .138, .014, .03); p.elip((0, 1.105, .0), (.123, .056, .088), .01, 1)
    for n, x in (('E', 1), ('D', -1)): a, k = J['coxa'+n], J['canela'+n]; f = v3(x*.112, ate, .004); p.tubo([a+v3(x*.004, .02, 0), (a+f)/2+v3(x*.006, 0, .003), f], [.099+folga*.6, .094+folga*.6, .090+folga], .045); p.elip(f+v3(0, -.045, 0), (.084+folga, .07, .084+folga), .006, 1); p.caixa(f+v3(0, -.075, 0), (.16, .075, .16), .004, .003, 1)
    return p
def fios(b, amp=.0022, f=120): return lambda V, N: amp*np.sin((V[:, 0]-b.c[0])*f+ruido(V, (12, 12, 12), 3, 2)*4+(V[:, 2]-b.c[2])*60)
def cabelo_tom(b, claro=.35): return lambda V, N, C: C*(1+claro*(st(-.1, .4, ruido(V, (24, 7, 24), 8, 2))-.35)+.25*claro*st(b.c[1]-.02, b.c[1]-.1, V[:, 1]))[:, None]
def olhos_(b, iris, cilio=0, abre=.5):
    b.olhos(iris, '#ffffff', 0, r=b.re); b.det = [d for d in b.det if d[0] != 3]                              # as pálpebras são refeitas, bem abertas
    for i in range(2):
        c = b.eye[i]
        def f(p, c=c):
            R = b.re*1.13; A = np.linspace(0, math.pi, 17); B = np.linspace(abre, math.pi*.62, 8); aa, bb = np.meshgrid(A, B, indexing='ij'); ab = bb*np.sin(aa)**.35+(1-np.sin(aa)**.35)*.12; N = np.stack([np.cos(aa), np.sin(aa)*np.sin(ab), np.sin(aa)*np.cos(ab)], -1); Q = c+N*R; nu = len(B); I_, J_ = np.meshgrid(np.arange(len(A)-1), np.arange(nu-1), indexing='ij'); q = (I_*nu+J_).ravel(); F = np.concatenate([np.stack([q, q+nu, q+nu+1], 1), np.stack([q, q+nu+1, q+1], 1)])[:, ::-1]; k = np.ones((aa.size, 3))*(1-.2*np.exp(-((bb.ravel()-abre)/.25)**2))[:, None]; p.poe(Q.reshape(-1, 3), N.reshape(-1, 3), Q.reshape(-1, 3)[:, :2], F, cor=k, var=0)
        p = G.Peca(3); p.mat('liso', '#ffffff'); f(p); b.det.append((3, 'head', p.junta()))
        A = np.linspace(0, math.pi, 13); s_ = np.sin(A); ab = abre*s_**.35+(1-s_**.35)*.12; Q = c+np.stack([np.cos(A), s_*np.sin(ab), s_*np.cos(ab)], 1)*b.re*1.15; p = G.Peca(4); p.mat('liso', '#1c100c' if cilio else '#5a3626'); p.tubo(Q[1:-1], .0021 if cilio else .0012, 5, 1)
        if cilio: [p.tubo([Q[j], Q[j]+v3((1, -1)[i]*.002, .002, .005), Q[j]+v3((1, -1)[i]*.005, .006, .008)], .0009, 4, 1) for j in ((2, 3, 4) if i == 0 else (8, 9, 10))]
        b.det.append((0, 'head', p.junta()))
def ele():
    b = Surf('ele', 1.1); c, e = b.c, b.cab; p = b.parte(3, '#fff', 4200, .0032, 'head', pinta=pele(b, barba=.55)); rosto(b, p, .92, 1.1, .84, .8, 1., .95, 1., .9, 0, .98); [p.elip(c+e*v3(x*.062, -.075, .03), (.02*e, .022*e, .035*e), .03) for x in (1, -1)]; olhos_(b, '#4b6a5c'); G.sobr(b, p, '#4a3018', .0058, .004, .002, .028, n=0)
    p.caixa(c+e*v3(0, -.19, 0), (.2, .055, .2), .01, .01, 1)
    h = b.parte(4, '#fff', 4200, .0032, 'head', desl=fios(b), pinta=cabelo_tom(b, .5)); h.elip(c+e*v3(0, .04, -.02), (.108*e, .108*e, .114*e), .03); h.elip(c+e*v3(0, -.04, .1), (.093*e, .108*e, .086*e), .02, 1); [h.elip(c+e*v3(x*.114, -.016, .004), (.026*e, .034*e, .026*e), .01, 1) for x in (1, -1)]; h.elip(c+e*v3(0, -.11, -.02), (.12*e, .05*e, .12*e), .02, 1); r = np.random.default_rng(12)
    for i in range(70):                                                                                       # mechas de sal, penteadas para trás e para o lado
        a = r.uniform(-math.pi, math.pi); fr = math.cos(a); el = r.uniform(.15, 1.35) if fr > -.2 else r.uniform(-.35, 1.2)
        d = v3(math.sin(a)*math.cos(el), math.sin(el), fr*math.cos(el)); 
        if fr > .5 and el < .5: continue
        P = c+e*v3(0, .035, -.018)+d*v3(.108, .108, .114)*e; vai = uni(v3(.35*math.sin(a)+.25, -.35-.5*(fr < 0), -.9 if fr > -.3 else -.2)+r.normal(0, .22, 3)); vai = uni(vai-d*(vai@d)); L = r.uniform(.035, .06)*e
        h.tubo([P-vai*.02*e, P+d*.006*e+vai*L*.45, P+d*.004*e+vai*L+v3(0, -.004, 0)], [.011*e, .012*e, .002*e], .009)
    for i, x in enumerate(np.linspace(-.072, .078, 9)): L = (.0, .012, -.004, .016, .004, .02, .0, .01, .004)[i]; h.tubo([c+e*v3(x*.6, .13, .03), c+e*v3(x*.95+.008, .112, .074), c+e*v3(x*1.08+.022, .078-L, .098-.25*abs(x)), c+e*v3(x*1.12+.036, .056-L, .101-.32*abs(x))], [.014*e, .0145*e, .011*e, .002*e], .011)
    corpo_ele(b); bermuda(b); estrepe(b); return b
def estrepe(b):
    t = b.J['peD']; p = b.parte(0, '#1c2329', 260, .0045, 'anR', pinta=lambda V, N, C: C*np.array([.11, .13, .15])); p.cil(t+v3(0, .018, -.008), t+v3(0, .062, -.008), .038, .006); p.caixa(t+v3(0, .04, -.048), (.012, .014, .012), .003, .003)
def ela():
    b = Surf('ela', 1.07, ombro=.235); J = b.J; c, e = b.c, b.cab; p = b.parte(3, '#fff', 4200, .0032, 'head', pinta=pele(b, corado=.22)); rosto(b, p, 1.02, .84, .68, .4, 1.02, 1.25, 1., .82, 0, .95); olhos_(b, '#5a3a20', 1); G.sobr(b, p, '#2a1a12', .0036, .007, 0, .026, n=0); p.caixa(c+e*v3(0, -.19, 0), (.2, .055, .2), .01, .01, 1)
    h = b.parte(4, '#fff', 4400, .0033, 'head', desl=fios(b, .0018, 150), pinta=cabelo_tom(b, .35)); h.elip(c+e*v3(0, .04, -.02), (.107*e, .106*e, .112*e), .03); h.elip(c+e*v3(0, -.03, .103), (.086*e, .106*e, .088*e), .02, 1); [h.elip(c+e*v3(x*.112, -.014, .004), (.027*e, .036*e, .028*e), .012, 1) for x in (1, -1)]; h.elip(c+e*v3(0, -.1, -.03), (.12*e, .05*e, .12*e), .02, 1)
    for x in (1, -1): h.tubo([c+e*v3(x*.03, .13, .055), c+e*v3(x*.085, .075, .075), c+e*v3(x*.108, .01, .045), c+e*v3(x*.108, -.05, .04)], [.014*e, .014*e, .009*e, .002*e], .008)
    r = np.random.default_rng(4); [h.tubo([c+e*v3(math.sin(a)*.016, .05+.016*math.cos(a), -.118), c+e*v3(math.sin(a)*.03+r.normal(0, .006), .02, -.16), c+e*v3(math.sin(a)*.04+r.normal(0, .01), -.075, -.165-.012*math.cos(a)), c+e*v3(math.sin(a)*.026+r.normal(0, .014), -.17-r.uniform(0, .03), -.14)], [.017*e, .02*e, .018*e, .004*e], .01) for a in np.linspace(0, 2*math.pi, 9)[:-1]]
    k = b.parte(2, '#fff', 200, .004, 'head'); k.cil(c+e*v3(0, .054, -.112), c+e*v3(0, .046, -.13), .028*e, .006)
    def corr(V, N, C):
        T = np.full(len(V), 1.); x = abs(V[:, 0]); lado = .02+.04*st(1.45, 1.0, V[:, 1])-np.abs(V[:, 2]); ao = (x-.235)*math.sin(ABRE)-(V[:, 1]-1.5)*math.cos(ABRE); br = (x > .2) & (V[:, 1] > .9) & (ao > .02); q = np.where(br, np.minimum((N[:, 0]*np.sign(V[:, 0])*math.cos(ABRE)+N[:, 1]*math.sin(ABRE)-.25)*.045, ao-.05), np.minimum(np.minimum(lado, x-.1), 1.42-V[:, 1])); T = 1+st(-.012, .012, q); C = C*(1-.25*np.exp(-((V[:, 0])/.0025)**2)*(V[:, 2] > 0)*(V[:, 1] > 1.2))[:, None]; return C, T
    m_ = b.parte(1, '#fff', 5200, .005, pinta=corr, macio=.05, desl=lambda V, N: -.0022*np.exp(-(ruido(V, (13, 18, 13), 9, 2)/.12)**2))
    m_.elip((0, 1.40, -.01), (.143, .111, .09), .05); m_.elip((0, 1.24, .0), (.118, .146, .086), .06); m_.elip((0, 1.09, .004), (.118, .086, .088), .06); m_.elip((0, .955, 0), (.166, .106, .118), .06); [m_.elip((x*.064, 1.365, .064), (.063, .061, .05), .03) for x in (1, -1)]; [m_.cap((x*.03, 1.52, -.02), (x*.17, 1.5, -.008), .039, .044, .045) for x in (1, -1)]; [m_.elip((x*.075, .94, -.07), (.082, .086, .072), .03) for x in (1, -1)]; m_.cap((0, 1.49, -.01), (0, 1.60, .004), .054, .051, .045)
    for n, x in (('E', 1), ('D', -1)): a, k, m = J['braco'+n], J['ant'+n], J['mao'+n]; d = uni(k-a); m_.elip(a+d*.02, (.053, .066, .052), .035, R=rot(0, 0, x*ABRE)); m_.tubo([a, a+d*.13, k, k+d*.07, m], [.047, .043, .035, .038, .027], .03); q, k2 = J['coxa'+n], J['canela'+n]; m_.tubo([q+v3(x*.012, .0, 0), q*.55+k2*.45+v3(x*.004, 0, .004)], [.099, .080], .04)
    m_.elip((0, 1.60, .02), (.075, .055, .08), .008, 1)
    for n, x in (('E', 1), ('D', -1)): d = uni(J['mao'+n]-J['ant'+n]); m_.elip(J['mao'+n]+d*.045, (.05, .06, .05), .004, 1, R=rot(0, 0, x*ABRE)); m_.caixa(v3(x*.1, .70-.06, 0), (.12, .06, .14), .004, .004, 1)
    t = b.parte(3, '#fff', 6000, .0052, pinta=pele(b), macio=.05)
    t.elip((0, 1.40, -.01), (.135, .103, .082), .05); t.elip((0, 1.24, .0), (.112, .14, .08), .06); t.elip((0, 1.09, .004), (.112, .08, .082), .06); t.elip((0, .955, 0), (.16, .1, .112), .06); [t.elip((x*.064, 1.365, .064), (.057, .055, .044), .03) for x in (1, -1)]; [t.cap((x*.03, 1.52, -.02), (x*.17, 1.5, -.008), .033, .038, .045) for x in (1, -1)]; [t.elip((x*.075, .94, -.07), (.076, .08, .066), .03) for x in (1, -1)]; t.cap((0, 1.48, -.09), (0, 1.12, -.08), .007, .007, .03, 1); t.cap((0, 1.49, -.01), (0, 1.60, .004), .047, .044, .045)
    for n, x in (('E', 1), ('D', -1)):
        a, k, m = J['braco'+n], J['ant'+n], J['mao'+n]; d = uni(k-a); t.elip(a+d*.02, (.047, .06, .046), .035, R=rot(0, 0, x*ABRE)); t.tubo([a, a+d*.13, k, k+d*.07, m], [.041, .037, .029, .032, .021], .03); mao(t, b, n, .93)
        q, k, f = J['coxa'+n], J['canela'+n], J['pe'+n]; t.tubo([q+v3(x*.012, .0, 0), q*.55+k*.45+v3(x*.004, 0, .004), k+v3(0, .04, 0), k], [.093, .073, .05, .046], .04); t.elip(k+v3(0, .004, .028), (.028, .032, .018), .018); t.tubo([k, k*.68+f*.32+v3(0, 0, -.014), k*.35+f*.65, f], [.044, .049, .035, .027], .03); t.elip(k*.72+f*.28+v3(0, 0, -.03), (.036, .066, .024), .025); pe(t, b, n, .94)
    estrepe(b); return b
if __name__ == '__main__':
    so = [a for a in sys.argv[1:] if a in ('ele', 'ela')] or ['ele', 'ela']; o = {'ossos': OS, 'abre': ABRE}
    alvo = AQ+'/../js/surfista.js'; b64 = lambda a: base64.b64encode(a.tobytes()).decode()
    for nm in so:
        for suf, fat in (('', 1.), ('_leve', .28)):
            b = globals()[nm](); V, N, C, T, W, F = b.esculpe(fat); idx = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, idx, 1); w[w < .03] = 0; w /= w.sum(1, keepdims=True); wi = np.round(w*255).astype(int); wi[:, 0] += 255-wi.sum(1); lo = V.min(0); e = (V.max(0)-lo)/65535
            o[nm+suf] = dict(n=len(V), f=len(F), lo=[round(float(x), 5) for x in lo], e=[float(x) for x in e], P=b64(((V-lo)/e+.5).astype('<u2')), N=b64(np.clip(np.round(N*127), -127, 127).astype('i1')), C=b64(np.concatenate([(np.clip(C, 0, 1)*255+.5).astype('u1'), T[:, None].astype('u1')], 1)), I=b64(idx.astype('u1')), W=b64(np.clip(wi, 0, 255).astype('u1')), F=b64(F.astype('<u2'))); print(nm+suf, len(V), len(F), flush=True)
    open(alvo, 'w').write('/* feito por estudio/surfista.py */\nwindow.SURFISTA='+json.dumps(o, separators=(',', ':'))+';\n'); print(os.path.getsize(alvo)//1024, 'KB')
