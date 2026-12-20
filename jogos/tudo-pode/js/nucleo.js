/* =========================================================================
   TUDO PODE · núcleo: estado salvo, sorteio, som, mensagens e controles
   ========================================================================= */
'use strict';
const TP = window.TP = {};
TP.ID = 'tudo-pode';
TP.VERSAO = '1.1.0';
window.VERSAO_JOGO = TP.VERSAO;

/* ---------------- utilidades ---------------- */
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => Math.round(n).toLocaleString('pt-BR');
const dinheiroTxt = n => '$' + fmt(n);
TP.util = { clamp, lerp, dist, esc, fmt, dinheiroTxt };

// sorteio com semente (a cidade muda a cada vida nova)
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
TP.rand = Math.random;
const R = () => TP.rand();
const ri = (a, b) => a + Math.floor(R() * (b - a + 1));
const pick = arr => arr[Math.floor(R() * arr.length)];
const embaralhar = arr => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
TP.sorte = { ri, pick, embaralhar, R, mulberry32 };

/* ---------------- avisar a Arcádia ---------------- */
TP.avisar = (evento, extra = {}) => { try { parent.postMessage({ fonte: 'arcadia-jogo', id: TP.ID, evento, ...extra }, '*'); } catch (e) {} };

/* ---------------- plano da conta (o jogo é do Pro) ---------------- */
TP.conta = function () {
  try { const C = parent && parent !== window && parent.ArcadiaConta; if (C && C.infoJogo) return C.infoJogo(); } catch (e) {}
  try { const c = JSON.parse(localStorage.getItem('arcadia.conta')); const u = c && c.usuario; if (u) return { logado: true, nome: u.nome || '', planos: (u.planos || []).slice(), dono: !!u.dono || u.selo === 'criador' }; } catch (e) {}
  return { logado: false, nome: '', planos: [], dono: false };
};
TP.temPro = () => { const i = TP.conta(); return !!(i.dono || i.planos.includes('pro') || i.planos.includes('promax')); };
TP.temMax = () => { const i = TP.conta(); return !!(i.dono || i.planos.includes('promax')); };

/* ---------------- estado salvo ---------------- */
const CHAVE = TP.ID + ':save';
TP.novoEstado = function (seed) {
  return {
    v: 1, seed: seed || (Math.random() * 1e9 | 0), dinheiro: 300, fama: 0, energia: 100, procurado: 0,
    hora: 9, dia: 1, vida: null, carreiras: {}, conquistas: {}, contadores: {},
    trapacas: false, trap: {}, visual: { roupa: '#ff4fa3', pele: '#f2c29b', chapeu: '' , chapeus: ['']},
    pet: null, carros: [], prefeito: false, leis: {}, mochila: { peixes: 0, pedras: 0, notebook: false },
    telao: '', vivido: 0
  };
};
TP.carregar = function () {
  try { const s = JSON.parse(localStorage.getItem(CHAVE)); if (s && s.v === 1 && s.seed) return Object.assign(TP.novoEstado(s.seed), s); } catch (e) {}
  return null;
};
let tSalvar = 0;
TP.salvar = function (agora) {
  if (!TP.E) return;
  const f = () => { try { localStorage.setItem(CHAVE, JSON.stringify(TP.E)); } catch (e) {} };
  clearTimeout(tSalvar); if (agora) f(); else tSalvar = setTimeout(f, 800);
};
TP.apagarSave = () => { try { localStorage.removeItem(CHAVE); } catch (e) {} };

/* ---------------- som: sintetizado com envelope, filtros, eco de sala e compressor ---------------- */
TP.som = (function () {
  let ac = null, ligado = true, mestre = null, eco = null, ruidoBuf = null, motor = null, ambiente = null;
  try { ligado = localStorage.getItem(TP.ID + ':som') !== '0'; } catch (e) {}
  function montar() {
    if (ac) return ac;
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 4; comp.connect(ac.destination);
    mestre = ac.createGain(); mestre.gain.value = .9; mestre.connect(comp);
    // eco de sala (impulso gerado): deixa os sons menos "secos"
    const len = ac.sampleRate * 1.2 | 0, imp = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = imp.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    const conv = ac.createConvolver(); conv.buffer = imp; eco = ac.createGain(); eco.gain.value = .22; eco.connect(conv); conv.connect(comp);
    ruidoBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = ruidoBuf.getChannelData(0); let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b0 = .99765 * b0 + w * .099046; b1 = .963 * b1 + w * .2965164; b2 = .57 * b2 + w * 1.0526913; d[i] = (b0 + b1 + b2 + w * .1848) * .2; }
    return ac;
  }
  const ctx = () => { const a = montar(); if (a && a.state === 'suspended') a.resume(); return a; };
  // envelope de volume
  function env(g, t, ataque, vol, queda, sustenta = 0) { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, vol), t + ataque); g.gain.exponentialRampToValueAtTime(Math.max(.0001, sustenta || .0001), t + ataque + queda); }
  function saida(no, ecoQ = .5) { no.connect(mestre); if (ecoQ) { const e = ac.createGain(); e.gain.value = ecoQ; no.connect(e); e.connect(eco); } }
  function tom(freq, dur = .2, tipo = 'sine', vol = .1, desliza = 0, atraso = 0, o = {}) {
    if (!ligado) return; const a = ctx(); if (!a) return;
    const t = a.currentTime + atraso, os = a.createOscillator(), g = a.createGain();
    os.type = tipo; os.frequency.setValueAtTime(freq, t); if (desliza) os.frequency.exponentialRampToValueAtTime(Math.max(20, freq + desliza), t + dur);
    if (o.detune) os.detune.value = o.detune;
    let ult = os;
    if (o.filtro) { const f = a.createBiquadFilter(); f.type = o.filtroTipo || 'lowpass'; f.frequency.value = o.filtro; f.Q.value = o.q || .7; ult.connect(f); ult = f; }
    env(g, t, o.ataque || .005, vol, dur); ult.connect(g); saida(g, o.eco ?? .4); os.start(t); os.stop(t + dur + .05);
  }
  function ruido(dur = .25, vol = .1, freq = 1200, tipo = 'lowpass', atraso = 0, ate = 0, q = .8, ecoQ = .3) {
    if (!ligado) return; const a = ctx(); if (!a) return;
    const t = a.currentTime + atraso, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = ruidoBuf; s.loop = true; f.type = tipo; f.Q.value = q; f.frequency.setValueAtTime(freq, t); if (ate) f.frequency.exponentialRampToValueAtTime(ate, t + dur);
    env(g, t, .004, vol, dur); s.connect(f).connect(g); saida(g, ecoQ); s.start(t, Math.random()); s.stop(t + dur + .05);
  }
  // nota com timbre de "piano/marimba": fundamental + harmônicos que caem rápido
  function piano(freq, vol = .08, atraso = 0, dur = .9) { tom(freq, dur, 'triangle', vol, 0, atraso, { filtro: 2600 }); tom(freq * 2, dur * .45, 'sine', vol * .35, 0, atraso); tom(freq * 3.01, dur * .2, 'sine', vol * .12, 0, atraso); }
  function sino(freq, vol = .06, atraso = 0) { tom(freq, .9, 'sine', vol, 0, atraso, { eco: .7 }); tom(freq * 2.76, .35, 'sine', vol * .35, 0, atraso, { eco: .7 }); tom(freq * 5.4, .15, 'sine', vol * .15, 0, atraso, { eco: .7 }); }
  return {
    get ligado() { return ligado; },
    alternar() { ligado = !ligado; try { localStorage.setItem(TP.ID + ':som', ligado ? '1' : '0'); } catch (e) {} if (!ligado) { this.motor(0, false); this.ambiente(false); } return ligado; },
    destravar() { ctx(); },
    clique: () => { ruido(.025, .05, 3200, 'bandpass', 0, 0, 2, 0); tom(1400, .03, 'sine', .025, -300, 0, { eco: 0 }); },
    moeda: () => { sino(1318, .05); sino(1975, .045, .07); },
    erro: () => { tom(196, .22, 'sine', .12, -70, 0, { filtro: 600 }); ruido(.08, .04, 400, 'lowpass', 0, 0, .7, 0); },
    ok: () => { piano(523, .06); piano(659, .055, .05); piano(784, .05, .1); },
    vitoria: () => { [523, 659, 784, 1047].forEach((f, i) => piano(f, .07, i * .11, 1.1)); [262, 330, 392].forEach(f => tom(f, 1.4, 'sine', .03, 0, .44, { ataque: .1, eco: .8 })); },
    derrota: () => { [392, 349, 311, 262].forEach((f, i) => tom(f, .4, 'triangle', .06, 0, i * .16, { filtro: 900 })); },
    bip: (f = 880) => tom(f, .07, 'sine', .04, 0, 0, { eco: .1 }),
    quack: () => { for (const [d, at] of [[.16, 0], [.18, .2]]) { const a = ctx(); if (!a || !ligado) return; const t = a.currentTime + at, o = a.createOscillator(), g = a.createGain(), f1 = a.createBiquadFilter(), f2 = a.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(420, t); o.frequency.exponentialRampToValueAtTime(260, t + d); f1.type = 'bandpass'; f1.frequency.value = 900; f1.Q.value = 4; f2.type = 'bandpass'; f2.frequency.value = 1500; f2.Q.value = 5; env(g, t, .01, .22, d); o.connect(f1); o.connect(f2); f1.connect(g); f2.connect(g); saida(g, .2); o.start(t); o.stop(t + d + .05); } },
    batida: () => { tom(90, .25, 'sine', .25, -50, 0, { eco: .1 }); ruido(.3, .18, 1800, 'bandpass', 0, 600, 1.2, .2); tom(330, .35, 'square', .03, 0, .01, { filtro: 1200, filtroTipo: 'bandpass', q: 8, eco: .4 }); },
    explosao: () => { ruido(1.3, .3, 2200, 'lowpass', 0, 120, .7, .5); tom(60, 1, 'sine', .3, -30, 0, { eco: .2 }); },
    sirene: () => { const a = ctx(); if (!a || !ligado) return; const t = a.currentTime, o = a.createOscillator(), g = a.createGain(), f = a.createBiquadFilter(); o.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.value = 1800; o.frequency.setValueAtTime(650, t); o.frequency.linearRampToValueAtTime(1150, t + .45); o.frequency.linearRampToValueAtTime(650, t + .9); env(g, t, .05, .035, .9, .02); o.connect(f).connect(g); saida(g, .5); o.start(t); o.stop(t + .95); },
    agua: () => { ruido(.18, .07, 2500, 'highpass', 0, 0, .6, .3); for (let i = 0; i < 3; i++) tom(500 + Math.random() * 500, .06, 'sine', .03, 300, i * .04, { eco: .2 }); },
    pulo: () => { ruido(.25, .08, 500, 'bandpass', 0, 3000, 2, .2); },
    dado: () => { for (let i = 0; i < 7; i++) ruido(.03, .09, 2200 + Math.random() * 1500, 'bandpass', i * .055 + Math.random() * .02, 0, 3, .1); },
    nota: f => piano(f, .09),
    buzina: () => { tom(415, .32, 'square', .045, 0, 0, { filtro: 1400, eco: .2 }); tom(523, .32, 'square', .035, 0, 0, { filtro: 1400, eco: .2 }); },
    bumbo: () => { tom(140, .22, 'sine', .32, -95, 0, { eco: .05 }); ruido(.02, .05, 900, 'lowpass', 0, 0, .7, 0); },
    caixa: () => { ruido(.16, .12, 1800, 'bandpass', 0, 0, .9, .3); tom(220, .08, 'triangle', .06, -40, 0, { eco: .1 }); },
    chimbal: () => ruido(.04, .04, 7000, 'highpass', 0, 0, .7, .05),
    tique: forte => { ruido(.015, forte ? .12 : .05, forte ? 2600 : 4200, 'bandpass', 0, 0, 6, 0); },
    cavar: () => { ruido(.12, .12, 380, 'lowpass', 0, 0, .7, .1); ruido(.05, .05, 2500, 'bandpass', .03, 0, 2, 0); },
    porta: () => { ruido(.12, .08, 300, 'lowpass', 0, 0, .7, .2); tom(140, .15, 'sine', .08, -40, .05, { eco: .2 }); },
    tom: (f, d, tipo, vol, desl, atr) => tom(f, d, tipo === 'square' ? 'triangle' : tipo, (vol || .05) * 1.4, desl, atr),
    // motor do carro (som contínuo que muda com a velocidade)
    motor(vel, ligar = true) {
      const a = ac; if (!a || !ligado) { if (motor) { motor.g.gain.setTargetAtTime(0, a ? a.currentTime : 0, .05); } return; }
      if (!motor && ligar) { const o1 = a.createOscillator(), o2 = a.createOscillator(), f = a.createBiquadFilter(), g = a.createGain(); o1.type = 'sawtooth'; o2.type = 'square'; o2.detune.value = 7; f.type = 'lowpass'; f.frequency.value = 500; g.gain.value = 0; o1.connect(f); o2.connect(f); f.connect(g); g.connect(mestre); o1.start(); o2.start(); motor = { o1, o2, f, g }; }
      if (!motor) return; const t = a.currentTime, v = Math.abs(vel);
      motor.o1.frequency.setTargetAtTime(38 + v * 9, t, .08); motor.o2.frequency.setTargetAtTime(19 + v * 4.5, t, .08); motor.f.frequency.setTargetAtTime(300 + v * 120, t, .1); motor.g.gain.setTargetAtTime(ligar ? .025 + v * .006 : 0, t, .1);
    },
    // barulho de fundo da cidade (vento, trânsito longe)
    ambiente(ligar = true, noite = 0) {
      const a = ac; if (!a) return; if (!ligado) ligar = false;
      if (!ambiente && ligar) { const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = ruidoBuf; s.loop = true; f.type = 'lowpass'; f.frequency.value = 420; g.gain.value = 0; s.connect(f).connect(g).connect(mestre); s.start(); ambiente = { s, f, g }; }
      if (!ambiente) return; ambiente.g.gain.setTargetAtTime(ligar ? .05 - noite * .02 : 0, a.currentTime, .5);
      if (ligar && Math.random() < .004) { if (noite < .5 && Math.random() < .6) { const f = 2400 + Math.random() * 1200; tom(f, .08, 'sine', .012, 600, 0, { eco: .6 }); tom(f * 1.1, .08, 'sine', .01, 500, .12, { eco: .6 }); } else tom(380 + Math.random() * 60, .25, 'triangle', .008, 0, 0, { filtro: 900, eco: .8 }); }
    }
  };
})();

/* ---------------- mensagens (feed e números que sobem) ---------------- */
TP.msg = function (texto, tipo = '') {
  const f = $('feed'); if (!f) return;
  const d = document.createElement('div'); d.className = 'fmsg ' + tipo; d.innerHTML = texto; f.appendChild(d);
  while (f.children.length > 4) f.firstChild.remove();
  setTimeout(() => d.classList.add('sai'), 4200); setTimeout(() => d.remove(), 4800);
};
TP.flutuantes = [];
TP.flutuar = function (texto, cor = '#ffe066', x, y) {
  const p = TP.jogador; if (!p && x == null) return;
  TP.flutuantes.push({ texto, cor, x: x ?? p.x, y: (y ?? p.y) - 40, t: 0 });
};

/* ---------------- economia e números ---------------- */
TP.ganhar = function (din = 0, fama = 0, motivo = '') {
  const E = TP.E; if (!E) return;
  if (din) { if (TP.leiAtiva && TP.leiAtiva('feriado') && din > 0) din = Math.round(din * 1.2); E.dinheiro = Math.max(0, E.dinheiro + din); TP.flutuar((din > 0 ? '+' : '−') + dinheiroTxt(Math.abs(din)), din > 0 ? '#7dff9a' : '#ff7b7b'); if (din > 0) TP.som.moeda(); }
  if (fama) { E.fama = Math.max(0, E.fama + fama); setTimeout(() => TP.flutuar((fama > 0 ? '+' : '−') + Math.abs(fama) + ' ⭐', fama > 0 ? '#ffe066' : '#ff9a9a'), din ? 260 : 0); }
  if (motivo) TP.msg(motivo);
  if (TP.live) TP.live.evento(din < 0 ? 'perdeu' : 'ganhou', Math.abs(din));
  TP.verConquistas(); TP.salvar(); TP.hud && TP.hud();
};
TP.pagar = function (valor, oque) {
  if (TP.E.trap && TP.E.trap.infinito) return true;
  if (TP.E.dinheiro < valor) { TP.som.erro(); TP.msg('💸 Falta dinheiro para ' + oque + ' (' + dinheiroTxt(valor) + ')', 'ruim'); return false; }
  TP.E.dinheiro -= valor; TP.flutuar('−' + dinheiroTxt(valor), '#ff7b7b'); TP.salvar(); TP.hud && TP.hud(); return true;
};
TP.conta1 = (k, n = 1) => { const c = TP.E.contadores; c[k] = (c[k] || 0) + n; TP.verConquistas(); return c[k]; };
TP.procurar = function (n, motivo) {
  const E = TP.E; if (E.trap && E.trap.imortal) { if (motivo) TP.msg('😇 Trapaça: a polícia nem liga (' + motivo + ')'); return; }
  const antes = E.procurado; E.procurado = clamp(E.procurado + n, 0, 5);
  if (E.procurado > antes) { TP.som.sirene(); TP.msg('🚨 Procurado ' + '★'.repeat(E.procurado) + (motivo ? ' · ' + motivo : ''), 'ruim'); if (TP.live) TP.live.evento('policia'); }
  TP.semVer = 0; TP.verConquistas(); TP.hud && TP.hud();
};

/* ---------------- carreiras ---------------- */
TP.CARREIRAS = {
  cofre: { nome: 'Fundação C.O.F.R.E.', emoji: '🛸', niveis: ['Classe-D', 'Estagiário', 'Pesquisador', 'Agente de campo', 'Diretor do Sítio'] },
  hacker: { nome: 'Hacker', emoji: '💻', niveis: ['Script kiddie', 'Invasor', 'Fantasma da rede', 'Lenda do 0xCaverna', 'Hacker supremo'] },
  dev: { nome: 'StarDEV', emoji: '🎮', niveis: ['Testador', 'Programador júnior', 'Programador sênior', 'Diretor de jogo', 'Dono da StarDEV'] },
  streamer: { nome: 'Streamer', emoji: '📺', niveis: ['Ninguém assiste', 'Pequeno criador', 'Parceiro LiveZão', 'Famosão', 'Lenda da internet'] },
  banco: { nome: 'Banco Cifrão', emoji: '🏦', niveis: ['Caixa', 'Gerente', 'Diretor', 'Vice-presidente', 'Presidente do banco'] },
  crime: { nome: 'Ladrão', emoji: '🦹', niveis: ['Batedor de carteira', 'Ladrão', 'Assaltante', 'Mestre do crime', 'Inimigo público nº 1'] },
  policia: { nome: 'Polícia', emoji: '🚓', niveis: ['Recruta', 'Policial', 'Sargento', 'Detetive', 'Delegado'] },
  chef: { nome: 'Lanchonete Mordida', emoji: '🍔', niveis: ['Lava-pratos', 'Chapeiro', 'Cozinheiro', 'Chef', 'Chef famoso'] },
  entregador: { nome: 'Entregador', emoji: '🍕', niveis: ['Novato', 'Motoqueiro', 'Relâmpago', 'Foguete', 'Lenda da entrega'] },
  medico: { nome: 'Hospital', emoji: '🏥', niveis: ['Estudante', 'Residente', 'Médico', 'Especialista', 'Diretor do hospital'] },
  bombeiro: { nome: 'Bombeiro', emoji: '🚒', niveis: ['Voluntário', 'Bombeiro', 'Cabo', 'Capitão', 'Comandante'] },
  astronauta: { nome: 'Agência Órbita', emoji: '🚀', niveis: ['Cadete', 'Piloto', 'Astronauta', 'Comandante', 'Herói da galáxia'] },
  musico: { nome: 'Músico', emoji: '🎤', niveis: ['Cantor de chuveiro', 'Banda de garagem', 'Artista', 'Estrela', 'Ídolo'] },
  pescador: { nome: 'Pescador', emoji: '🎣', niveis: ['Iniciante', 'Pescador', 'Mestre do anzol', 'Lenda do lago', 'Rei dos peixes'] },
  politico: { nome: 'Política', emoji: '🏛️', niveis: ['Eleitor', 'Candidato', 'Vereador', 'Prefeito', 'Prefeito lendário'] },
  cientista: { nome: 'Lab Dr. Pirado', emoji: '🧪', niveis: ['Cobaia', 'Assistente', 'Cientista', 'Gênio', 'Cientista maluco'] },
  atleta: { nome: 'Atleta', emoji: '⚽', niveis: ['Reserva', 'Titular', 'Craque', 'Capitão', 'Lenda do esporte'] },
  cacador: { nome: 'Caça-fantasmas', emoji: '👻', niveis: ['Medroso', 'Curioso', 'Caçador', 'Exorcista', 'Rei dos fantasmas'] },
  ator: { nome: 'Cinema', emoji: '🎬', niveis: ['Figurante', 'Dublê', 'Coadjuvante', 'Protagonista', 'Estrela de cinema'] },
  piloto: { nome: 'Piloto de avião', emoji: '✈️', niveis: ['Comissário', 'Copiloto', 'Piloto', 'Comandante', 'Ás dos céus'] },
  professor: { nome: 'Escola', emoji: '🏫', niveis: ['Aluno', 'Monitor', 'Professor', 'Coordenador', 'Diretor da escola'] },
  jornalista: { nome: 'TV Cidade', emoji: '📡', niveis: ['Estagiário', 'Repórter', 'Âncora', 'Editor-chefe', 'Dono da TV'] },
  fazendeiro: { nome: 'Horta', emoji: '🥕', niveis: ['Ajudante', 'Hortelão', 'Fazendeiro', 'Mestre da horta', 'Rei da colheita'] },
  motorista: { nome: 'Motorista VaiJá', emoji: '🚕', niveis: ['Novato', 'Motorista', '5 estrelas', 'Motorista VIP', 'Lenda do volante'] },
  corredor: { nome: 'Kart', emoji: '🏎️', niveis: ['Estreante', 'Piloto', 'Veloz', 'Campeão', 'Lenda das pistas'] },
  veterinario: { nome: 'Abrigo Patinhas', emoji: '🐾', niveis: ['Voluntário', 'Cuidador', 'Veterinário', 'Chefe do abrigo', 'Amigo dos bichos'] },
  alien: { nome: 'Área 52½', emoji: '👽', niveis: ['Curioso', 'Investigador', 'Contato', 'Embaixador', 'Amigo da galáxia'] }
};
TP.carreira = id => { const c = TP.E.carreiras; return c[id] || (c[id] = { nivel: 0, xp: 0, vezes: 0 }); };
TP.xp = function (id, n = 1) {
  const c = TP.carreira(id), C = TP.CARREIRAS[id]; c.xp += n; c.vezes++;
  const meta = 3 + c.nivel * 3;
  if (c.xp >= meta && c.nivel < C.niveis.length - 1) { c.xp -= meta; c.nivel++; TP.som.vitoria(); TP.msg(`${C.emoji} Promoção! Agora você é <b>${C.niveis[c.nivel]}</b>`, 'bom'); TP.flutuar('PROMOÇÃO!', '#7df9ff'); if (TP.live) TP.live.evento('promocao'); }
  TP.verConquistas(); TP.salvar();
};
TP.nivel = id => TP.carreira(id).nivel;
TP.cargo = id => TP.CARREIRAS[id].niveis[TP.nivel(id)];

/* ---------------- conquistas ---------------- */
TP.CONQUISTAS = [
  ['hack1', '💻', 'Primeiro hack', 'Termine um hack no 0xCaverna', E => (E.contadores.hacks || 0) >= 1],
  ['choro', '😭', 'Chora não, ZéDoLag', 'Faça um streamer chorar ao vivo', E => (E.contadores.choros || 0) >= 1],
  ['stardev', '🎮', 'Tudo liberado', 'Hackeie a StarDEV e ganhe o menu de trapaças', E => E.trapacas],
  ['diretor', '🛸', 'Diretor do Sítio', 'Chegue ao topo da Fundação C.O.F.R.E.', E => (E.carreiras.cofre || {}).nivel >= 4],
  ['preso', '🚔', 'Atrás das grades', 'Seja preso', E => (E.contadores.presos || 0) >= 1],
  ['fuga', '🕳️', 'Túnel da liberdade', 'Fuja da prisão', E => (E.contadores.fugas || 0) >= 1],
  ['cinco', '🚨', 'Cidade inteira atrás de você', 'Chegue a 5 estrelas de procurado', E => (E.contadores.max5 || 0) >= 1],
  ['lua', '🌕', 'Um pequeno passo', 'Pouse na Lua', E => (E.contadores.lua || 0) >= 1],
  ['prefeito', '🏛️', 'Quem manda agora', 'Vire prefeito', E => E.prefeito],
  ['milhao', '💰', 'Milionário', 'Tenha $1.000.000', E => E.dinheiro >= 1e6],
  ['pato', '🦆', 'Quack', 'Vire um pato', E => (E.contadores.pato || 0) >= 1],
  ['dourado', '🐟', 'Peixe dourado', 'Pesque o peixe dourado', E => (E.contadores.dourado || 0) >= 1],
  ['disco', '🛸', 'Eles chegaram', 'Tenha o disco voador', E => E.carros.includes('disco')],
  ['pet', '🐾', 'Melhor amigo', 'Adote um bichinho', E => !!E.pet],
  ['fogo', '🔥', 'Apaga tudo', 'Apague 10 incêndios', E => (E.contadores.fogos || 0) >= 10],
  ['pizza', '🍕', 'Pizza chegou', 'Faça 10 entregas', E => (E.contadores.entregas || 0) >= 10],
  ['show', '🎤', 'Show perfeito', 'Termine um show sem errar nenhuma nota', E => (E.contadores.showPerfeito || 0) >= 1],
  ['assalto', '🦹', 'O grande golpe', 'Assalte o cofre do Banco Cifrão', E => (E.contadores.assaltos || 0) >= 1],
  ['dado', '🎲', 'Viciado em destino', 'Role o dado do destino 25 vezes', E => (E.contadores.dados || 0) >= 25],
  ['famoso', '⭐', 'Famoso', 'Chegue a 500 de fama', E => E.fama >= 500],
  ['carreiras', '🧑‍🔧', 'Faz de tudo', 'Trabalhe em 10 carreiras diferentes', E => Object.values(E.carreiras).filter(c => c.vezes > 0).length >= 10],
  ['anomalia', '🛋️', 'Caçador de anomalias', 'Capture uma anomalia fugida na cidade', E => (E.contadores.anomalias || 0) >= 1]
];
TP.verConquistas = function () {
  const E = TP.E; if (!E) return;
  for (const [id, ic, nome, , teste] of TP.CONQUISTAS) {
    if (!E.conquistas[id] && teste(E)) { E.conquistas[id] = Date.now(); TP.som.vitoria(); TP.msg(`🏆 Conquista: <b>${ic} ${esc(nome)}</b>`, 'bom'); TP.salvar(); }
  }
};

/* ---------------- controles ---------------- */
TP.teclas = new Set();
TP.joy = { x: 0, y: 0, ativo: false };
TP.acoes = {}; // ações apertadas neste quadro (consumidas pelo mundo)
addEventListener('keydown', e => {
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
  const k = e.key.toLowerCase(); TP.teclas.add(k);
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  if (e.repeat) return;
  if (k === 'e' || k === 'enter') TP.acoes.acao = true;
  if (k === 'f') TP.acoes.carro = true;
  if (k === 'tab' || k === 'c' || k === 'm') { e.preventDefault(); TP.acoes.celular = true; }
  if (k === 'escape') TP.acoes.esc = true;
  if (k === 'h') TP.acoes.buzina = true;
});
addEventListener('keyup', e => TP.teclas.delete(e.key.toLowerCase()));
addEventListener('blur', () => TP.teclas.clear());
TP.eixo = function () {
  const t = TP.teclas; let x = 0, y = 0;
  if (t.has('a') || t.has('arrowleft')) x -= 1; if (t.has('d') || t.has('arrowright')) x += 1;
  if (t.has('w') || t.has('arrowup')) y -= 1; if (t.has('s') || t.has('arrowdown')) y += 1;
  if (TP.joy.ativo) { x = TP.joy.x; y = TP.joy.y; }
  const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; }
  // no modo 3D o "para cima" é para onde a câmera olha
  if (TP.modo3D && TP.camYaw != null && (x || y)) { const fx = Math.cos(TP.camYaw), fz = Math.sin(TP.camYaw), ix = x, iy = y; x = fx * -iy + -fz * ix; y = fz * -iy + fx * ix; }
  return { x, y, correr: t.has('shift') || (TP.joy.ativo && Math.hypot(TP.joy.x, TP.joy.y) > .92) };
};
TP.ligarControlesToque = function () {
  const zona = $('joyZona'), base = $('joyBase'), bola = $('joyBola'); let id = null, cx = 0, cy = 0;
  const raio = 52;
  const mover = (x, y) => { let dx = x - cx, dy = y - cy; const m = Math.hypot(dx, dy); if (m > raio) { dx = dx / m * raio; dy = dy / m * raio; } bola.style.transform = `translate(${dx}px,${dy}px)`; TP.joy.x = dx / raio; TP.joy.y = dy / raio; };
  zona.addEventListener('pointerdown', e => { if (id !== null) return; id = e.pointerId; zona.setPointerCapture(id); cx = e.clientX; cy = e.clientY; base.style.left = (cx - 60) + 'px'; base.style.top = (cy - 60) + 'px'; base.classList.add('on'); TP.joy.ativo = true; mover(cx, cy); TP.som.destravar(); });
  zona.addEventListener('pointermove', e => { if (e.pointerId === id) mover(e.clientX, e.clientY); });
  const solta = e => { if (e.pointerId !== id) return; id = null; TP.joy.ativo = false; TP.joy.x = TP.joy.y = 0; base.classList.remove('on'); bola.style.transform = ''; };
  zona.addEventListener('pointerup', solta); zona.addEventListener('pointercancel', solta);
  const botao = (el, acao) => el.addEventListener('pointerdown', e => { e.preventDefault(); TP.acoes[acao] = true; TP.som.destravar(); });
  botao($('bAcao'), 'acao'); botao($('bCarro'), 'carro'); botao($('bCel'), 'celular');
  if (matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window) document.body.classList.add('toque');
};
