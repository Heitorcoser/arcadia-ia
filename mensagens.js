/* =========================================================================
   ARCÁDIA IA · Mensagens (o que aconteceu na conta da pessoa)
   - montar() junta o que o servidor já sabe (amizades, extrato de Arcatix, planos,
     jogos publicados, acessos) com os "avisos" que só o Code.gs novo guarda.
   - Servidor antigo (sem a ação "mensagens"): a lista sai dos pedidos que já existiam.
     Ficam de fora só os avisos que ninguém guardava (senha trocada, recado do dono...).
   - "Lida" = aconteceu antes da última vez que a pessoa abriu Mensagens. Fica no aparelho,
     por conta, e vai junto com as notas para a nuvem.
   ========================================================================= */
(function () {
  'use strict';
  const DIA = 864e5, GUARDA = 90 * DIA, RECENTE = 2 * DIA;
  const PLANO = { pro: 'Pro', promax: 'Pro Max', devpro: 'Developer Pro', devpromax: 'Developer Pro Max' };
  const diaDe = ms => new Date(ms - 3 * 3600000).toISOString().slice(0, 10); // dia em Brasília
  const curto = t => { t = String(t || ''); return t.length > 60 ? t.slice(0, 59) + '…' : t; };
  const aparelho = d => [d && d.navegador, d && d.sistema && 'no ' + d.sistema].filter(Boolean).join(' ') || 'aparelho desconhecido';

  const aoGrupo = (d, t = 'Abrir o grupo') => ['grupo:' + String(d.id || '').replace(/\W/g, ''), t];
  // avisos guardados pelo servidor novo: tipo → [grupo, ícone, título, texto, ação]
  const AVISOS = {
    'jogo-liberado': d => ['jogos', 'certo', `${curto(d.nome)} está no ar`, 'Passou na verificação e já aparece para todo mundo.', ['players', 'Ver jogos de players']],
    'jogo-bloqueado': d => ['jogos', 'alerta', `${curto(d.nome)} foi bloqueado`, `A verificação automática achou ${d.motivo || 'uma imagem imprópria'} numa imagem. Troque a imagem e publique de novo pelo Studio.`, ['studio', 'Abrir o Studio']],
    'jogo-oculto': d => ['jogos', 'alerta', `${curto(d.nome)} saiu do ar`, d.motivo === 'denuncias' ? 'O jogo recebeu denúncias e está escondido até o dono da Arcádia olhar. Nada foi apagado.' : 'O dono da Arcádia escondeu este jogo. Nada foi apagado.', ['conta', 'Ver minhas publicações']],
    'jogo-voltou': d => ['jogos', 'certo', `${curto(d.nome)} voltou ao ar`, 'O dono da Arcádia olhou e liberou.', ['players', 'Ver jogos de players']],
    'jogo-removido': d => ['jogos', 'alerta', `${curto(d.nome)} foi apagado`, 'O dono da Arcádia tirou este jogo de vez, por quebrar as regras.', ['termos', 'Ler as regras']],
    'jogo-curtidas': d => ['jogos', 'jogos', `${curto(d.nome)} chegou a ${Number(d.n) === 1 ? '1 curtida' : Number(d.n).toLocaleString('pt-BR') + ' curtidas'}`, Number(d.n) === 1 ? 'Alguém gostou do seu jogo.' : 'Tem gente gostando do que você fez.', ['players', 'Ver jogos de players']],
    'grupo-pedido': d => ['jogos', 'amigos', `${curto(d.quem)} quer entrar no grupo ${curto(d.nome)}`, 'Você decide quem entra.', aoGrupo(d, 'Ver pedidos')],
    'grupo-aceito': d => ['jogos', 'certo', `Você entrou no grupo ${curto(d.nome)}`, 'O dono aceitou seu pedido.', aoGrupo(d)],
    'grupo-equipe': d => ['jogos', 'certo', `Você é da equipe do ${curto(d.nome)}`, 'Agora você pode ligar seus jogos a esse grupo.', aoGrupo(d)],
    'grupo-imagem': d => ['jogos', 'certo', `${d.qual === 'foto' ? 'A foto nova' : 'O banner novo'} do ${curto(d.nome)} já aparece`, 'A imagem passou na verificação.', aoGrupo(d)],
    'grupo-barrada': d => ['jogos', 'alerta', `${d.qual === 'foto' ? 'A foto' : 'O banner'} do ${curto(d.nome)} foi ${d.qual === 'foto' ? 'barrada' : 'barrado'}`, `A verificação automática achou ${d.motivo || 'algo impróprio'}. Escolha outra imagem.`, aoGrupo(d)],
    'grupo-oculto': d => ['jogos', 'alerta', `O grupo ${curto(d.nome)} saiu do ar`, d.motivo === 'denuncias' ? 'Ele recebeu denúncias e está escondido até o dono da Arcádia olhar. Seus jogos continuam no ar.' : 'O dono da Arcádia escondeu este grupo. Seus jogos continuam no ar.', aoGrupo(d)],
    'grupo-voltou': d => ['jogos', 'certo', `O grupo ${curto(d.nome)} voltou ao ar`, 'O dono da Arcádia olhou e liberou.', aoGrupo(d)],
    'grupo-apagado': d => ['jogos', 'alerta', `O grupo ${curto(d.nome)} foi apagado`, 'O dono da Arcádia tirou este grupo, por quebrar as regras. Seus jogos continuam no ar.', ['termos', 'Ler as regras']],
    'jogo-suporte': d => ['jogos', 'mensagens', `Perguntaram sobre ${curto(d.nome)}`, 'Um jogador com Pro Max escreveu para você. A pergunta está no seu e-mail.', null],
    'perfil-liberado': () => ['conta', 'certo', 'Seu perfil novo já aparece', 'O banner ou a moldura passou na verificação.', ['perfil', 'Ver meu perfil']],
    'perfil-bloqueado': d => ['conta', 'alerta', 'Uma imagem do seu perfil foi bloqueada', `A verificação automática achou ${d.motivo || 'algo impróprio'}. Escolha outra.`, ['perfil', 'Abrir meu perfil']],
    'perfil-oculto': d => ['conta', 'alerta', 'Seu perfil está escondido', d.motivo === 'denuncias' ? 'Ele recebeu denúncias. Mude o que pode quebrar as regras: o dono da Arcádia vai olhar.' : 'O dono da Arcádia escondeu a personalização. Mude o que pode quebrar as regras.', ['perfil', 'Abrir meu perfil']],
    'perfil-voltou': () => ['conta', 'certo', 'Seu perfil voltou a aparecer', 'O dono da Arcádia olhou e liberou.', ['perfil', 'Ver meu perfil']],
    'perfil-apagado': () => ['conta', 'alerta', 'Seu perfil voltou ao padrão', 'O dono da Arcádia apagou a personalização, por quebrar as regras.', ['termos', 'Ler as regras']],
    'foto-removida': () => ['conta', 'alerta', 'Sua foto foi tirada', 'Ela não seguia as regras. Escolha outra em Minha conta.', ['conta', 'Abrir minha conta']],
    'selo-liberado': () => ['arcatix', 'certo', 'Seu selo próprio já aparece', 'A imagem passou na verificação.', ['perfil', 'Ver meu perfil']],
    'selo-bloqueado': () => ['arcatix', 'alerta', 'Seu selo próprio foi bloqueado', 'A verificação automática achou algo proibido na imagem. Escolha outra.', ['planos', 'Abrir Planos']],
    'verificado': d => ['conta', 'certo', 'Sua conta agora é verificada', d.nome ? `${curto(d.nome)} passou de 1.000 curtidas. O selo aparece ao lado do seu nome.` : 'O criador da Arcádia escolheu você. O selo aparece ao lado do seu nome.', ['perfil', 'Ver meu perfil']],
    'verificado-tirado': () => ['conta', 'alerta', 'Seu selo de verificado foi tirado', 'Dúvidas: escreva para o suporte.', null],
    'plano-sem-saldo': d => ['arcatix', 'alerta', `Faltam ${d.falta} Arcatix para renovar o ${PLANO[d.plano] || 'plano'}`, 'Ele vence em breve. Jogos seus com jogadores rendem Arcatix.', ['planos', 'Abrir Planos']],
    'senha-trocada': d => ['conta', 'chave', 'Sua senha foi trocada', `Foi pelo ${aparelho(d)}. Todas as outras sessões foram fechadas. Se não foi você, peça uma senha nova agora.`, ['conta', 'Abrir minha conta']],
    'duas-etapas': d => ['conta', 'ajuda', d.ligou ? 'Verificação em duas etapas ligada' : 'Verificação em duas etapas desligada', d.ligou ? 'Agora todo acesso pede também um código do seu e-mail.' : 'Agora só a senha é pedida para entrar. Se não foi você, troque sua senha.', ['conta', 'Abrir minha conta']],
    'conta-bloqueada': () => ['conta', 'alerta', 'Erraram sua senha 6 vezes', 'Bloqueamos novos acessos por 15 minutos. Sua senha continua a mesma.', ['conta', 'Ver acessos']],
    'chat-convite': d => ['amigos', 'amigos', `${curto(d.nome) || 'Alguém'} usou seu convite`, 'Diga se é mesmo a pessoa que você conhece. A conversa só abre depois disso.', ['confiaveis', 'Ver o pedido']],
    'chat-confiavel': d => ['amigos', 'certo', `Você e ${curto(d.nome) || 'essa pessoa'} são amigos confiáveis`, 'Agora vocês podem conversar no privado.', ['confiaveis', 'Abrir o chat']],
    'chat-responsavel': d => ['conta', d.texto ? 'certo' : 'ajuda', d.texto ? 'Seu responsável liberou o chat' : 'Seu responsável respondeu sobre o chat', d.texto ? 'Você já pode escrever livre.' : 'Por enquanto você continua com as frases prontas.', ['confiaveis', 'Abrir o chat']],
    'chat-pausado': d => ['conta', 'alerta', d.ate ? 'Seu chat está pausado' : 'Seu chat foi desligado', `${d.motivo === 'denúncias em análise' ? 'Recebemos denúncias e vamos olhar' : 'Uma mensagem sua quebrou as regras'}${d.ate ? '. A pausa vai até ' + new Date(Number(d.ate)).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Sao_Paulo' }) : ''}. Dá para pedir revisão no chat.`, ['chat', 'Abrir o chat']],
    'chat-voltou': () => ['conta', 'certo', 'Seu chat voltou', 'O dono da Arcádia olhou e liberou.', ['chat', 'Abrir o chat']],
    'chat-denuncia': d => ['conta', 'escudo', 'Olhamos sua denúncia do chat', d.punida ? 'A mensagem quebrava as regras e tomamos uma atitude. Obrigado por avisar.' : 'Não achamos quebra de regra. Se a pessoa incomodar, você pode bloquear.', null],
    'recado-dono': d => ['conta', 'coroa', curto(d.assunto) || 'Recado da Arcádia', String(d.texto || ''), null],
  };

  /* f = { eu, amizades, extrato, planos, conteudos, acessos, avisos, aqui }. O que faltar é só pulado. */
  function montar(f, agora = Date.now()) {
    const l = [], por = (id, grupo, icone, quando, titulo, texto, acao, mais) => { quando = Number(quando); if (quando > 0 && quando <= agora + 6e4 && (mais && mais.fixa || agora - quando < GUARDA)) l.push({ id, grupo, icone, quando, titulo, texto, acao: acao || null, ...mais }); };
    const am = f.amizades || {}, eu = f.eu || {};
    for (const k of am.recebidos || []) por('ped:' + k.id, 'amigos', 'amigos', k.em || agora, `${k.nome} quer ser seu amigo`, 'Aceite só quem você conhece.', null, { quem: k, pedido: true, fixa: true });
    for (const k of am.amigos || []) por('amg:' + k.id, 'amigos', 'amigos', k.em, `Você e ${k.nome} agora são amigos`, '', null, { quem: k });

    // Arcatix dos jogos: um por dia e por jogo, em vez de uma mensagem a cada hora jogada
    const ganhos = new Map(), raw = f.planosTodos;
    for (const x of f.extrato || []) {
      const v = Number(x.valor) || 0, id = 'ext:' + x.quando, saldo = `Saldo: ${Number(x.saldo || 0).toLocaleString('pt-BR')} Arcatix.`;
      if (x.tipo === 'jogo') { const k = diaDe(x.quando) + '|' + x.texto, g = ganhos.get(k) || { n: 0, quando: 0, texto: x.texto, saldo }; g.n += v; if (x.quando > g.quando) { g.quando = x.quando; g.saldo = saldo; } ganhos.set(k, g); }
      else if (x.tipo === 'compra') por(id, 'arcatix', 'planos', x.quando, `${x.texto} comprado`, `Saíram ${-v} Arcatix. ${saldo}`, ['planos', 'Abrir Planos']);
      else if (x.tipo === 'renovacao') por(id, 'arcatix', 'planos', x.quando, String(x.texto), `Saíram ${-v} Arcatix. ${saldo}`, ['planos', 'Abrir Planos']);
      else if (x.tipo === 'teste') {
        por(id, 'arcatix', 'planos', x.quando, `${String(x.texto).replace(/ \(.*/, '')} começou`, `Vale por ${(/\((\d+ dias)\)/.exec(x.texto) || [0, 'alguns dias'])[1]}.`, ['planos', 'Abrir Planos']);
        const m = /^Teste grátis do (.+) \((\d+) dias\)$/.exec(x.texto), p = m && Object.keys(PLANO).find(k => PLANO[k] === m[1]);
        if (p && !raw) { const fim = Number(x.quando) + m[2] * DIA; if (!(f.planos || {})[p] || Number(f.planos[p].ate) < agora) por('fim:' + p + ':' + diaDe(fim), 'arcatix', 'relogio', fim, `Seu teste do ${m[1]} acabou`, 'Para continuar, pegue o plano com Arcatix.', ['planos', 'Ver planos']); }
      }
      else if (x.tipo === 'presente') por(id, 'arcatix', v > 0 ? 'moeda' : 'planos', x.quando, v > 0 ? `Você ganhou ${v} Arcatix` : `Você ganhou o ${String(x.texto).replace(' de presente', '')}`, v > 0 ? `${x.texto}. ${saldo}` : 'Presente do dono da Arcádia.', v > 0 ? null : ['planos', 'Abrir Planos']);
      else if (x.tipo === 'tirado') por(id, 'arcatix', 'alerta', x.quando, v < 0 ? `Saíram ${-v} Arcatix da sua conta` : String(x.texto), v < 0 ? `${x.texto}. ${saldo}` : 'Dúvidas: escreva para o suporte.', ['planos', 'Abrir Planos']);
    }
    for (const [k, g] of ganhos) por('gan:' + k, 'arcatix', 'moeda', g.quando, `Você ganhou ${g.n} Arcatix`, `${g.texto}. ${g.saldo}`, null);
    for (const [p, x] of Object.entries(raw || f.planos || {})) {
      const ate = Number(x && x.ate); if (!PLANO[p] || !(ate > 0) || x.dono) continue;
      const nome = (x.teste ? 'Seu teste do ' : 'Seu ') + PLANO[p];
      if (ate <= agora) por('fim:' + p + ':' + diaDe(ate), 'arcatix', 'relogio', ate, `${nome} acabou`, 'Para continuar, pegue o plano com Arcatix.', ['planos', 'Ver planos']);
      else if (!x.renovar) por('vai:' + p + ':' + diaDe(ate), 'arcatix', 'relogio', ate - (x.teste ? 1 : 3) * DIA, `${nome} acaba ${diaDe(ate) === diaDe(agora) ? 'hoje' : diaDe(ate) === diaDe(agora + DIA) ? 'amanhã' : 'em ' + Math.ceil((ate - agora) / DIA) + ' dias'}`, 'Para não perder as vantagens, renove com Arcatix.', ['planos', 'Abrir Planos']);
    }

    const avisados = new Set();
    for (const a of f.avisos || []) { const m = AVISOS[a.tipo]; if (!m) continue; let r; try { r = m(a.dados || {}); } catch (e) { continue; } if (a.dados && a.dados.id) avisados.add(a.tipo + '|' + a.dados.id + '|' + (a.dados.versao || '')); por('av:' + a.id, r[0], r[1], a.quando, r[2], r[3], r[4], a.tipo === 'recado-dono' ? { recado: true } : null); }
    for (const c of f.conteudos || []) {
      const q = c.moderadoEm || c.atualizadoEm, nome = curto(c.nome), tem = t => avisados.has(t + '|' + c.id + '|' + c.atualizadoEm);
      if (c.estado === 'verificando') por('ver:' + c.id + ':' + c.atualizadoEm, 'jogos', 'relogio', c.atualizadoEm, `${nome} está em verificação`, 'É automático. Assim que passar, ele aparece para todo mundo.', null, { calada: true });
      else if (c.estado === 'bloqueado' && !tem('jogo-bloqueado')) por('blo:' + c.id + ':' + c.atualizadoEm, 'jogos', 'alerta', q, `${nome} foi bloqueado`, 'A verificação automática achou uma imagem imprópria. Troque a imagem e publique de novo pelo Studio.', ['studio', 'Abrir o Studio']);
      else if (c.estado === 'oculto' && !tem('jogo-oculto')) por('ocu:' + c.id + ':' + c.atualizadoEm, 'jogos', 'alerta', q, `${nome} saiu do ar`, 'O jogo está escondido até o dono da Arcádia olhar. Nada foi apagado.', ['conta', 'Ver minhas publicações']);
    }

    const aqui = f.aqui || {}, erradas = new Map();
    for (const a of f.acessos || []) {
      const d = a.dispositivo || {};
      if (a.resultado === 'sucesso') { if (a.metodo === 'cadastro') continue; por('ace:' + a.data, 'conta', 'chave', a.data, `Entraram na sua conta pelo ${aparelho(d)}`, 'Se não foi você, saia de todos os aparelhos e troque a senha.', ['conta', 'Ver acessos'], { calada: d.navegador === aqui.navegador && d.sistema === aqui.sistema }); }
      else { const k = diaDe(a.data), g = erradas.get(k) || { n: 0, quando: 0 }; g.n++; g.quando = Math.max(g.quando, a.data); erradas.set(k, g); }
    }
    for (const [k, g] of erradas) por('err:' + k, 'conta', 'alerta', g.quando, g.n === 1 ? 'Erraram a senha da sua conta' : `Erraram a senha da sua conta ${g.n} vezes`, 'Se foi você, tudo certo. Se não foi, ligue a verificação em duas etapas.', ['conta', 'Ver acessos'], { calada: g.n < 3 });
    if (eu.criadoEm) por('oi', 'conta', 'inicio', eu.criadoEm, `Sua conta está pronta, ${eu.nome || 'jogador'}`, 'O que acontecer com você na Arcádia chega aqui: pedidos de amizade, seus jogos, Arcatix e segurança da conta.', null, { fixa: true, calada: true });
    return l.sort((a, b) => b.quando - a.quando);
  }
  if (typeof document === 'undefined') { module.exports = { montar, AVISOS }; return; }

  /* =======================================================================
     Buscar no servidor
     ======================================================================= */
  const LS = 'arcadia.mensagens.v1', $ = s => document.querySelector(s), C = () => window.ArcadiaConta;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let vistos = {}; try { vistos = JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) {}
  const inicioDaVisita = Date.now();
  let f = {}, lista = [], filtro = 'tudo', marca = 0, erro = '', carregou = false, buscando = null, aoMudar = () => {}, aoNuvem = () => {}, ultimaBusca = 0, donoDe = '';
  const meuId = () => { const u = C() && C().usuario(); return u ? String(u.id) : ''; };
  const visto = () => Number(vistos[meuId()]) || inicioDaVisita - RECENTE;
  const ehNova = (m, base) => !m.calada && m.quando > base;
  const naoLidas = () => lista.filter(m => ehNova(m, visto())).length;
  function gravar() { try { localStorage.setItem(LS, JSON.stringify(vistos)); } catch (e) {} }
  function refazer() { lista = montar({ ...f, eu: C() && C().usuario(), aqui: C() && C().dispositivo ? C().dispositivo() : {} }); aoMudar(); if (aberta()) { desenhar(); marcar(); } }
  const aberta = () => document.body.dataset.tela === 'mensagens';
  const antigo = () => { try { return sessionStorage.getItem('arcadia.semMensagens') === '1'; } catch (e) { return false; } };

  async function buscar() {
    const c = C(); if (!c || !c.logado() || !c.servidorLigado()) return;
    if (buscando) return buscando;
    const de = meuId();
    const usar = p => { if (meuId() === de) { Object.assign(f, p); carregou = true; refazer(); } };
    buscando = (async () => {
      erro = ''; ultimaBusca = Date.now();
      if (!antigo()) {
        try { await c.apiRapida('mensagens', {}, j => usar({ avisos: j.avisos, extrato: j.extrato, planosTodos: j.planos, conteudos: j.conteudos, acessos: j.acessos })); return; }
        catch (e) { if (!/desconhecida/i.test(e.message)) { erro = e.message; return; } try { sessionStorage.setItem('arcadia.semMensagens', '1'); } catch (er) {} }
      }
      // servidor antigo: monta com o que já existe
      const r = await Promise.allSettled([
        c.apiRapida('minhaCarteira', {}, j => usar({ extrato: j.extrato, planos: j.planos })),
        c.apiRapida('meusConteudos', {}, j => usar({ conteudos: j.conteudos })),
        f.acessos ? null : c.api('eu').then(j => usar({ acessos: j.acessos }))]);
      const falhou = r.filter(x => x.status === 'rejected'); if (falhou.length) erro = falhou[0].reason.message;
    })().finally(() => { buscando = null; carregou = true; refazer(); });
    return buscando;
  }

  /* =======================================================================
     Tela
     ======================================================================= */
  const GRUPOS = [['tudo', 'Tudo'], ['amigos', 'Amigos'], ['jogos', 'Meus jogos'], ['arcatix', 'Arcatix e planos'], ['conta', 'Conta']];
  const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const nomeDia = d => d === diaDe(Date.now()) ? 'Hoje' : d === diaDe(Date.now() - DIA) ? 'Ontem' : +d.slice(8) + ' de ' + MES[+d.slice(5, 7) - 1] + (d.slice(0, 4) !== diaDe(Date.now()).slice(0, 4) ? ' de ' + d.slice(0, 4) : '');
  const hora = ms => new Date(ms).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });
  const ic = n => `<svg class="mn-i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  function item(m) {
    const nova = ehNova(m, marca), longo = m.recado && m.texto.length > 260;
    const cara = m.quem ? `<span class="ms-cara" data-ver-perfil="${esc(m.quem.id)}" title="Ver o perfil de ${esc(m.quem.nome)}">${C().avatar(m.quem, '')}</span>` : `<span class="ms-ico ${m.icone === 'alerta' ? 'ruim' : m.grupo}">${ic(m.icone)}</span>`;
    const botoes = m.pedido ? `<button type="button" class="btn small primary" data-amz="aceitar" data-id="${esc(m.quem.id)}" data-nome="${esc(m.quem.nome)}">Aceitar</button><button type="button" class="btn small" data-amz="recusar" data-id="${esc(m.quem.id)}" data-nome="${esc(m.quem.nome)}">Recusar</button>`
      : m.acao ? `<button type="button" class="mn-link" data-ms-ir="${m.acao[0]}">${esc(m.acao[1])}</button>` : '';
    return `<article class="ms-item${nova ? ' nova' : ''}" data-ms="${esc(m.id)}">${cara}<div class="ms-tx"><h3>${esc(m.titulo)}</h3>${m.texto ? `<p class="${longo ? 'curto' : ''}">${esc(m.texto).replace(/\n/g, '<br>')}</p>` : ''}${longo ? '<button type="button" class="mn-link" data-ms-tudo>Ler tudo</button>' : ''}${botoes ? `<div class="ms-pe">${botoes}</div>` : ''}</div><time>${nova ? '<i>Nova</i>' : ''}${hora(m.quando)}</time></article>`;
  }
  function desenhar() {
    const t = $('#tela-mensagens'); if (!t) return;
    const c = C(), logado = c && c.logado();
    if (!logado) { t.innerHTML = `<div class="mn-cab"><h1>Mensagens</h1></div><div class="mn-convite"><p><b>Entre para ver suas mensagens.</b> Pedidos de amizade, seus jogos, Arcatix e segurança da conta chegam aqui.</p><div><button type="button" class="btn primary" data-entrar="entrar">Entrar</button><button type="button" class="btn" data-entrar="criar">Criar conta</button></div></div>`; return; }
    const l = lista.filter(m => filtro === 'tudo' || m.grupo === filtro), dias = [];
    for (const m of l) { const d = diaDe(m.quando), u = dias[dias.length - 1]; if (u && u[0] === d) u[1].push(m); else dias.push([d, [m]]); }
    const vazio = !carregou ? '<div class="mn-vazio">Carregando…</div>' : `<div class="mn-vazio">${filtro === 'tudo' ? 'Nada por aqui ainda.' : 'Nada deste tipo por aqui.'}</div>`;
    t.innerHTML = `<div class="mn-cab"><h1>Mensagens</h1><div class="filters">${GRUPOS.map(([v, n]) => { const q = v === 'tudo' ? 0 : lista.filter(m => m.grupo === v && ehNova(m, marca)).length; return `<button type="button" class="filter${v === filtro ? ' active' : ''}" aria-pressed="${v === filtro}" data-ms-filtro="${v}">${n}${q ? ` <b>${q}</b>` : ''}</button>`; }).join('')}</div></div>
      ${erro ? `<div class="mn-erro">${lista.length > 1 ? 'Não deu para buscar o que é novo.' : 'As mensagens não carregaram.'} ${esc(erro)} <button type="button" class="mn-link" data-ms-tentar>Tentar de novo</button></div>` : ''}
      ${l.length ? dias.map(([d, ms]) => `<section class="ms-dia"><h2>${nomeDia(d)}</h2><div>${ms.map(item).join('')}</div></section>`).join('') : vazio}`;
  }
  // abriu a tela: marca tudo como lido, mas o "Nova" continua à vista nesta visita
  function abrir() {
    marca = visto(); if (Date.now() - ultimaBusca > 30000) buscar();
    desenhar(); marcar();
  }
  function marcar() {
    const id = meuId(); if (!id) return;
    const mudou = naoLidas() > 0; vistos[id] = Math.max(Date.now(), ...lista.map(m => m.quando)); gravar(); aoMudar(); if (mudou) aoNuvem();
  }
  function ir(onde) {
    const M = window.ArcadiaMenu, c = C();
    if (onde === 'studio') location.href = 'studio/index.html';
    else if (onde === 'termos') location.href = 'termos.html';
    else if (onde === 'planos') c.planos('loja');
    else if (onde === 'conta') c.abrir('minha');
    else if (onde === 'chat' || onde === 'confiaveis') window.ArcadiaChat && ArcadiaChat.abrir(onde === 'chat' ? 'sala' : 'amigos');
    else if (onde === 'perfil') window.ArcadiaPerfil && ArcadiaPerfil.meu();
    else if (/^grupo:g/.test(onde)) window.ArcadiaGrupos && ArcadiaGrupos.abrir(onde.slice(6));
    else if (M) M.ir(onde);
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-ms-filtro]'); if (a) { filtro = a.dataset.msFiltro; desenhar(); return; }
    const b = e.target.closest('[data-ms-ir]'); if (b) { ir(b.dataset.msIr); return; }
    if (e.target.closest('[data-ms-tentar]')) { erro = ''; carregou = lista.length > 1; desenhar(); buscar(); return; }
    const t = e.target.closest('[data-ms-tudo]'); if (t) { t.previousElementSibling.classList.remove('curto'); t.remove(); }
  });

  window.ArcadiaMensagens = {
    iniciar(o) {
      aoMudar = o.aoMudar || aoMudar; aoNuvem = o.aoNuvem || aoNuvem; donoDe = meuId();
      addEventListener('arcadia-eu', e => { f.acessos = e.detail.acessos; refazer(); });
      addEventListener('arcadia-conta', () => { const id = meuId(); if (id !== donoDe) { donoDe = id; f = {}; lista = []; carregou = false; erro = ''; ultimaBusca = 0; if (id) buscar(); } refazer(); if (aberta()) desenhar(); });
      // o "estou on-line" (2 em 2 min) diz quando chegou o último aviso: só então busca de novo
      addEventListener('arcadia-presenca', e => { const a = Number(e.detail && e.detail.aviso) || 0; if (a > ultimaBusca) buscar(); });
      refazer(); setTimeout(buscar, 2500); // depois do que a página inicial precisa primeiro
    },
    abrir, naoLidas, amizades: a => { f.amizades = a; refazer(); },
    vistas: () => { const id = meuId(); return id && vistos[id] ? { [id]: vistos[id] } : undefined; },
    juntar: r => { if (!r || typeof r !== 'object') return; for (const k in r) if (/^[\w-]{1,40}$/.test(k) && Number(r[k]) > (Number(vistos[k]) || 0) && Number(r[k]) <= Date.now() + 6e4) vistos[k] = Number(r[k]); gravar(); aoMudar(); }
  };
})();
