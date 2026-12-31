// O corpo que leva o tiro em pé. A bala empurra pouco: o que se vê é o tranco no lugar certo, o reflexo que encolhe e o passo que tenta não cair.
// Cada soldado tem molas: tronco (3 giros), pescoço (3 giros), quadril (2 lados) e joelho. O tranco vem do braço de alavanca: onde pegou vezes para onde a bala ia. Por isso tiro no ombro gira o ombro, na barriga dobra, na perna cede.
import { lim, acaso, chega } from './nucleo.js'; import { eixo, agacho, qm } from './corpo.js';
const mola = (p, i, alvo, w, z, dt) => { p.v[i] += ((alvo - p.a[i]) * w * w - 2 * z * w * p.v[i]) * dt; p.a[i] += p.v[i] * dt; };
export function pancada(s, parte, d, forca, r, o = {}) {
  const c = Math.cos(s.yaw), n = Math.sin(s.yaw), x = d[0] * c - d[2] * n, y = d[1] || 0, z = d[0] * n + d[2] * c, p = s.pc ||= { a: new Float32Array(8), v: new Float32Array(8), t: 9 }, f = lim(forca, .2, 1.5) * (.8 + acaso() * .45), v = p.v; const perna = parte.startsWith('perna'), braco = parte.startsWith('braco'), cab = parte == 'cabeca', E = /E$/.test(parte) ? -1 : 1, lado = perna || braco ? E : r ? Math.sign(r[0]) || 1 : acaso() < .5 ? 1 : -1;
  const rx = r ? lim(r[0], -.19, .19) : lado * .08, h = perna ? -.3 : r ? lim(r[1] - .95, .02, .5) : .3, k = braco ? 1.05 : 1;
  if (cab) { v[3] += z * 9 * f; v[4] += -x * 5 * f + (acaso() - .5) * 5; v[5] += -x * 9 * f; v[0] += z * 1.6 * f; v[2] += -x * 1.6 * f; }
  else if (perna) { v[1] += lado * 1.2 * f * (z < 0 ? -1 : 1); v[0] += -2.2 * f; v[2] += -lado * 1.9 * f; v[6] += -x * .1 * f; v[7] += -z * .12 * f; }
  else { v[0] += h * z * 15 * f * k; v[1] += -rx * z * 62 * f * k + (acaso() - .5) * 1.4; v[2] += -h * x * 15 * f * k - lado * .5; v[3] += -h * z * 9 * f; v[5] += h * x * 9 * f; v[6] += x * .5 * f; v[7] += z * .55 * f; }
  /* reflexo: encolhe para o lado que dói, joelho cede, e aos poucos volta */
  p.t = 0; p.at = .07 + acaso() * .06; p.dur = o.placa ? 1.1 + acaso() * .7 : cab ? .5 + acaso() * .5 : .7 + acaso() * .9; p.lado = lado; p.perna = perna ? E : 0; p.braco = braco && !o.placa ? E : 0; p.enc = (o.placa ? .5 : cab ? .16 : perna ? .3 : braco ? .22 : h < .22 ? .62 : .36) * (.8 + acaso() * .4); p.torto = perna || cab ? .06 : .14 + acaso() * .08; p.baixa = (perna ? .20 + .08 * f : o.placa ? .13 : cab ? .07 : h < .22 ? .15 : .08) * (.85 + acaso() * .3); p.cos = z < -.3 && !perna && !braco ? 1 : 0; p.x = x; p.z = z;
  /* o passo que segura o corpo: para a frente ou para trás vira andar; para o lado escorrega um pouco */
  const e = (o.placa ? 1.15 : cab ? .7 : perna ? .25 : .85) * f; s.v = lim((s.v || 0) * (perna ? .3 : .55) - z * e, -1.6, 4); if (Math.abs(x) > .25 && !perna) { const j = s.jogado ||= [0, 0]; j[0] += d[0] * e * .75; j[1] += d[2] * e * .75; } p.cam = perna ? 0 : .28 + acaso() * .25;
}
// conta das molas: uma vez por passo
export function balanca(s, dt) {
  const p = s.pc; if (!p) return; p.t += dt; const n = Math.max(1, Math.ceil(dt / .012)), h = dt / n, k = p.t < p.at ? 0 : p.t < p.at + .16 ? (p.t - p.at) / .16 : p.t < p.at + p.dur ? 1 : Math.max(0, 1 - (p.t - p.at - p.dur) / .7), q = k * k * (3 - 2 * k), ar = p.cos && p.t < .3 ? .22 : 0;
  for (let i = 0; i < n; i++) { mola(p, 0, -p.enc * q + ar, 12.5, .48, h); mola(p, 1, p.lado * p.torto * q * (p.z < 0 ? -1 : 1), 12.5, .46, h); mola(p, 2, -p.lado * p.torto * .9 * q, 12.5, .5, h); mola(p, 3, p.enc * .35 * q - .10 * q, 17, .45, h); mola(p, 4, 0, 17, .45, h); mola(p, 5, p.lado * .06 * q, 17, .45, h); mola(p, 6, p.perna ? -p.perna * .055 * q : 0, 10, .6, h); mola(p, 7, 0, 10, .6, h); }
  for (let i = 0; i < 6; i++) p.a[i] = lim(p.a[i], i == 1 ? -.85 : -.75, i == 1 ? .85 : .6); const g = p.perna ? lim(p.t / .09) * Math.max(0, 1 - Math.max(0, p.t - .16) / (p.dur * .8)) : q; p.b = chega(p.b || 0, p.baixa * g, p.perna ? 22 : 12, dt); p.sol = p.braco ? chega(p.sol || 0, p.t < p.dur * .75 ? 1 : 0, p.t < .3 ? 18 : 5, dt) : 0; if (p.t > p.at + p.dur + 1.3) s.pc = null;
}
// antes de o corpo ser montado: giros da espinha e do pescoço, quadril fora do lugar
export function entorta(s, c) { const p = s.pc, a = p.a, I = c.E.i; for (const i of [1, 2, 3]) { const q = [0, 0, 0, 0]; qm(q, 0, eixo(0, 1, 0, a[1] / 3), 0, eixo(a[0], 0, a[2], Math.hypot(a[0], a[2]) / 3), 0); c.mais(i, q); } for (const [i, k] of [[I.Neck, .45], [I.Head, .55]]) { const q = [0, 0, 0, 0]; qm(q, 0, eixo(0, 1, 0, a[4] * k), 0, eixo(a[3], 0, a[5], Math.hypot(a[3], a[5]) * k), 0); c.mais(i, q); } c.pel[0] += a[6]; c.pel[2] += a[7]; }
// depois de montado: o joelho cede sem o pé sair do lugar
export function cede(s, c) { const p = s.pc; if (p.b > .006) agacho(c, p.b); }
// a mão do braço ferido larga a arma por um instante e o braço pende para onde a bala levou
export function solta(s, c, n, H, u) { const p = s.pc, x = n == 'L' ? -1 : 1; if (!p?.sol || p.braco != x) return H; const k = p.sol, a = [c.P[u] + x * .10 + p.x * .16, c.P[u + 1] - .44, c.P[u + 2] - .10 + p.z * .16]; return H.map((v, i) => v + (a[i] - v) * k); }
