from base_som import *; import json
pi = np.pi
def batida(f=90, d=.35, hi=900): t = tempo(d); return np.sin(2*pi*(f*t+f*.5*.03*(1-np.exp(-t/.03))))*np.exp(-t/(d*.22))+ruido(d, 60, hi)*np.exp(-t/.02)*.6
def madeira(f, d=.35, g=1): return modos(d, [(f, 1, .12), (f*2.31, .5, .07), (f*3.87, .3, .045), (f*5.6, .16, .03)], estalo=.4*g)
def ferro(f, d=1.2, g=1): return modos(d, [(f, .6, .5), (f*2.76, .8, .7), (f*5.4, .5, .5), (f*8.93, .3, .3), (f*3.4, .3, .4), (f*13.3, .14, .16)], estalo=.5*g)
def louca(f, d=.7): return modos(d, [(f, 1, .28), (f*1.53, .5, .2), (f*2.62, .6, .16), (f*4.1, .35, .1), (f*6.3, .2, .05)], estalo=.25)
def estalos(d, taxa, f0, f1, r=.012):
    y = np.zeros(int(d*SR)); n = rng.poisson(d*taxa)
    for _ in range(n):
        i = rng.integers(0, len(y)-1); f = np.exp(rng.uniform(np.log(f0), np.log(f1))); L = int(r*6*SR); t = np.arange(L)/SR; g = np.sin(2*pi*f*t+rng.uniform(0, 6))*np.exp(-t/r)*rng.uniform(.15, 1)**2; k = min(L, len(y)-i); y[i:i+k] += g[:k]
    return y
# ---- gravações de verdade ----
grava('ronco1', real('3-151557-A', 1.82, 3.02, 1.4)); grava('ronco2', real('3-151557-B', 1.4, 3.15, 1.4)); grava('ronco3', real('5-233312-A', 3.18, 4.7, 1.8)); grava('sopro', filtro(real('1-20545-A', 2.62, 3.9, 1), 200, 3500), .5)
for i, (n, a, b) in enumerate([('2-140841-A', 0, 1.4), ('3-144510-A', 0, 1.3), ('4-261068-A', .8, 2.3)]): grava(f'bate{i+1}', sala(real(n, a, b), .2, .18), .95)
R = [real('1-51805-D', 2.2, 3.75, 1.2), real('1-51805-F', 1.8, 2.95, 1.2), real('1-51805-B', .3, 1.75, 1.2), real('1-51805-A', .78, 1.95, 1.2)]
trinco = lambda: soma(.3, (0, madeira(310, .2), .5), (.012, ferro(900, .25), .12), (.05, madeira(190, .25), .8))
fecha = real('2-118625-A', .47, 1.4)
for i, r in enumerate(R): grava(f'porta{i+1}', sala(soma(len(r)/SR+.4, (.0, trinco(), .55), (.1, filtro(tom(r, .84), 180, 5200), .55), (len(r)/SR*1.02, trinco(), .5)), .16, .12), .8)
grava('portafecha', filtro(fecha, 40, 4000), .8); grava('portao', sala(soma(2.2, (0, ferro(420, 1), .4), (.08, filtro(tom(R[1], 1.25), 500), .5), (1.35, ferro(260, .9), .8), (1.42, ferro(510, .7), .4)), .1, .05))
for i, (a, b) in enumerate([(.2, .7), (.92, 1.28), (1.95, 2.55), (3.58, 4.25)]): grava(f'range{i+1}', filtro(tom(real('3-103401-A', a, b, 1.5), .78), 90, 3200), .75)
for i, a in enumerate([.56, 1.17, 1.8, 2.42, 3.05, 3.67]): grava(f'pp{i+1}', filtro(tom(real('4-198962-B', a, a+.42, 1), .9), 30, 2600), .85, '48k')
for i, a in enumerate([.21, .87, 1.66, 2.32, 2.9]): grava(f'pm{i+1}', filtro(tom(real('4-198962-A', a, a+.42, 1), 1.12), 60, 4200), .7, '48k')
for i, a in enumerate([.52, 1.08, 1.68, 2.24, 2.83, 3.3]): grava(f'pe{i+1}', filtro(real('5-51149-A', a, a+.5, 1), 35, 3400), .85, '48k')
for i in range(5): # pé descalço: palma do pé no taco
    t = tempo(.22); y = np.sin(2*pi*rng.uniform(62, 78)*t)*np.exp(-t/.03)*.8+ruido(.22, 120, 900)*np.exp(-t/.022)*.9+ruido(.22, 1400, 4200)*np.exp(-np.abs(t-.018)/.012)*.10; grava(f'pd{i+1}', borda(y, .003), .7, '48k')
for i, a in enumerate([2.02, 2.82, 3.55, 4.2]): grava(f'pg{i+1}', filtro(real('4-218304-B', a, a+.4), 120), .6, '48k')
d = real('5-182404-A', .8, 4.98); d = np.concatenate([d, filtro(tom(d[-int(1.6*SR):], .8), 300, 3500)*np.linspace(.8, 0, int(np.ceil(1.6*SR/.8)))[:len(tom(d[-int(1.6*SR):], .8))]]); grava('descarga', sala(d, .3, .15), .85)
A = limpa(real('3-108451-A', 1.15, 4.98), 1); grava_laco('enche', filtro(A, 150), .6); grava('agua', borda(soma(1.6, (0, filtro(A[:int(1.5*SR)], 150), 1), (0, trinco(), .1)), .05, .4), .6)
for i, (a, b) in enumerate([(1.18, 1.72), (2.62, 3.2), (4.05, 4.6)]): grava(f'gole{i+1}', tom(real('1-87565-A', a, b, 1.5), 1.12), .6)
grava('lata', real('2-144031-A', .15, 1.25), .7); grava('mastiga', real('3-169907-A', 1.6, 3.6, 1.5), .5); grava('tosse', tom(real('4-169726-A', 0, 1.1), 1.22), .8); grava('tosse_mae', real('2-87412-A', 0, 2.2), .7)
P = real('3-112557-A', 2.45, 4.98, 1); grava_laco('respira', P, .5); grava('puxaAr', filtro(real('2-54962-A', 0, 1.3, 1), 250), .5)
grava('tic', real('4-198965-A', .02, .22, 1), .5); grava('tac', real('4-198965-A', .27, .5, 1), .5); K = real('4-179984-A', 1.0, 2.38); grava('sino', sala(filtro(K, 60, 5200), .35, .25, 3000), .85)
grava_laco('grilos', filtro(real('4-202749-A', 0, 5), 900), .5, .8); grava_laco('grilo2', filtro(limpa(real('3-134802-A', 0, 5), 1.2), 2500), .4, .6); grava_laco('vento', filtro(real('3-117504-A', 0, 5), 60, 2200), .5, 1.0)
mo = real('3-119455-A', 0, 5); grava_laco('gerador', filtro(mo, 45, 5200), .7, .5); vt = real('4-186936-A', 0, 5); grava_laco('viatura', filtro(vt, 40, 3000), .7, .4); ca = real('5-243783-A', 0, 5); grava_laco('carro', filtro(ca, 50, 4200), .7, .5); tr = tom(real('3-128160-A', 0, 5), .8); n = len(tr); grava('caminhao', filtro(tr*np.exp(-((np.arange(n)/SR-3)/1.25)**2)+soma(n/SR, (2.7, batida(48, .9, 300), .25), (3.0, batida(55, .7, 300), .2)), 30, 2600), .85)
grava('buzina', real('4-175855-A', .14, 1.2), .8); grava('sirene', real('2-70938-A', 0, 3.4), .7); grava('cao1', sala(filtro(real('4-191687-A', .2, 1.4), 250, 2600), .5, .5), .6); grava('cao2', sala(filtro(real('2-118964-A', .05, 1.2), 250, 2400), .5, .5), .6); grava('galo', sala(filtro(real('3-154957-A', 0, 3.4), 250, 5000), .6, .35), .6); grava('passaros', real('2-122616-A', 0, 5), .5); grava('gato', filtro(real('5-214759-A', 0, 1.6), 200, 4000), .4)
C = real('4-202298-A', 1.12, 1.24); grava('clique', C, .6); grava('interruptor', soma(.2, (0, tom(real('4-202298-A', 2.62, 2.74), .6), 1), (.004, madeira(520, .12), .35)), .6)
riso = filtro(real('1-33658-A', 0, 1.6), 300, 3000); palma = filtro(real('3-130330-A', 0, 3.1), 300, 4000)
# ---- objetos ----
t = tempo(.5); grava('mola', filtro(soma(.75, *[(rng.uniform(0, .4), modos(.35, [(f, 1, .12), (f*2.1, .5, .08)], a=.012, estalo=.05), .5) for f in (233, 311, 287, 402)], (0, ruido(.6, 200, 1800)*np.sin(np.linspace(0, pi, int(.6*SR)))**2, .35)), 90, 3500), .5)
for i in range(2): x = ruido(.55, 500, 5200)*(np.sin(np.linspace(0, pi, int(.55*SR)))**1.5)*(1+.6*np.sin(tempo(.55)*2*pi*rng.uniform(9, 14))); grava(['pano', 'pano2'][i], x, .45)
def ranhura(d, f, n, k=1): return soma(d, *[(d*.75*i/n, madeira(f*(1+i*.012*k), .08), .7) for i in range(n)])
pega = lambda g0, g1, d: (lambda r: np.interp(np.cumsum(r) % (len(mo)-2), np.arange(len(mo)), mo))(np.linspace(g0, g1, int(d*SR)))
grava('puxada', soma(.75, (0, ranhura(.42, 260, 15), .7), (.0, ruido(.4, 300, 2500)*np.linspace(1, 0, int(.4*SR)), .15), (.36, pega(.55, .3, .35)*np.linspace(1, 0, int(.35*SR)), 1.2)))
grava('corda', soma(1.9, (0, ranhura(.42, 270, 16), .5), (.34, filtro(pega(.45, 1.0, 1.5), 45, 4500)*np.minimum(1, tempo(1.5)*5)*np.minimum(1, (1.5-tempo(1.5))*2), 1.1)))
grava('gerMorre', filtro(pega(1.0, .12, 1.8), 35, 3500)*np.linspace(1, .1, int(1.8*SR))); grava('chave', sala(soma(.8, (0, ferro(210, .7), .9), (.02, batida(85, .3), .8), (.09, ferro(480, .4), .35)), .12, .15), .9)
z = tempo(1.8); grava('apagao', soma(2.0, (0, batida(70, .4), .9), (.02, np.sin(2*pi*np.cumsum(118*np.exp(-z/.7)+14)/SR)*np.exp(-z/.75)*(1+.4*np.sin(2*pi*np.cumsum(236*np.exp(-z/.7))/SR)), .7), (.01, ferro(330, .5), .25)), .85); grava('luzVolta', soma(1.1, (0, tom(C, .5), .6), (.03, np.sin(2*pi*119*tempo(1))*np.minimum(1, tempo(1)*3)*np.linspace(1, 0, SR), .35), (.05, estalos(.5, 26, 1500, 5000, .003), .3)), .5)
grava('fraco', soma(1.3, (0, filtro(pega(1, .6, .5), 60, 2500), .8), (.45, filtro(pega(.6, .95, .4), 60, 2500), .7), (.8, filtro(pega(.9, .5, .45), 60, 2500), .7)), .5)
grava('ratoeira', soma(.6, (0, madeira(620, .3), 1.2), (.001, batida(150, .15, 3000), .9), (.004, modos(.45, [(1830, .4, .25), (2710, .3, .3), (4120, .2, .2)]), .5), (.05, madeira(410, .2), .4)), .98); q = tempo(.34); pt = lambda f: np.tanh(2.2*np.sin(2*pi*np.cumsum(f*(1+.35*np.sin(np.linspace(0, pi, len(q)))))/SR))*(np.sin(np.linspace(0, pi, len(q)))**.6)*(1+.35*rng.standard_normal(len(q))); grava('patinho', filtro(soma(.8, (0, pt(720), .8), (.38, pt(610), .5)), 500, 4500), .7)
grava('grana', soma(.7, *[(rng.uniform(0, .3), modos(.35, [(f, .7, .16), (f*2.6, .5, .1), (f*4.4, .3, .07)], estalo=.12), .5) for f in (3120, 3680, 2890, 4210)], (0, ruido(.35, 2000, 9000)*np.sin(np.linspace(0, pi, int(.35*SR)))**2, .10)), .4)
fr = filtro(estalos(4, 420, 1800, 8500, .0016)+ruido(4, 2500, 9000)*.10, 900)+filtro(real('3-158476-A', 0, 4), 100)*.6; grava_laco('frita', fr, .4); bo = np.zeros(4*SR)
for _ in range(130): i = rng.uniform(0, 3.8); f = rng.uniform(180, 620); L = tempo(.09); bo += soma(4, (i, np.sin(2*pi*(f*L+f*2.2*L**2*3))*np.exp(-L/.022), rng.uniform(.2, 1)))
grava_laco('ferve', bo+ruido(4, 200, 1600)*.05, .45); grava('fogo', soma(.9, (0, tom(C, .8), .5), (.09, tom(C, .8), .5), (.16, ruido(.6, 90, 900)*np.exp(-tempo(.6)/.16), .9)), .5)
w = tempo(3); grava_laco('microondas', filtro(np.sin(2*pi*120*w)*.5+np.sin(2*pi*240*w+.4)*.22+np.sin(2*pi*360*w)*.1+ruido(3, 150, 1500)*.13, 60), .35); grava('microLiga', soma(.5, (0, trinco(), .9), (.1, madeira(230, .2), .4)), .5)
def bip(f, d): u = tempo(d); return (np.sin(2*pi*f*u)+.18*np.sin(2*pi*f*2*u)+.1*np.sin(2*pi*f*3*u))*np.minimum(1, u*400)*np.minimum(1, (d-u)*400)
grava('bip', sala(soma(1.0, (0, bip(2010, .16), 1), (.3, bip(2010, .16), 1), (.6, bip(2010, .22), 1)), .15, .25), .75); u = tempo(1.15); vib = 1+.012*np.sin(2*pi*6.3*u); ap = (np.sin(2*pi*np.cumsum(2350*vib)/SR)+.5*np.sin(2*pi*np.cumsum(2790*vib)/SR)+ruido(1.15, 2000, 5200)*.35)*np.minimum(1, u*5)*np.minimum(1, (1.15-u)*9); grava('apito', ap, .8)
grava('prato', soma(.8, (0, louca(840), .7), (.03, madeira(280, .2), .4), (.11, louca(1130, .4), .25)), .5); grava('caixa', soma(1.3, (0, ferro(1480, 1.2), .5), (.03, madeira(260, .3), .9), (.09, ranhura(.3, 340, 7), .4)), .6); grava('tapa', soma(.35, (0, batida(120, .3, 2600), 1), (0, ruido(.12, 900, 6000)*np.exp(-tempo(.12)/.012), .8), (.0, madeira(230, .25), .4)), .9)
grava('tranca', soma(.4, (0, ferro(1250, .2), .3), (.06, madeira(420, .2), .8), (.065, ferro(760, .25), .35)), .5); grava('canal', soma(.7, (0, madeira(340, .2), .9), (.04, ferro(620, .2), .2), (.05, ruido(.42, 600, 7000)*np.linspace(1, 0, int(.42*SR))**2, .35)), .6); grava('chiado', ruido(.32, 500, 8000)*np.linspace(1, 0, int(.32*SR))**2, .4)
grava('geladeira', soma(.8, (0, ruido(.12, 200, 1500)*np.exp(-tempo(.12)/.03), .7), (.03, batida(110, .2, 700), .5), (.15, louca(1900, .3), .08), (.24, louca(2300, .3), .06)), .4); grava('gas', bo[:int(2.2*SR)]*np.minimum(1, (2.2-tempo(2.2))*4), .5); grava('derrama', soma(1.2, (0, filtro(A[:int(1*SR)], 300), 1), (.05, estalos(1, 60, 500, 2500, .01), .4)), .6)
grava('susurro', borda(ruido(.6, 900, 5000)*np.sin(np.linspace(0, pi, int(.6*SR)))**2, .02, .1), .3); grava('ouviu', soma(1.0, (0, batida(58, .7, 240), 1), (.02, modos(.9, [(311, .3, .5), (466.8, .25, .5)], a=.08, estalo=0), .4)), .6); grava('ufa', filtro(real('4-205526-B', .2, 1.5, 1), 250, 4500)*np.linspace(1, .2, int(1.3*SR)), .4)
grava('arromba', sala(soma(1.4, (0, batida(62, .6, 2200), 1.2), (.0, madeira(140, .5), 1), (.05, estalos(.5, 50, 300, 2600, .008), .9), (.3, madeira(210, .4), .6), (.42, ferro(640, .6), .25)), .25, .25), 1.0); grava('batida', soma(1.6, (0, batida(52, .8, 1500), 1.3), (.01, ferro(170, 1), .5), (.04, estalos(.9, 70, 900, 6500, .012), .35)), 1.0)
grava('ai', tom(real('5-204604-A', 0, .5), 1.3), .5)
# ---- sustos: corda, arco e vidro molhado ----
def arco(f, d, sobe=.06, tr=5.5):
    u = tempo(d); v = 1+.006*np.sin(2*pi*tr*u+rng.uniform(0, 6))*np.minimum(1, u*2)+np.cumsum(rng.standard_normal(len(u)))*1.2e-6; ph = 2*pi*np.cumsum(f*v)/SR; y = sum(np.sin(ph*k+rng.uniform(0, 6))*(1/k**1.15)*(1+.5*np.sin(k*1.9)) for k in range(1, 15) if f*k < 9000); return (y+ruido(d, 1200, 6500)*.12)*np.minimum(1, u/sobe)
cl = lambda L, d, sobe: sum(arco(f*rng.uniform(.994, 1.006), d, sobe) for f in L)
u = tempo(2.6); grava('susto1', sala(soma(2.6, (0, cl([466, 494, 523, 988, 1047, 1108], 1.5, .015)*np.exp(-tempo(1.5)/.45), .35), (0, batida(46, 1.2, 500), 1.6)), .4, .3), .95); grava('viu', sala(soma(2.8, (0, cl([233, 247, 370, 392, 740, 784], 2.2, .012)*np.exp(-tempo(2.2)/.7), .4), (0, batida(41, 1.4, 400), 1.9), (.32, batida(41, 1.2, 400), 1.2)), .4, .3), .95); grava('pego', sala(soma(2.6, (0, cl([117, 124, 185, 554, 587, 622, 1175], 2.2, .008)*np.exp(-tempo(2.2)/.55), .4), (0, batida(38, 1.6, 900), 2.4), (.05, estalos(.4, 40, 200, 1500, .01), .5)), .35, .3), 1.0)
b = lambda: soma(.9, (0, batida(47, .3, 180), 1), (.24, batida(42, .32, 160), .7)); grava('coracao', b(), .9)
# ---- celular ----
def tecla(f, d=.5): return modos(d, [(f, 1, .3), (f*3.93, .35, .09), (f*9.2, .1, .03)], estalo=.06)
N = [(0, 76), (.18, 79), (.36, 83), (.54, 88), (.9, 86), (1.08, 83), (1.26, 79), (1.44, 81)]; tq = soma(2.4, *[(a, tecla(440*2**((m-69)/12)), .8) for a, m in N], *[(a, tecla(440*2**((m-57)/12)), .25) for a, m in N]); vb = tempo(2.4); zz = np.sin(2*pi*158*vb+np.sin(2*pi*61*vb)*.8)*((vb % 1.2) < .75)*.35+ruido(2.4, 300, 2200)*((vb % 1.2) < .75)*.05; grava_laco('toque', np.concatenate([filtro(tq, 500, 5000)+filtro(zz, 90, 3000), np.zeros(int(.02*SR))]), .8, .02); grava('ok', soma(.7, (0, tecla(1318), .6), (.11, tecla(1760), .6)), .4); grava('bloqFim', soma(.9, (0, tecla(988), .6), (.16, tecla(740), .6)), .4); grava('jogoPonto', tecla(1568, .22), .3); grava('jogoPerde', soma(.6, (0, tecla(523, .4), .7), (.13, tecla(392, .4), .7)), .3)
# ---- TV pela caixinha de madeira ----
grava('tv_plateia', soma(6, (0, palma, .8), (2.6, riso, 1.3), (3.9, palma[:int(2*SR)], .5)), .6)
json.dump({'lacos': LACOS}, open(SAI+'/lacos.json', 'w')); json.dump(creditos(), open(SAI+'/creditos.json', 'w'), ensure_ascii=False); print(len(os.listdir(SAI)), sum(os.path.getsize(SAI+'/'+f) for f in os.listdir(SAI))//1024, 'KB')
