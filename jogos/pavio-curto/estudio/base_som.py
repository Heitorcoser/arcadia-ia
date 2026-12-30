"""Ferramentas de som: recortar gravação, bater em objetos, soprar, raspar. Nada de onda quadrada ou serra."""
import numpy as np, subprocess, os, re
from scipy.signal import butter, sosfilt, sosfiltfilt, stft, istft, fftconvolve
from scipy.io import wavfile
SR = 44100; rng = np.random.default_rng(7); ESC = '/home/claude/karolpiczak/esc-50/'; SAI = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'som'); USADOS = set()
def tempo(d): return np.arange(int(d*SR))/SR
def env(d, a=.004, r=None): t = tempo(d); return np.minimum(1, t/max(a, 1e-4))*np.exp(-t/(r or d/5))
def filtro(x, lo=None, hi=None, o=2):
    if lo: x = sosfilt(butter(o, lo, 'hp', fs=SR, output='sos'), x)
    if hi: x = sosfilt(butter(o, min(hi, SR*.47), 'lp', fs=SR, output='sos'), x)
    return x
def ruido(d, lo=None, hi=None, o=2): return filtro(rng.standard_normal(int(d*SR)), lo, hi, o)
def modos(d, L, a=.0008, estalo=.3, e_hi=6000):
    """L: (freq, força, segundos até sumir)"""
    t = tempo(d); y = np.zeros(len(t))
    for f, g, r in L: y += g*np.sin(2*np.pi*f*(1+rng.normal(0, .002))*t+rng.uniform(0, 6))*np.exp(-t/r*3)
    y *= np.minimum(1, t/a); n = int(.02*SR); q = ruido(.02, 700, e_hi)*np.exp(-np.arange(n)/SR/.004)*estalo; y[:n] += q[:n]; return y
def soma(d, *P):
    y = np.zeros(int(d*SR))
    for t0, x, g in P:
        i = int(t0*SR); k = min(len(x), len(y)-i)
        if k > 0: y[i:i+k] += x[:k]*g
    return y
def borda(x, a=.004, b=.03):
    x = x.copy(); n, m = max(2, int(a*SR)), max(2, int(b*SR)); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m)**1.5; return x
def tom(x, k): # muda altura e duração juntas
    n = int(len(x)/k); return np.interp(np.arange(n)*k, np.arange(len(x)), x)
def limpa(x, forca=1.6, q=12): # tira o chiado de fundo da gravação
    f, t, Z = stft(x, SR, nperseg=1024); M = np.abs(Z); n = np.percentile(M, q, axis=1, keepdims=True); g = np.clip(1-forca*n/(M+1e-9), .03, 1); from scipy.ndimage import uniform_filter; g = uniform_filter(g, (3, 3)); return istft(Z*g, SR, nperseg=1024)[1][:len(x)]
def real(nome, a=0, b=5, limp=0, ganho=None):
    f = [g for g in os.listdir(ESC+'audio') if g.startswith(nome+'-')][0]; USADOS.add(nome); x = wavfile.read(ESC+'audio/'+f)[1].astype(float)/32768
    if limp: x = limpa(x, limp)
    x = x[int(a*SR):int(b*SR)]; return borda(x, .003, .04)
def norma(x, pico=.8): return x/(np.abs(x).max()+1e-9)*pico
def sala(x, r=.18, q=.12, hi=5000): # um cômodo pequeno em volta
    n = int(r*3*SR); h = rng.standard_normal(n)*np.exp(-np.arange(n)/SR/r*2.2); h[:int(.006*SR)] = 0; h = filtro(h, 150, hi); h /= np.sqrt((h**2).sum()); y = fftconvolve(np.concatenate([x, np.zeros(n)]), h)[:len(x)+n]; z = np.concatenate([x, np.zeros(n)])+y*q; return borda(z, .002, .08)
def laco(x, f=.35): # laço sem emenda: devolve período + sobra; toca de .1 a .1+período
    n = int(f*SR); a = np.linspace(0, 1, n); p = len(x)-n; y = x[:p].copy(); y[:n] = y[:n]*np.sqrt(a)+x[p:]*np.sqrt(1-a); s = int(.1*SR); return np.concatenate([y[-s:], y, y[:s*2]]), p/SR
LACOS = {}
def grava(nome, x, pico=.8, q='64k', norm=True, ch=1):
    if norm: x = norma(x, pico)
    w = '/tmp/_%s.wav' % nome; wavfile.write(w, SR, (np.clip(x, -1, 1)*32767).astype(np.int16)); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', w, '-c:a', 'libmp3lame', '-b:a', q, '-ac', str(ch), f'{SAI}/{nome}.mp3'], check=True); os.remove(w)
def grava_laco(nome, x, pico=.6, f=.35, q='64k'): y, p = laco(x, f); LACOS[nome] = round(p, 4); grava(nome, y, pico, q)
def creditos():
    lic = open(ESC+'LICENSE').read(); cc = {}
    for m in re.finditer(r'\[(\S+?)\.ogg\]: clip derived from (.+?) \((http\S+?)\) by (.+?) \[(.+?)\]', lic): cc[m[1]] = m
    L = {}
    for u in sorted(USADOS):
        m = cc.get(u); assert m and m[5] == 'CC0', u; L[m[3]] = {'o': m[2], 'a': m[4], 'u': m[3]}
    return list(L.values())
