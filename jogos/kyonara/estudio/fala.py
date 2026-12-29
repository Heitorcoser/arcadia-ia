"""Falas do Kyonara em japonês com a voz livre HTS Voice "Mei" (CC BY 3.0), aguda e de sintetizador antigo.
Uso: python3 fala.py PASTA_DO_JOGO. Só grava os números que ainda não existem em som/voz (a voz gravada pelo dono fica)."""
import sys,os,json,subprocess,numpy as np,pyopenjtalk as J,soundfile as sf
from menina import analisa,sint,telefone,P
from scipy.signal import resample_poly
JP={1:'やあ！ぼく、キョナラ！',2:'おはよう、お庭！今日は、月まで、歩くよ！',3:'わあ、おっきいズボン！',4:'あっ！ニワトリが、逃げちゃった！',5:'お庭の、終わりだ！バイバイ、ニワトリさん！',6:'くんくん！パンの、いい匂い！',7:'犬が、ぼくの靴を、狙ってる！',8:'パン屋さん、みーつけた！',9:'うえっ！焦げてる！',10:'おなかいっぱい！さあ、行くぞ！',
11:'海だ！海だ！海だ！',12:'やあ、カニさん！素敵なハサミ！',13:'ボールだ！こっちに、投げて！',14:'海で、髪の毛、びしょびしょ！',15:'おっと！平気、平気！',16:'うわっ！転ぶの、大好き！',17:'落ちたー！下は、真っ暗！',18:'ちょっと、一休み。もう一回、行く？',19:'ぼく、上手でしょ！',20:'楽しかった！まっすぐ、行こう！',21:'ニコニコ、みっつ！飛んでるよ！',22:'おめでとう、おめでとう！最後まで、まっすぐ、歩いたね！',
23:'電車だ！上に、乗っちゃおう！',24:'伏せて！トンネルだよ！',25:'荷物、いっぱい！積んじゃうよ！',26:'ポッポー！駅に、到着！',27:'遊園地だ！全部、乗りたい！',28:'ピエロさん、変な顔して！',29:'月に、着いた！言ったでしょ！',30:'ここでは、ふんわり、飛ぶよ！',31:'バイバイ、お月さま！きれいだね！',32:'真っ暗！地面は、どこ？',33:'おばけさん、一緒に、遊ぼ？',34:'おやすみ、おばけさん！',
35:'こら、消しゴム！道を、消さないで！',36:'道がない？じゃあ、かいちゃお！',37:'一緒に、笑おう、消しゴム！ほら！',38:'笑った！いま、笑ったよ！',39:'みんなで、一緒に、行こう！',40:'線を引いて、一歩ずつ、空まで、まっすぐ！'}
MEL={22:[(0,.10),(4,.19),(7,.30),(4,.40),(7,.49),(9,.60),(7,.70),(5,.79),(9,.88),(12,1.01)],40:[(0,.08),(2,.16),(4,.26),(7,.38),(5,.48),(9,.60),(7,.70),(9,.80),(11,.88),(12,1.01)]}
def melodia(f,m,a,b):
    n=len(f); c=np.zeros(n); u=(np.arange(n)-a)/(b-a)
    for s,ate in m[::-1]: c[u<=ate]=s
    c=np.convolve(np.pad(c,3,'edge'),np.ones(7)/7,'valid'); t=np.arange(n)*P/1000; return c-5+np.clip((u-.85)/.05,0,1)*.45*np.sin(2*np.pi*6*t)
if __name__=='__main__':
    OUT=sys.argv[1]+'/som/voz/'; os.makedirs(OUT,exist_ok=True); so=set(map(int,sys.argv[2].split(','))) if len(sys.argv)>2 else None; d=[]
    for n,t in JP.items():
        if so and n not in so: continue
        y,r=J.tts(t,speed=.92 if n in MEL else 1.12); y=resample_poly(y/32768,1,3); f,sp,ap=analisa(y,16000); e=10*np.log10(sp.sum(1)+1e-12); on=np.flatnonzero(e>e.max()-35); a,b=on[0],on[-1]
        z=sint(f,sp,ap,16000,430,.75,1.2,20,.35,curva=melodia(f,MEL[n],a,b) if n in MEL else None); z=telefone(z,16000,11025,6,alto=4800); q=np.sqrt((z[np.abs(z)>.02]**2).mean()); z=np.tanh(z*.2/q*1.1)*.9; z=z[max(0,int(a*P/1000*22050)-600):int(b*P/1000*22050)+2500]
        sf.write('/tmp/f.wav',z,22050); subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/f.wav','-codec:a','libmp3lame','-b:a','48k','-ac','1',f'{OUT}{n:02d}.mp3'],check=True); d.append(len(z)/22050); print(n,t,J.g2p(t,kana=True),round(d[-1],2),flush=True)
