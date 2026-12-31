// Contas, sorte e leitura dos pacotes de malha. Nada aqui depende da tela.
export const PI = Math.PI, TAU = PI * 2;
export const lim = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const mix = (a, b, t) => a + (b - a) * t;
export const suave = (a, b, v) => { v = lim((v - a) / (b - a)); return v * v * (3 - 2 * v); };
export const angulo = a => { a = (a + PI) % TAU; if (a < 0) a += TAU; return a - PI; };
export const gira = (a, b, t) => a + angulo(b - a) * t;
export const chega = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt);
export const passo = (a, b, m) => a < b ? Math.min(b, a + m) : Math.max(b, a - m);
export const d2 = (ax, az, bx, bz) => (ax - bx) * (ax - bx) + (az - bz) * (az - bz);
export const dist = (ax, az, bx, bz) => Math.sqrt(d2(ax, az, bx, bz));
export const d3 = (a, b) => Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2);
export function sorte(s) { s |= 0; const f = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; f.de = (a, b) => a + f() * (b - a); f.int = (a, b) => Math.floor(a + f() * (b - a + 1)); f.um = l => l[Math.floor(f() * l.length)]; f.normal = () => (f() + f() + f() + f() - 2) * 1.0; f.chance = p => f() < p; return f; }
export const acaso = sorte((Date.now() ^ (Math.random() * 1e9)) | 0);
export function salada(x, y, s = 0) { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); h ^= h >>> 16; h = Math.imul(h, 0x5bd1e995); return ((h ^ h >>> 15) >>> 0) / 4294967296; }
export function ruido(x, y, s = 0) { const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi, a = u * u * u * (u * (u * 6 - 15) + 10), b = v * v * v * (v * (v * 6 - 15) + 10); const p = salada(xi, yi, s), q = salada(xi + 1, yi, s), r = salada(xi, yi + 1, s), t = salada(xi + 1, yi + 1, s); return (p + (q - p) * a) * (1 - b) + (r + (t - r) * a) * b; }
export function monte(x, y, o, s = 0) { let v = 0, a = .5, n = 0; for (let i = 0; i < o; i++) { v += a * ruido(x, y, s + i * 17); n += a; a *= .5; const t = x * 1.6 + y * 1.2; y = y * 1.6 - x * 1.2; x = t; } return v / n; }
// distância de um ponto a um segmento e onde cai
export function aoSegmento(px, pz, ax, az, bx, bz) { const vx = bx - ax, vz = bz - az, l = vx * vx + vz * vz; let t = l ? ((px - ax) * vx + (pz - az) * vz) / l : 0; t = lim(t); return [Math.hypot(px - ax - vx * t, pz - az - vz * t), t]; }
export function spline(P, passoM, fecha) { const R = [], n = P.length; for (let i = 0; i < (fecha ? n : n - 1); i++) { const g = k => fecha ? P[(k + n) % n] : P[lim(k, 0, n - 1)], a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), L = Math.hypot(c[0] - b[0], c[1] - b[1]), m = Math.max(1, Math.round(L / passoM)); for (let k = 0; k < m; k++) { const t = k / m, q = t * t, w = q * t; R.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * q + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * w))); } } if (!fecha) R.push(P[n - 1].slice(0, 2)); return R; }
export class Sinal { constructor() { this.o = {}; } em(n, f) { (this.o[n] ||= []).push(f); return this; } da(n, ...a) { const l = this.o[n]; if (l) for (const f of l) f(...a); } }
export function lePacote(buf) { const n = new DataView(buf).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), o = 4 + n, D = o % 4 ? buf.slice(o) : buf, z = o % 4 ? 0 : o; for (const m of Object.values(h.malhas)) { m.P = new Uint16Array(D, z + m.p, m.n * 4); m.N = new Int8Array(D, z + m.nn, m.n * 4); if (m.uv !== undefined) m.U = new Uint16Array(D, z + m.uv, m.n * 2); m.I = m.ib ? new Uint32Array(D, z + m.i, m.ni) : new Uint16Array(D, z + m.i, m.ni); if (m.c !== undefined) m.C = new Uint8Array(D, z + m.c, m.n * 4); if (m.a !== undefined) { const a = new Uint8Array(D, z + m.a, m.n); for (let i = 0; i < m.n; i++) m.N[i * 4 + 3] = a[i] >> 1; } if (m.o !== undefined) { m.O = new Uint8Array(D, z + m.o, m.n * 4); m.W = new Uint8Array(D, z + m.w, m.n * 4); } } h.dados = D; h.base = z; return h; }
// pontos de uma malha já em metros
export function pontos(m) { const r = new Float32Array(m.n * 3); for (let i = 0; i < m.n; i++) for (let k = 0; k < 3; k++) r[i * 3 + k] = m.lo[k] + m.e[k] * m.P[i * 4 + k] / 65535; return r; }
export const relogio = h => { h = ((h % 24) + 24) % 24; const m = Math.floor(h * 60 + 1e-6); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
