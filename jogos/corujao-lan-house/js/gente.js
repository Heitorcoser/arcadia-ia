/* Pessoas: esqueleto simples, poses misturadas e cores guardadas numa tabela. */
import { T, uni, Lote, matGente } from './motor.js';
const MAX = 160; const tab = new Float32Array(MAX * 8 * 4); const tex = new T.DataTexture(tab, 8, MAX, T.RGBAFormat, T.FloatType); tex.magFilter = tex.minFilter = T.NearestFilter; tex.needsUpdate = true; uni.uPessoas.value = tex;
const livre = []; for (let i = MAX - 1; i >= 0; i--) livre.push(i); const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const poe = (i, k, a, w = 0) => { const o = (i * 8 + k) * 4; tab[o] = a[0]; tab[o + 1] = a[1]; tab[o + 2] = a[2]; tab[o + 3] = w; tex.needsUpdate = true; };
export const PELES = ['#efc3a0', '#e4ad85', '#dda577', '#c98a5a', '#ab6c42', '#8a5232', '#6b3d26', '#4d2b1c'];
export const CABELOS = ['#1c1512', '#33211a', '#5a3820', '#8a5a30', '#c79a52', '#b9b4aa', '#7a2f1c', '#2f6fb0', '#d3437a', '#3a8a4c'];
export const ROUPAS = ['#c2402b', '#2f5f97', '#e9b130', '#2e7a57', '#7a3f9a', '#ef8b2c', '#26252b', '#f3ecd9', '#5fa8e0', '#d3437a', '#3a8f8a', '#5b5d63', '#7fae7a', '#8f1f2a'];
export const CALCAS = ['#2f4a6e', '#26252b', '#5a4632', '#6a7078', '#3a5a4a', '#8a7a5a', '#46607e'];
export const CABS = ['h_curto', 'h_maquina', 'h_topete', 'h_espeto', 'h_black', 'h_cachos', 'h_longo', 'h_rabo', 'h_coque', 'h_chanel', 'h_trancas', 'h_careca'];
/* cada aparência: pele, cab, corCab, camisa, estampa, manga, calca, barra, sapato, corpo('g_tronco'...), baixo(''|'saia'|'vestido'), extras[], corAcess, esc, larg */
export class Boneco {
  constructor(ap) { this.i = livre.pop() ?? 0; this.p = new Float32Array(20); this.alvo = new Float32Array(20); this.x = this.z = this.y = this.ry = 0; this.pose = 'parado'; this.t = Math.random() * 9; this.olho = 0; this.boca = 0; this.pisca = Math.random() * 4; this.item = null; this.brilho = 0; this.vel = 0; this.novo = true; this.veste(ap); }
  veste(ap) { this.ap = ap; const i = this.i; poe(i, 0, hex(ap.pele)); poe(i, 1, hex(ap.camisa)); poe(i, 2, hex(ap.calca)); poe(i, 3, hex(ap.corCab)); poe(i, 4, hex(ap.sapato)); poe(i, 5, hex(ap.corAcess || '#c2402b')); this.cara(); }
  cara() { const k = this.olho + this.boca * 8; if (this._k === k && this._ap === this.ap) return; this._k = k; this._ap = this.ap; const a = this.ap; poe(this.i, 6, [a.manga ?? .5, a.barra ?? 1, a.estampa || 0], k); }
  luz(v) { if (v !== this.brilho) { this.brilho = v; poe(this.i, 7, [v, 0, 0]); } }
  solta() { if (this.i != null) { this.luz(0); livre.push(this.i); this.i = null; } }
}
const L = {}; let cenaP; export function preparaGente(cena) { cenaP = cena; }
const lote = n => L[n] || (L[n] = new Lote(cenaP, n, matGente, 24, { gente: 1 }));
/* índices das juntas */
const HY = 0, LX = 1, TW = 2, HX = 3, HYy = 4, HZ = 5, AL = 6, ALz = 7, FL = 8, AR = 9, ARz = 10, FR = 11, CL = 12, KL = 13, CR = 14, KR = 15, LZ = 16, ALy = 17, ARy = 18, SX = 19;
const s = Math.sin, PI = Math.PI;
const POSES = {
  parado(a, t) { a[HY] = .655 + s(t * 1.7) * .004; a[LX] = .02; a[HYy] = s(t * .5) * .25; a[HX] = s(t * .8) * .04; a[AL] = .04 + s(t * 1.7) * .02; a[ALz] = .1; a[FL] = -.16; a[AR] = .04; a[ARz] = -.1; a[FR] = -.16; },
  andando(a, t, b) { const f = b.fase; a[HY] = .65 + Math.abs(s(f)) * .022; a[LX] = .05; a[LZ] = s(f) * .025; a[TW] = s(f) * .1; a[CL] = -s(f) * .52; a[KL] = Math.max(0, s(f - 1.1)) * .85 + .06; a[CR] = s(f) * .52; a[KR] = Math.max(0, s(f - 1.1 + PI)) * .85 + .06; a[AL] = s(f) * .5; a[ALz] = .08; a[FL] = -.35; a[AR] = -s(f) * .5; a[ARz] = -.08; a[FR] = -.35; },
  jogando(a, t, b) { const g = b.gira || 0; a[HY] = .505; a[LX] = .1 + s(t * .6 + g) * .03; a[HX] = -.04 + s(t * .9 + g) * .03; a[HYy] = s(t * .7 + g) * .08; a[CL] = a[CR] = -1.45; a[KL] = 1.4; a[KR] = 1.35; a[ALz] = .1; a[AL] = -.62 + s(t * 9 + g) * .012; a[FL] = -.92 + s(t * 11 + g) * .03; a[ALy] = .2; a[AR] = -.66; a[ARz] = -.16 + s(t * 2.3 + g) * .05; a[FR] = -.86 + s(t * 3.1) * .02; },
  vidrado(a, t, b) { POSES.jogando(a, t, b); a[LX] = .32; a[HX] = -.26; a[AL] -= .1; a[AR] -= .1; },
  vibrando(a, t) { a[HY] = .52 + Math.abs(s(t * 9)) * .03; a[LX] = -.08; a[HX] = -.2; a[CL] = a[CR] = -1.45; a[KL] = a[KR] = 1.35; a[AL] = -2.7 + s(t * 12) * .15; a[ALz] = .3; a[FL] = -.5; a[AR] = -2.7 - s(t * 12) * .15; a[ARz] = -.3; a[FR] = -.5; },
  bravo(a, t) { a[HY] = .505; a[LX] = -.02; a[HZ] = s(t * 7) * .06; a[CL] = a[CR] = -1.45; a[KL] = a[KR] = 1.38; const k = Math.max(0, s(t * 5)); a[AL] = -1.5 + k * .8; a[ALz] = .35; a[FL] = -1.0; a[AR] = -1.5 + k * .8; a[ARz] = -.35; a[FR] = -1.0; },
  sentado(a, t) { a[HY] = .5; a[LX] = -.14; a[HYy] = s(t * .5) * .4; a[HX] = .06; a[CL] = -1.42; a[CR] = -1.5; a[KL] = 1.3; a[KR] = 1.45; a[AL] = -.35; a[ALz] = .16; a[FL] = -.7; a[AR] = -.35; a[ARz] = -.16; a[FR] = -.7; },
  digitando(a, t) { POSES.parado(a, t); a[AL] = -.7 + s(t * 10) * .02; a[FL] = -.85 + s(t * 13) * .05; a[AR] = -.7; a[FR] = -.85 + s(t * 14 + 1) * .05; a[ALy] = .2; a[ARy] = -.2; a[HX] = .12; a[HYy] = 0; },
  aceno(a, t) { POSES.parado(a, t); a[AR] = -2.7; a[ARz] = -.25 + s(t * 9) * .22; a[FR] = -.4; a[HYy] = 0; },
  pedindo(a, t) { POSES.parado(a, t); a[AR] = -1.05; a[FR] = -.75 + s(t * 3) * .1; a[ARy] = -.1; a[HYy] = 0; a[HX] = -.03; },
  segurando(a, t) { POSES.parado(a, t); a[AR] = -.7; a[FR] = -1.25; },
  comendo(a, t) { POSES.parado(a, t); const k = s(t * 2.2) > .3 ? 1 : 0; a[AR] = -1.0 - k * .5; a[FR] = -1.7 - k * .5; a[ARy] = -.2; a[HX] = .02 + k * .1; },
  bracos(a, t) { POSES.parado(a, t); a[AL] = -.75; a[FL] = -1.5; a[ALy] = .9; a[AR] = -.68; a[FR] = -1.5; a[ARy] = -.9; a[LX] = -.04; a[CL] = .02 + Math.max(0, s(t * 6)) * -.05; },
  varrendo(a, t) { a[HY] = .64; a[LX] = .22; a[TW] = s(t * 3.4) * .28; a[HX] = .16; a[AL] = -1.0; a[FL] = -.65; a[ALy] = .5; a[AR] = -.75; a[FR] = -.8; a[ARy] = -.3; a[CL] = -.15; a[CR] = .16; a[KL] = .12; a[KR] = .1; },
  agachado(a, t) { a[HY] = .35; a[LX] = .42; a[HX] = -.14; a[CL] = -1.75; a[KL] = 2.0; a[CR] = -.55; a[KR] = 1.95; a[AL] = -1.1 + s(t * 7) * .1; a[FL] = -.55; a[AR] = -1.0 + s(t * 9) * .16; a[FR] = -.6; },
  festa(a, t) { const j = Math.abs(s(t * 6)); a[HY] = .655 + j * .13; a[LX] = -.05; a[HX] = -.18; a[AL] = -2.8 + s(t * 12) * .15; a[ALz] = .3; a[FL] = -.25; a[AR] = -2.8 - s(t * 12) * .15; a[ARz] = -.3; a[FR] = -.25; a[KL] = a[KR] = .35 * (1 - j); a[CL] = a[CR] = -.18 * (1 - j); },
  fliper(a, t) { POSES.parado(a, t); a[LX] = .12; a[AL] = -.75 + s(t * 8) * .05; a[FL] = -.6; a[AR] = -.75; a[FR] = -.6 + s(t * 15) * .07; a[HYy] = 0; a[HX] = .1; a[HY] = .65; },
  levando(a, t, b) { POSES.andando(a, t, b); a[AL] = a[AR] = -.75; a[FL] = a[FR] = -.95; }
};
const m = () => new T.Matrix4(), raiz = m(), q = m(), pel = m(), tor = m(), cab = m(), b1 = m(), b2 = m(), aux = m(), E = new T.Euler(), O = new T.Vector3(1, 1, 1), Q = new T.Quaternion(), V = new T.Vector3();
const lig = (out, pai, x, y, z, rx, ry, rz, sx = 1, sy = sx, sz = sx) => { E.set(rx, ry, rz, 'YXZ'); Q.setFromEuler(E); V.set(x, y, z); O.set(sx, sy, sz); aux.compose(V, Q, O); return out.multiplyMatrices(pai, aux); };
export function comeca() { for (const k in L) L[k].zera(); }
export function termina() { for (const k in L) L[k].fecha(); }
export function desenha(b, dt) {
  const a = b.alvo, p = b.p, ap = b.ap; a.fill(0); b.t += dt; b.fase = (b.fase || 0) + b.vel * dt * 5.6 / (ap.esc || 1); (POSES[b.pose] || POSES.parado)(a, b.t, b);
  const f = b.novo ? 1 : 1 - Math.exp(-dt * 13); b.novo = false; for (let i = 0; i < 20; i++) p[i] += (a[i] - p[i]) * f;
  b.pisca -= dt; if (b.pisca < 0) b.pisca = 2 + Math.random() * 4; const olho = b.olho; if (b.pisca < .13 && olho !== 3) { b.olho = 1; b.cara(); b.olho = olho; } else b.cara();
  const i = b.i, g = ap.esc || 1, larg = ap.larg || 1; E.set(0, b.ry, 0); Q.setFromEuler(E); V.set(b.x, b.y, b.z); O.set(g * larg, g, g * larg); raiz.compose(V, Q, O);
  lig(pel, raiz, 0, p[HY], 0, p[LX] * .35, p[TW] * .4, p[LZ]); const bx = ap.baixo; lote(bx === 'saia' ? 'g_saia' : bx === 'vestido' ? 'g_vestido' : 'g_quadril').poe(pel, i);
  lig(tor, pel, 0, .02, 0, p[LX] * .65, p[TW] * .6, -p[LZ]); lote(ap.corpo || 'g_tronco').poe(tor, i); const ch = 1.27 / Math.sqrt(larg);
  lig(cab, tor, 0, .485, .006, p[HX], p[HYy] - p[TW] * .7, p[HZ], ch, ch, ch); lote('g_cabeca').poe(cab, i); if (ap.cab) lote(ap.cab).poe(cab, i);
  if (ap.extras) for (const e of ap.extras) lote(e).poe(e === 'a_mochila' || e === 'a_avental' ? tor : cab, i); if (b.fone) lote('a_fone').poe(cab, i);
  const om = ap.corpo === 'g_troncoG' ? .185 : ap.corpo === 'g_troncoF' ? .142 : .162;
  lig(b1, tor, om, .395, 0, p[AL], -p[ALy], p[ALz]); lote('g_braco').poe(b1, i); lig(b2, b1, 0, -.235, 0, p[FL], 0, 0); lote('g_antebraco').poe(b2, i); if (b.itemE) { lig(q, b2, 0, -.24, .02, 0, 0, 0); lote(b.itemE).poe(q, i); }
  lig(b1, tor, -om, .395, 0, p[AR], -p[ARy], p[ARz]); lote('g_braco').poe(b1, i); lig(b2, b1, 0, -.235, 0, p[FR], 0, 0); lote('g_antebraco').poe(b2, i); if (b.item) { b.item === 'm_vassoura' ? lig(q, b2, .1, -.22, .04, 1.35 - p[FR] * .2, 0, -.2) : lig(q, b2, 0, -.245, .025, -p[AR] - p[FR] - p[LX] + (b.item === 'm_papel' ? .5 : 0), 0, 0); lote(b.item).poe(q, i); }
  const pe = ap.chinelo ? 'g_chinelo' : 'g_pe'; for (const [sx, cx, kx] of [[.062, CL, KL], [-.062, CR, KR]]) { lig(b1, pel, sx, -.02, 0, p[cx] - p[LX] * .35, 0, 0); lote('g_coxa').poe(b1, i); lig(b2, b1, 0, -.31, 0, p[kx], 0, 0); lote('g_canela').poe(b2, i); lig(q, b2, 0, -.29, 0, -(p[cx] + p[kx]) * .85, 0, 0); lote(pe).poe(q, i); }
}
/* gente inventada na hora */
let sem = 1; export const semente = v => { sem = v; }; const R = () => { sem = (sem * 48271) % 2147483647; return sem / 2147483647; }; const um = a => a[R() * a.length | 0];
export function inventa(tipo = 'jovem', id) { if (id != null) sem = (id * 7919 + 13) % 2147483646 + 1; for (let i = 0; i < 3; i++) R(); const fem = R() < .46, cr = tipo === 'crianca', id2 = tipo === 'idoso', ad = tipo === 'adulto' || id2; const pele = um(PELES), escuro = PELES.indexOf(pele) > 3; let cab = fem ? um(escuro ? ['h_black', 'h_cachos', 'h_trancas', 'h_coque', 'h_rabo'] : ['h_longo', 'h_rabo', 'h_chanel', 'h_cachos', 'h_coque']) : um(escuro ? ['h_maquina', 'h_black', 'h_curto', 'h_topete', 'h_maquina'] : ['h_curto', 'h_espeto', 'h_topete', 'h_maquina', 'h_curto']); if (id2) cab = fem ? um(['h_coque', 'h_chanel', 'h_cachos']) : um(['h_careca', 'h_maquina', 'h_curto', 'h_careca']);
  const ap = { pele, cab, corCab: id2 ? '#cfcac0' : um(escuro ? CABELOS.slice(0, 2) : CABELOS.slice(0, 5)), camisa: um(ROUPAS), estampa: um([0, 0, 1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 14, 15]), manga: R() < .78 ? .4 : 2, calca: um(CALCAS), barra: R() < .45 && !ad ? .47 : 2, sapato: um(['#f3ecd9', '#26252b', '#c2402b', '#2f5f97', '#5a3a20']), corpo: fem && !cr ? (R() < .25 ? 'g_troncoG' : 'g_troncoF') : R() < .22 ? 'g_troncoG' : 'g_tronco', extras: [], corAcess: um(ROUPAS), esc: cr ? .74 + R() * .08 : tipo === 'jovem' ? .9 + R() * .1 : .96 + R() * .1, larg: .97 + R() * .08, chinelo: R() < .28, fem };
  if (fem && R() < .3) { ap.baixo = R() < .5 ? 'saia' : 'vestido'; ap.barra = 0; if (ap.baixo === 'vestido') ap.calca = ap.camisa; } if (tipo === 'estudante') { ap.camisa = '#f3ecd9'; ap.estampa = 8; ap.manga = .4; ap.calca = '#2f5f97'; ap.barra = 2; ap.baixo = ''; ap.extras.push('a_mochila'); ap.esc = .82 + R() * .12; ap.corpo = fem ? 'g_troncoF' : 'g_tronco'; } if (ad && !id2 && R() < .4) { ap.estampa = um([13, 11, 3]); ap.barra = 2; }
  if (R() < .2 && !id2) ap.extras.push('a_oculos'); if (id2 && R() < .6) ap.extras.push('a_oculos'); if (R() < .22 && !fem && !id2) ap.extras.push('a_bone'); else if (R() < .06) ap.extras.push('a_touca'); if (!fem && ad && R() < .35) ap.extras.push('a_barba'); if (ap.extras.includes('a_bone') && ['h_black', 'h_espeto', 'h_topete', 'h_cachos'].includes(ap.cab)) ap.cab = 'h_maquina'; if (ap.extras.includes('a_touca')) ap.cab = fem ? 'h_longo' : 'h_maquina'; return ap; }
