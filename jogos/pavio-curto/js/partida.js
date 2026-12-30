/* Partida neste aparelho: uma pessoa e as máquinas. A ordem das cargas fica aqui e só sai quando a mesa pede. */
import { Mesa } from './regras.js'; import { pensa, JEITOS } from './ia.js'; import { dado, acaso } from './sorte.js'; import { QUEM } from './falas.js';
export class Local {
  /* jogadores: [{ id, bot }], o primeiro é quem está jogando. roteiro (tutorial): { ordens, jogadas } */
  constructor({ jogadores, mesa, roteiro, semente }) {
    this.jogadores = jogadores; this.eu = 0; this.sem = semente || acaso(); this.k = 0; this.rot = roteiro; this.ordem = []; this.sab = jogadores.map(() => ({})); this.saber = this.sab[0]; this.r = dado(this.sem + 'ia'); this.nc = 0; this.nj = 0; this.pensa = 0;
    this.m = new Mesa({ n: jogadores.length, primeiro: this.r.int(0, jogadores.length - 1), ...mesa }); this.stats = { tiros: 0, trocos: 0, itens: 0, coragem: 0 };
  }
  comeca(aoEvento) { this.ao = aoEvento; this.ao(this.m.solta()); this.resolve(); }
  minhaVez() { return this.m.pede?.t === 'acao' && this.m.pede.q === this.eu; }
  age(f) { if (!this.minhaVez()) return false; f = { ...f, q: this.eu }; if (f.t === 'usa' && this.m.porque(f)) return false; return this.poe(f); }
  poe(f) { const e = this.m.aplica(f); if (!e) return false; if (f.q === this.eu) { if (f.t === 'usa') this.stats.itens++; if (f.t === 'mira' && f.a === this.eu) this.stats.coragem++; } for (const x of e) if (x.t === 'tiro') this.stats.tiros++; this.ao(e); this.resolve(); return true; }
  resolve() {
    for (let g = 0; g < 50; g++) {
      const p = this.m.pede; if (!p || p.t === 'acao') return; let e; this.k++;
      if (p.t === 'carga') { e = this.m.aplica({ t: 'carga', semente: this.sem + ':' + this.k }); const c = this.m.carga; this.ordem = this.rot?.ordens?.[this.nc] || dado(acaso() + this.k).mistura([...Array(c.L).fill(true), ...Array(c.B).fill(false)]); this.nc++; this.sab.forEach(s => { for (const k in s) delete s[k]; }); }
      else if (p.t === 'moeda') e = this.m.aplica({ t: 'moeda', semente: acaso() });
      else if (p.t === 'espia') { this.sab[p.q][p.k] = this.ordem[p.k]; e = this.m.aplica({ t: 'espiou', k: p.k }); }
      else e = this.m.aplica({ t: 'abre', k: p.k, bala: this.ordem[p.k] });
      for (const x of e) if (x.t === 'tiro') this.stats.tiros++; this.ao(e);
    }
  }
  /* livre: a cena acabou de mostrar tudo e as máquinas podem pensar */
  passa(dt, livre) {
    const p = this.m.pede; if (!livre || !p || p.t !== 'acao' || p.q === this.eu || this.trava) { this.pensa = 0; return; }
    if (!this.pensa) { this.pensa = .7 + this.r() * .9; this.aoPensar?.(p.q); return; } this.pensa -= dt; if (this.pensa > 0) return; this.pensa = 0;
    const r = this.rot?.jogadas?.[this.nj]; if (r) { this.nj++; this.poe({ ...r, q: p.q }); return; } const j = this.jogadores[p.q]; this.poe(pensa(this.m, p.q, this.sab[p.q], { ...JEITOS[j.bot], brabo: QUEM[j.id].brabo || 0 }, this.r));
  }
  fecha() { this.ao = () => { }; }
}
