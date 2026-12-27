// FNIF · começo de tudo
import { monta, menu, liga } from 'fnif/jogo';
const b = document.querySelector('#barra i'), c = document.querySelector('#carrega');
try { await monta(k => { b.style.transform = `scaleX(${Math.min(1, k)})`; }); liga(); c.hidden = true; document.querySelector('#entrada').hidden = false; const vai = () => { document.querySelector('#entrada').hidden = true; import('fnif/som').then(({ Som }) => Som.liga()); menu(); }; document.querySelector('#entrada').addEventListener('click', vai, { once: true }); addEventListener('keydown', function f() { if (!document.querySelector('#entrada').hidden) { vai(); } removeEventListener('keydown', f); }); window.FNIF_PRONTO = true; try { parent.postMessage({ fonte: 'arcadia-jogo', id: 'four-nights-in-forest', evento: 'iniciado' }, '*'); } catch (e) { } }
catch (e) { console.error(e); c.querySelector('p').textContent = 'Este aparelho não conseguiu abrir o jogo em 3D. Atualize o navegador e tente de novo.'; c.classList.add('erro'); }
