// Escuridão · estúdio: instrumentos e efeitos feitos só com conta (nenhuma gravação ou amostra de terceiros).
export const SR = 44100;
const PI2 = Math.PI * 2, { sin, cos, exp, pow, min, max, floor, tanh, random, sqrt, abs, tan } = Math;
export const hz = n => 440 * pow(2, (n - 69) / 12);
let sm = 1234567; export const semear = n => { sm = n | 0; };
export const rnd = () => { sm = (sm + 0x6D2B79F5) | 0; let t = Math.imul(sm ^ (sm >>> 15), 1 | sm); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const ru = () => rnd() * 2 - 1;

// ---------- blocos ----------
const blep = (t, dt) => t < dt ? (t /= dt, t + t - t * t - 1) : t > 1 - dt ? (t = (t - 1) / dt, t * t + t + t + 1) : 0;
export class Filtro { // SVF: lp, bp, hp
  constructor(f = 1000, q = .7) { this.a = this.b = 0; this.poe(f, q); }
  poe(f, q = .7) { const g = tan(Math.PI * min(f, SR * .45) / SR); this.k = 1 / q; this.a1 = 1 / (1 + g * (g + this.k)); this.a2 = g * this.a1; this.a3 = g * this.a2; }
  roda(x) { const v3 = x - this.b, v1 = this.a1 * this.a + this.a2 * v3, v2 = this.b + this.a2 * this.a + this.a3 * v3; this.a = 2 * v1 - this.a; this.b = 2 * v2 - this.b; this.bp = v1; this.lp = v2; this.hp = x - this.k * v1 - v2; return v2; }
}
// envelope ADSR em segundos, avaliado no tempo t de uma nota com duração d
const adsr = (t, d, a, dc, s, r) => { let v = t < a ? t / a : t < a + dc ? 1 - (1 - s) * (t - a) / dc : s; if (t > d) { const vd = d < a ? d / a : d < a + dc ? 1 - (1 - s) * (d - a) / dc : s; v = vd * max(0, 1 - (t - d) / r); v *= v / (vd || 1); } return v; };
const laco = (B, i0, d, f) => { const n = floor(d * SR), fim = min(B.length, i0 + n); for (let i = max(0, i0), k = i - i0; i < fim; i++, k++) B[i] += f(k / SR, k); };

// ---------- instrumentos: (B, i0, nota, duração, força, opções) ----------
export const INST = {
  // onda quadrada de videogame, com vibrato que entra depois
  pulso(B, i0, n, d, v, o = {}) { const f = hz(n), w0 = o.duty ?? .25; let p = 0, lp = new Filtro(o.corte ?? 7000); laco(B, i0, d + .08, t => { const fm = f * (1 + (t > .16 ? sin(PI2 * 5.6 * t) * .006 * min(1, (t - .16) * 5) : 0) + (o.desliza ? -.06 * exp(-t * 30) : 0)), dt = fm / SR; p += dt; if (p >= 1) p--; let s = (p < w0 ? 1 : -1) + blep(p, dt) - blep((p + 1 - w0) % 1, dt); return lp.roda(s - (2 * w0 - 1)) * adsr(t, d, .004, .12, .65, .07) * v * .3; }); },
  // triângulo em degraus, o baixo dos consoles antigos
  tri(B, i0, n, d, v) { const f = hz(n); let p = 0; laco(B, i0, d + .03, t => { p += f / SR; if (p >= 1) p--; const x = p < .5 ? 4 * p - 1 : 3 - 4 * p; return Math.round(x * 7.5) / 7.5 * adsr(t, d, .002, .05, .9, .03) * v * .5; }); },
  // piano: cada nota soma seus harmônicos, levemente desafinados e com duração própria, mais o toque do martelo
  piano(B, i0, n, d, v) {
    const f = hz(n), inh = .00035 * pow(2, (n - 60) / 14), np = min(18, floor(9000 / f)), dur = min(d + .45, 7), T = 5.5 * pow(2, -(n - 48) / 20);
    for (let k = 1; k <= np; k++) {
      const fk = f * k * sqrt(1 + inh * k * k); if (fk > 14000) break; const am = pow(k, -1.25 - (1 - v) * .9) * (k % 7 === 0 ? .25 : 1) * v * .42, dc = 1 / (T / (1 + k * .32)), df = fk * .00035;
      let a = rnd() * PI2, b = rnd() * PI2; const wa = PI2 * (fk - df) / SR, wb = PI2 * (fk + df) / SR, i = max(0, i0), fim = min(B.length, i0 + floor(dur * SR));
      let env = am; const m1 = exp(-dc / SR), sol = i0 + floor(d * SR), m2 = exp(-9 / SR);
      let ca = cos(wa), sa = sin(wa), xa = cos(a), ya = sin(a), cb = cos(wb), sb = sin(wb), xb = cos(b), yb = sin(b);
      for (let j = i; j < fim; j++) { const at = j - i0 < 90 ? (j - i0) / 90 : 1; B[j] += (ya + yb) * .5 * env * at; env *= j > sol ? m2 : m1; let q = xa * ca - ya * sa; ya = xa * sa + ya * ca; xa = q; q = xb * cb - yb * sb; yb = xb * sb + yb * cb; xb = q; }
    }
    const lp = new Filtro(1800 + v * 2500); laco(B, i0, .05, t => lp.roda(ru()) * exp(-t * 110) * v * .13);
  },
  // caixinha de música / sino
  caixinha(B, i0, n, d, v) { const f = hz(n); for (const [r, a, q] of [[1, 1, 2.2], [2.005, .32, 3.5], [3.98, .3, 6], [6.7, .14, 11], [9.2, .06, 18]]) { if (f * r > 16000) continue; const w = PI2 * f * r; laco(B, i0, 2.6, t => sin(w * t) * a * exp(-t * q) * min(1, t * 900) * v * .34); } },
  sino(B, i0, n, d, v) { const f = hz(n); for (const [r, a, q] of [[.5, .5, .5], [1, 1, .7], [1.19, .55, .9], [1.5, .4, 1.1], [2, .5, 1.3], [2.74, .3, 2], [3.76, .2, 3], [5.4, .12, 5]]) { const w = PI2 * f * r * (1 + ru() * .001); laco(B, i0, 5, t => sin(w * t) * a * exp(-t * q) * min(1, t * 500) * v * .24); } },
  // cordas de orquestra: seis serras por nota, ataque lento
  cordas(B, i0, n, d, v, o = {}) { const f = hz(n), at = o.at ?? .09, N = 6, p = [], w = []; for (let k = 0; k < N; k++) { p.push(rnd()); w.push((1 + (k - 2.5) * .0021 + ru() * .0006) * f / SR); } const lp = new Filtro(1), fc = o.corte ?? 2600; lp.poe(min(fc, f * 7 + 700), .6); const fase = rnd() * 6; laco(B, i0, d + .35, t => { const vb = 1 + sin(PI2 * 5.2 * t + fase) * .0032 * min(1, t * 3); let s = 0; for (let k = 0; k < N; k++) { const dt = w[k] * vb; p[k] += dt; if (p[k] >= 1) p[k]--; s += 2 * p[k] - 1 - blep(p[k], dt); } return lp.roda(s) * adsr(t, d, at, .2, .85, .32) * v * .11; }); },
  // violino/violoncelo solo
  arco(B, i0, n, d, v, o = {}) { const f = hz(n); let p = rnd(); const f1 = new Filtro(max(500, f * 1.1), 1.4), f2 = new Filtro(1150, 2.2), f3 = new Filtro(2900, 1.6), rz = new Filtro(4200); laco(B, i0, d + .16, t => { const dt = f * (1 + sin(PI2 * 5.9 * t) * .0075 * min(1, max(0, t - .12) * 4) - .025 * exp(-t * 28)) / SR; p += dt; if (p >= 1) p--; const s = 2 * p - 1 - blep(p, dt) + ru() * .05; f1.roda(s); f2.roda(s); f3.roda(s); return rz.roda(f1.lp * .7 + f2.bp * .5 + f3.bp * .35) * adsr(t, d, .055, .2, .85, .15) * v * .46; }); },
  // coral: vozes desafinadas passando pelos formantes de uma vogal
  coral(B, i0, n, d, v, o = {}) { const f = hz(n), V = { a: [[700, 1], [1150, .55], [2700, .28], [3400, .14]], o: [[420, 1], [800, .5], [2550, .16], [3200, .08]], u: [[320, 1], [640, .3], [2300, .08], [3100, .04]] }[o.vogal ?? 'a'], fs = V.map(([q]) => new Filtro(q * (1 + ru() * .03), 7)), N = 5, p = [], w = [], vb = []; for (let k = 0; k < N; k++) { p.push(rnd()); w.push(f * (1 + ru() * .007) / SR); vb.push([4.6 + rnd() * 1.4, rnd() * 6]); } laco(B, i0, d + .5, t => { let s = 0; for (let k = 0; k < N; k++) { const dt = w[k] * (1 + sin(PI2 * vb[k][0] * t + vb[k][1]) * .007); p[k] += dt; if (p[k] >= 1) p[k]--; s += 2 * p[k] - 1 - blep(p[k], dt); } s += ru() * .35; let r = 0; for (let k = 0; k < fs.length; k++) { fs[k].roda(s); r += fs[k].bp * V[k][1]; } return r * adsr(t, d, o.at ?? .13, .2, .9, .48) * v * .2; }); },
  // órgão de tubos
  orgao(B, i0, n, d, v) { const f = hz(n); for (const [r, a] of [[.5, .5], [1, .9], [2, .7], [3, .35], [4, .45], [6, .22], [8, .25]]) { if (f * r > 12000) continue; const w = PI2 * f * r * (1 + ru() * .0012), h = rnd() * 6; laco(B, i0, d + .12, t => sin(w * t + h) * a * adsr(t, d, .018, .05, .95, .1) * v * .13); } const lp = new Filtro(3000); laco(B, i0, .06, t => lp.roda(ru()) * exp(-t * 60) * v * .05); },
  // corda dedilhada (Karplus-Strong): vira guitarra, violão e baixo
  corda(B, i0, n, d, v, o = {}) {
    const f = hz(n), per = SR / f - .5, N = floor(per), fr = per - N, dl = new Float32Array(N + 2), br = o.brilho ?? .6; let l = 0; for (let i = 0; i < N + 2; i++) { l += ((ru()) - l) * br; dl[i] = l; }
    const pk = floor(N * (o.pos ?? .18)); for (let i = N + 1; i >= pk; i--) dl[i] -= dl[i - pk] * .7; // onde a palheta bate
    const am = o.abafa ? exp(-1 / (SR * .055)) : exp(-1 / (SR * (o.sus ?? 3.5) * min(1.6, 110 / f + .35))), g = pow(am, N), s0 = o.abafa ? .32 : (o.mole ?? .5); let p = 0, z = 0, ap = 0;
    laco(B, i0, d + .09, t => { const j = (p + 1) % (N + 1), x = dl[p] * (1 - fr) + dl[j] * fr; z = x * (1 - s0 * .5) + z * s0 * .5; dl[p] = z * g; p = j; return x * v * (t > d ? max(0, 1 - (t - d) / .08) : 1) * .8; });
  },
  baixo(B, i0, n, d, v) { INST.corda(B, i0, n, d, v * .8, { brilho: .32, pos: .12, sus: 3, mole: .55 }); const w = PI2 * hz(n); laco(B, i0, d + .05, t => sin(w * t) * adsr(t, d, .004, .2, .65, .05) * v * .34); },
  // metais: serra com filtro que abre no ataque
  metal(B, i0, n, d, v, o = {}) { const f = hz(n), p = [rnd(), rnd(), rnd()], w = [1, 1.004, .9965], lp = new Filtro(500, 1.1); laco(B, i0, d + .12, (t, k) => { if (!(k & 15)) lp.poe(min(9000, 300 + f * (1.5 + 5.5 * v * min(1, t * 22) * (.6 + .4 * exp(-t * 4)))), 1.1); const vb = 1 + sin(PI2 * 5.4 * t) * .005 * min(1, max(0, t - .2) * 3) - .02 * exp(-t * 45); let s = 0; for (let q = 0; q < 3; q++) { const dt = f * w[q] * vb / SR; p[q] += dt; if (p[q] >= 1) p[q]--; s += 2 * p[q] - 1 - blep(p[q], dt); } return lp.roda(s) * adsr(t, d, .03, .15, .8, .11) * v * .21; }); },
  // clarinete preguiçoso / sopro
  sopro(B, i0, n, d, v) { const f = hz(n), lp = new Filtro(f * 5 + 500), rz = new Filtro(f * 2, 2); let p = 0; laco(B, i0, d + .1, t => { p += f * (1 + sin(PI2 * 4.9 * t) * .006 * min(1, max(0, t - .2) * 3) - .035 * exp(-t * 22)) / SR; const a = PI2 * p; rz.roda(ru()); return lp.roda(sin(a) + sin(3 * a) * .38 + sin(5 * a) * .17 + sin(2 * a) * .06 + sin(7 * a) * .07 + rz.bp * .13) * adsr(t, d, .045, .1, .85, .09) * v * .3; }); },
  // sanfona
  sanfona(B, i0, n, d, v) { const f = hz(n), p = [rnd(), rnd(), rnd()], w = [1, 1.006, .5], lp = new Filtro(3400); laco(B, i0, d + .06, t => { let s = 0; for (let q = 0; q < 3; q++) { const dt = f * w[q] / SR; p[q] += dt; if (p[q] >= 1) p[q]--; s += (p[q] < .4 ? 1 : -1) + blep(p[q], dt) - blep((p[q] + .6) % 1, dt); } return lp.roda(s) * adsr(t, d, .025, .1, .85, .05) * v * .1; }); },
  // sintetizador grave que mastiga
  mastiga(B, i0, n, d, v, o = {}) { const f = hz(n), p = [rnd(), rnd()], lp = new Filtro(300, 3.5); laco(B, i0, d + .04, (t, k) => { if (!(k & 15)) lp.poe(140 + f * 2 + 2600 * v * exp(-t * (o.q ?? 9)), 3.2); let s = 0; for (let q = 0; q < 2; q++) { const dt = f * (q ? 1.007 : 1) / SR; p[q] += dt; if (p[q] >= 1) p[q]--; s += 2 * p[q] - 1 - blep(p[q], dt); } return tanh(lp.roda(s) * 1.3) * adsr(t, d, .003, .1, .8, .035) * v * .34; }); },
  // tema suave de almofada
  colchao(B, i0, n, d, v) { INST.cordas(B, i0, n, d, v, { at: .5, corte: 1100 }); },
  pizz(B, i0, n, d, v) { INST.corda(B, i0, n, .35, v, { brilho: .4, sus: .35, pos: .3 }); const w = PI2 * hz(n); laco(B, i0, .3, t => sin(w * t) * exp(-t * 14) * v * .25); }
};

// ---------- bateria ----------
const met = [2.0, 3.0, 4.16, 5.43, 6.79, 8.21];
export const BAT = {
  b(B, i, v) { let p = 0; laco(B, i, .38, t => { p += (46 + 150 * exp(-t * 42) + 420 * exp(-t * 240)) / SR; return (tanh(sin(PI2 * p) * 1.7) * exp(-t * 9) + ru() * exp(-t * 320) * .4) * v * .95; }); }, // bumbo
  c(B, i, v) { const h = new Filtro(1500, .7), b = new Filtro(5200, .6); let p = 0; laco(B, i, .3, t => { p += (185 + 90 * exp(-t * 60)) / SR; h.roda(ru()); return (sin(PI2 * p) * exp(-t * 24) * .75 + b.roda(h.hp) * exp(-t * 15) * .8 + h.hp * exp(-t * 90) * .5) * v * .72; }); }, // caixa
  k(B, i, v) { const h = new Filtro(1900, 1.2); laco(B, i, .22, t => { h.roda(ru()); const e = t < .012 ? exp(-t * 200) : t < .024 ? exp(-(t - .012) * 200) : exp(-(t - .024) * 22); return h.bp * e * v * .9; }); }, // palma
  h(B, i, v) { prato(B, i, v * .3, 60, .08, 8200); },
  o(B, i, v) { prato(B, i, v * .3, 11, .4, 7600); },
  r(B, i, v) { prato(B, i, v * .24, 5, .9, 5400); const w = PI2 * 3150; laco(B, i, .5, t => sin(w * t) * exp(-t * 9) * v * .05); },
  p(B, i, v) { prato(B, i, v * .5, 2.1, 2.4, 3600); }, // prato de ataque
  t(B, i, v) { tom(B, i, v, 150); }, g(B, i, v) { tom(B, i, v, 88); }, m(B, i, v) { tom(B, i, v, 116); },
  q(B, i, v) { let p = 0; const l = new Filtro(300); laco(B, i, 1.3, t => { p += (40 + 45 * exp(-t * 20)) / SR; return (tanh(sin(PI2 * p) * 1.6) * exp(-t * 3.6) + l.roda(ru()) * exp(-t * 14) * .9) * v * .95; }); }, // tambor gigante
  s(B, i, v) { const h = new Filtro(6000, .7); laco(B, i, .09, t => { h.roda(ru()); return h.hp * min(1, t * 90) * exp(-t * 38) * v * .3; }); }, // chocalho
  l(B, i, v) { let p = 0; laco(B, i, .07, t => { p += 1720 / SR; return sin(PI2 * p) * exp(-t * 70) * v * .4; }); }, // bloco de madeira / relógio
  x(B, i, v) { const w = PI2 * 58; laco(B, i, .3, t => sin(w * t * (1 + .5 * exp(-t * 30))) * exp(-t * 15) * v * .8); } // coração
};
function prato(B, i, v, q, d, corte) { const h = new Filtro(corte, .8), f = 415 * (1 + ru() * .01); const p = met.map(() => rnd()); laco(B, i, d, t => { let s = 0; for (let k = 0; k < 6; k++) { p[k] += f * met[k] / SR; if (p[k] >= 1) p[k]--; s += p[k] < .5 ? 1 : -1; } h.roda(s * .16 + ru() * .75); return h.hp * exp(-t * q) * min(1, t * 2500) * min(1, (d - t) * 20) * v; }); }
function tom(B, i, v, f) { let p = 0; laco(B, i, .5, t => { p += f * (1 + .7 * exp(-t * 28)) / SR; return (sin(PI2 * p) * exp(-t * 8) + ru() * exp(-t * 70) * .22) * v * .8; }); }

// ---------- efeitos de faixa ----------
export const FXF = {
  // amplificador de guitarra: corta grave, distorce em dobro da taxa e passa pela caixa de som
  distorce(B, g = 9) { const hp = new Filtro(110, .7), pre = new Filtro(850, .6), c1 = new Filtro(4300, .8), c2 = new Filtro(5200, .7), md = new Filtro(1900, 1.1), hp2 = new Filtro(75, .7); let u = 0; for (let i = 0; i < B.length; i++) { hp.roda(B[i]); pre.roda(hp.hp); const x = (hp.hp + pre.bp * .8) * g, a = tanh((x + u) * .5 + .12) - .119, b = tanh(x + .12) - .119; u = x; c1.roda((a + b) * .5); md.roda(c1.lp); hp2.roda(c2.roda(c1.lp + md.bp * .35)); B[i] = hp2.hp * .42; } },
  satura(B, g = 2) { const k = 1 / tanh(g); for (let i = 0; i < B.length; i++) B[i] = tanh(B[i] * g) * k * .7; },
  bits(B, n = 10, sal = 3) { let s = 0; for (let i = 0; i < B.length; i++) { if (i % sal === 0) s = Math.round(B[i] * n) / n; B[i] = s; } },
  corta(B, f, tipo = 'lp', q = .7) { const F = new Filtro(f, q); for (let i = 0; i < B.length; i++) { F.roda(B[i]); B[i] = F[tipo]; } }
};
export function coro(M, L, D, g, larg = .5) { const N = 2048, d = new Float32Array(N); let p = 0; for (let i = 0; i < M.length; i++) { d[p] = M[i]; const l = q => { const a = 500 + 160 * sin(PI2 * .55 * i / SR + q), k = floor(a), f = a - k; return d[(p - k + N * 2) % N] * (1 - f) + d[(p - k - 1 + N * 2) % N] * f; }; L[i] += (M[i] * .7 + l(0) * larg) * g; D[i] += (M[i] * .7 + l(2.4) * larg) * g; p = (p + 1) % N; } }
export function eco(Mi, L, D, seg, ret = .38) { const N = floor(seg * SR), a = new Float32Array(N), b = new Float32Array(N), f = new Filtro(3200), f2 = new Filtro(3200); let p = 0; for (let i = 0; i < Mi.length; i++) { const x = a[p], y = b[p]; L[i] += x; D[i] += y; a[p] = Mi[i] + f.roda(y) * ret; b[p] = f2.roda(x) * .9; p = (p + 1) % N; } }
export function reverb(S, L, D, tam = .84, abafa = .3) { // salão
  const cs = [1557, 1617, 1491, 1422, 1277, 1356, 1188, 1116], as = [225, 556, 441, 341], N = S.length, pre = floor(.018 * SR);
  for (const [saida, de] of [[L, 0], [D, 23]]) {
    const c = cs.map(n => ({ b: new Float32Array(floor((n + de) * 1.25)), p: 0, z: 0 })), a = as.map(n => ({ b: new Float32Array(n + de), p: 0 })), hp = new Filtro(170, .7);
    for (let i = 0; i < N; i++) { const x = i >= pre ? S[i - pre] * .03 : 0; let s = 0; for (let k = 0; k < 8; k++) { const q = c[k], y = q.b[q.p]; q.z = y * (1 - abafa) + q.z * abafa; q.b[q.p] = x + q.z * tam; if (++q.p >= q.b.length) q.p = 0; s += y; } for (let k = 0; k < 4; k++) { const q = a[k], y = q.b[q.p]; q.b[q.p] = s + y * .5; s = y - s; if (++q.p >= q.b.length) q.p = 0; } hp.roda(s); saida[i] += hp.hp * 3; }
  }
}
export function mestre(L, D, alvo = .17) { // volume final: aperta os picos e nivela
  let s = 0, n = 0; for (let i = 0; i < L.length; i += 7) { const e = (L[i] * L[i] + D[i] * D[i]) / 2; if (e > 1e-6) { s += e; n++; } }
  let g = alvo / Math.sqrt(s / max(1, n)), env = 0; const at = exp(-1 / (SR * .004)), re = exp(-1 / (SR * .16)), lim = .5;
  let pico = 0; for (let i = 0; i < L.length; i++) { const x = max(abs(L[i]), abs(D[i])) * g; env = x > env ? at * env + (1 - at) * x : re * env + (1 - re) * x; const k = env > lim ? pow(lim / env, .6) : 1; const sat = z => { z *= g * k; return abs(z) < .6 ? z : Math.sign(z) * (.6 + .36 * tanh((abs(z) - .6) / .36)); }; L[i] = sat(L[i]); D[i] = sat(D[i]); pico = max(pico, abs(L[i]), abs(D[i])); }
  return pico;
}
