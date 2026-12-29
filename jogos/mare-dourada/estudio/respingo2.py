"""Refaz os leques (0-5) e os pedaços de água branca (6-9) do atlas: gotas finas em jatos, com véu, sem parecer estrela."""
import numpy as np; from PIL import Image; from scipy.ndimage import gaussian_filter
A=np.asarray(Image.open('../tex/respingo.webp').convert('RGB')).astype(float)/255; T=A.shape[0]//4; r=np.random.default_rng(11); S=2
yy,xx=np.mgrid[0:T*S,0:T*S]; xx=(xx/(T*S)-.5)*2; yy=-(yy/(T*S)-.5)*2
def gota(C,x,y,rad,al,ang,am):
    px=int((x/2+.5)*T*S); py=int((-y/2+.5)*T*S); q=int(max(rad*al,rad)*T*S/2)+3
    a,b,c,d=max(py-q,0),min(py+q,T*S),max(px-q,0),min(px+q,T*S)
    if a>=b or c>=d: return
    X=xx[a:b,c:d]-x; Y=yy[a:b,c:d]-y; u=X*np.cos(ang)+Y*np.sin(ang); v=-X*np.sin(ang)+Y*np.cos(ang); e=np.sqrt((u/(rad*al))**2+(v/rad)**2); C[a:b,c:d]=np.maximum(C[a:b,c:d],am*np.clip((1.15-e)*3,0,1))
for k in range(10):
    C=np.zeros((T*S,T*S)); fan=k<6
    if fan:
        jatos=[(r.uniform(-1.05,1.05),r.uniform(.5,1.)) for _ in range(9)]
        for i in range(950):
            j=jatos[r.integers(len(jatos))]; th=j[0]+r.normal(0,.16); v=j[1]*r.uniform(.05,1)**.7*.95; x=np.sin(th)*v*.8+r.normal(0,.02); y=np.cos(th)*v*1.05-.45-.12*v*v+r.normal(0,.02); 
            if abs(x)>.93 or abs(y)>.93: continue
            gota(C,x,y,min(.006/r.uniform(.12,1)**.75,.03)*(1.15-.6*v),r.uniform(1,2.4),np.pi/2-th,r.uniform(.45,1))
        veu=gaussian_filter(C,14*S)*1.5+gaussian_filter(C,5*S)*.55; R=np.clip(np.maximum(C*.9,veu),0,1)
    else:
        n=sum(gaussian_filter(r.normal(size=C.shape),s*S,mode='wrap')*s*w for s,w in ((22,1.),(11,.8),(5,.6),(2.2,.42))); n/=n.std(); rr=np.sqrt(xx**2+yy**2); m=n*.42+1.25-rr*2.6; C=1/(1+np.exp(-m*6)); C=C*(.72+.28*np.clip(gaussian_filter(r.normal(size=C.shape),1.6*S)*9+.5,0,1))
        for i in range(260): th=r.uniform(0,6.28); v=.35+abs(r.normal(0,.22)); gota(C,np.cos(th)*v,np.sin(th)*v,r.uniform(.004,.013),r.uniform(1,1.8),th,r.uniform(.3,.9)*(1-v*.6)) if v<.92 else None
        R=np.clip(C,0,1)
    b=np.clip((.97-np.maximum(abs(xx),abs(yy)))*14,0,1); R*=b; h=gaussian_filter(R,3*S); G=np.clip(.55+(h-np.roll(h,int(5*S),0))*4.2+(yy*.15),0,1)
    f=lambda Z:Z.reshape(T,S,T,S).mean((1,3)); i,j=divmod(k,4); A[i*T:(i+1)*T,j*T:(j+1)*T,0]=f(R); A[i*T:(i+1)*T,j*T:(j+1)*T,1]=f(G)
Image.fromarray((A*255+.5).astype('uint8')).save('../tex/respingo.webp',quality=90,method=6)
Image.fromarray((A[...,0]*255).astype('uint8')).resize((700,700)).save('/home/claude/t/resp.jpg')
