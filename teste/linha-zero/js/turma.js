// O grupo de cada pessoa: quem abriu a sala tem o dele e cada amigo também. Espera na base, sobe no carro junto, entra na mesma casa, luta perto e volta para perto quando a pessoa anda.
// Usa a ordem 'segue', que já existe. A pessoa manda mais: se mudar a ordem do grupo, ele deixa de ser automático por um tempo.
import { dist, acaso } from './nucleo.js';
export class Turma {
  // c: o amigo, na sala. Sem c, é de quem está neste PC
  constructor(P, c) { this.P = P; this.c = c || null; this.zera(); }
  zera() { this.e = null; this.off = 0; this.so = 0; this.longe = 0; this.vem = null; this.car = null; this.disse = 0; this.t = 0; }
  get j() { return this.P.j; } get G() { return this.P.G; }
  get lado() { return this.c ? this.c.lado : this.P.lado; }
  get p() { const s = this.c?.s; return s ? { x: s.x, y: s.yv, z: s.z } : this.j.p; }
  get carro() { return this.c ? this.c.s?.noCarro?.car : this.j.dir?.car; }
  // não está no chão jogando: voando, sem corpo ou morto
  get fora() { const s = this.c?.s; return this.c ? !s || s.voando || s.sd?.morto || s.fora_ : this.j.voa || this.j.piloto?.no || this.j.cuidar?.sd.morto; }
  vivos(e) { return e ? e.V.filter(s => s.cb?.pode) : []; }
  perto(e) { const p = this.p, V = this.vivos(e); return V.length ? Math.min(...V.map(s => dist(s.x, s.z, p.x, p.z))) : 1e9; }
  naBase(r = 70) { const b = this.P.bases[this.lado], p = this.p; return dist(p.x, p.z, b.x, b.z) < r; }
  adota(e) { if (this.e && this.e !== e) this.larga(); this.e = e; e.meu = 1; e.dono = this.c || 'eu'; e.ordem = 'segue'; e.chama = e.mando = e.reune = null; e.obj = null; e.trin = null; if (e.casa) this.G.casas.larga(e); this.vem = null; this.so = this.longe = 0; this.j.acoes.radio_.solta(e); }
  larga() { const e = this.e; this.e = null; if (!e) return; e.meu = 0; e.dono = null; if (e.ordem == 'segue') { e.ordem = null; this.j.acoes.radio_.solta(e); e.pausa = 1; } }
  // acabou de chegar gente na base: quem está lá sem grupo fica com ele. Quem está longe recebe, de carro se der
  nova(e) { if (this.e || this.G.t < this.off || this.fora || e.lado != this.lado) return 0; if (this.naBase(120)) { this.adota(e); return 1; } if (!this.vem && this.so > 2) { this.chama(e); return 1; } return 0; }
  chama(e) { const p = this.p; this.j.acoes.radio_.chama(e, p.x, p.z, 22, 200); e.chama.dono = this; this.vem = e; this.tv = this.G.t; this.so = 0; }
  // voltou para a base: o grupo antigo longe segue a vida dele e entra um novo
  renasce() {
    if (this.G.t < this.off) return; if (this.e && this.perto(this.e) > 160) this.larga(); if (this.e && this.vivos(this.e).length > 1) return; this.larga(); this.so = 0;
    const Q = this.G.E.filter(e => e.lado == this.lado && !e.ordem && !e.dono && e.est == 'calmo' && this.vivos(e).length > 1 && !e.V.some(s => s.noCarro || s.bordo) && this.perto(e) < 90).sort((a, b) => this.perto(a) - this.perto(b)); if (Q[0]) return this.adota(Q[0]);
    if (this.j.gente.livre.length > 5) this.P.onda(this.lado, 4);
  }
  // o carro mais perto da base fica guardado enquanto a pessoa não sai
  guarda() {
    const j = this.j, t = this.G.t, K = j.motoristas?.carona, p = this.p; if (!K || this.carro || !this.naBase()) { this.car = null; return; }
    const ok = c => c.lado == this.lado && !c.lanca && K.serve(c) && !K.daqui(c) && !(c.guardado > t + .5 && c !== this.car) && dist(c.g[0], c.g[2], p.x, p.z) < 90; if (!this.car || !ok(this.car)) { const v = { jipe: 0, seda: 1, caminhao: 2, onibus: 3 }; this.car = j.vei.L.filter(c => c.t in v && ok(c)).sort((a, b) => v[a.t] - v[b.t] || dist(a.g[0], a.g[2], p.x, p.z) - dist(b.g[0], b.g[2], p.x, p.z))[0] || null; } if (this.car) this.car.guardado = t + 2.5;
  }
  // quantos do outro lado ficam de fora enquanto o grupo espera parado, para o time não apanhar por isso
  get folga() { return this.e && this.naBase(90) ? Math.min(3, this.vivos(this.e).length) : 0; }
  quadro(dt) {
    if ((this.t -= dt) > 0) return; this.t = 1; const P = this.P, G = this.G, j = this.j, t = G.t; if (P.D.fim || !this.c && j.voa) return; if (!this.fora) this.guarda();
    let e = this.e; if (e) {
      if (e.ordem != 'segue') { if (e.ordem != 'fica') { e.meu = 0; e.dono = null; this.e = null; this.off = t + 150; return; } } else if (!this.vivos(e).length || !G.E.includes(e)) this.larga();
      else { const d = this.perto(e), so = this.vivos(e).length; this.longe = d > 90 ? this.longe + 1 : 0; /* ficou para trás: troca pelo grupo que estiver mais à mão, mas nunca deixa a pessoa sem ninguém */ if (this.longe > 14 && !this.fora) { const q = this.livre(d * .6); if (q) { this.larga(); if (this.perto(q) < 60) this.adota(q); else this.chama(q); } else this.longe = 6; } if (!this.disse && d < 30 && t > 3) { this.disse = 1; G.fala(this.vivos(e)[0].cb, 'contigo'); }
        /* sobrou um só: junta com quem estiver do lado */ if (this.e && so == 1 && d < 60) { const v = this.vivos(e)[0], q = G.E.find(q => q !== e && q.lado == this.lado && !q.ordem && !q.dono && q.tipo == 'pe' && this.vivos(q).length && this.vivos(q).length < 4 && !q.V.some(s => s.noCarro || s.bordo) && dist(q.lider.x, q.lider.z, v.x, v.z) < 70); if (q) { P.reune.junta(q, e); e.n0 = e.V.length; } } }
    }
    e = this.e; if (t < this.off || this.fora) return; this.so = e ? 0 : this.so + 1;
    /* o grupo ficou pequeno: outro vem reforçar, e os dois viram um só quando se encontram */ if (e && e.ordem == 'segue' && this.vivos(e).length <= 2 && e.V.length <= 3) { this.pou = (this.pou || 0) + 1; const v = this.vem; if (v) { const p = this.p; if (!this.vivos(v).length || !G.E.includes(v) || v.chama?.dono !== this || t - this.tv > 160) { this.vem = null; if (v.chama?.dono === this) v.chama = null; } else if (this.perto(v) < 60 && !v.V.some(s => s.noCarro || s.bordo)) { this.vem = null; v.chama = null; P.reune.junta(v, e); e.n0 = e.V.length; this.pou = 0; } else { v.chama.ate = t + 60; if (dist(v.chama.x, v.chama.z, p.x, p.z) > 50) { v.chama.x = p.x; v.chama.z = p.z; v.chama.ch = 0; } } } else if (this.pou > 12) { const q = this.livre(700); if (q && this.vivos(q).length + this.vivos(e).length < 7) { this.chama(q); } this.pou = q ? 0 : 6; } } else if (e) { this.pou = 0; if (this.vem) { if (this.vem.chama?.dono === this) this.vem.chama = null; this.vem = null; } }
    if (!e) {
      const v = this.vem; if (v) { const p = this.p; if (this.perto(v) < 60 && !v.V.some(s => s.bordo)) return this.adota(v); if (!this.vivos(v).length || !G.E.includes(v) || v.chama?.dono !== this || t - this.tv > 160) { this.vem = null; if (v.chama?.dono === this) v.chama = null; } else { v.chama.ate = t + 60; if (dist(v.chama.x, v.chama.z, p.x, p.z) > 50) { v.chama.x = p.x; v.chama.z = p.z; v.chama.ch = 0; } } }
      else if (this.so > 3) { const q = this.livre(700); if (q) { if (this.perto(q) < 60) return this.adota(q); this.chama(q); } }
    }
  }
  // grupo sem dono e sem ordem mais perto, dentro de r. Quem está no meio de um tiroteio custa mais
  livre(r) { const n = q => this.perto(q) + (q.est == 'calmo' ? 0 : 90) + (this.vivos(q).length < 3 ? 40 : 0); return this.G.E.filter(q => q.lado == this.lado && !q.ordem && !q.dono && !q.chama && q.tipo == 'pe' && this.vivos(q).length > 1 && !this.vivos(q).some(s => s.mot || s.ajuda?.med) && this.perto(q) < r).sort((a, b) => n(a) - n(b))[0]; }
}
