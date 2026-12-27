/* Som: giz, sineta, porta de elevador, madeira. E um trio pequeno: vibrafone, baixo de pau e vassourinha.
   Tudo calculado aqui. O mesmo tema toca em cada andar com outro acorde e outro passo. */
(function () {
'use strict';
const AV = window.AV; let ac, ger, mus, sec, efe; const S = AV.som = {};
const V = q => 1 + (Math.random() - .5) * (q || .06);
S.abre = () => { if (ac) { if (ac.state === 'suspended') ac.resume(); return true; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return false; ac = new A(); const c = ac.createDynamicsCompressor(); c.threshold.value = -15; c.ratio.value = 4; ger = ac.createGain(); ger.gain.value = .85; ger.connect(c); c.connect(ac.destination);
  efe = ac.createGain(); efe.gain.value = 2.7; efe.connect(ger); mus = ac.createGain(); mus.gain.value = .5; mus.connect(ger); /* sala pequena: eco curto */ sec = ac.createConvolver(); const n = ac.sampleRate * .9 | 0, b = ac.createBuffer(2, n, ac.sampleRate); for (let q = 0; q < 2; q++) { const d = b.getChannelData(q); let l = 0; for (let i = 0; i < n; i++) { const w = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2); l += (w - l) * .45; d[i] = l; } } sec.buffer = b; const g = ac.createGain(); g.gain.value = .22; sec.connect(g); g.connect(ger); mus.connect(sec); return true; };
const pronto = () => AV.D.som && !document.hidden && S.abre();
let RU; const ruido = () => { if (RU) return RU; RU = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = RU.getChannelData(0); let a = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; a = a * .35 + w * .65; d[i] = a; } return RU; };
const bat = (f, vol, dur, modos, t, dest) => { t = t || ac.currentTime; const v = V(.05); for (const [m, a, d] of modos) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f * m * v; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * a, t + .002); g.gain.exponentialRampToValueAtTime(.0001, t + dur * d); o.connect(g); g.connect(dest || efe); o.start(t); o.stop(t + dur * d + .03); } };
const MAD = [[1, 1, 1], [2.61, .4, .55], [4.23, .22, .34], [6.4, .1, .2]], FER = [[1, .7, 1], [2.76, .6, .8], [5.4, .45, .55], [8.93, .28, .34], [13.3, .14, .2]];
const chia = (f, q, vol, dur, t, f2, tipo) => { t = t || ac.currentTime; const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = ruido(); b.type = tipo || 'bandpass'; b.frequency.setValueAtTime(f * V(), t); if (f2) b.frequency.linearRampToValueAtTime(f2, t + dur); b.Q.value = q; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.014, dur * .25)); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(b); b.connect(g); g.connect(efe); s.start(t, Math.random()); s.stop(t + dur + .03); };
const corpo = (vol, t, f) => { t = t || ac.currentTime; const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime((f || 130) * V(), t); o.frequency.exponentialRampToValueAtTime(44, t + .17); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + .25); o.connect(g); g.connect(ger); o.start(t); o.stop(t + .28); };
/* vibrafone e baixo: uma nota calculada, tocada mais depressa ou mais devagar */
const notas = {};
const vibra = () => { if (notas.v) return notas.v; const sr = ac.sampleRate, n = sr * 2.6 | 0, b = ac.createBuffer(1, n, sr), d = b.getChannelData(0), f = 440; for (let i = 0; i < n; i++) { const t = i / sr, tr = 1 + .16 * Math.sin(6.2832 * 4.6 * t); d[i] = (Math.sin(6.2832 * f * t) * Math.exp(-t * 1.9) * tr + Math.sin(6.2832 * f * 3.98 * t) * .16 * Math.exp(-t * 7) + Math.sin(6.2832 * f * 9.6 * t) * .05 * Math.exp(-t * 26)) * .6 * Math.min(1, t / .002) * Math.min(1, (n - i) / 2000); } return notas.v = b; };
const baixo = () => { if (notas.b) return notas.b; const sr = ac.sampleRate, n = sr * 1.5 | 0, b = ac.createBuffer(1, n, sr), d = b.getChannelData(0), N = Math.round(sr / 110), r = new Float32Array(N); let l = 0; for (let v = 0; v < 2; v++) for (let i = 0; i < N; i++) { l += ((Math.random() * 2 - 1) - l) * .16; r[i] = l; } let p = 0, mx = 0; for (let i = 0; i < n; i++) { const a = r[p], c = r[(p + 1) % N]; d[i] = a; r[p] = (a * .5 + c * .5) * .9965; p = (p + 1) % N; mx = Math.max(mx, Math.abs(a)); } for (let i = 0; i < n; i++) d[i] = d[i] / mx * .8 * Math.min(1, i / 90) * Math.min(1, (n - i) / 3000); return notas.b = b; };
const nota = (buf, base, semi, vol, t, dest) => { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf; s.playbackRate.value = Math.pow(2, (semi - base) / 12) * V(.004); g.gain.value = vol * V(.25); s.connect(g); g.connect(dest || mus); s.start(t); };
/* efeitos */
S.giz = () => { if (!pronto()) return; const t = ac.currentTime; bat(1750, .07, .03, MAD, t); chia(3800, 1.6, .3, .07, t); chia(5200, 2, .16, .1, t + .02); };
S.toque = () => { if (!pronto()) return; const t = ac.currentTime; bat(560, .15, .06, MAD, t); chia(2400, .9, .05, .03, t); };
S.poe = () => { if (!pronto()) return; const t = ac.currentTime; bat(330, .24, .1, MAD, t); chia(900, .8, .07, .05, t); };
S.tira = () => { if (!pronto()) return; bat(450, .14, .06, MAD); };
S.nao = () => { if (!pronto()) return; const t = ac.currentTime; bat(165, .17, .1, MAD, t); bat(140, .15, .12, MAD, t + .11); };
S.corta = () => { if (!pronto()) return; const t = ac.currentTime; chia(5200, .8, .2, .09, t, 1500); corpo(.24, t + .05, 170); };
S.brota = () => { if (!pronto()) return; const t = ac.currentTime; for (let i = 0; i < 6; i++) chia(700 + i * 260, 3, .3, .08, t + i * .035 + Math.random() * .02); };
S.cai = () => { if (!pronto()) return; const t = ac.currentTime; corpo(.5, t); chia(420, .6, .14, .4, t, 120, 'lowpass'); bat(110, .3, .2, MAD, t); };
S.papel = () => { if (!pronto()) return; const t = ac.currentTime; for (let i = 0; i < 4; i++) chia(2100 + Math.random() * 2600, 1, .1 + Math.random() * .08, .06, t + i * .03); };
S.sineta = (n) => { if (!pronto()) return; const t = ac.currentTime; for (let i = 0; i < (n || 1); i++) bat(1180, .13, 1.3, FER, t + i * .2, mus); };
S.elevador = d => { if (!pronto()) return; const t = ac.currentTime; chia(180, .7, .26, Math.min(1.4, .5 + (d || 0) * .16), t, 90, 'lowpass'); bat(92, .2, .3, FER, t + .02); };
S.zap = () => { if (!pronto()) return; const t = ac.currentTime; chia(2600, 1.2, .26, .08, t, 700); bat(780, .14, .05, MAD, t); };
S.pingo = f => { if (!pronto()) return; bat(f || 900, .16, .1, [[1, 1, 1], [2.01, .2, .5]]); };
S.nota = (g, v) => { if (!pronto()) return; nota(vibra(), 69, 57 + g, v || .3, ac.currentTime, ger); };
S.erro = () => { if (!pronto()) return; const t = ac.currentTime; nota(vibra(), 69, 58, .22, t, ger); nota(vibra(), 69, 55, .22, t + .16, ger); nota(baixo(), 45, 36, .5, t + .32, ger); };
S.venceu = () => { if (!pronto()) return; const t = ac.currentTime; [57, 60, 64, 67, 72].forEach((n, i) => nota(vibra(), 69, n + 2, .24, t + i * .1, ger)); nota(baixo(), 45, 38, .5, t, ger); nota(baixo(), 45, 45, .42, t + .5, ger); bat(1180, .05, 1.6, FER, t + .56, ger); };
S.lampada = () => { if (!pronto()) return; const t = ac.currentTime; bat(2300, .1, .05, FER, t); chia(6000, 2, .05, .04, t); nota(vibra(), 69, 81, .16, t + .05, ger); };
/* trio */
const TEMA = [0, 2, 4, 1, 6, 4, 2, -1], ESC = [[0, 2, 3, 5, 7, 9, 10], [0, 2, 4, 7, 9, 11, 12], [0, 2, 4, 6, 7, 9, 11], [0, 2, 4, 5, 7, 9, 10], [0, 2, 4, 5, 7, 9, 11], [0, 2, 3, 5, 7, 8, 11], [0, 1, 4, 5, 7, 8, 10], [0, 2, 3, 6, 7, 9, 10], [0, 2, 4, 6, 8, 10, 12]];
const TOM = [50, 48, 53, 48, 55, 45, 50, 47, 49], PASSO = [.3, .23, .34, .27, .32, .4, .37, .26, .46];
let andar = 0, prox = 0, i = 0, rel = 0, frase = 0;
const grau = (a, g) => { const e = ESC[a], o = Math.floor(g / 7); return TOM[a] + e[((g % 7) + 7) % 7] + o * 12; };
const bate = () => {
  rel = setTimeout(bate, 220); if (!ac || ac.state !== 'running' || !AV.D.som || !AV.D.musica || document.hidden) { prox = 0; return; }
  if (!prox || prox < ac.currentTime) prox = ac.currentTime + .1;
  const a = andar, p = PASSO[a];
  while (prox < ac.currentTime + .6) { const c = i % 16, bloco = (i / 16 | 0) % 8, t = prox + (c % 2 ? p * .18 : 0), raiz = [0, 3, 1, 4][(i / 16 | 0) % 4];
    if (c % 4 === 0) nota(baixo(), 45, grau(a, raiz + [0, 2, 4, 2][c / 4]) - 24 + (TOM[a] < 48 ? 12 : 0), .42, t);
    if (c % 4 === 2 && Math.random() < .85) vassoura(t, .035); if (c % 8 === 4) vassoura(t, .06);
    if (bloco < 5) { if (c % 2 === 0 && Math.random() < .86) { const g = TEMA[(c / 2 + (bloco === 3 ? 4 : 0)) % 8]; nota(vibra(), 69, grau(a, g + raiz) + 12, bloco ? .15 : .19, t); } if (c === 0) for (const g of [0, 2, 4]) nota(vibra(), 69, grau(a, raiz + g), .07, t); }
    i++; prox += p; }
};
const vassoura = (t, v) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = ruido(); b.type = 'highpass'; b.frequency.value = 3800; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + .16); s.connect(b); b.connect(g); g.connect(mus); s.start(t, Math.random()); s.stop(t + .2); };
S.andar = n => { if (n === andar) return; andar = AV.limita(n, 0, 8); };
S.toca = () => { if (!rel) bate(); };
S.baixinho = q => { if (mus && ac) mus.gain.setTargetAtTime(q ? .22 : .5, ac.currentTime, .3); };
S._ac = () => ac;
})();
