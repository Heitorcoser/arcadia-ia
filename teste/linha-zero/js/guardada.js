// A partida guardada: de dois em dois segundos, e na hora em que a página vai embora, o jogo anota placar, relógio, áreas, gente, carros e você.
// Se a página recarregar no meio (versão nova, F5, queda), a abertura oferece continuar de onde estava. Vale por quinze minutos e só neste navegador.
import { TIMES } from './areas.js'; import { dist } from './nucleo.js';
const CH = 'lz-partida', VALE = 15 * 60e3, n1 = v => Math.round(v * 100) / 100, CORPO = ['sangue', 'dor', 'adre', 'cons', 'perdido', 'F', 'P', 'kit'];
export class Guardada {
  constructor(P) { this.P = P; this.t = 0; globalThis.addEventListener?.('pagehide', () => this.anota()); globalThis.document?.addEventListener?.('visibilitychange', () => document.visibilityState == 'hidden' && this.anota()); }
  get j() { return this.P.j; }
  quadro(dt) { if ((this.t -= dt) < 0) { this.t = 2; this.anota(); } }
  foto() {
    const P = this.P, j = this.j, D = P.D, sd = j.cuidar?.sd, a = j.arma, c0 = j.dir?.car, c = c0?.heli ? null : c0, H = c0?.heli ? P.bases[c0.lado] : null; /* quem está no helicóptero volta na base */ if (!P.on || j.rede?.on || !D || D.fim || P.voltando || j.voa || P.espera && D.t >= D.dur - 1) return null;
    const S = [], meu = P.turma.e; for (const e of P.G.E) { const V = e.L.filter(s => !s.queda && !s.trip && !s.sd?.morto && s.linha >= 0); if (V.length) S.push({ l: e.lado, m: e === meu ? 1 : 0, c: e.casa ? 1 : 0, s: V.map(s => [n1(s.noCarro?.car.heli ? P.bases[e.lado].x : s.x), n1(s.noCarro?.car.heli ? P.bases[e.lado].z : s.z), n1(s.yaw), s.qi, n1(s.sem), s.ax, s.niv, s.tras ?? -1, s.noCarro ? 1 : 0]) }); }
    const C = (P.frota || []).map(f => { const c = f.c; return c && !c.queimado ? [...c.g.map(n1), n1(c.yaw), Math.round(c.saude), n1(c.gas), n1(c.tanque ?? 100), c.motor?.chapa || c.chapa ? 1 : 0] : 0; }), ic = c ? P.frota.findIndex(f => f.c === c) : -1;
    return { v: 1, q: Date.now(), l: P.lado, t: n1(D.t), dur: D.dur, a: D.A.map(a => [a.dono, n1(a.f)]), R: P.R, B: P.B.map(b => [b.mortos, b.abateu]), p: [n1(H ? H.x : j.p.x), n1(H ? j.mapa.altura(H.x, H.z) : j.p.y), n1(H ? H.z : j.p.z), n1(j.yaw), n1(j.pit)], ic, ib: c ? j.dir.i : 0, ct: c && ic < 0 ? [c.t, ...c.g.map(n1), n1(c.yaw), Math.round(c.saude), n1(c.gas)] : 0, ar: a ? [j.dir?.iAntes ?? a.i, a.est.map(e => e?.bala ?? 0), a.est.map(e => e?.res ?? 0)] : 0, gr: j.granada ? [j.granada.n, j.granada.nb, j.granada.nf] : 0, sd: sd && !sd.morto ? Object.fromEntries(CORPO.map(k => [k, sd[k]])) : 0, h: n1(j.mo.hora), ce: j.clima?.i || 0, ac: j.achados?.guarda(), pc: j.pecas?.guarda(), co: j.comida ? [n1(j.comida.f), j.comida.L] : 0, S, C };
  }
  anota() { try { const f = this.foto(); if (f) localStorage.setItem(CH, JSON.stringify(f, (k, v) => k == 'g' || v === undefined ? undefined : v)); } catch { } }
  esquece() { try { localStorage.removeItem(CH); } catch { } }
  // o que dá para continuar agora, ou nada
  tem() { try { const f = JSON.parse(localStorage.getItem(CH)); if (f?.v != 1 || Date.now() - f.q > VALE || !(f.t > 20) || f.a.length != this.P.areas.length) return null; const p = [0, 0]; f.a.forEach(([d], i) => { if (d >= 0) p[d] += this.P.areas[i].val; }); f.placar = p; return f; } catch { return null; } }
  texto(f) { return `${TIMES[0].nome} ${f.placar[0]}, ${TIMES[1].nome} ${f.placar[1]}, faltando ${Math.floor(f.t / 60)}:${String(Math.floor(f.t % 60)).padStart(2, '0')}`; }
  // põe tudo de volta. Chamado por Partida.comeca, com a tela ainda escura
  poe(f) {
    const P = this.P, j = this.j, G = P.G, D = P.D, V = j.vei; D.dur = f.dur; D.t = f.t; D.A.forEach((a, i) => { [a.dono, a.f] = f.a[i]; }); Object.assign(P.R, f.R); P.B.forEach((b, i) => { [b.mortos, b.abateu] = f.B[i]; }); if (f.h !== undefined) j.mo.hora = f.h; if (f.ce >= 0 && f.ce < 5) { j.clima?.muda(f.ce, 1); if (j.dia) { j.dia.solto = j.dia.c ? 0 : 1; j.dia.t = 120; } } if (f.ac) j.achados?.volta(f.ac); if (f.pc) j.pecas?.volta(f.pc); if (f.co && j.comida) { j.comida.f = f.co[0]; j.comida.L = f.co[1]; }
    P.frota?.forEach((q, i) => { const s = f.C[i], c = q.c; if (!s || !c) return; c.assenta(s[0], s[2], s[3]); if (Math.abs(s[1] - c.g[1]) < 1.2) c.g[1] = s[1]; c.saude = s[4]; c.gas = s[5]; c.tanque = s[6]; if (s[7]) V.poeChapa?.(c, 1); V.poeMat(c); c.andou = 3; c.acorda(); });
    let meu = null; for (const e of f.S) { const L = []; for (const [x, z, yaw, qi, sem, ax, niv, tras, carro] of e.s) { let q = [x, z]; if (carro || !j.gente.livre.length) q = G.chao(x + 2, z + 1, 5) || q; const s = j.gente.nasce({ x: q[0], z: q[1], yaw, quem: qi, lado: e.l, sem, ax }); if (s.linha < 0) { j.gente.some(s); break; } s.niv = s.kit = niv; if (tras >= 0) s.tras = tras; L.push(s); } if (!L.length) continue; const g = G.grupo(L, { pausa: .3 }); if (!g) continue; g.nav0 = 1; if (e.m) meu = g; }
    const [x, y, z, yaw, pit] = f.p; j.p.x = x; j.p.z = z; j.p.y = Math.max(j.mapa.altura(x, z), j.col.piso?.(x, y + .2, z, .6) ?? -1e9); j.yaw = yaw; j.pit = pit; j.vy = 0; const q = { x, y: j.p.y, z }; j.col.empurra(q, .35, 1.7); if (dist(q.x, q.z, x, z) < 2) { j.p.x = q.x; j.p.z = q.z; }
    if (f.sd && j.cuidar) { j.cuidar.novo(); const sd = j.cuidar.sd; for (const k of CORPO) if (f.sd[k] !== undefined) sd[k] = f.sd[k]; for (const w of sd.F) w.osso_ ??= j.gente.E.i.Spine1; sd.mudou = 1; } else if (!f.sd) P.naBase();
    if (f.ar && j.arma) { f.ar[1].forEach((b, i) => { if (j.arma.est[i]) { j.arma.est[i].bala = b; if (f.ar[2]) j.arma.est[i].res = f.ar[2][i]; } }); if (f.ar[0] != j.arma.i) j.arma.pega(f.ar[0]); else j.arma.hud(); } if (f.gr && j.granada) [j.granada.n, j.granada.nb, j.granada.nf = 2] = f.gr;
    let c = f.ic >= 0 ? P.frota[f.ic].c : null; if (f.ct) { const [t, X, , Z, w, sa, ga] = f.ct; c = V.L.find(q => q.t == t && dist(q.g[0], q.g[2], X, Z) < 6) || V.nasce({ t, x: X, z: Z, yaw: w, gas: 40, motor: 100 }); c.saude = sa; c.gas = ga; } if (c && f.sd) j.dir?.entra(c, f.ib);
    if (meu) P.turma.adota(meu); P.espera = 0; this.t = 3;
  }
}
