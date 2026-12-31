// O gênio de cada soldado. Sai dos traços que ele já tem (coragem, experiência, nervo): um gasta o pente gritando, outro espera a hora, outro treme e corre.
// Aqui também moram a investida, o tiro às cegas por cima da cobertura, o pânico e a confusão de quando o líder cai.
import { PI, lim, acaso, angulo, dist } from './nucleo.js';
const gau = () => acaso() + acaso() + acaso() - 1.5;
// raj: tamanho da rajada; paci: espera entre um tiro e outro; err: erro; inves: vontade de avançar; cego: atira sem olhar; gran: usa granada; grita: quanto fala; jan: gosta de casa
export const GENIO = {
  afobado: { raj: 2.5, paci: .5, err: 1.22, inves: .6, cego: .5, gran: 2.2, grita: 1, jan: .25 },
  medroso: { raj: 1.5, paci: 1.5, err: 1.25, inves: 0, cego: .85, gran: .6, grita: .7, jan: .9 },
  frio: { raj: .5, paci: 1.35, err: .8, inves: .05, cego: .05, gran: 1, grita: .12, jan: .65 },
  cacador: { raj: .8, paci: .85, err: .92, inves: .3, cego: .1, gran: 1.4, grita: .2, jan: .35 },
  firme: { raj: 1, paci: 1, err: .95, inves: .22, cego: .2, gran: 1.2, grita: .5, jan: .5 },
  comum: { raj: 1.1, paci: 1, err: 1, inves: .12, cego: .35, gran: 1, grita: .4, jan: .5 }
};
export function genioDe(c) { const n = c.nervo > .5 && c.cor > .48 ? 'afobado' : c.cor < .4 && c.exp < .75 ? 'medroso' : c.exp > .6 && c.nervo < .3 ? 'frio' : c.cor > .66 && c.exp > .45 ? 'cacador' : c.cor > .62 ? 'firme' : 'comum'; return { nome: n, ...GENIO[n] }; }
export class Genio {
  constructor(G) { this.G = G; this.j = G.j; }
  // ---------- tiro ----------
  rajada(cb, n, d, supr, auto) { if (!auto) return n; const g = cb.gen; if (cb.louco) return 40; if (cb.pentes < 2 && g.nome != 'afobado' && d > 14) return cb.pentes < 1 && cb.bala < 16 ? 1 : Math.min(n, 2); /* pouca bala: um tiro mirado de cada vez */ let r = n * g.raj; if (g.nome == 'afobado' && d < 90) r += acaso() * 6; if (supr && g.raj > 1) r += 2; return Math.max(1, r | 0); }
  erro(cb) { return cb.gen.err * (cb.louco ? 3.2 : 1) * (cb.ac == 'investe' ? 1.5 : 1) * (1 + (cb.s.ff || 0) * .28) * (1 + Math.min(1.6, (cb.ir || 0) * .055)); }
  // ---------- cabeça ----------
  // caiu alguém: abala quem está perto, e muito mais se era o líder
  caiu(e, s) { const lid = e.lider === s, t = this.G.t; let M = null; for (const o of e.V) { const c = o.cb, d = dist(o.x, o.z, s.x, s.z); if (d > 55) continue; c.abalo = Math.min(1.6, (c.abalo || 0) + ((lid ? .55 : .24) + (d < 9 ? .16 : 0)) * (1.3 - c.cor)); if (!M || c.nervo > M.nervo) M = c; } if (lid && e.V.length) { e.conf = t + 3 + acaso() * 4.5; e.semvoz = 1; if (M && acaso() < .8) this.G.depois(.9 + acaso(), () => M.pode && this.G.fala(M, 'semchefe')); } }
  // de tempo em tempo: quem está abalado demais trava, corre ou descarrega a arma
  sente(cb, dt) {
    if (cb.abalo > 0) cb.abalo = Math.max(0, cb.abalo - dt * .035 * (.6 + cb.cor)); if (cb.pan || cb.s.noCarro || cb.s.ajuda || cb.modo != 'guerra') return; if ((cb.tpan = (cb.tpan ?? 1) - dt) > 0) return; cb.tpan = 1.1; const f = (cb.abalo || 0) + Math.max(0, cb.sup - .75) * .55, lm = .42 + cb.cor * .62; if (f < lm || acaso() > .5) return; const r = acaso(), g = cb.gen.nome, tipo = g == 'afobado' ? r < .75 ? 'atira' : 'foge' : g == 'medroso' ? r < .5 ? 'foge' : r < .85 ? 'gela' : 'atira' : r < .4 ? 'gela' : r < .7 ? 'atira' : 'foge'; cb.pan = { tipo, t: 0, dur: tipo == 'gela' ? 2.5 + acaso() * 4 : tipo == 'atira' ? 2.5 + acaso() * 2 : 12 }; cb.abalo *= .45; cb.papel = null; cb.inv = null; cb.louco = 0; cb.s.cego = 0; this.G.fala(cb, tipo == 'foge' ? 'foge' : 'medo');
  }
  panico(cb, dt) {
    const p = cb.pan, s = cb.s, k = cb.alvo; p.t += dt; const fim = () => { cb.pan = null; cb.louco = 0; cb.P = null; cb.cob = null; cb.troca('aberto', .2); }; if (p.t > p.dur) return fim(); cb.baixo = 1;
    if (p.tipo == 'gela') { cb.mira = 0; cb.ag = 1; s.quer = 0; s.re = 0; return; }
    if (p.tipo == 'atira') { if (!k || cb.bala <= 0 && cb.rec <= 0) { if (k) cb.recarrega(); return fim(); } cb.louco = 1; cb.mira = 1; cb.ag = s.sem > .5 ? 1 : 0; cb.parado(); cb.fogo(dt, k, cb.t - k.t < 9); return; }
    // corre para longe de quem atira e só para atrás de alguma coisa
    cb.mira = 0; cb.ag = 0; if (!cb.P) { if (p.foi) { cb.pan = null; cb.cob = null; cb.troca('aberto', .1); cb.buscaCobre({ r: 22 }); cb.abalo = 0; return; } if (cb.pediu) { s.quer = 0; return; } cb.pediu = 1; const x = k ? k.x : s.x - Math.sin(s.yaw) * 30, z = k ? k.z : s.z - Math.cos(s.yaw) * 30; this.G.pede(() => { cb.pediu = 0; if (cb.pan !== p) return; const a = Math.atan2(s.x - x, s.z - z) + gau() * .5, r = 38 + acaso() * 34; p.foi = 1; if (!cb.vai(s.x + Math.sin(a) * r, s.z + Math.cos(a) * r, { abrigo: 2, medo: [x, z, 40] }, 5.4)) cb.pan = null; }); return; } cb.segue(dt, 5.4);
  }
  // ---------- investida ----------
  // corre para cima: quando o outro está perto, preso, recarregando, ou são mais. Quem está junto e tem coragem vai também
  pensa(cb, dt, k, d) {
    if ((cb.tge = (cb.tge ?? acaso()) - dt) > 0) return 0; cb.tge = .45; const s = cb.s, e = cb.eq, g = cb.gen, G = this.G, t = G.t; if (cb.rec > 0 || cb.bala < 5 || k.isca || e.toc || e.trava || s.noCarro || cb.esc || cb.inv || G.tatica.duro(k.e)) return 0; const id = cb.t - k.t;
    if ((k.ve && d < 60 || d < 30 && id < 3) && acaso() < g.grita * .16 && t - (cb.tgr || -9) > 6) { cb.tgr = t; G.fala(cb, g.nome == 'afobado' ? 'provoca' : g.nome == 'medroso' ? 'medo' : g.nome == 'frio' ? 'frio' : 'anima'); }
    if (cb.ac == 'investe' || cb.ac == 'papel' || cb.ac == 'recua' || d < 7 || d > 62 || id > 5 || cb.sup > .5 || t < (cb.tinve || 0)) return 0; const rec = cb.t - (cb.ouviuR ?? -99) < 2.5 && cb.quemR === k.e, V = e.V, junto = V.filter(o => o !== s && dist(o.x, o.z, s.x, s.z) < 30).length; let p = g.inves * (d < 32 ? 1 : .45) * (e.forca > 1.2 ? 1.5 : e.forca > .8 ? 1 : .35) * (junto ? 1 : .5) + (rec ? .45 * cb.cor : 0); if (e.trin || e.casa) p *= .15; if (acaso() > p * .22) return 0; return this.vai(cb, k, 1);
  }
  vai(cb, k, puxa) { const G = this.G, s = cb.s, t = G.t; cb.tinve = t + 16 + acaso() * 16; if (cb.pediu) return 0; cb.pediu = 1; G.pede(() => { cb.pediu = 0; if (!cb.pode || cb.alvo !== k || cb.modo != 'guerra') return; const b = G.casas.em(k.x, k.y + .5, k.z); if (b) return void G.casas.chama(cb.eq, cb.eq.V, k, 2); const d = dist(s.x, s.z, k.x, k.z), a = Math.atan2(s.x - k.x, s.z - k.z) + gau() * .35; if (!cb.vai(k.x + Math.sin(a) * 4, k.z + Math.cos(a) * 4, { abrigo: .5 }, 5.6) || cb.P.custo > d * .25 * 2.2 + 12) { cb.P = null; return; } cb.troca('investe'); cb.papel = null; cb.eq.prT = t + 7; if (puxa) { G.fala(cb, 'investe'); for (const o of cb.eq.V) if (o !== s && !o.ajuda && !o.noCarro && !o.cb.inv && o.cb.cor > .5 && o.cb.gen.inves > .1 && dist(o.x, o.z, s.x, s.z) < 28 && acaso() < .45) { const q = o.cb.K.get(k.e); if (q?.ok && o.cb.alvo === q) G.depois(.4 + acaso() * .8, () => o.cb?.pode && o.cb.alvo === q && this.vai(o.cb, q, 0)); } } }); return 1; }
  investe(cb, dt, k, d) { const s = cb.s, id = cb.t - k.t; cb.ag = 0; cb.baixo = .5; cb.mira = d < 30 && (k.ve || id < 1) ? 1 : 0; if (cb.mira) cb.fogo(dt, k, id < 1.5); if (d < 6 || cb.sup > 1.05 + cb.cor * .25 || cb.ta > 9 || cb.bala <= 0 || k.e.sd?.morto) { cb.P = null; cb.cob = null; cb.troca('aberto', .4); if (d > 14) cb.buscaCobre({ r: 13 }); return; } if (!cb.P || cb.segue(dt, cb.mira ? 3.3 : 5.6)) { cb.P = null; cb.troca(k.ve ? 'aberto' : 'procura', .3); } }
  // ---------- tiro às cegas ----------
  // preso atrás da cobertura, põe só a arma para fora e atira na direção que lembra
  querCego(cb, k, d) { const c = cb.cob, s = cb.s; if (!c || c.roda || cb.rec > 0 || cb.bala < 4 || s.cego || this.G.t < (cb.tceg || 0) || d < 12 || d > 120 || cb.t - k.t > 14 || cb.A.luneta || cb.A.acao || c.espia === undefined || !cb.A.modos[0].startsWith('Auto')) return 0; cb.tceg = this.G.t + 3 + acaso() * 4; if (cb.sup < .45 || acaso() > cb.gen.cego) return 0; cb.ncg = 4 + acaso() * 9 | 0; cb.tcg = .35; cb.troca('cega'); return 1; }
  cega(cb, dt, k, d) {
    const s = cb.s, c = cb.cob, A = cb.A; if (!c || cb.ta > 4 || cb.ncg <= 0 || cb.bala <= 0) { s.cego = 0; cb.troca('escondido', .6 + acaso() * 1.4); if (cb.bala <= 0) cb.recarrega(); return; } s.cego = c.espia ? c.lado * 2 || 1 : 1; cb.mira = 1; cb.ag = c.alto ? 0 : 1; cb.aponta(k.x, k.y + 1, k.z); cb.parado(); if (cb.ta < .4 || (cb.tcg -= dt) > 0 || Math.abs(angulo(s.yaw + (s.tw || 0) - cb.my)) > .2) return; const a = cb.my, X = Math.cos(a), Z = -Math.sin(a), l = c.espia ? c.lado || 0 : 0; let b; if (c.espia) { const e = c.espia, f = dist(e[0], e[1], s.x, s.z) || 1, q = Math.min(1, .62 / f); b = [s.x + (e[0] - s.x) * q - Math.sin(a) * .5, s.yv + 1.25, s.z + (e[1] - s.z) * q - Math.cos(a) * .5]; } else b = [s.x - Math.sin(a) * .55, s.yv + (cb.ag ? 1.42 : 1.72), s.z - Math.cos(a) * .55]; const T = [k.x - b[0], k.y + 1 - b[1], k.z - b[2]], L = Math.hypot(...T), D = T.map((v, i) => v / L + gau() * (i == 1 ? .035 : .055)), m = Math.hypot(...D); for (let i = 0; i < 3; i++) D[i] /= m; const h = this.j.col.raio(...b, ...D, 4, { vidro: 0 }); if (h || !cb.livre(b, D, d)) { cb.ncg--; cb.tcg = .1; return; } cb.bala--; cb.ncg--; cb.tcg = A.ritmo * (cb.ncg % 5 ? 1 : 4); s.tiroT = this.G.t; s.coi = 1; this.G.dispara(s, A, b, D);
  }
  // ---------- munição ----------
  // quase sem bala: pede. Quem está perto e tem sobrando passa dois pentes
  munic(cb) { const s = cb.s, t = this.G.t; if (cb.pentes > 1 || t < (cb.tmun || 0) || s.noCarro) return; cb.tmun = t + 14; const o = cb.eq.V.filter(q => q !== s && !q.noCarro && q.cb.pentes > 3 && q.ax == s.ax && dist(q.x, q.z, s.x, s.z) < 24).sort((a, b) => b.cb.pentes - a.cb.pentes)[0]; this.G.fala(cb, 'semBala'); if (o) this.G.depois(1.6 + acaso(), () => { if (!cb.pode || !o.cb?.pode || o.cb.pentes < 3) return; o.cb.pentes -= 2; cb.pentes += 2; this.G.fala(o.cb, 'municao'); }); }
}
