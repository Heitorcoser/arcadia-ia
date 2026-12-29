/* Liga tudo: título, história, teclado, relógio. */
import { D, cfg, guardaCfg, leNuvem, avisar } from './nucleo.js'; import { som } from './som.js'; import { palco, carrega, TUDO, lugares, imagem } from './palco.js'; import { comeca, sai, avanca, conversa, nivel, E } from './motor.js'; import { titulo, pausa, topo, limpa } from './telas.js'; import { quadroMini, tecla, emJogo, pularMini, paraMini, teste, mini } from './minis.js';
const P = document.getElementById('pausa'), J = document.getElementById('jogo'); guardaCfg(); palco.mede(); let jogando = false, aberta = null;
const inicio = () => { P.hidden = true; titulo(async z => { jogando = true; som.liga(); const r = await comeca(z); if (r === 'fim' || r === 'saiu') { jogando = false; aberta = null; inicio(); } }); };
const abrePausa = () => { if (!jogando || aberta) return; const m = emJogo(); paraMini(true); const d = aberta = pausa({ mini: m, conversa, sair: () => { aberta = null; sai(); }, pular: pularMini }); const f = d.fecha; const t = d.parentNode, v = t.fecha; d.fecha = () => { aberta = null; paraMini(false); f(); }; void v; };
P.onclick = () => { som.toca('papel', .4); abrePausa(); };
addEventListener('resize', () => palco.mede()); addEventListener('orientationchange', () => setTimeout(() => palco.mede(), 200));
addEventListener('pointerdown', () => som.liga(), { capture: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) { som.pausa(); if (emJogo()) abrePausa(); } else som.volta(); });
/* tocar em qualquer canto da cena também avança a fala */
document.getElementById('palco').addEventListener('click', () => { if (jogando) avanca(); });
addEventListener('keydown', e => {
  if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName) && e.key !== 'Escape') return; if (e.key === 'Escape') { e.preventDefault(); const t = topo(); if (t?.classList.contains('tela') && !t.querySelector('.livres')) { (t.firstElementChild.fecha || t.fecha)?.(); return; } abrePausa(); return; }
  if (tecla(e, true)) { e.preventDefault(); return; } const t = topo(); if (t?.classList.contains('cartao') && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); t.avanca(); return; } if (t) return; const n = +e.key; const O = document.querySelectorAll('#escolhas:not([hidden]) .op'); if (n && O[n - 1]) { O[n - 1].click(); return; } if ((e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') && e.target.tagName !== 'BUTTON' && !e.repeat) { e.preventDefault(); som.liga(); avanca(); }
}); addEventListener('keyup', e => { if (tecla(e, false)) e.preventDefault(); });
let antes = performance.now(); const laco = n => { const dt = Math.min(.05, (n - antes) / 1000); antes = n; if (window.__para) { requestAnimationFrame(laco); return; } if (!quadroMini(dt)) palco.quadro(dt); else { P.style.zIndex = 0; } document.body.classList.toggle('emjogo', emJogo()); requestAnimationFrame(laco); };
(async () => {
  const T = document.getElementById('tela'); T.innerHTML = '<div class="cartao" id="carga"><h1>Chamando a Shizuka</h1><div class="barra" style="width:240px"><i style="width:4%"></i></div></div>'; const b = T.querySelector('i'); try { await document.fonts.load('900 30px "Zen Maru Gothic"', 'Aa神田'); } catch (e) { }
  await Promise.race([carrega(['sala-tarde', ...TUDO()], v => { b.style.width = 4 + v * 96 + '%'; }), new Promise(r => setTimeout(r, 25000))]); await Promise.race([leNuvem(), new Promise(r => setTimeout(r, 2500))]); palco.S.itens = D.jogo?.base?.itens || []; requestAnimationFrame(laco); avisar('pronto'); inicio();
  /* o resto chega enquanto ele joga */ (async () => { for (const n of [...lugares, 'corpo-obento-jaqueta', 'corpo-pudim-casa', 'corpo-canja-casa', 'corpo-capacete-jaqueta', 'corpo-nuggets-jaqueta', 'moto-0', 'moto-1', 'moto-2', 'gato-calmo', 'gato-feliz', 'gato-bravo', 'gato-quer', 'item-gato', 'item-caneca', 'item-pelucia', 'item-flores', 'item-capacete2']) await imagem(n).pronta; window.__tudo = 1; })();
})();
if (location.hash === '#teste') window.__t = { D, mini, quadroMini, cfg, som, palco, teste, avanca, get E() { return E; }, nivel };
