// Disputa de áreas: só regras e contas, sem tela e sem sorteio solto. O mesmo arquivo serve para o jogo sozinho e para quem mandar na sala quando houver online.
import { dist, lim, salada } from './nucleo.js';
const CIDADE = { x: 620, z: -380 }, MEIO = 4096, NC = 2048; // os mesmos números de mapa.js
export const TIMES = [{ nome: 'Ucrânia', cor: '#4d8fdc' }, { nome: 'Rússia', cor: '#d0463c' }], TEMPO = 900, RAIO = 36, LADO_Q = 300, COLS = 5, LINS = 3;
// as duas bases ficam na rodovia, uma de cada lado da cidade, à mesma distância da bandeira
export const BASES = [{ x: -62, z: -55, r: 42, lado: 0 }, { x: 1374, z: -436, r: 42, lado: 1 }];
const GIRO = Math.atan2(BASES[1].z - BASES[0].z, BASES[1].x - BASES[0].x), CG = Math.cos(GIRO), SG = Math.sin(GIRO);
export const daGrade = (u, v) => [CIDADE.x + u * CG - v * SG, CIDADE.z + u * SG + v * CG], naGrade = (x, z) => { const a = x - CIDADE.x, b = z - CIDADE.z; return [a * CG + b * SG, -a * SG + b * CG]; };
// uma área por quadra grande. Dentro da quadra ela fica onde dá jogo: perto de casa, trincheira ou caminho, com onde se esconder e sem água
export function escolheAreas(m) {
  const L = [], passa = (x, z) => { const i = x + MEIO >> 2, k = z + MEIO >> 2; return !m.ocupa[k * NC + i]; };
  for (let l = 0; l < LINS; l++) for (let c = 0; c < COLS; c++) {
    const meio = c == 2 && l == 1, [cx, cz] = daGrade((c - 2) * LADO_Q, (l - 1) * LADO_Q); let M = null, mm = -1e9;
    if (meio) { /* praça da bandeira: cruzamento do centro */ M = { x: CIDADE.x, z: CIDADE.z, casas: 9, tri: 0, mata: 0, via: 0 }; }
    else for (let i = 0; i < 90; i++) { const a = salada(i, c * 7 + l, 501) * 6.2832, r = Math.sqrt(salada(i, c * 7 + l, 502)) * 92, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; let livre = 0, agua = 0, mata = 0; for (let k = 0; k < 24; k++) { const b = k * 2.4, d = RAIO * Math.sqrt((k + .5) / 24), X = x + Math.cos(b) * d, Z = z + Math.sin(b) * d; livre += passa(X, Z) ? 1 : 0; agua += m.aguaEm(X, Z) > m.base(X, Z) - .3 ? 1 : 0; mata += m.densidade(X, Z); } mata /= 24; if (agua || livre < 13 || !passa(x, z)) continue; const casas = m.predios.filter(b => dist(b.x, b.z, x, z) < RAIO + 4).length, tri = m.trincheiras.some(t => perto(t, x, z)) ? 1 : 0, via = Math.min(m.noD(x, z, 0), m.noD(x, z, 1)), bk = (m.bunks || []).some(b => dist(b.x, b.z, x, z) < 24) ? 1 : 0, n = bk * 5 + Math.min(casas, 4) * 1.1 + tri * 2.4 + (via < 26 ? .9 : 0) + (1 - Math.abs(mata - .3)) - r / 60 - Math.abs(m.base(x + 25, z) - m.base(x - 25, z)) * .12; if (n > mm) { mm = n; M = { x, z, casas, tri, mata, via, bk }; } }
    if (!M) M = { x: cx, z: cz, casas: 0, tri: 0, mata: 0, via: 99 }; const nome = meio ? 'Praça da bandeira' : M.bk ? 'Bunker' : M.tri ? 'Trincheira' : M.casas > 2 ? 'Quarteirão' : M.casas ? 'Casas' : M.mata > .45 ? 'Mata' : M.via < 14 ? 'Estrada' : 'Campo'; L.push({ id: L.length, c, l, x: M.x, z: M.z, r: meio ? RAIO + 6 : RAIO, val: meio ? 2 : 1, letra: 'ABCDEFGHIJKLMNO'[L.length], nome, casas: M.casas, tri: M.tri });
  }
  return L;
}
const perto = (t, x, z) => { const P = t.p || t.P || t; if (!Array.isArray(P)) return t.ax !== undefined && Math.min(dist(t.ax, t.az, x, z), dist(t.bx, t.bz, x, z)) < RAIO; return P.some(p => dist(p[0] ?? p.x, p[1] ?? p.z, x, z) < RAIO * .8); };
export class Disputa {
  constructor(A, o = {}) { this.A = A.map(a => ({ ...a, dono: -1, f: 0, n: [0, 0], briga: 0, ga: 0 })); this.dur = o.tempo || TEMPO; this.t = this.dur; this.fim = 0; this.vence = -1; this.ev = []; }
  // P = quem está de pé: { x, z, lado, id }. f vai de -1 (time 0) a 1 (time 1); no zero a área fica sem dono
  quadro(dt, P) {
    if (this.fim) return; this.t = Math.max(0, this.t - dt);
    for (const a of this.A) {
      a.n[0] = a.n[1] = 0; a.quem = null; for (const p of P) if (dist(p.x, p.z, a.x, a.z) < a.r) { a.n[p.lado]++; (a.quem ||= []).push(p.id); } const [m, n] = a.n; a.briga = m && n ? 1 : 0; a.ga = 0;
      if (a.briga) continue; if (!m && !n) { /* vazia: a bandeira volta aos poucos para quem é dono */ const q = a.dono < 0 ? 0 : a.dono ? 1 : -1; a.f += lim(q - a.f, -dt / 40, dt / 40); continue; }
      const l = n ? 1 : 0, s = l ? 1 : -1, v = dt / 16 * Math.min(2.4, 1 + ((n || m) - 1) * .45), f0 = a.f; a.f = lim(a.f + s * v, -1, 1); a.ga = a.f != f0 ? s : 0;
      if (a.dono >= 0 && a.dono != l && a.f * s >= 0) { this.ev.push({ t: 'perdeu', a, lado: a.dono, quem: a.quem }); a.dono = -1; } if (a.dono != l && a.f * s >= 1) { a.dono = l; this.ev.push({ t: 'tomou', a, lado: l, quem: a.quem }); }
    }
    if (this.t <= 0) { this.fim = 1; const [a, b] = this.pontos, q = this.A.find(a => a.val > 1); this.vence = a > b ? 0 : b > a ? 1 : q.dono; this.ev.push({ t: 'fim', lado: this.vence }); }
  }
  get pontos() { const P = [0, 0]; for (const a of this.A) if (a.dono >= 0) P[a.dono] += a.val; return P; }
  // o que a sala precisa contar para todo mundo
  get estado() { return [Math.round(this.t * 10) / 10, this.fim, this.vence, this.A.map(a => [a.dono, Math.round(a.f * 100)])]; }
  set estado([t, f, v, L]) { this.t = t; this.fim = f; this.vence = v; L.forEach(([d, q], i) => { this.A[i].dono = d; this.A[i].f = q / 100; }); }
}
// coisas de cada base: saco de areia, caixa de munição, remédio, gerador. Entram na lista de objetos do mapa, como os poços
// chão pisado no meio das bases: some o arado e o capim. Vem antes de o chão ser desenhado
export function pisaBases(mapa) { for (const b of BASES) for (let i = -13; i <= 13; i++) for (let k = -13; k <= 13; k++) { const I = (b.x + MEIO >> 2) + i, K = (b.z + MEIO >> 2) + k, d = Math.hypot(i, k) * 4 + salada(I, K, 5) * 9, f = lim((50 - d) / 16), n = K * NC + I, o = n * 4, G = mapa.G; if (f <= 0) continue; G[o] *= 1 - f; G[o + 1] *= 1 - f * .85; G[o + 2] = Math.max(G[o + 2], f * (95 + salada(I, K, 6) * 95)); G[o + 3] = Math.max(G[o + 3], f * 45); mapa.Cv[n] = Math.max(mapa.Cv[n], lim((40 - d) / 12) * (110 + salada(I, K, 7) * 120)); } }
export function poeBases(mapa, col) {
  let id = mapa.objetos.length; const poe = (t, x, z, yaw, ja) => { if (!mapa.livre(x, z, .9) || Math.min(mapa.noD(x, z, 0) - 2.6, mapa.noD(x, z, 1) - 3.9) < .4) return; let ok = 1; mapa.arvoresPerto(x, z, 1.1, () => ok = 0); if (!ok) return; const o = { id: id++, t, x, z, y: mapa.altura(x, z), yaw }; col.poeObj(o); mapa.objetos.push(o); return o; };
  // cratera dentro da base foi tapada pela tropa: carro não nasce encalhado
  for (const b of BASES) for (const q of mapa.crateras.filter(q => Math.hypot(q.x - b.x, q.z - b.z) < 52 + q.r)) { mapa.crateras.splice(mapa.crateras.indexOf(q), 1); for (const l of mapa.mods.values()) { const i = l.indexOf(q); if (i >= 0) l.splice(i, 1); } }
  for (const b of BASES) { const f = Math.atan2(CIDADE.x - b.x, CIDADE.z - b.z), C = Math.cos(f), S = Math.sin(f), em = (l, d, t, g = 0) => poe(t, b.x + C * l + S * d, b.z - S * l + C * d, f + g); /* d = para a frente, l = para o lado */
    const muro = (l, d, n, g) => { for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) * 1.9, a = Math.cos(g), c = Math.sin(g); em(l + u * a, d - u * c, 'sacos', g); if (i < n - 1) { const o = em(l + (u + .5) * a, d - (u + .5) * c, 'sacos', g + (salada(id, 1, 4) - .5) * .06, 1); if (o) o.y += .8; } } };
    muro(-14, 23, 6, 0); muro(14, 23, 6, 0); muro(-32, 12, 5, Math.PI / 2); muro(32, 12, 5, Math.PI / 2); muro(-20, -27, 4, 0); muro(20, -27, 4, 0); /* ninhos em meia-lua */ for (const s of [-1, 1]) for (let i = -1; i <= 1; i++) { const o = em(s * 5.2 + i * 1.75, 27 - Math.abs(i) * .55, 'sacos', -i * .55); if (o && !i) { const q = em(s * 5.2, 27, 'sacos', .04); if (q) q.y += .8; } } 
    // barracas e redes: a lona segura gente, não segura bala
    const lona = (l, d, g, hx, hz, h) => { const C2 = Math.cos(f + g), S2 = Math.sin(f + g), x = b.x + C * l + S * d, z = b.z - S * l + C * d; col.poeObj({ t: 'lona', x, z, y: mapa.altura(x, z), yaw: f + g, h: [hx, h / 2, hz], C2, S2 }); };
    const barraca = (l, d, g) => { { const x = b.x + C * l + S * d, z = b.z - S * l + C * d; let ruim = 0; mapa.arvoresPerto(x, z, 5, () => ruim = 1); if (ruim || !em(l, d, 'barraca', g)) return 0; } const a = Math.cos(g), c = Math.sin(g), p = (u, v) => [l + u * a + v * c, d - u * c + v * a]; for (const s of [-1, 1]) { lona(...p(s * 2.3, 0), g, .05, 3, 1.35); lona(...p(s * 1.46, 3), g, .84, .05, 2); } lona(...p(0, -3), g, 2.3, .05, 2); return 1; };
    let nb = 0; for (const [l, d, g] of [[-16, -15, .9], [15, -15, -.85], [0, -20, 0], [-6, -24, .3], [8, -26, -.3], [-26, -4, 1.3]]) if (nb < 2 && barraca(l, d, g)) nb++; em(17.8, 6.4, 'rede', 0, 1); em(24.9, 6.2, 'rede', 0, 1);
    em(-6, -13, 'municao'); em(-7.2, -12.6, 'caixa', .3); em(-6.4, -14.8, 'municao', .1); em(9, -13, 'caixamed'); em(8.1, -12.3, 'mochila', .8); em(-23, -10, 'gerador'); em(-25, -9, 'gasolina', .4); em(-25.8, -10, 'gasolina', 1); em(23, -9, 'caixote', .2); em(24.4, -9.4, 'caixote', 1.1); em(23.6, -7.6, 'caixote', .6); }
  // área em campo aberto ganha um posto abandonado, para ter onde se esconder
  for (const a of escolheAreas(mapa)) { if (a.val > 1 || a.casas > 1) continue; const g = salada(a.id, 3, 77) * 6.28, n = a.tri ? 3 : 7; for (let i = 0; i < n; i++) { const b = g + i * 6.283 / n + salada(a.id, i, 78) * .5, d = 9 + salada(a.id, i, 79) * 16, x = a.x + Math.cos(b) * d, z = a.z + Math.sin(b) * d; poe(i % 7 == 3 ? 'barreira' : 'sacos', x, z, -b + Math.PI / 2); if (i % 2) poe(['caixote', 'caixa', 'municao', 'barril'][salada(a.id, i, 80) * 4 | 0], x + Math.cos(b + 2) * 2.4, z + Math.sin(b + 2) * 2.4, b * 3); } }
}
