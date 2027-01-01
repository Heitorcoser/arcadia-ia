/* O nome do jogo mora aqui (e no <title> do index.html, que a página usa antes de o código rodar). */
window.JOGO = { nome: 'Programar com o Dog', cima: 'programar com o', baixo: ['D', 'G'] };
document.title = JOGO.nome; window.VERSAO_JOGO = '1.0.0';
/* Logo: o cachorro é o "O" de DOG. Letra pintada, com o mesmo pincel do Fusível. */
JOGO.logo = (linha) => { const [a, b] = JOGO.baixo, L = (t, x) => `<text x="${x}" y="318" text-anchor="middle" font-size="262" font-family="Pintada,Impact,sans-serif">${t}</text>`, dg = L(a, 92) + L(b, 452);
  return `<svg class="logo ${linha ? 'emlinha' : ''}" viewBox="0 0 560 350" role="img" aria-label="${JOGO.nome}">
<g font-family="Codigo,monospace" font-weight="800" font-size="50"><text x="18" y="54" fill="var(--ink)">${JOGO.cima.replace(/(\S+)/, '<tspan fill="var(--c-ordem)">$1</tspan>').replace(' com o', '<tspan fill="var(--ink)"> com o</tspan>')}</text><rect class="cursor" x="478" y="14" width="24" height="50" fill="var(--lampada)"/></g>
<defs><filter id="pincelL" x="-5%" y="-5%" width="112%" height="112%"><feTurbulence type="fractalNoise" baseFrequency=".02" numOctaves="2" seed="8" result="r"/><feDisplacementMap in="SourceGraphic" in2="r" scale="7" result="t"/><feTurbulence type="fractalNoise" baseFrequency=".012 .4" numOctaves="3" seed="3"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .07  0 0 0 0 .03  0 0 0 -2.2 1.15"/><feComposite in2="t" operator="in" result="g"/><feMerge><feMergeNode in="t"/><feMergeNode in="g"/></feMerge></filter></defs>
<g transform="translate(9 9)" fill="#2b1710" stroke="#2b1710" stroke-width="16" stroke-linejoin="round" filter="url(#pincelL)">${dg}</g><g fill="var(--tomate)" stroke="#2b1710" stroke-width="7" paint-order="stroke" stroke-linejoin="round" filter="url(#pincelL)">${dg}</g>
<g transform="translate(118 82) scale(1.56)">${FUSIVEL.cabeca('feliz')}</g></svg>`; };
