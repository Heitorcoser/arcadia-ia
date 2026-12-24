/* =====================================================================
   BALL FIGHT · base: utilidades, conta/planos, salvar (aparelho + nuvem),
   economia, classificação e sons gerados por código
   ===================================================================== */
(function () {
'use strict';
const BF = window.BF = window.BF || {};
BF.ID = 'ball-fight';
window.VERSAO_JOGO = BF.VERSAO = '1.1.0';

/* ---------------- utilidades ---------------- */
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const rnd = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const lerp = (a, b, k) => a + (b - a) * k;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const ang = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => Math.round(n).toLocaleString('pt-BR');
const hoje = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
BF.u = { clamp, rnd, ri, pick, lerp, dist, ang, esc, fmt, hoje };
BF.$ = s => document.querySelector(s);
BF.$$ = s => Array.from(document.querySelectorAll(s));

/* ---------------- avisar a Arcádia ---------------- */
BF.avisar = (evento, extra = {}) => { try { parent.postMessage({ fonte: 'arcadia-jogo', id: BF.ID, evento, ...extra }, '*'); } catch (e) {} };
BF.dentroDaArcadia = () => { try { return parent && parent !== window; } catch (e) { return true; } };

/* ---------------- conta e planos (Pro / Pro Max) ---------------- */
BF.conta = function () {
  try { const C = parent && parent !== window && parent.ArcadiaConta; if (C && C.infoJogo) return C.infoJogo(); } catch (e) {}
  try { const c = JSON.parse(localStorage.getItem('arcadia.conta')); const u = c && c.usuario; if (u) return { logado: true, nome: u.nome || '', planos: (u.planos || []).slice(), dono: !!u.dono || u.selo === 'criador' }; } catch (e) {}
  return { logado: false, nome: '', planos: [], dono: false };
};
BF.temPro = () => { const i = BF.conta(); return !!(i.dono || (i.planos || []).includes('pro') || (i.planos || []).includes('promax')); };
BF.temMax = () => { const i = BF.conta(); return !!(i.dono || (i.planos || []).includes('promax')); };
BF.nivelPlano = () => BF.temMax() ? 2 : BF.temPro() ? 1 : 0;
BF.multMoedas = () => [1, 1.5, 2][BF.nivelPlano()];
BF.abrirPlanos = () => { BF.avisar('abrir-planos'); if (!BF.dentroDaArcadia()) window.open('../../index.html', '_top'); };
BF.contaApi = () => { try { const C = parent && parent !== window && parent.ArcadiaConta; if (C && C.logado && C.logado() && C.api) return C; } catch (e) {} return null; };

/* ---------------- dados salvos ---------------- */
const CHAVE = 'ball-fight:dados';
const NUVEM = 'jogo:ball-fight';
const novo = () => ({ v: 1, moedas: 150, bolas: { lamina: { nivel: 1 } }, sel: 'lamina', pr: 0, prMax: 0, vit: 0, der: 0, partidas: 0, serie: 0, botVit: {}, bauDiario: '', bauMax: '', abertos: 0, concluido: false, nome: '', config: { som: true, vibrar: true, efeitos: 2 }, atualizado: 0 });
function ler() { try { const d = JSON.parse(localStorage.getItem(CHAVE)); if (d && d.v === 1) return Object.assign(novo(), d, { config: Object.assign(novo().config, d.config || {}) }); } catch (e) {} return novo(); }
BF.D = ler();
let timerNuvem = 0;
BF.salvar = function () {
  BF.D.atualizado = Date.now();
  try { localStorage.setItem(CHAVE, JSON.stringify(BF.D)); } catch (e) {}
  clearTimeout(timerNuvem);
  timerNuvem = setTimeout(() => { const C = BF.contaApi(); if (C) C.api('salvarNuvem', { chave: NUVEM, valor: JSON.stringify(BF.D) }).catch(() => {}); }, 2500);
};
BF.sincronizar = async function () {
  const C = BF.contaApi(); if (!C) return false;
  try {
    const r = await C.api('lerNuvem', { chave: NUVEM });
    if (r && r.valor) {
      const n = JSON.parse(r.valor);
      if (n && n.v === 1 && (n.atualizado || 0) > (BF.D.atualizado || 0)) { BF.D = Object.assign(novo(), n, { config: Object.assign(novo().config, n.config || {}) }); try { localStorage.setItem(CHAVE, JSON.stringify(BF.D)); } catch (e) {} return true; }
    }
    if ((BF.D.atualizado || 0) > 0) C.api('salvarNuvem', { chave: NUVEM, valor: JSON.stringify(BF.D) }).catch(() => {});
  } catch (e) {}
  return false;
};
BF.nomeJogador = () => { const c = BF.conta(); return (c.logado && c.nome) || BF.D.nome || 'Jogador'; };

/* ---------------- coleção ---------------- */
BF.criador = () => !!BF.conta().dono;
BF.tem = id => {
  const d = BF.BOLAS[id]; if (!d) return false;
  if (BF.criador()) return true; // o criador da Arcádia tem todas as bolas
  if (d.raridade === 'pro') return BF.temPro();
  if (d.raridade === 'promax') return BF.temMax();
  return !!BF.D.bolas[id];
};
BF.nivel = id => { const d = BF.BOLAS[id]; if (d && (d.raridade === 'pro' || d.raridade === 'promax')) return 5; return (BF.D.bolas[id] && BF.D.bolas[id].nivel) || 1; };
BF.bolaSel = () => (BF.tem(BF.D.sel) ? BF.D.sel : 'lamina');
BF.ganharMoedas = (base) => { const q = Math.round(base * BF.multMoedas()); BF.D.moedas += q; BF.salvar(); return q; };

/* ---------------- classificação ---------------- */
BF.TIERS = [
  { id: 'bronze', nome: 'Bronze', cor: '#c98652', cor2: '#7a4a26' },
  { id: 'prata', nome: 'Prata', cor: '#c9d3df', cor2: '#77839a' },
  { id: 'ouro', nome: 'Ouro', cor: '#ffd23f', cor2: '#b8860b' },
  { id: 'diamante', nome: 'Diamante', cor: '#7ee8ff', cor2: '#2c8fd6' },
  { id: 'mestre', nome: 'Mestre', cor: '#c77dff', cor2: '#6a1fb0' },
  { id: 'graomestre', nome: 'Grão-Mestre', cor: '#ff5d73', cor2: '#a3122b' },
  { id: 'lenda', nome: 'Lenda', cor: '#fff3b0', cor2: '#ff9f1c' }
];
BF.rank = pr => {
  pr = Math.max(0, pr | 0);
  const ti = Math.min(BF.TIERS.length - 1, Math.floor(pr / 300));
  const t = BF.TIERS[ti];
  if (t.id === 'lenda') return { ...t, ti, div: '', nomeCompleto: 'Lenda', pts: pr - 1800, prox: null };
  const dv = Math.floor((pr % 300) / 100);
  return { ...t, ti, div: ['III', 'II', 'I'][dv], nomeCompleto: t.nome + ' ' + ['III', 'II', 'I'][dv], pts: pr % 100, prox: 100 };
};
BF.emblemaRank = (pr, tam = 40) => {
  const r = BF.rank(pr);
  const id = 'g' + Math.random().toString(36).slice(2, 7);
  const pontas = 5 + r.ti;
  let pts = '';
  for (let i = 0; i < pontas * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / pontas; const rr = i % 2 ? 26 : 44; pts += (50 + Math.cos(a) * rr).toFixed(1) + ',' + (50 + Math.sin(a) * rr).toFixed(1) + ' '; }
  return `<svg class="emblema" width="${tam}" height="${tam}" viewBox="0 0 100 100"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${r.cor}"/><stop offset="1" stop-color="${r.cor2}"/></linearGradient></defs>
  <polygon points="${pts}" fill="url(#${id})" stroke="#0b0a14" stroke-width="5" stroke-linejoin="round"/>
  <circle cx="50" cy="50" r="20" fill="#0b0a14" opacity=".55"/>
  <text x="50" y="58" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="900" font-size="${r.div.length > 2 ? 17 : 21}" fill="#fff">${r.div || '★'}</text></svg>`;
};

/* ---------------- baús ---------------- */
BF.BAUS = [
  { id: 'simples', nome: 'Baú Simples', preco: 150, cor: '#8fb3ff', cor2: '#3d5fb8', chances: { comum: 70, raro: 24, epico: 5, lendario: 1, mitico: 0 } },
  { id: 'raro', nome: 'Baú Raro', preco: 400, cor: '#5fe3a1', cor2: '#13865a', chances: { comum: 25, raro: 50, epico: 20, lendario: 4.5, mitico: .5 } },
  { id: 'epico', nome: 'Baú Épico', preco: 900, cor: '#c77dff', cor2: '#6a1fb0', chances: { comum: 0, raro: 35, epico: 45, lendario: 16, mitico: 4 } }
];
BF.RARIDADES = {
  comum: { nome: 'Comum', cor: '#b9c3d6' }, raro: { nome: 'Raro', cor: '#4cc9f0' }, epico: { nome: 'Épico', cor: '#c77dff' },
  lendario: { nome: 'Lendário', cor: '#ffb703' }, mitico: { nome: 'Mítico', cor: '#ff4d8d' }, pro: { nome: 'Exclusiva Pro', cor: '#3dd6c6' }, promax: { nome: 'Exclusiva Pro Max', cor: '#ff7b00' }
};
BF.sortearBau = function (bau) {
  const tab = bau.chances; let tot = 0; for (const k in tab) tot += tab[k];
  let r = Math.random() * tot, rar = 'comum';
  for (const k in tab) { r -= tab[k]; if (r <= 0 && tab[k] > 0) { rar = k; break; } }
  const lista = Object.values(BF.BOLAS).filter(b => b.raridade === rar && !b.inicial);
  const bola = pick(lista.length ? lista : Object.values(BF.BOLAS).filter(b => b.raridade === 'comum'));
  const ja = BF.D.bolas[bola.id];
  let res;
  if (!ja) { BF.D.bolas[bola.id] = { nivel: 1 }; res = { bola, nova: true, nivel: 1 }; }
  else if (ja.nivel < 10) { ja.nivel++; res = { bola, nova: false, nivel: ja.nivel }; }
  else { const volta = Math.round(bau.preco * .4); BF.D.moedas += volta; res = { bola, nova: false, nivel: 10, moedas: volta }; }
  BF.D.abertos++;
  BF.salvar();
  return res;
};

/* ---------------- som (Web Audio, tudo gerado por código) ---------------- */
let AC = null, master = null, ultimoSom = {};
function ctx() {
  if (!BF.D.config.som) return null;
  try {
    if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = .55; const comp = AC.createDynamicsCompressor(); master.connect(comp); comp.connect(AC.destination); }
    if (AC.state === 'suspended') AC.resume();
    return AC;
  } catch (e) { return null; }
}
let ruidoBuf = null;
function ruido(a) { if (ruidoBuf) return ruidoBuf; const n = a.sampleRate * 1.2; ruidoBuf = a.createBuffer(1, n, a.sampleRate); const d = ruidoBuf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return ruidoBuf; }
function tom(a, { f = 440, f2 = null, tipo = 'sine', dur = .15, vol = .3, at = .005, atraso = 0 }) {
  const t = a.currentTime + atraso, o = a.createOscillator(), g = a.createGain();
  o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + at); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .05);
}
function chiado(a, { dur = .2, vol = .3, f = 1200, q = 1, tipo = 'bandpass', f2 = null, atraso = 0 }) {
  const t = a.currentTime + atraso, s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain();
  s.buffer = ruido(a); fl.type = tipo; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur); fl.Q.value = q;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
  s.connect(fl); fl.connect(g); g.connect(master); s.start(t, Math.random() * .5); s.stop(t + dur + .05);
}
const SONS = {
  clique: a => tom(a, { f: 660, f2: 990, tipo: 'triangle', dur: .07, vol: .18 }),
  hit: a => { tom(a, { f: 220 + Math.random() * 80, f2: 70, tipo: 'square', dur: .09, vol: .16 }); chiado(a, { dur: .08, vol: .22, f: 2400 }); },
  hitForte: a => { tom(a, { f: 160, f2: 40, tipo: 'sawtooth', dur: .22, vol: .26 }); chiado(a, { dur: .2, vol: .35, f: 900, f2: 200 }); },
  clash: a => { tom(a, { f: 1800 + Math.random() * 400, f2: 1300, tipo: 'square', dur: .12, vol: .09 }); tom(a, { f: 2700, tipo: 'sine', dur: .25, vol: .12 }); chiado(a, { dur: .06, vol: .2, f: 5000 }); },
  parede: a => tom(a, { f: 120, f2: 80, tipo: 'sine', dur: .06, vol: .1 }),
  tiro: a => { tom(a, { f: 900, f2: 300, tipo: 'triangle', dur: .1, vol: .1 }); chiado(a, { dur: .06, vol: .08, f: 3000 }); },
  hab: a => { tom(a, { f: 330, f2: 990, tipo: 'sawtooth', dur: .25, vol: .12 }); chiado(a, { dur: .3, vol: .18, f: 600, f2: 4000 }); },
  explo: a => { tom(a, { f: 90, f2: 30, tipo: 'sine', dur: .6, vol: .5 }); chiado(a, { dur: .7, vol: .5, f: 800, f2: 90, tipo: 'lowpass' }); },
  feixe: a => { tom(a, { f: 140, f2: 220, tipo: 'sawtooth', dur: .9, vol: .14, at: .05 }); tom(a, { f: 280, f2: 440, tipo: 'square', dur: .9, vol: .05, at: .05 }); chiado(a, { dur: .9, vol: .2, f: 1500, q: 3 }); },
  raio: a => { chiado(a, { dur: .35, vol: .45, f: 3500, f2: 300, q: .6 }); tom(a, { f: 60, f2: 30, tipo: 'square', dur: .3, vol: .2 }); },
  gelo: a => { for (let i = 0; i < 4; i++) tom(a, { f: 1800 + i * 500, tipo: 'sine', dur: .2, vol: .07, atraso: i * .04 }); chiado(a, { dur: .25, vol: .15, f: 6000 }); },
  cura: a => { [523, 659, 784, 1046].forEach((f, i) => tom(a, { f, tipo: 'sine', dur: .3, vol: .1, atraso: i * .06 })); },
  ult: a => { tom(a, { f: 110, f2: 880, tipo: 'sawtooth', dur: .7, vol: .18 }); tom(a, { f: 55, f2: 55, tipo: 'sine', dur: 1.2, vol: .35 }); chiado(a, { dur: 1, vol: .3, f: 300, f2: 6000 }); },
  morte: a => { tom(a, { f: 400, f2: 40, tipo: 'sawtooth', dur: .8, vol: .25 }); chiado(a, { dur: 1, vol: .45, f: 1000, f2: 100, tipo: 'lowpass' }); },
  vitoria: a => { [523, 659, 784, 1046, 1318].forEach((f, i) => tom(a, { f, tipo: 'triangle', dur: .35, vol: .14, atraso: i * .09 })); },
  derrota: a => { [392, 330, 262, 196].forEach((f, i) => tom(a, { f, tipo: 'triangle', dur: .4, vol: .12, atraso: i * .14 })); },
  moeda: a => { tom(a, { f: 988, tipo: 'square', dur: .07, vol: .07 }); tom(a, { f: 1318, tipo: 'square', dur: .2, vol: .07, atraso: .07 }); },
  bau: a => { chiado(a, { dur: .5, vol: .3, f: 200, f2: 4000, q: 2 }); },
  revelar: a => { [523, 784, 1046, 1568].forEach((f, i) => tom(a, { f, tipo: 'sine', dur: .5, vol: .12, atraso: i * .05 })); chiado(a, { dur: .8, vol: .2, f: 5000, q: .5 }); },
  quack: a => { tom(a, { f: 700, f2: 380, tipo: 'sawtooth', dur: .18, vol: .2 }); },
  tempo: a => { tom(a, { f: 1200, f2: 100, tipo: 'sine', dur: 1, vol: .25 }); for (let i = 0; i < 3; i++) tom(a, { f: 2000, tipo: 'square', dur: .03, vol: .05, atraso: .2 + i * .25 }); }
};
BF.som = function (nome) {
  const a = ctx(); if (!a || !SONS[nome]) return;
  const agora = performance.now();
  if (ultimoSom[nome] && agora - ultimoSom[nome] < 45) return;
  ultimoSom[nome] = agora;
  try { SONS[nome](a); } catch (e) {}
};
BF.vibrar = ms => { if (BF.D.config.vibrar && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} };
})();
