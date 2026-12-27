// FNIF · som: carrega os mp3, toca em volta da cabeça do jogador, laços sem emenda.
import { rnd } from 'fnif/util';
const NOMES = 'folha1 folha2 folha3 folha4 madeira1 madeira2 madeira3 degrau1 degrau2 degrau3 clique papel alcapao_abre alcapao_fecha cabo_solta cabo_liga corda gerador_pega gerador_laco apagao luz_volta radio_chia radio_abre radio_chama voz_a1 voz_a2 voz_a3 voz_a4 voz_b1 voz_b2 voz_b3 voz_b4 grilos sapos vento chuva zinco drone trovao1 trovao2 galho coracao susto sustinho escora1 escora2 escora3 escora_cai escora_ataque olheira_canto olheira_olha olheira_ataque batida_porta batida_errada compadre_respira compadre_ataque rastro_perto rastro_sussurro rastro_ataque guara_fareja guara_late guara_passos guara_ataque mariposas torre_passo torre_buzina torre_ataque tema amanhecer final noite'.split(' ');
export const Som = {
  c: null, b: {}, lacos: {}, vol: 1, pronto: false,
  liga() { // só depois de um toque na tela
    if (!this.c) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; this.c = new C(); this.mestre = this.c.createGain(); const k = this.c.createDynamicsCompressor(); k.threshold.value = -14; k.ratio.value = 5; k.attack.value = .003; k.release.value = .2; this.mestre.connect(k); k.connect(this.c.destination); this.mestre.gain.value = this.vol; this.abafa = this.c.createBiquadFilter(); this.abafa.type = 'lowpass'; this.abafa.frequency.value = 20000; this.abafa.connect(this.mestre); for (const n in this.crus) this.decodifica(n); }
    if (this.c.state !== 'running') this.c.resume().catch(() => { });
  },
  crus: {}, faltam: NOMES.length,
  async baixa(aviso) { let k = 0; await Promise.all(NOMES.map(async n => { try { const r = await fetch(`som/${n}.mp3?v=${window.VERSAO_JOGO}`); if (!r.ok) throw 0; this.crus[n] = await r.arrayBuffer(); if (this.c) this.decodifica(n); } catch (e) { console.warn('sem o som', n); } aviso?.(++k / NOMES.length); })); },
  decodifica(n) { const d = this.crus[n]; delete this.crus[n]; if (!d) return; this.c.decodeAudioData(d, b => { this.b[n] = b; const l = this.lacos[n]; if (l && l.espera) { l.espera = false; this.gira(n); } }, () => console.warn('som estragado', n)); },
  volume(v) { this.vol = v; if (this.mestre) this.mestre.gain.setTargetAtTime(v, this.c.currentTime, .05); },
  toca(n, { v = 1, tom = 1, varia = .035, em = null, perto = 3, atraso = 0, seco = false } = {}) {
    if (!this.c || !this.b[n] || this.mudo) return null; const s = this.c.createBufferSource(); s.buffer = this.b[n]; s.playbackRate.value = tom * (1 + rnd(-varia, varia)); const g = this.c.createGain(); g.gain.value = v; s.connect(g);
    if (em) { const p = this.c.createPanner(); p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = perto; p.rolloffFactor = 1.1; this.poePos(p, em); g.connect(p); p.connect(this.abafa); s.panner = p; } else g.connect(seco ? this.mestre : this.abafa);
    s.start(this.c.currentTime + atraso); s.ganho = g; return s;
  },
  poePos(p, v) { if (p.positionX) { p.positionX.value = v.x; p.positionY.value = v.y; p.positionZ.value = v.z; } else p.setPosition(v.x, v.y, v.z); },
  ouvinte(cam, frente, cima) { if (!this.c) return; const l = this.c.listener, p = cam.position; if (l.positionX) { const t = this.c.currentTime, f = (a, v) => a.setTargetAtTime(v, t, .02); f(l.positionX, p.x); f(l.positionY, p.y); f(l.positionZ, p.z); f(l.forwardX, frente.x); f(l.forwardY, frente.y); f(l.forwardZ, frente.z); f(l.upX, cima.x); f(l.upY, cima.y); f(l.upZ, cima.z); } else { l.setPosition(p.x, p.y, p.z); l.setOrientation(frente.x, frente.y, frente.z, cima.x, cima.y, cima.z); } },
  // laço: duas cópias que se cruzam, assim não há estalo na emenda
  laco(n, v, { em = null, perto = 3, seco = false } = {}) {
    if (!this.c) return; let l = this.lacos[n]; if (!l) { if (v <= 0) return; l = this.lacos[n] = { g: this.c.createGain(), v: -1 }; l.g.gain.value = 0; if (em) { l.p = this.c.createPanner(); l.p.panningModel = 'equalpower'; l.p.distanceModel = 'inverse'; l.p.refDistance = perto; l.p.rolloffFactor = 1.2; this.poePos(l.p, em); l.g.connect(l.p); l.p.connect(this.abafa); } else l.g.connect(seco ? this.mestre : this.abafa); if (this.b[n]) this.gira(n); else l.espera = true; }
    if (em && l.p) this.poePos(l.p, em); if (Math.abs(l.v - v) > .004) { l.v = v; l.g.gain.setTargetAtTime(v, this.c.currentTime, .25); }
  },
  gira(n) { const l = this.lacos[n], b = this.b[n]; if (!l) return; const F = Math.min(.6, b.duration * .2), t = this.c.currentTime, s = this.c.createBufferSource(), g = this.c.createGain(); s.buffer = b; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + F); g.gain.setValueAtTime(1, t + b.duration - F - .06); g.gain.linearRampToValueAtTime(0, t + b.duration - .06); s.connect(g); g.connect(l.g); s.start(); l.s = s; l.timer = setTimeout(() => { if (this.lacos[n] === l) this.gira(n); }, (b.duration - F - .08) * 1000); },
  cala(...ns) { for (const n of ns) { const l = this.lacos[n]; if (!l) continue; delete this.lacos[n]; clearTimeout(l.timer); l.g.gain.setTargetAtTime(0, this.c.currentTime, .15); setTimeout(() => { try { l.s?.stop(); l.g.disconnect(); } catch (e) { } }, 900); } },
  calaTudo() { this.cala(...Object.keys(this.lacos)); this.cenaAtual?.forEach?.(s => { try { s.stop(); } catch (e) { } }); },
  pausa(p) { if (this.c) p ? this.c.suspend() : this.c.resume(); },
  abafado(f) { if (this.abafa) this.abafa.frequency.setTargetAtTime(f, this.c.currentTime, .1); }
};
