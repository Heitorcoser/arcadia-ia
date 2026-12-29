"""Cartazes, rótulos, retratos e papéis da casa e da rua. Marcas todas inventadas. Saída: ../tex/papeis.webp + papeis.json"""
import numpy as np, json, math, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
F = lambda n, t: ImageFont.truetype(f'/tmp/ttf/{n}.ttf', int(t))
P = {}; R = np.random.default_rng(5)
def nova(n, w, h, fundo):
    im = Image.new('RGBA', (w*2, h*2), fundo); P[n] = [im, w, h]; return im, ImageDraw.Draw(im), w*2, h*2
def cen(d, t, x, y, f, c, **k): d.text((x, y), t, font=f, fill=c, anchor='mm', **k)
def velho(im, k=1., s=0):
    a = np.asarray(im.convert('RGBA'), np.float32).copy(); h, w = a.shape[:2]; r = np.random.default_rng(s); q = np.asarray(Image.fromarray((r.random((h//24+2, w//24+2))*255).astype(np.uint8)).resize((w, h), Image.BICUBIC), np.float32)/255-.5; g = r.normal(0, 1, (h, w)); y, x = np.mgrid[0:h, 0:w]; e = np.minimum(np.minimum(x, w-x)/w, np.minimum(y, h-y)/h); b = np.clip(1-e*9, 0, 1); f = 1+(q*.16+g*.018-b*.13)*k; a[..., :3] = np.clip(a[..., :3]*f[..., None]*np.array([1, .985, .95]), 0, 255); return Image.fromarray(a.astype(np.uint8))
def fecha(n, k=1., s=0): im, w, h = P[n]; P[n][0] = velho(im, k, s or len(P))

# ---- cartazes do quarto
im, d, W, H = nova('cartaz1', 180, 250, '#d9482b'); d.polygon([(0, H*.62), (W, H*.42), (W, H), (0, H)], fill='#1d2433')
for i in range(5): x = W*(.14+i*.18); y = H*(.56-.028*i); d.ellipse([x-34, y-40, x+34, y+30], fill='#f0c23e'); d.rectangle([x-34, y-4, x+34, y+8], fill='#1d2433'); d.ellipse([x-52, y-54, x-4, y-14], fill='#efe4c8'); d.ellipse([x+4, y-54, x+52, y-14], fill='#efe4c8')
cen(d, 'OS', W*.5, H*.09, F('bowlby', 34), '#efe4c8'); cen(d, 'MARIMBONDOS', W*.5, H*.18, F('bowlby', 35), '#f0c23e'); cen(d, 'TURNÊ FERROADA', W*.5, H*.8, F('bric', 34), '#efe4c8'); cen(d, 'GINÁSIO MUNICIPAL', W*.5, H*.87, F('bric', 25), '#f0c23e'); fecha('cartaz1')
im, d, W, H = nova('cartaz2', 180, 250, '#141821'); d.ellipse([W*.2, H*.12, W*.8, H*.55], fill='#d8d0b0'); d.polygon([(W*.5, H*.24), (W*.3, H*.86), (W*.7, H*.86)], fill='#0a0c10'); d.ellipse([W*.41, H*.2, W*.59, H*.34], fill='#0a0c10'); d.polygon([(W*.55, H*.45), (W*.86, H*.55), (W*.8, H*.86), (W*.55, H*.8)], fill='#3b2c22'); cen(d, 'O HOMEM', W*.5, H*.07, F('elite', 44), '#c9402b'); cen(d, 'DO SACO', W*.5, H*.93, F('elite', 48), '#c9402b'); fecha('cartaz2')
im, d, W, H = nova('cartaz3', 250, 180, '#1f5a3c')
for i in range(7): d.rectangle([i*W/7, 0, i*W/7+W/14, H*.62], fill='#266a47')
for i in range(6): x = W*(.12+i*.152); y = H*.47; d.rounded_rectangle([x-26, y-20, x+26, y+62], 8, fill='#e9e2cc' if i else '#e0b83c'); d.rectangle([x-6, y-20, x+6, y+62], fill='#8c2a22'); d.ellipse([x-17, y-56, x+17, y-20], fill=['#7a4a30', '#b27a52', '#4a2c1e', '#d3a07a', '#8a5a3a', '#5c3826'][i])
d.rectangle([0, H*.68, W, H], fill='#e9e2cc'); cen(d, 'FERROVIÁRIO DA VILA', W*.5, H*.79, F('alfa', 32), '#8c2a22'); cen(d, 'VICE-CAMPEÃO MUNICIPAL', W*.5, H*.92, F('bric', 24), '#1f5a3c'); fecha('cartaz3')
# ---- calendário, bilhetes, desenho da irmã
im, d, W, H = nova('calendario', 120, 180, '#efe7d3'); d.rectangle([0, 0, W, H*.46], fill='#b23a2c'); d.ellipse([W*.28, H*.06, W*.72, H*.36], fill='#e7b9a0'); d.ellipse([W*.4, H*.17, W*.6, H*.28], fill='#c98a74'); d.ellipse([W*.45, H*.2, W*.49, H*.24], fill='#5a2a22'); d.ellipse([W*.52, H*.2, W*.56, H*.24], fill='#5a2a22'); cen(d, 'AÇOUGUE DO NONATO', W*.5, H*.41, F('alfa', 17), '#efe7d3'); cen(d, 'DEZEMBRO', W*.5, H*.52, F('bowlby', 25), '#b23a2c')
for i in range(31): x, y = W*(.1+((i+2) % 7)*.133), H*(.61+((i+2)//7)*.077); cen(d, str(i+1), x, y, F('bric', 17), '#b23a2c' if (i+2) % 7 == 0 else '#33302a')
d.ellipse([W*.62, H*.82, W*.76, H*.9], outline='#2b4d86', width=4); fecha('calendario')
im, d, W, H = nova('bilhete', 130, 130, '#f0dd7a')
for i, t in enumerate(['Bem,', 'deixa a TV ligada', 'que ele dorme.', 'Se acordar de vez,', 'só café resolve.', '— eu']): d.text((22, 20+i*37), t, font=F('caveat', 34), fill='#2b3a66')
fecha('bilhete', .7)
im, d, W, H = nova('desenho', 160, 120, '#f3eddd'); f = lambda p, c, w=6: d.line(p, fill=c, width=w, joint='curve')
d.rectangle([0, H*.82, W, H], fill='#7fae5a')
for x, h, c in ((W*.2, .42, '#3b5fa8'), (W*.42, .36, '#b83f6a'), (W*.62, .26, '#c9772c'), (W*.76, .2, '#d94f8a')): y = H*.82-H*h; d.ellipse([x-24, y-20, x+24, y+26], fill='#f0c9a4', outline='#5a4030', width=4); d.polygon([(x, y+26), (x-28, H*.82), (x+28, H*.82)], fill=c); d.ellipse([x-11, y-2, x-5, y+5], fill='#222'); d.ellipse([x+5, y-2, x+11, y+5], fill='#222'); d.arc([x-11, y+4, x+11, y+18], 10, 170, fill='#a33', width=4)
d.ellipse([W*.85, -20, W*1.08, H*.2], fill='#efc23a'); cen(d, 'minha familia', W*.45, H*.92, F('caveat', 34), '#7a2f5a'); d.ellipse([W*.89, H*.42, W*.97, H*.56], fill='#1c1c22'); d.rectangle([W*.9, H*.54, W*.96, H*.82], fill='#1c1c22'); fecha('desenho', .6)
# ---- quadros e retratos
def paisagem(n, ceu, monte, chao, s):
    im, d, W, H = nova(n, 220, 150, ceu); r = np.random.default_rng(s)
    for k in range(4): y0 = H*(.38+k*.09); pts = [(0, H)]+[(x, y0+math.sin(x*.012*(k+1)+s+k)*H*.07+r.normal(0, 2)) for x in range(0, W+20, 20)]+[(W, H)]; d.polygon(pts, fill=tuple(int(a*(1-k*.18)) for a in monte))
    d.rectangle([0, H*.75, W, H], fill=chao); d.polygon([(W*.55, H*.75), (W*.72, H*.75), (W*.72, H*.6), (W*.635, H*.5), (W*.55, H*.6)], fill='#e6d8b8'); d.polygon([(W*.53, H*.61), (W*.635, H*.48), (W*.74, H*.61)], fill='#8c3b2a'); d.rectangle([W*.62, H*.66, W*.655, H*.75], fill='#3a2a20')
    P[n][0] = P[n][0].filter(ImageFilter.ModeFilter(9)); fecha(n, 1.3)
paisagem('quadro1', '#d9b48a', (96, 118, 110), '#7a8a4a', 2); paisagem('quadro2', '#9fb4bd', (70, 92, 104), '#8a7a4a', 5)
def retrato(n, gente, fundo, sepia=0):
    im, d, W, H = nova(n, 120, 150, fundo)
    for (x, y, e, pele, cab, roupa, lon) in gente:
        X, Y, E = x*W, y*H, e*W; d.ellipse([X-E*1.25, Y+E*.95, X+E*1.25, Y+E*3.6], fill=roupa); d.rectangle([X-E*.25, Y+E*.6, X+E*.25, Y+E*1.2], fill=pele)
        if lon: d.ellipse([X-E*.86, Y-E*.98, X+E*.86, Y+E*1.4], fill=cab)
        else: d.ellipse([X-E*.76, Y-E*.98, X+E*.76, Y+E*.5], fill=cab)
        d.ellipse([X-E*.62, Y-E*.72, X+E*.62, Y+E*.86], fill=pele)
        for s in (-1, 1): d.ellipse([X+s*E*.26-E*.08, Y-E*.02-E*.09, X+s*E*.26+E*.08, Y-E*.02+E*.09], fill='#1a1210'); d.line([X+s*E*.4, Y-E*.24, X+s*E*.14, Y-E*.27], fill=cab, width=int(E*.08))
        d.line([X, Y, X+E*.08, Y+E*.24, X-E*.03, Y+E*.27], fill='#8a5a44', width=3); d.arc([X-E*.24, Y+E*.2, X+E*.24, Y+E*.56], 20, 160, fill='#8a3a34', width=5)
    if sepia: g = P[n][0].convert('L'); a = np.asarray(g, np.float32)[..., None]/255; P[n][0] = Image.fromarray(np.dstack([np.clip(a*np.array([235, 212, 172])+12, 0, 255), np.full(a.shape[:2], 255)]).astype(np.uint8))
    fecha(n, 1.2)
retrato('foto1', [(.32, .34, .17, '#c98f66', '#2a1c14', '#38506a', 0), (.68, .37, .16, '#d3a07c', '#3a2418', '#a8433a', 1)], '#a7b59a'); retrato('foto2', [(.5, .36, .24, '#d3a07c', '#1c1412', '#c2566e', 1)], '#d9c9a0'); retrato('foto3', [(.5, .36, .23, '#c98f66', '#1c1412', '#4a6f8a', 0)], '#8fa7b0'); retrato('foto4', [(.35, .33, .16, '#b98a68', '#777', '#333', 0), (.67, .36, .15, '#c79a7a', '#888', '#555', 1)], '#998', 1); retrato('foto5', [(.5, .38, .25, '#b57a52', '#241812', '#5a6b3a', 0)], '#7a8a94')
im, d, W, H = nova('santo', 90, 130, '#33507a'); d.ellipse([W*.18, H*.08, W*.82, H*.55], fill='#e0b84a'); d.polygon([(W*.5, H*.2), (W*.16, H), (W*.84, H)], fill='#6d8fb8'); d.polygon([(W*.5, H*.3), (W*.34, H), (W*.66, H)], fill='#e9dfc6'); d.ellipse([W*.37, H*.2, W*.63, H*.42], fill='#d9ac86'); d.ellipse([W*.43, H*.29, W*.47, H*.31], fill='#3a2a20'); d.ellipse([W*.53, H*.29, W*.57, H*.31], fill='#3a2a20'); fecha('santo', 1.5)
im, d, W, H = nova('relogio', 130, 130, '#e9dfc4')
for i in range(12): a = i*math.pi/6; cen(d, ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'][i], W/2+math.sin(a)*W*.38, H/2-math.cos(a)*H*.38, F('rozha', 27), '#2a221c')
d.ellipse([W*.03, H*.03, W*.97, H*.97], outline='#6d4a2a', width=6); fecha('relogio', 1.1)
# ---- produtos
def rotulo(n, w, h, f, fn): im, d, W, H = nova(n, w, h, f); fn(d, W, H); fecha(n, .7)
def r_miojo(d, W, H): d.ellipse([W*.1, H*.34, W*.9, H*.96], fill='#f2e3b8'); [d.arc([W*(.14+i*.05), H*(.4+i*.03), W*(.86-i*.05), H*(.9-i*.03)], 0, 360, fill='#dda53a', width=7) for i in range(6)]; cen(d, 'NÓ CEGO', W*.5, H*.15, F('lilita', 44), '#f7efdc'); cen(d, 'macarrão instantâneo', W*.5, H*.3, F('bric', 17), '#f7efdc')
rotulo('p_miojo', 110, 90, '#c5342a', r_miojo)
def r_cafe(d, W, H): d.rectangle([0, H*.24, W, H*.6], fill='#e7c56a'); cen(d, 'CAFÉ', W*.5, H*.34, F('alfa', 40), '#3a1f14'); cen(d, 'VIGÍLIA', W*.5, H*.5, F('alfa', 28), '#8a2a1e'); d.ellipse([W*.36, H*.68, W*.64, H*.9], fill='#7a4a2a'); d.line([W*.5, H*.68, W*.47, H*.9], fill='#3a1f14', width=6)
rotulo('p_cafe', 80, 110, '#4a2618', r_cafe)
def r_leite(d, W, H): d.rectangle([0, 0, W, H*.3], fill='#2f6aa8'); cen(d, 'LEITE', W*.5, H*.16, F('lilita', 44), '#fff'); cen(d, 'Mimosa', W*.5, H*.42, F('caveat', 44), '#2f6aa8'); d.ellipse([W*.25, H*.54, W*.75, H*.86], fill='#22262e'); d.ellipse([W*.34, H*.68, W*.66, H*.9], fill='#e7b9a8')
rotulo('p_leite', 80, 110, '#f4f1e8', r_leite)
def r_gua(d, W, H): d.rectangle([0, H*.3, W, H*.72], fill='#d8342a'); cen(d, 'Guaraná', W*.5, H*.42, F('caveat', 44), '#fff'); cen(d, 'JABUTI', W*.5, H*.6, F('lilita', 34), '#f4d24a')
rotulo('p_guarana', 90, 90, '#1f7a3f', r_gua)
def r_pip(d, W, H): [d.rectangle([W*i/7, 0, W*i/7+W/14, H], fill='#d8342a') for i in range(7)]; d.ellipse([W*.12, H*.28, W*.88, H*.72], fill='#f5e6b0'); cen(d, 'PIPOCA', W*.5, H*.44, F('bowlby', 24), '#b02a20'); cen(d, 'estoura já', W*.5, H*.58, F('bric', 18), '#333')
rotulo('p_pipoca', 90, 100, '#f7f2e4', r_pip)
def r_choco(d, W, H): cen(d, 'NHAC', W*.5, H*.42, F('bowlby', 44), '#f0c24a'); cen(d, 'chocolate ao leite', W*.5, H*.78, F('bric', 18), '#f0dcb8')
rotulo('p_choco', 120, 60, '#5a2a6a', r_choco)
def r_bisc(d, W, H): d.ellipse([W*.2, H*.4, W*.8, H*.95], fill='#c98a4a'); [d.ellipse([W*(.32+.14*i), H*(.5+.1*(i % 2)), W*(.36+.14*i), H*(.55+.1*(i % 2))], fill='#7a4a24') for i in range(4)]; cen(d, 'TRAQUINO', W*.5, H*.2, F('lilita', 36), '#fff')
rotulo('p_biscoito', 110, 80, '#e07a2a', r_bisc)
def r_sabao(d, W, H): d.ellipse([W*.05, H*.2, W*.95, H*.75], fill='#f4e34a'); cen(d, 'LAVA', W*.5, H*.36, F('bowlby', 38), '#1f4fa8'); cen(d, 'TUDO', W*.5, H*.56, F('bowlby', 38), '#d8342a')
rotulo('p_sabao', 90, 110, '#2f7ac9', r_sabao)
def r_arroz(d, W, H): cen(d, 'ARROZ', W*.5, H*.3, F('alfa', 38), '#f4ecd8'); cen(d, 'Dona Fartura', W*.5, H*.5, F('caveat', 34), '#f4d24a'); d.ellipse([W*.3, H*.62, W*.7, H*.88], fill='#f4ecd8')
rotulo('p_arroz', 90, 120, '#8a2a24', r_arroz)
def r_oleo(d, W, H): cen(d, 'NÃO', W*.5, H*.28, F('bowlby', 34), '#d8342a'); cen(d, 'RANGE', W*.5, H*.48, F('bowlby', 30), '#d8342a'); cen(d, 'óleo de máquina', W*.5, H*.72, F('bric', 18), '#222')
rotulo('p_oleo', 80, 90, '#f0d23e', r_oleo)
def r_gas(d, W, H): cen(d, 'GASOLINA', W*.5, H*.4, F('alfa', 32), '#f4ecd8'); cen(d, 'INFLAMÁVEL', W*.5, H*.66, F('bric', 26), '#f4d24a')
rotulo('p_gas', 110, 60, '#a82a20', r_gas)
# ---- placas
im, d, W, H = nova('placa_venda', 440, 98, '#f0e0b0'); d.rectangle([0, 0, W, 16], fill='#b5322a'); d.rectangle([0, H-16, W, H], fill='#b5322a'); cen(d, 'VENDINHA DA ZULEIDE', W*.5, H*.44, F('rozha', 72), '#1f4a3a', stroke_width=2, stroke_fill='#1f4a3a'); cen(d, 'secos, molhados e conversa fiada', W*.5, H*.77, F('caveat', 36), '#b5322a'); fecha('placa_venda', 1.4)
im, d, W, H = nova('fiado', 120, 90, '#26332c'); cen(d, 'FIADO', W*.5, H*.28, F('caveat', 58), '#f0ead6'); cen(d, 'só amanhã', W*.5, H*.68, F('caveat', 46), '#e8c86a'); fecha('fiado')
im, d, W, H = nova('aberto', 120, 60, '#c23a2a'); cen(d, 'ABERTO', W*.5, H*.5, F('bowlby', 40), '#f6ecd0'); fecha('aberto')
im, d, W, H = nova('precos', 150, 200, '#20302a'); cen(d, 'HOJE TEM', W*.5, H*.1, F('caveat', 50), '#e8c86a')
for i, (a, b) in enumerate([('Miojo', '3,00'), ('Pão', '2,00'), ('Ovos', '5,00'), ('Café', '5,00'), ('Leite', '4,00'), ('Guaraná', '4,00'), ('Gasolina', '10,00')]): d.text((24, H*.19+i*44), a, font=F('caveat', 38), fill='#f0ead6'); d.text((W-24, H*.19+i*44), b, font=F('caveat', 38), fill='#f0ead6', anchor='ra')
fecha('precos')
im, d, W, H = nova('numero', 50, 40, '#2b4f8a'); cen(d, '42', W*.5, H*.5, F('alfa', 48), '#f3efe2'); d.rectangle([3, 3, W-4, H-4], outline='#f3efe2', width=4); fecha('numero')
im, d, W, H = nova('cachorro', 100, 70, '#e8c63a'); cen(d, 'CUIDADO', W*.5, H*.25, F('bowlby', 28), '#222'); cen(d, 'COM O CACHORRO', W*.5, H*.5, F('bric', 21), '#222'); cen(d, '(ele é carente)', W*.5, H*.76, F('caveat', 26), '#222'); fecha('cachorro', 1.4)
im, d, W, H = nova('ronda', 260, 60, '#e9e6da'); cen(d, 'RONDA NOTURNA', W*.5, H*.46, F('alfa', 48), '#23406e'); d.rectangle([0, H-14, W, H], fill='#c9a22c'); fecha('ronda', .6)
im, d, W, H = nova('onibus', 60, 80, '#2b4f8a'); d.rounded_rectangle([W*.2, H*.16, W*.8, H*.6], 12, fill='#f3efe2'); d.rectangle([W*.27, H*.23, W*.73, H*.4], fill='#2b4f8a'); d.ellipse([W*.27, H*.55, W*.42, H*.66], fill='#f3efe2'); d.ellipse([W*.58, H*.55, W*.73, H*.66], fill='#f3efe2'); cen(d, 'ÔNIBUS', W*.5, H*.82, F('bric', 26), '#f3efe2'); fecha('onibus')
im, d, W, H = nova('banca', 260, 50, '#1f6a4a'); cen(d, 'JORNAIS E REVISTAS', W*.5, H*.52, F('alfa', 40), '#f0e0b0'); fecha('banca', 1.3)
im, d, W, H = nova('jornal', 120, 160, '#e6dfcc'); cen(d, 'O DIÁRIO DA VILA', W*.5, H*.07, F('rozha', 27), '#222'); d.line([10, H*.12, W-10, H*.12], fill='#222', width=3); cen(d, 'APAGÃO ENTRA', W*.5, H*.18, F('alfa', 24), '#222'); cen(d, 'NA QUINTA NOITE', W*.5, H*.25, F('alfa', 22), '#222'); d.rectangle([20, H*.31, W-20, H*.58], fill='#55524a'); d.polygon([(W*.4, H*.58), (W*.47, H*.36), (W*.53, H*.36), (W*.6, H*.58)], fill='#22211e')
for i in range(12): d.line([20, H*(.62+i*.028), W-20-R.integers(0, 60), H*(.62+i*.028)], fill='#77736a', width=3)
fecha('jornal')
for k, (a, b, c) in enumerate([('FOFOCA', '#d84a7a', '#f7e6c0'), ('PESCA', '#2f7a8a', '#f0d26a'), ('MOTOR', '#26282e', '#e0502a'), ('CROCHÊ', '#e0b0a0', '#7a2f3a')]): im, d, W, H = nova(f'rev{k}', 70, 95, b); cen(d, a, W*.5, H*.13, F('bowlby', 27), c); d.ellipse([W*.24, H*.3, W*.76, H*.72], fill=c); d.ellipse([W*.38, H*.42, W*.62, H*.66], fill=b); [d.line([14, H*(.8+i*.05), W-14-i*20, H*(.8+i*.05)], fill=c, width=5) for i in range(3)]; fecha(f'rev{k}')
im, d, W, H = nova('placa_carro', 80, 28, '#d9d6ca'); cen(d, 'NOI-0600', W*.5, H*.56, F('bric', 30), '#222'); fecha('placa_carro')
im, d, W, H = nova('pixo', 200, 90, (0, 0, 0, 0)); d.line([(20, 150), (60, 30), (90, 150), (130, 30), (150, 150), (200, 40), (240, 40), (210, 95), (250, 150), (290, 30), (290, 150), (340, 90), (290, 80)], fill='#23252c', width=10, joint='curve')
im, d, W, H = nova('lombadas', 256, 60, '#2a1c14'); x = 6; r = np.random.default_rng(3)
while x < W-20: w = int(r.integers(14, 34)); h = int(H*r.uniform(.68, .97)); c = ['#8c3b2e', '#33534f', '#c99a4a', '#e2d6bd', '#3e4a63', '#6d7d4f', '#7a3f5a', '#2b2b30'][r.integers(8)]; d.rectangle([x, H-h, x+w, H], fill=c); d.rectangle([x+3, H-h+10, x+w-3, H-h+14], fill='#e8d8a8'); d.line([x+w/2, H-h+24, x+w/2, H-18], fill='#e8d8a8', width=3); x += w+2
fecha('lombadas')
im, d, W, H = nova('teclado', 200, 70, '#26272c')
for j in range(5):
    x = 8
    while x < W-20: w = 24 if j < 4 else (150 if 90 < x < 120 else 30); d.rounded_rectangle([x, 8+j*26, min(W-6, x+w-4), 8+j*26+21], 4, fill='#3b3d45'); x += w
fecha('teclado', .5)
im, d, W, H = nova('micro_painel', 50, 130, '#23252a'); d.rectangle([12, 16, W-12, 56], fill='#0d2a1c'); cen(d, '0:14', W*.5, 36, F('bric', 26), '#5affa0'); [d.rounded_rectangle([14+(i % 3)*26, 76+(i//3)*30, 14+(i % 3)*26+20, 76+(i//3)*30+20], 4, fill='#4a4d55') for i in range(12)]; d.rounded_rectangle([14, 208, W-14, 240], 6, fill='#7a2a22'); fecha('micro_painel', .5)
im, d, W, H = nova('blocos', 160, 40, '#d9b26a')
for i, (l, c) in enumerate(zip('ABCZ', ['#b83a30', '#2f6aa8', '#3f7a4a', '#c97a2a'])): d.rectangle([i*W/4+3, 3, (i+1)*W/4-3, H-3], fill='#e9d7ab', outline=c, width=8); cen(d, l, (i+.5)*W/4, H*.5, F('alfa', 48), c)
fecha('blocos')
im, d, W, H = nova('quadro_luz', 90, 110, '#8f938e'); cen(d, '1', W*.25, H*.16, F('alfa', 40), '#23252a'); cen(d, '2', W*.75, H*.16, F('alfa', 40), '#23252a'); cen(d, 'GERADOR', W*.5, H*.88, F('bric', 27), '#23252a'); d.polygon([(W*.5, H*.3), (W*.38, H*.55), (W*.5, H*.55), (W*.46, H*.76), (W*.64, H*.47), (W*.52, H*.47), (W*.58, H*.3)], fill='#d8b02a'); fecha('quadro_luz', 1.4)
im, d, W, H = nova('vitrola', 90, 90, '#1a1a1e'); [d.ellipse([W*(.05+i*.045), H*(.05+i*.045), W*(.95-i*.045), H*(.95-i*.045)], outline='#2c2c33', width=3) for i in range(8)]; d.ellipse([W*.33, H*.33, W*.67, H*.67], fill='#c9553a'); d.ellipse([W*.47, H*.47, W*.53, H*.53], fill='#111')
im, d, W, H = nova('pipa', 130, 130, '#d8342a'); d.polygon([(0, 0), (W, 0), (0, H)], fill='#f0c23e'); d.polygon([(W*.5, H*.5), (W, 0), (W, H)], fill='#2f6aa8'); d.line([0, 0, W, H], fill='#5a4030', width=5); d.line([W, 0, 0, H], fill='#5a4030', width=5); fecha('pipa', .6)
im, d, W, H = nova('radio', 110, 60, '#7a2f26'); [d.line([14+i*9, 16, 14+i*9, H-16], fill='#2a1512', width=5) for i in range(11)]; d.rectangle([W*.55, 18, W-16, 56], fill='#e9dcae'); [d.line([W*.57+i*9, 24, W*.57+i*9, 40], fill='#333', width=2) for i in range(9)]; d.ellipse([W*.62, H*.58, W*.74, H*.84], fill='#d9c79c'); d.ellipse([W*.8, H*.58, W*.92, H*.84], fill='#d9c79c'); fecha('radio')
im, d, W, H = nova('olho', 64, 64, '#e9e2d2'); cx = W/2; r = np.random.default_rng(1)
for i in range(16): a = r.uniform(0, 6.28); d.line([cx+math.cos(a)*62, cx+math.sin(a)*62, cx+math.cos(a+.1)*46, cx+math.sin(a+.1)*46], fill='#c98a7a', width=1)
d.ellipse([cx-25, cx-25, cx+25, cx+25], fill='#3a2416'); [d.line([cx, cx, cx+math.cos(i*.4)*22, cx+math.sin(i*.4)*22], fill='#6d4628', width=2) for i in range(16)]; d.ellipse([cx-13, cx-13, cx+13, cx+13], fill='#080606'); d.ellipse([cx+4, cx-15, cx+12, cx-7], fill='#fffaf0')
im, d, W, H = nova('branco', 16, 16, '#ffffff')
# ---- empacota
L = 1024; ordem = sorted(P, key=lambda n: -P[n][2]); x = y = alt = 4; pos = {}
for n in ordem:
    _, w, h = P[n]
    if x+w+4 > L: x = 4; y += alt+8; alt = 0
    pos[n] = (x, y, w, h); x += w+8; alt = max(alt, h)
A = y+alt+4; A = 1024 if A <= 1024 else int(math.ceil(A/8)*8); print('altura', y+alt, A)
S = 2; at = Image.new('RGBA', (L*S, A*S), (128, 120, 110, 255))
for n in ordem:
    x, y, w, h = pos[n]; im = P[n][0].resize((w*S, h*S), Image.LANCZOS); b = im.resize((w*S+8, h*S+8)); at.paste(b, (x*S-4, y*S-4)); at.paste(im, (x*S, y*S))
at.save('../tex/papeis.webp', quality=86, method=6); at.convert('RGB').resize((L, A)).save('/tmp/papeis.png')
json.dump({n: [x/L, y/A, (x+w)/L, (y+h)/A] for n, (x, y, w, h) in pos.items()}, open('papeis.json', 'w')); print(os.path.getsize('../tex/papeis.webp')//1024, 'KB')
