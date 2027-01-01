// Metralhadora de mão com tripé curto na frente, modelada do zero para o Linha Zero: desenho inventado, sem modelo de terceiros e sem imitar montagem real. Só a forma de fora.
// Medidas em milímetros: z para a frente do cano, y a partir do eixo do cano. Três níveis de detalhe, feitos uma vez.
import { M, Peca, det, redondo, arco } from './aco.js';
const OLIVA = 8, TINTA = 10, BORRACHA = 12, FOSCO = 14, N = () => new Peca(48, 67);
const P_ = {
  corpo() {
    const p = N(); // caixa: chapa dobrada, com reforço e rebites
    p.mat(FOSCO); p.chapa([[-6, -34], [40, -44], [92, -44], [96, -40], [300, -40], [322, -28], [322, 15], [86, 15], [40, 20], [-6, 20]], -21, 21, 1.4, { ao: .95 }); for (const s of [-1, 1]) { p.chapa([[104, -33], [292, -33], [300, -25], [300, -2], [104, -2]], s > 0 ? 21 : -23.4, s > 0 ? 23.4 : -21, .9); p.mat(M.aco); for (const [z, y] of [[14, 8], [14, -24], [62, 8], [62, -30], [306, 6], [306, -22]]) p.em((a, b, c, d, e, f) => [c * s, b, a, f * s, e, d]).torno([[20.5, .1], [22.6, .1], [22.6, 3.2], [22, 3.8], [20.5, 3.8]], 8, { x: z, y }); p.em(null); p.mat(FOSCO); }
    // cano pesado, com aros de esfriar, e quebra-chama
    p.mat(M.aco); const C = [[318, 20], [336, 20], [336.6, 15.5]]; for (let z = 344; z < 560; z += 13) C.push([z, 15.5], [z + .6, 19.2], [z + 5.4, 19.2], [z + 6, 15.5]); C.push([566, 15.5], [574, 12.4], [640, 11.4], [779, 10.2], [779.6, 13.8], [846, 14.2], [848, 12.8], [848, 7.2]); p.torno(C, 22); p.mat(M.vazio); p.torno([[848, 7.3], [800, 5]], 14); for (let i = 0; i < 5; i++) { const a = i * 1.2566 + .3; p.em((x, y, z, n, m, l) => { const c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c, z, n * c - m * s, n * s + m * c, l]; }); p.bloco(796, 834, 13.2, 14.5, -2.2, 2.2, .3, { ao: .25 }); } p.em(null);
    // tubo de gás embaixo, com a torneira
    p.mat(M.aco); p.torno([[318, 9], [600, 9], [600.6, 12.5], [626, 12.5], [627, 7], [636, 7], [636.5, .1]], 14, { y: -29 }); p.chapa([[604, -30], [624, -30], [620, 0], [608, 0]], -7, 7, 1.2); p.mat(M.claro); p.torno([[634, 4], [641, 4], [641.5, .1]], 8, { y: -29 });
    // guarda-mão de polímero com frestas
    p.mat(OLIVA); p.varre(redondo(25, 20, 9, 4), [{ z: 326, y: -32 }, { z: 330, y: -33, s: 1.06, d: 1.06 }, { z: 500, y: -32, s: 1, d: .95 }, { z: 512, y: -31, s: .86, d: .8 }]); p.mat(M.vazio); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) p.bloco(352 + i * 30, 370 + i * 30, -30, -24, s > 0 ? 24.2 : -26.1, s > 0 ? 26.1 : -24.2, .2, { ao: .2 });
    // alça de carregar, dobrada para a esquerda
    p.mat(M.aco); p.tubo([[-4, 17, 334], [-9, 34, 332], [-16, 55, 322], [-17, 58, 306]], 4.2, 8); p.mat(M.preto); p.tubo([[-17, 58, 312], [-17, 59, 250], [-17, 58, 232]], 9.5, 10);
    // alça de mira e massa
    p.mat(M.aco); p.chapa([[108, 36], [136, 36], [132, 47], [112, 47]], -11, 11, 1); for (const s of [-1, 1]) p.chapa([[116, 46], [126, 46], [124, 56.5], [118, 56.5]], s > 0 ? 3 : -8.5, s > 0 ? 8.5 : -3, .6); p.bloco(117, 125, 46, 50.5, -2.2, 2.2, .2); p.chapa([[768, 8], [792, 8], [786, 30], [774, 30]], -5, 5, 1); p.chapa([[778, 28], [784, 28], [783, 54.4], [779, 54.4]], -1.3, 1.3, .3); p.mat(11); p.bloco(777.6, 778.9, 49.5, 54.3, -1.3, 1.3, 0); p.mat(M.aco); for (const s of [-1, 1]) p.chapa([[774, 28], [788, 28], [784, 60], [778, 60]], s > 0 ? 9.5 : -12, s > 0 ? 12 : -9.5, .7); p.bloco(774, 788, 26, 31, -12, 12, .8);
    // punho, guarda-mato e coronha vazada
    p.mat(M.preto); p.varre(redondo(14, 23, 9, 4), [{ z: 20, y: -36, a: -.28 }, { z: 14, y: -56, a: -.28, s: 1.02 }, { z: 6, y: -84, a: -.28, s: .96, d: .96 }, { z: -3, y: -113, a: -.28, s: 1.05, d: 1.05 }, { z: -5, y: -121, a: -.28, s: .98, d: .96 }]); p.mat(M.aco); p.tubo([[0, -42, 92], [0, -62, 90], [0, -69, 80], [0, -69, 52], [0, -62, 42], [0, -46, 38]], 2.6, 6);
    p.mat(OLIVA); p.chapa([[-4, 14], [-90, 10], [-318, 2], [-326, -6], [-326, -104], [-316, -112], [-292, -108], [-262, -84], [-120, -42], [-60, -34], [-4, -30]], -15.5, 15.5, 4, { liso: .9 }); p.mat(M.vazio); for (const s of [-1, 1]) p.chapa([[-120, -12], [-262, -18], [-274, -26], [-272, -58], [-258, -62], [-134, -28]], s > 0 ? 15 : -15.7, s > 0 ? 15.7 : -15, .2, { ao: .25 }); p.mat(BORRACHA); p.chapa([[-324, 4], [-336, 1], [-341, -10], [-341, -100], [-336, -110], [-324, -112]], -17, 17, 3); p.mat(M.aco); p.torno([[-8, 19.5], [2, 19.5]], 12, { y: -6 }); p.tubo([[-15, -20, -296], [-24, -20, -296], [-26, -28, -296], [-24, -38, -296], [-15, -38, -296]], 2, 6);
    // berço da caixa e janela por onde sai a cápsula
    p.mat(FOSCO); p.chapa([[140, -40], [288, -40], [288, -52], [280, -56], [148, -56], [140, -52]], -26, 20, 1); p.mat(M.vazio); p.bloco(196, 236, -22, -8, 22.6, 24, .1, { ao: .15 }); return p;
  },
  // tampa de alimentação, que abre para a frente na recarga
  capa() { const p = N(); p.mat(FOSCO); p.chapa([[92, 15], [306, 15], [318, 19], [318, 30], [300, 37], [110, 37], [92, 30]], -23, 23, 2.2); p.mat(M.aco); for (let i = 0; i < 4; i++) p.bloco(160 + i * 30, 176 + i * 30, 36.6, 38.6, -14, 14, .6); p.bloco(86, 96, 20, 31, -9, 9, 1.2); p.torno([[0, 0]], 3); return p; },
  // alavanca de armar, na direita
  ferrolho() { const p = N(); p.mat(M.claro); p.bloco(252, 276, -6, 4, 22.5, 27, .6); p.mat(M.aco); p.em((a, b, c, d, e, f) => [c, b, a, f, e, d]).torno([[26, 4], [40, 4], [41, 6.2], [55, 6.6], [57, 5], [57.4, .1]], 10, { x: 264, y: -1 }); p.em(null); return p; },
  gatilho() { const p = N(); p.mat(M.aco); p.chapa([[60, -44], [70, -44], [68, -54], [72, -64], [67, -65], [61, -55]], -3, 3, .8); return p; },
  // caixa de munição e a fita que sobe para dentro
  pente() {
    const p = N(); p.mat(TINTA); p.chapa([[146, -57], [282, -57], [288, -63], [288, -164], [282, -170], [146, -170], [140, -164], [140, -63]], -62, 24, 2.6); p.chapa([[142, -72], [286, -72], [286, -66], [142, -66]], -64, 26, .8); for (const z of [176, 214, 252]) p.chapa([[z - 3, -158], [z + 3, -158], [z + 3, -80], [z - 3, -80]], -63.6, -61, .6); p.mat(M.aco); p.tubo([[-62.5, -88, 196], [-68, -88, 198], [-68, -88, 230], [-62.5, -88, 232]], 2.2, 6); p.bloco(206, 222, -74, -56, 24, 28, .8);
    const F = [[-50, -58, .2], [-47, -42, .1], [-44, -26, 0], [-38, -11, -.3], [-26, 1, -.7], [-11, 7, -1]]; if (det.q < 2) for (const [x, y] of F) { p.mat(M.latao); p.torno([[180, .1], [180, 5.8], [181.5, 6], [183, 5], [184, 5.9], [217, 5.4], [224, 3.7], [229, 3.7]], det.q ? 5 : 10, { x, y }); p.mat(M.cobre); p.torno([[229, 3.5], [238, 2.8], [246, .3]], det.q ? 5 : 10, { x, y }); p.mat(M.aco); p.bloco(190, 208, y - 6.6, y + 6.6, x - 6.4, x + 6.4, .8, { ao: .7 }); } return p;
  },
  // pés: abertos eles descem até o chão; fechados, ficam deitados para trás, embaixo do cano
  bipe() { const p = N(); p.mat(M.aco); p.bloco(662, 686, -24, -12, -16, 16, 1.5); p.torno([[660, 15], [688, 15]], 14); for (const s of [-1, 1]) { p.tubo([[s * 12, -16, 674], [s * 46, -110, 678], [s * 84, -222, 684]], [5.4, 5, 4.6], 8); p.mat(BORRACHA); p.tubo([[s * 83, -219, 684], [s * 87, -232, 685]], [8, 9.5], 8); p.mat(M.aco); } return p; }
};
export const PECAS = Object.keys(P_); const G = {};
// forma('corpo'), forma('corpo_l') ou forma('longe1'): longe é tudo junto, com os pés fechados
export function forma(k) { if (G[k]) return G[k]; const q0 = det.q; let g; if (/^longe/.test(k)) { det.q = k == 'longe1' ? 1 : 2; const p = new Peca(0, 0); let b = 0; for (const n of PECAS) { const q = P_[n](); let v = q.P; if (n == 'bipe') { /* fecha para trás */ const y0 = .049, z0 = -.626; v = v.slice(); for (let i = 0; i < v.length; i += 3) { const y = v[i + 1] - y0, z = v[i + 2] - z0; if (y > -.012) continue; v[i + 1] = y0 - .012 - z * .2 - Math.abs(y) * .05; v[i + 2] = z0 - y; } } p.P.push(...v); p.N.push(...q.N); p.E.push(...q.E); p.I.push(...q.I.map(i => i + b)); b += v.length / 3; } g = p.geo(); } else { det.q = 0; g = P_[k.replace('_l', '')]().geo(); } det.q = q0; if (k.endsWith('_l')) G[k.slice(0, -2)] = g; return G[k] = g; }
