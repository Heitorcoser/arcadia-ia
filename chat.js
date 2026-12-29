/* =========================================================================
   ARCÁDIA IA · chat por idade e amizades confiáveis (o servidor é que manda nas regras: Code.gs, "chat por idade")
   - Sala: cada jogo tem uma, e fora de jogo existe a sala geral. Só aparece gente da mesma faixa de idade.
   - Confiáveis: conversa privada com quem entrou pelo seu link ou QR code.
   - Fala com os jogos do Studio: jogar.html repassa as mensagens da sala para dentro do jogo (balão e chat na tela).
   Uso: ArcadiaChat.abrir('sala' | 'amigos' | 'conversa', idDoAmigo) · qualquer botão com data-arc-chat="sala" também abre.
   ========================================================================= */
(function () {
  'use strict';
  if (window.ArcadiaChat) return;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const C = () => window.ArcadiaConta, logado = () => !!(C() && C().logado()), meuId = () => String(((C() && C().usuario()) || {}).id || '');
  const ler = (k, p) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? p : v; } catch (e) { return p; } };
  const gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const FAIXAS = { ate12: 'até 12 anos', '13a17': 'de 13 a 17 anos', '18mais': 'com 18 anos ou mais' };
  const FOTO = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;

  let ligado = null;            // null: não sei · false: servidor antigo, sem chat · true
  let aberto = false, tela = 'sala', com = '', sala = 'geral', nomeSala = '', quadro = null, emJogo = false;
  let eu = null, inicio = null, privado = {}, ultimaNova = 0, relogio = 0, geracao = 0, buscando = false;
  const conversas = {};         // chave → { m: [], n, escondidas, primeira }
  const vistos = () => ler('arcadia.chat.vistos.' + meuId(), {});
  const chave = () => tela === 'conversa' ? 'p:' + com : 's:' + sala;
  const conversa = k => conversas[k] || (conversas[k] = { m: [], n: 0, escondidas: 0, primeira: true });

  const css = document.createElement('style');
  css.textContent = `
.ch-abre{position:relative;height:40px;min-width:40px;padding:0 12px;border-radius:10px;border:1px solid var(--line2,#33334a);background:var(--surface,#13131b);color:var(--text,#ececf3);font:600 13.5px Inter,system-ui,sans-serif;cursor:pointer;display:inline-flex;align-items:center;gap:7px;white-space:nowrap}
.ch-abre:hover{border-color:var(--accent,#8b5cf6)} .ch-abre[hidden]{display:none}
.ch-abre i,.ch-ab i{font-style:normal;background:#ef4444;color:#fff;border-radius:9px;min-width:18px;height:18px;padding:0 5px;font:700 11px/18px system-ui;text-align:center} .ch-abre i:empty,.ch-ab i:empty{display:none}
.player-bar .ch-abre{height:32px;margin-right:6px}
.ch{position:fixed;right:0;top:0;bottom:0;width:min(360px,100vw);z-index:140;display:none;flex-direction:column;background:var(--surface,#13131b);color:var(--text,#ececf3);border-left:1px solid var(--line,#262634);font:14px/1.45 Inter,system-ui,sans-serif;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)}
.ch.on{display:flex} .ch *{box-sizing:border-box}
.ch-topo{display:flex;align-items:center;gap:6px;padding:10px 10px 0} .ch-ab{flex:1;height:38px;border:0;border-bottom:2px solid transparent;background:none;color:var(--muted,#9696ab);font:600 14px Inter,system-ui,sans-serif;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px}
.ch-ab.on{color:inherit;border-color:var(--accent,#8b5cf6)} .ch-fecha{width:36px;height:36px;border-radius:9px;border:0;background:none;color:inherit;font-size:17px;cursor:pointer}
.ch-info{padding:8px 14px;border-bottom:1px solid var(--line,#262634);font-size:12.5px;color:var(--muted,#9696ab);display:flex;gap:8px;align-items:center} .ch-info b{color:var(--text,#ececf3);font-size:14px}
.ch-lista{flex:1;overflow-y:auto;padding:10px 14px;display:flex;flex-direction:column;gap:9px;overscroll-behavior:contain}
.ch-m{display:flex;gap:8px;align-items:flex-start;border:0;background:none;color:inherit;text-align:left;font:inherit;padding:0;width:100%;cursor:pointer} .ch-m.eu{cursor:default}
.ch-m b{display:block;font-size:12.5px;color:#c4b5fd} .ch-m.eu b{color:#fde68a} .ch-m span.t{overflow-wrap:anywhere}
.ch-f{flex:none;width:30px;height:30px;border-radius:9px;display:grid;place-items:center;background:linear-gradient(135deg,#8b5cf6,#22d3ee);color:#fff;font-weight:700;font-size:14px;background-size:cover;background-position:center} .ch-f.g{width:42px;height:42px;border-radius:12px;font-size:19px}
.ch-aviso{font-size:12.5px;color:var(--muted,#9696ab);background:var(--surface2,#1a1a25);border-radius:10px;padding:9px 11px} .ch-aviso.ruim{color:#fca5a5}
.ch-pe{border-top:1px solid var(--line,#262634);padding:10px} .ch-pe form{display:flex;gap:7px}
.ch input[type=text],.ch input[type=email],.ch textarea{flex:1;min-width:0;width:100%;height:42px;border-radius:10px;border:1px solid var(--line2,#33334a);background:var(--bg,#0a0a0f);color:inherit;padding:0 12px;font:16px Inter,system-ui,sans-serif;outline:none} .ch textarea{height:70px;padding:9px 12px} .ch input:focus,.ch textarea:focus{border-color:var(--accent,#8b5cf6)}
.ch-b{min-height:40px;padding:7px 13px;border-radius:10px;border:1px solid var(--line2,#33334a);background:var(--surface2,#1a1a25);color:inherit;font:600 13.5px Inter,system-ui,sans-serif;cursor:pointer} .ch-b.p{background:var(--accent,#8b5cf6);border-color:transparent;color:#fff} .ch-b.r{color:#fca5a5} .ch-b:disabled{opacity:.55}
.ch-frases{display:flex;gap:6px;flex-wrap:wrap;max-height:134px;overflow-y:auto} .ch-frases[hidden]{display:none} .ch-frases button{border:1px solid var(--line2,#33334a);background:var(--surface2,#1a1a25);color:inherit;border-radius:9px;padding:8px 11px;font:500 13.5px Inter,system-ui,sans-serif;cursor:pointer}
.ch-erro{color:#fca5a5;font-size:12.5px;min-height:0} .ch-erro:not(:empty){padding:0 2px 8px} .ch-erro.ok{color:#86efac}
.ch-bloco{border-bottom:1px solid var(--line,#262634);padding:12px 0;display:flex;flex-direction:column;gap:9px} .ch-bloco:last-child{border:0} .ch-bloco h4{margin:0;font-size:14px}
.ch-am{display:flex;gap:10px;align-items:center;border:0;background:none;color:inherit;font:inherit;text-align:left;width:100%;padding:3px 0;cursor:pointer} .ch-am .tx{flex:1;min-width:0} .ch-am b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap} .ch-am small{color:var(--muted,#9696ab)} .ch-am em{width:9px;height:9px;border-radius:50%;background:#ef4444}
.ch-lin{display:flex;gap:7px;flex-wrap:wrap} .ch-qr{background:#fff;border-radius:12px;padding:12px;width:210px;align-self:center} .ch-qr svg{display:block;width:100%;height:auto}
.ch-fundo{position:fixed;inset:0;z-index:160;background:rgba(3,3,6,.75);display:flex;align-items:center;justify-content:center;padding:16px} .ch-cx{width:min(430px,100%);max-height:88vh;overflow:auto;background:var(--surface,#13131b);color:var(--text,#ececf3);border:1px solid var(--line2,#33334a);border-radius:16px;padding:20px;font:14px/1.5 Inter,system-ui,sans-serif;display:flex;flex-direction:column;gap:11px} .ch-cx *{box-sizing:border-box} .ch-cx.ch input[type=email],.ch-cx.ch textarea{flex:none} .ch-cx h3{margin:0;font-size:18px} .ch-cx p{margin:0}
.ch-op{display:flex;gap:9px;align-items:center;cursor:pointer;padding:7px 0} .ch-op input{width:18px;height:18px;accent-color:#8b5cf6;flex:none}
.ch-tr{border-left:3px solid var(--line2,#33334a);padding-left:10px;display:flex;flex-direction:column;gap:3px;font-size:13px} .ch-tr .aq{background:rgba(239,68,68,.16);border-radius:6px;padding:2px 6px}
@media (min-width:1000px){.ch-lado .player{right:360px}}
@media (max-width:640px){.ch{top:auto;left:0;width:100%;height:min(62vh,560px);border-left:0;border-top:1px solid var(--line2,#33334a);border-radius:16px 16px 0 0;padding-top:0} .ch.cheio{height:88vh} .top .ch-abre span,.player-bar .ch-abre span{display:none} .player-bar .btn.small{padding:0 8px;font-size:12px;line-height:1.15} .player-bar .ch-abre{min-width:34px;padding:0 8px;margin-right:4px}}
@media (max-height:480px) and (min-width:641px){.ch-frases{max-height:88px}}`;

  function fotoHtml(u, g) {
    const f = String(u.foto || ''), p = f.split('|'), k = 'ch-f' + (g ? ' g' : '');
    if (FOTO.test(f)) return `<span class="${k}" style="background-image:url(${f})"></span>`;
    if (p.length === 2 && /^#[0-9a-fA-F]{6}$/.test(p[1])) return `<span class="${k}" style="background:${p[1]}">${esc(p[0])}</span>`;
    return `<span class="${k}">${esc(String(u.nome || '?')[0].toUpperCase())}</span>`;
  }

  /* ---------------- montagem ---------------- */
  let painel = null, bTopo = null, bJogo = null;
  function montar() {
    document.head.appendChild(css);
    painel = document.createElement('aside'); painel.className = 'ch'; painel.setAttribute('aria-label', 'Chat'); document.body.appendChild(painel);
    painel.addEventListener('click', clique); painel.addEventListener('submit', ev => { ev.preventDefault(); enviarForm(ev.target); });
    painel.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') fechar(); });
    const novo = () => { const b = document.createElement('button'); b.type = 'button'; b.className = 'ch-abre'; b.title = 'Chat'; b.innerHTML = '💬<span>Chat</span><i></i>'; b.hidden = true; b.onclick = () => aberto ? fechar() : abrir(); return b; };
    const topo = $('header .top') || $('#conta-lugar'), conta = $('#ct-btn');
    if (topo && !$('[data-arc-chat]')) { bTopo = novo(); topo.insertBefore(bTopo, conta && conta.parentNode === topo ? conta : null); }
    const barra = $('#player .player-bar .sp') || $('#barra a');
    if (barra) { bJogo = novo(); if (barra.id === 'barra' || barra.tagName === 'A') barra.parentNode.insertBefore(bJogo, barra); else barra.insertBefore(bJogo, barra.firstChild); }
    const player = $('#player'); if (player && $('#frame', player)) { const ver = () => { const f = $('#frame', player); if (f) jogoDoFrame(f); }; new MutationObserver(ver).observe(player, { childList: true }); ver(); } // cada jogo abre num quadro novo
    addEventListener('message', doJogo);
    addEventListener('arcadia-conta', () => { zerar(); testar(); });
    addEventListener('arcadia-presenca', e => { if (e.detail && e.detail.chatPrivado) { privado = e.detail.chatPrivado; bolinhas(); } });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) agendar(0); });
    document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-arc-chat]'); if (b) { ev.preventDefault(); abrir(b.dataset.arcChat); } });
    addEventListener('hashchange', verConvite);
    testar().then(verConvite);
  }
  function zerar() { geracao++; eu = null; inicio = null; convite = null; privado = {}; for (const k in conversas) delete conversas[k]; if (tela === 'conversa') tela = 'amigos'; if (aberto) desenhar(); }
  // o servidor já tem o chat? (o site pode ir ao ar antes do Code.gs novo)
  async function testar() {
    try { const j = await C().api('chatLer', { sala: 'geral', desde: Date.now() }); ligado = true; receberEstado(j); }
    catch (e) { if (/Ação desconhecida/.test(e.message)) ligado = false; else if (e.sessao === false || !logado()) ligado = true; else if (ligado == null) setTimeout(testar, 60000); }
    [bTopo, bJogo].forEach(b => { if (b) b.hidden = !ligado; });
    paraOJogo({ tipo: 'estado', chat: ligado }); bolinhas(); agendar(0);
  }

  /* ---------------- sala do jogo aberto ---------------- */
  function jogoDoFrame(f) {
    const src = f.getAttribute('src') || '', nuvem = /[?&]nuvem=([\w-]+)/.exec(src); let s = 'geral', n = '';
    emJogo = !!src && src !== 'about:blank';
    if (nuvem) s = 'c:' + nuvem[1];
    else if (emJogo && typeof JOGOS !== 'undefined') { const j = JOGOS.find(x => src.split('?')[0] === x.caminho); if (j) s = 'o:' + j.id; }
    if (emJogo) n = (($('#player-nome') || {}).textContent || '').replace(/ · (v[\d.]+|por .*)$/, '');
    trocarSala(s, n, f);
  }
  function trocarSala(s, nome, f) {
    quadro = f || quadro; nomeSala = nome || ''; if (s === sala) return;
    sala = s; ultimaNova = Date.now(); if (tela === 'sala' && aberto) desenhar(); agendar(0);
  }
  function paraOJogo(d) { try { if (quadro && quadro.contentWindow && sala.startsWith('c:')) quadro.contentWindow.postMessage({ fonte: 'arcadia-chat', ...d }, location.origin); } catch (e) {} }
  function doJogo(e) {
    const d = e.data; if (!d || d.fonte !== 'arcadia-chat' || !quadro || e.source !== quadro.contentWindow || e.origin !== location.origin) return;
    if (d.tipo === 'abrir') abrir('sala'); else if (d.tipo === 'pronto') paraOJogo({ tipo: 'estado', chat: ligado });
  }

  /* ---------------- busca de mensagens ---------------- */
  function agendar(ms) { clearTimeout(relogio); relogio = setTimeout(buscar, ms); }
  function ritmo() { // painel aberto: 4 s; jogando com ele fechado: 9 s; parado há 3 min: mais devagar (o servidor é pequeno)
    const parado = Date.now() - ultimaNova > 180000;
    if (aberto && (tela === 'sala' || tela === 'conversa')) return parado ? 12000 : 4000;
    if (emJogo && sala !== 'geral') return parado ? 25000 : 9000;
    return 0;
  }
  async function buscar() {
    const de = ritmo(); if (!ligado || !logado() || document.hidden || !de || buscando || (eu && !eu.faixa)) return;
    const k = aberto ? chave() : 's:' + sala, cv = conversa(k), g = geracao; buscando = true; let espera = de;
    try {
      const j = await C().api('chatLer', k[0] === 'p' ? { com: k.slice(2), desde: cv.n } : { sala: k.slice(2), desde: cv.n });
      if (g !== geracao) return;
      receberEstado(j); juntar(k, j);
    } catch (e) {
      if (/não tem sala/.test(e.message) && k === 's:' + sala) { sala = 'geral'; nomeSala = ''; if (aberto) desenhar(); }
      else if (e.message && /não podem conversar/.test(e.message) && tela === 'conversa') { tela = 'amigos'; inicio = null; if (aberto) desenhar(); }
      else espera = Math.max(de, 15000);
    } finally { buscando = false; if (g === geracao) { const r = ritmo(); if (r) agendar(k !== (aberto ? chave() : 's:' + sala) ? 0 : espera); } else agendar(0); }
  }
  function receberEstado(j) {
    const antes = JSON.stringify(eu); eu = j.eu; privado = j.privado || {};
    if (aberto && antes !== JSON.stringify(eu)) desenhar(); bolinhas();
  }
  function juntar(k, j) {
    const cv = conversa(k), novas = (j.m || []).filter(m => !cv.m.some(x => x.n === m.n)); cv.escondidas = j.escondidas || (novas.length ? 0 : cv.escondidas);
    if (novas.length) {
      ultimaNova = Date.now(); cv.m = cv.m.concat(novas).sort((a, b) => a.n - b.n).slice(-120); cv.n = Math.max(cv.n, cv.m[cv.m.length - 1].n);
      if (k === 's:' + sala && !cv.primeira) novas.forEach(m => paraOJogo({ tipo: 'msg', nome: m.nome, eu: m.eu, txt: m.x }));
    }
    const redesenha = cv.primeira || novas.length || j.escondidas; cv.primeira = false;
    if (aberto && k === chave()) { if (redesenha) lista(); marcarVisto(k); } bolinhas();
  }
  function marcarVisto(k) { const cv = conversas[k], n = Math.max(cv ? cv.n : 0, k[0] === 'p' ? privado[k.slice(2)] || 0 : 0); if (!n) return; const v = vistos(); if (v[k] >= n) return; v[k] = n; gravar('arcadia.chat.vistos.' + meuId(), v); }
  function novasPriv() { const v = vistos(); return Object.keys(privado).filter(id => privado[id] > (v['p:' + id] || 0)); }
  function bolinhas() {
    const p = novasPriv().length, cv = conversas['s:' + sala], v = vistos(), s = cv && !cv.primeira && emJogo ? cv.m.filter(m => !m.eu && m.n > (v['s:' + sala] || 0)).length : 0, t = p + (inicio ? inicio.confirmar.length : 0);
    [bTopo, bJogo].forEach(b => { if (b) $('i', b).textContent = (b === bJogo ? s + t : t) || ''; });
    const a = painel && $('[data-aba=amigos] i', painel); if (a) a.textContent = t || '';
  }

  /* ---------------- telas ---------------- */
  function abrir(t, id) {
    if (!logado()) { if (C()) C().abrir('entrar'); return; }
    if (t === 'conversa' && id) { tela = 'conversa'; com = String(id); } else if (t === 'sala' || t === 'amigos') tela = t;
    aberto = true; ultimaNova = Date.now(); painel.classList.add('on'); document.body.classList.add('ch-lado'); if (window.ArcadiaMenu) ArcadiaMenu.folha.abriu(fechar); desenhar(); agendar(0);
    if (!inicio) carregarInicio();
    const i = $('.ch-pe input', painel); if (i && matchMedia('(pointer: fine)').matches) i.focus();
  }
  function fechar() { aberto = false; painel.classList.remove('on'); document.body.classList.remove('ch-lado'); if (window.ArcadiaMenu) ArcadiaMenu.folha.fechou(fechar); bolinhas(); if (emJogo && quadro) try { quadro.focus(); } catch (e) {} agendar(ritmo() || 1e6); }
  async function carregarInicio() {
    const g = geracao;
    try { const j = await C().api('chatInicio'); if (g !== geracao) return; inicio = j; eu = j.eu; privado = j.privado || {}; if (aberto) desenhar(); bolinhas(); }
    catch (e) { if (aberto && g === geracao) erroTela(e.message); }
  }
  const abas = () => `<div class="ch-topo"><button class="ch-ab ${tela === 'sala' ? 'on' : ''}" data-aba="sala">Sala</button><button class="ch-ab ${tela !== 'sala' ? 'on' : ''}" data-aba="amigos">Confiáveis <i></i></button><button class="ch-fecha" data-fechar aria-label="Fechar o chat">✕</button></div>`;
  function erroTela(t, bom) { const e = $('.ch-erro', painel); if (e) { e.textContent = t || ''; e.classList.toggle('ok', !!bom); } }
  function desenhar() {
    const rasc = ($('.ch-pe input', painel) || {}).value || '', foco = document.activeElement && painel.contains(document.activeElement) && document.activeElement.name === 'texto';
    painel.classList.toggle('cheio', tela === 'amigos');
    if (!eu) { painel.innerHTML = abas() + '<div class="ch-lista"><div class="ch-aviso">Carregando…</div><div class="ch-erro"></div></div>'; return; }
    if (!eu.faixa) { painel.innerHTML = abas() + '<div class="ch-lista"><div class="ch-aviso">Para usar o chat, a Arcádia precisa da sua data de nascimento. Recarregue a página: ela pede a data ao entrar.</div></div>'; return; }
    if (!ler('arcadia.chat.regras.' + meuId(), 0)) {
      painel.innerHTML = abas() + `<div class="ch-lista"><h4 style="margin:4px 0">Antes de conversar</h4><div>Você só vê gente que disse ter ${eu.faixa === 'ate12' ? 'até 12 anos' : eu.faixa === '13a17' ? 'de 13 a 17 anos' : '18 anos ou mais'}. A Arcádia não confere documento, então desconfie de quem pergunta demais.</div>
        <div><b>Não conte</b> seu nome completo, escola, endereço, telefone nem senha. Não mande foto e não marque encontro.</div><div>Toque numa mensagem para <b>denunciar</b> ou <b>bloquear</b>. A equipe da Arcádia lê o trecho denunciado, também nas conversas privadas.</div>${eu.faixa !== '18mais' ? '<div>Se algo deixar você desconfortável, conte para um adulto em quem você confia.</div>' : ''}<button class="ch-b p" data-regras>Entendi</button></div>`; return;
    }
    if (tela === 'amigos') return telaAmigos();
    const am = tela === 'conversa' && inicio ? inicio.amigos.find(a => a.id === com) : null, livre = tela === 'conversa' ? eu.privado : eu.publico;
    painel.innerHTML = abas() + (tela === 'conversa' ? `<div class="ch-info"><button class="ch-fecha" data-aba="amigos" aria-label="Voltar" style="margin:-6px 0 -6px -8px">‹</button><b>${esc(am ? am.nome : 'Conversa')}</b></div>` : `<div class="ch-info"><span><b>${esc(sala === 'geral' ? 'Sala geral' : nomeSala || 'Sala do jogo')}</b><br>Só gente ${FAIXAS[eu.faixa]}</span></div>`)
      + `<div class="ch-lista" aria-live="polite"></div><div class="ch-pe"><div class="ch-erro"></div>${pe(livre)}</div>`;
    const i = $('.ch-pe input', painel); if (i) { i.value = rasc; if (foco) i.focus(); }
    lista(); bolinhas();
  }
  const frases = () => ((inicio && inicio.frases) || []).map((f, i) => `<button type="button" data-frase="${i}">${esc(f)}</button>`).join('');
  function pe(livre) {
    if (eu.castigo) return `<div class="ch-aviso ruim">${eu.castigo > Date.now() + 3e11 ? 'Seu chat foi desligado por quebrar as regras.' : 'Seu chat está pausado até ' + new Date(eu.castigo).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) + '.'}</div>${inicio && inicio.castigo && !inicio.castigo.recurso ? '<button class="ch-b" data-recurso style="margin-top:8px">Pedir revisão</button>' : inicio && inicio.castigo ? '<div class="ch-aviso" style="margin-top:8px">Seu pedido de revisão foi enviado.</div>' : ''}`;
    if (livre) return `<form data-f="msg"><input type="text" name="texto" maxlength="160" autocomplete="off" placeholder="Escreva uma mensagem" enterkeyhint="send"><button type="button" class="ch-b" data-mais title="Frases prontas" aria-label="Frases prontas">☰</button><button class="ch-b p">Enviar</button></form><div class="ch-frases" style="margin-top:8px" hidden>${frases()}</div>`;
    return `<div class="ch-frases">${frases()}</div><div style="margin-top:8px;font-size:12.5px;color:var(--muted,#9696ab)">${eu.faixa === 'ate12' && eu.privado ? 'Na sala, só frases prontas. Escrever livre é com amigos confiáveis.' : 'Para escrever livre, seu responsável precisa liberar. <button class="ch-b" data-resp style="min-height:32px;margin-left:4px">Pedir</button>'}</div>`;
  }
  function lista() {
    const el = $('.ch-lista', painel), cv = conversa(chave()); if (!el || !$('.ch-pe', painel)) return;
    const embaixo = el.scrollHeight - el.scrollTop - el.clientHeight < 60 || !el.children.length;
    el.innerHTML = (cv.m.length || cv.escondidas ? '' : `<div class="ch-aviso">${cv.primeira ? 'Carregando…' : 'Ninguém falou nada ainda. Mande um oi!'}</div>`)
      + cv.m.map(m => `<button type="button" class="ch-m ${m.eu ? 'eu' : ''}" ${m.eu ? 'tabindex="-1"' : `data-msg="${m.n}" title="Denunciar ou bloquear"`}>${fotoHtml(m)}<span><b>${esc(m.nome)}</b><span class="t">${esc(m.x)}</span></span></button>`).join('')
      + (cv.escondidas ? '<div class="ch-aviso">Tem mensagens escritas aqui que você só vê quando seu responsável liberar.</div>' : '');
    if (embaixo) el.scrollTop = el.scrollHeight;
  }
  function telaAmigos() {
    const j = inicio; if (!j) { painel.innerHTML = abas() + '<div class="ch-lista"><div class="ch-aviso">Carregando…</div><div class="ch-erro"></div></div>'; return; }
    const v = vistos(), menor = eu.faixa !== '18mais', r = j.responsavel, cola = $('[name=codigo]', painel), colado = cola ? cola.value : '', noCola = cola && document.activeElement === cola, rola = ($('.ch-lista', painel) || {}).scrollTop || 0;
    painel.innerHTML = abas() + `<div class="ch-lista" style="gap:0"><div class="ch-erro"></div>
      ${j.confirmar.map(a => `<div class="ch-bloco"><b>${esc(a.nome)} usou seu convite. Você conhece essa pessoa fora da internet?</b><div class="ch-am" style="cursor:default">${fotoHtml(a, 1)}<span class="tx"><b>${esc(a.nome)}</b></span></div><div class="ch-lin"><button class="ch-b p" data-conf="${esc(a.id)}">Sim, conheço</button><button class="ch-b" data-conf-nao="${esc(a.id)}">Não conheço</button></div></div>`).join('')}
      <div class="ch-bloco"><h4>Amigos confiáveis</h4>${j.amigos.map(a => `<div class="ch-am" style="cursor:default"><button class="ch-am" ${a.pode ? `data-conversar="${esc(a.id)}"` : 'disabled'}>${fotoHtml(a, 1)}<span class="tx"><b>${esc(a.nome)}</b><small>${!a.pode ? 'Vocês estão em faixas de idade diferentes' : a.online ? (a.jogo ? 'Jogando ' + esc(a.jogo) : 'On-line') : 'Off-line'}</small></span>${(privado[a.id] || 0) > (v['p:' + a.id] || 0) ? '<em title="Mensagem nova"></em>' : ''}</button><button class="ch-fecha" data-opcoes="${esc(a.id)}" data-nome="${esc(a.nome)}" aria-label="Opções de ${esc(a.nome)}">⋯</button></div>`).join('') || '<div class="ch-aviso">Aqui ficam as pessoas com quem você conversa no privado. Só entra quem você conhece e usou o seu convite.</div>'}
        ${j.esperando.map(a => `<small style="color:var(--muted,#9696ab)">Esperando ${esc(a.nome)} confirmar você.</small>`).join('')}</div>
      <div class="ch-bloco"><h4>Convidar alguém</h4><div>Mostre o QR code ou mande o link só para quem você conhece. Vale uma vez, por 24 horas.</div><div data-convite></div></div>
      <div class="ch-bloco"><h4>Recebi um convite</h4><form data-f="convite" class="ch-lin" style="flex-wrap:nowrap"><input type="text" name="codigo" placeholder="Cole o link aqui" autocomplete="off"><button class="ch-b">Abrir</button></form></div>
      ${menor ? `<div class="ch-bloco"><h4>Responsável</h4><div>${eu.privado ? 'Seu responsável liberou escrever livre' + (eu.faixa === 'ate12' ? ' com amigos confiáveis' : '') + '. Ele vê o nome dos seus amigos confiáveis, mas não as conversas.' : r && r.respondeu ? 'Seu responsável respondeu e não liberou escrever livre.' : r && r.pedido ? `Mandamos o pedido para ${esc(r.email)}. Falta ele responder.` : 'Para escrever livre, peça para seu pai, sua mãe ou responsável liberar.'}</div>${eu.privado ? '' : `<button class="ch-b" data-resp style="align-self:flex-start">${r && r.pedido ? 'Mandar de novo' : 'Pedir para liberar'}</button>`}</div>` : ''}
      ${j.bloqueados.length ? `<div class="ch-bloco"><h4>Bloqueados</h4>${j.bloqueados.map(b => `<div class="ch-am" style="cursor:default"><span class="tx">${esc(b.nome)}</span><button class="ch-b" data-desbloquear="${esc(b.id)}">Desbloquear</button></div>`).join('')}</div>` : ''}
      ${j.denuncias.length ? `<div class="ch-bloco"><h4>Suas denúncias</h4>${j.denuncias.map(d => `<div><b>${esc(d.alvo)}</b>, ${new Date(d.quando).toLocaleDateString('pt-BR')}: ${esc(d.motivo)}<br><small style="color:var(--muted,#9696ab)">${esc(d.resultado)}</small></div>`).join('')}</div>` : ''}</div>`;
    mostrarConvite(); const nc = $('[name=codigo]', painel); nc.value = colado; if (noCola) nc.focus(); $('.ch-lista', painel).scrollTop = rola;
    bolinhas();
  }

  /* ---------------- ações ---------------- */
  async function fazer(b, fn) { if (b && b.disabled) return; if (b) b.disabled = true; erroTela(''); try { await fn(); } catch (e) { erroTela(e.message); if (e.message && /precisa do ok/.test(e.message)) agendar(0); } finally { if (b && b.isConnected) b.disabled = false; } }
  async function enviar(d) {
    const k = chave(), g = geracao, j = await C().api('chatEnviar', { ...(k[0] === 'p' ? { com } : { sala }), ...d }); if (g !== geracao) return;
    // a própria mensagem aparece já; a busca seguinte traz o que chegou no meio (por isso "n" não avança aqui)
    const cv = conversa(k); j.m.forEach(m => { if (!cv.m.some(x => x.n === m.n)) { cv.m.push(m); if (k[0] === 's') paraOJogo({ tipo: 'msg', nome: m.nome, eu: true, txt: m.x }); } });
    ultimaNova = Date.now(); if (k === chave()) lista(); agendar(1200);
  }
  function enviarForm(f) {
    const b = $('button.p, button:last-child', f);
    if (f.dataset.f === 'msg') { const i = f.elements.texto, t = i.value.trim(); if (!t) return; fazer(b, async () => { await enviar({ texto: t }); i.value = ''; }).then(() => i.isConnected && i.focus()); }
    if (f.dataset.f === 'convite') { const m = /([0-9a-f]{32})/.exec(f.elements.codigo.value); if (!m) return erroTela('Esse link não parece um convite.'); abrirConvite(m[1]); }
  }
  function clique(ev) {
    const t = ev.target.closest('button'); if (!t) return; const d = t.dataset;
    if ('fechar' in d) return fechar();
    if (d.aba) { tela = d.aba; ultimaNova = Date.now(); desenhar(); if (d.aba === 'amigos') carregarInicio(); return agendar(0); }
    if ('regras' in d) { gravar('arcadia.chat.regras.' + meuId(), 1); desenhar(); return agendar(0); }
    if ('mais' in d) { const f = $('.ch-pe .ch-frases', painel); f.hidden = !f.hidden; return; }
    if (d.frase) return fazer(t, () => enviar({ frase: +d.frase }));
    if (d.msg) return opcoesMensagem(+d.msg);
    if (d.conversar) { com = d.conversar; tela = 'conversa'; ultimaNova = Date.now(); desenhar(); return agendar(0); }
    if ('convidar' in d) return fazer(t, criarConvite);
    if (d.conf || d.confNao) return fazer(t, async () => { await C().api('conviteConfirmar', { id: d.conf || d.confNao, aceitar: !!d.conf }); await carregarInicio(); });
    if (d.desbloquear) return fazer(t, async () => { await C().api('chatBloquear', { id: d.desbloquear, bloquear: false }); await carregarInicio(); });
    if (d.opcoes) return opcoesPessoa(d.opcoes, d.nome);
    if ('resp' in d) return pedirResponsavel();
    if ('recurso' in d) return caixa('Pedir revisão', '<p>Conte o que aconteceu. A equipe lê e decide.</p><textarea maxlength="300"></textarea>', 'Enviar', async cx => { await C().api('chatRecurso', { texto: $('textarea', cx).value }); await carregarInicio(); });
  }
  // janela simples: título, corpo, botão principal
  function caixa(titulo, corpo, botao, fn, ruim) {
    const f = document.createElement('div'); f.className = 'ch-fundo ch-jan'; f.innerHTML = `<div class="ch-cx ch" style="position:static;display:flex;height:auto;width:min(430px,100%);border-radius:16px;padding:20px" role="dialog" aria-modal="true"><h3>${titulo}</h3>${corpo}<div class="ch-erro"></div><div class="ch-lin" style="justify-content:flex-end"><button class="ch-b" data-x>${botao ? 'Cancelar' : 'Fechar'}</button>${botao ? `<button class="ch-b p" data-ok>${botao}</button>` : ''}</div></div>`;
    const some = () => f.remove(); f.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') some(); }); f.addEventListener('mousedown', e => { if (e.target === f) some(); }); $('[data-x]', f).onclick = some;
    if (botao) $('[data-ok]', f).onclick = async ev => { const b = ev.target; b.disabled = true; $('.ch-erro', f).textContent = ''; try { if (await fn(f) !== false) some(); else b.disabled = false; } catch (e) { $('.ch-erro', f).textContent = e.message; b.disabled = false; } };
    document.body.appendChild(f); const i = $('input:not([type=checkbox]):not([type=radio]),textarea', f); (i || $('[data-ok]', f) || $('[data-x]', f)).focus(); return f;
  }
  function pedirResponsavel() {
    caixa('Pedir para o responsável', '<p>Digite o e-mail do seu pai, da sua mãe ou do seu responsável. A Arcádia manda um link para ele escolher o que liberar.</p><input type="email" placeholder="E-mail do responsável" autocomplete="off">', 'Mandar pedido', async f => { await C().api('responsavelPedir', { email: $('input', f).value }); await carregarInicio(); erroTela('Pedido enviado. Avise seu responsável para olhar o e-mail.', true); });
  }
  function opcoesMensagem(n) {
    const m = conversa(chave()).m.find(x => x.n === n); if (!m || m.eu) return;
    const onde = tela === 'conversa' ? { com } : { sala }, mot = (inicio && inicio.motivos) || {};
    const f = caixa('Denunciar ' + esc(m.nome), `<div class="ch-tr"><span class="aq">${esc(m.x)}</span></div><p>A pessoa não fica sabendo quem denunciou.</p><div>${Object.keys(mot).map(k => `<label class="ch-op"><input type="radio" name="ch-mot" value="${k}">${esc(mot[k][0].toUpperCase() + mot[k].slice(1))}</label>`).join('')}</div><label class="ch-op" style="border-top:1px solid var(--line,#262634)"><input type="checkbox" checked name="ch-blq">Bloquear também</label><button class="ch-b" data-so-bloq style="align-self:flex-start">Só bloquear, sem denunciar</button>`, 'Denunciar', async fx => {
      const r = $('[name=ch-mot]:checked', fx); if (!r) throw new Error('Escolha o motivo.');
      const j = await C().api('chatDenunciar', { ...onde, n, motivo: r.value }); if ($('[name=ch-blq]', fx).checked) await bloquear(m.id);
      const grave = r.value === 'menor' || r.value === 'contato';
      caixa(j.jaDenunciou ? 'Você já denunciou' : 'Denúncia enviada', `<p>A gente vai olhar o trecho da conversa. O resultado aparece em Confiáveis, na parte Suas denúncias.</p>${grave ? '<p>Conte também para um adulto em quem você confia. Se envolver criança em perigo, dá para denunciar na <a style="color:#c4b5fd" href="https://new.safernet.org.br/denuncie" target="_blank" rel="noopener">SaferNet</a>.</p>' : ''}`);
      carregarInicio();
    });
    $('[data-so-bloq]', f).onclick = async ev => { ev.target.disabled = true; try { await bloquear(m.id); f.remove(); carregarInicio(); } catch (e) { $('.ch-erro', f).textContent = e.message; ev.target.disabled = false; } };
  }
  async function bloquear(id) {
    await C().api('chatBloquear', { id }); for (const k in conversas) conversas[k].m = conversas[k].m.filter(m => m.id !== id); delete conversas['p:' + id];
    if (tela === 'conversa' && com === id) tela = 'amigos'; if (aberto) desenhar();
  }
  function opcoesPessoa(id, nome) {
    const f = caixa(esc(nome), '<p>Tirar dos confiáveis fecha a conversa privada para os dois. Bloquear também esconde as mensagens de vocês nas salas e desfaz a amizade.</p><button class="ch-b" data-tirar>Tirar dos confiáveis</button><button class="ch-b r" data-bl>Bloquear</button>');
    const ir = fn => async ev => { ev.target.disabled = true; try { await fn(); f.remove(); carregarInicio(); } catch (e) { $('.ch-erro', f).textContent = e.message; ev.target.disabled = false; } };
    $('[data-tirar]', f).onclick = ir(() => C().api('confiancaRemover', { id })); $('[data-bl]', f).onclick = ir(() => bloquear(id));
  }

  /* ---------------- convite ---------------- */
  async function criarConvite() {
    const j = await C().api('conviteCriar'); convite = { link: new URL('.', RAIZ).href + '#confiar=' + j.codigo, expira: j.expira }; mostrarConvite();
    const q = $('.ch-qr', painel); if (q) q.scrollIntoView({ block: 'nearest' });
  }
  let convite = null; // fica na tela mesmo quando a lista é redesenhada
  function mostrarConvite() {
    const el = $('[data-convite]', painel), link = convite && convite.expira > Date.now() ? convite.link : ''; if (!el) return;
    if (!link) { el.innerHTML = '<button class="ch-b p" data-convidar>Criar convite</button>'; return; }
    el.style.cssText = 'display:flex;flex-direction:column;gap:10px'; el.innerHTML = `<div class="ch-qr">${qrSvg(link)}</div><div class="ch-lin" style="justify-content:center"><button class="ch-b p" data-copia>Copiar link</button>${navigator.share ? '<button class="ch-b" data-manda>Mandar</button>' : ''}<button class="ch-b" data-convidar>Criar outro</button></div>`;
    $('[data-copia]', el).onclick = async ev => { ev.stopPropagation(); try { await navigator.clipboard.writeText(link); ev.target.textContent = 'Copiado'; } catch (e) { prompt('Copie o link:', link); } };
    const m = $('[data-manda]', el); if (m) m.onclick = ev => { ev.stopPropagation(); navigator.share({ title: 'Convite da Arcádia IA', text: 'Vamos conversar na Arcádia IA?', url: link }).catch(() => {}); };
  }
  const RAIZ = (document.currentScript && document.currentScript.src) || location.href, PEND = 'arcadia.chat.convite';
  function verConvite() {
    const m = /#confiar=([0-9a-f]{32})/.exec(location.hash); let cod = m && m[1];
    if (m) { try { history.replaceState(null, '', location.pathname + location.search); sessionStorage.setItem(PEND, cod); } catch (e) {} }
    else try { cod = sessionStorage.getItem(PEND); } catch (e) {}
    if (!cod || !ligado) return;
    if (!logado()) { if (m) C().abrir('entrar'); return; } // o convite espera a pessoa entrar
    try { sessionStorage.removeItem(PEND); } catch (e) {} abrirConvite(cod);
  }
  addEventListener('arcadia-conta', () => setTimeout(verConvite, 1500));
  async function abrirConvite(cod) {
    let j; try { j = await C().api('conviteVer', { codigo: cod }); } catch (e) { return void caixa('Convite', `<p>${esc(e.message)}</p>`); }
    caixa('Virar amigo confiável?', `<div class="ch-am" style="cursor:default">${fotoHtml(j.conta, 1)}<span class="tx"><b>${esc(j.conta.nome)}</b><small>convidou você</small></span></div><p>Vocês vão poder conversar no privado. Aceite só se você conhece essa pessoa fora da internet.</p>`, 'Aceitar', async () => {
      const r = await C().api('conviteAceitar', { codigo: cod }); caixa('Falta um passo', `<p>Agora ${esc(r.nome)} precisa confirmar que é você mesmo. A conversa abre depois disso.</p>`); carregarInicio();
    });
  }

  /* ---------------- painel do dono (abre pelo 🛡️ Moderação) ---------------- */
  async function moderar() {
    const f = caixa('Denúncias do chat', '<div data-l>Carregando…</div>'), l = $('[data-l]', f); $('.ch-cx', f).style.width = 'min(560px,100%)';
    const OPS = [['arquivar', 'Nada errado'], ['dia', 'Pausar 1 dia'], ['semana', '1 semana'], ['mes', '1 mês'], ['sempre', 'Desligar o chat']];
    const data = t => new Date(t).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
    const carregar = async () => {
      try {
        const j = await C().api('chatFila');
        l.innerHTML = j.recursos.map(r => `<div class="ch-bloco"><b>${esc(r.alvo)} pediu revisão</b><div>${esc(r.texto)}</div><small style="color:var(--muted,#9696ab)">Pausa até ${r.ate > Date.now() + 3e11 ? 'sempre' : data(r.ate)}: ${esc(r.motivo)}</small><div class="ch-lin"><button class="ch-b" data-op="liberar" data-alvo="${esc(r.alvoId)}">Liberar o chat</button></div></div>`).join('')
          + (j.denuncias.map(d => `<div class="ch-bloco"><b>${esc(d.alvo)}: ${esc(d.motivoTexto)}</b><small style="color:var(--muted,#9696ab)">${data(d.quando)}, por ${esc(d.de)}, ${d.onde === 'privado' ? 'conversa privada' : d.onde === 'geral' ? 'sala geral' : 'sala de jogo'}${d.pausadoAte ? ', chat pausado' : ''}</small>
            <div class="ch-tr">${d.trecho.map(m => `<span class="${m.aqui ? 'aq' : ''}"><b>${esc(m.nome)}:</b> ${esc(m.x)}</span>`).join('')}</div>${d.motivo === 'menor' ? '<div class="ch-aviso">Se suspeitar de crime contra criança, denuncie na <a style="color:#c4b5fd" href="https://new.safernet.org.br/denuncie" target="_blank" rel="noopener">SaferNet</a>.</div>' : ''}
            <div class="ch-lin">${OPS.map(o => `<button class="ch-b ${o[0] === 'sempre' ? 'r' : ''}" data-op="${o[0]}" data-id="${esc(d.id)}">${o[1]}</button>`).join('')}${d.pausadoAte ? `<button class="ch-b" data-op="liberar" data-id="${esc(d.id)}">Tirar a pausa</button>` : ''}</div></div>`).join('') || (j.recursos.length ? '' : '<p>Nenhuma denúncia para olhar.</p>'));
        l.querySelectorAll('[data-op]').forEach(b => b.onclick = async () => { b.disabled = true; try { await C().api('chatDecidir', { id: b.dataset.id || '', alvoId: b.dataset.alvo || '', opcao: b.dataset.op }); carregar(); } catch (e) { $('.ch-erro', f).textContent = e.message; b.disabled = false; } });
      } catch (e) { l.textContent = e.message; }
    };
    carregar();
  }

  /* ---------------- QR code (modo byte, correção M, versões 1 a 10) ---------------- */
  function qrMatriz(txt) {
    const bytes = [...new TextEncoder().encode(txt)];
    //        v: [correção por bloco, blocos do grupo 1, dados, blocos do grupo 2, dados]
    const T = [0, [10, 1, 16, 0, 0], [16, 1, 28, 0, 0], [26, 1, 44, 0, 0], [18, 2, 32, 0, 0], [24, 2, 43, 0, 0], [16, 4, 27, 0, 0], [18, 4, 31, 0, 0], [22, 2, 38, 2, 39], [22, 3, 36, 2, 37], [26, 4, 43, 1, 44]];
    const AL = [0, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
    let v = 1, cap; for (; v <= 10; v++) { cap = T[v][1] * T[v][2] + T[v][3] * T[v][4]; if (bytes.length + (v < 10 ? 2 : 3) <= cap) break; } if (v > 10) throw new Error('Texto grande demais para o QR code.');
    const bits = [], poe = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push(x >> i & 1); };
    poe(4, 4); poe(bytes.length, v < 10 ? 8 : 16); bytes.forEach(b => poe(b, 8)); poe(0, Math.min(4, cap * 8 - bits.length)); while (bits.length % 8) bits.push(0);
    const dados = []; for (let i = 0; i < bits.length; i += 8) dados.push(parseInt(bits.slice(i, i + 8).join(''), 2)); for (let p = 236; dados.length < cap; p ^= 236 ^ 17) dados.push(p);
    const EXP = [], LOG = []; for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 285; } const mul = (a, b) => a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0;
    const nc = T[v][0]; let g = [1]; for (let i = 0; i < nc; i++) { const n = g.concat(0); for (let k = 0; k < g.length; k++) n[k + 1] ^= mul(g[k], EXP[i]); g = n; }
    const bl = []; let o = 0; for (const [q, t] of [[T[v][1], T[v][2]], [T[v][3], T[v][4]]]) for (let i = 0; i < q; i++) { const d = dados.slice(o, o += t), r = d.concat(Array(nc).fill(0)); for (let k = 0; k < d.length; k++) { const c = r[k]; if (c) for (let z = 0; z < g.length; z++) r[k + z] ^= mul(g[z], c); } bl.push([d, r.slice(d.length)]); }
    const fim = []; for (let i = 0; i < 60; i++) for (const b of bl) if (i < b[0].length) fim.push(b[0][i]); for (let i = 0; i < nc; i++) for (const b of bl) fim.push(b[1][i]);
    const N = 17 + 4 * v, M = Array.from({ length: N }, () => Array(N).fill(0)), F = Array.from({ length: N }, () => Array(N).fill(false)), pt = (y, x, c) => { if (y >= 0 && x >= 0 && y < N && x < N) { M[y][x] = c ? 1 : 0; F[y][x] = true; } };
    for (let i = 0; i < N; i++) { pt(6, i, i % 2 === 0); pt(i, 6, i % 2 === 0); }
    for (const [cy, cx] of [[3, 3], [3, N - 4], [N - 4, 3]]) for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const d = Math.max(Math.abs(x), Math.abs(y)); pt(cy + y, cx + x, d !== 2 && d !== 4); }
    const al = AL[v], u = al.length - 1; al.forEach((cy, i) => al.forEach((cx, k) => { if ((i === 0 && k === 0) || (i === 0 && k === u) || (i === u && k === 0)) return; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) pt(cy + y, cx + x, Math.max(Math.abs(x), Math.abs(y)) !== 1); }));
    const formato = m => { let r = m; for (let i = 0; i < 10; i++) r = r << 1 ^ (r >> 9) * 0x537; const b = (m << 10 | r) ^ 0x5412, bit = i => b >> i & 1; // correção M = 00
      for (let i = 0; i <= 5; i++) pt(i, 8, bit(i)); pt(7, 8, bit(6)); pt(8, 8, bit(7)); pt(8, 7, bit(8)); for (let i = 9; i < 15; i++) pt(8, 14 - i, bit(i));
      for (let i = 0; i < 8; i++) pt(8, N - 1 - i, bit(i)); for (let i = 8; i < 15; i++) pt(N - 15 + i, 8, bit(i)); pt(N - 8, 8, 1); };
    formato(0);
    if (v >= 7) { let r = v; for (let i = 0; i < 12; i++) r = r << 1 ^ (r >> 11) * 0x1F25; const b = v << 12 | r; for (let i = 0; i < 18; i++) { const c = b >> i & 1, a = N - 11 + i % 3, d = Math.floor(i / 3); pt(d, a, c); pt(a, d, c); } }
    let i = 0; for (let x = N - 1; x >= 1; x -= 2) { if (x === 6) x = 5; for (let k = 0; k < N; k++) for (let j = 0; j < 2; j++) { const xx = x - j, y = (x + 1 & 2) === 0 ? N - 1 - k : k; if (!F[y][xx]) { M[y][xx] = i < fim.length * 8 ? fim[i >> 3] >> 7 - (i & 7) & 1 : 0; i++; } } }
    const MASC = [(y, x) => (y + x) % 2, y => y % 2, (y, x) => x % 3, (y, x) => (y + x) % 3, (y, x) => (Math.floor(y / 2) + Math.floor(x / 3)) % 2, (y, x) => y * x % 2 + y * x % 3, (y, x) => (y * x % 2 + y * x % 3) % 2, (y, x) => ((y + x) % 2 + y * x % 3) % 2];
    const vira = m => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!F[y][x] && MASC[m](y, x) === 0) M[y][x] ^= 1; };
    const nota = () => { let p = 0, esc_ = 0; for (let d = 0; d < 2; d++) for (let y = 0; y < N; y++) { let s = 0, ant = -1, h = ''; for (let x = 0; x < N; x++) { const c = d ? M[x][y] : M[y][x]; h += c; if (c === ant) { s++; if (s === 5) p += 3; else if (s > 5) p++; } else { ant = c; s = 1; } } for (const pad of ['10111010000', '00001011101']) for (let q = h.indexOf(pad); q >= 0; q = h.indexOf(pad, q + 1)) p += 40; }
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { esc_ += M[y][x]; if (y && x && M[y][x] === M[y - 1][x] && M[y][x] === M[y][x - 1] && M[y][x] === M[y - 1][x - 1]) p += 3; } return p + Math.floor(Math.abs(esc_ * 20 - N * N * 10) / (N * N)) * 10; };
    let mm = 0, mn = Infinity; for (let m = 0; m < 8; m++) { vira(m); formato(m); const p = nota(); if (p < mn) { mn = p; mm = m; } vira(m); } vira(mm); formato(mm);
    return M;
  }
  function qrSvg(txt) { const M = qrMatriz(txt), N = M.length; let d = ''; M.forEach((l, y) => l.forEach((c, x) => { if (c) d += `M${x + 4} ${y + 4}h1v1h-1z`; })); return `<svg viewBox="0 0 ${N + 8} ${N + 8}" shape-rendering="crispEdges" role="img" aria-label="QR code do convite"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`; }

  window.ArcadiaChat = { abrir, fechar, moderar, sala: (s, nome, f) => { emJogo = true; trocarSala(s, nome, f); }, qr: qrSvg, qrMatriz, ligado: () => ligado };
  const comecar = () => C() ? montar() : setTimeout(comecar, 300);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', comecar); else comecar();
})();
