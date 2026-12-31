// Jogar junto. Quem abre a sala roda a guerra inteira (bots, carros, balas, áreas); os amigos mandam o que fazem e recebem o que acontece.
// O corpo de cada um é dele: a sala diz "esta bala pegou no seu braço", e o jogo de quem levou faz o ferimento, como no jogo sozinho.
// Aqui não há servidor: a ligação é direta entre os navegadores (PeerJS). Para testar sem internet, `par()` liga dois jogos na mesma página.
import { lim, chega, angulo, dist, acaso } from './nucleo.js'; import { ARSENAL } from './arsenal.js'; import { TIMES } from './areas.js';
export const VERSAO = 4, MAXG = 8, PREFIXO = 'arcadia-linhazero-v1-s-'; const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', FASES = ['pe', 'caido', 'senta', 'atira', 'rasteja', 'levanta', 'morto', 'desmaiado'], F_ = { agacha: 1, chao: 2, deita: 4, mira: 8, arma: 16, rec: 32, tiro: 64 };
const I = (v, k) => Math.round(v * k), ok = v => typeof v == 'number' && Number.isFinite(v), num = (L, n) => Array.isArray(L) && L.length >= n && L.slice(0, n).every(ok);
export const limpa = n => String(n || '').replace(/[^\p{L}\p{N} _.-]/gu, '').trim().slice(0, 14) || 'Soldado';
// um número ao acaso guardado neste navegador: é por ele que a sala reconhece quem caiu e voltou
const euSou = () => { try { let i = localStorage.getItem('lz-eu'); if (!i) localStorage.setItem('lz-eu', i = Math.random().toString(36).slice(2, 12) + Date.now().toString(36)); return i; } catch { return ''; } };
// O relógio de quem manda, visto daqui. Mostra tudo um pouco atrasado: o bastante para a próxima notícia já ter chegado, mesmo com a internet variando.
export class Relogio {
  constructor() { this.W = []; this.pico = .03; this.iv = .1; this.of = 0; this.tq = 0; }
  chega(t) { const o = performance.now() / 1000 - t, W = this.W; if (W.length && Math.abs(o - this.of) > 3) W.length = 0; W.push(o); if (W.length > 40) W.shift(); this.of = Math.min(...W); if (this.tq && t > this.tq) this.iv += (lim(t - this.tq, .015, .25) - this.iv) * .08; this.tq = t; this.pico = lim(Math.max(o - this.of, this.pico - .0015), 0, .4); }
  get folga() { return this.iv + this.pico * 1.05 + .02; }
  // o tempo que se mostra agora. Quando a folga muda, corre um pouco mais ou menos, sem saltar
  agora() { const n = performance.now() / 1000, q = n - this.of - this.folga; if (this.r === undefined || Math.abs(q - this.r) > .8) this.r = q; else { const d = n - this.n; if (d > 0) this.r += d * (1 + lim((q - this.r) * 1.2, -.12, .15)); } this.n = n; return this.r; }
}
// ---------- um corpo que não pensa: anda por onde a rede manda ----------
class Fantoche {
  constructor(j, s) { this.j = j; this.s = s; this.G = j.guerra; this.K = new Map(); this.sup = 0; this.modo = 'calmo'; this.t = 0; this.mira = 0; this.my = s.yaw; this.mp = 0; this.exp = this.cor = .5; this.nervo = .3; this.rec = 0; this.durR = 2.4; this.bala = 30; this.pentes = 5; this.ag = 0; this.baixo = 0; this.gen = {}; this.fantoche = 1; this.eq = s.eq_ = { L: [s], V: [s], lider: s, lado: s.lado, est: 'calmo', K: new Map(), fantoche: 1, of: 0 }; }
  get A() { return ARSENAL[this.s.av] || ARSENAL[0]; } get alc() { return 200; }
  get pode() { const d = this.s.sd; return !this.s.queda && !(d && (d.morto || d.desmaio)) && !this.s.fora_ && !this.s.voando; }
  olhos() { const s = this.s; return [s.x, s.yv + (s.agacha ? 1.12 : 1.62), s.z]; } sabe() { return {}; } suspeita() { } acalma() { } entra() { } escolhe() { } sente() { } sentado() { } vai() { }
}
export class Rede {
  constructor(j) { this.j = j; this.on = 0; this.host = 0; this.cli = 0; this.L = new Map(); this.E = []; this.t = 0; this.ts = 0; this.nid = 0; this.aplica = 0; this.S = new Map(); this.C = new Map(); this.rel = new Relogio(); this.ping = 0; this.bytes = 0; this.nome = 'Soldado'; }
  get G() { return this.j.guerra; } get P() { return this.j.partida; }
  // ---------- abrir, entrar, sair ----------
  abre(nome) { this.on = this.host = 1; this.cli = 0; this.nome = limpa(nome); this.eu = this.id(this.j.maos.s); this.E = []; }
  id(s) { return s.nid ??= ++this.nid; }
  // host: chegou alguém. c = { manda(obj), fecha() }
  chega(c) { c.id = 'v' + (this.nv = (this.nv || 0) + 1); c.vi = new Set(); c.cs = {}; c.n = 0; c.rel = new Relogio(); c.viu = performance.now(); c.ouve = m => this.doVisitante(c, m); c.cai = () => this.foi(c); return c; }
  doVisitante(c, m) {
    if (!m || typeof m != 'object') return; c.viu = performance.now(); const j = this.j, P = this.P;
    if (m.oi) { if (c.s) return; if (m.oi.v !== VERSAO) return c.manda({ nao: 'As versões do jogo são diferentes. Atualizem a página.' }); if (this.L.size >= MAXG - 1) return c.manda({ nao: 'A sala está cheia.' }); if (!P?.on || P.D.fim) return c.manda({ nao: 'A partida acabou de terminar. Tente de novo em um minuto.' }); const lado = m.oi.lado ? 1 : 0; c.nome = limpa(m.oi.nome); c.lado = lado; c.quem = String(m.oi.id || '').slice(0, 24); if (c.quem) for (const o of [...this.L.values()]) if (o.quem === c.quem) this.foi(o); /* voltou antes de a sala notar que ele caiu */ this.L.set(c.id, c); this.recebe(c); this.E.push(['ms', `${c.nome} entrou na sala`]); this.j.diz?.(`${c.nome} entrou na sala, no ${lado == (this.j.lado | 0) ? 'seu time' : 'outro time'}`); return; }
    if (!c.s || c.n++ > 90) return; const s = c.s, tq = ok(m.t) ? m.t / 1000 : performance.now() / 1000; c.rel.chega(tq); if (num(m.p, 5)) { const [x, y, z, yaw, pit] = m.p; if (Math.abs(x) < 4090 && Math.abs(z) < 4090) this.anota(s, { x, y: lim(y, -60, 400), z, yaw, tw: 0, tp: lim(pit, -1.5, 1.5), fl: m.f | 0, vr: lim(+m.v || 0, 0, 9), ax: lim(m.ax | 0, 0, ARSENAL.length - 1), fase: lim(m.fa | 0, 0, 7), car: -1 }, tq); this.assento(c, m, tq); } if (m.av) j.piloto?.chega('v' + c.id, m.av, tq, c, s);
    if (Array.isArray(m.e)) for (const e of m.e.slice(0, 40)) this.pedido(c, e);
  }
  // dá um corpo ao visitante e conta a ele como está o mapa. Vale para quem chega e para todos quando a partida recomeça
  recebe(c) { const j = this.j, P = this.P, l = c.lado, s = c.s = this.corpo(l, ...P.em(P.bases[l], (acaso() - .5) * 12, -5)); s.rem = c; s.nome = c.nome; s.nid = ++this.nid; const em = this.volta(c); c.vi.clear(); c.cs = {}; c.E = null; this.manda(c, { ola: s.nid, lado: l, tempo: P.D.dur, sem: j.achados?.guarda(), hora: j.mo.hora, clima: j.clima?.i || 0, cr: (j.mapa.cavadas || []).map(q => [q.x, q.z, q.r, q.p, q.s || 0]), po: this.portas(), pr: j.destroi?.guarda(), ...(em ? { em } : {}) }); }
  // quem caiu e voltou em até cinco minutos aparece onde estava, se não houver inimigo por perto
  volta(c) { const q = c.quem && this.saiu?.get(c.quem); if (!q) return 0; this.saiu.delete(c.quem); if (q.lado !== c.lado || performance.now() - q.t > 3e5 || this.G.A[c.lado ? 0 : 1].some(s => dist(s.x, s.z, q.x, q.z) < 70)) return 0; c.s.x = q.x; c.s.z = q.z; return [Math.round(q.x * 10) / 10, Math.round(q.z * 10) / 10]; }
  recomeca() { if (!this.on || !this.host) return; this.E = []; this.saiu = null; for (const v of this.j.vei.L) if (v.dono_) { v.dono = v.dono_ = null; v.net = 0; } for (const c of this.L.values()) this.recebe(c); }
  // corpo de um amigo na sala
  corpo(lado, x, z) { const s = this.j.gente.nasce({ x, z, yaw: 0, quem: acaso() * 5 | 0, lado, sem: acaso() * .97 + .01, ax: 0 }); s.esp = 1; s.niv = s.kit = 'basico'; s.cb = new Fantoche(this.j, s); s.q_ = []; this.j.vida.de(s); return s; }
  foi(c) { if (!this.L.delete(c.id)) return; const s = c.s; if (s) { if (c.quem && s.cb.pode) (this.saiu ||= new Map()).set(c.quem, { x: s.x, z: s.z, lado: c.lado, t: performance.now() }); this.desce(s); this.j.gente.some(s); } this.avisa(`${c.nome} saiu`); try { c.fecha?.(); } catch { } }
  avisa(t) { this.j.diz?.(t); if (this.host) this.E.push(['ms', t]); }
  fecha(diz) { const era = this.on; this.on = 0; for (const c of [...this.L.values()]) { try { c.manda({ fim: 1 }); c.fecha?.(); } catch { } if (c.s) { this.desce(c.s); this.j.gente.some(c.s); } } this.L.clear(); if (this.cli && era) for (const s of [...this.S.values()]) this.j.gente.some(s); this.S.clear(); this.C.clear(); for (const c of this.j.vei.L) c.net = 0; this.cli = this.host = 0; try { this.con?.fecha?.(); } catch { } this.con = null; try { this.peer?.destroy(); } catch { } this.peer = null; this.cod = ''; clearInterval(this.oc); if (diz && era) this.j.diz?.(diz); }
  // ---------- o que a sala conta ----------
  // chamado depois de cada passo do jogo
  quadro(dt) {
    if (!this.on) return; this.t += dt; if (this.host) { for (const c of [...this.L.values()]) if (performance.now() - c.viu > 15000) this.foi(c); if ((this.ts += dt) < .1) return; this.ts = Math.min(.05, this.ts - .1); this.conta(); } else if ((this.ts += dt) > (this.meuCarro() || this.j.piloto?.no ? .045 : .066)) { this.ts = 0; this.mando(); }
  }
  linha(s) { const c = s.cb, d = s.sd, q = s.queda; return [s.nid, I(q ? q.X[0] : s.x, 50), I(s.y, 50), I(q ? q.X[2] : s.z, 50), I(angulo(s.yaw), 1000), (s.agacha ? 1 : 0) | (q ? 2 : 0) | (s.dt_ > .3 ? 4 : 0) | (c?.mira > .5 ? 8 : 0) | (s.arma ? 16 : 0) | (c?.rec > 0 ? 32 : 0) | (s.voando ? 128 | (s.fora ? 0 : 256) : 0), I(s.vr || 0, 20), I(s.tw || 0, 100), I(s.tp_ || 0, 100), s.ax, q || d?.morto || d?.desmaio ? d?.morto ? 6 : d?.desmaio ? 7 : Math.max(1, FASES.indexOf(s.fase)) : 0, s.noCarro ? s.noCarro.car.id : -1, s.noCarro ? s.noCarro.i : 0]; }
  meuCorpo() { const j = this.j, D = j.dir, a = j.arma, sd = j.cuidar?.sd, s = j.maos.s, car = D?.car && D.fase != 'sai' ? D.car : null, vo = j.piloto?.no; if (vo) return { x: j.p.x, y: lim(j.p.y, -60, 399), z: j.p.z, yaw: angulo(j.yaw), pit: 0, f: 128 | (j.piloto.para ? 256 : 0), v: 0, ax: a?.i || 0, fa: 0, car: null, i: 0 }; return { x: j.p.x, y: j.p.y, z: j.p.z, yaw: angulo(j.yaw), pit: j.pit, f: (j.h < 1.3 && !j.deitado ? 1 : 0) | (j.caido ? 2 : 0) | (j.deitado ? 4 : 0) | (a?.mira > .4 || this.j.guerra?.t - (s.tiroT ?? -9) < .6 ? 8 : 0) | (a?.na ? 16 : 0) | (a?.rl ? 32 : 0), v: car ? 0 : j.maos.v || 0, ax: a?.i || 0, fa: sd?.morto ? 6 : sd?.desmaio ? 7 : j.caido ? 1 : 0, car, i: D?.i || 0 }; }
  carro(c) { const p = c.pz(), q = c.qz(); return [c.id, I(p[0], 200), I(p[1], 200), I(p[2], 200), ...q.map(v => I(v, 1e4)), I(c.vira, 1000), I(c.v[0], 20), I(c.v[1], 20), I(c.v[2], 20), (c.ligado ? 1 : 0) | (c.farol ? 2 : 0) | (c.queimado ? 4 : 0) | (c.fogo > .05 ? 8 : 0), I(c.saude, 1), c.R.reduce((a, r, i) => a | (r.fura ? 1 << i : 0), 0)]; }
  conta() {
    const j = this.j, P = this.P, L = this.L; this.nq = (this.nq || 0) + 1; for (const c of L.values()) c.n = 0; const E = this.E; this.E = []; if (!L.size) return; const D = P?.D, t = Math.round(performance.now()), M = this.meuCorpo(), eu = [this.eu, I(M.x, 50), I(M.y, 50), I(M.z, 50), I(M.yaw, 1000), M.f, I(M.v, 20), 0, I(M.pit, 100), M.ax, M.fa, M.car ? M.car.id : -1, M.i];
    const V = []; for (const s of j.gente.L) if (!s.fp && s.linha >= 0) { this.id(s); V.push(s); }
    for (const c of L.values()) {
      const m = { t }, no = [], S = [eu], cx = c.s.x, cz = c.s.z; if (!c.vi.has(this.eu)) { c.vi.add(this.eu); no.push([this.eu, j.lado | 0, j.maos.s.qi, I(j.maos.s.sem, 1e4), -1, this.nome]); }
      for (const s of V) { if (s === c.s) continue; const d = dist(s.x, s.z, cx, cz); if (!c.vi.has(s.nid)) { c.vi.add(s.nid); no.push([s.nid, s.lado, s.qi, I(s.sem, 1e4), s.tras ?? -1, s.nome || 0]); } else if (d > 350 && (this.nq + s.nid) % 6 || d > 160 && (this.nq + s.nid) % 2) continue; S.push(this.linha(s)); }
      for (const n of c.vi) if (n !== this.eu && !V.some(s => s.nid == n)) { c.vi.delete(n); (m.x ||= []).push(n); }
      const K = []; for (const v of j.vei.L) { const o = c.cs[v.id], me = v.dono_ === c; if (me) continue; const d = dist(v.g[0], v.g[2], cx, cz); if (v.dorme && o && !v.gente?.some(Boolean) && Math.abs(o - v.saude) < 1 && (this.nq + v.id) % 60) continue; if (d > 400 && (this.nq + v.id) % 5) continue; if (!o && v.dorme && !v.daBase && d > 500) continue; c.cs[v.id] = v.saude + 1e-3; K.push(this.carro(v)); if (o === undefined) (m.cn ||= []).push([v.id, v.t]); }
      const A = j.piloto?.todos(c); if (A?.length) m.a = A; m.s = S; if (no.length) m.n = no; if (K.length) m.c = K; const e = E.filter(e => e[0] == 'b' ? e[1] !== c.s.nid && dist(e[3], e[5], cx, cz) < 700 : 1); if (e.length) m.e = e; if (c.E?.length) { (m.e ||= []).push(...c.E); c.E = null; } if (D && this.nq % 3 == 0) { m.d = D.estado; m.b = P.B.map(b => [b.mortos, b.abateu]); } this.manda(c, m);
    }
  }
  manda(c, m) { try { c.manda(m); } catch { } }
  // ---------- o que eu, visitante, mando ----------
  mando() { const M = this.meuCorpo(), m = { t: Math.round(performance.now()), p: [M.x, M.y, M.z, M.yaw, M.pit].map(v => Math.round(v * 1e3) / 1e3), f: M.f, v: Math.round(M.v * 20) / 20, ax: M.ax, fa: M.fa }; const eu = this.j.piloto?.meu(); if (eu?.av) m.av = eu.av; if (M.car) { m.car = [M.car.id, M.i]; if (!M.i) m.cs = this.carro(M.car); } if (this.E.length) { m.e = this.E.slice(0, 40); this.E = this.E.slice(40); } try { this.con?.manda(m); } catch { } }
  // ---------- pedidos de um visitante ----------
  pedido(c, e) {
    if (!Array.isArray(e)) return; const j = this.j, s = c.s, t = e[0]; if (t == 'cn' || t == 'bo' || t == 'ab') { j.piloto?.pedido(c, e); return; } if (t == 'b' && num(e.slice(1), 7)) { const A = ARSENAL[lim(e[1] | 0, 0, ARSENAL.length - 1)], o = [e[2], e[3], e[4]], d = [e[5], e[6], e[7]], l = Math.hypot(...d); if (!(l > .5 && l < 1.5) || dist(o[0], o[2], s.x, s.z) > 12 || !s.cb.pode) return; this.passa = c; s.tiroT = this.G.t; if (A.foguete) j.balas.foguete(o, d, A, s, o, d); else { j.balas.solta(o, d, A, s, e[8] ? 1 : 0); if (!e[8]) { j.som?.tiroDe(o, A.som); const q = s.d ?? 1e3; if (q < 420) j.ef?.claraoDe?.(o, d, A.clar || 1, q); this.G.barulho(o[0], o[2], A.id == 'pm' || A.id == 'uzi' ? 330 : 620, 'tiro', s, d); } } this.passa = null; }
    else if (t == 'g' && num(e.slice(1), 7)) { if (dist(e[1], e[3], s.x, s.z) > 12) return; j.granada.nasce([e[1], e[2], e[3]], [e[4], e[5], e[6]].map(v => lim(v, -30, 30)), { de: s, fumo: e[7] ? 1 : 0 }); }
    else if (t == 'po' && ok(e[1]) && ok(e[2])) this.porta(e[1], e[2], e[3]); else if (t == 'it' && ok(e[1])) { this.tira(e[1]); this.E.push(['it', e[1]]); }
    else if (t == 'vo') { s.fora_ = 0; if (s.queda) this.poePe(s); const d = this.j.vida.de(s); d.morto = d.desmaio = 0; d.F.length = 0; s.contado = 0; }
  }
  // carro que um visitante dirige: ele manda no movimento, a sala confere quem está sentado
  assento(c, m, tq) {
    const j = this.j, s = c.s, a = Array.isArray(m.car) && ok(m.car[0]) && ok(m.car[1]) ? j.vei.L[m.car[0]] : null, i = a ? m.car[1] | 0 : 0, N = s.noCarro; if (!a) { if (N) this.desce(s); return; }
    if (N?.car !== a || N.i !== i) { if (N) this.desce(s); const g = a.gente?.[i]; if (g && g !== s || i == 0 && a.dono && a.dono.rem !== c) { (c.E ||= []).push(['sai']); return; } if (dist(a.g[0], a.g[2], s.x, s.z) > 25 && c.jaCar) return; c.jaCar = 1; j.motoristas.senta(s, a, i, 1); s.queda = null; if (!i) { a.dono = { rem: c }; a.dono_ = c; a.net = 1; a.q_ = []; a.feito = null; } }
    if (!i && a.dono_ === c && num(m.cs, 15)) this.guarda(a, m.cs, tq);
  }
  desce(s) { const N = s.noCarro; if (!N) return; const c = N.car; if (c.gente?.[N.i] === s) c.gente[N.i] = null; if (c.dono_ && c.dono_.s === s) { c.dono = null; c.dono_ = null; c.net = 0; c.q_ = null; c.acorda(); } s.noCarro = null; s.sent = null; s.antes = null; s.posto = 0; }
  // ---------- chegou notícia da sala ----------
  daSala(m) {
    const j = this.j; if (!m || typeof m != 'object') return; this.ouvi = performance.now(); if (m.nao) return this.aoNao?.(String(m.nao).slice(0, 120)); if (m.fim) return this.acabou('A sala fechou.'); if (m.ola) return this.aoEntrar ? this.aoEntrar(m) : this.cli ? this.chegando(m) : 0; if (!this.cli || !ok(m.t) || !j.gente) return; const tq = m.t / 1000; this.rel.chega(tq);
    for (const n of m.n || []) this.novo(n); for (const n of m.x || []) { const s = this.S.get(n); if (s) { this.desce(s); j.gente.some(s); this.S.delete(n); } }
    for (const [id, t] of m.cn || []) if (!this.C.has(id)) { let c = j.vei.L[id]; if (!c || c.t != t) c = null; if (c) this.C.set(id, c); else this.falta = (this.falta || new Map()).set(id, t); }
    for (const q of m.c || []) { let c = this.C.get(q[0]); if (!c && this.falta?.has(q[0])) { c = j.vei.nasce({ t: this.falta.get(q[0]), x: q[1] / 200, z: q[3] / 200, yaw: 0, gas: 40, motor: 100 }); this.falta.delete(q[0]); this.C.set(q[0], c); } if (c && c !== this.meuCarro()) { c.net = 1; this.guarda(c, q, tq); } }
    for (const q of m.s || []) { const s = this.S.get(q[0]); if (s) this.anota(s, { x: q[1] / 50, y: q[2] / 50, z: q[3] / 50, yaw: q[4] / 1000, fl: q[5], vr: q[6] / 20, tw: q[7] / 100, tp: q[8] / 100, ax: q[9], fase: q[10], car: q[11], i: q[12] }, tq); }
    for (const a of Array.isArray(m.a) ? m.a.slice(0, 10) : []) if (Array.isArray(a)) j.piloto?.chega(String(a[0]).slice(0, 8), a.slice(1), tq); if (m.d && this.P?.D) this.placar(m.d, m.b); for (const e of m.e || []) this.evento(e);
  }
  meuCarro() { const D = this.j.dir; return D?.car && !D.i ? D.car : null; }
  novo([id, lado, qi, sem, tras, nome]) { if (this.S.has(id)) return; const s = this.corpo(lado, 0, 0); s.nid = id; s.qi = qi; s.sem = sem / 1e4; if (s.C) s.C = new s.C.constructor(this.j.gente.E, ['h1', 'h2', 'h3', 'm1', 'm2'][qi] || 'h1'); if (tras >= 0) s.tras = tras; s.nome = nome ? limpa(nome) : ''; s.fora = 1; this.S.set(id, s); if (s.nome) this.j.diz?.(`${s.nome} está no ${s.lado == (this.j.lado | 0) ? 'seu time' : 'outro time'}`); }
  anota(s, q, t) { q.t = t; const L = s.q_; if (L.length && t <= L[L.length - 1].t) return; L.push(q); if (L.length > 14) L.shift(); }
  placar(d, b) { const P = this.P, D = P.D, an = D.A.map(a => a.dono); if (!num(d, 3) || !Array.isArray(d[3]) || d[3].length != D.A.length) return; const fim = D.fim; D.estado = d; D.A.forEach((a, i) => { const s = Math.sign(a.f - (a.f_ ?? a.f)); a.ga = s; a.f_ = a.f; if (an[i] !== a.dono) { if (a.dono >= 0) P.pl.conta({ t: 'tomou', a, lado: a.dono }, dist(a.x, a.z, this.j.p.x, this.j.p.z) < a.r); else P.pl.conta({ t: 'perdeu', a, lado: an[i] }); } }); if (b) P.B.forEach((B, i) => { [B.mortos, B.abateu] = b[i]; }); if (D.fim && !fim) P.pl.fim(); }
  evento(e) {
    const j = this.j, t = e[0]; this.aplica = 1; try {
      if (t == 'cn' || t == 'bo' || t == 'ax' || t == 'avd') return j.piloto?.evento(e); if (t == 'av') { if (num(e.slice(1), 8)) j.cacas?.entra({ id: e[1], lado: e[2] ? 1 : 0, tipo: e[3] ? 'tiro' : 'bomba', x: e[4], z: e[5], a: e[6], y: e[7], vira: e[8] < 0 ? -1 : 1 }, .15); } else if (t == 'avx') { const c = j.cacas?.L.find(c => c.id === e[1]); if (c) j.cacas.derruba(c); } else if (t == 'b') { const s = e[1] == this.eu ? null : this.S.get(e[1]), A = ARSENAL[e[2]], o = [e[3], e[4], e[5]], d = [e[6], e[7], e[8]]; if (!A || !s) return; s.tiroT = this.G.t; s.coi = 1; if (A.foguete) j.balas.foguete(o, d, A, s, o, d); else { j.balas.solta(o, d, A, s, e[9]); if (!e[9]) { j.som?.tiroDe(o, A.som); const q = dist(o[0], o[2], j.p.x, j.p.z); if (q < 420) j.ef?.claraoDe?.(o, d, A.clar || 1, q); if (this.G.hostil(s, j.maos.s)) this.G.tensao?.ouviu?.(o[0], o[2], 'tiro', s); } } }
      else if (t == 'x') { j.fogo.explode([e[1], e[2], e[3]], e[4], null, e[5]); } else if (t == 'es') j.granada.estilhaco([e[1], e[2], e[3]], e[4], null, e[5]); else if (t == 'bu') j.granada.buraco(e[1], e[2], e[3], e[4]);
      else if (t == 'qb') { if (num(e.slice(1), 5)) j.destroi?.fura(e[1], [e[2], e[3], e[4]], lim(e[5], .1, 6)); } else if (t == 'qd') { if (num(e.slice(1), 3)) j.destroi?.desaba(e[1], e[2] | 0, e[3]); }
      else if (t == 'g') { if (e[8] !== this.eu) j.granada.nasce([e[1], e[2], e[3]], [e[4], e[5], e[6]], { fumo: e[7], pav: e[9], lado: e[10], net: 1 }); }
      else if (t == 'h') this.levei(e); else if (t == 'po') this.porta(e[1], e[2], e[3]); else if (t == 'it') this.tira(e[1]); else if (t == 'cl') { if (j.clima && j.clima.i != e[1]) j.clima.muda(e[1]); j.mo.hora = e[2]; } else if (t == 'le') j.socorro?.legenda?.(e[1], this.S.get(e[2]) || null, e[3]); else if (t == 'ms') j.diz?.(e[1]); else if (t == 'ab') { this.P.R.abateu++; } else if (t == 'sai') { if (j.dir?.car) { j.dir.larga(); j.diz?.('Esse lugar já tem gente'); } }
    } catch (x) { console.warn('rede', t, x); } finally { this.aplica = 0; }
  }
  // a sala viu uma bala me acertar: o ferimento é feito aqui, no meu corpo
  levei(e) { const j = this.j, s = j.maos.s, [, osso, parte, x, y, z, dx, dy, dz, f, ch, ox, oy, oz, id] = e; if (!s || j.cuidar.sd.morto) return; const p = [s.x + x, s.yv + y, s.z + z], b = { d: [dx, dy, dz], e: f, a: ch ? { chumbo: 9 } : {}, o: [ox, oy, oz], dono: this.S.get(id) || null, n: 0 }; j.som?.toca(parte == 'cabeca' ? 'capacete' : 'colete', { v: .8, dentro: 1 }); j.vida.tiro(s, { ref: s, osso, parte }, b, p); this.G.sup = Math.min(1, (this.G.sup || 0) + .4); }
  // ---------- portas e coisas pegas ----------
  portas() { const L = []; for (const b of this.j.mapa.predios) (b.port || []).forEach((p, i) => { if (p.alvo > .5) L.push([b.id, i]); }); return L; }
  porta(b, i, v) { const q = this.j.mapa.predios.find(q => q.id == b)?.port?.[i]; if (!q || q.tr) return; if ((q.alvo > .5 ? 1 : 0) == (v ? 1 : 0)) return; const a = this.aplica; this.aplica = this.host ? 0 : 1; this.j.coisas.mexe(q); this.aplica = a; }
  mexeu(p) { if (!this.on || this.aplica || p.tr) return; for (const b of this.j.col.prediosPerto(this.j.p.x, this.j.p.z, 400)) { const i = b.port?.indexOf(p); if (i >= 0) { this.E.push(['po', b.id, i, p.alvo > .5 ? 1 : 0]); return; } } }
  tira(k) { const a = this.j.achados; if (!a) return; a.T.set(k, { tem: 0, g: a.T.get(k)?.g || 0, t: a.t }); if (k > 0) { const b = this.j.mapa.predios.find(b => b.id == (k >> 6)); if (b) a.C.delete(b); } a.tv = 0; }
  pegou(k) { if (this.on && !this.aplica) this.E.push(['it', k]); }
  // ---------- ganchos do jogo ----------
  // toda bala que sai: a sala conta para todos; o visitante só conta as dele
  atirou(o, d, a, dono, mudo) { if (!this.on || this.aplica || !dono) return; const ax = ARSENAL.indexOf(a), r = v => Math.round(v * 1e3) / 1e3; if (ax < 0) return; if (this.cli) { if (dono.fp) { dono.tiroT = this.G.t; this.E.push(['b', ax, ...o.map(r), ...d.map(v => Math.round(v * 1e5) / 1e5), mudo ? 1 : 0]); } return; } this.E.push(['b', dono.fp ? this.eu : this.id(dono), ax, ...o.map(r), ...d.map(v => Math.round(v * 1e4) / 1e4), mudo ? 1 : 0]); }
  // bala em gente. Devolve 1 quando a rede cuida do caso
  tiro(s, h, b, p) {
    if (!this.on || this.aplica) return 0; if (this.cli) { /* aqui só se vê: quem decide é a sala */ if (!s.fp) this.j.sangue?.tiro(p, b.d, null, .8); return 1; } if (!s.rem) return 0; const c = s.rem, r = v => Math.round(v * 1e3) / 1e3; (c.E ||= []).push(['h', h.osso, h.parte, r(p[0] - s.x), r(p[1] - s.yv), r(p[2] - s.z), ...b.d.map(r), r(b.e || 1), b.a?.chumbo ? 1 : 0, ...(b.o || p).map(r), b.dono ? b.dono.fp ? this.eu : b.dono.nid || 0 : 0]); this.j.sangue?.tiro(p, b.d, null, .8); s.ultD = b.dono; return 1;
  }
  // explosão, estilhaço, buraco: só a sala faz; os outros recebem prontos
  barra(...e) { if (!this.on || this.aplica) return 0; if (this.cli) return 1; this.E.push(e.map(v => typeof v == 'number' ? Math.round(v * 1e3) / 1e3 : v)); return 0; }
  jogou(q) { if (!this.on || this.aplica || q.net || q.carga) return 0; if (this.cli) { this.E.push(['g', ...q.p, ...q.v, q.fumo ? 1 : 0]); return 0; } this.E.push(['g', ...[...q.p, ...q.v].map(v => Math.round(v * 1e3) / 1e3), q.fumo ? 1 : 0, q.eu ? this.eu : q.de?.nid || 0, q.pav, q.de?.lado ?? this.j.lado | 0]); return 0; }
  // aviso solto da sala para todos
  manda_(t, L) { if (this.on && this.host) this.E.push([t, ...L]); }
  abateu(s) { const c = s.rem; if (c) (c.E ||= []).push(['ab']); }
  fala(t, s, b) { if (this.host && !this.aplica && typeof t == 'string' && s && !s.fp) this.E.push(['le', t, this.id(s), b ? 1 : 0]); }
  // ---------- mexer os corpos ----------
  segue(s, dt) {
    const L = s.q_, cb = s.cb; if (!L?.length) return; const agora = (s.rem?.rel || this.rel).agora(); let a = L[0], b = L[L.length - 1]; for (let i = L.length - 1; i > 0; i--) if (L[i - 1].t <= agora) { a = L[i - 1]; b = L[i]; break; } const k = b === a ? 1 : lim((agora - a.t) / Math.max(.02, b.t - a.t), 0, 1.35), Q = k > .5 ? b : a; s.fora = 0;
    s.voando = Q.fl & 128 ? 1 : 0; if (s.voando) { s.x = Q.x; s.z = Q.z; s.y = s.yv = Q.y; s.fora = Q.fl & 256 ? 0 : 1; s.vr = 0; s.agacha = 0; if (s.queda) this.poePe(s); return; } s.ax = Q.ax; s.arma = Q.fl & 16 ? 1 : 0; const N = Q.car >= 0 ? this.cli ? this.C.get(Q.car) : null : null; if (this.cli) { if (N) { if (s.noCarro?.car !== N || s.noCarro.i !== Q.i) { this.desce(s); s.queda = null; if (N.gente?.[Q.i] && N.gente[Q.i] !== s && N.gente[Q.i] !== 'eu') this.desce(N.gente[Q.i]); if (!N.gente?.[Q.i]) this.j.motoristas.senta(s, N, Q.i, 1); } return; } if (s.noCarro) this.desce(s); } else if (s.noCarro) return;
    const chao = Q.fl & 2 || Q.fase == 6 || Q.fase == 7, V = this.j.vida; if (chao) { const f = FASES[Q.fase] || 'caido', d = V.de(s); if (!s.queda) { s.x = Q.x; s.z = Q.z; V.cai(s, f, [0, 0, 0], 0); } else if (s.fase != f && f != 'levanta') V.solta(s, f); d.morto = Q.fase == 6 ? 1 : 0; d.desmaio = Q.fase == 7 ? 1 : 0; const X = s.queda.X; if (X && dist(X[0], X[2], Q.x, Q.z) > 2.5) { const x = Q.x - X[0], z = Q.z - X[2]; for (let i = 0; i < X.length; i += 3) { X[i] += x; X[i + 2] += z; s.queda.A[i] += x; s.queda.A[i + 2] += z; } } cb.mira = Q.fase == 3 ? 1 : 0; cb.my = s.yaw; s.vr = 0; V.anda(s, dt); return; }
    if (s.queda) this.poePe(s); const m = (u, w) => u + (w - u) * k, X = m(a.x, b.x), Y = m(a.y, b.y), Z = m(a.z, b.z), longe = dist(X, Z, s.x, s.z) > 6; s.x = X; s.z = Z; s.y = Y; s.yv = longe ? Y : chega(s.yv, Y, 16, dt); const y0 = s.yaw, y1 = a.yaw + angulo(b.yaw - a.yaw) * Math.min(k, 1); s.gira = lim(angulo(y1 - y0) / Math.max(dt, .005), -4, 4); s.yaw = s.rumo = angulo(y1); s.vr = chega(s.vr || 0, Q.vr, 10, dt); s.v = s.vr; s.quer = Math.abs(s.vr) > .2 ? s.vr : 0;
    s.agacha = Q.fl & 1 ? 1 : 0; s.dt_ = lim((s.dt_ || 0) + (Q.fl & 4 ? 1.15 : -1.5) * dt); cb.mira = Q.fl & 8 ? 1 : 0; cb.rec = Q.fl & 32 ? Math.max(.02, (cb.rec > 0 ? cb.rec : cb.durR) - dt) : 0; s.tw = chega(s.tw || 0, cb.mira ? Q.tw : 0, 11, dt); s.tp_ = chega(s.tp_ || 0, cb.mira ? lim(Q.tp, -.9, .9) : 0, 10, dt); cb.my = s.yaw + s.tw; cb.mp = Q.tp; const col = this.j.col; if ((s.tc = (s.tc || 0) - dt) < 0) { s.tc = .5; s.alCeu = (s.d ?? 0) < 90 && col.coberto(s.x, s.y + 1.6, s.z) ? .4 : 1; } s.ceu = chega(s.ceu, s.alCeu ?? 1, 4, dt);
  }
  poePe(s) { s.queda = null; s.fase = 'pe'; s.posto = 0; s.arma = 1; s.levanta = undefined; s.antes = null; s.bx = s.by0 = undefined; s.contado = 0; s.tmor = 0; const d = s.sd; if (d) d.morto = d.desmaio = 0; }
  // ---------- carros ----------
  guarda(c, q, t) { const L = c.q_ ||= []; if (L.length && t <= L[L.length - 1].t) return; L.push({ t, q, p: [q[1] / 200, q[2] / 200, q[3] / 200], v: [q[9] / 20, q[10] / 20, q[11] / 20] }); if (L.length > 14) L.shift(); }
  // põe o carro no caminho entre duas notícias, passando pelas duas com a velocidade que ele tinha em cada uma
  poeCarro(c, L, t) {
    let a = L[0], b = L[L.length - 1], k = 0; const fim = b; if (t >= b.t) a = b; else if (t <= a.t) b = a; else for (let i = L.length - 1; i > 0; i--) if (L[i - 1].t <= t) { a = L[i - 1]; b = L[i]; k = (t - a.t) / Math.max(.005, b.t - a.t); break; }
    if (a === b) { const d = a === fim ? lim(t - a.t, 0, .25) : 0; if (d >= .25 && c.feito === a) return; c.feito = d >= .25 ? a : null; const e = d - d * d; /* a notícia atrasou: segue mais um pouco, perdendo força */ c.p = a.p.map((p, i) => p + a.v[i] * e); c.v = a.v.map(v => v * (d >= .25 ? 0 : 1)); } else { c.feito = null; const T = b.t - a.t, k2 = k * k, k3 = k2 * k, longe = dist(a.p[0], a.p[2], b.p[0], b.p[2]) > 12 + 60 * T; c.p = longe ? [...b.p] : a.p.map((p, i) => (2 * k3 - 3 * k2 + 1) * p + (k3 - 2 * k2 + k) * T * a.v[i] + (3 * k2 - 2 * k3) * b.p[i] + (k3 - k2) * T * b.v[i]); c.v = a.v.map((v, i) => v + (b.v[i] - v) * k); }
    const A = a.q, B = b.q, s = A[4] * B[4] + A[5] * B[5] + A[6] * B[6] + A[7] * B[7] < 0 ? -1 : 1, w = [4, 5, 6, 7].map(i => A[i] + (B[i] * s - A[i]) * k), l = Math.hypot(...w) || 1; c.q = w.map(v => v / l); c.vira = (A[8] + (B[8] - A[8]) * k) / 1000; c.a = [0, 0, 0]; if (c.est_ !== b) { c.est_ = b; this.estadoCarro(c, B); }
  }
  estadoCarro(c, q) { const f = q[12]; c.ligado = f & 1 ? 1 : 0; c.farol = f & 2 ? 1 : 0; if (this.cli) { c.saude = q[13]; if (f & 4 && !c.queimado && !c.explodiu) { this.aplica = 1; this.j.fogo?.explodeCarro?.(c); this.aplica = 0; } else if (f & 8 && !(c.fogo > .05) && !c.queimado) this.j.fogo?.acende(c, 'motor', .2); } c.R.forEach((r, i) => { if (q[14] & 1 << i && !r.fura) c.fura(i); }); }
  // antes da física: carro que outro dirige não entra na conta, só segue o que chegou
  carros(dt) {
    if (!this.on) return; const V = this.j.vei, meu = this.meuCarro(); for (const c of V.L) { if (!c.net) continue; if (this.cli && c === meu) { c.net = 0; c.q_ = null; continue; } if (c.q_?.length) this.poeCarro(c, c.q_, (this.cli ? this.rel : c.dono_?.rel || this.rel).agora()); else if (this.cli) continue; c.dorme = 1; const F = c.frente, an = c.v[0] * F[0] + c.v[1] * F[1] + c.v[2] * F[2]; for (const r of c.R) { r.w = an / r.raio; r.ang += r.w * dt; r.comp = c.afunda; r.chao = 1; } V.poeMat(c); c.andou = 2; }
  }
  // ---------- a guerra vista por um visitante: ninguém pensa aqui ----------
  guerra(dt) {
    const j = this.j, W = this.G, G = j.gente; W.t += dt; W.paz = -1; W.sup = Math.max(0, W.sup - dt * .7); if ((W.ta -= dt) < 0) { W.ta = .4; W.vivos = new Set(G.L); W.A = [[], []]; for (const s of G.L) if (!s.fp && s.linha >= 0 && !s.sd?.morto && !s.fora) W.A[s.lado ? 1 : 0].push(s); const m = j.mo; W.luz = lim(1 - (m.noite || 0) * .72 - (m.chuva || 0) * .18 - (m.neb || 0) * .5, .13, 1); } for (let i = W.dep.length - 1; i >= 0; i--) if (W.dep[i].t <= W.t) W.dep.splice(i, 1)[0].f(); this.P?.quadro(dt); if (performance.now() - (this.ouvi || 0) > 12000 && this.ouvi) this.acabou('A ligação com a sala caiu.');
  }
  renasci() { if (this.cli) this.E.push(['vo']); }
  acabou(t) { const j = this.j; if (!this.on) return; this.fecha(t); j.partida?.para(); j.partida?.pl.escolha?.(); }
  // ---------- entrar numa sala ----------
  // con = { manda, fecha }. Promete quando o time e o mapa da sala já estão no lugar
  entra(con, nome, lado) {
    const j = this.j; this.con = con; this.nome = limpa(nome); return new Promise((sim, nao) => { const t = setTimeout(() => nao(new Error('A sala não respondeu.')), 12000); this.aoNao = m => { clearTimeout(t); nao(new Error(m)); }; this.aoEntrar = async m => { clearTimeout(t); this.aoNao = this.aoEntrar = null; await this.chegando(m); sim(m); }; con.manda({ oi: { v: VERSAO, nome: this.nome, lado, id: euSou() } }); });
  }
  async chegando(m) {
    const j = this.j; j.partida.pl.res?.remove(); j.partida.pl.res = null; this.on = this.cli = 1; this.host = 0; this.eu = m.ola; this.E = []; this.rel = new Relogio(); this.S.clear(); this.C.clear(); this.ouvi = performance.now(); this.aplica = 1; try { for (const q of m.cr || []) if (num(q, 4) && j.mapa.fundo(q[0], q[1]) < .1) { j.mapa.cava(q[0], q[1], q[2], q[3], q[4]); j.terreno.suja(q[0], q[1], q[2] * 1.9); } if (m.sem) j.achados?.volta(m.sem); j.mo.hora = m.hora ?? j.mo.hora; if (j.clima && m.clima != j.clima.i) j.clima.muda(m.clima); } finally { this.aplica = 0; } await this.P.comeca(m.lado ? 1 : 0, m.tempo); if (num(m.em, 2) && Math.abs(m.em[0]) < 4000 && Math.abs(m.em[1]) < 4000) { j.p.x = m.em[0]; j.p.z = m.em[1]; j.p.y = j.mapa.altura(j.p.x, j.p.z); } if (m.sem) j.achados?.volta(m.sem); for (const [b, i] of m.po || []) this.porta(b, i, 1); j.destroi?.volta(m.pr);
  }
}
// dois jogos na mesma página, com atraso de mentira: para testes
export function par(h, v, ms = 60) { const copia = m => JSON.parse(JSON.stringify(m)), vai = f => ms ? setTimeout(f, ms) : f(), c = h.chega({ manda: m => { const t = JSON.stringify(m); h.bytes += t.length; vai(() => v.daSala(JSON.parse(t))); }, fecha() { } }); return { manda: m => { m = copia(m); vai(() => c.ouve(m)); }, fecha: () => c.cai() }; }
// ---------- a ligação de verdade ----------
const carregaPeer = () => globalThis.Peer ? Promise.resolve() : new Promise((sim, nao) => { const s = document.createElement('script'); s.src = new URL('./lib/peerjs.min.js', import.meta.url).href; s.onload = () => sim(); s.onerror = () => nao(new Error('Não consegui baixar a parte online.')); document.head.append(s); });
const SEMNET = 'Não consegui ligar agora. Confira a internet dos dois e tente de novo.';
// a página do Claude não deixa um navegador falar com o outro: avisa logo, em vez de esperar
const PRESO = () => { try { return !!globalThis.claude || /claude/i.test(location.hostname); } catch { return false; } }, NOCLAUDE = 'Aqui dentro do Claude a sala não abre: a página não deixa um jogo falar com o outro. O online funciona fora daqui.';
export async function abreSala(R, nome) {
  if (PRESO()) throw new Error(NOCLAUDE); await carregaPeer(); for (let n = 0; n < 4; n++) { const cod = Array.from({ length: 5 }, () => LETRAS[Math.random() * LETRAS.length | 0]).join(''); const p = new Peer(PREFIXO + cod, { debug: 0 }); const r = await new Promise(f => { const t = setTimeout(() => f('tempo'), 12000); p.on('open', () => { clearTimeout(t); f('ok'); }); p.on('error', e => { clearTimeout(t); f(e.type); }); }); if (r != 'ok') { p.destroy(); if (r == 'unavailable-id') continue; throw new Error(SEMNET); }
    R.abre(nome); R.peer = p; R.cod = cod; p.on('connection', q => { const c = R.chega({ manda: m => q.open && q.send(m), fecha: () => q.close() }); q.on('data', c.ouve); q.on('close', c.cai); q.on('error', c.cai); }); p.on('disconnected', () => { try { if (R.peer === p) p.reconnect(); } catch { } });
    /* a sala continua viva com a aba de quem abriu escondida */ let u = performance.now(); R.oc = setInterval(() => { const a = performance.now(), dt = Math.min(1.5, (a - u) / 1000); u = a; if (document.hidden && R.on) for (let i = 0; i < dt * 20; i++) R.j.passoSeco?.(1 / 20); }, 250); return cod; } throw new Error(SEMNET);
}
export async function entraSala(R, cod, nome, lado) { cod = String(cod).toUpperCase().replace(/[^A-Z0-9]/g, ''); if (cod.length != 5) throw new Error('O código tem 5 letras e números.'); if (PRESO()) throw new Error(NOCLAUDE); await carregaPeer(); const p = new Peer({ debug: 0 }); const q = await new Promise((sim, nao) => { const t = setTimeout(() => nao(new Error(SEMNET)), 14000), ruim = e => { clearTimeout(t); p.destroy(); nao(new Error(e?.type == 'peer-unavailable' ? 'Não achei essa sala. Confira o código.' : SEMNET)); }; p.on('error', ruim); p.on('open', () => { const q = p.connect(PREFIXO + cod, { reliable: true }); q.on('open', () => { clearTimeout(t); sim(q); }); q.on('error', ruim); }); }); R.peer = p; q.on('data', m => R.daSala(m)); q.on('close', () => R.cli && R.acabou('A sala fechou.')); try { await R.entra({ manda: m => q.open && q.send(m), fecha: () => q.close() }, nome, lado); } catch (e) { p.destroy(); R.peer = null; throw e; } R.cod = cod; return cod; }
