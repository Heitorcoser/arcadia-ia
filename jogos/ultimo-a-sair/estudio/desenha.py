import json
from PIL import Image, ImageDraw, ImageFont
P=json.load(open('planta.json')); S=2; k=4.5*S; MX=50*S
F=lambda n,t: ImageFont.truetype(f'fontes/{n}.ttf',int(t*S)); b6='barlow-semi-condensed-600'; b8='barlow-semi-condensed-800'; sh='shrikhand-400'
COR=dict(comida='#d9622b',casa='#a77b45',eletro='#3b6e8f',luz='#e3b23c',roupa='#8c4a5e',saude='#4f8f6f',lazer='#c2857a',joia='#6c5b9a')
NOME=dict(comida='Comida e bebida',casa='Móveis, casa e construção',eletro='Tevês, som e celular',luz='Lanternas, pilhas e lâmpadas',roupa='Roupa, sapato e mochila',saude='Farmácia e perfume',lazer='Brinquedo, pet, livro, cinema',joia='Joias e relógios')
SUB=['Rua larga e torta, com uma praça no meio. Comida, farmácia e casa.','Dois anéis em volta do vão, ligados por raios. Roupa, joia e tevê.','Metade praça aberta, metade becos estreitos com boxes pequenos.']
FUNDO='#ece3d0'; TINTA='#23303a'; PISO='#fbf6ea'
LW=int(300*k+2*MX); hA=int(180*k); topo=190*S; gap=130*S; leg=330*S
im=Image.new('RGB',(LW,topo+3*(hA+gap)+leg),FUNDO); d=ImageDraw.Draw(im); n=sum(len(a['loja']) for a in P['andares'])
d.rectangle([0,0,LW,150*S],fill=TINTA); d.text((MX,24*S),'Último a Sair',font=F(sh,62),fill='#f3c33f'); d.text((MX,102*S),f'Mapa do shopping · 300 por 180 metros · {n} lojas · 3 andares e garagem',font=F(b6,25),fill='#ece3d0')
for i,A in enumerate(P['andares']):
    ox,oy=MX,topo+i*(hA+gap)+82*S; Q=lambda pts:[(ox+x*k,oy+y*k) for x,y in pts]; R=lambda r:[ox+r[0]*k,oy+r[1]*k,ox+r[2]*k,oy+r[3]*k]
    d.text((ox,oy-88*S),f"{A['nome']}: {A['apelido']}",font=F(b8,38),fill=TINTA); d.text((ox,oy-42*S),SUB[i],font=F(b6,25),fill=TINTA)
    d.polygon(Q(A['contorno']),fill='#d8ccb3')
    for g in A['servico']: d.polygon(Q(g),fill='#aaa598')
    for p in A['piso']:
        d.polygon(Q(p['fora']),fill=PISO)
        for h in p['furos']: d.polygon(Q(h),fill='#d8ccb3')
    for g in A['servico']: d.polygon(Q(g),fill='#aaa598')
    for g in A['passagem']: d.polygon(Q(g),fill='#8d8a80')
    for l in A['loja']+A['banheiro']:
        q=Q(l['forma']); d.polygon(q,fill='#2f8f97' if l in A['banheiro'] else COR[P['tipos'][l['tipo']]['cat']]); d.line(q+q[:1],fill=FUNDO,width=2*S,joint='curve'); d.line(Q(l['porta']),fill=PISO,width=6*S,joint='curve')
    from shapely.geometry import Polygon as Pg
    for l in A['banheiro']:
        c=Pg(l['forma']).representative_point(); d.text((ox+c.x*k,oy+c.y*k),'WC',font=F(b8,16),fill='white',anchor='mm'); x,y=l['porta'][0]; d.ellipse([ox+x*k-6*S,oy+y*k-6*S,ox+x*k+6*S,oy+y*k+6*S],fill='#2f8f97',outline='white',width=S)
    for v in A['vao']: q=Q(v['fora']); d.polygon(q,fill='#b9c4c4'); d.line(q+q[:1],fill=TINTA,width=2*S,joint='curve')
    for g in A['jardim']: d.polygon(Q(g),fill='#7c9560')
    for g in A['quiosque']: d.polygon(Q(g),fill='#cdbf9f'); d.line(Q(g)+Q(g)[:1],fill=TINTA,width=S)
    for x,y in A['mesa']: d.ellipse([ox+(x-1)*k,oy+(y-1)*k,ox+(x+1)*k,oy+(y+1)*k],fill='#d9a25b')
    for r in P['rolantes'].get(str(i),[])+P['rolantes'].get(str(i-1),[]):
        q=R(r); d.rectangle(q,fill=TINTA); x=q[0]+3*S
        while x<q[2]-2*S: d.line([x,q[1]+2*S,x,q[3]-2*S],fill='#ece3d0',width=S); x+=4*S
    for r in P['escadas']: d.rectangle(R(r),fill='#c33d2e')
    q=Q(A['contorno']); d.line(q+q[:2],fill=TINTA,width=4*S,joint='curve')
    for l in A['loja']:
        if l['ancora']:
            c=Pg(l['forma']).representative_point(); t=Image.new('RGBA',(int(110*k),int(20*k)),(0,0,0,0)); ImageDraw.Draw(t).text((t.width/2,t.height/2),l['nome'],font=F(b8,40),fill='#fff',anchor='mm'); t=t.rotate(90,expand=True); im.paste(t,(int(ox+c.x*k-t.width/2),int(oy+c.y*k-t.height/2)),t)
    if i==0:
        d.text((ox+159*k,oy+172*k),'Você acorda aqui',font=F(b8,24),fill='#c33d2e',anchor='lm') if 0 else None
        d.polygon(Q([(150,181),(146,188),(154,188)]),fill='#c33d2e'); d.text((ox+156*k,oy+186*k),'Você acorda aqui',font=F(b8,24),fill='#c33d2e',anchor='lm')
    if i==2: d.text((ox+150*k,oy+44*k),'Praça de alimentação',font=F(b8,34),fill=TINTA,anchor='mm',stroke_width=5*S,stroke_fill=PISO)
y=topo+3*(hA+gap)+10*S; col=(LW-2*MX)//2
its=[(COR[c],NOME[c]) for c in COR]+[('#2f8f97','Banheiro (WC) e bebedouro'),('#aaa598','Fundos e corredor de serviço'),('#c33d2e','Escada de emergência'),(TINTA,'Escada rolante'),('#b9c4c4','Vão aberto para o andar de baixo'),('#7c9560','Jardim')]
for j,(c,t) in enumerate(its): x=MX+(j%2)*col; Y=y+(j//2)*44*S; d.rectangle([x,Y,x+30*S,Y+30*S],fill=c); d.text((x+44*S,Y+15*S),t,font=F(b6,25),fill=TINTA,anchor='lm')
im=im.resize((im.width//2,im.height//2),Image.LANCZOS); im.save('mapa.png',optimize=True); print(im.size)
