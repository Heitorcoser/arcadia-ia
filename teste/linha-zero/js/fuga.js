// Quem ficou sozinho no carro: enquanto ele andar, é a melhor proteção que existe. Foge dirigindo para perto dos amigos; só desce se o carro quebrou, queimou, atolou ou secou.
import { lim, acaso, dist } from './nucleo.js';
export class Fuga {
  constructor(K) { this.K = K; this.j = K.j; this.n = 0; }
  get G() { return this.j.guerra; }
  // o carro ainda leva alguém daqui?
  roda(c) { return !c.queimado && !(c.fogo > .1) && !(c.quei > .3) && !(c.capotou > 0) && !(c.emPe < .55) && c.saude > 14 && c.gas > .6 && !(this.G.t < (c.atolou || 0)) && c.R.filter(r => r.quebra).length < 1 && c.R.filter(r => r.fura).length < 4; }
  // o inimigo mais perto de que ele sabe
  perigo(s, R = 280, T = 20) { let M = null, m = R; const c = s.cb; for (const k of c?.K.values() || []) { if (!k.ok || k.fora || k.isca || c.t - k.t > T) continue; const d = dist(s.x, s.z, k.x, k.z); if (d < m) { m = d; M = k; } } return M; }
  // sozinho: ninguém mais vivo no carro e nenhum companheiro do grupo por perto
  so(s) { const c = s.noCarro?.car; if (!c || !s.cb?.pode) return 0; for (const q of c.gente || []) if (q && q !== s && (q === 'eu' ? !this.j.cuidar?.sd?.morto : q.fp ? 1 : q.cb?.pode)) return 0; return s.cb.eq.V.every(q => q === s || dist(q.x, q.z, s.x, s.z) > 60) ? 1 : 0; }
  // para onde: os grupos do time e a base, longe de todo inimigo que ele conhece, de preferência sem passar por eles
  rumos(s) {
    const G = this.G, c = s.cb, I = [...c.K.values()].filter(k => k.ok && !k.fora && !k.isca && c.t - k.t < 60), L = [], poe = (x, z, w) => { const d = dist(x, z, s.x, s.z); if (d < 70) return; let p = w + d * .5; for (const k of I) { const e = dist(x, z, k.x, k.z), a = dist(s.x, s.z, k.x, k.z), co = ((x - s.x) * (k.x - s.x) + (z - s.z) * (k.z - s.z)) / (d * (a || 1)); if (e < 110) p += (110 - e) * 6; if (co > .2 && a < d + 60) p += co * 420; } L.push([x, z, p]); };
    for (const e of G.E) { const l = e.lider; if (e === c.eq || e.lado != s.lado || e.tipo == 'carro' || !l?.cb?.pode || !e.V.length) continue; poe(l.x, l.z, e.est == 'calmo' ? 0 : 160); } const b = G.partida?.bases?.[s.lado]; if (b) poe(b.x, b.z, 60); return L.sort((a, b) => a[2] - b[2]);
  }
  // o caminho escolhido passa colado em alguém?
  cruza(m, s) { const I = [...s.cb.K.values()].filter(k => k.ok && !k.fora && !k.isca && s.cb.t - k.t < 30); if (!I.length || !m.P) return 0; const n = Math.min(m.P.length, 90); for (const k of I) { const a = dist(s.x, s.z, k.x, k.z), lim_ = Math.min(38, a * .62); for (let i = 2; i < n; i += 2) if (dist(m.P[i][0], m.P[i][1], k.x, k.z) < lim_) return 1; } return 0; }
  // vai embora dirigindo. Devolve 1 se achou caminho
  vai(m, k) {
    const s = m.s, c = m.c, K = this.K, t = this.G.t, v = m.vg; let ok = 0, al = null; const a = [m.re, m.reV]; for (const r of this.rumos(s).slice(0, 4)) { m.P = null; if (K.caminho(m, r[0], r[1]) && m.P && !this.cruza(m, s)) { ok = 1; al = r; break; } }
    if (!ok) { m.P = null; [m.re, m.reV] = a; if (k && K.M.foge(m, k)) ok = 1; } if (!ok) return 0;
    m.pressa = Math.max(m.pressa || 0, 14); m.descendo = null; m.chegou = 0; m.preso = 0; c.mao = 0; c.freio = 0; if (v) { v.por = v.por == 'ordem' || v.por == 'junto' ? v.por : 'foge'; v.modo = 'vai'; v.caca = null; v.segue = null; v.quer = null; v.medo = null; v.corre = 1; v.saindo = 0; v.eta = 0; v.semP = 0; v.alvo = al ? [al[0], al[1]] : null; v.perto = al ? 34 : 0; v.fugiu = t; v.nf = (v.nf || 0) + 1; }
    this.n++; K.fala(s, 'fogec'); return 1;
  }
  // na hora de descer: estando só, com inimigo por perto e o carro andando, não desce. Devolve 1 se segurou
  segura(m, por) {
    const s = m?.s, c = m?.c, v = m?.vg; if (!s?.noCarro || s.fp || !s.cb?.pode || por == 'fogo' || por == 'preso' || v && (v.por == 'ordem' || v.por == 'junto' || v.eu) || c.blinda > 1 && por == 'chegou') return 0; if (!this.roda(c) || !this.so(s)) return 0; const k = this.perigo(s); if (!k) return 0;
    if (v && this.G.t - (v.fugiu ?? -99) < 5 && m.P) return 1; if ((v?.nf || 0) > 5) return 0; return this.vai(m, k);
  }
  // ao volante, sozinho e com inimigo à vista: some antes de levar tiro. Quem tem muita coragem só vai quando a coisa aperta
  olha(m, dt) { const v = m.vg, s = m.s; if ((v.tfu = (v.tfu ?? .4) - dt) > 0) return; v.tfu = .8; if (v.por != 'si' && v.por != 'foge' || v.eu || m.descendo || m.fora || this.G.t - (v.fugiu ?? -99) < 9 || m.c.blinda > 1 || !this.so(s) || !this.roda(m.c)) return; const k = this.perigo(s, 210, 7); if (!k || (v.nf || 0) > 5) return; if (s.cb.cor > .8 && s.cb.sup < .15 && !m.hits && m.c.saude > 60) return; this.vai(m, k); }
  // quem dirigia caiu: o que sobrou vivo empurra o corpo para o lado, pega o volante e vai embora
  assume(v, c, s0) {
    const K = this.K, M = K.M, B = K.B[c.t]; if (c.t == 'onibus' || c.dono?.eu || !this.roda(c) || (v?.trocas || 0) > 2) return 0; const L = (c.gente || []).filter(q => q && q !== 'eu' && q !== s0 && !q.fp && !q.esp && q.cb?.pode && q.noCarro?.k >= 1); if (!L.length || c.gente.some(q => q === 'eu' || q?.fp && !q.sd?.morto)) return 0;
    const q = L.sort((a, b) => b.cb.exp + b.cb.cor - a.cb.exp - a.cb.cor)[0], k = q.noCarro.i; if (!this.perigo(q) && !v?.alvo) return 0; const d = c.gente[0]; if (d && d !== q && d.cb?.pode) return 0; if (v) v.trocas = (v.trocas || 0) + 1; else { v = K.viagem(c, { por: 'foge' }); v.trocas = 1; }
    M.pistola(q, 0); if (d?.mot) K.larga(d.mot); if (d && d !== q) { const mo = d.sent?.mole; c.gente[0] = null; c.gente[k] = null; let l = B[k].ext ? K.vagas(c).find(i => i) : k; if (l === undefined) l = k; M.senta(d, c, l, 1); d.sent.mole = mo || 1; d.vg = null; } if (c.gente[k] === q) c.gente[k] = null;
    for (const o of L) { if (!v.L.includes(o)) v.L.push(o); o.vg = v; } if (k || !c.gente[0]) M.senta(q, c, 0); q.vg = v; v.mot = q; v.modo = 'espera'; v.te = 99; v.saindo = 0; v.fugiu = undefined; v.assumiu = 1; c.mao = 0; K.fala(q, 'dirige'); return 1;
  }
}
