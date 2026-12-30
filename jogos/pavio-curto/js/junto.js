/* Partida online. Todos os aparelhos rodam a mesma Mesa e aplicam as mesmas mensagens na mesma ordem.
   Quem abriu a sala só põe as mensagens em fila (rede.js): não decide nada e não sabe a ordem das cargas. */
import { Mesa } from './regras.js'; import { sha, acaso } from './sorte.js'; import { cartas, lista, volta1, volta2, abre, chaveBoa, leChave, mostra } from './cripto.js';
export class Junto {
  /* envia(msg): entra na fila da sala e volta para todos, inclusive para quem mandou, por recebe(de, msg) */
  constructor({ eu, mesa, envia, aoEvento, assiste }) { this.eu = eu; this.m = new Mesa(mesa); this.envia = envia; this.aoEvento = aoEvento; this.saber = {}; this.ids = 0; this.sorteio = null; this.bar = null; this.pend = []; this.assiste = !!assiste; }
  comeca() { const e = this.m.solta(); if (e.length) this.aoEvento(e); this.olha(); }
  get ativo() { return !this.assiste && !this.m.J[this.eu].saiu; }
  pronto() { return !!this.bar?.pronto; }
  /* minha vez de verdade: o baralho já está trancado e a mesa espera por mim */
  minhaVez() { return this.m.pede?.t === 'acao' && this.m.pede.q === this.eu && this.pronto() && !this.enviado; }
  age(f) { if (!this.minhaVez()) return false; f = { ...f, q: this.eu }; if (f.t === 'usa' && this.m.porque(f)) return false; this.enviado = true; this.envia({ t: 'f', f, n: this.m.passos }); return true; }
  fato(f) { const e = this.m.aplica(f); if (!e) return false; this.enviado = false; if (f.t === 'carga') this.trancar(); if (e.some(x => x.t === 'engasgou')) { this.bar = null; } this.aoEvento(e, f); this.olha(); return true; }
  /* o que a mesa pede agora, e o que este aparelho tem de mandar para ela andar */
  olha() {
    const p = this.m.pede; if (!p) return;
    if (p.t === 'carga' || p.t === 'moeda') { if (!this.sorteio) { const quem = this.m.vivos().map(j => j.i); this.sorteio = { id: ++this.ids, tipo: p.t, quem, h: {}, r: {} }; if (this.ativo && quem.includes(this.eu)) { this.meu = { r: acaso(16), s: acaso(8) }; this.envia({ t: 'c', id: this.ids, h: sha(this.meu.r + this.meu.s) }); } this.escoa(); } return; }
    if (!this.bar?.pronto || p.t === 'acao') return; const c = this.bar.ch[p.k], quer = p.t === 'abre' ? this.bar.quem : this.bar.quem.filter(q => q !== p.q);
    if (this.ativo && quer.includes(this.eu) && !(this.eu in c) && !this.bar.mandei[p.k]) { this.bar.mandei[p.k] = 1; this.envia({ t: 'k', id: this.bar.id, k: p.k, x: mostra(this.bar.ks[p.k].d) }); }
    if (!quer.every(q => q in c)) return;
    if (p.t === 'espia') { if (p.q === this.eu) { const i = this.le(p.k, { ...c, [this.eu]: this.bar.ks[p.k].d }); if (i >= 0) this.saber[p.k] = i < this.bar.L; } this.fato({ t: 'espiou', k: p.k }); return; }
    const i = this.le(p.k, c); if (i < 0 || this.bar.vistas.has(i)) { this.fato({ t: 'engasgou' }); return; } this.bar.vistas.add(i); this.fato({ t: 'abre', k: p.k, bala: i < this.bar.L });
  }
  le(k, ch) { const b = this.bar, v = abre(b.d[k], b.quem.map(q => ch[q])); return b.cartas.findIndex(x => x === v); }
  trancar() { const c = this.m.carga; this.saber = {}; this.bar = { id: ++this.ids, n: c.n, L: c.L, quem: c.quem.slice(), volta: 1, vez: 0, cartas: cartas(this.ids, c.n), ch: Array.from({ length: c.n }, () => ({})), mandei: {}, vistas: new Set(), pronto: false }; this.bar.d = this.bar.cartas; this.embaralha(); }
  async embaralha() {
    const b = this.bar; if (!b || b.pronto || b.quem[b.vez] !== this.eu || !this.ativo) { this.escoa(); return; } const volta = b.volta; if (b.fiz === volta) return; b.fiz = volta;
    if (volta === 1) { const r = await volta1(b.d); b.k1 = r.k; if (this.bar === b) this.envia({ t: 'b', id: b.id, v: 1, d: r.d }); } else { const r = await volta2(b.d, b.k1); b.ks = r.ks; if (this.bar === b) this.envia({ t: 'b', id: b.id, v: 2, d: r.d }); } this.escoa();
  }
  escoa() { const l = this.pend; this.pend = []; for (const [de, m] of l) this.recebe(de, m); }
  expulsa(q) { this.sorteio = null; this.fato({ t: 'saiu', q }); }
  /* todas as mensagens, já na ordem da sala */
  recebe(de, m) {
    if (!m || typeof m !== 'object' || this.m.fim) return; const S = this.sorteio, b = this.bar;
    if (m.t === 'x') { if (de === -1 && this.m.J[m.q] && !this.m.J[m.q].saiu) { this.sorteio = null; this.fato({ t: 'saiu', q: m.q }); } return; }
    if (m.t === 'auto') { if (de === -1 && this.m.pede?.t === 'acao' && this.m.pede.q === m.q && m.n === this.m.passos && b?.pronto) this.fato({ t: 'mira', q: m.q, a: m.q }); return; }
    if (this.m.J[de]?.saiu !== false) return;
    if (m.t === 'c') { if (m.id > (S?.id ?? this.ids)) { this.pend.push([de, m]); return; } if (!S || m.id !== S.id || !S.quem.includes(de) || de in S.h) return; S.h[de] = String(m.h).slice(0, 64); if (S.quem.every(q => q in S.h) && S.quem.includes(this.eu) && this.ativo) this.envia({ t: 'r', id: S.id, ...this.meu }); return; }
    if (m.t === 'r') { if (!S || m.id !== S.id || !S.quem.includes(de) || de in S.r || !S.quem.every(q => q in S.h)) return; if (sha(String(m.r) + String(m.s)) !== S.h[de]) return this.expulsa(de); S.r[de] = m.r; if (S.quem.every(q => q in S.r)) { const semente = sha(S.quem.map(q => S.r[q]).join('|')); this.sorteio = null; this.fato({ t: S.tipo, semente }); } return; }
    if (m.t === 'b') { if (!b || m.id !== b.id || b.pronto || b.quem[b.vez] !== de || m.v !== b.volta) return; const l = lista(m.d, b.n); if (!l) return this.expulsa(de); b.d = l; if (++b.vez === b.quem.length) { b.vez = 0; if (++b.volta > 2) { b.pronto = true; this.aoEvento([{ t: 'trancado' }]); this.olha(); return; } } this.embaralha(); return; }
    if (m.t === 'k') { if (!b?.pronto || m.id !== b.id || !b.ch[m.k] || !b.quem.includes(de) || de in b.ch[m.k]) return; const p = this.m.pede; if (!p || p.k !== m.k || p.t !== 'abre' && p.t !== 'espia') return; if (!chaveBoa(m.x)) return this.expulsa(de); b.ch[m.k][de] = leChave(m.x); this.olha(); return; }
    if (m.t === 'f') { const f = m.f; if (!f || m.n !== this.m.passos || de !== this.m.pede?.q || this.m.pede.t !== 'acao' || !b?.pronto || f.t !== 'mira' && f.t !== 'usa') return; const n = x => Number.isInteger(x) ? x : undefined; if (!this.fato({ t: f.t, q: de, a: n(f.a), i: n(f.i), j: n(f.j), b: n(f.b) }) && de === this.eu) this.enviado = false; }
  }
}
