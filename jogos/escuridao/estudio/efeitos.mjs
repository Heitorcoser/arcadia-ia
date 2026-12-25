// Escuridão · efeitos sonoros: cada som é montado em camadas e tudo vai num arquivo só (som/efeitos.mp3 + js/efeitos-mapa.js).
// Uso: node efeitos.mjs <ffmpeg>
import { spawnSync } from 'node:child_process'; import { writeFileSync, unlinkSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
import { SR, INST, BAT, FXF, Filtro, rnd, semear, reverb, hz } from './sintetizador.mjs'; import { wav } from './compositor.mjs';
const { sin, exp, tanh, min, max, PI, floor, abs } = Math, P2 = PI * 2, ru = () => rnd() * 2 - 1; semear(42);
// osc: varre de f0 a f1; rui: ruído filtrado que varre
const osc = (B, t0, d, f0, f1, v, o = {}) => { let p = 0; const i0 = floor(t0 * SR), n = floor(d * SR); for (let i = 0; i < n && i0 + i < B.length; i++) { const k = i / n, t = i / SR; p += f0 * Math.pow(f1 / f0, Math.pow(k, o.cv ?? 1)) * (1 + (o.vib ? sin(P2 * o.vib * t) * (o.vp ?? .03) : 0)) / SR; const q = p % 1, w = o.f === 'q' ? (q < (o.w ?? .5) ? 1 : -1) : o.f === 's' ? 2 * q - 1 : o.f === 't' ? 4 * abs(q - .5) - 1 : sin(P2 * p + (o.fm ? sin(P2 * p * o.fm) * o.fi * (1 - k) : 0)); B[i0 + i] += w * v * min(1, t / (o.a ?? .002)) * (o.q ? exp(-t * o.q) : Math.pow(1 - k, o.c ?? 1)) * min(1, (n - i) / 200); } };
const rui = (B, t0, d, f0, f1, v, o = {}) => { const F = new Filtro(f0, o.r ?? 1), i0 = floor(t0 * SR), n = floor(d * SR), tp = o.t ?? 'bp'; for (let i = 0; i < n && i0 + i < B.length; i++) { const k = i / n, t = i / SR; if (!(i & 31)) F.poe(f0 * Math.pow(f1 / f0, k), o.r ?? 1); F.roda(ru()); B[i0 + i] += F[tp] * v * min(1, t / (o.a ?? .002)) * (o.q ? exp(-t * o.q) : Math.pow(1 - k, o.c ?? 1)) * (o.am ? .5 + .5 * sin(P2 * o.am * t) : 1) * min(1, (n - i) / 200); } };
const nt = (B, i, t0, n, d, v, o) => INST[i](B, floor(t0 * SR), n, d, v, o), bt = (B, q, t0, v) => BAT[q](B, floor(t0 * SR), v);
const corda = (B, t0, n, d, v) => nt(B, 'corda', t0, n, d, v);
const D = (g = 8) => B => FXF.distorce(B, g), S = g => B => FXF.satura(B, g);
// ---------- objetos: nada aqui usa onda quadrada nem dente de serra. Tudo é batida, atrito, ar ou garganta ----------
const jt = q => 1 + ru() * q;
// corpo que ressoa quando apanha: vários modos desafinados, cada um morre no seu tempo
const bate = (B, t0, f, v, M, o = {}) => { const i0 = floor(t0 * SR); for (const [r, a, q] of M) { const w = P2 * f * r * jt(.012), w2 = w * jt(.004), al = a * v * jt(.25), n = min(B.length - i0, floor(SR * 6.5 / q)), f0 = rnd() * 6; for (let i = 0; i < n; i++) { const t = i / SR; B[i0 + i] += (sin(w * t + f0) * .7 + sin(w2 * t) * .3) * al * exp(-t * q) * min(1, t * (o.a ?? 1800)); } } if (o.c !== 0) rui(B, t0, .02, o.cf ?? 2500, (o.cf ?? 2500) * .6, v * (o.c ?? .6), { q: 230, r: .8 }); };
const madeira = (B, t, f, v) => bate(B, t, f, v, [[1, 1, 34], [2.57, .55, 52], [4.1, .3, 80], [6.8, .16, 120]], { cf: 1900 });
const oco = (B, t, f, v) => bate(B, t, f, v, [[1, 1, 17], [1.9, .5, 28], [3.3, .3, 46], [5.2, .14, 70]], { cf: 1300, c: .4 });
const ferro = (B, t, f, v, q = 5) => bate(B, t, f, v, [[1, .8, q], [1.52, .5, q * 1.3], [2.33, .6, q * 1.6], [3.41, .35, q * 2.2], [4.87, .25, q * 3], [6.6, .16, q * 4]], { cf: 4200, c: .35 });
const caco = (B, t, f, v, q = 20) => bate(B, t, f, v, [[1, .7, q], [1.63, .5, q * 1.3], [2.41, .3, q * 1.8]], { cf: 6800, c: .5 });
const corpo = (B, t, v, f = 82) => { osc(B, t, .4, f * 1.7, f * .55, v, { q: 13, cv: .35, a: .003 }); rui(B, t, .22, 620, 110, v * 1.1, { q: 24, t: 'lp' }); rui(B, t, .05, 1700, 700, v * .35, { q: 80 }); };
// pano e ar: ruído que respira, nunca liso
const ar = (B, t0, d, f0, f1, v, o = {}) => { const F = new Filtro(f0, o.r ?? .8), G = new Filtro(f0 * 2.6, 1.1), i0 = floor(t0 * SR), n = floor(d * SR); let m = 1, alvo = 1; for (let i = 0; i < n && i0 + i < B.length; i++) { const k = i / n; if (!(i & 31)) { const f = f0 * Math.pow(f1 / f0, k) * (1 + .14 * (m - 1)); F.poe(f, o.r ?? .8); G.poe(min(15000, f * 2.6), 1.1); } if (!(i % 420)) alvo = .45 + rnd() * 1.1; m += (alvo - m) * .006; F.roda(ru()); G.roda(ru()); const p = o.p ?? .4, e = k < p ? sin(k / p * PI / 2) ** 2 : cos2((k - p) / (1 - p)); B[i0 + i] += (F.bp + G.bp * .3) * v * e * m; } };
const cos2 = k => Math.cos(k * PI / 2) ** 2;
// papel: centenas de estalinhos
const papel = (B, t0, d, v, o = {}) => { const n = floor(d * (o.n ?? 330)); for (let i = 0; i < n; i++) { const k = rnd(), t = t0 + k * d, a = sin(k * PI) ** .6 * rnd() ** 2.4; rui(B, t, .004 + rnd() * .012, (o.f ?? 3200) * (.5 + rnd() * 1.6), (o.f ?? 3200) * (.5 + rnd()), v * a * 1.5, { q: 170, r: 1.1 }); } ar(B, t0, d, (o.f ?? 3200) * .8, (o.f ?? 3200) * 1.3, v * .2); };
// garganta: pulso de voz + sopro, passando pelas ressonâncias da boca
const FORM = { a: [720, 1180, 2600], o: [430, 820, 2500], u: [310, 700, 2300], e: [500, 1750, 2500], h: [560, 1450, 2700] };
const garganta = (B, t0, d, f0, f1, v, o = {}) => { const A = FORM[o.v0 ?? 'a'], Z = FORM[o.v1 ?? o.v0 ?? 'a'], F = A.map((f, i) => new Filtro(f, 5 + i * 3)), i0 = floor(t0 * SR), n = floor(d * SR), H = new Filtro(90, .7); let p = 0, jf = 0, ja = 1, aj = 0, aa = 1; for (let i = 0; i < n && i0 + i < B.length; i++) { const k = i / n, t = i / SR; if (!(i & 63)) F.forEach((x, q) => x.poe((A[q] + (Z[q] - A[q]) * k) * (o.boca ?? 1), 5 + q * 3)); if (!(i % 300)) { aj = ru() * (o.rouco ?? .02); aa = 1 - rnd() * (o.rouco ?? .02) * 6; } jf += (aj - jf) * .01; ja += (aa - ja) * .01; p += f0 * Math.pow(f1 / f0, k) * (1 + jf + sin(P2 * 5.3 * t) * (o.vib ?? .012)) / SR; const q = p % 1, g = q < .6 ? sin(PI * q / .6) ** 2 * (1 - q) : 0, x = (g - .22) * (o.voz ?? 1) + ru() * (o.sopro ?? .16) * (.4 + g); let y = 0; F.forEach((u, q) => { u.roda(x); y += u.bp * [1, .7, .35][q]; }); H.roda(y); const a = o.a ?? .08, e = k < a ? sin(k / a * PI / 2) ** 2 : cos2(Math.pow((k - a) / (1 - a), o.c ?? 1.3)); B[i0 + i] += H.hp * v * e * ja * 2.2; } };
const lapis = (B, t, d, v, f = 3600) => { ar(B, t, d, f, f * 1.35, v, { r: 1.5, p: .3 }); papel(B, t, d, v * .35, { f: f * 1.2, n: 500 }); rui(B, t, .02, 900, 500, v * .4, { q: 120 }); };
// nome: [duração, montagem, reverb, ganho, pós]
const E = {
  // menus: lápis, papel e madeira de mesa
  mexe: [.08, B => { madeira(B, 0, 540, .5); lapis(B, 0, .05, .25, 4200); }, .04, .24],
  ok: [.28, B => { oco(B, 0, 392, .7); nt(B, 'piano', .012, 67, .16, .35); }, .16, .4],
  volta: [.2, B => { papel(B, 0, .13, .8); oco(B, .05, 250, .4); }, .05, .32],
  nega: [.3, B => { oco(B, 0, 150, .9); oco(B, .13, 128, .9); }, .08, .45],
  tick: [.05, B => madeira(B, 0, 900, .5), 0, .2],
  // o coração do jogador
  troca: [.3, B => { bt(B, 'x', 0, .7); ar(B, 0, .22, 700, 1900, .5); nt(B, 'corda', .02, 69, .2, .35); }, .3, .5],
  investida: [.4, B => { ar(B, 0, .34, 380, 1500, 1.5, { p: .3 }); ar(B, .02, .2, 1800, 3600, .4); corpo(B, 0, .5, 70); }, .15, .7],
  tiro: [.2, B => { nt(B, 'corda', 0, 57, .1, .9, { brilho: .7, sus: .25 }); ar(B, 0, .14, 1500, 2600, .5, { p: .15 }); madeira(B, 0, 330, .45); }, .06, .42],
  escudo: [.9, B => { ferro(B, 0, 523, .5, 4); ferro(B, .03, 784, .35, 5); ar(B, 0, .5, 900, 2400, .35); }, .7, .55],
  absorve: [.35, B => { bate(B, 0, 880, .6, [[1, 1, 13], [2.76, .3, 24]], { c: .2, a: 300 }); ar(B, 0, .16, 2600, 1100, .35, { p: .7 }); }, .5, .4],
  raspa: [.11, B => { ar(B, 0, .09, 3200, 5200, 1, { p: .4 }); papel(B, 0, .06, .5); }, .03, .3],
  quebra: [.6, B => { corpo(B, 0, .8, 100); for (let i = 0; i < 12; i++) madeira(B, rnd() ** 1.6 * .24, 260 + rnd() * 900, .5 * jt(.5)); papel(B, 0, .22, .9, { f: 2100 }); }, .2, .75],
  dano: [.6, B => { corpo(B, 0, 1.3, 78); garganta(B, .02, .24, 150, 96, .7, { v0: 'a', v1: 'o', rouco: .09, sopro: .5, a: .04 }); papel(B, 0, .1, .6, { f: 2300 }); for (const n of [38, 39]) nt(B, 'piano', 0, n, .25, .5); }, .14, .95, S(1.3)],
  caiu: [2, B => { garganta(B, 0, .75, 190, 82, .55, { v0: 'a', v1: 'u', sopro: .7, rouco: .05 }); corpo(B, .7, 1.2, 66); corpo(B, .92, .5, 60); for (const n of [33, 40, 41]) nt(B, 'piano', .7, n, .9, .5); }, .5, .8],
  parte: [1.6, B => { caco(B, 0, 2100, .9, 40); madeira(B, 0, 700, .8); for (let i = 0; i < 24; i++) caco(B, .55 + rnd() ** 1.5 * .5, 1700 + rnd() * 3600, .3 * jt(.6), 15 + rnd() * 16); corpo(B, .55, .7); }, .5, .8],
  refaz: [1.8, B => { ar(B, 0, .9, 500, 2300, .5, { p: .8 }); [48, 55, 60, 64, 67].forEach((n, i) => nt(B, 'piano', .15 + i * .11, n, .8, .5)); nt(B, 'cordas', .3, 60, 1, .5); nt(B, 'cordas', .3, 67, 1, .45); bt(B, 'x', .1, .8); bt(B, 'x', .75, .9); }, .7, .75],
  coracao: [.6, B => { bt(B, 'x', 0, 1); bt(B, 'x', .22, .6); }, .2, 1.1],
  cura: [1.2, B => { garganta(B, 0, .5, 180, 170, .12, { v0: 'h', voz: .1, sopro: 1 }); [60, 64, 67].forEach((n, i) => nt(B, 'piano', .12 + i * .09, n, .6, .5)); nt(B, 'cordas', .15, 72, .6, .3); }, .6, .62],
  uniao: [2.6, B => { for (const n of [48, 55, 60, 64, 67, 72]) nt(B, 'coral', .1, n, 1.7, .55); for (const n of [36, 48, 55, 64]) nt(B, 'piano', .87, n, 1.4, .8); ar(B, 0, .95, 260, 2600, .9, { p: .9 }); bt(B, 'q', .87, 1.2); corpo(B, .87, 1, 70); }, .6, .95],
  // golpes: um murro, três riscos, um sino
  corte1: [.7, B => { ar(B, 0, .16, 420, 1600, 1.2, { p: .7 }); corpo(B, .1, 1.5, 92); madeira(B, .1, 210, .9); papel(B, .1, .16, .9, { f: 1700 }); garganta(B, .02, .16, 175, 140, .3, { v0: 'h', sopro: .8, rouco: .05 }); }, .25, 1, S(1.5)],
  corte2: [.75, B => { for (let i = 0; i < 3; i++) { ar(B, i * .07, .11, 1500 + i * 200, 3300 + i * 300, .9, { p: .4 }); lapis(B, i * .07 + .01, .09, .7, 2600); ferro(B, i * .07 + .05, 610 + i * 70, .22, 13); } corpo(B, .2, .9, 88); }, .25, .85],
  corte3: [1.3, B => { ferro(B, 0, 659, .6, 3.4); ferro(B, .04, 988, .4, 4); nt(B, 'sino', .02, 76, .6, .35); corpo(B, .02, .6, 90); ar(B, 0, .3, 900, 2600, .5); }, .6, .8],
  perfeito: [.8, B => { ferro(B, 0, 1175, .4, 5); nt(B, 'piano', 0, 74, .5, .6); nt(B, 'piano', .05, 81, .5, .5); }, .5, .55],
  erra: [.35, B => ar(B, 0, .3, 700, 420, 1), .03, .35],
  dano_chefe: [.8, B => { corpo(B, 0, 1.3, 62); corpo(B, .05, .5, 90); papel(B, 0, .3, 1, { f: 1300 }); garganta(B, .03, .45, 88, 58, .8, { v0: 'o', v1: 'u', rouco: .16, sopro: .5, a: .05, boca: .8 }); }, .3, .95, S(1.8)],
  // ataques dos chefes
  aviso: [.3, B => { nt(B, 'pizz', 0, 74, .1, .7); nt(B, 'pizz', .11, 75, .1, .8); lapis(B, 0, .08, .3); }, .12, .34],
  raio: [.9, B => { papel(B, 0, .75, 1.6, { f: 1500, n: 700 }); ar(B, 0, .8, 1500, 520, 1.6, { p: .08 }); corpo(B, 0, 1, 60); for (const n of [28, 29, 35]) nt(B, 'cordas', 0, n, .6, .8, { at: .01 }); }, .3, .85, S(1.8)],
  carrega: [1.05, B => { for (const n of [45, 46, 52]) nt(B, 'cordas', 0, n, .95, .6, { at: .8 }); ar(B, 0, 1, 320, 1900, .9, { p: .92 }); for (let i = 0; i < 14; i++) madeira(B, (i / 14) ** .7 * .95, 320 + i * 22, .12 + i * .02); }, .2, .55],
  martelo: [1.4, B => { bt(B, 'q', 0, 1); corpo(B, 0, 1.6, 58); oco(B, 0, 96, 1.2); madeira(B, 0, 240, 1); nt(B, 'sino', 0, 38, .5, .4); for (let i = 0; i < 9; i++) madeira(B, .06 + rnd() * .3, 300 + rnd() * 900, .22 * jt(.6)); }, .45, 1.1, S(1.5)],
  baque: [.5, B => { corpo(B, 0, 1.3, 70); oco(B, 0, 130, .4); }, .2, .9],
  vidro: [1.1, B => { rui(B, 0, .05, 4200, 5200, .8, { q: 50 }); for (let i = 0; i < 30; i++) caco(B, rnd() ** 2 * .6, 1500 + rnd() * 4300, .34 * jt(.7), 11 + rnd() * 18); }, .4, .7],
  tilinta: [.4, B => { caco(B, 0, 2350, .6, 12); caco(B, .035, 3100, .3, 15); }, .4, .36],
  vibra: [.85, B => { for (const t of [0, .38]) for (let i = 0; i < 21; i++) oco(B, t + i * .0135, 168 * jt(.02), .28 * jt(.25)); }, .08, .5],
  mensagem: [.8, B => { bate(B, 0, 784, .6, [[1, 1, 9], [2.76, .25, 18], [5.4, .08, 30]], { c: .25 }); bate(B, .12, 659, .6, [[1, 1, 7], [2.76, .25, 16], [5.4, .08, 30]], { c: .2 }); }, .45, .55],
  estatica: [.4, B => { for (let i = 0; i < 5; i++) { const t = i * .06 + rnd() * .02; papel(B, t, .05, 1.2 * jt(.5), { f: 1300 + rnd() * 2600, n: 1400 }); ar(B, t, .05, 1200 + rnd() * 1500, 900, .5); } }, .05, .45],
  alarme: [.8, B => { for (let i = 0; i < 12; i++) ferro(B, i * .05, 1480 + (i % 2) * 190, .4, 11); madeira(B, 0, 500, .5); }, .15, .45],
  explode: [1.1, B => { corpo(B, 0, 1.8, 54); bt(B, 'q', 0, 1); ar(B, 0, .9, 900, 170, 2.2, { p: .03 }); papel(B, 0, .5, .8, { f: 900 }); }, .35, 1, S(1.7)],
  corrente: [.8, B => { for (let i = 0; i < 14; i++) ferro(B, i * .045 + rnd() * .025, 720 + rnd() * 900, .3 * jt(.5), 19); }, .28, .6],
  estala: [.4, B => { madeira(B, 0, 620, 1.1); madeira(B, .045, 430, .6); corpo(B, 0, .3, 110); }, .28, .7],
  sopro: [.95, B => ar(B, 0, .9, 330, 1150, 1.4, { p: .5 }), .3, .6],
  queda: [2.2, B => { ar(B, 0, 2.1, 1300, 210, 1.5, { p: .25 }); garganta(B, 0, 1.4, 210, 95, .25, { v0: 'a', v1: 'u', sopro: .9, voz: .5 }); for (const n of [40, 41]) nt(B, 'cordas', 0, n, 1.9, .3, { at: .6 }); }, .5, .75],
  luz: [2.4, B => { nt(B, 'cordas', 0, 60, 1.5, .5, { at: .4 }); nt(B, 'cordas', 0, 67, 1.5, .5, { at: .4 }); [60, 67, 72, 76].forEach((n, i) => nt(B, 'piano', i * .13, n, 1.1, .5)); nt(B, 'coral', .1, 72, 1.4, .3); }, .8, .75],
  sede: [.85, B => { for (const t of [0, .25, .5]) { bate(B, t, 190, .9, [[1, 1, 24], [2.2, .4, 38]], { a: 70, c: 0 }); ar(B, t + .03, .1, 520, 900, .5); } }, .1, .5],
  fogo: [1, B => { ar(B, 0, .85, 420, 900, 1.8, { p: .15, r: .6 }); papel(B, 0, .8, .8, { f: 1500, n: 90 }); for (let i = 0; i < 7; i++) madeira(B, rnd() * .7, 500 + rnd() * 900, .3 * jt(.6)); }, .22, .75],
  // casa
  porta: [1.5, B => { madeira(B, 0, 420, .6); let t = .12; for (let i = 0; i < 46; i++) { t += .012 + .016 * abs(sin(i * .17 + .6)); bate(B, t, 370 + 130 * sin(i * .09), .16 * jt(.4), [[1, 1, 60], [2.1, .7, 75], [3.4, .4, 90]], { c: .15 }); } }, .4, .55],
  fecha: [.9, B => { corpo(B, 0, 1.1, 74); oco(B, 0, 118, 1); madeira(B, .075, 690, .6); ferro(B, .08, 900, .14, 26); }, .45, .85],
  passo: [.14, B => { corpo(B, 0, .7, 96); papel(B, .01, .06, .22, { f: 1500 }); }, .08, .36],
  relogio: [.12, B => { madeira(B, 0, 1050, .7); ferro(B, 0, 1700, .1, 60); }, .15, .45],
  sino: [3.5, B => { nt(B, 'sino', 0, 52, 2, 1); nt(B, 'sino', 0, 40, 2, .6); }, .7, .8],
  trovao: [3.2, B => { rui(B, 0, 3, 260, 60, 2.4, { t: 'lp', am: 3.1, a: .02 }); rui(B, 0, .4, 1600, 200, 1, { q: 8, t: 'lp' }); }, .6, .9, S(1.6)],
  // vozes dos chefes: gente, não máquina
  rugido1: [1.9, B => { garganta(B, 0, 1.8, 58, 44, 1, { v0: 'o', v1: 'u', rouco: .2, sopro: .4, a: .2, boca: .7 }); garganta(B, .02, 1.7, 87, 62, .6, { v0: 'u', v1: 'o', rouco: .22, sopro: .5, a: .25, boca: .75 }); corpo(B, 0, .6, 50); }, .5, .95, S(1.8)],
  rugido2: [1.5, B => { for (let i = 0; i < 6; i++) garganta(B, i * .05 + rnd() * .1, .9 + rnd() * .3, 120 + rnd() * 190, 100 + rnd() * 210, .3, { v0: 'aeouh'[i % 5], v1: 'eaoha'[i % 5], rouco: .1, sopro: .8, voz: .5, a: .1 }); papel(B, 0, 1.2, .4, { f: 1700 }); }, .35, .8],
  riso: [1.5, B => [0, .17, .33, .49, .66, .84].forEach((t, i) => garganta(B, t, .15 + i * .008, 235 - i * 14, 185 - i * 13, .7 - i * .06, { v0: 'h', v1: 'a', rouco: .05, sopro: .8, a: .25 })), .6, .75],
  gemido: [2.2, B => { garganta(B, 0, 1.9, 165, 110, .6, { v0: 'u', v1: 'o', rouco: .03, sopro: .4, a: .3, vib: .02 }); garganta(B, .1, 1.7, 167, 104, .4, { v0: 'o', v1: 'u', rouco: .03, sopro: .6, a: .35, vib: .025 }); }, .8, .8],
  grito: [2.1, B => { garganta(B, 0, 1.9, 330, 120, 1, { v0: 'a', v1: 'o', rouco: .16, sopro: .7, a: .05, vib: .03 }); garganta(B, 0, 1.8, 222, 90, .8, { v0: 'a', v1: 'u', rouco: .2, sopro: .7, a: .06, vib: .03 }); ar(B, 0, 1.6, 1500, 420, .9, { p: .06 }); corpo(B, 0, 1, 50); for (const n of [38, 39, 45]) nt(B, 'cordas', 0, n, 1.5, .6, { at: .02 }); }, .6, 1.1, S(1.9)],
  morre: [3.6, B => { garganta(B, 0, 2.2, 140, 52, .8, { v0: 'a', v1: 'u', rouco: .12, sopro: .7, a: .06 }); ar(B, 0, 2.8, 1400, 240, 1, { p: .15 }); for (let i = 0; i < 6; i++) corpo(B, i * .3 * (1 + i * .05), .9 - i * .12, 62); papel(B, .4, 2.2, .7, { f: 1500, n: 190 }); [72, 71, 67, 64, 60].forEach((n, i) => nt(B, 'piano', 1.5 + i * .3, n, 1, .3)); }, .7, 1],
  // vozes das falas: uma sílaba por letra, cada pessoa é um objeto
  v_lapis: [.05, B => lapis(B, 0, .045, .8), 0, .3], v_piano: [.16, B => nt(B, 'piano', 0, 50, .05, .8), .02, .4], v_caixa: [.24, B => bate(B, 0, 784, .6, [[1, 1, 15], [2, .2, 26], [5.4, .08, 40]], { c: .1 }), .1, .34],
  v_mad: [.09, B => oco(B, 0, 205, .9), 0, .4], v_corda: [.12, B => nt(B, 'pizz', 0, 64, .08, .9), .02, .36], v_vidro: [.16, B => bate(B, 0, 1320, .5, [[1, 1, 24], [2.6, .25, 40]], { c: .1 }), .06, .28],
  v_boca: [.11, B => garganta(B, 0, .1, 150, 138, .8, { v0: 'o', v1: 'a', sopro: .4, a: .25 }), .02, .36], v_ar: [.1, B => garganta(B, 0, .09, 190, 180, .8, { v0: 'h', voz: .12, sopro: 1, a: .3 }), .03, .34], v_fundo: [.2, B => garganta(B, 0, .19, 62, 54, 1, { v0: 'u', v1: 'o', rouco: .2, sopro: .3, a: .2, boca: .7 }), .1, .55], v_ruido: [.05, B => papel(B, 0, .045, 1.2, { f: 1900, n: 1300 }), 0, .32]
};
const ff = process.argv[2], aqui = dirname(fileURLToPath(import.meta.url)), sai = join(aqui, '..', 'som');
const mp3 = (r, nome, kb, folga) => { const t = join(tmpdir(), `esc_fx_${process.pid}.wav`); writeFileSync(t, wav(r, folga)); const s = spawnSync(ff, ['-y', '-loglevel', 'error', '-i', t, '-c:a', 'libmp3lame', '-b:a', kb, '-map_metadata', '-1', join(sai, nome + '.mp3')], { encoding: 'utf8' }); unlinkSync(t); if (s.status) throw Error(s.stderr); };
// o arquivo começa com um estalo-guia: o jogo procura esse estalo e assim acerta o começo de cada som em qualquer navegador
const INI = .5, partes = [], mapa = {}; let pos = INI;
for (const [nome, [d, f, rv, g, pos1]] of Object.entries(E)) { const n = floor((d + (rv ? .5 + rv : .03)) * SR), B = new Float32Array(n); f(B); if (pos1) pos1(B); const L = Float32Array.from(B), R = Float32Array.from(B); if (rv) reverb(B.map(x => x * rv), L, R, .8, .35); let pk = 0; for (let i = 0; i < n; i++) pk = max(pk, abs(L[i]), abs(R[i])); const k = g * .82 / pk; for (let i = 0; i < n; i++) { const e = min(1, (n - i) / 900); L[i] *= k * e; R[i] *= k * e; } mapa[nome] = [+pos.toFixed(4), +(n / SR).toFixed(3)]; partes.push([pos, L, R]); pos += n / SR + .06; }
const N = floor((pos + .2) * SR), L = new Float32Array(N), R = new Float32Array(N); for (let i = 0; i < 40; i++) L[floor(.2 * SR) + i] = R[floor(.2 * SR) + i] = (i % 8 < 4 ? .9 : -.9); for (const [p, l, r] of partes) { const o = floor(p * SR); L.set(l, o); R.set(r, o); }
mp3({ L, D: R, loop: false }, 'efeitos', '128k');
writeFileSync(join(aqui, '..', 'js', 'efeitos-mapa.js'), `// Feito por estudio/efeitos.mjs: onde começa e quanto dura cada som dentro de som/efeitos.mp3\n'use strict';\nconst EFEITOS = ${JSON.stringify(mapa)};\n`);
// ambientes que se repetem sem emenda
const amb = (nome, d, f) => { const n = d * SR, x = floor(1 * SR), a = [0, 1].map(() => { const B = new Float32Array(n + x); f(B); for (let i = 0; i < x; i++) { const k = i / x; B[i] = B[i] * Math.sqrt(k) + B[n + i] * Math.sqrt(1 - k); } return B.subarray(0, n); }); mp3({ L: a[0], D: a[1], loop: true }, nome, '96k'); };
amb('chuva', 8, B => { const h = new Filtro(2600, .6), l = new Filtro(420, .7); for (let i = 0; i < B.length; i++) { const r = ru(); h.roda(r); l.roda(r); B[i] = h.bp * .16 + l.lp * .22; } for (let i = 0; i < 260; i++) { const t = rnd() * B.length / SR; osc(B, t, .03, 1800 + rnd() * 2600, 900, .05 + rnd() * .09, { q: 90 }); } });
amb('chuveiro', 6, B => { const h = new Filtro(5200, .5), m = new Filtro(1300, .8), l = new Filtro(260, .8); for (let i = 0; i < B.length; i++) { const r = ru(); h.roda(r); m.roda(r); l.roda(r); B[i] = h.bp * .22 + m.bp * .13 + l.lp * .15; } for (let i = 0; i < 160; i++) osc(B, rnd() * B.length / SR, .05, 500 + rnd() * 900, 900 + rnd() * 900, .05, { q: 50 }); });
amb('vento', 8, B => { const a = new Filtro(300, 2.4), b = new Filtro(700, 5); for (let i = 0; i < B.length; i++) { const t = i / SR; if (!(i & 63)) { a.poe(240 + 120 * sin(P2 * t / 8), 2.4); b.poe(620 + 260 * sin(P2 * t / 4 + 1), 6); } const r = ru(); a.roda(r); b.roda(r); B[i] = a.bp * .5 + b.bp * .12 * (1 + sin(P2 * t / 8 + 2)); } });
console.log(Object.keys(E).length + ' efeitos, ' + pos.toFixed(1) + ' s');
