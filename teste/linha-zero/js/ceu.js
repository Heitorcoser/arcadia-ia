// Olho no céu: soldado que repara no que voa do outro lado e atira para cima. Repara às vezes, erra bastante, e de dentro do carro quase não nota.
// Serve para os caças e para os drones, de bot ou de gente. O helicóptero tem a conta dele, em heli.js.
import { lim, acaso, angulo, dist } from './nucleo.js'; import { BANCOS } from './volante.js';
const gau = () => acaso() + acaso() + acaso() - 1.5;
// som e olho: até onde se ouve e se enxerga; nota: chance por segundo de reparar; erro: quanto a mira foge, em radianos
export const VOA = { drone: { som: 110, olho: 125, tiro: 130, nota: .032, perto: .8, erro: .072, fica: [4, 4.5], juntos: 4 }, caca: { som: 950, olho: 1100, tiro: 520, nota: .5, erro: .017, fica: [2.6, 2], juntos: 4 } };
export class Ceu {
  constructor(G) { this.G = G; this.j = G.j; this.L = []; this.ta = 0; this.cima = 0; this.n = { viu: 0, viuCarro: 0, tiros: 0, acertos: 0 }; }
  lista() { // tudo que está no ar e pode levar tiro
    const L = this.L; L.length = 0; for (const a of this.j.drone?.L || []) if (a.est == 'voa' && !a.foi) { a.K = VOA.drone; L.push(a); } for (const c of this.j.cacas?.L || []) if (c.est == 'voa' && c.p && c.v) { c.K = VOA.caca; L.push(c); } return L;
  }
  vale(a) { return a.est == 'voa' && !a.foi; }
  quadro(dt) {
    if ((this.ta -= dt) > 0) return; const passou = .3 - this.ta; this.ta = .3; if (this.oc) { this.oc = 0; for (const T of this.G.A) for (const s of T) { const cb = s.cb; if (!cb?.ceu) continue; if (!this.vale(cb.ceu.a) || cb.t > cb.ceu.ate + 1 || cb.alvo?.ve && !cb.alvo.fora) this.larga(cb); else this.oc = 1; } } if (!this.j.drone?.L.length && !this.j.cacas?.L.length) return; const L = this.lista(), G = this.G;
    for (const a of L) { let n = 0; const T = G.A[a.lado ? 0 : 1]; for (const s of T) { const k = s.cb?.ceu; if (!k || k.a !== a) continue; n++; } for (const s of T) { if (n >= a.K.juntos) break; if (this.repara(s, a, passou)) n++; } }
  }
  // quem está de frente para um inimigo, sob fogo, ferido ou ocupado não olha para cima
  ocupado(cb) { const s = cb.s, k = cb.alvo; return !cb.pode || cb.fantoche || cb.ceu || cb.dz || cb.pil || s.fp || s.rem || s.desvia || s.bordo || cb.t < (cb.tceu || 0) || s.queda || s.ajuda || s.lanca || s.cego || !s.arma && !s.noCarro || cb.pan || cb.inv || cb.sup > .35 || k && (k.ve || cb.t - k.tv < 4) || cb.olheiro || cb.ac == 'recua' || cb.ac == 'escolta' || (s.sd?.vazao || 0) > .15; }
  repara(s, a, dt) {
    const cb = s.cb; if (!cb || this.ocupado(cb)) return 0; const K = a.K, d = dist(s.x, s.z, a.p[0], a.p[2]), D = Math.hypot(d, a.p[1] - s.yv); if (D > K.som) return 0; const c = s.noCarro?.car; let q = K.nota * (1 - D / K.som) ** .6 * (.45 + cb.exp * .8) * (1 - (this.j.mo.chuva || 0) * .45) * (.55 + .45 * this.G.luz); if (K.perto && D < 88) /* baixo e perto o zumbido entrega */ q += K.perto * (c ? .4 : 1) * lim((88 - D) / 55) ** 1.6 * (.5 + cb.exp);
    if (c) { /* motor ligado, teto e para-brisa: quase não se ouve nem se vê */ if (!s.noCarro.i || c.blinda > 1) return 0; q *= (c.t == 'jipe' || c.t == 'quadri' || s.sent?.B.ext ? .75 : .45) * (c.motor || Math.abs(c.anda) > 2 ? .7 : 1); if (Math.abs(angulo(Math.atan2(s.x - a.p[0], s.z - a.p[2]) - c.yaw)) > 2.2 && !s.sent?.B.ext && !(s.sent?.B.vira)) q *= .2; } else if (s.emCasa || (s.alCeu ?? 1) < .9) q *= .15;
    if ((this.gri?.a === a) && this.G.t - this.gri.t < 6 && dist(s.x, s.z, this.gri.x, this.gri.z) < 28) q *= c ? 1.5 : 2.2; if (acaso() > q * dt) return 0; const o = cb.olhos(); if (D > K.olho * cb.vista * (a.K === VOA.drone ? 1 : 1.4) || !this.ve(o, a, c)) return 0;
    this.oc = 1; cb.ceu = { a, t: cb.t, ate: cb.t + K.fica[0] + acaso() * K.fica[1], re: (.35 + acaso() * .8) * (1.5 - cb.exp), tt: 0, nr: 0, so: acaso() < .12 + (1 - cb.cor) * .28 ? 1 : 0, ex: gau(), ey: gau() }; this.n[c ? 'viuCarro' : 'viu']++; if (!(this.gri?.a === a && this.G.t - this.gri.t < 9)) { this.gri = { a, t: this.G.t, x: s.x, z: s.z }; this.G.fala(cb, K === VOA.drone ? 'drone' : 'aviaodeles'); } return 1;
  }
  ve(o, a, c) { const X = a.p[0] - o[0], Y = a.p[1] - o[1], Z = a.p[2] - o[2], l = Math.hypot(X, Y, Z) || 1, h = this.j.col.raio(...o, X / l, Y / l, Z / l, Math.min(l - .5, 90), { vidro: 0, menos: c }); return !h; }
  larga(cb) { cb.ceu = null; cb.tceu = cb.t + 7 + acaso() * 9; }
  // ainda vale a pena? Soldado à vista sempre vem antes do céu
  segue(cb, dt) { const q = cb.ceu, k = cb.alvo; if (!q) return 0; if (!this.vale(q.a) || cb.t > q.ate || cb.sup > .45 || k && !k.fora && k.ve || cb.s.queda || cb.s.ajuda || cb.pan) { this.larga(cb); return 0; } return 1; }
  // onde apontar: quem é bom põe a mira na frente do que voa; quem é ruim atira onde ele estava
  mira(cb, q) { const a = q.a, o = cb.olhos(), A = cb.A, k = A.arrasto || .0006, V = a.v || [0, 0, 0], f = a.K === VOA.caca ? 1 + q.ex * .05 * (1.3 - cb.exp) : .25 + cb.exp * .7; let P = a.p, t = 0; const D = Math.hypot(a.p[0] - o[0], a.p[1] - o[1], a.p[2] - o[2]); for (let n = 0; n < (a.K === VOA.caca ? 4 : 1); n++) { t = (Math.exp(k * Math.hypot(P[0] - o[0], P[1] - o[1], P[2] - o[2])) - 1) / (k * A.v0); P = a.p.map((v, i) => v + V[i] * t * f); } q.tv = t; cb.my = Math.atan2(o[0] - P[0], o[2] - P[2]); cb.mp = Math.atan2(P[1] - o[1], dist(o[0], o[2], P[0], P[2])); q.P = P; q.D = D; return D; }
  // a pé. Devolve 1 enquanto ele cuida do céu
  pe(cb, dt) { if (!this.segue(cb, dt)) return 0; const q = cb.ceu, s = cb.s; s.quer = 0; s.re = 0; cb.P = null; cb.baixo = 0; cb.deita = 0; this.mira(cb, q); if ((q.re -= dt) > 0) { cb.mira = 0; cb.ag = 1; s.rumo = cb.my; return 1; } if (q.so || cb.A.foguete) { /* só se abaixa, quieto, e acompanha com os olhos */ cb.mira = 0; cb.ag = 1; return 1; } cb.mira = 1; cb.ag = q.D > 45 && s.sem > .6 ? 1 : 0; cb.parado(); this.atira(cb, q, dt, 1.15); return 1; }
  // no banco do carro: só quem tem janela daquele lado, e sem apontar muito para cima
  carro(cb, N, S, dt) {
    if (!this.segue(cb, dt)) return 0; const c = N.car, s = cb.s, q = cb.ceu; this.mira(cb, q); if ((q.re -= dt) > 0) return 1; const ext = S.B.ext, vr = S.B.vira || 0, lb = S.B.q[0] < 0 ? -1 : 1, lp = vr ? -lb : lb, rel = angulo(cb.my - c.yaw - vr), aberto = c.t == 'jipe' || c.t == 'quadri' || ext, ok = (ext ? rel > S.B.mira[0] && rel < S.B.mira[1] : rel * lp < (aberto ? .8 : .12) && rel * lp > -2) && cb.mp < (aberto ? 1.15 : .7) && !cb.A.foguete && !S.B.uma; if (!ok || q.so) { cb.mira = 0; s.tw = angulo(s.tw || 0) * (1 - Math.min(1, dt * 5)); if (!ok && (q.ruim = (q.ruim || 0) + dt) > 2.4) this.larga(cb); return 1; }
    const p = BANCOS[c.t]?.[N.i]?.porta; if (p && !ext && c.t != 'onibus') (c.baixoAlvo ||= {})[p] = 1; S.baixo = (S.baixo || 0) * (1 - Math.min(1, dt * 5)); S.armado = 1; cb.mira = 1; const k = Math.min(1, dt * 9); s.tw = (s.tw || 0) + (rel - (s.tw || 0)) * k; s.tp_ = (s.tp_ || 0) + (lim(cb.mp, -.5, aberto ? 1.15 : .6) - (s.tp_ || 0)) * k; this.atira(cb, q, dt, aberto ? 1.15 : .7); return 1;
  }
  atira(cb, q, dt, max) {
    const s = cb.s, A = cb.A, G = this.G, a = q.a, K = a.K; q.tt -= dt; if (cb.rec > 0) return; if (cb.bala <= 0) { if (cb.pentes > 1) cb.recarrega(); else this.larga(cb); return; } if (cb.pentes < 2 && cb.bala < A.cabe * .5) return void this.larga(cb); /* guarda o resto para gente */
    if (q.tt > 0 || (cb.pm || 0) < .85 || cb.mp > max || q.D > Math.min(K.tiro, cb.alc * (K === VOA.caca ? 2 : 1.1)) || Math.abs(angulo(s.yaw + (s.tw || 0) - cb.my)) > .1 || G.paz > 0 && a.eu) return; const auto = A.modos[0] == 'Automático', vel = Math.hypot(...(a.v || [0])); if (q.nr <= 0) { q.nr = auto ? 2 + acaso() * 4 | 0 : 1; q.ir = 0; const e = K.erro * (1.35 - cb.exp * .8) * (1 + cb.sup) * (1 + Math.min(1.6, vel * (K === VOA.caca ? .004 : .045))) * (s.noCarro ? 2.2 : 1) * (1 + (1 - G.luz) * .8) * (1 + (s.sd?.treme || 0)); q.e = e; /* cada rajada corrige um pouco a anterior */ q.ex = q.ex * .55 + gau() * .8; q.ey = q.ey * .55 + gau() * .8; }
    const b = cb.boca(), T = [q.P[0] - b[0], q.P[1] - b[1] + 4.9 * q.tv * q.tv, q.P[2] - b[2]], l = Math.hypot(...T), u = T.map(v => v / l), ex = (q.ex + gau() * .45) * q.e, ey = (q.ey + gau() * .45) * q.e + q.ir * .0012, D = [u[0] - u[2] * ex, u[1] + ey, u[2] + u[0] * ex], n = Math.hypot(...D); for (let i = 0; i < 3; i++) D[i] /= n;
    const h = this.j.col.raio(...b, ...D, Math.min(40, l), { vidro: 0, menos: s.noCarro?.car }); if (h || !cb.livre(b, D, Math.min(l, 60))) { q.tt = .35; q.nr = 0; if ((q.tap = (q.tap || 0) + 1) > 5) this.larga(cb); return; }
    cb.bala--; q.nr--; q.ir++; s.tiroT = G.t; s.coi = 1; this.cima = 1; try { G.dispara(s, A, b, D); } finally { this.cima = 0; } this.n.tiros++; q.tt = q.nr > 0 ? A.ritmo : (auto ? .35 : .55) + acaso() * .6; if (A.acao == 'ferrolho' || A.acao == 'bomba') q.tt = Math.max(q.tt, A.ritmo + .3);
  }
}
