/* O Kyonara que se mexe. A cabeça são os riscos do desenho aprovado; braços e pernas dobram nas juntas. Pés em (0,0), uns 330 de altura. */
import { risco, com } from './caneta.js';
const S = Math.sin, C = Math.cos, PI = Math.PI, lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
/* cabeças anotadas a partir do pescoço. ordem: contorno, olho, pupila, 3 rachaduras, olho menor, pupila, sorriso, boca */
const tira = (L, x, y) => L.map(p => p.map((v, i) => v - (i % 2 ? y : x)));
const CAB = [
  tira([[-131, -297, -94, -331, -46, -282, 6, -270, 23, -231, 4, -187, -50, -180, -87, -217, -77, -263, -29, -291, -38, -309], [-42, -243, -28, -268, -3, -266, 9, -246, 1, -222, -20, -214, -39, -227, -43, -247], [-13, -249, -2, -243, -10, -235, -14, -248, -6, -242], [-13, -249, -28, -267], [-2, -243, 9, -246], [-10, -235, -38, -227], [13, -254, 21, -267, 36, -262, 41, -247, 32, -233, 15, -234], [25, -253, 33, -247, 26, -241, 25, -252], [-75, -224, -60, -206, -30, -198, 3, -203, 50, -229], [-41, -201, -20, -187, 2, -203]], -20, -182),
  tira([[-141, -163, -121, -203, -57, -184, -10, -190, 25, -157, 15, -115, -32, -95, -76, -117, -83, -161, -47, -195, -59, -212], [-38, -160, -20, -180, 4, -175, 12, -151, 0, -130, -23, -127, -40, -143, -39, -163], [-8, -159, 2, -152, -7, -146, -9, -158, -2, -152], [-8, -159, -20, -179], [2, -152, 12, -151], [-7, -146, -23, -127], [17, -163, 28, -172, 41, -163, 42, -148, 31, -138, 18, -142], [29, -160, 36, -153, 28, -148, 28, -159], [-68, -138, -50, -120, -20, -110, 12, -117, 53, -146], [-30, -112, -9, -100, 10, -117]], -28, -97),
  tira([[-119, -243, -84, -285, -12, -262, 34, -284, 76, -255, 73, -210, 34, -182, -14, -191, -35, -231, -7, -267, -23, -282], [11, -236, 27, -259, 53, -256, 63, -235, 53, -212, 29, -207, 11, -221, 10, -239], [37, -240, 45, -232, 35, -227, 36, -240, 42, -233], [37, -240, 27, -259], [45, -232, 63, -235], [35, -227, 12, -221], [66, -246, 76, -257, 90, -250, 92, -235, 81, -224, 67, -229], [77, -245, 85, -239, 77, -233, 77, -244], [-24, -224, -9, -205, 20, -194, 54, -198, 98, -224], [10, -197, 33, -179, 52, -199]], 12, -186)];
/* poses. perna [coxa, joelho], braço [ombro, cotovelo]: 0 = para baixo, positivo = para a frente. inc = tronco; cab = giro da cabeça; q = qual cabeça */
export const pose = {
  parado: t => ({ perna: [[.34, .42], [-.1, .28]], braco: [[-.5 + S(t * 1.9) * .06, .5], [.42 - S(t * 1.9) * .06, .75]], inc: -.12, cab: S(t * 1.3) * .05, q: 0 }),
  anda: p => { const a = p * PI * 2, f = q => [S(q) * .72 + .22, .28 + Math.max(0, S(q + 1.9)) * 1.05]; return { perna: [f(a), f(a + PI)], braco: [[-1.05 - S(a) * .55, 1.15 + S(a) * .35], [.95 + S(a) * .6, .95]], inc: -.17 + S(a * 2) * .03, cab: S(a * 2 + .6) * .08, q: 0 }; },
  corre: p => { const a = p * PI * 2, f = q => [S(q) * 1.05 + .3, .45 + Math.max(0, S(q + 1.9)) * 1.5]; return { perna: [f(a), f(a + PI)], braco: [[-1.5 - S(a) * .8, 1.2], [1.3 + S(a) * .8, 1.1]], inc: .3, cab: -.1 + S(a * 2) * .06, q: 2, vento: 1 }; },
  sobe: () => ({ perna: [[1.5, 1.7], [-.25, .75]], braco: [[-2.05, .2], [1.75, .55]], inc: -.05, cab: -.14, q: 0, boca: 1 }),
  desce: () => ({ perna: [[1.05, .7], [-.55, 1.1]], braco: [[-1.95, -.4], [1.9, -.3]], inc: .08, cab: .1, q: 0, vento: -.6, boca: .6 }),
  abaixa: t => ({ perna: [[1.95, 2.35], [1.15, 2.45]], braco: [[-1.45, .8], [1.25, .9]], inc: 1.0, cab: -.75 + S(t * 18) * .02, q: 2, vento: .8, baixa: 1 }),
  tropeca: u => ({ perna: [[-1.25 + u * .7, .55], [-.55 + u, 1.3 - u * .4]], braco: [[-1.9, .6], [1.35 - u * .3, -.2]], inc: .95 - u * .75, cab: -.35 + u * .3, q: 2, vento: .6, boca: 1 }),
  cai: t => ({ perna: [[1.2 + S(t * 17) * .3, 1.1], [.3 - S(t * 17) * .3, 1.2]], braco: [[-2.4 + S(t * 21) * .4, .3], [1.9 + S(t * 19) * .4, .3]], inc: -.25, cab: .2, q: 2, vento: -1.4, boca: 1 }),
  festa: t => { const a = t * PI * 2, k = Math.abs(S(a)); return { perna: [[.55 + S(a) * .5, .5 + k * .6], [-.35 + S(a) * .4, .35 + (1 - k) * .6]], braco: [[-2.3 + S(a * 2) * .3, .3], [1.85 + S(a * 2) * .3, .4]], inc: S(a) * .14 - .06, cab: -S(a) * .22, q: 0, ar: k * 26, boca: 1 }; },
  aceno: t => ({ perna: [[.3, .35], [-.12, .25]], braco: [[-.55, .6], [1.75 + S(t * 9) * .1, .75 + S(t * 9) * .5]], inc: -.12, cab: .08, q: 0, boca: .5 }),
  senta: t => ({ perna: [[2.25, 2.15], [1.15 + S(t * 2) * .06, .95 + S(t * 2.3) * .16]], braco: [[-.95, .25], [1.65, 1.15]], inc: -.2, cab: S(t * 1.1) * .07, q: 1, sentado: 1 }),
  segura: (t, k = 0) => ({ perna: [[.42, .5], [-.12, .35]], braco: [[1.5 + k * .3, .55], [1.3 + k * .3, .6]], inc: -.16 + k * .05, cab: -.1, q: 0 }),
  susto: t => ({ perna: [[.5, .9], [-.05, .8]], braco: [[-2.1 + S(t * 40) * .05, 1.5], [1.5 + S(t * 37) * .05, 1.1]], inc: -.32, cab: .1 + S(t * 44) * .03, q: 1, boca: .9, vento: -.4 }),
};
const vai = (x, y, a, l) => [x + S(a) * l, y + C(a) * l]; const COXA = 64, CAN = 74, BR = 56, ANTE = 52, TR = 66;
const mm = (a, b, u) => a + (b - a) * u, mis = (a, b, u) => a.map((v, i) => mm(v, b[i], u));
/* mistura duas poses, para nada pular de quadro em quadro */
export function mistura(a, b, u) { if (u <= 0 || !a) return b && u > 0 ? b : a || b; if (u >= 1) return b; return { ...b, perna: a.perna.map((p, i) => mis(p, b.perna[i], u)), braco: a.braco.map((p, i) => mis(p, b.braco[i], u)), inc: mm(a.inc || 0, b.inc || 0, u), cab: mm(a.cab || 0, b.cab || 0, u), ar: mm(a.ar || 0, b.ar || 0, u), vento: mm(a.vento || 0, b.vento || 0, u), boca: mm(a.boca || 0, b.boca || 0, u), q: u > .5 ? b.q : a.q }; }
export function boneco(p, { s = 500, w = 1.9, boca = 0, olho = [0, 0], pisca = false, vento = 0 } = {}) {
  const inc = p.inc || 0, P = p.perna.map(([a, k], i) => { const j = vai(i ? 0 : 0, 0, a, COXA), t = vai(...j, a - k, CAN), g = Math.min(2.1, Math.max(1.05, PI / 2 + (a - k) * .5 + .12)); return { j, t, g, p: vai(...t, g, 45), c: vai(...t, g - 1.75, 13) }; });
  const ch = Math.max(...P.map(o => Math.max(o.t[1] + 5, o.p[1], o.c[1]))), y0 = p.sentado ? 0 : -ch - (p.ar || 0); const O = o => o.map((v, i) => i % 2 ? v + y0 : v), L = (q, k, o) => risco(q, s + k, { w, ...o });
  const n = [S(inc) * TR, -C(inc) * TR], bar = [n[0] * .5 - C(inc) * 11, n[1] * .5 - S(inc) * 11], om = [n[0] - C(inc) * 8, n[1] - S(inc) * 8 + 2], om2 = [n[0] + C(inc) * 8, n[1] + S(inc) * 8 + 1];
  const braco = (i, k) => { const [a, e] = p.braco[i], o = i ? om2 : om, j = vai(...o, a - inc * .3, BR), m = vai(...j, a - inc * .3 + e, ANTE), g = a - inc * .3 + e; L(O([...o, ...j, ...m]), k); L(O([o[0] + (i ? 1 : 4), o[1] + 11, ...j]), k + 1); const d = z => vai(...m, g + z[0], z[1]); L(O([...m, ...d([.75, 17]), ...m, ...d([.1, 20]), ...m, ...d([-.6, 17])]), k + 2, { passo: 30 }); };
  const perna = (i, k) => { const o = P[i], a = p.perna[i][0]; L(O([0, 0, ...o.j, ...o.t]), k); L(O([-2 + i * 2, 8, ...vai(...o.j, a - PI / 2 + PI, i ? 6 : -6)]), k + 1); L(O([...o.t, ...o.p, ...o.c]), k + 2); };
  braco(0, 0); perna(1, 10); perna(0, 20); L(O([...om, ...bar, 0, 0]), 30); L(O([...om2, 0, 0]), 31); braco(1, 40);
  const H = CAB[p.q || 0], v = (p.vento || 0) + vento, ab = Math.max(boca, p.boca || 0), pes = [n[0] + S(inc) * 4, n[1] - C(inc) * 3];
  com(pes[0], pes[1] + y0, (p.cab || 0) + (p.q === 2 ? inc * .35 - .22 : inc * .5 + .06), 1, () => {
    const h0 = H[0].slice(); h0[0] -= v * 16; h0[1] += Math.abs(v) * 6 - v * 10; h0[2] -= v * 8; h0[3] += v * 14; risco(h0, s + 50, { w, falha: .03 });
    if (pisca) { const e = H[1], f = H[6]; risco([e[0], (e[1] + e[11]) / 2, e[8] - 4, (e[1] + e[11]) / 2 + 5, e[6], (e[1] + e[9]) / 2], s + 51, { w }); risco([f[0], f[1] + 11, f[4], f[5] + 9], s + 56, { w }); } else { const d = q => q.map((x, i) => x + olho[i % 2] * 5); risco(H[1], s + 51, { w: w * .92 }); risco(d(H[2]), s + 52, { w: w * .72, passo: 30 }); for (let i = 3; i < 6; i++) { const q = H[i].slice(); q[0] += olho[0] * 5; q[1] += olho[1] * 5; risco(q, s + 50 + i, { w: w * .62 }); } risco(H[6], s + 56, { w: w * .92 }); risco(d(H[7]), s + 57, { w: w * .72, passo: 30 }); }
    risco(H[8], s + 58, { w: w * 1.3 }); const b = H[9].slice(); b[3] += ab * 15; risco(b, s + 59, { w: w * .92 }); if (ab > .45) risco([b[0] + 9, b[1] + 6, (b[0] + b[4]) / 2, b[1] + 9, b[4] - 8, b[5] + 6], s + 60, { w: w * .62 });
  });
}
