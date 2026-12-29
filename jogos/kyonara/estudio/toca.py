"""Mistura cada fase e grava. uso: toca.py id"""
import sys; from musicas import *; import time
f=[x for x in F if x.id==sys.argv[1]][0]; t=time.time(); M=arranja(f,f.jeito); y=M.fim(1.1 if f.id in('lua','borracha') else .8)
# silencia antes do fim
n=int((f.t(f.tot)+1.6)*R); y=y[:n]; y[-int(1.2*R):]*=np.linspace(1,0,int(1.2*R))[:,None]; os.makedirs('mix',exist_ok=True); sf.write(f'mix/{f.id}.wav',y,R)
b=y[:len(y)//R*R].reshape(-1,R,2); r=20*np.log10(np.sqrt((b**2).mean((1,2)))+1e-9)
print(f.id,'%.0fs em %.0fs'%(len(y)/R,time.time()-t),'pico %.2f'%np.abs(y).max(),'rms por 8s',[round(float(r[i:i+8].mean()),1) for i in range(0,len(r),8)])
