/* =========================================================================
   ARCÁDIA IA · menu, telas da página inicial e amigos
   - A página é uma só (index.html). Cada parte diz em que tela aparece com data-em
     ("inicio", "jogos", "players", "marketplace", "grupos", "amigos", "mensagens" ou "busca").
     O endereço acompanha (#jogos, #amigos...), então o botão voltar funciona.
   - Para pôr uma área nova: um <a data-ir-tela="..."> no menu do index.html, uma <section data-em="...">
     e o nome em TELAS. Os grupos entram assim (grupos.js); o chat, quando existir.
   - Os desenhos dos ícones ficam no começo do index.html (#i-nome).
   ========================================================================= */
(function () {
  'use strict';
  const TELAS = { inicio: 'Início', jogos: 'Biblioteca', players: 'Jogos de Players', grupos: 'Grupos', marketplace: 'Marketplace', amigos: 'Amigos', mensagens: 'Mensagens' };
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = n => `<svg class="mn-i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const C = () => window.ArcadiaConta, eu = () => C() && C().usuario();
  let jogos = [], capa = () => '', toast = () => {}, tela = '', am = null, amErro = '', amCarregando = false, amQuando = 0, donoDe = '';

  /* ---------------- telas ---------------- */
  const doEndereco = () => { const m = /^#(\w+)/.exec(location.hash); return m && TELAS[m[1]] ? m[1] : null; };
  const rolagem = {};
  function mostrar(t, voltar) {
    if (t === tela && !voltar) { scrollTo({ top: 0 }); return; }
    if (tela) rolagem[tela] = scrollY;
    const busca = $('#busca'); if (tela === 'busca' && t !== 'busca' && busca.value) { busca.value = ''; busca.dispatchEvent(new Event('input')); }
    if (t !== 'busca' && buscando() && tela && tela !== t) document.body.classList.remove('mn-buscando');
    tela = t; document.body.dataset.tela = t;
    $$('[data-em]').forEach(s => s.classList.toggle('mn-fora', !s.dataset.em.split(' ').includes(t)));
    $$('[data-ir-tela]').forEach(a => { const on = a.dataset.irTela === t && !a.classList.contains('mn-todos'); a.classList.toggle('on', on); a.classList.toggle('perto', (a.dataset.tambem || '').split(' ').includes(t)); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (t !== 'busca') scrollTo({ top: voltar ? rolagem[t] || 0 : 0 });
    document.title = (t === 'inicio' || t === 'busca' ? '' : TELAS[t] + ' · ') + 'Arcádia IA' + (t === 'inicio' ? ' — Jogos criados por IA' : '');
    if (t === 'amigos') { desenharAmigos(); carregarAmizades(); if (perfis.lista === null && eu()) buscarPerfis(''); }
    if (t === 'grupos') window.ArcadiaGrupos && ArcadiaGrupos.mostrarLista();
    if (t === 'mensagens') window.ArcadiaMensagens && ArcadiaMensagens.abrir();
    if (t === 'inicio') carregarAmizades();
  }
  const enderecoDe = t => t === 'inicio' || t === 'busca' ? '' : '#' + t;
  function ir(t) {
    if (!TELAS[t]) return; fecharGaveta();
    const url = location.pathname + location.search + enderecoDe(t);
    // no máximo uma parada além do início: trocar de aba não empilha
    if (APP || sobra() || (history.state && history.state.tela)) history.replaceState({ tela: 1 }, '', url); else if (location.hash !== enderecoDe(t)) history.pushState({ tela: 1 }, '', url);
    mostrar(t);
  }
  /* o que abre por cima (menu, ficha do jogo, jogo): o voltar do celular fecha isso antes de sair do site.
     Quem fecha pelo X não chama history.back(): a parada fica marcada como "sobra", a próxima abertura usa ela, e o voltar pula.
     No app Android nada entra no histórico: quem cuida do voltar é window.arcadiaVoltar, e o app só fecha se o histórico
     estiver vazio (com paradas, o voltar ia e vinha entre o início e a última aba para sempre).
     Uma função de fechar que devolve false diz "daqui não fecha": aí o voltar sai do site. */
  const APP = /ArcadiaApp/.test(navigator.userAgent);
  const folhas = [], sobra = () => !!(history.state && history.state.sobra);
  const folha = {
    abriu(fechar) { if (folhas.includes(fechar)) return; try { if (APP) ; else if (sobra()) history.replaceState({ folha: 1 }, ''); else history.pushState({ folha: 1 }, ''); } catch (e) {} folhas.push(fechar); },
    fechou(fechar) { const i = folhas.lastIndexOf(fechar); if (i < 0) return; folhas.splice(i, 1); if (history.state && history.state.folha) history.replaceState(folhas.length ? { folha: 1 } : { sobra: 1 }, ''); },
  };
  let parada = 0;
  function peloEndereco(e) {
    if (e && e.type === 'popstate') {
      parada++;
      if (folhas.length) { if (folhas.pop()() === false) history.back(); return; }
      // parada repetida (sobra) ou outra aba: segue voltando até o início ou até sair do site
      const t = doEndereco() || (/^(#inicio)?$/.test(location.hash) ? 'inicio' : ''), st = history.state;
      if (t && st && tela !== 'busca' && (t === tela || (st.tela && t !== 'inicio' && tela !== 'inicio'))) { const n = parada; history.back(); setTimeout(() => { if (n === parada && t !== tela) mostrar(t, true); }, 250); return; }
    }
    const t = doEndereco(); if (t) mostrar(t, true); else if (!location.hash || location.hash === '#inicio') { if (tela !== 'busca') mostrar('inicio', true); } }

  /* ---------------- números nos ícones ---------------- */
  const pedidos = () => am ? (am.recebidos || []).length : pedidosDaPresenca;
  let pedidosDaPresenca = 0;
  function numeros() {
    const n = { amigos: eu() ? pedidos() : 0, mensagens: eu() && window.ArcadiaMensagens ? ArcadiaMensagens.naoLidas() : 0 };
    for (const k in n) $$(`[data-num="${k}"]`).forEach(x => { x.hidden = !n[k]; x.textContent = n[k] > 99 ? '99+' : n[k]; x.setAttribute('aria-label', k === 'amigos' ? n[k] + ' pedidos de amizade' : n[k] + ' mensagens novas'); });
    // as novidades contam sozinhas (novidades.js): a gaveta copia o número da barra
    const nv = $('.mn-lado .nv-num'); $$('[data-num="novidades"]').forEach(x => { x.hidden = !nv || nv.hidden; x.textContent = nv ? nv.textContent : ''; });
    const p = $('.mn-ponto'); if (p) p.hidden = !(n.amigos || n.mensagens);
  }
  function contaMudou() {
    const u = eu(), id = u ? String(u.id) : '';
    const s = $('.mn-saldo'); if (s) { s.hidden = !u; s.querySelector('b').textContent = u && u.dono ? 'Dono' : Number(u && u.arcatix || 0).toLocaleString('pt-BR'); }
    $$('.mn-eu').forEach(e => { e.innerHTML = u ? C().avatar(u, '') : ic('pessoa'); });
    $$('[data-eu] > span').forEach(e => { e.textContent = u ? 'Eu' : 'Entrar'; });
    document.body.classList.toggle('mn-com-conta', !!u);
    if (id !== donoDe) { donoDe = id; am = null; amErro = ''; amQuando = 0; perfis = { lista: null }; if (id) carregarAmizades(); }
    numeros(); desenharFaixa(); if (tela === 'amigos') { desenharAmigos(); if (id && perfis.lista === null) buscarPerfis(''); }
  }

  /* ---------------- gaveta (os três traços) ---------------- */
  function linha(icone, texto, atributos, num) { return `<button type="button" ${atributos}>${ic(icone)}<span>${texto}</span>${num ? `<b class="mn-num" data-num="${num}" hidden></b>` : ''}</button>`; }
  function desenharGaveta() {
    const u = eu(), criador = u && (u.dono || u.selo === 'criador'), M = window.ArcadiaModeracao, pro = u && C().temPlano && C().temPlano('pro');
    const app = document.documentElement.classList.contains('em-app');
    $('#mn-gaveta').innerHTML = `<div class="mn-painel" role="dialog" aria-modal="true" aria-label="Menu" tabindex="-1">
      <div class="mn-g-topo">${u ? `<button type="button" class="mn-g-eu" data-meu-perfil>${C().avatar(u, '')}<span><b>${esc(u.nome)}${C().selos(u.selos && u.selos.length ? u.selos : u.selo)}</b><small>Ver meu perfil</small></span></button>` : '<b class="mn-g-tit">Arcádia IA</b>'}<button type="button" class="mn-x" data-fechar-gaveta aria-label="Fechar o menu">${ic('x')}</button></div>
      ${u ? `<div class="mn-g-saldo">${ic('moeda')}<span><b>${u.dono ? 'Sem limite' : Number(u.arcatix || 0).toLocaleString('pt-BR')}</b> Arcatix</span><button type="button" class="btn small" data-arc-planos="loja">Ver planos</button></div>` : '<div class="mn-g-entrar"><button type="button" class="btn primary" data-entrar="entrar">Entrar</button><button type="button" class="btn" data-entrar="criar">Criar conta</button></div>'}
      <div class="mn-g-lista">
        ${linha('inicio', 'Início', 'data-ir-tela="inicio"')}${linha('jogos', 'Biblioteca', 'data-ir-tela="jogos"')}${linha('players', 'Jogos de Players', 'data-ir-tela="players"')}${linha('grupos', 'Grupos', 'data-ir-tela="grupos"')}${linha('market', 'Marketplace', 'data-ir-tela="marketplace"')}
        <hr>${linha('amigos', 'Amigos', 'data-ir-tela="amigos"', 'amigos')}${linha('mensagens', 'Mensagens', 'data-ir-tela="mensagens"', 'mensagens')}${linha('novidades', 'Novidades', 'data-novidades', 'novidades')}
        <hr><h2>Criar</h2>${linha('criar', 'Criar jogo no Studio', 'data-link="studio/index.html"')}${linha('boneco', 'Meu personagem', 'data-link="studio/index.html#personagem"')}${linha('moldura', 'Molduras de perfil', 'data-link="studio/molduras.html"')}${pro ? linha('pincel', 'Visual da Arcádia', 'data-visual') : ''}
        <hr><h2>Conta</h2>${u ? linha('ajustes', 'Minha conta', 'data-entrar="minha"') + linha('trocar', 'Trocar de conta', 'data-entrar="trocar"') : ''}${linha('planos', 'Planos e Arcatix', 'data-arc-planos="loja"')}${app ? '' : linha('baixar', 'Baixar o app', 'data-baixar')}${linha('ajuda', 'Termos de uso', 'data-link="termos.html"')}${linha('ajuda', 'Privacidade', 'data-link="privacidade.html"')}
        ${criador ? `<hr><h2>Dono</h2>${linha('coroa', 'Painel do dono', 'data-arc-planos="dono"')}${M ? linha('escudo', 'Moderação', 'data-moderacao') : ''}` : ''}
      </div></div>`;
    $$('#mn-gaveta [data-ir-tela]').forEach(a => a.classList.toggle('on', a.dataset.irTela === tela)); numeros();
  }
  let foco = null;
  const gavetaAberta = () => !$('#mn-gaveta').hidden;
  function abrirGaveta() { foco = document.activeElement; desenharGaveta(); $('#mn-gaveta').hidden = false; document.documentElement.classList.add('mn-travada'); $('.mn-abrir').setAttribute('aria-expanded', 'true'); $('.mn-painel').focus({ preventScroll: true }); folha.abriu(fecharGaveta); }
  function fecharGaveta() { if (!gavetaAberta()) return; $('#mn-gaveta').hidden = true; folha.fechou(fecharGaveta); document.documentElement.classList.remove('mn-travada'); $('.mn-abrir').setAttribute('aria-expanded', 'false'); if (foco && foco.isConnected) foco.focus({ preventScroll: true }); }

  /* ---------------- amigos: buscar ---------------- */
  async function carregarAmizades(forcar) {
    const c = C(); if (!eu() || !c.servidorLigado() || amCarregando || (!forcar && Date.now() - amQuando < 60000)) return;
    amCarregando = true; amErro = ''; amQuando = Date.now(); const de = donoDe; if (!am) { desenharFaixa(); if (tela === 'amigos') desenharAmigos(); }
    try { await c.apiRapida('listarAmizades', {}, j => { if (de === donoDe) chegou(j); }); }
    catch (e) { if (de === donoDe) { amErro = e.message; amQuando = 0; } }
    amCarregando = false; if (de !== donoDe) { carregarAmizades(true); return; }
    if (amErro) { desenharFaixa(); if (tela === 'amigos') desenharAmigos(); }
  }
  function chegou(j) {
    am = j; if (window.ArcadiaMensagens) ArcadiaMensagens.amizades(j); numeros(); desenharFaixa();
    if (tela === 'amigos') desenharAmigos();
  }
  const jogoDe = k => k.online && k.jogo ? jogos.find(j => j.nome === k.jogo) : null;
  const onde = k => k.online ? (k.jogo ? 'Jogando ' + k.jogo : 'Na Arcádia agora') : k.vistoEm ? C().tempoAtras(k.vistoEm) : 'Ainda não apareceu';
  // bilhete: quem está jogando aparece com a capa do jogo atrás e um botão para jogar o mesmo
  function bilhete(k) {
    const j = jogoDe(k);
    return `<div class="mn-bilhete${j ? ' com' : ''}">${j ? `<img src="${capa(j)}" alt="" loading="lazy">` : ''}<button type="button" class="mn-quem" data-ver-perfil="${esc(k.id)}">${C().avatar(k, '', true)}<span><b>${esc(k.nome)}${C().selos(k.selos && k.selos.length ? k.selos : k.selo)}</b><small>${esc(onde(k))}</small></span></button>${j ? `<button type="button" class="mn-jogar" data-jogar="${esc(j.id)}" aria-label="Jogar ${esc(j.nome)}">Jogar também</button>` : ''}</div>`;
  }
  const rosto = k => `<button type="button" class="mn-rosto" data-ver-perfil="${esc(k.id)}" title="${esc(k.nome)}">${C().avatar(k, '')}<b>${esc(k.nome)}</b><small>${esc(onde(k))}</small></button>`;

  /* ---------------- faixa na página inicial ---------------- */
  function desenharFaixa() {
    const f = $('#faixa-amigos'); if (!f) return;
    const cab = (extra, ver) => `<div class="mn-f-cab"><h2>Amigos</h2>${extra || ''}${ver ? `<a class="mn-todos" href="#amigos" data-ir-tela="amigos">${ver}</a>` : ''}</div>`;
    if (!C() || !C().servidorLigado()) { f.innerHTML = ''; return; }
    if (!eu()) { f.innerHTML = `<div class="mn-convite"><p><b>Seus amigos aparecem aqui.</b> Entre para ver quem está jogando agora e em qual jogo.</p><div><button type="button" class="btn small primary" data-entrar="entrar">Entrar</button><button type="button" class="btn small" data-entrar="criar">Criar conta</button></div></div>`; return; }
    if (!am) {
      f.innerHTML = amErro ? cab('', 'Abrir') + `<div class="mn-erro">Seus amigos não carregaram. ${esc(amErro)} <button type="button" class="mn-link" data-amz-tentar>Tentar de novo</button></div>`
        : cab('') + `<div class="mn-fila" aria-busy="true">${'<div class="mn-bilhete vaga"></div>'.repeat(4)}</div>`; return;
    }
    const l = am.amigos || [], on = l.filter(k => k.online).sort((a, b) => !!jogoDe(b) - !!jogoDe(a)), off = l.filter(k => !k.online), pend = (am.recebidos || []).length;
    const x = $('.mn-fila', f), rol = x ? x.scrollLeft : 0;
    if (!l.length) { f.innerHTML = cab('', pend ? 'Ver pedidos' : 'Procurar amigos') + `<div class="mn-convite"><p>${pend ? `<b>${pend === 1 ? esc(am.recebidos[0].nome) + ' quer ser seu amigo.' : pend + ' pessoas querem ser suas amigas.'}</b> Responda em Amigos.` : `<b>Você ainda não tem amigos aqui.</b> Mande seu código para um amigo ou ponha o dele em Amigos.`}</p><div>${pend ? '<button type="button" class="btn small primary" data-ir-tela="amigos">Ver pedidos</button>' : `<button type="button" class="btn small" data-copiar-codigo>Copiar código ${esc(am.meuCodigo)}</button><button type="button" class="btn small primary" data-ir-tela="amigos">Procurar</button>`}</div></div>`; return; }
    f.innerHTML = cab(`<span class="mn-on">${on.length ? on.length + ' on-line' : 'ninguém on-line agora'}</span>`, `Ver todos (${l.length})`) + `<div class="mn-fila"><button type="button" class="mn-rosto mn-mais" data-ir-tela="amigos"><i>${ic('criar')}${pend ? `<b class="mn-num">${pend}</b>` : ''}</i><b>${pend ? (pend === 1 ? '1 pedido' : pend + ' pedidos') : 'Adicionar'}</b></button>${on.slice(0, 20).map(bilhete).join('')}${off.slice(0, 20).map(rosto).join('')}</div>`;
    $('.mn-fila', f).scrollLeft = rol;
  }

  /* ---------------- tela Amigos ---------------- */
  let perfis = { lista: null }, pedidoN = 0, espera = 0, aviso = '';
  const botaoDe = k => { const r = relacao(k); return r === 'amigo' ? '<span class="mn-ja">Amigos</span>' : r === 'enviado' ? '<span class="mn-ja">Pedido enviado</span>' : r === 'recebido' ? amz('aceitar', k, 'Aceitar', 'primary') : amz('pedir', k, 'Adicionar', ''); };
  function relacao(k) { if (am) { if (am.amigos.some(x => x.id === k.id)) return 'amigo'; if (am.recebidos.some(x => x.id === k.id)) return 'recebido'; if (am.enviados.some(x => x.id === k.id)) return 'enviado'; return ''; } return k.relacao || ''; }
  const amz = (ac, k, txt, cls) => `<button type="button" class="btn small ${cls}" data-amz="${ac}" data-id="${esc(k.id)}" data-nome="${esc(k.nome)}" data-cod="${esc(k.codigo || '')}">${txt}</button>`;
  // de quem não é amigo não aparece quando entrou nem o que joga
  const desconhecido = (k, botoes) => pessoa({ ...k, online: false, vistoEm: 0 }, botoes, k.codigo ? 'Código ' + k.codigo : '');
  const pessoa = (k, botoes, sub, cls) => `<div class="mn-pessoa${cls ? ' ' + cls : ''}"><button type="button" class="mn-quem" data-ver-perfil="${esc(k.id)}">${C().avatar(k, '', k.online)}<span><b>${esc(k.nome)}${C().selos(k.selos && k.selos.length ? k.selos : k.selo)}</b>${sub === '' ? '' : `<small class="${k.online ? 'on' : ''}">${esc(sub || (!k.online && k.vistoEm ? 'Visto ' : '') + onde(k))}</small>`}</span></button>${botoes}</div>`;
  function desenharAmigos() {
    const t = $('#tela-amigos'); if (!t) return;
    if (!eu()) { t.innerHTML = `<div class="mn-cab"><h1>Amigos</h1></div><div class="mn-convite"><p><b>Entre para adicionar amigos.</b> Você vê quem está jogando, em qual jogo, e entra junto.</p><div><button type="button" class="btn primary" data-entrar="entrar">Entrar</button><button type="button" class="btn" data-entrar="criar">Criar conta</button></div></div>`; return; }
    if (!$('.mn-am', t)) t.innerHTML = `<div class="mn-cab"><h1>Amigos</h1><span class="mn-cod"></span></div><div class="mn-aviso" role="status" hidden></div><div class="mn-am"><div class="mn-am-meus"></div>
      <aside class="mn-am-achar"><h2>Adicionar amigos</h2><form class="search" data-achar><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input type="search" id="mn-q" maxlength="24" placeholder="Nome ou código" autocomplete="off" enterkeyhint="search" aria-label="Nome ou código do amigo"></form><div class="mn-achados"></div></aside></div>`;
    $('.mn-cod', t).innerHTML = am ? `Seu código: <b>${esc(am.meuCodigo)}</b> <button type="button" class="mn-link" data-copiar-codigo>Copiar</button>` : '';
    const av = $('.mn-aviso', t); av.hidden = !aviso; av.textContent = aviso;
    const m = $('.mn-am-meus', t);
    if (!am) m.innerHTML = amErro ? `<div class="mn-erro">Seus amigos não carregaram. ${esc(amErro)} <button type="button" class="mn-link" data-amz-tentar>Tentar de novo</button></div>` : '<div class="mn-vazio">Carregando seus amigos…</div>';
    else {
      const on = am.amigos.filter(k => k.online), off = am.amigos.filter(k => !k.online), mais = verTodos ? off : off.slice(0, 30);
      m.innerHTML = (am.recebidos.length ? `<section><h2>Querem ser seus amigos <span>${am.recebidos.length}</span></h2><div class="mn-lista">${am.recebidos.map(k => pessoa(k, amz('aceitar', k, 'Aceitar', 'primary') + amz('recusar', k, 'Recusar', ''), k.adulto ? 'Não é da sua idade. Aceite só se conhecer.' : k.em ? 'Pediu ' + C().tempoAtras(k.em) : '', 'pede')).join('')}</div></section>` : '')
        + (on.length ? `<section><h2>On-line agora <span>${on.length}</span></h2><div class="mn-bilhetes">${on.map(bilhete).join('')}</div></section>` : '')
        + (off.length ? `<section><h2>${on.length ? 'Off-line' : 'Seus amigos'} <span>${off.length}</span></h2><div class="mn-lista">${mais.map(k => pessoa(k, `<button type="button" class="mn-link fraco" data-amz="remover" data-id="${esc(k.id)}" data-nome="${esc(k.nome)}">Desfazer</button>`)).join('')}</div>${mais.length < off.length ? `<button type="button" class="btn small" data-amz-mais>Mostrar os outros ${off.length - mais.length}</button>` : ''}</section>` : '')
        + (!am.amigos.length ? `<div class="mn-vazio">${am.recebidos.length ? '' : 'Você ainda não tem amigos aqui. Procure pelo nome ou mande seu código.'}</div>` : '')
        + (am.enviados.length ? `<section><h2>Esperando resposta <span>${am.enviados.length}</span></h2><div class="mn-lista">${am.enviados.map(k => pessoa(k, `<button type="button" class="mn-link fraco" data-amz="cancelar" data-id="${esc(k.id)}" data-nome="${esc(k.nome)}">Cancelar</button>`, 'Pedido enviado')).join('')}</div></section>` : '');
    }
    desenharAchados();
  }
  let verTodos = false;
  function desenharAchados() {
    const a = $('.mn-achados'); if (!a) return; const p = perfis;
    a.innerHTML = p.erro ? `<div class="mn-erro">${esc(p.erro)} <button type="button" class="mn-link" data-achar-de-novo>Tentar de novo</button></div>` : !p.lista ? '<div class="mn-vazio">Carregando…</div>'
      : (p.q || !p.lista.length ? '' : '<h3>Gente da sua idade na Arcádia</h3>') + (p.lista.length ? `<div class="mn-lista">${p.lista.map(k => relacao(k) === 'amigo' ? pessoa(k, botaoDe(k)) : desconhecido(k, botaoDe(k))).join('')}</div>` : `<div class="mn-vazio">${p.q ? (p.soCodigo ? 'Ninguém com esse código. Peça para o seu amigo copiar o dele em Amigos.' : 'Ninguém com esse nome ou código.') : 'Peça o código do seu amigo e ponha aqui. O seu está no topo desta página.'}</div>`) + (p.proximo ? '<button type="button" class="btn small" data-achar-mais>Mostrar mais</button>' : '');
  }
  async function buscarPerfis(q, inicio = 0) {
    const n = ++pedidoN, c = C(); if (!inicio) { perfis = { lista: perfis.q === q ? perfis.lista : null, q }; desenharAchados(); }
    // o servidor antigo não separa por idade (a resposta vem sem "porIdade"): aí só vale o código exato, e ninguém é sugerido
    const usar = j => {
      if (n !== pedidoN) return;
      const cod = q.replace(/^#/, '').toUpperCase(), contas = j.porIdade || (eu() && eu().dono) ? j.contas : j.contas.filter(k => q && k.codigo === cod);
      perfis = { q, soCodigo: !j.porIdade, lista: inicio ? [...(perfis.lista || []), ...contas] : contas, proximo: q || !j.porIdade ? 0 : j.proximo }; desenharAchados();
    };
    try { if (q) usar(await c.api('buscarAmigos', { q })); else if (inicio) usar(await c.api('listarPerfis', { inicio })); else await c.apiRapida('listarPerfis', { inicio: 0 }, usar); }
    catch (e) { if (n === pedidoN) { if (inicio) toast(e.message); else { perfis = { q, erro: e.message }; desenharAchados(); } } }
  }
  const ACOES = { pedir: ['pedirAmizade', {}], aceitar: ['responderAmizade', { aceitar: true }], recusar: ['responderAmizade', { aceitar: false }], remover: ['removerAmizade', {}], cancelar: ['removerAmizade', {}] };
  async function agir(b) {
    const ac = b.dataset.amz, id = b.dataset.id, nome = b.dataset.nome; if (!ACOES[ac] || b.disabled) return;
    if (ac === 'remover' && !confirm(`Desfazer a amizade com ${nome}?`)) return;
    b.disabled = true; const txt = b.textContent; b.textContent = 'Aguarde…';
    try {
      const j = await C().api(ACOES[ac][0], { id, ...ACOES[ac][1], ...(ac === 'pedir' ? { codigo: b.dataset.cod } : {}) }), k = (am && [...am.recebidos, ...am.amigos, ...am.enviados].find(x => x.id === id)) || (perfis.lista || []).find(x => x.id === id);
      if (am && k) { // muda na tela já; a lista do servidor confirma depois
        const sem = l => l.filter(x => x.id !== id), a = { ...am, amigos: sem(am.amigos), recebidos: sem(am.recebidos), enviados: sem(am.enviados) }, n = { ...k, em: Date.now() };
        if (ac === 'aceitar' || (ac === 'pedir' && j.estado === 'aceita')) a.amigos = [n, ...a.amigos]; else if (ac === 'pedir') a.enviados = [n, ...a.enviados];
        chegou(a);
      }
      toast(ac === 'aceitar' || j.estado === 'aceita' ? `Agora você e ${nome} são amigos.` : ac === 'pedir' ? `Pedido enviado para ${nome}.` : ac === 'recusar' ? 'Pedido recusado.' : ac === 'cancelar' ? 'Pedido cancelado.' : 'Amizade desfeita.');
      carregarAmizades(true);
    } catch (e) { toast(e.message); if (b.isConnected) { b.textContent = txt; b.disabled = false; } if (/não existe mais|já são amigos|já enviado/.test(e.message)) carregarAmizades(true); }
  }
  async function copiarCodigo() { if (!am) return; const t = am.meuCodigo; try { await navigator.clipboard.writeText(t); toast('Código copiado. Mande para o seu amigo.'); } catch (e) { toast('Seu código: ' + t); } }

  /* ---------------- busca no celular: a lupa vira um campo no topo inteiro ---------------- */
  const buscando = () => document.body.classList.contains('mn-buscando');
  function fecharBusca() { document.body.classList.remove('mn-buscando'); $('#busca').blur(); }

  /* ---------------- cliques ---------------- */
  document.addEventListener('click', e => {
    const q = s => e.target.closest(s); let x;
    if (q('[data-lupa]')) { document.body.classList.add('mn-buscando'); $('#busca').focus(); return; }
    if (q('[data-lupa-fechar]')) { const b = $('#busca'); b.value = ''; b.dispatchEvent(new Event('input')); fecharBusca(); return; }
    if (q('header .logo') && !(e.ctrlKey || e.metaKey || e.shiftKey)) { e.preventDefault(); ir('inicio'); return; }
    if (q('[data-menu]')) { gavetaAberta() ? fecharGaveta() : abrirGaveta(); return; }
    if (e.target.id === 'mn-gaveta' || q('[data-fechar-gaveta]')) { fecharGaveta(); return; }
    if ((x = q('[data-ir-tela]'))) { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); ir(x.dataset.irTela); return; }
    if ((x = q('[data-amz]'))) { agir(x); return; }
    if ((x = q('[data-entrar]'))) { fecharGaveta(); C() && C().abrir(x.dataset.entrar); return; }
    if ((x = q('[data-link]'))) { location.href = x.dataset.link; return; }
    if (q('[data-eu]')) { if (eu()) window.ArcadiaPerfil ? ArcadiaPerfil.meu() : C().abrir('minha'); else C() && C().abrir('entrar'); return; }
    if (q('[data-meu-perfil]')) { fecharGaveta(); window.ArcadiaPerfil ? ArcadiaPerfil.meu() : C().abrir('minha'); return; }
    if (q('[data-visual]')) { fecharGaveta(); window.ArcadiaVisual && ArcadiaVisual.abrir(); return; }
    if (q('[data-moderacao]')) { fecharGaveta(); window.ArcadiaModeracao && ArcadiaModeracao.abrir(); return; }
    if (q('[data-baixar]')) { ir('inicio'); const a = $('#apps'); if (a) a.scrollIntoView({ block: 'center' }); return; }
    if (q('[data-copiar-codigo]')) { copiarCodigo(); return; }
    if (q('[data-amz-tentar]')) { carregarAmizades(true); return; }
    if (q('[data-amz-mais]')) { verTodos = true; desenharAmigos(); return; }
    if (q('[data-achar-mais]')) { q('[data-achar-mais]').disabled = true; buscarPerfis('', perfis.proximo); return; }
    if (q('[data-achar-de-novo]')) { buscarPerfis(perfis.q || ''); return; }
    if (gavetaAberta() && (q('[data-arc-planos]') || q('[data-novidades]'))) fecharGaveta();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && gavetaAberta()) { e.stopImmediatePropagation(); fecharGaveta(); } }, true);
  document.addEventListener('input', e => { if (e.target.id !== 'mn-q') return; clearTimeout(espera); const v = e.target.value.trim(); if (v.length === 1) return; espera = setTimeout(() => buscarPerfis(v), v ? 450 : 0); });
  document.addEventListener('submit', e => { if (!e.target.matches('[data-achar]')) return; e.preventDefault(); clearTimeout(espera); const v = $('#mn-q').value.trim(); if (v.length !== 1) buscarPerfis(v); });

  function iniciar(o) {
    jogos = o.jogos || []; capa = o.capa || capa; toast = o.toast || toast; donoDe = eu() ? String(eu().id) : '';
    if (window.ArcadiaMensagens) ArcadiaMensagens.iniciar({ aoMudar: numeros, aoNuvem: o.aoMudar });
    $('#busca').addEventListener('input', e => { const v = e.target.value.trim(); if (v && tela !== 'busca') mostrar('busca'); else if (!v && tela === 'busca') { const estava = buscando(); mostrar(doEndereco() || 'inicio'); if (estava) document.body.classList.add('mn-buscando'); } });
    $('#busca').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); }); // fecha o teclado e deixa ver os resultados
    try { const st = history.state; if (!st || st.folha) history.replaceState(st ? { sobra: 1 } : { base: 1 }, ''); } catch (e) {} // página recarregada com algo aberto
    addEventListener('popstate', peloEndereco); addEventListener('hashchange', peloEndereco);
    addEventListener('arcadia-conta', contaMudou);
    addEventListener('arcadia-presenca', e => { const n = Number(e.detail && e.detail.pedidos) || 0, antes = pedidos(); pedidosDaPresenca = n; if (n !== antes) carregarAmizades(true); numeros(); });
    // quem está on-line muda: atualiza de 5 em 5 min, só com a página à vista e sem jogo aberto
    setInterval(() => { if (!document.hidden && !$('#player').classList.contains('open') && (tela === 'inicio' || tela === 'amigos')) carregarAmizades(true); }, 300000);
    const antes = window.arcadiaVoltar; // botão voltar do Android
    window.arcadiaVoltar = () => { if (folhas.length) return folhas[folhas.length - 1]() !== false; if (antes && antes()) return true; if (buscando()) { $('[data-lupa-fechar]').click(); return true; } if (tela && tela !== 'inicio') { ir('inicio'); return true; } return false; };
    mostrar(doEndereco() || 'inicio'); contaMudou(); carregarAmizades();
  }
  window.ArcadiaMenu = { folha, iniciar, ir, endereco: () => enderecoDe(tela), tela: () => tela };
})();
