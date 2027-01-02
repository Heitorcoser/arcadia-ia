// Visão noturna: o óculos desce na frente do rosto, a imagem vira a do tubo (ganho automático, grão quando está muito escuro, claro que estoura) e um clarão perto ofusca.
// Onde não chega luz nenhuma acende um infravermelho que só quem está de óculos vê. Parte dos soldados dos dois times também usa: enxergam no escuro, olham para menos lados e ficam cegos com explosão.
import { T } from './motor.js'; import { acaso, chega, dist, lim } from './nucleo.js'; import { PIV } from './casco.js'; import { monta, M, fio, VS, FS } from './modrone.js';
const MAX = 40, H = Math.PI / 2, ESCURO = .42;
function oculos() { // a origem é a dobradiça na testa do capacete; a frente é -z
  const L = [], PR = [.016, .017, .016], VE = [.040, .045, .028], cx = (a, b, c, cor, m, q) => L.push([new T.BoxGeometry(a, b, c), cor, m, q]), cl = (p, q, h, n, cor, m, x) => L.push([new T.CylinderGeometry(p, q, h, n), cor, m, x]);
  cx(.040, .034, .016, PR, 1, M(0, .004, .008)); cl(.009, .009, .046, 8, PR, 2, M(0, 0, 0, 0, 0, H)); cx(.018, .050, .012, PR, 1, M(0, -.026, -.010, .18)); cx(.086, .016, .020, PR, 1, M(0, -.050, -.018));
  for (const x of [-.032, .032]) { cl(.0205, .0185, .052, 14, VE, 6, M(x, -.070, -.030, H)); cl(.0225, .0225, .010, 14, PR, 7, M(x, -.070, -.056, H)); cl(.0175, .0225, .016, 14, PR, 7, M(x, -.070, .002, H)); L.push([new T.SphereGeometry(.0185, 12, 6, 0, 6.2832, 0, 1.0).rotateX(-H).scale(1, 1, .5), [.010, .016, .030], 3, M(x, -.070, -.053)]); L.push([new T.CircleGeometry(.0135, 12), [.006, .030, .009], 4, M(x, -.070, .0105)]); }
  cx(.030, .020, .034, VE, 6, M(0, -.040, -.030)); L.push([fio([[.02, -.036, -.01], [.045, -.01, .01], [.06, .03, .05]], .0025, 6), PR, 7]); return monta(L);
}
export class Visao {
  constructor(j) { this.j = j; this.on = 0; this.k = 0; this.of = 0; this.ir = 0; this.cor = 0; this.t = 0; }
  // pode pôr? no drone, na mira do tanque e caído não
  pode() { const j = this.j; return !(j.drone?.no || j.caido || j.tanque?.no || j.missil?.no); }
  alterna(v = !this.on) { const j = this.j; if (v && !this.pode()) return; if (!!v == !!this.on) return; this.on = v ? 1 : 0; this.usou = 1; j.som?.toca(v ? 'clique' : 'desliga', { v: .55, dentro: 1, tom: v ? 1.25 : 1.4 }); }
  // quem tem óculos: seis em cada dez, igual nos dois times
  tem(s) { return s.nvg ??= !s.esp && !s.fp && s.niv != 'civil' && (s.sem * 61.7 % 1 + 1) % 1 < .6 ? 1 : 0; }
  usa(s) { return s.nv_ > .9 && !(this.j.guerra?.t < (s.nvC || 0)); }
  // clarão em P: f = força (1 = explosão). Quem está de óculos e olhando para lá fica cego por um instante
  clarao(P, f = 1) {
    const j = this.j, G = j.guerra; if (this.k > .5) { const c = j.mo.cam.position, X = P[0] - c.x, Y = P[1] - c.y, Z = P[2] - c.z, D = Math.hypot(X, Y, Z) || 1, d = j.mo.cam.getWorldDirection(this._d ||= new T.Vector3()), a = (X * d.x + Y * d.y + Z * d.z) / D; if (a > .2 && D < 260 * f && j.col.ve(c.x, c.y, c.z, P[0], P[1] + .8, P[2], { fumo: 0 }) > .1) this.of = Math.max(this.of, lim(1.5 * f * lim((a - .2) / .5) / (1 + D * D / 3600), 0, 1.3)); }
    if (G) for (const s of j.gente?.L || []) if (s.nv_ > .9) { const X = P[0] - s.x, Z = P[2] - s.z, D = Math.hypot(X, Z); if (D < 70 * f && (-Math.sin(s.yaw) * X - Math.cos(s.yaw) * Z) / (D || 1) > .35) s.nvC = Math.max(s.nvC || 0, G.t + (.8 + acaso() * 1.4) * lim(1.3 - D / (70 * f))); }
  }
  luz() { const j = this.j, p = j.p, b = j.bunker?.em(p.x, p.y + 1, p.z); return b ? .1 + .62 * b.k : (j.guerra?.luz ?? 1) * (j.mo.dentro > .5 && j.mo.noite > .5 ? .55 : 1); }
  quadro(dt) {
    const j = this.j, e = j.mo.efe; this.t += dt; if (this.on && !this.pode()) this.sai = 1; else this.sai = 0; const q = this.on && !this.sai ? 1 : 0; this.k = q > this.k ? Math.min(q, this.k + dt / .42) : Math.max(q, this.k - dt / .30); this.of = Math.max(0, this.of - dt * (this.of > .6 ? .55 : .8));
    if ((this.tl = (this.tl ?? 0) - dt) < 0) { this.tl = .3; this.lz = this.luz(); if (!this.usou && !this.dica && this.lz < .36 && j.partida?.on && !j.caido) { this.dica = 1; j.diz?.('Está escuro. Y põe a visão noturna'); } }
    this.ir = chega(this.ir, this.k > .6 && this.lz < .2 ? 1 : 0, 6, dt); e.verde = this.k; e.nvO = this.of; e.nvC = this.cor; const U = j.mo.U.uIR.value; if (this.ir > .01) { const d = j.mo.cam.getWorldDirection(this._d ||= new T.Vector3()); U.set(d.x, d.y, d.z, this.ir * .9 / Math.max(.6, j.mo.U.uExp.value)); } else U.w = 0; this.gente(dt);
  }
  // o óculos no rosto de cada um: desce no escuro, sobe no claro
  gente(dt) {
    const j = this.j, G = j.guerra, V = j.vida, c = j.mo.cam.position; if (!G || !V || !j.gente) return; let n = 0; const E = this._e ||= [0, 0, 0, 0];
    for (const s of j.gente.L) { if (!this.tem(s)) continue; if ((s.nvt = (s.nvt ?? acaso()) - dt) < 0) { s.nvt = .6 + acaso() * .9; const l = G.claro(s, null); s.nvq = l < (s.nvq ? ESCURO + .08 : ESCURO) ? 1 : 0; } const q = s.nvq && !s.queda && !s.sd?.morto ? 1 : s.queda ? s.nv_ > .5 ? 1 : 0 : 0; s.nv_ = chega(s.nv_ || 0, q, 7, dt); if (s.nv_ > .97) s.nv_ = 1;
      const D = dist(s.x, s.z, c.x, c.z); if (D > 46 || n >= MAX || s.C?.semCap || !s.C || s.noCarro && D > 20 || !(G.luz < .6 || s.nv_ > .02)) continue; this.faz(); const b = j.gente.E.i.Head, P = PIV(s.qi), o = [P[0], P[1] + .002, P[2] - .136], g = (1 - s.nv_) * 1.75, C = Math.cos(g), S = Math.sin(g), p = V.mundo(s, b, o), w = d => V.mundo(s, b, [o[0] + d[0], o[1] + d[1], o[2] + d[2]]).map((v, i) => v - p[i]), X = w([1, 0, 0]), Y = w([0, C, S]), Z = w([0, -S, C]);
      const L = this.g.lotes; L.iA.array.set([X[0], Y[0], Z[0], p[0]], n * 4); L.iB.array.set([X[1], Y[1], Z[1], p[1]], n * 4); L.iC.array.set([X[2], Y[2], Z[2], p[2]], n * 4); L.iD.array.set([s.nv_ > .9 ? 1 : 0, 0, 0, 0], n * 4); n++; }
    if (this.g) { this.g.instanceCount = n; this.m.visible = n > 0; if (n) for (const k in this.g.lotes) this.g.lotes[k].needsUpdate = true; }
  }
  faz() { if (this.g) return; const mo = this.j.mo; this.g = mo.inst(oculos(), { iA: 4, iB: 4, iC: 4, iD: 4 }, MAX); this.m = mo.malha(this.g, mo.mat(VS, FS, {}, { side: T.DoubleSide }), mo.mundo, 5); }
  zera() { this.on = 0; this.k = 0; this.of = 0; this.dica = this.usou = 0; }
}
