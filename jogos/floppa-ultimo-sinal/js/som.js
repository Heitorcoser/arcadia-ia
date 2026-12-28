// Último Sinal · som: baixa os mp3, toca em volta da cabeça de quem joga e troca as músicas.
import { clamp } from 'sinal/util';
const NOMES = 'passo1 passo2 passo3 passo4 porta portada fecha sino1 sino2 sino3 acordou pego carimbo papel certo erro desliza joga estoura rolima trombada apito capi rodo tatu quero bicada estatua sagui figura pega cansou morde portao sirene clique medalha recorde perdeu chute gol trave bip vai nota1 nota2 nota3 nota4 radio m_menu m_aula m_caca m_final'.split(' ');
// duração exata de cada laço (o arquivo tem uma sobra igual ao começo)
const LACO = { m_menu: 64 * 60 / 176, m_aula: 64 * 60 / 224, m_caca: 128 * 60 / 292, m_final: 128 * 60 / 352, radio: 64 * 60 / 264, rolima: 1.7, rodo: 2 };
export const Som = {
  c: null, b: {}, crus: {}, lacos: {}, vEf: .9, vMu: .6, musica: null,
  liga() { // só depois de um toque
    if (!this.c) { const C = globalThis.AudioContext || globalThis.webkitAudioContext; if (!C) return; const c = this.c = new C(), no = () => c.createGain(); this.fim = c.createDynamicsCompressor(); this.fim.threshold.value = -12; this.fim.ratio.value = 5; this.fim.attack.value = .003; this.fim.release.value = .18; this.fim.connect(c.destination); this.ef = no(); this.mu = no(); this.ef.connect(this.fim); this.abafa = c.createBiquadFilter(); this.abafa.type = 'lowpass'; this.abafa.frequency.value = 20000; this.mu.connect(this.abafa); this.abafa.connect(this.fim); this.volumes(this.vEf, this.vMu); for (const n in this.crus) this.decodifica(n); }
    if (this.c.state !== 'running' && !this.parado) this.c.resume()?.catch?.(() => { });
  },
  async baixa(avisa) { await Promise.all(NOMES.map(async n => { try { const r = await fetch(`som/${n}.mp3?v=${globalThis.VERSAO_JOGO}`); if (!r.ok) throw 0; this.crus[n] = await r.arrayBuffer(); if (this.c) this.decodifica(n); } catch (e) { console.warn('sem o som', n); } avisa?.(); })); },
  quantos: NOMES.length,
  decodifica(n) { const d = this.crus[n]; delete this.crus[n]; if (d) this.c.decodeAudioData(d, b => { this.b[n] = b; if (this.musica === n) { this.musica = null; this.toque(n); } }, () => console.warn('som estragado', n)); },
  volumes(ef, mu) { this.vEf = ef; this.vMu = mu; if (!this.c) return; const t = this.c.currentTime; this.ef.gain.setTargetAtTime(ef * 1.15, t, .04); this.mu.gain.setTargetAtTime(mu * .55, t, .04); },
  // em: { x, y, z } no mundo
  toca(n, { v = 1, tom = 1, varia = .03, em = null, perto = 3.5, atraso = 0 } = {}) {
    const c = this.c; if (!c || !this.b[n] || this.parado) return null; const s = c.createBufferSource(), g = c.createGain(); s.buffer = this.b[n]; s.playbackRate.value = tom * (1 + (Math.random() * 2 - 1) * varia); g.gain.value = v; s.connect(g);
    if (em) { const p = c.createPanner(); p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = perto; p.rolloffFactor = 1.15; this.poe(p, em); g.connect(p); p.connect(this.ef); } else g.connect(this.ef); s.start(c.currentTime + atraso); return s;
  },
  poe(p, v) { if (p.positionX) { p.positionX.value = v.x; p.positionY.value = v.y ?? 1; p.positionZ.value = v.z; } else p.setPosition(v.x, v.y ?? 1, v.z); },
  ouvinte(x, y, z, giro) { const c = this.c; if (!c) return; const l = c.listener, fx = -Math.sin(giro), fz = -Math.cos(giro); if (l.positionX) { const t = c.currentTime; for (const [a, v] of [[l.positionX, x], [l.positionY, y], [l.positionZ, z], [l.forwardX, fx], [l.forwardZ, fz]]) a.setTargetAtTime(v, t, .015); } else { l.setPosition(x, y, z); l.setOrientation(fx, 0, fz, 0, 1, 0); } },
  // barulho que continua (rodo, rolimã, radinho): v = 0 desliga
  laco(n, v, em) { const c = this.c; if (!c || !this.b[n]) return; let l = this.lacos[n]; if (v <= 0) { if (l) { delete this.lacos[n]; l.g.gain.setTargetAtTime(0, c.currentTime, .07); l.s.stop(c.currentTime + .4); } return; } if (!l) { l = this.lacos[n] = { s: this.gira(n), g: c.createGain() }; l.g.gain.value = 0; l.s.connect(l.g); if (em) { l.p = c.createPanner(); l.p.panningModel = 'equalpower'; l.p.distanceModel = 'inverse'; l.p.refDistance = 3; l.p.rolloffFactor = 1.4; l.g.connect(l.p); l.p.connect(this.ef); } else l.g.connect(this.ef); } if (em && l.p) this.poe(l.p, em); l.g.gain.setTargetAtTime(v, c.currentTime, .06); },
  gira(n) { const s = this.c.createBufferSource(); s.buffer = this.b[n]; s.loop = true; s.loopStart = .08; s.loopEnd = Math.min(.08 + LACO[n], this.b[n].duration); s.start(this.c.currentTime, .05); return s; },
  toque(n, rapido = .5) { if (this.musica === n) return; this.musica = n; const c = this.c; if (!c) return; if (this.m) { this.m.g.gain.setTargetAtTime(0, c.currentTime, rapido / 3); this.m.s.stop(c.currentTime + rapido * 2); this.m = null; } if (!n || !this.b[n]) return; const g = c.createGain(), s = this.gira(n); g.gain.value = 0; g.gain.setTargetAtTime(1, c.currentTime, rapido / 4); s.connect(g); g.connect(this.mu); this.m = { s, g }; },
  andamento(k) { if (this.m) this.m.s.playbackRate.setTargetAtTime(clamp(k, .8, 1.3), this.c.currentTime, .4); },
  abafado(f) { if (this.c) this.abafa.frequency.setTargetAtTime(f, this.c.currentTime, .08); },
  calaLacos() { for (const n in this.lacos) this.laco(n, 0); },
  pausa(p) { this.parado = p; if (this.c) (p ? this.c.suspend() : this.c.resume())?.catch?.(() => { }); }
};
