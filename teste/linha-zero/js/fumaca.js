// Fumaça que tapa a visão de todo mundo: as mesmas bolas de fumaça que aparecem na tela entram na conta de quem enxerga quem (colisao.ve), para você e para os bots.
// Sai da lata com força, espalha rente ao chão, bate na parede e desvia, o vento leva, a chuva derruba. Dura perto de meio minuto.
import { pilha } from './motor.js'; import { TAU, lim, acaso, dist, chega } from './nucleo.js';
const NG = 24, MAX = 5, r = (a = 1) => (acaso() - .5) * 2 * a, OURO = 2.39996;
export class Fumacas {
  constructor(gr) { this.gr = gr; this.j = gr.j; this.tx = { value: null }; pilha(this.j.mo, ['tex/fumo/cortina.webp'], 1024, { aniso: 2 }).then(t => this.tx.value = t).catch(e => console.warn('fumaça', e)); this.C = this.j.col.fumacas = []; this.te = 0; this.den = 0; this.tl = [0, 0]; this.n = { jogou: 0, resgate: 0, recua: 0, avanca: 0, voce: 0 }; this.O = []; }
  abre(q) {
    const j = this.j; if (this.C.length >= MAX) this.C.shift(); q.gf ??= q.g; this.C.push({ q, t: 0, dura: 25 + acaso() * 5, e: 0, k: 0, a: acaso() * TAU, N: [], x: q.p[0], y: q.p[1], z: q.p[2], r: .5, lado: q.de?.lado ?? j.lado | 0 });
    j.som?.toca('furapneu', { p: [...q.p], v: .55, tom: .7, ref: 4, max: 60 }); j.guerra?.barulho(q.p[0], q.p[2], 40, 'pedra', null);
  }
  // quanto de fumaça tem neste ponto
  em(x, y, z) { let s = 0; for (const c of this.C) { if ((x - c.x) ** 2 + (y - c.y) ** 2 + (z - c.z) ** 2 > c.r * c.r) continue; for (const f of c.N) { const D = (x - f.x) ** 2 + (y - f.y) ** 2 + (z - f.z) ** 2; if (D < f.r * f.r) s += f.d * (1 - D / (f.r * f.r)); } } return s; }
  // dentro da nuvem o ar em volta fecha: a névoa do jogo engrossa em volta do olho, sem camada a mais para a placa
  dentro() { const j = this.j; if (!this.C.length && this.den < .002) return; const c = j.mo.cam.position, V = j.mo.U.uNevP.value; this.den = chega(this.den, Math.min(1.5, this.em(c.x, c.y, c.z)), 6, 1 / 60); if (this.den > .002) { V.x += this.den * .42; V.y *= 1 - lim(this.den * 2); V.w = Math.max(V.w, .995); } }
  quadro(dt) {
    const j = this.j; if ((this.te -= dt) < 0) { this.te = 1; this.ouve(); } const C = this.C; if (!C.length) { if (this.g?.instanceCount) this.g.instanceCount = 0; if (this.chi) { this.chi = 0; j.som?.laco('extintor', 0, 5000); } return; }
    const vt = j.mo.U.uVento.value, ch = j.mo.U.uChuva.value, vx = vt.x * vt.w * .42, vz = vt.z * vt.w * .42, cam = j.mo.cam.position; this.vx = vx; this.vz = vz; let chi = 0;
    for (let i = C.length - 1; i >= 0; i--) {
      const c = C[i], q = c.q; c.t += dt; if (!q.para && q.p[1] > -80) j.acoes.voa(q, Math.min(dt, .02)); const sai = c.t < c.dura; if (sai) {
        c.e += dt * (c.t < 2.6 ? 4.2 : 1.35); chi = Math.max(chi, lim(1 - Math.hypot(q.p[0] - cam.x, q.p[1] - cam.y, q.p[2] - cam.z) / 38) ** 2 * lim(c.t * 3) * lim((c.dura - c.t) * .5)); while (c.e > 1) { c.e--; if (c.N.length >= NG) break; const a = c.a + c.k++ * OURO, f = c.k % 3 == 1 ? .5 + acaso() * .5 : c.t < 2.6 ? 3.2 + acaso() * 2.6 : 1 + acaso() * 1.7; c.N.push({ x: q.p[0], y: q.p[1] + .12, z: q.p[2], vx: Math.cos(a) * f, vy: .75 + acaso() * .9, vz: Math.sin(a) * f, r: .3, R: 1.75 + acaso() * .75, v: 0, vida: (13 + acaso() * 6) / (1 + ch * .7 + vt.w * .12), s: acaso(), rot: acaso() * TAU, vr: r(.12), tb: .05 + acaso() * .1, ch: q.p[1] - .04, d: 0, a: 0 }); }
      }
      let x = 0, y = 0, z = 0, n = 0; for (let k = c.N.length - 1; k >= 0; k--) {
        const f = c.N[k]; f.v += dt; if (f.v > f.vida) { c.N[k] = c.N[c.N.length - 1]; c.N.pop(); continue; } const u = f.v / f.vida, ar = Math.exp(-dt * 1.15); const al = .7 + Math.min(1.3, (f.y - f.ch) * .28); /* em cima o vento puxa mais e a nuvem se deita */ f.vx = vx * al + (f.vx - vx * al) * ar; f.vz = vz * al + (f.vz - vz * al) * ar; f.vy = .05 - ch * .06 + (f.vy - .05) * Math.exp(-dt * 1.5);
        if ((f.tb -= dt) < 0) { /* parede, muro, casa e teto seguram a fumaça */ f.tb = .28 + acaso() * .12; const l = Math.hypot(f.vx, f.vy, f.vz); if (l > .12) { const m = l * .34 + f.r * .55, h = j.col.raio(f.x, f.y, f.z, f.vx / l, f.vy / l, f.vz / l, m, { chao: 0, movs: 0, vidro: 1 }); if (h?.n) { const p = f.vx * h.n[0] + f.vy * h.n[1] + f.vz * h.n[2]; if (p < 0) for (const [e, w] of [['vx', 0], ['vy', 1], ['vz', 2]]) f[e] -= h.n[w] * p * 1.15; if (h.t < f.r * .4) f.R = Math.max(.9, f.R - .12); } } f.ch = j.col.piso(f.x, f.y + .2, f.z, .3); }
        f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; f.r = f.R * (1 - Math.exp(-f.v * 1.35)) * (1 + u * .42) + .28; const mi = f.ch + f.r * .40; if (f.y < mi) f.y += (mi - f.y) * Math.min(1, dt * 4); f.rot += f.vr * dt; f.a = lim(f.v * 5) * lim((1 - u) * 1.9) ** .9; f.d = f.a * .62; x += f.x; y += f.y; z += f.z; n++;
      }
      if (n) { x /= n; y /= n; z /= n; let R = 0; for (const f of c.N) R = Math.max(R, Math.hypot(f.x - x, f.y - y, f.z - z) + f.r); c.x = x; c.y = y; c.z = z; c.r = R; if (R < 900) this.luz(c, dt); } else { c.r = .1; if (!sai) C.splice(i, 1); }
    }
    this.chi = chi > .004 ? 1 : 0; j.som?.laco('extintor', chi * .5, 5200); this.monta(cam);
  }
  // a nuvem faz sombra nela mesma: cada bola mede quanta fumaça há entre ela e o sol, e entre ela e o céu
  luz(c, dt) { const s = this.j.mo.U.uSol.value, N = c.N, n = N.length; for (let q = 0, m = Math.min(n, 5); q < m; q++) { const f = N[c.il = ((c.il | 0) + 1) % n]; let a = 0, b = 0; for (const g of N) { if (g === f) continue; const x = g.x - f.x, y = g.y - f.y, z = g.z - f.z, R = g.r * g.r, p = x * s.x + y * s.y + z * s.z, D = x * x + y * y + z * z; if (p > 0) { const e = D - p * p; if (e < R) a += g.a * (1 - e / R) * Math.min(1, p / g.r); } if (y > 0) { const e = x * x + z * z; if (e < R) b += g.a * (1 - e / R) * Math.min(1, y / g.r); } } const A = .05 + .95 * Math.exp(-a * 1.05), B = .26 + .74 * Math.exp(-b * .62); f.ls = f.ls === undefined ? A : f.ls + (A - f.ls) * .35; f.lc = f.lc === undefined ? B : f.lc + (B - f.lc) * .35; } }
  // desenho: de trás para a frente. Quem está no meio da nuvem só recebe as bolas mais perto, porque o resto já está tapado
  molde() { const mo = this.j.mo, ef = this.j.ef; if (!ef?.VF) return 0; if (!this.g) { this.g = mo.inst(ef.quad, { iA: 4, iV: 4, iC: 4, iD: 4 }, NG * MAX * 2 + 8); this.m = mo.mat(ef.VF[0], ef.VF[1], { uRui: mo.U.uRui, tFu: this.tx }, { transp: 1, premul: true, def: { FUMO: 1 } }); mo.malha(this.g, this.m, mo.transp, 11); } return 1; }
  monta(cam) {
    const mo = this.j.mo, ef = this.j.ef; if (!this.molde()) return;
    if (!this.tx.value) return; const O = this.O, corte = mo.nivel < 2 ? 4 : mo.nivel < 3 ? 5 : 8; let n = 0; for (const c of this.C) { if (Math.hypot(c.x - cam.x, c.z - cam.z) > 900) continue; const ini = n; for (const f of c.N) { const X = f.x - cam.x, Y = f.y - cam.y, Z = f.z - cam.z, D = f.D = Math.hypot(X, Y, Z) || .01; f.ux = X / D; f.uy = Y / D; f.uz = Z / D; O[n++] = f; }
      if (c.N.length > 6) { /* bola escondida atrás de várias outras não precisa ser desenhada */ const S = O.slice(ini, n).sort((p, q) => p.D - q.D), V = this.V_ ||= []; let v = 0; n = ini; for (const f of S) { let q = 0; for (let k = 0; k < v && q < corte; k++) { const g = V[k]; if (g.a < .7) continue; const co = f.ux * g.ux + f.uy * g.uy + f.uz * g.uz, ang = Math.sqrt(Math.max(0, 2 - 2 * co)) + f.r / f.D * .75; if (g.D < g.r * .8 || ang < g.r / g.D) q++; } if (q >= corte) continue; V[v++] = f; O[n++] = f; } } } O.length = n; O.sort((a, b) => b.D - a.D); const t = mo.nivel < 2 ? 8 : mo.nivel < 3 ? 14 : 99, de = this.den > 1.15 ? Math.max(0, n - t) : 0, L = this.g.lotes, A = L.iA.array, B = L.iV.array, K = L.iC.array, E = L.iD.array; let m = 0;
    const poe = (x, y, z, w, f, s, a) => { const i = m++ * 4; A[i] = x; A[i + 1] = y; A[i + 2] = z; A[i + 3] = w; B[i] = f.rot * (s > .5 ? 1 : -1) + s * 6; B[i + 1] = s; B[i + 2] = 0; B[i + 3] = 0; K[i] = .60; K[i + 1] = .60; K[i + 2] = .59; K[i + 3] = a; E[i] = f.ls ?? 1; E[i + 1] = f.ch; E[i + 2] = f.lc ?? 1; E[i + 3] = lim(f.v / f.vida * 1.15 + s * .12); };
    for (let k = de; k < n; k++) { const f = O[k]; poe(f.x, f.y, f.z, f.r * 1.42, f, f.s, f.a); if (mo.nivel > 1 && f.D < 70) { /* véu solto em volta, puxado pelo vento */ const g = f.s * 40 + f.rot, w = Math.hypot(this.vx || 0, this.vz || 0) || 1, e = f.r * (.35 + .5 * f.v / f.vida); poe(f.x + Math.cos(g) * f.r * .45 + (this.vx || 0) / w * e, f.y + f.r * (.10 + .30 * Math.sin(g * 1.7)), f.z + Math.sin(g) * f.r * .45 + (this.vz || 0) / w * e, f.r * 1.75, f, (f.s * 7.3) % 1, f.a * .34); } }
    this.g.instanceCount = m; if (m) for (const q of Object.values(L)) { q.clearUpdateRanges(); q.addUpdateRange(0, m * 4); q.needsUpdate = true; }
  }
  // ---------- bots ----------
  leva(s) { return s.fum ??= s.niv == 'medico' ? 2 : s.cb?.eq?.lider === s ? 1 : acaso() < .55 ? 1 : 0; }
  // alguém deste lado joga fumaça entre o lugar a proteger (x, z) e quem está atirando para lá. Devolve 1 se jogou
  tapa(lado, x, z, P, por, so, quem) {
    const j = this.j, G = j.guerra, t = G.t; if (t < this.tl[lado ? 1 : 0] || this.C.length > 3 || !P.length) return 0; let mx = 0, mz = 0; for (const p of P) { mx += p.x; mz += p.z; } mx /= P.length; mz /= P.length; const D = dist(mx, mz, x, z); if (D < 14 || D > 190) return 0;
    const l = Math.min(11, D * .42), vt = j.mo.U.uVento.value, X = x + (mx - x) / D * l - vt.x * vt.w * 1.6, Z = z + (mz - z) / D * l - vt.z * vt.w * 1.6; if (this.em(X, j.mapa.altura(X, Z) + 1, Z) > .3) return 0; let M = null, m = 1e9; for (const s of quem ? [quem] : G.A[lado ? 1 : 0]) { const c = s.cb; if (!c?.pode || s.noCarro || s.bordo || s.queda || s.lanca || s.ajuda && !quem || !s.arma || c.rec > .6 || c.sup > 1.18 || so && c.eq !== so || this.leva(s) < 1) continue; const d = dist(s.x, s.z, X, Z); if (d < 4 || d > 31 || d >= m) continue; m = d; M = s; } if (!M) return 0;
    const V = this.gr.mira([M.x, M.yv + 1.75, M.z], [X, j.mapa.altura(X, Z), Z], M.cb, null); if (!V) return 0; M.fum--; M.lanca = { t: 0, V, fumo: 1 }; this.gr.lg_ = 1; M.cb.ag = 0; this.tl[lado ? 1 : 0] = t + 9 + acaso() * 8; this.n.jogou++; this.n[por] = (this.n[por] || 0) + 1; G.fala(M.cb, por == 'voce' ? 'fumacaVoce' : 'fumaca'); return 1;
  }
  // quem estava olhando para lá e perdeu a vista avisa o grupo
  ouve() { const j = this.j, G = j.guerra; if (!G) return; for (const c of this.C) { if (c.dito || c.t < 3) continue; c.dito = 1; for (const s of G.A[c.lado ? 0 : 1]) { const k = s.cb?.alvo; if (!s.cb?.pode || !k?.ok || dist(s.x, s.z, c.x, c.z) > 90) continue; G.fala(s.cb, 'fumacaDeles'); break; } } }
}
