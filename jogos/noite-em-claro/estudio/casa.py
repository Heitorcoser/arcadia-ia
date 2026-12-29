"""Monta casa, quintal e rua a partir de js/planta.js, assa a luz e grava ../dados/mundo.bin e ../dados/pecas.bin"""
import numpy as np, json, math, os, subprocess, sys, struct, gzip
from oficina import *; import pecas; from pecas import moldura, folhagem, copa, livros, puxador
subprocess.run(['node', AQUI+'/planta.mjs', '/tmp/planta.json'], check=True); PL = json.load(open('/tmp/planta.json')); E2 = PL['ESP']/2; Y1, T0, T1 = PL['PISO1'], PL['TETO0'], PL['TETO1']
RAIOS = int(os.environ.get('RAIOS', 200)); FINO = float(os.environ.get('FINO', 1))
CH = {}  # pedaço -> Peca
def ch(n):
    if n not in CH: CH[n] = Peca(sum(map(ord, n))+3)
    return CH[n]
DENTRO = ['sala', 'cozinha', 'costura', 'corredor', 'pais', 'irma', 'quarto', 'hall', 'banheiro']
def comodo(x, z, an):
    for k, c in PL['COMODOS'].items():
        if c['an'] != an and k != 'escada': continue
        if k in ('venda', 'amigo', 'rua'): continue
        for a, b, d, e in c['r']:
            if k == 'escada' and an == 0 and z < 4.45: continue
            if a <= x <= d and b <= z <= e: return k
    return 'fora'
# parede: (camada, cor de cima, altura do barrado, camada de baixo, cor de baixo)
EST = dict(sala=('reboco', '#cda768', .92, 'madeira', '#6f4630'), cozinha=('reboco', '#dccf9f', 1.5, 'azulejo', '#c9d6c4'), costura=('reboco', '#c79d86', 0, 0, 0), corredor=('reboco', '#a9b89c', .95, 'reboco', '#5d7568'), pais=('reboco', '#8e98b4', 0, 0, 0), irma=('florzinha', '#ffffff', .78, 'madeira', '#e8d5cb'), quarto=('reboco', '#7d9db5', .9, 'reboco', '#47667f'), hall=('reboco', '#c4b48e', .92, 'madeira', '#6f4630'), banheiro=('reboco', '#e6d6c2', 1.75, 'azulejo', '#e0b4ac'), fora=('chapisco', '#c78560', .62, 'reboco', '#6d4636'))
EST['escada'] = EST['hall']; 
def linhas(a, b, ext, passo): # pontos entre a e b com quebras obrigatórias
    q = sorted({round(v, 4) for v in [a, b]+[e for e in ext if a < e < b]}); L = []
    for u, v in zip(q[:-1], q[1:]): n = max(1, math.ceil((v-u)/passo-1e-6)); L += [u+(v-u)*i/n for i in range(n)]
    return np.array(L+[b])
def grade(p, O, U, V, us, vs, fura=None, cam='reboco', cor='#fff', lus=1., vira=False, corv=None, esc=1.):
    """retalho plano O+U*u+V*v; fura(u,v)->bool tira a célula"""
    O, U, V = map(lambda q: np.array(q, float), (O, U, V)); u, v = np.meshgrid(us, vs); P = O+u[..., None]*U+v[..., None]*V; n = np.cross(U, V)*(-1 if vira else 1); nu = len(us); i, j = np.meshgrid(np.arange(nu-1), np.arange(len(vs)-1)); um = (us[i]+us[i+1])/2; vm = (vs[j]+vs[j+1])/2; ok = np.ones(i.shape, bool)
    if fura is not None: ok = ~np.vectorize(fura)(um, vm)
    a = (j*nu+i)[ok].ravel(); 
    if not len(a): return
    par = ((i+j) % 2 == 0)[ok].ravel(); F = np.concatenate([np.stack([a, a+1, a+nu+1], 1)[par], np.stack([a, a+nu+1, a+nu], 1)[par], np.stack([a, a+1, a+nu], 1)[~par], np.stack([a+1, a+nu+1, a+nu], 1)[~par]]); 
    if vira: F = F[:, ::-1]
    usa = np.zeros(u.size, bool); usa[F.ravel()] = 1; m = np.cumsum(usa)-1; P = P.reshape(-1, 3)[usa]; mt = MET[IDX[cam]]*esc; uv = np.stack([u, -v], -1).reshape(-1, 2)[usa]/mt; p.mat(cam, cor, lus); k = None
    if corv is not None: k = np.array([corv(*q) for q in np.stack([u, v], -1).reshape(-1, 2)[usa]])[:, None]*rgb(cor)
    p.poe(P, np.tile(n/np.linalg.norm(n), (len(P), 1)), uv, m[F], cor=k, var=0)
paredes = PL['PAREDES']
def juntas(w, hz):
    """onde outras paredes encostam: quebras e trechos escondidos"""
    k = w['a'][1] if hz else w['a'][0]; Q = []
    for o in paredes:
        if o is w or o['an'] != w['an']: continue
        oh = o['a'][1] == o['b'][1]
        if oh == hz: continue
        c = o['a'][0] if hz else o['a'][1]; lo, hi = sorted((o['a'][1], o['b'][1]) if hz else (o['a'][0], o['b'][0]))
        if lo-E2-.01 <= k <= hi+E2+.01: Q.append((c-E2, c+E2, lo, hi))
    return Q
def faz_parede(w):
    hz = w['a'][1] == w['b'][1]; k = w['a'][1] if hz else w['a'][0]; a, b = sorted((w['a'][0], w['b'][0]) if hz else (w['a'][1], w['b'][1])); an = w['an']; ab = w['ab']; y0 = Y1 if an else 0; J = juntas(w, hz)
    for s in (1, -1):
        off = k+s*E2; ext = [a-E2, b+E2]; q = [e for j in J for e in j[:2]]+[o[0]+d*o[1]/2 for o in ab for d in (-1, 1)]; q = sorted({round(v, 4) for v in q+ext if a-E2-1e-6 <= v <= b+E2+1e-6}); trechos = []
        for u, v in zip(q[:-1], q[1:]):
            m = (u+v)/2; x, z = (m, off+s*.12) if hz else (off+s*.12, m); r = comodo(x, z, an)
            if any(j[0]-1e-3 < m < j[1]+1e-3 and (j[2] < off+s*.03 < j[3]) for j in J) and r != 'fora': pass
            if trechos and trechos[-1][2] == r: trechos[-1][1] = v
            else: trechos.append([u, v, r])
        for u0, u1, r in trechos:
            if r in ('jardim', 'quintal', 'lateral'): r = 'fora'
            if r == 'fora' and not w.get('fora'): continue
            es = EST[r]; topo = (T1 if an else T0) if r != 'fora' else (5.8 if an else 3.0); base = y0
            if r == 'escada': topo = Y1+.001 if an == 0 else T1
            if an == 1 and r in ('hall',) and not hz: pass
            passo = (.13 if r != 'fora' else .4)/FINO; cr = [y0+es[2]] if es[2] else []; vs = linhas(base, topo, cr+[y0+o[2] for o in ab]+[y0+o[3] for o in ab], passo); us = linhas(u0, u1, [e for j in J for e in j[:2]]+[o[0]+d*o[1]/2 for o in ab for d in (-1, 1)], passo)
            def fura(u, v): return any(abs(u-o[0]) < o[1]/2 and y0+o[2] < v < y0+o[3] for o in ab)
            O = [0, 0, off] if hz else [off, 0, 0]; U = [1, 0, 0] if hz else [0, 0, 1]; vir = (s < 0) if hz else (s > 0); p = ch('hall' if r == 'escada' else r)
            lim = y0+es[2]; suj = lambda u, v: 1-.16*max(0, 1-(v-y0)/.35)-.07*max(0, 1-(topo-v)/.25)
            ci = vs[vs >= lim-1e-6]; 
            if len(ci) > 1: grade(p, O, U, [0, 1, 0], us, ci, fura, es[0], es[1], .8, vir, suj)
            if es[2]:
                grade(p, O, U, [0, 1, 0], us, vs[vs <= lim+1e-6], fura, es[3], es[4], 1., vir, suj, esc=1 if es[3] != 'madeira' else 1)
                if r != 'fora': # friso do barrado
                    livre = [u0]+sorted(e for o in ab if o[2] < es[2] < o[3] and u0 < o[0] < u1 for e in (o[0]-o[1]/2, o[0]+o[1]/2))+[u1]
                    for g0, g1 in zip(livre[::2], livre[1::2]):
                        if g1-g0 > .05: p.mat('madeira' if es[3] == 'madeira' else es[3], es[4], 1.); c = (g0+g1)/2; w_ = g1-g0; p.caixa(w_, .035, .02, c, lim-.0175, off+s*.01, .006, torto=0, passo=.3) if hz else p.caixa(.02, .035, w_, off+s*.01, lim-.0175, c, .006, torto=0, passo=.3)
            if r != 'fora' and r != 'banheiro': # rodapé
                livre = [u0]+sorted(e for o in ab if o[2] < .05 and u0 < o[0] < u1 for e in (o[0]-o[1]/2-.06, o[0]+o[1]/2+.06))+[u1]
                for g0, g1 in zip(livre[::2], livre[1::2]):
                    if g1-g0 > .08: p.mat('madeira', '#5a3a28' if r not in ('irma', 'cozinha') else '#d8cdb8', 1.2); c = (g0+g1)/2; w_ = g1-g0; p.caixa(w_, .085, .016, c, y0, off+s*.008, .005, torto=0, passo=.3) if hz else p.caixa(.016, .085, w_, off+s*.008, y0, c, .005, torto=0, passo=.3)
            if r != 'fora' and r in ('sala', 'corredor', 'pais', 'irma', 'quarto', 'costura', 'hall') and topo < 5.7 and topo != T1 or r in ('quarto',): p.mat('madeira', '#e0d3b8', .8); c = (u0+u1)/2; w_ = u1-u0; p.caixa(w_, .05, .035, c, topo-.05, off+s*.0175, .01, torto=0, passo=.4) if hz else p.caixa(.035, .05, w_, off+s*.0175, topo-.05, c, .01, torto=0, passo=.4)
    # vãos: batente, janela
    for o in ab:
        c, L, b0, b1, tipo, nome = o; x, z = (c, k) if hz else (k, c); lados = [comodo(x+(0 if hz else s*.2), z+(s*.2 if hz else 0), an) for s in (1, -1)]; lados = ['fora' if q in ('jardim', 'quintal', 'lateral') else ('hall' if q == 'escada' else q) for q in lados]; r = lados[0] if lados[0] != 'fora' else lados[1]; p = ch(r); G_ = 0 if hz else 90
        with p.em(x, y0, z, G_):
            if tipo == 'arco':
                p.mat('madeira', '#6f4630', 1.1); [p.caixa(.05, b1, .2, s*(L/2-.01), 0, 0, .012, torto=0, passo=.3) for s in (-1, 1)]; p.caixa(L+.1, .06, .2, 0, b1-.03, 0, .012, torto=0, passo=.3)
            elif tipo == 'porta':
                cor = {'frente': '#4a2c1e', 'fundos': '#4f6b62', 'irma': '#e3cfc4', 'quarto': '#55697c'}.get(nome, '#cfc4ae'); p.mat('madeira', cor, 1.); [p.caixa(.07, b1+.05, .17, s*(L/2+.025), 0, 0, .012, torto=0, passo=.3) for s in (-1, 1)]; p.caixa(L+.14, .075, .175, 0, b1-.005, 0, .012, torto=0, passo=.3); p.mat('cimento', '#a89a84'); p.caixa(L, .015, .14, 0, 0, 0, .004, torto=0)
            else:
                h = b1-b0; cor = {'j_irma': '#e8d8cc', 'j_quarto': '#c9d0d0', 'j_cozinha': '#6f8f82'}.get(nome, '#d8ccb4'); p.mat('madeira', cor, .9)
                for s in (-1, 1): p.caixa(.05, h, .13, s*(L/2-.025), b0, 0, .008, torto=0, passo=.3); p.caixa(L+.14, .06, .02, 0, (b0-.05 if s < 0 else b1-.01), .07 if lados[0] != 'fora' else -.07, .006, torto=0)
                p.caixa(L, .05, .13, 0, b1-.05, 0, .008, torto=0); p.caixa(L+.1, .045, .2, 0, b0-.03, .03 if lados[0] != 'fora' else -.03, .01, torto=0, passo=.3); n = max(2, round(L/.65)); [p.caixa(.03, h, .035, -L/2+L*i/n, b0, 0, .006, torto=0) for i in range(1, n)]; p.caixa(L, .028, .035, 0, b0+h*.56, 0, .006, torto=0)
                if an == 0: # grade de ferro do lado de fora
                    q = ch('fora'); s = -1 if lados[0] != 'fora' else 1
                    with q.em(x, 0, z, G_): q.mat('metal', '#2c332f', .7); [q.tubo([[u, b0+.02, s*.09], [u, b1-.02, s*.09]], .007, 5, 1) for u in np.linspace(-L/2+.07, L/2-.07, max(4, round(L/.13)))]; [q.caixa(L, .02, .008, 0, y, s*.09, .002, torto=0) for y in (b0+.12, b1-.14)]
for w in paredes: faz_parede(w)
# pisos, tetos e laje
PIS = dict(sala=('taco', '#ffffff', 1.5), corredor=('taco', '#e8dccf', 1.5), costura=('taco', '#d9cbb8', 1.1), pais=('taco', '#f0e0d0', 1.4), irma=('taco', '#fff0e0', 1.5), quarto=('taco', '#f4e6d8', 1.4), hall=('taco', '#efe0d0', 1.5), cozinha=('ladrilho', '#ffffff', 1.5), banheiro=('azulejo', '#93aaa6', 1.3), escada=None)
E_ = PL['ESC']; furo = lambda x, z: 6.45 < x < 7.56 and E_['z0'] < z < E_['z1']
for k in DENTRO:
    c = PL['COMODOS'][k]; an = c['an']; y = Y1 if an else 0; cm, cor, lu = PIS[k]; ps = .095/FINO
    for a, b, d, e in c['r']:
        us, vs = linhas(a, d, [], ps), linhas(b, e, [], ps); grade(ch(k), [0, y, 0], [1, 0, 0], [0, 0, 1], us, vs, None, cm, cor, lu, True)
        us, vs = linhas(a, d, [6.45], .3), linhas(b, e, [E_['z0'], E_['z1']], .3); grade(ch(k), [0, T1 if an else T0, 0], [1, 0, 0], [0, 0, 1], us, vs, None, 'madeira', '#d9cdb4' if k != 'irma' else '#eadbd4', .5, False)
grade(ch('hall'), [0, T1, 0], [1, 0, 0], [0, 0, 1], linhas(6.45, 7.56, [], .3), linhas(E_['z0'], E_['z1'], [], .3), None, 'madeira', '#d9cdb4', .5, False)
grade(ch('sala'), [0, 0, 0], [1, 0, 0], [0, 0, 1], linhas(6.45, 7.56, [], ps), linhas(4.45, 8, [], ps), None, 'taco', '#ffffff', 1.5, True)
grade(ch('sala'), [0, T0, 0], [1, 0, 0], [0, 0, 1], linhas(5.2, 6.45, [], .3), linhas(4.25, 4.45, [], .3), None, 'madeira', '#d9cdb4', .5, False)
# beirada da laje no vão
p = ch('hall'); p.mat('madeira', '#6f4630', 1.1); p.caixa(.04, .37, 3.75, 6.45, T0-.01, 6.125, .01, torto=0, passo=.3); p.caixa(1.11, .37, .04, 7.0, T0-.01, 8.0, .01, torto=0, passo=.3); p.caixa(1.11, .37, .04, 7.0, T0-.01, 4.25, .01, torto=0, passo=.3)
# escada
n = E_['n']; h = Y1/n; d = (E_['z1']-E_['z0'])/(n-1)
for i in range(n-1): z = E_['z1']-d*(i+.5); p.mat('madeira', '#7a4a30', 1.2); p.caixa(1.03, .035, d+.035, 7.0, (i+1)*h-.035, z+.01, .01, torto=.6, passo=.2); p.mat('reboco', '#d8ccb0', .7); p.caixa(1.0, h-.03, .02, 7.0, i*h, z+d/2-.005, .002, torto=0, passo=.25)
p.caixa(1.0, h-.03, .02, 7.0, (n-1)*h, E_['z0']+.005, .002, torto=0); p.mat('madeira', '#6f4630', 1.1); L = 3.75; ang = math.atan2(Y1, L)
for x in (6.47, 7.52): p.tubo([[x, .1, 8.0], [x, Y1+.06, 4.25]], .001, 4, 1); [p.caixa(.035, .3, d*1.02, x, (i+.35)*h-.06, E_['z1']-d*(i+.5), .004, torto=0) for i in range(n-1)] if x < 7 else None
def balaustre(p, x, y, z, h=.82): p.mat('madeira', '#c9b48e', 1.); p.torno([[0, 0], [.018, 0], [.018, .1], [.012, .13], [.024, .22], [.028, .32], [.014, .5], [.012, .62], [.018, .7], [.018, h], [0, h]], x, y, z, 8)
for i in range(n-1): balaustre(p, 6.47, (i+1)*h, E_['z1']-d*(i+.5), .84)
p.mat('madeira', '#5a3424', 1.5); p.tubo([[6.47, .95, 8.06], [6.47, 1.06, 7.85], [6.47, Y1+.98, 4.35], [6.47, Y1+.95, 4.2]], .035, 9, 4, chato=1.); p.caixa(.1, 1.1, .1, 6.47, 0, 8.08, .015, torto=0); p.bola(.065, 6.47, 1.15, 8.08, 12, 8); p.caixa(.09, 1.02, .09, 6.47, Y1, 4.2, .015, torto=0); p.bola(.06, 6.47, Y1+1.06, 4.2, 12, 8)
for z in np.arange(4.42, 7.95, .235): balaustre(p, 6.43, Y1, z, .86)
for x in np.arange(6.62, 7.5, .22): balaustre(p, x, Y1, 8.02, .86)
p.mat('madeira', '#5a3424', 1.5); p.tubo([[6.43, Y1+.9, 4.2], [6.43, Y1+.9, 8.02]], .032, 9, 8); p.tubo([[6.43, Y1+.9, 8.02], [7.52, Y1+.9, 8.02]], .032, 9, 4); p.caixa(.09, 1.0, .09, 6.43, Y1, 8.02, .015, torto=0); p.bola(.06, 6.43, Y1+1.04, 8.02, 12, 8)
# painel debaixo da escada, com a portinha
p = ch('sala')
for i in range(n-1):
    z = E_['z1']-d*(i+.5); hh = i*h+.08
    if hh > .1: p.mat('madeira', '#7a5236', .9); p.caixa(.03, hh, d-.006, 6.49, 0, z, .005, torto=.3, passo=.25)
puxador(p, 6.45, .9, 5.4, .018); p.mat('madeira', '#5a3424', 1.); p.caixa(.02, 1.5, .03, 6.465, .06, 5.72, .003, torto=0); p.caixa(.02, .03, 1.1, 6.465, 1.55, 5.18, .003, torto=0); p.caixa(1.0, T0, .03, 7.0, 0, 4.47, .004, torto=0, passo=.4)
# luminárias de teto
def plafon(r, x, y, z, g): q = ch(r); q.mat('metal', '#b8964a', 1.4); q.cil(.14, .025, x, y-.025, z, 20); q.mat('liso', '#fff0d4', 1.4, brilho=1 if g else 0, grupo=g); q.torno([[0, 0], [.07, .01], [.12, .04], [.13, .08], [0, .08]], x, y-.1, z, 18)
plafon('corredor', 8.6, T0, 3.85, 7); plafon('hall', 6.35, T1, 3.6, 11); plafon('hall', 6.0, T1, 7.2, 11); plafon('banheiro', 8.6, T1, 4.5, 12); plafon('pais', 9.8, T0, 1.7, 0); plafon('costura', 6.4, T0, 1.6, 0); plafon('irma', 9.8, T0, 6.6, 0); plafon('quarto', 2.7, T1, 6.2, 0)
# móveis
def onde(m): 
    x, z = m['c']; r = comodo(x, z, m.get('an', 0)); return 'fora' if r in ('quintal', 'lateral', 'jardim', 'fora') else ('hall' if r == 'escada' else r)
for m in PL['MOVEIS']:
    if m.get('dyn'): continue
    p = ch(onde(m)); y = (Y1 if m.get('an') else 0)+m.get('y', 0); p.torto = 1
    with p.em(m['c'][0], y, m['c'][1], m['g']): pecas.M[m['m']](p)
# ---------- lá fora ----------
f = ch('fora')
def chao(x0, z0, x1, z1, cam, cor='#ffffff', y=0, ps=.5, lus=1., ext=(), esc=1.): grade(f, [0, y, 0], [1, 0, 0], [0, 0, 1], linhas(x0, x1, ext, ps/FINO), linhas(z0, z1, [], ps/FINO), None, cam, cor, lus, True, esc=esc)
chao(-1.7, -7, 13.4, -.0, 'cimento', '#d8cfc0', -.02, .3); chao(-1.7, 0, 0, 9, 'cimento', '#cfc6b8', -.02, .3); chao(-1.7, 9, 5.0, 13, 'grama', '#ffffff', -.02, .35); chao(6.3, 9, 13.4, 13, 'grama', '#ffffff', -.02, .35); chao(5.0, 9, 6.3, 13, 'calcada', '#e8e0d0', -.012, .25); chao(12, 0, 13.4, 9, 'grama', '#fff', -.02, .5)
R_ = PL['RUA']; xa, xb = R_['xa'], R_['xb']; FL = np.concatenate([np.arange(xa, -50, 1.2), np.arange(-50, 52, .5/FINO), np.arange(52, xb+1, 1.2)])
def faixa(z0, z1, cam, cor, y, ps, lus=1., ex=()): grade(f, [0, y, 0], [1, 0, 0], [0, 0, 1], FL, linhas(z0, z1, ex, ps), None, cam, cor, lus, True)
faixa(13.05, 15.3, 'calcada', '#ffffff', .0, .45); faixa(15.4, 22.4, 'asfalto', '#ffffff', -.1, .5, 1.6); faixa(22.5, 24.8, 'calcada', '#ffffff', .0, .45)
for z, s in ((15.35, 1), (22.45, -1)): f.mat('cimento', '#e0dcd0'); [f.caixa(3.96, .16, .13, x, -.12, z, 0, torto=.2, passo=1) for x in np.arange(xa+2, xb, 4)]
f.mat('reboco', '#cfcac0', .8); [f.folha(1.9, .12, x, -.095, 18.9, rx=-90, nx=3) for x in np.arange(xa+3, xb, 4.6)]
for x in np.arange(-38.8, -35.2, .95): f.folha(.5, 6.2, x, -.095, 18.9, rx=-90, nx=1, ny=8)
# muros da casa
for x0, z0, x1, z1, hh in PL['MUROS']:
    baixo = hh < 2; f.mat('chapisco' if not baixo else 'reboco', '#b9a68c' if not baixo else '#cf9068', .5); w, dd = max(abs(x1-x0), .16), max(abs(z1-z0), .16); f.caixa(w, hh, dd, (x0+x1)/2, -.05, (z0+z1)/2, .01, torto=0, passo=.4); f.mat('cimento', '#cfc8b8'); f.caixa(w+.08, .05, dd+.08, (x0+x1)/2, hh-.05, (z0+z1)/2, .01, torto=0, passo=.6)
for x in (5.08, 6.22): f.mat('reboco', '#cf9068', .6); f.caixa(.24, 1.45, .24, x, 0, 13, .015, torto=0); f.mat('cimento', '#cfc8b8'); f.caixa(.32, .06, .32, x, 1.45, 13, .015, torto=0); f.mat('reboco', '#cfc8b8'); f.bola(.1, x, 1.6, 13, 12, 8)
f.folha(.2, .16, 5.08, 1.05, 13.135, 'numero'); f.folha(.36, .26, 3.6, .75, 13.09, 'cachorro', rz=-3)
f.mat('metal', '#26302c'); f.caixa(.32, .22, .16, 6.7, .7, 13.06, .02); f.mat('cimento', '#d8cfc0'); f.caixa(1.3, .12, .6, 5.65, -.02, 9.35, .02)
# telhados
def agua_(p0, p1, p2, p3, nx, ny, q=None): # quadrilátero de telhas: p0-p1 beiral, p3-p2 cumeeira
    q = q or f; P0, P1, P2, P3 = [np.array(a, float) for a in (p0, p1, p2, p3)]; u, v = np.meshgrid(np.linspace(0, 1, nx+1), np.linspace(0, 1, ny+1)); P = (P0*(1-u)[..., None]+P1*u[..., None])*(1-v)[..., None]+(P3*(1-u)[..., None]+P2*u[..., None])*v[..., None]; lu = np.linalg.norm(P1-P0); lv = np.linalg.norm(P3-P0); q.mat('telha', '#e0cfc0', .5); q.malha(P, np.stack([u*lu, (1-v)*lv], -1)/2., dupla=.06)
agua_((-.5, 2.72, -.6), (12.5, 2.72, -.6), (12.5, 3.71, 2.85), (-.5, 3.71, 2.85), 24, 8); agua_((-.5, 3.7, 2.8), (5.55, 3.7, 2.8), (5.55, 4.02, 3.86), (-.5, 4.02, 3.86), 10, 3); agua_((12.5, 2.72, 9.6), (10.55, 2.72, 9.6), (10.55, 4.0, 4.6), (12.5, 4.0, 4.6), 5, 12); agua_((10.56, 2.72, 9.6), (7.6, 2.72, 9.6), (7.6, 3.65, 5.95), (10.56, 3.65, 5.95), 7, 9); agua_((10.55, 3.7, 2.8), (12.5, 3.7, 2.8), (12.5, 4.0, 4.7), (10.55, 4.0, 4.7), 5, 4)
agua_((8.1, 5.62, 9.6), (-.55, 5.62, 9.6), (-.55, 7.1, 6.0), (8.1, 7.1, 6.0), 18, 9); agua_((-.55, 5.62, 2.35), (8.1, 5.62, 2.35), (8.1, 7.1, 6.0), (-.55, 7.1, 6.0), 18, 9); agua_((11.0, 5.55, 2.4), (11.0, 5.55, 6.4), (7.9, 6.2, 6.4), (7.9, 6.2, 2.4), 9, 7)
f.mat('telha', '#c9b5a5', .4); f.tubo([[-.6, 7.12, 6], [8.15, 7.12, 6]], .11, 8, 12); f.mat('chapisco', '#c78560', .5)
for x, s in ((-.06, -1), (7.62, 1)): f.malha(np.array([[[x, 5.6, 9.2], [x, 5.6, 6], [x, 5.6, 2.8]], [[x, 5.75, 9.2], [x, 7.0, 6], [x, 5.75, 2.8]]])[:, ::s*1])
f.mat('metal', '#b8bcc0', 1.4); f.tubo([[1.2, 6.6, 7], [1.2, 8.2, 7]], .02, 6, 1); [f.tubo([[1.2-.5*k, 7.9-i*.14, 7], [1.2+.5*k, 7.9-i*.14, 7]], .008, 5, 1) for i, k in enumerate((1, .85, .7, .55))]
# vizinhos
VELA = []
def casa_viz(x0, x1, zf, dr, s):
    """dr=+1: frente para o sul (lado da nossa casa); -1: frente para o norte"""
    r = np.random.default_rng(s); w = x1-x0; rec = r.uniform(1.6, 3.2); an = 2 if r.random() < .3 else 1; H = 2.9*an+r.uniform(0, .3); z0 = zf-dr*rec; prof = 6; cor = ['#c9a06a', '#8fa79a', '#b9786a', '#a8a0b8', '#d0c2a0', '#7f93a5', '#c48f7a', '#9aa87a'][r.integers(8)]; cx = (x0+x1)/2; L = w-r.uniform(1.0, 2.2); q = f
    with q.em(cx, 0, z0, 0 if dr > 0 else 180):
        q.mat('chapisco' if r.random() < .5 else 'reboco', cor, .4); q.caixa(L, H, prof, 0, 0, -prof/2, .02, torto=0, passo=.8, sem=('tras', 'baixo')); q.mat('reboco', '#6a5a50', .4); q.caixa(L+.04, .5, .06, 0, 0, .0, .01, torto=0, passo=1)
        px = r.uniform(-.3, .3)*L; q.mat('madeira', ['#5a3424', '#4f6b62', '#7a6a55'][r.integers(3)], .8); q.caixa(.9, 2.05, .06, px, .05, .02, .01, torto=0); q.mat('madeira', '#d8ccb4'); [q.caixa(.07, 2.12, .1, px+a*.48, .05, .02, .01, torto=0) for a in (-1, 1)]; q.caixa(1.05, .08, .1, px, 2.12, .02, .01, torto=0)
        for y in ([.95] if an == 1 else [.95, 3.9]):
            for jx in (px-1.9, px+1.9, px-3.6, px+3.6):
                if abs(jx) > L/2-.8: continue
                ac = r.random() < .16; q.mat('madeira', '#d8ccb4'); q.caixa(1.3, 1.15, .07, jx, y, .02, .01, torto=0)
                if ac: q.mat('tecido', '#ffb860', .5, brilho=.75, grupo=8); VELA.append((cx+(jx if dr > 0 else -jx), y+.55, z0+dr*.12, dr))
                else: q.mat('liso', '#141a22', 1.7)
                q.caixa(1.12, .98, .03, jx, y+.08, .05, .004, torto=0); q.mat('madeira', '#d8ccb4'); q.caixa(.04, .98, .03, jx, y+.08, .075, .004, torto=0); q.caixa(1.12, .03, .03, jx, y+.6, .075, .004, torto=0); (r.random() < .5) and (q.mat('metal', '#2c332f'), [q.tubo([[jx+u, y+.06, .12], [jx+u, y+1.08, .12]], .009, 4, 1) for u in np.linspace(-.55, .55, 8)])
        t = r.random(); 
        if t < .72: hh = r.uniform(.9, 1.5); q.mat('telha', '#d8c4b4', .4); u = .45; [q.malha(np.array([[[-L/2-u, H-.12, u*1.2], [0, H-.12, u*1.2], [L/2+u, H-.12, u*1.2]], [[-L/2-u, H+hh, -prof/2], [0, H+hh, -prof/2], [L/2+u, H+hh, -prof/2]]]), np.array([[[0, 1.8], [L/4, 1.8], [L/2, 1.8]], [[0, 0], [L/4, 0], [L/2, 0]]]), dupla=.08)]; q.mat('reboco', cor, .4); [q.malha(np.array([[[a*L/2, H-.1, 0], [a*L/2, H-.1, -prof]], [[a*L/2, H+hh, -prof/2], [a*L/2, H+hh, -prof/2]]])[:, ::a]) for a in (-1, 1)]
        else: q.mat('reboco', cor, .4); q.caixa(L+.1, .7, .16, 0, H, -.08, .01, torto=0, passo=1); q.mat('metal', '#5a7a9a', .6); q.cil(.55, .7, L*.25, H, -2.5, 16)
    zz = zf-.08*dr; m = r.uniform(.9, 1.9); g = r.uniform(.25, .7)*w+x0; q.mat(['chapisco', 'reboco', 'tijolo'][r.integers(3)], '#ffffff' if r.random() < .4 else cor, .4)
    for a, b in ((x0+.05, g-.6), (g+.6, x1-.05)):
        if b-a > .2: q.caixa(b-a, m, .16, (a+b)/2, -.05, zz, .01, torto=0, passo=.8)
    q.mat('metal', ['#26302c', '#3a4a5a', '#5a3a30'][r.integers(3)], .7); q.caixa(1.16, m*.95, .04, g, .02, zz, .005, torto=0); [q.caixa(1.1, .02, .055, g, .1+i*m*.12, zz, .003, torto=0) for i in range(7)]
    if r.random() < .3: q.folha(1.6, .7, (x0+g-.6)/2, .6, zf+dr*.012, 'pixo', ry=0 if dr > 0 else 180)
    if r.random() < .5: copa(q, r.uniform(.7, 1.1), g+r.uniform(-2, 2), m+.5, zf-dr*.9, 22)
f.simples = True
def fila(a, b, zf, dr, s):
    r = np.random.default_rng(s); x = a
    while x < b-4: w = min(r.uniform(6.5, 10), b-x); w = b-x if b-x-w < 5 else w; casa_viz(x, x+w, zf, dr, s*31+int(x*7) % 9973+77); x += w
fila(xa, -1.8, 13.0, 1, 5); fila(13.5, xb, 13.0, 1, 9); fila(xa, -41.2, 24.8, -1, 12); fila(-33.4, 35.8, 24.8, -1, 14); fila(46.2, xb, 24.8, -1, 17)
f.simples = False
for x, s in ((xa-1, 1), (xb+1, -1)): f.mat('chapisco', '#6a6a70', .3); f.caixa(1, 6, 14, x, 0, 19, .02, torto=0, passo=2); copa(f, 3, x+s*1.5, 3, 16, 24); copa(f, 3, x+s*1.5, 3, 22, 24)
for m in PL['OBJ_RUA']:
    if m['m'] in ('carro_parado',): continue
    with f.em(m['c'][0], -.1 if 15.4 < m['c'][1] < 22.4 else 0, m['c'][1], m['g']): pecas.M[m['m']](f)
for m in PL['OBJ_RUA']:
    if m['m'] == 'carro_parado':
        with f.em(m['c'][0], -.1, m['c'][1], m['g']): pecas.carro(f, m['cor'])
PO = sorted(m['c'][0] for m in PL['OBJ_RUA'] if m['m'] == 'poste'); PO = [xa-20]+PO+[xb+20]
for a, b in zip(PO[:-1], PO[1:]):
    f.mat('liso', '#17181b', .5); [f.tubo([[a+(b-a)*t, y-.9*4*t*(1-t)*((b-a)/18), 14.9+z] for t in np.linspace(0, 1, 7)], .012, 4, 2) for y, z in ((6.95, -.85), (6.95, -.3), (6.95, .3), (6.95, .85), (6.4, -.6), (6.4, .6))]
f.mat('liso', '#17181b', .5); f.tubo([[9.8, 6.4, 14.4], [9.4, 5.4, 12], [8.6, 4.6, 9.1]], .01, 4, 4); f.mat('liso', '#c9553a'); f.tubo([[24.5, 5.9, 14.9], [24.45, 5.5, 14.9]], .02, 5, 1); f.mat('tecido', '#e8e4d8'); [f.almofada(.1, .08, .26, 24.4+i*.14, 5.35-i*.1, 14.9, 20, 60, q=.5, nx=8, ny=5, rugas=0) for i in (0, 1)]
# ---------- vendinha ----------
V = ch('venda'); X0, X1, Z0, Z1 = -41, -33.6, 24.8, 30.2
def cx(p, x0, y0, z0, x1, y1, z1, passo=.3, r=.006): p.caixa(x1-x0, y1-y0, z1-z0, (x0+x1)/2, y0, (z0+z1)/2, r, torto=0, passo=passo)
for q in (V, f):
    q.mat('reboco', '#d9b06a', .6)
cx(f, X0, 0, Z0-.08, -39.2, 3.3, Z0+.08, .4); cx(f, -35.4, 0, Z0-.08, X1, 3.3, Z0+.08, .4); cx(f, -39.2, 2.5, Z0-.08, -35.4, 3.3, Z0+.08, .3); cx(f, X0-.08, 0, Z0, X0+.0, 3.3, Z1, .8); cx(f, X1, 0, Z0, X1+.08, 3.3, Z1, .8); f.mat('cimento', '#cfc8b8'); cx(f, X0-.1, 3.2, Z0-.1, X1+.1, 3.34, Z1, .8)
f.folha(5.2, 1.16, -37.3, 2.95, Z0-.13, 'placa_venda', ry=180, nx=20, ny=5); f.mat('tecido', '#c23a2a', .4)
for i in range(16): x = -39.6+i*.3; f.mat('tecido', '#c23a2a' if i % 2 else '#efe6d0', .4, mexe=.06); f.malha(np.array([[[x+u*.3, 2.42-.42*t-(.05*math.sin(u*math.pi) if t == 1 else 0), Z0-.08-1.05*t] for u in (0, .5, 1)] for t in (1, .5, 0)])[:, ::-1], dupla=.01)
f.mat('madeira', '#4f6b62', .8); [cx(f, x-.05, 0, Z0-.12, x+.05, 2.5, Z0+.12) for x in (-39.2, -35.4)]; f.folha(.7, .52, -34.5, 1.6, Z0-.09, 'fiado', ry=180, rz=2); f.folha(.75, 1.0, -40.1, 1.5, Z0-.09, 'precos', ry=180, rz=-1.5); f.folha(.6, .3, -34.5, 2.1, Z0-.09, 'aberto', ry=180)
grade(V, [0, 0, 0], [1, 0, 0], [0, 0, 1], linhas(X0, X1, [], .14/FINO), linhas(Z0-.08, Z1, [], .14/FINO), None, 'ladrilho', '#ffe8d0', 1.4, True, esc=1.6); grade(V, [0, 2.9, 0], [1, 0, 0], [0, 0, 1], linhas(X0, X1, [], .35), linhas(Z0, Z1, [], .35), None, 'madeira', '#c9b48a', .4, False)
for O, U, us, vir in (([0, 0, Z1-.05], [1, 0, 0], (X0, X1), True), ([X0+.02, 0, 0], [0, 0, 1], (Z0, Z1), True), ([X1-.02, 0, 0], [0, 0, 1], (Z0, Z1), False)): grade(V, O, U, [0, 1, 0], linhas(*us, [], .18/FINO), linhas(1.2, 2.9, [], .18/FINO), None, 'reboco', '#b9cfc0', .7, vir); grade(V, O, U, [0, 1, 0], linhas(*us, [], .18/FINO), linhas(0, 1.2, [], .18/FINO), None, 'azulejo', '#5f8f86', 1., vir)
grade(V, [0, 0, Z0+.09], [1, 0, 0], [0, 1, 0], linhas(X0, X1, [-39.2, -35.4], .2), linhas(0, 2.9, [2.5], .2), lambda u, v: -39.2 < u < -35.4 and v < 2.5, 'reboco', '#b9cfc0', .7, False)
PROD = [('p_miojo', .16, .12, .05), ('p_cafe', .1, .15, .07), ('p_leite', .09, .19, .08), ('p_biscoito', .17, .12, .05), ('p_sabao', .13, .18, .06), ('p_arroz', .16, .22, .08), ('p_pipoca', .12, .13, .05), ('p_choco', .13, .06, .03), ('p_oleo', .09, .12, .06)]
def garrafa(p, x, y, z, papel, r=.035, h=.24, cor='#2f5a34'): p.mat('liso', cor, 1.8); p.torno([[0, 0], [r-.004, 0], [r, .01], [r, h*.2], [r, h*.6], [r*.4, h*.8], [r*.36, h], [0, h]], x, y, z, 12, papel=papel, faixa=(3, 4)); p.mat('metal', '#c9a24a', 1.4); p.cil(r*.42, .015, x, y+h, z, 8)
def lata(p, x, y, z, papel, r=.04, h=.12): p.mat('metal', '#c9ccd0', 1.6); p.torno([[0, 0], [r-.003, 0], [r, .006], [r, h-.006], [r-.004, h], [0, h]], x, y, z, 14, papel=papel, faixa=(2, 3), ry=p.r.uniform(60, 120))
def prateleira(p, w, niveis, prof=.34, seed=0, alt=.36):
    p.mat('madeira', '#8a6a48', .9); [p.caixa(.035, niveis*alt+.1, prof, s*(w/2), 0, 0, .006, torto=0) for s in (-1, 1)]; p.caixa(w, niveis*alt+.1, .015, 0, 0, -prof/2, .002, torto=0, passo=.4)
    for i in range(niveis+1): p.mat('madeira', '#8a6a48', .9); p.caixa(w, .022, prof, 0, .05+i*alt, 0, .005, torto=0, passo=.3)
    for i in range(niveis):
        x = -w/2+.05; y = .072+i*alt; k = p.r.integers(len(PROD)+2)
        while x < w/2-.1:
            nn = p.r.integers(2, 5); k = (k+p.r.integers(1, 4)) % (len(PROD)+2)
            if k >= len(PROD):
                for j in range(nn+1):
                    if x > w/2-.08: break
                    (garrafa(p, x+.04, y, .06, 'p_guarana', cor=['#2f5a34', '#5a3a1a', '#8a2a22'][p.r.integers(3)]) if k == len(PROD) else lata(p, x+.045, y, .07, ['p_guarana', 'p_leite', 'p_biscoito'][p.r.integers(3)])); x += .092
            else:
                n_, w_, h_, d_ = PROD[k]; p.mat('papel', '#d8d0c0', 1.)
                for j in range(nn):
                    if x+w_ > w/2-.03: break
                    [p.caixa(w_, h_, d_, x+w_/2+p.r.normal(0, .004), y+h_*l, .09-d_*.5, .008, ry=p.r.normal(0, 3), frente=n_) for l in range(2 if h_ < .13 and p.r.random() < .6 else 1)]; p.caixa(w_, h_, d_, x+w_/2, y, -.02, .008, frente=n_); x += w_+.012
            x += p.r.uniform(.02, .1)
V.simples = True
with V.em(-40.6, 0, 26.35, 90): prateleira(V, 2.4, 5, .5)
with V.em(-34.0, 0, 27.5, -90): prateleira(V, 4.6, 5, .5)
with V.em(-37.5, 0, 26.5, 0): prateleira(V, 1.7, 3, .5, alt=.38)
with V.em(-38.2, .0, 30.0, 180): prateleira(V, 4.8, 6, .32)
V.simples = False
V.mat('madeira', '#6f4630', 1.); cx(V, -40.9, 0, 28.1, -35.6, .98, 28.6); V.mat('madeira', '#9a7248', 1.5); cx(V, -40.95, .98, 28.0, -35.55, 1.04, 28.7, .2, .012); V.mat('liso', '#8fa8a8', 1.8); [V.caixa(.9, .6, .03, -40.2+i*1.05, .2, 28.09, .01, torto=0) for i in range(4)]
with V.em(-36.2, 1.04, 28.35, 180): V.mat('metal', '#8a9a90', 1.2); V.caixa(.4, .14, .36, 0, 0, 0, .02); V.caixa(.34, .2, .16, 0, .14, -.1, .03, rx=-14); V.mat('liso', '#1c1c20'); V.caixa(.24, .06, .01, 0, .24, -.02, .002, rx=-14)
with V.em(-39.8, 1.04, 28.35, 180): V.mat('liso', '#c9d8d0', 2); V.torno([[0, 0], [.08, 0], [.1, .03], [.1, .16], [.07, .2], [.07, .22], [0, .22]], 0, 0, 0, 16); V.mat('liso', '#c93a4a', 1.2); [V.bola(.018, V.r.uniform(-.06, .06), .04+V.r.uniform(0, .1), V.r.uniform(-.06, .06), 6, 4) for _ in range(20)]; V.torno([[0, 0], [.08, 0], [.1, .03], [.1, .16], [.07, .2], [.07, .22], [0, .22]], .26, 0, 0, 16)
with V.em(-38.7, 1.04, 28.4, 160): V.mat('liso', '#7a2f26'); V.caixa(.34, .2, .13, 0, 0, 0, .02, frente='radio'); V.mat('metal', '#bbb'); V.tubo([[.15, .2, 0], [.3, .5, -.05]], .003, 4, 1)
V.mat('liso', '#1c1c20', .6); V.tubo([[-40.8, 2.7, 25.2], [-39, 2.45, 26.4], [-37.3, 2.62, 27.2], [-35.5, 2.42, 26.6], [-33.8, 2.7, 25.4]], .006, 4, 6); LAMP = [(-39.6, 2.42, 26.0), (-37.3, 2.5, 27.2), (-35.0, 2.42, 26.3), (-38.2, 2.35, 28.9), (-37.3, 2.15, 23.9)]; V.mat('liso', '#ffdf9a', 1.4, brilho=1, grupo=13)
for i, (x, y, z) in enumerate(LAMP): q = V if i < 4 else f; q.mat('liso', '#ffdf9a', 1.4, brilho=1, grupo=13); q.bola(.045, x, y, z, 10, 8, (1, 1.25, 1)); q.mat('liso', '#1c1c20'); q.cil(.018, .05, x, y+.05, z, 8); q.tubo([[x, y+.1, z], [x, 2.9 if i < 4 else 2.4, z]], .004, 4, 1)
V.mat('tecido', '#d8a04a'); V.almofada(.44, .1, .34, -37.0, 1.09, 28.35, 10, q=.7); V.mat('vime'); V.torno([[0, 0], [.24, 0], [.28, .3], [.27, .3], [.23, .02], [0, .02]], -36.1, 0, 25.5, 18); [(V.mat('liso', c, 1.1), V.bola(.045, -36.1+V.r.uniform(-.15, .15), .3+V.r.uniform(0, .05), 25.5+V.r.uniform(-.15, .15), 9, 6)) for c in ['#d8772a', '#c93a2a', '#8aa04a']*6]; f.mat('papel', '#b98f5c'); [f.caixa(.46, .3, .34, -39.8+i*.5, i % 2*0, 24.45, .01, ry=i*7) for i in range(2)]; f.mat('liso', '#6a3a1a', 1.6); [f.torno([[0, 0], [.035, 0], [.035, .16], [.014, .22], [.014, .27], [0, .27]], -39.95+i % 4*.09, .3, 24.38+i//4*.1, 8) for i in range(8)]
# ---------- garagem do Caio ----------
A = ch('amigo'); ax0, ax1, az0, az1 = 38.6, 42.4, 24.8, 29.7; f.mat('reboco', '#8aa0b8', .5); cx(f, 36, 0, 24.75, ax0, 3.1, 24.9, .4); cx(f, ax1, 0, 24.75, 46, 3.1, 24.9, .4); cx(f, ax0, 2.4, 24.75, ax1, 3.1, 24.9, .3); cx(f, 36, 3.1, 24.7, 46, 3.25, 31, 1); f.mat('chapisco', '#8aa0b8', .4); cx(f, 36, 0, 24.9, 36.1, 3.1, 31, 1); cx(f, 45.9, 0, 24.9, 46, 3.1, 31, 1); f.mat('metal', '#6a7a86', .8); [cx(f, ax0, 2.12+i*.09, 24.93, ax1, 2.2+i*.09, 24.97) for i in range(4)]
f.mat('madeira', '#d8ccb4'); f.caixa(1.3, 1.1, .07, 44.2, 1.0, 24.73, .01, torto=0); f.mat('liso', '#141a22', 1.7); f.caixa(1.1, .92, .03, 44.2, 1.09, 24.7, .004, torto=0); f.folha(1.3, .6, 37.3, .9, 24.74, 'pixo', ry=180)
grade(A, [0, 0, 0], [1, 0, 0], [0, 0, 1], linhas(ax0, ax1, [], .14/FINO), linhas(24.75, az1, [], .14/FINO), None, 'cimento', '#d8d0c4', 1., True); grade(A, [0, 2.9, 0], [1, 0, 0], [0, 0, 1], linhas(ax0, ax1, [], .35), linhas(24.9, az1, [], .35), None, 'cimento', '#c9c4b8', .4, False)
for O, U, us, vir in (([0, 0, az1], [1, 0, 0], (ax0, ax1), True), ([ax0, 0, 0], [0, 0, 1], (24.9, az1), True), ([ax1, 0, 0], [0, 0, 1], (24.9, az1), False)): grade(A, O, U, [0, 1, 0], linhas(*us, [], .18/FINO), linhas(0, 2.9, [], .18/FINO), None, 'tijolo', '#e8d8cc', .5, vir)
with A.em(39.35, 0, 28.7, 0): A.mat('tecido', '#7a4a5a', .4); A.caixa(1.3, .3, .8, 0, .08, 0, .08, passo=.25); A.caixa(1.3, .55, .2, 0, .2, -.35, .08, rx=-8, passo=.25); [A.caixa(.18, .5, .8, s*.62, .08, 0, .07, passo=.25) for s in (-1, 1)]; A.mat('tecido', '#8a566a', .4); [A.almofada(.52, .16, .56, s*.27, .42, .06, q=.4) for s in (-1, 1)]
with A.em(40.6, 0, 27.9): A.mat('papel', '#b98f5c'); A.caixa(.7, .38, .5, 0, 0, 0, .008); A.mat('papel'); [A.caixa(.05, .003, .07, A.r.uniform(-.25, .25), .383+i*.003, A.r.uniform(-.18, .18), 0, ry=A.r.uniform(0, 360), cima=f'rev{i % 4}') for i in range(9)]
with A.em(41.9, 0, 29.2, -60): A.mat('metal', '#3f8a9a', 1.); pecas.M['bicicleta'](A)
moldura(A, .5, .7, 'cartaz1', 39.3, 1.5, az1-.03, '#4a4a50'); 
with A.em(ax1-.02, 0, 27, -90): A.folha(.62, .45, 0, 1.6, .012, 'cartaz3', rz=3); A.folha(.4, .56, .8, 1.5, .012, 'cartaz2', rz=-2)
A.mat('liso', '#1c1c20'); A.tubo([[40.5, 2.9, 27.8], [40.5, 2.35, 27.8]], .005, 4, 1); A.mat('liso', '#ffd890', 1.4, brilho=1, grupo=14); A.bola(.045, 40.5, 2.3, 27.8, 10, 8, (1, 1.25, 1)); A.mat('madeira', '#8a6a48'); A.caixa(1.6, .03, .3, 41.4, 1.7, az1-.17, .005); [A.caixa(.3, .24, .24, 40.9+i*.42, 1.73, az1-.16, .008, ry=i*5) for i in range(3)]

# ================= junta, assa =================
torce = lambda P: P+.011*np.stack([np.sin(P[:, 1]*1.3+P[:, 2]*.9+1)+.6*np.sin(P[:, 2]*2.1-P[:, 1]*1.7), .5*np.sin(P[:, 0]*1.1+P[:, 2]*.8), np.sin(P[:, 0]*1.2+P[:, 1]*1.4+2)+.6*np.sin(P[:, 0]*2.3-P[:, 1])], 1)*np.clip((P[:, 1:2]-0)*3, 0, 1)
D = {k: q.junta() for k, q in CH.items()}; media = np.array(CAM['media']+[[.25, .22, .18]]*(40-len(CAM['media']))); med = media.copy(); med[31] = [.3, .27, .22]
nome = list(D); of = 0; PP, NN, AA, FF, TR = [], [], [], [], []
trans = np.zeros(40); trans[IDX['renda']] = 150; trans[IDX['folhas']] = 95; trans[IDX['croche']] = 0
for k in nome:
    v, n_, uv, cor, cam, lus, gru, bri, mexe, F = D[k]; v = torce(v); D[k][0] = v; PP.append(v); NN.append(n_); AA.append(np.clip(med[cam]*cor**2.2, 0, .9)); FF.append(F+of); TR.append(trans[cam[F[:, 0]]]); of += len(v)
P = np.concatenate(PP).astype('f4'); N_ = np.concatenate(NN).astype('f4'); Al = np.concatenate(AA); Al = np.repeat((Al@[.3, .5, .2])[:, None], 3, 1).astype('f4'); F = np.concatenate(FF).astype('i4'); TR = np.concatenate(TR).astype('u1'); print({k: len(D[k][0]) for k in nome}, len(P), len(F))
LUZ = []
def ret(p, u, v, n, e, g): LUZ.append((*p, *u, *v, *n, e, g, 0))
def esf(p, r, e, g): LUZ.append((*p, r, 0, 0, 0, 0, 0, 0, 0, 0, e, g, 1))
ret((.6, .84, 6.8+.08), (0, 0, .5), (0, .4, 0), (1, 0, 0), 1.0, 2); esf((2.45, 2.17, 2.5), .04, 1.1, 3); ret((1.9, 4.045, 4.19), (.46, 0, 0), (0, .29, 0), (0, 0, 1), .55, 4)
esf((11.69, .62, 6.3), .07, .12, 5); esf((11.66, .95, 3.98), .02, .035, 5); esf((8.6, T0-.13, 3.85), .08, .8, 6); esf((6.35, T1-.13, 3.6), .08, .5, 7); esf((6.0, T1-.13, 7.2), .08, .5, 7); esf((8.6, T1-.13, 4.5), .08, .8, 7)
# fora: os grupos mudam de dono; a separação vem do pedaço (fora/venda/amigo)
for x, y, z in LAMP: esf((x, y-.02, z), .05, .85, 3)
esf((40.5, 2.26, 27.8), .05, 1.2, 4); esf((.9, 1.9, -6.3), .04, .8, 5)
for x, y, z, dr in VELA: ret((x, y, z), (1.0, 0, 0), (0, .9, 0), (0, 0, dr), .22, 7)
gi = [(x, y, z) for y in (.45, 1.5, 3.45, 4.5) for z in np.arange(0, 9.01, .5) for x in np.arange(0, 12.01, .5)]; go = [(x, 1., z) for z in np.arange(-7, 32.1, 1.5) for x in np.arange(-72, 78.1, 2)]; S = np.array(gi+go, 'f4')
with open('/tmp/assa.in', 'wb') as o:
    np.array([len(P), len(F), len(LUZ), len(S)], 'i4').tofile(o); [a.tofile(o) for a in (P, N_, Al, F, TR, np.array([.33, .74, .585], 'f4'))]
    for l in LUZ: o.write(struct.pack('13f2i', *l[:13], *l[13:]))
    S.tofile(o)
if '--so-malha' not in sys.argv: subprocess.run(['/tmp/assa', '/tmp/assa.in', '/tmp/assa.out', str(RAIOS)], check=True)
raw = np.fromfile('/tmp/assa.out', 'f4'); E = raw[:len(P)*8].reshape(-1, 8); SO = raw[len(P)*8:].reshape(len(S), 6, 8)
mx = np.maximum(np.percentile(E[E.max(1) > 0], 99.95, axis=0), 1e-3); print('máximos', mx.round(2)); mx = np.minimum(np.array([2.2, 1.0, 1.4, 1.6, 1.6, 1.2, 1.6, 1.6]), np.maximum(mx, .3)); LQ = (np.sqrt(np.clip(E/mx, 0, 1))*255+.5).astype('u1'); SQ = (np.sqrt(np.clip(SO/mx, 0, 1))*255+.5).astype('u1')
def pac(partes, cab, D_, luz=None):
    v, n_, uv, cor, cam, lus, gru, bri, mexe, F = D_; m0 = v.min(0); m1 = v.max(0); e = np.maximum((m1-m0)/65535, 1e-9)
    # ordem dos triângulos boa para a placa: por cubinhos
    c = v[F].mean(1); q = ((c-m0)/np.maximum(m1-m0, 1e-6)*7.99).astype(int); F = F[np.lexsort((np.arange(len(F)), q[:, 1], q[:, 2], q[:, 0]))]; u0 = np.floor(uv.min(0)) if len(uv) else np.zeros(2); fr = uv
    A = [((v-m0)/e+.5).astype('u2'), np.clip(np.round(n_*127), -127, 127).astype('i1'), np.clip(np.round(fr*1024), -32768, 32767).astype('i2'), np.concatenate([(cor*255+.5).astype('u1'), cam[:, None].astype('u1')], 1), np.stack([lus*255, gru*16+np.round(bri*15), mexe*255], 1).astype('u1')]
    if luz is not None: A.append(luz)
    return dict(m0=[round(float(x), 5) for x in m0], e=[float(x) for x in e], n=len(v), f=len(F)), A, F
def grava(nome_, itens, extra={}):
    cab = {}; buf = b''
    def poe(a, passo):
        nonlocal buf
        # separa bytes por coluna com diferença: comprime melhor
        b = a.reshape(len(a), -1); t = b.dtype; q = np.diff(b.astype('i8'), axis=0, prepend=np.zeros((1, b.shape[1]), 'i8')); bits = t.itemsize*8; q = (q & ((1 << bits)-1)).astype('u'+str(t.itemsize)); o = len(buf); buf += q.T.tobytes(); buf += b'\0'*((-len(buf)) % 4); return o
    for k, (c, A, F) in itens.items(): _, inv = np.unique(F, return_index=True); ordem = F.ravel()[np.sort(np.unique(F.ravel(), return_index=True)[1])]; m = np.full(c['n'], -1); m[ordem] = np.arange(len(ordem)); A = [a[ordem] for a in A]; F = m[F]; c['n'] = len(ordem); c['o'] = [poe(a, 1) for a in A]+[poe(F.astype('u4').reshape(-1, 1), 1)]; cab[k] = c
    j = json.dumps(dict(itens=cab, **extra), separators=(',', ':')).encode(); j += b' '*((-len(j)) % 4); z = gzip.compress(struct.pack('<I', len(j))+j+buf, 9, mtime=0); open(AQUI+'/../dados/'+nome_, 'wb').write(z); print(nome_, len(z)//1024, 'KB', sum(c['n'] for c in cab.values()), 'vértices', sum(c['f'] for c in cab.values()), 'triângulos')
it = {}; o = 0
def parte(d, l, sel): F = d[9][sel]; u, inv = np.unique(F, return_inverse=True); return [a[u] for a in d[:9]]+[inv.reshape(-1, 3)], l[u]
for k in nome:
    n = len(D[k][0]); l = LQ[o:o+n]; o += n
    if k != 'fora': it[k] = pac(None, None, D[k], l); continue
    c = D[k][0][D[k][9]].mean(1); casa_ = (c[:, 0] > -2.3) & (c[:, 0] < 14) & (c[:, 2] < 13.4); cel = np.where(casa_, 99, np.floor(c[:, 0]/16).astype(int))
    for q in np.unique(cel): d, lq = parte(D[k], l, cel == q); it['fora:casa' if q == 99 else f'fora:{q}'] = pac(None, None, d, lq)
grava('mundo.bin', it, dict(mx=[float(x) for x in mx], sondas=dict(di=[25, 4, 19], do=[len(np.arange(-72, 78.1, 2)), len(np.arange(-7, 32.1, 1.5))])))
gi_ = len(gi); open(AQUI+'/../dados/sondas.bin', 'wb').write(gzip.compress(SQ.tobytes(), 9, mtime=0)); print('sondas', len(S))
# peças soltas (as que se mexem ou repetem)
SOLTAS = ['tv_tela', 'pc_tela', 'gel_porta', 'gerador', 'alavanca', 'manequim', 'manequim_cama', 'coberta_corpo', 'coberta_aberta', 'coberta_casal', 'coberta_mae', 'coberta_irma', 'coberta_irma_aberta', 'colchao', 'ratoeira', 'ratoeira_fechada', 'nota', 'celular', 'celular_tela', 'lanterna', 'lanterna_luz', 'copo', 'agua', 'tigela', 'prato', 'xicara', 'saco', 'pudim', 'panela', 'frigideira', 'chaleira', 'pato', 'carrinho', 'cartao_bafo', 'carro_anda', 'viatura', 'giroflex', 'vela_chama', 'porta_quarto', 'porta_banheiro', 'porta_costura', 'porta_pais', 'porta_irma', 'porta_fundos', 'porta_frente', 'porta_portao']
def solta(k): p = Peca(sum(map(ord, k))); pecas.M[k](p); return p.junta()
grava('pecas.bin', {k: pac(None, None, solta(k)) for k in SOLTAS})
