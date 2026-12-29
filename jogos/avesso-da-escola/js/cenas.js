/* Cenas: o que aparece dentro de cada sala do prédio. Altura sempre 100, largura W. */
(function () {
'use strict';
const AV = window.AV, T = AV.T, C = AV.CENAS = {}, V = AV.VIVO = {}, mix = T.mix;
const ret = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`;

/* Cavaco, o tatu do elevador: centro em 0,0, cabe em 100 */
AV.cavaco = (k, pose) => { k.ctx.save(); tatu(k, pose); k.ctx.restore(); };
const tatu = (k, pose) => {
  k.ctx.translate(-2, 8); k.ctx.scale(.86, .86); const casco = '#8d5546', cE = '#5f3230', pele = '#dca27c', barr = '#f1cfa4', verm = '#c8382b', ouro = '#ffcf4d', esc = '#23161f';
  const viva = pose === 'viva', ops = pose === 'ops';
  k.s('M-28 37 C-46 45 -52 34 -45 27', casco, 5).s('M-40 40 l3 -5', cE, 1.4);
  const sh = 'M-6 -24 C-36 -26 -43 8 -35 41 L10 41 C6 20 10 -6 -6 -24Z';
  k.f(sh, casco); k.dentro(sh, () => { for (let i = 0; i < 6; i++) k.s(`M${-26 + i * 6} -30 C${-44 + i * 7.5} -8 ${-42 + i * 7.5} 18 ${-36 + i * 8} 44`, cE, 1.7); for (let i = 0; i < 5; i++) for (let j = 0; j < 8; j++) k.c(-36 + i * 7.6 + Math.abs(j - 4) * .8, -18 + j * 8, 1, cE); }); k.seca(sh, cE, 70, 5, .7);
  k.f('M-7 -18 C8 -8 15 16 12 41 L-5 41 C-1 22 -7 2 -7 -18Z', barr); for (let i = 0; i < 4; i++) k.s(`M${-1 + i * .8} ${2 + i * 9} q6 2 ${9 + i * .4} 0`, '#d8a878', 1.2);
  k.f('M-16 41 q-3 7 6 7 h14 q2 -7 -5 -8Z', pele).f('M4 41 q-2 7 6 7 h12 q2 -6 -6 -8Z', pele);
  if (viva) { k.s('M6 -2 C18 -10 24 -22 26 -36', pele, 6).s('M-12 -2 C-28 -8 -36 -20 -38 -34', pele, 6); }
  else if (ops) { k.s('M5 4 C16 8 18 -4 12 -10', pele, 6).s('M-10 6 C-2 16 6 14 10 8', pele, 6); }
  else if (pose === 'pensa') { k.s('M5 6 C18 10 24 2 20 -9', pele, 6).s('M-10 8 C0 18 10 16 14 12', pele, 6); }
  else if (pose === 'cabine') { k.s('M5 4 C16 8 26 4 34 -4', pele, 6); k.s('M-8 6 C-4 14 2 18 6 18', pele, 6); }
  else { k.s('M5 4 C20 6 28 -4 32 -16', pele, 6); k.s('M-8 6 C-4 14 2 18 6 18', pele, 6); }
  k.f('M-12 -36 C-20 -44 -20 -54 -14 -58 C-8 -54 -4 -46 -3 -39Z', pele).f('M-11 -40 C-15 -46 -15 -51 -13 -54 C-10 -50 -8 -46 -7 -41Z', '#b56d58');
  const cab = 'M-17 -26 C-17 -43 8 -47 17 -34 L41 -23 C45 -20 44 -15 39 -15 L15 -12 C3 -7 -16 -10 -17 -26Z';
  k.f(cab, pele); k.seca(cab, '#b9785a', 20, 4, .5); k.f('M-17 -28 C-17 -43 8 -47 17 -34 L10 -31 C-2 -36 -10 -32 -17 -28Z', casco);
  k.c(41, -19.5, 3.6, esc); if (ops) k.s('M22 -15 q6 -4 11 -1', esc, 1.6); else k.s('M20 -14.5 q8 4 15 -1', esc, 1.6);
  if (viva) k.s('M9 -26 q4 -5 8 0', esc, 2.4); else if (ops) { k.c(13, -26, 4.6, '#fff'); k.c(14, -25.5, 2.3, esc); } else { k.c(13, -26, 3.3, esc); k.c(14.2, -27.2, 1, '#fff'); }
  k.em(1, -44, 1, () => { k.f('M-8 1 L-6 -11 L10 -12 L12 -1 C6 3 -3 4 -8 1Z', verm).f('M-8.4 1.4 L-7.6 -3 L11.4 -5 L12.2 -.6 C6 3.4 -3 4.4 -8.4 1.4Z', ouro).c(2, -12, 2, ouro); }, -.1);
  k.s('M-9 -42 C-10 -30 -6 -16 0 -9', '#7d1f1a', 1.3);
};

/* peças de cenário */
const chao = (k, W, cor, y) => { y = y || 84; k.r(0, y, W, 100 - y, cor); };
const quadro = (k, x, y, w, h, m, d) => { k.r(x, y, w, h, m).r(x + 2, y + 2, w - 4, h - 4, d); };
const pend = (k, x, h, cor, luz) => { k.l(x, 0, x, h, cor, .9).f(`M${x - 7} ${h + 6} Q${x} ${h - 7} ${x + 7} ${h + 6}Z`, cor).c(x, h + 7, 2.6, luz); };

C.setas = (k, W, c) => {
  chao(k, W, c.e); const b = [c.a, c.c, c.b, c.a, c.c, c.b, c.a]; let x = W * .5, y = 84, s = 30;
  const luz = `M${W * .16} 0 L${W * .84} 0 L${W * .72} 84 L${W * .28} 84Z`; k.f(luz, mix(c.p, c.a, .22));
  for (let i = 0; i < 6; i++) { const w = s, d = `M${x - w / 2} ${y}L${x - w / 2 + .6} ${y - w * .8}L${x + w / 2 - .4} ${y - w * .8 + .5}L${x + w / 2} ${y}Z`; k.f(d, b[i]); k.seca(d, mix(b[i], c.e, .55), 88, 4, .6); k.t('3', x, y - w * .4, w * .72, c.e); y -= w * .8; x += s * .34; s *= .66; }
  for (let i = 0; i < 4; i++) { const px = 16 + i * 13, py = 74 - i * 8; k.s(`M${px} ${py + 13}V${py}M${px - 4} ${py + 4.6}L${px} ${py}L${px + 4} ${py + 4.6}`, c.c, 3); }
  k.s(`M${W - 40} 84V48M${W - 30} 84V48M${W - 40} 78H${W - 30}M${W - 40} 70H${W - 30}M${W - 40} 62H${W - 30}M${W - 40} 54H${W - 30}`, c.e, 2.4);
};
C.calculadora = (k, W, c) => {
  chao(k, W, c.e); const x = W / 2 - 25; const corpo = `M${x} 88 L${x + 2} 14 Q${x + 3} 9 ${x + 8} 9 L${x + 43} 9 Q${x + 48} 9 ${x + 48} 14 L${x + 50} 88Z`; k.f(corpo, c.b); k.seca(corpo, mix(c.b, c.e, .6), 86, 5, .6);
  k.r(x + 7, 15, 36, 15, c.e).t('7?', x + 38, 23, 13, c.a, 'right'); const s = [c.a, c.c, c.p, c.c, c.p, c.a, c.p, c.a, c.c];
  for (let i = 0; i < 9; i++) { const px = x + 8 + (i % 3) * 12.4, py = 35 + (i / 3 | 0) * 15; k.f(`M${px} ${py}h10v11h-10Z`, s[i]); k.r(px, py + 9.4, 10, 1.8, c.e); }
  k.a(x + 13, 40.5, 3, c.e, 1.3).s(`M${x + 13} 37.5v6M${x + 10} 40.5h6`, c.e, 1.3).t('!', x + 25.4, 41, 9, c.e).t('#', x + 37.8, 41, 9, c.c).s(`M${x + 22} 55h7M${x + 25.5} 51.500v7`, c.c, 1.4).a(x + 13, 55.5, 2.6, c.e, 1.3).t('φ', x + 37.8, 55.500, 10, c.e);
  k.s(`M${x + 50} 60 q16 2 12 -16 q-4 -14 8 -16`, c.e, 2.6).c(x + 71, 27, 5, c.a); k.s(`M${x} 50 q-15 0 -12 14 t-9 20`, c.e, 2.2);
};
C.hidra = (k, W, c) => {
  k.f(`M0 100V72Q${W * .3} 62 ${W * .5} 70T${W} 66V100Z`, c.e); const g = '#2f8f7a', ge = '#14504c', m = W / 2, bo = `M${m - 26} 96C${m - 30} 72 ${m - 12} 64 ${m} 64S${m + 30} 74 ${m + 25} 96Z`;
  const H = [[-34, 34, -10, 1], [-17, 15, -5, 1], [4, 24, 1, -1], [22, 12, 5, 1], [36, 37, 10, -1]]; for (const [x, y, b, l] of H) { k.s(`M${m + b} 74C${m + b * 1.6} 54 ${m + x - l * 9} ${y + 28} ${m + x} ${y + 3}`, ge, 9).s(`M${m + b - 1} 74C${m + b * 1.6 - 1} 54 ${m + x - l * 9 - 1} ${y + 28} ${m + x - 1} ${y + 3}`, g, 6.4); }
  k.f(bo, g); k.seca(bo, ge, 95, 5, .7); for (const [x, y, , l] of H) k.em(m + x, y, 1, () => { k.f('M-7 5 C-9 -6 1 -9 7 -6 L16 -2 L14 3 L6 4 L14 6.500 C8 10 -5 11 -7 5Z', g).f('M-5 -5 L-9 -12 L1 -7Z', c.a).c(3, -2.6, 2.3, c.c).c(3.7, -2.4, 1.1, c.e).f('M8 3.500l1.500 3 1.600 -3Z', c.c); }, 0, 1), 0;
  for (let i = 0; i < 4; i++) k.c(m - 15 + i * 10, 84 + (i % 2) * 4, 2.4, ge); k.f(`M${W - 22} 92L${W - 14} 40L${W - 9} 41L${W - 15} 93Z`, c.c).f(`M${W - 25} 84l14 3 1 -4 -14 -3Z`, c.a).r(W - 22, 88, 5, 12, c.a, .15);
};
V.hidra = (k, W, c, t) => {};
C.arvores = (k, W, c) => {
  k.r(0, 70, W, 30, c.e); k.f(`M0 70 Q${W / 2} 60 ${W} 70V76H0Z`, '#7a4a2a'); const no = (x, y, cor, r) => { k.c(x + .8, y + .8, r || 6, c.e); k.c(x, y, r || 6, cor); }, li = (a, b, d, e) => k.l(a, b, d, e, c.e, 2.6);
  const v = c.c, a = c.a, b = c.b; no(16, 58, a); li(40, 60, 40, 38); no(40, 60, v); no(40, 38, v);
  const x = W * .66; li(x, 62, x - 18, 42); li(x, 62, x + 16, 44); li(x - 18, 42, x - 28, 22); li(x - 18, 42, x - 9, 20); li(x + 16, 44, x + 16, 24); li(x + 16, 24, x + 26, 10); no(x, 62, b, 7); no(x - 18, 42, v); no(x + 16, 44, b); no(x - 28, 22, b, 5); no(x - 9, 20, v, 5); no(x + 16, 24, v, 5); no(x + 26, 10, b, 5);
  for (let i = 0; i < 6; i++) k.s(`M${12 + i * W / 6.4} 73q${i % 2 ? 6 : -5} 10 ${i % 2 ? 2 : -9} 20`, '#a9683c', 1.6);
};
C.hotel = (k, W, c) => {
  const p = `M${W * .5} 40L0 -6V0H${W}V-6Z`; const fx = W * .5, fy = 42; k.f(`M0 0H${W}L${fx + 5} ${fy - 6}H${fx - 5}Z`, mix(c.p, c.e, .35)).f(`M0 100H${W}L${fx + 5} ${fy + 7}H${fx - 5}Z`, c.b).f(`M${W * .33} 100H${W * .67}L${fx + 1.500} ${fy + 7}H${fx - 1.500}Z`, c.a);
  for (const l of [-1, 1]) for (let i = 0; i < 9; i++) { const f = Math.pow(.66, i), g = Math.pow(.66, i + .56), X = q => fx + l * (5 + (W * .5 - 2) * q), Y = (q, v) => fy + v * (6 + 46 * q); const d = `M${X(f)} ${Y(f, 1)}L${X(f)} ${Y(f, -.62)}L${X(g)} ${Y(g, -.62)}L${X(g)} ${Y(g, 1)}Z`; k.f(d, i % 2 ? c.e : mix(c.e, c.b, .35)); const mx = X(f * .25 + g * .75); k.c(mx, fy + 10 * f, 2.6 * f, c.a); if (i < 4) k.t(String(i * 2 + (l > 0 ? 2 : 1)), X((f + g) / 2), Y((f + g) / 2, -.28), 15 * f, c.c); }
  k.c(fx, fy, 3, c.a); void p;
};
C.labirinto = (k, W, c) => {
  chao(k, W, c.e, 86); const m = W / 2, q = 25, r = 12.500, cy = 46; const A = [[-1, -1], [1, -1], [1, 1], [-1, 1]], f = (s, dx, dy) => A.map(([x, y]) => [m + x * s + dx, cy + y * s + dy]);
  const o1 = f(q, -7, 6), o2 = f(q, 9, -7), i1 = f(r, -4, 3), i2 = f(r, 4, -4); const L = (a, b, cor, l) => k.l(a[0], a[1], b[0], b[1], cor, l);
  k.f(`M${o1.map(p => p.join(' ')).join('L')}Z`, mix(c.p, c.a, .3)); for (let j = 0; j < 4; j++) { const n = (j + 1) % 4; L(o2[j], o2[n], c.e, 2.4); L(o1[j], o2[j], c.e, 2.4); L(o1[j], i1[j], c.b, 1.500); L(o2[j], i2[j], c.b, 1.500); L(i2[j], i2[n], c.c, 2); L(i1[j], i2[j], c.c, 2); } k.f(`M${i1.map(p => p.join(' ')).join('L')}Z`, c.a); for (let j = 0; j < 4; j++) { const n = (j + 1) % 4; L(o1[j], o1[n], c.e, 3); L(i1[j], i1[n], c.c, 2.4); } for (const p of [...o1, ...o2]) k.c(p[0], p[1], 2.6, c.c);
  k.f(`M${m - 14} 92L${m - 8} 86H${m + 8}L${m + 14} 92Z`, c.b);
};
C.triangulo = (k, W, c) => {
  chao(k, W, c.e, 88); const m = W / 2, y = 44, R = 35; k.f(`M${m - 16} 92 Q${m} 78 ${m + 16} 92Z`, c.b).r(m - 2, 78, 4, 10, c.b); const g = T.circ(m, y, R); k.f(g, c.c); k.dentro(g, () => { for (let i = 1; i < 5; i++) { k.ctx.strokeStyle = mix(c.p, c.c, .4); k.ctx.lineWidth = .9; k.ctx.beginPath(); k.ctx.ellipse(m, y, R * Math.sin(i * .392), R, 0, 0, 7); k.ctx.stroke(); } for (let i = -3; i < 4; i++) k.s(`M${m - R} ${y + i * 10} Q${m} ${y + i * 10 + 8} ${m + R} ${y + i * 10}`, mix(c.p, c.c, .4), .9);
    k.f(`M${m - 4} ${y - R + 1} Q${m - 24} ${y - 14} ${m - 27} ${y + 8} Q${m} ${y + 20} ${m + 25} ${y + 9} Q${m + 18} ${y - 18} ${m - 4} ${y - R + 1}Z`, c.b); k.seca(g, mix(c.c, c.e, .5), 60, 5, .35); });
  for (const [a, b] of [[-4, -R + 1], [-27, 8], [25, 9]]) k.c(m + a, y + b, 3.4, c.e).c(m + a, y + b, 1.700, c.a); k.s(`M${m + 24} ${y - 31}A42 42 0 0 1 ${m + 30} ${y + 30}`, c.a, 3);
};
C.chapa = (k, W, c) => {
  chao(k, W, c.e, 86); const m = W * .58; k.r(m - 4, 14, 8, 64, c.a).r(m - 9, 10, 18, 5, c.e).r(m - 9, 77, 18, 9, c.e); k.seca(ret(m - 4, 14, 8, 64), c.c, 92, 4, .8); k.f(`M8 56L10 36H34L36 41V51L34 56Z`, c.b).r(36, 44, 5, 5, c.e); k.seca('M8 56L10 36H34L36 41V51L34 56Z', mix(c.b, c.e, .7), 90, 4, .6); k.r(14, 56, 16, 30, c.e);
  for (const [y, d] of [[46, `M42 46H${W}`], [0, `M42 45L${m} 42L${W} 30`], [0, `M42 47L${m} 54L${W - 6} 76`], [0, `M42 46L${m - 5} 30L50 4`]]) k.s(d, c.p === '' ? c.a : '#c73a2b', 1.6); k.a(m, 46, 36, c.e, 2.4, -1.1, 1.1);
};
C.fenda = (k, W, c) => {
  chao(k, W, c.e, 86); const m = W / 2; k.r(m - 5, 6, 7, 28, c.e).r(m - 5, 41, 7, 10, c.e).r(m - 5, 58, 7, 28, c.e); for (let i = 1; i < 6; i++) { k.a(m, 37.5, i * 9, c.b, 1.700, -.95, .95).a(m, 54.500, i * 9, c.a, 1.700, -.95, .95); k.l(12 + i * 7.500, 30, 12 + i * 7.500, 62, c.b, 1.500); }
  const px = W - 12; k.r(px, 8, 8, 76, c.e); for (const [y, h] of [[42, 9], [28, 6.5], [58, 6.5], [16, 4], [72, 4]]) k.r(px, y, 8, h, c.c); k.f('M4 58L6 34H16V58Z', c.a);
};
C.telepatia = (k, W, c) => {
  chao(k, W, c.e); for (const [x, cor, l] of [[W * .25, c.a, 1], [W * .75, c.b, -1]]) { const b = `M${x - 14} 84L${x - 12} 60Q${x} 52 ${x + 12} 60L${x + 14} 84Z`; k.f(b, cor); k.seca(b, mix(cor, c.e, .6), 90, 4, .6); k.r(x - 2.500, 50, 5, 8, '#c98a63').c(x, 42, 11, '#e0a77f').f(`M${x - 11} 43Q${x - 13} 28 ${x} 28T${x + 11} 43Q${x + l * 6} 35 ${x} 36T${x - 11} 43Z`, c.e).c(x + l * 5, 43, 1.4, c.e).c(x - l * 2, 43, 1.4, c.e).s(`M${x - 2 + l * 2} 48q2 1.500 4 0`, c.e, 1.1); k.r(x + l * 9 - 8, 66, 16, 12, c.c).a(x + l * 9, 72, 4, c.e, 1.200).l(x + l * 9, 72, x + l * 9 + 2.600, 69.400, c.e, 1.200); }
  k.r(W / 2 - 3.500, 14, 7, 72, c.e); k.s(`M${W * .25 + 8} 26Q${W / 2} -4 ${W * .75 - 8} 26`, '#c73a2b', 2.200); for (let i = 0; i < 5; i++) k.c(W * .25 + 14 + i * (W * .5 - 28) / 4, 15 - Math.sin((i + .5) / 5 * 3.14) * 5, 2.200, c.c);
};
C.passaro = (k, W, c) => {
  k.f(`M0 0H${W * .4}V100H0Z`, '#6d5a45'); k.seca(`M0 0H${W * .4}V100H0Z`, '#3f3226', 92, 8, .9); k.s(`M${W * .38} 60Q${W * .6} 52 ${W} 58`, '#4a3a2c', 7); const mar = (x, y, cor, e, a) => k.em(x, y, e, () => k.f('M0 -4C5 -12 15 -8 13 0C11 6 4 6 0 3C-4 6 -11 6 -13 0C-15 -8 -5 -12 0 -4Z', cor).r(-1, -5, 2, 11, c.e), a);
  mar(17, 22, '#7d6a55', .9, .3); mar(30, 48, '#58483a', .8, -.4); mar(14, 72, c.c, 1, .2); mar(34, 84, '#75624e', .7, .8); mar(33, 12, '#efe2bd', .75, -.6);
  const x = W * .7; const b = `M${x - 22} 40C${x - 18} 20 ${x + 4} 14 ${x + 12} 26C${x + 26} 34 ${x + 24} 48 ${x + 8} 52C${x - 6} 56 ${x - 20} 54 ${x - 22} 40Z`; k.s(`M${x + 14} 46L${x + 34} 66`, c.b, 7).f(b, c.a); k.seca(b, '#b8412a', 40, 5, .7); k.f(`M${x - 4} 34C${x + 8} 30 ${x + 24} 40 ${x + 20} 50C${x + 8} 50 ${x} 46 ${x - 4} 34Z`, '#b8412a').f(`M${x - 20} 30L${x - 36} 35L${x - 21} 39Z`, c.e).c(x - 11, 30, 3.4, c.c).c(x - 11.500, 30, 1.700, c.e).s(`M${x - 2} 53v6M${x + 5} 53v6`, c.e, 1.600);
};
C.letra = (k, W, c) => {
  chao(k, W, c.e, 88); const n = 13, cs = [c.a, c.b, c.c, '#c73a2b']; for (let i = 0; i < n; i++) { const x = 8 + i * (W - 16) / (n - 1), s = Math.sin(i * .62) * 22, y = 42; k.l(x, y - s, x, y + s, cs[i % 4], 3.4); if (Math.abs(s) > 3) k.l(x, y, x, y + s, cs[(i * 3 + 1) % 4], 3.4); }
  let a = '', b = ''; for (let i = 0; i <= 48; i++) { const x = 8 + i / 4 * (W - 16) / (n - 1), s = Math.sin(i / 4 * .62) * 22; a += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + (42 - s).toFixed(1); b += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + (42 + s).toFixed(1); } k.s(b, c.e, 4.4).s(a, c.c, 4.4);
  const L = 'AUG'; for (let i = 0; i < 3; i++) { const x = W / 2 - 22 + i * 15; k.r(x, 73, 14, 15, [c.a, c.b, c.c][i]).t(L[i], x + 7, 81, 11, c.e); }
};
C.mofo = (k, W, c) => {
  const m = W / 2; k.c(m, 50, 47, c.c, 44); k.c(m, 49, 43, mix(c.c, c.p, .18), 40); const P = [[-28, -18], [2, -30], [27, -12], [22, 20], [-6, 28], [-32, 12], [0, 0], [-16, -4], [13, 3]]; const e = [[0, 7], [1, 7], [7, 6], [6, 8], [8, 2], [8, 3], [6, 4], [7, 5]]; for (const [a, b] of e) { const p = P[a], q = P[b], mx = (p[0] + q[0]) / 2 + 2, my = (p[1] + q[1]) / 2 - 2; k.s(`M${m + p[0]} ${50 + p[1]}Q${m + mx} ${50 + my} ${m + q[0]} ${50 + q[1]}`, '#d99a12', 6).s(`M${m + p[0]} ${50 + p[1]}Q${m + mx} ${50 + my} ${m + q[0]} ${50 + q[1]}`, c.b, 3.6); }
  for (let i = 0; i < 6; i++) k.c(m + P[i][0], 50 + P[i][1], 6.500, '#d99a12').c(m + P[i][0], 50 + P[i][1], 4.200, c.e).c(m + P[i][0] - 1, 49 + P[i][1], 1.200, c.c); const s = 'M10 0a10 8 0 1 0 -20 0a10 8 0 1 0 20 0Z'; k.em(m + 2, 51, .9, () => { k.f(s, c.b); k.c(-3, -1, 1.500, c.e).c(3, -1, 1.500, c.e).s('M-2 3q2 1.500 4 0', c.e, 1); });
};
C.estilingue = (k, W, c) => {
  for (let i = 0; i < 40; i++) { const r = AV.sorteio(i * 9 + 1); k.c(r() * W, r() * 100, .5 + r() * .7, c.c); } const x = W * .62, y = 52; k.ctx.setLineDash([4, 4]); k.s(`M4 94Q${W * .34} 92 ${x - 4} 84Q${x + 44} 76 ${W - 18} 16`, c.c, 1.700); k.ctx.setLineDash([]); const g = T.circ(x, y, 22); k.f(g, c.b); k.dentro(g, () => { for (let i = 0; i < 5; i++) k.f(`M${x - 24} ${y - 16 + i * 8}q24 ${i % 2 ? 7 : -4} 48 0v4q-24 ${i % 2 ? 4 : -4} -48 0Z`, i % 2 ? c.c : '#b8403c'); k.c(x + 7, y + 5, 5, '#8d2a2a', 3); k.seca(g, c.e, 70, 5, .5); });
  k.a(x, y, 0, c.c); k.ctx.save(); k.ctx.translate(x, y); k.ctx.rotate(-.35); k.ctx.strokeStyle = c.a; k.ctx.lineWidth = 3; k.ctx.beginPath(); k.ctx.ellipse(0, 0, 36, 9, 0, -.2, 3.34); k.ctx.stroke(); k.ctx.restore(); k.em(W - 16, 12, 1, () => k.c(0, 0, 6.500, c.c).c(0, 0, 4.600, '#c9d3ee').r(-14, -1, 8, 2.600, c.a).r(4, -1, 12, 1.600, c.c).l(0, 0, 3, -8, c.e, 1), -.8);
};
C.luz = (k, W, c) => {
  for (let i = 0; i < 26; i++) { const r = AV.sorteio(i * 7 + 3), y = r() * 100, x = r() * W; k.l(x, y, x + 5 + r() * 26, y, r() < .3 ? c.a : c.c, .6 + r()); } const x = W / 2; const f = `M${x - 30} 46C${x - 14} 28 ${x + 12} 28 ${x + 36} 48C${x + 12} 66 ${x - 14} 66 ${x - 30} 50Z`; k.f(`M${x - 24} 38L${x - 36} 22L${x - 8} 32ZM${x - 24} 57L${x - 36} 74L${x - 8} 63Z`, c.b).f(f, c.c); k.seca(f, mix(c.p, c.c, .3), 5, 4, .7); k.c(x + 9, 47, 7.500, c.e).c(x + 9, 47, 5.500, c.a).c(x + 8, 46, 2, c.e).c(x + 12, 46, 0, c.e); k.f(`M${x - 31} 42L${x - 52} 48L${x - 31} 54Z`, c.a).f(`M${x - 31} 45L${x - 42} 48L${x - 31} 51Z`, c.b);
};
C.corda = (k, W, c) => {
  chao(k, W, c.e, 88); k.s(`M0 24Q${W * .25} 60 ${W * .5} 42T${W} 30`, mix(c.a, c.e, .5), 6).s(`M0 23Q${W * .25} 59 ${W * .5} 41T${W} 29`, c.a, 4); const it = [[.1, 34, 0], [.33, 48, 1], [.6, 38, 2], [.86, 33, 3]]; for (const [f, y, n] of it) { const x = W * f; k.l(x, y, x, y + 11, c.c, 1); k.r(x - 11, y + 11, 22, 22, c.c); k.em(x, y + 22, 1, () => { if (n === 0) k.c(0, 0, 7, c.b).c(0, 0, 3.4, c.a); if (n === 1) k.f('M-8 5Q-9 -3 -1 -4L2 -9L5 -5Q8 -3 8 5H4V2H-3V5Z', c.p).s('M-8 3Q-12 2 -10 -3', c.p, 1.700); if (n === 2) k.f('M-9 7L0 -8L9 7Z', c.a).f('M0 -8L9 7H3Z', '#c98d22'); if (n === 3) k.c(0, 0, 6.500, '#9fb0d8').c(-2, -2, 1.500, '#6d82b5').c(2, 2, 2, '#6d82b5'); }); k.r(x - 1.600, y + 8, 3.200, 5, c.b); }
};
C.peso = (k, W, c) => {
  const x = W / 2; k.ctx.save(); k.ctx.translate(x, 48); k.ctx.rotate(-.28); k.ctx.scale(1, .52); for (let q = 0; q < 2; q++) for (let i = 0; i < 70; i++) { const a = i * .085, r = 5 + i * .56, A = a * 1.15 + q * 3.1416, s = 4.6 - i * .045; k.c(Math.cos(A) * r, Math.sin(A) * r, s, i % 7 === 0 ? c.c : i % 3 ? mix(c.p, c.c, .6) : c.b); } k.c(0, 0, 8, c.a); k.ctx.setLineDash([3, 4]); k.a(0, 0, 47, c.a, 1.300); k.ctx.setLineDash([]); k.ctx.restore();
  k.s(`M${x + 34} 78v8M${x + 24} 86h20`, c.c, 1.6).f(`M${x + 27} 98L${x + 30} 86H${x + 38}L${x + 41} 98Z`, c.e).t('?', x + 34, 92.500, 9, c.a);
};
C.festa = (k, W, c) => {
  chao(k, W, c.e, 88); const eng = (x, y, r, n, cor, g, m) => { let d = ''; for (let i = 0; i < n * 2; i++) { const a = g + i / n * 3.14159, z = i % 2 ? r : r * 1.17; d += (i ? 'L' : 'M') + (x + Math.cos(a - .06) * z) + ' ' + (y + Math.sin(a - .06) * z) + 'L' + (x + Math.cos(a + 2.4 / n * .5) * z) + ' ' + (y + Math.sin(a + 2.4 / n * .5) * z); } k.f(d + 'Z', cor); k.seca(d + 'Z', mix(cor, c.e, .5), 40, 4, .5); m(); };
  const a = W * .36, b = W * .72; eng(a, 46, 26, 18, c.a, 0, () => { k.c(a, 46, 17, c.p); k.f(T.estrela(a, 46, 13, .62, 12), c.a); k.c(a, 46, 6.500, '#fff0c8'); }); eng(b, 60, 17, 12, c.c, .1, () => { k.c(b, 60, 11, c.b); k.f(`M${b + 3} 51A9.500 9.500 0 1 0 ${b + 3} 69A7.500 7.500 0 1 1 ${b + 3} 51Z`, c.c); }); k.r(b - 2, 77, 4, 11, c.e).r(a - 2.500, 74, 5, 14, c.e); for (let i = 0; i < 5; i++) k.f(`M${6 + i * W / 5} 0h${W / 7}l${-W / 14} ${11}Z`, [c.a, c.b, c.c][i % 3]);
};
C.linha = (k, W, c) => {
  k.r(0, 0, W, 100, '#7b2c33'); k.seca(ret(0, 0, W, 100), '#5a1d26', 12, 8, .7); const s = 17, x0 = W / 2 - s, y0 = 50 - s; const q = s / 2; let d = ''; /* laçada 3x3 */ const A = [[-1, 0], [0, -1], [1, 0], [0, 1]]; const L = (cor, l) => { k.ctx.strokeStyle = cor; k.ctx.lineWidth = l; k.ctx.lineJoin = 'round'; for (let i = 0; i < 3; i++) { const e = q * (1 + 2 * i); k.ctx.beginPath(); } for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const x = x0 + i * s, y = y0 + j * s; k.ctx.beginPath(); k.ctx.arc(x, y, s * .707 * .86, 0, 7); k.ctx.stroke(); } };
  L(c.c, 3); void d; void A; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) k.c(x0 + i * s, y0 + j * s, 2.400, c.a); for (const [x, y] of [[12, 14], [W - 12, 14], [12, 86], [W - 12, 86]]) { k.a(x, y, 6, c.c, 1.600).c(x, y, 1.700, c.a); }
};
C.casa = (k, W, c) => {
  const m = W / 2; k.f(`M0 100V78H${W}V100Z`, c.e).f(`M${m - 40} 80V38H${m + 40}V80Z`, c.c).f(`M${m - 48} 40L${m} 12L${m + 48} 40Z`, c.a); k.seca(`M${m - 48} 40L${m} 12L${m + 48} 40Z`, '#b8701c', 20, 5, .7); const cs = ['#c94f3a', c.b, c.p, '#5b7fb8', '#6d9a4a']; for (let i = 0; i < 5; i++) { const x = m - 34 + i * 14.200; k.f(`M${x} 80V56Q${x + 5.500} 47 ${x + 11} 56V80Z`, cs[i]); k.c(x + 5.500, 60, 2, c.a); } k.c(m, 29, 5, c.c); k.r(m - 52, 80, 104, 4, '#7a3a58');
  for (const [x, cor, p] of [[16, c.a, '#8a5a3c'], [28, c.b, '#e0a77f'], [W - 30, '#5b7fb8', '#5f3b2a'], [W - 17, c.c, '#c98a63']]) k.f(`M${x - 5} 96L${x - 4} 80Q${x} 75 ${x + 4} 80L${x + 5} 96Z`, cor).c(x, 72, 4, p); k.em(W - 14, 26, 1, () => k.f('M0 10Q-10 6 -9 -4Q-3 -14 0 -12Q3 -14 9 -4Q10 6 0 10Z', '#6d9a4a')); k.r(W - 15.500, 34, 3, 46, '#7a4a2a');
};
C.tradicoes = (k, W, c) => {
  chao(k, W, c.e, 86); const n = 7; for (let i = 0; i < n; i++) { const x = 14 + i * (W - 28) / (n - 1), h = i % 2 ? 66 : 74; const cs = [c.a, c.b, c.c, '#c94f3a', '#5b7fb8', '#e8955a', '#6d9a4a'][i]; const d = `M${x - 8} 86V${86 - h + 12}Q${x} ${86 - h - 4} ${x + 8} ${86 - h + 12}V86Z`; k.f(d, cs); k.seca(d, mix(cs, c.e, .55), 92, 4, .55); k.c(x, 86 - h + 16, 3.4, c.e); }
};
C.castor = (k, W, c) => {
  chao(k, W, c.e, 80); const f = ['1', '0', '1', '1', '0', '1', '0', '1', '1', '0', '1', '0', '0', '1']; const s = 15; for (let i = 0; i * s < W + s; i++) { k.r(i * s - 5, 64, s - 1.200, 17, f[i % 14] === '1' ? c.a : c.c); k.t(f[i % 14], i * s + 2, 73, 13, c.e); } const x = W / 2; k.s(`M${x - 16} 60Q${x - 40} 62 ${x - 44} 44`, '#4a2c22', 12).seca(`M${x - 52} 34h16v28h-16Z`, '#23161f', 45, 3, .4); const b = `M${x - 20} 64C${x - 26} 38 ${x - 8} 30 ${x + 2} 34C${x + 16} 38 ${x + 18} 54 ${x + 15} 64Z`; k.f(b, '#8d5a3a'); k.seca(b, '#5b3424', 80, 4, .8); k.c(x + 13, 32, 13, '#9c6643', 12).c(x + 5, 21, 3.600, '#8d5a3a').c(x + 25, 36, 5.500, '#c78f64', 4.500).c(x + 28, 33, 2.500, '#23161f').c(x + 15, 29, 1.900, '#23161f').r(x + 23, 39.500, 2.600, 5, '#fff8e6').r(x + 26, 39.500, 2.600, 5, '#fff8e6').s(`M${x + 6} 48Q${x + 20} 52 ${x + 24} 60`, '#8d5a3a', 5); k.s(`M${x + 24} 60l6 8`, c.b, 3); k.f(`M${x + 2} 21L${x + 6} 10L${x + 24} 13L${x + 23} 23Z`, c.b).r(x - 1, 20, 28, 3.400, c.b, .1);
};
C.olho = (k, W, c) => {
  const m = W / 2; k.r(0, 0, m, 100, c.e).r(m, 0, m, 100, c.c); const o = `M${m - 42} 50Q${m} 12 ${m + 42} 50Q${m} 88 ${m - 42} 50Z`; k.f(o, '#fffaf0'); k.dentro(o, () => { k.c(m, 50, 20, c.b); k.dentro(T.circ(m, 50, 20), () => { for (let i = 0; i < 18; i++) k.f(`M${m} 50L${m + Math.cos(i * .349) * 26} ${50 + Math.sin(i * .349) * 26}L${m + Math.cos(i * .349 + .17) * 26} ${50 + Math.sin(i * .349 + .17) * 26}Z`, c.a); }); k.c(m, 50, 9.500, c.e).c(m + 4, 45, 3, '#fffaf0'); }); k.s(o, c.p, 3); k.c(m - 48, 16, 8, '#8f8f8f').c(m + 48, 16, 8, '#8f8f8f');
};
C.cifra = (k, W, c) => {
  chao(k, W, c.e, 88); const m = W / 2, y = 46; k.c(m + 1, y + 2, 37, c.e).c(m, y, 36, c.c); k.c(m, y, 25, c.b).c(m, y, 13, c.c); const A = 'ABCDEFGHIJLMNOPQRSTUVXZ'; k.ctx.save(); k.ctx.translate(m, y); for (let i = 0; i < 23; i++) { k.ctx.save(); k.ctx.rotate(i / 23 * 6.283); k.t(A[i], 0, -30, 7.500, c.e); k.ctx.rotate(.41); k.t(A[(i * 7 + 3) % 23], 0, -19, 6.500, c.c); k.ctx.restore(); } k.ctx.restore(); k.c(m, y, 3.400, c.b); k.f(`M${m - 4} ${y - 39}h8l-4 7Z`, c.b); k.em(W - 15, 74, 1, () => k.a(0, -6, 5, c.a, 3).r(-1.500, -1, 3, 16, c.a).r(1, 10, 5, 2.500, c.a).r(1, 6, 4, 2.500, c.a), .4);
};
C.collatz = (k, W, c) => {
  const s = [27, 82, 41, 124, 62, 31, 94, 47, 142, 71, 214, 107, 322, 161, 484, 242, 121, 364, 182, 91, 274, 137, 412, 206, 103, 310, 155, 466]; k.f(`M0 100V70Q${W * .2} 78 ${W * .4} 74T${W} 82V100Z`, c.e); let d = ''; s.forEach((v, i) => { const x = 10 + i * (W - 20) / (s.length - 1), y = 86 - Math.log2(v / 20) * 16; d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); }); k.s(d, c.b, 2.600); s.forEach((v, i) => { const x = 10 + i * (W - 20) / (s.length - 1), y = 86 - Math.log2(v / 20) * 16; k.c(x, y, 2.500, v % 2 ? c.a : c.c); }); k.f(`M${W * .1} 24q6 -12 18 -8q8 -10 20 -2q12 -2 12 9q-2 7 -12 6h-32q-10 -1 -6 -5Z`, mix(c.p, c.c, .5)); 
};
C.vida = (k, W, c) => {
  k.r(0, 0, W, 100, c.e); const s = 9, G = [[3, 2], [4, 3], [2, 4], [3, 4], [4, 4], [9, 3], [10, 3], [11, 3], [8, 7], [9, 7], [9, 6], [9, 8], [10, 6], [14, 5], [15, 5], [14, 6], [15, 6]]; const L = new Set(G.map(p => p.join())); for (let j = 0; j * s < 100; j++) for (let i = 0; i * s < W; i++) { const v = L.has(i + ',' + j); k.r(i * s + 1, j * s + 1, s - 1.600, s - 1.600, v ? (i < 6 ? c.a : i < 13 ? c.b : c.c) : mix(c.e, c.p, .55)); }
};
C.porta = (k, W, c) => {
  chao(k, W, c.e, 88); const m = W / 2; k.r(0, 0, W, 88, mix(c.p, c.e, .4)); for (let i = 5; i > 0; i--) { const z = i * 7; k.f(`M${m - 14 - z} 88V${34 - z * .5}Q${m} ${4 - z * .8} ${m + 14 + z} ${34 - z * .5}V88Z`, mix(c.e, c.a, .08 + (5 - i) * .06)); } const d = `M${m - 16} 88V36Q${m} 10 ${m + 16} 36V88Z`; k.f(d, c.b); k.seca(d, mix(c.b, c.e, .7), 92, 5, .7); k.t('?', m, 50, 30, c.a).c(m + 11, 64, 2.400, c.a); for (let i = 0; i < 9; i++) { const r = AV.sorteio(i + 40); k.f(T.estrela(r() * W, r() * 60, 1.500 + r() * 2, .35, 4), c.c); }
};
C.gigantes = (k, W, c) => {
  chao(k, W, c.e, 88); let x = 10; const H = [18, 30, 46, 66, 96]; H.forEach((h, i) => { const w = 10 + i * 2.500, cor = [c.c, c.a, c.b, c.a, c.c][i]; const d = `M${x} 88L${x + 1} ${88 - h}L${x + w - 1} ${88 - h}L${x + w} 88Z`; k.f(d, cor); k.seca(d, mix(cor, c.e, .55), 88, 4, .55); if (i < 4) k.c(x + w * .32, 88 - h + 6, 1.300, c.e).c(x + w * .68, 88 - h + 6, 1.300, c.e); x += w + (W - 20 - 75) / 4; });
};

C.semente = (k, W, c) => {
  const s = 13, n = Math.ceil(W / s), al = i => 3 + Math.round(1.6 * Math.sin(i * .9) + 1.2 * Math.sin(i * .37 + 1)); for (let i = 0; i < n; i++) { const a = al(i); for (let j = 0; j < 8; j++) if (j < a) { const y = 100 - (j + 1) * s, cor = j === a - 1 ? '#6fb35a' : j === a - 2 ? '#8a5f3f' : j % 2 ? '#8c86a3' : '#7a7492'; k.r(i * s, y, s - .8, s - .8, cor); if (j === a - 1) k.r(i * s, y + 8, s - .8, 4.200, '#8a5f3f'); } }
  const arv = (i) => { const y = 100 - al(i) * s; k.r(i * s + 4, y - s * 1.500, 5, s * 1.500, '#6b4630').r((i - 1) * s + 1, y - s * 2.800, s * 3 - 2, s * 1.500, c.a).r(i * s, y - s * 3.600, s - 1, s, c.a); }; arv(2); arv(n - 3); const m = W / 2 + 2; k.f(`M${m} 40C${m - 14} 34 ${m - 12} 14 ${m} 8C${m + 12} 14 ${m + 14} 34 ${m} 40Z`, c.b); k.seca(`M${m} 40C${m - 14} 34 ${m - 12} 14 ${m} 8C${m + 12} 14 ${m + 14} 34 ${m} 40Z`, c.e, 88, 4, .5); k.t('7', m, 26, 15, c.c);
};
C.sorte = (k, W, c) => {
  chao(k, W, c.e, 88); const m = W / 2; const b = `M${m - 36} 88L${m - 33} 22Q${m} 6 ${m + 33} 22L${m + 36} 88Z`; k.f(b, c.b); k.seca(b, '#b03a2a', 90, 6, .6); k.r(m - 28, 32, 56, 26, c.e); ['7', '7', '?'].forEach((t, i) => k.r(m - 25 + i * 17.500, 35, 15, 20, c.c).t(t, m - 17.500 + i * 17.500, 45, 16, i > 1 ? c.b : c.e)); k.r(m - 22, 66, 44, 9, c.e).c(m, 82, 3, c.a).c(m + 7, 84, 3, c.a).c(m - 7, 84, 3, c.a); k.l(m + 35, 50, m + 46, 50, c.e, 4).l(m + 46, 50, m + 46, 24, c.e, 3).c(m + 46, 20, 6, c.a);
};
C.volta = (k, W, c) => {
  chao(k, W, c.e, 88); const n = 8, w = (W - 16) / n; for (let i = 0; i < n; i++) { const x = 8 + i * w, on = i !== 3 && i !== 6; k.r(x + 1, 48, w - 2.500, 32, c.e).r(x + 3, on ? 50 : 64, w - 6.500, 14, on ? c.a : c.c); k.t(on ? '1' : '0', x + w / 2, on ? 57 : 71, 10, c.e); } k.s(`M${W * .2} 38C${W * .2} 6 ${W * .8} 6 ${W * .8} 36`, c.b, 4).f(`M${W * .2 - 8} 34L${W * .2} 46L${W * .2 + 8} 34Z`, c.b).t('255', W * .8, 40, 12, c.c).t('0', W * .2 + 15, 40, 14, c.c);
};
C.ruido = (k, W, c) => {
  k.c(W * .78, 24, 12, c.a); const on = (x, s, o) => { let v = 0; for (let i = 0; i < o; i++) v += Math.sin(x * .05 * (1 << i) + s * (i + 1) * 1.7) / (1 << i); return v; }; [['#9c86cf', 46, 1, 2], ['#5a459a', 60, 4, 3], [c.e, 78, 8, 5]].forEach(([cor, b, s, o]) => { let d = 'M0 100'; for (let x = 0; x <= W; x += 2) d += `L${x} ${(b - on(x, s, o) * 12).toFixed(1)}`; d += `L${W} 100Z`; k.f(d, cor); k.seca(d, mix(cor, c.e, .5), 60, 5, .4); }); let l = ''; for (let x = 0; x <= W; x += 2) l += (x ? 'L' : 'M') + x + ' ' + (78 - on(x, 8, 5) * 12).toFixed(1); k.s(l, c.b, 2.400);
};
C.dados = (k, W, c) => {
  chao(k, W, c.e, 84); const d = (x, y, e, a, cor, ps) => k.em(x, y, e, () => { const f = 'M-15 -15H15V15H-15Z'; k.f(f, cor); k.seca(f, mix(cor, c.e, .5), 80, 4, .45); for (const [i, j] of ps) k.c(i * 8, j * 8, 3, c.e); }, a); const m = W / 2; d(m, 24, 1, .2, c.a, [[-1, -1], [1, 1], [0, 0]]); d(m - 34, 64, 1, -.15, c.c, [[-1, -1], [1, 1], [1, -1], [-1, 1]]); d(m + 34, 64, 1, .12, c.b, [[-1, -1], [1, 1], [1, -1], [-1, 1], [-1, 0], [1, 0]]); const s = (a, b) => k.s(a, c.e, 3).f(b, c.e); s(`M${m + 20} 26Q${m + 36} 30 ${m + 36} 42`, `M${m + 30} 40h12l-6 8Z`); s(`M${m + 14} 72H${m - 12}`, `M${m - 10} 66v12l-8 -6Z`); s(`M${m - 36} 44Q${m - 36} 28 ${m - 22} 25`, `M${m - 24} 19v12l8 -6Z`);
};
})();
