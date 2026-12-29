"""Noite em Claro · oficina: peças de cenário feitas de caixas, torneados, tubos e panos, com quina gasta e mão torta."""
import numpy as np, math, json, os
from contextlib import contextmanager
AQUI = os.path.dirname(os.path.abspath(__file__)); CAM = json.load(open(AQUI+'/camadas.json')); IDX = {n: i for i, n in enumerate(CAM['nomes'])}; MET = CAM['metros']; PAP = json.load(open(AQUI+'/papeis.json')); IDX['papeis'] = 31
GRAO = {'madeira', 'cabelo', 'casca'}
def rgb(h):
    if isinstance(h, str): h = h.lstrip('#'); h = ''.join(c*2 for c in h) if len(h) == 3 else h; return np.array([int(h[i:i+2], 16)/255 for i in (0, 2, 4)])
    return np.asarray(h, float)
def RX(a): c, s = math.cos(a), math.sin(a); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]], float)
def RY(a): c, s = math.cos(a), math.sin(a); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]], float)
def RZ(a): c, s = math.cos(a), math.sin(a); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]], float)
G = math.pi/180
def uni(v): return v/np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
class Peca:
    def __init__(s, semente=1): s.r = np.random.default_rng(semente); s.partes = []; s.A = np.eye(3); s.t = np.zeros(3); s.S = np.ones(3); s.pil = []; s.torto = 1.; s.simples = False; s.mat('liso')
    def mat(s, cam, cor='#ffffff', lustro=1., esc=1., brilho=0, grupo=0, mexe=0, gira=0): s.c = cam; s.cor = rgb(cor); s.lus = lustro; s.esc = esc; s.bri = brilho; s.gru = grupo; s.mexe = mexe; s.gira = gira; return s
    @contextmanager
    def em(s, x=0, y=0, z=0, ry=0, rx=0, rz=0, e=1.):
        s.pil.append((s.A, s.t)); B = RY(ry*G)@RX(rx*G)@RZ(rz*G); e = np.ones(3)*np.asarray(e, float); s.t = s.t+s.A@np.array([x, y, z], float); s.A = s.A@B@np.diag(e)
        yield s
        s.A, s.t = s.pil.pop()
    def poe(s, v, n, uv, f, cam=None, cor=None, vivo=True, var=None, lus=None):
        v = np.asarray(v, float); n = np.asarray(n, float); M = np.linalg.inv(s.A).T; V = v@s.A.T+s.t; Nn = uni(n@M.T); c = s.c if cam is None else cam; k = np.ones((len(v), 3))*(s.cor if cor is None else np.asarray(cor)); f = np.asarray(f, np.int64)
        if np.linalg.det(s.A) < 0: f = f[:, ::-1]
        s.partes.append((V, Nn, np.asarray(uv, float), np.clip(k*(1+s.r.normal(0, .025) if var is None else 1), 0, 1), np.full(len(v), IDX[c]), np.full(len(v), min(1, s.lus/2 if lus is None else lus/2)), np.full(len(v), s.gru), np.full(len(v), s.bri), np.ones(len(v))*s.mexe, f)); return s
    def _uv(s, a, b, cam=None): m = MET[IDX[cam or s.c]]*s.esc; o = s.r.uniform(0, 1, 2); return np.stack([a/m+o[0], b/m+o[1]], -1)
    def caixa(s, w, h, d, x=0, y=0, z=0, r=.008, ry=0, rx=0, rz=0, passo=.5, sem=(), cores=None, torto=None, **dec):
        """y é a base. dec: frente='papel' (nome no atlas) ou frente=('mat','cor')"""
        if s.simples: r = 0
        t = (s.torto if torto is None else torto)*min(1, .25/max(w, h, d, .05)); j = s.r.normal(0, .55, 3)*t
        with s.em(x, y+h/2, z, ry+j[0], rx+j[1]*.4, rz+j[2]*.4):
            H = np.array([w, h, d])/2; r = min(r, *H*.98); o3 = np.argmax(H)
            for nome, ax, sg, ua, va in (('frente', 2, 1, 0, 1), ('tras', 2, -1, 0, 1), ('dir', 0, 1, 2, 1), ('esq', 0, -1, 2, 1), ('cima', 1, 1, 0, 2), ('baixo', 1, -1, 0, 2)):
                if nome in sem: continue
                def lin(k):
                    a, b = H[k], H[k]-r; q = max(1, math.ceil(2*b/passo)); L = list(np.linspace(-b, b, q+1)); return np.array(([-a]+L+[a]) if r > 0 else L)
                U, V = lin(ua), lin(va); u, v = np.meshgrid(U, V); P = np.zeros((u.size, 3)); P[:, ax] = H[ax]*sg; P[:, ua] = u.ravel(); P[:, va] = v.ravel(); I = np.clip(P, -(H-r), H-r); N = P-I; l = np.linalg.norm(N, axis=1, keepdims=True); pl = np.zeros(3); pl[ax] = sg; N = np.where(l < 1e-9, pl, N/np.maximum(l, 1e-9)); Q = I+N*r if r > 0 else P
                fu = -1 if nome in ('tras', 'dir') else 1; fv = -1 if nome == 'cima' else 1; dd = dec.get(nome); nu, nv = len(U), len(V); i, jj = np.meshgrid(np.arange(nu-1), np.arange(nv-1)); a = (jj*nu+i).ravel(); F = np.concatenate([np.stack([a, a+1, a+nu+1], 1), np.stack([a, a+nu+1, a+nu], 1)])
                e1 = Q[F[:, 1]]-Q[F[:, 0]]; e2 = Q[F[:, 2]]-Q[F[:, 0]]; 
                if (np.cross(e1, e2)[:, ax].sum()*sg) < 0: F = F[:, ::-1]
                if isinstance(dd, str): x0, y0, x1, y1 = PAP[dd]; uu = fu*u.ravel()/(2*H[ua])+.5; vv = .5-fv*v.ravel()/(2*H[va]); s.poe(Q, N, np.stack([x0+(x1-x0)*uu, y0+(y1-y0)*vv], 1), F, 'papeis', (1, 1, 1), var=0)
                else:
                    cam, cor = (dd if dd else (None, None)); cm = cam or s.c; a_, b_ = u.ravel()*fu, v.ravel()*fv
                    if cm in GRAO and (o3 == va or (o3 != ua and H[va] > H[ua])) != bool(s.gira): a_, b_ = b_, a_
                    s.poe(Q, N, s._uv(a_, -b_, cm), F, cm, None if cor is None else rgb(cor))
        return s
    def torno(s, perfil, x=0, y=0, z=0, lados=16, vivo=.7, sx=1., sz=1., ry=0, rx=0, rz=0, papel=None, faixa=None, cor2=None):
        with s.em(x, y, z, ry, rx, rz):
            lados = max(6, lados*2//3) if s.simples else lados; P = np.array(perfil, float); m = len(P); T = uni(np.diff(P, axis=0)+1e-12); Nn = np.stack([T[:, 1], -T[:, 0]], 1); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); a = np.linspace(0, 2*math.pi, lados+1); ca, sa = np.cos(a), np.sin(a)
            for k in range(m-1):
                if np.allclose(P[k], P[k+1]): continue
                me = Nn[k]; na = me; nb = me
                if k > 0 and me@Nn[k-1] > vivo: na = uni(me+Nn[k-1])
                if k < m-2 and me@Nn[k+1] > vivo: nb = uni(me+Nn[k+1])
                V = []; N = []; UVv = []; rm = max(P[:, 0].max(), .01); m_ = MET[IDX[s.c]]*s.esc
                for (r, yy), nn, l in ((P[k], na, L[k]), (P[k+1], nb, L[k+1])): V.append(np.stack([r*ca*sx, np.full_like(ca, yy), r*sa*sz], 1)); N.append(np.stack([nn[0]*ca/sx, np.full_like(ca, nn[1]), nn[0]*sa/sz], 1)); q = np.stack([a*rm/m_, np.full_like(a, l/m_)], 1); UVv.append(q[:, ::-1] if s.c in GRAO and False else q)
                n1 = lados+1; i = np.arange(lados); F = [];
                if P[k][0] > 1e-6: F.append(np.stack([i, i+n1, i+1], 1))
                if P[k+1][0] > 1e-6: F.append(np.stack([i+1, i+n1, i+n1+1], 1))
                if not F: continue
                pap = papel and faixa and faixa[0] <= k < faixa[1]
                if pap: x0, y0, x1, y1 = PAP[papel]; q = [np.stack([x1-(x1-x0)*((a/math.pi) % 1.0001), np.full_like(a, y1-(y1-y0)*(P[k+o][1]-P[faixa[0]][1])/(P[faixa[1]][1]-P[faixa[0]][1]))], 1) for o in (0, 1)]; UVv = q
                s.poe(np.concatenate(V), np.concatenate(N), np.concatenate(UVv), np.concatenate(F), 'papeis' if pap else None, (1, 1, 1) if pap else None, var=0)
        return s
    def cil(s, r, h, x=0, y=0, z=0, lados=14, q=.006, **k): q = min(q, r*.5, h*.5); return s.torno([[0, 0], [r-q, 0], [r, q], [r, h-q], [r-q, h], [0, h]], x, y, z, lados, **k)
    def bola(s, r, x=0, y=0, z=0, lados=14, an=9, e=(1, 1, 1), **k):
        a = np.linspace(-math.pi/2, math.pi/2, an+1); p = [[max(0, math.cos(q)*r), math.sin(q)*r] for q in a]; p[0][0] = p[-1][0] = 0
        with s.em(x, y, z, e=e): s.torno(p, lados=lados, vivo=-1, **k)
        return s
    def tubo(s, pts, r, lados=7, passos=5, fecha=True, chato=1.):
        if isinstance(r, (np.ndarray, list, tuple)): r = (lambda R: lambda t: float(np.interp(t, np.linspace(0, 1, len(R)), R)))(np.asarray(r, float))
        P = np.array(pts, float); n = len(P)-1; C = []
        q = lambda i: P[max(0, min(n, i))]
        for k in range(n):
            for t in np.arange(passos)/passos: a, b, c, d = q(k-1), q(k), q(k+1), q(k+2); C.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
        C.append(P[n]); C = np.array(C); N = len(C); up = np.array([0, 1, 0.]); V = []; Nn = []; UV = []; L = 0; a = np.linspace(0, 2*math.pi, lados+1); m_ = MET[IDX[s.c]]*s.esc; E = []
        for i in range(N):
            t = uni(C[min(N-1, i+1)]-C[max(0, i-1)]); up = up if abs(t@up) < .95 else (np.array([1, 0, 0.]) if abs(t[0]) < .9 else np.array([0, 0, 1.])); e = uni(np.cross(up, t)); f = np.cross(t, e); up = f; rr = r(i/(N-1)) if callable(r) else r; nn = np.outer(np.cos(a), e)+np.outer(np.sin(a), f)*chato; V.append(C[i]+nn*rr); Nn.append(nn); L += np.linalg.norm(C[i]-C[i-1]) if i else 0; UV.append(np.stack([np.full_like(a, L/m_), a*(rr if rr > .004 else .004)/m_], 1) if s.c in GRAO or True else 0); E.append((e, f, t))
        n1 = lados+1; F = []
        for i in range(N-1): j = np.arange(lados)+i*n1; F += [np.stack([j, j+1, j+n1], 1), np.stack([j+1, j+n1+1, j+n1], 1)]
        s.poe(np.concatenate(V), np.concatenate(Nn), np.concatenate(UV), np.concatenate(F))
        if fecha:
            for i, sg in ((0, -1), (N-1, 1)): rr = V[i]; c = C[i]; t = E[i][2]*sg; vv = np.vstack([c, rr]); j = np.arange(1, lados+1); F = np.stack([np.zeros(lados, int), j, j+1], 1); s.poe(vv, np.ones((len(vv), 3))*t, np.zeros((len(vv), 2)), F if sg > 0 else F[:, ::-1])
        return s
    def folha(s, w, h, x=0, y=0, z=0, papel=None, nx=1, ny=1, curva=None, dupla=False, ry=0, rx=0, rz=0, uvs=None):
        """plano virado para +z; origem no centro"""
        with s.em(x, y, z, ry, rx, rz):
            u, v = np.meshgrid(np.linspace(0, 1, nx+1), np.linspace(0, 1, ny+1)); X = (u-.5)*w; Y = (v-.5)*h; Z = curva(u, v) if curva else np.zeros_like(u); P = np.stack([X, Y, Z], -1); du = np.gradient(P, axis=1); dv = np.gradient(P, axis=0); N = uni(np.cross(du, dv)); i, j = np.meshgrid(np.arange(nx), np.arange(ny)); a = (j*(nx+1)+i).ravel(); F = np.concatenate([np.stack([a, a+1, a+nx+2], 1), np.stack([a, a+nx+2, a+nx+1], 1)])
            if papel: x0, y0, x1, y1 = PAP[papel]; q = np.stack([x0+(x1-x0)*u.ravel(), y1-(y1-y0)*v.ravel()], 1); s.poe(P.reshape(-1, 3), N.reshape(-1, 3), q, F, 'papeis', (1, 1, 1), var=0)
            else: q = np.stack([u.ravel(), 1-v.ravel()], 1)*uvs if uvs else s._uv(X.ravel(), -Y.ravel()); s.poe(P.reshape(-1, 3), N.reshape(-1, 3), q, F)
            if dupla:
                if papel: s.poe(P.reshape(-1, 3)-N.reshape(-1, 3)*.002, -N.reshape(-1, 3), np.zeros((u.size, 2)), F[:, ::-1], 'papel', (.8, .76, .68))
                else: s.poe(P.reshape(-1, 3)-N.reshape(-1, 3)*.004, -N.reshape(-1, 3), q, F[:, ::-1])
        return s
    def malha(s, P, uv=None, dupla=0, cor=None):
        """grade de pontos [linhas, colunas, 3]"""
        ny, nx = P.shape[0]-1, P.shape[1]-1; N = uni(np.cross(np.gradient(P, axis=1), np.gradient(P, axis=0))); i, j = np.meshgrid(np.arange(nx), np.arange(ny)); a = (j*(nx+1)+i).ravel(); F = np.concatenate([np.stack([a, a+1, a+nx+2], 1), np.stack([a, a+nx+2, a+nx+1], 1)])
        if uv is None: lu = np.concatenate([np.zeros((ny+1, 1)), np.cumsum(np.linalg.norm(np.diff(P, axis=1), axis=2), 1)], 1); lv = np.concatenate([np.zeros((1, nx+1)), np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=2), 0)], 0); uv = np.stack([lu.mean(0)[None].repeat(ny+1, 0), lv.mean(1)[:, None].repeat(nx+1, 1)], -1)/(MET[IDX[s.c]]*s.esc)
        k = None if cor is None else cor.reshape(-1, 3); s.poe(P.reshape(-1, 3), N.reshape(-1, 3), uv.reshape(-1, 2), F, cor=k)
        if dupla: s.poe((P-N*dupla).reshape(-1, 3), -N.reshape(-1, 3), uv.reshape(-1, 2), F[:, ::-1], cor=k)
        return s
    def almofada(s, w, h, d, x=0, y=0, z=0, ry=0, rx=0, rz=0, q=.55, rugas=.012, nx=14, ny=10):
        with s.em(x, y, z, ry, rx, rz):
            u = np.linspace(0, 2*math.pi, nx*2+1); v = np.linspace(-math.pi/2, math.pi/2, ny+1); uu, vv = np.meshgrid(u, v); sp = lambda a, e: np.sign(a)*np.abs(a)**e; X = w/2*sp(np.cos(vv), .7)*sp(np.cos(uu), q); Z = d/2*sp(np.cos(vv), .7)*sp(np.sin(uu), q); Y = h/2*np.sin(vv); f = s.r.uniform(0, 6, 4); k = rugas*(np.sin(X*17+f[0]+Z*9)+np.sin(Z*21+f[1]-X*6))*np.cos(vv)**.5; Y = Y+k*np.sign(Y+1e-9)*.8; Y -= .02*np.exp(-((X/w)**2+(Z/d)**2)*14)*(Y > 0)*min(1, h/.12); P = np.stack([X, Y, Z], -1)[:, ::-1]; s.malha(P)
        return s
    def pano(s, w, l, x=0, y=0, z=0, cai=(.3, .3, .3, .3), nx=26, nz=30, rugas=.012, dobra=.03, ry=0, corpo=None, seed=0, vira=0, papel=0, uv1=False):
        """coberta sobre um tampo w x l; cai = quanto desce em [esq, dir, tras(-z), frente(+z)]; corpo = função(x,z) de altura"""
        r = np.random.default_rng(seed+int(w*100)); f = r.uniform(0, 6.28, 9)
        with s.em(x, y, z, ry):
            ue = np.linspace(-w/2-cai[0], w/2+cai[1], nx+1); ve = np.linspace(-l/2-cai[2], l/2+cai[3], nz+1); U, V = np.meshgrid(ue, ve); fx = np.maximum(np.abs(U)-w/2, 0); fz = np.maximum(np.abs(V)-l/2, 0); X = np.clip(U, -w/2, w/2); Z = np.clip(V, -l/2, l/2); X = X+np.sign(U)*(np.minimum(fx, .03)*.7); Z = Z+np.sign(V)*(np.minimum(fz, .03)*.7); Y = -(np.maximum(fx, fz))*1.; 
            topo = (fx+fz) <= 0; ru = rugas*(np.sin(U*11+V*5+f[0])+.7*np.sin(V*17-U*7+f[1])+.6*np.sin(U*23+f[2]+V*3)); Y = Y+np.where(topo, ru, ru*.3); q = np.maximum(fx, fz); X += np.sign(U)*(fx > 0)*(dobra*np.sin(V*19+f[3]+np.sin(V*5)*1.3)+dobra*.7)*np.minimum(1, fx/.2); Z += np.sign(V)*(fz > 0)*(dobra*np.sin(U*19+f[4]+np.sin(U*6)*1.2)+dobra*.7)*np.minimum(1, fz/.2)
            if corpo: Y += corpo(X, Z)*np.clip(1-q*5, 0, 1)
            m = MET[IDX[s.c]]*s.esc; s.malha(np.stack([X, Y, Z], -1), np.stack([U/m, V/m], -1), dupla=.012)
        return s
    def cortina(s, w, h, x=0, y=0, z=0, ry=0, ondas=7, prof=.05, nx=44, ny=10, abre=0, dupla=.006):
        f = s.r.uniform(0, 6)
        with s.em(x, y, z, ry): u, v = np.meshgrid(np.linspace(0, 1, nx+1), np.linspace(0, 1, ny+1)); k = .55+.45*(1-v); X = (u-.5)*w*(1-.06*(1-v)*np.sin(v*3)); Z = prof*k*np.sin(u*ondas*2*math.pi+f+np.sin(v*2.2+u*3)*.7)+prof*.35*np.sin(u*ondas*5.3+f*2)*k; s.malha(np.stack([X, v*h, Z], -1), np.stack([u*w*1.5, v*h], -1)/(MET[IDX[s.c]]*s.esc), dupla=dupla)
        return s
    def junta(s):
        o = 0; R = [[] for _ in range(10)]
        for p in s.partes:
            for i in range(9): R[i].append(p[i])
            R[9].append(p[9]+o); o += len(p[0])
        return [np.concatenate(r) for r in R]
