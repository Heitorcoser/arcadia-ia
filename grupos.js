/* =========================================================================
   ARCÁDIA IA · grupos de jogos
   - Página do grupo (link: index.html#grupo=ID): banner, foto, jogos, equipe e "sobre".
   - Lista de grupos (index.html#grupos) com busca e "Seus grupos".
   - O dono personaliza tudo com prévia ao vivo, liga os jogos dele e escolhe a equipe.
   - Foto e banner de imagem só aparecem para os outros depois da verificação automática.
   A lista é uma tela do menu (menu.js, #tela-grupos); a página do grupo abre por cima, como o perfil.
   Usa as peças do perfil (ArcadiaPerfil.pecas) e o servidor pelo ArcadiaConta (conta.js).
   ========================================================================= */
(function () {
  'use strict';
  const RAIZ = new URL('.', (document.currentScript && document.currentScript.src) || location.href).href;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const C = () => window.ArcadiaConta, P = () => window.ArcadiaPerfil && ArcadiaPerfil.pecas;
  const nf = n => Number(n || 0).toLocaleString('pt-BR'), plural = (n, um, varios) => `${nf(n)} ${n === 1 ? um : varios}`;
  const cor = (v, p) => (/^#[0-9a-fA-F]{6}$/.test(String(v || '')) ? v : p);
  const api = (acao, d = {}) => C().api(acao, d); // o conta.js põe a sessão sozinho
  const FORMATOS = { quadrado: 'Quadrado', escudo: 'Escudo', hexagono: 'Hexágono', ficha: 'Ficha', redondo: 'Redondo' };
  const EMOJIS = ['🎮', '🕹️', '👾', '🐉', '🦊', '🐱', '🐸', '🦖', '🦈', '🐝', '👻', '💀', '🤖', '👽', '🔥', '⚡', '🌊', '❄️', '🌙', '⭐', '🌈', '🍕', '🍓', '⚽', '🏎️', '🚀', '⚔️', '🛡️', '👑', '💎', '🎵', '🧩'];
  const EM_BREVE = 'Os grupos chegam em breve. Falta só atualizar o servidor da Arcádia.';
  const textoErro = e => (/A[cç][aã]o desconhecida/i.test(e.message) ? EM_BREVE : e.message);

  const ic = (d, px = 18) => `<svg viewBox="0 0 24 24" width="${px}" height="${px}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    voltar: ic('<path d="M15 18l-6-6 6-6"/>'), mais: ic('<path d="M12 5v14M5 12h14"/>'), jogar: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>',
    link: ic('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'), pincel: ic('<path d="M14 6l4 4M4 20c3 0 5-1 5-3.5 0-1.4-1.1-2.5-2.5-2.500S4 15.5 4 17c0 1-.5 2-1.5 2.500M9 14L19.5 3.5a1.4 1.4 0 0 1 2 2L11 16"/>'),
    bandeira: ic('<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>'), lupa: ic('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>'), x: ic('<path d="M6 6l12 12M18 6L6 18"/>'), gente: ic('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-3.5 3-5.5 6.5-5.500s6 2 6.5 5.500M16 4.7a3.5 3.5 0 0 1 0 6.600M18 14.8c2 .7 3.2 2.5 3.5 5.2"/>'),
    cima: ic('<path d="M6 15l6-6 6 6"/>', 16), baixo: ic('<path d="M6 9l6 6 6-6"/>', 16), escudo: ic('<path d="M12 3l8 3v6c0 4.5-3.3 7.8-8 9-4.7-1.2-8-4.5-8-9V6z"/>', 16),
  };

  /* ---------------- estilos ---------------- */
  const st = document.createElement('style');
  st.textContent = `
.gp-fundo{position:fixed;inset:0;z-index:158;display:none;overflow-y:auto;-webkit-overflow-scrolling:touch;color:var(--text,#ececf3);background:var(--bg,#0a0a0f);font-family:Inter,system-ui,sans-serif}
.gp-fundo.on{display:block} 
.gp-pag{min-height:100%;padding-bottom:calc(72px + env(safe-area-inset-bottom));--gp-cor:#8b5cf6;font-family:var(--gp-fonte,Inter,system-ui,sans-serif)}
.gp-pag.pixel{font-size:12px;line-height:1.7}
.gp-topo{position:sticky;top:0;z-index:6;background:rgba(8,8,14,.78);backdrop-filter:blur(12px);border-bottom:1px solid rgba(255,255,255,.07);padding-top:env(safe-area-inset-top)}
.gp-topo>div{display:flex;gap:10px;align-items:center;height:56px}
.gp-topo b{flex:1;min-width:0;font:600 15px Inter,system-ui,sans-serif;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gp-cont{width:min(1120px,100%);margin:0 auto;padding:0 20px;box-sizing:border-box}
.gp-btn{min-height:42px;border-radius:12px;border:1px solid rgba(255,255,255,.16);background:rgba(20,20,30,.72);color:inherit;font:600 14px Inter,system-ui,sans-serif;cursor:pointer;padding:0 15px;display:inline-flex;align-items:center;justify-content:center;gap:8px;white-space:nowrap;text-decoration:none;transition:border-color .15s,background .15s}
.gp-btn:hover{border-color:var(--gp-cor,#8b5cf6)} .gp-btn:disabled{opacity:.55;cursor:default}
.gp-btn:focus-visible,.gp-fundo button:focus-visible,.gp-fundo input:focus-visible{outline:2px solid #fff;outline-offset:2px}
.gp-btn.pri{background:var(--gp-cor,#8b5cf6);border-color:transparent;color:var(--gp-texto,#fff)}
.gp-btn.ico{width:42px;padding:0;flex-shrink:0} .gp-btn.peq{min-height:34px;padding:0 11px;font-size:13px;border-radius:10px} .gp-btn.perigo{color:#fca5a5}
.gp-banner{position:relative;height:clamp(150px,20vw,250px);width:100%;border-radius:0 0 24px 24px;overflow:hidden;background:linear-gradient(120deg,var(--b1,#8b5cf6),var(--b2,#22d3ee))}
.gp-banner::before{content:"";position:absolute;inset:0;background:radial-gradient(60% 120% at 85% 0,rgba(255,255,255,.22),transparent 60%),radial-gradient(50% 100% at 0 100%,rgba(0,0,0,.35),transparent 70%)}
.gp-banner.com-img::before{display:none}
.gp-banner>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.gp-tag{position:absolute;right:12px;bottom:12px;background:rgba(0,0,0,.72);border-radius:999px;padding:5px 11px;font:600 12px Inter,sans-serif;z-index:3;display:inline-flex;gap:6px;align-items:center}
.gp-cab{display:grid;grid-template-columns:auto 1fr auto;gap:4px 20px;align-items:center;padding:24px 0 6px}
.gp-emb{--lado:104px;width:var(--lado);height:var(--lado);display:grid;place-items:center;background:var(--fc,#8b5cf6) center/cover no-repeat;font-size:calc(var(--lado)*.5);line-height:1;user-select:none;flex-shrink:0;font-family:Inter,system-ui,sans-serif}
.gp-emb.quadrado{border-radius:24%} .gp-emb.redondo{border-radius:50%}
.gp-emb.escudo{clip-path:polygon(0 6%,50% 0,100% 6%,100% 56%,93% 73%,78% 87%,50% 100%,22% 87%,7% 73%,0 56%);font-size:calc(var(--lado)*.46)}
.gp-emb.hexagono{clip-path:polygon(50% 0,95% 25%,95% 75%,50% 100%,5% 75%,5% 25%);font-size:calc(var(--lado)*.44)}
.gp-emb.ficha{clip-path:polygon(18% 0,82% 0,82% 7%,93% 7%,93% 18%,100% 18%,100% 82%,93% 82%,93% 93%,82% 93%,82% 100%,18% 100%,18% 93%,7% 93%,7% 82%,0 82%,0 18%,7% 18%,7% 7%,18% 7%)}
.gp-nome{min-width:0}
.gp-nome h1{margin:0;font-size:clamp(24px,4.2vw,38px);line-height:1.12;letter-spacing:-.4px;overflow-wrap:anywhere;font-family:var(--gp-fonte-t,"Space Grotesk",Inter,sans-serif)}
.gp-pag.pixel .gp-nome h1{font-size:clamp(17px,3vw,25px);letter-spacing:0;line-height:1.4}
.gp-frase{margin:6px 0 0;color:#d9d6e6;font-size:15.5px;line-height:1.45;overflow-wrap:anywhere}
.gp-meta{margin:9px 0 0;color:#aeaabf;font:500 13.5px/1.5 Inter,sans-serif;display:flex;flex-wrap:wrap;gap:2px 14px}
.gp-meta button{background:none;border:0;padding:0;color:#fff;font:inherit;font-weight:600;cursor:pointer;text-decoration:underline;text-decoration-color:rgba(255,255,255,.3);text-underline-offset:3px}
.gp-acoes{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;max-width:380px}
.gp-aviso{background:rgba(251,191,36,.1);border:1px solid rgba(251,191,36,.4);border-radius:14px;padding:11px 14px;margin-top:12px;font:14px/1.5 Inter,sans-serif;color:#fde68a}
.gp-pedidos{border:1px solid var(--gp-cor);border-radius:18px;padding:6px 14px;margin-top:16px;background:rgba(10,10,16,.6)}
.gp-corpo{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:36px;margin-top:26px;align-items:start}
.gp-corpo h2{margin:0 0 14px;font:700 20px "Space Grotesk",Inter,sans-serif} .gp-pag.pixel .gp-corpo h2{font:400 14px/1.5 var(--gp-fonte)}
.gp-lado>section+section{margin-top:28px;padding-top:26px;border-top:1px solid rgba(255,255,255,.1)}
.gp-cabjogos{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px} .gp-cabjogos h2{margin:0}
.gp-destaque{position:relative;display:block;width:100%;aspect-ratio:16/7;border:0;border-radius:20px;overflow:hidden;background:#15151f;color:#fff;padding:0;cursor:pointer;text-align:left;font:inherit}
.gp-capa{position:absolute;inset:0;display:grid;place-items:center;font-size:54px;background:linear-gradient(135deg,#1b2440,#2a1b40)}
.gp-capa img,.gp-capa svg{width:100%;height:100%;object-fit:cover;display:block;transition:transform .5s}
.gp-destaque:hover .gp-capa img,.gp-jogo:hover .gp-capa img{transform:scale(1.04)}
.gp-destaque .sombra{position:absolute;inset:0;background:linear-gradient(0deg,rgba(5,5,9,.94) 0,rgba(5,5,9,.6) 38%,transparent 72%)}
.gp-destaque .txt{position:absolute;left:22px;right:22px;bottom:20px;display:flex;align-items:flex-end;gap:16px}
.gp-destaque .txt>span:first-child{flex:1;min-width:0}
.gp-destaque strong{display:block;font:700 clamp(20px,3vw,28px)/1.15 "Space Grotesk",Inter,sans-serif;overflow-wrap:anywhere}
.gp-destaque small{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;color:#d3d0df;font:14px/1.45 Inter,sans-serif;margin-top:5px}
.gp-grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:18px 16px;margin-top:18px}
.gp-jogo{border:0;background:none;color:inherit;padding:0;text-align:left;cursor:pointer;font:inherit;min-width:0}
.gp-jogo .gp-capa{position:relative;inset:auto;aspect-ratio:16/9;border-radius:14px;overflow:hidden;font-size:34px}
.gp-jogo b{display:block;margin-top:9px;font:600 15px/1.3 Inter,sans-serif;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gp-jogo small{display:block;color:#a9a5ba;font:13px Inter,sans-serif;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gp-sobre{margin:0;white-space:pre-wrap;overflow-wrap:anywhere;font-size:15px;line-height:1.65;color:#dcd9e8}
.gp-pessoa{display:flex;align-items:center;gap:11px;width:100%;background:none;border:0;color:inherit;padding:7px 0;text-align:left;font:600 14.5px Inter,sans-serif;min-width:0}
button.gp-pessoa,.gp-pessoa [data-gp-perfil]{cursor:pointer}
.gp-pessoa .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap} .gp-pessoa small{color:#a9a5ba;font:12.5px Inter,sans-serif;display:block}
.gp-av{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#8b5cf6,#22d3ee) center/cover no-repeat;color:#fff;font:800 15px Inter,sans-serif;flex-shrink:0} .gp-av.emo{font-size:20px}
.gp-vazio{color:#a9a5ba;font:14.5px/1.6 Inter,sans-serif;margin:0} .gp-caixavazia{border:1px dashed rgba(255,255,255,.2);border-radius:20px;padding:34px 22px;text-align:center} .gp-caixavazia .gp-btn{margin-top:16px}
.gp-espera{display:grid;place-items:center;min-height:56vh;font:15px/1.6 Inter,sans-serif;color:#a9a5ba;text-align:center;padding:20px}
/* lista */
@media (max-width:640px){.gp-lcab{padding-top:14px}}
.gp-busca{position:relative;width:min(320px,100%)} .gp-busca svg{position:absolute;left:13px;top:12px;color:#8f8ba3}
.gp-busca input{width:100%;box-sizing:border-box;height:42px;border-radius:12px;border:1px solid var(--line2,#33334a);background:var(--surface,#13131b);color:inherit;padding:0 14px 0 40px;font:16px Inter,sans-serif}
.gp-lista h2{font:700 20px "Space Grotesk",Inter,sans-serif;margin:26px 0 14px} .gp-lista h2:first-child{margin-top:4px}
.gp-cartoes{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}
.gp-cartao{position:relative;display:flex;gap:14px;align-items:center;text-align:left;border:1px solid var(--line,#262634);border-radius:18px;padding:16px;cursor:pointer;color:inherit;font:inherit;overflow:hidden;background:linear-gradient(105deg,color-mix(in srgb,var(--c1) 30%,#13131b),#13131b 62%);transition:border-color .15s,transform .15s;min-width:0}
.gp-cartao:hover{border-color:var(--c1);transform:translateY(-2px)}
.gp-cartao .gp-emb{--lado:68px}
.gp-cartao .t{min-width:0;flex:1} .gp-cartao b{display:block;font:700 17px/1.25 "Space Grotesk",Inter,sans-serif;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gp-cartao p{margin:3px 0 0;color:#cbc8d8;font:13.5px/1.4 Inter,sans-serif;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gp-cartao small{display:block;margin-top:5px;color:#a9a5ba;font:12.5px Inter,sans-serif}
.gp-n{background:#22d3ee;color:#04212a;border-radius:999px;font:700 12px/20px Inter,sans-serif;min-width:20px;padding:0 6px;box-sizing:border-box;text-align:center;display:inline-block}
.gp-mais{display:flex;justify-content:center;margin:24px 0}
/* editor */
.gp-ed{position:fixed;right:0;top:0;bottom:0;width:min(410px,100%);z-index:172;background:#11111a;border-left:1px solid #2a2a3a;display:flex;flex-direction:column;font:14px Inter,system-ui,sans-serif;color:#ececf3;box-shadow:-20px 0 50px rgba(0,0,0,.5)}
.gp-ed-topo{display:flex;align-items:center;gap:8px;padding:12px 16px 4px} .gp-ed-topo b{flex:1;font:700 18px "Space Grotesk",Inter,sans-serif}
.gp-abas{display:flex;gap:2px;padding:6px 10px 0;overflow-x:auto;border-bottom:1px solid #2a2a3a;scrollbar-width:none;flex-shrink:0} .gp-abas::-webkit-scrollbar{display:none}
.gp-abas button{flex-shrink:0;height:42px;border:0;border-bottom:3px solid transparent;background:none;color:#a9a5ba;font:600 14px Inter,sans-serif;cursor:pointer;padding:0 11px} .gp-abas button.sel{color:#fff;border-color:var(--gp-cor,#8b5cf6)}
.gp-ed-corpo{flex:1;overflow-y:auto;padding:18px 16px} .gp-ed-pe{display:flex;gap:8px;align-items:center;padding:12px 16px calc(12px + env(safe-area-inset-bottom));border-top:1px solid #2a2a3a} .gp-ed-pe .gp-btn{flex:1;min-height:46px}
.gp-ed h3{margin:22px 0 9px;font:600 14px Inter,sans-serif;color:#fff} .gp-ed h3:first-child{margin-top:0}
.gp-ed input[type=text],.gp-ed textarea,.gp-j input[type=text]{width:100%;box-sizing:border-box;background:#0a0a0f;border:1px solid #33334a;border-radius:12px;color:inherit;padding:11px 12px;font:16px/1.45 Inter,sans-serif;outline:none} .gp-ed textarea{min-height:130px;resize:vertical} .gp-ed input:focus,.gp-ed textarea:focus,.gp-j input:focus{border-color:var(--gp-cor,#8b5cf6)}
.gp-dica{color:#9d99b0;font:13px/1.5 Inter,sans-serif;margin:8px 0 0} .gp-cont-l{float:right;color:#8f8ba3;font:12.5px Inter,sans-serif}
.gp-ops{display:flex;gap:7px;flex-wrap:wrap} .gp-ops button{min-height:40px;border-radius:11px;border:1px solid #33334a;background:#1a1a25;color:inherit;font:600 13.5px Inter,sans-serif;cursor:pointer;padding:0 13px}
.gp-ops button.sel,.gp-fundos button.sel,.gp-formas button.sel{border-color:#fff;box-shadow:0 0 0 2px var(--gp-cor,#8b5cf6)}
.gp-cores{display:flex;gap:8px;flex-wrap:wrap;align-items:center} .gp-cores button{width:32px;height:32px;border-radius:50%;border:2px solid transparent;cursor:pointer;padding:0} .gp-cores button.sel{border-color:#11111a;box-shadow:0 0 0 2px #fff} .gp-cores input[type=color]{width:40px;height:34px;border:0;background:none;padding:0;cursor:pointer}
.gp-fundos{display:grid;grid-template-columns:repeat(4,1fr);gap:7px} .gp-fundos button{height:54px;border-radius:12px;border:1px solid #33334a;cursor:pointer;color:#fff;font:600 12px Inter,sans-serif;text-shadow:0 1px 3px #000;display:flex;align-items:flex-end;justify-content:center;padding-bottom:6px}
.gp-formas{display:grid;grid-template-columns:repeat(5,1fr);gap:7px} .gp-formas button{border:1px solid #33334a;border-radius:12px;background:#1a1a25;color:inherit;padding:10px 2px 7px;display:grid;justify-items:center;gap:7px;font:600 11.5px Inter,sans-serif;cursor:pointer} .gp-formas .gp-emb{--lado:34px;font-size:16px}
.gp-emojis{display:grid;grid-template-columns:repeat(8,1fr);gap:5px} .gp-emojis button{aspect-ratio:1;border:1px solid transparent;border-radius:10px;background:#1a1a25;font-size:20px;cursor:pointer;padding:0} .gp-emojis button.sel{border-color:#fff;background:#2a2a3c}
.gp-linha{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #22222f;min-width:0} .gp-linha:last-child{border:0} .gp-linha .mini{width:62px;height:36px;border-radius:8px;overflow:hidden;position:relative;flex-shrink:0;background:#1a1a25} .gp-linha .mini .gp-capa{font-size:16px} .gp-linha .nm{flex:1;min-width:0;font:600 14px/1.3 Inter,sans-serif;overflow:hidden;text-overflow:ellipsis;white-space:nowrap} .gp-linha .nm small{display:block;color:#9d99b0;font:12.5px Inter,sans-serif;overflow:hidden;text-overflow:ellipsis}
.gp-linha .gp-btn.ico{width:36px;min-height:36px}
.gp-status{font:13.5px/1.45 Inter,sans-serif;min-height:0;padding:0 16px} .gp-status:not(:empty){padding:10px 16px 0} .gp-status.erro{color:#fca5a5} .gp-status.ok{color:#86efac}
.gp-j{position:fixed;inset:0;z-index:182;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:16px;font:14px/1.5 Inter,system-ui,sans-serif;color:#ececf3} .gp-j>div{background:#13131b;border:1px solid #33334a;border-radius:20px;width:min(480px,100%);max-height:86vh;overflow:auto;padding:22px;box-sizing:border-box} .gp-j h3{margin:0 0 6px;font:700 21px "Space Grotesk",Inter,sans-serif}
.gp-j .pe{display:flex;gap:8px;justify-content:flex-end;margin-top:18px} .gp-j label.op{display:flex;gap:10px;align-items:center;min-height:44px;padding:0 12px;border:1px solid #262634;border-radius:12px;margin:6px 0;cursor:pointer} .gp-j textarea{width:100%;box-sizing:border-box;min-height:64px;margin-top:8px;background:#0a0a0f;color:inherit;border:1px solid #33334a;border-radius:12px;padding:10px;font:16px Inter,sans-serif}
/* perfil: grupos da pessoa */
.gp-noperfil{display:flex;gap:8px;flex-wrap:wrap;padding:8px var(--pf-margem,40px) 0} .gp-noperfil button{display:inline-flex;align-items:center;gap:9px;min-height:44px;padding:0 14px 0 8px;border-radius:14px;border:1px solid rgba(255,255,255,.14);background:rgba(16,16,26,.72);color:inherit;font:600 14px Inter,sans-serif;cursor:pointer} .gp-noperfil .gp-emb{--lado:30px} .gp-noperfil small{color:#a9a5ba;font:12.5px Inter,sans-serif}
@media (min-width:641px){.gp-fundo.editando .gp-pag{margin-right:410px} .gp-fundo.editando .gp-corpo{grid-template-columns:1fr} .gp-fundo.editando .gp-cab{grid-template-columns:auto 1fr} .gp-fundo.editando .gp-acoes{display:none}}
@media (max-width:900px){.gp-corpo{grid-template-columns:1fr;gap:30px} .gp-lado>section:first-child{border-top:1px solid rgba(255,255,255,.1);padding-top:26px} .gp-cab{grid-template-columns:auto 1fr} .gp-acoes{grid-column:1/-1;max-width:none;justify-content:flex-start;margin-top:12px}}
@media (max-width:640px){
  .gp-cont{padding:0 16px} .gp-topo .gp-cont{padding:0 10px}
  .gp-banner{width:auto;margin:0 -16px;border-radius:0;height:auto;aspect-ratio:5/2}
  .gp-emb{--lado:76px} .gp-cab{gap:2px 14px;padding-top:16px} .gp-meta{font-size:13px;gap:0 12px;margin-top:6px} .gp-frase{font-size:15px}
  .gp-acoes{flex-wrap:nowrap} .gp-acoes .larga{flex:1 1 0;min-width:0;padding:0 8px} .gp-acoes .gp-btn:not(.larga) span{display:none} .gp-acoes .gp-btn:not(.larga){width:46px;padding:0;flex-shrink:0} .gp-acoes .gp-btn{min-height:46px}
  .gp-corpo{margin-top:22px} .gp-destaque{aspect-ratio:4/3} .gp-destaque .txt{left:16px;right:16px;bottom:16px} .gp-grade{grid-template-columns:repeat(2,minmax(0,1fr));gap:16px 12px}
  .gp-busca{order:3;width:100%} .gp-cartoes{grid-template-columns:1fr;gap:10px} .gp-cartao{padding:13px} .gp-cartao .gp-emb{--lado:60px}
  .gp-ed{top:auto;height:58dvh;width:100%;border-left:0;border-top:1px solid #2a2a3a;border-radius:22px 22px 0 0} .gp-fundo.editando .gp-pag{padding-bottom:60dvh} .gp-fundo.editando .gp-acoes{display:none}
  .gp-j{align-items:flex-end;padding:0} .gp-j>div{width:100%;border-radius:22px 22px 0 0;padding-bottom:calc(20px + env(safe-area-inset-bottom));max-height:88dvh} .gp-j .pe .gp-btn{flex:1;min-height:46px}
  .gp-noperfil{padding-left:16px;padding-right:16px}
}
@media (max-width:380px){.gp-acoes .larga{font-size:13px} .gp-acoes .larga svg{display:none}}
@media (prefers-reduced-motion:reduce){.gp-fundo *{transition:none!important;animation:none!important}}`;
  document.head.appendChild(st);

  /* ---------------- estado ---------------- */
  let fundo = null, atual = null, rasc = null, novas = {}, abaEd = 'foto', pedido = 0;
  let dadosLista = null, buscaL = '', pedidoL = 0;
  const imgs = new Map(); // "g123:versão" (foto) e "b:g123:versão" (banner) → data:

  function montar() {
    if (fundo) return;
    fundo = document.createElement('div'); fundo.className = 'gp-fundo'; fundo.id = 'gp-fundo'; fundo.setAttribute('role', 'dialog'); fundo.setAttribute('aria-modal', 'true'); fundo.setAttribute('aria-label', 'Grupos');
    document.body.appendChild(fundo);
    fundo.addEventListener('click', cliques);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && aberto() && !$('.gp-j') && !$('.pf-fundo.on')) voltar(); });
  }
  const pronto = () => !!(C() && P()), porHash = h => { try { history.replaceState(history.state, '', location.pathname + location.search + h); } catch (e) {} };
  const aberto = () => (fundo && fundo.classList.contains('on') && atual ? atual.id : '');
  const folha = () => (window.ArcadiaMenu ? ArcadiaMenu.folha : { abriu() {}, fechou() {} });
  // o voltar do celular: fecha a janela, depois o editor e só então o grupo
  function sair() {
    const j = $('.gp-j'); if (j) j.fechar(); else if (rasc) { if (largar()) fecharEditor(); } else return fechar();
    folha().abriu(sair);
  }
  function mostrar() { montar(); fecharEditor(true); fundo.classList.add('on'); document.body.style.overflow = 'hidden'; folha().abriu(sair); }
  function fechar() {
    if (!largar()) return; fecharEditor(true); pedido++; if (!fundo || !fundo.classList.contains('on')) return;
    fundo.classList.remove('on'); fundo.innerHTML = ''; atual = null;
    if (!$('#ct-fundo.on')) document.body.style.overflow = '';
    if (/^#grupo=/.test(location.hash)) porHash(window.ArcadiaMenu ? ArcadiaMenu.endereco() : '');
    folha().fechou(sair); if (!dadosLista && naTela()) mostrarLista();
  }
  function voltar() { if (rasc) { if (largar()) fecharEditor(); return; } fechar(); }
  const largar = () => !rasc || !mudou() || confirm('Sair sem salvar o que você mudou no grupo?');
  const topo = (titulo, dir = '') => `<div class="gp-topo"><div class="gp-cont"><button class="gp-btn ico" data-gp="voltar" aria-label="Voltar">${I.voltar}</button><b>${titulo}</b>${dir}</div></div>`;
  const espera = (titulo, msg, botao = '') => { fundo.innerHTML = `<div class="gp-pag">${topo(titulo)}<div class="gp-espera"><div>${esc(msg)}${botao ? '<br><br>' + botao : ''}</div></div></div>`; };

  // foto do grupo: a imagem aprovada ou o emoji sobre a cor
  function emblema(g, img) {
    const f = FORMATOS[g.formato] ? g.formato : 'quadrado';
    return img ? `<span class="gp-emb ${f}" style="--fc:${esc(cor(g.cor, '#8b5cf6'))};background-image:url(${esc(img)})"></span>` : `<span class="gp-emb ${f}" style="--fc:${esc(cor(g.cor, '#8b5cf6'))}"${g.chaveFoto ? ` data-gp-foto="${esc(g.chaveFoto)}"` : ''}>${esc(g.emoji || '🎮')}</span>`;
  }
  const fotoOk = d => /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(String(d || ''));
  // troca o emoji pela foto quando ela chega; pede várias de uma vez
  async function buscarFotos(raiz) {
    const pinta = () => raiz.querySelectorAll('[data-gp-foto]').forEach(e => { const d = imgs.get(e.dataset.gpFoto); if (d) { e.style.backgroundImage = `url(${d})`; e.textContent = ''; e.removeAttribute('data-gp-foto'); } });
    pinta(); const faltam = [...new Set([...raiz.querySelectorAll('[data-gp-foto]')].map(e => e.dataset.gpFoto))]; if (!faltam.length) return;
    try { const r = await api('fotosGrupos', { fotos: faltam }); for (const k in r.fotos) if (fotoOk(r.fotos[k])) imgs.set(k, r.fotos[k]); pinta(); } catch (e) {}
  }
  // texto preto ou branco no botão, conforme a cor de destaque
  function textoSobre(c) { const n = parseInt(cor(c, '#8b5cf6').slice(1), 16), l = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return 0.2126 * l(n >> 16) + 0.7152 * l((n >> 8) & 255) + 0.0722 * l(n & 255) > 0.3 ? '#0b0b12' : '#fff'; }

  /* ---------------- lista de grupos ---------------- */
  const secao = () => $('#tela-grupos'), naTela = () => !!(window.ArcadiaMenu && ArcadiaMenu.tela() === 'grupos');
  function lista() { fechar(); if (window.ArcadiaMenu) { if (naTela()) mostrarLista(); else ArcadiaMenu.ir('grupos'); } }
  // o menu chama quando a tela Grupos aparece
  async function mostrarLista() {
    if (!secao()) return; if (!pronto()) { secao().innerHTML = '<div class="gp-espera">Carregando os grupos…</div>'; return setTimeout(() => naTela() && mostrarLista(), 300); }
    buscaL = ''; renderLista(true); const n = ++pedidoL;
    try { const r = await api('listarGrupos'); if (n !== pedidoL) return; dadosLista = r; renderLista(); }
    catch (e) { if (n === pedidoL && !dadosLista) $('.gp-lista').innerHTML = `<div class="gp-espera"><div>${esc(textoErro(e))}${textoErro(e) === EM_BREVE ? '' : '<br><br><button class="gp-btn" data-gp="lista">Tentar de novo</button>'}</div></div>`; }
  }
  const cartao = g => `<button class="gp-cartao" data-gp-abrir="${esc(g.id)}" style="--c1:${esc(cor(g.cor1, '#8b5cf6'))}">${emblema({ ...g, chaveFoto: g.foto ? g.id + ':' + g.foto : '' })}<span class="t"><b>${esc(g.nome)}</b>${g.frase ? `<p>${esc(g.frase)}</p>` : ''}<small>${g.foraDoAr ? 'Fora do ar' : `${g.jogos ? plural(g.jogos, 'jogo', 'jogos') : 'Sem jogos ainda'} · ${plural(g.membros, 'membro', 'membros')}`}${g.papel ? ' · ' + ({ dono: 'você é o dono', equipe: 'você é da equipe', membro: 'você participa', pedido: 'pedido enviado' }[g.papel] || '') : ''}</small></span>${g.pedidos ? `<span class="gp-n" title="Pedidos para entrar">${nf(g.pedidos)}</span>` : ''}</button>`;
  function renderLista(nova) {
    const t = secao();
    if (nova || !$('.gp-lista', t)) t.innerHTML = `<div class="mn-cab gp-lcab"><h1>Grupos</h1><label class="gp-busca">${I.lupa}<input type="search" id="gp-busca" placeholder="Buscar grupo" aria-label="Buscar grupo" maxlength="40"></label><button class="gp-btn pri" data-gp="criar">${I.mais}Criar grupo</button></div><div class="gp-lista"></div>`;
    const d = dadosLista, el = $('.gp-lista', t); if (!d) { el.innerHTML = '<div class="gp-espera">Carregando os grupos…</div>'; return; }
    const meus = !buscaL && d.meus || [], outros = d.grupos.filter(g => !meus.some(m => m.id === g.id)), tem = meus.length || outros.length;
    el.innerHTML = (meus.length ? `<h2>Seus grupos</h2><div class="gp-cartoes">${meus.map(cartao).join('')}</div>` : '') +
      (outros.length ? `${buscaL ? '' : `<h2>${meus.length ? 'Outros grupos' : 'Todos os grupos'}</h2>`}<div class="gp-cartoes">${outros.map(cartao).join('')}</div>${d.proximo ? '<div class="gp-mais"><button class="gp-btn" data-gp="mais">Mostrar mais</button></div>' : ''}` : '') +
      (tem ? '' : `<div class="gp-caixavazia"><p class="gp-vazio">${buscaL ? `Nenhum grupo com “${esc(buscaL)}”.` : 'Ninguém criou um grupo ainda. O primeiro pode ser o seu.'}</p>${buscaL ? '' : `<button class="gp-btn pri" data-gp="criar">${I.mais}Criar grupo</button>`}</div>`);
    buscarFotos(el);
  }
  let tBusca = 0;
  function digitouLista(ev) {
    if (ev.target.id !== 'gp-busca') return;
    clearTimeout(tBusca); tBusca = setTimeout(async () => {
      buscaL = ev.target.value.trim(); const n = ++pedidoL;
      try { const r = await api('listarGrupos', { q: buscaL }); if (n === pedidoL) { dadosLista = buscaL ? { ...dadosLista, grupos: r.grupos, proximo: r.proximo } : r; renderLista(); } } catch (e) {}
    }, 450);
  }
  async function maisGrupos(b) { b.disabled = true; try { const r = await api('listarGrupos', { q: buscaL, inicio: dadosLista.proximo }); dadosLista.grupos = dadosLista.grupos.concat(r.grupos); dadosLista.proximo = r.proximo; renderLista(); } catch (e) { b.disabled = false; } }

  /* ---------------- página do grupo ---------------- */
  async function abrir(id) {
    id = String(id || ''); if (!/^g\w+$/.test(id)) return;
    if (!pronto()) return setTimeout(() => abrir(id), 300);
    mostrar(); atual = null; porHash('#grupo=' + id); fundo.scrollTop = 0; espera('Grupos', 'Abrindo o grupo…');
    const n = ++pedido;
    try { const r = await api('verGrupo', { id }); if (n !== pedido) return; atual = r; render(); }
    catch (e) { if (n === pedido) espera('Grupos', textoErro(e), `<button class="gp-btn" data-gp-abrir="${esc(id)}">Tentar de novo</button>`); }
  }
  const oficial = id => (window.JOGOS || []).find(j => j.id === id);
  function jogoTela(j) {
    if (j.t !== 'o') return { ...j, sub: `por ${j.autor || 'Anônimo'}`, capaHtml: /^data:image\/(jpeg|png|webp);base64,/.test(j.capa || '') ? `<img src="${esc(j.capa)}" alt="" loading="lazy">` : '🎮' };
    const o = oficial(j.id); if (!o) return null;
    return { ...j, nome: o.nome, descricao: o.sinopse, sub: 'Jogo da Arcádia', capaHtml: /^\s*<svg[\s>]/.test(o.capa || '') ? `<img src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(o.capa.trim())}" alt="" loading="lazy">` : '🎮' };
  }
  const jogosTela = () => (atual.jogos || []).map(jogoTela).filter(Boolean);
  function fotoPessoa(u) { const f = P().fotoDe(u); return `<span class="gp-av ${f.cls}" style="${f.estilo}">${esc(f.txt)}</span>`; }
  const selos = u => (C().selos && u.selos && u.selos.length ? C().selos(u.selos, 16) : C().selo ? C().selo(u.selo, 16) : '');
  const pessoa = (u, sub = '') => `<button class="gp-pessoa" data-gp-perfil="${esc(u.id)}">${fotoPessoa(u)}<span class="nm">${esc(u.nome)} ${selos(u)}${sub ? `<small>${sub}</small>` : ''}</span></button>`;
  // imagem que vale agora: arquivo novo da prévia > esperando verificação (só o dono) > aprovada
  function imagemAtual(q) {
    const g = rasc || atual.grupo; if (g[q].tipo !== 'imagem') return null;
    if (novas[q]) return { url: novas[q] }; if (novas[q] === '') return null;
    const v = atual[q + 'Pendente'] || atual[q + 'Versao']; return v ? { v, k: (q === 'banner' ? 'b:' : '') + atual.id + ':' + v, espera: !!atual[q + 'Pendente'] } : null;
  }
  async function carregarImagem(q, m) {
    if (m.url) return m.url; if (imgs.has(m.k)) return imgs.get(m.k);
    const r = await api('imagemGrupo', { id: atual.id, qual: q, versao: m.v }); if (!fotoOk(r.imagem)) throw new Error('imagem'); imgs.set(m.k, r.imagem); return r.imagem;
  }
  function render() {
    if (!atual) return;
    const d = atual, g = rasc || d.grupo, pc = P(), fonte = (pc.FONTES[g.fonte] || pc.FONTES.padrao)[1], dono = d.papel === 'dono', js = jogosTela(), eq = [d.dono, ...d.equipe].filter(Boolean);
    const mb = imagemAtual('banner'), mf = imagemAtual('foto'), rol = fundo.scrollTop;
    let ac = '';
    if (dono) ac = `<button class="gp-btn pri larga" data-gp="editar">${I.pincel}Personalizar</button><button class="gp-btn larga" data-gp="ligar">${I.mais}Ligar jogos</button>`;
    else if (d.papel === 'equipe') ac = `<button class="gp-btn pri larga" data-gp="ligar">${I.mais}Ligar jogos</button><button class="gp-btn larga" data-gp="sair">Sair</button>`;
    else if (d.papel === 'membro') ac = '<button class="gp-btn larga" data-gp="sair">Sair do grupo</button>';
    else if (d.papel === 'pedido') ac = '<button class="gp-btn larga" data-gp="sair">Cancelar pedido</button>';
    else ac = `<button class="gp-btn pri larga" data-gp="entrar">${g.entrada === 'pedido' ? 'Pedir para entrar' : 'Entrar no grupo'}</button>`;
    ac += `<button class="gp-btn" data-gp="link" aria-label="Copiar link do grupo" title="Copiar link do grupo">${I.link}<span>Copiar link</span></button>`;
    if (!dono) ac += `<button class="gp-btn ico" data-gp="denunciar" aria-label="Denunciar grupo" title="Denunciar grupo">${I.bandeira}</button>`;
    const mod = d.podeModerar ? `<div class="gp-aviso">Você é o criador da Arcádia. <button class="gp-btn peq" data-gp="mod-ocultar">Esconder grupo</button> <button class="gp-btn peq perigo" data-gp="mod-remover">Apagar grupo</button></div>` : '';
    const pri = js[0], resto = js.slice(1);
    const jogos = js.length ? `<button class="gp-destaque" data-gp-jogar="${esc(pri.chave)}"><span class="gp-capa">${pri.capaHtml}</span><span class="sombra"></span><span class="txt"><span><strong>${esc(pri.nome)}</strong><small>${esc(pri.descricao || pri.sub)}</small></span><span class="gp-btn pri">${I.jogar}Jogar</span></span></button>
        ${resto.length ? `<div class="gp-grade">${resto.map(j => `<button class="gp-jogo" data-gp-jogar="${esc(j.chave)}"><span class="gp-capa">${j.capaHtml}</span><b>${esc(j.nome)}</b><small>${esc(j.sub)}${j.jogadas ? ' · ' + plural(j.jogadas, 'partida', 'partidas') : ''}</small></button>`).join('')}</div>` : ''}`
      : `<div class="gp-caixavazia"><p class="gp-vazio">${dono || d.papel === 'equipe' ? 'Ligue um jogo que você publicou. O primeiro fica em destaque.' : 'Este grupo ainda não tem jogos.'}</p>${dono || d.papel === 'equipe' ? `<button class="gp-btn pri" data-gp="ligar">${I.mais}Ligar jogos</button>` : ''}</div>`;
    const pedidos = dono && !rasc && (d.pedidos || []).length ? `<section class="gp-pedidos">${d.pedidos.map(u => `<div class="gp-pessoa">${fotoPessoa(u)}<span class="nm" data-gp-perfil="${esc(u.id)}">${esc(u.nome)}<small>quer entrar no grupo</small></span><button class="gp-btn peq pri" data-gp-papel="membro" data-conta="${esc(u.id)}">Aceitar</button><button class="gp-btn peq" data-gp-papel="fora" data-conta="${esc(u.id)}">Recusar</button></div>`).join('')}</section>` : '';
    fundo.classList.toggle('editando', !!rasc);
    fundo.innerHTML = `<div class="gp-pag${g.fonte === 'pixel' ? ' pixel' : ''}" style="background:${(pc.FUNDOS[g.fundo] || pc.FUNDOS.noite)[1]};--gp-cor:${esc(cor(g.destaque, '#8b5cf6'))};--gp-texto:${textoSobre(g.destaque)};--gp-fonte:${fonte}${g.fonte === 'padrao' ? '' : ';--gp-fonte-t:' + fonte}">
      ${topo(rasc ? 'Prévia do grupo' : 'Grupos')}
      <div class="gp-cont">
        <div class="gp-banner" style="--b1:${esc(cor(g.banner.cor1, '#8b5cf6'))};--b2:${esc(cor(g.banner.cor2, '#22d3ee'))}">${pc.efeitoHTML(g.efeito)}${mb && mb.espera && !rasc ? `<span class="gp-tag">${I.escudo}Só você vê, em verificação</span>` : ''}</div>
        <div class="gp-cab"><span id="gp-emb">${emblema({ formato: g.formato, emoji: g.foto.emoji, cor: g.foto.cor })}</span>
          <div class="gp-nome"><h1>${esc(g.nome || 'Sem nome')}</h1>${g.frase ? `<p class="gp-frase">${esc(g.frase)}</p>` : ''}<div class="gp-meta">${d.dono ? `<span>de <button data-gp-perfil="${esc(d.dono.id)}">${esc(d.dono.nome)}</button> ${selos(d.dono)}</span>` : ''}<span>${plural(d.membros, 'membro', 'membros')}</span><span>${plural(js.length, 'jogo', 'jogos')}</span></div></div>
          <div class="gp-acoes">${ac}</div></div>
        ${rasc ? '' : (d.avisos || []).map(t => `<div class="gp-aviso">${esc(t)}</div>`).join('') + mod}${pedidos}
        <div class="gp-corpo"><section><h2>Jogos</h2>${jogos}</section>
          <aside class="gp-lado">${g.sobre ? `<section><h2>Sobre</h2><p class="gp-sobre">${esc(g.sobre)}</p></section>` : ''}
            <section><h2>Equipe</h2>${eq.map((u, i) => pessoa(u, i ? '' : 'Dono')).join('')}${d.membros > eq.length ? `<button class="gp-btn peq" style="margin-top:10px" data-gp="membros">${I.gente}Ver membros</button>` : ''}</section></aside></div>
      </div></div>`;
    fundo.scrollTop = rol;
    const jf = mf && (mf.url || imgs.get(mf.k)), alvo = $('#gp-emb', fundo), ban = $('.gp-banner', fundo);
    const porFoto = u => { if (alvo.isConnected) alvo.innerHTML = emblema({ formato: g.formato, cor: g.foto.cor }, u); };
    const porBanner = u => { if (!ban.isConnected) return; const im = document.createElement('img'); im.alt = ''; im.src = u; ban.insertBefore(im, ban.firstChild); ban.classList.add('com-img'); };
    if (jf) porFoto(jf); else if (mf) carregarImagem('foto', mf).then(porFoto).catch(() => {});
    if (mb) { const jb = mb.url || imgs.get(mb.k); if (jb) porBanner(jb); else carregarImagem('banner', mb).then(porBanner).catch(() => {}); }
  }

  /* ---------------- cliques ---------------- */
  const exigirConta = () => { if (C().logado()) return true; fechar(); C().abrir('entrar'); return false; };
  async function fazer(b, fn) { if (b) b.disabled = true; try { await fn(); } catch (e) { alert(textoErro(e)); if (b && b.isConnected) b.disabled = false; } }
  async function recarregar() { const n = pedido, r = await api('verGrupo', { id: atual.id }); if (n === pedido) { atual = r; render(); if (rasc) desenharEditor(); } }
  async function cliques(ev) {
    const ab = ev.target.closest('[data-gp-abrir]'); if (ab) return abrir(ab.dataset.gpAbrir);
    if (rasc && ev.target.closest('[data-gp-jogar],[data-gp-perfil]')) return; // na prévia, só olha
    const pf = ev.target.closest('[data-gp-perfil]'); if (pf) return ArcadiaPerfil.abrir(pf.dataset.gpPerfil);
    const jg = ev.target.closest('[data-gp-jogar]'); if (jg) return jogar(jg.dataset.gpJogar);
    const pp = ev.target.closest('[data-gp-papel]'); if (pp) return fazer(pp, async () => { await api('papelGrupo', { id: atual.id, conta: pp.dataset.conta, papel: pp.dataset.gpPapel }); dadosLista = null; await recarregar(); });
    const b = ev.target.closest('[data-gp]'); if (!b) return; const ac = b.dataset.gp;
    if (ac === 'voltar') return voltar(); if (ac === 'lista') return lista(); if (ac === 'criar') return criar(); if (ac === 'mais') return maisGrupos(b);
    if (!atual) return; const id = atual.id;
    if (ac === 'link') { const link = RAIZ + 'index.html#grupo=' + id; try { await navigator.clipboard.writeText(link); aviso('Link do grupo copiado.'); } catch (e) { prompt('Copie o link do grupo:', link); } return; }
    if (ac === 'entrar') { if (exigirConta()) fazer(b, async () => { await api('entrarGrupo', { id }); dadosLista = null; await recarregar(); }); return; }
    if (ac === 'sair') { if (atual.papel === 'equipe' && atual.jogos.some(j => j.donoDoLink === (C().usuario() || {}).id) && !confirm('Seus jogos saem do grupo junto com você. Sair mesmo?')) return; return fazer(b, async () => { await api('sairGrupo', { id }); dadosLista = null; await recarregar(); }); }
    if (ac === 'editar') return abrirEditor(); if (ac === 'ligar') return ligar(); if (ac === 'membros') return exigirConta() && membros(); if (ac === 'denunciar') return exigirConta() && denunciar();
    if (ac === 'mod-ocultar' || ac === 'mod-remover') { const rem = ac === 'mod-remover'; if (!confirm(rem ? 'Apagar este grupo de vez? Os jogos continuam no ar.' : 'Esconder este grupo de todo mundo?')) return; return fazer(b, async () => { await api('moderar', { id: 'grupo:' + id, opcao: rem ? 'remover' : 'ocultar' }); dadosLista = null; lista(); }); }
  }
  function aviso(t) { let e = $('#gp-toast'); if (!e) { e = document.createElement('div'); e.id = 'gp-toast'; e.setAttribute('role', 'status'); e.style.cssText = 'position:fixed;left:50%;bottom:calc(26px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:190;background:#ececf3;color:#0b0b12;border-radius:12px;padding:11px 16px;font:600 14px Inter,sans-serif;max-width:88vw'; document.body.appendChild(e); } e.textContent = t; e.hidden = false; clearTimeout(aviso.t); aviso.t = setTimeout(() => { e.hidden = true; }, 2200); }
  // abre o jogo pelo mesmo caminho dos outros botões do site (idade mínima e planos continuam valendo)
  function jogar(k) {
    const t = k[0], id = k.slice(2), clica = (a, v) => { const b = document.createElement('button'); b.setAttribute(a, v); b.style.display = 'none'; document.body.appendChild(b); b.click(); b.remove(); };
    const inicial = !!(window.JOGOS && $('#frame')); fechar();
    if (t === 'o') { if (inicial) clica('data-jogar', id); else location.href = RAIZ + 'index.html'; return; }
    if (inicial && $(`[data-jogar-p="o:${CSS.escape(id)}"]`)) return clica('data-jogar-p', 'o:' + id);
    location.href = RAIZ + 'studio/jogar.html?nuvem=' + encodeURIComponent(id);
  }
  function janela(html, rotulo) {
    const j = document.createElement('div'); j.className = 'gp-j'; j.setAttribute('role', 'dialog'); j.setAttribute('aria-modal', 'true'); j.setAttribute('aria-label', rotulo); j.innerHTML = `<div>${html}</div>`;
    const sai = () => { j.remove(); document.removeEventListener('keydown', tecla); }, tecla = e => { if (e.key === 'Escape') sai(); };
    j.addEventListener('click', e => { if (e.target === j || e.target.closest('[data-x]')) sai(); }); document.addEventListener('keydown', tecla); document.body.appendChild(j); j.fechar = sai; return j;
  }
  function criar() {
    if (!pronto()) return setTimeout(criar, 300); if (!exigirConta()) return;
    const lim = dadosLista && dadosLista.podeCriar === false ? dadosLista.limite : 0;
    if (lim) return janela(`<h3>Você já tem ${lim} grupos</h3><p class="gp-vazio">Esse é o limite da sua conta. Apague um deles para criar outro.</p><div class="pe"><button class="gp-btn pri" data-x>Entendi</button></div>`, 'Limite de grupos');
    const j = janela(`<h3>Criar grupo</h3><p class="gp-vazio" style="margin-bottom:16px">Comece pelo nome. Foto, banner e cores vêm na próxima tela.</p><form><input type="text" id="gp-novo" maxlength="30" placeholder="Nome do grupo" aria-label="Nome do grupo" autocomplete="off"><p class="gp-status erro" style="padding:0" role="alert"></p><div class="pe"><button type="button" class="gp-btn" data-x>Cancelar</button><button class="gp-btn pri">Criar grupo</button></div></form>`, 'Criar grupo'), i = $('#gp-novo', j); i.focus();
    $('form', j).onsubmit = async ev => {
      ev.preventDefault(); const b = $('.pri', j), s = $('.gp-status', j); b.disabled = true; b.textContent = 'Criando…'; s.textContent = '';
      try { const r = await api('criarGrupo', { nome: i.value }); j.fechar(); dadosLista = null; mostrar(); atual = r; pedido++; porHash('#grupo=' + r.id); fundo.scrollTop = 0; render(); abrirEditor(); }
      catch (e) { s.textContent = textoErro(e); b.disabled = false; b.textContent = 'Criar grupo'; }
    };
  }
  async function membros() {
    const id = atual.id, dono = atual.papel === 'dono', j = janela('<h3>Membros</h3><div class="l"><p class="gp-vazio">Carregando…</p></div><div class="pe"><button class="gp-btn" data-x>Fechar</button></div>', 'Membros'), l = $('.l', j); let ini = 0, primeira = true;
    const mais = async () => {
      try {
        const r = await api('membrosGrupo', { id, inicio: ini }); if (primeira) l.innerHTML = r.membros.length ? '' : `<p class="gp-vazio">${r.porIdade ? 'Ninguém da sua idade por enquanto.' : 'Só a equipe por enquanto.'}</p>`; primeira = false; const m = $('.m', l); if (m) m.remove();
        if (!ini && r.porIdade && r.membros.length) l.innerHTML = '<p class="gp-vazio">Aqui aparece gente da sua idade.</p>'; l.insertAdjacentHTML('beforeend', r.membros.map(u => `<div class="gp-pessoa">${fotoPessoa(u)}<span class="nm" data-perfil="${esc(u.id)}" style="cursor:pointer">${esc(u.nome)} ${selos(u)}</span>${dono ? `<button class="gp-btn peq" data-p="equipe" data-c="${esc(u.id)}">Pôr na equipe</button><button class="gp-btn peq perigo" data-p="fora" data-c="${esc(u.id)}">Tirar</button>` : ''}</div>`).join('') + (r.proximo ? '<div class="gp-mais m"><button class="gp-btn peq" data-mais>Mostrar mais</button></div>' : '')); ini = r.proximo;
      } catch (e) { l.innerHTML = `<p class="gp-vazio">${esc(textoErro(e))}</p>`; }
    };
    l.onclick = ev => {
      if (ev.target.closest('[data-mais]')) return mais(); const pf = ev.target.closest('[data-perfil]'); if (pf) { j.fechar(); return ArcadiaPerfil.abrir(pf.dataset.perfil); }
      const b = ev.target.closest('[data-p]'); if (b) fazer(b, async () => { await api('papelGrupo', { id, conta: b.dataset.c, papel: b.dataset.p }); b.closest('.gp-pessoa').remove(); await recarregar(); });
    };
    mais();
  }
  function denunciar() {
    const id = atual.id, j = janela(`<h3>Denunciar grupo</h3><p class="gp-vazio">Ninguém fica sabendo quem denunciou.</p>${P().MOTIVOS.map(([v, t]) => `<label class="op"><input type="radio" name="gp-mot" value="${v}">${esc(t)}</label>`).join('')}<div class="gp-aviso" hidden><b>Não abra o grupo de novo.</b> Ele sai do ar na hora. Se envolver criança, denuncie também na <a href="https://new.safernet.org.br/denuncie" target="_blank" rel="noopener" style="color:inherit">SaferNet</a>.</div><textarea maxlength="300" placeholder="Conte o que viu (opcional)" aria-label="Conte o que viu"></textarea><p class="gp-status erro" style="padding:0" role="alert"></p><div class="pe"><button class="gp-btn" data-x>Cancelar</button><button class="gp-btn pri" disabled>Enviar denúncia</button></div>`, 'Denunciar grupo'), b = $('.pri', j);
    j.querySelectorAll('[name=gp-mot]').forEach(r => r.onchange = () => { b.disabled = false; $('.gp-aviso', j).hidden = r.value !== 'menor'; });
    b.onclick = async () => {
      b.disabled = true;
      try { const r = await api('denunciarGrupo', { id, motivo: $('[name=gp-mot]:checked', j).value, texto: $('textarea', j).value }); j.fechar(); aviso(r.jaDenunciou ? 'Você já denunciou este grupo.' : r.oculto ? 'Denúncia enviada. O grupo saiu do ar.' : 'Denúncia enviada. A gente vai olhar.'); if (r.oculto) { dadosLista = null; lista(); } }
      catch (e) { $('.gp-status', j).textContent = textoErro(e); b.disabled = false; }
    };
  }

  /* ---------------- ligar jogos ---------------- */
  async function ligar() {
    const id = atual.id, j = janela('<h3>Ligar jogos</h3><p class="gp-vazio">Só aparecem os jogos que você publicou. Cada jogo fica em um grupo por vez.</p><div class="l" style="margin-top:12px"><p class="gp-vazio">Carregando…</p></div><div class="pe"><button class="gp-btn pri" data-x>Pronto</button></div>', 'Ligar jogos'), l = $('.l', j);
    let r; try { r = await api('jogosParaLigar', { id }); } catch (e) { l.innerHTML = `<p class="gp-vazio">${esc(textoErro(e))}</p>`; return; }
    const lin = x => `<div class="gp-linha"><span class="mini"><span class="gp-capa">${x.capaHtml}</span></span><span class="nm">${esc(x.nome)}${x.nota ? `<small>${esc(x.nota)}</small>` : ''}</span><button class="gp-btn peq ${x.aqui ? '' : 'pri'}" data-k="${esc(x.chave)}" ${x.outroGrupo ? 'disabled' : ''}>${x.aqui ? 'Tirar' : 'Ligar'}</button></div>`;
    const meus = r.jogos.map(x => ({ ...jogoTela({ ...x, t: 'c' }), nota: x.outroGrupo ? 'Está no grupo ' + x.outroGrupo : x.estado && x.estado !== 'publico' ? x.estadoTexto : '' }));
    const ofi = r.oficiais ? (window.JOGOS || []).map(o => ({ ...jogoTela({ t: 'o', id: o.id }), chave: 'o:' + o.id, aqui: r.oficiaisAqui.includes('o:' + o.id) })) : [];
    l.innerHTML = (meus.length ? meus.map(lin).join('') : ofi.length ? '' : `<div class="gp-caixavazia"><p class="gp-vazio">Você ainda não publicou nenhum jogo.</p><a class="gp-btn pri" href="${RAIZ}studio/index.html">Criar no Studio</a></div>`) + (ofi.length ? `<h3 style="font-size:16px;margin:18px 0 4px">Jogos oficiais</h3>${ofi.map(lin).join('')}` : '');
    l.onclick = ev => { const b = ev.target.closest('[data-k]'); if (!b) return; const tira = b.textContent === 'Tirar'; fazer(b, async () => { await api(tira ? 'desligarJogo' : 'ligarJogo', { id, jogo: b.dataset.k }); b.textContent = tira ? 'Ligar' : 'Tirar'; b.classList.toggle('pri', tira); b.disabled = false; dadosLista = null; await recarregar(); if (rasc) { rasc.ordem = null; } }); };
  }

  /* ---------------- editor (só o dono) ---------------- */
  const copia = o => JSON.parse(JSON.stringify(o));
  const mudou = () => !!rasc && (Object.keys(novas).length > 0 || !!rasc.ordem || JSON.stringify({ ...rasc, ordem: 0 }) !== JSON.stringify({ ...atual.grupo, ordem: 0 }));
  function abrirEditor() {
    if (!atual || atual.papel !== 'dono') return;
    rasc = copia(atual.grupo); rasc.ordem = null; novas = {}; abaEd = 'foto';
    let ed = $('#gp-ed'); if (!ed) { ed = document.createElement('div'); ed.id = 'gp-ed'; ed.className = 'gp-ed'; ed.setAttribute('aria-label', 'Personalizar grupo'); document.body.appendChild(ed); ed.addEventListener('click', clicouEd); ed.addEventListener('input', digitouEd); ed.addEventListener('change', trocouEd); }
    render(); desenharEditor(); fundo.scrollTop = 0;
  }
  function fecharEditor(sem) { const ed = $('#gp-ed'); if (ed) ed.remove(); const tinha = !!rasc; rasc = null; novas = {}; if (fundo) fundo.classList.remove('editando'); if (tinha && !sem) render(); }
  const status = (t, tipo = '') => { const s = $('#gp-status'); if (s) { s.textContent = t; s.className = 'gp-status ' + tipo; } };
  function desenharEditor() {
    const ed = $('#gp-ed'); if (!ed || !rasc) return; const g = rasc, pc = P(), rol = ($('.gp-ed-corpo', ed) || {}).scrollTop || 0, mesma = ed.dataset.tela === abaEd;
    ed.style.setProperty('--gp-cor', cor(g.destaque, '#8b5cf6')); ed.style.setProperty('--gp-texto', textoSobre(g.destaque)); ed.dataset.tela = abaEd;
    const cores = (campo, v) => `<div class="gp-cores">${pc.CORES.map(c => `<button type="button" data-cor="${campo}" data-v="${c}" class="${v === c ? 'sel' : ''}" style="background:${c}" aria-label="Cor ${c}" aria-pressed="${v === c}"></button>`).join('')}<input type="color" data-livre="${campo}" value="${esc(v)}" aria-label="Outra cor"></div>`;
    const ops = (campo, o, v) => `<div class="gp-ops">${Object.entries(o).map(([k, t]) => `<button type="button" data-op="${campo}" data-v="${k}" class="${v === k ? 'sel' : ''}" aria-pressed="${v === k}">${esc(Array.isArray(t) ? t[0] : t)}</button>`).join('')}</div>`;
    const arq = (q, t) => `<label class="gp-btn">${t}<input type="file" accept="image/*" data-arq="${q}" hidden></label>`, seg = '<p class="gp-dica">A imagem passa pela verificação automática antes de aparecer para os outros.</p>';
    let h = '';
    if (abaEd === 'foto') h = `<h3>O que aparece</h3>${ops('foto.tipo', { emoji: 'Emoji', imagem: 'Imagem' }, g.foto.tipo)}
      ${g.foto.tipo === 'imagem' ? `<div style="margin-top:12px">${arq('foto', 'Escolher foto')}</div>${seg}` : `<h3>Emoji</h3><div class="gp-emojis">${EMOJIS.map(e => `<button type="button" data-emoji="${e}" class="${g.foto.emoji === e ? 'sel' : ''}" aria-label="${e}">${e}</button>`).join('')}</div><h3>Cor atrás</h3>${cores('foto.cor', g.foto.cor)}`}
      <h3>Formato</h3><div class="gp-formas">${Object.entries(FORMATOS).map(([k, t]) => `<button type="button" data-op="formato" data-v="${k}" class="${g.formato === k ? 'sel' : ''}" aria-pressed="${g.formato === k}">${emblema({ formato: k, cor: g.foto.cor, emoji: ' ' })}${t}</button>`).join('')}</div>`;
    else if (abaEd === 'banner') h = `<h3>Tipo de banner</h3>${ops('banner.tipo', { cores: 'Cores', imagem: 'Imagem' }, g.banner.tipo)}
      ${g.banner.tipo === 'imagem' ? `<div style="margin-top:12px">${arq('banner', 'Escolher imagem')}</div><p class="gp-dica">Fica melhor deitada, três vezes mais larga que alta.</p>${seg}` : ''}
      <h3>Primeira cor</h3>${cores('banner.cor1', g.banner.cor1)}<h3>Segunda cor</h3>${cores('banner.cor2', g.banner.cor2)}<h3>Efeito</h3>${ops('efeito', pc.EFEITOS, g.efeito)}`;
    else if (abaEd === 'visual') h = `<h3>Cor de destaque</h3>${cores('destaque', g.destaque)}<h3>Fundo da página</h3><div class="gp-fundos">${Object.entries(pc.FUNDOS).map(([k, v]) => `<button type="button" data-op="fundo" data-v="${k}" class="${g.fundo === k ? 'sel' : ''}" aria-pressed="${g.fundo === k}" style="background:${v[1]}">${v[0]}</button>`).join('')}</div><h3>Letra</h3>${ops('fonte', pc.FONTES, g.fonte)}`;
    else if (abaEd === 'textos') { const cp = (k, n, max) => `<h3><label for="gp-${k}">${n}</label><span class="gp-cont-l" id="gp-c-${k}">${g[k].length}/${max}</span></h3>`; h = `${cp('nome', 'Nome', 30)}<input type="text" id="gp-nome" data-t="nome" maxlength="30" value="${esc(g.nome)}">${cp('frase', 'Frase curta', 80)}<input type="text" id="gp-frase" data-t="frase" maxlength="80" value="${esc(g.frase)}" placeholder="O que o grupo faz">${cp('sobre', 'Sobre', 600)}<textarea id="gp-sobre" data-t="sobre" maxlength="600" placeholder="Conte a história do grupo">${esc(g.sobre)}</textarea><p class="gp-dica">Links, telefones e @ de redes sociais não entram.</p>`; }
    else if (abaEd === 'jogos') { const js = jogosTela(); h = `<h3>Ordem dos jogos</h3>${js.length ? js.map((x, i) => `<div class="gp-linha"><span class="mini"><span class="gp-capa">${x.capaHtml}</span></span><span class="nm">${esc(x.nome)}<small>${i ? esc(x.sub) : 'Em destaque'}</small></span><button class="gp-btn ico" data-sobe="${i}" ${i ? '' : 'disabled'} aria-label="Subir ${esc(x.nome)}">${I.cima}</button><button class="gp-btn ico" data-desce="${i}" ${i < js.length - 1 ? '' : 'disabled'} aria-label="Descer ${esc(x.nome)}">${I.baixo}</button></div>`).join('') : '<p class="gp-vazio">Nenhum jogo ligado ainda.</p>'}<div style="margin-top:14px"><button class="gp-btn" data-ed="ligar">${I.mais}Ligar jogos</button></div>`; }
    else h = `<h3>Quem pode entrar</h3>${ops('entrada', { aberta: 'Qualquer pessoa', pedido: 'Só com seu sim' }, g.entrada)}<h3>Equipe</h3><p class="gp-dica" style="margin:0 0 8px">Quem é da equipe também liga os próprios jogos aqui.</p>${atual.equipe.length ? atual.equipe.map(u => `<div class="gp-linha">${fotoPessoa(u)}<span class="nm">${esc(u.nome)}</span><button class="gp-btn peq" data-tirar-eq="${esc(u.id)}">Tirar da equipe</button></div>`).join('') : '<p class="gp-vazio">Só você por enquanto.</p>'}<div style="margin-top:12px"><button class="gp-btn" data-ed="membros">${I.gente}Escolher entre os membros</button></div><h3 style="margin-top:34px">Apagar grupo</h3><p class="gp-dica" style="margin:0 0 10px">Os jogos continuam publicados.</p><button class="gp-btn perigo" data-ed="apagar">Apagar grupo</button>`;
    const abas = { foto: 'Foto', banner: 'Banner', visual: 'Visual', textos: 'Textos', jogos: 'Jogos', gente: 'Pessoas' };
    ed.innerHTML = `<div class="gp-ed-topo"><b>Personalizar grupo</b><button class="gp-btn ico" data-ed="fechar" aria-label="Fechar">${I.x}</button></div><div class="gp-abas" role="tablist">${Object.entries(abas).map(([k, t]) => `<button role="tab" data-aba="${k}" class="${abaEd === k ? 'sel' : ''}" aria-selected="${abaEd === k}">${t}</button>`).join('')}</div><div class="gp-ed-corpo">${h}</div><div class="gp-status" id="gp-status" role="status"></div><div class="gp-ed-pe"><button class="gp-btn" data-ed="fechar">Cancelar</button><button class="gp-btn pri" data-ed="salvar">Salvar grupo</button></div>`;
    if (mesma) $('.gp-ed-corpo', ed).scrollTop = rol;
    const sel = $('.gp-abas .sel', ed); if (sel) sel.parentNode.scrollLeft = sel.offsetLeft - 60;
  }
  const por = (campo, v) => { const [a, b] = campo.split('.'); if (b) rasc[a][b] = v; else rasc[a] = v; };
  function clicouEd(ev) {
    const t = s => ev.target.closest(s); let b;
    if ((b = t('[data-aba]'))) { abaEd = b.dataset.aba; return desenharEditor(); }
    if ((b = t('[data-cor]'))) { por(b.dataset.cor, b.dataset.v); render(); return desenharEditor(); }
    if ((b = t('[data-op]'))) { por(b.dataset.op, b.dataset.v); render(); return desenharEditor(); }
    if ((b = t('[data-emoji]'))) { rasc.foto.emoji = b.dataset.emoji; render(); return desenharEditor(); }
    if ((b = t('[data-sobe],[data-desce]'))) { const i = +(b.dataset.sobe ?? b.dataset.desce), k = b.dataset.sobe !== undefined ? i - 1 : i + 1, js = jogosTela().map(x => atual.jogos.find(y => y.chave === x.chave)); [js[i], js[k]] = [js[k], js[i]]; atual.jogos = js; rasc.ordem = js.map(x => x.chave); render(); return desenharEditor(); }
    if ((b = t('[data-tirar-eq]'))) return fazer(b, async () => { await api('papelGrupo', { id: atual.id, conta: b.dataset.tirarEq, papel: 'membro' }); await recarregar(); });
    if (!(b = t('[data-ed]'))) return; const ac = b.dataset.ed;
    if (ac === 'fechar') { if (largar()) { const reler = !!rasc.ordem; fecharEditor(); if (reler) recarregar().catch(() => {}); } return; }
    if (ac === 'ligar') return ligar(); if (ac === 'membros') return membros(); if (ac === 'salvar') return salvar(b);
    if (ac === 'apagar') { const j = janela(`<h3>Apagar “${esc(atual.grupo.nome)}”?</h3><p class="gp-vazio">O grupo some para todo mundo e não volta. Os jogos continuam publicados.</p><div class="pe"><button class="gp-btn" data-x>Cancelar</button><button class="gp-btn perigo" id="gp-apaga">Apagar grupo</button></div>`, 'Apagar grupo'); $('#gp-apaga', j).onclick = e => fazer(e.target, async () => { await api('apagarGrupo', { id: atual.id }); j.fechar(); fecharEditor(true); dadosLista = null; lista(); }); }
  }
  let tR = 0; const depois = () => { clearTimeout(tR); tR = setTimeout(() => { if (rasc) render(); }, 180); };
  function digitouEd(ev) {
    const t = ev.target;
    if (t.dataset.t) { rasc[t.dataset.t] = t.value; const c = $('#gp-c-' + t.dataset.t); if (c) c.textContent = t.value.length + '/' + t.maxLength; depois(); }
    else if (t.dataset.livre) { por(t.dataset.livre, t.value.toLowerCase()); depois(); }
  }
  function trocouEd(ev) { const t = ev.target; if (t.dataset.livre) return desenharEditor(); if (t.dataset.arq) { const a = t.files && t.files[0]; t.value = ''; if (a) preparar(t.dataset.arq, a); } }
  // corta no formato e regrava em JPEG no aparelho (tira localização da foto e deixa leve)
  async function preparar(q, arq) {
    const b = $('[data-ed="salvar"]'); if (b) b.disabled = true; status('Preparando a imagem…');
    try {
      if (!/^image\//.test(arq.type)) throw new Error('Escolha uma imagem.');
      const im = await P().carregarImagem(arq), max = q === 'foto' ? 40000 : 400000; let sai = '';
      if (im.width < 64 || im.height < 64) throw new Error('Essa imagem é pequena demais.');
      for (const [L, A] of q === 'foto' ? [[256, 256], [192, 192], [144, 144]] : [[1500, 500], [1200, 400], [900, 300]]) {
        const cv = document.createElement('canvas'), x = cv.getContext('2d'), s = Math.max(L / im.width, A / im.height); cv.width = L; cv.height = A;
        x.fillStyle = q === 'foto' ? cor(rasc.foto.cor, '#8b5cf6') : '#000'; x.fillRect(0, 0, L, A); x.imageSmoothingQuality = 'high'; x.drawImage(im, (L - im.width * s) / 2, (A - im.height * s) / 2, im.width * s, im.height * s);
        for (const ql of [0.88, 0.78, 0.66]) { const d = cv.toDataURL('image/jpeg', ql); if (d.length <= max) { sai = d; break; } } if (sai) break;
      }
      if (!fotoOk(sai)) throw new Error('Não consegui preparar essa imagem. Tente outra.');
      if (!rasc) return; novas[q] = sai; rasc[q].tipo = 'imagem'; render(); desenharEditor(); status('Imagem pronta. Falta salvar.', 'ok');
    } catch (e) { status(e.message, 'erro'); } finally { const s = $('[data-ed="salvar"]'); if (s) s.disabled = false; }
  }
  async function salvar(b) {
    b.disabled = true; b.textContent = 'Salvando…'; status('');
    try {
      const g = copia(rasc), d = { id: atual.id }; if (!g.ordem) delete g.ordem;
      for (const q of ['foto', 'banner']) { const vazio = q === 'foto' ? 'emoji' : 'cores', tinha = atual[q + 'Versao'] || atual[q + 'Pendente']; if (g[q].tipo === 'imagem') { if (novas[q]) d[q] = novas[q]; else if (!tinha) g[q].tipo = vazio; } else if (tinha) d[q] = ''; }
      d.grupo = g; const r = await api('salvarGrupo', d);
      for (const q of ['foto', 'banner']) if (d[q] && r[q + 'Pendente']) imgs.set((q === 'banner' ? 'b:' : '') + r.id + ':' + r[q + 'Pendente'], d[q]);
      atual = r; dadosLista = null; fecharEditor(); fundo.scrollTop = 0; aviso('Grupo salvo.');
    } catch (e) { status(textoErro(e), 'erro'); b.disabled = false; b.textContent = 'Salvar grupo'; }
  }

  /* ---------------- ligações com o resto do site ---------------- */
  function doPerfil(l) {
    if (!Array.isArray(l) || !l.length) return ''; setTimeout(() => { const e = $('.gp-noperfil'); if (e) buscarFotos(e); }, 0);
    return `<div class="gp-noperfil">${l.map(g => `<button data-gp-ir="${esc(g.id)}">${emblema({ ...g, chaveFoto: g.foto ? g.id + ':' + g.foto : '' })}<span>${esc(g.nome)} <small>${g.papel === 'dono' ? 'dono' : 'equipe'}</small></span></button>`).join('')}</div>`;
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-gp-ir]'); if (b) { if (window.ArcadiaPerfil) ArcadiaPerfil.fechar(); abrir(b.dataset.gpIr); } });
  document.addEventListener('click', e => { if (e.target.closest('#tela-grupos')) cliques(e); });
  document.addEventListener('input', digitouLista);
  addEventListener('arcadia-conta', () => { dadosLista = null; if (naTela()) mostrarLista(); });
  window.ArcadiaGrupos = { abrir, lista, mostrarLista, criar, fechar, aberto, doPerfil };
  function peloLink() { const m = /^#grupo=(g\w+)$/.exec(location.hash); if (m) { if (!atual || atual.id !== m[1]) abrir(m[1]); } }
  addEventListener('hashchange', peloLink);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', peloLink); else peloLink();
})();
