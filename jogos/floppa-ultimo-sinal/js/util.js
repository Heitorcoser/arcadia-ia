// Último Sinal · miudezas
export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, k) => a + (b - a) * k;
export const suave = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const vai = (v, alvo, taxa, dt) => v + (alvo - v) * (1 - Math.exp(-taxa * dt));
export const angulo = a => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };
export const vaiAng = (v, alvo, taxa, dt) => v + angulo(alvo - v) * (1 - Math.exp(-taxa * dt));
export function sorteio(s) { const f = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; f.inteiro = n => Math.floor(f() * n); f.pega = l => l[Math.floor(f() * l.length)]; f.embaralha = l => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }; return f; }
// tempo em centésimos: 1:23.45
export const relogio = (q, casas = 2) => { const neg = q < 0; q = Math.abs(q); let cs = Math.floor(q / 60 * 100 + 1e-6); const m = Math.floor(cs / 6000); cs -= m * 6000; const s = Math.floor(cs / 100), c = cs % 100; return (neg ? '-' : '') + m + ':' + String(s).padStart(2, '0') + (casas ? '.' + String(c).padStart(2, '0').slice(0, casas) : ''); };
