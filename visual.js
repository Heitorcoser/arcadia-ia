/* =========================================================================
   ARCÁDIA IA · visual da Arcádia (planos Pro e Pro Max)
   - Pro: muda o fundo da Arcádia (temas prontos, cor ou imagem)
   - Pro Max: 🎨 Studio de customização com tudo: fundo (até vídeo de 10 s), cores, fonte,
     cantos, ícones e logo, partículas, 🧩 plugins e o Marketplace de visuais (usar e publicar)
   O visual fica neste aparelho e na nuvem da conta (aparece em outros aparelhos ao entrar).
   Se o plano acabar, a Arcádia volta ao visual padrão (o visual fica guardado para quando voltar).
   ========================================================================= */
(function () {
  'use strict';
  if (window.ArcadiaVisual) return;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const C = () => window.ArcadiaConta || null;
  const CHAVE = 'arcadia.visual';
  const temPro = () => !!(C() && C().temPlano && C().temPlano('pro'));
  const temMax = () => !!(C() && C().temPlano && C().temPlano('promax'));

  const PRESETS = {
    aurora: ['Aurora', 'radial-gradient(1200px 700px at 80% -10%,rgba(34,211,238,.28),transparent 60%),radial-gradient(900px 600px at 0% 20%,rgba(139,92,246,.30),transparent 60%),radial-gradient(800px 500px at 50% 110%,rgba(16,185,129,.18),transparent 60%),#07070d'],
    galaxia: ['Galáxia', 'radial-gradient(2px 2px at 20% 30%,#fff,transparent),radial-gradient(1.5px 1.5px at 70% 60%,#fff,transparent),radial-gradient(1px 1px at 40% 80%,#fff,transparent),radial-gradient(1200px 700px at 70% 20%,rgba(124,58,237,.35),transparent 60%),radial-gradient(900px 600px at 10% 90%,rgba(236,72,153,.22),transparent 60%),#05030c'],
    'por-do-sol': ['Pôr do sol', 'linear-gradient(180deg,#2b1055 0%,#7a2a6e 45%,#d9534f 75%,#f6a04d 100%)'],
    oceano: ['Oceano', 'radial-gradient(1000px 600px at 50% -10%,rgba(56,189,248,.35),transparent 60%),linear-gradient(180deg,#031a2e,#020b16)'],
    floresta: ['Floresta', 'radial-gradient(1000px 600px at 20% -10%,rgba(74,222,128,.22),transparent 60%),linear-gradient(180deg,#06170e,#030a06)'],
    neon: ['Neon', 'linear-gradient(135deg,rgba(236,72,153,.25),transparent 40%),linear-gradient(315deg,rgba(34,211,238,.25),transparent 40%),#08060f'],
    lava: ['Lava', 'radial-gradient(1000px 600px at 50% 120%,rgba(239,68,68,.45),transparent 60%),radial-gradient(700px 400px at 90% 0%,rgba(249,115,22,.25),transparent 60%),#120404'],
    doce: ['Doce', 'radial-gradient(900px 600px at 10% 0%,rgba(244,114,182,.35),transparent 60%),radial-gradient(900px 600px at 90% 100%,rgba(167,139,250,.35),transparent 60%),#160a1a'],
    mono: ['Mono', 'linear-gradient(180deg,#141414,#050505)'],
    arcade: ['Arcade', 'repeating-linear-gradient(0deg,rgba(139,92,246,.08) 0 2px,transparent 2px 40px),repeating-linear-gradient(90deg,rgba(139,92,246,.08) 0 2px,transparent 2px 40px),radial-gradient(1000px 500px at 50% 0%,rgba(34,211,238,.2),transparent 60%),#06050d'],
  };
  const FONTES = { padrao: ['Padrão', 'Inter,system-ui,sans-serif'], grotesk: ['Grotesk', '"Space Grotesk",Inter,sans-serif'], pixel: ['Pixel', '"Press Start 2P",monospace'], mono: ['Mono', 'ui-monospace,"JetBrains Mono",monospace'], serif: ['Serifa', 'Georgia,"Times New Roman",serif'], arredondada: ['Arredondada', '"Nunito","Varela Round",system-ui,sans-serif'] };
  const FONTE_URL = { pixel: 'https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap', arredondada: 'https://fonts.googleapis.com/css2?family=Nunito:wght@400;700;800&display=swap' };
  // pacotes de ícones: logo, botão de criar, botão de conta e os títulos das seções
  const ICONES = {
    padrao: { nome: 'Padrão', criar: '', conta: '👤', secoes: {} },
    neon: { nome: 'Neon', criar: '⚡', conta: '🟣', secoes: { Biblioteca: '🕹️', 'Jogos de Players': '👾', Marketplace: '💠' }, logo: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>' },
    retro: { nome: 'Retrô', criar: '🕹️', conta: '👾', secoes: { Biblioteca: '📼', 'Jogos de Players': '🎮', Marketplace: '🏪' }, logo: '<svg viewBox="0 0 24 24" fill="#fff"><path d="M4 8h2V6h2v2h8V6h2v2h2v4h-2v2h-2v2h-2v-2H8v2H6v-2H4zm4 2v2h2v-2zm6 0v2h2v-2z"/></svg>' },
    fofo: { nome: 'Fofo', criar: '🧸', conta: '🐱', secoes: { Biblioteca: '🍭', 'Jogos de Players': '🌈', Marketplace: '🎀' }, logo: '<svg viewBox="0 0 24 24" fill="#fff"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z"/></svg>' },
    minimal: { nome: 'Minimal', criar: '＋', conta: '○', secoes: { Biblioteca: '▪', 'Jogos de Players': '▪', Marketplace: '▪' }, logo: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4"><circle cx="12" cy="12" r="7"/></svg>' },
    espacial: { nome: 'Espacial', criar: '🚀', conta: '👨‍🚀', secoes: { Biblioteca: '🪐', 'Jogos de Players': '🛸', Marketplace: '🌌' }, logo: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><ellipse cx="12" cy="12" rx="10" ry="3.6" transform="rotate(-20 12 12)"/></svg>' },
  };
  const PLUGINS = {
    pesquisa: ['🔎 Pesquisa aprimorada', 'Ctrl+K ou / abre uma busca rápida que entende erros de digitação e acentos, em todos os jogos.'],
    hd: ['✨ Visual HD', 'Imagens mais nítidas, sombras e brilhos melhores e jogos do Studio em resolução mais alta.'],
    foco: ['🎯 Modo foco', 'Esconde o que não é jogo (avisos, números e apps) para a página ficar só com os jogos.'],
    relogio: ['⏰ Relógio de jogo', 'Mostra há quanto tempo você está jogando e lembra de fazer uma pausa a cada 45 minutos.'],
    recentes: ['🕘 Continuar jogando', 'Uma faixa no topo com os últimos jogos que você abriu.'],
    particulas: ['❄️ Partículas', 'Estrelas, neve, vaga-lumes, bolhas ou confete caindo no fundo.'],
    atalhos: ['⌨️ Atalhos', 'R abre um jogo aleatório, T volta ao topo, / busca e Esc fecha.'],
  };
  const PARTICULAS = { estrelas: 'Estrelas', neve: 'Neve', vagalumes: 'Vaga-lumes', bolhas: 'Bolhas', confete: 'Confete' };
  const padrao = () => ({ v: 1, nome: '', fundo: { tipo: 'padrao', preset: 'aurora', cor: '#0a0a0f', escurecer: 0.35, desfoque: 0, midia: '' }, cores: {}, fonte: 'padrao', cantos: 14, icones: { pack: 'padrao', logo: '' }, plugins: {}, particulas: 'estrelas', cards: { estilo: 'padrao', borda: '', larguraBorda: 1, brilho: 0, cantos: 18, tamanho: 285, capa: '16/9', efeito: 'levantar', descricao: true, fundo: '', titulo: 19 } });
  const completar = v => { const p = padrao(), o = Object.assign(p, v || {}); o.cards = Object.assign(padrao().cards, (v && v.cards) || {}); return o; };
  const ler = () => { try { const v = JSON.parse(localStorage.getItem(CHAVE)); return v && v.v ? completar(v) : padrao(); } catch (e) { return padrao(); } };
  let atual = ler(), rascunho = null;
  function guardar(v, nuvem = true) {
    atual = v; try { localStorage.setItem(CHAVE, JSON.stringify(v)); } catch (e) { toast('O visual é grande demais para guardar neste aparelho.'); }
    const c = C(); if (nuvem && c && c.logado()) c.api('salvarNuvem', { chave: 'visual', valor: JSON.stringify(v) }).catch(e => toast('Não deu para salvar na nuvem: ' + e.message));
  }

  /* ---------------- aplicar ---------------- */
  const css = `
  #av-fundo{position:fixed;inset:0;z-index:-1;pointer-events:none;background-size:cover;background-position:center}
  #av-fundo video{width:100%;height:100%;object-fit:cover}
  #av-fundo::after{content:"";position:absolute;inset:0;background:rgba(0,0,0,var(--av-escurecer,0))}
  body.av-tem-fundo{background:transparent!important}
  html.av-tem-fundo{background:var(--bg)}
  #av-particulas{position:fixed;inset:0;z-index:-1;pointer-events:none}
  body.av-hd img{image-rendering:auto;filter:saturate(1.06) contrast(1.03)} body.av-hd .card{box-shadow:0 10px 30px rgba(0,0,0,.35)} body.av-hd .card:hover{box-shadow:0 18px 50px rgba(139,92,246,.28)} html.av-hd{scroll-behavior:smooth}
  body.av-foco #stats, body.av-foco #apps, body.av-foco [data-pl-banner]{display:none!important}
  .av-recentes{display:flex;gap:10px;overflow-x:auto;padding:12px 0 4px;margin-top:8px}
  .av-recentes button{flex:0 0 auto;display:flex;align-items:center;gap:8px;padding:8px 12px;border-radius:12px;border:1px solid var(--line,#262634);background:var(--surface,#13131b);color:var(--text,#fff);cursor:pointer;font:600 13px Inter,sans-serif}
  .av-recentes img{width:34px;height:34px;border-radius:8px;object-fit:cover}
  .av-relogio{position:absolute;left:12px;bottom:12px;z-index:40;background:rgba(0,0,0,.55);color:#fff;border-radius:99px;padding:6px 12px;font:600 12.5px Inter,sans-serif;pointer-events:none}
  .av-pausa{position:absolute;left:50%;top:16px;transform:translateX(-50%);z-index:41;background:#1c1033;border:1px solid #8b5cf6;color:#fff;border-radius:14px;padding:10px 16px;font:600 14px Inter,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.5)}
  .av-busca{position:fixed;inset:0;z-index:9997;background:rgba(5,3,12,.6);backdrop-filter:blur(4px);display:flex;justify-content:center;align-items:flex-start;padding-top:12vh}
  .av-busca .bx{width:min(620px,94vw);background:#120c22;border:1px solid #3a2a66;border-radius:18px;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.6)}
  .av-busca input{width:100%;height:56px;border:0;background:transparent;color:#fff;padding:0 18px;font:17px Inter,sans-serif;outline:none;border-bottom:1px solid #2e2150}
  .av-busca .rs{max-height:52vh;overflow:auto}
  .av-busca .rs button{display:flex;gap:12px;align-items:center;width:100%;text-align:left;padding:10px 16px;border:0;background:transparent;color:#ece7f8;cursor:pointer;font:14px Inter,sans-serif}
  .av-busca .rs button.on,.av-busca .rs button:hover{background:#231a44}
  .av-busca .rs small{color:#9f93c0}
  .av-busca .dica{padding:8px 16px;color:#8f84b5;font:12px Inter,sans-serif}
  .av-botao{display:inline-flex;align-items:center;gap:6px;height:38px;padding:0 12px;border-radius:12px;border:1px solid var(--line2,#33334a);background:var(--surface,#13131b);color:var(--text,#fff);font:600 13.5px Inter,sans-serif;cursor:pointer;white-space:nowrap}
  .av-studio{position:fixed;top:0;right:0;bottom:0;width:min(420px,100vw);z-index:9996;background:#120c22;border-left:1px solid #3a2a66;color:#ece7f8;font:14px Inter,system-ui,sans-serif;display:flex;flex-direction:column;box-shadow:-20px 0 60px rgba(0,0,0,.5);transform:translateX(105%);transition:transform .25s}
  .av-studio.on{transform:none}
  .av-studio .cab{padding:16px 18px;border-bottom:1px solid #2e2150;display:flex;align-items:center;gap:10px;background:radial-gradient(140% 160% at 0 0,#3b1d7a,#120c22 70%)}
  .av-studio .cab h3{margin:0;font:800 18px "Space Grotesk",Inter,sans-serif}
  .av-studio .cab button{margin-left:auto}
  .av-studio .abas{display:flex;gap:4px;padding:10px 12px;flex-wrap:wrap;border-bottom:1px solid #2e2150}
  .av-studio .abas button{height:32px;padding:0 10px;border-radius:99px;border:1px solid #3a2a66;background:#1b1233;color:#d9d2f3;cursor:pointer;font:600 12.5px Inter,sans-serif}
  .av-studio .abas button.on{background:#8b5cf6;border-color:#8b5cf6;color:#fff}
  .av-studio .corpo{flex:1;overflow:auto;padding:14px 16px}
  .av-studio .pe{padding:12px 16px;border-top:1px solid #2e2150;display:flex;gap:8px;flex-wrap:wrap}
  .av-studio h4{margin:14px 0 8px;font:700 14.5px "Space Grotesk",Inter,sans-serif}
  .av-studio .op{display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:8px}
  .av-studio .op button{height:58px;border-radius:12px;border:2px solid transparent;color:#fff;cursor:pointer;font:700 11.5px Inter,sans-serif;text-shadow:0 1px 3px #000;background-size:cover}
  .av-studio .op button.sel{border-color:#fff;box-shadow:0 0 0 2px #8b5cf6}
  .av-studio label.lin{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:8px 0}
  .av-studio input[type=range]{flex:1}
  .av-studio .bt{height:36px;padding:0 14px;border-radius:10px;border:0;background:#8b5cf6;color:#fff;font:700 13px Inter,sans-serif;cursor:pointer}
  .av-studio .bt.sec{background:#231a44;border:1px solid #3a2a66}
  .av-studio .bt.ouro{background:linear-gradient(135deg,#f59e0b,#ec4899)}
  .av-studio .trava{background:#1b1233;border:1px dashed #6d4bc4;border-radius:14px;padding:14px;color:#d6cff0}
  .av-studio .plug{display:flex;gap:10px;align-items:flex-start;padding:10px;border:1px solid #2e2150;border-radius:12px;margin-bottom:8px;background:#170f2c}
  .av-studio .plug small{color:#9f93c0;display:block}
  .av-studio .chave{width:42px;height:24px;border-radius:99px;background:#3a2a66;border:0;position:relative;cursor:pointer;flex:0 0 auto;margin-left:auto}
  .av-studio .chave::after{content:"";position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff;transition:left .15s}
  .av-studio .chave.on{background:#22c55e}.av-studio .chave.on::after{left:21px}
  .av-studio .msg{font-size:13px;margin-top:8px;min-height:16px}.av-studio .msg.erro{color:#fca5a5}.av-studio .msg.ok{color:#86efac}
  .av-studio .mk{display:grid;gap:8px}
  .av-studio .mk div{display:flex;gap:10px;align-items:center;padding:8px;border:1px solid #2e2150;border-radius:12px;background:#170f2c}
  .av-studio .mk img,.av-studio .mk .ph{width:64px;height:40px;border-radius:8px;object-fit:cover;background:#231a44;flex:0 0 auto}
  .av-studio input.cp{width:100%;height:38px;border-radius:10px;border:1px solid #3a2a66;background:#0e0a1b;color:#fff;padding:0 10px;font:14px Inter,sans-serif;box-sizing:border-box}
  .av-studio input[type=color]{width:46px;height:32px;border:0;background:none;cursor:pointer}`;
  let estilo = null;
  function aplicar(v) {
    v = v || atual;
    if (!estilo) { estilo = document.createElement('style'); estilo.textContent = css; document.head.appendChild(estilo); }
    const pro = temPro(), max = temMax(), root = document.documentElement, body = document.body; if (!body) return;
    // fundo (Pro: tema pronto, cor ou imagem; Pro Max: também vídeo)
    let f = $('#av-fundo');
    const tipo = !pro ? 'padrao' : v.fundo.tipo === 'video' && !max ? 'padrao' : v.fundo.tipo;
    if (tipo === 'padrao') { if (f) f.remove(); body.classList.remove('av-tem-fundo'); root.classList.remove('av-tem-fundo'); }
    else {
      if (!f) { f = document.createElement('div'); f.id = 'av-fundo'; body.prepend(f); }
      f.style.setProperty('--av-escurecer', v.fundo.escurecer || 0);
      f.style.filter = v.fundo.desfoque ? `blur(${v.fundo.desfoque}px)` : '';
      const chave = tipo + '|' + (tipo === 'preset' ? v.fundo.preset : tipo === 'cor' ? v.fundo.cor : (v.fundo.midia || '').length + ':' + (v.fundo.midia || '').slice(-40));
      if (f.dataset.chave !== chave) {
        f.dataset.chave = chave; f.innerHTML = ''; f.style.background = '';
        if (tipo === 'preset') f.style.background = (PRESETS[v.fundo.preset] || PRESETS.aurora)[1];
        else if (tipo === 'cor') f.style.background = v.fundo.cor;
        else if (tipo === 'imagem' && v.fundo.midia) f.style.background = `center/cover no-repeat url("${v.fundo.midia}")`;
        else if (tipo === 'video' && v.fundo.midia) { const vd = document.createElement('video'); vd.src = v.fundo.midia; vd.muted = true; vd.loop = true; vd.autoplay = true; vd.playsInline = true; f.appendChild(vd); vd.play().catch(() => {}); }
      }
      body.classList.add('av-tem-fundo'); root.classList.add('av-tem-fundo');
    }
    // cores, fonte e cantos (Pro Max)
    ['accent', 'accent2', 'bg', 'surface', 'text'].forEach(k => { if (max && v.cores[k]) root.style.setProperty('--' + k, v.cores[k]); else root.style.removeProperty('--' + k); });
    if (max && v.cores.surface) root.style.setProperty('--surface2', v.cores.surface); else root.style.removeProperty('--surface2');
    if (max && v.cantos !== 14) root.style.setProperty('--radius', v.cantos + 'px'); else root.style.removeProperty('--radius');
    const fonte = max ? v.fonte : 'padrao';
    if (FONTE_URL[fonte] && !document.getElementById('av-fonte-' + fonte)) { const l = document.createElement('link'); l.id = 'av-fonte-' + fonte; l.rel = 'stylesheet'; l.href = FONTE_URL[fonte]; document.head.appendChild(l); }
    body.style.fontFamily = fonte === 'padrao' ? '' : FONTES[fonte][1];
    aplicarIcones(max ? v.icones : { pack: 'padrao', logo: '' });
    aplicarCards(pro ? v.cards : null, max);
    // plugins (Pro Max)
    const P = max ? v.plugins || {} : {};
    body.classList.toggle('av-hd', !!P.hd); root.classList.toggle('av-hd', !!P.hd);
    try { P.hd ? localStorage.setItem('arcadia.plugin.hd', '1') : localStorage.removeItem('arcadia.plugin.hd'); } catch (e) {}
    body.classList.toggle('av-foco', !!P.foco);
    particulas(P.particulas ? v.particulas : 'nenhuma');
    recentes(!!P.recentes);
    plugAtivos = P;
  }
  let plugAtivos = {};
  const logoOriginal = {};
  function aplicarIcones(ic) {
    const pack = ICONES[ic.pack] || ICONES.padrao, mark = $('.logo-mark');
    if (mark) { if (!('html' in logoOriginal)) logoOriginal.html = mark.innerHTML; mark.innerHTML = ic.logo ? `<img src="${ic.logo}" alt="" style="width:100%;height:100%;border-radius:inherit;object-fit:cover">` : pack.logo || logoOriginal.html; }
    const criar = $('a.criar'); if (criar) { if (!criar.firstChild || criar.firstChild.nodeType !== 3) criar.prepend(document.createTextNode('')); criar.firstChild.nodeValue = pack.criar; criar.classList.toggle('com-emoji', !!pack.criar); }
    document.querySelectorAll('.section-head h2').forEach(h => {
      if (!h.dataset.avOriginal) h.dataset.avOriginal = h.textContent.trim();
      const o = h.dataset.avOriginal, base = o.replace(/^[^\p{L}]+/u, ''), e = pack.secoes[base]; h.textContent = e ? e + ' ' + base : o;
    });
  }

  /* ---------------- cards dos jogos ---------------- */
  // [nome, só Pro Max]
  const ESTILOS_CARD = { padrao: ['Padrão', false], vidro: ['Vidro', false], neon: ['Neon', false], minimal: ['Minimal', false], retro: ['Retrô', false], holo: ['Holográfico', true], poster: ['Pôster', true] };
  const EFEITOS_CARD = { levantar: 'Levantar', zoom: 'Zoom na capa', inclinar: 'Inclinar 3D', brilho: 'Brilhar', nenhum: 'Nada' };
  function cssCards(k, max) {
    const A = 'var(--accent,#8b5cf6)', S = 'body.av-cards .card:not(.soon)';
    const e = {
      padrao: '',
      vidro: `${S}{background:rgba(255,255,255,.06);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border-color:rgba(255,255,255,.14)}`,
      neon: `${S}{border-color:${A};box-shadow:0 0 14px color-mix(in srgb,${A} 45%,transparent)}${S}:hover{box-shadow:0 0 28px color-mix(in srgb,${A} 70%,transparent)}`,
      minimal: `${S}{background:transparent;border-color:transparent;box-shadow:none}${S} .card-cover{border-radius:14px}${S} .card-body{padding:10px 4px 6px}`,
      retro: `${S}{border:3px solid #000;border-radius:4px;box-shadow:6px 6px 0 ${A}}${S}:hover{box-shadow:9px 9px 0 ${A};transform:translate(-3px,-3px)}${S} h3{text-transform:uppercase;letter-spacing:1px}`,
      holo: `${S}{border:2px solid transparent;background:linear-gradient(var(--surface,#13131b),var(--surface,#13131b)) padding-box,linear-gradient(135deg,#22d3ee,#a78bfa,#f472b6,#fbbf24) border-box}${S}:hover{filter:saturate(1.15)}`,
      poster: `${S} .card-cover{aspect-ratio:3/4!important}${S} .card-body{position:relative;margin-top:-90px;background:linear-gradient(transparent,rgba(0,0,0,.92) 40%);padding-top:40px}${S} p{display:none}`,
    };
    let t = e[k.estilo === 'holo' || k.estilo === 'poster' ? (max ? k.estilo : 'padrao') : k.estilo] || '';
    if (max) {
      if (k.fundo) t += `${S}{background-color:${k.fundo}}`;
      if (k.borda || k.larguraBorda !== 1) t += `${S}{border-style:solid;border-width:${k.larguraBorda}px;${k.borda ? 'border-color:' + k.borda : ''}}`;
      if (k.brilho) t += `${S}{box-shadow:0 0 ${k.brilho}px color-mix(in srgb,${k.borda || A} 60%,transparent)}`;
      if (k.cantos !== 18) t += `${S}{border-radius:${k.cantos}px}`;
      if (k.tamanho !== 285) t += `body.av-cards .grid{grid-template-columns:repeat(auto-fill,minmax(min(${k.tamanho}px,100%),1fr))}`;
      if (k.titulo !== 19) t += `${S} h3{font-size:${k.titulo}px}`;
      if (k.capa !== '16/9') t += `${S} .card-cover{aspect-ratio:${k.capa}}`;
      if (!k.descricao) t += `${S} .card-body p{display:none}`;
      if (k.efeito === 'zoom') t += `${S}:hover{transform:none}${S}:hover .card-cover img{transform:scale(1.14)}`;
      if (k.efeito === 'brilho') t += `${S}:hover{transform:none;box-shadow:0 0 34px color-mix(in srgb,${A} 70%,transparent)}`;
      if (k.efeito === 'nenhum') t += `${S}:hover{transform:none;box-shadow:none}${S}:hover .card-cover img{transform:none}`;
      if (k.efeito === 'inclinar') t += `${S}{transform-style:preserve-3d;will-change:transform}${S}:hover{transition:transform .08s}`;
    }
    return t;
  }
  let inclinar = false;
  function aplicarCards(k, max) {
    let st = $('#av-cards');
    const t = k ? cssCards(k, max) : '';
    document.body.classList.toggle('av-cards', !!t);
    if (!t) { if (st) st.remove(); inclinar = false; return; }
    if (!st) { st = document.createElement('style'); st.id = 'av-cards'; document.head.appendChild(st); }
    if (st.textContent !== t) st.textContent = t;
    inclinar = !!(max && k.efeito === 'inclinar');
  }
  // efeito "inclinar 3D": o card segue o mouse
  document.addEventListener('pointermove', ev => {
    if (!inclinar || ev.pointerType !== 'mouse') return;
    const c = ev.target.closest && ev.target.closest('.card:not(.soon)');
    document.querySelectorAll('.card[data-av-incl]').forEach(x => { if (x !== c) { x.style.transform = ''; delete x.dataset.avIncl; } });
    if (!c) return;
    const r = c.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width - .5, y = (ev.clientY - r.top) / r.height - .5;
    c.dataset.avIncl = '1'; c.style.transform = `perspective(700px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg) translateY(-4px)`;
  });

  /* ---------------- plugins ---------------- */
  // partículas no fundo
  let cvP = null, rafP = 0, tipoP = 'nenhuma', genP = 0;
  function particulas(tipo) {
    if (tipo === tipoP) return; tipoP = tipo; cancelAnimationFrame(rafP); const meu = ++genP;
    if (tipo === 'nenhuma' || !PARTICULAS[tipo]) { if (cvP) cvP.remove(); cvP = null; return; }
    if (!cvP) { cvP = document.createElement('canvas'); cvP.id = 'av-particulas'; const fu = $('#av-fundo'); fu ? fu.after(cvP) : document.body.prepend(cvP); }
    const g = cvP.getContext('2d'), N = innerWidth < 700 ? 40 : 80, ps = [];
    const tam = () => { cvP.width = innerWidth; cvP.height = innerHeight; }; tam(); addEventListener('resize', tam);
    const cores = ['#f472b6', '#fbbf24', '#34d399', '#60a5fa', '#a78bfa'];
    for (let i = 0; i < N; i++) ps.push({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: Math.random() * 2.2 + .6, v: Math.random() * .6 + .2, f: Math.random() * 6.28, c: cores[i % 5] });
    const passo = () => {
      if (meu !== genP) return;
      g.clearRect(0, 0, cvP.width, cvP.height);
      for (const p of ps) {
        p.f += .02;
        if (tipo === 'estrelas') { g.globalAlpha = .4 + .6 * Math.abs(Math.sin(p.f)); g.fillStyle = '#fff'; g.beginPath(); g.arc(p.x, p.y, p.r * .7, 0, 6.28); g.fill(); }
        else if (tipo === 'neve') { p.y += p.v; p.x += Math.sin(p.f) * .4; g.globalAlpha = .8; g.fillStyle = '#fff'; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.28); g.fill(); }
        else if (tipo === 'vagalumes') { p.x += Math.cos(p.f) * .5; p.y += Math.sin(p.f * .7) * .5; g.globalAlpha = .5 + .5 * Math.sin(p.f * 2); g.fillStyle = '#fde047'; g.shadowBlur = 10; g.shadowColor = '#facc15'; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.28); g.fill(); g.shadowBlur = 0; }
        else if (tipo === 'bolhas') { p.y -= p.v; g.globalAlpha = .5; g.strokeStyle = '#93c5fd'; g.beginPath(); g.arc(p.x, p.y, p.r * 3, 0, 6.28); g.stroke(); }
        else { p.y += p.v * 1.6; p.x += Math.sin(p.f) * .8; g.globalAlpha = .9; g.fillStyle = p.c; g.save(); g.translate(p.x, p.y); g.rotate(p.f); g.fillRect(-p.r * 1.5, -p.r, p.r * 3, p.r * 2); g.restore(); }
        if (p.y > innerHeight + 10) { p.y = -10; p.x = Math.random() * innerWidth; } if (p.y < -20) { p.y = innerHeight + 10; p.x = Math.random() * innerWidth; }
      }
      g.globalAlpha = 1; rafP = document.hidden ? setTimeout(() => requestAnimationFrame(passo), 500) : requestAnimationFrame(passo);
    };
    passo();
  }
  // continuar jogando: guarda os últimos jogos abertos (pelos botões Jogar)
  const LS_REC = 'arcadia.recentes';
  document.addEventListener('click', ev => {
    const b = ev.target.closest && ev.target.closest('[data-jogar],[data-jogar-p]'); if (!b) return;
    const card = b.closest('article,.hero,.card') || b.parentNode, nome = (card && (card.querySelector('h3,h2') || {}).textContent || '').trim(), img = card && card.querySelector('img');
    let l = []; try { l = JSON.parse(localStorage.getItem(LS_REC)) || []; } catch (e) {}
    const k = b.dataset.jogar ? 'j:' + b.dataset.jogar : 'p:' + b.dataset.jogarP;
    l = [{ k, nome: nome.slice(0, 50) || 'Jogo', img: img && img.src && img.src.length < 3000 ? img.src : '' }].concat(l.filter(x => x.k !== k)).slice(0, 8);
    try { localStorage.setItem(LS_REC, JSON.stringify(l)); } catch (e) {}
    setTimeout(() => recentes(!!plugAtivos.recentes), 50);
  }, true);
  function recentes(ligado) {
    let el = $('#av-recentes'); const main = $('main');
    if (!ligado || !main) { if (el) el.remove(); return; }
    let l = []; try { l = JSON.parse(localStorage.getItem(LS_REC)) || []; } catch (e) {}
    if (!l.length) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('div'); el.id = 'av-recentes'; el.className = 'av-recentes'; main.prepend(el); }
    el.innerHTML = '<span style="align-self:center;color:var(--muted,#9696ab);font:600 13px Inter,sans-serif;white-space:nowrap">🕘 Continuar:</span>' + l.map(x => `<button data-av-rec="${esc(x.k)}">${x.img ? `<img src="${esc(x.img)}" alt="">` : '🎮'}${esc(x.nome)}</button>`).join('');
    el.querySelectorAll('[data-av-rec]').forEach(b => b.onclick = () => {
      const k = b.dataset.avRec, alvo = k[0] === 'j' ? document.querySelector(`[data-jogar="${CSS.escape(k.slice(2))}"]`) : document.querySelector(`[data-jogar-p="${CSS.escape(k.slice(2))}"]`);
      if (alvo) alvo.click(); else toast('Esse jogo não está mais na lista.');
    });
  }
  // relógio de jogo + lembrete de pausa (usa o #player da página)
  let tmRel = 0;
  function vigiarPlayer() {
    const pl = $('#player'); if (!pl) return;
    new MutationObserver(() => {
      const aberto = pl.classList.contains('open'); clearInterval(tmRel); pl.querySelectorAll('.av-relogio,.av-pausa').forEach(x => x.remove());
      if (!aberto || !plugAtivos.relogio) return;
      const ini = Date.now(), r = document.createElement('div'); r.className = 'av-relogio'; pl.appendChild(r); let avisos = 0;
      const tick = () => { const m = Math.floor((Date.now() - ini) / 60000), s = Math.floor((Date.now() - ini) / 1000) % 60; r.textContent = `⏰ ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })} · jogando há ${m}:${String(s).padStart(2, '0')}`;
        if (m >= 45 * (avisos + 1)) { avisos++; const p = document.createElement('div'); p.className = 'av-pausa'; p.textContent = `🧃 ${m} minutos de jogo. Que tal uma pausa rápida?`; pl.appendChild(p); setTimeout(() => p.remove(), 10000); } };
      tick(); tmRel = setInterval(tick, 1000);
    }).observe(pl, { attributes: true, attributeFilter: ['class'] });
  }
  // pesquisa aprimorada (Ctrl+K ou /)
  const norm = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function distancia(a, b) { if (Math.abs(a.length - b.length) > 3) return 9; const d = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t; } } return d[b.length]; }
  function pontuar(q, texto) {
    const t = norm(texto); if (!q) return 1; if (t.includes(q)) return 100 - t.indexOf(q);
    let pts = 0; for (const p of q.split(/\s+/).filter(Boolean)) { const ws = t.split(/[^a-z0-9]+/); if (ws.some(w => w.startsWith(p))) pts += 30; else if (ws.some(w => distancia(p, w.slice(0, p.length + 1)) <= (p.length > 5 ? 2 : 1))) pts += 18; else return 0; }
    return pts;
  }
  function itensBusca() {
    const l = [], visto = new Set();
    (window.JOGOS || []).forEach(j => { if (!visto.has('j:' + j.id)) { visto.add('j:' + j.id); l.push({ k: 'j:' + j.id, nome: j.nome, sub: [j.genero, j.subgenero, (j.tags || []).join(' ')].filter(Boolean).join(' · '), texto: [j.nome, j.genero, j.subgenero, j.descricao, (j.tags || []).join(' ')].join(' '), img: '' }); } });
    document.querySelectorAll('[data-jogar-p]').forEach(b => { const k = 'p:' + b.dataset.jogarP; if (visto.has(k)) return; visto.add(k); const c = b.closest('article') || b.parentNode; l.push({ k, nome: (c.querySelector('h3') || {}).textContent || 'Jogo', sub: 'Jogo de player', texto: c.textContent, img: (c.querySelector('img') || {}).src || '' }); });
    return l;
  }
  function abrirBusca() {
    if ($('.av-busca')) return;
    const o = document.createElement('div'); o.className = 'av-busca';
    o.innerHTML = '<div class="bx"><input placeholder="🔎 Buscar qualquer jogo (pode errar a digitação)…" aria-label="Buscar"><div class="rs"></div><div class="dica">↑ ↓ escolher · Enter jogar · Esc fechar · Pesquisa aprimorada (Pro Max)</div></div>';
    document.body.appendChild(o);
    const inp = o.querySelector('input'), rs = o.querySelector('.rs'), itens = itensBusca(); let sel = 0, lista = [];
    const fechar = () => o.remove();
    const mostrar = () => { const q = norm(inp.value.trim()); lista = itens.map(x => ({ x, p: pontuar(q, x.texto) })).filter(y => y.p > 0).sort((a, b) => b.p - a.p).slice(0, 12).map(y => y.x); sel = Math.min(sel, Math.max(0, lista.length - 1));
      rs.innerHTML = lista.length ? lista.map((x, i) => `<button data-i="${i}" class="${i === sel ? 'on' : ''}">🎮<span><b>${esc(x.nome)}</b><br><small>${esc(x.sub)}</small></span></button>`).join('') : '<div class="dica">Nada encontrado.</div>';
      rs.querySelectorAll('button').forEach(b => b.onclick = () => abrirItem(lista[+b.dataset.i])); };
    const abrirItem = x => { if (!x) return; fechar(); const alvo = x.k[0] === 'j' ? document.querySelector(`[data-detalhes="${CSS.escape(x.k.slice(2))}"]`) || document.querySelector(`[data-jogar="${CSS.escape(x.k.slice(2))}"]`) : document.querySelector(`[data-jogar-p="${CSS.escape(x.k.slice(2))}"]`); if (alvo) alvo.click(); };
    inp.oninput = () => { sel = 0; mostrar(); };
    inp.onkeydown = e => { if (e.key === 'ArrowDown') { sel = Math.min(lista.length - 1, sel + 1); mostrar(); e.preventDefault(); } else if (e.key === 'ArrowUp') { sel = Math.max(0, sel - 1); mostrar(); e.preventDefault(); } else if (e.key === 'Enter') abrirItem(lista[sel]); else if (e.key === 'Escape') fechar(); };
    o.addEventListener('mousedown', e => { if (e.target === o) fechar(); });
    mostrar(); inp.focus();
  }
  const digitando = e => { const t = e.target; return t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)); };
  document.addEventListener('keydown', e => {
    if (!temMax()) return;
    if (plugAtivos.pesquisa && ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !digitando(e)))) { e.preventDefault(); abrirBusca(); return; }
    if (!plugAtivos.atalhos || digitando(e) || e.ctrlKey || e.metaKey || e.altKey) return;
    if ($('#player.open')) return;
    if (e.key === '/' ) { e.preventDefault(); const b = $('#busca'); if (b) b.focus(); }
    else if (e.key === 'r' || e.key === 'R') { const bs = [...document.querySelectorAll('[data-jogar]')]; if (bs.length) bs[Math.floor(Math.random() * bs.length)].click(); }
    else if (e.key === 't' || e.key === 'T') scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------------- 🎨 Studio de customização ---------------- */
  let painel = null, abaS = 'fundo', mk = [];
  function toast(t) { let d = $('#av-toast'); if (!d) { d = document.createElement('div'); d.id = 'av-toast'; d.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:9999;background:#1c1033;border:1px solid #8b5cf6;color:#fff;padding:10px 16px;border-radius:12px;font:600 14px Inter,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.5);max-width:92vw;transition:opacity .3s'; document.body.appendChild(d); } d.textContent = t; d.style.opacity = 1; clearTimeout(d._t); d._t = setTimeout(() => { d.style.opacity = 0; }, 3500); }
  function msgS(t, ok) { const m = $('#av-msg'); if (m) { m.textContent = t || ''; m.className = 'msg ' + (ok ? 'ok' : t ? 'erro' : ''); } }
  function abrirStudio(aba) {
    if (!temPro()) { if (C() && C().planos) C().planos('loja'); return; }
    rascunho = JSON.parse(JSON.stringify(atual)); abaS = aba || 'fundo';
    if (!painel) { painel = document.createElement('div'); painel.className = 'av-studio'; document.body.appendChild(painel); if (!estilo) aplicar(atual); }
    renderStudio(); requestAnimationFrame(() => painel.classList.add('on')); if (window.ArcadiaMenu) ArcadiaMenu.folha.abriu(peloVoltar);
  }
  function fecharStudio(salvar) {
    if (!painel) return;
    if (salvar) { guardar(rascunho); msgS(''); } else aplicar(atual);
    painel.classList.remove('on'); rascunho = null; if (window.ArcadiaMenu) ArcadiaMenu.folha.fechou(peloVoltar);
  }
  const peloVoltar = () => fecharStudio(false);
  const trava = (t) => `<div class="trava"><b>💎 Só no Pro Max</b><p style="margin:6px 0 10px">${t}</p><button class="bt ouro" data-av-planos>Ver o Pro Max</button></div>`;
  function renderStudio() {
    const v = rascunho, max = temMax();
    const abas = [['fundo', '🖼️ Fundo'], ['cards', '🃏 Cards'], ['cores', '🎨 Cores'], ['icones', '✨ Ícones'], ['plugins', '🧩 Plugins'], ['marketplace', '🛍️ Marketplace']];
    let c = '';
    if (abaS === 'fundo') {
      c = `<h4>Tema pronto</h4><div class="op">${Object.entries(PRESETS).map(([k, [n, bg]]) => `<button data-preset="${k}" class="${v.fundo.tipo === 'preset' && v.fundo.preset === k ? 'sel' : ''}" style="background:${bg}">${n}</button>`).join('')}</div>
        <h4>Ou</h4><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          <button class="bt sec" data-fundo="padrao">↺ Padrão</button>
          <label class="bt sec" style="display:inline-flex;align-items:center;gap:6px">Cor <input type="color" id="av-cor-fundo" value="${esc(v.fundo.cor)}"></label>
          <label class="bt sec" style="display:inline-flex;align-items:center;cursor:pointer">📷 Imagem<input type="file" id="av-img" accept="image/*" hidden></label>
          ${max ? '<label class="bt ouro" style="display:inline-flex;align-items:center;cursor:pointer">🎬 Vídeo (até 10 s)<input type="file" id="av-vid" accept="video/*" hidden></label>' : '<button class="bt sec" data-av-planos title="Pro Max">🎬 Vídeo · Pro Max</button>'}</div>
        ${v.fundo.tipo !== 'padrao' ? `<label class="lin">Escurecer <input type="range" min="0" max="0.9" step="0.05" id="av-esc" value="${v.fundo.escurecer}"></label><label class="lin">Desfocar <input type="range" min="0" max="20" step="1" id="av-desf" value="${v.fundo.desfoque}"></label>` : ''}
        <p style="color:#9f93c0;font-size:12.5px">O fundo só aparece para você, neste aparelho e nos outros em que entrar.</p>`;
    } else if (abaS === 'cards') {
      const k = v.cards;
      c = `<h4>Estilo dos cards dos jogos</h4><div class="op">${Object.entries(ESTILOS_CARD).map(([e, [n, so]]) => `<button data-card-estilo="${e}" class="${k.estilo === e ? 'sel' : ''}" style="background:#231a44" ${so && !max ? 'disabled title="Pro Max"' : ''}>${n}${so && !max ? ' 🔒' : ''}</button>`).join('')}</div>
        ${max ? `<h4>Ajuste fino (Pro Max)</h4>
        <label class="lin">Cor da borda<span><input type="color" data-card-cor="borda" value="${esc(k.borda || '#33334a')}"> <button class="bt sec" style="height:28px;padding:0 8px" data-card-limpar="borda">↺</button></span></label>
        <label class="lin">Fundo do card<span><input type="color" data-card-cor="fundo" value="${esc(k.fundo || '#13131b')}"> <button class="bt sec" style="height:28px;padding:0 8px" data-card-limpar="fundo">↺</button></span></label>
        <label class="lin">Espessura da borda <input type="range" min="0" max="4" data-card-num="larguraBorda" value="${k.larguraBorda}"></label>
        <label class="lin">Brilho em volta <input type="range" min="0" max="30" data-card-num="brilho" value="${k.brilho}"></label>
        <label class="lin">Cantos <input type="range" min="0" max="30" data-card-num="cantos" value="${k.cantos}"></label>
        <label class="lin">Tamanho dos cards <input type="range" min="200" max="420" step="5" data-card-num="tamanho" value="${k.tamanho}"></label>
        <label class="lin">Tamanho do título <input type="range" min="14" max="26" data-card-num="titulo" value="${k.titulo}"></label>
        <h4>Formato da capa</h4><div class="op">${[['16/9', 'Larga'], ['4/3', 'Média'], ['1/1', 'Quadrada'], ['3/4', 'Pôster']].map(([a, n]) => `<button data-card-capa="${a}" class="${k.capa === a ? 'sel' : ''}" style="background:#231a44">${n}</button>`).join('')}</div>
        <h4>Ao passar o mouse</h4><div class="op">${Object.entries(EFEITOS_CARD).map(([e, n]) => `<button data-card-efeito="${e}" class="${k.efeito === e ? 'sel' : ''}" style="background:#231a44">${n}</button>`).join('')}</div>
        <div class="plug" style="margin-top:12px"><span><b>Mostrar a descrição</b><small>Desligado, o card fica só com capa, nome e botões.</small></span><button class="chave ${k.descricao ? 'on' : ''}" data-card-desc aria-label="Mostrar a descrição"></button></div>` : trava('Cor e espessura da borda, brilho, cantos, tamanho, formato da capa, efeito ao passar o mouse e mais.')}`;
    } else if (abaS === 'cores') {
      c = max ? `<h4>Cores</h4>${[['accent', 'Destaque', '#8b5cf6'], ['accent2', 'Destaque 2', '#22d3ee'], ['bg', 'Fundo da página', '#0a0a0f'], ['surface', 'Cartões', '#13131b'], ['text', 'Texto', '#ececf3']].map(([k, n, p]) => `<label class="lin">${n}<span><input type="color" data-cor="${k}" value="${esc(v.cores[k] || p)}"> <button class="bt sec" style="height:28px;padding:0 8px" data-cor-limpar="${k}">↺</button></span></label>`).join('')}
        <h4>Fonte</h4><div class="op">${Object.entries(FONTES).map(([k, [n, f]]) => `<button data-fonte="${k}" class="${v.fonte === k ? 'sel' : ''}" style="background:#231a44;font-family:${esc(f)}">${n}</button>`).join('')}</div>
        <label class="lin">Cantos arredondados <input type="range" min="0" max="28" id="av-cantos" value="${v.cantos}"></label>` : trava('Mude as cores, a fonte e os cantos da Arcádia inteira.');
    } else if (abaS === 'icones') {
      c = max ? `<h4>Pacote de ícones</h4><div class="op">${Object.entries(ICONES).map(([k, p]) => `<button data-icones="${k}" class="${v.icones.pack === k ? 'sel' : ''}" style="background:#231a44">${p.criar} ${p.nome}</button>`).join('')}</div>
        <h4>Logo próprio</h4><div style="display:flex;gap:8px;flex-wrap:wrap"><label class="bt sec" style="display:inline-flex;align-items:center;cursor:pointer">🖼️ Enviar logo<input type="file" id="av-logo" accept="image/*" hidden></label>${v.icones.logo ? '<button class="bt sec" data-logo-tirar>Tirar logo</button>' : ''}</div>` : trava('Troque os ícones da Arcádia e use um logo seu.');
    } else if (abaS === 'plugins') {
      c = max ? `<p style="color:#9f93c0;font-size:12.5px;margin-top:0">Ligue o que quiser. Os plugins só mudam a Arcádia para você.</p>${Object.entries(PLUGINS).map(([k, [n, d]]) => `<div class="plug"><span><b>${n}</b><small>${d}</small>${k === 'particulas' && v.plugins.particulas ? `<span class="op" style="margin-top:8px">${Object.entries(PARTICULAS).map(([pk, pn]) => `<button data-part="${pk}" class="${v.particulas === pk ? 'sel' : ''}" style="background:#231a44;height:34px">${pn}</button>`).join('')}</span>` : ''}</span><button class="chave ${v.plugins[k] ? 'on' : ''}" data-plug="${k}" aria-label="Ligar ${esc(n)}"></button></div>`).join('')}` : trava('Plugins: pesquisa aprimorada, visual HD, modo foco, relógio de jogo, continuar jogando, partículas e atalhos.');
    } else {
      c = max ? `<h4>Publicar o meu visual</h4><input class="cp" id="av-nome" maxlength="40" placeholder="Nome do visual" value="${esc(v.nome || '')}"><div style="margin-top:8px"><button class="bt ouro" id="av-publicar">🛍️ Publicar no Marketplace</button></div>
        <p style="color:#9f93c0;font-size:12.5px">Imagens e vídeos passam pela verificação automática de segurança antes de aparecer para os outros.</p>
        <h4>Visuais da comunidade</h4><div class="mk" id="av-mk"><span style="color:#9f93c0">Carregando…</span></div>` : trava('Use e publique visuais no Marketplace de customização.');
    }
    painel.innerHTML = `<div class="cab"><span style="font-size:22px">🎨</span><div><h3>Studio de customização</h3><small style="color:#b7aedb">${max ? 'Pro Max: customize tudo' : 'Pro: mude o fundo · Pro Max libera tudo'}</small></div><button class="bt sec" id="av-fechar">✕</button></div>
      <div class="abas">${abas.map(([k, n]) => `<button data-abaS="${k}" class="${abaS === k ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="corpo">${c}<div class="msg" id="av-msg"></div></div>
      <div class="pe"><button class="bt" id="av-salvar">Salvar</button><button class="bt sec" id="av-cancelar">Cancelar</button><button class="bt sec" id="av-resetar" style="margin-left:auto">Voltar ao padrão</button></div>`;
    ligarStudio();
    if (abaS === 'marketplace' && max) carregarMk();
  }
  const mexer = fn => { fn(rascunho); aplicar(rascunho); renderStudio(); };
  function ligarStudio() {
    const P = painel, q = s => P.querySelector(s), qa = s => P.querySelectorAll(s);
    q('#av-fechar').onclick = () => fecharStudio(false); q('#av-cancelar').onclick = () => fecharStudio(false);
    q('#av-salvar').onclick = () => { fecharStudio(true); toast('🎨 Visual salvo'); };
    q('#av-resetar').onclick = () => { if (confirm('Voltar a Arcádia ao visual padrão?')) { rascunho = padrao(); aplicar(rascunho); renderStudio(); } };
    qa('[data-abaS]').forEach(b => b.onclick = () => { abaS = b.dataset.abas; renderStudio(); });
    qa('[data-av-planos]').forEach(b => b.onclick = () => { fecharStudio(false); C() && C().planos && C().planos('loja'); });
    qa('[data-preset]').forEach(b => b.onclick = () => mexer(v => { v.fundo.tipo = 'preset'; v.fundo.preset = b.dataset.preset; }));
    qa('[data-fundo]').forEach(b => b.onclick = () => mexer(v => { v.fundo.tipo = 'padrao'; v.fundo.midia = ''; }));
    const cor = q('#av-cor-fundo'); if (cor) cor.oninput = () => { rascunho.fundo.tipo = 'cor'; rascunho.fundo.cor = cor.value; rascunho.fundo.midia = ''; aplicar(rascunho); };
    const esc0 = q('#av-esc'); if (esc0) esc0.oninput = () => { rascunho.fundo.escurecer = +esc0.value; aplicar(rascunho); };
    const desf = q('#av-desf'); if (desf) desf.oninput = () => { rascunho.fundo.desfoque = +desf.value; aplicar(rascunho); };
    const img = q('#av-img'); if (img) img.onchange = async () => { const f = img.files[0]; if (!f) return; try { msgS('Preparando imagem…', true); const d = await reduzirImagem(f, 1920, 1200000); mexer(v => { v.fundo.tipo = 'imagem'; v.fundo.midia = d; }); } catch (e) { msgS(e.message); } };
    const vid = q('#av-vid'); if (vid) vid.onchange = async () => { const f = vid.files[0]; if (!f) return; try { msgS('Preparando vídeo…', true); const d = await prepararVideoFundo(f); mexer(v => { v.fundo.tipo = 'video'; v.fundo.midia = d; }); } catch (e) { msgS(e.message); } };
    qa('[data-cor]').forEach(i => i.oninput = () => { rascunho.cores[i.dataset.cor] = i.value; aplicar(rascunho); });
    qa('[data-cor-limpar]').forEach(b => b.onclick = () => mexer(v => { delete v.cores[b.dataset.corLimpar]; }));
    qa('[data-fonte]').forEach(b => b.onclick = () => mexer(v => { v.fonte = b.dataset.fonte; }));
    const cantos = q('#av-cantos'); if (cantos) cantos.oninput = () => { rascunho.cantos = +cantos.value; aplicar(rascunho); };
    qa('[data-icones]').forEach(b => b.onclick = () => mexer(v => { v.icones.pack = b.dataset.icones; }));
    qa('[data-card-estilo]').forEach(b => b.onclick = () => mexer(v => { v.cards.estilo = b.dataset.cardEstilo; }));
    qa('[data-card-cor]').forEach(i => i.oninput = () => { rascunho.cards[i.dataset.cardCor] = i.value; aplicar(rascunho); });
    qa('[data-card-limpar]').forEach(b => b.onclick = () => mexer(v => { v.cards[b.dataset.cardLimpar] = ''; }));
    qa('[data-card-num]').forEach(i => i.oninput = () => { rascunho.cards[i.dataset.cardNum] = +i.value; aplicar(rascunho); });
    qa('[data-card-capa]').forEach(b => b.onclick = () => mexer(v => { v.cards.capa = b.dataset.cardCapa; }));
    qa('[data-card-efeito]').forEach(b => b.onclick = () => mexer(v => { v.cards.efeito = b.dataset.cardEfeito; }));
    const cd = q('[data-card-desc]'); if (cd) cd.onclick = () => mexer(v => { v.cards.descricao = !v.cards.descricao; });
    const logo = q('#av-logo'); if (logo) logo.onchange = async () => { const f = logo.files[0]; if (!f) return; try { const d = await reduzirImagem(f, 96, 55000, true); mexer(v => { v.icones.logo = d; }); } catch (e) { msgS(e.message); } };
    const lt = q('[data-logo-tirar]'); if (lt) lt.onclick = () => mexer(v => { v.icones.logo = ''; });
    qa('[data-plug]').forEach(b => b.onclick = () => mexer(v => { v.plugins[b.dataset.plug] = !v.plugins[b.dataset.plug]; }));
    qa('[data-part]').forEach(b => b.onclick = () => mexer(v => { v.particulas = b.dataset.part; }));
    const pub = q('#av-publicar'); if (pub) pub.onclick = async () => {
      const nome = q('#av-nome').value.trim(); if (nome.length < 2) return msgS('Dê um nome ao visual.');
      rascunho.nome = nome; pub.disabled = true;
      try { const capa = await capaDoVisual(rascunho); const r = await C().api('publicarConteudo', { tipo: 'visual', nome, descricao: 'Visual da Arcádia', genero: 'visual', dados: JSON.stringify(rascunho), capa }); msgS('Publicado! ' + ((r.moderacao && r.moderacao.texto) || ''), true); carregarMk(); }
      catch (e) { msgS(e.message); } finally { pub.disabled = false; }
    };
  }
  async function carregarMk() {
    const el = painel && painel.querySelector('#av-mk'); if (!el) return;
    try {
      const r = await C().api('listarConteudo', { tipo: 'visual' }); mk = r.conteudos || [];
      el.innerHTML = mk.length ? mk.map(x => `<div>${x.capa ? `<img src="${esc(x.capa)}" alt="">` : '<span class="ph"></span>'}<span style="flex:1"><b>${esc(x.nome)}</b><br><small style="color:#9f93c0">por ${esc(x.autor || '')} · ${x.jogadas || 0} usos</small></span><button class="bt" data-usar-v="${esc(x.id)}">Usar</button></div>`).join('') : '<span style="color:#9f93c0">Nenhum visual ainda. Publique o primeiro!</span>';
      el.querySelectorAll('[data-usar-v]').forEach(b => b.onclick = async () => { b.disabled = true; try { await usarDoMarketplace(b.dataset.usarV, true); renderStudio(); } catch (e) { msgS(e.message); b.disabled = false; } });
    } catch (e) { el.textContent = e.message; }
  }
  // usar um visual do Marketplace (Pro Max)
  async function usarDoMarketplace(id, noStudio) {
    if (!temMax()) { toast('💎 O Marketplace de visuais é do Pro Max.'); if (C() && C().planos) C().planos('loja'); return; }
    const r = await C().api('baixarConteudo', { id, contar: true }), v = completar(JSON.parse(r.dados));
    if (noStudio && rascunho) { rascunho = v; aplicar(v); } else { guardar(v); aplicar(v); }
    toast(`🎨 Visual “${r.conteudo.nome}” aplicado${noStudio ? ' (clique em Salvar para manter)' : ''}.`);
  }
  // imagem: reduz e compacta (logo: quadrado PNG/WebP)
  function reduzirImagem(f, lado, maxChars, quadrado) {
    return new Promise((ok, no) => {
      if (!/^image\//.test(f.type)) return no(new Error('Escolha um arquivo de imagem.'));
      const im = new Image(), url = URL.createObjectURL(f);
      im.onload = () => {
        URL.revokeObjectURL(url); const cv = document.createElement('canvas'), g = cv.getContext('2d');
        if (quadrado) { const s = Math.min(im.width, im.height); cv.width = cv.height = lado; g.drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, lado, lado); }
        else { const e = Math.min(1, lado / Math.max(im.width, im.height)); cv.width = Math.round(im.width * e); cv.height = Math.round(im.height * e); g.drawImage(im, 0, 0, cv.width, cv.height); }
        let d = quadrado ? cv.toDataURL('image/png') : '';
        if (!d || d.length > maxChars) for (const q of [0.9, 0.8, 0.7, 0.55, 0.4]) { d = cv.toDataURL(quadrado ? 'image/webp' : 'image/jpeg', q); if (d.length <= maxChars) break; }
        if (d.length > maxChars) return no(new Error('Imagem grande demais. Tente outra.'));
        ok(d);
      };
      im.onerror = () => no(new Error('Não deu para abrir essa imagem.')); im.src = url;
    });
  }
  // vídeo de fundo (Pro Max): até 10 s, regravado em até 720p e leve
  async function prepararVideoFundo(f) {
    if (!temMax()) throw new Error('Vídeo de fundo é do Pro Max.');
    const url = URL.createObjectURL(f), v = document.createElement('video'); v.muted = true; v.playsInline = true; v.src = url;
    try {
      await new Promise((ok, no) => { v.onloadedmetadata = ok; v.onerror = () => no(new Error('Não deu para abrir esse vídeo.')); });
      if (v.duration > 10.5) throw new Error(`O vídeo tem ${Math.round(v.duration)} s. O limite do fundo é 10 s.`);
      const e = Math.min(1, 720 / Math.min(v.videoWidth, v.videoHeight)), w = Math.max(2, Math.round(v.videoWidth * e / 2) * 2), h = Math.max(2, Math.round(v.videoHeight * e / 2) * 2);
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'), fluxo = cv.captureStream(30);
      const tipo = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t));
      if (!tipo) throw new Error('Este navegador não consegue preparar o vídeo. Tente no Chrome ou no Edge.');
      const rec = new MediaRecorder(fluxo, { mimeType: tipo, videoBitsPerSecond: 1200000 }), partes = []; rec.ondataavailable = ev => { if (ev.data.size) partes.push(ev.data); };
      const fim = new Promise(ok => { rec.onstop = ok; }); let rodando = true; const pinta = () => { if (rodando) { g.drawImage(v, 0, 0, w, h); requestAnimationFrame(pinta); } };
      rec.start(1000); await v.play(); pinta(); await new Promise(ok => { v.onended = ok; }); rodando = false; rec.stop(); await fim; fluxo.getTracks().forEach(t => t.stop());
      const d = await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(String(r.result).replace(/^data:video\/webm;[^,]*,/, 'data:video/webm;base64,')); r.readAsDataURL(new Blob(partes, { type: 'video/webm' })); });
      if (d.length > 2500000) throw new Error('O vídeo ficou grande demais. Use um mais curto ou mais simples.');
      return d;
    } finally { URL.revokeObjectURL(url); }
  }
  // capa do visual no Marketplace: um retrato pequeno do fundo com as cores
  async function capaDoVisual(v) {
    const cv = document.createElement('canvas'); cv.width = 320; cv.height = 180; const g = cv.getContext('2d');
    g.fillStyle = v.cores.bg || '#0a0a0f'; g.fillRect(0, 0, 320, 180);
    if (v.fundo.tipo === 'imagem' && v.fundo.midia) await new Promise(ok => { const im = new Image(); im.onload = () => { g.drawImage(im, 0, 0, 320, 180); ok(); }; im.onerror = ok; im.src = v.fundo.midia; });
    else if (v.fundo.tipo === 'cor') { g.fillStyle = v.fundo.cor; g.fillRect(0, 0, 320, 180); }
    else { const gr = g.createLinearGradient(0, 0, 320, 180); gr.addColorStop(0, v.cores.accent || '#8b5cf6'); gr.addColorStop(1, v.cores.accent2 || '#22d3ee'); g.globalAlpha = .55; g.fillStyle = gr; g.fillRect(0, 0, 320, 180); g.globalAlpha = 1; }
    g.fillStyle = v.cores.surface || '#13131b'; for (let i = 0; i < 3; i++) { g.globalAlpha = .9; g.fillRect(20 + i * 100, 96, 80, 64); }
    g.globalAlpha = 1; g.fillStyle = v.cores.accent || '#8b5cf6'; g.fillRect(20, 24, 120, 14); g.fillStyle = v.cores.text || '#ececf3'; g.font = 'bold 18px sans-serif'; g.fillText((v.nome || 'Visual').slice(0, 22), 20, 70);
    return cv.toDataURL('image/jpeg', .8);
  }

  /* ---------------- botão no topo e nuvem ---------------- */
  function botaoTopo() {
    const lugar = document.querySelector('header .top'); if (!lugar) return;
    let b = $('#av-botao');
    if (!temPro()) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('button'); b.id = 'av-botao'; b.className = 'av-botao'; b.type = 'button'; b.title = 'Studio de customização'; b.innerHTML = '<svg class="mn-i" aria-hidden="true"><use href="#i-pincel"/></svg><span class="nm">Visual</span>'; b.onclick = () => abrirStudio(); const criar = lugar.querySelector('a.criar'); criar ? lugar.insertBefore(b, criar) : lugar.appendChild(b); }
  }
  let nuvemLida = false;
  async function lerNuvem() {
    const c = C(); if (nuvemLida || !c || !c.logado() || !temPro()) return; nuvemLida = true;
    try { const r = await c.api('lerNuvem', { chave: 'visual' }); if (r.valor) { const v = completar(JSON.parse(r.valor)); if (JSON.stringify(v) !== JSON.stringify(atual)) { atual = v; try { localStorage.setItem(CHAVE, JSON.stringify(v)); } catch (e) {} aplicar(); } } } catch (e) {}
  }
  function atualizar() { aplicar(); botaoTopo(); lerNuvem(); }
  document.addEventListener('click', ev => { const a = ev.target.closest && ev.target.closest('a[href="#criar-visual"]'); if (!a) return; ev.preventDefault(); abrirStudio('marketplace'); });
  window.ArcadiaVisual = { abrir: abrirStudio, aplicar: () => aplicar(), usarDoMarketplace, plugins: () => Object.assign({}, plugAtivos) };
  const iniciar = () => { atualizar(); vigiarPlayer(); addEventListener('arcadia-conta', atualizar); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
