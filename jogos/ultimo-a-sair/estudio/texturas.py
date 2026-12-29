"""Último a Sair · materiais. Aproveita 15 materiais do Noite em Claro e pinta os do shopping:
porcelanato, cerâmica antiga, granito, carpete, forro, grade de enrolar, papelão e prateleiras de mercadoria inventada."""
import numpy as np, json, math, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy import ndimage as nd
AQ=os.path.dirname(os.path.abspath(__file__)); NO=AQ+'/../../noite-em-claro/'
N=512; R=np.random.default_rng(11); Y,X=np.mgrid[0:N,0:N].astype(np.float32)
def ruido(b=2.,corte=1,an=(1,1),s=None):
    r=np.random.default_rng(s) if s is not None else R; f=np.fft.fft2(r.standard_normal((N,N))); kx=np.fft.fftfreq(N)*N; k=np.sqrt((kx[None]*an[0])**2+(kx[:,None]*an[1])**2); k[0,0]=1
    g=np.fft.ifft2(f*np.where(k<corte,0,k**(-b))).real; g-=g.mean(); return (g/(g.std()+1e-9)).astype(np.float32)
def st(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def rgb(h): h=h.lstrip('#'); return np.array([int(h[i:i+2],16)/255 for i in(0,2,4)],np.float32)
def mist(a,b,t): t=np.asarray(t)[...,None]; return a*(1-t)+b*t
def cheio(c): return np.ones((N,N,3),np.float32)*rgb(c)
blur=lambda a,s: nd.gaussian_filter(a,s,mode='wrap')
CAM=[]
def camada(nome,cor,alt,lustro,forca=2.,metros=1.,alfa=None):
    dx=(np.roll(alt,-1,1)-np.roll(alt,1,1))*forca*8; dy=(np.roll(alt,-1,0)-np.roll(alt,1,0))*forca*8; n=np.stack([-dx,dy,np.ones_like(dx)],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True)
    oc=np.clip(1-(blur(alt,5)-alt)*2.,.55,1.05)[...,None]; L=np.ones((N,N),np.float32)*lustro
    CAM.append((nome,metros,np.clip(cor*oc,0,1),np.dstack([n[...,0]*.5+.5,n[...,1]*.5+.5,np.clip(L,0,1)]),alfa))
def grade(n,j=1.6,s=1): # peças quadradas: distância da borda, sorteio por peça
    t=N//n; e=np.minimum(np.minimum(X%t,t-1-X%t),np.minimum(Y%t,t-1-Y%t)); r=np.random.default_rng(s); p=np.kron(r.random((n,n)),np.ones((t,t)))[:N,:N]; q=np.kron(r.random((n,n)),np.ones((t,t)))[:N,:N]; return st(j*.35,j,e),p,q,e
# ---- aproveitados
C=np.asarray(Image.open(NO+'tex/cor.webp').convert('RGB'),np.float32)/255; Q=np.asarray(Image.open(NO+'tex/rel.webp').convert('RGB'),np.float32)/255; I=json.load(open(NO+'dados/camadas.json')); rec=np.asarray(Image.open(NO+'tex/recorte.webp').convert('L'),np.float32)/255
for nome in ['reboco','azulejo','madeira','tecido','trico','metal','liso','cimento','tijolo','casca','papel','vime','folhas','pele','taco']:
    i=I['nomes'].index(nome); a=None
    if i in I['recorte']: j=I['recorte'].index(i); a=rec[j*N:(j+1)*N]
    CAM.append((nome,I['metros'][i],C[i*N:(i+1)*N],Q[i*N:(i+1)*N],a))
# ---- porcelanato: placas de 80 cm com veios fracos, rejunte sujo, arrastão de sapato
k,p,q,e=grade(4,1.7,5); ve=np.zeros((N,N),np.float32)
for i in range(4):
    for j in range(4):
        v=ruido(1.9,2,(.5+R.random(),1.4),s=40+i*4+j); S=np.s_[i*128:i*128+128,j*128:j*128+128]; ve[S]=np.exp(-(v[S]/.16)**2)
g=st(1.0,2.6,ruido(1.8,2,s=71)); arr=st(2.0,3.0,ruido(1.3,5,(3,.3),s=72))+st(2.1,3.1,ruido(1.3,5,(.3,3),s=73))
c=cheio('#d9d0bf')*(.94+p[...,None]*.09); c=mist(c,cheio('#b9a98f'),blur(ve,1)*.34); c=c*(1+ruido(1.6,3,s=8)[...,None]*.015); c=mist(c,cheio('#8d8068'),g*.28); c=mist(cheio('#6d6353'),c,k); c*=1-arr[...,None]*.12
camada('porcelanato',c,.5+(k-1)*.09+blur(ruido(1.6,3,s=9),2)*.002,(.93-g*.35-arr*.25)*(.25+.75*k),1.3,3.2)
# ---- cerâmica antiga de 30 cm com peças trocadas
k,p,q,e=grade(8,2.2,9); pal=np.stack([rgb('#cfc5b4'),rgb('#cbbfae'),rgb('#a98f80'),rgb('#7e6a5f')]); ix=np.where(p<.44,0,np.where(p<.86,1,np.where(p<.95,2,3))); c=pal[ix]*(.93+q[...,None]*.1); c=c*(1+ruido(1.2,6,s=3)[...,None]*.02)
c=mist(cheio('#4d463d'),c,k); m=st(.8,2.4,ruido(1.7,2,s=33)); c=mist(c,cheio('#6b5f4c'),m*.3); camada('ceramica',c,.5+st(0,8,e)*.1,(.66-m*.3)*(.2+.8*k),1.4,2.4)
# ---- granito
a=ruido(.35,30,s=51); b=ruido(.5,18,s=52); c=mist(mist(cheio('#5d5a58'),cheio('#b9b2a8'),st(.2,1.2,a)),cheio('#1e1d1f'),st(.7,1.5,b)); camada('granito',c*(1+ruido(2,2,s=53)[...,None]*.05),.5+a*.002,.82,1.,.8)
# ---- carpete manchado
a=blur(ruido(.2,50,s=61),.8); a/=a.std(); m=st(.7,2.2,ruido(2,1,s=62)); c=np.ones((N,N,3),np.float32)*(.72+a[...,None]*.12); c=c*(1-m[...,None]*.35); camada('carpete',c,.5+a*.05,.03,2.2,1.)
# ---- forro de placa com furinhos, manchas de infiltração
k,p,q,e=grade(4,3,15); r=np.random.default_rng(4); f=np.zeros((N,N),np.float32)
for _ in range(2600): x,y=r.integers(0,N,2); f[y,x]=1
f=np.clip(blur(f,.8)*5,0,1); c=cheio('#dedbd2')*(.95+p[...,None]*.06); c*=1-f[...,None]*.3; w=ruido(2.2,2,s=81); an=np.exp(-((w-1.35)/.12)**2); den=st(1.3,1.6,w); c=mist(c,cheio('#9a7848'),np.clip(an*.55+den*.24,0,1)); c=mist(cheio('#a9a59b'),c,k)
camada('forro',c,.5-f*.1+st(0,5,e)*.12,.05,1.6,2.5)
# ---- placa de forro caída vira laje e dutos: teto preto
t=ruido(1.8,2,s=91); c=cheio('#24262a')*(1+t[...,None]*.12); d=np.abs(((X+30)%256)-128); c=mist(c,cheio('#3b3e44'),st(46,40,d)*.7); camada('teto preto',c,.5+np.sqrt(np.clip(1-(d/44)**2,0,1))*.35,.22,1.2,3.)
# ---- grade de enrolar (recorte): perfis horizontais com furos
t=32; yy=Y%t; per=np.sin(yy/t*math.pi); fu=((X%64)>12)&((X%64)<52)&(yy>9)&(yy<23); c=cheio('#b4b6b5')*(.7+per[...,None]*.35)*(1+ruido(1.4,4,(1,.2),s=95)[...,None]*.05); fe=st(1.2,2.6,ruido(1.8,3,s=96)); c=mist(c,cheio('#6e4a32'),fe*.6); camada('grade',c,.5+per*.25,.5-fe*.3,1.6,1.28,1-fu.astype(np.float32))
# ---- papelão
a=ruido(1.4,4,(3,.3),s=101); c=cheio('#b98f5e')*(1+a[...,None]*.05)*(1+np.sin(X/4*math.pi)[...,None]*.02); c=mist(c,cheio('#8a6a43'),st(.9,2.4,ruido(1.9,2,s=102))*.4); camada('papelao',c,.5+np.sin(X/4*math.pi)*.02+a*.01,.08,1.4,.8)
# ---- piso de degrau (sulcos)
s_=np.sin(X/16*2*math.pi); c=cheio('#8f9294')*(.66+.3*st(-.4,.5,s_)[...,None])*(1+ruido(1.4,4,s=111)[...,None]*.05); camada('sulco',c,.5+st(-.4,.5,s_)*.2,.5,1.5,.5)
# ---- terra e concreto de jardineira
a=ruido(1.1,6,s=121); c=mist(cheio('#4a3524'),cheio('#241810'),st(-.5,1.,a)); camada('terra',c,.5+a*.06,.04,2.4,.8)
# ---- mercadoria inventada, de frente. 4 fileiras por camada; cada fileira ocupa 1/4 de v
F=lambda n,t: ImageFont.truetype(FT+n+'.ttf',t); FT='/home/user/shopping/fontes/'
def prateleira(seed,itens): # itens: 4 funções (d,x,y0,h,r)->largura
    im=Image.new('RGB',(N*2,N*2),'#171412'); d=ImageDraw.Draw(im); r=np.random.default_rng(seed)
    for l,fn in enumerate(itens):
        x=0; y0=l*256; 
        while x<N*2-14:
            w=fn(d,x,y0,256,r,N*2-x); x+=w
    return np.asarray(im.resize((N,N),Image.LANCZOS),np.float32)/255
PAL=['#c8402c','#e3a92e','#2f6d8c','#4f8a4a','#e8dcc0','#7c3f63','#d9763a','#2c3b52','#8fb7a8','#efe9da','#b5303f','#5b4a38']
def esc(d,x,y,w,t,cor,fam='barlow-semi-condensed-800'):
    f=F(fam,20); z=f.getlength(t); f=F(fam,max(9,int(20*min(2.6,(w-10)/max(z,1))))); d.text((x+w/2,y),t,font=f,fill=cor,anchor='mm')
NOMES=['AROMÁ','Trigueta','NUBE','Sol & Sal','Biscó','CROC!','Pipo','MILHÃO','Vó Dita','Brisa','TANTO','Fubá Rei','Laranjão','Tapuã','MEL','Zás','Granola','ARROZ','Café Uai','Bolota']
def caixa(d,x,y,h,r,s):
    w=int(min(s,r.integers(70,150))); a=int(r.integers(150,236)); c=PAL[r.integers(len(PAL))]; c2=PAL[r.integers(len(PAL))]; y1=y+h-6; y0=y1-a
    if r.random()<.09: return w
    n=int(r.integers(1,3)) if w<100 else 1
    for i in range(n):
        X0=x+i*w; 
        if X0+w>x+s: break
        d.rectangle([X0+2,y0,X0+w-3,y1],fill=c); d.rectangle([X0+2,y0,X0+7,y1],fill='#00000022' if 0 else c); k=r.integers(3) if i==0 else k
        if k==0: d.ellipse([X0+w*.14,y0+a*.42,X0+w*.86,y0+a*.42+w*.7],fill=c2)
        elif k==1: d.rectangle([X0+2,y0+a*.55,X0+w-3,y0+a*.85],fill=c2)
        else: d.polygon([(X0+2,y1),(X0+w-3,y0+a*.5),(X0+w-3,y1)],fill=c2)
        if i==0: nm=NOMES[r.integers(len(NOMES))]
        esc(d,X0,y0+a*.24,w,nm,'#fbf4e2' if c not in('#e8dcc0','#efe9da','#e3a92e') else '#2a211a'); d.line([X0+2,y0,X0+2,y1],fill='#14110f',width=3)
    return w*n
def lata(d,x,y,h,r,s):
    w=int(min(s,r.integers(54,78))); a=int(r.integers(80,120)); c=PAL[r.integers(len(PAL))]; nm=NOMES[r.integers(len(NOMES))]; pil=2 if a<100 and r.random()<.7 else 1
    if r.random()<.12: return w
    for p in range(pil):
        y1=y+h-6-p*a; d.rectangle([x+2,y1-a+2,x+w-2,y1],fill='#b9bcbd'); d.rectangle([x+2,y1-a+12,x+w-2,y1-10],fill=c); d.rectangle([x+2,y1-a*.62,x+w-2,y1-a*.3],fill='#f2e8d2'); esc(d,x,y1-a*.46,w,nm,'#2a211a')
        for i in range(8): d.line([x+2+i,y1-a+2,x+2+i,y1],fill='#1b1614',width=1) if i<3 else None
    return w
def garrafa(d,x,y,h,r,s):
    w=int(min(s,r.integers(48,72))); a=int(r.integers(170,232)); c=['#3f7f4a','#8a4a22','#cfe3e6','#d98a2b','#7a2032','#e9e3d2','#4d8fb0'][r.integers(7)]; y1=y+h-6
    if r.random()<.12: return w
    d.rounded_rectangle([x+3,y1-a*.68,x+w-3,y1],10,fill=c); d.polygon([(x+3,y1-a*.62),(x+w*.36,y1-a*.86),(x+w*.64,y1-a*.86),(x+w-3,y1-a*.62)],fill=c); d.rectangle([x+w*.36,y1-a,x+w*.64,y1-a*.84],fill=PAL[r.integers(len(PAL))]); d.rectangle([x+3,y1-a*.5,x+w-3,y1-a*.2],fill='#f4ecd8'); esc(d,x,y1-a*.35,w,NOMES[r.integers(len(NOMES))],PAL[[0,2,7,5][r.integers(4)]]); d.line([x+w*.22,y1-a*.62,x+w*.22,y1-6],fill='#ffffff',width=3)
    return w
def livro(d,x,y,h,r,s):
    w=int(min(s,r.integers(16,42))); a=int(r.integers(160,236)); c=PAL[r.integers(len(PAL))]; y1=y+h-6
    if r.random()<.05: return w+20
    d.rectangle([x+1,y1-a,x+w-1,y1],fill=c); [d.rectangle([x+1,y1-a*f,x+w-1,y1-a*f+5],fill='#e6c56a') for f in(.93,.12)]; d.rectangle([x+w*.35,y1-a*.75,x+w*.65,y1-a*.35],fill='#f1e6cc'); return w
def sapato(d,x,y,h,r,s):
    w=int(min(s,150)); 
    if w<140: return w
    if r.random()<.16: return w
    c=PAL[r.integers(len(PAL))]; y1=y+h-8
    for o in(0,16):
        X0=x+12+o; Y0=y1-o*.4; d.polygon([(X0,Y0-14),(X0,Y0-78),(X0+34,Y0-84),(X0+52,Y0-52),(X0+98,Y0-36),(X0+108,Y0-14)],fill=c); d.rectangle([X0,Y0-14,X0+108,Y0],fill='#efe9da'); [d.line([X0+44+i*12,Y0-60+i*7,X0+56+i*12,Y0-48+i*6],fill='#efe9da',width=4) for i in range(3)]
    return w
def dobra(d,x,y,h,r,s):
    w=int(min(s,r.integers(120,170))); n=int(r.integers(3,8)); y1=y+h-6
    if r.random()<.14: return w
    for i in range(n): c=PAL[r.integers(len(PAL))]; Y1=y1-i*28; d.rounded_rectangle([x+6+r.integers(5),Y1-26,x+w-6-r.integers(5),Y1],9,fill=c); d.line([x+12,Y1-13,x+w-14,Y1-13],fill='#1c1715',width=2)
    return w
def frasco(d,x,y,h,r,s):
    w=int(min(s,r.integers(50,92))); a=int(r.integers(70,150)); c=['#e8b6a0','#d6cfe8','#e6c77a','#b8d6cf','#c96f7c','#90a8c8'][r.integers(6)]; y1=y+h-6
    if r.random()<.2: return w
    d.rounded_rectangle([x+5,y1-a,x+w-5,y1],8,fill=c); d.rectangle([x+w*.36,y1-a-22,x+w*.64,y1-a],fill='#cda84e'); d.rectangle([x+w*.24,y1-a*.62,x+w*.76,y1-a*.28],fill='#fbf6ea'); d.line([x+12,y1-a+8,x+12,y1-8],fill='#ffffff',width=3); return w
def brinq(d,x,y,h,r,s):
    w=int(min(s,r.integers(100,150))); y1=y+h-6; c=PAL[r.integers(len(PAL))]; c2=PAL[r.integers(len(PAL))]
    if w<96 or r.random()<.12: return w
    k=r.integers(3)
    if k==0: d.ellipse([x+8,y1-w+16,x+w-8,y1],fill=c); d.pieslice([x+8,y1-w+16,x+w-8,y1],-40,40,fill=c2); d.pieslice([x+8,y1-w+16,x+w-8,y1],140,220,fill='#f3ead6')
    elif k==1: d.ellipse([x+w*.2,y1-90,x+w*.8,y1],fill=c); d.ellipse([x+w*.24,y1-160,x+w*.76,y1-80],fill=c); [d.ellipse([x+w*a,y1-176,x+w*(a+.2),y1-146],fill=c2) for a in(.2,.6)]; [d.ellipse([x+w*a,y1-130,x+w*a+9,y1-121],fill='#14110f') for a in(.38,.56)]
    else: d.rectangle([x+6,y1-190,x+w-6,y1],fill=c); d.rounded_rectangle([x+18,y1-140,x+w-18,y1-20],8,fill='#dfe8ea'); d.ellipse([x+w*.36,y1-110,x+w*.64,y1-60],fill=c2); d.rectangle([x+w*.38,y1-66,x+w*.62,y1-24],fill=c2); esc(d,x+6,y1-166,w-12,NOMES[r.integers(len(NOMES))],'#fbf4e2')
    return w
def eletro(d,x,y,h,r,s):
    w=int(min(s,r.integers(100,170))); y1=y+h-6; a=int(r.integers(120,220)); 
    if w<90 or r.random()<.14: return w
    d.rectangle([x+3,y1-a,x+w-3,y1],fill=['#23262b','#e9e6de','#2f6d8c'][r.integers(3)]); d.rectangle([x+14,y1-a+16,x+w-14,y1-a*.42],fill='#0d1014'); d.line([x+20,y1-a*.5,x+w*.6,y1-a+22],fill='#4a5a66',width=5); d.rectangle([x+14,y1-a*.3,x+w-14,y1-a*.3+7],fill='#e3a92e'); return w
for nm,sd,it in [('caixas',3,[caixa]*4),('latas',5,[lata,garrafa,lata,caixa]),('garrafas',7,[garrafa,garrafa,garrafa,lata]),('livros',9,[livro]*4),('sapatos',11,[sapato]*4),('dobras',13,[dobra]*4),('frascos',15,[frasco,frasco,caixa,frasco]),('brinquedos',17,[brinq]*4),('eletros',19,[eletro]*4)]:
    c=prateleira(sd,it); po=st(.8,2.4,ruido(1.6,3,s=200+sd)); c=mist(c,cheio('#9a8f7c'),.1+po*.16); l=c.mean(-1); camada(nm,c,.5+blur(l,1)*.03,.42-po*.2,1.2,1.)
w=6; H_=(len(CAM)+w-1)//w; im=Image.new('RGB',(N*w,N*H_)); ir=Image.new('RGB',(N*w,N*H_)); al=[]; nr=[] # 6 por linha
for i,(n,m,c,r,a) in enumerate(CAM):
    P=(i%w*N,i//w*N); im.paste(Image.fromarray((np.clip(c,0,1)*255).astype(np.uint8)),P); ir.paste(Image.fromarray((np.clip(r,0,1)*255).astype(np.uint8)),P)
    if a is not None: nr.append(i); al.append(a)
im.save(AQ+'/../tex/cor.webp',quality=84,method=6); ir.save(AQ+'/../tex/rel.webp',quality=82,method=6); Image.fromarray((np.clip(np.vstack(al),0,1)*255).astype(np.uint8)).convert('RGB').save(AQ+'/../tex/recorte.webp',quality=80)
json.dump(dict(n=len(CAM),col=w,nomes=[c[0] for c in CAM],metros=[c[1] for c in CAM],recorte=nr),open(AQ+'/../dados/camadas.json','w'),ensure_ascii=False)
S=im.resize((w*200,H_*200),Image.LANCZOS)
S.save('/tmp/t.jpg'); print(len(CAM),[c[0] for c in CAM])
