"""Peças da xilogravura: cada vértice guarda a cor (da paleta) e a 'fase', que diz onde passa cada corte da goiva."""
import numpy as np, math, struct, json
from barro import _grade, _pontos, ruido, rot
from skimage.measure import marching_cubes
import fast_simplification as fs
PRETO, CREME, VERMELHO, AMARELO, AZUL, BARRO, MADEIRA, FERRO = range(8)
I3 = np.eye(3)
def _p(t, a, r, b, rb, k, sub, R): p = np.zeros(21); p[0] = t; p[1:4] = a; p[4] = r; p[5:8] = b; p[8] = rb; p[9] = max(k, 1e-4); p[10] = sub; p[12:21] = np.asarray(R).reshape(9); return p
def cap(a, b, ra, rb=None, k=.02, sub=0): return _p(0, a, ra, b, ra if rb is None else rb, k, sub, I3)
def cil(a, b, r, rd=.004, k=.004, sub=0): return _p(3, a, r, b, rd, k, sub, I3)
def el(c, r, R=I3, k=.02, sub=0): return _p(1, c, 0, (r, r, r) if np.isscalar(r) else r, 0, k, sub, R)
def cx(c, h, rd=.01, R=I3, k=.01, sub=0): return _p(2, c, 0, h, rd, k, sub, R)
def linha(P, r, r2=None, k=.02): # tubo que passa pelos pontos, afinando
    P = np.array(P, float); n = len(P)-1; r2 = r if r2 is None else r2; k = min(k, max(r, r2)*.45); return [cap(P[i], P[i+1], r+(r2-r)*i/n, r+(r2-r)*(i+1)/n, k) for i in range(n)]
def curva(P, n=10): # Catmull-Rom
    P = np.array(P, float); Q = np.vstack([2*P[0]-P[1], P, 2*P[-1]-P[-2]]); o = []
    for i in range(1, len(Q)-2):
        for t in np.linspace(0, 1, n, endpoint=False): a, b, c, d = Q[i-1:i+3]; o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(o+[P[-1]])
class Campo:
    def __init__(s, prims, infla=0): s.P = np.array(prims); s.i = infla
    def __call__(s, V): return _pontos(s.P, np.ascontiguousarray(V, float))-s.i
    def grade(s, o, h, n): return _grade(s.P, np.array(o, float), h, np.array(n))-s.i
    def caixa(s):
        A, B = [], []
        for p in s.P:
            if p[10]: continue
            if p[0] in (0, 3): r = max(p[4], p[8] if p[0] == 0 else 0); A += [np.minimum(p[1:4], p[5:8])-r]; B += [np.maximum(p[1:4], p[5:8])+r]
            else: r = np.abs(p[12:21].reshape(3, 3))@p[5:8]; A += [p[1:4]-r]; B += [p[1:4]+r]
        return np.min(A, 0)-s.i-.012, np.max(B, 0)+s.i+.012
class E: # interseção (ou a menos b)
    def __init__(s, a, b, menos=False): s.a, s.b, s.m = a, b, -1 if menos else 1
    def __call__(s, V): return np.maximum(s.a(V), s.m*s.b(V))
    def grade(s, *q): return np.maximum(s.a.grade(*q), s.m*s.b.grade(*q))
    def caixa(s): 
        A, B = s.a.caixa()
        if s.m > 0: a, b = s.b.caixa(); A, B = np.maximum(A, a), np.minimum(B, b)
        return A, B
def fatia(d, f, treme=.35): d = np.array(d, float); d /= np.linalg.norm(d); return lambda V: V@d*f+ruido(V.astype(float), (9, 9, 9), 3, 2)*treme
def anel(c, f, esc=(1, 1, 1), treme=.3): return lambda V: np.linalg.norm((V-np.array(c))*np.array(esc), axis=1)*f+ruido(V.astype(float), (9, 9, 9), 5, 2)*treme
def leque(c, n, eixo=2): # cortes que saem de um ponto, como raio de sol
    a, b = [(1, 2), (0, 2), (0, 1)][eixo]; return lambda V: np.arctan2(V[:, b]-c[b], V[:, a]-c[a])/(2*np.pi)*n
def malha(C, cor, fase, tri=900, h=None, tom=1.):
    if not hasattr(C, 'grade'): C = Campo(C)
    a, b = C.caixa(); t = b-a; h = h or max(.0028, float((t.prod()/420000)**(1/3))); n = np.ceil(t/h).astype(int)+1; G = C.grade(a, h, n); V, F, _, _ = marching_cubes(G, 0, spacing=(h, h, h)); V = V+a; F = F[:, ::-1]
    if len(F) > tri: V, F = fs.simplify(V.astype(np.float32), F.astype(np.int32), target_count=tri, agg=4)
    V = V.astype(float); e = 1e-3; g = lambda V: np.stack([C(V+np.eye(3)[i]*e)-C(V-np.eye(3)[i]*e) for i in range(3)], 1)/(2*e)
    for _ in range(2): N = g(V); L = np.linalg.norm(N, axis=1, keepdims=True)+1e-9; V = V-N/L*np.clip(C(V)[:, None], -h, h)
    N = g(V); N /= np.linalg.norm(N, axis=1, keepdims=True)+1e-9; c = np.cross(V[F[:, 1]]-V[F[:, 0]], V[F[:, 2]]-V[F[:, 0]]); m = np.einsum('ij,ij->i', c, N[F].mean(1)) < 0; F = F.copy(); F[m] = F[m][:, ::-1]
    ok = np.linalg.norm(c, axis=1) > 1e-10; F = F[ok]; f = fase(V); tm = tom(V) if callable(tom) else np.full(len(V), tom); return dict(v=V, n=N, f=np.asarray(f, float), c=np.full(len(V), cor), t=tm, i=F)
def torno(P, cor, seg=28, fase=None, quina=.6, tom=1., eixo='y', arco=1.): # gira um perfil [(raio, altura)...]
    P = np.array(P, float); d = np.diff(P, axis=0); V, N, F = [], [], []; L = np.hypot(d[:, 0], d[:, 1])+1e-9; nn = np.stack([d[:, 1]/L, -d[:, 0]/L], 1); a = np.linspace(0, 2*np.pi*arco, seg+1); ca, sa = np.cos(a), np.sin(a)
    for i in range(len(d)):
        n0 = nn[i]; n1 = nn[i]
        if i and nn[i]@nn[i-1] > quina: n0 = nn[i]+nn[i-1]; n0 = n0/np.linalg.norm(n0)
        if i < len(d)-1 and nn[i]@nn[i+1] > quina: n1 = nn[i]+nn[i+1]; n1 = n1/np.linalg.norm(n1)
        b = sum(map(len, V))
        for (r, y), n in ((P[i], n0), (P[i+1], n1)): V.append(np.stack([r*ca, np.full(seg+1, y), r*sa], 1)); N.append(np.stack([n[0]*ca, np.full(seg+1, n[1]), n[0]*sa], 1))
        for k in range(seg): F += [[b+k, b+seg+1+k, b+k+1], [b+k+1, b+seg+1+k, b+seg+2+k]]
    V, N, F = np.concatenate(V), np.concatenate(N), np.array(F)
    if eixo == 'z': V, N = V[:, [0, 2, 1]]*[1, 1, 1], N[:, [0, 2, 1]]; F = F[:, ::-1]
    c = np.cross(V[F[:, 1]]-V[F[:, 0]], V[F[:, 2]]-V[F[:, 0]]); A = np.linalg.norm(c, axis=1); m = np.einsum('ij,ij->i', c, N[F].mean(1)) < 0; F[m] = F[m][:, ::-1]; F = F[A > 1e-9]; return dict(v=V, n=N, f=np.asarray((fase or fatia((0, 1, 0), 60))(V), float), c=np.full(len(V), cor), t=np.full(len(V), tom), i=F)
def move(m, p=(0, 0, 0), R=I3, e=1.): m = dict(m); m['v'] = (m['v']*e)@np.asarray(R).T+p; m['n'] = m['n']@np.asarray(R).T; return m
def espelha(m): m = dict(m); m['v'] = m['v']*[-1, 1, 1]; m['n'] = m['n']*[-1, 1, 1]; m['i'] = m['i'][:, ::-1]; return m
def plano(L): return [y for x in L for y in (plano(x) if isinstance(x, (list, tuple)) else [x])]
def junta(*L):
    L = plano(L); o = {k: np.concatenate([x[k] for x in L]) for k in 'vnfct'}; b = 0; I = []
    for x in L: I.append(x['i']+b); b += len(x['v'])
    o['i'] = np.concatenate(I); return o
def grava(arq, M, extra):
    """arquivo único: cabeçalho JSON + blocos. posição em int16 na caixa da peça, normal int8, fase int16/64, cor e tom em bytes"""
    H, B = {}, bytearray()
    for nome, m in M.items():
        v = m['v']; a = v.min(0); s = float((v.max(0)-a).max())/65535 or 1e-9; n = len(v); assert n < 65536, nome; f = m['f']-np.floor(m['f'].min()); esc = max(1, float(f.max())/500); q = np.round((v-a)/s).astype(np.uint16)
        while len(B) % 4: B += b'\0'
        H[nome] = dict(o=len(B), n=n, i=int(m['i'].size), a=[round(float(x), 5) for x in a], s=s, e=esc)
        B += np.hstack([q, np.round(f/esc*64).astype(np.uint16)[:, None]]).tobytes(); B += np.hstack([np.round(m['n']*127).astype(np.int8), np.zeros((n, 1), np.int8)]).tobytes(); B += np.stack([m['c'], np.clip(m['t']*200, 0, 255)], 1).astype(np.uint8).tobytes()
        while len(B) % 4: B += b'\0'
        B += m['i'].astype(np.uint16).tobytes()
    h = json.dumps(dict(m=H, **extra), separators=(',', ':')).encode(); h += b' '*(-len(h) % 4); open(arq, 'wb').write(struct.pack('<I', len(h))+h+bytes(B)); print(arq, (len(h)+len(B))//1024, 'KB', sum(m['i'].size//3 for m in M.values()), 'triângulos')
