/* O shopping como está agora: móveis, estoque, grades, coisas no chão. Quem manda na sala e quem visita usam a mesma conta. */
import { Fisica, ALT, medida } from './fisica.js';
export class Estado {
  constructor(mapa) { this.D = mapa.D; this.malha = mapa.malha; this.F = new Fisica(this.D, this.malha); this.p = []; this.n0 = 0; this.mud = new Map(); this.est = new Map(); this.itens = new Map(); this.luzes = new Map(); this.aoMudar = () => { }; this.monta(); }
  monta() { const { F, D } = this; let id = 0; D.andares.forEach((A, a) => A.peca.forEach(q => { const o = F.poe(id, q[0], q[1], a * ALT, q[2], q[3], 0); o.loja = q[4]; o.var = q[5]; o.a0 = a; o.hp = D.tam[q[0]][4]; o.est = 1; this.p[id++] = o; })); this.n0 = id; this.selo = this.p.reduce((s, o) => (s * 31 + (o.x * 100 | 0) * 7 + (o.z * 100 | 0) + o.tipo) % 1e9, id);
    this.portas = []; D.andares.forEach((A, a) => A.loja.forEach((l, k) => { if (l.b || l.t === 'banheiro') return; const y = a * ALT, s = F.parede(...l.p, y, y); s[6] = 3; this.portas.push({ id: this.portas.length, a, k, l, s, f: 0, hp: 160, x: (l.p[0] + l.p[2]) / 2, z: (l.p[1] + l.p[3]) / 2, y, larg: Math.hypot(l.p[2] - l.p[0], l.p[3] - l.p[1]) }); s.porta = this.portas[this.portas.length - 1]; })); }
  tipo(o) { return this.D.nomes[o.tipo]; }
  loja(o) { const l = o.loja >= 0 ? this.D.andares[o.a0].loja[o.loja] : null; return l ? l.t : 'corredor'; }
  /* todo acontecimento que muda o lugar passa por aqui, em qualquer aparelho */
  aplica(e) { const F = this.F; switch (e.t) {
    case 'p': { let o = this.p[e.i]; const v = o || { hp: this.D.tam[e.k][4], est: 0, loja: -1, a0: 0, var: 0 }; if (o) F.tira(o); const n = F.poe(e.i, e.k ?? v.tipo, e.x, e.y, e.z, e.w, e.o); Object.assign(n, { loja: v.loja, var: v.var, a0: v.a0, hp: e.h ?? v.hp, est: v.est, fix: e.f || 0, cor: e.c || v.cor, movido: 1 }); this.p[e.i] = n; this.mud.set(e.i, e); this.aoMudar('p', n); return n; }
    case 'x': { const o = this.p[e.i]; if (!o) return; F.tira(o); this.p[e.i] = null; this.mud.set(e.i, { t: 'x', i: e.i }); this.aoMudar('x', o, e); return o; } // sumiu: quebrou ou está na mão de alguém
    case 'h': { const o = this.p[e.i]; if (o) { o.hp = e.h; if (e.f != null) o.fix = e.f; const m = this.mud.get(e.i); this.mud.set(e.i, { ...(m && m.t === 'p' ? m : { t: 'p', i: e.i, k: o.tipo, x: o.x, y: o.y, z: o.z, w: o.yaw, o: o.ori }), h: e.h, f: o.fix || 0 }); this.aoMudar('h', o); } return; }
    case 'e': { const o = this.p[e.i]; if (o) { o.est = e.v; this.est.set(e.i, e.v); this.aoMudar('e', o); } return; }
    case 'E': { for (const o of this.p) if (o && o.est < 1) { const v = Math.max(o.est, e.v * (.55 + .45 * ((o.id * 7919 % 97) / 97))); if (v !== o.est) { o.est = v; this.est.set(o.id, v); } } this.aoMudar('E'); return; }
    case 'g': { const g = this.portas[e.i]; g.f = e.f; g.hp = e.h ?? g.hp; g.s[5] = e.f ? g.y + 3 : g.y; this.aoMudar('g', g); return; }
    case 'i': this.itens.set(e.i, { id: e.i, k: e.k, x: e.x, y: e.y, z: e.z, n: e.n || 1 }); this.aoMudar('i'); return;
    case 'I': this.itens.delete(e.i); this.aoMudar('i'); return;
    case 'l': this.luzes.set(e.i, { id: e.i, k: e.k, x: e.x, y: e.y, z: e.z, w: e.w || 0, on: e.on ?? 1 }); this.aoMudar('l'); return;
    case 'L': this.luzes.delete(e.i); this.aoMudar('l'); return; } }
  tudo() { return { m: [...this.mud.values()], e: [...this.est], g: this.portas.filter(g => g.f || g.hp < 160).map(g => [g.id, g.f, g.hp]), i: [...this.itens.values()], l: [...this.luzes.values()] }; }
  carrega(T) { for (const m of T.m) this.aplica(m); for (const [i, v] of T.e) this.aplica({ t: 'e', i, v }); for (const [i, f, h] of T.g) this.aplica({ t: 'g', i, f, h }); for (const q of T.i) this.aplica({ t: 'i', i: q.id, k: q.k, x: q.x, y: q.y, z: q.z, n: q.n }); for (const q of T.l) this.aplica({ t: 'l', i: q.id, k: q.k, x: q.x, y: q.y, z: q.z, w: q.w, on: q.on }); }
  /* jogo salvo num shopping que depois foi reformado: a base volta para o lugar, com peças iguais às de antes */
  migra(T) { const uso = new Set(), m = [], F = this.F, nova = []; for (const q of T.m) { if (q.t !== 'p' || !this.D.tam[q.k] || !F.cabe(q.k, q.x, q.y, q.z, q.w, q.o, -1, .06, true)) continue; let b = null, d = 1e9; for (const o of this.p) if (o && o.tipo === q.k && !uso.has(o.id)) { const e = Math.hypot(o.x - q.x, o.z - q.z) + Math.abs(o.y - q.y) * 5; if (e < d) { d = e; b = o; } } if (!b) continue; uso.add(b.id); nova.push({ ...q, i: b.id }); }
    for (const q of nova) { const [w, h, d] = medida(this.D.tam[q.k], q.o), P = { x: q.x, z: q.z, w: w - .06, d: d - .06, c: Math.cos(q.w), s: Math.sin(q.w) }; for (const o of new Set(F.celulas({ x: q.x, z: q.z, w, d }).flatMap(k => F.pec[k]))) if (!uso.has(o.id) && !o.so && o.y < q.y + h - .05 && o.y + o.h > q.y + .05 && F.toca(P, o)) { uso.add(o.id); m.push({ t: 'x', i: o.id }); } }
    return { m: [...m, ...nova], e: [], g: [], i: T.i, l: T.l }; }
  /* o que estava apoiado numa peça que saiu cai também */
  soltos(o) { const L = []; const vis = new Set(); for (const k of o.cel) for (const q of this.F.pec[k]) if (!vis.has(q) && q.id !== o.id && q.y >= o.y + o.h - .06 && q.y < o.y + o.h + .06 && Math.hypot(q.x - o.x, q.z - o.z) < (Math.hypot(q.w, q.d) + Math.hypot(o.w, o.d)) / 2) { vis.add(q); L.push(q); } return L; }
}
