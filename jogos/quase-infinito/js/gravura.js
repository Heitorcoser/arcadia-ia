/* Quase Infinito — a prensa.
   Cada figura é um texto curto cortado como xilogravura: uma chapa de tinta preta e uma de cor,
   impressas um pouquinho fora do lugar. Coordenadas numa caixa de 100 x 100.
   i/I tinta reta/curva · b/B corte reto/curvo · s/S cor reta/curva
   l/L linha de tinta · k/K linha cortada (o primeiro número é a grossura)
   j/J contorno com miolo colorido (número = tamanho do miolo em %)
   o tinta, c corte, d cor (elipse: x,y rx,ry) · C troca a cor · u usa outra figura: nome x,y escala */
(function (R) {
const QI = R.QI = R.QI || {};
const CORES = QI.CORES = { r: '#d63a26', y: '#f0b21f', g: '#4f8f3a', b: '#2f79b5', w: '#fff6dc', o: '#e8792b', p: '#e5849b', n: '#9a5b33', c: '#86c5d8', v: '#7d5aa6', a: '#8f9aa0', t: '#dd9f62', q: '#5d5650', k: '#15110e', l: '#a9cf4a' };
const TINTA = '#17120f';
/* sorteio com semente: a mesma figura sai sempre com os mesmos tortos */
const sorte = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return () => { h += 0x6D2B79F5; let t = Math.imul(h ^ h >>> 15, 1 | h); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
QI.sorte = sorte;
const cache = {};
const parse = s => cache[s] || (cache[s] = s.split(';').map(c => { c = c.trim(); const op = c[0], r = c.slice(1).trim().split(/\s+/); if (op === 'C') return [op, r[0]]; if (op === 'u') return [op, r[0], r[1].split(',').map(Number), +r[2] || 1, r[3] === 'x', r[4]]; let w = 0; if ('lLkKjJ'.includes(op)) w = +r.shift(); return [op, w, r.map(p => p.split(',').map(Number))]; }).filter(c => c[0]));
const curva = (p, fecha) => { const o = [], n = p.length; if (n < 3) return p; const g = i => fecha ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]; for (let i = 0; i < (fecha ? n : n - 1); i++) { const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), L = Math.hypot(c[0] - b[0], c[1] - b[1]), q = Math.max(2, Math.min(9, L / 4 | 0)); for (let j = 0; j < q; j++) { const t = j / q, t2 = t * t, t3 = t2 * t; o.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3))); } } if (!fecha) o.push(p[n - 1]); return o; };
/* o formão nunca corta reto: quebra em pedaços e entorta */
const torto = (p, fecha, rnd, j) => { const o = [], n = p.length; for (let i = 0; i < (fecha ? n : n - 1); i++) { const a = p[i], b = p[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), q = Math.max(1, Math.round(L / 9)); for (let k = 0; k < q; k++) o.push([a[0] + (b[0] - a[0]) * k / q + (rnd() - .5) * j, a[1] + (b[1] - a[1]) * k / q + (rnd() - .5) * j]); } if (!fecha) o.push(p[n - 1]); return o; };
const elipse = (c, r) => { const o = [], n = Math.max(8, Math.min(22, (r[0] + r[1]) / 2 + 5 | 0)); for (let i = 0; i < n; i++) o.push([c[0] + Math.cos(i / n * 6.2832) * r[0], c[1] + Math.sin(i / n * 6.2832) * r[1]]); return o; };
const enche = (g, p) => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fill(); };
/* linha de goiva: mais grossa no meio, afinando nas pontas */
const goiva = (g, p, w, rnd, fina) => { const n = p.length; if (n < 2) return; const e = [], d = []; for (let i = 0; i < n; i++) { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, t = i / (n - 1), h = w / 2 * (fina ? .35 + .65 * Math.sin(Math.PI * Math.min(1, t * .9 + .08)) : 1) * (.88 + rnd() * .24); e.push([p[i][0] + nx * h, p[i][1] + ny * h]); d.unshift([p[i][0] - nx * h, p[i][1] - ny * h]); } enche(g, e.concat(d)); };
/* desenha nas duas chapas (T tinta, K cor) */
const corta = (T, K, src, rnd, cor, corFixa) => {
  for (const c of parse(src)) {
    const op = c[0];
    if (op === 'C') { cor = corFixa || c[1]; continue; }
    if (op === 'u') { const f = QI.FIG[c[1]]; if (!f) { console.warn('sem figura', c[1]); continue; } for (const g of [T, K]) { g.save(); g.translate(c[2][0], c[2][1]); if (c[4]) { g.translate(100 * c[3], 0); g.scale(-c[3], c[3]); } else g.scale(c[3], c[3]); } corta(T, K, f, rnd, cor, c[5] ? CORES[c[5]] : corFixa); T.restore(); K.restore(); continue; }
    if (op === 'j' || op === 'J') { /* contorno grosso com miolo colorido: o número é o tamanho do miolo em % */
      const p0 = op === 'J' ? curva(c[2], true) : c[2]; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const q of p0) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, z = c[1] / 100, zz = f => p0.map(q => [cx + (q[0] - cx) * f, cy + (q[1] - cy) * f]);
      K.fillStyle = corFixa || CORES[cor] || cor; enche(K, torto(zz((1 + z) / 2), true, rnd, 1.5)); T.globalCompositeOperation = 'source-over'; T.fillStyle = TINTA; enche(T, torto(p0, true, rnd, 1.5));
      T.globalCompositeOperation = 'destination-out'; enche(T, torto(zz(z), true, rnd, 1.5)); T.globalCompositeOperation = 'source-over'; continue;
    }
    let p = c[2], fecha = !'lLkK'.includes(op);
    if ('ocd'.includes(op)) p = elipse(p[0], p[1]); else if ('IBSLK'.includes(op)) p = curva(p, fecha);
    p = torto(p, fecha, rnd, 1.5);
    if (op === 's' || op === 'S' || op === 'd') { K.fillStyle = corFixa || CORES[cor] || cor; enche(K, p); continue; }
    const tira = 'bBkKc'.includes(op); T.globalCompositeOperation = tira ? 'destination-out' : 'source-over'; T.fillStyle = TINTA;
    if (fecha) enche(T, p); else goiva(T, p, c[1], rnd, tira || op === 'L');
    T.globalCompositeOperation = 'source-over';
  }
};
QI.corta = corta; QI.TINTA = TINTA; QI.FIG = QI.FIG || {};
QI.fig = o => { for (const k in o) for (const n of k.split(' ')) QI.FIG[n] = o[k]; };
const tela = QI.tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
/* falhas de tinta: pontinhos e riscos onde a madeira não encostou */
const falhas = (T, rnd, n) => { T.globalCompositeOperation = 'destination-out'; for (let i = 0; i < n; i++) { const x = rnd() * 100, y = rnd() * 100, r = .3 + rnd() * .7; if (rnd() < .55) enche(T, [[x - r, y], [x, y - r], [x + r * 1.4, y], [x, y + r]]); else { const a = -.5 + rnd() * .5, L = 2 + rnd() * 5; enche(T, [[x, y], [x + Math.cos(a) * L, y + Math.sin(a) * L], [x + Math.cos(a) * L * .5, y + Math.sin(a) * L * .5 + .8]]); } } T.globalCompositeOperation = 'source-over'; };
QI.falhas = falhas;
/* imprime uma figura simples em px pixels */
QI.imprime = (nome, px) => {
  const M = 12, e = px / (100 + M * 2), T = tela(px, px), K = tela(px, px), t = T.getContext('2d'), k = K.getContext('2d'), rnd = sorte(nome);
  for (const g of [t, k]) { g.scale(e, e); g.translate(M, M); }
  corta(t, k, QI.FIG[nome] || 'o 50,50 30,30', rnd, 'y'); falhas(t, rnd, 16);
  const s = tela(px, px), g = s.getContext('2d'); g.drawImage(K, 1.6 * e, 1.2 * e); g.drawImage(T, 0, 0); return s;
};
})(typeof window !== 'undefined' ? window : globalThis);
/* ---------- invenções: a prensa combina as chapas ----------
   material troca a cor e entalha a textura; os outros modificadores entram como enfeites; moldes emolduram o recheio. */
(function (R) {
const QI = R.QI, M_ = 12, CORES = QI.CORES, TINTA = QI.TINTA;
const CORMAT = { platina: 'w', mercurio: 'a', bronze: 'o', uranio: 'l', neonio: 'p',  fogo: 'r', gelo: 'c', neve: 'w', ouro: 'y', prata: 'w', cobre: 'o', ferro: 'a', aco: 'a', metal: 'a', madeira: 'n', galho: 'n', chocolate: 'n', barro: 'n', lama: 'n', terra: 'n', pedra: 'a', concreto: 'a', cimento: 'a', vidro: 'c', diamante: 'c', cristal: 'p', rubi: 'r', esmeralda: 'g', quartzo: 'w', papel: 'w', algodao: 'w', nuvem: 'w', acucar: 'w', sal: 'w', areia: 'y', queijo: 'y', cera: 'y', palha: 'y', borracha: 'p', plastico: 'g', tijolo: 'r', carvao: 'q', ferrugem: 'o', ambar: 'o', osso: 'w', marmore: 'w', seda: 'p', la: 'p', tecido: 'r', enxofre: 'y', opala: 'c', resina: 'o', petroleo: 'v' };
const corDe = id => { if (CORMAT[id]) return CORMAT[id]; const a = QI.A[id], f = QI.FIG[id] || ''; const m = f.match(/C (\w)/); if (m && !a.z) return m[1]; return 'aobgpvycrnw'[a.i % 11]; };
QI.corDe = corDe;
/* textura entalhada por cima da tinta */
const textura = (T, id, rnd) => {
  const a = QI.A[id]; let tipo = a.z ? (a.fam === 'g' ? 'bolha' : a.fam === 'n' ? 'grao' : 'rebite') : a.cat === 'com' ? 'mordida' : { madeira: 'veio', galho: 'veio', papel: 'pauta', tecido: 'xadrez', la: 'xadrez', seda: 'xadrez', algodao: 'xadrez', tijolo: 'tijolo', concreto: 'grao', cimento: 'grao', pedra: 'grao', areia: 'grao', terra: 'grao', vidro: 'faceta', gelo: 'faceta', diamante: 'faceta', cristal: 'faceta', rubi: 'faceta', esmeralda: 'faceta', quartzo: 'faceta', opala: 'faceta', metal: 'rebite', aco: 'rebite', ferrugem: 'grao', nuvem: 'bolha', espuma: 'bolha', neve: 'bolha' }[id] || ['grao', 'veio', 'faceta', 'xadrez'][a.i % 4];
  const c = (s) => QI.corta(T, T, s, rnd, 'k'); let s = '';
  if (tipo === 'veio') for (let y = 8; y < 96; y += 11) s += `K 1.8 0,${y} 30,${y + 3} 60,${y - 3} 100,${y + 2};`;
  else if (tipo === 'pauta') for (let y = 10; y < 96; y += 9) s += `k 1.3 0,${y} 100,${y};`;
  else if (tipo === 'xadrez') for (let q = -90; q < 100; q += 15) s += `k 1.3 ${q},0 ${q + 100},100;k 1.3 ${q + 100},0 ${q},100;`;
  else if (tipo === 'faceta') for (let q = -80; q < 100; q += 24) s += `k 1.8 ${q},0 ${q + 60},100;k 1.8 ${q + 70},0 ${q + 50},100;`;
  else if (tipo === 'tijolo') for (let y = 6, i = 0; y < 98; y += 13, i++) { s += `k 1.6 0,${y} 100,${y};`; for (let x = i % 2 ? 0 : 11; x < 100; x += 22) s += `k 1.6 ${x},${y} ${x},${y + 13};`; }
  else for (let i = 0; i < (tipo === 'grao' ? 46 : 26); i++) { const x = rnd() * 100 | 0, y = rnd() * 100 | 0, r = tipo === 'grao' ? 1.1 : tipo === 'bolha' ? 2 + rnd() * 2.4 : tipo === 'mordida' ? 1.6 + rnd() * 1.6 : 1.7; s += `c ${x},${y} ${r.toFixed(1)},${r.toFixed(1)};`; }
  c(s);
};
/* enfeites de cada modificador. a: atrás, f: na frente */
const FR = {
  fogo: { a: 'C r;S 2,70 6,34 18,48 22,8 38,26 50,-8 62,26 78,8 84,48 94,34 98,70 84,96 16,96;C y;S 20,78 28,44 50,20 72,44 80,78', f: 'C r;I 0,99 4,76 12,88 18,70 26,90 34,99;I 100,99 96,76 88,88 82,70 74,90 66,99' },
  calor: { f: 'L 4 14,10 8,0 18,-8;L 4 50,4 44,-6 54,-12;L 4 86,10 80,0 90,-8' },
  frio: { a: 'C c;d 50,54 50,46', f: 'C w;s 0,82 100,82 94,99 80,86 70,102 58,86 46,104 34,86 22,100 10,86;l 4 0,82 100,82;i 4,82 16,82 10,98;i 28,82 40,82 34,102;i 54,82 66,82 60,98;i 78,82 92,82 86,104;b 8,84 13,84 10,92;b 31,84 37,84 34,95;b 57,84 63,84 60,92;b 82,84 89,84 86,97' },
  zumbi: { f: 'C l;d 22,26 9,9;l 3.5 10,16 34,30;l 3 14,26 18,16;l 3 21,30 25,20;l 3 28,34 32,24;I 66,96 72,66 78,80 84,62 90,82 98,72 96,99;c 0,0 0,0' },
  robo: { f: 'C a;l 4 50,6 50,-6;C r;d 50,-8 5,5;o 50,-8 6,6;c 50,-8 3,3;c 14,18 3.5,3.5;o 14,18 5,5;c 14,18 2,2;o 86,18 5,5;c 86,18 2,2;o 14,86 5,5;c 14,86 2,2;o 86,86 5,5;c 86,86 2,2' }, mecanico: { f: 'u engrenagem 64,62 .4;u engrenagem 50,80 .24' },
  vampiro: { f: 'C r;I 0,99 6,62 24,84 22,99;I 100,99 94,62 76,84 78,99;C w;i 38,82 46,82 42,98;i 54,82 62,82 58,98' }, et: { f: 'C l;L 4 34,8 28,-6;L 4 66,8 72,-6;d 27,-8 5,5;o 27,-8 6,6;c 27,-8 3.5,3.5;d 73,-8 5,5;o 73,-8 6,6;c 73,-8 3.5,3.5' }, mumia: { f: 'C w;b 0,22 100,14 100,24 0,32;s 0,22 100,14 100,24 0,32;l 2.5 0,21 100,13;l 2.5 0,33 100,25;b 0,56 100,62 100,72 0,66;s 0,56 100,62 100,72 0,66;l 2.5 0,55 100,61;l 2.5 0,67 100,73;L 4 98,64 108,74 102,84' },
  magia: { f: 'C y;u estrela 72,-8 .3;u estrela -6,62 .24;u estrela 2,0 .18' }, encantado: { f: 'u varinha 54,-8 .46;C p;o 8,20 3,3;o 16,8 2,2;o 4,70 3,3' }, monstro: { f: 'C w;s 16,74 84,74 80,94 20,94;I 12,72 88,72 84,98 16,98;b 18,76 28,76 23,88;b 32,76 42,76 37,88;b 46,76 56,76 51,88;b 60,76 70,76 65,88;b 74,76 83,76 78,88;b 25,95 33,95 29,86;b 40,95 48,95 44,86;b 55,95 63,95 59,86;b 69,95 77,95 73,86' }, heroico: { a: 'C r;S 20,20 80,20 104,96 74,88 50,100 26,88 -4,96;I 16,18 84,18 110,100 74,92 50,104 26,92 -10,100;B 22,24 78,24 100,92 74,84 50,96 26,84 0,92' },
  bebe: { f: 'C b;J 60 34,80 66,80 66,94 34,94;o 50,88 7,7;c 50,88 4,4;C y;L 4 50,2 46,-8 58,-10' }, vivo: { f: 'C w;d 34,42 9,10;o 34,42 11,12;c 34,42 7,8;d 66,42 9,10;o 66,42 11,12;c 66,42 7,8;o 35,43 3,4;o 65,43 3,4;L 4 38,64 50,70 62,64' },
  tempo: { f: 'L 2.5 0,0 24,10 10,28;L 2.5 0,14 16,18;L 2.5 14,0 12,20;c 72,30 2,2;c 60,70 2,2;c 34,62 2,2;K 2 60,12 66,30 58,44 68,60;K 2 30,50 24,66 32,84;u ampulheta 76,68 .3' }, prehist: { f: 'u osso 66,66 .4;u osso -6,-4 .3 x' }, futuro: { f: 'C b;L 4 -4,70 50,90 104,70;L 3 -4,82 50,102 104,82;C y;o 90,8 4,4;l 3 90,-6 90,22;l 3 76,8 104,8' }, vovo: { f: 'u croche 66,64 .4;u la -6,68 .36' }, medieval: { f: 'u escudo 66,62 .4' },
  mini: { f: 'u lupa 50,46 .62' }, atomico: { f: 'u ciencia 60,-10 .44' },
  raio: { f: 'u raio 68,-10 .44;u raio -10,56 .34' }, radiacao: { f: 'u radiacao 66,64 .38;C l;L 3 0,8 10,16;L 3 -4,30 8,32' }, ima: { f: 'u ima 66,-10 .4' }, laser: { f: 'C r;s 50,34 110,10 110,18 50,42;l 3 50,33 110,9;l 3 50,43 110,19;s 50,44 -10,24 -10,32 50,50' }, explosivo: { f: 'L 4 74,10 84,-4 96,-2;C r;u explosao 86,-16 .24;u bomba -8,66 .34' }, luz: { a: 'C w;S 50,-14 62,6 90,-2 84,24 112,36 90,54 106,82 78,82 68,108 50,90 32,108 22,82 -6,82 10,54 -12,36 16,24 10,-2 38,6', f: 'l 3 -6,10 4,16;l 3 106,10 96,16;l 3 -8,90 4,84;l 3 108,90 96,84' }, sombra: { a: 'I 60,20 100,60 112,102 40,102', f: 'I 0,100 20,92 80,92 112,102' }, digital: { f: 'b 6,10 14,10 14,18 6,18;b 80,24 88,24 88,32 80,32;b 24,70 32,70 32,78 24,78;b 60,8 68,8 68,16 60,16;C g;i 90,60 98,60 98,68 90,68;i 98,70 106,70 106,78 98,78;i 86,78 94,78 94,86 86,86;i -6,20 2,20 2,28 -6,28;i -8,36 -2,36 -2,42 -8,42' }, online: { f: 'u internet 66,-8 .4' }, pesado: { f: 'l 6 -4,98 104,98;C a;L 3 8,84 0,94;L 3 92,84 100,94;L 3 -2,86 -8,92' }, espremido: { f: 'C a;i -8,-10 108,-10 108,-2 -8,-2;i -8,100 108,100 108,108 -8,108' }, tremulo: { f: 'L 3 -6,24 -10,36 -4,48 -10,60;L 3 106,24 110,36 104,48 110,60;L 3 2,30 -2,42;L 3 98,30 102,42' }, oco: { f: 'c 50,54 16,16;l 2.5 40,44 60,64;l 2.5 60,44 40,64' },
  barulho: { f: 'L 4 90,10 98,2;L 4 96,26 108,22;L 4 94,42 106,46;L 4 10,10 2,2;L 4 4,26 -8,22;L 4 6,42 -6,46' }, quieto: { f: 'l 4 34,72 66,72;l 3 40,66 40,78;l 3 50,66 50,78;l 3 60,66 60,78' }, amor: { f: 'u coracao 70,-10 .36;u coracao -8,8 .24' }, triste: { f: 'C c;I 18,60 28,76 20,88 10,76;b 18,68 23,77 19,83 14,76;s 18,68 23,77 19,83 14,76;u chuva 62,-16 .4' }, feliz: { f: 'C y;L 4 -4,20 4,10;L 4 104,20 96,10;L 4 20,-6 24,2;L 4 80,-6 76,2;u sol 76,-14 .34' }, raiva: { f: 'C r;I 26,4 20,-8 30,-16 40,-8 36,4;L 4 60,2 66,-6 58,-12;L 4 78,6 86,-2 78,-10;l 6 24,30 44,42;l 6 76,30 56,42' }, medo: { f: 'C b;L 3 -4,18 -10,30 -4,42;L 3 104,18 110,30 104,42;S 88,-6 94,6 88,12 82,6;I 88,-10 96,6 88,14 80,6;c 88,6 3,4' }, sono: { f: 'l 5 74,-8 92,-8 74,10 94,10;l 4 96,14 108,14 96,26 110,26' },
  sabio: { f: 'u oculos 18,24 .64' }, esperto: { f: 'u lampada 66,-16 .4' }, ia: { f: 'u chip 66,64 .38' }, musical: { f: 'u musica 70,-10 .36;u musica -10,4 .24' }, danca: { f: 'L 4 -6,60 -10,76 0,88;L 4 106,60 110,76 100,88;u musica 74,-12 .3' }, poetico: { f: 'u pena 66,-10 .44' }, secreto: { f: 'i 14,34 86,34 86,48 14,48;c 34,41 5,3.5;c 66,41 5,3.5' }, misterio: { f: 'C v;L 7 72,4 80,-8 94,-4 94,8 84,14 84,22;o 84,32 4,4' }, sorte: { f: 'u trevo 66,62 .42' }, rico: { f: 'u moeda 68,66 .34;u moeda 54,78 .24;u moeda 84,54 .2' }, poder: { f: 'u coroa 28,-26 .44' }, justo: { f: 'u justica 64,-10 .42' }, foralei: { f: 'i 12,32 88,32 88,50 58,48 50,42 42,48 12,50;c 34,41 6,4;c 66,41 6,4;o 35,41 2,2;o 65,41 2,2' }, paz: { f: 'u paz 62,-14 .42' }, guerra: { f: 'u espada 62,-6 .5' }, morte: { f: 'u esqueleto 66,62 .38' }, doente: { f: 'C r;c 24,40 3,3;d 24,40 3,3;c 70,30 3,3;d 70,30 3,3;c 60,66 3,3;d 60,66 3,3;c 38,72 3,3;d 38,72 3,3;c 48,28 3,3;d 48,28 3,3;L 4 80,60 96,48;d 98,46 4,4;o 98,46 4.5,4.5;c 98,46 2.5,2.5' }, fome: { f: 'l 4 96,40 96,96;l 3 90,40 90,56;l 3 102,40 102,56;L 3 90,56 96,62 102,56' }, veneno: { f: 'u veneno 66,62 .4' }, piada: { f: 'C r;d 50,56 8,8;o 50,56 10,10;c 50,56 7,7' }, genial: { f: 'u lampada 30,-30 .4' }, sonho: { a: 'C p;S -8,50 4,10 40,-10 80,-6 108,30 104,74 70,100 24,98', f: 'o 4,96 4,3;o -4,104 3,2' }, pesadelo: { a: 'C v;I -8,50 4,10 40,-10 80,-6 108,30 104,74 70,100 24,98;B 2,50 12,18 42,0 78,4 98,32 94,68 68,90 28,88' }, faz: { a: 'C w;S -8,50 4,10 40,-10 80,-6 108,30 104,74 70,100 24,98', f: 'o -4,90 4,3;o -10,100 3,2' }, fama: { f: 'C y;u estrela 34,-26 .32;u estrela 6,-16 .2;u estrela 72,-16 .2' }, arte: { f: 'u arte 64,62 .42' }, ciencia: { f: 'u microscopio 64,60 .42' }, quimico: { f: 'u acido 64,60 .42' }, mate: { f: 'u matematica 64,62 .4' }, saudade: { f: 'u carta 62,64 .4' }, bug: { f: 'b 0,30 60,30 60,34 0,34;b 40,58 100,58 100,63 40,63;C l;i 60,30 104,30 104,34 60,34;i -6,58 40,58 40,63 -6,63;u inseto 74,66 .3' }, tudo: { a: 'C y;d 50,50 54,54' }, paradoxo: { f: 'u paradoxo 64,62 .4' }, gambiarra: { f: 'C a;b 4,52 98,40 98,54 4,66;s 4,52 98,40 98,54 4,66;l 2.5 4,51 98,39;l 2.5 4,67 98,55;l 2 30,50 31,62;l 2 66,46 67,57' }, clima: { f: 'u ventilador 64,60 .42' }, trabalho: { f: 'C r;i 44,70 56,70 60,96 50,104 40,96;b 47,78 53,78 55,94 50,99 45,94;s 47,78 53,78 55,94 50,99 45,94;u trabalho 66,66 .34' }, pressa: { f: 'l 4 -14,26 6,26;l 4 -20,46 2,46;l 4 -14,66 6,66;l 4 -18,86 4,86' }, ferias: { f: 'u oculos 20,20 .6;u praia 62,66 .4' },
  segunda: { f: 'u segunda-feira 66,64 .38' }, sexta: { f: 'u sexta-feira 66,64 .38' }, natal: { f: 'C r;I 22,8 40,-16 66,-22 92,-6 88,4 72,-4 78,10;C w;d 90,2 5,5;o 90,2 6,6;c 90,2 4,4;J 76 16,6 82,6 84,16 14,16' }, carnaval: { f: 'u mascara 14,14 .72' }, junino: { f: 'C y;J 76 6,8 30,2 36,-14 64,-14 70,2 94,8 50,16;C r;j 60 0,84 10,88 6,98;j 60 90,88 100,84 96,98' }, samba: { f: 'u samba 64,62 .4' }, forro: { f: 'u sanfona 60,62 .44' }, futebol: { f: 'u bola 66,66 .36' }, xadrez: { f: 'u xadrez 66,62 .38' }, dia: { f: 'u sol 70,-16 .38' }, noite: { f: 'u lua 72,-14 .36' }, manha: { f: 'u manha 66,-16 .38' }, flor: { f: 'u flor 68,-10 .32;u flor -10,62 .3;u flor 72,70 .26' }, outono: { f: 'u folha 70,-8 .3 - o;u folha -8,64 .28 x r;u folha 74,72 .24 - y' },
  asa: { a: 'u asa 56,-4 .62;u asa -18,-4 .62 x' }, voa: { f: 'L 3 4,100 26,94 44,100;L 3 56,104 76,97 96,103;L 3 -10,50 0,46', a: 'u asa 62,8 .5;u asa -12,8 .5 x' }, rodas: { f: 'u roda 6,76 .28;u roda 66,76 .28' }, chifre: { f: 'u chifre 60,-20 .4 x;u chifre 0,-20 .4' }, dente: { f: 'C w;j 60 40,64 60,64 60,84 40,84;l 3 50,64 50,84' }, cabelo: { f: 'I 14,30 10,4 30,-10 50,-14 72,-10 90,4 86,30 72,12 50,8 28,12;C n;K 3 30,-2 24,14;K 3 70,-2 76,14' }, barba: { f: 'I 20,58 36,68 50,64 64,68 80,58 76,86 50,106 24,86;C w;K 3 38,74 42,94;K 3 62,74 58,94;K 3 50,74 50,98' }, perna: { f: 'C t;L 6 28,86 24,104 12,106;L 6 72,86 76,104 88,106;L 6 50,88 50,106 60,108' }, espinho: { f: 'i 6,30 -8,24 8,40;i 94,30 108,24 92,40;i 4,56 -10,58 6,66;i 96,56 110,58 94,66;i 28,8 22,-8 38,6;i 72,8 78,-8 62,6;i 50,4 50,-12 58,4' }, orelha: { f: 'u orelha 84,20 .36;u orelha -20,20 .36 x' }, invertido: {},
  cor: { a: 'C r;d 26,30 24,24;C y;d 72,28 24,24;C b;d 74,74 24,24;C g;d 28,74 24,24' }, vermelho: {}, pintado: { f: 'C r;S 60,-4 78,6 74,22 58,18;o 82,20 3,3;d 88,28 4,4;C b;S 6,60 20,64 18,80 4,78;u pincel 70,62 .4' },
  molhado: { f: 'C b;I 14,-4 22,10 14,18 6,10;b 14,3 18,10 14,14 10,10;s 14,3 18,10 14,14 10,10;I 88,20 96,34 88,42 80,34;b 88,27 92,34 88,38 84,34;s 88,27 92,34 88,38 84,34;L 4 0,98 24,92 50,99 76,92 102,98' }, chuva: { f: 'u nuvem 24,-34 .5;C b;l 3 28,2 24,14;l 3 48,4 44,16;l 3 68,2 64,14;L 4 0,98 24,92 50,99 76,92 102,98' }, lama: { f: 'C n;S -6,100 4,78 24,86 40,74 60,88 80,76 98,84 106,100;I -8,102 4,82 24,90 42,80 60,92 80,82 98,88 108,102;K 3 16,94 40,90;K 3 60,97 84,92' }, terra: { f: 'C n;S -8,104 6,62 30,70 50,60 70,70 94,60 108,104;I -10,106 4,64 28,74 50,64 72,74 96,62 110,106;K 3 10,86 34,82 56,90;K 3 60,80 88,84' }, poeira: { f: 'C n;o -2,80 4,3;o 10,92 5,4;o 26,98 4,3;o 76,96 5,4;o 92,88 4,3;o 102,74 3,3;c 30,30 2,2;c 60,24 2,2;c 70,60 2,2;c 40,66 2,2' }, ferrugem: { f: 'C o;c 26,30 5,4;d 26,30 5,4;c 70,24 4,4;d 70,24 4,4;c 58,66 6,4;d 58,66 6,4;c 34,70 4,4;d 34,70 4,4' }, sabao: { f: 'C c;o 86,4 9,9;c 86,4 6.5,6.5;d 86,4 7,7;o 100,20 5,5;c 100,20 3,3;o 4,2 6,6;c 4,2 4,4;o 0,84 8,8;c 0,84 5.5,5.5' }, nevado: { f: 'C w;S -4,100 10,86 36,90 60,82 90,88 104,100;L 5 -4,96 10,84 36,89 60,80 90,86 104,96;u frio 80,-10 .24;u frio -10,10 .2' }, lixo: { f: 'C l;L 4 10,2 4,-8 14,-16;L 4 50,0 44,-10 54,-18;L 4 90,2 84,-8 94,-16;u mosca 84,14 .24' }, nevoa: { f: 'C a;s -10,62 110,56 110,68 -10,74;s -10,82 100,80 100,90 -10,92;L 5 -10,66 30,58 70,68 110,58;L 5 -10,84 30,78 70,88 110,80' },
  lunar: { f: 'u lua 72,-14 .36' }, solar: { f: 'u sol 70,-16 .38' }, estelar: { f: 'C y;u estrela 72,-10 .3;u estrela -10,-6 .22;u estrela -8,70 .2' }, universal: { f: 'u universo 64,62 .42' }, marte: { f: 'u marte 66,64 .38' }, submarino: { f: 'C b;L 5 -10,-4 12,-10 34,-2 56,-10 78,-2 104,-9;o 88,20 5,5;c 88,20 3,3;o 96,8 3.5,3.5;c 96,8 2,2;u peixe -14,66 .32' }, espacial: { f: 'u planeta 72,-14 .34;o -4,10 2.5,2.5;o 4,-6 2,2;o 104,54 2.5,2.5' }, polar: { f: 'u iceberg 64,62 .4;u frio -10,-8 .22' },
};
const mapa = { vermelho: 'r' };
let prof = 0;
/* corta um nó da árvore nas duas chapas, já numa caixa de 100 */
const cortaNo = QI.cortaNo = (T, K, n, rnd, corFixa) => {
  if (prof > 5) return; prof++;
  const em = (x, y, e, f, giro) => { for (const g of [T, K]) { g.save(); g.translate(x, y); if (giro) { g.translate(50 * e, 50 * e); g.rotate(giro); g.translate(-50 * e, -50 * e); } g.scale(e, e); } f(); T.restore(); K.restore(); };
  const base = (id, cor) => { const a = QI.A[id]; if (a.z) bloco(T, K, a, rnd, cor); else QI.corta(T, K, QI.FIG[id] || 'o 50,50 30,30', rnd, 'y', cor); };
  switch (n.t) {
    case 'a': case 'h': case 'w': {
      const mods = n.m || []; let mat = '', cor = corFixa; for (const m of mods) { if (m[0] === 'm' && m[1] === ':') mat = m.slice(2); if (mapa[m]) cor = CORES[mapa[m]]; }
      if (mat) cor = CORES[corDe(mat)];
      for (const m of mods) { const f = FR[m]; if (f && f.a) QI.corta(T, K, f.a, rnd, 'y'); }
      const inv = mods.includes('invertido'), g = mods.includes('gigante') ? 1.12 : mods.includes('colossal') ? 1.22 : mods.includes('mini') ? .5 : 1;
      const px = T.canvas.width, T2 = QI.tela(px, px), t2 = T2.getContext('2d'); t2.setTransform(T.getTransform());
      const passo = (f) => { for (const q of [t2, K]) { q.save(); if (g !== 1 || inv) { q.translate(50, g > 1 ? 92 : 56); q.scale(g, inv ? -g : g); q.translate(-50, g > 1 ? -92 : inv ? -56 : -56); } } f(); t2.restore(); K.restore(); };
      const Tv = T; T = t2;
      passo(() => {
        if (n.t === 'h') {
          for (const g2 of [t2, K]) { g2.save(); g2.beginPath(); g2.moveTo(-14, -14); g2.lineTo(56, -14); g2.lineTo(44, 14); g2.lineTo(56, 38); g2.lineTo(44, 62); g2.lineTo(56, 86); g2.lineTo(46, 114); g2.lineTo(-14, 114); g2.clip(); } base(n.a, cor); t2.restore(); K.restore();
          for (const g2 of [t2, K]) { g2.save(); g2.beginPath(); g2.moveTo(114, -14); g2.lineTo(58, -14); g2.lineTo(46, 14); g2.lineTo(58, 38); g2.lineTo(46, 62); g2.lineTo(58, 86); g2.lineTo(48, 114); g2.lineTo(114, 114); g2.clip(); } base(n.b, cor); t2.restore(); K.restore();
          QI.corta(t2, K, 'l 1.6 57,-10 45,14 57,38 45,62 57,86 47,110', rnd, 'k');
        } else if (n.t === 'w') molde(t2, K, n, rnd, cor, em, base); else base(n.id, cor);
        if (mat) textura(t2, mat, rnd);
      });
      if (mods.includes('nada')) { t2.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 26; i++) QI.corta(t2, t2, `k 2.2 ${i * 8 - 90},-14 ${i * 8 + 40},114`, rnd, 'k'); t2.globalCompositeOperation = 'source-over'; }
      if (mods.includes('fantasma')) { const im = QI.tela(px, px), q = im.getContext('2d'); q.drawImage(T2, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#fff6dc'; q.fillRect(0, 0, px, px); K.save(); K.setTransform(1, 0, 0, 1, 0, 0); K.drawImage(im, 0, 0); K.restore(); t2.save(); t2.setTransform(1, 0, 0, 1, 0, 0); t2.globalCompositeOperation = 'destination-out'; const d = px * .018; const c = QI.tela(px, px), h = c.getContext('2d'); h.drawImage(im, 0, 0); h.globalCompositeOperation = 'destination-in'; for (const [x, y] of [[d, 0], [-d, 0], [0, d], [0, -d]]) h.drawImage(im, x, y); t2.drawImage(c, 0, 0); t2.restore(); QI.corta(t2, K, 'o 38,40 5,7;o 62,40 5,7', rnd, 'w'); }
      T = Tv; T.save(); T.setTransform(1, 0, 0, 1, 0, 0); T.drawImage(T2, 0, 0); T.restore();
      let canto = 0; const CANTOS = [[64, 62], [-10, 62], [64, -12], [-10, -12]];
      const sep = (nome) => { const c = CANTOS[canto++ % 4]; em(c[0], c[1], .42, () => { halo(T, K); QI.corta(T, K, QI.FIG[nome] || '', rnd, 'y'); }); };
      for (const m of mods) {
        if (mat && m === 'm:' + mat) continue; const p = m[1] === ':' ? m[0] : '', id = p ? m.slice(2) : '';
        if (p) sep(id); else if (FR[m] && FR[m].f) { const u = FR[m].f.match(/^u (\S+) \S+ (\.\d+)/); if (u && u[2] >= .34 && !FR[m].f.includes(';')) sep(u[1]); else QI.corta(T, K, FR[m].f, rnd, 'y'); }
        else if (m === 'gigante' || m === 'colossal') { QI.corta(T, K, 'l 4 -10,99 110,99', rnd, 'k'); em(-10, 80, .2, () => QI.corta(T, K, QI.FIG.casa, rnd)); em(86, 82, .18, () => QI.corta(T, K, QI.FIG.pinheiro, rnd)); }
      }
      break;
    }
    case 'e': { const q = n.l.length; em(q > 1 ? 14 : 0, 0, q > 1 ? .8 : .86, () => cortaNo(T, K, n.a, rnd, corFixa)); const P = [[56, 54, .48], [-8, 58, .42], [-6, -6, .38]]; n.l.forEach((x, i) => em(P[i][0], P[i][1], P[i][2], () => { halo(T, K); cortaNo(T, K, x, rnd, corFixa); })); break; }
    case 'n': em(0, 20, .92, () => cortaNo(T, K, n.b, rnd, corFixa)); em(24, -14, .56, () => { halo(T, K); cortaNo(T, K, n.a, rnd, corFixa); }); break;
    case 'd': em(0, 0, 1, () => cortaNo(T, K, n.a, rnd, corFixa)); for (const [x, y] of [[2, 4], [60, 0], [34, 30]]) em(x, y, .36, () => { halo(T, K); cortaNo(T, K, n.b, rnd, corFixa); }); break;
    case 'x': { const L = n.l, P = L.length === 2 ? [[0, 12, .62], [40, 26, .62]] : L.length === 3 ? [[22, -2, .54], [-4, 42, .54], [48, 42, .54]] : [[2, 0, .48], [50, 0, .48], [2, 50, .48], [50, 50, .48]]; L.forEach((id, i) => em(P[i][0], P[i][1], P[i][2], () => { halo(T, K); base(id, corFixa); })); break; }
    case 'l': {
      QI.corta(T, K, 'C y;s -2,-4 102,-6 104,104 -4,104;i -6,-8 106,-10 108,108 -8,108;b 0,-1 100,-3 101,101 -1,101;l 2.5 6,6 94,5 95,95 5,95 6,6;i 6,6 18,6 6,18;i 94,5 82,5 94,17;i 95,95 83,95 95,83;i 5,95 17,95 5,83', rnd, 'y');
      em(17, 15, .66, () => cortaNo(T, K, n.x, rnd, corFixa)); break;
    }
  }
  prof--;
};
const halo = (T) => { T.save(); T.globalCompositeOperation = 'destination-out'; T.beginPath(); T.arc(50, 52, 50, 0, 7); T.fill(); T.restore(); };
/* elementos da tabela: um tipo de metal, como os de gráfica */
const CORFAM = { m: 'a', g: 'c', n: 'l', r: 'y' };
const bloco = (T, K, a, rnd, cor) => {
  QI.corta(T, K, `C ${CORMAT[a.id] || CORFAM[a.fam]};s 6,4 94,4 94,94 6,94;i 4,2 96,2 96,96 4,96;b 11,9 89,9 89,89 11,89`, rnd, 'a', cor);
  T.save(); T.fillStyle = TINTA; T.textAlign = 'center'; T.textBaseline = 'alphabetic'; T.font = `${a.s.length > 1 ? 47 : 58}px QITipo, "Alfa Slab One", Georgia, serif`; T.fillText(a.s, 50, 76, 72); T.textAlign = 'left'; T.font = '17px QITexto, "Zilla Slab", Georgia, serif'; T.fillText(a.z, 16, 28); T.restore();
  if (a.fam === 'r') QI.corta(T, K, 'i 74,18 70,12 82,12 78,18;i 72,20 64,20 69,29 74,23;i 80,20 88,20 83,29 78,23', rnd, 'k');
};
/* moldes com janela própria; os outros usam a figura do molde e o recheio num selo */
const JAN = {
  livro: ['C r;j 90 6,2 90,2 90,98 6,98;l 5 18,2 18,98', 24, 22, .58], cordel: ['C o;L 3 -10,2 50,6 110,0;j 88 10,8 90,8 90,102 10,102;i 24,0 32,0 32,16 24,16;i 68,0 76,0 76,16 68,16;l 3 24,24 76,24', 19, 32, .62], filme: ['i -6,8 106,8 106,92 -6,92;b 0,12 10,12 10,20 0,20;b 18,12 28,12 28,20 18,20;b 36,12 46,12 46,20 36,20;b 54,12 64,12 64,20 54,20;b 72,12 82,12 82,20 72,20;b 90,12 100,12 100,20 90,20;b 0,80 10,80 10,88 0,88;b 18,80 28,80 28,88 18,88;b 36,80 46,80 46,88 36,88;b 54,80 64,80 64,88 54,88;b 72,80 82,80 82,88 72,88;b 90,80 100,80 100,88 90,88;C c;b 6,25 94,25 94,75 6,75;s 6,25 94,25 94,75 6,75', 25, 25, .5],
  pintura: ['C y;j 94 -4,-2 104,-2 104,102 -4,102;C c;j 94 8,10 92,10 92,90 8,90', 20, 20, .6], fotografia: ['C w;j 94 4,-4 96,-4 96,104 4,104;C c;j 95 11,4 89,4 89,76 11,76;l 3 26,90 74,90', 21, 10, .58], desenho: ['C w;j 95 0,0 100,0 100,100 0,100;L 2 8,12 20,10;L 2 86,90 94,86', 14, 14, .72], xilogravura: ['C n;j 92 0,0 100,0 100,100 0,100;K 0 0,0 0,0 0,0', 16, 16, .68], carta: ['C w;j 92 -4,6 104,6 104,96 -4,96;L 4 -2,8 50,58 102,8', 30, 40, .4], jornal: ['C w;j 93 2,-4 98,-4 98,104 2,104;i 10,4 90,4 90,14 10,14;l 3 10,80 90,80;l 3 10,88 90,88;l 3 10,96 66,96', 24, 20, .54], mapa: ['C y;j 94 -4,6 32,-4 66,6 104,-4 104,94 66,104 32,94 -4,104;l 2.5 32,-2 32,94;l 2.5 66,6 66,102;C r;L 3 4,86 20,76 30,82', 24, 22, .54], piada: ['C w;J 92 -4,0 50,-8 104,0 106,64 66,76 34,104 38,76 -4,66', 22, 6, .56], historia: ['C w;J 94 50,8 76,-2 104,4 104,88 76,82 50,92 24,82 -4,88 -4,4 24,-2;l 4 50,8 50,90;l 2.5 6,22 40,18;l 2.5 6,36 40,32;l 2.5 6,50 40,46;l 2.5 6,64 40,60', 52, 20, .46], sonho: ['C p;J 92 -6,34 10,4 36,-4 56,-10 88,0 106,26 100,56 78,72 50,70 26,78 0,60;o 14,88 8,6;c 14,88 5,3.5;o 2,100 5,4;c 2,100 3,2', 22, 6, .56], medo: ['I -8,40 6,4 40,-10 78,-6 106,22 104,60 78,82 44,78 16,84;C v;B 6,40 16,14 42,2 76,6 94,26 92,54 72,70 44,66 20,70;S 6,40 16,14 42,2 76,6 94,26 92,54 72,70 44,66 20,70;o 12,92 7,5;o 0,102 5,4', 23, 8, .54], saudade: ['C b;J 93 -4,0 104,0 104,104 -4,104;C r;u coracao 72,70 .3', 18, 12, .62], jogo: ['C g;j 93 -2,-2 102,-2 102,102 -2,102;u dado 70,70 .34;u dado -8,-8 .26', 18, 14, .62], videogame: ['C c;j 92 2,-6 98,-6 98,64 2,64;u controle 20,54 .6', 24, 2, .52], constelacao: ['C v;s -4,-4 104,-4 104,104 -4,104;i -8,-8 108,-8 108,108 -8,108;c 10,16 2.5,2.5;c 88,10 3,3;c 92,60 2,2;c 6,70 2,2;c 30,96 2.5,2.5;c 74,94 2,2;b 50,14 86,50 50,88 14,50', 23, 24, .54], planeta: ['C b;d 50,50 52,52;o 50,50 56,56;c 50,50 50,50;L 3 6,40 20,32;L 3 80,80 94,70', 16, 14, .68], caixa: ['C n;j 92 4,44 96,44 92,104 8,104;I 4,44 -10,26 34,30 40,44;I 96,44 110,26 66,30 60,44;l 4 50,48 50,70', 22, -12, .56, 1], presente: ['C r;j 92 0,36 100,36 96,104 4,104;C y;b 44,36 56,36 56,104 44,104;s 44,36 56,36 56,104 44,104;J 60 50,38 26,30 24,14 40,18;J 60 50,38 74,30 76,14 60,18', 24, 46, .5], estatua: ['C a;j 84 14,78 86,78 94,104 6,104;i 20,72 80,72 80,80 20,80', 14, -4, .72, 1], fossil: ['C n;J 92 -4,20 30,-4 74,0 106,26 102,78 66,104 22,100 -6,70;K 2 10,30 24,24;K 2 80,84 92,72', 18, 16, .64], mascara: ['C w;L 5 -10,34 12,40;L 5 110,34 88,40', 8, 6, .84], brinquedo: ['', 6, 0, .84], ovo: ['C w;J 90 50,-8 86,38 92,74 50,106 8,74 14,38', 25, 32, .5], semente: ['C n;J 88 50,2 84,38 82,76 50,102 18,76 16,38;C g;L 5 50,2 50,-10;I 50,-6 66,-20 76,-10 62,-2', 27, 32, .46],
};
const SELO = { chuva: 1, tornado: 1, furacao: 1, avalanche: 1, onda: 1 };
const molde = (T, K, n, rnd, cor, em, base) => {
  const id = n.id, j = JAN[id];
  if (j) { if (!j[4]) QI.corta(T, K, j[0], rnd, 'y', cor); em(j[1], j[2], j[3], () => { if (id !== 'estatua' && id !== 'mascara' && id !== 'brinquedo') halo(T, K); cortaNo(T, K, n.x, rnd, id === 'estatua' ? cor || CORES.w : id === 'fossil' ? CORES.n : id === 'xilogravura' ? CORES.n : id === 'desenho' ? CORES.w : id === 'constelacao' ? CORES.w : cor && id !== 'livro' ? undefined : undefined); }); if (j[4]) QI.corta(T, K, j[0], rnd, 'y', cor); if (id === 'brinquedo') QI.corta(T, K, 'C y;u roda 8,74 .3;u roda 62,74 .3;L 4 90,60 104,50;o 106,48 4,4', rnd, 'y'); if (id === 'mascara') { T.save(); T.restore(); QI.corta(T, K, 'c 36,44 6,4;c 64,44 6,4;l 2 0,0 0,0', rnd, 'y'); } return; }
  if (SELO[id]) { const topo = id === 'chuva'; em(topo ? 10 : 0, topo ? -26 : 0, topo ? .8 : 1, () => base(topo ? 'nuvem' : id, cor)); for (const [x, y, e] of topo ? [[-6, 40, .36], [32, 60, .38], [68, 40, .36]] : [[-10, 0, .36], [62, -4, .38], [50, 56, .4]]) em(x, y, e, () => { halo(T, K); cortaNo(T, K, n.x, rnd); }); return; }
  em(-6, -4, .92, () => base(id, cor)); em(46, 42, .6, () => { halo(T, K); cortaNo(T, K, n.x, rnd); });
};
/* imprime qualquer coisa (nó da gramática) num canvas de px por px */
QI.gravura = (n, px) => {
  const e = px / (100 + M_ * 2), T = QI.tela(px, px), K = QI.tela(px, px), t = T.getContext('2d'), k = K.getContext('2d'), rnd = QI.sorte(QI.chave(n));
  const enf = n.t !== 'a' || n.m.length, z = enf ? .86 : 1; for (const g of [t, k]) { g.scale(e, e); g.translate(M_ + (enf ? 7 : 0), M_ + (enf ? 7 : 0)); g.scale(z, z); }
  prof = 0; cortaNo(t, k, n, rnd); QI.falhas(t, rnd, 16);
  const s = QI.tela(px, px), g = s.getContext('2d'); g.drawImage(K, 1.6 * e, 1.2 * e); g.drawImage(T, 0, 0); return s;
};
})(typeof window !== 'undefined' ? window : globalThis);
