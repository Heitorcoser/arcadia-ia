"""FNIF · texturas pintadas por conta: casca, chão de mata, tábua, chapa, folhas. Tudo repete sem emenda."""
import numpy as np, math, os
from PIL import Image, ImageDraw, ImageFilter
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter, map_coordinates
S = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../tex/'); rg = np.random.default_rng(87)
def ru(n, fx, fy, exp=1.7, s=None):
    "ruído sem emenda; fx, fy = quantas ondas cabem na folha"
    r = np.random.default_rng(s if s is not None else rg.integers(1<<30)); k = np.fft.fftfreq(n)*n; KX, KY = np.meshgrid(k, k); R = np.sqrt((KX/fx)**2+(KY/fy)**2)
    A = np.exp(-((R-1).clip(0))*0)/(1+R**2)**exp; A[0,0] = 0; z = np.fft.ifft2(np.fft.fft2(r.standard_normal((n,n)))*A).real; return (z-z.mean())/z.std()
def celulas(n, q, ax=1, ay=1, s=0):
    r = np.random.default_rng(s); P = r.random((q,2)); Y, X = np.mgrid[0:n,0:n]/n; P2 = np.concatenate([P+np.array([i,j]) for i in (-1,0,1) for j in (-1,0,1)]); T = cKDTree(P2*[ax,ay]); d, i = T.query(np.stack([X*ax,Y*ay], -1).reshape(-1,2), k=2); return d.reshape(n,n,2), (i[:,0]%q).reshape(n,n)
def torce(a, dx, dy): n = a.shape[0]; Y, X = np.mgrid[0:n,0:n].astype(float); return map_coordinates(a, [(Y+dy)%n,(X+dx)%n], order=1, mode='wrap')
def norm(a): return (a-a.min())/(a.max()-a.min()+1e-9)
def sst(a, b, x): t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
def mix(a, b, k): return a*(1-k[...,None])+np.array(b)*k[...,None]
def salva(nome, rgb, q=86): Image.fromarray((np.clip(rgb,0,1)*255+rg.random(rgb.shape)-.5).clip(0,255).astype('u1')).save(S+nome+'.webp', quality=q, method=6)
def normal(nome, h, forca, q=88):
    gx = (np.roll(h,-1,1)-np.roll(h,1,1))*forca; gy = (np.roll(h,-1,0)-np.roll(h,1,0))*forca; l = np.sqrt(gx**2+gy**2+1); salva(nome+'_n', np.stack([-gx/l,gy/l,1/l],-1)*.5+.5, q)

def casca():
    n = 512; dx = ru(n,3,3)*7; d, i = celulas(n, 150, 1, .55, 3); fenda = sst(.0,.028, torce(d[...,1]-d[...,0], dx, ru(n,4,4)*9)); placa = torce(np.random.default_rng(5).random(150)[i], dx, dx*0)
    fino = ru(n,40,9,1.2); h = fenda*(.62+.3*placa)+.07*fino+.05*ru(n,8,30,1.3)
    c = np.array([.2,.165,.135])*(.55+.8*norm(h))[...,None]; c = mix(c, [.31,.27,.235], sst(.5,1.,placa)*fenda*.6); liq = sst(.75,1.5, ru(n,5,5,1.5)+.35*ru(n,40,40,1)); c = mix(c, [.38,.42,.34], liq*fenda*.75); mus = sst(.9,1.8, ru(n,4,3,1.6)); c = mix(c, [.13,.17,.06], mus*.8)
    c *= (.35+.65*fenda)[...,None]*(1+.1*fino)[...,None]; salva('casca', c); normal('casca', gaussian_filter(h,.7,mode='wrap'), 7)
def chao():
    n = 1024; base = np.array([.105,.078,.052])*(1+.3*ru(n,20,20,1.2)*.5)[...,None]; H = Image.new('F',(n,n),0); im = Image.fromarray((np.clip(base,0,1)*255).astype('u1')); r = np.random.default_rng(9); D = ImageDraw.Draw(im); DH = ImageDraw.Draw(H)
    cores = [(92,62,34),(74,46,26),(112,82,46),(58,40,26),(84,72,40),(120,96,62),(48,42,24),(64,30,18)]
    for k in range(5200): # folhas e grimpas (o galhinho seco da araucária)
        x, y = r.random(2)*n; a = r.random()*6.28; prof = k/5200; lum = (.42+.6*prof)*r.uniform(.75,1.15)
        if r.random() < .3:
            L = r.uniform(18,60); c = tuple(int(v*lum*.95) for v in cores[r.integers(3)]); pts = [(x+math.cos(a+t*.35)*L*t, y+math.sin(a+t*.35)*L*t) for t in np.linspace(0,1,6)]
            for ox in (-n,0,n):
                for oy in (-n,0,n):
                    if -70 < x+ox < n+70 and -70 < y+oy < n+70:
                        q = [(p[0]+ox,p[1]+oy) for p in pts]; D.line(q, fill=c, width=3); DH.line(q, fill=prof+.35, width=3)
                        for t in range(1,6):
                            for s in (-1,1): e = (q[t][0]+math.cos(a+s*.9)*7,q[t][1]+math.sin(a+s*.9)*7); D.line([q[t],e], fill=tuple(int(v*.8) for v in c), width=1); DH.line([q[t],e], fill=prof+.2, width=1)
        else:
            L = r.uniform(7,17); w = L*r.uniform(.25,.42); c = tuple(int(v*lum) for v in cores[r.integers(len(cores))]); ca, sa = math.cos(a), math.sin(a); P = [(-L,0),(-L*.4,-w),(L*.4,-w*.8),(L,0),(L*.4,w*.8),(-L*.4,w)]
            for ox in (-n,0,n):
                for oy in (-n,0,n):
                    if -20 < x+ox < n+20 and -20 < y+oy < n+20:
                        q = [(x+ox+px*ca-py*sa, y+oy+px*sa+py*ca) for px,py in P]; D.polygon(q, fill=c); DH.polygon(q, fill=prof+.12); D.line([q[0],q[3]], fill=tuple(int(v*.62) for v in c), width=1)
    c = np.asarray(im)/255.; h = gaussian_filter(np.asarray(H), .8, mode='wrap'); so = np.clip(1-(gaussian_filter(h,5,mode='wrap')-h)*2.2, .35, 1.15); c = c*so[...,None]; mus = sst(.5,1.5,ru(n,4,4,1.6)+.3*ru(n,50,50,1)); c = mix(c, [.075,.095,.032], mus*.72); ter = sst(.7,1.6,ru(n,3,3,1.7)); c = mix(c, [.095,.066,.043], ter*.8)*(1+.12*ru(n,120,120,.8))[...,None]
    salva('chao', c, 84); normal('chao', gaussian_filter(h+.05*ru(n,60,60,1),.8,mode='wrap'), 3, 72)
def tabua():
    n = 1024; T = 6; c = np.zeros((n,n,3)); H = np.zeros((n,n)); w = n//T; Y, X = np.mgrid[0:n,0:n]; r = np.random.default_rng(4)
    veio = ru(n,3,.9,1.3,11); fib = ru(n,150,3,1.1,12); man = ru(n,6,3,1.6,13)
    for t in range(T):
        x0 = t*w; q = (X>=x0)&(X<x0+w if t<T-1 else X<n); u = (X-x0)/w; o = r.random()*50; nos = r.random((2,2)); f = veio*1.4+u*r.uniform(5,9)+o
        for k in nos: dd = np.hypot((u-k[0])*1.0,((Y/n-k[1]+.5)%1-.5)*6); f = f+1.6*np.exp(-dd*dd*60)
        anel = .5+.5*np.sin(f*5.5); tom = r.uniform(.78,1.14); cc = np.array([.36,.235,.135])*tom*(.72+.3*anel+.1*fib+.1*man)[...,None]
        for k in nos: dd = np.hypot((u-k[0])*1.0,((Y/n-k[1]+.5)%1-.5)*6); cc = mix(cc, [.1,.055,.03], np.exp(-dd*dd*700)*.9)
        b = np.minimum(u,1-u); g = sst(.0,.022,b); emenda = np.abs(((Y/n-r.random()+.5)%1)-.5); g2 = sst(.0,.0025,emenda); cc = cc*(.12+.88*g*g2)[...,None]; c[q] = cc[q]; H[q] = (g*g2*.7+.05*anel+.05*fib+.06*r.random())[q]
        for s in (.14,.86):
            for m in (.012,-.012): yy = (Y/n-r.random()*0-(0)+.5); 
    suj = sst(.4,1.7,ru(n,4,4,1.7)); c *= (1-.45*suj)[...,None]; salva('tabua', c, 84); normal('tabua', H, 3.2, 84)
def chapa():
    n = 512; fer = sst(.15,1.05,ru(n,5,7,1.35)+.45*ru(n,30,30,1)+.35*ru(n,24,2,1.3)); g = ru(n,40,40,1); c = np.array([.33,.355,.34])*(1+.05*g+.09*ru(n,4,4,1.6))[...,None]; f = np.stack([.27+.07*g,.115+.035*g,.05+.012*g],-1); c = c*(1-fer[...,None])+f*fer[...,None]; esc = sst(1.1,1.9,ru(n,22,1.5,1.3)); c *= (1-.4*esc)[...,None]; salva('chapa', c); normal('chapa', -.3*fer+.1*g*fer+.02*ru(n,90,90,.9), 3.2)
def detalhe():
    "R casca · G pelo/pena · B pano/pele — só relevo claro-escuro, usado nos bichos"
    n = 512; d,_ = celulas(n,90,1,.45,21); a = sst(0,.05,torce(d[...,1]-d[...,0],ru(n,4,4)*9,ru(n,4,4)*9))*.75+.12*ru(n,45,9,1.1)
    p = np.maximum(np.maximum(ru(n,95,7,1.2),torce(ru(n,80,6,1.2),ru(n,3,3)*14,0)),ru(n,60,5,1.2)*.9); d2,_ = celulas(n,2600,1,1,22); e = .6*sst(0,.012,d2[...,1]-d2[...,0])+.25*ru(n,30,30,1.2)*.4
    f = lambda z: np.clip((z-np.percentile(z,1))/(np.percentile(z,99)-np.percentile(z,1)),0,1); salva('detalhe', np.stack([f(a),f(p),f(e)],-1), 90)

# ---------- folhas (recorte) ----------
def folha(nome, w, h, desenha, ss=3, q=88):
    im = Image.new('RGBA',(w*ss,h*ss),(0,0,0,0)); desenha(ImageDraw.Draw(im), w*ss, h*ss, ss); im = im.resize((w,h), Image.LANCZOS); a = np.asarray(im).astype(float); al = a[...,3:]/255.
    rgb = a[...,:3]*1.; m = al[...,0] > .02; pre = np.where(al>.0, rgb, 0) # espalha a cor para fora do recorte
    num = pre*al; den = al.copy(); 
    for s in (2,6,20): num = num+gaussian_filter(pre*al,(s,s,0))*.02; den = den+gaussian_filter(al,(s,s,0))*.02
    cor = num/(den+1e-6); o = np.concatenate([cor,a[...,3:]],-1).clip(0,255).astype('u1'); Image.fromarray(o,'RGBA').save(S+nome+'.webp', quality=q, method=6, exact=True)
def tint(r, c, k=.25): v = 1+r.uniform(-k,k); return tuple(int(min(255,max(0,x*v*(1+r.uniform(-.06,.06))))) for x in c)
def ramo(D, W, H, s): # tufo de grimpa visto de lado: leque de galhinhos cheios de agulha
    r = np.random.default_rng(31)
    for camada in range(3):
        esc = [.42,.7,1.][camada]
        for k in range(15):
            a = math.radians(r.uniform(-8,188)); L = W*r.uniform(.36,.5)*(1. if math.sin(a) > .1 else .85)*(1.45 if math.sin(a) > .75 else 1.); x, y = W*.5+r.uniform(-.03,.03)*W, H*.8; n = 26; px, py = x, y; ang = a
            for i in range(n):
                ang += (math.pi/2-ang)*.018+r.uniform(-.03,.03); nx, ny = px+math.cos(ang)*L/n, py-math.sin(ang)*L/n*.92; D.line([(px,py),(nx,ny)], fill=tint(r,(int(58*esc),int(44*esc),int(30*esc)))+(255,), width=int(2.2*s)); px, py = nx, ny
                if i > 5:
                    for q in (-1,1):
                        for z in range(2):
                            b = ang+q*r.uniform(.55,1.15); l = W*.034*(1.15-i/n*.55)*r.uniform(.8,1.2); cor = tint(r,(int(74*esc),int(96*esc),int(56*esc)) if r.random() < .93 else (int(120*esc),int(84*esc),int(44*esc))); D.line([(px,py),(px+math.cos(b)*l,py-math.sin(b)*l)], fill=cor+(255,), width=int(1.5*s))
def samambaia(D, W, H, s):
    r = np.random.default_rng(12); x, y, ang = W*.5, H*.985, math.pi/2+.05; n = 44
    for i in range(n):
        t = i/n; ang -= .001+.007*t; nx, ny = x+math.cos(ang)*H*.021, y-math.sin(ang)*H*.021; D.line([(x,y),(nx,ny)], fill=(74,62,34,255), width=int((3-2*t)*s)); x, y = nx, ny
        if i < 4: continue
        L = W*.43*math.sin(math.pi*min(1,(t+.12)*.9))**.75*(1-t*.55)
        for q in (-1,1):
            b = ang+q*(1.25-.35*t); m = 15; bx, by = x, y; c0 = tint(r,(62,92,38),.2)
            for j in range(m):
                u = j/m; b -= q*.018; cx, cy = bx+math.cos(b)*L/m, by-math.sin(b)*L/m; l = H*.021*(1-u)**.7*(1.1-t*.4); 
                for z in (-1,1): e = b+z*1.2; D.polygon([(bx,by),(bx+math.cos(e)*l+math.cos(b)*l*.35,by-math.sin(e)*l-math.sin(b)*l*.35),(cx,cy)], fill=tint(r,c0,.14)+(255,))
                bx, by = cx, cy
def capim(D, W, H, s):
    r = np.random.default_rng(13)
    for k in range(120):
        x = W*r.uniform(.12,.88); y = H; L = H*r.uniform(.35,.97)*(1-abs(x/W-.5)*.8); inc = (x/W-.5)*1.1+r.uniform(-.35,.35); n = 12; pts = []; w0 = s*r.uniform(1.6,3.4); c = tint(r,(86,92,42) if r.random() < .7 else (124,104,60),.25); e = .5+.5*k/120; c = tuple(int(v*e) for v in c)
        for i in range(n+1): t = i/n; pts.append((x+inc*L*.55*t*t,y-L*(t-.18*abs(inc)*t*t),w0*(1-t)**.8))
        D.polygon([(a-b2,b) for a,b,b2 in pts]+[(a+b2,b) for a,b,b2 in pts[::-1]], fill=c+(255,))
def arbusto(D, W, H, s):
    r = np.random.default_rng(14)
    for k in range(26):
        x, y = W*.5+r.uniform(-.05,.05)*W, H; a = math.pi/2+r.uniform(-.95,.95); n = 13; L = H*r.uniform(.55,.95); e = .4+.6*k/26
        for i in range(n):
            a += r.uniform(-.14,.14); nx, ny = x+math.cos(a)*L/n, y-math.sin(a)*L/n; D.line([(x,y),(nx,ny)], fill=(int(66*e),int(50*e),int(34*e),255), width=int(s*(2.4-1.6*i/n))); x, y = nx, ny
            if i > 3:
                for z in range(3): b = a+r.uniform(-1.7,1.7); l = W*r.uniform(.03,.055); wd = l*.34; ca, sa = math.cos(b), -math.sin(b); c = tuple(int(v*e) for v in tint(r,(58,80,36),.3)); q = [(0,0),(.35,-1),(.7,-.75),(1,0),(.7,.75),(.35,1)]; P = [(x+u*l*ca-v*wd*sa,y+u*l*sa+v*wd*ca) for u,v in q]; D.polygon(P, fill=c+(255,)); D.line([P[0],P[3]], fill=tuple(int(v*1.35) for v in c)+(255,), width=max(1,int(.6*s)))
def seco(D, W, H, s): # galhada seca
    r = np.random.default_rng(15)
    def g(x,y,a,L,w,p):
        n = 7
        for i in range(n):
            a += r.uniform(-.22,.22); nx, ny = x+math.cos(a)*L/n, y-math.sin(a)*L/n; e = r.uniform(.8,1.1); D.line([(x,y),(nx,ny)], fill=(int(92*e),int(78*e),int(64*e),255), width=max(1,int(w*(1-.5*i/n)))); x, y = nx, ny
            if p and r.random() < .6: g(x,y,a+r.choice([-1,1])*r.uniform(.5,1.1),L*r.uniform(.35,.6),w*.55,p-1)
    for k in range(5): g(W*.5+r.uniform(-.04,.04)*W,H,math.pi/2+r.uniform(-.7,.7),H*.85,5*s,3)
def mariposa(D, W, H, s): # asa direita inteira, com olho falso
    r = np.random.default_rng(16); cx, cy = W*.06, H*.5
    def asa(P, base, sm):
        n = 80; pts = []
        for i in range(n):
            t = i/(n-1)*(len(P)-1); k = min(int(t),len(P)-2); f = t-k; p0,p1,p2,p3 = P[max(k-1,0)],P[k],P[k+1],P[min(k+2,len(P)-1)]; pts.append(tuple(.5*((2*p1[z])+(-p0[z]+p2[z])*f+(2*p0[z]-5*p1[z]+4*p2[z]-p3[z])*f*f+(-p0[z]+3*p1[z]-3*p2[z]+p3[z])*f**3) for z in (0,1)))
        pts = [(cx+(a+.006*math.sin(i*2.1))*W*.92, cy+b*H) for i,(a,b) in enumerate(pts)]
        for q in np.linspace(1,.08,26):
            faixa = [(112,92,66),(70,52,36),(140,120,88),(92,70,48)][int(q*11)%4]; e = sm*(.75+.35*q); D.polygon([(cx+(a-cx)*q,cy+(b-cy)*q) for a,b in pts], fill=tuple(int(v*e) for v in faixa)+(255,))
        for i in range(0,n,7): D.line([(cx,cy),pts[i]], fill=(52,38,27,255), width=max(1,int(.8*s)))
    asa([(0,.02),(.35,.12),(.62,.3),(.55,.43),(.3,.44),(.08,.3),(0,.05)], 0, .8); asa([(0,-.02),(.25,-.26),(.7,-.44),(.97,-.4),(.85,-.18),(.68,.1),(.3,.1),(0,.03)], 0, 1.)
    for (x,y,R) in ((.6,-.16,.085),(.4,.24,.07)):
        X, Y = cx+x*W*.92, cy+y*H
        for q,c in ((1,(38,26,18)),(.8,(168,140,84)),(.62,(24,16,14)),(.25,(206,198,176))): D.ellipse([X-R*H*q,Y-R*H*q,X+R*H*q,Y+R*H*q], fill=c+(255,))
def lua():
    n = 512; Y, X = np.mgrid[-1:1:n*1j,-1:1:n*1j]; R = np.hypot(X,Y); m = gaussian_filter(ru(n,3,3,1.5),2); c = .82+.1*ru(n,9,9,1.3)*.4-.26*sst(.25,1.2,m+.6*np.exp(-((X+.3)**2+(Y+.25)**2)*4)); r = np.random.default_rng(6)
    for k in range(90): x,y = r.uniform(-1,1,2); s = r.uniform(.012,.075)*(1 if k<60 else .4); d = np.hypot(X-x,Y-y)/s; c += .09*np.exp(-((d-1)*3.5)**2)-.05*np.exp(-d**4)
    c *= .72+.28*np.sqrt(np.clip(1-R**2,0,1)); a = 1-sst(.965,.99,R); im = np.stack([c*1.0,c*.965,c*.88,a],-1); Image.fromarray((im.clip(0,1)*255).astype('u1'),'RGBA').save(S+'lua.webp', quality=88)
def fumaca():
    n = 256; Y, X = np.mgrid[-1:1:n*1j,-1:1:n*1j]; R = np.hypot(X,Y); f = np.clip(.55+.32*ru(n,3,3,1.6,55)+.12*ru(n,12,12,1.3,56),0,1)*(1-sst(.25,.98,R+.12*ru(n,3,3,1.6,57)))**1.3; Image.fromarray((np.stack([f]*3,-1).clip(0,1)*255).astype('u1')).save(S+'fumaca.webp', quality=88)

if __name__ == '__main__':
    import sys
    F = dict(casca=casca, chao=chao, tabua=tabua, chapa=chapa, detalhe=detalhe, ramo=lambda: folha('ramo',512,512,ramo), samambaia=lambda: folha('samambaia',256,512,samambaia), capim=lambda: folha('capim',512,256,capim), arbusto=lambda: folha('arbusto',512,512,arbusto), seco=lambda: folha('seco',512,512,seco), mariposa=lambda: folha('mariposa',256,256,mariposa,4), lua=lua, fumaca=fumaca)
    for k in (sys.argv[1:] or F): F[k]()
