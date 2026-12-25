// Escuridão · som: toca as músicas (com versão "fúria" que entra junto, no mesmo compasso), os efeitos e as vozes do texto.
'use strict';
const Som = (() => {
  let ac = null, mestre, filtro, bMus, bFx, bAmb, volM = 1, volS = 1, cru = {}, pronto = {}, atual = null, pedida = null, amb = null, ambPed = null, fxBuf = null, fxIni = 0, vez = 0;
  const V = 'v=1.0.0', FOLGA = .3;
  function liga() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC(); const comp = ac.createDynamicsCompressor(); comp.threshold.value = -9; comp.ratio.value = 5; comp.attack.value = .004; comp.release.value = .16; comp.connect(ac.destination);
    mestre = ac.createGain(); mestre.gain.value = .9; mestre.connect(comp);
    filtro = ac.createBiquadFilter(); filtro.type = 'lowpass'; filtro.frequency.value = 20000; filtro.Q.value = .5; filtro.connect(mestre);
    bMus = ac.createGain(); bMus.gain.value = volM; bMus.connect(filtro); bAmb = ac.createGain(); bAmb.gain.value = volS; bAmb.connect(filtro); bFx = ac.createGain(); bFx.gain.value = volS; bFx.connect(mestre);
    busca('efeitos').then(b => { fxBuf = b; const d = b.getChannelData(0); let i = 0; const f = Math.floor(b.sampleRate * .45); while (i < f && Math.abs(d[i]) < .4) i++; fxIni = (i < f ? i / b.sampleRate : .2) - .2; }).catch(() => {});
    if (pedida) { const p = pedida; pedida = null; toca(p.n, p.o); } if (ambPed) { const a = ambPed; ambPed = null; ambiente(a[0], a[1]); }
  }
  const baixa = n => cru[n] || (cru[n] = fetch(`som/${n}.mp3?${V}`).then(r => { if (!r.ok) throw Error(n); return r.arrayBuffer(); }).catch(e => { delete cru[n]; throw e; }));
  async function busca(n) { if (pronto[n]) return pronto[n]; const a = await baixa(n); const b = await new Promise((ok, no) => ac.decodeAudioData(a.slice(0), ok, no)); if (n === 'derrota') pronto[n] = b; return b; }
  function prepara(...l) { for (const n of l) { baixa(n).catch(() => {}); if (MUSICAS[n] && MUSICAS[n].f) baixa(n + '_f').catch(() => {}); } }
  function some(m, s) { if (!m) return; for (const c of m.canais) { c.g.gain.cancelScheduledValues(ac.currentTime); c.g.gain.setValueAtTime(c.g.gain.value, ac.currentTime); c.g.gain.linearRampToValueAtTime(0, ac.currentTime + s); try { c.s.stop(ac.currentTime + s + .05); } catch (e) {} } }
  async function toca(n, o = {}) {
    if (!ac) { pedida = n ? { n, o } : null; return; } if (atual && atual.n === n && !o.denovo) return;
    const meu = ++vez, velha = atual; atual = { n, canais: [] }; some(velha, o.some ?? .7); if (!n) { atual = null; return; }
    const M = MUSICAS[n]; let bs; try { bs = await Promise.all([busca(n), M.f ? busca(n + '_f').catch(() => null) : null]); } catch (e) { return; } if (meu !== vez) return;
    const t0 = ac.currentTime + .06, entra = o.entra ?? .05;
    bs.forEach((b, i) => { if (!b) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; if (M.l) { s.loop = true; s.loopStart = FOLGA * .5; s.loopEnd = FOLGA * .5 + M.d; } const alvo = i === (o.furia ? 1 : 0) ? 1 : 0; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(alvo, t0 + entra); s.connect(g); g.connect(bMus); s.start(t0, M.l ? FOLGA + .03 : 0); atual.canais.push({ s, g }); });
    atual.t0 = t0; ritmo(1);
  }
  function furia(s = 1.6) { if (!ac || !atual || atual.canais.length < 2) return; const t = ac.currentTime, [a, b] = atual.canais; for (const [c, v] of [[a, 0], [b, 1]]) { c.g.gain.cancelScheduledValues(t); c.g.gain.setValueAtTime(c.g.gain.value, t); c.g.gain.linearRampToValueAtTime(v, t + s); } }
  function ritmo(k, s = .5) { if (!ac || !atual) return; atual.k = k; for (const c of atual.canais) { c.s.playbackRate.cancelScheduledValues(ac.currentTime); c.s.playbackRate.setValueAtTime(c.s.playbackRate.value, ac.currentTime); c.s.playbackRate.linearRampToValueAtTime(k, ac.currentTime + s); } }
  function para(s = .7) { vez++; pedida = null; if (ac) some(atual, s); atual = null; }
  // abafa: 0 = normal, 1 = debaixo d'água
  function abafa(k, s = .35) { if (!ac) return; const f = filtro.frequency; f.cancelScheduledValues(ac.currentTime); f.setValueAtTime(f.value, ac.currentTime); f.exponentialRampToValueAtTime(k ? 20000 * Math.pow(.02, k) : 20000, ac.currentTime + s); }
  async function ambiente(n, v = 1) { if (!ac) { ambPed = n ? [n, v] : null; return; } if (amb && amb.n === n) { amb.v = v; if (amb.g) amb.g.gain.linearRampToValueAtTime(v, ac.currentTime + .8); return; } const velho = amb; amb = n ? { n, v } : null; if (velho && velho.g) { velho.g.gain.cancelScheduledValues(ac.currentTime); velho.g.gain.setValueAtTime(velho.g.gain.value, ac.currentTime); velho.g.gain.linearRampToValueAtTime(0, ac.currentTime + 1); velho.s.stop(ac.currentTime + 1.1); } if (!n) return; const meu = amb; let b; try { b = await busca(n); } catch (e) { return; } if (amb !== meu) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.loop = true; s.loopStart = .15; s.loopEnd = b.duration - .45; g.gain.setValueAtTime(0, ac.currentTime); g.gain.linearRampToValueAtTime(meu.v, ac.currentTime + 1); s.connect(g); g.connect(bAmb); s.start(0, .2); meu.s = s; meu.g = g; }
  const ult = {};
  function fx(n, v = 1, tom = 1, p = 0) { if (!ac || !fxBuf || volS <= 0) return; const e = EFEITOS[n]; if (!e) return; const t = ac.currentTime; if (ult[n] && t - ult[n] < .035) return; ult[n] = t; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = fxBuf; s.playbackRate.value = tom * (.965 + Math.random() * .07); g.gain.value = v; s.connect(g); if (p && ac.createStereoPanner) { const q = ac.createStereoPanner(); q.pan.value = Math.max(-1, Math.min(1, p)); g.connect(q); q.connect(bFx); } else g.connect(bFx); s.start(t, Math.max(0, e[0] + fxIni), e[1]); }
  // vozes das falas: um som por letra e cada pessoa é um objeto [som, tom, variação, volume]
  const VZ = { narr: ['lapis', 1, .16, .5], yuta: ['piano', 1, .12, .9], forca: ['mad', .8, .14, .95], det: ['corda', .9, .12, .85], esp: ['vidro', .8, .1, .7], mae: ['corda', .72, .08, .75], rafa: ['boca', 1.1, .16, .8],
    yaka: ['caixa', .75, .06, .75], yakaC: ['caixa', 1, .1, .7], anjo: ['ar', .8, .03, .9], kazu: ['vidro', .62, .1, .8], mikau: ['corda', .6, .16, .8],
    peso: ['fundo', .9, .1, .9], ruido: ['ruido', 1, .6, .8], mascara: ['boca', 1.7, .4, .7], espelho: ['piano', .97, .02, .9], silencio: ['ar', .6, .06, .8], culpa: ['fundo', 1.5, .1, .8], escuridao: ['fundo', .7, .1, 1],
    meia: ['boca', 1.9, .25, .7], tv: ['ruido', .7, .3, .75], bilheteiro: ['mad', 1.5, .2, .8], reflexo: ['vidro', .5, .03, .8], porteiro: ['mad', .6, .1, .95], escrivao: ['lapis', .7, .1, .8], crianca: ['piano', 2, .14, .7] };
  function voz(q) { const [n, t, j, v] = VZ[q] || VZ.narr; fx('v_' + n, v, t * (1 + (Math.random() - .5) * j)); }
  function volumes(m, s) { volM = m ? .85 : 0; volS = s ? .9 : 0; if (ac) { bMus.gain.setTargetAtTime(volM, ac.currentTime, .05); bFx.gain.setTargetAtTime(volS, ac.currentTime, .05); bAmb.gain.setTargetAtTime(volS, ac.currentTime, .05); } }
  // batida da música agora: 0..1 dentro do tempo (para o fundo e os ataques baterem junto)
  function batida() { if (!ac || !atual || !atual.t0) return (performance.now() / 500) % 1; const b = 60 / MUSICAS[atual.n].bpm / (atual.k || 1); return (((ac.currentTime - atual.t0) / b) % 1 + 1) % 1; }
  document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
  return { liga, toca, para, furia, ritmo, abafa, ambiente, fx, voz, volumes, batida, prepara, get nome() { return atual && atual.n; }, get ac() { return ac; }, get pronto() { return !!fxBuf; } };
})();
