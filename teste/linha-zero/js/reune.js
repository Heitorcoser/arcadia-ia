// Ninguém vai sozinho para cima do inimigo. Quem sobrou de um grupo procura o grupo amigo mais perto e entra nele; sem grupo por perto, volta para a base e espera a próxima leva.
import { dist } from './nucleo.js';
const LONGE = 650, PAR = 230, CABE = 5;
export class Reune {
  constructor(P) { this.P = P; this.t = 0; this.juntou = 0; }
  get G() { return this.P.G; }
  // grupo que o comando pode mexer: a pé ou de carro, sem ordem de quem joga
  livre(e) { return e.V.length && !e.meu && !e.ordem && e.tipo == 'pe'; }
  // quanto falta para a base do outro lado, em metros
  frente(l, x, z) { const b = this.P.bases[1 - l]; return dist(x, z, b.x, b.z); }
  acha(e) {
    const s = e.lider, um = e.V.length == 1, f = this.frente(e.lado, s.x, s.z); let M = null, mm = um ? LONGE : PAR;
    for (const q of this.G.E) { if (q === e || q.lado != e.lado || !this.livre(q) || q.V.length + e.V.length > CABE || !q.lider?.cb) continue; const o = q.lider, d = dist(o.x, o.z, s.x, s.z), v = d + Math.max(0, f - this.frente(e.lado, o.x, o.z)) * .7 + (q.est != 'calmo' ? 60 : 0) + (q.V.length == 1 ? 40 : 0) - (e.reune?.q === q ? 60 : 0); /* prefere quem está atrás, para não atravessar o campo sozinho */ if (v < mm) { mm = v; M = q; } } return M;
  }
  quadro(dt) {
    if ((this.t -= dt) > 0) return; this.t = 1.6; const G = this.G; let morreu = 0;
    for (const e of [...G.E]) {
      if (!this.livre(e) || e.V.length > 2 || e.V.length == 2 && e.n0 < 3 && !e.reune) { if (e.reune) e.reune = null; continue; } const s = e.lider, um = e.V.length == 1; if (!s?.cb?.pode || s.ajuda || s.busca || e.V.some(o => o.bordo)) continue; if (um && e.casa && G.t < (e.segR || 0)) continue; /* está segurando uma janela da praça: o reforço vem até ele */ const q = this.acha(e);
      if (!q && !um) { e.reune = null; continue; } if (e.est != 'calmo' || s.cb.modo != 'calmo') { /* sobrou um no meio do tiroteio, com amigos do lado: entra no grupo deles na hora */ if (um && q && dist(s.x, s.z, q.lider.x, q.lider.z) < 45 && !s.noCarro && !q.V.some(o => o.noCarro || o.bordo)) { this.junta(e, q); morreu = 1; } continue; }
      const b = this.P.bases[e.lado], X = q ? q.lider.x : b.x, Z = q ? q.lider.z : b.z, d = dist(s.x, s.z, X, Z), an = e.reune; e.reune = { q, x: X, z: Z }; if (um) { e.obj = null; if (e.casa || e.trin) { G.casas.larga(e); e.trin = null; } if (e.chama) e.chama = null; }
      if (s.noCarro) { this.carro(e, s, X, Z, an); continue; }
      if (q && d < 34 && !q.V.some(o => o.noCarro || o.bordo) && !e.V.some(o => o.noCarro)) { this.junta(e, q); morreu = 1; continue; }
      if (!q && d < 45) { e.pausa = Math.max(e.pausa, 4); continue; }
      if (q?.reune?.q === e && q.id > e.id) { /* os dois estão sós: um espera e o outro vem */ e.pausa = Math.max(e.pausa, 4); continue; }
      const P = s.cb.P, p = P?.[P.length - 1]; if (!an || an.q !== q || p && dist(p[0], p[1], X, Z) > d + 25 || p && d < 200 && dist(p[0], p[1], X, Z) > 45) { s.cb.P = null; e.pausa = 0; } if (q && d < 110 && q.est == 'calmo' && !q.casa) q.pausa = Math.max(q.pausa, 3.5);
    }
    if (morreu) G.E = G.E.filter(e => e.L.length);
  }
  // sozinho no carro: leva o carro para onde estão os outros
  carro(e, s, X, Z, an) { const v = s.vg, m = v?.m; if (!v || v.por != 'si' || !m || m.s !== s || m.descendo) return; if (v.reu && dist(v.reu[0], v.reu[1], X, Z) < 70) return; const K = this.P.j.motoristas.carona; v.caca = null; v.corre = 0; if (K.caminho(m, X, Z)) { v.reu = v.alvo = [X, Z]; v.perto = 32; v.modo = 'vai'; } else { v.reu = [X, Z]; if (this.frente(e.lado, X, Z) > this.frente(e.lado, s.x, s.z)) this.P.j.motoristas.desce(m, 'chegou'); } }
  // onde o líder deve ir agora, ou nada
  destino(e) { const r = e.reune, G = this.G, L = e.lider; if (!r) return undefined; const d = dist(L.x, L.z, r.x, r.z); if (d < 12) { e.pausa = 3; return null; } if (d > 220 && G.j.motoristas && !(G.t < e.tsc)) { e.destR = [r.x, r.z]; e.tcr = 0; if (G.j.motoristas.carona.cogita(e, 1)) return null; e.destR = null; } e.rap = 1; const k = Math.min(1, 215 / d); return G.chao(L.x + (r.x - L.x) * k, L.z + (r.z - L.z) * k, k < 1 ? 30 : 10); }
  junta(e, q) { for (const s of [...e.V]) { e.L.splice(e.L.indexOf(s), 1); q.L.push(s); const c = s.cb; c.eq = s.eq_ = q; c.papel = c.cob = c.P = null; c.pediu = 0; c.vgi = undefined; c.anda = 0; } q.n0 = q.V.length; e.reune = q.reune = null; q.pausa = Math.min(q.pausa, 2); this.juntou++; }
}
