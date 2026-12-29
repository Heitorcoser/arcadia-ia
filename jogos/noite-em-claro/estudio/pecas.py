"""Todas as peças da casa, do quintal e da rua. Frente = +z, y = 0 no chão, origem no centro."""
import numpy as np, math
from oficina import *
M = {}
def peca(f): M[f.__name__] = f; return f
IMB, MOG, PIN, BRA = '#6a4128', '#4a2a1c', '#a87848', '#e2d9c4'  # madeiras e branco velho
def pes(p, w, d, h, r=.03, r2=.02, x=0, z=0, cor=None):
    for a in (-1, 1):
        for b in (-1, 1): p.torno([[0, 0], [r2, 0], [r, h*.75], [r, h], [0, h]], x+a*w/2, 0, z+b*d/2, lados=8, rz=-a*3, rx=b*3)
def puxador(p, x, y, z, r=.014, cor='#b08a4a'): c = (p.c, p.cor, p.lus, p.esc, p.bri, p.gru); p.mat('metal', cor, 1.6); p.bola(r, x, y, z+r*.7, 8, 5); p.mat(c[0], c[1], *c[2:])
def livros(p, x0, x1, y, z, prof=.16, h=.22, deita=.12):
    P = ['#8c3b2e', '#33534f', '#c99a4a', '#d8ccb0', '#3e4a63', '#6d7d4f', '#7a3f5a', '#2b2b30', '#a05a3a']; x = x0
    while x < x1-.02:
        w = p.r.uniform(.018, .042)
        if p.r.random() < deita and x < x1-.2:
            yy = y
            for _ in range(p.r.integers(2, 5)): q = p.r.uniform(.02, .035); p.mat('papel', P[p.r.integers(9)], .8); p.caixa(h*.8, q, prof*.9, x+h*.42, yy, z, .003, ry=p.r.normal(0, 5)); yy += q
            x += h*.86; continue
        if p.r.random() < .06: x += p.r.uniform(.03, .1)
        p.mat('papel', P[p.r.integers(9)], .8); hh = h*p.r.uniform(.72, 1); p.caixa(w, hh, prof*p.r.uniform(.8, 1), x+w/2, y, z, .003, rz=p.r.normal(0, 1.2)); x += w+.002
def folhagem(p, n, r, h, y0=0, comp=.3, larg=.12, cor=('#8fb06a', '#6f9450', '#aac07a'), cai=.6, x=0, z=0):
    """tufo de folhas recortadas saindo do centro"""
    for i in range(n):
        a = i*2.4+p.r.normal(0, .3); t = (i+.5)/n; c = comp*p.r.uniform(.75, 1.2); inc = 25+t*50; p.mat('folhas', cor[i % len(cor)], .6, mexe=.35); u0, v0 = p.r.uniform(0, 1, 2)
        with p.em(x, y0, z, a/G, inc): 
            q = 4; P = []
            for k in range(q+1): s = k/q; P.append([[sx*larg*(math.sin((.12+s*.88)*math.pi)**.7+.05), s*c*(1-.12*s*cai), s*s*c*cai*.6] for sx in (-.5, 0, .5)])
            P = np.array(P); P[:, 1, 2] -= larg*.18; uv = np.stack(np.meshgrid(np.linspace(0, .22, 3)+u0, np.linspace(.35, 0, q+1)+v0), -1); p.malha(P, uv, dupla=.002)
def copa(p, r, x, y, z, n=26, e=(1, .8, 1), cor=('#6f8f4a', '#5a7a3c', '#7fa055'), esc=1., tam=.55):
    """copa de árvore: chapas de folhas viradas para fora"""
    for i in range(n):
        yy = 1-2*(i+.5)/n; a = i*2.399; rr = math.sqrt(1-yy*yy); d = np.array([math.cos(a)*rr, yy, math.sin(a)*rr]); q = r*p.r.uniform(.72, 1.05); w = r*tam*p.r.uniform(1.3, 1.9); p.mat('folhas', np.array(rgb(cor[i % len(cor)]))*(.72+.28*(yy*.5+.5)), .5, esc=1.4*esc, mexe=.5)
        with p.em(x+d[0]*q*e[0], y+d[1]*q*e[1], z+d[2]*q*e[2], math.atan2(d[0], d[2])/G+p.r.normal(0, 14), -math.asin(d[1])/G+p.r.normal(0, 18), p.r.uniform(0, 90)): p.folha(w, w, nx=2, ny=2, curva=lambda u, v: -((u-.5)**2+(v-.5)**2)*w*.7, dupla=True)

# ================= sala
@peca
def sofa(p):
    V = '#5f7a5a'; p.mat('tecido', V, .6); p.caixa(1.98, .24, .82, 0, .12, .02, .05, passo=.25)
    for x in (-.5, .5): p.mat('tecido', '#6a8763', .6); p.almofada(.96, .2, .78, x, .44, .06, q=.35, rugas=.007)
    for x in (-.5, .5):
        with p.em(x, .66, -.3, 0, -12): p.mat('tecido', '#64805e', .6); p.almofada(.96, .56, .24, 0, 0, 0, q=.4, rugas=.008)
    p.mat('tecido', V, .6); p.caixa(2.06, .62, .16, 0, .14, -.4, .06, rx=-5, passo=.25)
    for s in (-1, 1): p.caixa(.17, .44, .86, s*1.0, .14, .02, .07, passo=.25); p.torno([[0, 0], [.1, 0], [.11, .03], [.11, .84], [.1, .87], [0, .87]], s*1.0, .58, -.42, 12, rx=90, sx=1, sz=.8)
    p.mat('croche', '#ffffff', .3); p.folha(.62, .52, -.52, .88, -.24, nx=4, ny=8, uvs=1, curva=lambda u, v: np.where(v > .5, -(v-.5)*.25, (v-.5)*.02), rx=-12)
    p.mat('madeira', MOG); pes(p, 1.8, .62, .13, .035, .025)
    p.mat('tecido', '#c98a3a', .5); p.almofada(.4, .4, .15, .78, .68, -.05, 12, -18, 8, q=.42)
@peca
def rack(p):
    p.mat('madeira', IMB); p.caixa(1.7, .035, .5, 0, .465, 0, .008); p.caixa(1.66, .03, .46, 0, .1, 0)
    for x in (-.83, -.27, .27, .83): p.caixa(.03, .36, .46, x, .12, 0)
    for x in (-.55, .55): p.caixa(.52, .33, .02, x, .125, .23, .006, cores=None); puxador(p, x-.18 if x > 0 else x+.18, .29, .24)
    p.mat('liso', '#1d1d22', 1.2); p.caixa(.42, .07, .3, 0, .13, .04, .008); p.mat('liso', '#8a8a92', .8); p.caixa(.36, .05, .26, 0, .3, .04, .006)
    p.mat('madeira', MOG); pes(p, 1.5, .34, .1)
    p.mat('croche', '#fff', .3); p.folha(.42, .3, .62, .503, .02, nx=2, ny=2, uvs=1, rx=-90); p.mat('liso', '#c96a4a', 1.2); p.torno([[0, 0], [.04, 0], [.06, .05], [.03, .12], [.045, .16], [.04, .16], [.026, .12]], .62, .505, 0, 12)
@peca
def tv(p):
    p.mat('madeira', '#3c2a20', 1.1); p.caixa(.8, .6, .4, 0, .02, 0, .03, passo=.2); p.mat('liso', '#26241f'); p.caixa(.52, .42, .2, -.04, .08, -.28, .06)
    p.mat('liso', '#201e1c', 1.2); p.caixa(.6, .5, .03, -.08, .07, .195, .02); p.mat('metal', '#a89878', 1.2); p.caixa(.13, .5, .02, .315, .07, .2, .008)
    for i, y in enumerate((.48, .36)): p.mat('liso', '#2a2826', 1.4); p.cil(.036, .035, .315, y, .21, 12, rx=90); p.mat('metal', '#d8c89a'); p.caixa(.008, .05, .008, .315, y-.025, .245, .002)
    p.mat('liso', '#1a1918'); [p.caixa(.09, .008, .006, .315, .12+i*.02, .212, .002) for i in range(8)]; p.mat('metal', '#9a9a98', 1.6); p.tubo([[0, .62, -.05], [-.14, .85, -.1], [-.26, 1.06, -.14]], .004, 5, 2); p.tubo([[0, .62, -.05], [.12, .86, -.08], [.2, 1.1, -.1]], .004, 5, 2); p.mat('liso', '#222'); p.bola(.04, 0, .62, -.05, 10, 6, (1, .6, 1)); p.mat('metal', '#c9ccd0', 1.); p.bola(.022, -.26, 1.06, -.14, 6, 4)
@peca
def tv_tela(p): p.mat('liso', '#ffffff'); p.folha(.52, .42, -.08, .32, .214, nx=8, ny=7, uvs=1, curva=lambda u, v: .022*(1-((u-.5)*2)**2*.55-((v-.5)*2)**2*.45))
@peca
def mesinha(p):
    p.mat('madeira', IMB, 1.2); p.caixa(1.05, .035, .6, 0, .365, 0, .015, passo=.25); p.caixa(.9, .02, .46, 0, .12, 0); pes(p, .86, .44, .37, .03, .02)
    p.mat('papel', '#cfc4aa'); p.caixa(.2, .012, .27, -.32, .4, .02, .002, ry=14, cima='jornal'); p.caixa(.19, .01, .25, -.3, .14, 0, .002, ry=-8, cima='rev1'); p.caixa(.19, .01, .25, .12, .14, .03, .002, ry=22, cima='rev2')
    p.mat('liso', '#d8d2c2', 1.3); p.torno([[0, 0], [.03, 0], [.036, .08], [.033, .08], [.028, .012], [0, .012]], .3, .4, -.12, 12); p.mat('liso', '#7a4a2a', 1.6); p.cil(.055, .012, .1, .4, .12, 14); p.mat('liso', '#6a3a1a', 1.8); p.torno([[0, 0], [.03, 0], [.032, .12], [.014, .17], [.014, .22], [0, .22]], .4, .4, .16, 10)
@peca
def poltrona(p):
    V = '#8a5a3c'; p.mat('tecido', V, .5); p.caixa(.72, .2, .7, 0, .14, 0, .05, passo=.25); p.almofada(.6, .18, .62, 0, .42, .05, q=.4); p.caixa(.7, .62, .15, 0, .2, -.3, .07, rx=-10, passo=.25)
    for s in (-1, 1): p.caixa(.13, .34, .7, s*.35, .2, .02, .06, passo=.25)
    p.mat('madeira', MOG); pes(p, .56, .52, .15); p.mat('trico', '#b04a3a', .4, .8); p.pano(.34, .5, .1, .58, .02, (.02, .02, 0, .24), 8, 14, .008, .015)
@peca
def estante(p):
    p.mat('madeira', IMB); [p.caixa(.03, 1.95, .36, s*.53, 0, 0) for s in (-1, 1)]; p.caixa(1.06, 1.93, .015, 0, .01, -.17, .002)
    for i, y in enumerate((.06, .5, .94, 1.36, 1.92)): p.mat('madeira', IMB); p.caixa(1.04, .028, .34, 0, y, 0)
    livros(p, -.5, .12, .53, -.02); livros(p, -.3, .5, .97, -.02); livros(p, -.5, .5, .09, -.02, h=.3)
    p.mat('liso', '#c9a05a', 1.4); p.torno([[0, 0], [.05, 0], [.075, .08], [.05, .19], [.025, .23], [.04, .27], [.034, .27], [.018, .23]], .32, .53, 0, 14); p.mat('liso', '#4a6a72', 1.4); p.torno([[0, 0], [.04, 0], [.06, .06], [.055, .06], [.034, .01], [0, .01]], -.42, .97, .03, 14)
    p.mat('madeira', '#7a5a3a'); p.caixa(.16, .2, .02, -.32, 1.39, .02, .004, rx=-8, frente='foto1'); p.caixa(.13, .17, .02, -.06, 1.39, .04, .004, rx=-8, ry=-14, frente='foto2'); p.mat('liso', '#7a2f26'); p.caixa(.3, .17, .12, .28, 1.39, 0, .02, frente='radio', ry=-6); p.mat('metal', '#bbb'); p.tubo([[.16, 1.55, 0], [.06, 1.78, -.05]], .003, 4, 1)
    p.mat('vime', '#ffffff', .6); p.caixa(.34, .16, .24, -.25, 1.95, 0, .03); p.mat('trico', '#7a9a92', .3); p.bola(.06, -.3, 2.12, .02, 10, 6); p.mat('trico', '#c96f5a', .3); p.bola(.055, -.17, 2.12, -.02, 10, 6)
@peca
def tapete_sala(p): p.mat('persa', '#ffffff', .4); p.folha(2.6, 2.4, 0, .012, 0, nx=20, ny=20, uvs=1, rx=-90, curva=lambda u, v: .006*np.sin(u*9+v*4)*np.sin(v*7)+.018*np.exp(-((u-.94)**2+(v-.9)**2)*90))
@peca
def aparador(p):
    p.mat('madeira', IMB); p.caixa(.85, .03, .32, 0, .77, 0); p.caixa(.78, .12, .28, 0, .65, 0); pes(p, .72, .22, .66, .022, .015); puxador(p, -.18, .71, .14); puxador(p, .18, .71, .14)
    p.mat('liso', '#c9b48a', 1.4); p.torno([[0, 0], [.05, 0], [.095, .05], [.1, .06], [.09, .055], [.045, .012], [0, .012]], .0, .8, .02, 16); p.mat('metal', '#c0a868', 1.6); p.torno([[.012, 0], [.016, 0], [.016, .003], [.012, .003]], .02, .815, .03, 8); p.caixa(.006, .003, .05, .03, .815, .06, .001, ry=30)
    p.mat('liso', '#efe6d0', .8, brilho=.0); p.torno([[0, 0], [.055, 0], [.03, .02], [.012, .05], [.012, .2], [0, .2]], -.3, .8, 0, 12); p.mat('tecido', '#d9c08a', .5); p.torno([[.12, .18], [.075, .36], [.072, .36], [.117, .18]], -.3, .8, 0, 16)
    p.mat('madeira', '#4a3424'); p.caixa(.12, .15, .015, .3, .8, 0, .003, rx=-8, ry=-10, frente='foto4')
@peca
def samambaia(p):
    p.mat('barro' if 'barro' in IDX else 'cimento', '#c97a52', .8); p.torno([[0, 0], [.13, 0], [.18, .26], [.2, .26], [.2, .31], [.17, .31], [.16, .27], [0, .27]], 0, 0, 0, 18); folhagem(p, 34, .3, .5, .28, .62, .15, cai=1.5)
@peca
def relogio(p):
    p.mat('madeira', MOG, 1.2); p.caixa(.34, .68, .1, 0, 0, 0, .02); p.torno([[0, 0], [.17, 0], [.15, .05], [.04, .09], [0, .1]], 0, .68, 0, 16, sz=.32); p.caixa(.3, .3, .03, 0, .34, .045, .01, frente='relogio'); p.mat('liso', '#1a1410', .6); p.caixa(.24, .25, .01, 0, .05, .05, .004); p.mat('metal', '#c9a24a', 1.8); p.caixa(.008, .15, .004, 0, .11, .058, .001); p.cil(.034, .008, 0, .1, .058, 14, rx=90); p.mat('liso', '#1a1210'); p.caixa(.008, .1, .004, 0, .49, .064, .001, rz=-40, torto=0); p.caixa(.01, .07, .004, .0, .49, .066, .001, rz=80, torto=0)
def moldura(p, w, h, pap, x=0, y=0, z=0, cor=MOG, rz=0, e=.022):
    with p.em(x, y, z, 0, 0, rz):
        p.mat('madeira', cor, 1.2); p.folha(w, h, 0, 0, .012, pap); 
        for s in (-1, 1): p.caixa(w+e*2, e, .03, 0, s*(h/2+e/2)-e/2, .005, .006); p.caixa(e, h, .03, s*(w/2+e/2), -h/2, .005, .006)
@peca
def quadros_sala(p): moldura(p, .52, .36, 'quadro1', .05, .32, 0, rz=1.5); moldura(p, .2, .25, 'foto3', -.42, .2, 0, '#8a6a3a', -2); moldura(p, .2, .25, 'foto5', -.42, .55, 0, '#8a6a3a', 1)
def varao(p, w, y, z=.0): p.mat('madeira', MOG); p.tubo([[-w/2, y, z], [w/2, y, z]], .014, 8, 1); [p.bola(.026, s*w/2, y, z, 8, 6) for s in (-1, 1)]
@peca
def cortina_sala(p): varao(p, 2.5, 2.16); p.mat('tecido', '#9a4a3c', .5, 1.4); p.cortina(.62, 2.1, -.9, .04, 0, ondas=6, prof=.05); p.cortina(.72, 2.1, .85, .04, 0, ondas=7, prof=.05); p.mat('renda', '#ffffff', .4); p.cortina(1.25, 2.0, 0, .12, -.03, ondas=8, prof=.02, dupla=0)
@peca
def cortina_pais(p): varao(p, 1.6, 1.96); p.mat('tecido', '#7a6a8a', .5, 1.4); p.cortina(.42, 1.9, -.55, .03, 0, ondas=5); p.cortina(.42, 1.9, .55, .03, 0, ondas=5); p.mat('renda', '#fff', .4); p.cortina(.75, 1.8, 0, .1, -.03, ondas=6, prof=.02, dupla=0)
@peca
def cortina_irma(p): varao(p, 1.8, 1.85); p.mat('tecido', '#d98a96', .5, 1.4); p.cortina(.44, 1.8, -.62, .03, 0, ondas=5); p.cortina(.44, 1.8, .62, .03, 0, ondas=5)
@peca
def cortina_meu(p): varao(p, 2.4, 2.05); p.mat('tecido', '#40586e', .5, 1.4); p.cortina(.5, 2.0, -.9, .03, 0, ondas=5); p.cortina(.4, 2.0, .98, .03, 0, ondas=4)
@peca
def lustre(p): p.mat('metal', '#8a6a3a', 1.4); p.cil(.05, .03, 0, .52, 0); p.tubo([[0, .53, 0], [0, .3, 0]], .008, 6, 1); p.torno([[0, .22], [.05, .22], [.04, .3], [0, .32]], 0, 0, 0, 12); [(p.tubo([[0, .26, 0], [math.cos(a)*.12, .2, math.sin(a)*.12], [math.cos(a)*.2, .25, math.sin(a)*.2]], .008, 5, 4), ) for a in (0, 2.09, 4.19)]; p.mat('liso', '#e9dfc4', 1.3); [p.torno([[.02, .0], [.075, -.09], [.07, -.09], [.015, -.005]], math.cos(a)*.2, .3, math.sin(a)*.2, 12) for a in (0, 2.09, 4.19)]

# ================= cozinha
@peca
def pia(p):
    C = '#6f8f82'; p.mat('madeira', C, .8); p.caixa(2.8, .8, .52, 0, .06, -.03, .01, sem=('tras',), passo=.5)
    for i in range(5): x = -1.12+i*.56; p.caixa(.52, .68, .02, x, .14, .235, .008); puxador(p, x+.2, .72, .25, .013, '#d8c8a0')
    p.mat('cimento', '#cfcabd', 2.4); p.caixa(2.84, .04, .62, 0, .86, .0, .012, passo=.2, sem=()); p.mat('metal', '#a9adb0', 1.7); p.caixa(.5, .012, .38, .15, .894, .02, .01); p.mat('metal', '#6d7174', 1.4); p.caixa(.42, .004, .3, .15, .905, .02, .002); p.mat('metal', '#c9cdd0', 2); p.tubo([[.15, .9, -.22], [.15, 1.12, -.22], [.15, 1.18, -.12], [.15, 1.12, -.05]], .013, 8, 5); p.cil(.02, .03, .07, .9, -.22); p.cil(.02, .03, .23, .9, -.22)
    p.mat('liso', '#d8c23a'); p.caixa(.08, .025, .05, .46, .9, .1, .008, ry=20); p.mat('liso', '#3f8a5a', 1.4); p.torno([[0, 0], [.026, 0], [.028, .12], [.01, .15], [.01, .18], [0, .18]], .5, .9, -.18, 10)
@peca
def fogao(p):
    p.mat('metal', '#e4ddca', 1.); p.caixa(.58, .84, .56, 0, .04, 0, .02, passo=.3); p.mat('liso', '#1c1c20', 1.7); p.caixa(.44, .3, .012, 0, .24, .282, .02); p.mat('metal', '#b8bcbe', 1.8); p.tubo([[-.2, .6, .3], [-.2, .6, .33], [.2, .6, .33], [.2, .6, .3]], .009, 6, 2)
    for i in range(5): p.mat('liso', '#2a2a2e', 1.3); p.cil(.02, .025, -.2+i*.1, .76, .28, 10, rx=90)
    p.mat('metal', '#34343a', 1.); p.caixa(.54, .012, .5, 0, .88, 0, .004)
    for x in (-.14, .14):
        for z in (-.12, .13): p.mat('metal', '#232327', .8); p.torno([[.05, 0], [.055, .01], [.03, .016], [0, .016]], x, .89, z, 14); [p.caixa(.2, .008, .01, x, .915, z, .002, ry=a) for a in (0, 90)]
    p.mat('metal', '#d8d2c2', .8); p.caixa(.58, .3, .015, 0, .9, -.27, .004)
@peca
def geladeira(p):
    p.mat('metal', '#d6c9a0', 1.2); p.caixa(.7, 1.62, .54, 0, .08, -.07, .05, passo=.35); p.mat('liso', '#2c2a26'); p.caixa(.6, .08, .5, 0, 0, -.05)
    p.mat('liso', '#efe9da', .8); p.caixa(.6, 1.1, .01, 0, .12, .203, .01); p.mat('metal', '#ddd6c2'); [p.caixa(.56, .012, .02, 0, y, .21, .002) for y in (.45, .75, 1.0)]
    p.mat('vime', '#d8b87a'); p.caixa(.42, .16, .3, -.05, 1.7, -.05, .03); p.mat('liso', '#d9a23a', 1.); [p.tubo([[-.14+i*.05, 1.86, -.02], [-.1+i*.05, 1.9, .03], [-.05+i*.05, 1.87, .1]], .016, 6, 4) for i in range(3)]; p.mat('liso', '#b53a2a', 1.4); p.bola(.036, .05, 1.88, -.06, 10, 6)
@peca
def gel_porta(p):
    """dobradiça na origem, porta para +x"""
    p.mat('metal', '#d6c9a0', 1.2); p.caixa(.7, 1.14, .07, .35, .1, .035, .04, passo=.3); p.caixa(.7, .4, .07, .35, 1.27, .035, .04, passo=.3); p.mat('metal', '#c9ccd0', 2.); [p.tubo([[.62, y, .07], [.62, y+.02, .11], [.62, y+l, .11], [.62, y+l+.02, .07]], .011, 6, 3) for y, l in ((.72, .32), (1.36, .16))]
    p.mat('papel'); p.folha(.13, .13, .22, .98, .076, 'bilhete', rz=-5); p.folha(.2, .15, .3, .72, .076, 'desenho', rz=3); p.mat('liso', '#c93a3a', 1.2); p.cil(.014, .012, .22, 1.04, .074, 8, rx=90); p.mat('liso', '#3a6ac9', 1.2); p.cil(.014, .012, .3, .79, .074, 8, rx=90); p.mat('liso', '#d9b23a', 1.2); p.bola(.018, .5, 1.42, .075, 8, 5)
@peca
def mesa_coz(p):
    p.mat('madeira', PIN); p.caixa(1.24, .035, .78, 0, .72, 0, .01); p.caixa(1.1, .09, .64, 0, .64, 0); [p.caixa(.065, .7, .065, a*.54, 0, b*.31, .012) for a in (-1, 1) for b in (-1, 1)]
    p.mat('tecido', '#d8cfae', .4); p.pano(1.24, .78, 0, .762, 0, (.17, .17, .17, .17), 30, 24, .003, .018); p.mat('croche', '#fff', .3); p.folha(.44, .44, .06, .785, 0, nx=2, ny=2, uvs=1, rx=-90)
    p.mat('vime', '#c49a5c'); p.torno([[0, 0], [.1, 0], [.16, .07], [.15, .07], [.095, .012], [0, .012]], .06, .785, 0, 18); p.mat('liso', '#d8772a', 1.); p.bola(.042, .02, .86, .02, 10, 7); p.bola(.04, .1, .85, -.04, 10, 7); p.mat('liso', '#8aa04a', 1.); p.bola(.038, .1, .86, .05, 10, 7)
    p.mat('liso', '#e4e0d2', 1.5); p.torno([[0, 0], [.028, 0], [.036, .07], [.033, .07], [.026, .008], [0, .008]], -.36, .782, .2, 12)
@peca
def cadeira(p):
    p.mat('madeira', '#5d7a70', .8); p.caixa(.4, .03, .4, 0, .44, 0, .012); [p.torno([[0, 0], [.014, 0], [.02, .4], [.02, .44], [0, .44]], a*.16, 0, b*.16, 8, rz=-a*3, rx=b*3) for a in (-1, 1) for b in (-1, 1)]
    for s in (-1, 1): p.tubo([[s*.17, .45, -.18], [s*.175, .7, -.2], [s*.17, .92, -.24]], .016, 7, 3)
    p.caixa(.38, .09, .02, 0, .82, -.228, .01, rx=-8); p.caixa(.36, .05, .018, 0, .64, -.205, .008, rx=-6); p.caixa(.3, .02, .02, 0, .2, .17); p.mat('tecido', '#b5533c', .5); p.almofada(.36, .05, .36, 0, .485, 0, q=.5, rugas=.004, nx=8, ny=6)
@peca
def filtro(p):
    p.mat('barro' if 'barro' in IDX else 'reboco', '#b5673f', .7); p.torno([[0, 0], [.1, 0], [.125, .03], [.13, .2], [.12, .235], [.128, .245], [.132, .4], [.122, .44], [.1, .455], [.1, .47], [.03, .5], [.03, .52], [.018, .54], [0, .545]], 0, 0, 0, 20); p.mat('liso', '#e6dcc4', 1.2); p.tubo([[0, .07, .12], [0, .075, .17], [0, .045, .18]], .012, 7, 3); p.mat('metal', '#aaa'); p.caixa(.03, .006, .008, 0, .09, .165, .002)
@peca
def microondas(p): p.mat('metal', '#dcd6c6', 1.1); p.caixa(.5, .29, .36, 0, .01, 0, .012); p.mat('liso', '#17181c', 1.9); p.caixa(.33, .23, .012, -.065, .04, .182, .01); p.mat('liso', '#26282c'); p.caixa(.11, .25, .01, .18, .03, .182, .004, frente='micro_painel'); p.mat('metal', '#bcb6a6', 1.6); p.tubo([[.105, .06, .19], [.105, .06, .215], [.105, .25, .215], [.105, .25, .19]], .007, 6, 2)
@peca
def armario_alto(p):
    p.mat('madeira', '#6f8f82', .8); p.caixa(1.0, .65, .33, 0, 0, 0, .01); [(p.caixa(.47, .6, .02, s*.245, .025, .17, .008), puxador(p, s*.05, .1, .185, .012, '#d8c8a0')) for s in (-1, 1)]; p.mat('liso', '#c9d0c4', 1.2); p.torno([[0, 0], [.07, 0], [.1, .1], [.095, .1], [0, .01]], -.3, .655, 0, 12)
@peca
def louca(p):
    p.mat('metal', '#b9bdc0', 1.6); [p.tubo([[-.2, .03+y, z], [.2, .03+y, z]], .004, 4, 1) for y in (0, .1) for z in (-.13, .13)]; [p.tubo([[x, .03, -.13], [x, .01, 0], [x, .03, .13]], .003, 4, 2) for x in np.linspace(-.2, .2, 7)]
    for i in range(5): p.mat('liso', ['#efe9da', '#d9e2dc', '#e8d8c0'][i % 3], 1.5); p.torno([[0, 0], [.06, .002], [.105, .016], [.108, .02], [.06, .01], [0, .008]], -.15+i*.045, .13, 0, 16, rz=82)
    p.mat('liso', '#c9d8d8', 1.8); [p.torno([[0, .1], [.03, .1], [.034, 0], [.031, 0], [.027, .09], [0, .09]], .12+(i % 2)*.075, .04, -.06+i*.06, 10) for i in range(3)]
@peca
def lixeira(p): p.mat('liso', '#4a6a5a'); p.torno([[0, 0], [.12, 0], [.145, .42], [.15, .42], [.15, .45], [.1, .5], [0, .52]], 0, 0, 0, 16)
@peca
def paneleiro(p):
    p.mat('madeira', '#6f8f82', .8); p.caixa(.9, 1.7, .36, 0, 0, -.02, .01, passo=.5); [(p.caixa(.42, .66, .02, s*.215, .06, .17, .008), puxador(p, s*.05, .62, .185, .013, '#d8c8a0')) for s in (-1, 1)]; p.mat('liso', '#2c261f'); p.caixa(.84, .5, .02, 0, .8, .155, .004); p.mat('madeira', '#6f8f82', .8); p.caixa(.9, .03, .4, 0, .77, 0); [p.caixa(.42, .3, .02, s*.215, 1.34, .17, .008) for s in (-1, 1)]
    p.mat('metal', '#a9aeb2', 1.7); p.torno([[0, 0], [.1, 0], [.11, .1], [.105, .1], [.09, .01], [0, .01]], -.25, .8, .06, 16); p.torno([[0, .1], [.108, .1], [.09, .12], [.015, .13], [.018, .15], [0, .155]], -.25, .8, .06, 16); p.mat('liso', '#c9b48a', 1.1); p.torno([[0, 0], [.055, 0], [.065, .1], [.05, .14], [.055, .16], [0, .17]], .05, .8, .08, 14); p.mat('papel'); p.caixa(.09, .13, .06, .22, .8, .08, .006, frente='p_cafe', ry=-6); p.caixa(.12, .16, .07, .35, .8, .05, .01, frente='p_arroz', ry=5)
@peca
def calendario(p): p.mat('papel'); p.folha(.3, .45, 0, .22, .012, 'calendario', nx=2, ny=5, curva=lambda u, v: .03*(1-v)**2*(u*.7+.3)); p.mat('metal', '#999'); p.cil(.005, .01, 0, .44, .01, 6, rx=90)
@peca
def lampada_coz(p): p.mat('liso', '#2a2622'); p.tubo([[0, .55, 0], [0, .2, 0]], .005, 5, 1); p.mat('metal', '#4f7a6a', 1.5); p.torno([[.025, .2], [.05, .19], [.17, .06], [.18, .04], [.172, .04], [.045, .175], [.02, .18]], 0, 0, 0, 20); p.mat('liso', '#fff2d0', 1.4, brilho=1, grupo=4); p.bola(.036, 0, .1, 0, 10, 7)
@peca
def pano_prato(p): p.mat('tecido', '#d8cba8', .4); p.cortina(.26, .38, 0, 0, 0, ondas=2.5, prof=.012, nx=12, ny=4)

# ================= costura
@peca
def maquina_costura(p):
    p.mat('madeira', IMB, 1.2); p.caixa(1.05, .04, .48, 0, .74, 0, .012); p.caixa(.24, .16, .4, -.38, .57, 0); p.caixa(.24, .16, .4, .38, .57, 0); puxador(p, -.38, .65, .2); puxador(p, .38, .65, .2)
    p.mat('metal', '#1e1e22', 1.); [p.tubo([[s*.42, 0, -.16], [s*.36, .36, -.12], [s*.44, .74, -.14]], .015, 6, 4) or p.tubo([[s*.42, 0, .16], [s*.36, .36, .12], [s*.44, .74, .14]], .015, 6, 4) for s in (-1, 1)]; p.caixa(.8, .02, .02, 0, .3, 0); p.caixa(.34, .02, .24, 0, .08, 0, .006, rx=8)
    p.mat('liso', '#17171a', 1.9); p.caixa(.42, .05, .17, 0, .78, 0, .015); p.tubo([[.16, .82, 0], [.17, 1.0, 0], [.1, 1.06, 0], [-.06, 1.05, 0], [-.15, 1.03, 0]], lambda t: .045-.012*math.sin(t*3.1), 10, 5); p.caixa(.06, .15, .07, -.16, .9, 0, .02); p.mat('metal', '#c9ccd0', 2); p.tubo([[-.16, .9, 0], [-.16, .82, 0]], .005, 5, 1); p.mat('metal', '#3a3a40', 1.6); p.cil(.07, .025, .2, 1.0, 0, 16, rz=-90); p.mat('liso', '#c9a24a', 1.4); p.caixa(.12, .015, .002, 0, 1.04, .046, .001)
    p.mat('tecido', '#7a9ab0', .4); p.pano(.3, .26, -.16, .79, .08, (.02, .1, 0, .2), 12, 14, .012, .02); p.mat('trico', '#c23a3a', .4, .3); p.cil(.018, .05, .2, 1.07, 0, 10); p.mat('liso', '#d8c49a', 1.); p.cil(.06, .04, .4, .78, .06, 16); [(p.mat('liso', c, 1.3), p.cil(.012, .005, .37+dx, .82, .04+dz, 8)) for c, dx, dz in (('#c93a3a', 0, 0), ('#3a6ac9', .03, .03), ('#efe6d0', .05, -.01), ('#3f8a5a', .02, .05))]
@peca
def prateleira_panos(p):
    p.mat('madeira', PIN); [p.caixa(.03, 1.9, .35, s*.64, 0, 0) for s in (-1, 1)]; C = ['#a8433a', '#d9b26a', '#4f6f7a', '#d8ccb4', '#6d7d4f', '#8a4a63', '#c9794a', '#3e4a63', '#c99a9a']
    for y in (.08, .52, .96, 1.4, 1.86): p.mat('madeira', PIN); p.caixa(1.27, .026, .34, 0, y, 0)
    for y in (.11, .55, .99):
        x = -.58
        while x < .5:
            w = p.r.uniform(.2, .3); yy = y
            for _ in range(p.r.integers(2, 6)): h = p.r.uniform(.03, .06); k = p.r.integers(10); p.mat('colcha' if k > 7 else 'tecido', '#fff' if k > 7 else C[k % 9], .4); p.caixa(w*p.r.uniform(.9, 1), h, .28, x+w/2, yy, .01, .013, ry=p.r.normal(0, 3)); yy += h
            x += w+.02
    for i in range(5): p.mat('tecido', C[(i*2+1) % 9], .4); p.cil(.05, .56, -.45+i*.2, 1.42 if i % 2 else 1.42, 0, 12, rx=0) if False else p.torno([[0, 0], [.045, 0], [.05, .01], [.05, .3], [.045, .31], [0, .31]], -.5+i*.2, 1.47, -.14, 12, rx=90)
    p.mat('papel', '#b08a5a'); p.caixa(.4, .2, .3, -.35, 1.89, 0, .006); p.mat('vime'); p.torno([[0, 0], [.13, 0], [.17, .16], [.16, .16], [.12, .02], [0, .02]], .3, 1.89, 0, 18)
@peca
def tabua_passar(p): p.mat('tecido', '#c9b88a', .4); p.caixa(.34, 1.3, .035, 0, .12, 0, .015, rx=-6); p.mat('metal', '#9aa0a2', 1.4); p.tubo([[-.12, 0, .06], [.1, 1.2, -.05]], .01, 6, 1); p.tubo([[.12, 0, .06], [-.1, 1.2, -.05]], .01, 6, 1)
@peca
def caixas(p): p.mat('papel', '#b98f5c'); p.caixa(.48, .32, .42, 0, 0, 0, .006, ry=4); p.mat('papel', '#a87f50'); p.caixa(.4, .28, .36, .02, .32, 0, .006, ry=-7); p.mat('papel', '#c49c68'); p.caixa(.3, .22, .28, -.03, .6, .01, .006, ry=12); p.mat('papel', '#d8c8a0'); p.caixa(.06, .001, .43, 0, .3215, 0, 0, ry=4)
@peca
def manequim(p):
    """busto de costureira com cabeça improvisada: bola de futebol e touca"""
    p.mat('madeira', IMB, 1.2); [p.tubo([[0, .16, 0], [math.cos(a)*.12, .1, math.sin(a)*.12], [math.cos(a)*.22, .0, math.sin(a)*.22]], .014, 6, 4) for a in (0.4, 2.5, 4.6)]; p.torno([[.02, .1], [.03, .2], [.018, .3], [.018, .72], [.03, .75], [0, .76]], 0, 0, 0, 10)
    p.mat('tecido', '#cdb68e', .5); L = [(.74, .15, .115), (.8, .165, .12), (.9, .125, .1), (1.0, .125, .1), (1.12, .16, .125), (1.2, .165, .12), (1.29, .15, .085), (1.33, .08, .06), (1.37, .055, .052), (1.42, .05, .05)]; a = np.linspace(0, 2*math.pi, 21); p.malha(np.array([np.stack([np.cos(-a)*w, np.full_like(a, y), np.sin(-a)*d], 1) for y, w, d in L]))
    p.mat('tecido', '#8a3a34', .4); p.tubo([[0, .76, .118], [0, .95, .102], [0, 1.16, .128], [0, 1.33, .06]], .004, 4, 5); p.mat('liso', '#e9e4d6', 1.); p.bola(.1, 0, 1.52, 0, 16, 11); p.mat('liso', '#26262b', 1.); [p.bola(.034, *(np.array([0, 1.52, 0])+uni(np.array(d))*.074), 8, 5) for d in ((0, .1, 1), (.9, .3, .4), (-.9, .3, .4), (.5, -.8, .5), (-.5, -.8, .5), (0, .3, -1))]
@peca
def manequim_cama(p):
    """deitado: só a bola com touca aparecendo no travesseiro"""
    p.mat('liso', '#e9e4d6', 1.); p.bola(.1, 0, .1, 0, 16, 11); p.mat('trico', '#3f6a8a', .3, .6); p.bola(.112, 0, .1, .02, 14, 9, (1, 1, 1)); p.mat('liso', '#26262b'); p.bola(.03, .03, .185, -.05, 8, 5)

# ================= corredor
@peca
def oratorio(p):
    p.mat('madeira', IMB, 1.1); p.caixa(.5, .82, .33, 0, 0, 0, .012); p.caixa(.42, .34, .02, 0, .1, .165); puxador(p, 0, .3, .175); p.caixa(.36, .02, .22, 0, .85, -.03); [p.caixa(.02, .42, .2, s*.17, .86, -.04) for s in (-1, 1)]; p.caixa(.36, .42, .015, 0, .86, -.13); p.torno([[0, 0], [.2, 0], [.12, .1], [0, .16]], 0, 1.28, -.04, 4, ry=45, sz=.62)
    p.mat('papel'); p.folha(.24, .32, 0, 1.05, -.118, 'santo'); p.mat('croche', '#fff', .3); p.folha(.4, .28, 0, .826, .04, nx=2, ny=2, uvs=1, rx=-90)
    p.mat('liso', '#d8cdb6', 1.); p.torno([[0, 0], [.035, 0], [.045, .05], [.028, .14], [.018, .17], [0, .17]], 0, .87, -.03, 12); p.mat('liso', '#c9a07c', .9); p.bola(.021, 0, 1.055, -.03, 10, 7); p.mat('tecido', '#4f73a0', .5); p.torno([[.05, 0], [.034, .13], [.027, .18], [.012, .215], [0, .22], [0, .2], [.03, .1], [.046, 0]], 0, .87, -.036, 12)
    p.mat('liso', '#a02a22', 1.6, brilho=.8, grupo=10); p.torno([[0, 0], [.03, 0], [.034, .07], [.03, .07], [.026, .01], [0, .01]], .15, .83, .1, 12); p.mat('liso', '#efe6d0'); p.cil(.02, .04, .15, .84, .1, 10); [folhagem(p, 5, .05, .1, .87, .1, .05, ('#c96f7a', '#d9a0a0'), .5, x, 0) for x in (-.12,)]
@peca
def vela_chama(p): p.mat('liso', '#ffd890', 1, brilho=1); p.torno([[0, 0], [.007, .008], [.008, .018], [.003, .036], [0, .044]], 0, 0, 0, 8, vivo=-1)
@peca
def passadeira(p): p.mat('trico', '#9a5a48', .3, 2.4); p.folha(5.8, .7, 0, .01, 0, nx=40, ny=6, rx=-90, curva=lambda u, v: .004*np.sin(u*50)*np.sin(v*5)+.012*np.exp(-((u-.31)*40)**2)); p.mat('tecido', '#d8c49a', .3); [p.folha(5.8, .05, 0, .0135, s*.27, nx=40, ny=1, rx=-90, curva=lambda u, v: .004*np.sin(u*50)+.012*np.exp(-((u-.31)*40)**2)) for s in (-1, 1)]
@peca
def retratos(p): moldura(p, .26, .33, 'foto4', -.5, .3, 0, MOG, -1.5); moldura(p, .3, .37, 'foto1', -.1, .34, 0, '#8a6a3a', 1); moldura(p, .2, .25, 'foto2', .28, .22, 0, '#8a6a3a', -1); moldura(p, .2, .25, 'foto5', .56, .34, 0, MOG, 2.5)
@peca
def retratos2(p): moldura(p, .5, .34, 'quadro2', 0, .3, 0, MOG, 2)

# ================= quartos
def travesseiro(p, x, y, z, w=.62, cor='#e9e2d0', ry=0): p.mat('tecido', cor, .4); p.almofada(w, .14, .4, x, y, z, ry, -8, 0, q=.4, rugas=.008)
@peca
def cama_casal(p):
    """cabeceira em -z"""
    p.mat('madeira', MOG, 1.2); p.caixa(1.55, 1.05, .06, 0, 0, -1.0, .02, passo=.4); p.torno([[0, 0], [.6, 0], [.4, .16], [.12, .23], [0, .24]], 0, 1.04, -1.0, 24, sz=.045); [p.torno([[0, 0], [.03, 0], [.035, 1.1], [.045, 1.14], [.02, 1.2], [0, 1.22]], s*.76, 0, -1.0, 10) for s in (-1, 1)]; p.caixa(1.55, .55, .05, 0, 0, 1.0, .02, passo=.4); p.caixa(1.5, .2, 1.95, 0, .16, 0, .01)
    p.mat('tecido', '#cfc3aa', .4); p.caixa(1.46, .2, 1.9, 0, .34, 0, .06, passo=.3); travesseiro(p, -.36, .6, -.74); travesseiro(p, .36, .6, -.74, ry=5)
@peca
def coberta_casal(p):
    """lençol puxado do lado vazio (pai não está)"""
    p.mat('colcha', '#ffffff', .4); p.pano(1.44, 1.42, 0, .56, .25, (.3, .3, 0, .02), 34, 30, .012, .03)
@peca
def coberta_mae(p):
    c = lambda x, z: .2*np.exp(-((x-.36)/.2)**2)*np.clip((z+.75)/.12, 0, 1)*(1-.45*np.clip((z)/.9, 0, 1))+.05*np.exp(-((x-.4)**2+(z-.62)**2)/.02); p.mat('colcha', '#ffffff', .4); p.pano(1.44, 1.42, 0, .56, .25, (.3, .3, 0, .02), 40, 36, .012, .03, corpo=c)
@peca
def criado(p):
    p.mat('madeira', IMB); p.caixa(.42, .03, .4, 0, .5, 0); p.caixa(.38, .36, .36, 0, .14, 0); [(p.caixa(.34, .15, .02, 0, y, .18), puxador(p, 0, y+.075, .19)) for y in (.16, .32)]; pes(p, .3, .28, .15); p.mat('croche', '#fff', .3); p.folha(.34, .32, 0, .534, 0, nx=1, ny=1, uvs=1, rx=-90)
    p.mat('liso', '#5a7a8a', 1.4); p.torno([[0, 0], [.045, 0], [.05, .02], [.03, .07], [.045, .13], [.012, .17], [.012, .2], [0, .2]], -.08, .535, -.06, 14); p.mat('tecido', '#e0c99a', .5); p.torno([[.1, .18], [.06, .32], [.057, .32], [.097, .18]], -.08, .535, -.06, 16)
@peca
def guarda_roupa(p):
    p.mat('madeira', MOG, 1.2); p.caixa(2.0, 2.1, .56, 0, .08, 0, .015, passo=.5); p.caixa(2.08, .06, .62, 0, 2.16, .01, .02); [(p.caixa(.48, 1.86, .025, -.735+i*.49, .2, .285, .01, passo=.5), p.caixa(.36, .7, .012, -.735+i*.49, 1.24, .3, .008), p.caixa(.36, .7, .012, -.735+i*.49, .34, .3, .008), puxador(p, -.735+i*.49+(.18 if i % 2 == 0 else -.18), 1.08, .3, .015)) for i in range(4)]; p.mat('papel', '#8a6a4a'); p.caixa(.6, .24, .4, -.5, 2.22, 0, .02); p.mat('tecido', '#6a5a4a', .5); p.caixa(.5, .18, .38, .4, 2.22, 0, .05)
@peca
def penteadeira(p):
    p.mat('madeira', IMB, 1.2); p.caixa(.9, .03, .4, 0, .74, 0); p.caixa(.84, .13, .36, 0, .61, 0); pes(p, .74, .28, .62, .024, .016); [puxador(p, x, .67, .18) for x in (-.2, .2)]; p.torno([[0, 0], [.27, 0], [.27, .02], [0, .02]], 0, 1.12, -.15, 24, rx=90, sz=1.3); p.mat('metal', '#5a6a78', 2); p.torno([[0, 0], [.235, 0]], 0, 1.12, -.125, 24, rx=90, sz=1.32)
    p.mat('liso', '#c96f8a', 1.6); p.torno([[0, 0], [.02, 0], [.028, .03], [.008, .06], [.012, .08], [0, .085]], -.25, .77, .02, 10); p.mat('liso', '#d8c49a', 1.6); p.cil(.03, .04, -.15, .77, .06); p.mat('liso', '#7aa07a', 1.6); p.cil(.022, .07, -.32, .77, .08); p.mat('tecido', '#7a3a3a', .7); p.caixa(.26, .2, .12, .24, .77, .02, .04); p.tubo([[.14, .95, .02], [.2, 1.1, .02], [.29, 1.1, .02], [.34, .95, .02]], .009, 6, 4)
@peca
def cruz(p): p.mat('madeira', MOG, 1.2); p.caixa(.035, .3, .02, 0, 0, 0, .005); p.caixa(.18, .035, .02, 0, .19, .002, .005)
@peca
def tapete_pais(p): p.mat('trico', '#8a7a9a', .3, 2.); p.folha(1.1, .6, 0, .012, 0, nx=8, ny=6, rx=-90, curva=lambda u, v: .005*np.sin(u*9+v*5)); p.mat('tecido', '#c98a96', .4); [(p.almofada(.1, .05, .25, x, .035, .05, ry, q=.6, nx=8, ny=5, rugas=0), p.almofada(.11, .07, .13, x, .06, -.02+.09, ry, q=.6, nx=8, ny=5, rugas=0)) for x, ry in ((-.1, 6), (.05, -10))]
@peca
def cama_irma(p):
    p.mat('madeira', '#e3cfc4', .9); p.caixa(1.0, .95, .05, 0, 0, -1.0, .02); p.torno([[0, 0], [.42, 0], [.3, .14], [0, .22]], 0, .94, -1.0, 20, sz=.05); p.caixa(1.0, .5, .05, 0, 0, 1.0, .02); p.caixa(.96, .18, 1.96, 0, .18, 0, .01); p.mat('tecido', '#d8c8c0', .4); p.caixa(.92, .18, 1.9, 0, .36, 0, .06, passo=.3); travesseiro(p, 0, .6, -.74, .6, '#efd9d6')
@peca
def coberta_irma(p):
    c = lambda x, z: .17*np.exp(-(x/.19)**2)*np.clip((z+.72)/.12, 0, 1)*(1-.5*np.clip(z/.9, 0, 1)); p.mat('tecido', '#d98a96', .4); p.pano(.92, 1.36, 0, .56, .28, (.26, .26, 0, .02), 30, 34, .01, .03, corpo=c)
@peca
def coberta_irma_aberta(p): p.mat('tecido', '#d98a96', .4); p.pano(.92, .75, .06, .57, .55, (.26, .22, .0, .02), 26, 22, .03, .04, ry=4); p.almofada(.8, .16, .3, .02, .64, .2, 8, q=.7, rugas=.02)
@peca
def criado_irma(p):
    p.mat('madeira', '#e3cfc4', .9); p.caixa(.42, .03, .4, 0, .46, 0); p.caixa(.38, .3, .36, 0, .16, 0); p.caixa(.34, .24, .02, 0, .19, .18); p.mat('liso', '#c98a96', 1.2); p.bola(.016, 0, .32, .2, 8, 5); p.mat('madeira', '#e3cfc4', .9); pes(p, .3, .28, .17)
    p.mat('liso', '#ffd0b8', .8, brilho=1, grupo=6); p.bola(.075, 0, .56, 0, 14, 9, (1, 1.05, .95)); p.bola(.05, 0, .66, .015, 12, 8); [p.bola(.018, s*.025, .73, 0, 8, 7, (.8, 2.4, .6), rz=-s*8) for s in (-1, 1)]; p.mat('liso', '#7a3f3a', 1.); [p.bola(.006, s*.018, .67, .062, 6, 4) for s in (-1, 1)]
@peca
def casinha(p):
    p.mat('madeira', '#d8b0a8', .7); p.caixa(.8, .02, .36, 0, .1, 0); p.caixa(.8, .02, .36, 0, .38, 0); [p.caixa(.02, .56, .36, x, .1, 0) for x in (-.4, 0, .4)]; p.caixa(.8, .56, .015, 0, .1, -.175); p.mat('madeira', '#8c4a4a', .7); [p.caixa(.55, .025, .42, s*.2, .78, 0, .006, rz=-s*36) for s in (-1, 1)]; p.mat('madeira', '#d8b0a8'); p.caixa(.5, .16, .3, 0, .66, -.02); [p.caixa(.05, .1, .05, a*.34, 0, b*.13) for a in (-1, 1) for b in (-1, 1)]
    p.mat('tecido', '#7a9ab0'); p.caixa(.16, .06, .1, -.24, .12, 0, .015); p.caixa(.12, .05, .18, .2, .4, 0, .015); p.mat('madeira', PIN); p.caixa(.1, .08, .08, .2, .12, .02); p.mat('liso', '#efd0b0'); p.bola(.022, -.2, .21, .02, 8, 6); p.mat('tecido', '#c93a5a'); p.torno([[0, 0], [.03, 0], [.012, .06], [0, .06]], -.2, .14, .02, 8); p.mat('liso', '#efd0b0'); p.bola(.022, .2, .5, -.04, 8, 6)
@peca
def prateleira_brinq(p):
    p.mat('madeira', '#e3cfc4', .8); [p.caixa(1.38, .025, .32, 0, y, 0) for y in (.05, .42, .8, 1.18)]; [p.caixa(.025, 1.18, .32, x, .02, 0) for x in (-.69, .69)]; p.caixa(1.38, 1.15, .01, 0, .04, -.155)
    def urso(x, y, z, c, e=1.):
        with p.em(x, y, z, p.r.uniform(-20, 20), e=e): p.mat('trico', c, .2, .5); p.bola(.075, 0, .08, 0, 12, 8, (1, 1.1, .9)); p.bola(.058, 0, .2, .01, 12, 8); [p.bola(.022, s*.045, .25, 0, 8, 5) for s in (-1, 1)]; [p.bola(.03, s*.075, .1, .03, 8, 6, (.8, 1.5, .8), rz=s*30) for s in (-1, 1)]; [p.bola(.032, s*.05, .02, .07, 8, 6, (1, .8, 1.5)) for s in (-1, 1)]; p.mat('liso', '#151210', 1.6); [p.bola(.007, s*.02, .215, .064, 6, 4) for s in (-1, 1)]; p.mat('trico', '#e0cfae', .2, .5); p.bola(.024, 0, .19, .055, 8, 5)
    urso(-.45, .445, 0, '#9a6a42', 1.2); urso(-.15, .445, 0, '#c9a0a8', 1.); urso(.42, .825, 0, '#6a7a8a', .95); p.mat('madeira', '#e9d7ab'); p.caixa(.4, .1, .1, .35, .445, .05, .008, frente='blocos', ry=5); p.mat('liso', '#c93a3a', 1.4); p.bola(.09, .1, .17, 0, 14, 9); p.mat('liso', '#3a7ac9', 1.4); p.bola(.07, .3, .15, .05, 14, 9); livros(p, -.65, -.2, .825, 0, .14, .2); p.mat('liso', '#d9b23a', 1.2); p.caixa(.2, .1, .1, -.4, .1, 0, .02); [p.cil(.03, .015, -.4+a*.06, .1, .06, 10, rx=90) for a in (-1, 1)]; p.mat('liso', '#efe0c0', 1.2); p.torno([[0, 0], [.05, 0], [.07, .05], [.05, .13], [.02, .15], [0, .15]], .05, .825, 0, 14)
@peca
def guarda_roupa_irma(p): p.mat('madeira', '#e3cfc4', .9); p.caixa(1.2, 1.84, .48, 0, .06, 0, .015, passo=.5); [(p.caixa(.56, 1.66, .025, s*.29, .14, .245, .01, passo=.5), puxador(p, s*.06, .95, .26, .016, '#c98a96')) for s in (-1, 1)]; p.mat('papel'); p.folha(.24, .18, -.28, 1.35, .262, 'desenho', rz=4); p.folha(.2, .2, .3, 1.2, .262, 'pipa', rz=-6); p.mat('papel', '#c98a96'); p.caixa(.4, .2, .34, -.2, 1.9, 0, .01)
@peca
def escrivaninha_irma(p): p.mat('madeira', '#e3cfc4', .9); p.caixa(1.0, .03, .45, 0, .69, 0); [p.caixa(.04, .69, .42, s*.46, 0, 0) for s in (-1, 1)]; p.caixa(.3, .5, .4, .28, .18, 0); p.mat('papel'); p.folha(.2, .15, -.1, .725, .05, 'desenho', rx=-90, rz=12); p.mat('liso', '#e08a96', 1.2); p.bola(.07, .3, .78, -.05, 12, 8, (1, .85, 1.3)); [p.bola(.014, .3+s*.03, .85, -.0, 6, 4) for s in (-1, 1)]; p.bola(.02, .3, .78, .05, 8, 5); p.mat('liso', '#5a8a6a', 1.); p.cil(.035, .1, -.35, .72, -.1); [(p.mat('madeira', c), p.tubo([[-.35, .75, -.1], [-.35+dx, .9, -.1+dz]], .004, 5, 1)) for c, dx, dz in (('#c93a3a', .02, .02), ('#d9b23a', -.03, 0), ('#3a6ac9', 0, -.03))]
@peca
def tapete_irma(p): p.mat('croche', '#ffffff', .3); p.folha(1.7, 1.7, 0, .013, 0, nx=16, ny=16, uvs=1, rx=-90, curva=lambda u, v: .005*np.sin(u*11)*np.sin(v*9))
@peca
def bandeirinhas(p):
    C = ['#c93a3a', '#d9b23a', '#3a6ac9', '#3f8a5a', '#d98a96']
    for a, b in (((-1.8, -1.2), (1.8, 1.0)), ((-1.8, 1.2), (1.8, -.9))):
        P = [[a[0]+(b[0]-a[0])*t, .3-.55*math.sin(t*math.pi)*.45, a[1]+(b[1]-a[1])*t] for t in np.linspace(0, 1, 13)]; p.mat('tecido', '#e9e2d0'); p.tubo(P, .003, 4, 1); ang = -math.atan2(b[1]-a[1], b[0]-a[0])/G
        for i, q in enumerate(P[:-1]): p.mat('papel', C[i % 5], .3, mexe=.12); p.folha(.14, .18, q[0]+.1, q[1]-.1, q[2], ry=ang+p.r.normal(0, 12), nx=1, ny=1, dupla=True)
@peca
def cama(p):
    p.mat('madeira', PIN); p.caixa(1.02, .82, .045, 0, 0, -1.02, .015); p.caixa(1.02, .42, .045, 0, 0, 1.02, .015); p.caixa(.98, .16, 2.0, 0, .16, 0, .01); p.mat('tecido', '#b9c4cc', .4); p.caixa(.94, .2, 1.94, 0, .3, 0, .06, passo=.3); travesseiro(p, 0, .54, -.75, .62, '#dfe4e2')
@peca
def coberta_corpo(p):
    c = lambda x, z: .19*np.exp(-((x)/.18)**2)*np.clip((z+.74)/.12, 0, 1)*(1-.45*np.clip(z/.95, 0, 1))+.05*np.exp(-((x-.06)**2+(z-.68)**2)/.012); p.mat('colcha', '#ffffff', .4); p.pano(.94, 1.4, 0, .5, .27, (.24, .24, 0, .02), 34, 36, .01, .03, corpo=c)
@peca
def coberta_aberta(p): p.mat('colcha', '#ffffff', .4); p.pano(.94, .8, .03, .5, .55, (.24, .24, 0, .02), 28, 22, .022, .035); p.almofada(.86, .15, .34, .03, .57, .17, 6, q=.7, rugas=.025)
@peca
def escrivaninha(p):
    p.mat('madeira', PIN); p.caixa(1.5, .035, .6, 0, .715, 0, .01, passo=.3); p.caixa(.36, .68, .54, .54, .03, 0, .008); [(p.caixa(.32, .19, .02, .54, y, .275), puxador(p, .54, y+.1, .285)) for y in (.06, .27, .48)]; [p.caixa(.05, .72, .05, -.7, 0, z) for z in (-.25, .25)]; p.caixa(1.0, .3, .015, -.2, .4, -.27); p.mat('liso', '#2a2c33'); p.caixa(.19, .4, .42, -.5, .02, -.02, .012); p.mat('liso', '#111'); p.caixa(.15, .02, .005, -.5, .34, .19, .002); p.mat('liso', '#5affa0', 1, brilho=1, grupo=5); p.bola(.005, -.45, .29, .192, 6, 4)
@peca
def pc(p):
    p.mat('liso', '#2a2c31', 1.1); p.caixa(.5, .34, .035, 0, .11, -.06, .012); p.cil(.02, .12, 0, .0, -.08); p.cil(.1, .015, 0, 0, -.07, 18); p.mat('liso', '#26272c'); p.caixa(.42, .02, .14, -.02, .0, .16, .006, cima='teclado', ry=-2); p.mat('liso', '#33353c', 1.3); p.bola(.032, .3, .012, .17, 10, 6, (.9, .55, 1.4)); p.mat('tecido', '#7a3a3a', .4); p.caixa(.22, .004, .2, .3, 0, .16, .001)
    p.mat('liso', '#c96a3a', 1.4); p.torno([[0, 0], [.034, 0], [.038, .09], [.035, .09], [.031, .008], [0, .008]], -.38, 0, .1, 12); p.mat('papel'); [p.folha(.07, .07, x, y, -.04, 'bilhete', rz=r) for x, y, r in ()]; p.mat('liso', '#1f2126', 1.1); [p.caixa(.09, .17, .1, s*.42, 0, -.08, .012) for s in (-1, 1)]; p.mat('liso', '#111114'); [p.cil(.03, .006, s*.42, .1, -.028, 12, rx=90) for s in (-1, 1)]; p.mat('papel', '#efe6c8'); p.caixa(.16, .012, .22, .55, 0, .1, .002, ry=-12); p.mat('papel', '#d98a4a'); p.caixa(.15, .012, .21, .56, .012, .1, .002, ry=8)
@peca
def pc_tela(p): p.mat('liso', '#ffffff'); p.folha(.46, .29, 0, .285, -.04, uvs=1)
@peca
def cadeira_pc(p):
    p.mat('liso', '#23242a'); [p.tubo([[0, .1, 0], [math.cos(a)*.25, .06, math.sin(a)*.25]], .017, 6, 1) or p.bola(.026, math.cos(a)*.26, .03, math.sin(a)*.26, 8, 5) for a in np.arange(5)*1.2566]; p.cil(.024, .34, 0, .1, 0); p.mat('tecido', '#3a4658', .4); p.almofada(.46, .1, .44, 0, .47, 0, q=.45, rugas=.004); p.almofada(.42, .5, .1, 0, .8, -.22, 0, -8, q=.45, rugas=.005); p.mat('liso', '#23242a'); p.tubo([[0, .42, -.05], [0, .44, -.24], [0, .62, -.27]], .02, 6, 3); p.mat('trico', '#b5533c', .3); p.pano(.44, .1, 0, 1.06, -.22, (.02, .02, .4, .26), 12, 18, .01, .02)
@peca
def guarda_roupa_meu(p): p.mat('madeira', PIN, .8); p.caixa(1.3, 1.92, .5, 0, .06, 0, .012, passo=.5); [(p.caixa(.6, 1.74, .022, s*.315, .14, .255, .008, passo=.5), puxador(p, s*.06, .98, .268, .016, '#4a4a50')) for s in (-1, 1)]; p.mat('papel'); p.folha(.34, .47, .32, 1.35, .27, 'cartaz2', rz=-1.5); p.mat('papel', '#b98f5c'); p.caixa(.44, .22, .36, -.32, 1.98, 0, .006); p.mat('liso', '#c9552a', 1.); p.bola(.12, .3, 2.1, 0, 16, 10)
@peca
def tapete_meu(p): p.mat('trico', '#40607a', .3, 2.6); p.folha(2.0, 1.4, 0, .012, 0, nx=16, ny=12, rx=-90, curva=lambda u, v: .006*np.sin(u*9+v*4)+.02*np.exp(-((u-.05)**2+(v-.1)**2)*120)); p.mat('tecido', '#d8c49a', .3); [p.folha(.07, 1.4, x, .0155, 0, nx=1, ny=12, rx=-90) for x in (-.8, .8)]
@peca
def posteres(p): p.mat('papel'); p.folha(.5, .7, -.45, .4, .012, 'cartaz1', nx=3, ny=4, rz=1.5, curva=lambda u, v: .03*(np.clip(u-.8, 0, 1)*np.clip(.2-v, 0, 1))*20); p.folha(.62, .45, .28, .42, .012, 'cartaz3', rz=-2, nx=3, ny=3)
@peca
def prateleira_minha(p): p.mat('madeira', PIN); p.caixa(1.0, .025, .22, 0, 0, 0); [p.caixa(.02, .12, .16, x, -.12, -.02) for x in (-.4, .4)]; livros(p, -.46, -.02, .025, 0, .15, .22); p.mat('liso', '#c93a2a', 1.4); p.caixa(.18, .05, .08, .15, .045, .02, .02); p.caixa(.1, .045, .07, .14, .09, .02, .02); p.mat('liso', '#17171a'); [p.cil(.02, .015, .15+a*.055, .04, .055, 10, rx=90) for a in (-1, 1)]; p.mat('metal', '#d9b23a', 1.7); p.torno([[0, 0], [.04, 0], [.04, .02], [.012, .04], [.012, .08], [.05, .14], [.055, .2], [.05, .2], [0, .1]], .38, .025, 0, 14)
@peca
def violao(p):
    with p.em(0, .02, 0, 0, -12): p.mat('madeira', '#b5763a', 1.6); a = np.linspace(0, 2*math.pi, 33); R = .17+.028*np.cos(2*a)-.03*np.sin(a); X, Y = R*np.cos(a), .24+R*1.35*np.sin(a); [p.malha(np.array([np.stack([X*k, .24+(Y-.24)*k, np.full_like(a, z)], 1) for k in ((1, .01) if z > 0 else (.01, 1))])) for z in (.045, -.045)]; p.mat('madeira', MOG, 1.4); p.malha(np.array([np.stack([X, Y, np.full_like(a, z)], 1) for z in (-.045, .045)])); p.mat('liso', '#120d0a', .5); p.cil(.045, .004, 0, .3, .044, 16, rx=90); p.mat('madeira', '#3a2418'); p.caixa(.05, .62, .025, 0, .42, .035, .005); p.caixa(.07, .14, .02, 0, 1.02, .025, .006, rx=-8); p.caixa(.12, .02, .015, 0, .14, .05, .004)
@peca
def bagunca(p):
    p.mat('tecido', '#a8433a', .4); p.almofada(.5, .12, .36, -.2, .05, .1, 30, q=.8, rugas=.05); p.mat('tecido', '#4f6f7a', .4); p.almofada(.42, .1, .3, .12, .05, -.15, -20, q=.8, rugas=.05); p.mat('liso', '#d8d2c4', 1.); [(p.almofada(.1, .09, .27, x, .05, z, r, q=.5, nx=10, ny=6, rugas=0)) for x, z, r in ((.3, .25, 20), (.44, .2, -40))]; p.mat('papel'); p.caixa(.16, .01, .22, -.35, .0, -.28, .002, ry=30, cima='rev0')
@peca
def pipa_parede(p): p.folha(.62, .62, 0, .4, .012, 'pipa', rz=45); p.mat('tecido', '#d8342a', .3); p.tubo([[0, -.04, .015], [.05, -.2, .015], [-.03, -.36, .015], [.03, -.5, .015]], .006, 5, 4)
@peca
def planta_hall(p): p.mat('reboco', '#a85a3c', .8); p.torno([[0, 0], [.11, 0], [.15, .24], [.17, .24], [.17, .28], [.14, .28], [.13, .24], [0, .24]], 0, 0, 0, 16); folhagem(p, 13, .2, .6, .24, .62, .2, ('#7fa055', '#5f8040', '#93b068'), .7)
@peca
def quadro_hall(p): moldura(p, .34, .44, 'foto1', 0, .32, 0, '#8a6a3a', -1)
# ================= banheiro
@peca
def lavatorio(p):
    p.mat('liso', '#d8b8b0', 1.8); p.torno([[0, 0], [.1, 0], [.085, .1], [.07, .5], [.1, .68], [0, .7]], 0, 0, -.04, 18); p.torno([[.1, .66], [.24, .72], [.29, .8], [.295, .83], [.26, .835], [.22, .77], [.05, .74], [0, .738]], 0, 0, .0, 24, sz=.78); p.caixa(.56, .12, .1, 0, .72, -.2, .03); p.mat('metal', '#cfd3d6', 2); p.tubo([[0, .83, -.18], [0, .93, -.17], [0, .95, -.1], [0, .92, -.06]], .012, 8, 4); [p.cil(.016, .035, s*.1, .84, -.18) for s in (-1, 1)]; p.mat('liso', '#efe6d0', 1.2); p.caixa(.08, .025, .05, -.2, .84, -.1, .01); p.mat('liso', '#7ab0c0', 1.4); p.torno([[0, 0], [.03, 0], [.035, .09], [.032, .09], [0, .01]], .2, .84, -.17, 12); p.mat('liso', '#c93a3a', 1.2); p.tubo([[.2, .85, -.17], [.215, 1.0, -.16]], .005, 5, 1); p.mat('liso', '#3a6ac9', 1.2); p.tubo([[.2, .85, -.17], [.17, .99, -.18]], .005, 5, 1)
@peca
def espelho(p): p.mat('madeira', '#c9b8a0', 1.); p.caixa(.55, .7, .03, 0, 0, 0, .012); p.mat('metal', '#5a6a72', 2); p.folha(.48, .63, 0, .35, .018)
@peca
def privada(p):
    p.mat('liso', '#d8b8b0', 1.8); p.torno([[0, 0], [.13, 0], [.12, .1], [.13, .22], [.19, .36], [.2, .4], [.16, .4], [.12, .3], [0, .26]], 0, 0, .1, 22, sz=1.28); p.mat('liso', '#efe6da', 1.4); p.torno([[.12, .4], [.2, .4], [.205, .415], [.2, .43], [.12, .43], [.115, .415]], 0, 0, .1, 22, sz=1.28); p.mat('liso', '#d8b8b0', 1.8); p.caixa(.4, .36, .18, 0, .4, -.24, .04); p.caixa(.42, .04, .2, 0, .76, -.24, .015); p.mat('metal', '#cfd3d6', 2); p.cil(.02, .012, 0, .8, -.24); p.mat('liso', '#efe6da', 1.4); p.torno([[0, 0], [.2, 0], [.2, .02], [0, .024]], 0, .64, -.115, 22, rx=82, sz=1.15)
    p.mat('papel', '#f2ede2', .4); p.torno([[.02, 0], [.05, 0], [.05, .1], [.02, .1]], -.36, .62, -.05, 14, rz=90)
@peca
def box_banho(p):
    p.mat('azulejo', '#e2c4bc', 1.); p.caixa(1.8, .1, .85, 0, 0, 0, .02, passo=.2); p.mat('metal', '#cfd3d6', 2); p.tubo([[-.9, 1.95, .4], [.9, 1.95, .4]], .012, 7, 1); p.tubo([[-.7, 1.1, -.4], [-.7, 2.0, -.4], [-.7, 2.05, -.25]], .012, 7, 4); p.torno([[0, 0], [.02, 0], [.07, -.05], [0, -.05]], -.7, 2.05, -.22, 12); p.cil(.025, .03, -.7, 1.1, -.38, 10, rx=90)
    p.mat('liso', '#b8ccc8', 1., mexe=.05); p.cortina(1.05, 1.8, -.38, .13, .4, ondas=8, prof=.04, nx=50); p.mat('liso', '#7a9ab0', 1.2); p.cil(.03, .16, .8, .1, -.35); p.mat('liso', '#d9a23a', 1.2); p.bola(.04, .72, .14, -.3, 10, 7, (1, .8, 1.2)); p.bola(.025, .72, .185, -.275, 8, 6)
@peca
def cesto_roupa(p): p.mat('vime'); p.torno([[0, 0], [.16, 0], [.2, .52], [.21, .52], [.21, .55], [.17, .55], [.15, .5], [0, .5]], 0, 0, 0, 20); p.mat('tecido', '#5a6a8a', .4); p.almofada(.34, .16, .32, 0, .55, 0, q=.9, rugas=.04); p.mat('tecido', '#c9b89a', .4); p.cortina(.16, .3, .12, .3, .17, 40, 2, .02, 8, 4)
@peca
def tapete_banho(p): p.mat('trico', '#c99a94', .2, 1.6); p.folha(.7, .45, 0, .014, 0, nx=8, ny=6, rx=-90, curva=lambda u, v: .006*np.sin(u*8)*np.sin(v*7))

# ================= quintal
@peca
def puxadinho(p):
    p.mat('madeira', '#7a6248', .6); [p.caixa(.09, 2.3 if z < 0 else 2.05, .09, x, 0, z, .01) for x in (-2.0, 2.0) for z in (-1.0, 1.0)]; [p.caixa(4.3, .1, .07, 0, y, z) for y, z in ((2.28, -1.0), (2.04, 1.0))]
    with p.em(0, 2.27, 0, 0, 6.5):
        x = np.linspace(-2.25, 2.25, 121); p.mat('metal', '#8a9088', .7); P = np.array([np.stack([x, .022*np.sin(x*2*math.pi/.09*.5), np.full_like(x, z)], 1) for z in np.linspace(1.3, -1.25, 6)]); p.malha(P, dupla=.004)
    p.mat('cimento', '#ffffff', 1.); p.caixa(4.4, .06, 2.2, 0, -.03, 0, .01, passo=.3); p.mat('liso', '#2a2622'); p.tubo([[-.1, 2.2, -.6], [-.1, 1.95, -.6]], .005, 4, 1); p.mat('liso', '#fff0c8', 1, brilho=1, grupo=15); p.bola(.035, -.1, 1.92, -.6, 10, 7)
    p.mat('liso', '#a82a20', 1.1); 
    with p.em(1.55, 0, .3, -15): p.caixa(.26, .32, .16, 0, .03, 0, .03, frente='p_gas'); p.tubo([[-.07, .34, 0], [-.05, .4, 0], [.05, .4, 0], [.07, .34, 0]], .014, 6, 3); p.mat('liso', '#222'); p.cil(.025, .05, .09, .34, 0)
@peca
def gerador(p):
    p.mat('metal', '#b5452a', 1.); [p.tubo([[s*.38, .04, -.24], [s*.38, .04, .24], [s*.38, .56, .22], [s*.38, .56, -.22], [s*.38, .04, -.24]], .016, 7, 3) for s in (-1, 1)]; [p.tubo([[-.38, y, z], [.38, y, z]], .016, 7, 1) for y, z in ((.04, -.24), (.04, .24), (.56, .22), (.56, -.22))]
    p.mat('metal', '#d8a62a', 1.2); p.caixa(.62, .16, .38, -.02, .42, 0, .05, passo=.3); p.mat('liso', '#222'); p.cil(.035, .03, -.02, .58, 0); p.mat('metal', '#3a3c42', 1.); p.caixa(.3, .28, .32, -.16, .1, 0, .03); [p.caixa(.31, .012, .33, -.16, .14+i*.035, 0, .003) for i in range(6)]; p.mat('metal', '#5a5d64', 1.2); p.cil(.14, .3, .05, .24, 0, 18, rz=-90); p.mat('metal', '#26272b'); p.caixa(.2, .24, .02, .22, .14, .2, .006); p.mat('liso', '#d8d2c4', 1.2); [p.cil(.02, .01, .18+i*.07, .22, .21, 10, rx=90) for i in range(2)]; p.mat('liso', '#c93a2a', 1.2); p.cil(.018, .012, .2, .32, .21, 10, rx=90); p.mat('metal', '#7a7c80', 1.); p.tubo([[-.3, .2, -.16], [-.4, .22, -.2], [-.44, .3, -.2]], .022, 8, 3); p.mat('liso', '#17171a'); p.cil(.085, .025, -.31, .24, 0, 16, rz=90); p.caixa(.02, .025, .09, -.35, .3, .06, .006); p.mat('liso', '#1a1a1c'); [p.bola(.03, a*.34, .02, b*.22, 8, 5) for a in (-1, 1) for b in (-1, 1)]
@peca
def quadro_luz(p): p.mat('metal', '#8f938e', .8); p.caixa(.5, .62, .12, 0, 0, 0, .012, frente='quadro_luz'); p.mat('metal', '#6a6e6a'); p.cil(.02, .9, .15, .6, -.02); p.mat('liso', '#1c1c1f'); p.tubo([[0, 0, .02], [.05, -.35, .02], [-.3, -.85, .4]], .012, 6, 5); p.tubo([[-.05, 0, .02], [.3, -.5, .1], [.75, -.95, .4]], .012, 6, 5)
@peca
def alavanca(p): p.mat('metal', '#3a3c42', 1.4); p.cil(.022, .03, 0, 0, 0, 10, rx=90); p.caixa(.026, .17, .016, 0, 0, .02, .006); p.mat('liso', '#c93a2a', 1.4); p.bola(.028, 0, .18, .025, 10, 7)
@peca
def tanque(p): p.mat('cimento', '#d8d2c4', .9); [p.caixa(.08, .55, .5, x, 0, 0) for x in (-.5, .5)]; p.caixa(1.2, .06, .58, 0, .52, 0); [p.caixa(1.2, .32, .05, 0, .56, z) for z in (-.265, .265)]; [p.caixa(.05, .32, .5, x, .56, 0) for x in (-.575, 0, .575)]; [p.caixa(.5, .012, .02, .3, .82-.02*i, .2-.05*i, .004, rx=-25) for i in range(6)]; p.mat('metal', '#b8a060', 1.6); p.tubo([[-.3, 1.05, -.28], [-.3, 1.05, -.18], [-.3, .99, -.16]], .013, 7, 3); p.mat('liso', '#3a7ac9'); p.torno([[0, 0], [.14, 0], [.18, .26], [.19, .26], [.17, .25], [.13, .015], [0, .015]], .2, 0, .4, 16)
@peca
def maquina_lavar(p): p.mat('metal', '#dcd8cc', 1.1); p.caixa(.58, .86, .58, 0, .04, 0, .025, passo=.3); p.caixa(.58, .1, .14, 0, .9, -.22, .02); p.mat('liso', '#3a3c42', 1.4); p.cil(.035, .02, .15, .95, -.15, 14, rx=90); p.mat('metal', '#c9c4b8', 1.3); p.caixa(.5, .015, .4, 0, .9, .06, .006); p.mat('papel'); p.caixa(.14, .2, .06, -.18, 1.0, -.22, .008, frente='p_sabao', ry=8); p.mat('tecido', '#4f5a7a', .4); p.pano(.24, .2, .12, .925, .1, (.03, .03, .0, .22), 10, 12, .01, .02)
@peca
def varal(p):
    p.mat('madeira', '#6a5a48', .5); [p.caixa(.09, 2.1, .09, s*2.8, 0, 0, .01, rz=-s*2) for s in (-1, 1)]; p.mat('liso', '#c9c4b4'); P = lambda t: [-2.8+5.6*t, 2.02-.22*math.sin(t*math.pi), 0]; p.tubo([P(t) for t in np.linspace(0, 1, 9)], .004, 4, 2)
    def penda(t0, w, h, cor, cam='tecido', esc=1.6):
        n, q = 14, 12; u, v = np.meshgrid(np.linspace(0, 1, n+1), np.linspace(0, 1, q+1)); X = -2.8+5.6*t0+w*u; tt = (X+2.8)/5.6; Y = 2.02-.22*np.sin(tt*math.pi)-.005-(1-v)*h; Z = .05*(1-v)*np.sin(u*8+t0*20)+.02*np.sin(u*19)*(1-v); p.mat(cam, cor, .3, esc, mexe=1.); o = len(p.partes); p.malha(np.stack([X, Y, Z], -1), np.stack([u*w, (1-v)*h], -1)/(MET[IDX[cam]]*esc), dupla=.004)
        for k in range(o, len(p.partes)): q0 = p.partes[k]; mx = np.tile((1-v).ravel(), 1)*.95; p.partes[k] = q0[:8]+(mx,)+q0[9:]
        p.mat('madeira', '#c9a878'); [p.caixa(.012, .06, .012, x, 2.0-.22*math.sin((x+2.8)/5.6*math.pi), 0, .002) for x in (-2.8+5.6*t0+.05, -2.8+5.6*t0+w-.05)]
    penda(.03, 1.5, 1.62, '#d8d4c8'); penda(.325, .4, .62, '#a8433a'); penda(.41, .5, .72, '#4f6f8a'); penda(.52, 1.4, 1.55, '#cfd6d8'); penda(.8, .3, .5, '#d9b26a'); penda(.87, .42, .9, '#5a6a4a')
@peca
def jabuticabeira(p):
    p.mat('casca', '#c9b8a8', .6); g = [[[0, 0, 0], [.05, .5, .04], [-.02, 1.1, 0]], [[-.02, 1.0, 0], [-.4, 1.7, .2], [-.7, 2.5, .3]], [[0, 1.05, 0], [.35, 1.7, -.2], [.6, 2.5, -.35]], [[0, 1.0, 0], [.1, 1.9, .4], [.1, 2.7, .6]], [[0, 1.1, 0], [-.1, 1.9, -.4], [-.2, 2.8, -.5]]]
    for i, q in enumerate(g): p.tubo(q, (lambda t: .17-t*.06) if i == 0 else (lambda t: .085-t*.05), 10, 5)
    p.mat('liso', '#1c1420', 1.8)
    for i in range(70): q = np.array(g[i % 5], float); t = p.r.uniform(.1, .9)*2; k = int(t); c = q[k]+(q[k+1]-q[k])*(t-k); a = p.r.uniform(0, 6.28); rr = (.15 if i % 5 == 0 else .06); p.bola(.018, c[0]+math.cos(a)*rr, c[1], c[2]+math.sin(a)*rr, 6, 4)
    copa(p, 1.25, 0, 3.1, 0, 44, (1.15, .75, 1.15))
@peca
def botijao(p): p.mat('metal', '#6f8a9a', .8); p.torno([[0, 0], [.16, 0], [.17, .03], [.18, .07], [.18, .36], [.15, .43], [.05, .46], [0, .46]], 0, 0, 0, 18); p.torno([[.1, .45], [.11, .56], [.1, .56], [.09, .45]], 0, 0, 0, 14); p.mat('metal', '#b8a060', 1.5); p.cil(.02, .08, 0, .46, 0); p.mat('liso', '#d8772a'); p.tubo([[0, .52, 0], [0, .6, -.1], [-.1, .7, -.24]], .008, 6, 4)
@peca
def entulho(p):
    p.mat('tijolo', '#ffffff', .5); [p.caixa(.2, .09, .1, p.r.uniform(-.8, .1), .0+.09*(i//7), p.r.uniform(-.2, .2), .006, ry=p.r.uniform(0, 180)) for i in range(16)]; p.mat('madeira', '#7a6a55', .5); [p.caixa(1.5, .03, .12, .1, .05+i*.09, .1-i*.08, .004, ry=6-i*5, rz=4+i*2) for i in range(4)]; p.mat('liso', '#17171a', .8); [p.torno([[.16, 0], [.28, 0], [.3, .04], [.3, .12], [.28, .16], [.16, .16], [.16, 0]], .55, i*.16, 0, 20) for i in range(3)]; p.mat('metal', '#8a5a3a', .5); p.torno([[0, 0], [.14, 0], [.17, .3], [.175, .3], [.16, .29], [0, .02]], .55, .48, 0, 14)
@peca
def bicicleta(p):
    p.mat('liso', '#1a1a1c', .7); [p.torno([[.3, -.02], [.325, -.015], [.33, 0], [.325, .015], [.3, .02], [.3, -.02]], x, .33, 0, 26, rx=90) for x in (-.5, .5)]; p.mat('metal', '#b8bcc0', 1.6); [[p.tubo([[x, .33, 0], [x+math.cos(a)*.3, .33+math.sin(a)*.3, 0]], .002, 3, 1) for a in np.linspace(0, 6.28, 13)] for x in (-.5, .5)]; p.mat('metal', '#3f7a6a', 1.3); L = {'e': (-.5, .33, 0), 'c': (-.08, .3, 0), 's': (-.2, .74, 0), 'g': (.32, .76, 0), 'f': (.5, .33, 0)}; [p.tubo([L[a], L[b]], .015, 7, 1) for a, b in ('ec', 'es', 'cs', 'sg', 'cg', 'gf')]; p.mat('metal', '#c9ccd0', 1.6); p.tubo([[.32, .76, 0], [.3, .88, 0]], .012, 6, 1); p.tubo([[.22, .9, -.24], [.3, .89, -.1], [.3, .89, .1], [.22, .9, .24]], .011, 6, 4); p.mat('liso', '#3a2418'); p.almofada(.25, .07, .15, -.23, .82, 0, q=.8, nx=8, ny=6, rugas=0)
@peca
def vasos(p):
    for i, z in enumerate((-.6, -.15, .35, .7)): p.mat('reboco', ['#b5673f', '#a85a3c', '#8a9088', '#b5673f'][i], .6); e = .8+.3*(i % 2); p.torno([[0, 0], [.1*e, 0], [.14*e, .2*e], [.155*e, .2*e], [.155*e, .24*e], [.13*e, .24*e], [.12*e, .21*e], [0, .21*e]], p.r.normal(0, .05), 0, z, 14); folhagem(p, 9, .1, .3, .21*e, .36*e, .14, x=0, z=z)
# ================= jardim e rua
@peca
def canteiro(p):
    p.mat('tijolo', '#fff', .5); [p.caixa(.2, .12, .09, x, .0, .42, .008, rx=0, rz=p.r.normal(18, 5)) for x in np.arange(-2.1, 2.15, .21)]; p.mat('grama', '#8a7a6a', .4); p.caixa(4.2, .08, .8, 0, 0, 0, .04, passo=.4)
    for i in range(16): x, z = p.r.uniform(-2, 2), p.r.uniform(-.28, .28); folhagem(p, 7, .1, .3, .06, p.r.uniform(.24, .5), .13, x=x, z=z); (i % 2 == 0) and [(p.mat('liso', ['#c94a5a', '#d9a23a', '#d8d0c0'][i % 3], .6, mexe=.3), p.bola(.035, x+p.r.normal(0, .1), p.r.uniform(.3, .46), z+p.r.normal(0, .06), 7, 5, (1, .6, 1))) for _ in range(4)]
@peca
def banco_jardim(p): p.mat('madeira', '#8a9a8a', .7); [p.caixa(1.4, .03, .09, 0, .44, -.16+i*.11, .008) for i in range(4)]; [p.caixa(1.4, .09, .025, 0, .56+i*.12, -.24-i*.02, .008, rx=-10) for i in range(3)]; p.mat('metal', '#26282c', .8); [p.tubo([[s*.6, 0, .2], [s*.6, .42, .18], [s*.6, .44, -.2], [s*.6, .88, -.3]], .018, 7, 3) or p.tubo([[s*.6, 0, -.24], [s*.6, .44, -.2]], .018, 7, 1) for s in (-1, 1)]
@peca
def anao(p): p.mat('liso', '#3a6a8a', .8); p.torno([[0, 0], [.1, 0], [.12, .1], [.09, .26], [.05, .3], [0, .3]], 0, 0, 0, 14); p.mat('liso', '#d9a888', .7); p.bola(.065, 0, .35, 0, 12, 8); p.bola(.018, 0, .35, .068, 8, 5); p.mat('liso', '#e9e4d8', .5); p.torno([[0, 0], [.03, .06], [.06, .13], [.02, .15], [0, .15]], 0, .2, .045, 10, sz=.6); p.mat('liso', '#b53a2a', .8); p.torno([[.075, 0], [.06, .05], [.02, .2], [0, .23]], 0, .37, -.01, 12, rx=-8); p.mat('liso', '#120d0a', 1.4); [p.bola(.008, s*.026, .375, .058, 6, 4) for s in (-1, 1)]; p.mat('madeira', PIN); p.tubo([[.13, 0, .03], [.13, .42, .03]], .008, 6, 1); p.mat('metal', '#8a8a8a'); p.caixa(.08, .06, .012, .13, .4, .03, .004)
def moitao(p, w, h, d, n): p.mat('casca'); [p.tubo([[x, 0, 0], [x+p.r.normal(0, .1), h*.5, p.r.normal(0, .08)]], .02, 5, 1) for x in np.linspace(-w*.35, w*.35, 5)]; [copa(p, h*.42, x, h*.52, p.r.normal(0, .05), n, (1, 1.1, d/h*1.05), tam=.62) for x in np.linspace(-w*.32, w*.32, 3)]
@peca
def arbusto(p): moitao(p, 1.5, 1.2, 1., 18)
@peca
def moita(p): moitao(p, 2.3, 1.25, 1.05, 22)
def roda(p, x, y, z, r=.3, w=.18):
    p.mat('liso', '#161618', .6); p.torno([[r*.6, -w/2], [r*.93, -w/2], [r, -w*.36], [r, w*.36], [r*.93, w/2], [r*.6, w/2]], x, y, z, 22, rx=90); p.mat('metal', '#a9adb0', 1.6); p.torno([[0, w*.3], [r*.3, w*.36], [r*.58, w*.3], [r*.62, w*.42], [r*.62, -w*.42], [r*.3, -w*.36], [0, -w*.3]][::-1], x, y, z, 18, rx=90)
def carro(p, cor, viatura=False, tipo=0):
    """sedã antigo; frente em +x"""
    x = lambda *a: a; C = cor; S = [(-1.95, .42, .62, .70), (-1.9, .32, .78, .76), (-1.5, .3, .88, .8), (-1.0, .3, .9, .82), (0, .28, .92, .84), (.8, .28, .9, .83), (1.4, .3, .84, .8), (1.85, .34, .74, .76), (1.97, .42, .62, .7)]; p.mat('metal', C, 1.5); n = 16
    def anel(X, y0, y1, w, q=.45): a = np.linspace(0, 2*math.pi, n*2+1); c, s = np.cos(a), np.sin(a); return np.stack([np.full_like(a, X), (y0+y1)/2+(y1-y0)/2*np.sign(s)*np.abs(s)**q, w*np.sign(c)*np.abs(c)**q], 1)
    L = [anel(-1.96, .5, .6, .6)]+[anel(*s) for s in S]+[anel(1.98, .5, .6, .6)]; p.malha(np.array(L)[:, ::-1]); 
    for k, sg in ((0, -1), (-1, 1)): q = L[k]; c = q.mean(0); f = np.stack([np.tile(c, (len(q), 1)), q]) if sg < 0 else np.stack([q, np.tile(c, (len(q), 1))]); p.malha(f[:, ::-1])
    T = [(-1.35, .86, .9, .66), (-.95, .86, 1.3, .62), (-.5, .86, 1.42, .6), (.2, .86, 1.42, .6), (.5, .86, 1.34, .61), (.98, .86, .9, .66)]; p.mat('liso', '#12161c', 2.); LT = [anel(X, y0, y1+.001, w, .4) for X, y0, y1, w in T]; p.malha(np.array(LT)[:, ::-1]); p.mat('metal', C, 1.5); TT = [(-.96, 1.3), (-.5, 1.43), (.2, 1.43), (.5, 1.345)]; u = np.linspace(-1, 1, 9); p.malha(np.array([np.stack([np.full(9, X), Y-.05*np.abs(u)**4+.004, u*.6], 1) for X, Y in TT])[:, ::-1], dupla=.03)
    for s in (-1, 1): [p.tubo([[a[0], a[1], s*a[2]], [b[0], b[1], s*b[2]]], .03, 6, 1) for a, b in (((-1.35, .9, .64), (-.96, 1.3, .58)), ((.98, .9, .64), (.5, 1.34, .57)), ((-.2, .9, .66), (-.2, 1.4, .585)))]; p.tubo([[-1.35, .9, s*.665], [1.0, .9, s*.665]], .02, 6, 1); p.mat('metal', '#c9ccd0', 1.8); p.caixa(.12, .02, .02, -.4, .76, s*.845, .005); p.caixa(.12, .02, .02, .5, .76, s*.845, .005); p.mat('metal', C, 1.5)
    p.mat('metal', '#b9bdc0', 1.7); p.caixa(.08, .1, 1.5, 1.98, .36, 0, .03); p.caixa(.08, .1, 1.5, -1.98, .36, 0, .03); p.mat('liso', '#1a1b1f'); p.caixa(.03, .16, .7, 1.965, .52, 0, .01); p.mat('metal', '#888c90', 1.4); [p.caixa(.035, .012, .68, 1.97, .54+i*.035, 0, .002) for i in range(4)]
    for s in (-1, 1): p.mat('liso', '#f2ead0', 1.9, brilho=1 if viatura or tipo == 9 else 0, grupo=8 if viatura or tipo == 9 else 0); p.cil(.09, .03, 1.95, .61, s*.55, 14, rz=-90); p.mat('liso', '#8a1a14', 1.8, brilho=.7 if viatura or tipo == 9 else 0, grupo=8 if viatura or tipo == 9 else 0); p.caixa(.03, .12, .2, -1.965, .56, s*.55, .01); [roda(p, X, .3, s*.68) for X in (-1.25, 1.25)]
    p.mat('liso', '#0c0c0e', .3); [p.caixa(.74, .3, 1.3, X, .22, 0, .1) for X in (-1.25, 1.25)]; p.folha(.36, .12, 2.025, .42, 0, 'placa_carro', ry=90); p.folha(.36, .12, -2.025, .42, 0, 'placa_carro', ry=-90)
@peca
def carro_parado(p): carro(p, '#ffffff')
@peca
def carro_anda(p): carro(p, '#ffffff', tipo=9)
@peca
def viatura(p):
    carro(p, '#dedad0', True); p.mat('metal', '#23406e', 1.4); [p.caixa(2.6, .1, .012, -.1, .56, s*.842, .003) for s in (-1, 1)]; [p.folha(1.3, .28, .1, .76, s*.852, 'ronda', ry=0 if s > 0 else 180) for s in (-1, 1)]; p.mat('metal', '#3a3c42'); p.caixa(.16, .04, 1.0, -.15, 1.43, 0, .01)
    p.mat('liso', '#1a1b1f'); p.cil(.06, .1, .45, 1.36, .5, 10); p.mat('liso', '#fff6d8', 1.8, brilho=1, grupo=8); p.cil(.075, .05, .5, 1.5, .5, 14, rz=-90)
@peca
def giroflex(p): p.mat('liso', '#d8281e', 1.6, brilho=1, grupo=2); p.caixa(.15, .1, .44, 0, 0, .24, .03); p.mat('liso', '#2a5ad8', 1.6, brilho=1, grupo=3); p.caixa(.15, .1, .44, 0, 0, -.24, .03)
@peca
def perua(p):
    p.mat('metal', '#d8d2c0', 1.3); p.caixa(4.2, .82, 1.72, 0, .32, 0, .16, passo=.4); p.mat('metal', '#6a8a7a', 1.3); p.caixa(4.0, .86, 1.62, -.05, 1.06, 0, .2, passo=.4); p.mat('liso', '#12161c', 2); [p.caixa(.62, .42, .02, -1.5+i*.78, 1.3, s*.805, .03) for i in range(4) for s in (-1, 1)]; p.caixa(.02, .46, 1.3, 1.95, 1.3, 0, .03); p.caixa(.02, .4, 1.1, -2.05, 1.32, 0, .03)
    for s in (-1, 1): p.mat('liso', '#e4dcc0', 1.7); p.cil(.11, .03, 2.09, .74, s*.6, 14, rz=-90); [roda(p, X, .32, s*.72, .32) for X in (-1.3, 1.3)]
    p.mat('metal', '#b9bdc0', 1.5); p.caixa(.08, .1, 1.7, 2.12, .4, 0, .03); p.caixa(.08, .1, 1.7, -2.12, .4, 0, .03); p.folha(.36, .12, 2.17, .5, 0, 'placa_carro', ry=90)
@peca
def cacamba(p):
    p.mat('metal', '#c98a2a', .6); w = np.array([[-1.0, 0], [1.0, 0], [1.3, 1.2], [-1.3, 1.2]]); [p.malha(np.array([np.stack([np.linspace(-1.0, 1.0, 7)*s, np.zeros(7), np.full(7, .68*s)], 1), np.stack([np.linspace(-1.3, 1.3, 7)*s, np.full(7, 1.2), np.full(7, .74*s)], 1)]), dupla=.03) for s in (1, -1)]; [p.malha(np.array([np.stack([np.full(5, 1.0*s), np.zeros(5), np.linspace(.68, -.68, 5)*s], 1), np.stack([np.full(5, 1.3*s), np.full(5, 1.2), np.linspace(.74, -.74, 5)*s], 1)]), dupla=.03) for s in (1, -1)]; p.tubo([[-1.3, 1.2, .74], [1.3, 1.2, .74], [1.3, 1.2, -.74], [-1.3, 1.2, -.74], [-1.3, 1.2, .74]], .035, 6, 1); [p.caixa(.07, 1.15, .05, x, .02, s*.73, .01, rx=s*2.5) for x in (-.6, 0, .6) for s in (-1, 1)]; p.mat('grama', '#9a8a7a'); p.almofada(2.3, .5, 1.3, 0, 1.0, 0, q=.4, rugas=.06); p.mat('madeira', '#8a7a62'); [p.caixa(1.4, .04, .12, p.r.uniform(-.4, .4), 1.15+i*.05, p.r.uniform(-.3, .3), .005, ry=p.r.uniform(-60, 60), rz=p.r.uniform(-15, 15)) for i in range(4)]; p.mat('liso', '#2a2c33', .5); p.almofada(.5, .4, .45, .7, 1.25, .1, q=.8, rugas=.03); p.folha(1.6, .7, 0, .6, .75, 'pixo', rx=2)
@peca
def banca(p):
    p.mat('metal', '#3a6a52', .8); p.caixa(2.5, 2.1, 1.5, 0, .08, 0, .02, passo=.4); p.caixa(2.9, .06, 1.9, 0, 2.18, .1, .02, rx=-3); p.mat('metal', '#2c5240'); [p.caixa(2.3, .02, .03, 0, .3+i*.12, .76, .004) for i in range(12)]; p.folha(2.4, .44, 0, 1.96, .775, 'banca'); [p.folha(.2, .27, -1.0+i*.25, .7+.32*(i % 2), .785, f'rev{i % 4}', rz=p.r.normal(0, 3)) for i in range(5)]; p.folha(.3, .4, .7, 1.0, .785, 'jornal', rz=-3); p.folha(1.2, .54, 0, 1.0, -.765, 'pixo', ry=180)
@peca
def ponto(p): p.mat('metal', '#4a5a6a', .8); [p.caixa(.08, 2.2, .08, s*1.2, 0, -.15) for s in (-1, 1)]; p.caixa(2.7, .07, 1.0, 0, 2.2, .1, .02, rx=-4); p.mat('cimento', '#fff'); p.caixa(2.2, .07, .4, 0, .44, 0, .02); [p.caixa(.12, .44, .34, s*.8, 0, 0) for s in (-1, 1)]; p.mat('metal', '#6a7a86', .9); p.caixa(2.36, 1.2, .03, 0, .75, -.17, .005); p.folha(.9, .6, -.5, 1.35, -.15, 'cartaz3'); p.folha(.35, .47, 1.25, 1.75, -.1, 'onibus'); p.folha(1.2, .54, .3, 1.2, -.19, 'pixo', ry=180)
@peca
def latoes(p): [(p.mat('metal', ['#6a7a72', '#7a6a5a', '#5a6a7a'][i], .7), p.torno([[0, 0], [.26, 0], [.27, .02], [.27, .28], [.285, .3], [.27, .32], [.27, .6], [.285, .62], [.27, .64], [.27, .88], [.285, .9], [.25, .9], [.24, .1], [0, .1]], x, 0, z, 18), p.mat('liso', '#1c1d22', .7), p.almofada(.5, .3, .48, x, .92, z, q=.9, rugas=.04)) for i, (x, z) in enumerate(((-.6, 0), (0, .06), (.6, -.03)))]; p.mat('liso', '#1c1d22', .7); p.almofada(.5, .42, .44, .25, .2, .42, q=.8, rugas=.04)
@peca
def poste(p):
    p.mat('cimento', '#d8d4ca', .7); p.torno([[0, 0], [.15, 0], [.09, 7.2], [0, 7.2]], 0, 0, 0, 10); p.mat('madeira', '#6a5a4a'); p.caixa(.1, .1, 1.9, 0, 6.7, 0, .01); p.caixa(.1, .1, 1.5, 0, 6.2, 0, .01); p.mat('liso', '#7a3a24', 1.4); [p.cil(.04, .12, 0, y, z, 8) for y, z in ((6.8, -.85), (6.8, -.3), (6.8, .3), (6.8, .85), (6.3, -.6), (6.3, .6))]; p.mat('metal', '#7a7e80'); p.tubo([[0, 5.8, 0], [0, 6.3, .7], [0, 6.35, 1.3]], .035, 7, 4); p.caixa(.2, .1, .45, 0, 6.3, 1.45, .04); p.mat('liso', '#2a2c30', 1.4); p.caixa(.14, .03, .32, 0, 6.28, 1.46, .02)
def arvore(p, h, R, s): p.mat('casca', '#b8a898', .5); p.tubo([[0, 0, 0], [.08*s, h*.3, .05], [-.05, h*.62, 0]], lambda t: .2-.08*t, 10, 5); G_ = [[.9, .95, .3], [-.8, 1.0, -.35], [.1, 1.12, -.8], [-.2, 1.05, .85]]; [p.tubo([[-.05, h*.58, 0], [x*R*.35, h*.78*y, z*R*.35], [x*R*.6, h*.9*y, z*R*.6]], lambda t: .1-.06*t, 8, 4) for x, y, z in G_]; [copa(p, R*.62, x*R*.55, h*.98*y, z*R*.55, 26, tam=.6) for x, y, z in G_]; copa(p, R*.7, 0, h*1.2, 0, 26, tam=.6)
@peca
def arvore0(p): arvore(p, 3.6, 1.7, 1)
@peca
def arvore1(p): arvore(p, 4.4, 1.5, -1)
# ================= coisas que se mexem
def folha_porta(p, w, cor, h=2.06, m='madeira'):
    """dobradiça na origem, porta para +x"""
    p.mat(m, cor, 1.); p.caixa(w, h, .035, w/2, .01, 0, .006, passo=.25, torto=0)
    for y, hh in ((.16, .72), (1.02, .88)):
        for z in (-1, 1): p.caixa(w-.24, hh, .012, w/2, y, z*.02, .008, torto=0, passo=.3)
    p.mat('metal', '#b8964a', 1.8)
    for z in (-1, 1): p.cil(.022, .012, w-.07, 1.0, z*.02, 12, rx=90*z); p.bola(.026, w-.07, 1.0, z*.062, 10, 7); p.tubo([[w-.07, 1.0, z*.02], [w-.07, 1.0, z*.06]], .009, 6, 1)
@peca
def porta_quarto(p): folha_porta(p, .85, '#6a7f92'); p.mat('papel'); p.folha(.25, .18, .42, 1.55, -.032, 'cachorro', ry=180, rz=3)
@peca
def porta_banheiro(p): folha_porta(p, .8, '#d8cdb8')
@peca
def porta_costura(p): folha_porta(p, .8, '#d8cdb8')
@peca
def porta_pais(p): folha_porta(p, .85, '#d8cdb8')
@peca
def porta_irma(p): folha_porta(p, .85, '#e3c0b8'); p.mat('papel'); p.folha(.28, .21, .42, 1.5, -.032, 'desenho', ry=180, rz=-4)
@peca
def porta_fundos(p): folha_porta(p, .85, '#5d7a70')
@peca
def porta_frente(p): folha_porta(p, .9, '#5a3424'); p.mat('metal', '#b8964a', 1.8); p.cil(.02, .02, .8, 1.2, .02, 10, rx=90)
@peca
def porta_portao(p):
    p.mat('metal', '#26302c', .9); [p.caixa(1.0, .035, .025, .5, y, 0, .004, torto=0) for y in (.08, 1.08, .6)]; [p.tubo([[x, .08, 0], [x, 1.25 if i % 2 else 1.18, 0]], .008, 6, 1) or p.torno([[.016, 0], [0, .05]], x, 1.25 if i % 2 else 1.18, 0, 6) for i, x in enumerate(np.linspace(.03, .97, 10))]
@peca
def ratoeira(p):
    p.mat('madeira', '#d8b078', .6); p.caixa(.09, .012, .17, 0, 0, 0, .003); p.mat('metal', '#c9ccd0', 2); p.tubo([[-.035, .014, 0], [-.035, .016, -.075], [.035, .016, -.075], [.035, .014, 0]], .0022, 5, 1); p.torno([[.006, -.03], [.006, .03]], 0, .017, 0, 8, rz=90); p.mat('liso', '#e8c04a', .6); p.caixa(.02, .012, .02, 0, .014, .045, .003, ry=20); p.mat('metal', '#b89a4a', 1.5); p.caixa(.03, .003, .03, 0, .013, .045, .001)
@peca
def ratoeira_fechada(p):
    p.mat('madeira', '#d8b078', .6); p.caixa(.09, .012, .17, 0, 0, 0, .003); p.mat('metal', '#c9ccd0', 2); p.tubo([[-.035, .014, 0], [-.035, .02, .06], [.035, .02, .06], [.035, .014, 0]], .0022, 5, 1); p.torno([[.006, -.03], [.006, .03]], 0, .017, 0, 8, rz=90)
@peca
def nota(p): p.mat('papel', '#7fae7a', .5); p.folha(.13, .06, 0, .006, 0, nx=5, ny=2, rx=-90, dupla=True, curva=lambda u, v: .007*np.sin(u*6)+.003*np.sin(v*5)); p.mat('papel', '#5a8a5a', .5); p.folha(.04, .035, 0, .017, 0, rx=-90); p.mat('metal', '#d8b04a', 1.9); p.cil(.011, .003, .07, 0, .03, 12); p.cil(.011, .003, .06, .003, .035, 12)
@peca
def celular(p): p.mat('liso', '#1a1b20', 1.8); p.caixa(.072, .009, .15, 0, 0, 0, .004, torto=0)
@peca
def celular_tela(p): p.mat('liso', '#ffffff'); p.folha(.064, .136, 0, .0096, 0, rx=-90, uvs=1)
@peca
def lanterna(p): p.mat('metal', '#c93a2a', 1.2); p.torno([[0, 0], [.02, 0], [.021, .1], [.034, .13], [.036, .16], [.03, .16], [.026, .14], [0, .135]], 0, 0, 0, 14); p.mat('liso', '#22242a'); p.caixa(.012, .03, .006, 0, .05, .021, .002)
@peca
def lanterna_luz(p): p.mat('liso', '#fff6e0', 1, brilho=1); p.torno([[.029, .152], [0, .154]], 0, 0, 0, 14)
@peca
def copo(p): p.mat('liso', '#b8d0d4', 2); p.torno([[0, 0], [.028, 0], [.036, .11], [.033, .11], [.026, .008], [0, .008]], 0, 0, 0, 14)
@peca
def agua(p): p.mat('liso', '#7aa8b8', 2); p.torno([[.027, .01], [.0335, 1], [0, 1]], 0, 0, 0, 14, vivo=2)
@peca
def tigela(p): p.mat('liso', '#d8a04a', 1.4); p.torno([[0, 0], [.04, 0], [.07, .05], [.075, .065], [.07, .065], [.035, .01], [0, .01]], 0, 0, 0, 18); p.mat('liso', '#e8c86a', 1.); [p.tubo([[math.cos(a)*r, .052, math.sin(a)*r], [math.cos(a+.7)*r*.7, .062, math.sin(a+.7)*r*.7], [math.cos(a+1.6)*r, .053, math.sin(a+1.6)*r]], .004, 5, 4) for a, r in [(i*.9, .025+.03*((i*.37) % 1)) for i in range(16)]]
@peca
def prato(p): p.mat('liso', '#efe9da', 1.6); p.torno([[0, 0], [.06, .002], [.1, .014], [.102, .018], [.06, .009], [0, .007]], 0, 0, 0, 20); p.mat('reboco', '#c98a4a', .5); p.almofada(.1, .045, .08, 0, .035, 0, q=.8, nx=10, ny=7, rugas=.002); p.mat('liso', '#f4efe0', 1.2); p.almofada(.11, .012, .09, .005, .058, .005, q=1., nx=10, ny=4, rugas=.004); p.mat('liso', '#e8a02a', 1.6); p.bola(.018, .01, .066, .01, 10, 6, (1, .6, 1))
@peca
def xicara(p): p.mat('liso', '#c96a4a', 1.5); p.torno([[0, 0], [.028, 0], [.036, .07], [.033, .07], [.026, .008], [0, .008]], 0, 0, 0, 14); p.tubo([[.034, .055, 0], [.058, .05, 0], [.055, .025, 0], [.03, .02, 0]], .005, 6, 4); p.mat('liso', '#2a1610', 1.8); p.torno([[.033, .06], [0, .06]], 0, 0, 0, 14)
@peca
def saco(p): p.mat('papel', '#f0e6d0', .6); p.torno([[0, 0], [.05, 0], [.06, .08], [.05, .15], [.055, .16], [.045, .15], [0, .1]], 0, 0, 0, 12, sz=.7, papel='p_pipoca', faixa=(1, 3)); p.mat('liso', '#f4ecd0', .5); [p.bola(.013, p.r.uniform(-.035, .035), .15+p.r.uniform(0, .02), p.r.uniform(-.02, .02), 6, 4) for _ in range(14)]
@peca
def pudim(p): p.mat('liso', '#efe9da', 1.6); p.torno([[0, 0], [.1, .004], [.12, .014], [.1, .01], [0, .008]], 0, 0, 0, 20); p.mat('liso', '#d99a3a', 1.8); p.torno([[.02, .01], [.08, .01], [.065, .06], [.045, .066], [.025, .06], [.02, .01]], 0, 0, 0, 20); p.mat('liso', '#6a2f12', 2); p.torno([[.066, .058], [.046, .069], [.024, .062]], 0, 0, 0, 20)
@peca
def panela(p): p.mat('metal', '#a9aeb2', 1.7); p.torno([[0, 0], [.09, 0], [.1, .09], [.103, .09], [.095, .085], [.085, .008], [0, .008]], 0, 0, 0, 18); p.mat('liso', '#1c1c20'); p.tubo([[.1, .075, 0], [.18, .085, 0], [.24, .085, 0]], .01, 7, 2); p.mat('liso', '#d8b86a', 1.); p.torno([[.09, .06], [0, .062]], 0, 0, 0, 18)
@peca
def frigideira(p): p.mat('metal', '#26272b', 1.4); p.torno([[0, 0], [.09, 0], [.115, .035], [.112, .035], [.086, .006], [0, .006]], 0, 0, 0, 18); p.tubo([[.11, .03, 0], [.2, .045, 0], [.27, .045, 0]], .01, 7, 2); p.mat('liso', '#f4efe0', 1.2); p.almofada(.1, .01, .09, 0, .012, 0, q=1., nx=10, ny=4, rugas=.003); p.mat('liso', '#e8a02a', 1.6); p.bola(.018, 0, .018, 0, 10, 6, (1, .6, 1))
@peca
def chaleira(p): p.mat('metal', '#4a7a8a', 1.6); p.torno([[0, 0], [.08, 0], [.095, .04], [.08, .1], [.04, .13], [.012, .135], [.014, .155], [0, .16]], 0, 0, 0, 18); p.tubo([[.08, .05, 0], [.12, .09, 0], [.14, .12, 0]], lambda t: .018-.008*t, 8, 4); p.mat('liso', '#1c1c20'); p.tubo([[-.06, .11, 0], [-.05, .19, 0], [.05, .19, 0], [.06, .11, 0]], .008, 7, 4)
@peca
def pato(p): p.mat('liso', '#e8c02a', 1.4); p.bola(.06, 0, .05, 0, 12, 8, (1, .85, 1.25)); p.bola(.036, 0, .13, .04, 12, 8); p.mat('liso', '#d8662a', 1.2); p.bola(.016, 0, .122, .078, 8, 5, (1.2, .5, 1)); p.mat('liso', '#111', 1.8); [p.bola(.005, s*.018, .142, .068, 6, 4) for s in (-1, 1)]
@peca
def carrinho(p): p.mat('liso', '#c93a2a', 1.5); p.caixa(.07, .03, .15, 0, .018, 0, .01); p.caixa(.06, .028, .07, 0, .046, -.01, .01); p.mat('liso', '#17171a', 1.); [p.cil(.017, .012, s*.03, .017, z, 10, rz=-90*s) for s in (-1, 1) for z in (-.045, .045)]
@peca
def colchao(p):
    p.mat('tecido', '#8a9ab0', .4); p.caixa(.82, .15, 1.9, 0, 0, 0, .06, passo=.3); travesseiro(p, 0, .2, -.75, .56, '#dfe4e2')
@peca
def cartao_bafo(p): p.mat('papel', '#e8d8a8', .6); p.caixa(.05, .003, .07, 0, 0, 0, .001, cima='rev3')
