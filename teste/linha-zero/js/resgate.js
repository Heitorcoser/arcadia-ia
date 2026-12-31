// Ferido no meio do fogo. Os amigos pesam o risco, pedem cobertura e um vai buscar; se outro já caiu tentando, ficam com medo de ser armadilha.
// Quem o derrubou sabe que alguém vem: uns vigiam o lugar, outros vão até lá. Nada disso é escrito em tela: quem joga ouve, vê e decide se entra.
import { lim, acaso, angulo, dist } from './nucleo.js';
const GENTE = { afobado: .22, medroso: -.4, frio: .02, cacador: .05, firme: .2, comum: 0 };
export class Resgate {
  constructor(G) { this.G = G; this.j = G.j; this.t = 0; this.n = { foi: 0, cobriu: 0, medo: 0, vigia: 0, ver: 0, desarmou: 0 }; }
  onde(v) { return v.queda ? [v.queda.X[0], v.queda.X[2]] : [v.x, v.z]; }
  // de onde vem o perigo para quem chegar neste ponto: o que o lado dele sabe agora, não o que é verdade
  perigo(v, x, z) {
    const G = this.G, y = this.j.col.piso(x, (v.yv ?? 0) + .6, z) + 1, D = []; for (const s of G.A[v.lado ? 1 : 0]) { const c = s.cb; if (!c || dist(s.x, s.z, x, z) > 70) continue; for (const k of c.K.values()) { if (!k.ok || k.fora || k.isca || c.t - k.t > 9 || D.some(q => q.e === k.e)) continue; const d = dist(k.x, k.z, x, z); if (d > 230) continue; D.push({ e: k.e, x: k.x, z: k.z, d, ve: this.j.col.ve(k.x, k.y + 1.4, k.z, x, y, z) > .25 ? 1 : 0 }); } }
    return D;
  }
  quadro(dt) {
    if ((this.t -= dt) > 0) return; this.t = .5; const j = this.j, G = this.G, S = j.socorro; if (!S || !j.gente) return;
    this.cobreEu();
    for (const v of j.gente.L) {
      const sd = v.sd; if (v.fp || !v.queda || !sd || sd.morto || v.noCarro || !v.cb) { if (v.rg) v.rg = null; continue; } const R = v.rg ||= { t0: G.t, tq: G.t + 1.2 + acaso() * 1.5, caiu: 0, dito: 0, vai: null };
      if (R.vai && (R.vai.queda || R.vai.sd?.morto)) { /* quem foi buscar também caiu */ R.caiu++; R.vai = null; R.tq = G.t + 5 + acaso() * 4; const p = this.perto(v, 45); if (p && R.dito < 3) { R.dito = 3; G.fala(p.cb, 'armadilha'); this.n.medo++; } } else if (R.vai && R.vai.ajuda?.v !== v) R.vai = null;
      /* longe demais para ouvir o grito: alguém avisa pelo rádio, uma vez */ if (!R.rad && !v.quem && v.lado == (j.lado | 0) && !j.voa && G.t - R.t0 > 3 && G.t > (this.tr || 0) && !j.cuidar?.sd.morto) { const [X, Z] = this.onde(v), d = dist(X, Z, j.p.x, j.p.z); if (d > 42 && d < 260 && S.urgencia(v) > 9) { R.rad = 1; this.tr = G.t + 35; const a = angulo(Math.atan2(j.p.x - X, j.p.z - Z) - j.yaw), q = Math.abs(a) < .5 ? 'na sua frente' : Math.abs(a) > 2.6 ? 'atrás de você' : a > 0 ? 'à sua esquerda' : 'à sua direita', m = Math.round(d / 10) * 10; S.legenda([`Homem ferido, ${m} metros ${q}. Ele está vivo!`, `Um dos nossos caiu, ${m} metros ${q}!`, `Ele ainda responde, ${m} metros ${q}. Quem está perto?`][acaso() * 3 | 0], null, 0, 4200); } }
      if (v.quem && v.quem.ajuda?.fase != 'aperta' || v.sendo == 1 || G.t < R.tq) continue; if (S.urgencia(v) < 9 && !sd.anda.rasteja) continue; R.tq = G.t + 1.4; const [x, z] = this.onde(v), D = this.perigo(v, x, z), risco = D.filter(q => q.ve).length; if (!risco && D.length < 1) { if (this.manda(v, R, 0)) continue; }
      this.manda(v, R, risco, D);
    }
  }
  // quem joga foi buscar um ferido debaixo de fogo: quem está por perto atira para ele poder chegar
  cobreEu() { const j = this.j, G = this.G; if (j.voa || j.dir?.car || j.cuidar?.sd.morto || j.cuidar?.sd.desmaio) return; let V = j.arrasta || j.cuidar?.press?.q || j.cuidar?.faz?.q; if (!V) { const ox = this.ox ?? j.p.x, oz = this.oz ?? j.p.z, a = j.p.x - ox, b = j.p.z - oz, l = Math.hypot(a, b); this.ox = j.p.x; this.oz = j.p.z; if (l > .9) for (const v of j.gente.L) { if (v.fp || !v.queda || !v.sd || v.sd.morto || v.lado != (j.lado | 0) || v.quem) continue; const X = v.x - j.p.x, Z = v.z - j.p.z, d = Math.hypot(X, Z); if (d < 45 && d > 2 && (X * a + Z * b) / (d * l) > .86) { V = v; break; } } } if (!V || V.fp || V.lado != (j.lado | 0)) return; const [x, z] = this.onde(V), D = this.perigo(V, x, z); if (!D.length) return; let f = null; for (const e of G.E) { if (e.lado != (j.lado | 0)) continue; const s = e.V.find(s => s.cb.modo == 'guerra' && !s.noCarro && dist(s.x, s.z, x, z) < 70); if (!s) continue; e.prT = Math.max(e.prT || 0, G.t + 5); if (!f || dist(s.x, s.z, j.p.x, j.p.z) < dist(f.x, f.z, j.p.x, j.p.z)) f = s; } if (f && G.t > (this.tcu || 0)) { this.tcu = G.t + 16; this.n.meCobre = (this.n.meCobre || 0) + 1; this.j.granada.fumo.tapa(j.lado | 0, x, z, D.filter(q => q.ve), 'voce') || G.fala(f.cb, 'tecubro'); } }
  // o ferido sabe que tem arma apontada para ele? Então fica deitado e quieto, como se já tivesse morrido, em vez de sentar no meio do fogo
  exposto(s) { const c = s.cb; if (!c || s.fp) return 0; if (this.G.t < (s.texp || 0)) return s.expo; s.texp = this.G.t + .7; const [x, z] = this.onde(s), y = (s.yv || 0) + 1; /* altura da cabeça de quem senta */ let e = 0; for (const k of c.K.values()) { if (!k.ok || k.fora || k.isca || c.t - k.t > 16) continue; const d = dist(k.x, k.z, x, z); if (d < 190 && this.j.col.ve(k.x, k.y + 1.4, k.z, x, y, z) > .3) e += d < 18 ? .5 : 1; } return s.expo = e; }
  perto(v, r) { const [x, z] = this.onde(v); let M = null, m = r; for (const s of this.G.A[v.lado ? 1 : 0]) if (s !== v && s.cb?.pode && !s.noCarro) { const d = dist(s.x, s.z, x, z); if (d < m) { m = d; M = s; } } return M; }
  manda(v, R, risco, D) {
    const G = this.G, S = this.j.socorro, [x, z] = this.onde(v), C = []; let cob = 0; for (const s of G.A[v.lado ? 1 : 0]) {
      const c = s.cb; if (s === v || !c?.pode || s.noCarro || s.bordo || s.queda || s.mot) continue; const d = dist(s.x, s.z, x, z); if (d > 95) continue; if (c.modo == 'guerra' && !s.ajuda && c.bala > 0) cob++; if (s.ajuda || c.pan || c.inv || s.lanca || s.sd && (s.sd.vazao > 2.5 || s.sd.anda.manca > .55)) continue;
      const n = S.sabe(s), w = c.cor * .95 + c.exp * .25 + (GENTE[c.gen?.nome] || 0) + (n == 'medico' ? .5 : n == 'leigo' ? -.12 : 0) + (c.eq === v.cb.eq ? .24 : 0) + (d < 14 ? .25 : 0) - c.sup * .7 - Math.min(3, risco) * .24 - d / 130 - R.caiu * .34 + (acaso() - .5) * .34 - (c.alvo?.ve && dist(s.x, s.z, c.alvo.x, c.alvo.z) < 28 ? .8 : 0); C.push([w, s, d]);
    }
    if (!C.length) return 0; C.sort((a, b) => b[0] - a[0]); const [w, s, d] = C[0]; const lm = .5 + (risco && cob < 2 ? .22 : 0); if (w < lm) { if (G.t - R.t0 > 5 && R.dito < 1) { R.dito = 1; G.fala(s.cb, 'ferido'); } return 0; }
    // os outros atiram enquanto ele corre
    if (risco) { const e = s.cb.eq; e.prT = Math.max(e.prT || 0, G.t + 11); if (v.cb.eq !== e) v.cb.eq.prT = Math.max(v.cb.eq.prT || 0, G.t + 11); this.n.cobriu++; } const c = s.cb; if (v.quem) S.larga(v.quem); R.vai = s; R.tq = G.t + 3; this.n.foi++; G.fala(c, risco ? 'resgata' : 'vouver'); const vai = () => { if (R.vai !== s || !c.pode || s.ajuda || !v.queda || v.sd.morto) return; c.P = null; c.cob = null; c.papel = null; c.ac = null; c.mira = 0; s.cego = 0; S.vai(s, v); s.ajuda.risco = risco; }; if (risco) { /* fumaça entre o ferido e quem atira: espera ela fechar antes de correr */ const f = this.j.granada.fumo.tapa(v.lado, x, z, (D || []).filter(q => q.ve), 'resgate'); if (f) this.n.fumo = (this.n.fumo || 0) + 1; G.depois(f ? 3.6 : .8 + acaso() * .8, vai); R.tq = G.t + (f ? 6 : 3); } else vai(); return 1;
  }
  // caminho de quem corre até o ferido: dá a volta na casa, corre curvado, e desiste se o fogo aperta. Devolve 1 se cuidou do andar
  corre(s, A, dt, x, z, d) {
    const c = s.cb; if (!c) return 0; if (c.sup > 1.05 + c.cor * .3 && d > 7) { /* não dá: volta para trás de alguma coisa */ this.j.socorro.larga(s); c.modo = 'guerra'; c.ac = null; return 1; }
    if (d < 6) { c.P = null; return 0; } if (!A.rota || dist(A.rota[0], A.rota[1], x, z) > 5) { if (A.pediu) return 0; A.pediu = 1; A.rota = [x, z]; this.G.pede(() => { A.pediu = 0; if (s.ajuda !== A) return; const k = c.alvo; c.vai(x, z, { abrigo: 1, ...(k && k.ok ? { medo: [k.x, k.z, 12] } : {}) }, 5); }); return 0; } if (!c.P) return 0; c.mira = 0; c.ag = 0; c.baixo = 1; c.segue(dt, A.risco ? 5.3 : 4.5); s.abaixa = 0; return 1;
  }
  // ---------- o outro lado ----------
  // derrubou um e não vê mais ninguém: fica de olho, porque alguém vem; ou vai lá ver. Devolve 1 se cuidou deste passo
  olha(cb, dt) {
    const G = this.G, s = cb.s, t = G.t; let g = cb.vig; if (!g) { if (t < (cb.tvig || 0)) return 0; cb.tvig = t + 1.5; if (cb.alvo?.ve || cb.sup > .8 || cb.esc || cb.papel || cb.inv || cb.pan) return 0; let V = null, m = 95; for (const [e, k] of cb.K) { if (!k.fora || e.fp || !e.queda || e.sd?.morto || cb.t - k.t > 7) continue; const d = dist(s.x, s.z, e.x, e.z); if (d < m) { m = d; V = e; } } if (!V || V.visto_ > 1 && !V.olhando) return 0; const n = cb.gen?.nome, r = acaso(), vai = n == 'afobado' ? .55 : n == 'cacador' ? .4 : n == 'medroso' ? 0 : .18; if (n == 'medroso' && r < .7) return 0; g = cb.vig = { v: V, f: r < vai && m > 9 ? 'vai' : 'vigia', ate: t + (r < vai ? 40 : 12 + acaso() * 16), t0: t }; V.visto_ = (V.visto_ || 0) + 1; this.n[g.f == 'vai' ? 'ver' : 'vigia']++; }
    const v = g.v; if (t > g.ate || cb.alvo?.ve || cb.sup > .9 || !v.queda || v.sd?.morto || !this.j.gente.L.includes(v)) { v.visto_ = Math.max(0, (v.visto_ || 1) - 1); cb.vig = null; cb.tvig = t + 12; if (cb.ac == 'vig') cb.troca(cb.alvo ? 'aberto' : 'fim', .4); return 0; }
    const [x, z] = this.onde(v), d = dist(s.x, s.z, x, z); cb.ac = 'vig'; cb.mira = 1; cb.aponta(x + Math.sin(t * .5 + s.sem * 9) * 1.4, (v.yv || 0) + .9, z + Math.cos(t * .4 + s.sem * 5) * 1.4);
    if (g.f == 'vigia') { cb.ag = 1; cb.baixo = 0; cb.P = null; cb.parado(); return 1; }
    /* devagar, arma apontada. Chegou e ele não luta mais: afasta a arma e segue em frente */ cb.ag = 0; cb.baixo = .7; if (d < 2.6) { cb.P = null; cb.parado(); g.p = (g.p || 0) + dt; if (g.p > 1.3) { if (v.fase != 'atira') { this.j.vida.largaArma?.(v); v.minha = null; if (v.cb) { v.cb.bala = 0; v.cb.pentes = 0; } this.n.desarmou++; G.fala(cb, 'naoluta'); } g.ate = 0; } return 1; } if (!cb.P) { if (cb.pediu) { cb.parado(); return 1; } if ((g.te = (g.te || 0) + 1) > 4) { g.f = 'vigia'; return 1; } cb.pediu = 1; G.pede(() => { cb.pediu = 0; if (cb.vig === g) cb.vai(x, z, { abrigo: 1.2 }, 1.9); }); cb.parado(); return 1; } cb.segue(dt, d < 14 ? 1.5 : 2.6); return 1;
  }
}
