/* O mapa: o parque visto da rua, à noite. Cada atração é uma parada e acende conforme as lições ficam prontas.
   Tintas por variável (a, b, c, d, l), então apagar e acender é só trocar a mistura das cores. */
window.PARQUE = (() => {
  const R = n => Math.round(n * 10) / 10, el = (t, a, d = '') => `<${t} ${Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ')}${d ? `>${d}</${t}>` : '/>'}`;
  const p = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`, r = (x, y, w, h, f, rx = 0, e = '') => `<rect x="${R(x)}" y="${R(y)}" width="${R(w)}" height="${R(h)}" rx="${rx}" fill="${f}" ${e}/>`, c = (x, y, q, f, e = '') => `<circle cx="${R(x)}" cy="${R(y)}" r="${q}" fill="${f}" ${e}/>`;
  const A = 'var(--a)', B = 'var(--b)', C = 'var(--c)', D = 'var(--d)', L = 'var(--l)', S = 'rgba(4,14,18,.3)', V = 'var(--v)';
  const lin = (d, s, w = 3, e = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
  const lamp = (x, y, q = 4.5) => c(x, y, q, L, 'class="lz"');
  const fio = (x1, y1, x2, y2, n, queda = 24) => { let s = lin(`M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + queda * 2} ${x2} ${y2}`, D, 2); for (let i = 1; i < n; i++) { const t = i / n, u = 1 - t; s += lamp(u * u * x1 + 2 * u * t * (x1 + x2) / 2 + t * t * x2, u * u * y1 + 2 * u * t * ((y1 + y2) / 2 + queda * 2) + t * t * y2 + 5, 4.2); } return s; };
  const arco = (cx, cy, q, a1, a2, n, t = 4.5) => Array.from({ length: n }, (_, i) => { const a = (a1 + (a2 - a1) * i / (n - 1)) * Math.PI / 180; return lamp(cx + Math.cos(a) * q, cy + Math.sin(a) * q, t); }).join('');
  // toldo de listras com barra em ondas
  const toldo = (x, y, w, h, n, f1, f2, abre = 14) => { let s = ''; const k = w / n, kb = (w + abre * 2) / n; for (let i = 0; i < n; i++) { const f = i % 2 ? f2 : f1, x1 = x + i * k, b1 = x - abre + i * kb; s += p(`M${R(x1)} ${y}h${R(k)}L${R(b1 + kb)} ${y + h}q0 ${R(kb * .55)} ${R(-kb / 2)} ${R(kb * .55)}t${R(-kb / 2)} ${R(-kb * .55)}z`, f); } return s + p(`M${x + w * .62} ${y}h${w * .38}L${x + w + abre} ${y + h}h${-w * .42}z`, S); };

  const cavalo = (x, y, f, k = 1, cr = C) => `<g transform="translate(${x} ${y}) scale(${k})">${lin('M4 -74V46', L, 4)}${p('M-34 6C-36-10-22-18-8-16c12 1 18-2 22-12 4-11 10-20 22-22l3-9 7 8c7 4 12 14 15 22 1 5-6 9-10 6-5-3-9-4-12-1-3 5-3 12-6 18-3 8-8 13-10 14l10 12-6 16-8-1 3-13-14-9c-10 2-20 2-27 0l-10 9 6 14-7 3-9-17 8-14c-3-3-4-6-4-10z', f)}${p('M30-46c-9 4-14 14-17 24 6 2 9-2 11-7 4-1 6-5 6-9 3-2 3-6 0-8z', cr)}${p('M-34 6c-10-2-15 6-12 20 5-4 8-8 14-10z', cr)}${p('M-10-17c8-3 16-4 22-9 2 8-1 15-6 19-7 3-13 1-16-10z', A)}${c(46, -36, 2.4, D)}</g>`;

  const DES = {
    portao: () => {
      let s = ''; for (const x of [-122, 122]) { s += r(x - 17, -230, 34, 230, A, 3); for (let i = 0; i < 6; i++) s += p(`M${x - 17} ${-222 + i * 38}l34 -16v17l-34 16z`, C); s += r(x + 3, -230, 14, 230, S) + r(x - 24, -14, 48, 14, D, 3) + r(x - 23, -242, 46, 14, B, 3) + c(x, -258, 17, L, 'class="lz"'); }
      s += p('M-132-236C-110-330 110-330 132-236L118-196C70-262-70-262-118-196z', B) + p('M20-304c55 6 98 26 112 68l-14 40C100-222 70-238 20-245z', S);
      s += `<text x="0" y="-262" text-anchor="middle" font-family="Letreiro" font-size="37" fill="${C}" letter-spacing="1">PARQUE</text>`;
      for (let i = 0; i <= 12; i++) { const t = i / 12, u = 1 - t; s += lamp(u * u * u * -132 + 3 * u * u * t * -110 + 3 * u * t * t * 110 + t * t * t * 132, u * u * u * -236 + 3 * u * u * t * -330 + 3 * u * t * t * -330 + t * t * t * -236 - 4, 5); }
      for (let i = 0; i < 9; i++) s += r(-100 + i * 23.5, -84, 7, 84, D, 3) + c(-96.5 + i * 23.5, -88, 5, D); s += r(-105, -66, 210, 6, D) + r(-105, -22, 210, 6, D);
      s += r(168, -120, 78, 120, C, 3) + r(180, -92, 54, 44, D, 3) + r(168, -44, 78, 44, B, 2) + r(214, -120, 32, 120, S) + toldo(164, -146, 86, 24, 6, A, C, 8) + c(207, -72, 9, V) + p('M192-48c0-20 30-20 30 0z', V); return s;
    },
    carrossel: () => {
      let s = r(-160, -26, 320, 26, B, 6) + r(-160, -26, 320, 8, C, 4) + r(-150, -200, 300, 176, 'var(--e)') + r(-24, -206, 48, 182, C) + r(4, -206, 20, 182, S); for (let i = 0; i < 4; i++) s += p(`M-24 ${-190 + i * 42}l48 -14v14l-48 14z`, B);
      s += cavalo(-104, -86, 'var(--c)', 1, B) + cavalo(98, -70, B, 1, L) + cavalo(-4, -56, 'var(--f)', 1.12, C);
      const n = 10, w = 352; for (let i = 0; i < n; i++) { const a = -w / 2 + i * w / n; s += p(`M0 -330L${R(a)} -214h${R(w / n)}z`, i % 2 ? C : A); } s += p(`M0-330L${w * .12}-214H${w / 2}z`, S);
      for (let i = 0; i < n; i++) { const a = -w / 2 + i * w / n; s += p(`M${R(a)} -214h${R(w / n)}v14q0 20 ${R(-w / n / 2)} 20t${R(-w / n / 2)} -20z`, i % 2 ? A : C); s += lamp(a + w / n / 2, -206, 5); }
      return s + lin('M0-330v-34', D, 4) + p('M0-364l34 11-34 11z', B) + c(0, -332, 9, L, 'class="lz"');
    },
    alvo: () => {
      const alvo = (x, y, q) => c(x, y, q, C) + c(x, y, q * .76, A) + c(x, y, q * .5, C) + c(x, y, q * .24, A);
      const pato = (x, y) => p(`M${x - 20} ${y}q-2-14 8-14 8 0 12 4 0-14 11-15 10 0 11 9l9 3-9 4q-2 14-14 15h-18q-8 0-10-6z`, L) + c(x + 13, y - 17, 2, D);
      let s = r(-146, -210, 292, 210, 'var(--e)') + r(-146, -210, 12, 210, B) + r(134, -210, 12, 210, B) + r(-134, -146, 268, 7, D) + r(-134, -100, 268, 7, D) + alvo(-88, -174, 24) + alvo(0, -176, 27) + alvo(88, -174, 24) + pato(-90, -108) + pato(-20, -108) + pato(52, -108) + pato(112, -108);
      for (const [x, f] of [[-108, A], [-66, B], [106, A]]) s += c(x, -72, 14, f) + c(x - 10, -84, 6, f) + c(x + 10, -84, 6, f) + c(x - 4, -74, 2, D) + c(x + 4, -74, 2, D);
      s += r(-154, -56, 308, 56, A, 3) + r(-160, -64, 320, 12, C, 4); for (let i = 0; i < 7; i++) s += p(`M${-138 + i * 44} -8l18-36 18 36z`, i % 2 ? L : C); s += r(60, -56, 94, 56, S) + toldo(-150, -262, 300, 50, 10, B, C, 16);
      for (let i = 0; i < 9; i++) s += lamp(-140 + i * 35, -268, 5); return s + c(8, -74, 11, C) + c(30, -74, 11, 'var(--f)') + c(19, -92, 11, L);
    },
    roda: () => {
      const q = 166, cy = -218; let s = lin(`M0 ${cy}L-92 0M0 ${cy}L92 0M-56 -84H56`, D, 11) + r(-124, -14, 248, 14, B, 4); let g = `<circle cx="0" cy="0" r="${q}" fill="none" stroke="${A}" stroke-width="8"/><circle cx="0" cy="0" r="${q - 24}" fill="none" stroke="${B}" stroke-width="4"/>`;
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g += lin(`M0 0L${R(Math.cos(a) * q)} ${R(Math.sin(a) * q)}`, C, 3); } g += arco(0, 0, q, 0, 352.5, 48, 3.8);
      for (let i = 0; i < 12; i++) { const a = (i * 30 + 15) * Math.PI / 180, x = R(Math.cos(a) * q), y = R(Math.sin(a) * q); g += `<g transform="translate(${x} ${y})"><g class="cab">${lin('M0 0v12', D, 3)}${p('M-19 14Q0 2 19 14v6h-38z', i % 2 ? B : A)}${r(-15, 20, 30, 11, 'var(--e)')}${p('M-18 30h36l-4 15q-14 5-28 0z', i % 2 ? L : C)}</g></g>`; }
      return s + `<g transform="translate(0 ${cy})"><g class="gira">${g}</g></g>` + c(0, cy, 19, L, 'class="lz"') + c(0, cy, 9, A);
    },
    espelhos: () => {
      const esp = (x, w, h, t) => `<g transform="translate(${x} -30)">${p(t(w + 9, h + 9), L)}${p(t(w, h), V)}${lin(`M${-w * .5} ${-h * .78}q${w * .5} ${-h * .1} ${w * .4} ${h * .1}M${-w * .45} ${-h * .55}q${w * .5} ${-h * .1} ${w * .6} ${h * .1}`, C, 4, 'opacity=".75"')}</g>`;
      const onda = (w, h) => `M${-w} 6C${-w * 1.6} ${-h * .3} ${-w * .3} ${-h * .5} ${-w} ${-h}Q0 ${-h - w * .7} ${w} ${-h}C${w * .3} ${-h * .5} ${w * 1.6} ${-h * .3} ${w} 6z`, bola = (w, h) => `M${-w} 6V${-h}Q0 ${-h - w * 1.5} ${w} ${-h}V6z`;
      let s = p('M-158 0V-196q0-30 26-30 6-44 44-44 24 0 34 16 16-44 54-44t54 44q10-16 34-16 38 0 44 44 26 0 26 30V0z', B, 'transform="translate(-0 0) scale(.99 1)"') + p('M70-262c14 6 20 16 26 28 10-14 24-10 36-4 18 8 24 24 24 44V0H92c20-90 8-180-22-262z', S);
      for (let i = 0; i < 5; i++) s += p(`M${-150 + i * 62} 0q20-60 0-110t10-96l22-4q-26 50-6 98t4 112z`, 'var(--f)', 'opacity=".5"');
      s += esp(-100, 25, 118, onda) + esp(100, 25, 118, onda) + `<g>${p('M-46 0V-122q0-54 46-54t46 54V0z', A)}${p('M-34 0V-118q0-42 34-42t34 42V0z', D)}</g>`;
      s += c(-24, -222, 22, C) + c(24, -222, 22, C) + c(-19, -219, 10, D) + c(19, -219, 10, D) + c(-16, -223, 3.4, C) + c(22, -223, 3.4, C) + p('M-52-184q52 44 104 0-6 30-52 30t-52-30z', C) + lin('M-26-168v14M0-162v18M26-168v14', D, 3);
      return s + arco(0, -120, 54, 180, 360, 9, 4.5) + fio(-150, -204, -52, -262, 6, 6) + fio(52, -262, 150, -204, 6, 6);
    },
    trem: () => {
      let s = p('M-196 0v-46q98-30 196-10t196-6V0z', 'var(--e)'); for (let i = 0; i < 17; i++) s += r(-190 + i * 23, -20, 9, 16, D, 1); s += r(-196, -24, 392, 6, C, 2);
      const roda = (x, q) => c(x, -24 - q, q, D) + c(x, -24 - q, q * .62, L) + c(x, -24 - q, q * .22, D);
      s += `<g class="anda">` + r(-60, -78, 92, 38, 'var(--f)', 4) + r(-60, -78, 92, 10, C, 3) + r(44, -78, 92, 38, B, 4) + r(44, -78, 92, 10, C, 3) + r(28, -52, 20, 6, D) + r(-76, -52, 20, 6, D);
      for (const [x, f] of [[-34, L], [4, A], [70, C], [108, L]]) s += p(`M${x - 11} -78v-14q0-10 11-10t11 10v14z`, f === L ? 'var(--f)' : B) + c(x, -108, 11, 'var(--pele)') + p(`M${x - 12} -110q0-13 12-13t12 13z`, D);
      s += p('M-176-52v-46q0-6 6-6h62v-34h-8v-12h50v12h-4v98z', A) + r(-110, -138, 40, 86, S) + r(-104, -130, 26, 26, L, 3, 'class="lz"') + p('M-164-104v-30h-7v-12h26v12h-7v30z', D) + c(-178, -78, 9, L, 'class="lz"') + p('M-176-52l-18 24h26z', C) + r(-176, -56, 106, 14, B, 3) + roda(-154, 12) + roda(-124, 12) + roda(-88, 18) + roda(-38, 11) + roda(10, 11) + roda(66, 11) + roda(114, 11);
      s += c(-150, -166, 12, C, 'opacity=".9"') + c(-132, -186, 17, C, 'opacity=".7"') + c(-104, -204, 21, C, 'opacity=".45"') + '</g>';
      return s + lin('M-190-40V-226M190-40V-226', D, 6) + fio(-190, -222, 190, -222, 13, 28);
    },
    bate: () => {
      const carro = (x, y, f, k = 1) => `<g transform="translate(${x} ${y}) scale(${k} ${Math.abs(k)})">${lin('M-26-40V-150', D, 3)}${p('M-44 0q-10-2-9-14 2-24 28-30l8 6h28q26 4 34 28 2 9-7 10z', f)}${p('M10-38q26 6 35 28 2 9-7 10H14z', S)}${p('M-52-4h98q6 0 6 6t-6 6h-98q-6 0-6-6t6-6z', D)}${c(34, -16, 6, L, 'class="lz"')}${p('M-18-38v-16q0-9 9-9t9 9v16z', 'var(--f)')}${c(-9, -70, 10, 'var(--pele)')}${p('M-20-72q0-12 11-12t11 12z', C)}</g>`;
      let s = r(-168, -172, 336, 160, 'var(--e)') + r(-168, -178, 336, 9, D); for (let i = 0; i < 9; i++) s += r(-160 + i * 40, -178, 3, 9, C); for (const x of [-168, -60, 48, 156]) s += r(x, -190, 12, 182, C) + r(x + 6, -190, 6, 182, S);
      s += carro(-92, -20, A, 1) + carro(94, -20, B, -1) + carro(4, -12, L, 1.08) + p('M-122-172l-6 14 7-2-5 13 14-17-7 2 5-10z', L, 'class="lz"') + r(-184, -12, 368, 12, B, 3);
      s += p('M-190-190l28-62h324l28 62z', A) + p('M60-252h102l28 62H78z', S) + r(-190, -194, 380, 10, C, 3) + `<text x="0" y="-206" text-anchor="middle" font-family="Letreiro" font-size="33" fill="${C}">BATE-BATE</text>`;
      for (let i = 0; i < 13; i++) s += lamp(-180 + i * 30, -189, 4.6); return s;
    },
    oficina: () => {
      let s = r(-150, -190, 300, 190, B, 2) + r(74, -190, 76, 190, S); for (let i = 0; i < 6; i++) s += lin(`M-150 ${-160 + i * 30}H150`, D, 1.5, 'opacity=".35"');
      s += r(-126, -130, 150, 130, D, 3) + r(-120, -124, 138, 124, 'var(--e)'); for (let i = 0; i < 3; i++) s += r(-126, -132 + i * 11, 150, 9, C, 2);
      s += r(-116, -50, 130, 8, 'var(--m)', 2) + r(-108, -42, 8, 42, 'var(--m)') + r(-2, -42, 8, 42, 'var(--m)') + r(-88, -96, 66, 42, D, 4) + r(-83, -91, 56, 32, '#0d2226', 2) + r(-61, -56, 12, 7, D);
      for (const [x, y, w, f] of [[-78, -86, 18, A], [-56, -86, 20, C], [-72, -78, 26, L], [-72, -70, 14, 'var(--f)'], [-54, -70, 16, C], [-78, -63, 10, A]]) s += r(x, y, w, 3.6, f, 1.5, 'class="lz"');
      s += lin('M-10-56v-22l-12-10', D, 4) + p('M-30-92l14-10 8 12-16 4z', L, 'class="lz"') + r(48, -128, 80, 62, D, 3) + r(53, -123, 70, 52, V, 2) + r(86, -128, 4, 62, D) + r(48, -99, 80, 4, D) + r(48, -52, 80, 52, C, 2);
      s += lin('M60-40v28M74-40v28M88-40v28', D, 5) + c(60, -40, 6, A) + p('M68-46h12v10H68z', A) + p('M84-46q4 8 8 0l3 6q-7 8-14 0z', D) + c(110, -26, 13, 'none', `stroke="${D}" stroke-width="5"`);
      s += p('M-166-186l32-56h268l32 56z', A) + p('M54-242h80l32 56H66z', S); let e = ''; for (let i = 0; i < 4; i++) e += r(-9, -46, 18, 92, L, 3, `transform="rotate(${i * 45})"`); s += `<g transform="translate(-86 -238)"><g class="gira lento">${e}${c(0, 0, 33, L)}</g>${c(0, 0, 14, D)}</g><text x="48" y="-205" text-anchor="middle" font-family="Letreiro" font-size="31" fill="${C}">OFICINA</text>`;
      return s + r(112, -274, 20, 34, D, 2) + lamp(-140, -182) + lamp(-100, -182) + lamp(-60, -182) + lamp(-20, -182) + lamp(20, -182) + lamp(60, -182) + lamp(100, -182) + lamp(140, -182);
    },
    fantasma: () => {
      const torre = (x, w, h, t) => p(`M${x} 0l${t} ${-h}h${w}l${-t} ${h}z`, B) + p(`M${x + t - 12} ${-h}l${w / 2 + 12 + t} ${-w * 1.05}l${w / 2 + 12 - t} ${w * 1.05}z`, A) + p(`M${x + t + w * .3} ${-h + 24}q${w * .2}-20 ${w * .4} 0v26h${-w * .4}z`, L, 'class="lz"');
      let s = torre(-168, 62, 214, -7) + torre(104, 62, 236, 8) + p('M-112 0V-158h224V0z', B) + p('M40-158h72V0H64z', S); for (let i = 0; i < 6; i++) s += r(-112 + i * 40, -174, 24, 18, B); 
      s += p('M-70 0v-66q0-54 54-54t54 54V0z', D) + p('M-60 0v-62q0-46 44-46t44 46V0z', '#0a1a1e');
      s += `<g class="boia">${p('M-54-168c0-70 24-96 58-96s58 26 58 96c0 22 2 40 6 58-10 2-16-3-20-11-5 12-13 16-22 16s-16-6-21-16c-5 10-13 16-22 16s-16-4-21-16c-4 8-12 13-22 11 4-18 6-36 6-58z', C)}${p('M30-256c22 12 32 40 32 88 0 22 2 40 6 58-10 2-16-3-20-11-3 8-8 13-14 15 10-50 10-110-4-150z', S, 'opacity=".5"')}${c(-16, -196, 9, D)}${c(22, -196, 9, D)}${c(-13, -200, 3, C)}${c(25, -200, 3, C)}${p('M-8-176q11 18 22 0z', D)}${c(-32, -180, 6, A, 'opacity=".5"')}${c(40, -180, 6, A, 'opacity=".5"')}</g>`;
      s += r(-190, -10, 380, 6, C, 2) + `<g transform="translate(-6 -10)">${p('M-46-40h84q8 0 6 9l-6 24q-2 7-9 7h-64q-7 0-9-7l-8-24q-2-9 6-9z', A)}${r(-52, -44, 98, 8, L, 4)}${c(-26, 0, 9, D)}${c(20, 0, 9, D)}${c(-20, -58, 10, 'var(--pele)')}${c(14, -58, 10, 'var(--pele)')}${p('M-31-60q0-12 11-12t11 12zM3-60q0-12 11-12t11 12z', 'var(--f)')}${lin('M-30-46l-10-22M24-46l10-22', 'var(--pele)', 5)}</g>`;
      const morc = (x, y, k) => p(`M${x} ${y}q${10 * k}-${12 * k} ${22 * k}-${4 * k}-${6 * k} ${2 * k}-${8 * k} ${9 * k}-${7 * k}-${3 * k}-${14 * k} ${3 * k}-${7 * k}-${6 * k}-${14 * k}-${3 * k}-${2 * k}-${7 * k}-${8 * k}-${9 * k} ${12 * k}-${8 * k} ${22 * k} ${4 * k}z`, D);
      return s + morc(-86, -272, 1.1) + morc(92, -300, .8) + arco(-16, -66, 62, 180, 360, 10, 4.6);
    },
    palco: () => {
      let s = r(-176, -34, 352, 34, D, 3) + r(-184, -42, 368, 12, C, 3); for (let i = 0; i < 11; i++) s += lamp(-170 + i * 34, -20, 4.6);
      s += r(-160, -224, 320, 184, 'var(--e)'); s += p('M-60-42L-24-216h48L60-42z', L, 'opacity=".16" class="lz"') + p('M-150-42L-104-216h30L-40-42zM150-42L104-216h-30L40-42z', L, 'opacity=".1" class="lz"');
      const cort = (d) => { let t = ''; for (let i = 0; i < 4; i++) t += p(`M${d * (164 - i * 21)} -226c${d * -4} 70 ${d * 6} 130 ${d * 2} 184h${d * -23}c${d * 6}-60 ${d * -12}-120 ${d * 0}-184z`, i % 2 ? 'var(--a2)' : A); return t + p(`M${d * 164} -122q${d * -50} 16 ${d * -84} -4v9q${d * 40} 20 ${d * 84} 4z`, L); };
      s += cort(-1) + cort(1); for (let i = 0; i < 8; i++) s += p(`M${-168 + i * 42} -232h42v26q-6 20-21 20t-21-20z`, i % 2 ? 'var(--a2)' : A);
      s += r(-176, -262, 352, 34, B, 4) + `<text x="0" y="-236" text-anchor="middle" font-family="Letreiro" font-size="26" fill="${C}">ESTREIA</text>` + r(-20, -118, 40, 28, D, 4) + r(-16, -114, 32, 20, V, 2) + p('M-5-110l12 6-12 6z', C) + p('M-22-86h44l6 44h-56z', B) + lin('M-34-42v-74l10-10', D, 4) + c(-22, -130, 7, D);
      for (const [x, f] of [[-120, A], [-84, 'var(--f)'], [-40, B], [6, L], [52, 'var(--f)'], [92, A], [130, B]]) s += p(`M${x - 17} 4v-18q0-14 17-14t17 14V4z`, f) + c(x, -36, 12, D); return s + p('M-190-262L0-316l190 54z', A) + p('M60-299l130 37H72z', S) + arco(0, 560, 846, 257.6, 282.4, 13, 5);
    },
  };
  const TINTAS = { // principal, segunda, extra
    portao: ['#ff6a4d', '#1f9e8f', '#ff8fab'], carrossel: ['#ff6a4d', '#2fa3c7', '#ff8fab'], alvo: ['#e8503a', '#1f9e8f', '#ff8fab'], roda: ['#ff8fab', '#36b5a6', '#ff6a4d'], espelhos: ['#ff6a4d', '#2b7fa8', '#58c2d8'], trem: ['#e8503a', '#1f9e8f', '#ff8fab'], bate: ['#2b7fa8', '#ff6a4d', '#ff8fab'], oficina: ['#e8503a', '#2a8f84', '#ff8fab'], fantasma: ['#ff8fab', '#3b6f8f', '#36b5a6'], palco: ['#e8503a', '#1f9e8f', '#ff8fab'],
  };
  const PASSO = 480, X0 = 330, ALT = 720, CHAO = 566;

  function atracao(pa, i, luz) { // luz: 0 apagada … 1 acesa
    const [a, b, f] = TINTAS[pa.desenho || pa.id], m = Math.round(luz === 1 ? 100 : 20 + luz * 38), mix = (x, q = m) => `color-mix(in oklab,${x} ${q}%,#123038)`;
    const v = `--a:${mix(a)};--a2:${mix('#b93a2a')};--b:${mix(b)};--f:${mix(f)};--c:${mix('#fff1d6')};--d:${mix('#17393f', 60)};--e:${mix('#0f3a42', 70)};--m:${mix('#a9683f')};--v:${mix('#8fe0dc')};--pele:${mix('#d99a6c')};--l:${luz === 1 ? '#ffd166' : mix('#8a7d55', 45)}`;
    const x = X0 + i * PASSO, n = pa.missoes.length, feitas = pa.feitas, pisca = pa.pisca;
    const larg = Math.max(210, pa.nome.length * 17 + 56), bul = Math.min(24, (larg - 30) / Math.max(1, n));
    const lampadas = Array.from({ length: n }, (_, k) => `<circle cx="${R((k - (n - 1) / 2) * bul)}" cy="94" r="7" class="${k < feitas ? 'on' : ''}${pa.missoes[k] && pisca.includes(pa.missoes[k].id) ? ' pisca' : ''}"/>`).join('');
    return `<g class="atr ${luz === 1 ? 'acesa' : luz > 0 ? 'meia' : ''}${pa.agora ? ' agora' : ''}" transform="translate(${x} ${CHAO})" style="${v}" data-p="${pa.id}" tabindex="0" role="button" aria-label="${pa.nome}, ${pa.tema}. ${n ? `${feitas} de ${n} lições prontas` : 'Em construção'}">
      ${luz ? `<ellipse cx="0" cy="-130" rx="250" ry="235" fill="url(#brilho)" opacity="${luz === 1 ? .55 : .2}"/>` : ''}<ellipse cx="0" cy="4" rx="205" ry="13" fill="#04100f" opacity=".45"/><rect x="-200" y="-330" width="400" height="450" fill="transparent"/>
      <g class="dese">${DES[pa.desenho || pa.id]()}</g>
      <g class="tabu"><rect x="${-larg / 2 + 16}" y="24" width="9" height="100" fill="#4a3226"/><rect x="${larg / 2 - 25}" y="24" width="9" height="100" fill="#4a3226"/><rect class="t-f" x="${-larg / 2}" y="30" width="${larg}" height="80" rx="6"/><text x="0" y="67" text-anchor="middle">${pa.nome}</text>${n ? lampadas : `<text class="obra" x="0" y="98" text-anchor="middle">em construção</text>`}</g></g>`;
  }
  function fundo(W) {
    let s = '', rnd = 7; const al = () => (rnd = (rnd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < W / 26; i++) s += c(al() * W, al() * 300, (al() * 1.3 + .5).toFixed(1), '#dff5ee', `opacity="${(al() * .6 + .2).toFixed(2)}"`);
    s += c(W * .115, 110, 46, '#fff1d6') + c(W * .115 - 15, 100, 8, '#e6d5b2') + c(W * .115 + 14, 122, 11, '#e6d5b2') + c(W * .115 + 9, 88, 5, '#e6d5b2');
    let d = `M0 ${CHAO}V430`; for (let x = 0; x <= W; x += 320) d += `Q${x + 80} ${340 + al() * 60} ${x + 160} ${410 + al() * 20}T${x + 320} ${420 + al() * 20}`; s += p(d + `V${CHAO}z`, '#1a4d55');
    for (let x = 0; x < W;) { const w = 26 + al() * 44, h = 40 + al() * 96; s += r(x, CHAO - 66 - h, w, h + 70, '#143f47'); for (let yy = 0; yy < h - 14; yy += 15) for (let xx = 6; xx < w - 8; xx += 11) if (al() > .72) s += r(x + xx, CHAO - 60 - h + yy, 5, 7, al() > .5 ? '#ffd166' : '#7fc9c0', 0, 'opacity=".55"'); x += w + (al() > .8 ? 40 : 3); }
    let t = `M0 ${CHAO}V500`; for (let x = 0; x < W; x += 90) t += `q22 ${-34 - al() * 26} 45 ${-6}t45 6`; s += p(t + `V${CHAO}z`, '#0f353c'); return s;
  }
  function frente(W, n) {
    let s = r(0, CHAO, W, 160, '#1b444b') + r(0, CHAO, W, 7, '#2f6a70') + p(`M0 ${CHAO + 122}H${W}V${ALT}H0z`, '#0d2a30');
    for (let x = 30; x < W; x += 150) s += r(x, CHAO + 138, 74, 6, '#2f6a70', 3);
    return s;
  }
  const poste = (x, on) => `<g class="poste ${on ? 'on' : ''}" transform="translate(${x} ${CHAO})">${on ? '<ellipse cx="0" cy="-262" rx="70" ry="70" fill="url(#brilho)" opacity=".7"/>' : ''}<path d="M-4 0V-250h8V0z" fill="#0c262c"/><path d="M-12 0h24v-10h-24z" fill="#0c262c"/><path d="M-16-250h32l-7-34h-18z" fill="${on ? '#ffd166' : '#2b545a'}"/><path d="M-20-284h40l-20-16z" fill="#0c262c"/></g>`;
  const varal = (x1, x2, on) => { let s = lin(`M${x1} ${CHAO - 282}Q${(x1 + x2) / 2} ${CHAO - 226} ${x2} ${CHAO - 282}`, '#0c262c', 2.5); return s; };
  const arvore = (x, k, f = '#14464a') => `<g transform="translate(${x} ${CHAO}) scale(${k})">${p('M-7 0l3-80h8l3 80z', '#0c262c')}${p('M0-170c34 0 52 26 46 50 16 14 6 44-20 42-14 12-40 10-50 0-28 4-40-26-22-42-8-26 14-50 46-50z', f)}${p('M10-168c26 6 40 28 36 48 16 14 6 44-20 42-8 6-18 9-28 7 30-20 34-66 12-97z', '#0004')}</g>`;
  const pipoca = (x, on) => `<g transform="translate(${x} ${CHAO})">${r(-30, -92, 60, 66, on ? '#ff6a4d' : '#2f4b4d', 3)}${r(-24, -86, 48, 34, on ? '#ffe6a8' : '#3c5c5e', 2)}${on ? [[-14, -58], [-4, -62], [6, -58], [14, -61], [0, -54], [-10, -53], [12, -53]].map(([a, b]) => c(a, b, 6, '#fffaf0')).join('') : ''}${p('M-38-92h76l-8-24h-60z', on ? '#fff1d6' : '#46666a')}${p('M-20-116h12l2 24h-14zM8-116h12l2 24H8z', on ? '#ff6a4d' : '#2f4b4d')}${c(-18, -14, 14, '#0c262c')}${c(-18, -14, 5, '#5b7f83')}${c(20, -12, 11, '#0c262c')}</g>`;

  function svg(paradas) {
    const W = X0 * 2 + (paradas.length - 1) * PASSO; let s = '';
    s += paradas.map((q, i) => i < paradas.length - 1 ? varal(X0 + i * PASSO + PASSO / 2 - PASSO, X0 + i * PASSO + PASSO / 2, 0) : '').join('');
    paradas.forEach((q, i) => { const on = q.luz === 1, x = X0 + i * PASSO + PASSO / 2; if (i < paradas.length - 1) { s += arvore(x + (i % 2 ? 24 : -26), .9 + (i % 3) * .12); s += poste(x, on); if (i % 3 === 1) s += pipoca(x + 52, on); } });
    s = arvore(60, 1.2) + arvore(112, .8, '#195459') + s + arvore(W - 70, 1.15);
    const ag = paradas.findIndex(q => q.agora), cao = ag >= 0 ? `<g transform="translate(${X0 + ag * PASSO - 196} ${CHAO - 58}) scale(.47)" class="cao-mapa">${FUSIVEL.desenho('ok', true).replace(/<svg[^>]*>|<\/svg>/g, '')}</g>` : '';
    return `<svg class="parque" viewBox="0 0 ${W} ${ALT}" style="aspect-ratio:${W}/${ALT}" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b2329"/><stop offset=".62" stop-color="#1b5a62"/><stop offset="1" stop-color="#e98f7c"/></linearGradient><radialGradient id="brilho"><stop offset="0" stop-color="#ffd166" stop-opacity=".75"/><stop offset="1" stop-color="#ffd166" stop-opacity="0"/></radialGradient></defs>
      <rect width="${W}" height="${CHAO}" fill="url(#ceu)"/>${fundo(W)}${frente(W)}${s}${paradas.map((q, i) => atracao(q, i, q.luz)).join('')}${cao}</svg>`;
  }
  return { svg, centro: i => X0 + i * PASSO, ALT, DES, atracao };
})();
