"""Noite em Claro · estúdio de materiais. Pinta cada material como quem faz cenário de stop-motion:
tinta com marca de pincel, tecido com trama torta, azulejo assentado à mão. Tudo por conta, sem foto.
Saída: ../tex/cor.webp e ../tex/rel.webp (colunas de 512) + camadas.json"""
import numpy as np, json, os, math
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
N = 512; R = np.random.default_rng(7)
Y, X = np.mgrid[0:N, 0:N].astype(np.float32); U = X/N; V = Y/N
def ruido(b=2., corte=1, aniso=(1, 1), s=None):
    r = np.random.default_rng(s) if s is not None else R
    f = np.fft.fft2(r.standard_normal((N, N))); kx = np.fft.fftfreq(N)*N; ky = kx[:, None]; k = np.sqrt((kx[None]*aniso[0])**2+(ky*aniso[1])**2); k[0, 0] = 1
    a = np.where(k < corte, 0, k**(-b)); g = np.fft.ifft2(f*a).real; g -= g.mean(); return (g/(g.std()+1e-9)).astype(np.float32)
def st(a, b, x): t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
def rgb(h): h = h.lstrip('#'); return np.array([int(h[i:i+2], 16)/255 for i in (0, 2, 4)], np.float32)
def mist(a, b, t): t = np.asarray(t)[..., None]; return a*(1-t)+b*t
def cheio(c): return np.ones((N, N, 3), np.float32)*rgb(c)
def blur(a, s): return nd.gaussian_filter(a, s, mode='wrap')
CAM = []
def camada(nome, cor, alt, lustro, forca=2.2, metros=1., alfa=None):
    dx = (np.roll(alt, -1, 1)-np.roll(alt, 1, 1))*forca*8; dy = (np.roll(alt, -1, 0)-np.roll(alt, 1, 0))*forca*8
    n = np.stack([-dx, dy, np.ones_like(dx)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    oc = np.clip(1-(blur(alt, 5)-alt)*2.2, .55, 1.05)[..., None]; cor = np.clip(cor*oc, 0, 1)
    a = np.ones((N, N), np.float32) if alfa is None else alfa; L = np.ones((N, N), np.float32)*lustro
    CAM.append((nome, metros, np.dstack([cor, a]), np.dstack([n[..., 0]*.5+.5, n[..., 1]*.5+.5, np.clip(L, 0, 1), np.ones((N, N))])))
def pinceladas(n=700, comp=90, larg=9, ang=0, var=.5, s=3):
    im = Image.new('F', (N, N), 0); acc = np.zeros((N, N), np.float32); r = np.random.default_rng(s); d = Image.new('L', (N*3, N*3), 128); q = ImageDraw.Draw(d)
    for _ in range(n):
        x, y = r.uniform(0, N, 2); a = ang+r.normal(0, var); c = comp*r.uniform(.4, 1.3); w = int(max(1, larg*r.uniform(.4, 1.5))); v = int(128+r.normal(0, 40))
        for ox in (0, N, 2*N):
            for oy in (0, N, 2*N): q.line([x+ox-math.cos(a)*c/2, y+oy-math.sin(a)*c/2, x+ox+math.cos(a)*c/2, y+oy+math.sin(a)*c/2], fill=v, width=w)
    return blur((np.asarray(d.crop((N, N, 2*N, 2*N)), np.float32)-128)/40, .8)

# 0 reboco pintado: rolo de tinta (casca de laranja miúda) e ondas largas da desempenadeira
p = blur(pinceladas(260, 260, 60, .5, 1.5), 9); p /= p.std()+1e-6; m = ruido(1.9, 2); f = blur(ruido(.55, 40, s=12), .7); f /= f.std()+1e-6; man = st(.9, 2.4, ruido(2.2, 1, s=11))
camada('reboco', np.clip(.86+p*.008+m*.022+f*.006-man*.06, 0, 1)[..., None]*np.array([1, .985, .96]), .5+p*.05+f*.007+m*.05, .16+p*.015, .9, 1.6)
# 1 taco (parquet em espinha simples: damas)
def taco():
    c = np.zeros((N, N, 3), np.float32); h = np.zeros((N, N), np.float32); g = np.zeros((N, N), np.float32); q = 4; t = N//q; r = np.random.default_rng(5); veio = ruido(1.5, 3, (.12, 2.4)); veio2 = veio.T
    for i in range(q):
        for j in range(q):
            for k in range(5):
                a = t//5; rot = (i+j) % 2; ys = slice(i*t+k*a, i*t+(k+1)*a) if not rot else slice(i*t, (i+1)*t); xs = slice(j*t, (j+1)*t) if not rot else slice(j*t+k*a, j*t+(k+1)*a if k < 4 else (j+1)*t)
                if not rot and k == 4: ys = slice(i*t+k*a, (i+1)*t)
                b = rgb(['#8a5a34', '#7a4a2a', '#94643c', '#6d4226', '#875630'][r.integers(5)])*r.uniform(.86, 1.12); v = np.roll(veio if not rot else veio2, r.integers(200), r.integers(2))[ys, xs]
                c[ys, xs] = b*(1+v[..., None]*.1); h[ys, xs] = .5+r.normal(0, .035)+v*.02; g[ys, xs] = .55+r.normal(0, .07)
                w = h[ys, xs]; H, W = w.shape; e = np.minimum.reduce([np.arange(H)[:, None]*np.ones(W), (H-1-np.arange(H))[:, None]*np.ones(W), np.ones(H)[:, None]*np.arange(W), np.ones(H)[:, None]*(W-1-np.arange(W))]); k2 = st(0, 2.4, e); c[ys, xs] *= (.35+.65*k2)[..., None]; h[ys, xs] -= (1-k2)*.14; g[ys, xs] *= .4+.6*k2
    ris = st(1.6, 2.6, ruido(1.2, 6, (3, .25), s=9)); return c*(1-ris[..., None]*.12), h, np.clip(g-ris*.2+ruido(2, 2, s=4)*.06, .1, .9)
c, h, g = taco(); camada('taco', c, h, g, 1.8, 1.28)
# 2 ladrilho hidráulico: desenho de quatro folhas, duas cores gastas
def ladrilho():
    t = N//4; im = Image.new('RGB', (t*4, t*4), '#d9cfb6'); d = ImageDraw.Draw(im); W = t*4; A, B, C = '#8c3b2e', '#33534f', '#c99a4a'
    d.rectangle([0, 0, W, W], fill='#ddd2b8'); m = W/2
    for sx in (0, 1):
        for sy in (0, 1): cx, cy = sx*W, sy*W; d.ellipse([cx-W*.34, cy-W*.34, cx+W*.34, cy+W*.34], fill=B); d.ellipse([cx-W*.25, cy-W*.25, cx+W*.25, cy+W*.25], fill='#ddd2b8'); d.ellipse([cx-W*.17, cy-W*.17, cx+W*.17, cy+W*.17], fill=A)
    for a in range(4):
        th = a*math.pi/2; pts = [(0, 0), (.1, .13), (.3, .15), (.44, 0), (.3, -.15), (.1, -.13)]; d.polygon([(m+W*(x*math.cos(th)-y*math.sin(th)), m+W*(x*math.sin(th)+y*math.cos(th))) for x, y in pts], fill=A); pts = [(.12, 0), (.2, .06), (.32, 0), (.2, -.06)]; d.polygon([(m+W*(x*math.cos(th)-y*math.sin(th)), m+W*(x*math.sin(th)+y*math.cos(th))) for x, y in pts], fill=C)
        th += math.pi/4; d.polygon([(m+W*(x*math.cos(th)-y*math.sin(th)), m+W*(x*math.sin(th)+y*math.cos(th))) for x, y in [(0, 0), (.13, .07), (.28, 0), (.13, -.07)]], fill=B)
    d.ellipse([m-W*.07, m-W*.07, m+W*.07, m+W*.07], fill=C); im = im.filter(ImageFilter.GaussianBlur(1.4)).resize((t, t), Image.LANCZOS); a = np.asarray(im, np.float32)/255
    c = np.tile(a, (4, 4, 1)); r = np.random.default_rng(3); h = np.full((N, N), .5, np.float32); g = np.full((N, N), .5, np.float32)
    for i in range(4):
        for j in range(4):
            s = np.s_[i*t:(i+1)*t, j*t:(j+1)*t]; c[s] = np.clip(c[s]*r.uniform(.88, 1.08)+r.normal(0, .012, 3), 0, 1); h[s] += r.normal(0, .03); g[s] += r.normal(0, .06)
    e = np.minimum(np.minimum(X % t, t-1-X % t), np.minimum(Y % t, t-1-Y % t)); k = st(.5, 3, e+ruido(1.5, 8, s=2)*.4); c = mist(cheio('#7d7263'), c, k); gast = st(.4, 2.2, ruido(1.7, 2, s=8)); c = mist(c, cheio('#b9ad97'), gast*.35); return c*(1+ruido(1, 10, s=6)[..., None]*.02), h-(1-k)*.12, np.clip(g*k-gast*.25, .08, .8)
c, h, g = ladrilho(); camada('ladrilho', c, h, g, 1.6, .84)
# 3 azulejo liso (cor pelo vértice)
t = N//4; r = np.random.default_rng(12); e = np.minimum(np.minimum(X % t, t-1-X % t), np.minimum(Y % t, t-1-Y % t)); k = st(1.5, 5, e); v = np.kron(r.uniform(.93, 1.03, (4, 4)), np.ones((t, t))); inc = np.kron(r.normal(0, .0009, (4, 4)), np.ones((t, t)))*(X % t-t/2)+np.kron(r.normal(0, .0009, (4, 4)), np.ones((t, t)))*(Y % t-t/2)
camada('azulejo', mist(cheio('#8a857a'), np.ones((N, N, 3))*v[..., None]*.95*(1+ruido(2, 2, s=3)[..., None]*.012), k), .5+st(0, 9, e)*.12+inc+ruido(2.4, 2, s=1)*.012, .12+k*.8, 1.4, .6)
# 4 madeira pintada/veio ao longo de v
ve = ruido(1.35, 2, (2.6, .1), s=21); ve2 = ruido(1.1, 10, (3, .16), s=22); an = np.sin((U*9+ruido(2.4, 1, (1.2, .3), s=23)*.35)*math.pi*2)
camada('madeira', np.clip(.8+ve*.075+ve2*.035+an*.05, .2, 1)[..., None]*np.array([1, .96, .9]), .5+ve2*.05+an*.03, .34+ve*.04, 1.5, .7)
# 5 tecido
w = 8; a = np.sin(X/w*2*math.pi*2)*.5+.5; b = np.sin(Y/w*2*math.pi*2)*.5+.5; ch = ((np.floor(X/w*2)+np.floor(Y/w*2)) % 2); tr = ch*a+(1-ch)*b; am = ruido(2.1, 2, s=31); fi = ruido(1.2, 14, (.2, 2), s=32)+ruido(1.2, 14, (2, .2), s=33)
camada('tecido', np.clip(.82+(tr-.5)*.16+am*.035+fi*.02, 0, 1)[..., None]*np.ones(3), .5+(tr-.5)*.12+am*.05, .06, 1.8, .34)
# 6 tricô
def trico():
    h = np.zeros((N, N), np.float32); cw, cr = 32, 26; ny = round(N/cr); cr = N/ny
    for s in (-1, 1): cx = ((X/cw) % 1)*2-1; yy = (Y/cr+s*cx*.55*np.sign(cx*s) if False else Y/cr); 
    cx = (X/cw) % 1; l = np.where(cx < .5, cx*2, 2-cx*2); fase = (Y/cr-l*.9) % 1; h = np.exp(-((fase-.5)/.3)**2)*np.sqrt(np.clip(1-((np.abs(cx-.5)-.25)/.27)**2, 0, 1)); return h
h = trico(); fi = ruido(1, 20, s=41); camada('trico', np.clip(.55+h*.4+fi*.03, 0, 1)[..., None]*np.ones(3), h*.55+fi*.03, .04, 1.5, .26)
# 7 colcha de retalhos
def colcha():
    q = 6; t = N/q; r = np.random.default_rng(17); P = ['#a8433a', '#d9b26a', '#4f6f7a', '#e2d6bd', '#6d7d4f', '#8a4a63', '#c9794a', '#3e4a63', '#d9a3a0']; c = np.zeros((N, N, 3), np.float32); L = [r.integers(9) for _ in range(q*q)]
    for i in range(q):
        for j in range(q):
            y0, y1, x0, x1 = round(i*t), round((i+1)*t), round(j*t), round((j+1)*t); b = rgb(P[L[i*q+j]]); b2 = rgb(P[r.integers(9)]); xx, yy = X[y0:y1, x0:x1], Y[y0:y1, x0:x1]; k = r.integers(5); p = [np.zeros_like(xx), (np.sin(xx*.45) > .3)*1., ((np.sin(xx*.33)*np.sin(yy*.33)) > .45)*1., (np.sin((xx+yy)*.3) > .5)*1., ((np.sin(xx*.22) > .5) | (np.sin(yy*.22) > .5))*.6][k]; c[y0:y1, x0:x1] = b*(1-p[..., None]*.75)+b2*p[..., None]*.75
    e = np.minimum(np.minimum(X % t, t-X % t), np.minimum(Y % t, t-Y % t)); f = st(0, 26, e); pon = ((np.abs(e-7) < 1.3) & (np.sin((X+Y)*.7) > -.1)); c = mist(c, cheio('#efe6cf'), pon*.7); c *= (.72+.28*st(0, 8, e))[..., None]; return c*(1+(tr-.5)[..., None]*.1), f*.55+(tr-.5)*.05+ruido(2, 3, s=18)*.05
c, h = colcha(); camada('colcha', c, h, .06, .55, .95)
# 8 metal pintado e riscado
ri = st(1.7, 2.6, ruido(1.0, 8, (.25, 3), s=51))+st(1.9, 2.8, ruido(1.0, 8, (3, .3), s=52)); fe = st(1.5, 2.4, ruido(2.0, 3, s=53)); b = ruido(2.2, 2, s=54)
camada('metal', np.clip(np.ones((N, N, 3))*(.84+b[..., None]*.03)*(1-ri[..., None]*.14)*(1-fe[..., None]*.5)+fe[..., None]*rgb('#6b3d22')*.4, 0, 1), .5+b*.02-ri*.05+fe*.03, np.clip(.66-ri*.1-fe*.45, .05, 1), 1.2, .8)
# 9 liso (massa, plástico, louça): digitais de quem modelou
def digitais(n, s, forca=1.):
    r = np.random.default_rng(s); h = np.zeros((N, N), np.float32)
    for _ in range(n):
        cx, cy = r.uniform(0, N, 2); a = r.uniform(0, 3.14); w = r.uniform(26, 44); dx = (X-cx+N/2) % N-N/2; dy = (Y-cy+N/2) % N-N/2; u = dx*math.cos(a)+dy*math.sin(a); v = -dx*math.sin(a)+dy*math.cos(a); d = np.sqrt((u/w)**2+(v/w/1.5)**2); rr = np.sqrt(u*u+(v*.62+w*.25)**2); h += np.sin(rr*1.25+ruidoG*1.2)*st(1, .45, d)*forca
    return h
ruidoG = ruido(2.2, 2, s=60); b = ruido(2.3, 2, s=61); d = digitais(9, 62)
camada('liso', np.clip(.9+b*.018+d*.006, 0, 1)[..., None]*np.ones(3), .5+b*.03+d*.012, .62+b*.05-np.abs(d)*.04, 1.1, .5)
# 10 cimento
f = ruido(1.15, 6, s=71); m = ruido(2, 2, s=72); tri = st(.02, 0, np.abs(ruido(1.9, 2, s=73)))*st(.2, 1.2, ruido(2.2, 1, s=74))
camada('cimento', np.clip(np.ones((N, N, 3))*np.array([.62, .6, .565])*(1+m[..., None]*.07+f[..., None]*.05)*(1-tri[..., None]*.5), 0, 1), .5+f*.045+m*.03-tri*.14, .13-m*.05, 1.8, 1.7)
# 11 asfalto
pe = ruido(.55, 30, s=81); m = ruido(2.1, 2, s=82); rem = st(1, 1.4, ruido(2.6, 1, s=83)); tri = st(.03, 0, np.abs(ruido(1.8, 2, s=84)))*st(.3, 1.4, ruido(2.2, 1, s=85))
camada('asfalto', np.clip(np.ones((N, N, 3))*np.array([.27, .27, .285])*(1+pe[..., None]*.16+m[..., None]*.09)*(1-rem[..., None]*.25)*(1-tri[..., None]*.55), 0, 1), .5+pe*.07-tri*.2+rem*.04, np.clip(.24+m*.1+rem*.12, 0, .6), 1.6, 2.6)
# 12 calçada de placas
def placas(q, s, cor, junta, var=.1, arred=3., jl=3.):
    t = N/q; r = np.random.default_rng(s); v = r.uniform(1-var, 1+var, (q, q)); I = np.clip((Y/t).astype(int), 0, q-1); J = np.clip((X/t).astype(int), 0, q-1); e = np.minimum(np.minimum(X % t, t-X % t), np.minimum(Y % t, t-Y % t))+ruido(1.6, 6, s=s+1)*.9; k = st(jl*.3, jl+arred, e); return mist(cheio(junta), cheio(cor)*v[I, J][..., None], k), k, v[I, J]
c, k, v = placas(4, 91, '#8e887b', '#4b463d'); camada('calcada', c*(1+f[..., None]*.05+m[..., None]*.05), .4+k*.12+(v-1)*.3+f*.03, .15, 1.8, 2.)
# 13 grama/terra
g1 = ruido(.9, 14, (1.6, .5), s=101); g2 = ruido(1.8, 3, s=102); g3 = ruido(.9, 16, (.5, 1.5), s=103); k = st(-.6, .9, g2)
camada('grama', np.clip(mist(cheio('#5d4a34')*(1+g1[..., None]*.12), cheio('#4b6233')*(1+(g1+g3)[..., None]*.2), k), 0, 1), .5+(g1+g3)*.1*k+g2*.05, .06, 1.6, 1.5)
# 14 telha de barro
q = 5; t = N/q; I = (Y/t).astype(int); ox = 0; cx = ((X/(N/8)) % 1)*2-1; al = np.sqrt(np.clip(1-cx**2*.92, 0, 1)); yy = (Y/t) % 1; r = np.random.default_rng(111); v = r.uniform(.72, 1.15, (q, 8))[np.clip(I, 0, q-1), np.clip((X/(N/8)).astype(int), 0, 7)]; mu = st(.7, 2, ruido(1.8, 3, s=112))
camada('telha', np.clip(mist(cheio('#a3563a')*v[..., None]*(.5+.5*al[..., None])*(.62+.38*st(0, .16, yy))[..., None]*(1+f[..., None]*.05), cheio('#4a4a3a'), mu*.6), 0, 1), al*.6+(1-yy)*.12, .1, .9, 2.)
# 15 tijolo aparente mal assentado
ny, nx = 12, 6; ty, tx = N/ny, N/nx; I = (Y/ty).astype(int); X2 = (X+(I % 2)*tx/2) % N; J = (X2/tx).astype(int); e = np.minimum(np.minimum(X2 % tx, tx-X2 % tx), np.minimum(Y % ty, ty-Y % ty))+ruido(1.4, 8, s=121)*1.1; k = st(1.5, 5, e); r = np.random.default_rng(122); v = r.uniform(.72, 1.15, (ny, nx))[np.clip(I, 0, ny-1), np.clip(J, 0, nx-1)]
camada('tijolo', np.clip(mist(cheio('#a59a86')*(1+f[..., None]*.07), cheio('#9a4f34')*v[..., None]*(1+f[..., None]*.09), k), 0, 1), .35+k*.16+f*.05, .06, 1.9, 1.4)
# 16 folhagem (com recorte)
def folhas(n=230, s=131, comp=(34, 58), fina=.34, cores=('#3f5a2c', '#54703a', '#2f4724', '#6a8446')):
    S = 2; im = Image.new('RGBA', (N*S, N*S), (0, 0, 0, 0)); d = ImageDraw.Draw(im); r = np.random.default_rng(s)
    for i in range(n):
        x, y = r.uniform(0, N*S, 2); a = r.uniform(0, 6.28); L = r.uniform(*comp)*S; w = L*fina*r.uniform(.7, 1.2); c = rgb(cores[r.integers(len(cores))])*r.uniform(.55, 1.15)*(.55+.45*i/n); c = tuple(int(min(1, v)*255) for v in c)+(255,)
        pts = []; q = 9
        for k in range(q+1): t = k/q; pts.append((t, math.sin(t**.8*math.pi)*.5))
        P = [(p[0], p[1]) for p in pts]+[(p[0], -p[1]) for p in pts[::-1]]
        for ox in (-N*S, 0, N*S):
            for oy in (-N*S, 0, N*S):
                if not (-L < x+ox < N*S+L and -L < y+oy < N*S+L): continue
                T = lambda u, v: (x+ox+math.cos(a)*u*L-math.sin(a)*v*w*1., y+oy+math.sin(a)*u*L+math.cos(a)*v*w*1.); d.polygon([T(*p) for p in P], fill=c); d.line([T(0, 0), T(.95, 0)], fill=tuple(int(v*1.25) if v*1.25 < 255 else 255 for v in c[:3])+(255,), width=S)
    a = np.asarray(im.resize((N, N), Image.LANCZOS), np.float32)/255; al = a[..., 3]; c = a[..., :3]/np.maximum(al, .05)[..., None]; fundo = nd.gaussian_filter(c*al[..., None], (6, 6, 0), mode='wrap')/np.maximum(nd.gaussian_filter(al, 6, mode='wrap'), .02)[..., None]; return np.where(al[..., None] > .5, c, fundo), al
c, a = folhas(); camada('folhas', np.clip(c, 0, 1), blur(c.mean(-1), 1)*.8, .22, 1.2, .8, a)
# 17 casca
ca = ruido(1.35, 3, (1.8, .3), s=141); f2 = ruido(1, 12, (1.6, .5), s=142); camada('casca', np.clip(cheio('#6a5744')*(1+ca[..., None]*.2+f2[..., None]*.08), 0, 1), .5+ca*.13+f2*.05, .05, 2., .9)
# 18 pele (massa com digitais e poros)
b = ruido(2.2, 2, s=151); po = ruido(.7, 40, s=152); d = digitais(14, 153); man = ruido(1.9, 4, s=154)
camada('pele', np.clip(np.ones((N, N, 3))*(.93+b*.018+d*.008)[..., None]+man[..., None]*np.array([.012, -.012, -.014]), 0, 1), .5+d*.022+po*.02+b*.03, .3+b*.04, 1.5, .3)
# 19 cabelo de lã/linha
a1 = ruido(.95, 8, (3.4, .07), s=161); a2 = ruido(1.4, 3, (2, .1), s=162); camada('cabelo', np.clip(.72+a1*.1+a2*.1, .15, 1)[..., None]*np.ones(3), .5+a1*.12+a2*.08, .32+a2*.08, 1.6, .28)
# 20 papel/papelão
b = ruido(1.7, 3, s=171); f = ruido(.9, 20, s=172); camada('papel', np.clip(np.ones((N, N, 3))*(.9+b*.02+f*.015)[..., None], 0, 1), .5+b*.03+f*.03, .06, 1.1, .5)
# 21 tapete persa de sala (uma peça só: u,v de 0 a 1)
def persa():
    S = 2; W = N*S; im = Image.new('RGB', (W, W), '#5e1f22'); d = ImageDraw.Draw(im); q = lambda k, c: d.rectangle([W*k, W*k, W*(1-k), W*(1-k)], fill=c)
    q(.0, '#d9c79c'); q(.018, '#2f3a4a'); q(.035, '#5e1f22'); q(.05, '#c9a45c'); q(.058, '#2f3a4a'); q(.14, '#c9a45c'); q(.148, '#6e2528')
    for i in range(22):
        t = .1; u = .1+i/21*.8
        for (x, y) in ((u, t), (u, 1-t), (t, u), (1-t, u)): r = .022; d.polygon([(W*(x-r), W*y), (W*x, W*(y-r)), (W*(x+r), W*y), (W*x, W*(y+r))], fill=['#c9a45c', '#9a3b30', '#d9c79c'][i % 3]); d.ellipse([W*(x-.007), W*(y-.007), W*(x+.007), W*(y+.007)], fill='#2f3a4a')
    r = np.random.default_rng(4)
    for i in range(9):
        for j in range(9):
            x, y = .2+i*.075, .2+j*.075; d.line([W*(x-.02), W*y, W*(x+.02), W*y], fill='#c08a4a', width=4); d.line([W*x, W*(y-.02), W*x, W*(y+.02)], fill='#c08a4a', width=4); d.ellipse([W*(x-.008), W*(y-.008), W*(x+.008), W*(y+.008)], fill=['#d9c79c', '#4a6a72'][(i+j) % 2])
    for k, c in ((.25, '#c9a45c'), (.236, '#2f3a4a'), (.19, '#c9a45c'), (.18, '#8a2f2c'), (.1, '#d9c79c'), (.085, '#2f3a4a'), (.03, '#c9a45c')):
        P = [(W*(.5+k*(1+.12*math.cos(a*8))*math.cos(a)), W*(.5+k*1.0*(1+.12*math.cos(a*8))*math.sin(a))) for a in np.linspace(0, 6.283, 97)]; d.polygon(P, fill=c)
    return np.asarray(im.resize((N, N), Image.LANCZOS), np.float32)/255
c = persa(); fio = ruido(.8, 20, (.4, 2.5), s=181); des = ruido(2, 2, s=182); camada('persa', np.clip(c*(1+fio[..., None]*.07+des[..., None]*.05), 0, 1), .5+fio*.08+blur(c.mean(-1), 1)*.08, .04, 1.5, 1)
# 22 crochê redondo de barbante (peça única)
def croche():
    dx, dy = X-N/2, Y-N/2; r = np.sqrt(dx*dx+dy*dy)/(N/2); a = np.arctan2(dy, dx); an = np.floor(r*15); fr = (r*15) % 1; n = np.maximum(6, np.round(an*6.3)); p = np.sin(a*n+an)*.5+.5; h = np.sin(fr*math.pi)*(.55+.45*p); P = [rgb(x) for x in ('#e6d9ba', '#e6d9ba', '#c96f5a', '#e6d9ba', '#7a9a92', '#e6d9ba', '#e6d9ba', '#d9a45c')]; c = np.stack(P)[(an.astype(int)) % 8]; al = st(1.0, .985, r+.02*np.cos(a*28)); return c*(.5+.5*h)[..., None], h*.6, al
c, h, a = croche(); camada('croche', c, h, .04, 1.4, 1, a)
# 23 papel de parede de florzinha
def florzinha():
    S = 2; W = N*S; im = Image.new('RGB', (W, W), '#e3c3bd'); d = ImageDraw.Draw(im); r = np.random.default_rng(19)
    for i in range(8): d.rectangle([W*i/8, 0, W*i/8+W/16, W], fill='#dcb8b2')
    for i in range(4):
        for j in range(4):
            x, y = (i+.5*(j % 2)+.25)*W/4, (j+.5)*W/4; d.line([x, y, x+8, y+60], fill='#7d8f6a', width=6); d.ellipse([x+4, y+34, x+34, y+48], fill='#7d8f6a')
            for ox in (0, -W, W):
                for k in range(5): a = k*1.2566+i; R_ = 17; d.ellipse([ox+x+math.cos(a)*18-R_, y+math.sin(a)*18-R_, ox+x+math.cos(a)*18+R_, y+math.sin(a)*18+R_], fill=['#f2ead9', '#c46f73'][(i+j) % 2])
                d.ellipse([ox+x-9, y-9, ox+x+9, y+9], fill='#d9a94a')
    return np.asarray(im.filter(ImageFilter.GaussianBlur(1)).resize((N, N), Image.LANCZOS), np.float32)/255
c = florzinha(); em = ruido(2, 2, s=191); camada('florzinha', np.clip(c*(1+em[..., None]*.03+pinceladas(500, 70, 8, 1.57, .3, 8)[..., None]*.012), 0, 1), .5+em*.03, .08, 1., 1.1)
# 24 renda (recorte)
def renda():
    t = N/8; u, v = (X/t) % 1-.5, (Y/t) % 1-.5; r = np.sqrt(u*u+v*v); a = np.arctan2(v, u); fl = np.abs(np.cos(a*3))*.34; al = ((r < fl) & (r > .06)) | (np.abs(r-.42) < .05) | (np.abs(u) < .035) & (r > .36) | (np.abs(v) < .035) & (r > .36) | (np.maximum(np.abs(u), np.abs(v)) > .465); return st(.25, .6, blur(al.astype(np.float32), .9))
a = renda(); camada('renda', np.clip(cheio('#efe8d8')*(.9+(tr-.5)[..., None]*.15), 0, 1), a*.4, .05, 1.2, .6, a)
# 25 vime
t = 32; ch = ((X//t+Y//t) % 2); a = np.abs(np.sin(X/t*math.pi)); b = np.abs(np.sin(Y/t*math.pi)); h = np.where(ch, a**.6, b**.6); camada('vime', np.clip(cheio('#b08a55')*(.45+.6*h)[..., None]*(1+ruido(1, 6, s=201)[..., None]*.07), 0, 1), h*.5, .22, 1.3, .4)
# 26 chapisco
h = ruido(.85, 14, s=211); m = ruido(2, 2, s=212); esc = st(.6, 2.2, ruido(1.7, 1, (2.2, .3), s=213)); camada('chapisco', np.clip(np.ones((N, N, 3))*(.8+h*.05+m*.04-esc*.2)[..., None]*np.array([1, .975, .93]), 0, 1), .5+h*.13, .04, 1.8, 1.8)

os.makedirs('../tex', exist_ok=True)
cor = np.concatenate([c for _, _, c, _ in CAM], 0); rel = np.concatenate([r for _, _, _, r in CAM], 0)
def q8(a): return (np.clip(a, 0, 1)*255+.5).astype(np.uint8)
C = q8(cor); Image.fromarray(C[..., :3]).save('../tex/cor.webp', quality=82, method=6); Image.fromarray(q8(rel)[..., :3]).save('../tex/rel.webp', quality=66, method=6)
Image.fromarray(np.dstack([C[..., 3]]*1)[..., 0]).resize((N//2, len(CAM)*N//2)).save('/tmp/alfa.png')
rec = [i for i, c in enumerate(CAM) if c[2][..., 3].min() < .5]; Image.fromarray(np.concatenate([C[i*N:(i+1)*N, :, 3] for i in rec], 0)).save('../tex/recorte.webp', quality=80)
json.dump(dict(n=len(CAM), nomes=[c[0] for c in CAM], metros=[c[1] for c in CAM], recorte=rec, media=[[float(v) for v in (c[2][..., :3]**2.2).mean((0, 1))] for c in CAM]), open('camadas.json', 'w'))
W = 6; fo = Image.new('RGB', (W*256, math.ceil(len(CAM)/W)*256*2))
for i, (n, m, c, r) in enumerate(CAM):
    a = q8(c); fo.paste(Image.fromarray(a[..., :3]).resize((256, 256)), (i % W*256, i//W*512)); fo.paste(Image.fromarray(q8(r)[..., :3]).resize((256, 256)), (i % W*256, i//W*512+256))
fo.save('/tmp/tex.png'); print(len(CAM), [os.path.getsize('../tex/'+f)//1024 for f in ('cor.webp', 'rel.webp', 'recorte.webp')])
