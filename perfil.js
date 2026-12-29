/* =========================================================================
   ARCÁDIA IA · perfis
   - Qualquer pessoa abre o perfil de outra conta (link: index.html#perfil=ID).
   - O dono personaliza tudo: banner (cores, imagem ou vídeo curto), cor de destaque,
     fundo, moldura da foto, fonte, efeito, frase, "sobre mim", jogos favoritos e a
     ordem das seções.
   - Banner de imagem ou vídeo passa pelo verificador automático (nudez e gore) antes
     de aparecer para os outros. Perfis podem ser denunciados (🚩).
   Conversa com o servidor de contas pelo window.ArcadiaConta (conta.js).
   ========================================================================= */
(function () {
  'use strict';
  const RAIZ = new URL('.', (document.currentScript && document.currentScript.src) || location.href).href;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const C = () => window.ArcadiaConta;
  const nf = n => Number(n || 0).toLocaleString('pt-BR');

  /* ---------------- opções (as mesmas que o servidor aceita) ---------------- */
  const FUNDOS = {
    noite: ['Noite', 'radial-gradient(1200px 600px at 20% -10%,#2a1d4d 0,transparent 60%),#0a0a12'],
    aurora: ['Aurora', 'radial-gradient(900px 500px at 10% 0,#0f766e66 0,transparent 60%),radial-gradient(900px 600px at 90% 10%,#7c3aed55 0,transparent 60%),#07111a'],
    fogo: ['Fogo', 'radial-gradient(1000px 600px at 50% -20%,#b4530988 0,transparent 60%),radial-gradient(700px 500px at 100% 100%,#7f1d1d77 0,transparent 60%),#140806'],
    oceano: ['Oceano', 'linear-gradient(180deg,#0c4a6e 0,#082f49 40%,#020617 100%)'],
    floresta: ['Floresta', 'radial-gradient(900px 500px at 0 0,#16653488 0,transparent 60%),linear-gradient(180deg,#052e16,#03120a)'],
    neon: ['Neon', 'radial-gradient(800px 500px at 0 0,#db277766 0,transparent 55%),radial-gradient(800px 500px at 100% 0,#06b6d466 0,transparent 55%),#09090f'],
    doce: ['Doce', 'radial-gradient(900px 500px at 20% 0,#f472b655 0,transparent 60%),radial-gradient(900px 600px at 90% 30%,#a78bfa55 0,transparent 60%),#1a1022'],
    mono: ['Grafite', 'linear-gradient(180deg,#1f1f23,#0c0c0e)'],
  };
  const MOLDURAS = { nenhuma: 'Nenhuma', neon: 'Neon', ouro: 'Ouro', arcoiris: 'Arco-íris', fogo: 'Fogo', gelo: 'Gelo', personalizada: '🎨 Minhas cores', imagem: '🖼️ Imagem própria' };
  const ESTILOS_MOLDURA = { solida: 'Sólida', degrade: 'Degradê', girando: 'Girando', brilho: 'Brilho' };
  const FONTES = { padrao: ['Padrão', 'Inter,system-ui,sans-serif'], grotesk: ['Moderna', '"Space Grotesk",Inter,sans-serif'], pixel: ['Pixel', '"ArcPixel",monospace'], mono: ['Código', 'ui-monospace,Consolas,monospace'] };
  const EFEITOS = { nenhum: 'Nenhum', estrelas: '✨ Estrelas', neve: '❄️ Neve', bolhas: '🫧 Bolhas', brilhos: '💖 Brilhos' };
  const SECOES = { sobre: '📝 Sobre mim', favoritos: '⭐ Jogos favoritos', publicacoes: '🎮 Jogos publicados', estatisticas: '📊 Números' };
  const CORES = ['#8b5cf6', '#6366f1', '#3b82f6', '#22d3ee', '#14b8a6', '#22c55e', '#84cc16', '#facc15', '#f59e0b', '#f97316', '#ef4444', '#ec4899', '#ffffff', '#64748b'];
  const MOTIVOS = [['sexual', 'Nudez ou conteúdo sexual'], ['violencia', 'Gore ou violência pesada'], ['odio', 'Ódio ou preconceito'], ['menor', 'Abuso ou exploração de criança'], ['golpe', 'Golpe ou vírus'], ['outro', 'Outro motivo']];
  const MAX_FAV = 8, MAX_MOLDURA = 330000, MAX_IMG = 650000, MAX_VIDEO = 1950000, MAX_VIDEO_SELO = 6200000, VIDEO_SEG = 10;

  /* ---------------- estilos ---------------- */
  const st = document.createElement('style');
  st.textContent = `
@font-face{font-family:"ArcPixel";src:url("${RAIZ}jogos/losters/fonts/pressstart2p.woff2") format("woff2");font-display:swap}
.pf-fundo{position:fixed;inset:0;z-index:160;display:none;overflow-y:auto;-webkit-overflow-scrolling:touch;color:var(--text,#ececf3)}
.pf-fundo.on{display:block}
.pf-pag{min-height:100%;padding:0 0 60px;--pf-cor:#8b5cf6;font-family:var(--pf-fonte,Inter,system-ui,sans-serif);transition:background .3s}
.pf-pag.pixel{font-size:12px;line-height:1.7}
.pf-topo{position:sticky;top:0;z-index:5;display:flex;gap:8px;align-items:center;padding:10px 14px;background:rgba(8,8,14,.6);backdrop-filter:blur(10px);border-bottom:1px solid rgba(255,255,255,.07)}
.pf-topo b{flex:1;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pf-btn{height:36px;border-radius:10px;border:1px solid rgba(255,255,255,.16);background:rgba(20,20,30,.7);color:inherit;font:600 13px Inter,system-ui,sans-serif;cursor:pointer;padding:0 12px;display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.pf-btn:hover{border-color:var(--pf-cor)} .pf-btn:disabled{opacity:.55;cursor:default}
.pf-btn.pri{background:var(--pf-cor);border-color:transparent;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.35)}
.pf-btn.ok{background:#22c55e;border-color:transparent;color:#052e12}
.pf-cont{width:min(920px,100%);margin:0 auto;padding:0 14px}
.pf-banner{position:relative;height:clamp(140px,30vw,280px);border-radius:0 0 22px 22px;overflow:hidden;background:linear-gradient(135deg,var(--b1,#8b5cf6),var(--b2,#22d3ee))}
.pf-banner img,.pf-banner video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.pf-banner .pf-tag{position:absolute;right:12px;bottom:12px;background:rgba(0,0,0,.65);border-radius:999px;padding:4px 10px;font:600 12px Inter,sans-serif;z-index:3}
.pf-efeito{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:2}
.pf-efeito i{position:absolute;top:-10%;font-style:normal;animation:pfCai linear infinite;opacity:.85}
.pf-efeito.bolhas i,.pf-efeito.brilhos i{top:auto;bottom:-10%;animation-name:pfSobe}
.pf-efeito.estrelas i{animation-name:pfPisca;top:auto}
@keyframes pfCai{to{transform:translateY(330px) rotate(200deg)}}
@keyframes pfSobe{to{transform:translateY(-330px);opacity:0}}
@keyframes pfPisca{0%,100%{opacity:.1;transform:scale(.6)}50%{opacity:1;transform:scale(1.1)}}
.pf-cab{display:flex;gap:18px;align-items:center;position:relative;z-index:3;flex-wrap:wrap;padding:26px var(--pf-margem,40px) 0}
.pf-avw{position:relative;isolation:isolate;margin-top:0;flex-shrink:0;width:118px;height:118px}
.pf-mold{position:absolute;left:-14%;top:-14%;width:128%;height:128%;object-fit:contain;pointer-events:none;z-index:2}
.pf-avw.com-mold .pf-av{visibility:hidden}
.pf-av{width:118px;height:118px;box-sizing:border-box;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#8b5cf6,#22d3ee) center/cover no-repeat;background-origin:border-box;color:#fff;font:800 46px Inter,sans-serif;border:5px solid #0b0b12;flex-shrink:0;position:relative;user-select:none}
.pf-av.emo{font-size:60px}
.pf-av.m-neon{box-shadow:0 0 0 3px var(--pf-cor),0 0 22px var(--pf-cor)}
.pf-av.m-ouro{border-color:#fbbf24;box-shadow:0 0 0 3px #92400e,0 0 18px #fbbf2499}
.pf-av.m-arcoiris::before,.pf-av.m-fogo::before,.pf-av.m-gelo::before{content:"";position:absolute;inset:-9px;border-radius:50%;z-index:-1;animation:pfGira 4s linear infinite}
.pf-av.m-arcoiris::before{background:conic-gradient(#ef4444,#f59e0b,#eab308,#22c55e,#22d3ee,#6366f1,#ec4899,#ef4444)}
.pf-av.m-fogo::before{background:conic-gradient(#7f1d1d,#f97316,#facc15,#f97316,#7f1d1d)}
.pf-av.m-gelo::before{background:conic-gradient(#e0f2fe,#38bdf8,#1e3a8a,#38bdf8,#e0f2fe)}
@keyframes pfGira{to{transform:rotate(360deg)}}
.pf-av.m-personalizada.e-solida{box-shadow:0 0 0 var(--me) var(--m1)}
.pf-av.m-personalizada.e-brilho{box-shadow:0 0 0 var(--me) var(--m1),0 0 26px 4px var(--m2)}
.pf-av.m-personalizada.e-degrade::before,.pf-av.m-personalizada.e-girando::before{content:"";position:absolute;inset:calc(-5px - var(--me));border-radius:50%;z-index:-1;background:conic-gradient(var(--m1),var(--m2),var(--m1))}
.pf-av.m-personalizada.e-girando::before{animation:pfGira 3s linear infinite}
.pf-nome{flex:1;min-width:200px;padding:10px 0 6px}
.pf-nome h1{margin:0;font-size:clamp(22px,5vw,32px);line-height:1.15;word-break:break-word;font-family:inherit}
.pf-pag.pixel .pf-nome h1{font-size:clamp(16px,4vw,22px)}
.pf-frase{margin:4px 0 0;color:#d7d3e8;font-size:15px;word-break:break-word}
.pf-chips{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
.pf-chip{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.1);border-radius:999px;padding:3px 10px;font:600 12px Inter,sans-serif;color:#cfcbe0}
.pf-chip.on{color:#86efac;border-color:#22c55e55}
.pf-acoes{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0 6px;padding:0 var(--pf-margem,40px)}
.pf-aviso{background:rgba(251,191,36,.1);border:1px solid rgba(251,191,36,.4);border-radius:12px;padding:10px 12px;margin:10px 0;font:13.5px/1.5 Inter,sans-serif;color:#fde68a}
.pf-sec{background:rgba(16,16,26,.72);border:1px solid rgba(255,255,255,.08);border-radius:18px;padding:16px;margin-top:14px;backdrop-filter:blur(4px)}
.pf-sec h3{margin:0 0 10px;font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:var(--pf-cor);font-family:inherit}
.pf-bio{white-space:pre-wrap;word-break:break-word;font-size:15px;line-height:1.6;margin:0}
.pf-grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.pf-jogo{background:rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.08);border-radius:14px;overflow:hidden;cursor:pointer;text-align:left;color:inherit;padding:0;font:inherit;transition:.15s}
.pf-jogo:hover{border-color:var(--pf-cor);transform:translateY(-2px)}
.pf-jogo .capa{aspect-ratio:16/9;display:grid;place-items:center;background:#1a1a25;font-size:30px;overflow:hidden}
.pf-jogo .capa img,.pf-jogo .capa svg{width:100%;height:100%;object-fit:cover;display:block}
.pf-jogo b{display:block;padding:8px 10px 2px;font-size:13.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pf-jogo small{display:block;padding:0 10px 9px;color:#a6a2b8;font:12px Inter,sans-serif;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pf-nums{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
.pf-nums div{background:rgba(0,0,0,.3);border-radius:12px;padding:12px;text-align:center}
.pf-nums b{display:block;font-size:24px;color:var(--pf-cor)} .pf-nums small{color:#a6a2b8;font:12px Inter,sans-serif}
.pf-vazio{color:#a6a2b8;font:13.5px Inter,sans-serif}
.pf-carregando{display:grid;place-items:center;min-height:60vh;font:15px Inter,sans-serif;color:#a6a2b8}
.pf-ed{position:fixed;right:0;top:0;bottom:0;width:min(400px,100%);z-index:170;background:#11111a;border-left:1px solid #2a2a3a;display:flex;flex-direction:column;font:14px Inter,system-ui,sans-serif;color:#ececf3;box-shadow:-20px 0 50px rgba(0,0,0,.5)}
.pf-ed-topo{display:flex;align-items:center;gap:8px;padding:12px 14px;border-bottom:1px solid #2a2a3a}
.pf-ed-topo b{flex:1;font-size:16px}
.pf-abas{display:flex;gap:4px;padding:8px 10px;overflow-x:auto;border-bottom:1px solid #2a2a3a;scrollbar-width:none}
.pf-abas button{flex-shrink:0;height:32px;border-radius:8px;border:0;background:transparent;color:#a6a2b8;font:600 13px Inter,sans-serif;cursor:pointer;padding:0 10px}
.pf-abas button.sel{background:#8b5cf622;color:#fff}
.pf-ed-corpo{flex:1;overflow-y:auto;padding:14px}
.pf-ed-pe{display:flex;gap:8px;padding:12px 14px;border-top:1px solid #2a2a3a}
.pf-ed-pe .pf-btn{flex:1;justify-content:center;height:42px}
.pf-ed h4{margin:16px 0 8px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#a6a2b8} .pf-ed h4:first-child{margin-top:0}
.pf-ops{display:flex;gap:6px;flex-wrap:wrap}
.pf-ops button{height:34px;border-radius:9px;border:1px solid #33334a;background:#1a1a25;color:inherit;font:600 13px Inter,sans-serif;cursor:pointer;padding:0 10px}
.pf-ops button.sel{border-color:#8b5cf6;box-shadow:0 0 0 2px #8b5cf6}
.pf-cores{display:flex;gap:7px;flex-wrap:wrap;align-items:center}
.pf-cores button{width:28px;height:28px;border-radius:50%;border:2px solid transparent;cursor:pointer;padding:0}
.pf-cores button.sel{border-color:#fff;box-shadow:0 0 0 2px #8b5cf6}
.pf-cores input[type=color]{width:34px;height:30px;border:0;background:none;padding:0;cursor:pointer}
.pf-ed input[type=range]{width:100%;accent-color:#8b5cf6}
.pf-fundos{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.pf-fundos button{height:46px;border-radius:10px;border:2px solid transparent;cursor:pointer;color:#fff;font:600 11px Inter,sans-serif;text-shadow:0 1px 2px #000;display:flex;align-items:flex-end;justify-content:center;padding-bottom:4px}
.pf-fundos button.sel{border-color:#fff;box-shadow:0 0 0 2px #8b5cf6}
.pf-ed input[type=text],.pf-ed textarea,.pf-ed input[type=search]{width:100%;box-sizing:border-box;background:#0a0a0f;border:1px solid #33334a;border-radius:10px;color:inherit;padding:10px;font:14px Inter,sans-serif;outline:none}
.pf-ed textarea{min-height:110px;resize:vertical}
.pf-ed input:focus,.pf-ed textarea:focus{border-color:#8b5cf6}
.pf-conta{font-size:11.5px;color:#7f7b92;text-align:right;margin-top:3px}
.pf-arq{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
.pf-arq label{cursor:pointer}
.pf-dica{color:#9a96ad;font-size:12.5px;line-height:1.5;margin:8px 0 0}
.pf-status{font-size:13px;margin-top:8px;min-height:18px}
.pf-status.erro{color:#fca5a5} .pf-status.ok{color:#86efac}
.pf-lista{display:grid;gap:6px}
.pf-lista>div{display:flex;align-items:center;gap:8px;background:#0a0a0f;border:1px solid #262634;border-radius:10px;padding:6px 8px}
.pf-lista>div span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px}
.pf-lista button{width:30px;height:30px;border-radius:8px;border:1px solid #33334a;background:#1a1a25;color:inherit;cursor:pointer;flex-shrink:0}
.pf-lista button:disabled{opacity:.35;cursor:default}
.pf-chave{display:flex;gap:10px;align-items:center;cursor:pointer;font-size:13.5px} .pf-chave input{width:18px;height:18px;accent-color:#8b5cf6}
.pf-janela{position:fixed;inset:0;z-index:180;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:16px}
.pf-janela>div{background:#13131b;border:1px solid #33334a;border-radius:16px;width:min(460px,100%);max-height:88vh;overflow:auto;padding:18px;font:14px/1.5 Inter,system-ui,sans-serif;color:#ececf3}
.pf-janela h3{margin:0 0 8px;font-size:18px}
.pf-janela label.op{display:flex;gap:8px;align-items:center;padding:8px 10px;border:1px solid #262634;border-radius:10px;margin:6px 0;cursor:pointer}
.pf-janela textarea{width:100%;box-sizing:border-box;min-height:60px;margin-top:8px;background:#1a1a25;color:inherit;border:1px solid #262634;border-radius:10px;padding:8px;font:inherit}
@media (max-width:640px){
  .pf-ed{top:auto;height:62vh;width:100%;border-left:0;border-top:1px solid #2a2a3a;border-radius:18px 18px 0 0}
  .pf-fundo.editando .pf-pag{padding-bottom:64vh}
  .pf-av,.pf-avw{width:96px;height:96px} .pf-av{font-size:38px} .pf-av.emo{font-size:48px}
  .pf-cab{gap:14px;padding-top:22px} .pf-nome{padding:14px 0 0;min-width:0} .pf-pag{--pf-margem:36px}
  .pf-grade{grid-template-columns:repeat(2,1fr)} .pf-nums{grid-template-columns:repeat(2,1fr)}
}
@media (prefers-reduced-motion:reduce){.pf-efeito i,.pf-av::before{animation:none!important}}`;
  document.head.appendChild(st);

  /* ---------------- estado ---------------- */
  let fundo = null, atual = null, rascunho = null, novaMidia = undefined, previaLocal = '', previaTipo = '', abaEd = 'banner';
  let novaMoldura = undefined; // undefined: não mexeu · '': tirar · "data:...": imagem nova
  const cacheMidia = new Map(); // "id:versao" → URL do banner já baixado

  function montar() {
    if (fundo) return;
    fundo = document.createElement('div'); fundo.className = 'pf-fundo'; fundo.id = 'pf-fundo';
    fundo.setAttribute('role', 'dialog'); fundo.setAttribute('aria-modal', 'true');
    document.body.appendChild(fundo);
    fundo.addEventListener('click', cliques);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && fundo.classList.contains('on') && !$('.pf-janela')) fechar(); });
  }

  async function abrir(id) {
    id = String(id || ''); if (!id) return;
    if (!C()) return setTimeout(() => abrir(id), 300); // conta.js ainda carregando
    montar(); fecharEditor(true);
    fundo.classList.add('on'); document.body.style.overflow = 'hidden';
    if (window.ArcadiaMenu) ArcadiaMenu.folha.abriu(fechar); // o voltar do celular fecha o perfil
    fundo.innerHTML = `<div class="pf-pag" style="background:${FUNDOS.noite[1]}"><div class="pf-topo"><button class="pf-btn" data-pf="fechar">← Voltar</button><b></b></div><div class="pf-carregando"><span>Carregando perfil…</span></div></div>`;
    try { history.replaceState(history.state, '', location.pathname + location.search + '#perfil=' + encodeURIComponent(id)); } catch (e) {}
    try {
      const r = await C().api('verPerfil', { id });
      if (!fundo.classList.contains('on')) return;
      atual = r; render();
    } catch (e) {
      fundo.querySelector('.pf-carregando').innerHTML = `<span>${esc(e.message)}<br><br><button class="pf-btn" data-pf-recarregar="${esc(id)}">Tentar de novo</button></span>`;
    }
  }
  function fechar() {
    if (rascunho && mudou() && !confirm('Sair sem salvar o que você mudou no perfil?')) { if (window.ArcadiaMenu) ArcadiaMenu.folha.abriu(fechar); return; }
    fecharEditor(true);
    fundo.classList.remove('on'); fundo.innerHTML = ''; atual = null;
    const grupo = window.ArcadiaGrupos && ArcadiaGrupos.aberto(); // o perfil foi aberto por cima de um grupo: volta para ele
    if (!$('#ct-fundo.on') && !grupo) document.body.style.overflow = '';
    if (/^#perfil=/.test(location.hash)) { try { history.replaceState(history.state, '', location.pathname + location.search + (grupo ? '#grupo=' + grupo : window.ArcadiaMenu ? ArcadiaMenu.endereco() : '')); } catch (e) {} }
    if (window.ArcadiaMenu) ArcadiaMenu.folha.fechou(fechar);
  }

  /* ---------------- desenho do perfil ---------------- */
  function fotoDe(u) {
    const f = String((u && u.foto) || '');
    if (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(f)) return { cls: '', estilo: `background-image:url(${f})`, txt: '' };
    const m = f.split('|');
    if (m.length === 2 && m[0] && /^#[0-9a-fA-F]{6}$/.test(m[1])) return { cls: 'emo', estilo: `background:${m[1]}`, txt: m[0] };
    return { cls: '', estilo: '', txt: String((u && u.nome) || '?')[0].toUpperCase() };
  }
  const selo = (s, px = 22) => (C() && C().selo ? C().selo(s, px) : '');
  function tempoAtras(t) { const s = (Date.now() - t) / 1000; if (s < 3600) return `há ${Math.max(1, Math.round(s / 60))} min`; if (s < 86400) return `há ${Math.round(s / 3600)} h`; const d = Math.round(s / 86400); return d === 1 ? 'ontem' : `há ${d} dias`; }
  function efeitoHTML(tipo) {
    if (!tipo || tipo === 'nenhum') return '';
    const sim = { estrelas: '✦', neve: '❄', bolhas: '○', brilhos: '💖' }[tipo] || '✦', n = tipo === 'estrelas' ? 26 : 22; let h = '';
    for (let i = 0; i < n; i++) {
      const x = (i * 37 + 11) % 100, d = 4 + (i * 13) % 7, a = -((i * 7) % 9), t = 10 + (i * 5) % 14;
      const y = tipo === 'estrelas' ? `top:${(i * 23 + 7) % 92}%;` : '';
      h += `<i style="left:${x}%;${y}font-size:${t}px;animation-duration:${tipo === 'estrelas' ? 1.6 + (i % 5) * 0.5 : d}s;animation-delay:${a}s;color:${tipo === 'bolhas' ? '#bae6fd' : '#fff'}">${sim}</i>`;
    }
    return `<div class="pf-efeito ${tipo}">${h}</div>`;
  }
  // o que mostrar no banner agora: rascunho com arquivo novo > banner esperando verificação (só o dono) > banner aprovado
  function midiaAtual() {
    const p = rascunho || atual.personalizacao;
    if (p.banner.tipo === 'gradiente') return null;
    if (rascunho && novaMidia) return { local: previaLocal, tipo: previaTipo };
    if (rascunho && novaMidia === '') return null;
    const m = atual.midiaPendente || atual.midia; return m ? { versao: m.versao, tipo: m.tipo } : null;
  }
  function render() {
    if (!atual || !fundo) return;
    const d = atual, u = d.perfil, p = rascunho || d.personalizacao, f = fotoDe(u), fonte = FONTES[p.fonte] || FONTES.padrao;
    if (!p.molduraCores) p.molduraCores = { cor1: '#8b5cf6', cor2: '#22d3ee', estilo: 'degrade', espessura: 6 }; // servidor ainda sem moldura própria
    const logado = C().logado(), mid = midiaAtual(), mol = molduraAtual(), pend = !rascunho && (d.midiaPendente || d.molduraPendente) && d.midiaEstado === 'verificando';
    const chips = [];
    if (u.online) chips.push(`<span class="pf-chip on">🟢 ${u.jogo ? 'Jogando ' + esc(u.jogo) : 'On-line agora'}</span>`);
    else if (u.vistoEm) chips.push(`<span class="pf-chip">Visto ${tempoAtras(u.vistoEm)}</span>`);
    if (u.codigo) chips.push(`<span class="pf-chip">#${esc(u.codigo)}</span>`);
    chips.push(`<span class="pf-chip">Desde ${new Date(u.membroDesde).toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' })}</span>`, `<span class="pf-chip">👥 ${nf(u.amigos)} amigo${u.amigos === 1 ? '' : 's'}</span>`);
    let acoes = '';
    if (d.dono) {
      acoes = `<button class="pf-btn pri" data-pf="editar">🎨 Personalizar perfil</button><button class="pf-btn" data-pf="link">🔗 Copiar link</button>`;
      const M = window.ArcadiaModeracao;
      if (M && M.criador()) acoes += `<button class="pf-btn" data-pf="moderacao">🛡️ Moderação</button><button class="pf-btn" data-pf="botaoModeracao">${M.oculto() ? '👁️ Mostrar botão de Moderação' : '🙈 Esconder botão de Moderação'}</button>`;
    }
    else {
      const rel = u.relacao;
      const amg = !logado ? '<button class="pf-btn pri" data-pf="entrar">＋ Entrar para adicionar</button>'
        : rel === 'amigo' ? '<button class="pf-btn" disabled>Amigos ✓</button>' : rel === 'enviado' ? '<button class="pf-btn" disabled>Pedido enviado</button>'
        : rel === 'recebido' ? '<button class="pf-btn ok" data-pf="aceitar">Aceitar pedido</button>' : u.outraFaixa ? '' : '<button class="pf-btn pri" data-pf="pedir">＋ Adicionar amigo</button>';
      acoes = amg + '<button class="pf-btn" data-pf="link">🔗 Copiar link</button>' + (logado ? '<button class="pf-btn" data-pf="denunciar">🚩 Denunciar</button>' : '');
      if (d.podeModerar) acoes += '<button class="pf-btn" data-pf="moderar-ocultar">🛡️ Esconder perfil</button><button class="pf-btn" data-pf="moderar-remover">🛡️ Apagar personalização</button>';
    }
    const avisos = (d.dono && !rascunho ? [d.ocultoTexto, d.midiaTexto].filter(Boolean) : []).map(t => `<div class="pf-aviso">${esc(t)}</div>`).join('');
    const secoes = p.secoes.filter(s => s.ver).map(s => secao(s.id, d, p)).join('');
    fundo.classList.toggle('editando', !!rascunho);
    const antigo = fundo.querySelector('.pf-banner > [data-chave]'); // reaproveita o banner já tocando (o vídeo não recomeça a cada mudança)
    fundo.innerHTML = `<div class="pf-pag${p.fonte === 'pixel' ? ' pixel' : ''}" style="background:${(FUNDOS[p.fundo] || FUNDOS.noite)[1]};--pf-cor:${esc(p.destaque)};--pf-fonte:${fonte[1]}">
      <div class="pf-topo"><button class="pf-btn" data-pf="fechar">← Voltar</button><b>${esc(u.nome)}</b>${rascunho ? '<span class="pf-chip">Prévia</span>' : ''}</div>
      <div class="pf-cont">
        <div class="pf-banner" style="--b1:${esc(p.banner.cor1)};--b2:${esc(p.banner.cor2)}">${mid ? '<span class="pf-tag" id="pf-carrega-midia">Carregando banner…</span>' : ''}${efeitoHTML(p.efeito)}${pend ? '<span class="pf-tag" style="left:auto;right:12px">🛡️ Só você vê: em verificação</span>' : ''}</div>
        <div class="pf-cab"><span class="pf-avw"><span class="pf-av m-${esc(p.moldura)} e-${esc(p.molduraCores.estilo)} ${f.cls}" style="${f.estilo};--m1:${esc(p.molduraCores.cor1)};--m2:${esc(p.molduraCores.cor2)};--me:${Number(p.molduraCores.espessura) || 6}px">${esc(f.txt)}</span></span>
          <div class="pf-nome"><h1>${esc(u.nome)} ${u.selos && u.selos.length && C() && C().selos ? C().selos(u.selos, 24) : selo(u.selo, 24)}</h1>${p.frase ? `<p class="pf-frase">${esc(p.frase)}</p>` : ''}<div class="pf-chips">${chips.join('')}</div></div></div>
        <div class="pf-acoes">${acoes}</div>${avisos}${window.ArcadiaGrupos && !rascunho ? ArcadiaGrupos.doPerfil(d.grupos) : ''}${secoes || (d.dono ? '<div class="pf-sec"><p class="pf-vazio">Todas as seções estão escondidas. Mostre alguma em Personalizar → Seções.</p></div>' : '')}
      </div></div>`;
    if (mid && antigo && antigo.dataset.chave === chaveMidia(mid)) { const ban = fundo.querySelector('.pf-banner'); ban.insertBefore(antigo, ban.firstChild); const t = fundo.querySelector('#pf-carrega-midia'); if (t) t.remove(); if (antigo.tagName === 'VIDEO') antigo.play().catch(() => {}); }
    else if (mid) mostrarMidia(mid);
    if (mol) mostrarMoldura(mol);
  }
  // moldura de imagem própria: a mesma ordem do banner (arquivo novo > esperando verificação > aprovada)
  function molduraAtual() {
    const p = rascunho || atual.personalizacao; if (p.moldura !== 'imagem') return null;
    if (rascunho && novaMoldura) return { local: novaMoldura };
    if (rascunho && novaMoldura === '') return null;
    const m = atual.molduraPendente || atual.moldura; return m ? { versao: m.versao } : null;
  }
  async function mostrarMoldura(m) {
    const w = fundo.querySelector('.pf-avw'); if (!w) return;
    const id = atual.perfil.id, k = 'm:' + id + ':' + m.versao; let url = m.local || cacheMidia.get(k);
    if (!url) { try { url = (await C().api('midiaPerfil', { id, versao: m.versao, qual: 'moldura' })).midia; cacheMidia.set(k, url); } catch (e) { return; } }
    if (!w.isConnected) return;
    // foto e moldura desenhadas juntas num canvas só, no mesmo formato do Studio de molduras
    // (320 px: fundo escuro de raio 125, foto de raio 114, moldura por cima). Assim as duas nunca
    // ficam desencontradas, em nenhum navegador, zoom ou tela.
    try {
      if (/^data:image\/gif/i.test(url)) throw new Error('gif'); // GIF animado continua por cima da foto, para não parar a animação
      const mold = await abrirUrl(url), f = fotoDe(atual.perfil);
      let foto = null; const mUrl = /url\((data:[^)]+)\)/.exec(f.estilo || ''); if (mUrl) foto = await abrirUrl(mUrl[1]);
      if (!w.isConnected) return;
      const L = 320, k = Math.min(3, Math.max(2, Math.ceil(window.devicePixelRatio || 1))), cv = document.createElement('canvas');
      cv.width = cv.height = L * k; const g = cv.getContext('2d'); g.scale(k, k);
      g.beginPath(); g.arc(160, 160, 125, 0, Math.PI * 2); g.fillStyle = '#0b0b12'; g.fill();
      g.save(); g.beginPath(); g.arc(160, 160, 114, 0, Math.PI * 2); g.clip();
      if (foto) { const s = Math.max(228 / foto.width, 228 / foto.height), fw = foto.width * s, fh = foto.height * s; g.drawImage(foto, 160 - fw / 2, 160 - fh / 2, fw, fh); }
      else {
        const cor = /background:(#[0-9a-fA-F]{6})/.exec(f.estilo || '');
        if (cor) g.fillStyle = cor[1]; else { const q = g.createLinearGradient(46, 46, 274, 274); q.addColorStop(0, '#8b5cf6'); q.addColorStop(1, '#22d3ee'); g.fillStyle = q; }
        g.fillRect(0, 0, L, L);
        g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.font = f.cls === 'emo' ? '127px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif' : '800 97px Inter,system-ui,sans-serif';
        g.fillText(f.txt || '', 160, 166);
      }
      g.restore();
      g.drawImage(mold, 0, 0, L, L);
      cv.className = 'pf-mold'; cv.setAttribute('aria-hidden', 'true');
      w.querySelectorAll('.pf-mold').forEach(x => x.remove()); w.appendChild(cv); w.classList.add('com-mold');
    } catch (e) { const im = document.createElement('img'); im.className = 'pf-mold'; im.alt = ''; im.src = url; w.appendChild(im); }
  }
  const chaveMidia = m => m.local ? 'local:' + m.local.slice(0, 80) + m.local.length : atual.perfil.id + ':' + m.versao;
  function secao(id, d, p) {
    const u = d.perfil;
    if (id === 'sobre') {
      if (!p.bio && !d.dono) return '';
      return `<div class="pf-sec"><h3>${SECOES.sobre}</h3>${p.bio ? `<p class="pf-bio">${esc(p.bio)}</p>` : '<p class="pf-vazio">Conte um pouco sobre você em Personalizar → Sobre.</p>'}</div>`;
    }
    if (id === 'favoritos') {
      const favs = favoritosParaMostrar(d, p);
      if (!favs.length && !d.dono) return '';
      return `<div class="pf-sec"><h3>${SECOES.favoritos}</h3>${favs.length ? `<div class="pf-grade">${favs.map(cartaoJogo).join('')}</div>` : '<p class="pf-vazio">Escolha até 8 jogos favoritos em Personalizar → Favoritos.</p>'}</div>`;
    }
    if (id === 'publicacoes') {
      const l = (d.conteudos || []).filter(x => x.tipo === 'jogo');
      if (!l.length && !d.dono) return '';
      return `<div class="pf-sec"><h3>${SECOES.publicacoes} · ${l.length}</h3>${l.length ? `<div class="pf-grade">${l.map(x => cartaoJogo({ t: 'c', ...x })).join('')}</div>` : '<p class="pf-vazio">Nenhum jogo publicado ainda. Crie um no Arcádia Studio.</p>'}</div>`;
    }
    if (id === 'estatisticas') return `<div class="pf-sec"><h3>${SECOES.estatisticas}</h3><div class="pf-nums"><div><b>${nf(u.publicacoes)}</b><small>publicações</small></div><div><b>${nf(u.jogadas)}</b><small>partidas nos jogos</small></div><div><b>${nf(u.curtidas)}</b><small>curtidas recebidas</small></div><div><b>${nf(u.amigos)}</b><small>amigos</small></div></div></div>`;
    return '';
  }
  // favoritos: jogos oficiais vêm do catálogo (jogos.js); os da comunidade vêm prontos do servidor
  function oficial(id) { return (window.JOGOS || []).find(j => j.id === id); }
  function favoritosParaMostrar(d, p) {
    const doServidor = {}; (d.favoritos || []).forEach(f => { if (f.t === 'c') doServidor[f.id] = f; });
    if (rascunho) (catalogoComunidade || []).forEach(x => { if (!doServidor[x.id]) doServidor[x.id] = { t: 'c', ...x }; });
    return p.favoritos.map(f => {
      if (f.t === 'o') { const j = oficial(f.id); return j ? { t: 'o', id: j.id, nome: j.nome, genero: j.genero, capaSvg: j.capa } : (window.JOGOS ? null : { t: 'o', id: f.id, nome: f.id, genero: 'Jogo da Arcádia' }); }
      return doServidor[f.id] || null;
    }).filter(Boolean);
  }
  function cartaoJogo(j) {
    const capa = j.capaSvg && /^\s*<svg[\s>]/.test(j.capaSvg) ? j.capaSvg : j.capa ? `<img src="${esc(j.capa)}" alt="" loading="lazy">` : '🎮';
    const sub = j.t === 'o' ? esc(j.genero || 'Jogo da Arcádia') : `por ${esc(j.autor || 'Anônimo')}${j.jogadas != null ? ' · ▶ ' + nf(j.jogadas) : ''}`;
    return `<button class="pf-jogo" data-pf-jogar="${j.t}:${esc(j.id)}"><span class="capa">${capa}</span><b>${esc(j.nome)}</b><small>${sub}</small></button>`;
  }
  async function mostrarMidia(m) {
    const ban = fundo.querySelector('.pf-banner'); if (!ban) return;
    const id = atual.perfil.id;
    let url = m.local || cacheMidia.get(id + ':' + m.versao);
    try {
      if (!url) {
        const r = await C().api('midiaPerfil', { id, versao: m.versao });
        url = r.midia;
        // vídeo grande vira Blob (o navegador toca melhor do que um "data:" gigante)
        if (/^data:video\//.test(url)) { try { url = URL.createObjectURL(await (await fetch(url)).blob()); } catch (e) {} }
        cacheMidia.set(id + ':' + m.versao, url);
      }
    } catch (e) { const t = fundo.querySelector('#pf-carrega-midia'); if (t) t.textContent = 'Não deu para carregar o banner.'; return; }
    const ban2 = fundo.querySelector('.pf-banner'); if (!ban2 || ban2 !== ban) return; // a tela mudou no meio
    const el = document.createElement(m.tipo === 'video' ? 'video' : 'img');
    el.dataset.chave = chaveMidia(m);
    if (el.tagName === 'VIDEO') { el.muted = true; el.loop = true; el.autoplay = true; el.playsInline = true; el.setAttribute('playsinline', ''); el.setAttribute('muted', ''); }
    else el.alt = '';
    el.src = url; ban.insertBefore(el, ban.firstChild);
    if (el.tagName === 'VIDEO') el.play().catch(() => {});
    const t = fundo.querySelector('#pf-carrega-midia'); if (t) t.remove();
  }

  /* ---------------- cliques ---------------- */
  async function cliques(ev) {
    const re = ev.target.closest('[data-pf-recarregar]'); if (re) return abrir(re.dataset.pfRecarregar);
    const jg = ev.target.closest('[data-pf-jogar]'); if (jg) return jogar(jg.dataset.pfJogar);
    const b = ev.target.closest('[data-pf]'); if (!b || !atual && b.dataset.pf !== 'fechar') return;
    const ac = b.dataset.pf, id = atual && atual.perfil.id;
    if (ac === 'fechar') return fechar();
    if (ac === 'link') {
      const link = RAIZ + 'index.html#perfil=' + encodeURIComponent(id);
      try { await navigator.clipboard.writeText(link); b.textContent = '✓ Link copiado'; setTimeout(() => { if (b.isConnected) b.textContent = '🔗 Copiar link'; }, 1800); } catch (e) { prompt('Copie o link do perfil:', link); }
      return;
    }
    if (ac === 'entrar') { fechar(); return C().abrir('entrar'); }
    if (ac === 'editar') return abrirEditor();
    if (ac === 'moderacao') { const M = window.ArcadiaModeracao; if (M) { fechar(); M.abrir(); } return; }
    if (ac === 'botaoModeracao') { const M = window.ArcadiaModeracao; if (M) { M.ocultar(!M.oculto()); b.textContent = M.oculto() ? '👁️ Mostrar botão de Moderação' : '🙈 Esconder botão de Moderação'; } return; }
    if (ac === 'pedir' || ac === 'aceitar') {
      b.disabled = true;
      try {
        const j = ac === 'pedir' ? await C().api('pedirAmizade', { id }) : await C().api('responderAmizade', { id, aceitar: true });
        atual.perfil.relacao = ac === 'aceitar' || j.estado === 'aceita' ? 'amigo' : 'enviado'; if (atual.perfil.relacao === 'amigo') atual.perfil.amigos++;
        render();
      } catch (e) { alert(e.message); b.disabled = false; }
      return;
    }
    if (ac === 'denunciar') return denunciar();
    if (ac === 'moderar-ocultar' || ac === 'moderar-remover') {
      const rem = ac === 'moderar-remover';
      if (!confirm(rem ? 'Apagar a personalização deste perfil (banner, frase, sobre mim e favoritos)? Não dá para desfazer.' : 'Esconder a personalização deste perfil para os visitantes?')) return;
      b.disabled = true;
      try { await C().api('moderar', { id: 'perfil:' + id, opcao: rem ? 'remover' : 'ocultar' }); abrir(id); } catch (e) { alert(e.message); b.disabled = false; }
    }
  }
  // abre um jogo do perfil: na página inicial usa o próprio player dela; fora dela, vai para o jogo
  function jogar(chave) {
    const t = chave.slice(0, 1), id = chave.slice(2);
    if (rascunho) return; // na prévia, só olha
    const naInicial = !!(window.JOGOS && document.getElementById('frame'));
    fechar(); const ct = $('#ct-fundo'); if (ct) ct.classList.remove('on');
    if (t === 'c') {
      if (naInicial && document.querySelector(`[data-jogar-p="o:${CSS.escape(id)}"]`)) return clicarFalso('data-jogar-p', 'o:' + id);
      location.href = RAIZ + 'studio/jogar.html?nuvem=' + encodeURIComponent(id); return;
    }
    if (naInicial) return clicarFalso('data-jogar', id);
    location.href = RAIZ + 'index.html';
  }
  function clicarFalso(attr, valor) { const b = document.createElement('button'); b.setAttribute(attr, valor); b.style.display = 'none'; document.body.appendChild(b); b.click(); b.remove(); }

  function janela(html) {
    const j = document.createElement('div'); j.className = 'pf-janela'; j.innerHTML = `<div>${html}</div>`;
    j.addEventListener('click', e => { if (e.target === j) j.remove(); }); document.body.appendChild(j); return j;
  }
  function denunciar() {
    const id = atual.perfil.id, nome = atual.perfil.nome;
    const j = janela(`<h3>🚩 Denunciar o perfil de ${esc(nome)}</h3><small style="color:#a6a2b8">Ninguém fica sabendo quem denunciou. Com várias denúncias, o banner e os textos do perfil somem para os outros.</small>
      ${MOTIVOS.map(([v, t]) => `<label class="op"><input type="radio" name="pf-motivo" value="${v}">${t}</label>`).join('')}
      <div class="pf-aviso" id="pf-menor" hidden><b>Não abra o perfil de novo.</b> Ele some na hora. Se envolver criança, denuncie também na <a href="https://new.safernet.org.br/denuncie" target="_blank" rel="noopener" style="color:#fde68a">SaferNet</a>.</div>
      <textarea id="pf-texto" maxlength="300" placeholder="Conte o que viu (opcional, sem links)"></textarea>
      <div class="pf-acoes" style="justify-content:flex-end"><button class="pf-btn" data-x>Cancelar</button><button class="pf-btn pri" id="pf-enviar" disabled>Enviar denúncia</button></div><div id="pf-res" class="pf-status erro"></div>`);
    j.querySelector('[data-x]').onclick = () => j.remove();
    j.querySelectorAll('[name=pf-motivo]').forEach(r => r.onchange = () => { j.querySelector('#pf-enviar').disabled = false; j.querySelector('#pf-menor').hidden = r.value !== 'menor'; });
    j.querySelector('#pf-enviar').onclick = async ev => {
      const b = ev.target, motivo = (j.querySelector('[name=pf-motivo]:checked') || {}).value; b.disabled = true;
      try {
        const r = await C().api('denunciarPerfil', { id, motivo, texto: j.querySelector('#pf-texto').value });
        j.firstChild.innerHTML = `<h3>${r.jaDenunciou ? 'Você já denunciou este perfil' : 'Denúncia enviada. Obrigado!'}</h3><p>${r.oculto ? 'O perfil personalizado saiu do ar.' : 'A gente vai olhar.'}</p><div class="pf-acoes" style="justify-content:flex-end"><button class="pf-btn pri" data-x>Fechar</button></div>`;
        j.querySelector('[data-x]').onclick = () => { j.remove(); if (r.oculto) abrir(id); };
      } catch (e) { j.querySelector('#pf-res').textContent = e.message; b.disabled = false; }
    };
  }

  /* ---------------- editor (só o dono) ---------------- */
  let catalogoComunidade = null, busca = '';
  const copia = o => JSON.parse(JSON.stringify(o));
  const mudou = () => !!rascunho && (novaMidia !== undefined || novaMoldura !== undefined || JSON.stringify(rascunho) !== JSON.stringify(atual.personalizacao));
  function abrirEditor() {
    if (!atual || !atual.dono) return;
    rascunho = copia(atual.personalizacao); novaMidia = undefined; novaMoldura = undefined; previaLocal = ''; previaTipo = ''; abaEd = 'banner'; busca = '';
    let ed = $('#pf-ed'); if (!ed) { ed = document.createElement('div'); ed.id = 'pf-ed'; ed.className = 'pf-ed'; document.body.appendChild(ed); ed.addEventListener('click', clicarEditor); ed.addEventListener('input', digitouEditor); ed.addEventListener('change', trocouEditor); }
    render(); desenharEditor();
    if (!catalogoComunidade) C().api('listarConteudo', { tipo: 'jogo' }).then(r => { catalogoComunidade = r.conteudos || []; if (abaEd === 'favoritos') desenharEditor(); }).catch(() => { catalogoComunidade = []; });
  }
  function fecharEditor(sem) {
    const ed = $('#pf-ed'); if (ed) ed.remove();
    if (previaLocal && /^blob:/.test(previaLocal)) URL.revokeObjectURL(previaLocal);
    rascunho = null; novaMidia = undefined; novaMoldura = undefined; previaLocal = ''; previaTipo = '';
    if (fundo) fundo.classList.remove('editando');
    if (!sem) render();
  }
  const statusEd = (t, tipo = '') => { const s = $('#pf-status'); if (s) { s.textContent = t; s.className = 'pf-status ' + tipo; } };
  function desenharEditor() {
    const ed = $('#pf-ed'); if (!ed || !rascunho) return;
    const p = rascunho, temSelo = !!atual.perfil.selo;
    const abas = { banner: '🖼️ Banner', visual: '🎨 Visual', sobre: '📝 Sobre', favoritos: '⭐ Favoritos', secoes: '📋 Seções' };
    const cores = (campo, valor) => `<div class="pf-cores">${CORES.map(c => `<button type="button" data-cor="${campo}" data-v="${c}" class="${valor === c ? 'sel' : ''}" style="background:${c}" aria-label="Cor ${c}"></button>`).join('')}<input type="color" data-cor-livre="${campo}" value="${esc(valor)}" title="Outra cor"></div>`;
    const ops = (campo, lista, valor) => `<div class="pf-ops">${Object.entries(lista).map(([k, v]) => `<button type="button" data-op="${campo}" data-v="${k}" class="${valor === k ? 'sel' : ''}">${esc(Array.isArray(v) ? v[0] : v)}</button>`).join('')}</div>`;
    let corpo = '';
    if (abaEd === 'banner') {
      const temArquivo = p.banner.tipo !== 'gradiente';
      corpo = `<h4>Tipo de banner</h4>${ops('banner.tipo', { gradiente: '🌈 Cores', imagem: '🖼️ Imagem', video: '🎬 Vídeo' }, p.banner.tipo)}
        <h4>Cores do degradê</h4><div style="display:grid;gap:8px">${cores('banner.cor1', p.banner.cor1)}${cores('banner.cor2', p.banner.cor2)}</div>
        <p class="pf-dica">As cores aparecem enquanto a imagem ou o vídeo carregam.</p>
        ${p.banner.tipo === 'imagem' ? `<h4>Imagem</h4><div class="pf-arq"><label class="pf-btn">📷 Escolher imagem<input type="file" id="pf-arq-img" accept="image/*" hidden></label>${temArquivo ? '<button class="pf-btn" data-ed="tirar-midia">Tirar</button>' : ''}</div><p class="pf-dica">JPG, PNG, WebP ou GIF. A imagem é cortada no formato do banner (3 × 1).</p>` : ''}
        ${p.banner.tipo === 'video' ? `<h4>Vídeo</h4><div class="pf-arq"><label class="pf-btn">🎬 Escolher vídeo<input type="file" id="pf-arq-vid" accept="video/*,image/gif" hidden></label>${temArquivo ? '<button class="pf-btn" data-ed="tirar-midia">Tirar</button>' : ''}</div><p class="pf-dica">Usamos os primeiros ${VIDEO_SEG} segundos, sem som, em repetição. ${temSelo ? 'Sua conta com selo aceita vídeos maiores.' : 'Vídeos curtos e leves funcionam melhor.'}</p>` : ''}
        ${temArquivo ? '<p class="pf-dica">🛡️ Imagens e vídeos passam pela verificação automática antes de aparecer para os outros. Até lá, quem visita vê o banner antigo.</p>' : ''}`;
    } else if (abaEd === 'visual') {
      corpo = `<h4>Cor de destaque</h4>${cores('destaque', p.destaque)}
        <h4>Fundo</h4><div class="pf-fundos">${Object.entries(FUNDOS).map(([k, v]) => `<button type="button" data-op="fundo" data-v="${k}" class="${p.fundo === k ? 'sel' : ''}" style="background:${v[1]}">${v[0]}</button>`).join('')}</div>
        <h4>Moldura da foto</h4>${ops('moldura', MOLDURAS, p.moldura)}
        <p class="pf-dica">✨ Crie uma no formato certo no <a href="${RAIZ}studio/molduras.html" style="color:#c4b5fd">Studio de molduras</a> ou pegue uma pronta no <a href="#" data-ed="mk-molduras" style="color:#c4b5fd">Marketplace</a>.</p>
        ${p.moldura === 'personalizada' ? `<h4>Cores da moldura</h4><div style="display:grid;gap:8px">${cores('molduraCores.cor1', p.molduraCores.cor1)}${cores('molduraCores.cor2', p.molduraCores.cor2)}</div>
          <h4>Estilo</h4>${ops('molduraCores.estilo', ESTILOS_MOLDURA, p.molduraCores.estilo)}
          <h4>Espessura</h4><input type="range" id="pf-espessura" min="3" max="12" step="1" value="${Number(p.molduraCores.espessura) || 6}">` : ''}
        ${p.moldura === 'imagem' ? `<div class="pf-arq"><label class="pf-btn">🖼️ Escolher moldura<input type="file" id="pf-arq-mold" accept="image/png,image/webp,image/gif" hidden></label>${novaMoldura || (novaMoldura === undefined && (atual.moldura || atual.molduraPendente)) ? '<button class="pf-btn" data-ed="tirar-moldura">Tirar</button>' : ''}</div>
          <p class="pf-dica">Use um PNG ou GIF quadrado com o meio transparente: a sua foto aparece no buraco. A moldura passa pela verificação automática antes de aparecer para os outros.</p>` : ''}
        <h4>Fonte</h4>${ops('fonte', FONTES, p.fonte)}
        <h4>Efeito no banner</h4>${ops('efeito', EFEITOS, p.efeito)}
        <p class="pf-dica">A foto de perfil continua em Minha conta → Trocar foto de perfil.</p>`;
    } else if (abaEd === 'sobre') {
      corpo = `<h4>Frase curta</h4><input type="text" id="pf-frase" maxlength="80" value="${esc(p.frase)}" placeholder="Ex.: Caçando recordes no Raio certeiro ⚡"><div class="pf-conta" id="pf-c-frase">${p.frase.length}/80</div>
        <h4>Sobre mim</h4><textarea id="pf-bio" maxlength="400" placeholder="Conte do que você gosta, que jogos faz, o que está criando…">${esc(p.bio)}</textarea><div class="pf-conta" id="pf-c-bio">${p.bio.length}/400</div>
        <h4>Privacidade</h4><label class="pf-chave"><input type="checkbox" id="pf-jogando" ${p.mostrarJogando ? 'checked' : ''}>Mostrar quando estou on-line e o que estou jogando</label>`;
    } else if (abaEd === 'favoritos') {
      const nomeFav = f => { if (f.t === 'o') { const j = oficial(f.id); return j ? j.nome : f.id; } const c = (catalogoComunidade || []).find(x => x.id === f.id) || (atual.favoritos || []).find(x => x.t === 'c' && x.id === f.id); return c ? c.nome + ' · por ' + c.autor : 'Jogo da comunidade'; };
      const escolhidos = new Set(p.favoritos.map(f => f.t + ':' + f.id)), q = busca.trim().toLowerCase();
      const cand = [...(window.JOGOS || []).map(j => ({ t: 'o', id: j.id, nome: j.nome, sub: j.genero || 'Arcádia' })), ...(catalogoComunidade || []).map(x => ({ t: 'c', id: x.id, nome: x.nome, sub: 'por ' + x.autor }))]
        .filter(x => !escolhidos.has(x.t + ':' + x.id) && (!q || (x.nome + ' ' + x.sub).toLowerCase().includes(q))).slice(0, 40);
      corpo = `<h4>Seus favoritos (${p.favoritos.length}/${MAX_FAV})</h4><div class="pf-lista">${p.favoritos.length ? p.favoritos.map((f, i) => `<div><span>${esc(nomeFav(f))}</span><button data-fav-mover="${i}" data-d="-1" ${i === 0 ? 'disabled' : ''} title="Subir">↑</button><button data-fav-mover="${i}" data-d="1" ${i === p.favoritos.length - 1 ? 'disabled' : ''} title="Descer">↓</button><button data-fav-tirar="${i}" title="Tirar">✕</button></div>`).join('') : '<span class="pf-vazio">Nenhum ainda. Escolha abaixo.</span>'}</div>
        <h4>Adicionar</h4><input type="search" id="pf-busca" placeholder="Procurar um jogo" value="${esc(busca)}">
        <div class="pf-lista" style="margin-top:8px">${catalogoComunidade === null ? '<span class="pf-vazio">Carregando jogos da comunidade…</span>' : ''}${cand.map(x => `<div><span>${esc(x.nome)} <small style="color:#7f7b92">${esc(x.sub)}</small></span><button data-fav-por="${x.t}:${esc(x.id)}" ${p.favoritos.length >= MAX_FAV ? 'disabled' : ''} title="Adicionar">＋</button></div>`).join('') || (catalogoComunidade === null ? '' : '<span class="pf-vazio">Nada encontrado.</span>')}</div>`;
    } else if (abaEd === 'secoes') {
      corpo = `<h4>Ordem e o que aparece</h4><div class="pf-lista">${p.secoes.map((s, i) => `<div><label class="pf-chave" style="flex:1"><input type="checkbox" data-sec-ver="${i}" ${s.ver ? 'checked' : ''}>${SECOES[s.id]}</label><button data-sec-mover="${i}" data-d="-1" ${i === 0 ? 'disabled' : ''} title="Subir">↑</button><button data-sec-mover="${i}" data-d="1" ${i === p.secoes.length - 1 ? 'disabled' : ''} title="Descer">↓</button></div>`).join('')}</div>`;
    }
    ed.innerHTML = `<div class="pf-ed-topo"><b>Personalizar perfil</b><button class="pf-btn" data-ed="cancelar" aria-label="Fechar">✕</button></div>
      <div class="pf-abas">${Object.entries(abas).map(([k, v]) => `<button data-aba="${k}" class="${abaEd === k ? 'sel' : ''}">${v}</button>`).join('')}</div>
      <div class="pf-ed-corpo">${corpo}<div class="pf-status" id="pf-status"></div></div>
      <div class="pf-ed-pe"><button class="pf-btn" data-ed="cancelar">Cancelar</button><button class="pf-btn pri" data-ed="salvar">Salvar perfil</button></div>`;
  }
  function definir(campo, v) { const [a, b] = campo.split('.'); if (b) rascunho[a][b] = v; else rascunho[campo] = v; }
  function clicarEditor(ev) {
    const t = ev.target;
    const aba = t.closest('[data-aba]'); if (aba) { abaEd = aba.dataset.aba; return desenharEditor(); }
    const cor = t.closest('[data-cor]'); if (cor) { definir(cor.dataset.cor, cor.dataset.v); render(); return desenharEditor(); }
    const op = t.closest('[data-op]'); if (op) {
      definir(op.dataset.op, op.dataset.v);
      if (op.dataset.op === 'banner.tipo' && op.dataset.v !== 'gradiente' && novaMidia === undefined && !(atual.midia || atual.midiaPendente)) statusEd('Agora escolha o arquivo abaixo.');
      if (op.dataset.op === 'banner.tipo' && novaMidia && previaTipo !== (op.dataset.v === 'imagem' ? 'imagem' : 'video') && !(previaTipo === 'gif')) { novaMidia = undefined; previaLocal = ''; }
      render(); return desenharEditor();
    }
    const fm = t.closest('[data-fav-mover]'); if (fm) { const i = +fm.dataset.favMover, d = +fm.dataset.d, l = rascunho.favoritos; [l[i], l[i + d]] = [l[i + d], l[i]]; render(); return desenharEditor(); }
    const ft = t.closest('[data-fav-tirar]'); if (ft) { rascunho.favoritos.splice(+ft.dataset.favTirar, 1); render(); return desenharEditor(); }
    const fp = t.closest('[data-fav-por]'); if (fp) { if (rascunho.favoritos.length < MAX_FAV) { const [tt, ...r] = fp.dataset.favPor.split(':'); rascunho.favoritos.push({ t: tt, id: r.join(':') }); } render(); return desenharEditor(); }
    const sm = t.closest('[data-sec-mover]'); if (sm) { const i = +sm.dataset.secMover, d = +sm.dataset.d, l = rascunho.secoes; [l[i], l[i + d]] = [l[i + d], l[i]]; render(); return desenharEditor(); }
    const e = t.closest('[data-ed]'); if (!e) return;
    if (e.dataset.ed === 'cancelar') { if (mudou() && !confirm('Descartar o que você mudou?')) return; return fecharEditor(); }
    if (e.dataset.ed === 'tirar-midia') { novaMidia = ''; previaLocal = ''; rascunho.banner.tipo = 'gradiente'; render(); desenharEditor(); return statusEd('O banner vai voltar a ser só cores quando você salvar.'); }
    if (e.dataset.ed === 'tirar-moldura') { novaMoldura = ''; rascunho.moldura = 'nenhuma'; render(); desenharEditor(); return statusEd('A moldura de imagem sai quando você salvar.'); }
    if (e.dataset.ed === 'salvar') return salvar(e);
    if (e.dataset.ed === 'mk-molduras') { // vai para as molduras do Marketplace (na página inicial)
      ev.preventDefault(); fechar(); if (atual) return;
      if (document.getElementById('marketplace')) location.hash = '#marketplace=moldura'; else location.href = RAIZ + 'index.html#marketplace=moldura';
    }
  }
  function digitouEditor(ev) {
    const t = ev.target;
    if (t.id === 'pf-frase') { rascunho.frase = t.value; $('#pf-c-frase').textContent = t.value.length + '/80'; renderDepois(); }
    else if (t.id === 'pf-bio') { rascunho.bio = t.value; $('#pf-c-bio').textContent = t.value.length + '/400'; renderDepois(); }
    else if (t.id === 'pf-busca') { busca = t.value; clearTimeout(digitouEditor.t); digitouEditor.t = setTimeout(() => { const pos = t.selectionStart; desenharEditor(); const n = $('#pf-busca'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} } }, 250); }
    else if (t.dataset.corLivre) { definir(t.dataset.corLivre, t.value.toLowerCase()); renderDepois(); }
    else if (t.id === 'pf-espessura') { rascunho.molduraCores.espessura = +t.value; renderDepois(); }
  }
  let espera = 0; function renderDepois() { clearTimeout(espera); espera = setTimeout(render, 200); }
  function trocouEditor(ev) {
    const t = ev.target;
    if (t.id === 'pf-jogando') { rascunho.mostrarJogando = t.checked; return; }
    if (t.dataset.secVer !== undefined) { rascunho.secoes[+t.dataset.secVer].ver = t.checked; return render(); }
    if (t.dataset.corLivre) { desenharEditor(); return; }
    if (t.id === 'pf-arq-img' || t.id === 'pf-arq-vid') { const arq = t.files && t.files[0]; t.value = ''; if (arq) prepararArquivo(arq); }
    if (t.id === 'pf-arq-mold') { const arq = t.files && t.files[0]; t.value = ''; if (arq) prepararMoldura(arq); }
  }

  /* ---------------- arquivos do banner (tudo no aparelho, antes de enviar) ---------------- */
  const lerDataURL = blob => new Promise((ok, falha) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = () => falha(new Error('Não consegui ler o arquivo.')); r.readAsDataURL(blob); });
  const limiteVideo = () => (atual.perfil.selo ? MAX_VIDEO_SELO : MAX_VIDEO);
  async function prepararArquivo(arq) {
    const botaoSalvar = $('[data-ed="salvar"]'); if (botaoSalvar) botaoSalvar.disabled = true;
    try {
      if (arq.type === 'image/gif') {
        statusEd('Preparando o GIF…');
        const d = await lerDataURL(arq); if (d.length > limiteVideo()) throw new Error('GIF grande demais. Use um mais curto ou mais leve.');
        novaMidia = d; previaLocal = d; previaTipo = 'gif'; rascunho.banner.tipo = 'imagem';
      } else if (/^image\//.test(arq.type)) {
        statusEd('Preparando a imagem…');
        const d = await imagemBanner(arq); novaMidia = d; previaLocal = d; previaTipo = 'imagem'; rascunho.banner.tipo = 'imagem';
      } else if (/^video\//.test(arq.type)) {
        const d = await videoBanner(arq, s => statusEd(s)); novaMidia = d;
        if (previaLocal && /^blob:/.test(previaLocal)) URL.revokeObjectURL(previaLocal);
        try { previaLocal = URL.createObjectURL(await (await fetch(d)).blob()); } catch (e) { previaLocal = d; }
        previaTipo = 'video'; rascunho.banner.tipo = 'video';
      } else throw new Error('Escolha uma imagem ou um vídeo.');
      render(); desenharEditor(); statusEd('Ficou assim? Aperte "Salvar perfil".', 'ok');
    } catch (e) { statusEd(e.message, 'erro'); }
    finally { const b = $('[data-ed="salvar"]'); if (b) b.disabled = false; }
  }
  const abrirUrl = src => new Promise((ok, falha) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => falha(new Error('imagem')); im.src = src; });
  function carregarImagem(arq) {
    return new Promise((ok, falha) => { const url = URL.createObjectURL(arq), im = new Image(); im.onload = () => { URL.revokeObjectURL(url); ok(im); }; im.onerror = () => { URL.revokeObjectURL(url); falha(new Error('Não consegui abrir essa imagem.')); }; im.src = url; });
  }
  // corta no formato do banner (3 × 1) e reduz até ficar leve
  async function imagemBanner(arq) {
    const im = await carregarImagem(arq), L = 1500, A = 500, cv = document.createElement('canvas'); cv.width = L; cv.height = A;
    const g = cv.getContext('2d'), esc2 = Math.max(L / im.width, A / im.height), w = im.width * esc2, h = im.height * esc2;
    g.fillStyle = '#000'; g.fillRect(0, 0, L, A); g.imageSmoothingQuality = 'high'; g.drawImage(im, (L - w) / 2, (A - h) / 2, w, h);
    for (const q of [0.86, 0.78, 0.68, 0.56, 0.45]) { const d = cv.toDataURL('image/jpeg', q); if (d.length <= MAX_IMG) return d; }
    const cv2 = document.createElement('canvas'); cv2.width = 1050; cv2.height = 350; cv2.getContext('2d').drawImage(cv, 0, 0, 1050, 350);
    return cv2.toDataURL('image/jpeg', 0.6);
  }
  // vídeo: regrava no formato do banner (960 × 320, sem som, até 10 s) para ficar leve. Sem suporte, usa o arquivo como veio.
  async function videoBanner(arq, progresso) {
    const lim = limiteVideo();
    const tipos = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm', 'video/mp4;codecs=avc1', 'video/mp4'];
    const mime = window.MediaRecorder && MediaRecorder.isTypeSupported ? tipos.find(t => { try { return MediaRecorder.isTypeSupported(t); } catch (e) { return false; } }) : '';
    const cv = document.createElement('canvas');
    if (mime && cv.captureStream) {
      try { return await regravar(arq, mime, lim, progresso); } catch (e) { console.warn('banner: não deu para regravar', e); }
    }
    progresso('Preparando o vídeo…');
    if (!/^video\/(mp4|webm)$/.test(arq.type)) throw new Error('Esse formato de vídeo não funciona aqui. Use MP4 ou WebM.');
    const d = await lerDataURL(arq); if (d.length > lim) throw new Error('Vídeo grande demais. Corte para poucos segundos ou use um mais leve.');
    return d;
  }
  function regravar(arq, mime, lim, progresso) {
    return new Promise((ok, falha) => {
      const url = URL.createObjectURL(arq), v = document.createElement('video'), L = 960, A = 320;
      v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.src = url;
      const cv = document.createElement('canvas'); cv.width = L; cv.height = A; const g = cv.getContext('2d');
      let rec, partes = [], fim = false, laco = 0;
      const acabar = erro => { if (fim) return; fim = true; cancelAnimationFrame(laco); try { if (rec && rec.state !== 'inactive') rec.stop(); } catch (e) {} v.pause(); if (erro) { URL.revokeObjectURL(url); falha(erro); } };
      v.onerror = () => acabar(new Error('Não consegui abrir esse vídeo.'));
      v.onloadedmetadata = () => {
        const dur = Math.min(VIDEO_SEG, isFinite(v.duration) && v.duration > 0 ? v.duration : VIDEO_SEG);
        const bits = Math.max(250000, Math.min(1400000, Math.floor(lim * 0.72 * 0.75 * 8 / dur)));
        const s = Math.max(L / v.videoWidth, A / v.videoHeight) || 1, w = v.videoWidth * s, h = v.videoHeight * s;
        const desenhar = () => { g.fillStyle = '#000'; g.fillRect(0, 0, L, A); g.drawImage(v, (L - w) / 2, (A - h) / 2, w, h); };
        try { rec = new MediaRecorder(cv.captureStream(30), { mimeType: mime, videoBitsPerSecond: bits }); } catch (e) { return acabar(e); }
        rec.ondataavailable = e => { if (e.data && e.data.size) partes.push(e.data); };
        rec.onstop = async () => {
          URL.revokeObjectURL(url);
          try {
            const tipo = /mp4/.test(mime) ? 'video/mp4' : 'video/webm', blob = new Blob(partes, { type: tipo });
            if (!blob.size) throw new Error('vazio');
            let d = await lerDataURL(blob); d = d.replace(/^data:[^;,]+(;[^,]*)?;base64,/, 'data:' + tipo + ';base64,');
            if (d.length > lim) return falha(new Error('O vídeo ficou grande demais. Tente um mais curto ou mais simples.'));
            ok(d);
          } catch (e) { falha(e); }
        };
        const passo = () => { if (fim) return; desenhar(); progresso(`Preparando o vídeo… ${Math.min(Math.ceil(dur), Math.floor(v.currentTime))}/${Math.ceil(dur)} s`); if (v.currentTime >= dur || v.ended) { fim = true; rec.stop(); v.pause(); return; } laco = requestAnimationFrame(passo); };
        v.onended = () => { if (!fim) { fim = true; try { rec.stop(); } catch (e) {} } };
        desenhar(); rec.start(250);
        v.play().then(() => { laco = requestAnimationFrame(passo); }).catch(acabar);
      };
      setTimeout(() => { if (!fim && !rec) acabar(new Error('O vídeo demorou demais para abrir.')); }, 15000);
    });
  }

  // moldura: quadrada, até 320 px, mantendo o fundo transparente (PNG ou WebP); GIF vai como veio
  async function prepararMoldura(arq) {
    try {
      let d;
      if (arq.type === 'image/gif') { d = await lerDataURL(arq); if (d.length > MAX_MOLDURA) throw new Error('GIF grande demais para a moldura. Use um menor.'); }
      else if (/^image\//.test(arq.type)) {
        const im = await carregarImagem(arq), L = 320, cv = document.createElement('canvas'); cv.width = cv.height = L;
        const s = Math.min(L / im.width, L / im.height), w = im.width * s, h = im.height * s; cv.getContext('2d').drawImage(im, (L - w) / 2, (L - h) / 2, w, h);
        d = cv.toDataURL('image/png'); if (d.length > MAX_MOLDURA) d = cv.toDataURL('image/webp', 0.85);
        if (!/^data:image\/(png|webp)/.test(d) || d.length > MAX_MOLDURA) throw new Error('Moldura grande demais. Use uma imagem mais simples.');
      } else throw new Error('Escolha uma imagem PNG, WebP ou GIF.');
      novaMoldura = d; rascunho.moldura = 'imagem'; render(); desenharEditor(); statusEd('Ficou assim? Aperte "Salvar perfil".', 'ok');
    } catch (e) { statusEd(e.message, 'erro'); }
  }

  async function salvar(botao) {
    botao.disabled = true; botao.textContent = 'Salvando…'; statusEd(novaMidia ? 'Enviando o banner… pode levar alguns segundos.' : '');
    try {
      const dados = { perfil: rascunho }; if (novaMidia !== undefined) dados.midia = novaMidia;
      if (novaMoldura !== undefined) dados.molduraMidia = novaMoldura;
      else if (rascunho.moldura !== 'imagem' && (atual.moldura || atual.molduraPendente)) dados.molduraMidia = ''; // trocou de moldura: apaga a imagem antiga
      if (rascunho.moldura === 'imagem' && novaMoldura === undefined && !(atual.moldura || atual.molduraPendente)) rascunho.moldura = 'nenhuma';
      if (rascunho.banner.tipo !== 'gradiente' && novaMidia === undefined && !(atual.midia || atual.midiaPendente)) rascunho.banner.tipo = 'gradiente';
      if (rascunho.banner.tipo === 'gradiente' && novaMidia === undefined && (atual.midia || atual.midiaPendente)) dados.midia = ''; // voltou para só cores: apaga o arquivo antigo
      const r = await C().api('salvarPerfil', dados);
      // o banner que acabou de subir já fica guardado aqui (não precisa baixar de novo)
      const id = atual.perfil.id, nova = r.midiaPendente || r.midia;
      if (novaMidia && nova) cacheMidia.set(id + ':' + nova.versao, previaLocal);
      const novaM = r.molduraPendente || r.moldura; if (novaMoldura && novaM) cacheMidia.set('m:' + id + ':' + novaM.versao, novaMoldura);
      atual.personalizacao = r.perfil; atual.midia = r.midia; atual.midiaPendente = r.midiaPendente; atual.midiaEstado = r.midiaEstado; atual.midiaTexto = r.midiaTexto;
      atual.moldura = r.moldura; atual.molduraPendente = r.molduraPendente;
      // favoritos da comunidade: o servidor manda prontos na próxima vez; por enquanto usa o que já tem
      atual.favoritos = r.perfil.favoritos.map(f => f.t === 'o' ? f : ((catalogoComunidade || []).find(x => x.id === f.id) && { t: 'c', ...(catalogoComunidade || []).find(x => x.id === f.id) }) || (atual.favoritos || []).find(x => x.t === 'c' && x.id === f.id)).filter(Boolean);
      previaLocal = ''; // fica no cache; não revogar
      fecharEditor();
    } catch (e) { statusEd(e.message, 'erro'); botao.disabled = false; botao.textContent = 'Salvar perfil'; }
  }

  /* ---------------- ligações com o resto do site ---------------- */
  // o que a página de grupos (grupos.js) usa igual ao perfil
  const pecas = { FUNDOS, FONTES, EFEITOS, CORES, MOTIVOS, fotoDe, efeitoHTML, carregarImagem };
  window.ArcadiaPerfil = { abrir, fechar, pecas, meu: () => { const u = C() && C().usuario(); if (u) abrir(u.id); else C() && C().abrir('entrar'); } };
  function peloLink() { const m = /^#perfil=([\w-]+)/.exec(location.hash); if (m && !(fundo && fundo.classList.contains('on'))) abrir(decodeURIComponent(m[1])); }
  addEventListener('hashchange', peloLink);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', peloLink); else peloLink();
})();
