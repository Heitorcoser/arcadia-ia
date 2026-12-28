/* Oficina de modelos: sólidos com quina arredondada, cor por vértice e sombra de contato calculada com raios. */
import { uv } from '../js/atlas-mapa.js';
const BR = uv('branco'), BU = (BR[0] + BR[2]) / 2, BV = (BR[1] + BR[3]) / 2;
export const cor = h => { if (Array.isArray(h)) return h; h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
export class Malha {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; this.x = []; this.z = []; this.i = []; }
  get nv() { return this.p.length / 3; }
  vert(p, n, c, u, x, z = 0) { this.p.push(...p); this.n.push(...n); this.c.push(...c); this.u.push(...u); this.x.push(...x); this.z.push(z); return this.nv - 1; }
  junta(o, m) {
    const b = this.nv, M = m || [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
    const det = M[0] * (M[4] * M[8] - M[5] * M[7]) - M[1] * (M[3] * M[8] - M[5] * M[6]) + M[2] * (M[3] * M[7] - M[4] * M[6]);
    // normais pela inversa transposta
    const C = [M[4] * M[8] - M[5] * M[7], M[5] * M[6] - M[3] * M[8], M[3] * M[7] - M[4] * M[6], M[2] * M[7] - M[1] * M[8], M[0] * M[8] - M[2] * M[6], M[1] * M[6] - M[0] * M[7], M[1] * M[5] - M[2] * M[4], M[2] * M[3] - M[0] * M[5], M[0] * M[4] - M[1] * M[3]];
    const s = Math.sign(det) || 1;
    for (let k = 0; k < o.nv; k++) {
      const [x, y, z] = [o.p[k * 3], o.p[k * 3 + 1], o.p[k * 3 + 2]], [a, d, e] = [o.n[k * 3], o.n[k * 3 + 1], o.n[k * 3 + 2]];
      this.p.push(M[0] * x + M[1] * y + M[2] * z + M[9], M[3] * x + M[4] * y + M[5] * z + M[10], M[6] * x + M[7] * y + M[8] * z + M[11]);
      let N = [(C[0] * a + C[1] * d + C[2] * e) * s, (C[3] * a + C[4] * d + C[5] * e) * s, (C[6] * a + C[7] * d + C[8] * e) * s]; const l = Math.hypot(...N) || 1; this.n.push(N[0] / l, N[1] / l, N[2] / l);
    }
    this.c.push(...o.c); this.u.push(...o.u); this.x.push(...o.x); this.z.push(...o.z);
    for (let k = 0; k < o.i.length; k += 3) det < 0 ? this.i.push(o.i[k] + b, o.i[k + 2] + b, o.i[k + 1] + b) : this.i.push(o.i[k] + b, o.i[k + 1] + b, o.i[k + 2] + b);
    return this;
  }
}
export const mul = (A, B) => { const r = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j]; for (let i = 0; i < 3; i++) r[9 + i] = A[i * 3] * B[9] + A[i * 3 + 1] * B[10] + A[i * 3 + 2] * B[11] + A[9 + i]; return r; };
export const T = (x, y, z) => [1, 0, 0, 0, 1, 0, 0, 0, 1, x, y, z];
export const RX = a => [1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0];
export const RY = a => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a), 0, 0, 0];
export const RZ = a => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1, 0, 0, 0];
export const S = (x, y, z) => [x, 0, 0, 0, y, 0, 0, 0, z, 0, 0, 0];
export const M = (...ms) => ms.reduce(mul);
const G = Math.PI / 180;

/* Pincel: guarda a posição atual e as propriedades do material */
export class Peca {
  constructor() { this.m = new Malha(); this.pilha = [[1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]]; this.o = { cor: [200, 200, 200], brilho: 0, lustro: 30, zona: 0 }; }
  get M() { return this.pilha[this.pilha.length - 1]; }
  em(x, y, z, f, r = {}) { let m = mul(this.M, T(x, y, z)); if (r.y) m = mul(m, RY(r.y * G)); if (r.x) m = mul(m, RX(r.x * G)); if (r.z) m = mul(m, RZ(r.z * G)); if (r.s) m = mul(m, Array.isArray(r.s) ? S(...r.s) : S(r.s, r.s, r.s)); this.pilha.push(m); f(this); this.pilha.pop(); return this; }
  tinta(c, lustro, brilho) { this.o.cor = cor(c); if (lustro != null) this.o.lustro = lustro; this.o.brilho = brilho || 0; return this; }
  zona(z) { this.o.zona = z; return this; }
  _x() { return [this.o.brilho, this.o.lustro]; }
  /* caixa com quina arredondada; decal: { frente:'nome' ... } */
  caixa(w, h, d, r = .012, op = {}) {
    const m = new Malha(), H = [w / 2, h / 2, d / 2]; r = Math.min(r, H[0], H[1], H[2]); const passo = op.passo || .42, X = this._x();
    const lin = k => { const a = H[k], b = a - r, n = Math.max(1, Math.ceil(2 * b / passo)), L = r > 0 ? [-a] : []; for (let i = 0; i <= n; i++) L.push(-b + 2 * b * i / n); if (r > 0) L.push(a); return L; };
    const faces = [['frente', 2, 1, 0, 1], ['tras', 2, -1, 0, 1], ['dir', 0, 1, 2, 1], ['esq', 0, -1, 2, 1], ['cima', 1, 1, 0, 2], ['baixo', 1, -1, 0, 2]];
    for (const [nome, ax, sg, ua, va] of faces) {
      if (op.sem && op.sem.includes(nome)) continue;
      const dn = op[nome], q = dn ? uv(...[].concat(dn)) : null, c = (op.cores && op.cores[nome]) ? cor(op.cores[nome]) : this.o.cor, U = lin(ua), V = lin(va), b = m.nv;
      let flipU = (nome === 'tras' || nome === 'dir') ? -1 : 1, flipV = nome === 'cima' ? -1 : 1;
      for (const v of V) for (const u of U) {
        const P = [0, 0, 0]; P[ax] = H[ax] * sg; P[ua] = u; P[va] = v;
        const I = P.map((x, k) => Math.max(-(H[k] - r), Math.min(H[k] - r, x))); let N = P.map((x, k) => x - I[k]); const l = Math.hypot(...N); if (l < 1e-9) { N = [0, 0, 0]; N[ax] = sg; } else N = N.map(x => x / l);
        const pos = l < 1e-9 ? P : I.map((x, k) => x + N[k] * r);
        const s = flipU * u / (2 * H[ua]) + .5, t = flipV * v / (2 * H[va]) + .5;
        m.vert(pos, N, c, q ? [q[0] + (q[2] - q[0]) * s, q[1] + (q[3] - q[1]) * t] : [BU, BV], X, this.o.zona);
      }
      const nu = U.length; for (let j = 0; j < V.length - 1; j++) for (let i = 0; i < nu - 1; i++) { const a = b + j * nu + i, e = a + 1, f = a + nu, g = f + 1; const A = [m.p[a * 3], m.p[a * 3 + 1], m.p[a * 3 + 2]], E = [m.p[e * 3], m.p[e * 3 + 1], m.p[e * 3 + 2]], F = [m.p[f * 3], m.p[f * 3 + 1], m.p[f * 3 + 2]]; const cr = cruz(sub(E, A), sub(F, A)); const GG = [m.p[g * 3], m.p[g * 3 + 1], m.p[g * 3 + 2]], cr2 = cruz(sub(GG, E), sub(F, E)); const s = (cr[ax] + cr2[ax]) * sg; s > 0 ? m.i.push(a, e, f, e, g, f) : m.i.push(a, f, e, e, f, g); }
    }
    this.m.junta(m, this.M); return this;
  }
  /* sólido torneado: perfil [[raio, y], ...] de baixo para cima; quina=true repete o ponto para ficar vivo */
  torno(perfil, lados = 14, op = {}) {
    const m = new Malha(), X = this._x(), q = op.decal ? uv(...[].concat(op.decal)) : null; const P = perfil;
    for (let s = 0; s < P.length - 1; s++) {
      const [r0, y0] = P[s], [r1, y1] = P[s + 1]; if (r0 === r1 && y0 === y1) continue;
      const nrm = (k) => { const a = P[k], b = P[k + 1]; const d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d) || 1; return [d[1] / l, -d[0] / l]; };
      const me = nrm(s); let A = me, B = me; const viz = (o) => { const k = me[0] * o[0] + me[1] * o[1]; if (k < (op.vivo ?? .72)) return me; const v = [me[0] + o[0], me[1] + o[1]], l = Math.hypot(...v); return [v[0] / l, v[1] / l]; };
      if (s > 0) A = viz(nrm(s - 1)); if (s < P.length - 2) B = viz(nrm(s + 1));
      const b = m.nv; for (let i = 0; i <= lados; i++) { const a = i / lados * Math.PI * 2 + (op.gira || 0), c = Math.cos(a), z = Math.sin(a); for (const [r, y, N, v] of [[r0, y0, A, 0], [r1, y1, B, 1]]) m.vert([r * c * (op.sx || 1), y, r * z * (op.sz || 1)], [N[0] * c, N[1], N[0] * z], this.o.cor, q ? [q[2] - (q[2] - q[0]) * i / lados, q[1] + (q[3] - q[1]) * (y - P[0][1]) / (P[P.length - 1][1] - P[0][1])] : [BU, BV], X, this.o.zona); }
      for (let i = 0; i < lados; i++) { const a = b + i * 2; if (r0 > 1e-6) m.i.push(a, a + 1, a + 2); if (r1 > 1e-6) m.i.push(a + 2, a + 1, a + 3); }
    }
    this.m.junta(m, this.M); return this;
  }
  cil(r, h, lados = 14, q = .008) { q = Math.min(q, r * .5, h * .5); return this.torno([[0, 0], [r - q, 0], [r, q], [r, h - q], [r - q, h], [0, h]], lados); }
  cone(r0, r1, h, lados = 14) { return this.torno([[0, 0], [r0, 0], [r1, h], [0, h]], lados); }
  bola(r, lados = 14, aneis = 9, sx = 1, sy = 1, sz = 1) { const p = []; for (let i = 0; i <= aneis; i++) { const a = -Math.PI / 2 + i / aneis * Math.PI; p.push([Math.max(0, Math.cos(a) * r), Math.sin(a) * r]); } p[0][0] = p[aneis][0] = 0; return this.em(0, 0, 0, () => this.torno(p, lados, { vivo: -1 }), { s: [sx, sy, sz] }); }
  /* tubo por uma lista de pontos (curva suave) */
  tubo(pts, r, lados = 6, passos = 6, op = {}) {
    const C = []; const P = i => pts[Math.max(0, Math.min(pts.length - 1, i))]; const n = pts.length - 1;
    for (let s = 0; s < n; s++) for (let k = 0; k < passos; k++) { const t = k / passos, a = P(s - 1), b = P(s), c = P(s + 1), d = P(s + 2); C.push([0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))); } C.push(P(n).slice());
    const m = new Malha(), X = this._x(); let up = [0, 1, 0]; const N = C.length;
    for (let i = 0; i < N; i++) { const t = norm(sub(C[Math.min(N - 1, i + 1)], C[Math.max(0, i - 1)])); if (Math.abs(dot(t, up)) > .95) up = Math.abs(t[0]) < .9 ? [1, 0, 0] : [0, 0, 1]; const e = norm(cruz(up, t)), f = cruz(t, e); up = f; const rr = typeof r === 'function' ? r(i / (N - 1)) : r; for (let k = 0; k <= lados; k++) { const a = k / lados * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), nn = [0, 1, 2].map(j => e[j] * c + f[j] * s); m.vert(C[i].map((v, j) => v + nn[j] * rr), nn, this.o.cor, [BU, BV], X, this.o.zona); } }
    for (let i = 0; i < N - 1; i++) for (let k = 0; k < lados; k++) { const a = i * (lados + 1) + k, b = a + lados + 1; m.i.push(a, a + 1, b, a + 1, b + 1, b); }
    if (!op.aberto) for (const e of [0, N - 1]) { const t = norm(e ? sub(C[N - 1], C[N - 2]) : sub(C[0], C[1])), b = m.nv; m.vert(C[e], t, this.o.cor, [BU, BV], X, this.o.zona); for (let k = 0; k <= lados; k++) { const q = (e * (lados + 1) + k) * 3; m.vert([m.p[q], m.p[q + 1], m.p[q + 2]], t, this.o.cor, [BU, BV], X, this.o.zona); } for (let k = 0; k < lados; k++) e ? m.i.push(b, b + 1 + k, b + 2 + k) : m.i.push(b, b + 2 + k, b + 1 + k); }
    this.m.junta(m, this.M); return this;
  }
  /* folha com desenho; de frente para +z */
  papel(w, h, nome, i = 0, op = {}) {
    const m = new Malha(), q = nome ? uv(nome, i) : [BU, BV, BU, BV], X = this._x(), nx = op.nx || 1, ny = op.ny || 1, curva = op.curva || (() => 0);
    for (let j = 0; j <= ny; j++) for (let k = 0; k <= nx; k++) { const s = k / nx, t = j / ny, x = (s - .5) * w, y = (t - .5) * h, e = .002; const dzx = (curva(s + e, t) - curva(s - e, t)) / (2 * e * w), dzy = (curva(s, t + e) - curva(s, t - e)) / (2 * e * h); m.vert([x, y, curva(s, t)], norm([-dzx, -dzy, 1]), this.o.cor, [q[0] + (q[2] - q[0]) * s, q[1] + (q[3] - q[1]) * t], X, this.o.zona); }
    for (let j = 0; j < ny; j++) for (let k = 0; k < nx; k++) { const a = j * (nx + 1) + k; m.i.push(a, a + 1, a + nx + 2, a, a + nx + 2, a + nx + 1); }
    if (op.dupla) { const o = new Malha(); o.junta(m); for (let k = 0; k < o.n.length; k++) o.n[k] = -o.n[k]; for (let k = 0; k < o.i.length; k += 3) [o.i[k + 1], o.i[k + 2]] = [o.i[k + 2], o.i[k + 1]]; for (let k = 0; k < o.p.length; k++) o.p[k] -= m.n[k] * .002; m.junta(o); }
    this.m.junta(m, this.M); return this;
  }
  /* chapa recortada: contorno no plano xy, com espessura em z */
  chapa(pts, e, r = .006) {
    const m = new Malha(), X = this._x(), tri = triangula(pts), A = area(pts) < 0 ? pts.slice().reverse() : pts, t2 = area(pts) < 0 ? triangula(A) : tri;
    for (const s of [1, -1]) { const b = m.nv; for (const [x, y] of A) m.vert([x, y, s * e / 2], [0, 0, s], this.o.cor, [BU, BV], X, this.o.zona); for (const [a, c, d] of t2) s > 0 ? m.i.push(b + a, b + c, b + d) : m.i.push(b + a, b + d, b + c); }
    const n = A.length; const nn = i => { const a = A[i], b = A[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; };
    for (let i = 0; i < n; i++) { const me = nn(i), viz = o => me[0] * o[0] + me[1] * o[1] > .7 ? norm2([me[0] + o[0], me[1] + o[1]]) : me, a = viz(nn((i + n - 1) % n)), c = viz(nn((i + 1) % n)), P = A[i], Q = A[(i + 1) % n], b = m.nv; m.vert([P[0], P[1], e / 2], [a[0], a[1], 0], this.o.cor, [BU, BV], X, this.o.zona); m.vert([Q[0], Q[1], e / 2], [c[0], c[1], 0], this.o.cor, [BU, BV], X, this.o.zona); m.vert([P[0], P[1], -e / 2], [a[0], a[1], 0], this.o.cor, [BU, BV], X, this.o.zona); m.vert([Q[0], Q[1], -e / 2], [c[0], c[1], 0], this.o.cor, [BU, BV], X, this.o.zona); m.i.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); }
    this.m.junta(m, this.M); return this;
  }
}
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); }, norm2 = norm;
const area = p => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
function triangula(p) { const I = p.map((_, i) => i), out = []; const sg = area(p) < 0 ? -1 : 1; let g = 0; const cr = (a, b, c) => ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) * sg; while (I.length > 3 && g++ < 999) { let ok = false; for (let k = 0; k < I.length; k++) { const a = I[(k + I.length - 1) % I.length], b = I[k], c = I[(k + 1) % I.length]; if (cr(p[a], p[b], p[c]) <= 1e-9) continue; let den = false; for (const j of I) if (j !== a && j !== b && j !== c && cr(p[a], p[b], p[j]) >= 0 && cr(p[b], p[c], p[j]) >= 0 && cr(p[c], p[a], p[j]) >= 0) { den = true; break; } if (den) continue; out.push([a, b, c]); I.splice(k, 1); ok = true; break; } if (!ok) break; } if (I.length === 3) out.push(I); return out; }

/* sombra de contato: raios saindo de cada vértice contra a própria peça e o chão */
export function sombreia(m, op = {}) {
  const N = m.i.length / 3, tri = new Float64Array(N * 9); for (let k = 0; k < N * 3; k++) for (let j = 0; j < 3; j++) tri[k * 3 + j] = m.p[m.i[k] * 3 + j];
  const ids = [...Array(N).keys()], cen = ids.map(i => [0, 1, 2].map(j => (tri[i * 9 + j] + tri[i * 9 + 3 + j] + tri[i * 9 + 6 + j]) / 3)); const nos = [];
  const faz = L => { const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (const i of L) for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) { const v = tri[i * 9 + k * 3 + j]; if (v < b[j]) b[j] = v; if (v > b[j + 3]) b[j + 3] = v; } const no = { b }; const id = nos.push(no) - 1; if (L.length <= 4) { no.t = L; return id; } let ax = 0; for (let j = 1; j < 3; j++) if (b[j + 3] - b[j] > b[ax + 3] - b[ax]) ax = j; L.sort((p, q) => cen[p][ax] - cen[q][ax]); const h = L.length >> 1; no.e = faz(L.slice(0, h)); no.d = faz(L.slice(h)); return id; }; if (N) faz(ids);
  const alc = op.alcance || .7;
  const bate = (o, d) => { const st = [0]; let best = alc; while (st.length) { const no = nos[st.pop()], b = no.b; let a = 1e-4, z = best; let ok = true; for (let j = 0; j < 3; j++) { const inv = 1 / d[j]; let t0 = (b[j] - o[j]) * inv, t1 = (b[j + 3] - o[j]) * inv; if (inv < 0) [t0, t1] = [t1, t0]; if (t0 > a) a = t0; if (t1 < z) z = t1; if (a > z) { ok = false; break; } } if (!ok) continue; if (no.t) for (const i of no.t) { const k = i * 9, e1 = [tri[k + 3] - tri[k], tri[k + 4] - tri[k + 1], tri[k + 5] - tri[k + 2]], e2 = [tri[k + 6] - tri[k], tri[k + 7] - tri[k + 1], tri[k + 8] - tri[k + 2]], h = cruz(d, e2), q = dot(e1, h); if (Math.abs(q) < 1e-12) continue; const f = 1 / q, s = [o[0] - tri[k], o[1] - tri[k + 1], o[2] - tri[k + 2]], u = f * dot(s, h); if (u < 0 || u > 1) continue; const c = cruz(s, e1), v = f * dot(d, c); if (v < 0 || u + v > 1) continue; const t = f * dot(e2, c); if (t > 1e-3 && t < best) best = t; } else st.push(no.e, no.d); } if (op.chao !== false && d[1] < 0) { const t = -o[1] / d[1]; if (t > 0 && t < best) best = t + (best - t) * .35; } return best; };
  const R = op.raios || 48, dirs = []; for (let i = 0; i < R; i++) { const z = 1 - 2 * (i + .5) / R, a = i * 2.399963, r = Math.sqrt(1 - z * z); dirs.push([r * Math.cos(a), r * Math.sin(a), z]); }
  m.ao = new Float32Array(m.nv); const cache = new Map();
  for (let k = 0; k < m.nv; k++) { const n = [m.n[k * 3], m.n[k * 3 + 1], m.n[k * 3 + 2]], o = [m.p[k * 3] + n[0] * .006, m.p[k * 3 + 1] + n[1] * .006, m.p[k * 3 + 2] + n[2] * .006]; const ch = [...o, ...n].map(v => v.toFixed(3)).join(); if (cache.has(ch)) { m.ao[k] = cache.get(ch); continue; } let s = 0, w = 0; for (const d of dirs) { const c = dot(d, n); if (c <= .05) continue; w += c; const t = bate(o, d) / alc; s += c * Math.min(1, t * (2 - t)); } const v = w ? s / w : 1; m.ao[k] = v; cache.set(ch, v); }
  return m;
}
/* junta tudo num arquivo só */
export function empacota(lista) {
  const cab = {}, partes = []; let off = 0; const poe = a => { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength), o = off; partes.push(b); off += b.length; const f = (4 - off % 4) % 4; if (f) { partes.push(Buffer.alloc(f)); off += f; } return o; };
  let tv = 0, tt = 0; for (const [nome, m] of Object.entries(lista)) {
    let e = 0; const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; for (let k = 0; k < m.p.length; k++) { e = Math.max(e, Math.abs(m.p[k])); mn[k % 3] = Math.min(mn[k % 3], m.p[k]); mx[k % 3] = Math.max(mx[k % 3], m.p[k]); } const q = 32767 / (e || 1);
    const P = new Int16Array(m.nv * 4), Nn = new Int8Array(m.nv * 4), C = new Uint8Array(m.nv * 4), X = new Uint8Array(m.nv * 4), U = new Uint16Array(m.nv * 2), I = new Uint16Array(m.i);
    if (m.nv > 65535) throw nome + ' grande demais';
    for (let k = 0; k < m.nv; k++) { for (let j = 0; j < 3; j++) { P[k * 4 + j] = Math.round(m.p[k * 3 + j] * q); Nn[k * 4 + j] = Math.round(m.n[k * 3 + j] * 127); C[k * 4 + j] = m.c[k * 3 + j]; } C[k * 4 + 3] = Math.round(255 * (m.ao ? m.ao[k] : 1)); X[k * 4] = m.x[k * 2]; X[k * 4 + 1] = m.x[k * 2 + 1]; X[k * 4 + 2] = m.z[k] * 16; U[k * 2] = Math.round(m.u[k * 2] * 65535); U[k * 2 + 1] = Math.round(m.u[k * 2 + 1] * 65535); }
    cab[nome] = { v: m.nv, i: I.length, e: +(e).toFixed(5), p: poe(P), n: poe(Nn), c: poe(C), x: poe(X), u: poe(U), t: poe(I), mn: mn.map(v => +v.toFixed(3)), mx: mx.map(v => +v.toFixed(3)) }; tv += m.nv; tt += I.length / 3;
  }
  const j = Buffer.from(JSON.stringify(cab)); const jl = j.length + (4 - j.length % 4) % 4; const h = Buffer.alloc(4); h.writeUInt32LE(jl); console.log(Object.keys(lista).length, 'peças', tv, 'vértices', tt, 'triângulos'); return Buffer.concat([h, j, Buffer.alloc(jl - j.length, 32), ...partes]);
}
