/* Fusível, o vira-lata caramelo que cuida da luz do parque. Desenho próprio, em SVG. */
window.FUSIVEL = (() => {
  const c = { pelo: '#e09a52', sombra: '#b96c33', claro: '#f7d9a8', esc: '#3a2119', lingua: '#ff7f8c', col: '#36b5a6', luz: '#ffd166', capa: '#ffcf4a', capaS: '#d99a1e' };
  const olho = { ok: x => `<ellipse cx="${x}" cy="82" rx="6.4" ry="8" fill="${c.esc}"/><circle cx="${x + 2.2}" cy="78.6" r="2.5" fill="#fff"/>`, feliz: x => `<path d="M${x - 8} 84q8-11 16 0" fill="none" stroke="${c.esc}" stroke-width="4.6" stroke-linecap="round"/>`, pensa: x => `<ellipse cx="${x}" cy="82" rx="6.2" ry="7.4" fill="${c.esc}"/><circle cx="${x + 1}" cy="77.4" r="2.4" fill="#fff"/>`, erro: x => `<ellipse cx="${x}" cy="83" rx="6.4" ry="7" fill="${c.esc}"/><circle cx="${x - 1.6}" cy="80" r="2.3" fill="#fff"/>`, dorme: x => `<path d="M${x - 8} 82q8 7 16 0" fill="none" stroke="${c.esc}" stroke-width="4.4" stroke-linecap="round"/>` };
  const boca = { ok: `<path d="M100 107q-7 9-15 5M100 107q7 9 15 5" fill="none" stroke="${c.esc}" stroke-width="3.6" stroke-linecap="round"/>`, feliz: `<path d="M84 109q16 27 32 0q-8 5-16-1q-8 6-16 1z" fill="${c.esc}"/><path d="M92 117q8 19 16 0q-8-4-16 0z" fill="${c.lingua}"/><path d="M100 107q-7 7-17 3M100 107q7 7 17 3" fill="none" stroke="${c.esc}" stroke-width="3.6" stroke-linecap="round"/>`, pensa: `<path d="M90 114q10-5 19 1" fill="none" stroke="${c.esc}" stroke-width="3.6" stroke-linecap="round"/>`, erro: `<path d="M89 116q11-8 22 0" fill="none" stroke="${c.esc}" stroke-width="3.6" stroke-linecap="round"/>`, dorme: `<path d="M94 112q6 4 12 0" fill="none" stroke="${c.esc}" stroke-width="3.4" stroke-linecap="round"/>` };
  const sobr = { ok: '', feliz: '', dorme: '', pensa: `<path d="M68 66q8-7 16-3M116 60q9-4 17 3" fill="none" stroke="${c.sombra}" stroke-width="4" stroke-linecap="round"/>`, erro: `<path d="M68 70q7-8 16-8M132 70q-7-8-16-8" fill="none" stroke="${c.sombra}" stroke-width="4" stroke-linecap="round"/>` };
  function desenho(h = 'ok', aceso = h === 'feliz') {
    return `<svg class="fusivel ${h}" viewBox="0 0 200 224" role="img" aria-label="Fusível, o cachorro caramelo que cuida da luz do parque">
<defs><filter id="pincel" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4" result="r"/><feDisplacementMap in="SourceGraphic" in2="r" scale="5" xChannelSelector="R" yChannelSelector="G" result="t"/><feTurbulence type="fractalNoise" baseFrequency=".55 .09" numOctaves="3" seed="9"/><feColorMatrix values="0 0 0 0 .2  0 0 0 0 .08  0 0 0 0 .03  0 0 0 -1.5 .78"/><feComposite in2="t" operator="in" result="g"/><feMerge><feMergeNode in="t"/><feMergeNode in="g"/></feMerge></filter></defs>
<g class="tinta" filter="url(#pincel)"><ellipse cx="102" cy="214" rx="66" ry="8" fill="#000" opacity=".16"/>
<path class="rabo" d="M146 186c26 2 40-14 36-40-1-8-11-8-12 0-2 16-12 23-28 22z" fill="${c.pelo}"/><path class="rabo" d="M170 146c1-8 11-8 12 0q1 8-1 15q-8-3-12-9z" fill="${c.claro}"/>
<path d="M58 212c-10-30-2-74 22-92h42c26 18 34 62 22 92z" fill="${c.pelo}"/><path d="M122 120c26 18 34 62 22 92h-26c12-30 14-62 4-92z" fill="${c.sombra}" opacity=".55"/>
<path d="M52 212c-3-16 7-28 21-28 9 0 14 8 14 17v11z" fill="${c.pelo}"/><path d="M148 212c3-16-7-28-21-28-9 0-14 8-14 17v11z" fill="${c.sombra}"/>
<path d="M74 214c-3 0-5-3-4-8l5-42h18l3 50zM126 214c3 0 5-3 4-8l-5-42h-18l-3 50z" fill="${c.pelo}"/><path d="M117 164h8l5 42c1 5-1 8-4 8h-9z" fill="${c.sombra}" opacity=".6"/>
<path d="M80 134c-5 14-3 31 5 41 9 9 21 9 30 0 8-10 10-27 5-41z" fill="${c.claro}"/>
<path d="M70 206q10-7 25 0v8H74q-6 0-4-8zM130 206q-10-7-25 0v8h21q6 0 4-8z" fill="${c.claro}"/><path d="M79 208v5M87 208v5M113 208v5M121 208v5" stroke="${c.sombra}" stroke-width="2.4" stroke-linecap="round"/>
<g class="cabeca">
<path d="M64 128q36 18 72 0l2 12q-38 18-76 0z" fill="${c.col}"/><path d="M100 137h36l2 3q-18 9-38 9z" fill="#000" opacity=".16"/>
<g class="pingente ${aceso ? 'aceso' : ''}"><circle class="halo" cx="100" cy="158" r="19" fill="${c.luz}" opacity="${aceso ? .38 : 0}"/><rect x="93" y="146" width="14" height="24" rx="3" fill="#dff1ee"/><rect x="93" y="146" width="14" height="6" rx="2" fill="#7f9aa0"/><rect x="93" y="164" width="14" height="6" rx="2" fill="#7f9aa0"/><path d="M100 152q-4 3 0 6t0 6" fill="none" stroke="${aceso ? '#ff9f1c' : '#7f9aa0'}" stroke-width="2.4"/></g>
<path d="M57 60C36 54 22 72 26 98c2 14 12 20 20 14 9-7 12-24 16-34z" fill="${c.sombra}"/><path d="M143 60c21-6 35 12 31 38-2 14-12 20-20 14-9-7-12-24-16-34z" fill="${c.sombra}"/>
<path d="M52 78c0-32 20-48 48-48s48 16 48 48c0 14-3 26-10 35-9 12-22 18-38 18s-29-6-38-18c-7-9-10-21-10-35z" fill="${c.pelo}"/>
<path d="M131 41c11 8 17 21 17 37 0 14-3 26-10 35-7 9-16 15-27 17 22-16 30-52 20-89z" fill="${c.sombra}" opacity=".5"/>
<path d="M100 48c-5 0-8 7-9 17-1 12-6 17-14 23-9 7-10 21-3 29 6 8 16 11 26 11s20-3 26-11c7-8 6-22-3-29-8-6-13-11-14-23-1-10-4-17-9-17z" fill="${c.claro}"/>
${olho[h](76)}${olho[h](124)}${sobr[h]}
<path d="M88 95c0-6 6-8 12-8s12 2 12 8c0 7-7 12-12 12s-12-5-12-12z" fill="${c.esc}"/><path d="M93 93q4-3 8-2" stroke="#fff" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".7"/>
${boca[h]}
<path d="M53 50C56 24 76 12 100 12s44 12 47 38c-14-7-30-10-47-10s-33 3-47 10z" fill="${c.capa}"/><path d="M122 17c14 6 23 17 25 33-8-4-17-7-27-8 5-8 6-17 2-25z" fill="${c.capaS}" opacity=".75"/><path d="M46 54c15-10 34-14 54-14s39 4 54 14c4 3 1 8-4 6-15-6-32-9-50-9s-35 3-50 9c-5 2-8-3-4-6z" fill="${c.capaS}"/>
<path d="M92 13h16v27q-8-1-16 0z" fill="${c.capaS}" opacity=".6"/><circle cx="100" cy="30" r="10.5" fill="#4a5f63"/><circle cx="100" cy="30" r="7.2" fill="${aceso ? '#fff4cf' : '#b9d3d1'}"/>
</g></g></svg>`;
  }
  const cabeca = h => { const t = desenho(h, true), a = t.indexOf('<g class="cabeca">'), f = t.match(/<defs>[\s\S]*?<\/defs>/)[0], g = t.slice(a, t.lastIndexOf('</g></svg>')); return `<g class="fusivel">${f}<g class="tinta" filter="url(#pincel)">${g.replace(/<path d="M64 128q36[\s\S]*?<\/g>\n/, '')}</g></g>`; };
  return { desenho, cabeca };
})();
