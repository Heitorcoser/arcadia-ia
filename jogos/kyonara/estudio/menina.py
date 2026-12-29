"""Vozes de sintetizador de telefone, 1999. Base: voz livre Mei (CC BY 3.0) ou a Boca nossa -> agudo, criança, banda estreita, poucos bits."""
import sys,os,json,difflib,numpy as np,pyworld as pw,soundfile as sf,pyopenjtalk as J
from scipy.signal import resample_poly,butter,sosfiltfilt
try: from voz import ouve,simples,silabas,peso
except Exception: ouve=simples=silabas=peso=None
P=5.0; R=16000
L={'oi':('Oi! Eu sou o Kyonara!','オーイ！エウソウキョナーラ！',[2,1,1,1,3]),
 'bu':('Atenção, buraco na frente, que delícia!','アテンサォン、ブラーコナフレンチ、キデリーシア！',[3,3,1,2,1,3]),
 'ca':('Caí no buraco! De novo!','カイーノブラーコ！デノーヴォ！',[2,1,3,1,2]),
 'pa':('Parabéns, parabéns! Você andou reto até o fim!','パラベーンス、パラベーンス！ヴォセーアンドウヘートアテーオフィン！',[3,3,2,2,2,2,1,1])}
def base(t,vel):
    y,r=J.tts(t,speed=vel); y=resample_poly(y/32768,1,3); return y,16000
def analisa(y,r): y=np.ascontiguousarray(y); f,t=pw.harvest(y,r,f0_floor=90,f0_ceil=500,frame_period=P); f=pw.stonemask(y,f,t,r); return f,pw.cheaptrick(y,f,t,r),pw.d4c(y,f,t,r)
def sint(f,sp,ap,r,med,ent,form,degrau,nota=0,passo=None,curva=None):
    v=f>0; md=np.exp(np.log(f[v]).mean()); n=len(f); st=12*np.log2(np.where(v,f,md)/md)*ent; 
    if nota: # gruda o tom em notas de uma escala, com subidinha no fim de cada pedaço
        E=np.array([-12,-10,-8,-7,-5,-3,-1,0,2,4,5,7,9,11,12]); q=E[np.abs(st[:,None]-E).argmin(1)]; st=(1-nota)*st+nota*q
    if curva is not None: st=curva
    k=max(1,int(degrau/P)); i=np.arange(n); e=np.clip(i//k*k+k//2,0,n-1); S=sp[e]*(sp.sum(1)/sp[e].sum(1))[:,None]; K=S.shape[1]; x=np.arange(K)/form
    S=np.array([np.interp(x,np.arange(K),s) for s in S]); A=np.clip(np.array([np.interp(x,np.arange(K),s) for s in ap]),1e-4,.999); st=st[e] if degrau>10 else st
    return pw.synthesize(np.where(v,med*2**(st/12),0),np.ascontiguousarray(S),np.ascontiguousarray(A),r,P)
def telefone(y,r,taxa=8000,bits=5,baixo=280,alto=3500):
    y=y/np.abs(y).max(); z=resample_poly(y,taxa,r); a=min(alto,taxa/2*.92); z=sosfiltfilt(butter(2,[baixo,a],'band',fs=taxa,output='sos'),z); z=z/np.abs(z).max(); z=np.sign(z)*np.log1p(60*np.abs(z))/np.log(61); q=2**(bits-1); z=np.round(z*q)/q; z=np.sign(z)*(np.exp(np.abs(z)*np.log(61))-1)/60; return resample_poly(z,22050,taxa) if taxa!=11025 else resample_poly(z,2,1)
def horas(f,sp,y,r,tela,sil):
    W=tela.split(); e=10*np.log10(sp.sum(1)+1e-12); on=e>e.max()-35; a=int(np.argmax(on)); b=len(on)-int(np.argmax(on[::-1])); g=[];k=None
    for i in range(a,b+1):
        if i<b and not on[i]: k=i if k is None else k
        elif k is not None: g.append((k,i)); k=None
    tot=np.cumsum([0]+sil)/sum(sil); cor=[]
    for i,w in enumerate(W[:-1]):
        if w[-1] not in ',.!': continue
        al=a+(b-a)*tot[i+1]; c=[x for x in g if x[1]-x[0]>=8 and abs(sum(x)/2-al)<(b-a)*.2 and (not cor or x[0]>cor[-1][1][1])]
        if c: cor.append((i,max(c,key=lambda x:x[1]-x[0]-.3*abs(sum(x)/2-al))))
    o=[];i0=0;x0=a
    for i,(p,q) in cor+[(len(W)-1,(b,b))]:
        ws=list(range(i0,i+1)); c=silabas(sp[x0:p],f[x0:p],len(ws),[float(sil[w]) for w in ws]) if len(ws)>1 else [0]; o+=[round((x0+c[z])*P/1000,3) for z in range(len(ws))]; i0=i+1;x0=q
    return o,(a,b),cor
# melodia própria do parabéns: uma nota por palavra-pedaço, em semitons acima do dó da voz
MEL=[(0,.10),(0,.18),(4,.32),(7,.44),(4,.55),(5,.64),(9,.72),(7,.82),(12,1.01)]
def canto(f,on):
    a,b=on; n=len(f); c=np.zeros(n); u=(np.arange(n)-a)/(b-a); ant=0
    for m,ate in MEL[::-1]: c[u<=ate]=m
    k=np.ones(7)/7; c=np.convolve(np.pad(c,3,'edge'),k,'valid'); t=np.arange(n)*P/1000; fim=np.clip((u-.84)/.05,0,1); return c-5+fim*.45*np.sin(2*np.pi*6*t)
V={'tel':dict(nome='Telefonista',vel=1.15,med=385,ent=.6,form=1.14,degrau=20,nota=0,taxa=8000,bits=5),
   'cri':dict(nome='Criança de chip',vel=1.12,med=470,ent=.8,form=1.30,degrau=25,nota=.8,taxa=11025,bits=5,alto=4800)}
if __name__=='__main__':
    os.makedirs('men',exist_ok=True); T={}
    for v,o in V.items():
        T[v]={}
        for k,(tela,jp,sil) in L.items():
            y,r=base(jp,o['vel'] if k!='pa' else .95); f,sp,ap=analisa(y,r); W,on,cor=horas(f,sp,y,r,tela,sil); z=sint(f,sp,ap,r,o['med'],o['ent'],o['form'],o['degrau'],o['nota'],curva=canto(f,on) if k=='pa' else None); z=telefone(z,r,o['taxa'],o['bits'],alto=o.get('alto',3500))
            e=np.sqrt((z[np.abs(z)>.02]**2).mean()); z=np.clip(np.tanh(z*.2/e*1.1)*.9,-.95,.95); a0=int(on[0]*P/1000*22050); z=z[max(0,a0-400):int(on[1]*P/1000*22050)+2500]; W=[round(max(0,w-max(0,a0-400)/22050),3) for w in W]; sf.write(f'men/{v}-{k}.wav',z,22050); h=ouve(z,22050); g,_=pw.harvest(z.astype(float),22050,f0_floor=150,f0_ceil=900); g=g[g>0]; T[v][k]=[W,round(len(z)/22050,2)]
            print(v,k,round(len(z)/22050,2),'s',round(sum(sil)/((on[1]-on[0])*.005-sum((q[1]-q[0])*.005 for i,q in cor)),1),'síl/s','tom',int(np.median(g)),int(np.percentile(g,5)),int(np.percentile(g,95)),'|',round(difflib.SequenceMatcher(None,simples(tela),simples(h)).ratio(),2),h,flush=True)
    Q=json.load(open('men/rob.json')); T['rob']=Q
    for k in Q:
        y=np.fromfile(f'men/rob-{k}.f32',np.float32).astype(float); z=telefone(y,22050,11025,5,alto=4600); e=np.sqrt((z[np.abs(z)>.02]**2).mean()); z=np.clip(np.tanh(z*.2/e*1.1)*.9,-.95,.95); sf.write(f'men/rob-{k}.wav',z,22050); h=ouve(z,22050); print('rob',k,Q[k][1],'|',round(difflib.SequenceMatcher(None,simples(L[k][0]),simples(h)).ratio(),2),h)
    json.dump(T,open('men/t.json','w'))
