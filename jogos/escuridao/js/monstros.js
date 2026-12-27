// Escuridão · monstros: cada chefe é repintado a cada quadro, para respirar, piscar e quebrar de verdade.
// MONSTRO.x(P, t, e): P = pintura 220 x 124; e = { f: fúria 0..1, dor, fala, ax, ay (para onde olha), k: quanto já se desfez }
'use strict';
const MW = 220, MH = 124, _mp = new Pintura(MW, MH);
const olhar = (e, cx, cy, r) => { const dx = e.ax - (100 + cx * 2), dy = e.ay - cy * 2, d = Math.hypot(dx, dy) || 1; return [dx / d * r, dy / d * r]; };
const MONSTRO = {
  // ---------------------------------------------------------------- O PESO: um monte de cobertas que não levanta nunca
  peso(P, t, e) {
    const b = sen(t * 1.25), f = e.f, c0 = f ? '#3a1f3d' : '#29254a', c1 = f ? '#5a2c52' : '#3f3a70', c2 = f ? '#8a4468' : '#6a63a6', cr = '#e9dfc8';
    // travesseiros atrás
    P.eli(48, 96, 30, 15, '#8d88a8'); P.eli(172, 96, 30, 15, '#8d88a8'); P.eli(48, 93, 26, 11, '#c4c0d6'); P.eli(172, 93, 26, 11, '#c4c0d6');
    // corpo em camadas de coberta
    P.eli(110, 112, 88 + b, 32 - b, c0); P.eli(110, 92, 72 + b, 38 - b, c0); P.eli(110, 62 - b, 47, 40 + b, c0);
    P.sombra(0, 0, 220, 124, c1, (x, y) => { const q = ((x + sen(y * .06 + t * .4) * 5) / 13 | 0) + ((y + b) / 11 | 0); return q % 2 ? .75 : .12; });
    P.sombra(0, 0, 220, 124, c2, (x, y) => lim((60 - y + Math.abs(x - 96) * -.35) / 60, 0, .6));
    P.sombra(0, 0, 220, 124, '#14112a', (x, y) => lim((Math.abs(x - 110) - 42) / 70 + (y - 96) / 60, 0, .85));
    for (let i = 0; i < 4; i++) { const y = 74 + i * 13; P.curva([[110 - 46 - i * 12, y + 6], [90, y + 12 + b], [130, y + 9 - b], [110 + 46 + i * 12, y + 4]], '#14112a', 1.6); }
    for (let i = 0; i < 22; i++) { const x = 24 + i * 8.2; P.lin(x, 121, x + sen(t * 2 + i) * 1.5, 124, cr); }
    // touca
    P.poli([[70, 42 - b], [84, 20 - b], [112, 9 - b], [140, 18 - b], [152, 42 - b]], f ? '#a83248' : '#37589c'); P.curva([[138, 20 - b], [160, 18 - b], [172, 34], [170 + sen(t * 1.6) * 5, 52]], f ? '#a83248' : '#37589c', 17, 5); P.eli(170 + sen(t * 1.6) * 5, 55, 5.5, 5.5, cr);
    P.sombra(66, 8, 110, 40, f ? '#651b2e' : '#223a70', (x, y) => ((x + y) / 6 | 0) % 2 ? .5 : 0); P.ret(66, 38 - b, 88, 8, cr); P.sombra(66, 38, 88, 9, '#b9ab8d', .35);
    // pálpebras pesadas
    const ab = f ? 9 : 5 + sen(t * .7) * 1.2 - (sen(t * .37) > .95 ? 4 : 0);
    for (const x of [90, 130]) { P.eli(x, 60 - b, 14, 11, '#120e22'); P.eli(x, 61 - b, 12, 9, '#f4eed8'); const [dx, dy] = olhar(e, x, 60, 4); P.eli(x + dx, 62 - b + dy * .6, 4.4, 4.4, f ? '#c81d35' : '#1b1730'); P.p(x + dx - 1, 60 - b + dy * .6, '#fff'); P.eli(x, 60 - b - ab, 14, 10, c1); P.lin(x - 12, 60 - b - ab + 8.5, x + 12, 60 - b - ab + 8.5, '#120e22', 2); P.lin(x - 9, 74 - b, x + 8, 75 - b, '#14112a', 2); }
    if (f) { P.lin(76, 44 - b, 100, 52 - b, '#120e22', 3); P.lin(144, 44 - b, 120, 52 - b, '#120e22', 3); }
    // boca de bocejo
    const by = 86 - b, bh = e.fala ? 8 + sen(t * 19) * 5 : f ? 10 + sen(t * 3) * 2 : 5 + Math.max(0, sen(t * .5)) * 7;
    P.eli(110, by, 20, bh + 1.5, '#120e22'); P.eli(110, by + 1, 17, bh - 1, '#4a1430'); P.eli(110, by + bh * .55, 10, bh * .35, '#b84a68'); for (let i = -2; i <= 2; i++) P.poli([[110 + i * 7 - 3, by - bh + 1.4 + Math.abs(i)], [110 + i * 7 + 3, by - bh + 1.4 + Math.abs(i)], [110 + i * 7, by - bh + 6]], '#f4eed8');
    P.lin(121, by + bh - 1, 121, by + bh + 5 + sen(t * 2) * 3, '#9ad8ff', 2);
    // braços e o peso preso na corrente
    P.curva([[44, 84], [22, 98], [20, 114], [40, 120]], c0, 20, 15); P.curva([[176, 84], [198, 98], [200, 114], [180, 120]], c0, 20, 15); P.sombra(6, 80, 36, 44, c1, .4); P.sombra(180, 80, 36, 44, c1, .25); for (let i = 0; i < 4; i++) { P.eli(32 + i * 5, 119, 3, 5, c1); P.eli(188 - i * 5, 119, 3, 5, c1); }
    P.contorno('#e6e0f5');
  },
  // ---------------------------------------------------------------- O RUÍDO: uma bola de rabiscos com bocas que falam ao mesmo tempo
  ruido(P, t, e) {
    const q = Math.floor(t * 11), f = e.f, br = sen(t * 6) * 1.5, cx = 110 + (hash(q) - .5) * 3, cy = 60 + sen(t * 1.7) * 3;
    for (let i = 0; i < 8; i++) { const a = i * PI2 / 8 + .4, s = sen(t * 2.2 + i) * 9; P.curva([[cx + cos(a) * 30, cy + sen(a) * 25], [cx + cos(a) * 64 + s, cy + sen(a) * 40 - 12], [cx + cos(a) * 84 - s, cy + Math.abs(sen(a)) * 30 + 26], [cx + cos(a) * 88 + s * 1.4, 124]], '#08070d', 5, 2.4); P.curva([[cx + cos(a) * 30, cy + sen(a) * 25], [cx + cos(a) * 64 + s, cy + sen(a) * 40 - 12], [cx + cos(a) * 84 - s, cy + Math.abs(sen(a)) * 30 + 26], [cx + cos(a) * 88 + s * 1.4, 124]], '#c9c9d8', 1); }
    P.eli(cx, cy, 52 + br, 44 + br, '#08070d');
    for (let i = 0; i < 78 + f * 40; i++) { const a = hash(i, 1) * PI2 + t * .15 * (i % 2 ? 1 : -1), r = 34 + hash(i, 2) * 26, a2 = a + .7 + hash(i, 3) * 1.3, j = (k) => (hash(i, k, q) - .5) * 5; P.lin(cx + cos(a) * r * 1.1 + j(4), cy + sen(a) * r * .92 + j(5), cx + cos(a2) * r * 1.1 + j(6), cy + sen(a2) * r * .92 + j(7), i % 13 === 0 ? '#ff3b4f' : i % 11 === 0 ? '#39d5ff' : i % 3 ? '#74748c' : '#f0f0fa'); }
    P.eli(cx, cy, 40, 33, '#08070d');
    const bocas = [[-20, 14, 11], [21, 12, 12], [1, 24, 13], [-31, -4, 7], [32, -8, 7]];
    bocas.forEach(([x, y, r], i) => { const ab = Math.max(1.4, Math.abs(sen(t * (7 + i * 2.3) + i * 2)) * r * (e.fala || f ? .75 : .42)); P.eli(cx + x, cy + y, r, ab + 1.6, '#e8e8f4'); P.eli(cx + x, cy + y, r - 1.6, ab, i % 2 ? '#7a0f20' : '#3a0713'); for (let k = -2; k <= 2; k++) P.ret(cx + x + k * r * .36 - 1, cy + y - ab, r > 8 ? 3 : 2, Math.min(3, ab), '#ffffff'); });
    const olhos = [[0, -9, 13], [-21, -15, 7], [22, -19, 8], [-9, -27, 4.6], [10, -28, 4], [-34, 9, 4], [37, 6, 3.6]];
    olhos.forEach(([x, y, r], i) => { const p = (t * .8 + i * .37) % 3 > 2.9, X = cx + x, Y = cy + y; P.eli(X, Y, r + 1.4, p ? 1.4 : r * .86 + 1.4, '#08070d'); if (p) return P.lin(X - r, Y, X + r, Y, '#f0f0fa'); P.eli(X, Y, r, r * .86, '#ffffff'); const [dx, dy] = olhar(e, X, Y, r * .42), z = (hash(i, q) - .5) * 1.6; P.eli(X + dx + z, Y + dy, r * .42, r * .42, i === 0 || f ? '#e0152f' : '#101018'); P.eli(X + dx + z, Y + dy, r * .16, r * .16, '#000000'); if (i === 0) for (let k = 0; k < 7; k++) { const a = k * .9 + .3; P.lin(X + cos(a) * r * .95, Y + sen(a) * r * .8, X + cos(a + .15) * r * .6, Y + sen(a + .15) * r * .5, '#e0152f'); } });
    [[38, 30], [180, 26], [26, 78], [194, 82]].forEach(([x, y], i) => { const Y = y + sen(t * 2 + i * 2) * 4; P.ret(x - 13, Y - 10, 26, 20, '#2a2a38'); P.ret(x - 11, Y - 8, 19, 16, '#0a0a12'); for (let k = 0; k < 90; k++) if (hash(k, i, q) > .5) P.p(x - 11 + k % 19, Y - 8 + (hash(k, i) * 16 | 0), hash(k, q) > .5 ? '#e8e8f4' : '#7a7a94'); P.lin(x - 5, Y - 10, x - 10, Y - 17, '#9a9ab0'); P.lin(x + 3, Y - 10, x + 9, Y - 18, '#9a9ab0'); if (hash(i, q >> 3) > .55) { P.ret(x - 7, Y - 4, 3, 3, '#ff3b4f'); P.ret(x + 1, Y - 4, 3, 3, '#ff3b4f'); P.lin(x - 7, Y + 4, x + 4, Y + 4, '#ff3b4f'); } });
    if (hash(q, 9) > (f ? .55 : .82)) for (let k = 0; k < 4; k++) P.empurra(hash(q, k) * 110, 3 + hash(k, q) * 8, (hash(q, k, 3) - .5) * 22);
  },
  // ---------------------------------------------------------------- A MÁSCARA: um boneco de fios que sorri por você
  mascara(P, t, e) {
    const f = e.f, s = sen(t * 1.9), b = Math.abs(sen(t * 1.9)) * 3, cx = 110 + s * 7, cab = s * .09;
    // cortinas
    for (const L of [0, 1]) for (let x = 0; x < 34; x++) { const X = L ? 219 - x : x, on = sen(x * .8 + sen(t + x * .1) * .5), fim = 124 - Math.pow(x / 34, 2.4) * 74; P.lin(X, 0, X, fim, on > .4 ? '#c22b45' : on > -.3 ? '#8d1a34' : '#530d22'); if (x % 3 === 0) P.p(X, fim, '#ffd76a'); }
    for (let x = 0; x < 220; x++) { const y = 7 + Math.abs(sen(x * .115)) * 9; P.lin(x, 0, x, y, sen(x * .8) > .2 ? '#a82040' : '#6d1229'); P.p(x, y, '#ffd76a'); }
    // fios
    const mE = [cx - 52 - s * 6, 78 + sen(t * 2.4) * 12], mD = [cx + 52 - s * 6, 78 + sen(t * 2.4 + 2) * 12]; for (const [x, y] of [[cx - 14, 24], [cx + 14, 24], mE, mD]) P.lin(110 + (x - 110) * .55, 0, x, y, '#d8d2c0');
    // corpo de arlequim
    P.poli([[cx - 19, 66 - b], [cx + 19, 66 - b], [cx + 27, 124], [cx - 27, 124]], '#17131f'); P.sombra(cx - 30, 64, 60, 60, '#d6334f', (x, y) => { const u = (x - cx + (y - 64) * .0) / 11, v = (y + b) / 15; return (Math.floor(u + v) + Math.floor(u - v)) % 2 ? 1 : 0; }); P.sombra(cx - 30, 64, 60, 60, '#17131f', (x) => lim((x - cx + 4) / 40, 0, .6)); for (let i = 0; i < 3; i++) P.eli(cx, 84 + i * 14 - b * .5, 2.6, 2.6, '#ffe07a');
    for (const [m, l] of [[mE, -1], [mD, 1]]) { P.curva([[cx + l * 17, 70 - b], [cx + l * 38, 84], [m[0], m[1]]], '#17131f', 10, 7); P.curva([[cx + l * 17, 70 - b], [cx + l * 38, 84], [m[0], m[1]]], '#d6334f', 3, 2); P.eli(m[0], m[1] + 5, 6, 6, '#f7f2e6'); for (let k = 0; k < 4; k++) P.lin(m[0] - 4 + k * 3, m[1] + 8, m[0] - 5 + k * 3.4 + l * sen(t * 5 + k), m[1] + 15, '#f7f2e6', 2); }
    for (let i = -4; i <= 4; i++) P.eli(cx + i * 6, 66 - b + Math.abs(i) * .4 + (i & 1) * 2, 5, 4.4, i & 1 ? '#f7f2e6' : '#cfc7b6');
    // chapéu e rosto
    const y0 = 42 - b, r = (x, y) => [cx + x * cos(cab) - y * sen(cab), y0 + x * sen(cab) + y * cos(cab)];
    for (const [l, c] of [[-1, '#d6334f'], [1, '#2f5fc4']]) { P.curva([r(l * 6, -16), r(l * 24, -34), r(l * 40, -22), [r(l * 45, -8)[0], r(l * 45, -8)[1] + sen(t * 3 + l) * 4]], c, 21, 4); P.eli(r(l * 45, -5)[0], r(l * 45, -5)[1] + sen(t * 3 + l) * 4, 3.6, 3.6, '#ffe07a'); } P.curva([r(0, -16), r(0, -32), r(5, -40)], '#ffe07a', 15, 4);
    P.eli(cx, y0, 23, 26, '#17131f'); P.eli(cx, y0, 21, 24, '#f7f2e6'); P.sombra(cx - 22, y0 - 25, 46, 52, '#c9bda6', (x, y) => lim((x - cx - 4) / 22 + (y - y0) / 60, 0, .6));
    if (f) { // a máscara rachou: por baixo, alguém chora
      P.poli([[cx + 2, y0 - 26], [cx - 2, y0 - 12], [cx + 5, y0 - 4], [cx, y0 + 6], [cx + 6, y0 + 14], [cx + 3, y0 + 26], [cx + 24, y0 + 20], [cx + 24, y0 - 20]], '#0b0912'); P.eli(cx + 11, y0 - 3, 4.4, 5.5, '#ffffff'); const [dx, dy] = olhar(e, cx + 11, y0, 2); P.eli(cx + 11 + dx, y0 - 2 + dy, 1.7, 1.7, '#0b0912'); for (let k = 0; k < 4; k++) { const q = (t * 26 + k * 9) % 34; P.eli(cx + 11 + sen(k) * 2, y0 + 3 + q, 1.6, 2.6, '#8fd3ff'); } P.lin(cx + 7, y0 + 15, cx + 11, y0 + 12, '#ffffff'); P.lin(cx + 11, y0 + 12, cx + 16, y0 + 15, '#ffffff');
      for (let k = 0; k < 6; k++) P.poli([[cx + 34 + k * 7, y0 - 14 + k * 8 + sen(t * 2 + k) * 5], [cx + 40 + k * 7, y0 - 12 + k * 8 + sen(t * 2 + k) * 5], [cx + 35 + k * 7, y0 - 7 + k * 8 + sen(t * 2 + k) * 5]], '#f7f2e6'); }
    const olho = l => { P.poli([[cx + l * 4, y0 - 1], [cx + l * 10, y0 - 10], [cx + l * 17, y0 - 1], [cx + l * 10, y0 - 4]], '#17131f'); P.lin(cx + l * 10, y0 + 2, cx + l * 10, y0 + 9, '#d6334f', 2); P.eli(cx + l * 14, y0 + 8, 3.4, 2.6, '#ff9db0'); }; olho(-1); if (!f) olho(1);
    const ab = e.fala ? 3 + Math.abs(sen(t * 15)) * 5 : 3.5; for (let x = -13; x <= (f ? 0 : 13); x++) { const y = y0 + 10 + (1 - (x / 13) ** 2) * 6; P.lin(cx + x, y - 1, cx + x, y + ab * Math.sqrt(1 - (x / 14) ** 2), '#17131f'); if (Math.abs(x) < 12 && x % 4) P.p(cx + x, y, '#ffffff'); }
    [[52, 34, 0], [168, 34, 1], [36, 74, 1], [184, 74, 0]].forEach(([x, y, k], i) => { const Y = y + sen(t * 1.6 + i * 1.7) * 6; P.eli(x, Y, 9, 10.5, '#17131f'); P.eli(x, Y, 8, 9.5, k ? '#9fa4b8' : '#f7f2e6'); P.eli(x - 3.4, Y - 2, 1.6, 2, '#17131f'); P.eli(x + 3.4, Y - 2, 1.6, 2, '#17131f'); const c = k ? -1 : 1; P.lin(x - 4, Y + 4, x, Y + 4 + 2 * c, '#17131f'); P.lin(x, Y + 4 + 2 * c, x + 4, Y + 4, '#17131f'); });
  },
  // ---------------------------------------------------------------- O ESPELHO: o reflexo que só mostra o pior
  espelho(P, t, e) {
    const f = e.f, b = sen(t * 1.4) * 1.5, cx = 110, cy = 62 + b, rx = 44, ry = 54;
    for (let i = 0; i < 40; i++) { const a = i / 40 * PI2, d = i % 5 === 0 ? 6 : i % 2 ? 2 : 0; P.eli(cx + cos(a) * (rx + 7 + d * .4), cy + sen(a) * (ry + 5 + d * .3), 4 + d * .6, 4 + d * .6, i % 5 ? '#a8792c' : '#f0cf6a'); }
    P.eli(cx, cy, rx + 7, ry + 5, '#6e4a18'); P.eli(cx, cy, rx + 5, ry + 3, '#e0b24a'); P.eli(cx, cy, rx + 1, ry - 1, '#3b2508');
    P.eli(cx, cy, rx - 1, ry - 3, '#142338'); P.sombra(cx - rx, cy - ry, rx * 2, ry * 2, '#2b4a6e', (x, y) => ((x - cx) / (rx - 1)) ** 2 + ((y - cy) / (ry - 3)) ** 2 < 1 ? .5 - (y - cy) / 120 : 0);
    // o Yuta do outro lado
    const dn = (x, y) => ((x - cx) / (rx - 2)) ** 2 + ((y - cy) / (ry - 4)) ** 2 < 1, X = cx + sen(t * .9) * 3, Y = cy + 2, pele = f ? '#9fb0c4' : '#b9a59a', cab = '#1a1226';
    const tmp = MONSTRO._t || (MONSTRO._t = new Pintura(MW, MH)); tmp.limpa(); tmp.poli([[X - 34, Y + 56], [X - 26, Y + 30], [X, Y + 22], [X + 26, Y + 30], [X + 34, Y + 56]], '#2c2947'); tmp.eli(X, Y + 4, 21, 24, pele); tmp.poli([[X - 25, Y + 6], [X - 27, Y - 16], [X - 14, Y - 32], [X + 6, Y - 35], [X + 24, Y - 22], [X + 26, Y + 5], [X + 18, Y - 8], [X + 9, Y - 2], [X + 2, Y - 11], [X - 7, Y - 2], [X - 15, Y - 9]], cab);
    for (const l of [-1, 1]) { tmp.eli(X + l * 9, Y + 4, 5.6, 6.6, '#05030a'); const [dx, dy] = olhar(e, X, Y, 2.4); tmp.eli(X + l * 9 + dx, Y + 4 + dy, 1.7, 1.7, f ? '#ff3048' : '#ffffff'); for (let k = 0; k < (f ? 12 : 6); k++) tmp.p(X + l * 9 + sen(k) * .8, Y + 11 + k, '#05030a'); }
    const lg = f ? 15 : 11, ab = e.fala ? 2 + Math.abs(sen(t * 14)) * 5 : f ? 4 + sen(t * 3) : 1.6; for (let x = -lg; x <= lg; x++) { const y = Y + 17 - (x / lg) ** 2 * 5; tmp.lin(X + x, y - ab * .4, X + x, y + ab * Math.sqrt(1 - (x / (lg + 1)) ** 2), '#05030a'); if (x % 3) tmp.p(X + x, y, '#f0f0ff'); }
    for (let y = Math.max(0, cy - ry | 0); y < Math.min(MH, cy + ry); y++) for (let x = cx - rx | 0; x < cx + rx; x++) { const c = tmp.b[y * MW + x]; if (c && dn(x, y)) P.b[y * MW + x] = c; }
    P.sombra(cx - rx, cy - ry, rx * 2, ry * 2, '#bfe6ff', (x, y) => dn(x, y) ? ((x + y + t * 14) % 74 < 9 ? .4 : (x + y + t * 14) % 74 < 13 ? .15 : 0) : 0);
    // rachaduras
    const rac = 2 + Math.round((e.v ?? 0) * 7) + f * 3; for (let i = 0; i < rac; i++) { let a = hash(i, 5) * PI2, x = cx + (hash(i, 6) - .5) * 22, y = cy + (hash(i, 7) - .5) * 24; for (let k = 0; k < 6; k++) { a += (hash(i, k) - .5) * 1.4; const nx = x + cos(a) * 9, ny = y + sen(a) * 9; if (!dn(nx, ny)) break; P.lin(x, y, nx, ny, '#f2fbff'); if (k % 2) P.p((x + nx) / 2 + 1, (y + ny) / 2, '#05030a'); x = nx; y = ny; } }
    // braços que saem do vidro
    for (const l of [-1, 1]) { const m = [cx + l * (74 + sen(t * 1.3 + l) * 6), 92 + cos(t * 1.7 + l) * 7]; P.curva([[cx + l * 26, cy + 26], [cx + l * 54, cy + 8], [cx + l * 72, cy + 6], m], '#1c2c48', 9, 5); P.curva([[cx + l * 26, cy + 26], [cx + l * 54, cy + 8], [cx + l * 72, cy + 6], m], '#7fb7e8', 2, 1); for (let k = 0; k < 5; k++) P.curva([m, [m[0] + (k - 2) * 4, m[1] + 8], [m[0] + (k - 2) * 5 + sen(t * 3 + k) * 2, m[1] + 18]], '#cfeaff', 2.4, 1); }
    for (let i = 0; i < 9; i++) { const a = t * .35 + i * .698, x = cx + cos(a) * (86 + hash(i) * 14), y = cy + sen(a * 1.3) * 46, r = 3 + hash(i, 2) * 4; P.poli([[x, y - r], [x + r * .7, y], [x + r * .2, y + r * 1.3], [x - r * .6, y + r * .3]], i % 2 ? '#7fb7e8' : '#dff4ff'); }
  },
  // ---------------------------------------------------------------- O SILÊNCIO: alto, sem rosto, com uma porta no peito
  silencio(P, t, e) {
    const f = e.f, b = sen(t * .9) * 1.6, cx = 110 + sen(t * .5) * 3, c0 = '#0e1626', c1 = '#1d2c47', pl = '#d5dbe6';
    // prédios com janelas longe, todas acesas menos a dele
    for (let i = 0; i < 14; i++) { const x = i * 16, h = 26 + hash(i, 3) * 34; if (Math.abs(x + 8 - 110) < 34) continue; P.ret(x, 124 - h, 15, h, '#0a0f1c'); for (let y = 124 - h + 4; y < 122; y += 7) for (let k = 0; k < 3; k++) if (hash(i, y, k) > .5) P.ret(x + 2 + k * 4, y, 2, 3, hash(i, y + k, t * .3 | 0) > .06 ? '#ffd98a' : '#3b3420'); }
    // casaco comprido
    P.poli([[cx - 20, 46 + b], [cx + 20, 46 + b], [cx + 38, 124], [cx - 38, 124]], c0); P.sombra(cx - 40, 44, 80, 80, c1, (x, y) => (x + (y >> 2)) % 9 < 2 ? .8 : .18); P.poli([[cx - 20, 46 + b], [cx, 58 + b], [cx - 30, 64 + b]], c1); P.poli([[cx + 20, 46 + b], [cx, 58 + b], [cx + 30, 64 + b]], c1);
    // porta no peito
    const ab = f ? 11 + sen(t * 2) * 2 : 4 + sen(t * .8) * 2; P.ret(cx - 15, 63 + b, 30, 50, '#05070d'); P.ret(cx - 13, 65 + b, 26, 48, f ? '#ff4a5c' : '#ffe9a8'); P.sombra(cx - 13, 65 + b, 26, 48, f ? '#7a0f20' : '#c98f3a', (x, y) => lim(Math.abs(x - cx) / 14 + (y - 100) / 40, 0, .8)); if (f) { P.eli(cx + 7, 82 + b, 5, 6, '#05070d'); P.eli(cx + 7, 82 + b, 2, 2, '#ffffff'); }
    P.poli([[cx - 13, 65 + b], [cx + 13 - ab, 67 + b], [cx + 13 - ab, 115 + b], [cx - 13, 113 + b]], '#4a2f1c'); P.poli([[cx - 9, 70 + b], [cx + 9 - ab, 71 + b], [cx + 9 - ab, 86 + b], [cx - 9, 86 + b]], '#2f1c10'); P.poli([[cx - 9, 91 + b], [cx + 9 - ab, 91 + b], [cx + 9 - ab, 107 + b], [cx - 9, 106 + b]], '#2f1c10'); P.eli(cx + 9 - ab, 89 + b, 1.6, 1.6, '#ffe07a');
    // pescoço e cabeça lisa
    const hx = cx + sen(t * .7) * 5, hy = 22 + b; P.curva([[cx, 50 + b], [cx + 1, 40 + b], [hx, hy + 14]], '#aab3c4', 8, 7); P.eli(hx, hy, 14, 19, pl); P.sombra(hx - 15, hy - 20, 32, 42, '#8b97ae', (x, y) => lim((x - hx) / 18 + (y - hy) / 60, 0, .65)); P.eli(hx - 5, hy - 4, 3, 1.6, '#b7c0d0'); P.eli(hx + 5, hy - 4, 3, 1.6, '#a3aec2');
    if (f || e.fala) { P.curva([[hx - 8, hy + 8], [hx, hy + 9 + sen(t * 17) * (e.fala ? 1.5 : .4)], [hx + 8, hy + 8]], '#3a4256', 1.5); for (let k = -3; k <= 3; k++) P.lin(hx + k * 2.4, hy + 5, hx + k * 2.4 + 1, hy + 11, '#3a4256'); }
    P.eli(hx, hy - 15, 17, 3.4, c0); P.ret(hx - 10, hy - 29, 20, 14, c0); P.ret(hx - 10, hy - 19, 20, 2, c1);
    // braços compridos demais
    for (const l of [-1, 1]) { const m = [cx + l * (80 + sen(t * .8 + l * 2) * 8), 100 + cos(t * 1.1 + l) * 8]; const pt = [[cx + l * 20, 50 + b], [cx + l * 48, 42 + b + sen(t + l) * 4], [cx + l * 74, 62], m]; P.curva(pt, c0, 11, 7); P.curva(pt, c1, 3, 2); for (let k = 0; k < 5; k++) P.curva([m, [m[0] + (k - 2) * 4 + l * 3, m[1] + 9], [m[0] + (k - 2) * 5, m[1] + 21 + sen(t * 2 + k) * 2]], pl, 2.8, 1); }
    for (let i = 0; i < 5; i++) { const x = 24 + i * 43, y = 18 + sen(t * 1.1 + i * 1.4) * 7 + (i % 2) * 16; if (Math.abs(x - 110) < 26) continue; P.ret(x - 5, y - 8, 10, 16, '#e8ecf5'); P.ret(x - 4, y - 7, 8, 13, (t * 1.5 + i) % 3 < 1.2 ? '#7ab8ff' : '#16233c'); if ((t * 1.5 + i) % 3 < 1.2) { P.ret(x - 2, y - 4, 4, 1, '#ffffff'); P.ret(x - 2, y - 1, 3, 1, '#ffffff'); } }
    P.contorno('#33456a');
  },
  // ---------------------------------------------------------------- A CULPA: juíza de um tribunal onde o réu é sempre você
  culpa(P, t, e) {
    const f = e.f, b = sen(t * 1.2) * 1.5, cx = 110, or = '#e8b84a', c0 = '#14080e', c1 = f ? '#5e0f1f' : '#371220';
    for (let i = 0; i < 16; i++) { // auréola de dedos que apontam
      const a = i / 16 * PI2 + t * (f ? .5 : .22), r = 50 + sen(t * 2.5 + i) * 4, x = cx + cos(a) * r * 1.25, y = 42 + sen(a) * r * .8, d = [-cos(a), -sen(a)], n = [-d[1], d[0]]; P.curva([[x - d[0] * 11, y - d[1] * 11], [x, y]], i % 2 ? '#c9a27e' : '#a37d60', 7); P.lin(x, y, x + d[0] * 10, y + d[1] * 10, i % 2 ? '#e8c6a2' : '#c9a27e', 3); P.lin(x + n[0] * 3, y + n[1] * 3, x + n[0] * 3 + d[0] * 3, y + n[1] * 3 + d[1] * 3, '#7a5a42', 2);
    }
    P.poli([[cx - 24, 48 + b], [cx + 24, 48 + b], [cx + 62, 124], [cx - 62, 124]], c0); P.sombra(cx - 62, 46, 124, 78, c1, (x, y) => (Math.abs(x - cx) / (1 + (y - 40) * .012) | 0) % 12 < 4 ? .85 : .15); P.poli([[cx - 9, 50 + b], [cx + 9, 50 + b], [cx + 15, 124], [cx - 15, 124]], c1); P.lin(cx - 9, 50, cx - 15, 124, or); P.lin(cx + 9, 50, cx + 15, 124, or);
    for (let i = 0; i < 6; i++) { const x = cx + (i % 2 ? 1 : -1) * (26 + i * 5), y = 74 + i * 9, ab = (t * .9 + i * .5) % 3 > 2.8 ? .6 : 3; P.eli(x, y, 5.5, ab, '#f3ead4'); const [dx, dy] = olhar(e, x, y, 2.2); if (ab > 1) P.eli(x + dx, y + dy * .5, 1.8, 1.8, '#b3122a'); }
    // cabeça: capuz, peruca de cachos e um olho só
    P.eli(cx, 36 + b, 23, 26, c0); P.eli(cx, 38 + b, 16, 20, '#05020a'); for (const l of [-1, 1]) for (let k = 0; k < 6; k++) { P.eli(cx + l * (19 + (k & 1) * 2), 20 + k * 8.4 + b, 6, 4.8, '#e9e2d4'); P.eli(cx + l * (19 + (k & 1) * 2), 20 + k * 8.4 + b, 2.4, 1.8, '#a89c86'); } for (let k = -3; k <= 3; k++) P.eli(cx + k * 6, 13 + Math.abs(k) * 1.6 + b, 5, 4.4, k & 1 ? '#e9e2d4' : '#cfc6b2');
    P.poli([[cx - 12, 36 + b], [cx, 28 + b], [cx + 12, 36 + b], [cx, 44 + b]], f ? '#ff3048' : or); const [dx, dy] = olhar(e, cx, 36, 3); P.eli(cx + dx, 36 + b + dy * .6, 3, 4.4, '#05020a'); if (f) for (const l of [-1, 1]) { P.lin(cx + l * 4, 43 + b, cx + l * 5, 60 + b, '#ff3048', 2); }
    if (e.fala) { const m = 1 + Math.abs(sen(t * 14)) * 3; P.eli(cx, 52 + b, 7, m, '#ff3048'); }
    // balança e martelo
    const inc = sen(t * .9) * 7, hx = cx - 74, hy = 50 + b; P.curva([[cx - 24, 58 + b], [cx - 48, 72 + b], [hx, hy + 14]], c0, 13, 8); P.eli(hx, hy + 12, 5, 6, '#c9a27e'); P.lin(hx, hy - 24, hx, hy + 14, or, 2); P.lin(hx - 21, hy - 20 + inc * .5, hx + 21, hy - 20 - inc * .5, or, 2); P.eli(hx, hy - 25, 2.6, 2.6, or);
    for (const l of [-1, 1]) { const x = hx + l * 21, y = hy - 20 - l * inc * .5; P.lin(x, y, x - 8, y + 19, '#a07a2c'); P.lin(x, y, x + 8, y + 19, '#a07a2c'); P.poli([[x - 10, y + 19], [x + 10, y + 19], [x + 6, y + 24], [x - 6, y + 24]], or); if (l < 0) { P.eli(x, y + 15, 5, 4, '#7a7f92'); P.eli(x - 1, y + 14, 2, 1.4, '#b8bccc'); } else { P.eli(x - 3, y + 13, 3, 3, TR.v); P.eli(x + 3, y + 13, 3, 3, TR.v); P.poli([[x - 6, y + 14], [x + 6, y + 14], [x, y + 21]], TR.v); }; }
    const g = Math.pow(Math.max(0, sen(t * 1.4)), 6), mx = cx + 74, my = 66 + b - 18 + g * 22; P.curva([[cx + 24, 58 + b], [cx + 50, 76 + b], [mx, my + 6]], c0, 13, 8); P.eli(mx, my + 5, 5, 6, '#c9a27e'); P.lin(mx, my + 14, mx + 5, my - 20, '#7a4a24', 4); P.poli([[mx - 11, my - 32], [mx + 18, my - 27], [mx + 16, my - 13], [mx - 13, my - 18]], '#a8672e'); P.lin(mx - 6, my - 31, mx - 8, my - 17, or, 2); P.lin(mx + 13, my - 28, mx + 11, my - 14, or, 2);
    P.contorno(f ? '#ff8a7a' : '#f0d9a8');
  },
  // ---------------------------------------------------------------- A ESCURIDÃO, primeira forma: a sombra que ocupa tudo
  escuridao(P, t, e) {
    const f = e.f, b = sen(t * .8) * 2;
    for (let i = 0; i < 15; i++) { const a = -Math.PI + i / 14 * Math.PI, x = 110 + cos(a) * 34, y = 66 + sen(a) * 30, s = sen(t * 1.4 + i * 1.7) * 11; P.curva([[x, y], [110 + cos(a) * 62 + s * .5, 62 + sen(a) * 46], [110 + cos(a) * 84 + s, 58 + sen(a) * 58 - 4], [110 + cos(a + .13) * 104 + s * 1.5, 52 + sen(a) * 72]], '#000000', 22, 1.5); }
    P.eli(110, 74 + b, 60, 48, '#000000'); P.poli([[56, 74 + b], [164, 74 + b], [206, 124], [14, 124]], '#000000'); P.eli(110, 48 + b, 34, 34, '#000000');
    P.contorno('#ffffff'); // só a borda aparece: ela é um buraco
    P.sombra(0, 0, 220, 124, '#ffffff', (x, y) => 0); for (let i = 0; i < 46; i++) { const k = (hash(i) + t * .1 * (1 + hash(i, 2))) % 1, x = 30 + hash(i, 3) * 160, y = 124 - k * 110; if (P.b[(y | 0) * MW + (x | 0)] === cor('#000000')) P.p(x + sen(t + i) * 3, y, k > .6 ? '#2a2a3a' : '#55556e'); }
    const pis = (t % 5.3) > 5.15; for (const l of [-1, 1]) { const x = 110 + l * 15, y = 46 + b; if (pis) { P.lin(x - 6, y, x + 6, y, '#fff'); continue; } P.eli(x, y, f ? 7 : 6, f ? 5 + sen(t * 11) : 7, '#ffffff'); const [dx, dy] = olhar(e, x, y, 2.6); P.eli(x + dx, y + dy, f ? 1.2 : 2, f ? 1.2 : 2, '#000000'); if (f) P.poli([[x - l * 9, y - 9], [x + l * 9, y - 9], [x - l * 9, y + (l > 0 ? 0 : 0)]], '#000000'); }
    if (f || e.fala) { const ab = e.fala ? 2 + Math.abs(sen(t * 13)) * 7 : 5 + sen(t * 2) * 1.5; for (let x = -20; x <= 20; x++) { const y = 66 + b + (1 - (x / 20) ** 2) * 5, h = ab * Math.sqrt(1 - (x / 21) ** 2), d = Math.abs(((x + 40) % 6) - 3); P.lin(110 + x, y - h * .3 + d * .8, 110 + x, y + h - d * .8, '#ffffff'); } }
    for (const l of [-1, 1]) { // mãos enormes apoiadas na caixa
      const mx = 110 + l * (76 + sen(t * .7) * 4), my = 96 + cos(t * .9 + l) * 3; for (let k = 0; k < 5; k++) { const x = mx + l * (k - 2) * 7, g = 15 + (k === 2 ? 5 : k === 0 || k === 4 ? -3 : 2); P.curva([[mx, my], [x, my + 9], [x + sen(t * 1.8 + k) * 1.5, my + 12 + g]], '#ffffff', 7, 3.5); P.curva([[mx, my], [x, my + 9], [x + sen(t * 1.8 + k) * 1.5, my + 11 + g]], '#000000', 5, 1.5); } P.eli(mx, my, 15, 10, '#ffffff'); P.eli(mx, my, 14, 9, '#000000'); }
  },
  // ---------------------------------------------------------------- segunda forma: ela veste o Yuta
  eu(P, t, e) {
    const f = e.f, b = sen(t * 2.1) * 2, cx = 110, cy = 58 + b;
    for (let i = 0; i < 11; i++) { const l = i / 10 - .5, s = sen(t * 3 + i * 1.3) * 7; P.curva([[cx + l * 20, cy + 6], [cx + l * 90, cy - 8 + Math.abs(l) * 34 + s * .4], [cx + l * 160 + s, cy + 34 + s], [cx + l * 196 + s * 1.6, 124]], i % 2 ? '#1a0a16' : '#2c0f22', 15, 3); }
    P.poli([[cx - 16, cy + 8], [cx + 16, cy + 8], [cx + 21, 124], [cx - 21, 124]], '#100c1a'); P.ret(cx - 1, cy + 14, 2, 60, '#c4122e'); for (const l of [-1, 1]) { P.lin(cx + l * 5, cy + 13, cx + l * 6, cy + 30, '#e8e8f4'); const m = [cx + l * (46 + sen(t * 2 + l) * 5), cy + 24 + cos(t * 2.3 + l) * 9]; P.curva([[cx + l * 15, cy + 13], [cx + l * 33, cy + 28], m], '#100c1a', 10, 8); P.curva([[cx + l * 15, cy + 13], [cx + l * 33, cy + 28], m], '#c4122e', 1.4); P.eli(m[0], m[1], 5, 5, '#9aa0b8'); P.eli(m[0], m[1], 10 + sen(t * 9) * 2, 1, l > 0 ? '#ffffff' : '#8a5cff'); P.eli(m[0], m[1], 1, 10 + sen(t * 9) * 2, l > 0 ? '#ffffff' : '#8a5cff'); }
    P.eli(cx, cy - 8, 20, 21, '#9aa0b8'); P.poli([[cx - 22, cy], [cx - 25, cy - 20], [cx - 13, cy - 34], [cx + 4, cy - 37], [cx + 20, cy - 28], [cx + 25, cy - 14], [cx + 22, cy], [cx + 15, cy - 11], [cx + 8, cy - 4], [cx + 1, cy - 15], [cx - 7, cy - 4], [cx - 14, cy - 12]], '#07050d');
    for (const l of [-1, 1]) { P.eli(cx + l * 8.5, cy - 3, 5, f ? 4 : 5, '#05030a'); P.eli(cx + l * 8.5, cy - 3, 2.6, f ? 1.6 : 2.6, f ? '#ffffff' : '#ffffff'); for (let k = 0; k < 9; k++) if ((k + (t * 9 | 0)) % 4) P.p(cx + l * 9, cy + 2 + k, f ? '#ffffff' : '#05030a'); }
    const ab = e.fala ? 1 + Math.abs(sen(t * 14)) * 4 : f ? 2.4 : .8; for (let x = -8; x <= 8; x++) P.lin(cx + x, cy + 7 - (f ? (x / 8) ** 2 * 3 : 0), cx + x, cy + 7 + ab * Math.sqrt(1 - (x / 9) ** 2) - (f ? (x / 8) ** 2 * 3 : 0), '#05030a');
    for (let k = -3; k <= 3; k++) { const h = 11 - Math.abs(k) * 1.5 + sen(t * 4 + k) * 1.5; P.poli([[cx + k * 6 - 3, cy - 33 + Math.abs(k) * 2], [cx + k * 6 + 3, cy - 33 + Math.abs(k) * 2], [cx + k * 7, cy - 33 - h + Math.abs(k) * 2]], k % 2 ? '#c4122e' : '#f0f0fa'); }
    // pedaços de todos os que já caíram
    const g = (i, r) => { const a = t * .7 + i * PI2 / 6; return [cx + cos(a) * 88, cy + 4 + sen(a) * 36]; }; let q = g(0); P.eli(q[0], q[1], 9, 10, '#f7f2e6'); P.eli(q[0] - 3, q[1] - 2, 1.6, 2.6, '#100c1a'); P.eli(q[0] + 3, q[1] - 2, 1.6, 2.6, '#100c1a'); P.lin(q[0] - 5, q[1] + 3, q[0], q[1] + 6, '#100c1a'); P.lin(q[0], q[1] + 6, q[0] + 5, q[1] + 3, '#100c1a');
    q = g(1); P.poli([[q[0], q[1] - 12], [q[0] + 7, q[1]], [q[0] + 2, q[1] + 12], [q[0] - 6, q[1] + 2]], '#7fb7e8'); P.lin(q[0], q[1] - 9, q[0] + 1, q[1] + 8, '#ffffff'); q = g(2); P.ret(q[0] - 5, q[1] - 9, 10, 18, '#e8ecf5'); P.ret(q[0] - 4, q[1] - 7, 8, 13, '#7ab8ff'); q = g(3); P.lin(q[0], q[1], q[0], q[1] + 13, '#7a4a24', 3); P.ret(q[0] - 9, q[1] - 6, 18, 9, '#a8672e'); q = g(4); P.poli([[q[0] - 9, q[1] + 8], [q[0] + 9, q[1] + 8], [q[0] + 5, q[1] - 5], [q[0] - 5, q[1] - 5]], '#7a7f92'); P.aro(q[0], q[1] - 8, 3, 3, '#b8bccc'); q = g(5); P.eli(q[0], q[1], 9, 7, '#ffffff'); P.eli(q[0], q[1], 3, 3, '#e0152f');
    P.contorno(f ? '#ff5a6e' : '#ffffff');
  },
  // ---------------------------------------------------------------- última forma: o olho no fundo de tudo
  fim(P, t, e) {
    const b = sen(t * 1.1) * 2, cx = 110, cy = 62 + b, k = e.v ?? 0, d = 1 - (e.k || 0);
    for (let i = 0; i < 10; i++) for (const l of [-1, 1]) { const a = -1.25 + i * .29, s = sen(t * 1.6 + i * .7) * 7, r = 78 + (i % 3) * 13, m = [cx + l * cos(a) * r * 1.12, cy + sen(a) * r * .74 + s], M = [cx + l * cos(a) * 58, cy + sen(a) * 50 - 10 + s * .5]; P.curva([[cx + l * cos(a) * 30, cy + sen(a) * 28], M, m], '#ffffff', 7, 4); P.curva([[cx + l * cos(a) * 30, cy + sen(a) * 28], M, m], '#07050d', 5, 2.4); for (let q = -1; q <= 1; q++) P.lin(m[0], m[1], m[0] + l * cos(a + q * .5) * 9, m[1] + sen(a + q * .5) * 8, '#ffffff'); }
    for (let i = 0; i < 40; i++) { const a = i / 40 * PI2 + t * .3, r = 47 + sen(i * 5 + t * 4) * 4; P.lin(cx + cos(a) * 38, cy + sen(a) * 34, cx + cos(a) * r * 1.15, cy + sen(a) * r * .95, i % 4 ? '#4a1c6a' : '#ffffff', 2); }
    P.eli(cx, cy, 44, 40, '#07050d'); P.aro(cx, cy, 44, 40, '#ffffff'); P.aro(cx, cy, 43, 39, '#ffffff');
    P.eli(cx, cy, 39, 31, '#f4f0ff'); P.sombra(cx - 40, cy - 32, 80, 64, '#b9a8d8', (x, y) => lim(Math.hypot((x - cx) / 39, (y - cy) / 31) - .55, 0, 1) * 1.3); for (let i = 0; i < 16; i++) { const a = i * .3927 + .1; P.curva([[cx + cos(a) * 38, cy + sen(a) * 30], [cx + cos(a + .1) * 30, cy + sen(a + .1) * 24], [cx + cos(a - .05) * 23, cy + sen(a - .05) * 18]], '#e0152f', 1); }
    const [dx, dy] = olhar(e, cx, cy, 5); const ix = cx + dx, iy = cy + dy; P.eli(ix, iy, 21, 21, '#3a0f4e'); for (let i = 0; i < 26; i++) { const a = i / 26 * PI2 + t * .2; P.lin(ix + cos(a) * 12, iy + sen(a) * 12, ix + cos(a) * 20, iy + sen(a) * 20, i % 2 ? '#ffffff' : '#a77bff'); } P.eli(ix, iy, 13, 13, '#000000');
    // bem no fundo do olho tem uma criança chorando
    P.eli(ix, iy + 6, 5, 5, k > .5 ? '#6d5b8c' : '#2b2140'); P.eli(ix, iy - 1, 3.6, 3.8, k > .5 ? '#c9a58e' : '#3b3050'); P.eli(ix, iy - 3, 4, 2.6, k > .5 ? '#3a2844' : '#241a34'); if (k > .5) { P.p(ix - 1, iy, '#8fd3ff'); P.p(ix + 1, iy + 1, '#8fd3ff'); }
    const pa = (t % 4.6) > 4.3 ? 26 : 5 + e.f * 5; for (let x = -42; x <= 42; x++) { const h = 38 * Math.sqrt(Math.max(0, 1 - (x / 43) ** 2)); P.lin(cx + x, cy - h, cx + x, cy - h + pa * (1 - (x / 46) ** 2), '#07050d'); P.lin(cx + x, cy + h, cx + x, cy + h - pa * .6 * (1 - (x / 46) ** 2), '#07050d'); }
    if (e.f > .5) for (let i = 0; i < 7; i++) { let a = hash(i, 8) * PI2, x = cx, y = cy; for (let q = 0; q < 7; q++) { const nx = x + cos(a) * 9, ny = y + sen(a) * 7; P.lin(x, y, nx, ny, '#ffe45c'); x = nx; y = ny; a += (hash(i, q) - .5) * 1.2; } }
  }
};
// desenha o monstro na tela. k > 0: está virando pó, de cima para baixo
function desMonstro(nome, t, e, x = 320, y = 0, alfa = 1) {
  const P = _mp.limpa(); MONSTRO[nome](P, t, e); P.traca(quadroT(5), 2.6); if (e.dor > 0 && (e.dor * 14 | 0) % 2 === 0) P.tinge('#ffffff');
  if (e.k > 0) { const lh = e.k * (MH + 30), c = P.b; for (let j = 0; j < MH; j++) { const q = lim((lh - j) / 26, 0, 1); if (q <= 0) continue; for (let i = 0; i < MW; i++) { const h = hash(i, j); if (c[j * MW + i] && h < q) { c[j * MW + i] = 0; if (h > q - .05 && Math.random() < .1) FX.po({ x: x - MW + i * 2, y: y + j * 2, vx: (Math.random() - .5) * 40, vy: -30 - Math.random() * 60, c: Math.random() < .5 ? '#ffffff' : '#ffe45c', s: 2, v: 1.1 }); } } } }
  const tr = e.dor > 0 ? sen(e.dor * 70) * 7 * e.dor : 0; P.para(ctx, x - MW + tr, y, 2, alfa);
}

// ---------- fundos das lutas (160 x 120, quatro vezes maiores) ----------
const _fp = new Pintura(320, 240);
// quase tudo é vazio: poucas linhas que respiram atrás do chefe
const FUNDO = {
  peso(P, t, f) { for (let i = 0; i < 9; i++) { const x = i * 40, y = 12 + hash(i) * 20 + sen(t * .5 + i) * 4; P.risco([[x, 0], [x + 6, y], [x + 16, y + 16 + f * 14], [x + 28, y + 2], [x + 40, 0]], TR.a, 1, 1); } for (let i = 0; i < 4; i++) { const k = (t * .09 + i * .25) % 1, x = 30 + i * 80 + sen(t + i) * 6, y = 130 - k * 120, s = 4 + i % 2 * 2; P.lin(x, y, x + s, y, TR.b); P.lin(x + s, y, x, y + s, TR.b); P.lin(x, y + s, x + s, y + s, TR.b); } },
  ruido(P, t, f) { const q = t * 9 | 0; for (let i = 0; i < 26 + f * 26; i++) { const x = hash(i, q) * 320, y = hash(i, q, 2) * 230; P.ret(x, y, 4 + hash(i, q, 3) * 16, 1, i % 7 ? TR.a : TR.b); } const y = t * 40 % 260 - 10; P.risco([[0, y], [320, y + 3]], TR.a); },
  mascara(P, t, f) { for (const [x, s] of [[70, 1], [250, -1]]) { const a = sen(t * .5 * s) * (24 + f * 30), X = 160 + a; P.poli([[x - 4, 0], [x + 5, 0], [X + 40, 240], [X - 34, 240]], TR.a); } for (let i = 0; i < 7; i++) { const x = 20 + i * 47, b = sen(t * .7 + i * 5) > -.4; if (b) { P.ret(x, 214 + i % 3 * 7, 3, 2, TR.w); P.ret(x + 8, 213 + i % 3 * 7, 3, 3, TR.w); } } },
  espelho(P, t, f) { for (let i = 0; i < 15; i++) { const x = hash(i) * 330, y = (hash(i, 2) * 260 + t * (3 + hash(i, 3) * 7)) % 260 - 10, r = 5 + hash(i, 4) * 13, a = t * .12 * (i % 2 ? 1 : -1) + i; P.forma([0, 1, 2].map(k => [x + cos(a + k * 2.1) * r, y + sen(a + k * 2.1) * r * (k ? 1 : 1.6)]), null, i % 4 ? TR.a : TR.b, 1, 0); } },
  silencio(P, t, f) { for (let i = 0; i < 46; i++) { const x = hash(i) * 340 - 8, y = (hash(i, 2) * 260 + t * (110 + f * 90)) % 260 - 10; P.lin(x, y, x - 1, y + 5 + hash(i, 3) * 5, i % 8 ? TR.a : TR.b); } luaT(P, 34, 30, 9); },
  culpa(P, t, f) { for (let i = 0; i < 4; i++) { const x = 14 + i * 84; P.forma([[x, 200], [x + 1, 50], [x + 12, 30], [x + 26, 29], [x + 38, 52], [x + 37, 200]], null, f ? TR.b : TR.a); P.lin(x + 19, 30, x + 18, 200, TR.a); } },
  escuridao(P, t, f) { for (let i = 0; i < 12; i++) { const l = i % 2, y = 20 + i * 19, c = 14 + sen(t * .8 + i) * 9 + f * 22, X = l ? 320 : 0, d = l ? -1 : 1; P.risco([[X, y], [X + d * c, y + 2]], TR.a, 2, 1); for (let k = -1; k <= 1; k++) P.lin(X + d * c, y + 2, X + d * (c + 8), y + 2 + k * 4, TR.a); } },
  eu(P, t, f) { for (let i = 0; i < 9; i++) { const k = (t * 26 + i * 44) % 400 - 40; P.risco([[k + 40, 0], [k + 10, 110], [k - 40, 240]], i % 3 ? TR.a : TR.b, 1, 2); } },
  fim(P, t, f) { for (let i = 0; i < 5; i++) { const r = (t * 14 + i * 40) % 200, p = []; for (let k = 0; k < 14; k++) { const a = k / 14 * PI2, R1 = r * (1 + (hash(k, i) - .5) * .3); p.push([160 + cos(a) * R1 * 1.2, 74 + sen(a) * R1]); } P.forma(p, null, i % 2 ? TR.a : TR.b, 1, 0); } for (let i = 0; i < 26 * f; i++) P.p(hash(i) * 320, (hash(i, 2) * 240 - t * 12 + 9999) % 240, TR.v); }
};
let _fq = 0; function desFundo(nome, t, f) { if (++_fq % 5 === 0 || _fp.n !== nome) { semearD(Math.floor(t * 3) % 3 + 5); _fp.limpa(TR.k); FUNDO[nome](_fp, t, f); _fp.sobe(); _fp.n = nome; } ctx.drawImage(_fp.cv, 0, 0, W, H); }
