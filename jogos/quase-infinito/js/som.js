/* Quase Infinito — sons de oficina: madeira, papel, prensa e uma viola de dez cordas.
   Nada gravado: tudo é calculado aqui. Sem onda quadrada nem bip. */
(function () {
const QI = window.QI; let ac, saida, mudo = 0; const S = QI.som = { ligado: true, viola: true };
const abre = () => { if (ac) { if (ac.state === 'suspended') ac.resume(); return true; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return false; ac = new A(); const c = ac.createDynamicsCompressor(); c.threshold.value = -16; c.ratio.value = 5; saida = ac.createGain(); saida.gain.value = .8; saida.connect(c); c.connect(ac.destination); return true; };
S.abre = abre; S.calar = ms => { mudo = Date.now() + ms; };
const pronto = () => S.ligado && Date.now() > mudo && abre();
const V = () => 1 + (Math.random() - .5) * .07;
let RU; const ruido = () => { if (RU) return RU; RU = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = RU.getChannelData(0); let a = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; a = a * .4 + w * .6; d[i] = a; } return RU; };
/* batida: a madeira toca em vários tons desafinados, cada um morre no seu tempo */
const batida = (f, vol, dur, modos, t = ac.currentTime) => { const v = V(); for (const [m, a, d] of modos) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f * m * v; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * a, t + .002); g.gain.exponentialRampToValueAtTime(.0001, t + dur * d); o.connect(g); g.connect(saida); o.start(t); o.stop(t + dur * d + .02); } };
const MAD = [[1, 1, 1], [2.57, .45, .6], [4.1, .25, .38], [6.3, .12, .22]];
const chiado = (f, q, vol, dur, t = ac.currentTime, tipo = 'bandpass', f2) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = ruido(); b.type = tipo; b.frequency.setValueAtTime(f * V(), t); if (f2) b.frequency.linearRampToValueAtTime(f2, t + dur); b.Q.value = q; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.012, dur * .2)); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(b); b.connect(g); g.connect(saida); s.start(t, Math.random() * 1.2); s.stop(t + dur + .02); };
const corpo = (vol, t = ac.currentTime) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(140 * V(), t); o.frequency.exponentialRampToValueAtTime(46, t + .16); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + .24); o.connect(g); g.connect(saida); o.start(t); o.stop(t + .26); };
/* viola: corda pinçada (Karplus-Strong), sempre em par, uma um tiquinho fora da outra */
const cordas = {};
const corda = (hz, brilho) => { const k = hz.toFixed(1); if (cordas[k]) return cordas[k]; const sr = ac.sampleRate, dur = Math.min(2.6, 1.1 + 260 / hz), n = sr * dur | 0, b = ac.createBuffer(1, n, sr), d = b.getChannelData(0);
  for (const [det, am] of [[1, .6], [1.0028, .4], [hz < 260 ? 2.004 : 1.0011, .28]]) { const N = Math.max(2, Math.round(sr / (hz * det))), r = new Float32Array(N); let l = 0; for (let i = 0; i < N; i++) { const w = Math.random() * 2 - 1; l += (w - l) * brilho; r[i] = l; } const onde = N * .13 | 0; const q = r.slice(); for (let i = 0; i < N; i++) r[i] = q[i] - q[(i + onde) % N] * .8; let p = 0; const per = .9965 - hz / 90000; for (let i = 0; i < n; i++) { const a = r[p], c = r[(p + 1) % N]; d[i] += a * am; r[p] = (a * .52 + c * .48) * per; p = (p + 1) % N; } }
  let mx = 0; for (let i = 0; i < n; i++) mx = Math.max(mx, Math.abs(d[i])); for (let i = 0; i < n; i++) d[i] = d[i] / mx * Math.min(1, (n - i) / (sr * .08)) * Math.min(1, i / (sr * .0015)); return cordas[k] = b; };
const nota = (g, vol, t) => { const hz = 196 * Math.pow(2, g / 12), s = ac.createBufferSource(), a = ac.createGain(), c1 = ac.createBiquadFilter(), c2 = ac.createBiquadFilter(); s.buffer = corda(hz, .55); s.playbackRate.value = 1 + (Math.random() - .5) * .006; a.gain.value = vol * (.85 + Math.random() * .3); c1.type = 'peaking'; c1.frequency.value = 210; c1.gain.value = 5; c1.Q.value = 1.2; c2.type = 'lowpass'; c2.frequency.value = 4200; s.connect(c1); c1.connect(c2); c2.connect(a); a.connect(saida); s.start(t); };
/* modo nordestino: quarta aumentada e sétima menor */
const ESC = [0, 2, 4, 6, 7, 9, 10, 12, 14, 16, 18, 19];
const TEMA = [4, 5, 4, 3, 2, 4, 1, 0];
let passo = 0;
const toca = (graus, vol, dt, t0 = ac.currentTime + .02) => graus.forEach((g, i) => nota(ESC[Math.max(0, Math.min(ESC.length - 1, g))], vol, t0 + i * dt * (1 + (Math.random() - .5) * .12)));
S.pega = () => { if (!pronto()) return; batida(620, .16, .07, MAD); chiado(2600, .8, .05, .05); };
S.solta = () => { if (!pronto()) return; batida(300, .22, .1, MAD); chiado(900, .7, .06, .06); };
S.papel = () => { if (!pronto()) return; const t = ac.currentTime; for (let i = 0; i < 5; i++) chiado(2200 + Math.random() * 2600, 1.2, .05 + Math.random() * .04, .05 + Math.random() * .05, t + i * .028 + Math.random() * .02); };
S.prensa = () => { if (!pronto()) return; const t = ac.currentTime; corpo(.5, t); batida(190, .3, .16, MAD, t); chiado(500, .6, .16, .12, t); chiado(3000, .8, .05, .16, t + .05); };
S.nova = (n) => { if (!pronto()) return; S.prensa(); const t = ac.currentTime + .16, b = passo % 4, g = TEMA.slice(b * 2, b * 2 + 2); passo++; toca([g[0], g[1], g[1] + 2, g[1] + 4], .3, .095, t); };
S.invento = () => { if (!pronto()) return; S.prensa(); const g = TEMA[passo++ % 8]; toca([g, g + 2], .2, .06, ac.currentTime + .13); };
S.velha = () => { if (!pronto()) return; const t = ac.currentTime; corpo(.26, t); batida(240, .22, .11, MAD, t); };
S.nao = () => { if (!pronto()) return; const t = ac.currentTime; batida(170, .28, .09, MAD, t); batida(150, .24, .09, MAD, t + .1); };
S.varre = () => { if (!pronto()) return; const t = ac.currentTime; for (let i = 0; i < 3; i++) chiado(1500, .5, .2, .24, t + i * .22, 'bandpass', 3400); };
S.segredo = () => { if (!pronto()) return; S.prensa(); const t = ac.currentTime + .22; toca([0, 4, 7, 6, 5, 4, 3, 4], .3, .14, t); toca([0, 2, 4, 7], .26, .03, t + 1.25); corpo(.4, t); corpo(.3, t + .42); corpo(.4, t + .84); chiado(6000, 1, .05, .07, t + .28); chiado(6000, 1, .05, .07, t + .7); };
S.festa = () => { if (!pronto()) return; const t = ac.currentTime; toca([2, 4, 6, 7, 9], .28, .085, t + .02); toca([0, 4], .2, .17, t + .05); batida(420, .2, .09, MAD, t); batida(520, .2, .09, MAD, t + .17); batida(630, .24, .12, MAD, t + .34); };
S.estrondo = () => { if (!pronto()) return; const t = ac.currentTime; corpo(.8, t); corpo(.6, t + .07); chiado(300, .5, .5, 1.1, t, 'lowpass', 90); chiado(1400, .5, .16, .4, t); };
S.sopro = () => { if (!pronto()) return; chiado(500, .9, .22, 1.6, ac.currentTime, 'bandpass', 900); };
S.agua = () => { if (!pronto()) return; const t = ac.currentTime; for (let i = 0; i < 26; i++) chiado(2400 + Math.random() * 3800, 4, .03 + Math.random() * .04, .03, t + Math.random() * 2.2); };
/* de vez em quando a viola solta um pedaço do tema, e para */
let relogio = 0;
S.fundo = () => { clearTimeout(relogio); const f = () => { relogio = setTimeout(f, 24000 + Math.random() * 26000); if (!S.viola || document.hidden || !ac || !pronto()) return; const b = Math.random() * 3 | 0, q = Math.random() < .5 ? 1 : 0, fr = [TEMA, [0, 2, 4, 5, 4, 2, 3, 0], [7, 6, 5, 4, 3, 4, 1, 0]][b].slice(q ? 4 : 0); toca(fr, .1, .34); toca([0, 4], .07, .02, ac.currentTime + .02); }; relogio = setTimeout(f, 9000); };
/* para medir fora do ouvido */
S._teste = () => ac;
})();
