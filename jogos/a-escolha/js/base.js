/* =========================================================================
   A ESCOLHA · base: utilidades, sorteio, plano da conta, salvar, som e ícones
   ========================================================================= */
'use strict';
const AE = window.AE = {};
AE.ID = 'a-escolha';
AE.VERSAO = '1.1.0';
window.VERSAO_JOGO = AE.VERSAO;

/* ---------------- utilidades ---------------- */
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => Math.round(n).toLocaleString('pt-BR');
const reais = n => (n < 0 ? '-R$ ' : 'R$ ') + fmt(Math.abs(n));
const R = () => Math.random();
const ri = (a, b) => a + Math.floor(R() * (b - a + 1));
const pick = arr => arr[Math.floor(R() * arr.length)];
const chance = p => R() < p;
const embaralhar = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pesado = itens => { let t = 0; for (const it of itens) t += it.peso || 1; let r = R() * t; for (const it of itens) { r -= it.peso || 1; if (r <= 0) return it; } return itens[itens.length - 1]; };
const uid = () => Math.random().toString(36).slice(2, 9);
AE.u = { clamp, esc, fmt, reais, R, ri, pick, chance, embaralhar, pesado, uid };

/* ---------------- avisar a Arcádia ---------------- */
AE.avisar = (evento, extra = {}) => { try { parent.postMessage({ fonte: 'arcadia-jogo', id: AE.ID, evento, ...extra }, '*'); } catch (e) {} };
AE.dentroDaArcadia = () => { try { return parent && parent !== window; } catch (e) { return true; } };

/* ---------------- plano da conta (Pro e Pro Max liberam extras) ---------------- */
AE.conta = function () {
  try { const C = parent && parent !== window && parent.ArcadiaConta; if (C && C.infoJogo) return C.infoJogo(); } catch (e) {}
  try { const c = JSON.parse(localStorage.getItem('arcadia.conta')); const u = c && c.usuario; if (u) return { logado: true, nome: u.nome || '', planos: (u.planos || []).slice(), dono: !!u.dono || u.selo === 'criador' }; } catch (e) {}
  return { logado: false, nome: '', planos: [], dono: false };
};
AE.temPro = () => { const i = AE.conta(); return !!(i.dono || (i.planos || []).includes('pro') || (i.planos || []).includes('promax')); };
AE.temMax = () => { const i = AE.conta(); return !!(i.dono || (i.planos || []).includes('promax')); };
AE.nivelPlano = () => AE.temMax() ? 2 : AE.temPro() ? 1 : 0;
AE.vagasDeVida = () => [1, 3, 10][AE.nivelPlano()];

/* ---------------- salvar ---------------- */
const CH_VIDAS = 'a-escolha:vidas';
const CH_ATUAL = 'a-escolha:atual';
const CH_FINAIS = 'a-escolha:finais';
const CH_CONFIG = 'a-escolha:config';
const lerJ = (k, pad) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? pad : v; } catch (e) { return pad; } };
const gravarJ = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
AE.salvo = {
  vidas: () => lerJ(CH_VIDAS, {}),
  atual: () => { try { return localStorage.getItem(CH_ATUAL) || ''; } catch (e) { return ''; } },
  gravarVida(S) { if (!S) return; const v = AE.salvo.vidas(); v[S.id] = S; if (!gravarJ(CH_VIDAS, v)) { for (const k in v) if (k !== S.id) v[k].snap = []; S.snap = (S.snap || []).slice(-2); gravarJ(CH_VIDAS, v); } try { localStorage.setItem(CH_ATUAL, S.id); } catch (e) {} },
  apagarVida(id) { const v = AE.salvo.vidas(); delete v[id]; gravarJ(CH_VIDAS, v); if (AE.salvo.atual() === id) try { localStorage.removeItem(CH_ATUAL); } catch (e) {} },
  finais: () => lerJ(CH_FINAIS, {}),
  gravarFinal(id, dados) { const f = AE.salvo.finais(); const novo = !f[id]; f[id] = f[id] || { ...dados, quando: Date.now(), vezes: 0 }; f[id].vezes++; gravarJ(CH_FINAIS, f); return novo; },
  config: () => lerJ(CH_CONFIG, { som: true, rapido: false }),
  gravarConfig(c) { gravarJ(CH_CONFIG, c); }
};
let gravarTimer = 0;
AE.gravar = () => { clearTimeout(gravarTimer); gravarTimer = setTimeout(() => AE.salvo.gravarVida(AE.S), 250); };

/* ---------------- som (Web Audio, suave e com eco curto) ---------------- */
AE.som = (function () {
  let ac = null, mestre = null, eco = null, ligado = AE.salvo.config().som !== false;
  function iniciar() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return true; }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      const comp = ac.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3;
      mestre = ac.createGain(); mestre.gain.value = 0.55; mestre.connect(comp); comp.connect(ac.destination);
      // eco de sala: resposta curta feita de ruído que some
      const n = Math.floor(ac.sampleRate * 1.1), buf = ac.createBuffer(2, n, ac.sampleRate);
      for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2); }
      const conv = ac.createConvolver(); conv.buffer = buf; eco = ac.createGain(); eco.gain.value = 0.22; eco.connect(conv); conv.connect(mestre);
      return true;
    } catch (e) { ac = null; return false; }
  }
  // nota de madeira/marimba: senoide + harmônico, ataque rápido e queda suave
  function nota(freq, quando = 0, dur = 0.5, vol = 0.22, tipo = 'marimba') {
    if (!ligado || !iniciar()) return;
    const t = ac.currentTime + quando, g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = tipo === 'sino' ? 6000 : 3200;
    g.connect(lp); lp.connect(mestre); lp.connect(eco);
    const parciais = tipo === 'sino' ? [[1, 1], [2.76, 0.35], [5.4, 0.12]] : tipo === 'pad' ? [[1, 1], [2, 0.25], [3, 0.08]] : [[1, 1], [4, 0.18], [10, 0.03]];
    for (const [m, a] of parciais) {
      const o = ac.createOscillator(), og = ac.createGain(); o.type = tipo === 'pad' ? 'triangle' : 'sine'; o.frequency.value = freq * m;
      og.gain.value = a; if (m > 3 && tipo !== 'sino') { og.gain.setValueAtTime(a, t); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.08); }
      o.connect(og); og.connect(g); o.start(t); o.stop(t + dur + 0.05);
    }
  }
  function toque(freqA, freqB, dur, vol) { // "bolha": senoide que sobe de tom
    if (!ligado || !iniciar()) return;
    const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(freqA, t); o.frequency.exponentialRampToValueAtTime(freqB, t + dur * 0.7);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(mestre); g.connect(eco); o.start(t); o.stop(t + dur + 0.02);
  }
  function papel() { // clique de papel: ruído curto filtrado
    if (!ligado || !iniciar()) return;
    const t = ac.currentTime, n = Math.floor(ac.sampleRate * 0.03), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
    const s = ac.createBufferSource(); s.buffer = b; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = 1.2;
    const g = ac.createGain(); g.gain.value = 0.35; s.connect(f); f.connect(g); g.connect(mestre); s.start(t);
  }
  const C4 = 261.63, esc = s => C4 * Math.pow(2, s / 12);
  return {
    iniciar, get ligado() { return ligado; },
    alternar() { ligado = !ligado; const c = AE.salvo.config(); c.som = ligado; AE.salvo.gravarConfig(c); if (ligado) this.clique(); return ligado; },
    clique() { papel(); },
    balao() { toque(420, 880, 0.12, 0.12); },
    escolha() { nota(esc(12), 0, 0.35, 0.18); nota(esc(19), 0.06, 0.4, 0.12); },
    aniversario() { [0, 4, 7, 12].forEach((s, i) => nota(esc(s + 12), i * 0.07, 0.6, 0.16)); },
    dinheiro() { nota(esc(28), 0, 0.25, 0.12, 'sino'); nota(esc(31), 0.08, 0.4, 0.12, 'sino'); },
    bom() { nota(esc(16), 0, 0.4, 0.16); nota(esc(23), 0.09, 0.55, 0.14); },
    ruim() { nota(esc(7), 0, 0.5, 0.16, 'pad'); nota(esc(3), 0.14, 0.7, 0.14, 'pad'); },
    trava() { nota(esc(10), 0, 0.2, 0.12); nota(esc(5), 0.08, 0.3, 0.1); },
    morte() { [[-5, 0], [-2, 0.25], [3, 0.5], [7, 0.75]].forEach(([s, q]) => nota(esc(s), q, 2.2, 0.12, 'pad')); },
    final() { [0, 7, 12, 16, 19, 24].forEach((s, i) => nota(esc(s + 12), i * 0.11, 1.4, 0.12, 'sino')); },
    amor() { nota(esc(16), 0, 0.5, 0.13, 'sino'); nota(esc(20), 0.12, 0.5, 0.12, 'sino'); nota(esc(23), 0.24, 0.8, 0.12, 'sino'); },
    bebe() { [24, 28, 31, 36].forEach((s, i) => nota(esc(s), i * 0.09, 0.45, 0.1, 'sino')); }
  };
})();

/* ---------------- ícones desenhados (SVG de traço, sem emojis) ---------------- */
const IC = {
  mais: '<path d="M12 5v14M5 12h14"/>',
  bolo: '<path d="M4 20h16M5 20v-6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v6"/><path d="M5 16c1.5 1.2 3 1.2 4.5 0s3-1.2 4.5 0 3 1.2 5 0"/><path d="M12 12V8"/><path d="M12 4.5c.8.9.8 1.9 0 2.5-.8-.6-.8-1.6 0-2.5z"/>',
  maleta: '<rect x="3.5" y="7.5" width="17" height="12" rx="2.5"/><path d="M9 7.5V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5M3.5 13h17M11 13v1.5h2V13"/>',
  capelo: '<path d="M2.5 9.5 12 5l9.5 4.5L12 14z"/><path d="M6.5 11.5V16c3 2.4 8 2.4 11 0v-4.5M21.5 9.5V15"/>',
  casa: '<path d="M4 11 12 4.5 20 11"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5h4v5"/>',
  coracao: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z"/>',
  pessoas: '<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19.5c.6-3.4 2.8-5.2 5.5-5.2s4.9 1.8 5.5 5.2"/><circle cx="16.5" cy="9" r="2.4"/><path d="M15.6 14.4c2.6-.3 4.4 1.2 4.9 4.6"/>',
  bussola: '<circle cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  moeda: '<circle cx="12" cy="12" r="8.5"/><path d="M14.8 9.3c-.5-.9-1.6-1.4-2.8-1.4-1.6 0-2.8.8-2.8 2s1.1 1.7 2.8 2.1 2.9.9 2.9 2.2-1.3 2-2.9 2c-1.3 0-2.4-.6-2.9-1.5M12 6.5v11"/>',
  sorriso: '<circle cx="12" cy="12" r="8.5"/><path d="M8.3 14.2c1.9 2.2 5.5 2.2 7.4 0"/><path d="M9 9.8v.4M15 9.8v.4"/>',
  pulso: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z"/><path d="M6 12h3l1.4-2.5 2.2 5 1.4-2.5H18"/>',
  cerebro: '<path d="M9.5 4.5a2.7 2.7 0 0 0-2.7 2.6 3 3 0 0 0-2.3 4.6 3 3 0 0 0 1.4 4.7 2.9 2.9 0 0 0 3.6 3.1V4.5z"/><path d="M14.5 4.5a2.7 2.7 0 0 1 2.7 2.6 3 3 0 0 1 2.3 4.6 3 3 0 0 1-1.4 4.7 2.9 2.9 0 0 1-3.6 3.1V4.5z"/><path d="M9.5 10H8M14.5 10H16M9.5 14.5H8.3M14.5 14.5h1.2"/>',
  brilho: '<path d="M12 3.5c.6 4.4 2 5.8 6.5 6.5-4.5.7-5.9 2.1-6.5 6.5-.6-4.4-2-5.8-6.5-6.5 4.5-.7 5.9-2.1 6.5-6.5z"/><path d="M18.5 15.5c.3 1.7.8 2.2 2.5 2.5-1.7.3-2.2.8-2.5 2.5-.3-1.7-.8-2.2-2.5-2.5 1.7-.3 2.2-.8 2.5-2.5z"/>',
  estrela: '<path d="m12 3.8 2.5 5.1 5.6.8-4 4 1 5.6-5.1-2.7-5 2.7 1-5.6-4.1-4 5.6-.8z"/>',
  coroa: '<path d="M4 17.5 3 8l5 4 4-6.5 4 6.5 5-4-1 9.5z"/><path d="M4.5 20.5h15"/>',
  cadeado: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/><path d="M12 14.5v2"/>',
  x: '<path d="m6.5 6.5 11 11M17.5 6.5l-11 11"/>',
  voltar: '<path d="M14.5 5.5 8 12l6.5 6.5"/>',
  seguir: '<path d="m9.5 5.5 6.5 6.5-6.5 6.5"/>',
  somOn: '<path d="M4.5 9.5h3l4.5-4v13l-4.5-4h-3z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/>',
  somOff: '<path d="M4.5 9.5h3l4.5-4v13l-4.5-4h-3z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>',
  livro: '<path d="M4.5 5.5c2.5-1 5-1 7.5.5v13c-2.5-1.5-5-1.5-7.5-.5z"/><path d="M19.5 5.5c-2.5-1-5-1-7.5.5v13c2.5-1.5 5-1.5 7.5-.5z"/>',
  menu: '<path d="M4.5 7h15M4.5 12h15M4.5 17h15"/>',
  pessoa: '<circle cx="12" cy="8" r="3.6"/><path d="M5 20c.8-4 3.6-6.2 7-6.2s6.2 2.2 7 6.2"/>',
  bebe: '<circle cx="12" cy="12.5" r="7"/><path d="M12 5.5c-1-1.5-.2-2.5 1-2.5"/><path d="M9.5 15c1.4 1.2 3.6 1.2 5 0M9.6 11.3v.3M14.4 11.3v.3"/>',
  carro: '<path d="M3.5 15.5v-3l2-4.5a2 2 0 0 1 1.8-1.2h9.4a2 2 0 0 1 1.8 1.2l2 4.5v3"/><rect x="3" y="12" width="18" height="4.5" rx="1.5"/><circle cx="7.5" cy="17.5" r="1.8"/><circle cx="16.5" cy="17.5" r="1.8"/>',
  barco: '<path d="M3 15.5h18l-2.5 4h-13z"/><path d="M12 4v11.5M12 5l6 8.5h-6"/>',
  aviao: '<path d="M10.5 20.5 12 15l-6.5 2.5L4 16l7-5V5.5a1.5 1.5 0 0 1 3 0V11l7 5-1.5 1.5L13 15l1.5 5.5L12 21z"/>',
  diamante: '<path d="M6.5 4.5h11l3 4.5L12 20 3.5 9z"/><path d="M3.5 9h17M9 4.5 8 9l4 11 4-11-1-4.5"/>',
  pata: '<circle cx="7" cy="10" r="1.7"/><circle cx="10.2" cy="6.6" r="1.7"/><circle cx="13.8" cy="6.6" r="1.7"/><circle cx="17" cy="10" r="1.7"/><path d="M12 11.5c-2.4 0-5 3.3-5 5.6 0 1.6 1.3 2.4 2.7 2.1 1-.2 1.5-.6 2.3-.6s1.3.4 2.3.6c1.4.3 2.7-.5 2.7-2.1 0-2.3-2.6-5.6-5-5.6z"/>',
  mascara: '<path d="M3.5 8.5c3-1.5 14-1.5 17 0 0 4.5-2 8-5 8-1.6 0-2.4-1.8-3.5-1.8s-1.9 1.8-3.5 1.8c-3 0-5-3.5-5-8z"/><path d="M7 11.3c.8-.6 2-.6 2.8 0M14.2 11.3c.8-.6 2-.6 2.8 0"/>',
  grade: '<rect x="4" y="3.5" width="16" height="17" rx="1.5"/><path d="M8 3.5v17M12 3.5v17M16 3.5v17"/>',
  globo: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 3.5 5.4 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.4-3.5-8.5s1-5.9 3.5-8.5z"/>',
  dado: '<rect x="4" y="4" width="16" height="16" rx="3.5"/><circle cx="8.5" cy="8.5" r=".9"/><circle cx="15.5" cy="15.5" r=".9"/><circle cx="12" cy="12" r=".9"/><circle cx="15.5" cy="8.5" r=".9"/><circle cx="8.5" cy="15.5" r=".9"/>',
  bilhete: '<path d="M3.5 8a2 2 0 0 0 0 4v4a1.5 1.5 0 0 0 1.5 1.5h14a1.5 1.5 0 0 0 1.5-1.5v-4a2 2 0 0 0 0-4V6.5A1.5 1.5 0 0 0 19 5H5a1.5 1.5 0 0 0-1.5 1.5z" transform="translate(0 1)"/><path d="M14.5 6v13" stroke-dasharray="1.5 2"/>',
  haltere: '<path d="M7 7v10M17 7v10M4.5 9.5v5M19.5 9.5v5M7 12h10"/>',
  folha: '<path d="M5 19c0-8 5-13.5 14.5-14-.5 9.5-6 14.5-14 14z"/><path d="M5 19c3-4.5 6-7 9-9"/>',
  cruz: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/>',
  anel: '<circle cx="12" cy="14.5" r="5.5"/><path d="m9.5 9.5-1.5-3 2-2h4l2 2-1.5 3"/>',
  presente: '<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M3 9h18M12 9v11"/><path d="M12 9c-1-3-5-4.5-5.5-2.5S10 9 12 9zM12 9c1-3 5-4.5 5.5-2.5S14 9 12 9z"/>',
  balao: '<path d="M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5h-7L7.5 20v-3.5H5A1.5 1.5 0 0 1 3.5 15V7A1.5 1.5 0 0 1 5 5.5z"/>',
  celular: '<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/>',
  camera: '<path d="M4 8.5h3l1.5-2h7l1.5 2h3v10H4z"/><circle cx="12" cy="13.3" r="3.3"/>',
  microfone: '<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M6 11.5a6 6 0 0 0 12 0M12 17.5v3M9 20.5h6"/>',
  bola: '<circle cx="12" cy="12" r="8.5"/><path d="m12 8 3 2.2-1.1 3.6h-3.8L9 10.2z"/><path d="M12 8V3.5M15 10.2l4.2-1.5M13.9 13.8l2.6 3.7M10.1 13.8l-2.6 3.7M9 10.2 4.8 8.7"/>',
  paleta: '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 1.8-.8 1.5-1.8-.4-1.2.3-2.2 1.6-2.2H17a3.5 3.5 0 0 0 3.5-3.5c0-5.3-3.8-9.5-8.5-9.5z"/><circle cx="7.8" cy="11" r="1"/><circle cx="10" cy="7.3" r="1"/><circle cx="14.5" cy="7.3" r="1"/>',
  codigo: '<path d="m8.5 7.5-4.5 4.5 4.5 4.5M15.5 7.5l4.5 4.5-4.5 4.5M13.5 5l-3 14"/>',
  chef: '<path d="M7 14.5c-2.3-.3-3.5-2-3.2-3.8.3-1.7 2-2.9 3.8-2.5A4.6 4.6 0 0 1 12 5a4.6 4.6 0 0 1 4.4 3.2c1.8-.4 3.5.8 3.8 2.5.3 1.8-.9 3.5-3.2 3.8"/><path d="M7 14.5V19h10v-4.5M7 16.5h10"/>',
  ferramenta: '<path d="M14.5 6.5a4 4 0 0 1 5 5l-2-.5-1.5 1.5L5.5 19A1.8 1.8 0 0 1 3 16.5L13.5 6l1.5-1.5z"/>',
  escudo: '<path d="M12 3.5 19.5 6v5.5c0 4.5-3.2 7.8-7.5 9-4.3-1.2-7.5-4.5-7.5-9V6z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
  fogo: '<path d="M12 20.5c-3.6 0-6-2.5-6-5.8 0-3.6 3-5.3 3.5-9.2 2.3 1.4 3.5 3.5 3.5 5.5 1-.6 1.6-1.8 1.7-3 2.2 1.8 3.3 4.2 3.3 6.7 0 3.3-2.4 5.8-6 5.8z"/>',
  foguete: '<path d="M12 3c3 2.2 4.5 5.5 4.5 9.5l-1.5 4h-6l-1.5-4C7.5 8.5 9 5.2 12 3z"/><circle cx="12" cy="10" r="1.6"/><path d="M7.5 12.5 5 15.5l3 1M16.5 12.5 19 15.5l-3 1M10.5 19.5l1.5 2 1.5-2"/>',
  balanca: '<path d="M12 4v16M7 20h10M5 7h14"/><path d="m5 7-2.5 6a2.5 2.5 0 0 0 5 0zM19 7l-2.5 6a2.5 2.5 0 0 0 5 0z"/>',
  grafico: '<path d="M4 20V4M4 20h16"/><path d="m7 15 4-4.5 3 2.5 5-6"/>',
  relogio: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  lapide: '<path d="M6 20.5V10a6 6 0 0 1 12 0v10.5z"/><path d="M4 20.5h16M12 9v6M9.5 11.5h5"/>',
  ampulheta: '<path d="M6.5 3.5h11M6.5 20.5h11M7.5 3.5c0 4.5 4.5 5.5 4.5 8.5s-4.5 4-4.5 8.5M16.5 3.5c0 4.5-4.5 5.5-4.5 8.5s4.5 4 4.5 8.5"/><path d="M9.5 18.5c1-1.3 4-1.3 5 0"/>',
  varinha: '<path d="m4 20 11-11"/><path d="m13.5 7.5 3 3"/><path d="M18 3v3M16.5 4.5h3M20 8.5v2M19 9.5h2M10.5 3.5v2M9.5 4.5h2"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  alerta: '<path d="M12 4 21 19.5H3z"/><path d="M12 10v4.5M12 17v.3"/>',
  trofeu: '<path d="M8 4.5h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H4.5c0 3 1.5 4.5 3.7 4.8M16 6h3.5c0 3-1.5 4.5-3.7 4.8M12 13.5V17M8.5 20.5h7l-1-3.5h-5z"/>',
  mapa: '<path d="M3.5 6.5 9 4.5l6 2 5.5-2v13l-5.5 2-6-2-5.5 2z"/><path d="M9 4.5v13M15 6.5v13"/>',
  salvar: '<path d="M5 4.5h11l3 3V19a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19z"/><path d="M8 4.5v4h7v-4M8 20.5v-6h8v6"/>',
  dinheiro: '<rect x="2.5" y="6.5" width="19" height="11" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v.1M18 14.4v.1"/>',
  saco: '<path d="M9 4.5h6l-1.5 3c4 1.5 6.5 5 6.5 8.5 0 3-2.5 4.5-8 4.5s-8-1.5-8-4.5c0-3.5 2.5-7 6.5-8.5z"/><path d="M13.6 12c-.4-.6-1-.9-1.7-.9-1 0-1.7.5-1.7 1.2s.7 1 1.7 1.2 1.7.6 1.7 1.3-.8 1.2-1.7 1.2c-.8 0-1.5-.4-1.8-1M12 10v7"/>',
  porta: '<path d="M6 20.5V4.5h12v16M3.5 20.5h17"/><circle cx="14.5" cy="12.5" r=".9"/>',
  musica: '<path d="M9 17.5V5.5l10-2v12"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/>',
  claquete: '<path d="M4 9.5h16v10H4z"/><path d="M4 9.5 3.3 6l15.6-2.8.7 3.5zM8 5.6l2 3.3M12.6 4.8l2 3.3"/>',
  pena: '<path d="M20 4c-8 0-13 5-13.5 12.5L5 20"/><path d="M20 4c0 7-4 12.5-11.5 12.5M10 13.5h5"/>',
  hospital: '<path d="M4 20.5V7.5h16v13M2.5 20.5h19"/><path d="M12 10v5M9.5 12.5h5M10 20.5v-3h4v3"/>',
  tenda: '<path d="M3 19.5 12 4.5l9 15z"/><path d="M12 4.5v15M9 19.5l3-5 3 5"/>',
  predio: '<path d="M5 20.5v-16h9v16M14 9.5h5v11M3 20.5h18"/><path d="M8 8h3M8 11.5h3M8 15h3M16.5 13h.1M16.5 16.5h.1"/>',
  trem: '<rect x="6" y="3.5" width="12" height="13" rx="3"/><path d="M6 10.5h12M9.5 13.5h.1M14.5 13.5h.1M8.5 20.5l1.5-4M15.5 20.5l-1.5-4"/>',
  urna: '<path d="M4.5 11h15v9.5h-15z"/><path d="M8 11 9.5 4.5h5L16 11M9.5 14.5h5"/>',
  lupa: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>',
  sol: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
  lua: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>',
  raio: '<path d="m13 3-8 11h6l-1 7 8-11h-6z"/>',
  igual: '<path d="M6 9.5h12M6 14.5h12"/>',
  editar: '<path d="M4.5 19.5 5.5 15 15.5 5a2.1 2.1 0 0 1 3 3l-10 10z"/><path d="m13.5 7 3 3"/>',
  lixo: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5"/>',
  sair: '<path d="M14 4.5H6v15h8M10.5 12h10M17 8.5l3.5 3.5-3.5 3.5"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 8v.2"/>',
  laco: '<path d="M12 12c-3-4-7-5-7.5-2.5S6 15 12 12zm0 0c3-4 7-5 7.5-2.5S18 15 12 12zm0 0-2.5 7M12 12l2.5 7"/>',
  arvore: '<path d="M12 20.5v-5"/><path d="M12 3.5c-3.3 0-6 2.6-6 6 0 3.2 2.6 6 6 6s6-2.8 6-6c0-3.4-2.7-6-6-6z"/><path d="M12 15.5 9.5 13M12 13.5l2.5-2.5"/>'
};
AE.icone = (nome, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${IC[nome] || IC.info}</svg>`;
AE.IC = IC;
