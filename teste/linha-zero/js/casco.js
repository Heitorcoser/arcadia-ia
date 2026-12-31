// Capacete e colete: o capacete é peça solta de verdade (resvala, amassa, fura, entorta na cabeça, voa e rola no chão); a placa do colete segura alguns tiros, racha e acaba. As marcas ficam presas em cada peça.
import { lim, acaso, chega } from './nucleo.js'; import { Corpo, qm, gv, giro, eixo } from './corpo.js';
export const OSSO = 61, COL = 156; // o capacete tem lugar próprio na textura dos ossos, depois das feridas (3 casas a partir da 183)
const un = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); }, r = (a = 1) => (acaso() - .5) * 2 * a, inv = q => [-q[0], -q[1], -q[2], q[3]];
export const PIV = q => q > 2 ? [0, 1.655, .045] : [0, 1.724, -.02]; // meio do capacete no corpo em repouso
const PT = [[0, -.045, -.135], [0, -.060, .122], [-.112, -.066, 0], [.112, -.066, 0], [0, .112, 0], [0, .062, -.098], [0, .062, .096], [-.086, .060, 0], [.086, .060, 0]];
// separa o capacete da malha: vértices dele passam a seguir só o osso novo
export function separa(m, q) {
  if (!m.O || m.cap || q < 0) return; const n = m.n, C = m.cap = new Uint8Array(n), y0 = q > 2 ? 1.49 : 1.55, X = i => m.lo[0] + m.e[0] * m.P[i * 4] / 65535, Y = i => m.lo[1] + m.e[1] * m.P[i * 4 + 1] / 65535; for (let i = 0; i < n; i++) { const u = m.uo[0] + m.ue[0] * m.U[i * 2] / 65535, v = m.uo[1] + m.ue[1] * m.U[i * 2 + 1] / 65535; if (u <= .503 && v >= .497 && Y(i) > y0 && Math.abs(X(i)) < .13) C[i] = 1; }
  if (q == 0) { // o primeiro usa óculos de proteção presos no capacete: ilhas soltas acima da testa
    const pai = new Int32Array(n).map((_, i) => i), f = a => { while (pai[a] != a) a = pai[a] = pai[pai[a]]; return a; }, M = new Map(); for (let i = 0; i < n; i++) { const k = m.P[i * 4] + '_' + m.P[i * 4 + 1] + '_' + m.P[i * 4 + 2]; M.has(k) ? pai[f(i)] = f(M.get(k)) : M.set(k, i); } for (let i = 0; i < m.ni; i += 3) { const a = f(m.I[i]); pai[f(m.I[i + 1])] = a; pai[f(m.I[i + 2])] = a; } const lo = new Float32Array(n).fill(9); for (let i = 0; i < n; i++) { const a = f(i); lo[a] = Math.min(lo[a], Y(i)); } for (let i = 0; i < n; i++) if (lo[f(i)] > 1.70) C[i] = 1; }
  for (let i = 0; i < n; i++) if (C[i]) { m.O[i * 4] = OSSO; m.O[i * 4 + 1] = m.O[i * 4 + 2] = m.O[i * 4 + 3] = 0; m.W[i * 4] = 255; m.W[i * 4 + 1] = m.W[i * 4 + 2] = m.W[i * 4 + 3] = 0; }
}
// chamado por Corpo.escreve: a cabeça já está escrita, o capacete a segue, torto se levou pancada, ou some
export function escreveCap(C, A, o) {
  const h = o + C.E.i.Head * 12, k = o + OSSO * 12; if (C.semCap) { A.fill(0, k, k + 12); const R = C.R, b = C.E.i.Head * 3; for (let a = 0; a < 3; a++) A[k + a * 4 + 3] = A[h + a * 4] * R[b] + A[h + a * 4 + 1] * R[b + 1] + A[h + a * 4 + 2] * R[b + 2] + A[h + a * 4 + 3]; return; }
  const q = C.capQ; if (!q) { A.copyWithin(k, h, h + 12); return; } const p = C.capP, X = gv(q, 0, 1, 0, 0), Y = gv(q, 0, 0, 1, 0), Z = gv(q, 0, 0, 0, 1), t = gv(q, 0, -p[0], -p[1], -p[2]).map((v, i) => v + p[i]); for (let a = 0; a < 3; a++) { const u = A[h + a * 4], v = A[h + a * 4 + 1], w = A[h + a * 4 + 2]; A[k + a * 4] = u * X[0] + v * X[1] + w * X[2]; A[k + a * 4 + 1] = u * Y[0] + v * Y[1] + w * Y[2]; A[k + a * 4 + 2] = u * Z[0] + v * Z[1] + w * Z[2]; A[k + a * 4 + 3] = u * t[0] + v * t[1] + w * t[2] + A[h + a * 4 + 3]; }
}
Corpo.prototype.junto = function (A, o) { escreveCap(this, A, o); }; // corpo.js não importa este arquivo: o Studio não aceita dois arquivos que se importam
const novoCap = () => ({ vida: 1, M: [] });
export class Casco {
  constructor(j) { this.j = j; this.L = []; }
  de(s) { return s.eq ||= { cap: novoCap(), f: 1, t: 1, M: [] }; }
  // raio contra as faces do capacete em repouso: primeiro ponto e o lado para onde a face olha
  face(s, f) {
    const V = this.j.vida.malha(s.qi), { P, K: I } = V, v = f.v, o = f.r.map((x, i) => x - v[i] * .3); let m = 1e9, N = null; for (let i = 0; i < I.length; i += 3) { const A = I[i] * 3, B = I[i + 1] * 3, D = I[i + 2] * 3, e = [P[B] - P[A], P[B + 1] - P[A + 1], P[B + 2] - P[A + 2]], g = [P[D] - P[A], P[D + 1] - P[A + 1], P[D + 2] - P[A + 2]], p = [v[1] * g[2] - v[2] * g[1], v[2] * g[0] - v[0] * g[2], v[0] * g[1] - v[1] * g[0]], d = e[0] * p[0] + e[1] * p[1] + e[2] * p[2]; if (Math.abs(d) < 1e-10) continue; const t = [o[0] - P[A], o[1] - P[A + 1], o[2] - P[A + 2]], u = (t[0] * p[0] + t[1] * p[1] + t[2] * p[2]) / d; if (u < 0 || u > 1) continue; const q = [t[1] * e[2] - t[2] * e[1], t[2] * e[0] - t[0] * e[2], t[0] * e[1] - t[1] * e[0]], w = (v[0] * q[0] + v[1] * q[1] + v[2] * q[2]) / d; if (w < 0 || u + w > 1) continue; const k = (g[0] * q[0] + g[1] * q[1] + g[2] * q[2]) / d; if (k > 0 && k < m) { m = k; N = [e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]]; } }
    if (!N || m > .62) return null; const pt = o.map((x, i) => x + v[i] * m); if (m - .3 > .035 && f.g !== .12) return null; // rosto ou nuca antes do capacete
    const c = PIV(s.qi); let n = un(N); const fora = un(pt.map((x, i) => x - c[i] + (i == 1 ? .05 : 0))); n = un(fora.map((x, i) => x * .75 + (n[0] * fora[0] + n[1] * fora[1] + n[2] * fora[2] < 0 ? -n[i] : n[i]) * .45)); return { p: pt, n };
  }
  // devolve null quando a proteção não estava no caminho; {para:1} quando segurou; {passa: força que sobra}; ric = novo rumo da bala no espaço do corpo
  protege(s, parte, f, forca, bala) {
    const e = this.de(s), v = f.v; if (parte == 'cabeca') {
      if (s.C.semCap || !e.cap) return null; const h = this.face(s, f); if (!h) return null; const cs = lim(-(v[0] * h.n[0] + v[1] * h.n[1] + v[2] * h.n[2]), .02, 1), k = forca * cs ** 1.15, lm = .50 * (.55 + .45 * e.cap.vida) * (.85 + acaso() * .35), fura = k > lm; e.cap.vida = lim(e.cap.vida - (fura ? .45 : .22) * lim(forca, .2, 1.4)); const T = un(v.map((x, i) => x + h.n[i] * cs)); this.marca(e.cap.M, { t: fura ? 0 : cs < .5 ? 1 : 2, r: h.p, n: fura || cs >= .5 ? h.n : T, tam: fura ? .0052 + forca * .0012 : .006 + forca * .003, sem: acaso(), larga: cs < .5 ? .035 + .03 * acaso() : 0 }, 4);
      const ric = fura ? null : un(v.map((x, i) => x + h.n[i] * (cs * (1.1 + acaso() * .35)) + r(.05))); return { cap: 1, cs, fura, k, passa: fura ? forca * .62 : 0, ric: cs < .72 ? ric : null, e: .5 * (1 - cs * .6) };
    }
    if (parte != 'peito' && parte != 'barriga') return null; const m = s.qi > 2 ? .945 : 1, y = f.r[1] / m, lado = v[2] > 0 ? 'f' : 't'; if (Math.abs(v[2]) < .32 || Math.abs(f.r[0]) > .150 * m || y < 1.075 || y > 1.435) return null; const de = lado == 'f' ? 1 : 1, vida = e[lado], custo = lim(.05 + .29 * forca * forca ** .35, .05, 1.2) * (.85 + acaso() * .3), n = [0, .05, lado == 'f' ? -1 : 1]; if (vida <= 0) return null; e[lado] = Math.max(0, vida - custo); const passa = forca > 2.6 ? forca * .62 : vida < custo ? forca * lim(1 - vida / custo * .6, .3, .9) : 0;
    this.marca(e.M, { t: passa ? 4 : 3, r: f.r, n, tam: .0055 + Math.min(forca, 1.6) * .0028, sem: acaso(), larga: 1 - e[lado] }, 5); return { placa: lado, acabou: e[lado] <= 0 && vida > 0, passa, k: forca };
  }
  marca(M, o, mx) { M.push(o); if (M.length > mx) M.shift(); }
  // o que o corpo sente sem ser furado
  pancada(s, sd, q, forca, d) {
    const k = lim(forca * (q.cap ? .35 + .65 * q.cs : .8), .1, 1.4); sd.abala(q.cap ? 'cabeca' : 'peito', k); if (q.cap) { const C = s.C, L = this.j.vida.repouso(s, C.E.i.Head, [0, 0, 0], d)[1]; s.capV = [L[2] * k * 9 + r(1.5), r(6) * k, -L[0] * k * 9 + r(1.5)]; C.capP = [0, PIV(s.qi)[1] - .02, PIV(s.qi)[2]]; C.capQ ||= [0, 0, 0, 1]; s.capA ||= [0, 0, 0]; const solta = acaso() < (q.fura ? .42 : .16 + (1 - q.cs) * .4) * lim(forca * 1.2, .3, 1) + ((s.soltoCap = (s.soltoCap || 0) + 1) - 1) * .25; if (solta) this.tira(s, d, 1.2 + k * 2.6); }
  }
  // o capacete sai da cabeça e vira coisa do mundo
  tira(s, d = [0, 0, 0], f = 1, cai = 0) {
    const G = this.j.gente, C = s.C, e = this.de(s); if (C.semCap || !e.cap) return null; const I = C.E.i.Head, c = PIV(s.qi), w = this.j.vida.mundo(s, I, c), cap = e.cap; e.cap = null; C.semCap = 1; s.posto = 0; s.dormiu = 0; if (s.sd) s.sd.mudou = 1; const li = G.linhaNova(); if (li === undefined) { if (this.L.length) { this.fora(0); } return null; } if (this.L.length > 11) this.fora(0);
    const es = 1 + ((s.sem * 5.37) % 1 - .5) * .075, q = [0, 0, 0, 0]; qm(q, 0, [0, Math.sin(s.yaw / 2), 0, Math.cos(s.yaw / 2)], 0, C.D, I * 4); if (C.capQ) { const t = [...q]; qm(q, 0, t, 0, C.capQ, 0); } const v = [d[0] * f + r(.4), .9 + f * .45 + acaso() * .5, d[2] * f + r(.4)], g = [d[2] * f * 4 + r(3), r(4), -d[0] * f * 4 + r(3)]; if (cai) { v[1] = .2; for (let i = 0; i < 3; i++) g[i] *= .5; }
    const o = { linha: li, qi: s.qi, lado: s.lado, sem: s.sem, lama: s.lama || .5, masc: 0, ceu: s.ceu ?? 1, x: w[0], yv: w[1], z: w[2], yaw: 0, e: es, cap, q, X: new Float32Array(27), A: new Float32Array(27), ch: new Float32Array(9), t: 0, vivo: 1, par: 0, resto: 0 }, h = 1 / 120; PT.forEach((p, i) => { const u = gv(q, 0, p[0] * es, p[1] * es, p[2] * es), vv = [v[0] + g[1] * u[2] - g[2] * u[1], v[1] + g[2] * u[0] - g[0] * u[2], v[2] + g[0] * u[1] - g[1] * u[0]]; for (let a = 0; a < 3; a++) { o.X[i * 3 + a] = w[a] + u[a]; o.A[i * 3 + a] = w[a] + u[a] - vv[a] * h; } }); this.L.push(o); this.escreve(o); return o;
  }
  fora(i) { const o = this.L.splice(i, 1)[0]; if (o && !this.j.gente.livre.includes(o.linha)) this.j.gente.livre.push(o.linha); }
  // põe na cabeça um que estava no chão; o de antes fica no lugar
  veste(s, o) { const i = this.L.indexOf(o); if (i < 0) return; if (this.de(s).cap) this.tira(s, [0, 0, 0], .3, 1); const k = this.L.indexOf(o); if (k >= 0) this.fora(k); const e = this.de(s); e.cap = o.cap; s.soltoCap = 0; s.C.semCap = 0; s.C.capQ = null; s.capA = null; s.capV = null; s.posto = 0; if (s.sd) s.sd.mudou = 1; this.j.som?.toca('faixa', { v: .5, dentro: s.fp ? 1 : 0, p: s.fp ? undefined : [s.x, s.yv + 1.6, s.z], ref: 3, max: 30 }); }
  quadro(dt) {
    for (const s of this.j.gente.L) if (s.capV) { // balança em cima da cabeça e para um pouco torto
      const a = s.capA, v = s.capV; let m = 0; for (let i = 0; i < 3; i++) { v[i] += (-a[i] * 210 - v[i] * 15) * dt; a[i] = lim(a[i] + v[i] * dt, -.42, .42); m = Math.max(m, Math.abs(v[i])); } const t = [0, 1, 2].map(i => a[i] + ((s.torto ||= [r(.09), r(.14), r(.10)])[i])), l = Math.hypot(...t) || 1e-4; s.C.capQ = eixo(t[0] / l, t[1] / l, t[2] / l, l); s.posto = 0; s.dormiu = 0; if (m < .02 && Math.abs(a[0]) + Math.abs(a[1]) + Math.abs(a[2]) < .01) s.capV = null; }
    for (const o of this.L) { if (!o.vivo) { /* o que segurava pode ter saído (carro que andou, porta que abriu): confere e volta a cair */ if ((o.tv = (o.tv || 0) + dt) < .4) continue; o.tv = 0; let ap = 0; for (let i = 0; i < 9 && !ap; i++) if (this.j.col.piso(o.X[i * 3], o.X[i * 3 + 1] + .03, o.X[i * 3 + 2], .25) > o.X[i * 3 + 1] - .05) ap = 1; if (ap) continue; o.vivo = 1; o.par = 0; o.A.set(o.X); } o.t += dt; this.fisica(o, Math.min(dt, .05)); this.escreve(o); }
  }
  fisica(o, dt) {
    const { X, A, ch } = o, col = this.j.col, h = 1 / 120, N = 9; for (let i = 0; i < N; i++) ch[i] = col.piso(X[i * 3], X[i * 3 + 1], X[i * 3 + 2], .25) + .008; o.resto += dt; let mx = 0; while (o.resto >= h) { o.resto -= h; for (let i = 0; i < N; i++) { const j = i * 3; for (let a = 0; a < 3; a++) { const x = X[j + a], v = (x - A[j + a]) * .9992; A[j + a] = x; X[j + a] = x + lim(v, -.15, .15); } X[j + 1] -= 9.81 * h * h; }
      for (let it = 0; it < 5; it++) { for (let i = 0; i < N; i++) for (let k = i + 1; k < N; k++) { const a = i * 3, b = k * 3, x = X[b] - X[a], y = X[b + 1] - X[a + 1], z = X[b + 2] - X[a + 2], d = Math.sqrt(x * x + y * y + z * z) || 1e-6, f = (d - (D0[i * N + k] * o.e)) / d * .5; X[a] += x * f; X[a + 1] += y * f; X[a + 2] += z * f; X[b] -= x * f; X[b + 1] -= y * f; X[b + 2] -= z * f; }
        for (let i = 0; i < N; i++) { const j = i * 3; if (X[j + 1] < ch[i]) { const vy = X[j + 1] - A[j + 1]; X[j + 1] = ch[i]; if (it == 4) { const q = -vy / h; if (q > 1.1 && o.t - (o.ts || -1) > .09 && (o.nb = (o.nb || 0) + 1) < 7) { o.ts = o.t; this.j.som?.toca('capacete', { p: [X[j], ch[i], X[j + 2]], v: lim(q * .11, .08, .5), ref: 3, max: 36, tom: .72 + acaso() * .1, solto: .1 }); } A[j + 1] = X[j + 1] - (q > .5 ? q * h * .34 : 0); A[j] += (X[j] - A[j]) * .30; A[j + 2] += (X[j + 2] - A[j + 2]) * .30; } } } }
      for (let i = 0; i < N * 3; i++) mx = Math.max(mx, Math.abs(X[i] - A[i]) / h); }
    let c = [0, 0, 0]; for (const i of [2, 3]) for (let a = 0; a < 3; a++) c[a] += X[i * 3 + a] / 2; const x = [0, 1, 2].map(a => X[9 + a] - X[6 + a]), up = [0, 1, 2].map(a => X[12 + a] - c[a]); o.q = giro([1, 0, 0], [0, 1, 0], x, up); const u = gv(o.q, 0, 0, -.066 * o.e, 0); o.x = c[0] - u[0]; o.yv = c[1] - u[1]; o.z = c[2] - u[2]; const p = this._p ||= { x: 0, y: 0, z: 0 }; p.x = o.x; p.y = o.yv - .1; p.z = o.z; if (col.empurra(p, .13, .25, .05)) { const dx = p.x - o.x, dz = p.z - o.z; if (dx * dx + dz * dz < .16) { for (let i = 0; i < N; i++) { X[i * 3] += dx; X[i * 3 + 2] += dz; A[i * 3] += dx * 1.25; A[i * 3 + 2] += dz * 1.25; } o.x += dx; o.z += dz; } } if (mx < .08) { if ((o.par += dt) > .5) o.vivo = 0; } else o.par = 0;
  }
  escreve(o) {
    const G = this.j.gente, A = G.A, W = G.W * 4 * o.linha, k = W + OSSO * 12, q = o.q, c = PIV(o.qi), X = gv(q, 0, 1, 0, 0), Y = gv(q, 0, 0, 1, 0), Z = gv(q, 0, 0, 0, 1), t = gv(q, 0, -c[0], -c[1], -c[2]); A.fill(0, W, W + G.W * 4); for (let a = 0; a < 3; a++) { A[k + a * 4] = X[a]; A[k + a * 4 + 1] = Y[a]; A[k + a * 4 + 2] = Z[a]; A[k + a * 4 + 3] = t[a]; } let n = 0; for (const m of o.cap.M) poeMarca(A, W, n++, m); A.set([n, 0, 0, 0], W + 180 * 4); G.os.needsUpdate = true;
  }
  // o que está no chão perto de onde a pessoa olha
  olha(o, d) { let R = null, mm = .34; for (const c of this.L) { const v = [c.x - o.x, c.yv - o.y, c.z - o.z], t = v[0] * d.x + v[1] * d.y + v[2] * d.z; if (t < .3 || t > 2.7) continue; const e = Math.hypot(v[0] - d.x * t, v[1] - d.y * t, v[2] - d.z * t); if (e < mm) { mm = e; R = c; } } return R; }
}
const D0 = new Float32Array(81); PT.forEach((a, i) => PT.forEach((b, k) => { D0[i * 9 + k] = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }));
// tipo na placa de vídeo: 5 furo no capacete, 6 sulco, 7 amassado, 8 placa segurou, 9 placa vazou
export function poeMarca(A, L, n, m) { const o = L + (COL + n * 3) * 4; A.set([...m.r, m.tam], o); A.set([...m.n, m.larga || 0], o + 4); A.set([5 + m.t, m.tam, m.sem, 0], o + 8); }
