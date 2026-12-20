/* =========================================================================
   TUDO PODE · telas: painéis, HUD, celular, live, conversas, prisão e visual
   ========================================================================= */
'use strict';
(function () {
const { clamp, esc, fmt, dinheiroTxt, dist } = TP.util;
const { ri, pick, R } = TP.sorte;

/* ---------------- painel genérico ---------------- */
let acoesPainel = [], aoFecharPainel = null;
TP.painel = {
  aberto: false,
  abrir(o) {
    const el = $('painel'); acoesPainel = []; aoFecharPainel = o.aoFechar || null;
    const ops = (o.ops || []).map(op => TP.painel.op(op)).join('');
    el.innerHTML = `<div class="caixa" role="dialog">${o.semFechar ? '' : '<button class="fechar" data-fechar aria-label="Fechar">✕</button>'}
      <div class="cab"><div class="ico">${o.emoji || '📱'}</div><div><h2>${esc(o.titulo)}</h2>${o.sub ? `<p class="sub">${o.sub}</p>` : ''}</div></div>
      <div class="corpo">${o.antes || ''}${ops}${o.html || ''}</div></div>`;
    el.classList.remove('hide'); TP.painel.aberto = true; TP.pausado = true;
    if (o.montar) o.montar(el.querySelector('.corpo'));
    el.querySelector('.caixa').scrollTop = 0;
  },
  op(op) {
    const i = acoesPainel.push(op) - 1;
    return `<button class="op ${op.bloq ? 'bloq' : ''}" data-op="${i}"><span class="oi">${op.ic || '•'}</span><span class="ot"><b>${esc(op.t)}</b>${op.d ? `<small>${op.d}</small>` : ''}</span>${op.tag ? `<span class="tag ${op.tagTipo || ''}">${esc(op.tag)}</span>` : ''}</button>`;
  },
  fechar() { const el = $('painel'); el.classList.add('hide'); el.innerHTML = ''; TP.painel.aberto = false; TP.pausado = !!TP.miniAberto; const f = aoFecharPainel; aoFecharPainel = null; if (f) f(); }
};
$('painel').addEventListener('click', e => {
  const b = e.target.closest('[data-op]');
  if (b) { const op = acoesPainel[+b.dataset.op]; if (!op) return; TP.som.clique(); if (op.bloq) { TP.som.erro(); if (op.porque) TP.msg(op.porque, 'ruim'); return; } if (!op.manter) TP.painel.fechar(); op.fn && op.fn(); return; }
  if (e.target.closest('[data-fechar]') || e.target.id === 'painel') { TP.som.clique(); TP.painel.fechar(); }
});

/* ---------------- HUD ---------------- */
TP.hud = function () {
  const E = TP.E; if (!E) return;
  $('hDin').textContent = (E.trap.infinito ? '∞ ' : '') + dinheiroTxt(E.dinheiro);
  $('hFama').textContent = fmt(E.fama);
  $('hEner').style.width = clamp(E.energia, 0, 100) + '%';
  $('hProc').innerHTML = E.procurado ? Array.from({ length: 5 }, (_, i) => `<span class="${i < E.procurado ? 'on' : 'off'}">★</span>`).join('') : '';
  const h = Math.floor(E.hora), m = Math.floor((E.hora - h) * 60);
  $('hHora').textContent = String(h).padStart(2, '0') + ':' + String(Math.floor(m / 10) * 10).padStart(2, '0');
  $('hDia').textContent = 'Dia ' + E.dia;
  const f = TP.forma(), fe = $('hForma');
  const NOMES_F = { gigante: '🦖 Gigante', mini: '🐜 Mini', pato: '🦆 Pato', fantasma: '👻 Fantasma', turbo: '⚡ Turbo', invisivel: '🫥 Invisível' };
  if (f) { fe.style.display = ''; fe.innerHTML = `<b style="font-size:14px">${NOMES_F[f] || f}</b><small class="mutado">${Math.ceil(E.pocao.ate - E.vivido)}s</small>`; } else fe.style.display = 'none';
  const mb = $('missaoBox');
  if (TP.missao) { const M = TP.missao; mb.classList.remove('hide'); mb.innerHTML = `<div class="hcard"><b>${M.icone || '🎯'} ${esc(M.titulo || 'Missão')}</b><small>${esc(M.objetivo)}</small>${M.limite ? `<small>⏱ ${Math.max(0, Math.ceil(M.limite - M.t))}s</small>` : ''}${M.progresso ? `<small>${esc(M.progresso())}</small>` : ''}</div>`; }
  else mb.classList.add('hide');
};
// a dica e o botão de ação mudam sozinhos
let ultimaDica = '';
TP.atualizarDica = function () {
  const a = TP.alvo, J = TP.jogador; let txt = '', ic = '✋', curto = 'Ação';
  if (TP.missao && TP.missao.acaoSegurar && TP.missao.acaoAqui && TP.missao.acaoAqui()) { txt = `<kbd>E</kbd> segure: ${esc(TP.missao.acaoTexto)}`; ic = TP.missao.icone || '🎯'; curto = TP.missao.acaoTexto; }
  else if (a) { txt = `<kbd>E</kbd> ${esc(a.texto)}`; ic = a.icone; curto = a.texto.replace(/^Entrar: /, '').replace(/^Falar com /, ''); }
  if (!J.carro && TP.alvoCarro) txt += (txt ? ' · ' : '') + `<kbd>F</kbd> ${TP.alvoCarro.dono === 'jogador' ? 'Entrar no seu carro' : TP.alvoCarro.policia ? 'Roubar a viatura' : 'Pegar o carro'}`;
  if (J.carro) txt = `<kbd>F</kbd> Sair do carro · <kbd>Espaço</kbd> freio · <kbd>H</kbd> buzina`;
  if (!txt) txt = '<kbd>WASD</kbd> andar · <kbd>Shift</kbd> correr · <kbd>C</kbd> celular · <kbd>F</kbd> carro';
  if (txt !== ultimaDica) { ultimaDica = txt; $('dica').innerHTML = txt; }
  const b = $('bAcao'); const novo = ic + '|' + curto + '|' + !!(a || (TP.missao && TP.missao.acaoSegurar));
  if (b.dataset.k !== novo) { b.dataset.k = novo; b.innerHTML = `${ic}<small>${esc(curto.slice(0, 22))}</small>`; b.classList.toggle('vazio', !(a || (TP.missao && TP.missao.acaoSegurar && TP.missao.acaoAqui && TP.missao.acaoAqui()))); }
  const bc = $('bCarro'); const kc = J.carro ? '🚪' : TP.alvoCarro ? '🚗' : '🔑'; if (bc.dataset.k !== kc) { bc.dataset.k = kc; bc.textContent = kc; }
};

/* ---------------- celular ---------------- */
let ultimoDado = -99;
TP.abrirCelular = function () {
  const E = TP.E; TP.som.clique();
  const apps = [
    ['🎲', 'Destino', () => TP.rolarDestino(true)],
    ['🗺️', 'Mapa', TP.abrirMapa],
    ['💡', 'O que fazer', TP.abrirIdeias],
    ['💼', 'Carreiras', TP.abrirCarreiras],
    ['🚗', 'Garagem', TP.abrirGaragem],
    ['👕', 'Visual', TP.abrirVisual],
    ['📺', 'Live', TP.abrirAppLive],
    ['🏆', 'Conquistas', TP.abrirConquistas],
    ['🐾', 'Pet', TP.abrirPet],
    ['😈', 'Trapaças', E.trapacas ? TP.abrirTrapacas : null],
    ['⚙️', 'Ajustes', TP.abrirAjustes]
  ];
  if (TP.missao) apps.unshift(['❌', 'Largar missão', () => { TP.fimMissao(false, 'Você largou a missão'); }]);
  TP.painel.abrir({ emoji: '📱', titulo: 'CelulAR 15 Ultra', sub: `${dinheiroTxt(E.dinheiro)} · ⭐ ${fmt(E.fama)} · ${TP.vidaNome ? esc(TP.vidaNome()) : ''}`, html: `<div class="grade3">${apps.map((a, i) => `<button class="app ${a[2] ? '' : 'bloq'}" data-app="${i}"><span>${a[0]}</span>${a[1]}</button>`).join('')}</div>`, montar(el) {
    el.querySelectorAll('[data-app]').forEach(b => b.onclick = () => { const a = apps[+b.dataset.app]; TP.som.clique(); if (!a[2]) { TP.msg('🔒 Hackeie a StarDEV no 0xCaverna para liberar as trapaças', 'ruim'); return; } TP.painel.fechar(); a[2](); });
  } });
};
TP.abrirMapa = function () {
  TP.painel.abrir({ emoji: '🗺️', titulo: 'Mapa da cidade', sub: 'Toque num lugar para marcar o caminho', html: `<canvas id="mapaCv" width="520" height="520" style="width:100%;aspect-ratio:1;border-radius:14px;touch-action:none"></canvas><div class="grade2" id="mapaLista"></div>`, montar(el) {
    const cv = $('mapaCv'); TP.desenharMapa(cv);
    cv.onclick = e => { const r = cv.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width * TP.MUNDO, y = (e.clientY - r.top) / r.height * TP.MUNDO; const b = TP.lugarMaisPerto(x, y); if (b) marcar(b); };
    const marcar = b => { TP.gps = { x: b.porta.x, y: b.porta.y, nome: b.lugar.nome }; TP.som.ok(); TP.msg('📍 Caminho marcado: ' + b.lugar.emoji + ' ' + esc(b.lugar.nome)); TP.painel.fechar(); };
    const lst = Object.values(TP.W.lugares).sort((a, b) => a.lugar.nome.localeCompare(b.lugar.nome));
    $('mapaLista').innerHTML = lst.map((b, i) => `<button class="op" data-m="${i}" style="padding:8px"><span class="oi" style="font-size:20px;width:26px">${b.lugar.emoji}</span><span class="ot"><b style="font-size:13px">${esc(b.lugar.nome)}</b></span></button>`).join('');
    $('mapaLista').querySelectorAll('[data-m]').forEach(bt => bt.onclick = () => marcar(lst[+bt.dataset.m]));
  } });
};
TP.abrirCarreiras = function () {
  const E = TP.E;
  const html = Object.entries(TP.CARREIRAS).map(([id, C]) => {
    const c = E.carreiras[id] || { nivel: 0, xp: 0, vezes: 0 }; const meta = 3 + c.nivel * 3, topo = c.nivel >= C.niveis.length - 1;
    return `<div class="cargo" style="${c.vezes ? '' : 'opacity:.55'}"><span style="font-size:22px">${C.emoji}</span><span style="flex:1.4"><b>${esc(C.nome)}</b><br><small class="mutado">${c.vezes ? esc(C.niveis[c.nivel]) : 'Ainda não tentou'}</small></span><div class="barra"><i style="width:${topo ? 100 : c.xp / meta * 100}%"></i></div></div>`;
  }).join('');
  TP.painel.abrir({ emoji: '💼', titulo: 'Carreiras', sub: 'Trabalhe nos lugares da cidade para subir de cargo', html });
};
TP.abrirConquistas = function () {
  const E = TP.E, feitas = TP.CONQUISTAS.filter(c => E.conquistas[c[0]]).length;
  TP.painel.abrir({ emoji: '🏆', titulo: 'Conquistas', sub: `${feitas} de ${TP.CONQUISTAS.length}`, html: TP.CONQUISTAS.map(([id, ic, nome, desc]) => `<div class="op ${E.conquistas[id] ? '' : 'bloq'}"><span class="oi">${E.conquistas[id] ? ic : '🔒'}</span><span class="ot"><b>${esc(nome)}</b><small>${esc(desc)}</small></span></div>`).join('') });
};
TP.abrirGaragem = function () {
  const E = TP.E;
  const ops = E.carros.map(t => ({ ic: t === 'disco' ? '🛸' : t === 'monster' ? '🛻' : t === 'tanque' ? '🪖' : t === 'kart' ? '🏎️' : '🚗', t: TP.TIPOS_CARRO[t].nome, d: 'Chamar para perto de você', fn: () => TP.chamarCarro(t) }));
  TP.painel.abrir({ emoji: '🚗', titulo: 'Garagem', sub: E.carros.length ? 'Seus carros' : 'Você ainda não tem carro. Compre um na Concessionária Ronco (ou pegue um na rua, mas aí é roubo).', ops });
};
TP.abrirPet = function () {
  const E = TP.E;
  if (!E.pet) return TP.painel.abrir({ emoji: '🐾', titulo: 'Pet', sub: 'Adote um bichinho no Abrigo Patinhas.' });
  TP.painel.abrir({ emoji: E.pet.emoji, titulo: E.pet.nome, sub: 'Seu melhor amigo', ops: [
    { ic: '📣', t: 'Chamar para perto', fn: () => { if (TP.petObj) { TP.petObj.x = TP.jogador.x - 30; TP.petObj.y = TP.jogador.y; } TP.msg(E.pet.emoji + ' ' + esc(E.pet.nome) + ' veio correndo!'); } },
    { ic: '🦴', t: 'Dar petisco', tag: '$5', tagTipo: 'custo', fn: () => { if (TP.pagar(5, 'o petisco')) { TP.confete(TP.petObj.x, TP.petObj.y); TP.ganhar(0, 1, E.pet.emoji + ' ' + esc(E.pet.nome) + ' amou o petisco!'); } } },
    { ic: '🎪', t: 'Fazer truque na praça', d: 'Ganha uns trocados se tiver gente olhando', fn: () => { const n = TP.W.npcs.filter(p => dist(p.x, p.y, TP.jogador.x, TP.jogador.y) < 200).length; TP.ganhar(n * 6, Math.ceil(n / 2), `${E.pet.emoji} ${esc(E.pet.nome)} fez um truque para ${n} pessoas!`); } }
  ] });
};
TP.abrirAjustes = function () {
  TP.painel.abrir({ emoji: '⚙️', titulo: 'Ajustes', ops: [
    { ic: TP.som.ligado ? '🔊' : '🔇', t: 'Som: ' + (TP.som.ligado ? 'ligado' : 'desligado'), fn: () => { TP.som.alternar(); TP.abrirAjustes(); } },
    { ic: '<span class="mi">view_in_ar</span>', t: 'Visão: ' + (TP.modo3D ? '3D' : '2D'), d: TP.modo3D ? 'Toque para voltar à visão de cima' : 'Cidade em 3D com a câmera atrás de você', tag: TP.modo3D ? 'Ligada' : 'Ligar 3D', fn: async () => { TP.painel.fechar(); const ok = await TP.ligar3D(!TP.modo3D); if (ok) TP.msg(TP.modo3D ? '🧊 Visão 3D ligada. Arraste a tela para girar a câmera.' : '🗺️ Visão de cima ligada.', 'bom'); } },
    { ic: '💾', t: 'Salvar agora', fn: () => { TP.salvar(true); TP.msg('💾 Jogo salvo', 'bom'); } },
    { ic: '🎮', t: 'Controles', fn: TP.abrirControles },
    { ic: '🔄', t: 'Nova vida', d: 'Cidade nova, começo aleatório. Perde o progresso atual.', tag: 'Recomeça', tagTipo: 'perigo', fn: () => TP.painel.abrir({ emoji: '🔄', titulo: 'Começar uma nova vida?', sub: 'Dinheiro, carreiras e carros desta vida somem. Conquistas também.', ops: [{ ic: '✅', t: 'Sim, nova vida', fn: () => { TP.apagarSave(); location.reload(); } }, { ic: '↩️', t: 'Não, continuar' }] }) },
    { ic: '🚪', t: 'Sair para a Arcádia', fn: () => { TP.salvar(true); TP.avisar('sair'); } }
  ] });
};
TP.abrirControles = function () {
  TP.painel.abrir({ emoji: '🎮', titulo: 'Controles', html: `
    <div class="linha"><span>Andar</span><b>WASD / setas · analógico</b></div>
    <div class="linha"><span>Correr</span><b>Shift · empurrar o analógico até o fim</b></div>
    <div class="linha"><span>Ação (entrar, falar, pescar)</span><b>E / Enter · botão grande</b></div>
    <div class="linha"><span>Entrar e sair do carro</span><b>F · 🚗</b></div>
    <div class="linha"><span>Dirigir</span><b>W/S acelera e ré · A/D vira</b></div>
    <div class="linha"><span>Freio de mão · buzina</span><b>Espaço · H</b></div>
    <div class="linha"><span>Celular</span><b>C / Tab · 📱</b></div>
    <div class="linha"><span>Girar a câmera (3D)</span><b>Arrastar a tela · roda do mouse aproxima</b></div>` });
};
TP.abrirTrapacas = function () {
  const E = TP.E, t = E.trap;
  const tg = (k, ic, nome, desc) => ({ ic, t: nome + (t[k] ? ': LIGADO' : ''), d: desc, tag: t[k] ? 'ON' : 'OFF', tagTipo: t[k] ? '' : 'custo', manter: false, fn: () => { t[k] = !t[k]; TP.som.ok(); TP.msg('😈 ' + nome + (t[k] ? ' ligado' : ' desligado')); if (TP.live) TP.live.evento('trapaca'); TP.salvar(); TP.hud(); TP.abrirTrapacas(); } });
  TP.painel.abrir({ emoji: '😈', titulo: 'Menu de trapaças', sub: 'Roubado da StarDEV. Agora você tem tudo.', ops: [
    { ic: '💰', t: 'Mais $100.000', fn: () => { TP.ganhar(100000, 0, '😈 Dinheiro caiu do céu (da StarDEV)'); TP.abrirTrapacas(); } },
    tg('infinito', '♾️', 'Dinheiro infinito', 'Tudo de graça'),
    tg('velocidade', '⚡', 'Supervelocidade', 'Corre e dirige muito mais rápido'),
    tg('voar', '🕊️', 'Atravessar tudo', 'Passa por cima de prédios e da água'),
    tg('gigante', '🦖', 'Gigante', 'Fica enorme e derruba quem estiver perto'),
    tg('imortal', '😇', 'Ficha limpa', 'Polícia nunca te procura e a energia não acaba'),
    tg('chuvaDinheiro', '💸', 'Chuva de dinheiro', 'Notas caem perto de você'),
    { ic: '⭐', t: 'Mais 500 de fama', fn: () => { TP.ganhar(0, 500, '😈 Todo mundo te conhece agora'); TP.abrirTrapacas(); } },
    { ic: '🚗', t: 'Todos os carros na garagem', fn: () => { for (const k of Object.keys(TP.TIPOS_CARRO)) if (!['viatura', 'bombeiro'].includes(k) && !E.carros.includes(k)) E.carros.push(k); TP.verConquistas(); TP.msg('😈 Garagem cheia!', 'bom'); TP.salvar(); } },
    { ic: '🧑‍🔧', t: 'Subir um cargo em todas as carreiras', fn: () => { for (const id of Object.keys(TP.CARREIRAS)) { const c = TP.carreira(id); c.vezes = Math.max(1, c.vezes); c.nivel = Math.min(TP.CARREIRAS[id].niveis.length - 1, c.nivel + 1); } TP.verConquistas(); TP.msg('😈 Promovido em tudo!', 'bom'); TP.salvar(); } },
    { ic: '🚨', t: 'Zerar a procura da polícia', fn: () => { E.procurado = 0; TP.hud(); } }
  ] });
};

/* ---------------- visual (guarda-roupa) ---------------- */
const CORES_ROUPA = ['#ff4fa3', '#ef4444', '#f97316', '#eab308', '#22c55e', '#14b8a6', '#3b82f6', '#6366f1', '#a855f7', '#f5f5f5', '#1f2937', '#78350f'];
const CORES_CALCA = ['#1f2937', '#2c3e66', '#4b5563', '#7c5a3a', '#0f766e', '#a3a3a3', '#7f1d1d', '#f5f5f5'];
const PELES = ['#ffdbac', '#f2c29b', '#e0a77a', '#c68642', '#a0673b', '#8d5524', '#5c3a1e'];
const CABELOS = ['#111', '#2b1a10', '#5b3a1e', '#8a3b12', '#d4a544', '#e7e7e7', '#3a1f5c', '#ff4fa3', '#22d3ee'];
const ESTILOS = [['curto', 'Curto'], ['longo', 'Longo'], ['rabo', 'Rabo'], ['coque', 'Coque'], ['cacheado', 'Cacheado'], ['moicano', 'Moicano'], ['careca', 'Careca']];
TP.CHAPEUS = { '': 'Nada', bone: 'Boné', cartola: 'Cartola', gorro: 'Gorro', '👑': 'Coroa', '🪖': 'Capacete', '🎩': 'Chapéu de mágico', '🧢': 'Boné de time', '🤠': 'Chapéu de caubói', '🎀': 'Laço', '😇': 'Auréola', '👽': 'Antena alien', '🍕': 'Pizza na cabeça', '🦆': 'Patinho' };
TP.abrirVisual = function () {
  const V = TP.E.visual; V.chapeus = V.chapeus || [''];
  const cores = (k, lista) => `<div class="cores">${lista.map(c => `<button data-cor="${k}" data-v="${c}" class="${V[k] === c ? 'sel' : ''}" style="background:${c}"></button>`).join('')}</div>`;
  TP.painel.abrir({ emoji: '👕', titulo: 'Seu visual', sub: 'Mude quando quiser, é de graça', html: `
    <canvas id="visCv" width="300" height="200" style="width:100%;max-width:300px;align-self:center;background:radial-gradient(circle,#2a2150,#140f2a);border-radius:16px"></canvas>
    <b>Camiseta</b>${cores('roupa', CORES_ROUPA)}<b>Calça</b>${cores('calca', CORES_CALCA)}<b>Pele</b>${cores('pele', PELES)}<b>Cabelo</b>${cores('cabelo', CABELOS)}
    <div class="cores">${ESTILOS.map(([k, n]) => `<button data-est="${k}" class="btn sec ${V.estilo === k || (!V.estilo && k === 'curto') ? 'sel' : ''}" style="width:auto;min-height:36px;padding:0 10px;font-size:13px">${n}</button>`).join('')}</div>
    <b>Na cabeça</b><div class="cores">${V.chapeus.map(k => `<button data-ch="${esc(k)}" class="btn sec ${V.chapeu === k ? 'sel' : ''}" style="width:auto;min-height:36px;padding:0 10px;font-size:13px">${k && k.length < 3 ? k + ' ' : ''}${esc(TP.CHAPEUS[k] || k)}</button>`).join('')}</div>
    <button class="btn sec" id="visOculos">🕶️ Óculos escuros: ${V.oculos ? 'sim' : 'não'}</button>
    <p class="mutado">Ganhe mais coisas para a cabeça nas carreiras, na Lua, na prefeitura e no dado do destino.</p>`, montar(el) {
    const cv = $('visCv'), c = cv.getContext('2d'); let t = 0, vivo = true;
    const desenha = () => { if (!vivo || !document.body.contains(cv)) return; t += .05; c.clearRect(0, 0, 300, 200); c.save(); c.scale(2.6, 2.6); for (const [i, d] of [[0, Math.PI / 2], [1, 0], [2, -Math.PI / 2]]) TP.pessoaEm(c, 20 + i * 38, 70, { roupa: V.roupa, calca: V.calca || '#1f2937', pele: V.pele, cabelo: V.cabelo || '#2b1a10', estilo: V.estilo || 'curto', chapeu: V.chapeu, oculos: V.oculos, estampa: '#ffe066', sapato: '#f5f5f5', anda: t * 3, dir: d }); c.restore(); requestAnimationFrame(desenha); };
    desenha();
    el.addEventListener('click', e => { const b = e.target.closest('[data-cor],[data-est],[data-ch]'); if (!b) return; if (b.dataset.cor) V[b.dataset.cor] = b.dataset.v; if (b.dataset.est) V.estilo = b.dataset.est; if (b.dataset.ch !== undefined) V.chapeu = b.dataset.ch; TP.som.clique(); TP.salvar(); vivo = false; TP.abrirVisual(); });
    $('visOculos').onclick = () => { V.oculos = !V.oculos; TP.salvar(); vivo = false; TP.abrirVisual(); };
  } });
};
TP.ganharChapeu = function (k) { const V = TP.E.visual; V.chapeus = V.chapeus || ['']; if (!V.chapeus.includes(k)) { V.chapeus.push(k); TP.msg(`🎁 Novo item para a cabeça: <b>${esc(TP.CHAPEUS[k] || k)}</b> (veja em 👕 Visual)`, 'bom'); TP.salvar(); } };

/* ---------------- conversar com gente na rua ---------------- */
const FALAS = ['Você viu o telão? Tão dizendo que a StarDEV vai lançar Cidade Sem Lei VI ano que vem.', 'Dizem que tem um sofá correndo sozinho pela cidade. Coisa da Fundação C.O.F.R.E.', 'Eu já fui na Lua uma vez. Mentira, foi no lago.', 'O ZéDoLag chorou na live ontem, viu? Alguém hackeou a conta dele.', 'Não confio no Banco Cifrão. O cofre faz barulho de risada.', 'Já tentou pescar o peixe dourado? Dizem que só aparece pra quem tem paciência.', 'Se você virar prefeito, faz chover pizza, por favor.', 'O Dr. Pirado me transformou em pato por 3 horas. Foi o melhor dia da minha vida.', 'Tô atrasado! Meu chefe na Lanchonete Mordida vai me demitir.', 'Você tem cara de quem já fugiu da polícia.', 'Sabia que dá pra hackear os semáforos? Não que eu já tenha feito isso.', 'Eu sou o maior fã do Mestre Kiko. Ele joga Bloquinhos 24 horas por dia.', 'Ouvi dizer que tem um túnel na prisão. Mas eu não falei nada.', 'O disco voador da concessionária custa uma fortuna. Mas voa por cima de tudo!', 'Meu primo trabalha na StarDEV. Ele disse que o jogo novo tem 400 bugs.', 'Cuidado com o Micro-ondas Profético. Ele sabe o que você vai almoçar.'];
TP.falarNPC = function (n) {
  const E = TP.E, famoso = E.fama >= 50;
  const ops = [
    { ic: '💬', t: 'Conversar', fn: () => { TP.painel.abrir({ emoji: '💬', titulo: n.nome, sub: esc(pick(FALAS)), ops: [{ ic: '👍', t: 'Legal!' }] }); if (R() < .4) TP.ganhar(0, 1); } },
    { ic: '🤳', t: 'Tirar selfie', d: famoso ? 'Fãs pagam por uma selfie com você' : 'Precisa de 50 de fama para alguém querer', bloq: !famoso, porque: '⭐ Ninguém te conhece ainda (precisa de 50 de fama)', fn: () => { TP.ganhar(Math.round(10 + E.fama / 20), 1, `🤳 ${esc(n.nome)} tirou uma selfie com você!`); if (TP.live) TP.live.evento('fama'); } },
    { ic: '🎁', t: 'Dar $20 de presente', tag: '$20', tagTipo: 'custo', fn: () => { if (TP.pagar(20, 'o presente')) TP.ganhar(0, 3, `🥹 ${esc(n.nome)} ficou feliz demais!`); } },
    { ic: '💃', t: 'Desafiar para uma batalha de dança', d: 'Repita os passos e ganhe fama', fn: () => TP.miniDanca(n) },
    { ic: '😱', t: 'Dar um susto', d: 'Engraçado, mas a polícia pode não achar', tagTipo: 'perigo', tag: 'Caos', fn: () => { n.estado = 'foge'; n.t = 0; TP.som.quack(); TP.ganhar(0, 1, `😱 ${esc(n.nome)} saiu correndo e gritando!`); TP.conta1('sustos'); if (TP.live) TP.live.evento('caos'); if (TP.pertoPolicia(300)) TP.procurar(1, 'susto perto do guarda'); } },
    { ic: '👛', t: 'Bater a carteira', d: 'Pode dar dinheiro… ou estrelas de procurado', tag: 'Crime', tagTipo: 'perigo', fn: () => { const nv = TP.nivel('crime'); if (R() < .55 + nv * .08) { TP.ganhar(ri(15, 60 + nv * 40), 0, '👛 Você pegou a carteira de ' + esc(n.nome) + ' sem ninguém ver'); TP.xp('crime'); } else { n.estado = 'foge'; n.t = 0; TP.procurar(1, esc(n.nome) + ' gritou "ladrão!"'); } TP.conta1('carteiras'); } }
  ];
  TP.painel.abrir({ emoji: '🧑', titulo: n.nome, sub: 'O que você quer fazer?', ops });
};

/* ---------------- telão ---------------- */
TP.abrirTelao = function () {
  const E = TP.E, pode = E.telaoHack;
  TP.painel.abrir({ emoji: '📺', titulo: 'Telão da praça', sub: E.telao ? 'Agora mostra: “' + esc(E.telao) + '”' : 'Mostrando anúncios da cidade', html: pode ? `<input class="txt" id="telaoTxt" maxlength="40" placeholder="Escreva sua mensagem (até 40 letras)" value="${esc(E.telao || '')}"><div class="colunas"><button class="btn" id="telaoOk">📺 Mostrar no telão</button><button class="btn sec" id="telaoLimpa">Voltar aos anúncios</button></div>` : '<p class="mutado">Hackeie o telão no 0xCaverna para escrever o que quiser nele.</p>', montar() {
    if (!pode) return;
    $('telaoOk').onclick = () => { const v = $('telaoTxt').value.trim().slice(0, 40); E.telao = v; TP.salvar(); TP.som.ok(); TP.painel.fechar(); TP.msg('📺 O telão agora mostra sua mensagem!', 'bom'); if (v) TP.ganhar(0, 3); };
    $('telaoLimpa').onclick = () => { E.telao = ''; TP.salvar(); TP.painel.fechar(); };
  } });
};

/* ---------------- prisão ---------------- */
TP.abrirPrisao = function (multa) {
  TP.painel.abrir({ emoji: '🚔', titulo: 'Você foi preso!', sub: 'Delegacia da cidade. Escolha como sair daqui.', semFechar: true, ops: [
    { ic: '💸', t: 'Pagar a fiança', d: 'Sai na hora', tag: dinheiroTxt(multa), tagTipo: 'custo', fn: () => { TP.E.dinheiro = Math.max(0, TP.E.dinheiro - multa); TP.flutuar('−' + dinheiroTxt(multa), '#ff7b7b'); TP.msg('🔓 Fiança paga. Você está livre.'); TP.hud(); TP.salvar(); } },
    { ic: '🕳️', t: 'Cavar um túnel e fugir', d: 'Cave só quando o guarda não estiver olhando. Se der certo, sai de graça.', tag: 'Fuga', tagTipo: 'perigo', fn: () => TP.miniFuga(multa) },
    { ic: '⏳', t: 'Cumprir a pena', d: 'Passa a noite aqui e sai de manhã sem pagar', fn: () => { const E = TP.E; E.hora = 8; E.dia++; E.energia = 100; TP.msg('🌅 Você cumpriu a pena e saiu de manhã.'); TP.hud(); TP.salvar(); } }
  ] });
};

/* ---------------- live (você streamando pela cidade) ---------------- */
const NICKS = ['gamerdoido23', 'Lulu_Fofa', 'xX_Pedrão_Xx', 'mãe_do_léo', 'Kiko_Fã', 'pao_de_queijo', 'TioDoZap', 'BotDaZueira', 'Nina💜', 'RafaRay', 'Zé_da_Esquina', 'ChoraNão', 'VovóGamer', 'pato_supremo', 'LoboSolitario', 'Bia2014'];
const REACOES = {
  caos: ['KKKKKKKKK', 'MDS O CAOS', 'ele é doido 😂', 'CLIPA ISSO', 'socorro kkk'],
  policia: ['A POLÍCIA TÁ VINDO 🚨', 'corre corre corre', 'foge pela esquerda!!', 'F', 'vai ser preso kkk'],
  fugiu: ['DESPISTOU!!! 🔥', 'lenda', 'GG', 'nem a polícia te pega'],
  preso: ['F', 'F no chat', 'preso kkkkk', 'eu avisei'],
  roubo: ['roubou o carro 💀', 'GTA vibes', 'ladrão de carro kkk'],
  batida: ['BATEU KKKK', 'carteira de motorista onde?', '💥💥💥'],
  ganhou: ['RICO 🤑', 'me empresta?', 'dinheiro fácil'],
  perdeu: ['faliu 😭', 'gastou tudo', 'rip dinheiro'],
  hack: ['HACKER DE VERDADE 💻', 'ele invadiu mesmo?', 'tô com medo desse cara', '0xCaverna mandou'],
  fama: ['FAMOSO 🌟', 'quero uma selfie também', 'é ele!!!'],
  promocao: ['PROMOVIDO 🎉', 'parabéns!!', 'o chefe tá on'],
  pato: ['QUACK 🦆', 'virou pato kkkkk', 'o melhor stream do ano'],
  trapaca: ['HACK DE JOGO 😈', 'isso não vale', 'me passa esse menu'],
  missao: ['bora bora', 'consegue!', 'tá fácil'],
  normal: ['oi chat', 'primeira vez aqui', 'que cidade é essa?', 'segue lá', 'faz algo doido', 'vai pra Lua!', 'vira prefeito', 'rouba o banco 👀', 'olá do Recife', 'live boa', 'cadê o pet?', 'manda salve pra mim']
};
TP.live = null;
TP.abrirAppLive = function () {
  if (TP.live && TP.live.ativa) return TP.painel.abrir({ emoji: '📺', titulo: 'Você está ao vivo', sub: `${fmt(TP.live.viewers)} assistindo · faltam ${Math.ceil(TP.live.dur - TP.live.t)}s`, ops: [{ ic: '⏹️', t: 'Encerrar a live agora', fn: () => TP.live.fim() }] });
  if (!TP.carreira('streamer').vezes) return TP.painel.abrir({ emoji: '📺', titulo: 'LiveZão', sub: 'Crie seu canal no Estúdio LiveZão primeiro.' });
  TP.iniciarLive();
};
TP.iniciarLive = function () {
  const nivel = TP.nivel('streamer'); const base = Math.round(5 + TP.E.fama * .6 + nivel * 40);
  TP.live = {
    ativa: true, viewers: base, base, t: 0, dur: 150, pico: base, doacoes: 0, tChat: 0,
    chat(nick, texto, cor) { const c = $('liveChat'); const d = document.createElement('div'); d.innerHTML = `<b style="color:${cor || pick(['#ff9ad5', '#7df9ff', '#ffe066', '#9dffb0', '#c4b5fd'])}">${esc(nick)}:</b> ${esc(texto)}`; c.appendChild(d); while (c.children.length > 9) c.firstChild.remove(); },
    evento(tipo, valor) {
      if (!this.ativa) return; const ganho = { caos: 6, policia: 12, fugiu: 25, preso: 8, roubo: 10, batida: 6, ganhou: 4, hack: 30, fama: 5, promocao: 15, pato: 25, trapaca: 18, missao: 5, perdeu: 2 }[tipo] || 3;
      this.viewers += Math.round(ganho * (1 + this.viewers / 200)); this.pico = Math.max(this.pico, this.viewers);
      const r = REACOES[tipo] || REACOES.normal; for (let i = 0; i < 2; i++) this.chat(pick(NICKS), pick(r));
      if (R() < .25) { const v = ri(2, 20) * (1 + nivel); this.doacoes += v; this.chat('💰 ' + pick(NICKS), 'doou $' + v + '!', '#5dff9c'); TP.som.moeda(); }
    },
    atualizar(dt) {
      if (!this.ativa) return; this.t += dt; this.tChat -= dt;
      this.viewers = Math.max(1, Math.round(this.viewers + (this.base - this.viewers) * dt * .02 + (R() - .5) * 2));
      if (this.tChat < 0) { this.tChat = 1.5 + R() * 2.5; this.chat(pick(NICKS), pick(REACOES.normal)); }
      $('liveViews').textContent = fmt(this.viewers);
      if (this.t >= this.dur) this.fim();
    },
    fim() {
      if (!this.ativa) return; this.ativa = false; $('live').classList.add('hide');
      const ganho = Math.round(this.doacoes + this.pico * 1.5); const fama = Math.round(this.pico / 12);
      TP.live = null; TP.ganhar(ganho, fama); TP.xp('streamer', this.pico > 300 ? 3 : this.pico > 80 ? 2 : 1);
      TP.painel.abrir({ emoji: '📺', titulo: 'Live encerrada!', sub: `Pico de ${fmt(this.pico)} pessoas assistindo`, html: `<div class="linha"><span>Doações</span><b>${dinheiroTxt(this.doacoes)}</b></div><div class="linha"><span>Pagamento da LiveZão</span><b>${dinheiroTxt(Math.round(this.pico * 1.5))}</b></div><div class="linha"><span>Fama</span><b>+${fama} ⭐</b></div><p class="mutado">Dica: o chat ama caos, fugas da polícia, hacks, virar pato e promoções.</p>` });
    }
  };
  $('live').classList.remove('hide'); $('liveChat').innerHTML = '';
  TP.live.chat('LiveZão', 'Você está AO VIVO! Faça coisas doidas pela cidade.', '#ff4fa3');
  TP.msg('🔴 Você entrou ao vivo por 2 minutos e meio. O chat quer caos!', 'destino');
};
})();
