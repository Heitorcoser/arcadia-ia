/* Xeque na IA · telas, tabuleiro, treinador e andamento da partida. */
'use strict';
(function () {
const VERSAO = window.VERSAO_JOGO = '1.0.0'; // a mesma de jogos.js
const { INICIAL, lerFen, escreverFen, casa, cor, outro, aplicar, quaseLegais, comSan, emXeque, resultado, atacada, interpretar } = Regras;
const $ = s => document.querySelector(s);
const el = (tag, props = {}, ...filhos) => { const e = Object.assign(document.createElement(tag), props); e.append(...filhos); return e; };
const avisar = (evento, extra = {}) => { try { parent.postMessage({ fonte: 'arcadia-jogo', id: 'xeque-na-ia', evento, ...extra }, '*'); } catch {} };
const NOME = { p: 'o peão', n: 'o cavalo', b: 'o bispo', r: 'a torre', q: 'a dama', k: 'o rei' };
const VALOR = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
const MATE = 99900;
const maiuscula = s => s[0].toUpperCase() + s.slice(1);
const peca = (c, classe = 'pc') => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); s.setAttribute('class', `${classe} ${cor(c)}`); u.setAttribute('href', '#' + c.toLowerCase()); s.append(u); return s; };

/* ---------- guardar no aparelho (a chave fica separada e só se a pessoa pedir) ---------- */
const le = (loja, k, padrao) => { try { return JSON.parse(loja.getItem(k)) ?? padrao; } catch { return padrao; } };
const grava = (loja, k, v) => { try { v == null ? loja.removeItem(k) : loja.setItem(k, JSON.stringify(v)); } catch {} };
const cfg = Object.assign({ provedor: 'groq', url: '', modelos: {}, nivel: 'iniciante', cor: 'w', vantagem: 'nada', treinador: true, perigo: true, lembrar: false }, le(localStorage, 'arcadia.xeque.config', {}));
if (!IA.PROVEDORES[cfg.provedor]) cfg.provedor = 'groq';
const kChave = p => 'arcadia.xeque.chave.' + p;
const lerChave = p => le(sessionStorage, kChave(p), null) ?? le(localStorage, kChave(p), '');
function gravarChave(p, v) { grava(sessionStorage, kChave(p), v || null); grava(localStorage, kChave(p), cfg.lembrar && v ? v : null); }
const salvarCfg = () => grava(localStorage, 'arcadia.xeque.config', cfg);
let P = null; // partida atual
const salvarPartida = () => { if (P && P.modo !== 'epica') grava(localStorage, 'arcadia.xeque.partida', P.fim ? null : P); };

/* ---------- navegação ---------- */
let modoEscolhido = 'ia', retomar = false; // retomar: só troca a conexão da partida em andamento
function tela(id) {
  for (const t of ['inicio', 'ajuda', 'config', 'partida']) $('#' + t).hidden = t !== id;
  if (id === 'inicio') {
    const g = le(localStorage, 'arcadia.xeque.partida', null), b = $('#b-continuar');
    b.hidden = !(g && g.v === 1 && g.lances?.length);
    if (!b.hidden) b.querySelector('span').textContent = `Contra ${g.adversario}, ${g.lances.length} ${g.lances.length === 1 ? 'lance' : 'lances'}.`;
  }
  scrollTo(0, 0);
}
$('#b-ia').onclick = () => configurar('ia');
$('#b-robo').onclick = () => configurar('robo');
$('#b-dois').onclick = () => comecar({ modo: 'dois' });
$('#b-epica').onclick = () => comecar({ modo: 'epica' });
$('#b-ajuda').onclick = () => tela('ajuda');
$('#b-sair').onclick = () => avisar('sair');
$('#b-sair').hidden = parent === window;
$('#b-continuar').onclick = () => { P = le(localStorage, 'arcadia.xeque.partida', null); abrirPartida(); };
document.querySelectorAll('.voltar').forEach(b => b.onclick = () => tela('inicio'));
for (const [c, t] of [['P', 'Peão: anda uma casa para a frente (duas no primeiro lance) e captura na diagonal. No fim do tabuleiro vira outra peça.'], ['N', 'Cavalo: anda em L e pula as outras peças.'], ['B', 'Bispo: anda na diagonal, quantas casas quiser.'], ['R', 'Torre: anda em linha reta, quantas casas quiser.'], ['Q', 'Dama: junta a torre e o bispo. É a peça mais forte.'], ['K', 'Rei: anda uma casa para qualquer lado. No roque, anda duas casas e a torre pula por cima dele.']])
  $('#lista-pecas').append(el('li', {}, peca(c), el('span', { textContent: t })));

/* ---------- configuração ---------- */
const NIVEIS = {
  ia: { iniciante: ['Iniciante', 'A IA joga lances simples e explica as ideias.'], normal: ['Normal', 'A IA joga sozinha, para ganhar.'], forte: ['Forte', 'O robô separa os melhores lances e a IA escolhe entre eles.'] },
  robo: { iniciante: ['Iniciante', 'Erra de propósito de vez em quando.'], normal: ['Normal', 'Não entrega peças à toa.'], forte: ['Forte', 'Pensa mais e castiga os erros.'] },
};
function opcoes(id, lista, atual, aoMudar) {
  $('#' + id).replaceChildren(...lista.map(([v, t]) => { const i = el('input', { type: 'radio', name: id, value: v, checked: v === atual }); i.onchange = () => aoMudar(v); return el('label', {}, i, el('span', { textContent: t })); }));
}
function configurar(modo, continua = false) {
  modoEscolhido = modo; retomar = continua;
  $('#config h2').textContent = continua ? 'Trocar a conexão' : modo === 'ia' ? 'Contra uma IA' : 'Contra o robô';
  for (const id of ['nivel', 'vantagem', 'cor']) $('#' + id).closest('fieldset').hidden = continua;
  $('#form .forte').textContent = continua ? 'Continuar a partida' : 'Começar';
  $('#f-ia').hidden = modo !== 'ia'; $('#f-erro').textContent = '';
  const n = NIVEIS[modo], nota = () => { $('#nivel-nota').textContent = n[cfg.nivel][1]; };
  opcoes('nivel', Object.entries(n).map(([k, v]) => [k, v[0]]), cfg.nivel, v => { cfg.nivel = v; nota(); }); nota();
  opcoes('vantagem', [['nada', 'Nenhuma'], ['torre', 'Ele joga sem uma torre'], ['dama', 'Ele joga sem a dama']], cfg.vantagem, v => { cfg.vantagem = v; });
  opcoes('cor', [['w', 'Brancas'], ['b', 'Pretas'], ['sorteio', 'Sorteio']], cfg.cor, v => { cfg.cor = v; });
  $('#treinador').checked = cfg.treinador; $('#perigo').checked = cfg.perigo; $('#lembrar').checked = cfg.lembrar;
  if (modo === 'ia') { $('#provedor').value = cfg.provedor; mudarProvedor(); }
  tela('config');
}
$('#provedor').append(...Object.entries(IA.PROVEDORES).map(([v, p]) => el('option', { value: v, textContent: p.nome })));
const estadoModelo = (t, c = '') => { const e = $('#m-estado'); e.textContent = t; e.className = 'nota ' + c; };
function listarModelos(lista, escolhido) {
  const s = $('#modelo'), todos = [...new Set([...(escolhido ? [escolhido] : []), ...lista])];
  s.replaceChildren(...todos.map(m => el('option', { value: m, textContent: m })), el('option', { value: '', textContent: 'Escrever o nome…' }));
  s.value = escolhido ?? ''; $('#modelo-txt').hidden = !!s.value;
}
function mudarProvedor() {
  cfg.provedor = $('#provedor').value;
  const p = IA.PROVEDORES[cfg.provedor];
  $('#f-url').hidden = cfg.provedor !== 'outro'; $('#url').value = cfg.url; $('#chave').value = lerChave(cfg.provedor);
  $('#pegar').replaceChildren(...(p.chaves ? [el('a', { href: p.chaves, target: '_blank', rel: 'noopener noreferrer', textContent: 'Criar uma chave' }), '.'] : []));
  listarModelos([], cfg.modelos[cfg.provedor]); $('#modelo-txt').value = '';
  estadoModelo('Cole a chave e toque em Buscar modelos.');
  if ($('#chave').value) buscarModelos();
}
$('#provedor').onchange = mudarProvedor;
$('#modelo').onchange = () => { $('#modelo-txt').hidden = !!$('#modelo').value; if (!$('#modelo').value) $('#modelo-txt').focus(); };
$('#ver').onclick = () => { const c = $('#chave'), m = c.type === 'password'; c.type = m ? 'text' : 'password'; $('#ver').textContent = m ? 'Esconder' : 'Mostrar'; };
$('#chave').onchange = () => { if ($('#chave').value.trim()) buscarModelos(); };
$('#buscar').onclick = () => buscarModelos();
const conexao = () => ({ provedor: cfg.provedor, url: $('#url').value.trim(), chave: $('#chave').value.trim() });
let pedidoModelos = 0;
async function buscarModelos() {
  const c = conexao(), n = ++pedidoModelos;
  if (!c.chave && c.provedor !== 'outro') return estadoModelo('Cole a chave primeiro.', 'erro');
  estadoModelo('Buscando os modelos da sua conta…');
  try {
    const r = await IA.modelos(c); if (n !== pedidoModelos) return;
    if (!r.lista.length) return estadoModelo('Nenhum modelo de conversa apareceu. Escreva o nome abaixo.', 'erro');
    const antigo = cfg.modelos[c.provedor];
    listarModelos(r.lista, r.lista.includes(antigo) ? antigo : r.sugerido);
    estadoModelo(`${r.lista.length} ${r.lista.length === 1 ? 'modelo encontrado' : 'modelos encontrados'}.`, 'ok');
  } catch (e) { if (n === pedidoModelos) estadoModelo(e.message, 'erro'); }
}
$('#form').onsubmit = ev => {
  ev.preventDefault();
  cfg.treinador = $('#treinador').checked; cfg.perigo = $('#perigo').checked; cfg.lembrar = $('#lembrar').checked;
  if (modoEscolhido === 'ia') {
    const c = conexao(), modelo = ($('#modelo').value || $('#modelo-txt').value).trim(), erro = t => { $('#f-erro').textContent = t; };
    if (!c.chave && c.provedor !== 'outro') { erro('Falta a chave de API. Sem chave, você pode jogar contra o robô.'); return $('#chave').focus(); }
    if (c.provedor === 'outro' && !c.url) { erro('Falta o endereço da API.'); return $('#url').focus(); }
    if (!modelo) return erro('Escolha um modelo.');
    cfg.url = c.url; cfg.modelos[c.provedor] = modelo; gravarChave(c.provedor, c.chave);
  }
  salvarCfg();
  if (retomar && P) { P.provedor = cfg.provedor; P.modelo = cfg.modelos[cfg.provedor]; P.adversario = nomeModelo(P.modelo); return abrirPartida(); }
  comecar({ modo: modoEscolhido });
};

/* ---------- worker: robô e treinador ---------- */
let trab = null, nTrab = 0; const espera = new Map();
function motor(dados) {
  if (!trab) {
    trab = new Worker('js/motor.js?v=' + VERSAO);
    trab.onmessage = e => { const f = espera.get(e.data.id); espera.delete(e.data.id); f?.(e.data.lances ? e.data : null); };
    trab.onerror = () => { espera.forEach(f => f(null)); espera.clear(); trab = null; };
  }
  return new Promise(ok => { const id = ++nTrab; espera.set(id, ok); trab.postMessage({ id, tipo: 'analisar', ...dados }); });
}

/* ---------- partida ---------- */
let ver = 0, sel = -1, dica = null, analise = null, cancelar = null, girado = false, relogio = 0, esperaAte = 0, desde = 0, filme = 0, vezN = 0, promo = null;
const fenEm = n => (n ? P.lances[n - 1].fen : P.inicial);
const fens = () => [P.inicial, ...P.lances.map(l => l.fen)];
const atual = () => lerFen(fenEm(P.lances.length));
const minhaVez = () => P && !P.fim && P.modo !== 'epica' && ver === P.lances.length && (P.modo === 'dois' || atual().vez === P.voce);

function fenComVantagem(v, rival) {
  const p = lerFen(INICIAL), base = rival === 'w' ? 56 : 0;
  if (v === 'torre') { p.b[base] = ''; p.roque = p.roque.replace(rival === 'w' ? 'Q' : 'q', ''); }
  if (v === 'dama') p.b[base + 3] = '';
  return escreverFen(p);
}
const nomeModelo = m => m.split('/').pop().replace(/:free$/, '');
function comecar({ modo }) {
  if (modo === 'epica') {
    P = { v: 1, modo, voce: 'b', inicial: INICIAL, lances: [], fim: null, adversario: PARTIDA_EPICA.brancas };
    for (const l of PARTIDA_EPICA.lances) { const p = atual(), m = interpretar(p, l.san); P.lances.push({ san: m.san, uci: m.uci, fen: escreverFen(aplicar(p, m)), fala: l.fala }); }
    P.fim = resultado(fens());
  } else {
    const voce = modo === 'dois' ? 'w' : cfg.cor === 'sorteio' ? (Math.random() < .5 ? 'w' : 'b') : cfg.cor;
    P = { v: 1, modo, voce, nivel: cfg.nivel, inicial: modo === 'dois' ? INICIAL : fenComVantagem(cfg.vantagem, outro(voce)), lances: [], fim: null,
      provedor: cfg.provedor, modelo: cfg.modelos[cfg.provedor], adversario: modo === 'ia' ? nomeModelo(cfg.modelos[cfg.provedor]) : modo === 'robo' ? 'Robô' : 'Pretas' };
    avisar('iniciado');
  }
  abrirPartida();
}
function abrirPartida() {
  parar(); girado = P.voce === 'b'; ver = P.modo === 'epica' ? 0 : P.lances.length; sel = -1; dica = null;
  $('#coach').textContent = ''; esconderAlerta(); tela('partida'); casas(); mostrar(); botoes();
  if (P.modo === 'epica') tocar(); else turno();
}
function parar() { vezN++; cancelar?.abort(); cancelar = null; esperaAte = 0; clearInterval(filme); filme = 0; promo?.remove(); promo = null; }

function turno() {
  salvarPartida(); mostrar();
  if (P.fim) return terminou();
  analise = null; desde = Date.now();
  if (P.modo !== 'dois' && atual().vez !== P.voce) return jogarRival();
  if (P.modo !== 'dois') analise = motor({ fen: fenEm(P.lances.length), ms: 1300, prof: 3 });
}
function registrar(m, extra = {}) {
  const p = atual();
  P.lances.push({ san: m.san, uci: m.uci, fen: escreverFen(aplicar(p, m)), ...extra });
  P.fim = resultado(fens()); ver = P.lances.length; sel = -1; dica = null;
  tocarSom(/#/.test(m.san) ? 'mate' : /x/.test(m.san) ? 'captura' : 'lance');
  turno();
}

/* ---------- adversário ---------- */
async function lanceDoRobo(nivel) {
  const r = await motor({ fen: fenEm(P.lances.length), ...{ iniciante: { ms: 500, prof: 1 }, normal: { ms: 900, prof: 2 }, forte: { ms: 2500, prof: 5 } }[nivel] });
  if (!r) throw new Error('O robô parou de responder.');
  const l = r.lances, folga = { iniciante: 90, normal: 25, forte: 8 }[nivel];
  let bons = l.filter(x => x.nota >= l[0].nota - folga);
  if (nivel === 'iniciante' && l[0].nota < MATE && Math.random() < .22) bons = l.filter(x => x.nota >= l[0].nota - 350); // tropeça às vezes
  const novas = bons.filter(x => !repete(x.san)); if (l[0].nota > 100 && novas.length) bons = novas;
  return bons[Math.floor(Math.random() * bons.length)].san;
}
function repete(san) { const p = atual(), f = Regras.chave(escreverFen(aplicar(p, interpretar(p, san)))); return fens().some(x => Regras.chave(x) === f); }
async function jogarRival(forcarRobo = false) {
  const n = ++vezN, fen = fenEm(P.lances.length), p = lerFen(fen);
  esconderAlerta(); cancelar = new AbortController(); const sinal = cancelar.signal; pulso();
  try {
    if (P.modo === 'robo' || forcarRobo) {
      const [san] = await Promise.all([lanceDoRobo(P.nivel), new Promise(r => setTimeout(r, 650))]);
      if (n !== vezN) return;
      return registrar(interpretar(p, san), { por: 'rival', robo: forcarRobo });
    }
    let candidatos = comSan(p).map(m => m.san);
    if (P.nivel === 'forte') {
      const r = await motor({ fen, ms: 1500, prof: 3 }); if (n !== vezN) return;
      if (r) candidatos = r.lances.filter(x => x.nota >= r.lances[0].nota - 60).slice(0, 5).map(x => x.san);
    }
    const r = await IA.escolherLance({ cfg: { provedor: P.provedor, url: cfg.url, chave: lerChave(P.provedor), modelo: P.modelo }, fen, historia: P.lances.map(l => l.san).join(' '), candidatos, nivel: P.nivel, sinal, aoEsperar: t => { esperaAte = t; pulso(); } });
    if (n !== vezN) return;
    if (!r.lance) return alerta(`${P.adversario} respondeu 3 vezes com lances que não existem.`, [['Robô joga este', () => jogarRival(true)], ['Tentar de novo', () => jogarRival(), 1]]);
    registrar(r.lance, { por: 'rival', fala: r.fala });
  } catch (e) {
    if (n !== vezN || e.cancelado) return;
    alerta(e.message + (e.espera > 60 ? ` Volta em ${e.espera > 5400 ? Math.round(e.espera / 3600) + ' h' : Math.round(e.espera / 60) + ' min'}.` : ''),
      [['Robô joga este', () => jogarRival(true)], e.config ? ['Mudar a chave ou o modelo', trocarConexao, 1] : ['Tentar de novo', () => jogarRival(), 1]]);
  }
}
function trocarConexao() { salvarPartida(); cfg.provedor = P.provedor; configurar('ia', true); }

/* ---------- jogadas da pessoa e treinador ---------- */
const nomeCom = (c, onde) => NOME[c.toLowerCase()] + (onde ? ` de ${onde}` : '');
function descrever(san) {
  const p = atual(), m = interpretar(p, san);
  if (m.roque) return m.roque === 'k' ? 'o roque pequeno' : 'o roque grande';
  return `${nomeCom(p.b[m.de], casa(m.de))} para ${casa(m.para)}`;
}
function porque(san) {
  const p = atual(), m = interpretar(p, san), alvo = p.b[m.para] || (m.ep ? 'p' : '');
  if (/#/.test(san)) return 'É xeque-mate!';
  if (alvo) return `Captura ${NOME[alvo.toLowerCase()]}${/\+/.test(san) ? ' com xeque' : ''}.`;
  if (m.promo) return 'O peão vira dama.';
  if (m.roque) return 'Protege o rei e ativa a torre.';
  if (emRisco(p, p.vez).has(m.de)) return 'Tira essa peça do perigo.';
  if (/\+/.test(san)) return 'Dá xeque e ganha tempo.';
  if (P.lances.length < 20 && 'nb'.includes(p.b[m.de].toLowerCase())) return 'Coloca a peça em jogo.';
  return 'Melhora a sua posição.';
}
function motivoRuim(x) {
  if (x.nota < -MATE) return x.nota <= -MATE - 98 ? 'Depois desse lance, o adversário dá xeque-mate.' : 'Esse lance deixa o adversário forçar o xeque-mate.';
  const r = x.resposta;
  if (r?.captura) return `Depois desse lance, ${nomeCom(r.peca)} do adversário pode capturar ${NOME[r.captura.toLowerCase()]} em ${r.para}.`;
  return 'Esse lance perde material nas próximas jogadas.';
}
async function tentar(de, para) {
  const p = atual(), ops = comSan(p).filter(m => m.de === de && m.para === para);
  if (!ops.length) return mostrar();
  let m = ops[0];
  if (m.promo) { const t = await escolherPromo(p.vez); if (!t || !minhaVez()) return mostrar(); m = ops.find(o => o.promo === t); }
  if (P.modo === 'dois') return registrar(m);
  if (!cfg.treinador) return registrar(m, { por: 'voce' });
  const n = vezN, r = await analise;
  if (n !== vezN || !minhaVez()) return;
  if (!r) return registrar(m, { por: 'voce' });
  const x = r.lances.find(l => l.uci === m.uci), melhor = r.lances[0], perda = melhor.nota - x.nota;
  const elogio = () => {
    const c = $('#coach'); c.className = perda <= 90 ? 'bom' : '';
    c.textContent = /#/.test(m.san) ? 'Xeque-mate! Que lance.' : melhor.nota > MATE && x.nota < MATE ? `Você tinha um mate: ${descrever(melhor.san)}.` : perda <= 25 ? 'Ótimo lance.' : perda <= 90 ? 'Bom lance.' : `Dava para melhorar: ${descrever(melhor.san)}. ${porque(melhor.san)}`;
    registrar(m, { por: 'voce' });
  };
  // só interrompe quando o lance piora a posição de verdade (deixar passar uma chance vira comentário)
  if (perda >= 180 && x.nota < r.agora - 150 && x.nota < 1500) {
    sel = -1; mostrar(m);
    return alerta(motivoRuim(x), [['Jogar mesmo assim', () => { esconderAlerta(); elogio(); }], ['Pensar de novo', () => { esconderAlerta(); mostrar(); }, 1]]);
  }
  elogio();
}
async function pedirDica() {
  if (!minhaVez() || !analise) return;
  const n = vezN, r = await analise; if (!r || n !== vezN || !minhaVez()) return;
  const s = r.lances[0].san, m = interpretar(atual(), s), c = $('#coach'); c.className = '';
  if (!dica) { dica = { de: m.de, para: -1 }; c.textContent = `Olhe para ${nomeCom(atual().b[m.de], casa(m.de))}. Toque em Dica de novo para ver o lance.`; }
  else { dica = { de: m.de, para: m.para }; c.textContent = `Jogue ${descrever(s)}. ${porque(s)}`; }
  mostrar();
}
function desfazer() {
  if (!P.lances.length) return;
  parar(); esconderAlerta(); P.fim = null;
  P.lances.pop();
  while (P.modo !== 'dois' && P.lances.length && atual().vez !== P.voce) P.lances.pop();
  ver = P.lances.length; sel = -1; dica = null; $('#coach').textContent = ''; turno(); botoes();
}
/** Peças de `quem` que podem ser capturadas com prejuízo. */
function emRisco(p, quem) {
  const r = new Set(), ini = outro(quem), q = { ...p, vez: ini, ep: -1 };
  for (const m of quaseLegais(q)) {
    const a = p.b[m.para]; if (!a || a.toLowerCase() === 'k' || emXeque(aplicar(q, m), ini)) continue;
    const depois = aplicar(q, m), defendida = atacada(depois.b, m.para, quem);
    if (!defendida || VALOR[p.b[m.de].toLowerCase()] < VALOR[a.toLowerCase()]) r.add(m.para);
  }
  return r;
}

/* ---------- alertas, fim e botões ---------- */
function alerta(texto, bts) {
  $('#alerta p').textContent = texto;
  $('#alerta .junto').replaceChildren(...bts.map(([t, f, forte]) => el('button', { textContent: t, onclick: f, className: forte ? 'forte' : '' })));
  $('#alerta').hidden = false; $('#fala').hidden = true; pulso(); $('#alerta .junto').lastChild.focus({ preventScroll: true });
  $('#alerta').scrollIntoView({ block: 'nearest' });
}
function esconderAlerta() { $('#alerta').hidden = true; $('#fala').hidden = false; }
function terminou() {
  botoes(); salvarPartida();
  const v = vencedor(); avisar('concluido', { final: !v ? 'empate' : v === P.voce ? 'vitoria' : 'derrota' });
}
const vencedor = () => ({ '1-0': 'w', '0-1': 'b' })[P.fim.placar] ?? null;
function botoes() {
  const b = (t, f, forte) => el('button', { textContent: t, onclick: f, className: forte ? 'forte' : '' });
  const girar = b('Girar', () => { girado = !girado; casas(); mostrar(); }), sair = b('Início', () => { parar(); salvarPartida(); tela('inicio'); });
  const a = P.modo === 'epica' ? [b(filme ? 'Pausar' : 'Assistir', () => (filme ? (clearInterval(filme), filme = 0, botoes()) : tocar()), 1), b('Anterior', () => passo(-1)), b('Próximo', () => passo(1)), sair]
    : P.fim ? [b('De novo', () => comecar({ modo: P.modo }), 1), b('Voltar lance', desfazer), girar, sair]
    : P.modo === 'dois' ? [b('Voltar lance', desfazer), girar, b('Empatar', () => encerrar('1/2-1/2', 'acordo')), sair]
    : [b('Dica', pedirDica, 1), b('Voltar lance', desfazer), b('Desistir', () => alerta('Quer mesmo desistir da partida?', [['Desistir', () => encerrar(P.voce === 'w' ? '0-1' : '1-0', 'desistência')], ['Continuar', () => { esconderAlerta(); if (!minhaVez() && !cancelar) turno(); }, 1]])), sair];
  $('#acoes').replaceChildren(...a);
}
function encerrar(placar, motivo) { parar(); esconderAlerta(); P.fim = { placar, motivo }; ver = P.lances.length; mostrar(); terminou(); }
function passo(d) { clearInterval(filme); filme = 0; ver = Math.max(0, Math.min(P.lances.length, ver + d)); mostrar(); botoes(); }
function tocar() {
  if (ver >= P.lances.length) { ver = 0; mostrar(); }
  filme = setInterval(() => { if (ver < P.lances.length) { ver++; tocarSom(/x/.test(P.lances[ver - 1].san) ? 'captura' : 'lance'); mostrar(); } if (ver >= P.lances.length) { clearInterval(filme); filme = 0; botoes(); } }, 2100);
  botoes();
}
function escolherPromo(c) {
  return new Promise(ok => {
    const fecha = t => { promo?.remove(); promo = null; ok(t); };
    promo = el('div', { id: 'promo' }, el('p', { textContent: 'Trocar o peão por:' }), el('div', {}, ...['q', 'r', 'b', 'n'].map(t => { const x = c === 'w' ? t.toUpperCase() : t, b = el('button', { ariaLabel: NOME[t], onclick: () => fecha(t) }); b.append(peca(x)); return b; })), el('button', { textContent: 'Cancelar', style: 'width:auto;height:auto', onclick: () => fecha(null) }));
    $('#tab').append(promo); promo.querySelector('button').focus();
  });
}

/* ---------- desenho ---------- */
let pecas = new Map();
const lugar = i => { const j = girado ? 63 - i : i; return [(j & 7) * 12.5 + '%', (j >> 3) * 12.5 + '%']; };
function casas() {
  pecas = new Map(); const t = $('#tab'); t.replaceChildren();
  for (let v = 0; v < 64; v++) {
    const i = girado ? 63 - v : v, x = i & 7, y = i >> 3, d = el('button', { className: 'casa ' + ((x + y) % 2 ? 'e' : 'c') });
    d.dataset.i = i; [d.style.left, d.style.top] = lugar(i);
    if (v % 8 === 0) d.append(el('i', { className: 'n', textContent: 8 - y }));
    if (v > 55) d.append(el('i', { className: 'l', textContent: 'abcdefgh'[x] }));
    d.onclick = e => { if (e.detail === 0) clicar(i); }; // teclado; mouse e toque vão pelo arrasto abaixo
    t.append(d);
  }
}
function desenharPecas(b, uci) {
  const agora = new Map(), livres = [], de = uci ? 'abcdefgh'.indexOf(uci[0]) + (8 - uci[1]) * 8 : -1, para = uci ? 'abcdefgh'.indexOf(uci[2]) + (8 - uci[3]) * 8 : -1;
  for (const [i, e] of pecas) b[i] === e.dataset.p ? agora.set(i, e) : livres.push([i, e]);
  for (let i = 0; i < 64; i++) {
    if (!b[i] || agora.has(i)) continue;
    let k = i === para ? livres.findIndex(([j, e]) => j === de && cor(e.dataset.p) === cor(b[i])) : -1;
    if (k < 0) k = livres.findIndex(([, e]) => e.dataset.p === b[i]);
    let e;
    if (k >= 0) { e = livres.splice(k, 1)[0][1]; if (e.dataset.p !== b[i]) e.replaceChildren(peca(b[i])); } else { e = el('div'); e.append(peca(b[i])); $('#tab').append(e); }
    e.dataset.p = b[i]; e.className = 'peca' + (k >= 0 ? ' move' : ''); [e.style.left, e.style.top] = lugar(i); agora.set(i, e);
  }
  for (const [, e] of livres) { e.dataset.p = ''; setTimeout(() => e.remove(), 200); }
  pecas = agora;
}
/** Desenha a posição `ver`; `previa` mostra um lance ainda não confirmado. */
function mostrar(previa) {
  if (!P) return;
  let p = lerFen(fenEm(ver)); const l = P.lances[ver - 1], uci = previa ? previa.uci : l?.uci;
  if (previa) p = aplicar(p, previa);
  desenharPecas(p.b, uci);
  const jogavel = minhaVez() && !previa, alvos = new Map(jogavel && sel >= 0 ? comSan(p).filter(m => m.de === sel).map(m => [m.para, !!p.b[m.para] || m.ep]) : []);
  const xeque = emXeque(p) ? p.b.indexOf(p.vez === 'w' ? 'K' : 'k') : -1;
  const risco = jogavel && cfg.perigo && P.modo !== 'dois' ? emRisco(p, P.voce) : new Set();
  for (const c of $('#tab').querySelectorAll('.casa')) {
    const i = +c.dataset.i, n = casa(i), k = c.classList, q = p.b[i];
    k.toggle('m', !!uci && (uci.startsWith(n) || uci.slice(2, 4) === n)); k.toggle('sel', i === sel); k.toggle('x', i === xeque);
    k.toggle('dica', !!dica && jogavel && (i === dica.de || i === dica.para)); k.toggle('pode', alvos.has(i)); k.toggle('cap', !!alvos.get(i));
    c.setAttribute('aria-label', n + (q ? `, ${NOME[q.toLowerCase()].slice(2)} ${cor(q) === 'w' ? 'branc' : 'pret'}${/[rq]/i.test(q) ? 'a' : 'o'}` : ', vazia') + (alvos.has(i) ? ', pode ir' : ''));
  }
  const acabou = P.fim && ver === P.lances.length;
  for (const [i, e] of pecas) { e.classList.toggle('risco', risco.has(i)); e.classList.toggle('caido', !!acabou && P.fim.motivo === 'xeque-mate' && i === xeque); }
  // banner do fim
  $('#fim')?.remove();
  if (acabou) {
    const v = vencedor(), nomes = { w: P.voce === 'w' ? nomeEu() : P.adversario, b: P.voce === 'b' ? nomeEu() : P.adversario };
    const f = el('div', { id: 'fim' }, el('strong', { textContent: !v ? 'Empate' : nomeEu() === 'Você' && v === P.voce ? 'Você venceu!' : `${nomes[v]} ${P.modo === 'dois' ? 'venceram' : 'venceu'}` }), P.fim.motivo);
    f.style.setProperty('--c', !v ? 'var(--texto)' : v === P.voce ? 'var(--voce)' : 'var(--rival)'); $('#tab').append(f);
  }
  // nomes, capturas e fala
  $('#rival b').textContent = P.adversario; $('#eu b').textContent = nomeEu();
  capturas($('#rival .pres'), p.b, outro(P.voce)); capturas($('#eu .pres'), p.b, P.voce);
  const d = $('#fala .dela'); d.replaceChildren();
  const quemFala = P.modo === 'epica' ? l : P.lances.slice(0, ver).findLast(x => x.por === 'rival');
  if (P.modo === 'epica') d.append(l ? el('b', { textContent: (ver % 2 ? 'Qwen' : 'Claude') + ': ' }) : 'Uma partida real, com os comentários de cada um.', l ? l.fala : '');
  else if (quemFala?.robo) d.append('O robô jogou este lance no lugar da IA.');
  else if (quemFala?.fala) d.append(el('b', { textContent: P.adversario + ': ' }), quemFala.fala);
  else if (!P.lances.length) d.textContent = P.modo === 'dois' ? 'As brancas começam.' : P.voce === 'w' ? 'Você começa. Toque numa peça para ver aonde ela vai.' : 'O adversário começa.';
  if (ver !== P.lances.length && P.modo !== 'epica') { d.replaceChildren('Você está vendo um lance antigo. ', el('button', { textContent: 'Voltar ao jogo', onclick: () => { ver = P.lances.length; mostrar(); } })); }
  listaLances(); pulso();
}
const nomeEu = () => (P.modo === 'dois' ? 'Brancas' : P.modo === 'epica' ? PARTIDA_EPICA.pretas : 'Você');
function capturas(onde, b, dele) {
  const conta = (x, t) => x.filter(c => c && cor(c) === outro(dele) && c.toLowerCase() === t).length, ini = lerFen(P.inicial).b, s = [];
  for (const t of 'qrbnp') for (let i = conta(b, t); i < conta(ini, t); i++) s.push(peca(outro(dele) === 'w' ? t.toUpperCase() : t, 'pc pecas'));
  const soma = q => b.reduce((n, c) => n + (c && cor(c) === q && !/k/i.test(c) ? VALOR[c.toLowerCase()] : 0), 0), d = soma(dele) - soma(outro(dele));
  s.forEach(x => { x.style.width = x.style.height = '1em'; });
  onde.replaceChildren(...s, ...(d > 0 ? [el('i', { textContent: '+' + d })] : []));
}
function listaLances() {
  const L = $('#lances');
  L.replaceChildren(...P.lances.flatMap((l, i) => {
    const b = el('button', { className: i === ver - 1 ? 'at' : '', onclick: () => { if (filme) { clearInterval(filme); filme = 0; botoes(); } ver = i + 1; sel = -1; mostrar(); } });
    const t = /^[NBRQK]/.test(l.san) ? l.san[0] : '';
    if (t) { const s = peca(i % 2 ? t.toLowerCase() : t, 'pc pecas'); s.style.cssText = 'display:inline;width:1.15em;height:1.15em'; b.append(s); }
    b.append(t ? l.san.slice(1) : l.san); b.setAttribute('aria-label', 'Lance ' + l.san);
    return i % 2 ? [b] : [el('small', { textContent: i / 2 + 1 + '.' }), b];
  }));
  const a = L.querySelector('.at'); if (a) { L.scrollLeft = a.offsetLeft - L.offsetLeft - L.clientWidth / 2; if (L.scrollHeight > L.clientHeight + 4) L.scrollTop = a.offsetTop - L.offsetTop - L.clientHeight / 2; }
}
function pulso() {
  if (!P || $('#partida').hidden) return;
  const vez = !P.fim && P.modo !== 'epica' ? atual().vez : null, dele = vez === outro(P.voce);
  $('#rival').classList.toggle('vez', dele); $('#eu').classList.toggle('vez', vez === P.voce);
  const s = Math.floor((Date.now() - desde) / 1000), pausa = esperaAte > Date.now() ? Math.ceil((esperaAte - Date.now()) / 1000) : 0;
  $('#rival .est').textContent = !dele || P.modo === 'dois' || !$('#alerta').hidden ? '' : pausa ? `limite da chave, volta em ${pausa}s` : 'pensando' + (s > 2 ? ` há ${s}s` : '');
  $('#eu .est').textContent = vez === P.voce && P.modo !== 'dois' ? 'sua vez' : '';
}
setInterval(pulso, 500);

/* ---------- toque, mouse e teclado ---------- */
function clicar(i) {
  if (!minhaVez() || !$('#alerta').hidden || promo) return;
  const p = atual(), q = p.b[i];
  if (q && cor(q) === p.vez) { sel = sel === i ? -1 : i; return mostrar(); }
  if (sel >= 0) { const de = sel; sel = -1; if (comSan(p).some(m => m.de === de && m.para === i)) return tentar(de, i); mostrar(); }
}
let mao = null;
const casaEm = e => { const r = $('#tab').getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * 8), y = Math.floor((e.clientY - r.top) / r.height * 8); if (x < 0 || y < 0 || x > 7 || y > 7) return -1; const j = y * 8 + x; return girado ? 63 - j : j; };
$('#tab').addEventListener('pointerdown', e => {
  if (e.button || promo || e.target.closest('#fim')) return;
  const i = casaEm(e); if (i < 0 || !minhaVez() || !$('#alerta').hidden) return;
  const p = atual(), q = p.b[i];
  if (q && cor(q) === p.vez) { mao = { i, x: e.clientX, y: e.clientY, era: sel === i, andou: false }; sel = i; mostrar(); $('#tab').setPointerCapture(e.pointerId); }
  else clicar(i);
});
$('#tab').addEventListener('pointermove', e => {
  if (!mao) return;
  if (!mao.andou && Math.hypot(e.clientX - mao.x, e.clientY - mao.y) < 7) return;
  mao.andou = true; const r = $('#tab').getBoundingClientRect(), q = pecas.get(mao.i); if (!q) return;
  q.classList.add('mao'); q.style.left = (e.clientX - r.left) / r.width * 100 - 6.25 + '%'; q.style.top = (e.clientY - r.top) / r.height * 100 - 6.25 + '%';
});
const solta = e => {
  if (!mao) return; const m = mao; mao = null; const q = pecas.get(m.i);
  if (!m.andou) { if (m.era) { sel = -1; mostrar(); } return; }
  if (q) { q.classList.remove('mao'); [q.style.left, q.style.top] = lugar(m.i); }
  const para = e.type === 'pointerup' ? casaEm(e) : -1;
  if (para >= 0 && para !== m.i && minhaVez() && comSan(atual()).some(x => x.de === m.i && x.para === para)) { sel = -1; tentar(m.i, para); }
};
$('#tab').addEventListener('pointerup', solta); $('#tab').addEventListener('pointercancel', solta);
addEventListener('keydown', e => { if ($('#partida').hidden) return; if (P?.modo === 'epica' && e.key === 'ArrowLeft') passo(-1); if (P?.modo === 'epica' && e.key === 'ArrowRight') passo(1); if (e.key === 'Escape' && sel >= 0) { sel = -1; mostrar(); } });

/* ---------- som: batidas de madeira feitas na hora ---------- */
let audio = null;
function tocarSom(t) {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume();
    const bate = (f, q, vol, d) => { const o = audio.createOscillator(), g = audio.createGain(), h = audio.currentTime + q; o.type = 'triangle'; o.frequency.setValueAtTime(f, h); o.frequency.exponentialRampToValueAtTime(f / 2.4, h + d); g.gain.setValueAtTime(vol, h); g.gain.exponentialRampToValueAtTime(.001, h + d); o.connect(g).connect(audio.destination); o.start(h); o.stop(h + d); };
    if (t === 'lance') bate(330, 0, .22, .09); else if (t === 'captura') { bate(420, 0, .28, .07); bate(210, .05, .26, .12); } else [262, 330, 392, 523].forEach((f, i) => bate(f * 1.5, i * .13, .2, .35));
  } catch {}
}
tela('inicio'); avisar('pronto');
})();
