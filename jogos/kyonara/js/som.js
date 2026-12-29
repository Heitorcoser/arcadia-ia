/* Som: música de fundo em volta, folha de efeitos e a voz do Kyonara. */
import { cfg, VERSAO, lim } from './nucleo.js'; import { FALAS } from './falas.js';
let ctx = null, mus, voz, efe, ger, mapa = null, folha = null, atual = null; const guardados = new Map(), falas = new Map();
export const som = {
  get ctx() { return ctx; }, dizendo: null,
  liga() {
    if (!ctx) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; try { ctx = new A({ latencyHint: 'interactive' }); } catch (e) { ctx = new A(); }
      ger = ctx.createDynamicsCompressor(); ger.threshold.value = -9; ger.ratio.value = 5; ger.attack.value = .004; ger.release.value = .16; ger.connect(ctx.destination); mus = ctx.createGain(); voz = ctx.createGain(); efe = ctx.createGain(); for (const g of [mus, voz, efe]) g.connect(ger); this.volumes();
    }
    if (ctx.state !== 'running') ctx.resume?.().catch?.(() => { }); return ctx;
  },
  volumes() { if (!ctx) return; const t = ctx.currentTime; mus.gain.setTargetAtTime(cfg.musica * .42, t, .05); voz.gain.setTargetAtTime(cfg.voz, t, .02); efe.gain.setTargetAtTime(cfg.sons * .8, t, .02); },
  async abre(url) {
    if (guardados.has(url)) return guardados.get(url); const p = (async () => { const r = await fetch(url + '?v=' + VERSAO); if (!r.ok) throw new Error('som ' + r.status); const b = await r.arrayBuffer(); this.liga(); const buf = await new Promise((ok, no) => { const q = ctx.decodeAudioData(b, ok, no); if (q && q.then) q.then(ok, no); }); const d = buf.getChannelData(0), n = Math.min(d.length, buf.sampleRate * .35 | 0); let i = 0, mx = 0; for (let k = 0; k < n; k++) if (Math.abs(d[k]) > mx) { mx = Math.abs(d[k]); i = k; } return { buf, ini: mx > .2 ? i / buf.sampleRate + .45 : .5 }; })(); guardados.set(url, p); p.catch(() => guardados.delete(url)); return p;
  },
  async prepara() { if (mapa) return; const [m, f] = await Promise.all([fetch('dados/sons.json?v=' + VERSAO).then(r => r.json()), this.abre('som/sons.mp3')]); mapa = m; folha = f; },
  toca(n, { vol = 1, tom = 1 } = {}) { if (!ctx || !mapa || !mapa[n] || ctx.state !== 'running') return; const [i, d] = mapa[n], f = ctx.createBufferSource(), g = ctx.createGain(); f.buffer = folha.buf; f.playbackRate.value = tom * (1 + (Math.random() - .5) * .07); g.gain.value = vol; f.connect(g); g.connect(efe); f.start(ctx.currentTime, folha.ini + i, d); },
  /* música em volta. dur: tamanho da parte que repete */
  async musica(nome, dur, vel = 1) { if (atual?.nome === nome && atual.vel === vel) return; this.cala(); if (!nome) return; const eu = atual = { nome, vel }; try { const a = await this.abre('som/' + nome + '.mp3'); if (atual !== eu) return; const f = ctx.createBufferSource(), g = ctx.createGain(); f.buffer = a.buf; f.loop = true; f.loopStart = a.ini; f.loopEnd = a.ini + dur; f.playbackRate.value = vel; g.gain.value = 0; g.gain.setTargetAtTime(1, ctx.currentTime, .3); f.connect(g); g.connect(mus); f.start(ctx.currentTime, a.ini); eu.f = f; eu.g = g; } catch (e) { if (atual === eu) atual = null; } },
  cala() { const a = atual; atual = null; if (a?.f) try { a.g.gain.setTargetAtTime(0, ctx.currentTime, .12); a.f.stop(ctx.currentTime + .6); } catch (e) { } },
  tomMusica(v) { try { atual?.f?.playbackRate.setTargetAtTime(v * (atual.vel || 1), ctx.currentTime, .15); } catch (e) { } },
  /* deixa a gravação pronta antes da hora. Sem ela, a legenda aparece do mesmo jeito */
  ensaia(id) {
    const F = FALAS[id]; if (!F) throw new Error('fala? ' + id); let o = falas.get(id); if (o) return o; const t = F[1], w = t.split(' '), tot = w.reduce((s, p) => s + p.length + 2, 0);
    o = { id, t, w }; const mede = d => { o.d = d; let c = 0; o.p = w.map(p => { const x = d * .62 * c / tot; c += p.length + 2; return x; }); }; mede(.5 + t.length * .062); falas.set(id, o); if (!ctx) { falas.delete(id); return o; }
    fetch('som/voz/' + String(F[0]).padStart(2, '0') + '.mp3?v=' + VERSAO).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((ok, no) => { const q = ctx.decodeAudioData(b, ok, no); if (q && q.then) q.then(ok, no); })).then(b => { mede(b.duration); o.y = b.getChannelData(0); o.r = b.sampleRate; o.buf = b; }).catch(() => { }); return o;
  },
  /* fala uma frase inteira. manda: passa na frente de outra */
  diz(id, { manda = true } = {}) {
    const n = performance.now() / 1000; if (!manda && this.dizendo && n < this.dizendo.t0 + this.dizendo.d + .3) return false; const o = this.ensaia(id); try { this.vozAtual?.stop(); } catch (e) { } this.dizendo = { ...o, t0: n + .03 };
    if (ctx && ctx.state === 'running' && o.buf) { const f = this.vozAtual = ctx.createBufferSource(); f.buffer = o.buf; f.connect(voz); f.start(ctx.currentTime + .03); } return true;
  },
  /* abertura da boca agora, pelo volume da fala */
  bocaAgora() { const q = this.dizendo; if (!q) return 0; const u = performance.now() / 1000 - q.t0; if (u < 0 || u > q.d) return 0; if (!q.y) return .5 + .5 * Math.sin(u * 26); const i = u * q.r | 0; let m = 0; for (let k = 0; k < 300; k += 6) m = Math.max(m, Math.abs(q.y[i + k] || 0)); return lim(m * 2.1); },
  para() { try { ctx?.suspend(); } catch (e) { } }, volta() { try { ctx?.resume(); } catch (e) { } },
};
