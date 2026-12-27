// FNIF · miudezas
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, k) => a + (b - a) * k;
export const suave = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const vai = (v, alvo, taxa, dt) => v + (alvo - v) * (1 - Math.exp(-taxa * dt)); // aproxima sem depender dos quadros
export const TAU = Math.PI * 2;
export const angulo = a => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };
export function sorteio(s) { return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const h2 = (i, j) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
export function ruido2(x, y) { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return lerp(lerp(h2(i, j), h2(i + 1, j), u), lerp(h2(i, j + 1), h2(i + 1, j + 1), u), v) * 2 - 1; }
export function fbm2(x, y, o = 4) { let a = .5, r = 0; for (let k = 0; k < o; k++) { r += a * ruido2(x, y); x = x * 2.03 + 17.1; y = y * 2.03 - 9.7; a *= .5; } return r; }
export const rnd = (a, b) => a + Math.random() * (b - a);
export const pega = l => l[Math.floor(Math.random() * l.length)];
