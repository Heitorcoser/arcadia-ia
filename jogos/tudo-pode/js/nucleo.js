/* =========================================================================
   TUDO PODE · núcleo: estado salvo, sorteio, som, mensagens e controles
   ========================================================================= */
'use strict';
const TP = window.TP = {};
TP.ID = 'tudo-pode';
TP.VERSAO = '1.0.0';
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

/* ---------------- som (gerado na hora) ---------------- */
TP.som = (function () {
  let ac = null, ligado = true;
  try { ligado = localStorage.getItem(TP.ID + ':som') !== '0'; } catch (e) {}
  const ctx = () => { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } } if (ac.state === 'suspended') ac.resume(); return ac; };
  function tom(freq, dur = .12, tipo = 'square', vol = .07, desliza = 0, atraso = 0) {
    if (!ligado) return; const a = ctx(); if (!a) return;
    const t = a.currentTime + atraso, o = a.createOscillator(), g = a.createGain();
    o.type = tipo; o.frequency.setValueAtTime(freq, t); if (desliza) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + desliza), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .02);
  }
  function ruido(dur = .25, vol = .08, filtro = 1200) {
    if (!ligado) return; const a = ctx(); if (!a) return;
    const n = a.sampleRate * dur | 0, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    f.type = 'lowpass'; f.frequency.value = filtro; g.gain.value = vol; s.buffer = b; s.connect(f).connect(g).connect(a.destination); s.start();
  }
  return {
    get ligado() { return ligado; },
    alternar() { ligado = !ligado; try { localStorage.setItem(TP.ID + ':som', ligado ? '1' : '0'); } catch (e) {} return ligado; },
    destravar() { ctx(); },
    clique: () => tom(660, .05, 'square', .04),
    moeda: () => { tom(988, .07, 'square', .05); tom(1319, .14, 'square', .05, 0, .07); },
    erro: () => tom(180, .22, 'sawtooth', .06, -60),
    ok: () => { tom(523, .09, 'triangle', .08); tom(659, .09, 'triangle', .08, 0, .09); tom(784, .18, 'triangle', .08, 0, .18); },
    vitoria: () => [523, 659, 784, 1047].forEach((f, i) => tom(f, .2, 'triangle', .08, 0, i * .11)),
    derrota: () => [392, 330, 262].forEach((f, i) => tom(f, .25, 'sawtooth', .05, 0, i * .16)),
    bip: (f = 880) => tom(f, .06, 'square', .035),
    quack: () => { tom(520, .12, 'sawtooth', .07, -260); tom(480, .14, 'sawtooth', .06, -240, .16); },
    batida: () => ruido(.25, .14, 700),
    explosao: () => { ruido(.7, .2, 500); tom(90, .5, 'sawtooth', .08, -50); },
    sirene: () => { tom(700, .25, 'sine', .05, 300); tom(1000, .25, 'sine', .05, -300, .25); },
    agua: () => ruido(.12, .05, 2500),
    pulo: () => tom(300, .15, 'square', .05, 500),
    dado: () => { for (let i = 0; i < 6; i++) tom(400 + Math.random() * 600, .04, 'square', .04, 0, i * .05); },
    nota: (f) => tom(f, .18, 'triangle', .09),
    buzina: () => { tom(392, .18, 'square', .05); tom(494, .18, 'square', .04); },
    tom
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
