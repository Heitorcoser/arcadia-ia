"""Último Sinal · papelão, tinta, taco, massinha: tudo pintado por conta. python3 texturas.py -> ../tex/materiais.webp e dedo.webp"""
import numpy as np, os
from PIL import Image, ImageDraw, ImageFilter
N=512; D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../tex'); g=np.random.default_rng(12)
fx=np.fft.fftfreq(N)*N; FX,FY=np.meshgrid(fx,fx)
def ru(b=1.6,sx=1,sy=1,lo=1,hi=256):
    k=np.sqrt((FX*sx)**2+(FY*sy)**2); a=np.where((k>=lo)&(k<=hi),1/np.maximum(k,1)**b,0); r=np.fft.ifft2(np.fft.fft2(g.standard_normal((N,N)))*a).real; r-=r.mean(); return r/r.std()
def rgb(v,c=(1,1,1)): return np.clip(np.stack([v*c[i] for i in range(3)],-1),0,1)
def fibras(n,l,op,esc=(60,45,30)):
    im=Image.new('RGBA',(N*2,N*2),(0,0,0,0)); d=ImageDraw.Draw(im)
    for _ in range(n):
        x,y=g.random(2)*N*2; a=g.normal(0,.6); L=l*g.uniform(.4,1.4); c=esc if g.random()<.5 else (255,240,215); p=[(x+np.cos(a+t*g.normal(0,.5))*L*t*2,y+np.sin(a+t*g.normal(0,.5))*L*t*2) for t in (0,.33,.66,1)]
        for ox in (-2*N,0,2*N):
            for oy in (-2*N,0,2*N): d.line([(q[0]+ox,q[1]+oy) for q in p],fill=c+(int(op*g.uniform(.3,1)),),width=2)
    return im.resize((N,N),Image.LANCZOS)
def sobre(v,im):
    b=Image.fromarray((np.clip(v,0,1)*255).astype('uint8')).convert('RGBA'); b.alpha_composite(im); return np.asarray(b.convert('RGB'))/255.
Y,X=np.mgrid[0:N,0:N]/N
L=[]
# 0 papelão
v=.9+.03*ru(1.1)+.016*ru(.2,1,1,60)+.018*np.sin(Y*np.pi*2*84+.6*ru(1.5,1,1,1,6)); L.append(sobre(rgb(v),fibras(900,16,90)))
# 1 tinta guache em pinceladas largas
v=.95+.017*ru(1.2,.12,1,2)+.011*ru(.5,.05,1,20)+.018*ru(2,1,1,1,8); v-=.03*np.clip(ru(.6,.08,1,14)-1.6,0,1); L.append(rgb(v))
# 2 corte do papelão ondulado
t=Y*N/164; w=np.abs(((t-.5)*2)-np.sin(X*np.pi*2*16)*.72); v=.5+.05*ru(.8)+.42*np.exp(-(w/.16)**2); v=np.maximum(v,np.where((np.abs(t-.045)<.05)|(np.abs(t-.955)<.05)|(np.abs(t-.5)<.03),.95,0)); v=np.where(t>1.01,.88+.03*ru(1),v); L.append(rgb(np.clip(v,.3,1)))
# 3 ladrilho hidráulico pintado à mão
S=4; im=Image.new('RGB',(N*S,N*S),(200,90,62)); d=ImageDraw.Draw(im); q=N*S//4; tre=lambda: g.normal(0,3)
for i in range(4):
    for j in range(4):
        x,y=i*q,j*q; par=(i+j)%2; f,m,k=((198,86,58),(238,214,170),(150,56,42)) if par else ((236,214,172),(198,86,58),(64,134,118)); f=tuple(int(c*g.uniform(.95,1.03)) for c in f); d.rectangle([x,y,x+q,y+q],fill=f)
        for (cx,cy) in ((0,0),(1,0),(0,1),(1,1)):
            r=q*.27; X0,Y0=x+cx*q+tre(),y+cy*q+tre(); a0={(0,0):0,(1,0):90,(1,1):180,(0,1):270}[(cx,cy)]; d.pieslice([X0-r,Y0-r,X0+r,Y0+r],a0,a0+90,fill=m); r*=.55; d.pieslice([X0-r,Y0-r,X0+r,Y0+r],a0,a0+90,fill=k)
        c=(x+q/2+tre(),y+q/2+tre())
        for a in range(4):
            an=a*np.pi/2+g.normal(0,.03); p=[(c[0]+np.cos(an+b)*q*rr,c[1]+np.sin(an+b)*q*rr) for b,rr in ((0,.05),(.42,.2),(.25,.3),(0,.36),(-.25,.3),(-.42,.2))]; d.polygon(p,fill=m)
        r=q*.055; d.ellipse([c[0]-r,c[1]-r,c[0]+r,c[1]+r],fill=k)
for i in range(4):
    for w_,cc in ((9,(120,70,50)),):
        d.line([(i*q+tre(),0),(i*q+tre(),N*S)],fill=cc,width=w_); d.line([(0,i*q+tre()),(N*S,i*q+tre())],fill=cc,width=w_)
a=np.asarray(im.resize((N,N),Image.LANCZOS))/255.; L.append(np.clip(a*(1+.05*ru(1.2,.4,1)[...,None]+.02*ru(.3)[...,None]),0,1))
# 4 taco desenhado
v=np.zeros((N,N)); c=N//4; n=5
for i in range(4):
    for j in range(4):
        for k in range(n):
            t=g.uniform(.76,.97); a0,a1=int(k*c/n),int((k+1)*c/n)
            if (i+j)%2: v[j*c+a0:j*c+a1,i*c:(i+1)*c]=t; v[j*c+a1-1:j*c+a1,i*c:(i+1)*c]=.55
            else: v[j*c:(j+1)*c,i*c+a0:i*c+a1]=t; v[j*c:(j+1)*c,i*c+a1-1:i*c+a1]=.55
        v[j*c:j*c+1,i*c:(i+1)*c]=.55; v[j*c:(j+1)*c,i*c:i*c+1]=.55
h,w=ru(1.1,.1,1,4),ru(1.1,1,.1,4); mk=((X*4).astype(int)+(Y*4).astype(int))%2; v=np.asarray(Image.fromarray((v*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.6)))/255.; v=v*(1+.045*np.where(mk,h,w)+.02*ru(1.6)); L.append(rgb(v,(1,.985,.96)))
# 5 palito de madeira (veio na vertical)
v=.88+.045*ru(1.1,1,.05,3)+.03*np.sin((X*22+.8*ru(1.8,1,.12,1,8))*np.pi*2)+.02*ru(.4,1,.1,30); L.append(rgb(v,(1,.985,.95)))
# 6 crepom
v=.86+.09*ru(.9,.9,.12,8,120)+.03*ru(.6); L.append(rgb(v))
# 7 feltro
v=.86+.05*ru(.4,1,1,20)+.03*ru(1.2); L.append(sobre(rgb(v),fibras(2600,9,60,(70,70,70))))
# 8 sulfite
v=.96+.012*ru(.7)+.01*ru(1.8); L.append(rgb(v))
# 9 terra batida de serragem
v=.87+.05*ru(.7,1,1,8)+.05*ru(1.7,1,1,1,10); s=g.random((N,N)); v=np.where(s<.012,v*.7,np.where(s>.99,v*1.18,v)); v=np.asarray(Image.fromarray((np.clip(v,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.7)))/255.; L.append(rgb(v,(1,.98,.94)))
# 10 papel alumínio amassado
p=g.random((70,2)); z=g.normal(0,1,(70,2)); dm=np.full((N,N),9.); vv=np.zeros((N,N))
for (a,b),(zx,zy) in zip(p,z):
    dx=(X-a+.5)%1-.5; dy=(Y-b+.5)%1-.5; q=np.hypot(dx,dy); m=q<dm; dm=np.where(m,q,dm); vv=np.where(m,zx*dx*7+zy*dy*7,vv)
v=.84+.12*np.tanh(vv)+.02*ru(1); L.append(rgb(v,(.98,.99,1)))
# 11 EVA
v=.94+.012*ru(.1,1,1,60)+.02*ru(1.8,1,1,1,8); s=g.random((N,N)); v=np.where(s<.004,v*.86,v); L.append(rgb(v))
# 12 massinha com marca de dedo
v=.9+.03*ru(1.9,1,1,1,20)
for _ in range(26):
    a,b,an,r,f=g.random(),g.random(),g.random()*6.28,g.uniform(.06,.1),g.uniform(75,95); dx=(X-a+.5)%1-.5; dy=(Y-b+.5)%1-.5; u=dx*np.cos(an)+dy*np.sin(an); w_=-dx*np.sin(an)+dy*np.cos(an); q=np.hypot(u/.72,w_); m=np.clip(1-(q/r)**4,0,1); v=v+m*(.055*np.sin(np.hypot(u*1.25,w_+.02)*2*np.pi*f+1.2*np.sin(np.arctan2(w_,u)))-.02)
v+=.012*ru(.5,1,1,30); L.append(rgb(v))
os.makedirs(D,exist_ok=True); Image.fromarray((np.concatenate(L,0)*255).astype('uint8')).save(D+'/materiais.webp',quality=84,method=6); Image.fromarray((L[12]*255).astype('uint8')).resize((384,384),Image.LANCZOS).save(D+'/dedo.webp',quality=84); 
Image.fromarray((np.concatenate([np.concatenate(L[i:i+5]+[np.zeros((N,N,3))]*(5-len(L[i:i+5])),1) for i in (0,5,10)],0)*255).astype('uint8')).resize((1500,900)).save('/home/claude/t/mat.png'); print([round(float(l.mean()),2) for l in L])
