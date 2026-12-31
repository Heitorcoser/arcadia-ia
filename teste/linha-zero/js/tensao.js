// O comando de cada lado não deixa a frente parada: quando uma parte do mapa fica quieta tempo demais, ele manda patrulha, ronda de carro, tocaia numa casa ou morteiro para lá.
// Só usa gente que já existe e só sabe o que o rádio contou: a direção geral, com erro. A conta de quem joga mede o que ele mesmo vê, ouve e sente.
import { lim, acaso, dist } from './nucleo.js';
const FORCA = { viu: 1, rente: 1, tiro: .8, passo: .7, voz: .7, motor: .6, longe: .3 };
export class Tensao {
  constructor(G) { this.G = G; this.j = G.j; this.zera(); }
  zera() { this.ta = 0; this.ab = 0; this.v = 1; this.t = 0; this.quieto = 0; this.tq = 12; this.rumo = null; this.ult = ''; this.n = {}; this.off = 0; }
  // chegou um sinal de perigo em quem joga
  sente(q, f = FORCA[q]) { if (f >= .4) this.quieto = 0; else this.quieto = Math.max(0, this.quieto - 1.2); this.v = Math.max(this.v, f); }
  // o mundo avisa: tiro, passo, voz e motor de quem é do outro lado
  ouviu(x, z, tipo, quem) { const j = this.j; if (!quem || quem.fp) return; const d = dist(x, z, j.p.x, j.p.z); if (tipo == 'tiro') { const o = this.G.hostil(quem, j.maos?.s); if (d < (o ? 300 : 120)) this.sente('tiro', d < 130 ? .8 : .45); else if (d < 650) this.sente('longe'); return; } if (!this.G.hostil(quem, j.maos?.s)) return; if (tipo == 'passo' && d < 26 || tipo == 'voz' && d < 42 || tipo == 'motor' && d < 120) this.sente(tipo); }
  quadro(dt) {
    const j = this.j, G = this.G, P = G.partida; if (!P || P.espera || P.D.fim || this.off) return; this.v = Math.max(0, this.v - dt * .05); if (G.sup > .2) this.sente('rente'); if (j.cuidar?.sd.morto || j.cuidar?.sd.desmaio || j.voa) { this.quieto = 0; return; } this.quieto += dt; if ((this.t -= dt) > 0) return; this.t = 1.5; if (!this.ab) this.abertura(P);
    { /* para onde ele vai: média do caminho dos últimos segundos */ const r = this.rumo ||= { x: j.p.x, z: j.p.z, vx: 0, vz: 0 }; r.vx += ((j.p.x - r.x) / 1.5 - r.vx) * .3; r.vz += ((j.p.z - r.z) / 1.5 - r.vz) * .3; r.x = j.p.x; r.z = j.p.z; }
    for (const s of G.A[P.lado ? 0 : 1]) if (s.cb?.pode && dist(s.x, s.z, j.p.x, j.p.z) < 130 && s.cb.K.get(j.maos.s)?.ve) { this.sente('viu', .6); break; }
    // quanto silêncio dá para aguentar: menos no fim da partida, mais logo depois de um susto grande
    const lm = P.D.t < 240 ? 6 : 9; if (this.quieto > 7 && G.t > (this.tv || 0) && this.vulto(P)) return;  /* ninguém por perto e ninguém vindo: alguém já sai agora, porque leva tempo para chegar */ let mp = 1e9; for (const e of G.E) if (e.lado != P.lado && e.V.length) mp = Math.min(mp, dist(e.lider.x, e.lider.z, j.p.x, j.p.z)); if (this.quieto > (mp > 300 ? 5 : 7) && G.t > this.ta - (this.quieto > 14 ? 18 : 0)) this.artilharia(mp > 300); if (this.quieto < (mp > 300 ? 0 : lm) || G.t < this.tq) return; this.tq = G.t + 7; this.aperta(P, mp > 300);
  }
  aperta(P, cedo) {
    const j = this.j, G = this.G, t = G.t, r = this.rumo, x = j.p.x + lim(r.vx, -9, 9) * 11, z = j.p.z + lim(r.vz, -9, 9) * 11, ini = P.lado ? 0 : 1, base = P.base(); const L = G.E.filter(e => e.lado == ini && !e.ordem && e.V.length > 1 && !e.reune && e.est == 'calmo' && !e.V.some(s => s.bordo) && !(t < (e.tten || 0))).map(e => [dist(e.lider.x, e.lider.z, x, z), e]).sort((a, b) => a[0] - b[0]); if (dist(x, z, base.x, base.z) < 170) return; /* na base ninguém vem buscar briga */
    /* patrulha a caminho: corrige o rumo dela conforme ele anda, e ela vai ficando mais desconfiada quando chega perto */ let indo = 0; for (const e of G.E) { if (e.lado != ini || !e.V.length || !e.chama?.ten) continue; const c = e.chama, d = dist(e.lider.x, e.lider.z, j.p.x, j.p.z); if (d < 520) indo = 1; if (dist(c.x, c.z, x, z) > 45) { c.x = x + (acaso() - .5) * 26; c.z = z + (acaso() - .5) * 26; c.ate = Math.max(c.ate, t + 50); if (d < 200 && e.lider.cb && !e.V.some(s => s.noCarro)) e.lider.cb.P = null; } if (d < 75 && e.est == 'calmo' && t > (e.tsus || 0)) { e.tsus = t + 14; e.lider.cb?.suspeita(j.p.x + (acaso() - .5) * 44, j.p.z + (acaso() - .5) * 44, .7); this.fez('perto'); return; } }
    if (indo && (cedo || this.quieto < 18)) return;
    let nm = 0; for (const [d, e] of L) {
      if (d < 55) { /* já está perto: vai olhar o barulho */ e.tten = t + 25; for (const s of e.V) s.cb.suspeita(j.p.x + (acaso() - .5) * 30, j.p.z + (acaso() - .5) * 30, .8); return this.fez('perto'); }
      if (d > 900) break; if (e.V.some(s => s.noCarro)) { const v = e.lider.vg || e.V.find(s => s.vg)?.vg, K = j.motoristas?.carona.caca; if (v?.m && v.modo != 'caca' && K && d < 700) { e.tten = t + 90; v.alvo = [x, z]; K.comeca(v, 'ataca', 70); v.caca.d = [x + (acaso() - .5) * 60, z + (acaso() - .5) * 60]; return this.fez('carro'); } continue; }
      // uma casa no caminho dele, e eles chegam antes: tocaia
      if (acaso() < .4) { const b = j.col.prediosPerto(x, z, 70).filter(b => !b.caiu && G.casas.g(b.t) && dist(b.x, b.z, j.p.x, j.p.z) > 38).sort((p, q) => dist(p.x, p.z, x, z) - dist(q.x, q.z, x, z))[0]; if (b && dist(e.lider.x, e.lider.z, b.x, b.z) < dist(j.p.x, j.p.z, b.x, b.z) * 1.5 + 25 && G.casas.ocupa(e, b, j.p.x, j.p.z, 80)) { e.tten = t + 100; e.rap = 1; return this.fez('tocaia'); } }
      e.tten = t + 24; const er = 14 + d * .05; e.trin = null; G.casas.larga(e); e.chama = { x: x + (acaso() - .5) * er, z: z + (acaso() - .5) * er, perto: 16, ate: t + 110, ten: 1 }; if (e.lider.cb) e.lider.cb.P = null; e.pausa = 0; e.rap = 1; this.fez('patrulha'); if (++nm >= (P.porLado > 16 && this.quieto > 12 ? 2 : 1)) return;
    }
  }
  // alguém do outro lado viu um vulto no lugar por onde ele passa: não sabe quem é nem onde está direito, e atira naquela direção. A bala passa perto, nunca é certeira
  vulto(P) {
    const j = this.j, G = this.G, b = P.base(); this.tv = G.t + 3; if (dist(j.p.x, j.p.z, b.x, b.z) < 150 || j.dir?.car && j.dir.car.t == 'blindado') return 0; const y = j.p.y + Math.min(1.3, j.h || 1.3); let M = null, m = 1e9;
    for (const s of G.A[P.lado ? 0 : 1]) { const c = s.cb; if (!c?.pode || s.noCarro || s.bordo || s.ajuda || c.pan || c.inv || c.eq.toc || c.eq.trava || c.A.foguete || c.pentes < 2 || G.t < (c.tvu || 0)) continue; const d = dist(s.x, s.z, j.p.x, j.p.z); if (d < 60 || d > Math.min(290, c.alc * 1.1) || d >= m) continue; if (j.col.ve(s.x, s.yv + 1.5, s.z, j.p.x, y, j.p.z) < .2) { /* não vê, mas ouviu alguém correndo no mato: atira no barulho */ if (d > 135 || Math.hypot(this.rumo?.vx || 0, this.rumo?.vz || 0) < 2.2) continue; const D = [j.p.x - s.x, y - s.yv - 1.5, j.p.z - s.z], l = Math.hypot(...D), h = j.col.raio(s.x, s.yv + 1.5, s.z, D[0] / l, D[1] / l, D[2] / l, l * .6, { vidro: 0 }); if (h) continue; } m = d; M = s; }
    if (!M) return 0; const c = M.cb, er = 4 + m * .022; c.tvu = G.t + 50; c.eq.prT = G.t + 7 + acaso() * 5; if (!c.sabe(j.maos.s, j.p.x, j.p.y, j.p.z, er, 1, 'vulto')) return 0; this.tv = G.t + 20 + acaso() * 18; this.fez('vulto'); return 1;
  }
  // a guerra já estava acontecendo: nos primeiros segundos os dois lados se bombardeiam no meio do campo, onde não há ninguém
  abertura(P) { this.ab = 1; const g = this.j.granada, L = P.areas; for (const l of [0, 1]) for (let i = 0, n = 0; i < 40 && n < 6; i++) { const a = L[acaso() * L.length | 0], x = a.x + (acaso() - .5) * 150, z = a.z + (acaso() - .5) * 150; if (!this.vazio(x, z, 70)) continue; n++; g.M.push({ t: g.t + 2 + n * 4.5 + acaso() * 5 + l * 2, x, z, lado: l, raso: 1, longe: 60 }); } this.ta = this.G.t + 45; }
  vazio(x, z, R) { return !this.j.gente.L.some(s => !s.fp && !s.sd?.morto && dist(s.x, s.z, x, z) < R) && !this.j.col.prediosPerto(x, z, 4).length; }
  // tiro de assédio no caminho de quem anda pelo campo. Assusta, treme o chão e não acerta. Ora um tiro solto, ora uma salva, ora uma fila que vem andando e passa ao lado
  artilharia(longe) {
    const j = this.j, G = this.G, P = G.partida, r = this.rumo, b = P.base(), l = P.lado ? 0 : 1, g = j.granada; this.ta = G.t + 6; if (dist(j.p.x, j.p.z, b.x, b.z) < 150) return; const anda = Math.hypot(r.vx, r.vz) > 1, a0 = anda ? Math.atan2(r.vx, r.vz) : acaso() * 6.28, q = acaso(), poe = (x, z, t, k = 58) => g.M.push({ t: g.t + t, x, z, lado: l, raso: acaso() < .7, longe: k }); let fim = 5, ok = 0;
    if (q < .3) { /* fila: cada tiro mais perto que o outro, passa ao lado e some */ const a = a0 + (acaso() - .5) * .8, s = acaso() < .5 ? 1 : -1, n = 4 + (acaso() * 2 | 0), lx = Math.cos(a) * s * 62, lz = -Math.sin(a) * s * 62; for (let i = 0; i < n; i++) { const d = 150 - i * 52, x = j.p.x + Math.sin(a) * d + lx + (acaso() - .5) * 12, z = j.p.z + Math.cos(a) * d + lz + (acaso() - .5) * 12; if (!this.vazio(x, z, 42)) continue; poe(x, z, 2.5 + i * (2 + acaso() * .7), 52); ok++; } fim = 2.5 + n * 2.4; }
    else { const a = a0 + (acaso() - .5) * 2.4, d = 90 + acaso() * (q < .55 ? 40 : 75), x = j.p.x + Math.sin(a) * d, z = j.p.z + Math.cos(a) * d; if (!this.vazio(x, z, 42)) return; const n = q < .55 ? 1 : 2 + (acaso() * 3 | 0); for (let i = 0; i < n; i++) poe(x + (acaso() - .5) * 46 * (i ? 1 : 0), z + (acaso() - .5) * 46 * (i ? 1 : 0), 2.5 + i * (1.6 + acaso() * 2.6)); ok = n; fim = 2.5 + n * 2.6; }
    if (!ok) return; this.ta = G.t + fim + (longe ? 9 + acaso() * 13 : 24 + acaso() * 30); this.quieto = Math.min(this.quieto, 2); this.fez('morteiro');
  }
  // um ou dois grupos do outro lado preferem as áreas por onde ele está passando: quem empurra encontra resistência
  puxa(e, a) { const P = this.G.partida, j = this.j, r = this.rumo; if (!r || j.voa || this.off || e.lado == P.lado) return 1; const x = j.p.x + lim(r.vx, -9, 9) * 25, z = j.p.z + lim(r.vz, -9, 9) * 25, D = o => dist(o.x, o.z, x, z); if (D(a) > 270) return 1; const n = this.G.E.filter(q => q !== e && q.lado == e.lado && q.V.length && q.obj && D(q.obj.a) < 270).length, quer = Math.max(1, Math.round(P.porLado / 7)); return n < quer ? 2.6 : .8; }
  fez(q) { this.n[q] = (this.n[q] || 0) + 1; this.ult = q; }
}
