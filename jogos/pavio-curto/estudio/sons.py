"""Sons do paiol: gravações livres (CC0) recortadas e objetos calculados, batidos, raspados e soprados."""
from base_som import *; import json
pi = np.pi; os.makedirs(SAI, exist_ok=True)
def batida(f=90, d=.35, hi=900, q=.5): t = tempo(d); return np.sin(2*pi*(f*t+f*q*.04*(1-np.exp(-t/.04))))*np.exp(-t/(d*.22))+ruido(d, 60, hi)*np.exp(-t/.02)*.5
def madeira(f, d=.35, g=1): return modos(d, [(f, 1, .12), (f*2.31, .5, .07), (f*3.87, .3, .045), (f*5.6, .16, .03)], estalo=.4*g)
def ferro(f, d=1.2, g=1): return modos(d, [(f, .6, .5), (f*2.76, .8, .7), (f*5.4, .5, .5), (f*8.93, .3, .3), (f*3.4, .3, .4)], estalo=.5*g)
def cristal(f, d=1.4): return modos(d, [(f, 1, 1.1), (f*2.32, .5, .7), (f*4.25, .3, .4), (f*6.6, .15, .2)], estalo=.12)
def sobe(d, a=.3): u = np.linspace(0, 1, int(d*SR)); return np.minimum(1, u/a)*np.minimum(1, (1-u)/(1-a))
def estalos(d, taxa, f0, f1, r=.012):
    y = np.zeros(int(d*SR))
    for _ in range(rng.poisson(d*taxa)):
        i = rng.integers(0, len(y)-1); f = np.exp(rng.uniform(np.log(f0), np.log(f1))); L = int(r*6*SR); t = np.arange(L)/SR; g = np.sin(2*pi*f*t+rng.uniform(0, 6))*np.exp(-t/r)*rng.uniform(.15, 1)**2; k = min(L, len(y)-i); y[i:i+k] += g[:k]
    return y
def varre(d, f0, f1, larg=.35): # sopro cujo tom anda: ruído em faixa que se move
    n = int(d*SR); x = rng.standard_normal(n); y = np.zeros(n); w = 2048; j = np.hanning(w)
    for i in range(0, n-w, w//4): f = f0*(f1/f0)**(i/n); X = np.fft.rfft(x[i:i+w]*j); q = np.fft.rfftfreq(w, 1/SR); y[i:i+w] += np.fft.irfft(X*np.exp(-(np.log(np.maximum(q, 1)/f)/larg)**2))*j
    return y/(np.abs(y).max()+1e-9)
def cano(d, g=1): # ressonância do canhão de ferro
    return modos(d, [(118, 1, .7), (187, .7, .5), (296, .5, .5), (437, .35, .4), (702, .2, .3)], a=.004, estalo=0)*g
if __name__ == '__main__':
    for f in os.listdir(SAI): os.remove(SAI+'/'+f)
    # catraca do prato, bala pousando, madeira
    for i, f in enumerate([640, 700, 590]): grava(f'catraca{i+1}', soma(.22, (0, madeira(f, .12), .8), (.008, ferro(f*1.9, .16), .22), (.0, batida(120, .15), .4)), .6, '48k')
    for i, f in enumerate([330, 355, 310]): grava(f'pousa{i+1}', sala(soma(.5, (0, ferro(f, .45, .5), .5), (0, batida(105, .3), .9), (.06, ferro(f*1.02, .3, .3), .16)), .08, .1), .7, '48k')
    for i, f in enumerate([210, 236, 188]): grava(f'madeira{i+1}', sala(soma(.35, (0, madeira(f, .3), 1), (.002, batida(90, .2), .5)), .08, .1), .7, '48k')
    # canhão: pancada grave, estouro gravado de fogos, ferro cantando e o forte devolvendo o eco
    fg = [filtro(real('1-160563-A', 2.28, 3.7), 40, 3200), filtro(tom(real('2-117616-A', 0, 1.2), .72), 40, 3000)]
    for i in range(2):
        t = tempo(1.6); g = np.tanh(3*(np.sin(2*pi*(41*t+6.5*(1-np.exp(-t/.05))))*np.exp(-t/.30)+ruido(1.6, 40, 1700)*np.exp(-t/.07)*.9)); u = tempo(1.4); y = soma(2.6, (0, g, .7), (.004, ruido(1.4, 260, 2600)*(np.exp(-u/.05)+.35*np.exp(-u/.28)), .55), (0, norma(fg[i], 1), .8), (.0, ruido(.05, 800, 7000)*np.exp(-tempo(.05)/.012), .5), (.02, cano(1.3), .10), (.05, filtro(estalos(1.2, 70, 300, 1800)*np.exp(-tempo(1.2)/.4), 200), .25)); grava(f'boom{i+1}', sala(np.tanh(y*1.4), .75, .5, 1600), .98, '80k')
    # vazia: a escorva queima, o cano tosse e fica quieto
    for i, k in enumerate([1, 1.12]): grava(f'seco{i+1}', sala(soma(1.0, (0, ferro(410*k, .5, 1), .35), (.004, madeira(260*k, .2), .7), (.03, ruido(.4, 900, 5200)*np.exp(-tempo(.4)/.07), .22), (.05, varre(.6, 700*k, 220)*np.exp(-tempo(.6)/.16), .5), (.05, cano(.6), .10)), .18, .2), .8, '56k')
    grava('trovao1', filtro(real('5-156999-A', 1.05, 4.9, .6), 30, 2200), .85, '56k'); grava('trovao2', filtro(real('4-161519-A', 1.6, 4.9, .5), 30, 1800), .85, '56k')
    for i, (n, a, b, k) in enumerate([('1-51805-D', 2.2, 3.75, .8), ('1-51805-F', 1.8, 2.95, .74), ('1-51805-B', .3, 1.75, .8)]): grava(f'range{i+1}', filtro(tom(real(n, a, b, 1.2), k), 90, 4200), .6, '48k')
    for i, f in enumerate([520, 470]): grava(f'cai{i+1}', sala(soma(.8, (0, ferro(f, .4), .5), (0, madeira(190, .2), .8), (.11, ferro(f*1.02, .3), .3), (.12, madeira(205, .15), .4), (.19, ferro(f*.99, .2), .16), (.24, ruido(.35, 300, 1500)*sobe(.35), .05)), .08, .12), .6, '48k')
    grava('entra', sala(soma(.7, (0, ferro(270, .3), .3), (.03, ruido(.25, 200, 1400)*sobe(.25, .2), .25), (.2, ferro(196, .5), .55), (.2, batida(84, .3), .8), (.2, cano(.4), .2)), .12, .18), .75, '48k')
    # fogo e ar
    d = .75; t = tempo(d); grava('acende', soma(.8, (0, ruido(.16, 1500, 8000)*np.linspace(.3, 1, int(.16*SR))**2*(.6+.4*np.sign(np.sin(tempo(.16)*2*pi*63))), .28), (.13, varre(.5, 500, 1700, .5)*np.exp(-tempo(.5)/.13), .8), (.15, estalos(.5, 45, 1200, 5200, .004), .3)), .6, '48k')
    grava('sopro', soma(1.1, (0, varre(.45, 1100, 500, .5)*sobe(.45, .25), .8), (.36, varre(.7, 2600, 900, .5)*np.exp(-tempo(.7)/.2), .16)), .55, '48k')
    F = real('3-158476-A', 0, 5); n = len(F); ch = ruido(n/SR, 2400, 7600)*(.75+.25*np.interp(tempo(n/SR), np.arange(0, 6, .06), rng.uniform(0, 1, 100))); grava_laco('l_pavio', norma(filtro(F, 500, 7000), .8)*.55+norma(ch, .5)*.6+estalos(n/SR, 38, 900, 6000, .004)[:n]*.5, .6, .3)
    c1 = filtro(real('3-157487-A', 0, 5), 60, 2600); c2 = filtro(real('1-29561-A', 0, 5), 300, 4200); m = min(len(c1), len(c2)); grava_laco('l_chuva', norma(c1[:m], .6)+norma(c2[:m], .45)*.8, .5, .9, '56k')
    grava_laco('l_mar', filtro(tom(real('2-133863-A', 0, 5), .55), 40, 1500), .6, 1.4, '48k')
    # itens
    grava('vidro', sala(filtro(real('3-203371-A', 0, 1.3), 300), .1, .12), .8, '64k'); grava('cristal', sala(soma(1.7, (0, cristal(1180), .6), (.02, madeira(300, .15), .4), (.09, cristal(1190, 1.2), .15)), .2, .2), .6, '56k')
    grava('gancho', sala(soma(1.0, (0, ferro(620, .4), .3), (.06, varre(.5, 500, 1300, .25)*sobe(.5, .7)*(1+.7*np.sin(tempo(.5)*2*pi*44)), .3), (.55, ferro(350, .4), .7), (.55, madeira(230, .2), .5)), .1, .15), .7, '48k')
    g = estalos(1.0, 900, 2200, 7000, .0025)*sobe(1.0, .2); grava('polvora', soma(1.25, (0, madeira(240, .2), .7), (.12, g, .8), (.12, ruido(1.0, 1800, 6000)*sobe(1.0, .2), .12), (1.05, madeira(280, .15), .4)), .6, '48k')
    r = lambda d: ruido(d, 250, 2600)*sobe(d, .4)*(1+.5*np.sin(tempo(d)*2*pi*11)); grava('rede', soma(1.5, (0, r(.5), .5), (.42, filtro(tom(real('1-51805-B', .3, 1.75, 1.2), .7), 80, 2600)[:int(1.0*SR)]*np.linspace(1, 0, int(1.0*SR)), 1.4)), .55, '48k')
    grava('espelho', sala(soma(1.2, (0, varre(.35, 900, 2600, .3)*sobe(.35, .6), .2), (.26, cristal(1710, .9), .5), (.33, cristal(2140, .7), .25)), .25, .25), .55, '56k')
    M = filtro(tom(real('2-133863-A', 1.6, 4.4), 1.15), 300, 2400); x = M*sobe(len(M)/SR+1e-9, .4)[:len(M)]; grava('concha', x+.5*filtro(x, 480, 620)*2, .5, '48k')
    fo = lambda a, b, d: varre(d, a, b, .55)*sobe(d, .35); grava('fole', soma(1.3, (0, madeira(180, .2), .5), (.05, fo(400, 700, .45), .5), (.52, madeira(210, .2), .5), (.55, fo(1200, 500, .6), 1)), .65, '48k')
    grava('luva', soma(.5, (0, varre(.22, 600, 2200, .5)*sobe(.22, .6), .5), (.2, ruido(.12, 200, 1800)*np.exp(-tempo(.12)/.02), .8), (.2, batida(150, .15), .5)), .55, '48k')
    p = [i*.045*(1+i*.055) for i in range(17)]; grava('catavento', soma(1.7, *[(a, madeira(880-12*i, .07), .5*(1-i/22)) for i, a in enumerate(p)], (0, varre(1.2, 700, 1300, .5)*sobe(1.2, .3), .35)), .55, '48k')
    grava('lamparina', soma(.9, (0, ferro(980, .25), .3), (.05, varre(.3, 800, 1500, .2)*sobe(.3, .5)*(1+.8*np.sin(tempo(.3)*2*pi*37)), .15), (.34, varre(.5, 400, 1300, .5)*np.exp(-tempo(.5)/.14), .7), (.36, cristal(1500, .4), .10)), .55, '48k')
    # mesa e papel
    grava('toque', soma(.12, (0, madeira(520, .1), .8), (0, batida(160, .08), .4)), .5, '48k'); y = estalos(.35, 420, 900, 5200, .004)*sobe(.35, .25)+ruido(.35, 900, 5000)*sobe(.35, .3)*.35; grava('papel', y, .45, '48k')
    grava('ronco', filtro(real('3-151557-A', 1.82, 3.02, 1.4), 60, 2400), .6, '48k'); grava('bode', sala(real('3-197408-A', 1.5, 2.7, .8), .2, .15), .6, '48k'); grava('galo', sala(real('5-200334-A', .5, 2.35, .6), .3, .2), .6, '56k'); grava('cao', sala(real('1-100032-A', 2.15, 2.65), .2, .2), .7, '48k')
    # vozes: um objeto para cada bicho, um toque por letra
    v = tempo(.11); grava('vz_madeira', madeira(410, .09, .6), .6, '48k'); grava('vz_lata', modos(.12, [(720, 1, .06), (1330, .6, .05), (2210, .4, .03)], estalo=.25), .5, '48k'); grava('vz_couro', soma(.12, (0, np.sin(2*pi*(190*v+3*(1-np.exp(-v/.02))))*np.exp(-v/.03), 1), (0, ruido(.03, 300, 2500)*np.exp(-tempo(.03)/.006), .3)), .6, '48k')
    grava('vz_agua', np.sin(2*pi*np.cumsum(360+900*(v/.11)**2)/SR)*np.exp(-v/.03)*np.minimum(1, v/.004), .55, '48k'); grava('vz_garrafa', (np.sin(2*pi*330*v)+.25*np.sin(2*pi*662*v)+ruido(.11, 600, 2600)*.18)*sobe(.11, .3), .5, '48k'); grava('vz_borracha', np.sin(2*pi*np.cumsum(420*(1+.25*np.sin(2*pi*13*v)))/SR+.8*np.sin(2*pi*240*v))*sobe(.11, .25)*(1+.5*ruido(.11, 100, 900)), .5, '48k')
    json.dump(LACOS, open(SAI+'/lacos.json', 'w')); json.dump(creditos(), open(SAI+'/creditos.json', 'w'), ensure_ascii=False, indent=0); print(LACOS, len(os.listdir(SAI)))
