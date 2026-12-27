"""FNIF · estúdio de escultura.
Cada bicho é "esculpido" com campos de distância (barro digital): cápsulas, elipsoides e caixas que se
fundem com suavidade. Daqui saem a malha, as cores por vértice, a sombra dos cantos e o peso dos ossos.
Uso: python3 escultura.py [nome ...]   ->  ../modelos/<nome>.bin
"""
import numpy as np, math, json, sys, os, subprocess, tempfile
from numba import njit, prange
from skimage.measure import marching_cubes

@njit(fastmath=True, inline='always')
def _prim(P, x, y, z):
    t = P[0]
    if t == 0.:  # cápsula com dois raios
        bax = P[5]-P[1]; bay = P[6]-P[2]; baz = P[7]-P[3]
        pax = x-P[1]; pay = y-P[2]; paz = z-P[3]
        bb = bax*bax+bay*bay+baz*baz+1e-9
        h = (pax*bax+pay*bay+paz*baz)/bb
        h = 0. if h < 0. else (1. if h > 1. else h)
        dx = pax-bax*h; dy = pay-bay*h; dz = paz-baz*h
        return math.sqrt(dx*dx+dy*dy+dz*dz)-(P[4]+(P[8]-P[4])*h)
    if t == 3.:  # cilindro de quina arredondada, de a até b
        bax = P[5]-P[1]; bay = P[6]-P[2]; baz = P[7]-P[3]; L = math.sqrt(bax*bax+bay*bay+baz*baz)+1e-9; bax /= L; bay /= L; baz /= L
        qx = x-(P[1]+P[5])*.5; qy = y-(P[2]+P[6])*.5; qz = z-(P[3]+P[7])*.5; h = qx*bax+qy*bay+qz*baz; rr = math.sqrt(max(qx*qx+qy*qy+qz*qz-h*h,0.)); rd = P[8]
        u = rr-P[4]+rd; v = abs(h)-L*.5+rd; a = max(u,0.); b = max(v,0.); return math.sqrt(a*a+b*b)+min(max(u,v),0.)-rd
    px = x-P[1]; py = y-P[2]; pz = z-P[3]
    lx = P[12]*px+P[15]*py+P[18]*pz
    ly = P[13]*px+P[16]*py+P[19]*pz
    lz = P[14]*px+P[17]*py+P[20]*pz
    if t == 1.:  # elipsoide
        k0 = math.sqrt((lx/P[5])**2+(ly/P[6])**2+(lz/P[7])**2)
        k1 = math.sqrt((lx/P[5]**2)**2+(ly/P[6]**2)**2+(lz/P[7]**2)**2)+1e-9
        return k0*(k0-1.)/k1
    # caixa arredondada
    r = P[8]
    qx = abs(lx)-P[5]+r; qy = abs(ly)-P[6]+r; qz = abs(lz)-P[7]+r
    ax = max(qx,0.); ay = max(qy,0.); az = max(qz,0.)
    return math.sqrt(ax*ax+ay*ay+az*az)+min(max(qx,max(qy,qz)),0.)-r

@njit(fastmath=True)
def _campo(PR, x, y, z):
    d = 1e3
    for i in range(PR.shape[0]):
        P = PR[i]; e = _prim(P, x, y, z); k = P[9]
        if P[10] == 0.:
            h = max(k-abs(d-e),0.)/k; d = min(d,e)-h*h*k*.25
        else:
            h = max(k-abs(-d-e),0.)/k; d = max(d,-e)+h*h*k*.25
    return d

@njit(parallel=True, fastmath=True)
def _grade(PR, o, s, n):
    G = np.empty((n[0],n[1],n[2]), np.float32)
    for i in prange(n[0]):
        for j in range(n[1]):
            for k in range(n[2]):
                G[i,j,k] = _campo(PR, o[0]+i*s, o[1]+j*s, o[2]+k*s)
    return G

@njit(parallel=True, fastmath=True)
def _pontos(PR, V):
    R = np.empty(V.shape[0], np.float32)
    for i in prange(V.shape[0]): R[i] = _campo(PR, V[i,0], V[i,1], V[i,2])
    return R

@njit(parallel=True, fastmath=True)
def _cada(PR, V):
    R = np.empty((V.shape[0], PR.shape[0]), np.float32)
    for i in prange(V.shape[0]):
        for j in range(PR.shape[0]): R[i,j] = _prim(PR[j], V[i,0], V[i,1], V[i,2])
    return R

# --------- ruído ---------
@njit(fastmath=True, inline='always')
def _h(i, j, k, s):
    n = (i*374761393 + j*668265263 + k*2147483647 + s*1274126177) & 0xffffffff
    n = ((n ^ (n >> 13))*1274126177) & 0xffffffff
    return ((n ^ (n >> 16)) & 0xffff)/65535.
@njit(fastmath=True)
def _vn(x, y, z, s):
    i = math.floor(x); j = math.floor(y); k = math.floor(z); fx = x-i; fy = y-j; fz = z-k
    i = int(i); j = int(j); k = int(k)
    fx = fx*fx*(3-2*fx); fy = fy*fy*(3-2*fy); fz = fz*fz*(3-2*fz); r = 0.
    for a in range(2):
        for b in range(2):
            for c in range(2):
                r += _h(i+a,j+b,k+c,s)*(fx if a else 1-fx)*(fy if b else 1-fy)*(fz if c else 1-fz)
    return r*2-1
@njit(parallel=True, fastmath=True)
def ruido(V, esc, s=1, oit=3):
    R = np.empty(V.shape[0], np.float32)
    for i in prange(V.shape[0]):
        a = 1.; f = 1.; r = 0.; t = 0.
        for o in range(oit):
            r += a*_vn(V[i,0]*esc[0]*f, V[i,1]*esc[1]*f, V[i,2]*esc[2]*f, s+o*17); t += a; a *= .5; f *= 2.03
        R[i] = r/t
    return R

def rot(rx=0, ry=0, rz=0):
    cx,sx,cy,sy,cz,sz = math.cos(rx),math.sin(rx),math.cos(ry),math.sin(ry),math.cos(rz),math.sin(rz)
    X = np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]]); Y = np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]]); Z = np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])
    return Y@X@Z

class Bicho:
    def __init__(s, nome): s.nome = nome; s.P = []; s.bone = []; s.mat = []; s.parte = []; s.agora = 'corpo'; s.J = []; s.cores = {}; s.desl = {}
    def junta(s, nome, pai, pos): s.J.append((nome, pai, tuple(float(v) for v in pos))); return pos
    def pos(s, nome): return next(np.array(j[2]) for j in s.J if j[0] == nome)
    def cor(s, mat, rgb, rug=.9, desl=None): s.cores[mat] = (*rgb, rug); s.desl[mat] = desl
    def _add(s, linha, bone, mat): s.P.append(linha); s.bone.append(bone); s.mat.append(mat); s.parte.append(s.agora)
    def cap(s, a, b, ra, rb, bone, mat, k=.05, op=0):
        s._add([0,*a,ra,*b,rb,k,op,0,*([0]*9)], bone, mat)
    def cil(s, a, b, r, bone, mat, rd=.004, k=.004, op=0): s._add([3,*a,r,*b,rd,k,op,0,*([0]*9)], bone, mat)
    def tubo(s, pts, raios, bone, mat, k=.03, op=0):
        for i in range(len(pts)-1):
            s.cap(pts[i], pts[i+1], raios[i], raios[i+1], bone if isinstance(bone,str) else bone[i], mat, k, op)
    def elip(s, c, r, bone, mat, R=None, k=.05, op=0):
        R = np.eye(3) if R is None else R
        s._add([1,*c,0,*r,0,k,op,0,*R.flatten()], bone, mat)
    def caixa(s, c, h, bone, mat, R=None, r=.01, k=.02, op=0):
        R = np.eye(3) if R is None else R
        s._add([2,*c,0,*h,r,k,op,0,*R.flatten()], bone, mat)

    def esculpe(s, passo, tris, partes=None, **kw):
        """partes: {nome: (passo, triângulos, macio)} para dar mais argila ao rosto."""
        partes = {'corpo': (passo, tris, kw.pop('macio', .035)), **(partes or {})}; TODOS = np.array(s.P, np.float64); R = []
        for nome, (ps, tr, mc) in partes.items():
            q = [i for i, p in enumerate(s.parte) if p == nome]
            R.append(s._parte(TODOS[q], [s.bone[i] for i in q], [s.mat[i] for i in q], TODOS, ps, tr, mc, **kw))
        o = 0; F = []
        for r in R: F.append(r[-1]+o); o += len(r[0])
        s._grava(*[np.concatenate([r[i] for r in R]) for i in range(5)], np.concatenate(F))

    def _parte(s, PR, bones, matl, TODOS, passo, tris, macio, margem=.12, pinta=None, dureza=.05):
        lo = np.full(3, 1e9); hi = -lo
        for p in PR:
            if p[10]: continue
            if p[0] == 0: pts = [(np.array(p[1:4]), p[4]), (np.array(p[5:8]), p[8])]
            elif p[0] == 3: pts = [(np.array(p[1:4]), p[4]), (np.array(p[5:8]), p[4])]
            else: pts = [(np.array(p[1:4]), max(p[5:8])*1.75 if p[0] == 2 else max(p[5:8]))]
            for c, r in pts: lo = np.minimum(lo, c-r); hi = np.maximum(hi, c+r)
        lo -= passo*4+.03; hi += passo*4+.03; n = np.ceil((hi-lo)/passo).astype(np.int64)+1
        G = _grade(PR, lo, passo, n)
        V, F, _, _ = marching_cubes(G, 0.); V = V*passo+lo; F = F[:, ::-1].copy()
        e = passo*.7; N = np.stack([_pontos(PR, V+np.eye(3)[a]*e)-_pontos(PR, V-np.eye(3)[a]*e) for a in range(3)], 1); N /= np.linalg.norm(N, axis=1, keepdims=True)+1e-9
        D = _cada(PR, V); uni = PR[:,10] == 0
        mats = sorted(set(matl)); W = np.zeros((len(V), len(mats)), np.float32)
        E = np.exp(-np.clip(np.abs(D), 0, 3)/(macio*.35))
        for j, m in enumerate(matl): W[:, mats.index(m)] = np.maximum(W[:, mats.index(m)], E[:, j])
        W = W**1.6; W /= W.sum(1, keepdims=True)+1e-9
        dv = np.zeros(len(V), np.float32)
        for j, m in enumerate(mats):
            f = s.desl.get(m)
            if f: dv += W[:, j]*f(V)
        V2 = V+N*dv[:, None]
        fn = np.cross(V2[F[:,1]]-V2[F[:,0]], V2[F[:,2]]-V2[F[:,0]]); Nm = np.zeros_like(V2)
        for a in range(3): np.add.at(Nm, F[:,a], fn)
        Nm /= np.linalg.norm(Nm, axis=1, keepdims=True)+1e-9
        if (Nm*N).sum() < 0: Nm = -Nm; F = F[:, ::-1].copy()
        ao = np.ones(len(V), np.float32); esc = 1.
        for h in (.006,.015,.04,.09,.18): ao -= esc*np.clip((h-_pontos(TODOS, V+N*h))/h, 0, 1)*.36; esc *= .75
        ao = np.clip(ao, .05, 1)*np.clip(1+dv/.02*.35, .45, 1.25)
        C = np.zeros((len(V), 4), np.float32)
        for j, m in enumerate(mats): C += W[:, j:j+1]*np.array(s.cores[m], np.float32)
        C[:, :3] *= (1+.32*ruido(V, (9,9,9), 77, 3)+.2*ruido(V, (34,34,34), 78, 2))[:, None]
        if pinta: C = pinta(V, N, C, W, mats)
        C[:, :3] *= ao[:, None]
        nomes = [j[0] for j in s.J]; B = np.zeros((len(V), len(nomes)), np.float32)
        Eb = np.exp(-np.clip(np.where(uni, D, 9), 0, 3)/dureza)
        for j, b in enumerate(bones):
            if uni[j]: B[:, nomes.index(b)] = np.maximum(B[:, nomes.index(b)], Eb[:, j])
        B = B**2; idx = np.argsort(-B, 1)[:, :4]; w = np.take_along_axis(B, idx, 1); w /= w.sum(1, keepdims=True)+1e-9
        if idx.shape[1] < 4: z = ((0,0),(0,4-idx.shape[1])); idx = np.pad(idx, z); w = np.pad(w, z)
        d = tempfile.mkdtemp(); V2.astype('<f4').tofile(d+'/v'); Nm.astype('<f4').tofile(d+'/n'); F.astype('<u4').tofile(d+'/f')
        subprocess.run(['node', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'simplifica.mjs'), d, str(tris)], check=True)
        F = np.fromfile(d+'/f2', '<u4').reshape(-1, 3); u, inv = np.unique(F, return_inverse=True)
        return V2[u], Nm[u], C[u], idx[u], w[u], inv.reshape(-1, 3)

    def _grava(s, V, N, C, idx, w, F):
        aqui = os.path.dirname(os.path.abspath(__file__))
        lo, hi = V.min(0), V.max(0); q = np.round((V-lo)/(hi-lo)*65535).astype('<u2'); q = np.concatenate([q, np.zeros((len(q),1),'<u2')], 1)
        wi = np.round(w*255).astype(int); wi[:,0] += 255-wi.sum(1)
        cab = json.dumps(dict(nome=s.nome, v=len(V), t=len(F), lo=lo.tolist(), hi=hi.tolist(), juntas=[[n, p, [round(c,4) for c in x]] for n, p, x in s.J]), ensure_ascii=False).encode()
        cab += b' '*((4-len(cab)%4)%4)
        with open(os.path.join(aqui, '../modelos', s.nome+'.bin'), 'wb') as f:
            f.write(np.uint32(len(cab)).tobytes()); f.write(cab); f.write(q.tobytes())
            f.write(np.concatenate([np.round(np.clip(N,-1,1)*127).astype('i1'), np.zeros((len(N),1),'i1')], 1).tobytes())
            f.write(np.round(np.clip(C,0,1)*255).astype('u1').tobytes()); f.write(idx.astype('u1').tobytes()); f.write(np.clip(wi,0,255).astype('u1').tobytes())
            f.write(F.astype('<u2').tobytes())
        print(s.nome, len(V), 'vértices', len(F), 'triângulos', os.path.getsize(f.name)//1024, 'KB')
