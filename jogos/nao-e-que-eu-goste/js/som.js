/* Música em volta, sons da casa e a voz dela. Tudo funciona sem som: a legenda nunca depende do áudio. */
import { cfg, VERSAO, lim } from './nucleo.js'; import { MUSICAS, VOLTAS, EFEITOS } from './tempos.js'; import { FALAS } from './falas.js';
let ctx = null, mus, voz, efe, atual = null, fala = null, pedida = null; const guardados = new Map(), ondas = {}, contin = {};
const abre = url => { if (guardados.has(url)) return guardados.get(url); const p = fetch(url + '?v=' + VERSAO).then(r => { if (!r.ok) throw new Error('som ' + r.status); return r.arrayBuffer(); }).then(b => new Promise((ok, no) => { const q = ctx.decodeAudioData(b, ok, no); if (q && q.then) q.then(ok, no); })); guardados.set(url, p); p.catch(() => guardados.delete(url)); return p; };
const URLv = id => 'som/voz/' + id + '.mp3';
export const som = {
  liga() {
    if (!ctx) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { ctx = new A({ latencyHint: 'interactive' }); } catch (e) { return; }
      const g = ctx.createDynamicsCompressor(); g.threshold.value = -8; g.ratio.value = 4; g.release.value = .18; g.connect(ctx.destination); [mus, voz, efe] = [0, 0, 0].map(() => { const x = ctx.createGain(); x.connect(g); return x; }); this.volumes();
      for (const n of EFEITOS) abre('som/efeitos/' + n + '.mp3').then(b => ondas[n] = b).catch(() => { });
      if (pedida) { const p = pedida; pedida = null; this.musica(p); }
    }
    if (ctx.state !== 'running') ctx.resume?.()?.catch?.(() => { });
  },
  volumes() { if (!ctx) return; const t = ctx.currentTime; mus.gain.setTargetAtTime(cfg.musica * .5 * (fala ? .55 : 1), t, .12); voz.gain.setTargetAtTime(cfg.voz * 1.15, t, .02); efe.gain.setTargetAtTime(cfg.sons * .85, t, .02); },
  toca(n, vol = 1, tom = 1) { const b = ondas[n]; if (!ctx || !b || ctx.state !== 'running') return; const f = ctx.createBufferSource(), g = ctx.createGain(); f.buffer = b; f.playbackRate.value = tom * (1 + (Math.random() - .5) * .07); g.gain.value = vol; f.connect(g); g.connect(efe); f.start(); },
  /* som contínuo: volume 0 desliga */
  fica(n, vol, tom = 1) {
    let c = contin[n]; if (!vol) { if (c) { c.g.gain.setTargetAtTime(0, ctx.currentTime, .06); try { c.f.stop(ctx.currentTime + .4); } catch (e) { } delete contin[n]; } return; }
    if (!ctx || !ondas[n]) return; if (!c) { const f = ctx.createBufferSource(), g = ctx.createGain(); f.buffer = ondas[n]; f.loop = true; f.loopStart = .1; f.loopEnd = .1 + VOLTAS[n]; g.gain.value = 0; f.connect(g); g.connect(efe); f.start(0, .1); c = contin[n] = { f, g }; }
    c.g.gain.setTargetAtTime(vol, ctx.currentTime, .08); c.f.playbackRate.setTargetAtTime(tom, ctx.currentTime, .05);
  },
  silencia() { for (const n in contin) this.fica(n, 0); },
  async musica(n) {
    if (!ctx) { pedida = n; return; } if (atual?.n === n) return; const v = atual; atual = null; if (v?.f) { v.g.gain.setTargetAtTime(0, ctx.currentTime, .35); try { v.f.stop(ctx.currentTime + 2); } catch (e) { } } if (!n) return; const eu = atual = { n };
    try { const b = await abre('som/musica/' + n + '.mp3'); if (atual !== eu) return; const f = ctx.createBufferSource(), g = ctx.createGain(); f.buffer = b; f.loop = true; f.loopStart = .15; f.loopEnd = .15 + MUSICAS[n]; g.gain.value = 0; g.gain.setTargetAtTime(1, ctx.currentTime + .15, .5); f.connect(g); g.connect(mus); f.start(0, .3); eu.f = f; eu.g = g; } catch (e) { if (atual === eu) atual = null; }
  },
  prepara(ids) { if (ctx) for (const id of ids) abre(URLv(id)).catch(() => { }); },
  /* fala gravada. Devolve quanto dura; a boca acompanha o volume. modo: abafada = longe, atrás dos fogos */
  diz(id, modo) {
    const cortou = fala && fala.y ? .14 : 0; this.cala(); const F = FALAS[id], eu = fala = { t0: performance.now() / 1000, d: .5 + F[0].length * .13, y: null }; this.volumes(); const fim = () => { if (fala === eu) { fala = null; this.volumes(); } };
    if (!ctx || !cfg.voz) { setTimeout(fim, eu.d * 1000); return eu; }
    const solta = setTimeout(fim, 9000);
    abre(URLv(id)).then(b => { if (fala !== eu) return; const f = eu.f = ctx.createBufferSource(); f.buffer = b; const saida = eu.g = ctx.createGain(); let s = f; if (modo === 'abafada') { const q = ctx.createBiquadFilter(), g = ctx.createGain(); q.type = 'lowpass'; q.frequency.value = 620; g.gain.value = .5; f.connect(q); q.connect(g); s = g; } s.connect(saida); saida.connect(voz); eu.t0 = performance.now() / 1000 + cortou; eu.d = b.duration; eu.y = b.getChannelData(0); eu.r = b.sampleRate; f.onended = () => { clearTimeout(solta); fim(); }; f.start(ctx.currentTime + cortou); }).catch(() => { clearTimeout(solta); setTimeout(fim, eu.d * 1000); });
    return eu;
  },
  cala() { const f = fala; fala = null; try { f.g.gain.setTargetAtTime(0, ctx.currentTime, .02); f.f.stop(ctx.currentTime + .1); } catch (e) { } this.volumes(); },
  get falando() { return !!fala; },
  boca() { if (!fala) return 0; const u = performance.now() / 1000 - fala.t0; if (u < 0 || u > fala.d) return 0; if (!fala.y) return .35 + .35 * Math.sin(u * 24); const i = u * fala.r | 0; let m = 0; for (let k = 0; k < 700; k += 14) m = Math.max(m, Math.abs(fala.y[i + k] || 0)); return lim(m * 2); },
  pausa() { try { ctx?.suspend(); } catch (e) { } }, volta() { try { ctx?.resume(); } catch (e) { } },
};
