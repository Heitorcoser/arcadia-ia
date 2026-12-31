// O grupo de quem joga: espera na base, sobe no carro junto, vem de novo depois de cada volta e não deixa ninguém sozinho.
// Usa a ordem 'segue', que já existe. A pessoa manda mais: se mudar a ordem do grupo, ele deixa de ser automático por um tempo.
import { dist, acaso } from './nucleo.js';
export class Turma {
  constructor(P) { this.P = P; this.zera(); }
  zera() { this.e = null; this.off = 0; this.so = 0; this.longe = 0; this.vem = null; this.car = null; this.disse = 0; this.t = 0; }
  get j() { return this.P.j; } get G() { return this.P.G; }
  vivos(e) { return e ? e.V.filter(s => s.cb?.pode) : []; }
  perto(e) { const p = this.j.p, V = this.vivos(e); return V.length ? Math.min(...V.map(s => dist(s.x, s.z, p.x, p.z))) : 1e9; }
  naBase(r = 70) { const b = this.P.base(), p = this.j.p; return dist(p.x, p.z, b.x, b.z) < r; }
  adota(e) { if (this.e && this.e !== e) this.larga(); this.e = e; e.meu = 1; e.ordem = 'segue'; e.chama = e.mando = null; e.obj = null; this.vem = null; this.so = this.longe = 0; this.j.acoes.radio_.solta(e); }
  larga() { const e = this.e; this.e = null; if (!e) return; e.meu = 0; if (e.ordem == 'segue') { e.ordem = null; this.j.acoes.radio_.solta(e); e.pausa = 1; } }
  // acabou de chegar gente na base: se quem joga está lá sem grupo, é dele
  nova(e) { if (!this.e && this.naBase(120) && this.G.t >= this.off) this.adota(e); }
  // voltou para a base: o grupo antigo longe segue a vida dele e entra um novo
  renasce() {
    if (this.G.t < this.off) return; if (this.e && this.perto(this.e) > 160) this.larga(); if (this.e && this.vivos(this.e).length > 1) return; this.larga(); this.so = 0;
    const p = this.j.p, Q = this.G.E.filter(e => e.lado == this.P.lado && !e.ordem && e.est == 'calmo' && this.vivos(e).length > 1 && !e.V.some(s => s.noCarro || s.bordo) && this.perto(e) < 90).sort((a, b) => this.perto(a) - this.perto(b)); if (Q[0]) return this.adota(Q[0]);
    if (this.j.gente.livre.length > 4) this.P.onda(this.P.lado, 3);
  }
  // o carro mais perto da base fica guardado enquanto a pessoa não sai
  guarda() {
    const j = this.j, t = this.G.t, K = j.motoristas?.carona; if (!K || j.dir?.car || !this.naBase()) { this.car = null; return; }
    const ok = c => c.lado == this.P.lado && K.serve(c) && !K.daqui(c) && dist(c.g[0], c.g[2], j.p.x, j.p.z) < 90; if (!this.car || !ok(this.car)) { const v = { jipe: 0, seda: 1, caminhao: 2, onibus: 3 }; this.car = j.vei.L.filter(c => c.t in v && ok(c)).sort((a, b) => v[a.t] - v[b.t] || dist(a.g[0], a.g[2], j.p.x, j.p.z) - dist(b.g[0], b.g[2], j.p.x, j.p.z))[0] || null; } if (this.car) this.car.guardado = t + 2.5;
  }
  // quantos do outro lado ficam de fora enquanto o grupo espera parado, para o time não apanhar por isso
  get folga() { return this.e && this.naBase(90) ? Math.min(3, this.vivos(this.e).length) : 0; }
  quadro(dt) {
    if ((this.t -= dt) > 0) return; this.t = 1; const P = this.P, G = this.G, j = this.j, t = G.t; if (j.voa || P.D.fim) return; this.guarda();
    let e = this.e; if (e) {
      if (e.ordem != 'segue') { if (e.ordem != 'fica') { e.meu = 0; this.e = null; this.off = t + 150; return; } } else if (!this.vivos(e).length) this.larga();
      else { const d = this.perto(e); this.longe = d > 190 ? this.longe + 1 : 0; if (this.longe > 22) this.larga(); else if (!this.disse && d < 30 && t > 3) { this.disse = 1; G.fala(this.vivos(e)[0].cb, 'contigo'); } }
    }
    e = this.e; if (t < this.off || j.cuidar?.sd.morto) return; const amigos = j.gente.L.some(s => !s.fp && s.lado == P.lado && s.cb?.pode && dist(s.x, s.z, j.p.x, j.p.z) < 110); this.so = amigos && e ? 0 : this.so + (amigos ? .4 : 1);
    if (!e) {
      const v = this.vem; if (v) { if (this.perto(v) < 55 && v.est == 'calmo' && !v.V.some(s => s.bordo)) return this.adota(v); if (!v.chama && v.est == 'calmo' || !this.vivos(v).length || t - this.tv > 150) this.vem = null; else if (dist(v.chama?.x ?? 0, v.chama?.z ?? 0, j.p.x, j.p.z) > 70 && v.chama) { v.chama.x = j.p.x; v.chama.z = j.p.z; v.chama.ch = 0; } }
      else if (this.so > 12) { const Q = G.E.filter(q => q.lado == P.lado && !q.ordem && !q.chama && q.est == 'calmo' && this.vivos(q).length > 1).sort((a, b) => this.perto(a) - this.perto(b)), q = Q[0]; if (q) { if (this.perto(q) < 55) return this.adota(q); if (this.perto(q) < 600) { j.acoes.radio_.chama(q, j.p.x, j.p.z, 22, 170); this.vem = q; this.tv = t; this.so = 4; } } }
    }
  }
}
