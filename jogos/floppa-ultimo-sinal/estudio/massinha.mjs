// Último Sinal · massinha: modela bichos e objetos por conta (campos de distância) e tira a casca em triângulos.
import { writeFileSync } from 'fs'; import { createRequire } from 'module';
const { MeshoptSimplifier: SIMP } = createRequire(process.env.SINAL_NODE || '/home/claude/t/m/')('meshoptimizer'); await SIMP.ready;
const { sqrt, abs, min, max, sin, cos, exp, floor, PI, hypot } = Math;
const h3 = (i, j, k) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k, 1274126177) | 0; n = Math.imul(n ^ (n >>> 13), 1103515245); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
export const ruido = (x, y, z) => { const i = floor(x), j = floor(y), k = floor(z); let u = x - i, v = y - j, w = z - k; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w); const l = (a, b, t) => a + (b - a) * t; return l(l(l(h3(i, j, k), h3(i + 1, j, k), u), l(h3(i, j + 1, k), h3(i + 1, j + 1, k), u), v), l(l(h3(i, j, k + 1), h3(i + 1, j, k + 1), u), l(h3(i, j + 1, k + 1), h3(i + 1, j + 1, k + 1), u), v), w) * 2 - 1; };
// ---- formas (todas devolvem distância) ----
export const bola = (cx, cy, cz, r) => (x, y, z) => hypot(x - cx, y - cy, z - cz) - r;
export const ovo = (cx, cy, cz, rx, ry, rz) => (x, y, z) => { x -= cx; y -= cy; z -= cz; const a = hypot(x / rx, y / ry, z / rz), b = hypot(x / rx / rx, y / ry / ry, z / rz / rz); return b < 1e-6 ? -min(rx, ry, rz) : a * (a - 1) / b; };
export const rolo = (a, b, ra, rb = ra) => { const [ax, ay, az] = a, dx = b[0] - ax, dy = b[1] - ay, dz = b[2] - az, q = dx * dx + dy * dy + dz * dz; return (x, y, z) => { x -= ax; y -= ay; z -= az; const t = max(0, min(1, (x * dx + y * dy + z * dz) / q)); return hypot(x - dx * t, y - dy * t, z - dz * t) - (ra + (rb - ra) * t); }; };
export const cobra = (pts, r) => { const s = []; for (let i = 0; i < pts.length - 1; i++) s.push(rolo(pts[i], pts[i + 1], typeof r === 'function' ? r(i / (pts.length - 1)) : r, typeof r === 'function' ? r((i + 1) / (pts.length - 1)) : r)); return (x, y, z) => { let d = 1e9; for (const f of s) d = min(d, f(x, y, z)); return d; }; };
export const caixa = (cx, cy, cz, sx, sy, sz, r = .02) => (x, y, z) => { const a = abs(x - cx) - sx + r, b = abs(y - cy) - sy + r, c = abs(z - cz) - sz + r; return hypot(max(a, 0), max(b, 0), max(c, 0)) + min(max(a, b, c), 0) - r; };
export const rosca = (cx, cy, cz, R, r, eixo = 'y') => (x, y, z) => { x -= cx; y -= cy; z -= cz; const [p, q, s] = eixo === 'y' ? [x, z, y] : eixo === 'z' ? [x, y, z] : [y, z, x]; return hypot(hypot(p, q) - R, s) - r; };
export const cone = (cx, y0, cz, r0, y1, r1, a = .015) => (x, y, z) => { const h = (y1 - y0) / 2, m = (y0 + y1) / 2, q = hypot(x - cx, z - cz), t = max(0, min(1, (y - y0) / (y1 - y0))), r = r0 + (r1 - r0) * t, k = h / hypot(h, abs(r1 - r0) / 2), dx = (q - r + a) * k, dy = abs(y - m) - h + a; return min(max(dx, dy), 0) + hypot(max(dx, 0), max(dy, 0)) - a; };
// ---- transformações e misturas ----
export const gira = (f, eixo, ang, c = [0, 0, 0]) => { const C = cos(-ang), S = sin(-ang), [a, b, d] = c; return (x, y, z) => { x -= a; y -= b; z -= d; let t; if (eixo === 'x') { t = y * C - z * S; z = y * S + z * C; y = t; } else if (eixo === 'y') { t = x * C + z * S; z = -x * S + z * C; x = t; } else { t = x * C - y * S; y = x * S + y * C; x = t; } return f(x + a, y + b, z + d); }; };
export const leva = (f, a, b, c) => (x, y, z) => f(x - a, y - b, z - c);
export const espelho = f => (x, y, z) => f(abs(x), y, z);
export const junta = (k, ...fs) => (x, y, z) => { let d = fs[0](x, y, z); for (let i = 1; i < fs.length; i++) { const e = fs[i](x, y, z), h = max(k - abs(d - e), 0) / (k || 1); d = min(d, e) - h * h * k * .25; } return d; };
export const tira = (k, f, g) => (x, y, z) => { const d = f(x, y, z), e = -g(x, y, z), h = max(k - abs(d - e), 0) / (k || 1); return max(d, e) + h * h * k * .25; };
export const corta = (f, g) => (x, y, z) => max(f(x, y, z), g(x, y, z));
export const incha = (f, r) => (x, y, z) => f(x, y, z) - r;
export const casca = (f, e) => (x, y, z) => abs(f(x, y, z)) - e;
// ---- cor ----
export const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
export class Modelo {
  constructor(nome) { this.nome = nome; this.ossos = []; this.io = {}; this.P = []; this.N = []; this.C = []; this.W = []; this.I = {}; this.fs = []; }
  osso(nome, pai, x, y, z) { this.io[nome] = this.ossos.length; this.ossos.push({ nome, pai: pai ? this.io[pai] : -1, p: [x, y, z] }); return this; }
  // pedaços: { f, osso | partes:[[f, osso], ...], cor: '#rrggbb' | (x,y,z)=>'#..', k mistura, malha tamanho da casa, amassa força do amassado, var grupo }
  peca({ f, osso, partes, cor, k = .06, malha = .03, amassa = .006, escala = 7, var: grupo = 'base', sombra = true, esp }) {
    if (esp) for (const s of [1, -1]) { const m = g => s > 0 ? g : (x, y, z) => g(-x, y, z), o = n => s > 0 ? n : n.replace(/E$/, 'D'); this.peca({ f: f && m(f), osso: osso && o(osso), partes: partes?.map(([g, n]) => [m(g), o(n)]), cor: typeof cor === 'function' ? (x, y, z) => cor(x * s, y, z) : cor, k, malha, amassa, escala, var: grupo, sombra }); } if (esp) return this;
    const ps = partes ?? [[f, osso]], F0 = ps.length > 1 ? junta(k, ...ps.map(p => p[0])) : ps[0][0], se = this.fs.length * 7.3;
    const F = amassa ? (x, y, z) => { const d = F0(x, y, z); return d > .1 || d < -.1 ? d : d + amassa * (ruido(x * escala + se, y * escala, z * escala) + .5 * ruido(x * escala * 2.3, y * escala * 2.3 + se, z * escala * 2.3)); } : F0;
    if (sombra) this.fs.push({ F: F0, grupo });
    // caixa em volta: procura grossa
    let lo = [9, 9, 9], hi = [-9, -9, -9]; const G = .06; for (let x = -2; x <= 2; x += G) for (let y = -.2; y <= 3.6; y += G) for (let z = -2; z <= 2; z += G) if (F0(x, y, z) < G * 1.2) { lo = [min(lo[0], x), min(lo[1], y), min(lo[2], z)]; hi = [max(hi[0], x), max(hi[1], y), max(hi[2], z)]; }
    if (lo[0] > 8) { console.warn('peça vazia', this.nome, cor); return this; }
    const s = malha; lo = lo.map(v => v - G - s * 2); const n = hi.map((v, i) => Math.ceil((v + G + s * 2 - lo[i]) / s) + 1), [nx, ny, nz] = n, V = new Float32Array(nx * ny * nz), id = (i, j, l) => i + nx * (j + ny * l);
    for (let l = 0; l < nz; l++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) V[id(i, j, l)] = F(lo[0] + i * s, lo[1] + j * s, lo[2] + l * s);
    const vi = new Int32Array(V.length).fill(-1), base = this.P.length / 3, I = this.I[grupo] ??= []; let nv = 0; const B = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]], AR = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    for (let l = 0; l < nz - 1; l++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const v = B.map(b => V[id(i + b[0], j + b[1], l + b[2])]); let q = 0; for (const t of v) q += t < 0; if (q === 0 || q === 8) continue; let a = [0, 0, 0], c = 0;
      for (const [p, r] of AR) if ((v[p] < 0) !== (v[r] < 0)) { const t = v[p] / (v[p] - v[r]); for (let e = 0; e < 3; e++) a[e] += B[p][e] + (B[r][e] - B[p][e]) * t; c++; }
      const x = lo[0] + (i + a[0] / c) * s, y = lo[1] + (j + a[1] / c) * s, z = lo[2] + (l + a[2] / c) * s, e = s * .5, g = [F(x + e, y, z) - F(x - e, y, z), F(x, y + e, z) - F(x, y - e, z), F(x, y, z + e) - F(x, y, z - e)], m = hypot(...g) || 1;
      vi[id(i, j, l)] = base + nv++; this.P.push(x, y, z); this.N.push(g[0] / m, g[1] / m, g[2] / m); this.C.push(...hex(typeof cor === 'function' ? cor(x, y, z) : cor));
      const w = ps.map(([pf, on]) => [this.io[on] ?? 0, exp(-max(0, pf(x, y, z)) / .045)]); const S = {}; for (const [o, p] of w) S[o] = (S[o] || 0) + p; const t = Object.entries(S).map(([o, p]) => [+o, p]).sort((a, b) => b[1] - a[1]).slice(0, 3), T = t.reduce((a, b) => a + b[1], 0) || 1; this.W.push(t.map(([o, p]) => [o, p / T]));
    }
    const face = (a, b, c, d, inv) => { if (min(a, b, c, d) < 0) return; if (inv) I.push(a, c, b, a, d, c); else I.push(a, b, c, a, c, d); };
    for (let l = 1; l < nz - 1; l++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const a = V[id(i, j, l)] < 0;
      if (a !== V[id(i + 1, j, l)] < 0) face(vi[id(i, j - 1, l - 1)], vi[id(i, j, l - 1)], vi[id(i, j, l)], vi[id(i, j - 1, l)], !a);
      if (a !== V[id(i, j + 1, l)] < 0) face(vi[id(i - 1, j, l - 1)], vi[id(i - 1, j, l)], vi[id(i, j, l)], vi[id(i, j, l - 1)], !a);
      if (a !== V[id(i, j, l + 1)] < 0) face(vi[id(i - 1, j - 1, l)], vi[id(i, j - 1, l)], vi[id(i, j, l)], vi[id(i - 1, j, l)], !a); }
    return this;
  }
  // sombra de contato entre as peças
  sombreia() { const n = this.P.length / 3, A = new Uint8Array(n), base = this.fs.filter(f => f.grupo === 'base'); const vg = new Array(n).fill('base'); for (const g in this.I) if (g !== 'base') for (const i of this.I[g]) vg[i] = g;
    for (let i = 0; i < n; i++) { const p = this.P.slice(i * 3, i * 3 + 3), q = this.N.slice(i * 3, i * 3 + 3); const L = vg[i] === 'base' ? base.concat(this.fs.filter(f => f.grupo === this.gPadrao)) : base.concat(this.fs.filter(f => f.grupo === vg[i])); let o = 0; for (const [h, w] of [[.03, .5], [.07, .5], [.15, .45], [.3, .3]]) { let d = 1e9; for (const f of L) d = min(d, f.F(p[0] + q[0] * h, p[1] + q[1] * h, p[2] + q[2] * h)); o += max(0, h - max(d, -.02)) / h * w; } A[i] = 255 * max(.12, 1 - o * .62); } this.A = A; return this; }
  // junta triângulos onde a forma e a cor são iguais
  enxuga(erro = .0016, corte = .0) { const n = this.P.length / 3, P = new Float32Array(this.P), A = new Float32Array(n * 6); for (let i = 0; i < n; i++) for (let e = 0; e < 3; e++) { A[i * 6 + e] = this.N[i * 3 + e]; A[i * 6 + 3 + e] = this.C[i * 3 + e] / 255; }
    const usado = new Int32Array(n).fill(-1); let k = 0; for (const g in this.I) { const I = new Uint32Array(this.I[g]); let cx = 0; for (let i = 0; i < n * 3; i++) cx = max(cx, abs(P[i])); const [r] = SIMP.simplifyWithAttributes(I, P, 3, A, 6, [.12, .12, .12, .35, .35, .35], null, Math.floor(I.length * corte / 3) * 3, erro, []); this.I[g] = Array.from(r); for (const i of r) if (usado[i] < 0) usado[i] = k++; }
    const P2 = [], N2 = [], C2 = [], W2 = [], A2 = new Uint8Array(k); for (let i = 0; i < n; i++) if (usado[i] >= 0) { const q = usado[i]; for (let e = 0; e < 3; e++) { P2[q * 3 + e] = this.P[i * 3 + e]; N2[q * 3 + e] = this.N[i * 3 + e]; C2[q * 3 + e] = this.C[i * 3 + e]; } W2[q] = this.W[i]; }
    this.P = P2; this.N = N2; this.C = C2; this.W = W2; for (const g in this.I) this.I[g] = this.I[g].map(i => usado[i]); return this; }
  salva(dir, erro) { if (erro !== 0) this.enxuga(erro); this.sombreia(); const n = this.P.length / 3, grupos = Object.keys(this.I), idx = [], faixas = {}; for (const g of grupos) { faixas[g] = [idx.length, this.I[g].length]; for (const i of this.I[g]) idx.push(i); }
    const cab = JSON.stringify({ n, ni: idx.length, faixas, ossos: this.ossos }), cb = Buffer.from(cab.padEnd(Math.ceil(cab.length / 4) * 4, ' ')), pos = new Int16Array(n * 4), nor = new Int8Array(n * 4), cor = new Uint8Array(n * 4), pes = new Uint8Array(n * 8);
    for (let i = 0; i < n; i++) { for (let e = 0; e < 3; e++) { pos[i * 4 + e] = Math.round(this.P[i * 3 + e] * 8000); nor[i * 4 + e] = Math.round(this.N[i * 3 + e] * 127); cor[i * 4 + e] = this.C[i * 3 + e]; } cor[i * 4 + 3] = this.A[i]; this.W[i].forEach(([o, p], k) => { pes[i * 8 + k] = o; pes[i * 8 + 4 + k] = Math.round(p * 255); }); }
    const h = Buffer.alloc(4); h.writeUInt32LE(cb.length); const b = Buffer.concat([h, cb, ...[pos, nor, cor, pes, n > 65535 ? new Uint32Array(idx) : new Uint16Array(idx)].map(a => Buffer.from(a.buffer))]); writeFileSync(`${dir}/${this.nome}.bin`, b); console.log(this.nome, n, 'pontos', idx.length / 3 | 0, 'tri', (b.length / 1024 | 0) + 'KB', JSON.stringify(faixas)); return this; }
}
