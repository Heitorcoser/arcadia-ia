// Escuridão · arte: Yuta, Yakamatsu, as três almas, os retratos, quem mora na cabeça dele e as figurinhas dos ataques.
// Tudo no mesmo traço: silhueta preta, contorno branco torto, roxo só de detalhe. O verde é dela.
'use strict';
const COR = { ...CORACOES, luz: TR.v };
const ALMAS = [
  { id: 'forca', nome: 'FORÇA', c: COR.forca, c2: TR.w, e: TR.a },
  { id: 'det', nome: 'DETERM.', c: COR.det, c2: TR.w, e: TR.a },
  { id: 'esp', nome: 'ESPERANÇA', c: COR.esp, c2: TR.w, e: TR.a }
];
// ---------- as três almas: três cores e três jeitos de bater ----------
const FIG = { alma: [], almaP: [], almaB: [] };
const FORMA_ALMA = [
  ['c.........c', 'cc.......cc', '.ccc...ccc.', '.cccc.cccc.', '.ccccccccc.', '.ckkcccckk.', '.cckccckcc.', '..ccccccc..', '...ccccc...', '....cc.....', '....c......'], // Força: chifres e cara fechada
  ['...........', '..ccc..ccc.', '.ccccccccc.', '.ccccccccc.', '.cckccckcc.', '.cckccckcc.', '..ccccccc..', '..cccccc...', '...cccc....', '....cc.....', '.....c.....'], // Determinação: inteira
  ['.....c.....', '.....c.....', '..cc.c.cc..', '.c..c.c..c.', '.c...c...c.', '.c.......c.', '.c.......c.', '..c.....c..', '...c...c...', '....c.c....', '.....c.....'] // Esperança: vazada, com uma faísca
];
FORMA_ALMA.forEach((f, i) => { FIG.alma[i] = figura('alma' + i, f, { c: ALMAS[i].c, k: TR.k }); FIG.almaB[i] = figura('almaB' + i, f, { c: TR.w, k: TR.k }); FIG.almaP[i] = figura('almaP' + i, f, { c: TR.b, k: TR.k }); });
function desAlma(i, x, y, esc = 2, alfa = 1, apagada) { desFig(apagada === 'b' ? FIG.almaB[i] : apagada ? FIG.almaP[i] : FIG.alma[i], x + (quadroT(3, i) === 1 && esc > 1 ? 1 : 0), y, esc, alfa); }
// laço: o único verde do corpo dele e dela
function lacinho(P, x, y, e = 1) { P.poli([[x, y], [x - 4 * e, y - 3 * e], [x - 4 * e, y + 2 * e]], TR.v); P.poli([[x, y], [x + 4 * e, y - 2 * e], [x + 3 * e, y + 3 * e]], TR.v); P.lin(x, y, x - 1 * e, y + 5 * e, TR.v); P.lin(x, y, x + 2 * e, y + 6 * e, TR.v); }

// ---------- Yuta (32 x 46) ----------
const PAL_YUTA = { limpo: 0 }, PAL_LIMPO = { limpo: 1 };
function pintaYuta(P, dir, q, limpo) {
  const { k, a, b, w, v } = TR, C = limpo ? w : k, cl = limpo ? b : b, lado = dir === 'esq' || dir === 'dir', dy = limpo ? -1 : 0;
  // pernas: um pé de meia, o outro descalço
  if (lado) { const [A, B] = [[12, 15], [7, 20], [15, 11]][q]; P.poli([[12, 36], [18, 36], [A + 5, 45], [A, 45]], k); P.poli([[14, 36], [20, 36], [B + 5, 44], [B, 44]], k); P.ret(A - 1, 43, 6, 2, limpo ? w : w); }
  else { const e = q === 1 ? -3 : 0, d = q === 2 ? -3 : 0; P.poli([[9, 36], [15, 36], [14, 45 + e], [9, 45 + e]], k); P.poli([[17, 36], [23, 36], [23, 45 + d], [18, 45 + d]], k); P.ret(9, 41 + e, 5, 4, w); P.ret(9, 43 + e, 5, 1, b); if (limpo) P.ret(18, 42 + d, 5, 3, w); }
  // corpo caído para a frente
  if (lado) { P.poli([[11, 22], [8, 27 + dy], [9, 38], [21, 38], [24, 30], [21, 22]], C); P.forma([[13, 26], [17, 26], [18, 35], [13, 35]], C, limpo ? k : b, 1, .4); P.ret(13, 33, 5, 2, v); P.lin(12, 35, 10, 38, v); if (!limpo) { P.lin(20, 27, 21, 31, b); P.p(11, 34, b); } }
  else { P.poli([[9, 22], [4, 28], [3, 36], [7, 37], [8, 31], [8, 39], [24, 39], [24, 31], [25, 37], [29, 35], [27, 27], [22, 22]], C); if (dir === 'cima') { P.lin(12, 25, 20, 25, cl); P.lin(9, 29, 9, 33, cl); } else { P.lin(12, 24, 11, 29, cl); P.lin(20, 24, 21, 28, cl); P.lin(11, 34, 21, 33, cl); P.lin(8, 31, 9, 27, limpo ? k : b); P.lin(24, 31, 23, 27, limpo ? k : b); } P.ret(dir === 'cima' ? 3 : 25, 33, 5, 2, v); P.lin(dir === 'cima' ? 2 : 29, 34, dir === 'cima' ? 1 : 31, 39, v); P.p(dir === 'cima' ? 1 : 30, 32, v); }
  // cabeça pesada demais
  const H = limpo ? (lado ? [[4, 17], [4, 9], [8, 4], [15, 2], [23, 4], [27, 10], [26, 18], [21, 23], [11, 24], [6, 21]] : [[5, 16], [5, 9], [9, 4], [16, 2], [23, 4], [27, 9], [27, 16], [23, 22], [16, 25], [9, 22]])
    : lado ? [[4, 17], [5, 11], [1, 10], [6, 7], [6, 2], [12, 5], [16, 0], [19, 4], [26, 2], [25, 8], [31, 10], [26, 14], [28, 20], [21, 23], [12, 25], [6, 22]]
    : [[5, 17], [1, 15], [4, 11], [1, 6], [7, 7], [9, 2], [14, 5], [19, 0], [21, 5], [28, 4], [26, 9], [31, 13], [27, 16], [25, 21], [16, 25], [8, 22]];
  P.poli(H, k); if (dir === 'cima') { for (const [x, y, X, Y] of [[8, 10, 10, 16], [14, 7, 14, 14], [21, 8, 19, 15], [24, 13, 23, 18], [11, 17, 12, 21]]) P.lin(x, y, X, Y, b); return; }
  if (lado) { P.lin(4, 15, 8, 9, w); P.lin(8, 9, 10, 13, w); P.lin(10, 13, 13, 9, w); P.lin(13, 9, 15, 17, w); P.lin(19, 7, 21, 11, b); P.lin(23, 13, 22, 17, b); P.lin(6, 14, 11, 14, w); P.ret(6, 15, 4, 2, w); P.p(7, 15, k); P.p(7, 16, k); if (!limpo) P.lin(7, 19, 10, 19, b); P.lin(6, 21, limpo ? 9 : 8, limpo ? 20 : 21, w); return; }
  P.lin(6, 14, 8, 9, w); P.lin(8, 9, 11, 13, w); P.lin(11, 13, 14, 8, w); P.lin(14, 8, 17, 12, w); P.lin(17, 12, 21, 8, w); P.lin(21, 8, 24, 13, w); P.lin(12, 5, 11, 7, b); P.lin(19, 4, 19, 6, b);
  P.lin(8, 15, 13, 15, w); P.ret(9, 16, 4, limpo ? 3 : 1, w); P.p(12, 16, k); if (limpo) P.p(12, 17, k); P.lin(18, 14, 24, 14, w); P.ret(18, 15, 5, limpo ? 4 : 3, w); P.ret(21, 15, 1, 2, k); if (!limpo) { P.lin(9, 18, 12, 18, b); P.lin(18, 19, 22, 19, b); }
  if (limpo) { P.lin(13, 21, 15, 22, w); P.lin(15, 22, 19, 20, w); } else P.lin(14, 21, 18, 21, w);
}
const figYuta = (dir, q, limpo) => tres(`yuta${dir}${q}${limpo ? 1 : 0}`, 34, 48, P => { const Q = new Pintura(32, 46); pintaYuta(Q, dir === 'dir' ? 'esq' : dir, q, limpo); for (let y = 0; y < 46; y++) for (let x = 0; x < 32; x++) { const c = Q.b[y * 32 + x]; if (c) P.b[(y + 1) * 34 + x + 1] = c; } }, { f: 1 })[quadroT(3.4)];
function desYuta(x, y, dir = 'baixo', andando = 0, o = {}) { const s = o.esc || 2, q = andando ? [1, 0, 2, 0][Math.floor(andando * 7) % 4] : 0, f = figYuta(dir, q, o.limpo), b = q ? -1 : 0; ctx.globalAlpha = o.alfa ?? 1; ctx.save(); ctx.translate(Math.round(x), Math.round(y + b * s + s)); if (dir === 'dir') ctx.scale(-1, 1); ctx.drawImage(f, -17 * s, -48 * s, 34 * s, 48 * s); ctx.restore(); ctx.globalAlpha = 1; }

// ---------- Yakamatsu (32 x 46): o contrário dele. Rosto e vestido brancos, porque é ela quem ilumina ----------
function pintaYaka(P, dir, q, luz) {
  const { k, a, b, w, v } = TR, lado = dir === 'esq' || dir === 'dir', H = luz ? w : k, e = q === 1 ? -2 : 0, d = q === 2 ? -2 : 0;
  P.ret(11, 38, 3, 7 + e, w); P.ret(18, 38, 3, 7 + d, w); P.ret(10, 43 + e, 5, 2, b); P.ret(17, 43 + d, 5, 2, b);
  if (dir === 'cima') { P.poli([[10, 22], [5, 40], [27, 40], [22, 22]], w); P.poli([[7, 6], [16, 1], [25, 6], [28, 16], [26, 34], [21, 32], [16, 36], [10, 32], [6, 35], [4, 16]], H); for (const [x, y, X, Y] of [[10, 12, 9, 28], [16, 9, 16, 31], [22, 12, 23, 27]]) P.lin(x, y, X, Y, b); lacinho(P, 9, 7, 1.3); return; }
  if (lado) { P.poli([[12, 5], [20, 2], [27, 7], [29, 17], [28, 36], [22, 33], [17, 24], [9, 13]], H); P.poli([[11, 22], [6, 40], [24, 40], [21, 22]], w); P.lin(12, 27, 10, 38, b); P.lin(17, 30, 18, 38, b); P.eli(13, 15, 8, 8, w); P.poli([[5, 14], [8, 7], [15, 3], [23, 5], [27, 14], [25, 30], [21, 27], [18, 12], [12, 9]], H); P.lin(22, 10, 24, 24, b); if (!luz) { P.lin(8, 16, 10, 14, k); P.lin(10, 14, 11, 16, k); P.p(8, 20, k); P.p(9, 21, k); P.p(10, 20, k); P.p(12, 18, v); P.p(13, 18, v); } P.lin(12, 27, 13, 34, k); lacinho(P, 22, 6, 1.3); return; }
  P.poli([[6, 8], [16, 1], [26, 7], [29, 18], [28, 36], [23, 33], [9, 34], [3, 36], [3, 17]], H); P.poli([[11, 23], [4, 40], [28, 40], [21, 23]], w); P.lin(12, 30, 10, 38, b); P.lin(20, 31, 22, 38, b); P.lin(9, 28, 8, 34, k); P.lin(23, 28, 24, 34, k); P.eli(16, 16, 9, 8.5, w); P.poli([[6, 17], [7, 7], [16, 3], [25, 7], [26, 17], [22, 11], [18, 12], [15, 8], [11, 12]], H); P.lin(5, 20, 5, 31, b); P.lin(27, 20, 27, 30, b);
  if (!luz) { for (const x of [12, 20]) { P.lin(x - 2, 17, x, 15, k); P.lin(x, 15, x + 2, 17, k); } P.p(9, 19, v); P.p(10, 20, v); P.p(23, 19, v); P.p(22, 20, v); P.lin(14, 20, 16, 21, k); P.lin(16, 21, 18, 20, k); } lacinho(P, 24, 5, 1.3);
}
const figYaka = (dir, q, luz) => tres(`yaka${dir}${q}${luz ? 1 : 0}`, 36, 48, P => { const Q = new Pintura(34, 46); pintaYaka(Q, dir === 'dir' ? 'esq' : dir, q, luz); for (let y = 0; y < 46; y++) for (let x = 0; x < 34; x++) { const c = Q.b[y * 34 + x]; if (c) P.b[(y + 1) * 36 + x + 2] = c; } }, { f: 1, fora: luz ? TR.v : TR.w })[quadroT(3.4, 1)];
function desYaka(x, y, dir = 'baixo', andando = 0, o = {}) { const s = o.esc || 2, q = andando ? [1, 0, 2, 0][Math.floor(andando * 7) % 4] : 0, f = figYaka(dir, q, o.luz); ctx.globalAlpha = o.alfa ?? 1; ctx.save(); ctx.translate(Math.round(x), Math.round(y + (q ? -s : 0) + s)); if (dir === 'dir') ctx.scale(-1, 1); ctx.drawImage(f, -18 * s, -48 * s, 36 * s, 48 * s); ctx.restore(); ctx.globalAlpha = 1; }
// Yuta no chão ou na cama, de lado
const figDeitado = () => tres('deitado', 60, 26, P => { const { k, a, b, w, v } = TR; P.poli([[20, 11], [50, 10], [57, 16], [57, 23], [18, 23]], a); P.lin(26, 13, 29, 21, b); P.lin(38, 12, 40, 21, b); P.poli([[5, 22], [2, 17], [5, 15], [3, 9], [8, 9], [10, 4], [14, 7], [19, 3], [21, 8], [26, 9], [24, 14], [25, 20], [19, 24], [9, 24]], k); P.lin(20, 9, 17, 13, w); P.lin(17, 13, 21, 14, w); P.lin(21, 14, 18, 18, w); P.lin(20, 19, 23, 19, w); P.ret(30, 21, 5, 2, v); P.lin(34, 22, 38, 24, v); }, { f: 1 })[quadroT(1.5)];

// ---------- retratos (52 x 52, em dobro) ----------
const _rp = new Pintura(52, 52);
const _ret = new Map();
function retrato(ch, f) { let c = _ret.get(ch); if (!c) { semearD(ch.length * 13); const P = _rp.limpa(); f(P); P.traca(+ch.slice(-1), 1.3); c = document.createElement('canvas'); c.width = c.height = 52; c.getContext('2d').drawImage(P.sobe(), 0, 0); _ret.set(ch, c); } return c; }
const h52 = l => l.map(([x, y]) => [(x - 50) * .77 + .5, (y - 8) * .75 + 1]);
function rostoYuta(limpo) {
  const { k, a, b, w, v } = TR;
  return (x, y, t, cara = 'cansado', fala) => {
    const pis = (t % 4.6) > 4.42 || cara === 'dorme', ab = fala && (t * 8 | 0) % 2, lg = cara === 'chora' ? (t * 3 | 0) % 4 : 0, q = quadroT(3);
    ctx.drawImage(retrato(`y${limpo ? 1 : 0}${cara}${pis ? 1 : 0}${ab ? 1 : 0}${lg}${q}`, P => {
      const S = (pts, c = w, e = 1) => { const l = h52(pts); for (let i = 1; i < l.length; i++) P.lin(l[i - 1][0], l[i - 1][1], l[i][0], l[i][1], c, e); }, C = limpo ? w : k;
      P.poli([[4, 54], [7, 45], [17, 40], [36, 40], [45, 46], [48, 54]], C); P.lin(18, 43, 16, 51, b); P.lin(34, 43, 36, 50, b); P.lin(9, 48, 11, 51, b);
      P.poli(h52(limpo ? [[62, 50], [57, 38], [60, 24], [70, 14], [84, 11], [99, 14], [110, 25], [112, 40], [108, 53], [100, 64], [88, 69], [76, 67], [67, 60]] : [[64, 53], [59, 48], [53, 51], [55, 42], [50, 35], [58, 34], [58, 23], [66, 25], [72, 14], [80, 18], [89, 10], [94, 17], [104, 14], [104, 22], [113, 25], [109, 31], [116, 40], [110, 41], [109, 51], [106, 59], [99, 65], [88, 68], [76, 66], [68, 61]]), k);
      if (limpo) { S([[63, 46], [68, 34], [76, 40], [84, 32], [92, 39], [101, 33], [107, 45]]); S([[72, 22], [78, 18]], b); S([[94, 18], [101, 23]], b); } else { S([[64, 51], [67, 40], [70, 46], [73, 42], [74, 48], [79, 38], [84, 42], [91, 34], [96, 40], [105, 35], [107, 45]]); S([[64, 34], [66, 28]], b); S([[77, 27], [82, 22]], b); S([[98, 27], [101, 22]], b); S([[88, 25], [89, 20]], b); }
      // olhos: um sempre mais aberto que o outro
      const ol = (X, Y, L, h, lado) => { const [px, py] = h52([[X, Y]])[0]; if (pis) { P.lin(px, py + 2, px + L, py + 2, w); return; } if (cara === 'sorri') { P.lin(px, py + 2, px + L / 2, py, w); P.lin(px + L / 2, py, px + L, py + 2, w); return; } if (cara === 'susto') { P.eli(px + L / 2, py + 1, L / 2 + 1, 4, w); P.ret(px + L / 2, py + 1, 1, 1, k); return; } P.lin(px - 1, py - 1, px + L, py - 1 + (cara === 'triste' || cara === 'chora' ? lado : 0), w); P.ret(px, py, L, h + (limpo ? 1 : 0), w); P.ret(px + L - (cara === 'triste' || cara === 'chora' ? 5 : 3), py + (cara === 'triste' ? 1 : 0), 2, Math.max(2, h - 1), k); if (!limpo) P.lin(px, py + h + 2, px + L - 2, py + h + 2, b); };
      ol(70, 52, 7, 2, 1); ol(88, 49, 9, 4, -1); if (cara === 'bravo') { S([[67, 46], [79, 51]], w); S([[86, 49], [101, 43]], w); } else S([[87, 46], [91, cara === 'triste' || cara === 'chora' ? 42 : 44], [97, 45]]);
      if (cara === 'chora') { for (const [X, Y] of [[73, 58], [94, 58]]) { const [px, py] = h52([[X, Y]])[0]; P.ret(px, py - 1, 1, 9, w); P.ret(px - 1, py + lg * 3, 3, 3, w); } }
      const [bx, by] = h52([[78, 62]])[0]; if (ab) P.eli(bx + 3, by, 3, cara === 'susto' ? 3 : 1.6, w); else if (cara === 'sorri') { P.lin(bx - 1, by - 1, bx + 2, by + 1, w); P.lin(bx + 2, by + 1, bx + 8, by - 2, w); } else if (cara === 'triste' || cara === 'chora') { P.lin(bx, by + 1, bx + 3, by - 1, w); P.lin(bx + 3, by - 1, bx + 7, by + 1, w); } else P.lin(bx, by, bx + 7, by - 1, w); S([[82, 56], [83, 58]], w);
    }), x, y, 104, 104);
  };
}
function rostoAlma(i) {
  const { k, w } = TR, v = ALMAS[i].c;
  return (x, y, t, cara = '', fala) => {
    const pis = (t + i) % 3.6 > 3.42, ab = fala && (t * 9 | 0) % 2, q = quadroT(4), dy = Math.round(sen(t * 2.4) * 2) * 2;
    ctx.drawImage(retrato(`a${i}${cara || 'n'}${pis ? 1 : 0}${ab ? 1 : 0}${q}`, P => {
      const f = i === 2 ? k : v, l = i === 2 ? v : k; P.forma([[26, 16], [31, 9], [41, 9], [47, 18], [43, 30], [34, 39], [25, 47], [15, 37], [6, 28], [5, 17], [12, 8], [21, 10]], f, v, 2);
      if (i === 0) { P.poli([[8, 13], [3, 2], [15, 8]], v); P.poli([[36, 9], [46, 1], [44, 14]], v); } if (i === 2) { P.lin(26, 1, 26, 9, v, 2); P.lin(22, 5, 30, 4, v); } if (i === 1) { P.lin(11, 16, 14, 13, k, 2); }
      for (const [ox, s] of [[17, 1], [32, -1]]) { if (pis || cara === 'feliz') { P.lin(ox - 3, 24, ox, 21, l); P.lin(ox, 21, ox + 4, 24, l); } else { P.ret(ox - 2, 20 - (s < 0 ? 1 : 0), 4, i === 2 ? 6 : 5, l); P.p(ox, 21, i === 2 ? k : w); P.p(ox - 1, 21, i === 2 ? k : w); } if (cara === 'bravo' || i === 0 && !cara) P.lin(ox - 4 * s, 14, ox + 4 * s, 18, l, 2); if (cara === 'triste') P.lin(ox - 4 * s, 18, ox + 3 * s, 15, l); if (i === 1 && !cara) P.lin(ox - 4, 17, ox + 4, 16, l); }
      if (ab) P.eli(25, 32, 4, 3, l); else if (cara === 'triste') { P.lin(21, 34, 25, 31, l); P.lin(25, 31, 29, 34, l); } else if (cara === 'feliz' || i === 2) { P.lin(20, 30, 24, 33, l); P.lin(24, 33, 30, 30, l); } else P.lin(20, 32, 29, 31, l);
    }), x, y + dy, 104, 104);
  };
}
ROSTOS.yuta = rostoYuta(false); ROSTOS.limpo = rostoYuta(true); VOZES.limpo = 'yuta'; ROSTOS.forca = rostoAlma(0); ROSTOS.det = rostoAlma(1); ROSTOS.esp = rostoAlma(2);
ROSTOS.yaka = (x, y, t, cara = 'sorri', fala) => {
  const { k, a, b, w, v } = TR, luz = cara === 'luz', pis = (t % 4.1) > 3.95 || cara === 'dorme', ab = fala && (t * 8 | 0) % 2 && cara !== 'dorme';
  ctx.drawImage(retrato(`k${cara}${pis ? 1 : 0}${ab ? 1 : 0}${quadroT(cara === 'dorme' ? 1 : 3)}`, P => {
    const H = luz ? w : k; P.poli([[7, 54], [4, 38], [6, 18], [13, 7], [25, 2], [38, 6], [46, 17], [47, 36], [45, 54]], H); for (const [X, Y, x2, y2] of [[8, 30, 9, 49], [44, 28, 43, 48], [18, 9, 14, 15], [33, 7, 38, 13]]) P.lin(X, Y, x2, y2, b);
    P.poli([[14, 54], [17, 45], [23, 41], [30, 41], [37, 46], [40, 54]], w); P.lin(20, 45, 25, 51, b); P.lin(25, 51, 32, 45, b); P.poli([[13, 20], [15, 33], [21, 41], [27, 43], [33, 40], [39, 32], [40, 20], [30, 10], [20, 10]], w); P.ret(23, 40, 6, 3, w); P.poli([[11, 28], [11, 13], [24, 6], [40, 12], [42, 27], [37, 17], [31, 20], [27, 13], [21, 21], [16, 17]], H);
    if (luz) { P.lin(18, 27, 21, 27, v); P.lin(31, 27, 34, 27, v); } else for (const ox of [20, 32]) { if (pis || cara === 'dorme') { P.lin(ox - 3, 27, ox, 28, k); P.lin(ox, 28, ox + 3, 27, k); P.p(ox + 4, 26, k); } else if (cara === 'sorri') { P.lin(ox - 4, 28, ox, 24, k); P.lin(ox, 24, ox + 3, 28, k); } else { const h = cara === 'fraca' ? 3 : 6; P.ret(ox - 2, 29 - h, 4, h, k); P.p(ox - 1, 30 - h, w); P.lin(ox - 4, 28 - h, ox + 3, 28 - h, k); if (cara === 'fraca') P.lin(ox - 2, 31, ox + 1, 31, b); } P.lin(ox - 3, 21 + (cara === 'triste' && ox < 26 ? 1 : 0), ox + 2, 21 + (cara === 'triste' && ox > 26 ? 1 : 0), b); }
    if (!luz && cara !== 'fraca' && cara !== 'dorme') for (const ox of [15, 36]) { P.p(ox, 31, v); P.p(ox + 1, 32, v); P.p(ox + 2, 31, v); } if (ab) P.eli(26, 36, 3, 2, luz ? v : k); else { P.lin(22, 35, 25, 37, luz ? v : k); P.lin(25, 37, 30, 34, luz ? v : k); }
    lacinho(P, 38, 9, 2.1);
  }), x, y, 104, 104);
};

// ---------- quem mora na cabeça dele (36 x 48; o retrato é um recorte da cabeça) ----------
const GENTE = {
  meia: P => { const { k, a, b, w } = TR; P.poli([[14, 12], [28, 10], [30, 30], [31, 43], [27, 46], [8, 46], [3, 42], [4, 37], [9, 34], [15, 32]], a); P.lin(14, 16, 28, 14, w); P.lin(15, 19, 28, 17, b); P.lin(5, 42, 11, 44, b); P.lin(24, 37, 26, 39, b); P.lin(15, 23, 20, 23, w); P.ret(16, 24, 4, 2, w); P.ret(16, 24, 1, 2, k); P.lin(23, 21, 28, 22, w); P.ret(24, 23, 3, 2, w); P.ret(24, 23, 1, 2, k); P.lin(16, 29, 21, 29, w); P.p(22, 28, w); P.p(23, 28, w); },
  tv: P => { const { k, a, b, w } = TR; P.lin(11, 11, 7, 3, w); P.lin(20, 11, 26, 1, w); P.ret(6, 2, 2, 2, w); P.poli([[3, 12], [32, 10], [33, 33], [4, 34]], a); P.poli([[6, 15], [26, 14], [27, 30], [7, 31]], k); for (const x of [10, 18]) { P.ret(x - 1, 19, 5, 4, w); P.ret(x + 1, 20, 2, 2, k); P.lin(x - 2, 17, x + 4, 16, w); } P.lin(12, 27, 15, 28, w); P.lin(15, 28, 20, 26, w); P.ret(29, 16, 2, 2, w); P.ret(29, 21, 2, 2, b); P.lin(28, 27, 31, 27, b); P.lin(28, 29, 31, 29, b); P.poli([[9, 34], [13, 34], [11, 46], [8, 46]], k); P.poli([[23, 34], [27, 34], [29, 46], [26, 46]], k); P.eli(10, 9, 3, 2.4, b); P.eli(17, 8, 3, 2.4, b); P.eli(24, 8, 3, 2.4, b); },
  bilheteiro: P => { const { k, a, b, w } = TR; P.poli([[10, 14], [11, 1], [25, 2], [25, 14]], k); P.ret(11, 9, 14, 2, b); P.poli([[5, 15], [31, 13], [31, 15], [5, 17]], w); P.poli([[9, 17], [27, 16], [27, 27], [18, 33], [10, 28]], w); P.lin(12, 21, 15, 19, k); P.lin(15, 19, 17, 21, k); P.lin(21, 20, 24, 21, k); P.lin(12, 26, 18, 30, k); P.lin(18, 30, 25, 25, k); P.p(23, 23, k); P.p(23, 24, b); P.poli([[9, 33], [4, 46], [32, 46], [27, 33]], k); P.poli([[18, 33], [12, 36], [12, 31]], w); P.poli([[18, 33], [24, 36], [24, 30]], w); P.p(18, 39, w); P.p(18, 43, w); P.poli([[27, 37], [34, 34], [35, 39], [28, 42]], w); P.lin(29, 38, 33, 36, k); },
  crianca: P => { const { k, a, b, w, v } = TR; P.poli([[9, 30], [7, 41], [27, 41], [25, 30]], a); P.lin(13, 33, 12, 40, b); P.ret(12, 41, 4, 5, k); P.ret(20, 41, 4, 5, k); P.poli([[7, 25], [4, 20], [7, 17], [5, 11], [11, 12], [15, 7], [19, 11], [26, 8], [26, 14], [31, 17], [28, 21], [27, 28], [18, 32], [10, 30]], k); P.lin(9, 22, 12, 17, w); P.lin(12, 17, 15, 21, w); P.lin(15, 21, 20, 16, w); P.lin(20, 16, 25, 21, w); P.eli(13, 25, 2, 2.4, w); P.eli(22, 24, 2.4, 3, w); P.p(13, 25, k); P.p(22, 24, k); P.lin(15, 29, 19, 29, w); },
  porteiro: P => { const { k, a, b, w } = TR; P.poli([[8, 14], [9, 6], [18, 3], [27, 5], [28, 13]], a); P.poli([[5, 14], [30, 12], [31, 15], [6, 17]], w); P.ret(16, 7, 4, 4, w); P.poli([[9, 16], [27, 15], [28, 27], [19, 31], [10, 28]], k); P.lin(11, 19, 15, 19, w); P.lin(21, 18, 25, 18, w); P.p(13, 20, w); P.p(23, 19, w); P.poli([[7, 27], [13, 22], [18, 24], [24, 21], [30, 26], [22, 27], [18, 26], [13, 28]], w); P.poli([[8, 31], [5, 46], [31, 46], [28, 30]], k); P.lin(18, 32, 18, 45, b); P.p(16, 36, w); P.p(16, 41, w); P.aro(28, 41, 3, 3, w); P.lin(30, 44, 32, 47, w); },
  escrivao: P => { const { k, a, b, w } = TR; P.poli([[10, 20], [8, 9], [13, 3], [22, 2], [28, 9], [27, 21]], k); P.aro(13, 12, 4, 4, w); P.aro(23, 11, 4, 4, w); P.lin(17, 12, 19, 12, w); P.p(14, 13, w); P.p(23, 12, w); P.lin(16, 18, 21, 17, w); P.p(18, 1, w); P.p(19, 3, w); let y = 46; for (let i = 0; i < 7; i++) { const x = 3 + (i * 5) % 4; P.poli([[x, y - 4], [x + 27, y - 4 - i % 2], [x + 28, y], [x, y]], i % 3 === 1 ? b : w); P.lin(x, y, x + 28, y, k); y -= 4; } P.poli([[27, 26], [31, 24], [33, 15], [30, 14]], k); P.lin(31, 15, 34, 6, w); },
  mae: P => { const { k, a, b, w, v } = TR; P.eli(18, 4, 5, 4, k); P.poli([[8, 21], [7, 12], [13, 6], [23, 6], [29, 12], [28, 22], [22, 28], [13, 28]], k); P.lin(10, 16, 16, 11, w); P.lin(16, 11, 26, 16, w); P.lin(12, 19, 15, 18, w); P.lin(21, 18, 25, 19, w); P.p(14, 20, w); P.p(22, 20, w); P.lin(12, 22, 14, 22, b); P.lin(21, 22, 24, 22, b); P.lin(15, 25, 18, 26, w); P.lin(18, 26, 21, 24, w); P.poli([[10, 28], [5, 45], [30, 45], [26, 28]], k); P.poli([[13, 31], [11, 44], [25, 44], [23, 31]], b); P.poli([[9, 36], [27, 35], [26, 42], [11, 43]], w); P.lin(8, 38, 5, 37, w); P.lin(27, 37, 31, 36, w); P.lin(16, 33, 14, 30, w); P.lin(21, 33, 22, 29, w); },
  rafa: P => { const { k, a, b, w } = TR; P.poli([[7, 15], [9, 7], [17, 4], [26, 7], [28, 15]], b); P.poli([[26, 13], [35, 15], [34, 18], [26, 16]], b); P.poli([[7, 15], [28, 14], [28, 24], [20, 30], [11, 27]], k); P.ret(11, 18, 3, 3, w); P.ret(20, 17, 4, 4, w); P.p(13, 19, k); P.p(23, 18, k); P.poli([[12, 23], [25, 21], [22, 27], [15, 27]], w); P.lin(14, 25, 23, 24, k); P.poli([[9, 29], [4, 35], [6, 41], [10, 37], [9, 42], [27, 42], [26, 36], [30, 41], [33, 35], [27, 29]], a); P.lin(18, 31, 18, 36, w); P.p(18, 38, w); P.ret(11, 42, 5, 4, k); P.ret(20, 42, 5, 4, k); },
  cida: P => { const { k, a, b, w } = TR; P.poli([[10, 9], [12, 2], [24, 1], [26, 8]], w); P.ret(17, 3, 2, 5, b); P.ret(15, 5, 6, 2, b); P.poli([[7, 22], [5, 14], [9, 8], [27, 7], [31, 14], [29, 23], [22, 28], [13, 28]], k); P.aro(13, 17, 3, 3, w); P.aro(23, 16, 4, 3, w); P.p(13, 17, w); P.p(24, 17, w); P.lin(14, 24, 18, 25, w); P.lin(18, 25, 23, 22, w); P.poli([[9, 28], [5, 45], [31, 45], [27, 28]], w); P.lin(18, 29, 18, 44, b); P.ret(22, 33, 5, 5, b); P.lin(11, 32, 10, 41, k); P.lin(26, 40, 27, 43, k); },
  carteiro: P => { const { k, a, b, w } = TR; P.poli([[10, 10], [13, 4], [22, 4], [25, 9]], a); P.poli([[4, 11], [26, 9], [26, 11], [5, 13]], w); P.poli([[9, 13], [23, 11], [27, 22], [32, 33], [33, 42], [25, 43], [12, 42], [7, 34], [9, 22]], k); P.eli(13, 17, 2.4, 2.4, w); P.p(12, 17, k); P.poli([[9, 18], [2, 21], [9, 22]], w); P.lin(14, 27, 22, 37, b); P.lin(22, 37, 31, 38, b); P.lin(20, 27, 26, 34, b); P.lin(13, 42, 12, 46, w); P.lin(20, 43, 20, 46, w); P.lin(10, 46, 14, 46, w); P.lin(18, 46, 22, 46, w); P.lin(12, 24, 28, 40, w); P.poli([[22, 33], [33, 33], [33, 41], [22, 41]], b); P.lin(22, 33, 28, 38, w); P.lin(28, 38, 33, 33, w); },
  yutaC: P => { const { k, a, b, w } = TR; P.poli([[10, 29], [7, 42], [27, 42], [25, 29]], w); P.lin(14, 32, 13, 39, b); P.p(20, 34, b); P.p(17, 38, b); P.ret(12, 42, 4, 4, k); P.ret(20, 42, 4, 4, k); P.poli([[7, 24], [4, 20], [7, 16], [6, 10], [12, 11], [16, 6], [20, 10], [27, 8], [26, 13], [31, 17], [28, 20], [27, 27], [18, 31], [10, 29]], k); P.lin(9, 21, 12, 16, w); P.lin(12, 16, 16, 20, w); P.lin(16, 20, 20, 15, w); P.lin(20, 15, 25, 20, w); P.ret(12, 22, 3, 3, w); P.ret(21, 22, 4, 4, w); P.p(14, 23, k); P.p(24, 24, k); P.lin(16, 28, 20, 27, w); P.ret(25, 34, 4, 2, b); },
  yakaC: P => { const { k, a, b, w } = TR; P.poli([[6, 20], [8, 9], [18, 5], [28, 10], [31, 22], [29, 34], [6, 35]], k); P.poli([[11, 29], [7, 42], [28, 42], [25, 29]], w); P.lin(15, 33, 14, 40, b); P.ret(12, 42, 3, 4, w); P.ret(21, 42, 3, 4, w); P.eli(18, 21, 9, 8.5, w); P.poli([[8, 22], [10, 11], [18, 7], [27, 12], [28, 22], [23, 16], [18, 17], [14, 14]], k); for (const x of [14, 22]) { P.ret(x - 1, 20, 3, 4, k); P.p(x, 21, w); } P.p(11, 25, TR.v); P.p(12, 26, TR.v); P.p(25, 25, TR.v); P.p(24, 26, TR.v); P.lin(16, 26, 18, 27, k); P.lin(18, 27, 21, 25, k); lacinho(P, 26, 9, 1.4); },
  yakaS: P => { const { k, a, b, w } = TR; P.poli([[6, 20], [8, 9], [18, 5], [28, 10], [31, 22], [29, 34], [6, 35]], k); P.poli([[11, 29], [7, 42], [28, 42], [25, 29]], w); P.lin(15, 33, 14, 40, b); P.ret(12, 42, 3, 4, w); P.ret(21, 42, 3, 4, w); P.eli(18, 21, 9, 8.5, w); P.poli([[8, 22], [10, 11], [18, 7], [27, 12], [28, 22], [23, 16], [18, 17], [14, 14]], k); for (const x of [14, 22]) { P.ret(x - 1, 20, 3, 4, k); P.p(x, 21, w); } P.p(11, 25, TR.v); P.p(12, 26, TR.v); P.p(25, 25, TR.v); P.p(24, 26, TR.v); P.lin(16, 26, 18, 27, k); P.lin(18, 27, 21, 25, k); },
  mochi: P => { const { k, a, b, w } = TR; P.poli([[8, 45], [6, 36], [10, 30], [9, 18], [13, 22], [20, 21], [26, 16], [26, 28], [30, 36], [29, 45]], w); P.poli([[20, 21], [26, 16], [26, 26], [21, 27]], b); P.lin(13, 27, 16, 27, k); P.p(15, 28, k); P.lin(21, 26, 25, 27, w); P.p(23, 27, k); P.ret(18, 30, 2, 1, k); P.lin(16, 32, 18, 31, k); P.lin(19, 31, 22, 32, k); P.lin(14, 45, 14, 41, k); P.lin(22, 45, 22, 41, k); P.poli([[29, 42], [34, 38], [33, 30], [35, 31], [36, 40], [30, 46]], w); P.lin(10, 35, 21, 36, TR.v); P.p(18, 37, TR.v); P.p(18, 38, TR.v); }
};
const figGente = (n, t = 0) => tres('g_' + n, 38, 50, P => { const Q = new Pintura(37, 48); GENTE[n](Q); for (let y = 0; y < 48; y++) for (let x = 0; x < 37; x++) { const c = Q.b[y * 37 + x]; if (c) P.b[(y + 1) * 38 + x + 1] = c; } }, { f: 1 })[quadroT(2.6, hash(n.length) * 3)];
for (const n in GENTE) { ROSTOS[n] = (x, y, t, cara, fala) => { const s = fala && (t * 8 | 0) % 2 ? 3 : 0; ctx.drawImage(figGente(n), 2, 0, 35, 35, x, y - s, 105, 105 + s); }; VOZES[n] = n; }
VOZES.reflexo = 'reflexo'; ROSTOS.reflexo = ROSTOS.crianca; VOZES.yutaC = 'crianca'; VOZES.yakaC = 'yakaC';

// ---------- figurinhas dos ataques: brancas, tortas e tremendo ----------
const PA = { w: TR.w, g: TR.b, d: TR.a, k: TR.k, r: TR.k, y: TR.w, b: TR.b, o: TR.w, v: TR.b, p: TR.b, n: TR.b };
const AT = {
  travesseiro: ['.ww.........ww.', 'wwwwwwwwwwwwwww', '.wwwwwwwwwwwww.', '.wwggwwwwwgwww.', '.wwwwgwwwgwwww.', '.wwwwwwwwwwwww.', '.wwwwgwwwwgwww.', '.wwwgwwwwwwgww.', '.wwwwwwwwwwwww.', 'wwwwwwwwwwwwwww', '.ww.........ww.'],
  pesoF: ['.....www.....', '....ww.ww....', '....ww.ww....', '.....www.....', '...wwwwwww...', '..wggggggdw..', '..wgkgkkkdw..', '.wggkgkgkgdw.', '.wggkgkkkgdw.', 'wgggkgkgkggdw', 'wggggggggggdw', 'wwwwwwwwwwwww'],
  z: ['wwwww', '...ww', '..ww.', '.ww..', 'wwwww'],
  relogio: ['.ww.....ww.', 'wrrw...wrrw', 'wrwwwwwwwrw', '.wwgggggww.', '.wggwwwggw.', 'wggwwkwwggw', 'wggwwkkwggw', 'wggwwwwwggw', '.wggwwwggw.', '.wwgggggww.', '.ww.....ww.'],
  caco: ['...w', '..ww', '.wbw', '.wbw', 'wbbw', 'wbw.', 'ww..', 'w...'],
  caco2: ['....w....', '...wbw...', '...wbw...', '..wbbbw..', '..wbbbw..', '.wbbbbbw.', '..wwbww..', '....w....'],
  mascaraF: ['.wwwwwww.', 'wwwwwwwww', 'wwkwwwkww', 'wkwkwkwkw', 'wwwwwwwww', 'wkwwwwwkw', 'wwkkkkkww', '.wwwwwww.', '..wwwww..'],
  mascaraT: ['.ggggggg.', 'ggggggggg', 'gkkgggkkg', 'ggkgggkgg', 'ggbgggbgg', 'gwbkkkbwg', 'ggkgggkgg', '.ggggggg.', '..ggggg..'],
  lagrima: ['..w..', '..w..', '.wbw.', '.wbw.', 'wbbbw', 'wbbbw', 'wbbbw', '.www.'],
  celular: ['wwwwwww', 'wbbbbbw', 'wbbbbbw', 'wbwwwbw', 'wbbbbbw', 'wbwwbbw', 'wbbbbbw', 'wbbbbbw', 'wwwkwww', 'wwwwwww'],
  balao: ['.yyyyyyyyy.', 'yyyyyyyyyyy', 'yykykykykyy', 'yyyyyyyyyyy', '.yyyyyyyyy.', '..yy.......', '.yy........'],
  mao: ['...w.w.w...', '..ww.w.ww..', '..ww.w.ww.w', '..ww.w.wwww', '..wwwwwwwww', '..wwwwwwww.', '..wwwwwwww.', '...wwwwww..', '...wwwwww..', '....wwww...', '....wwww...'],
  pe: ['..ww..', '.wwww.', '.wwww.', '.wwww.', '..ww..', '..ww..', '.wwww.', '.wwww.', '..ww..'],
  olho: ['...wwwww...', '.wwwwwwwww.', 'wwwwkkkwwww', 'wwwkkrkkwww', 'wwwwkkkwwww', '.wwwwwwwww.', '...wwwww...'],
  martelo: ['.wwwwwwwww.', 'wgggggggggw', 'wgggggggggw', 'wgggggggggw', '.wwwwwwwww.', '....wnw....', '....wnw....', '....wnw....', '....wnw....', '....wnw....', '....www....'],
  pedra: ['..wwww..', '.wggggw.', 'wggggdgw', 'wgggddgw', 'wggggddw', '.wgdddw.', '..wwww..'],
  estrela: ['....y....', '....y....', '...yyy...', 'yyyywyyyy', '.yywwwyy.', '..yywyy..', '..yyyyy..', '.yyy.yyy.', '.yy...yy.'],
  confete: ['www', 'www', 'www'], nota: ['...ww', '...w.', '...w.', '.www.', 'wwww.', '.ww..'],
  frag: ['..o..', '.owo.', 'owwwo', '.owo.', '..o..'],
  dedo: ['.www.', '.www.', '.www.', '.www.', '.www.', '.www.', 'wwwww', 'wwwww', 'wwwww'],
  ficha: ['wwwwwwwww', 'wkwkkkwkw', 'wwwwwwwww', 'wkkkkkkkw', 'wwwwwwwww', 'wkkkkkwww', 'wwwwwwwww', 'wkkkkkkkw', 'wwwwwwwww']
};
const _ataq = new Map();
function fa(n, pal) { // três versões de cada figurinha, cada uma entortada de um jeito
  const ch = n + (pal || ''); let l = _ataq.get(ch); if (!l) { const A = AT[n], P0 = pal ? { ...PA, w: pal } : PA; l = [0, 1, 2].map(s => { const w = Math.max(...A.map(x => x.length)), P = new Pintura(w + 4, A.length + 2); A.forEach((r, j) => { const o = Math.round(onda(j / 3.2, s * 5 + n.length) * 2.4); for (let i = 0; i < r.length; i++) if (P0[r[i]]) { const v = Math.round(onda(i / 3.5, s * 3 + j % 2) * 1.2); P.p(i + 2 + o, j + 1 + v, P0[r[i]]); if (!P.b[(j + 1) * P.w + i + 2 + o]) P.p(i + 2 + o, j + 1, P0[r[i]]); } }); if (n === 'mascaraT' || n === 'pedra') P.contorno(TR.w); return P.sobe(); }); _ataq.set(ch, l); }
  return l[quadroT(6)];
}
VOZES.yakaS = 'yakaC';
