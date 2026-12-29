"""Vozes: falas atuadas com o Supertonic 3 (voz sintética aberta, licença OpenRAIL-M), escolhidas entre várias tomadas,
afinadas para cada personagem e postas dentro da casa. As tomadas ficam fora do repositório (TOMADAS)."""
from base_som import *; import json, sys, soundfile as sf
TOMADAS = os.environ.get('TOMADAS', '/home/claude/vz'); R = json.load(open(TOMADAS+'/roteiro.json')); E = json.load(open(TOMADAS+'/escolha.json'))
SEMI = {'pai': 0, 'mae': 0, 'irma': 3, 'tio': 0, 'zuleide': -1.2, 'caio': 3, 'menino': 1.5, 'grito': 4, 'ai': 1.5, 'ufa': 1.5, 'res_irma': 3}
def tomada(i):
    x, r = sf.read(f'{TOMADAS}/tom/{i:03d}_{E[str(i)][2]}.wav'); assert r == SR; q = R[i][0]; k = 2**(SEMI.get(q, 0)/12)
    if k != 1: x = tom(filtro(x, None, SR*.47/max(1, k)), k)
    e = np.sqrt(np.convolve(x**2, np.ones(882)/882, 'same')); v = np.where(e > .012)[0]; return borda(x[max(0, v[0]-900):v[-1]+2600], .008, .06) # sem silêncio nas pontas
def corpo(x, grita=0, baixo=0): # iguala o volume; grito ganha força de garganta, cochicho perde
    x = filtro(x, 70); x = x/(np.sqrt((x[np.abs(x) > .01]**2).mean())+1e-9)*.13
    if grita: a = filtro(x, 1400, 5200); x = np.tanh((x+a*.8)*2.1)*.7
    if baixo: x = filtro(x, None, 6000)*.62
    return np.tanh(x*1.25)/1.25
idx = {}; Y = {}; T = {}
for i, (q, c, t, s, v) in enumerate(R):
    if q not in SEMI or q in ('grito', 'ai', 'ufa', 'res_irma'): continue
    g = c.startswith(('MÃÃÃE', 'EI!', 'TE VI', 'EU TE VI', 'AAAA', 'O que é isso', 'Abre essa', 'Corre')); b = c.startswith(('Vem cá', 'Fica quieto', 'Peguei', 'Fala baixo', 'Tá dormindo', 'Hum'))
    x = sala(corpo(tomada(i), g, b), .13, .07, 5200); y = Y.setdefault(q, [np.zeros(int(.15*SR))]); a = T.setdefault(q, .15); idx.setdefault(q, {})[c] = [round(a, 3), round(len(x)/SR, 3)]; y += [x, np.zeros(int(.18*SR))]; T[q] += len(x)/SR+.18
for q in Y: grava('voz_'+q, np.concatenate(Y[q]), .9, '64k')
json.dump(idx, open(SAI+'/vozes.json', 'w'), ensure_ascii=False)
N = {r[0]: i for i, r in enumerate(R)}
grava('gritoIrma', sala(corpo(tomada(N['grito']), 1), .4, .22), .95); grava('ai', sala(corpo(tomada(N['ai']), 1), .16, .08), .7); grava('ufa', sala(corpo(tomada(N['ufa'])), .16, .08), .45)
for q in ('pai', 'mae', 'irma'): grava('resmungo_'+q, sala(corpo(tomada(N['res_'+q]), 0, 1), .16, .12, 2500), .45)
grava('suspiro', filtro(real('1-18631-A', 0, 1.6, 1), 200, 4000), .35)
# televisão: gente falando de longe, por um alto-falante pequeno
caixinha = lambda x: np.tanh(filtro(x, 240, 3600)*3.2)*.5
def cena(n, pausa=.55):
    P = [np.zeros(int(.3*SR))]
    for i, r in enumerate(R):
        if r[0] == n: P += [corpo(tomada(i)), np.zeros(int(pausa*SR))]
    return np.concatenate(P+[np.zeros(int(.6*SR))])
for n in ('tv_filme', 'tv_novela', 'tv_oferta'): grava_laco(n, caixinha(cena(n)), .6, .5, '48k')
x = cena('tv_jogo', .35); grava_laco('tv_jogo', caixinha(x+filtro(rng.standard_normal(len(x)), 300, 2200)*.018), .6, .5, '48k')
L = json.load(open(SAI+'/lacos.json')); L['lacos'].update(LACOS); json.dump(L, open(SAI+'/lacos.json', 'w')); C0 = json.load(open(SAI+'/creditos.json')); C0 += [c for c in creditos() if c not in C0]; json.dump(C0, open(SAI+'/creditos.json', 'w'), ensure_ascii=False)
print({k: len(v) for k, v in idx.items()}, sum(os.path.getsize(SAI+'/'+f) for f in os.listdir(SAI))//1024, 'KB')
