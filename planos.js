/* =========================================================================
   ARCÁDIA IA · Arcatix e planos
   - ⭐ Planos: saldo de Arcatix, comprar Pro / Pro Max / Developer Pro / Developer Pro Max
     com Arcatix, renovação automática, escolher até 2 selos, selo próprio (Pro Max)
   - 👑 Painel do dono: dar planos e Arcatix, mandar e-mail, ver extrato
   - anúncios dos planos (só para quem não tem plano): ao entrar num jogo e em banners
   - 💎 suporte direto com o criador do jogo (Pro Max)
   Pix e cartão: em breve. Por enquanto Arcatix vem de jogos com jogadores e do dono.
   ========================================================================= */
(function () {
  'use strict';
  if (window.ArcadiaPlanos) return;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const C = () => window.ArcadiaConta || null;
  const num = n => Number(n || 0).toLocaleString('pt-BR');
  const data = t => new Date(t).toLocaleDateString('pt-BR');

  const PLANOS = {
    pro: { nome: 'Pro', emoji: '⭐', cor: 'linear-gradient(135deg,#60a5fa,#8b5cf6)', frase: 'Seu visual, sem anúncios',
      itens: ['Selo ⭐ Pro no nome e no perfil', 'Avatares do Marketplace', 'Moldura de imagem no perfil', 'Muda o fundo e o estilo dos cards dos jogos', 'Sem anúncios', 'Vantagens nos jogos da Arcádia'] },
    promax: { nome: 'Pro Max', emoji: '💎', cor: 'linear-gradient(135deg,#f59e0b,#ec4899)', frase: 'Tudo do Pro e muito mais',
      itens: ['Tudo do Pro', 'Selo 💎 Pro Max + selo próprio com a sua imagem', 'Suporte direto com o criador do jogo', 'Studio de customização: cards, ícones, vídeo de fundo e plugins', 'Marketplace de visuais', 'Muito mais vantagens nos jogos'] },
    devpro: { nome: 'Developer Pro', emoji: '🛠️', cor: 'linear-gradient(135deg,#10b981,#06b6d4)', frase: 'Para quem cria jogos',
      itens: ['Até 15 jogos no ar', '~9 MB por jogo', '10 vídeos por mês (até 20 s, 720p)', 'Selo 🛠️ Developer Pro', 'Sem anúncios', 'Soma com o Pro e o Pro Max'] },
    devpromax: { nome: 'Developer Pro Max', emoji: '🚀', cor: 'linear-gradient(135deg,#f97316,#dc2626)', frase: 'Criação sem freio',
      itens: ['Tudo do Developer Pro', 'Até 50 jogos no ar', '~20 MB por jogo', '50 vídeos por mês (até 1 min, HD)', 'Selo 🚀 Developer Pro Max', 'Sem anúncios'] },
  };
  const PRECOS = { pro: { semana: 50, mes: 100, ano: 950, vitalicio: 5000 }, promax: { semana: 200, mes: 500, ano: 3679, vitalicio: 15000 }, devpro: { semana: 60, mes: 120, ano: 1140, vitalicio: 6000 }, devpromax: { semana: 240, mes: 600, ano: 4415, vitalicio: 18000 } };
  const PERIODOS = [['semana', 'Semana'], ['mes', 'Mês'], ['ano', 'Ano'], ['vitalicio', 'Para sempre']];
  const NOME_PER = { semana: 'semana', mes: 'mês', ano: 'ano' };
  const selo = (p, px = 18) => (C() && C().selos ? C().selos([p], px) : PLANOS[p] ? PLANOS[p].emoji : '');

  const css = `
  .pl-fundo{position:fixed;inset:0;background:rgba(5,3,12,.78);backdrop-filter:blur(6px);z-index:9998;display:none;align-items:flex-start;justify-content:center;overflow-y:auto;padding:24px 12px}
  .pl-fundo.on{display:flex}
  .pl-caixa{width:min(980px,100%);background:#120c22;border:1px solid #2e2150;border-radius:22px;color:#ece7f8;font:15px Inter,system-ui,sans-serif;box-shadow:0 30px 80px rgba(0,0,0,.6);position:relative;overflow:hidden}
  .pl-topo{padding:22px 24px 18px;background:radial-gradient(120% 140% at 0 0,#3b1d7a 0,#120c22 60%);border-bottom:1px solid #2e2150;display:flex;gap:14px;align-items:center;flex-wrap:wrap}
  .pl-topo h2{margin:0;font:800 24px "Space Grotesk",Inter,sans-serif;letter-spacing:.2px}
  .pl-topo small{color:#b7aedb}
  .pl-x{position:absolute;top:12px;right:12px;width:36px;height:36px;border-radius:50%;border:1px solid #3a2a66;background:#1b1233;color:#fff;font-size:18px;cursor:pointer}
  .pl-corpo{padding:20px 24px 26px}
  .pl-saldo{margin-left:auto;display:flex;align-items:center;gap:10px;background:#1b1233;border:1px solid #3a2a66;border-radius:16px;padding:10px 14px}
  .pl-saldo b{font:800 22px "Space Grotesk",Inter,sans-serif;color:#fcd34d}
  .pl-moeda{width:30px;height:30px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff7c2,#f59e0b 55%,#b45309);display:grid;place-items:center;font:900 14px Inter,sans-serif;color:#7c2d12;box-shadow:0 0 14px rgba(245,158,11,.5)}
  .pl-barra{height:8px;border-radius:99px;background:#2a1f48;overflow:hidden;margin-top:6px}.pl-barra i{display:block;height:100%;background:linear-gradient(90deg,#f59e0b,#fde68a)}
  .pl-abas{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:16px}
  .pl-abas button{height:34px;padding:0 14px;border-radius:99px;border:1px solid #3a2a66;background:#1b1233;color:#d9d2f3;cursor:pointer;font-weight:600}
  .pl-abas button.on{background:#8b5cf6;border-color:#8b5cf6;color:#fff}
  .pl-grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(215px,1fr));gap:14px}
  .pl-card{border-radius:18px;border:1px solid #33255c;background:#170f2c;overflow:hidden;display:flex;flex-direction:column}
  .pl-card .cab{padding:16px;color:#fff;position:relative}
  .pl-card .cab .em{font-size:30px}.pl-card .cab h3{margin:4px 0 0;font:800 20px "Space Grotesk",Inter,sans-serif}.pl-card .cab small{opacity:.9}
  .pl-card .cab .tag{position:absolute;top:12px;right:12px;background:rgba(0,0,0,.3);border-radius:99px;padding:3px 10px;font-size:11.5px;font-weight:700}
  .pl-card ul{margin:0;padding:12px 16px 4px 32px;font-size:13.5px;line-height:1.55;color:#d6cff0;flex:1}
  .pl-precos{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:12px}
  .pl-precos button{border:1px solid #3a2a66;background:#1f1640;color:#fff;border-radius:12px;padding:8px 6px;cursor:pointer;font:600 12.5px Inter,sans-serif;line-height:1.25}
  .pl-precos button b{display:block;font:800 15px "Space Grotesk",Inter,sans-serif;color:#fcd34d}
  .pl-precos button:hover:not(:disabled){border-color:#a78bfa;background:#2a1d55}
  .pl-precos button:disabled{opacity:.45;cursor:default}
  .pl-ativo{margin:0 12px 12px;padding:10px 12px;border-radius:12px;background:rgba(34,197,94,.1);border:1px solid rgba(34,197,94,.35);font-size:12.5px;color:#bbf7d0}
  .pl-ativo label{display:flex;align-items:center;gap:6px;margin-top:6px;cursor:pointer;color:#d9f99d}
  .pl-bloco{background:#170f2c;border:1px solid #2e2150;border-radius:16px;padding:16px;margin-top:14px}
  .pl-bloco h4{margin:0 0 10px;font:700 16px "Space Grotesk",Inter,sans-serif}
  .pl-aviso{font-size:13px;color:#b7aedb}
  .pl-btn{height:38px;padding:0 16px;border-radius:12px;border:0;background:#8b5cf6;color:#fff;font:700 14px Inter,sans-serif;cursor:pointer}
  .pl-btn.sec{background:#231a44;border:1px solid #3a2a66}.pl-btn.ouro{background:linear-gradient(135deg,#f59e0b,#ec4899)}.pl-btn:disabled{opacity:.5;cursor:default}
  .pl-selos{display:flex;gap:8px;flex-wrap:wrap}
  .pl-selos label{display:flex;align-items:center;gap:6px;padding:8px 12px;border-radius:12px;border:1px solid #3a2a66;background:#1f1640;cursor:pointer;font-size:13.5px}
  .pl-selos label.sel{border-color:#a78bfa;box-shadow:0 0 0 2px rgba(167,139,250,.35)}
  .pl-selos input{display:none}
  .pl-tab{width:100%;border-collapse:separate;border-spacing:0;font-size:13px;overflow:hidden;border-radius:14px;border:1px solid #33255c}
  .pl-tab th,.pl-tab td{padding:9px 8px;text-align:center;border-bottom:1px solid #2a1f48}
  .pl-tab th{background:#1f1640;font-weight:700;font-size:12.5px}
  .pl-tab td:first-child,.pl-tab th:first-child{text-align:left;color:#d6cff0}
  .pl-tab tr:last-child td{border-bottom:0}
  .pl-tab .s{color:#4ade80;font-weight:800}.pl-tab .n{color:#5b4f80}
  .pl-tab-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch}
  .pl-graf{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px}
  .pl-graf .g{background:#1a1132;border:1px solid #2e2150;border-radius:14px;padding:12px 14px}
  .pl-graf .g b{font-size:13px;color:#e9e3ff}
  .pl-linha-g{display:grid;grid-template-columns:96px 1fr 38px;gap:8px;align-items:center;font-size:12px;margin-top:7px;color:#cfc6ee}
  .pl-linha-g .b{height:12px;border-radius:99px;background:#251b45;overflow:hidden}.pl-linha-g .b i{display:block;height:100%;border-radius:99px;transition:width .8s}
  .pl-extrato{max-height:260px;overflow:auto;font-size:13px}
  .pl-extrato div{display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px solid #2a1f48}
  .pl-extrato .mais{color:#4ade80;font-weight:700}.pl-extrato .menos{color:#fca5a5;font-weight:700}
  .pl-campo{width:100%;height:40px;border-radius:10px;border:1px solid #3a2a66;background:#0e0a1b;color:#fff;padding:0 12px;font:14px Inter,sans-serif;box-sizing:border-box}
  textarea.pl-campo{height:110px;padding:10px 12px;resize:vertical}
  .pl-form{display:grid;gap:8px}
  .pl-contas{display:grid;gap:6px;max-height:360px;overflow:auto}
  .pl-contas button{display:flex;align-items:center;gap:10px;text-align:left;width:100%;padding:10px 12px;border-radius:12px;border:1px solid #2e2150;background:#1a1132;color:#ece7f8;cursor:pointer}
  .pl-contas button:hover{border-color:#8b5cf6}
  .pl-contas small{color:#9f93c0}
  .pl-msg{margin-top:10px;font-size:13.5px;min-height:18px}.pl-msg.erro{color:#fca5a5}.pl-msg.ok{color:#86efac}
  .pl-num{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}
  .pl-num div{background:#1a1132;border:1px solid #2e2150;border-radius:14px;padding:12px}.pl-num b{display:block;font:800 22px "Space Grotesk",Inter,sans-serif}
  /* anúncios */
  .pl-anuncio{position:absolute;inset:0;z-index:50;background:rgba(6,3,15,.92);display:flex;align-items:center;justify-content:center;padding:14px;overflow:auto}
  .pl-anuncio .box{width:min(760px,100%);border-radius:20px;background:#120c22;border:1px solid #3a2a66;overflow:hidden;color:#ece7f8;font:14px Inter,system-ui,sans-serif;box-shadow:0 30px 80px rgba(0,0,0,.7)}
  .pl-anuncio .faixa{padding:16px 20px;background:linear-gradient(135deg,#7c3aed,#ec4899 60%,#f59e0b);color:#fff;display:flex;align-items:center;gap:12px}
  .pl-anuncio .faixa h3{margin:0;font:800 21px "Space Grotesk",Inter,sans-serif}
  .pl-anuncio .faixa .tag{margin-left:auto;font-size:11px;background:rgba(0,0,0,.25);padding:3px 9px;border-radius:99px;white-space:nowrap}
  .pl-anuncio .meio{padding:16px 20px}
  .pl-anuncio .pe{display:flex;gap:8px;justify-content:flex-end;align-items:center;padding:0 20px 16px;flex-wrap:wrap}
  .pl-banner{margin:22px auto;max-width:1200px;border-radius:20px;overflow:hidden;border:1px solid #3a2a66;background:#120c22;color:#ece7f8;display:grid;grid-template-columns:1.1fr 1fr;font:14px Inter,system-ui,sans-serif}
  .pl-banner .esq{padding:20px 22px;background:radial-gradient(140% 140% at 0 0,#4c1d95 0,#120c22 70%)}
  .pl-banner .esq .eyebrow{font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#c4b5fd}
  .pl-banner .esq h3{margin:4px 0 8px;font:800 24px "Space Grotesk",Inter,sans-serif}
  .pl-banner .esq p{margin:0 0 12px;color:#cfc6ee}
  .pl-banner .dir{padding:16px 18px}
  .pl-banner .pontos{display:flex;gap:6px;margin-top:12px}.pl-banner .pontos i{width:8px;height:8px;border-radius:50%;background:#3a2a66;cursor:pointer}.pl-banner .pontos i.on{background:#a78bfa}
  .pl-ad-lbl{font-size:10.5px;color:#8f84b5;text-align:right;margin-top:4px}
  .pl-suporte{position:absolute;right:12px;bottom:12px;z-index:40;height:38px;padding:0 14px;border-radius:99px;border:0;background:linear-gradient(135deg,#f59e0b,#ec4899);color:#fff;font:700 13px Inter,sans-serif;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.45)}
  @media (max-width:720px){ .pl-banner{grid-template-columns:1fr} .pl-topo h2{font-size:20px} .pl-corpo{padding:16px} .pl-saldo{margin-left:0} .pl-linha-g{grid-template-columns:82px 1fr 34px} }`;

  /* ---------------- tabela e gráficos (usados na tela de planos e nos anúncios) ---------------- */
  const COLS = [['gratis', 'Grátis'], ['pro', '⭐ Pro'], ['promax', '💎 Pro Max'], ['devpro', '🛠️ Dev Pro'], ['devpromax', '🚀 Dev Pro Max']];
  const S = '<span class="s">✓</span>', N = '<span class="n">—</span>';
  const LINHAS = [
    ['Preço por mês', ['grátis', '100 🪙', '500 🪙', '120 🪙', '600 🪙']],
    ['Sem anúncios', [N, S, S, S, S]],
    ['Selo no nome e no perfil', [N, '⭐', '💎 + próprio', '🛠️', '🚀']],
    ['Avatares do Marketplace', [N, S, S, N, N]],
    ['Moldura de imagem no perfil', [N, S, S, N, N]],
    ['Mudar o fundo da Arcádia', [N, S, S, N, N]],
    ['Cards dos jogos', [N, '5 estilos', 'tudo', N, N]],
    ['Studio de customização e plugins', [N, N, S, N, N]],
    ['Suporte direto com o criador', [N, N, S, N, N]],
    ['Jogos no ar', ['5', '5', '5', '15', '50']],
    ['Espaço por jogo', ['~2 MB', '~2 MB', '~2 MB', '~9 MB', '~20 MB']],
    ['Vídeos nos jogos por mês', [N, N, N, '10 (20 s)', '50 (1 min)']],
  ];
  function tabelaHtml(destaque) {
    return `<div class="pl-tab-wrap"><table class="pl-tab"><thead><tr><th>O que você ganha</th>${COLS.map(([k, n]) => `<th${k === destaque ? ' style="background:#3b1d7a"' : ''}>${n}</th>`).join('')}</tr></thead><tbody>${LINHAS.map(([t, v]) => `<tr><td>${t}</td>${v.map((x, i) => `<td${COLS[i][0] === destaque ? ' style="background:rgba(139,92,246,.12)"' : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  const CORES = { gratis: '#64748b', pro: '#8b5cf6', promax: '#ec4899', devpro: '#10b981', devpromax: '#f97316' };
  function grafico(titulo, valores, sufixo = '') {
    const max = Math.max(...valores.map(v => v[1]), 1);
    return `<div class="g"><b>${titulo}</b>${valores.map(([k, v]) => `<div class="pl-linha-g"><span>${(COLS.find(c => c[0] === k) || [0, k])[1]}</span><span class="b"><i style="width:${Math.max(3, v / max * 100)}%;background:${CORES[k] || '#8b5cf6'}"></i></span><span style="text-align:right">${v}${sufixo}</span></div>`).join('')}</div>`;
  }
  function graficosHtml(quais = ['jogos', 'mb', 'videos', 'preco']) {
    const g = {
      jogos: grafico('🎮 Jogos que você pode deixar no ar', [['gratis', 5], ['devpro', 15], ['devpromax', 50]]),
      mb: grafico('📦 Espaço por jogo', [['gratis', 2], ['devpro', 9], ['devpromax', 20]], ' MB'),
      videos: grafico('🎬 Vídeos por mês nos jogos', [['gratis', 0], ['devpro', 10], ['devpromax', 50]]),
      preco: grafico('🪙 Arcatix por mês (ano sai mais barato)', [['pro', 100], ['devpro', 120], ['promax', 500], ['devpromax', 600]]),
      economia: grafico('💰 Pagando por ano você economiza (por mês)', [['pro', 21], ['promax', 193], ['devpro', 25], ['devpromax', 232]], ' 🪙'),
    };
    return `<div class="pl-graf">${quais.map(q => g[q]).join('')}</div>`;
  }

  /* ---------------- janela ---------------- */
  let estado = null, tela = 'loja', aba = 'planos', donoSel = null;
  function montar() {
    if ($('#pl-fundo')) return;
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    const f = document.createElement('div'); f.className = 'pl-fundo'; f.id = 'pl-fundo';
    f.innerHTML = '<div class="pl-caixa" role="dialog" aria-modal="true"><button class="pl-x" id="pl-x" aria-label="Fechar">✕</button><div id="pl-conteudo"></div></div>';
    f.addEventListener('mousedown', e => { if (e.target === f) fechar(); });
    document.body.appendChild(f);
    $('#pl-x').onclick = fechar;
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && f.classList.contains('on')) fechar(); });
  }
  function fechar() { const f = $('#pl-fundo'); if (f) f.classList.remove('on'); document.body.style.overflow = ''; if (window.ArcadiaMenu) ArcadiaMenu.folha.fechou(fechar); }
  function msg(t, ok) { const m = $('#pl-msg'); if (m) { m.textContent = t || ''; m.className = 'pl-msg ' + (ok ? 'ok' : t ? 'erro' : ''); } }
  async function abrir(qual = 'loja') {
    montar(); tela = qual === 'dono' ? 'dono' : 'loja'; if (qual === 'comparar') aba = 'comparar'; else if (qual === 'loja') aba = 'planos';
    $('#pl-fundo').classList.add('on'); document.body.style.overflow = 'hidden'; if (window.ArcadiaMenu) ArcadiaMenu.folha.abriu(fechar); // o voltar do celular fecha
    const c = C();
    if (!c || !c.logado()) { renderSemConta(); return; }
    $('#pl-conteudo').innerHTML = '<div class="pl-corpo" style="padding:40px;text-align:center;color:#b7aedb">Carregando…</div>';
    if (tela === 'dono') return abrirDono();
    try { estado = await c.api('minhaCarteira'); c.atualizarUsuario && c.atualizarUsuario(estado.usuario); render(); }
    catch (e) { $('#pl-conteudo').innerHTML = `<div class="pl-corpo"><p class="pl-msg erro">${esc(e.message)}</p></div>`; }
  }
  function renderSemConta() {
    $('#pl-conteudo').innerHTML = `<div class="pl-topo"><div><h2>⭐ Planos da Arcádia</h2><small>Pague com Arcatix, a moeda da Arcádia</small></div></div>
      <div class="pl-corpo"><div class="pl-bloco" style="margin-top:0"><h4>Entre na sua conta para pegar um plano</h4><p class="pl-aviso">Arcatix é a moeda da Arcádia. Você ganha com jogos seus que tenham jogadores: cada jogador jogando 1 hora dá 1 Arcatix para você.</p><button class="pl-btn" id="pl-entrar">Entrar ou criar conta</button></div>
      <div class="pl-bloco"><h4>Compare os planos</h4>${tabelaHtml()}</div><div class="pl-bloco"><h4>Em números</h4>${graficosHtml()}</div></div>`;
    $('#pl-entrar').onclick = () => { fechar(); C() && C().abrir('entrar'); };
  }
  function topo() {
    const e = estado, pct = Math.min(100, (e.minutos / e.minPorArcatix) * 100);
    return `<div class="pl-topo"><div><h2>${tela === 'dono' ? '👑 Painel do dono' : '⭐ Planos e Arcatix'}</h2><small>${tela === 'dono' ? 'Dê planos e Arcatix, mande e-mails e veja tudo' : e.dono ? 'Você é o dono: tem todos os planos, para sempre, sem limites' : 'Pague os planos com Arcatix, a moeda da Arcádia'}</small></div>
      ${tela === 'dono' ? '' : `<div class="pl-saldo"><span class="pl-moeda">A</span><div><b>${num(e.saldo)}</b> <small>Arcatix</small><div class="pl-barra" title="${e.minutos} de ${e.minPorArcatix} minutos de jogadores para o próximo Arcatix"><i style="width:${pct}%"></i></div><small>${e.minutos}/${e.minPorArcatix} min para o próximo</small></div></div>`}</div>`;
  }
  function render() {
    const e = estado;
    const abas = [['planos', '⭐ Planos'], ['selos', '🏅 Selos'], ['comparar', '📊 Comparar'], ['ganhar', '🪙 Ganhar Arcatix'], ['extrato', '🧾 Extrato']];
    let corpo = '';
    if (aba === 'planos') corpo = planosHtml();
    else if (aba === 'selos') corpo = selosHtml();
    else if (aba === 'comparar') corpo = `<div class="pl-bloco" style="margin-top:0"><h4>📊 Compare os planos</h4>${tabelaHtml()}<p class="pl-aviso" style="margin-top:10px">Os planos Developer somam com o Pro e o Pro Max: dá para ter um de cada.</p></div><div class="pl-bloco"><h4>📈 Em números</h4>${graficosHtml(['jogos', 'mb', 'videos', 'preco', 'economia'])}</div>`;
    else if (aba === 'ganhar') corpo = ganharHtml();
    else corpo = `<div class="pl-bloco" style="margin-top:0"><h4>🧾 Seus Arcatix</h4><div class="pl-extrato">${e.extrato.length ? e.extrato.map(x => `<div><span>${esc(x.texto)}<br><small style="color:#9f93c0">${new Date(x.quando).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</small></span><span class="${x.valor > 0 ? 'mais' : x.valor < 0 ? 'menos' : ''}">${x.valor > 0 ? '+' : ''}${x.valor ? num(x.valor) : '🎁'}</span></div>`).join('') : '<p class="pl-aviso">Nada ainda.</p>'}</div></div>`;
    $('#pl-conteudo').innerHTML = topo() + `<div class="pl-corpo"><div class="pl-abas">${abas.map(([k, n]) => `<button data-aba="${k}" class="${aba === k ? 'on' : ''}">${n}</button>`).join('')}</div>${corpo}<div class="pl-msg" id="pl-msg"></div></div>`;
    ligar();
  }
  function planosHtml() {
    const e = estado;
    const T0 = e.testes;
    return `${T0 && !e.dono ? `<div class="pl-bloco" style="margin:0 0 14px"><b>🎁 Teste grátis</b> <span class="pl-aviso">Pro e Developer Pro: 7 dias. Pro Max e Developer Pro Max: 3 dias. Cada conta testa até 2 planos, um de cada vez. ${T0.ativo ? 'Testando agora: <b>' + PLANOS[T0.ativo].nome + '</b>.' : 'Restam <b>' + T0.restantes + '</b>.'}</span></div>` : ''}<div class="pl-grade">${Object.keys(PLANOS).map(p => {
      const P = PLANOS[p], at = e.planos[p], precos = (e.precos && e.precos[p]) || PRECOS[p];
      const T = e.testes || { usados: [], restantes: 0, ativo: '', dias: {} }, podeTestar = !at && !e.dono && T.restantes > 0 && !T.ativo && !T.usados.includes(p);
      const ativo = at ? `<div class="pl-ativo">${at.teste ? '🧪 Testando grátis até ' + data(at.ate) : '✅ ' + (at.dono ? 'Você é o dono' : Number(at.ate) === -1 ? 'Seu para sempre' : 'Ativo até ' + data(at.ate))}${at.dado ? ' · presente do dono' : ''}
        ${!at.dono && Number(at.ate) !== -1 && !at.dado && !at.teste ? `<label><input type="checkbox" data-renovar="${p}" ${at.renovar ? 'checked' : ''}> Renovar sozinho (${at.renovar ? precos[at.renovar] + ' 🪙 por ' + NOME_PER[at.renovar] : 'desligado'})</label>` : ''}</div>` : '';
      const botoes = e.dono ? '' : `<div class="pl-precos">${PERIODOS.map(([k, n]) => { const v = precos[k], falta = v - e.saldo; return `<button data-comprar="${p}" data-periodo="${k}" ${falta > 0 || (at && Number(at.ate) === -1) ? 'disabled' : ''} title="${falta > 0 ? 'Faltam ' + num(falta) + ' Arcatix' : ''}">${n}<b>${num(v)} 🪙</b>${falta > 0 ? `<small style="color:#fca5a5">faltam ${num(falta)}</small>` : k === 'ano' ? `<small style="color:#86efac">economize ${num(precos.mes * 12 - v)}</small>` : ''}</button>`; }).join('')}</div>`;
      const teste = podeTestar ? `<div style="padding:12px 12px 0"><button class="pl-btn ouro" style="width:100%" data-testar="${p}">🎁 Testar grátis por ${T.dias[p] || (p.indexOf('max') > 0 ? 3 : 7)} dias</button></div>` : '';
      return `<div class="pl-card"><div class="cab" style="background:${P.cor}"><span class="tag">${at ? (at.teste ? 'TESTE' : 'SEU') : p.indexOf('dev') === 0 ? 'CRIADORES' : 'JOGADORES'}</span><span class="em">${selo(p, 34)}</span><h3>${P.nome}</h3><small>${P.frase}</small></div><ul>${P.itens.map(i => `<li>${i}</li>`).join('')}</ul>${ativo}${teste}${botoes}</div>`;
    }).join('')}</div>
    <div class="pl-bloco"><h4>💳 Pix e cartão</h4><p class="pl-aviso" style="margin:0">Comprar Arcatix com Pix ou cartão: <b>em breve</b>. Por enquanto, ganhe Arcatix com jogos seus que tenham jogadores (veja 🪙 Ganhar Arcatix).</p></div>`;
  }
  function selosHtml() {
    const e = estado, disp = e.selosDisponiveis.map(s => s.indexOf('proprio:') === 0 ? 'proprio' : s), esc0 = e.escolhidos && e.escolhidos.length ? e.escolhidos : e.selos.map(s => s.indexOf('proprio:') === 0 ? 'proprio' : s);
    const nome = s => ({ criador: 'Criador', verificado: 'Verificado', proprio: 'Selo próprio' }[s] || (PLANOS[s] || {}).nome || s);
    const ico = s => s === 'proprio' ? C().selos([e.selosDisponiveis.find(x => x.indexOf('proprio:') === 0)], 20) : C().selos([s], 20);
    const temMax = !!e.planos.promax;
    return `<div class="pl-bloco" style="margin-top:0"><h4>🏅 Selos que aparecem no seu nome (até 2)</h4>
      ${disp.length ? `<div class="pl-selos" id="pl-selos">${disp.map(s => `<label class="${esc0.includes(s) ? 'sel' : ''}"><input type="checkbox" value="${s}" ${esc0.includes(s) ? 'checked' : ''}>${ico(s)} ${nome(s)}</label>`).join('')}</div><div style="margin-top:12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap"><button class="pl-btn" id="pl-salvar-selos">Salvar selos</button><span class="pl-aviso">Prévia: <b>${esc((C().usuario() || {}).nome || '')}</b> <span id="pl-previa-selos">${C().selos(e.selos, 16)}</span></span></div>` : '<p class="pl-aviso">Você ainda não tem selos. Pegue um plano para ganhar o seu.</p>'}</div>
      <div class="pl-bloco"><h4>💎 Selo próprio (Pro Max)</h4>
      ${temMax ? `<p class="pl-aviso">Envie uma imagem: ela vira um selo redondo de 64×64 (imagens maiores são compactadas). Passa pela verificação automática de segurança, como todas as imagens.</p>
        ${e.seloProprio ? `<p>Seu selo agora: ${C().selos(['proprio:' + (C().usuario() || {}).id + ':' + e.seloProprio.versao], 32)}</p>` : ''}
        ${e.seloEstado === 'verificando' ? '<p class="pl-aviso">⏳ Seu selo novo está em verificação automática.</p>' : e.seloEstado === 'bloqueado' ? '<p class="pl-msg erro">🛡️ A última imagem foi bloqueada pela verificação. Escolha outra.</p>' : ''}
        <div style="display:flex;gap:8px;flex-wrap:wrap"><label class="pl-btn ouro" style="display:inline-flex;align-items:center;cursor:pointer">🖼️ Enviar imagem<input type="file" id="pl-selo-arq" accept="image/*" style="display:none"></label>${e.seloProprio ? '<button class="pl-btn sec" id="pl-selo-tirar">Tirar selo próprio</button>' : ''}</div>`
        : `<p class="pl-aviso">Com o <b>Pro Max</b> você usa uma imagem sua como selo no nome e no perfil.</p><button class="pl-btn ouro" data-aba="planos">Ver o Pro Max</button>`}</div>`;
  }
  function ganharHtml() {
    const e = estado;
    return `<div class="pl-bloco" style="margin-top:0"><h4>🪙 Como ganhar Arcatix</h4>
      <div class="pl-num"><div><small>Cada jogador jogando</small><b>1 hora</b><small>num jogo seu</small></div><div><small>dá</small><b style="color:#fcd34d">1 Arcatix</b><small>para você</small></div><div><small>Agora você tem</small><b>${e.minutos} min</b><small>de ${e.minPorArcatix} para o próximo</small></div></div>
      <ul style="color:#d6cff0;line-height:1.7;margin:14px 0 0;padding-left:20px"><li>Publique jogos no Studio. Quando outras pessoas jogam, o tempo conta para você.</li><li>Só conta tempo de jogo de verdade: a aba aberta e alguém mexendo no jogo.</li><li>Cada jogador conta até 2 horas por dia em cada jogo. Contas com menos de 3 dias e você jogando o próprio jogo não contam.</li><li>Pix e cartão: em breve.</li></ul>
      <div style="margin-top:12px"><a class="pl-btn" style="display:inline-flex;align-items:center;text-decoration:none" href="${new URL('studio/index.html', raiz).href}">🎮 Criar um jogo no Studio</a></div></div>
      ${e.videos && e.videos.nivel ? `<div class="pl-bloco"><h4>🎬 Vídeos nos jogos este mês</h4>${e.videos.limite ? `<div class="pl-barra" style="height:12px"><i style="width:${Math.min(100, e.videos.usados / e.videos.limite * 100)}%"></i></div><p class="pl-aviso">${e.videos.usados} de ${e.videos.limite} vídeos usados. No Studio, envie o vídeo num projeto de arquivos.</p>` : '<p class="pl-aviso">Sem limite (dono).</p>'}</div>` : ''}`;
  }
  function ligar() {
    const c = C();
    document.querySelectorAll('#pl-conteudo [data-aba]').forEach(b => b.onclick = () => { aba = b.dataset.aba; render(); });
    document.querySelectorAll('[data-comprar]').forEach(b => b.onclick = async () => {
      const p = b.dataset.comprar, per = b.dataset.periodo, v = (estado.precos[p] || PRECOS[p])[per];
      if (!confirm(`Pegar o ${PLANOS[p].nome} (${per === 'vitalicio' ? 'para sempre' : '1 ' + NOME_PER[per]}) por ${num(v)} Arcatix?${per === 'vitalicio' ? '' : '\nA renovação automática fica ligada: dá para desligar quando quiser.'}`)) return;
      b.disabled = true;
      try { estado = await c.api('comprarPlano', { plano: p, periodo: per }); c.atualizarUsuario(estado.usuario); render(); msg('🎉 ' + estado.texto + ' Mandamos um e-mail para você.', true); }
      catch (er) { msg(er.message); b.disabled = false; }
    });
    document.querySelectorAll('[data-testar]').forEach(b => b.onclick = async () => {
      const p = b.dataset.testar; if (!confirm(`Começar o teste grátis do ${PLANOS[p].nome}? Cada conta testa só 2 planos.`)) return;
      b.disabled = true;
      try { estado = await c.api('testarPlano', { plano: p }); c.atualizarUsuario(estado.usuario); render(); msg('🧪 ' + estado.texto, true); } catch (er) { msg(er.message); b.disabled = false; }
    });
    document.querySelectorAll('[data-renovar]').forEach(i => i.onchange = async () => {
      try { estado = await c.api('renovacaoPlano', { plano: i.dataset.renovar, ligar: i.checked }); render(); msg(i.checked ? 'Renovação automática ligada.' : 'Renovação automática desligada.', true); } catch (er) { msg(er.message); i.checked = !i.checked; }
    });
    const ss = $('#pl-selos');
    if (ss) {
      ss.onchange = () => {
        const marc = [...ss.querySelectorAll('input:checked')];
        if (marc.length > 2) { marc[marc.length - 1].checked = false; msg('Escolha no máximo 2 selos.'); }
        ss.querySelectorAll('label').forEach(l => l.classList.toggle('sel', l.querySelector('input').checked));
      };
      $('#pl-salvar-selos').onclick = async () => {
        const lista = [...ss.querySelectorAll('input:checked')].map(i => i.value);
        try { estado = await c.api('escolherSelos', { selos: lista }); c.atualizarUsuario(estado.usuario); render(); msg('Selos salvos ✓', true); } catch (er) { msg(er.message); }
      };
    }
    const arq = $('#pl-selo-arq');
    if (arq) arq.onchange = async ev => {
      const f = ev.target.files && ev.target.files[0]; if (!f) return;
      try { const img = await imagemSelo(f); msg('Enviando…', true); estado = await c.api('enviarSelo', { imagem: img }); c.atualizarUsuario(estado.usuario); render(); msg(estado.texto, true); }
      catch (er) { msg(er.message); }
    };
    const tirar = $('#pl-selo-tirar');
    if (tirar) tirar.onclick = async () => { try { estado = await c.api('enviarSelo', { imagem: '' }); c.atualizarUsuario(estado.usuario); render(); msg('Selo próprio tirado.', true); } catch (er) { msg(er.message); } };
  }
  // recorta um quadrado no meio e reduz para 64x64; imagem grande é compactada até caber
  function imagemSelo(f) {
    return new Promise((ok, no) => {
      if (!/^image\//.test(f.type)) return no(new Error('Escolha um arquivo de imagem.'));
      const im = new Image(), url = URL.createObjectURL(f);
      im.onload = () => {
        URL.revokeObjectURL(url);
        const s = Math.min(im.width, im.height), cv = document.createElement('canvas'); cv.width = cv.height = 64;
        const g = cv.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, 64, 64);
        let d = cv.toDataURL('image/png');
        if (d.length > 15000) for (const q of [0.92, 0.8, 0.65, 0.5]) { const w = cv.toDataURL('image/webp', q); if (w.indexOf('data:image/webp') === 0) { d = w; if (d.length <= 15000) break; } }
        if (d.length > 15000) return no(new Error('Não deu para compactar essa imagem. Tente outra.'));
        ok(d);
      };
      im.onerror = () => no(new Error('Não deu para abrir essa imagem.'));
      im.src = url;
    });
  }

  /* ---------------- 👑 painel do dono ---------------- */
  let donoDados = null;
  async function abrirDono(q = '') {
    const c = C();
    try {
      donoDados = await c.api('donoContas', { q });
      estado = estado || { saldo: 0, minutos: 0, minPorArcatix: 60, dono: true };
      renderDono(q);
    } catch (e) { $('#pl-conteudo').innerHTML = `<div class="pl-corpo"><p class="pl-msg erro">${esc(e.message)}</p></div>`; }
  }
  function renderDono(q = '') {
    const d = donoDados, t = d.total, maxP = Math.max(1, ...Object.values(t.planos));
    const sel = donoSel && d.contas.find(x => x.id === donoSel.id) || donoSel;
    $('#pl-conteudo').innerHTML = topo() + `<div class="pl-corpo">
      <div class="pl-num"><div><small>Contas</small><b>${num(t.contas)}</b></div><div><small>Arcatix com as pessoas</small><b style="color:#fcd34d">${num(t.arcatix)}</b></div><div><small>Assinantes</small><b>${num(Object.values(t.planos).reduce((a, b) => a + b, 0))}</b></div><div><small>E-mails que dá para mandar hoje</small><b>${d.emailsHoje}</b></div></div>
      <div class="pl-bloco"><h4>📊 Planos ativos</h4>${Object.keys(PLANOS).map(p => `<div class="pl-linha-g" style="grid-template-columns:130px 1fr 40px"><span>${selo(p, 14)} ${PLANOS[p].nome}</span><span class="b"><i style="width:${(t.planos[p] || 0) / maxP * 100}%;background:${CORES[p]}"></i></span><span style="text-align:right">${t.planos[p] || 0}</span></div>`).join('')}</div>
      <div class="pl-bloco"><h4>🔎 Contas</h4><input class="pl-campo" id="pl-busca" placeholder="Nome, e-mail ou código de amigo" value="${esc(q)}">
        <div class="pl-contas" id="pl-contas" style="margin-top:10px">${d.contas.map(k => `<button data-conta="${esc(k.id)}"><span style="flex:1"><b>${esc(k.nome)}</b> ${C().selos(k.selos, 14)}<br><small>${esc(k.email)} · #${esc(k.codigo)} · 🪙 ${num(k.saldo)}${Object.keys(k.planos).length ? ' · ' + Object.keys(k.planos).map(p => PLANOS[p].nome).join(', ') : ''}</small></span></button>`).join('') || '<p class="pl-aviso">Ninguém encontrado.</p>'}</div></div>
      <div id="pl-det">${sel ? detalheDono(sel) : '<p class="pl-aviso" style="margin-top:14px">Escolha uma conta para dar planos, Arcatix ou mandar e-mail.</p>'}</div>
      <div class="pl-msg" id="pl-msg"></div></div>`;
    let tm; $('#pl-busca').oninput = ev => { clearTimeout(tm); tm = setTimeout(() => abrirDono(ev.target.value.trim()), 400); };
    document.querySelectorAll('[data-conta]').forEach(b => b.onclick = () => { donoSel = d.contas.find(x => x.id === b.dataset.conta); renderDono($('#pl-busca').value.trim()); $('#pl-det').scrollIntoView({ behavior: 'smooth' }); });
    if (sel) ligarDono(sel);
  }
  function detalheDono(k) {
    const planos = Object.keys(k.planos);
    return `<div class="pl-bloco"><h4>${esc(k.nome)} ${C().selos(k.selos, 16)} <small style="font-weight:400;color:#9f93c0">· ${esc(k.email)} · 🪙 ${num(k.saldo)} Arcatix · conta desde ${data(k.criadoEm)}</small></h4>
      ${k.dono ? '<p class="pl-aviso">Conta de dono: já tem tudo.</p>' : `
      <p class="pl-aviso">Planos: ${planos.length ? planos.map(p => `${selo(p, 14)} <b>${PLANOS[p].nome}</b> (${Number(k.planos[p].ate) === -1 ? 'para sempre' : 'até ' + data(k.planos[p].ate)}) <button class="pl-btn sec" style="height:26px;padding:0 8px;font-size:12px" data-tirar-plano="${p}">Tirar</button>`).join(' · ') : 'nenhum'}</p>
      <div class="pl-graf" style="margin-top:10px">
        <div class="g pl-form"><b>🎁 Dar plano</b><select class="pl-campo" id="pl-d-plano">${Object.keys(PLANOS).map(p => `<option value="${p}">${PLANOS[p].emoji} ${PLANOS[p].nome}</option>`).join('')}</select>
          <div style="display:flex;gap:6px"><input class="pl-campo" id="pl-d-dias" type="number" min="1" value="30" style="flex:1"><label style="display:flex;align-items:center;gap:6px;font-size:13px;white-space:nowrap"><input type="checkbox" id="pl-d-sempre"> para sempre</label></div>
          <input class="pl-campo" id="pl-d-msg" maxlength="300" placeholder="Recado no e-mail (opcional)"><button class="pl-btn ouro" id="pl-d-dar">Dar plano e mandar e-mail</button></div>
        <div class="g pl-form"><b>🪙 Arcatix</b><input class="pl-campo" id="pl-a-valor" type="number" placeholder="Quantos (negativo tira)"><input class="pl-campo" id="pl-a-motivo" maxlength="200" placeholder="Motivo (opcional)"><button class="pl-btn" id="pl-a-dar">Dar Arcatix</button></div>
        <div class="g pl-form"><b>📬 Mandar e-mail</b><input class="pl-campo" id="pl-m-assunto" maxlength="100" placeholder="Assunto"><textarea class="pl-campo" id="pl-m-texto" maxlength="4000" placeholder="Mensagem"></textarea><button class="pl-btn" id="pl-m-enviar">Enviar</button></div>
      </div>
      <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap"><button class="pl-btn sec" id="pl-d-selo">${k.selo === 'verificado' ? 'Tirar selo de verificado' : 'Dar selo de verificado'}</button><button class="pl-btn sec" id="pl-d-extrato">🧾 Ver extrato</button><button class="pl-btn sec" data-ver-perfil="${esc(k.id)}">👤 Ver perfil</button></div>
      <div class="pl-extrato" id="pl-d-ext" style="margin-top:10px"></div>`}</div>`;
  }
  function ligarDono(k) {
    const c = C(), recarregar = async texto => { const q = ($('#pl-busca') || {}).value || ''; donoDados = await c.api('donoContas', { q }); renderDono(q); msg(texto, true); };
    const fazer = async (botao, fn) => { if (botao) botao.disabled = true; try { await fn(); } catch (e) { msg(e.message); if (botao) botao.disabled = false; } };
    const g = id => document.getElementById(id);
    if (k.dono) return;
    g('pl-d-dar').onclick = ev => fazer(ev.target, async () => {
      const r = await c.api('donoDarPlano', { id: k.id, plano: g('pl-d-plano').value, dias: Number(g('pl-d-dias').value), vitalicio: g('pl-d-sempre').checked, mensagem: g('pl-d-msg').value });
      donoSel = r.conta; await recarregar(`Plano dado para ${k.nome}${r.email ? ' (e-mail enviado)' : ''}.`);
    });
    g('pl-a-dar').onclick = ev => fazer(ev.target, async () => {
      const r = await c.api('donoArcatix', { id: k.id, valor: Number(g('pl-a-valor').value), motivo: g('pl-a-motivo').value });
      donoSel = r.conta; await recarregar(`${k.nome} agora tem ${num(r.conta.saldo)} Arcatix${r.email ? ' (e-mail enviado)' : ''}.`);
    });
    g('pl-m-enviar').onclick = ev => fazer(ev.target, async () => { const r = await c.api('donoMensagem', { id: k.id, assunto: g('pl-m-assunto').value, texto: g('pl-m-texto').value }); msg(r.texto, true); g('pl-m-texto').value = ''; ev.target.disabled = false; });
    g('pl-d-selo').onclick = ev => fazer(ev.target, async () => { await c.api('darSelo', { id: k.id, dar: k.selo !== 'verificado' }); await recarregar(k.selo === 'verificado' ? 'Selo tirado.' : 'Selo de verificado dado (com e-mail de parabéns).'); });
    g('pl-d-extrato').onclick = ev => fazer(ev.target, async () => {
      const r = await c.api('donoExtrato', { id: k.id });
      g('pl-d-ext').innerHTML = r.extrato.length ? r.extrato.map(x => `<div><span>${esc(x.texto)}<br><small style="color:#9f93c0">${new Date(x.quando).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</small></span><span class="${x.valor > 0 ? 'mais' : x.valor < 0 ? 'menos' : ''}">${x.valor > 0 ? '+' : ''}${x.valor ? num(x.valor) : '🎁'}</span></div>`).join('') : '<p class="pl-aviso">Nada no extrato.</p>';
      ev.target.disabled = false;
    });
    document.querySelectorAll('[data-tirar-plano]').forEach(b => b.onclick = () => fazer(b, async () => {
      if (!confirm(`Tirar o ${PLANOS[b.dataset.tirarPlano].nome} de ${k.nome}?`)) { b.disabled = false; return; }
      const r = await c.api('donoTirarPlano', { id: k.id, plano: b.dataset.tirarPlano }); donoSel = r.conta; await recarregar('Plano tirado.');
    }));
  }

  /* ---------------- anúncios (só para quem não tem plano) ---------------- */
  const raiz = new URL('.', (document.currentScript && document.currentScript.src) || location.href).href;
  function semAnuncios() { const c = C(); const u = c && c.usuario && c.usuario(); return !!(u && (u.semAnuncios || u.dono || u.selo === 'criador' || (u.planos && u.planos.length))); }
  const SLIDES = [
    { cor: 'linear-gradient(135deg,#60a5fa,#8b5cf6)', eyebrow: 'Plano Pro · 100 Arcatix por mês', titulo: '⭐ Jogue sem anúncios e com estilo', texto: 'Selo no nome, avatares do Marketplace, moldura no perfil, fundo da Arcádia do seu jeito e vantagens nos jogos.', dest: 'pro', graf: ['preco'] },
    { cor: 'linear-gradient(135deg,#f59e0b,#ec4899)', eyebrow: 'Plano Pro Max · 500 Arcatix por mês', titulo: '💎 Tudo do Pro, e muito mais', texto: 'Selo próprio com a sua imagem, suporte direto com o criador do jogo, Studio de customização, plugins e marketplace de visuais.', dest: 'promax', graf: ['economia'] },
    { cor: 'linear-gradient(135deg,#10b981,#06b6d4)', eyebrow: 'Para criadores · Developer Pro e Pro Max', titulo: '🚀 Crie jogos maiores, com vídeos', texto: 'Até 50 jogos no ar, até ~20 MB por jogo e até 50 vídeos por mês nos seus jogos.', dest: 'devpromax', graf: ['jogos', 'videos'] },
  ];
  function bannerHtml(i) {
    const s = SLIDES[i];
    return `<div class="esq"><div class="eyebrow">${s.eyebrow}</div><h3>${s.titulo}</h3><p>${s.texto}</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="pl-btn ouro" data-arc-planos-ad="loja">Ver planos</button><button class="pl-btn sec" data-arc-planos-ad="comparar">📊 Comparar</button></div>
      <div class="pontos">${SLIDES.map((_, j) => `<i data-slide="${j}" class="${j === i ? 'on' : ''}"></i>`).join('')}</div></div>
      <div class="dir">${graficosHtml(s.graf)}<div style="margin-top:10px">${miniTabela(s.dest)}</div><div class="pl-ad-lbl">Anúncio da Arcádia · some com qualquer plano</div></div>`;
  }
  function miniTabela(dest) {
    const linhas = LINHAS.filter(l => ['Sem anúncios', 'Selo no nome e no perfil', 'Jogos no ar', 'Vídeos nos jogos por mês'].includes(l[0]));
    const cols = [0, COLS.findIndex(c => c[0] === dest)];
    return `<div class="pl-tab-wrap"><table class="pl-tab"><thead><tr><th></th>${cols.map(i => `<th>${COLS[i][1]}</th>`).join('')}</tr></thead><tbody>${linhas.map(([t, v]) => `<tr><td>${t}</td>${cols.map(i => `<td>${v[i]}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  function montarBanners() {
    montar();
    document.querySelectorAll('[data-pl-banner]').forEach((lugar, n) => {
      if (semAnuncios()) { lugar.innerHTML = ''; lugar.style.display = 'none'; return; }
      lugar.style.display = '';
      let i = (n + Math.floor(Date.now() / 60000)) % SLIDES.length;
      const div = lugar.querySelector('.pl-banner') || Object.assign(document.createElement('div'), { className: 'pl-banner' });
      if (!div.parentNode) { lugar.innerHTML = ''; lugar.appendChild(div); }
      const mostrar = () => { div.innerHTML = bannerHtml(i); div.querySelectorAll('[data-slide]').forEach(p => p.onclick = () => { i = +p.dataset.slide; mostrar(); }); };
      mostrar();
      clearInterval(lugar._tm); lugar._tm = setInterval(() => { if (!document.hidden) { i = (i + 1) % SLIDES.length; mostrar(); } }, 12000);
    });
  }
  document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-arc-planos-ad]'); if (!b) return; ev.preventDefault(); const pai = b.closest('.pl-anuncio'); if (pai) pai.remove(); abrir(b.dataset.arcPlanosAd); });
  let ultimoAnuncio = 0;
  // anúncio ao entrar no jogo: um "vídeo" animado de ~10 s (cenas em CSS), pequeno para caber no celular.
  // A tabela completa e os gráficos ficam em 📊 Comparar.
  const VIDEO_CSS = `
  .pl-video{position:relative;width:100%;aspect-ratio:16/10;max-height:42vh;overflow:hidden;background:#07040f}
  .pl-video .cena{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:10px;opacity:0;animation:plCena 10s infinite}
  .pl-video .c1{animation-delay:0s}.pl-video .c2{animation-delay:2.5s}.pl-video .c3{animation-delay:5s}.pl-video .c4{animation-delay:7.5s}
  @keyframes plCena{0%{opacity:0;transform:scale(1.08)}3%{opacity:1;transform:scale(1)}22%{opacity:1;transform:scale(1)}25%{opacity:0;transform:scale(.96)}100%{opacity:0}}
  .pl-video .brilho{position:absolute;inset:-40%;background:conic-gradient(from 0deg,transparent,rgba(255,255,255,.12),transparent 30%);animation:plGira 6s linear infinite}
  @keyframes plGira{to{transform:rotate(360deg)}}
  .pl-video .grande{font:900 clamp(22px,7vw,38px)/1.05 "Space Grotesk",Inter,sans-serif;color:#fff;text-shadow:0 4px 24px rgba(0,0,0,.5)}
  .pl-video .medio{font:700 clamp(13px,3.8vw,16px) Inter,sans-serif;color:#f5f3ff;opacity:.95;margin-top:6px}
  .pl-video .selo-g{width:clamp(54px,16vw,84px);height:clamp(54px,16vw,84px);animation:plPulo 2.5s infinite}
  .pl-video .selo-g svg,.pl-video .selo-g img{width:100%!important;height:100%!important}
  @keyframes plPulo{0%{transform:scale(.2) rotate(-30deg)}12%{transform:scale(1.15) rotate(6deg)}20%{transform:scale(1) rotate(0)}100%{transform:scale(1)}}
  .pl-video .itens{display:grid;gap:5px;margin-top:8px}
  .pl-video .itens span{background:rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.18);border-radius:99px;padding:4px 12px;font:600 clamp(11.5px,3.4vw,13.5px) Inter,sans-serif;color:#fff;opacity:0;animation:plItem 10s infinite}
  @keyframes plItem{0%{opacity:0;transform:translateX(-30px)}2%{opacity:1;transform:none}20%{opacity:1}24%{opacity:0}100%{opacity:0}}
  .pl-video .barras{display:flex;align-items:flex-end;gap:12px;height:48%;margin-top:6px}
  .pl-video .barras div{width:clamp(34px,11vw,54px);border-radius:10px 10px 4px 4px;display:flex;align-items:flex-start;justify-content:center;color:#fff;font:800 13px Inter,sans-serif;padding-top:4px;transform-origin:bottom;animation:plBarra 10s infinite}
  .pl-video .barras small{display:block;font:600 10.5px Inter,sans-serif;color:#e9e3ff;text-align:center;margin-top:4px}
  @keyframes plBarra{0%,50%{transform:scaleY(0)}56%{transform:scaleY(1)}72%{transform:scaleY(1)}75%,100%{transform:scaleY(0)}}
  .pl-video .moeda{width:clamp(46px,14vw,70px);height:clamp(46px,14vw,70px);border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff7c2,#f59e0b 55%,#b45309);display:grid;place-items:center;font:900 clamp(20px,6vw,30px) Inter,sans-serif;color:#7c2d12;box-shadow:0 0 30px rgba(245,158,11,.6);animation:plMoeda 1.2s linear infinite}
  @keyframes plMoeda{0%{transform:rotateY(0)}100%{transform:rotateY(360deg)}}
  .pl-video .estrelas i{position:absolute;width:4px;height:4px;border-radius:50%;background:#fff;animation:plPisca 1.6s infinite}
  @keyframes plPisca{50%{opacity:.15;transform:scale(.5)}}
  .pl-video .prog{position:absolute;left:0;bottom:0;height:3px;background:linear-gradient(90deg,#fde68a,#fff);animation:plProg 10s linear infinite}
  @keyframes plProg{from{width:0}to{width:100%}}
  .pl-video .ad{position:absolute;top:8px;left:8px;background:rgba(0,0,0,.45);color:#fff;font:700 10.5px Inter,sans-serif;padding:3px 8px;border-radius:99px;z-index:2}
  .pl-anuncio.compacto .box{width:min(440px,94vw)}
  .pl-anuncio.compacto .pe{padding:10px 12px;gap:6px}
  .pl-anuncio.compacto .pe .pl-btn{height:34px;padding:0 12px;font-size:13px;flex:1 1 auto}
  .pl-anuncio.compacto .txt{padding:10px 14px 0;color:#d6cff0;font-size:13px;line-height:1.4}`;
  function videoHtml(s) {
    const e = { pro: [['gratis', 0, 'Grátis'], ['pro', 100, 'Pro']], promax: [['pro', 100, 'Pro'], ['promax', 500, 'Pro Max']], devpromax: [['gratis', 5, 'Grátis'], ['devpro', 15, 'Dev Pro'], ['devpromax', 50, 'Dev Max']] }[s.dest] || [];
    const max = Math.max(1, ...e.map(x => x[1])), titulo = { pro: 'Selo, visual e zero anúncios', promax: 'O plano mais completo', devpromax: 'Jogos no ar' }[s.dest];
    const itens = (PLANOS[s.dest] || PLANOS.pro).itens.slice(0, 3);
    const estrelas = Array.from({ length: 14 }, (_, i) => `<i style="left:${(i * 37) % 100}%;top:${(i * 53) % 100}%;animation-delay:${(i % 5) * .3}s"></i>`).join('');
    return `<div class="pl-video" style="background:${s.cor}"><span class="ad">Anúncio · Arcádia</span><div class="brilho"></div>
      <div class="cena c1"><div class="estrelas">${estrelas}</div><div class="grande">ARCÁDIA<br>${s.dest === 'devpromax' ? 'DEVELOPER' : 'PLANOS'}</div><div class="medio">${esc(s.titulo.replace(/^\S+\s/, ''))}</div></div>
      <div class="cena c2"><div class="selo-g">${selo(s.dest, 84)}</div><div class="grande" style="font-size:clamp(20px,6vw,30px)">${(PLANOS[s.dest] || PLANOS.pro).nome}</div><div class="itens">${itens.map((t, i) => `<span style="animation-delay:${2.7 + i * .35}s">✓ ${esc(t)}</span>`).join('')}</div></div>
      <div class="cena c3"><div class="medio" style="font-size:15px">${titulo}</div><div class="barras">${e.map(([k, v, n]) => `<span style="height:100%;display:flex;flex-direction:column;justify-content:flex-end"><div style="height:${Math.max(12, v / max * 100)}%;background:${CORES[k] || '#8b5cf6'}">${s.dest === 'pro' || s.dest === 'promax' ? (v ? v + '🪙' : '0') : v}</div><small>${n}</small></span>`).join('')}</div></div>
      <div class="cena c4"><div class="moeda">A</div><div class="grande" style="font-size:clamp(18px,5.5vw,28px);margin-top:8px">Ganhe Arcatix jogando</div><div class="medio">1 jogador por 1 hora no seu jogo = 1 Arcatix</div></div>
      <div class="prog"></div></div>`;
  }
  function anuncioAoEntrar(player) {
    if (semAnuncios() || !player || Date.now() - ultimoAnuncio < 3 * 60000) return;
    ultimoAnuncio = Date.now(); montar();
    if (!document.getElementById('pl-video-css')) { const st = document.createElement('style'); st.id = 'pl-video-css'; st.textContent = VIDEO_CSS; document.head.appendChild(st); }
    const s = SLIDES[Math.floor(Math.random() * SLIDES.length)];
    const a = document.createElement('div'); a.className = 'pl-anuncio compacto';
    a.innerHTML = `<div class="box">${videoHtml(s)}<div class="txt">${esc(s.texto)}</div>
      <div class="pe"><button class="pl-btn ouro" data-arc-planos-ad="loja">🎁 Testar grátis</button><button class="pl-btn sec" data-arc-planos-ad="comparar">📊 Comparar</button><button class="pl-btn sec" id="pl-ad-fechar" disabled>Fechar (5)</button></div></div>`;
    player.appendChild(a);
    let n = 5; const b = a.querySelector('#pl-ad-fechar');
    const tm = setInterval(() => { n--; if (n > 0) b.textContent = `Fechar (${n})`; else { clearInterval(tm); b.disabled = false; b.textContent = 'Fechar ✕'; } }, 1000);
    b.onclick = () => { clearInterval(tm); a.remove(); };
  }

  /* ---------------- 💎 suporte direto com o criador (Pro Max) ---------------- */
  function botaoSuporte(player, jogo) {
    const c = C(), u = c && c.usuario && c.usuario();
    if (!player || !jogo || !jogo.id || !u || !(u.planos || []).includes('promax') || u.id === jogo.autorId) return;
    montar();
    const b = document.createElement('button'); b.className = 'pl-suporte'; b.textContent = '💎 Falar com o criador';
    b.onclick = async () => {
      const texto = prompt(`Mensagem para quem criou "${jogo.nome}" (vai por e-mail, e o criador responde no seu e-mail):`);
      if (!texto || !texto.trim()) return;
      try { const r = await c.api('suporteCriador', { id: jogo.id, texto }); alert(r.texto); } catch (e) { alert(e.message); }
    };
    player.appendChild(b);
  }
  function entrouNoJogo(player, jogo) {
    saiuDoJogo(player);
    anuncioAoEntrar(player);
    if (jogo && jogo.online) botaoSuporte(player, jogo);
  }
  function saiuDoJogo(player) { (player || document).querySelectorAll('.pl-anuncio,.pl-suporte').forEach(x => x.remove()); }

  window.ArcadiaPlanos = { abrir, fechar, entrouNoJogo, saiuDoJogo, semAnuncios, montarBanners, tabelaHtml, graficosHtml };
  const iniciar = () => { montarBanners(); addEventListener('arcadia-conta', montarBanners); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
