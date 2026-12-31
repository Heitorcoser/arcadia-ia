// O que nasce sozinho numa briga: pouca gente segura o fogo e deixa chegar perto, grupo que fica numa trincheira, blindado que para longe, atira de torre e anda na frente dos seus, foguete guardado para veículo. Ninguém segue roteiro: cada um só usa o que sabe.
import { PI, lim, acaso, angulo, dist } from './nucleo.js';
// a metralhadora da torre. O tiro é o gravado do fuzil mais pesado do jogo, tocado mais grave
export const TORRE = { id: 'torre', v0: 960, arrasto: .0005, ritmo: .125, cabe: 60, modos: ['Automático'], espalha: .3, forca: 3.6, som: { tiro: 'tiroawm', eco: 'ecosvd', longe: 'longesvd', tom: .8 }, clar: 1.7, cart: [2, 1.9], coice: { p: .6 } };
const EIXO = [0, 2.1035, -1.2121], CANO = 1.42, RPG = 5;
export class Tatica {
  constructor(G) { this.G = G; this.j = G.j; this.tq = 0; }
  // ---------- torre ----------
  // quem senta ali dentro primeiro toma a torre; se cai, outro assume
  artilheiro(c) { const a = c.art; if (a && a.noCarro?.car === c && a.cb?.pode) return a; c.art = null; for (let i = 1; i < (c.gente?.length || 0); i++) { const s = c.gente[i]; if (s && s !== 'eu' && s.cb?.pode && s.noCarro?.i === i) return c.art = s; } return null; }
  carroDe(e) { return e?.fp ? this.j.dir?.car : e?.noCarro?.car; }
  duro(e) { const c = this.carroDe(e); return (c?.blinda || 0) > 1 ? c : null; }
  // boca do cano e direção, no mundo
  boca(c) { const [y, p] = c.tor, a = Math.cos(p) * CANO, h = Math.sin(p) * CANO, X = 0, Y = EIXO[1] + h, Z = EIXO[2] + .97 - a, C = Math.cos(y), S = Math.sin(y); return c.mundo(X * C + Z * S, Y, -.97 - X * S + Z * C); }
  gira(c, y, p, dt, v = .95) { const T = c.tor, a = angulo(y - T[0]), k = lim(a, -v * dt, v * dt); T[0] = angulo(T[0] + k); T[1] = chegaA(T[1], lim(p, -.07, .55), .6 * dt); c.PM.torre = c.PM.cano = undefined; return Math.abs(a) < .025 && Math.abs(T[1] - p) < .03; }
  // o artilheiro procura, mira com a ferramenta que tem (torre pesada, gira devagar) e dá rajada curta
  canhao(s, cb, dt) {
    const c = s.noCarro.car, G = this.G; if (this.artilheiro(c) !== s) return 0; const k = cb.alvo; cb.mira = 0; if (c.quei > .3 || c.fogo > .3) return 1; if (k) cb.tcar = cb.t; if (!k || !k.ok || k.fora || k.isca) { if (!k && cb.modo != 'calmo' && cb.t - (cb.tcar || 0) > 9) cb.acalma(); c.torT = (c.torT || 0) - dt; if (c.dono || cb.modo != 'calmo') { if (c.torT < 0) { c.torT = 3 + acaso() * 6; c.torA = cb.al && cb.modo == 'alerta' ? this.para(c, cb.al.x, c.g[1] + 1.2, cb.al.z)[0] : (acaso() - .5) * 1.5; } this.gira(c, c.torA || 0, .01, dt, .5); } return 1; }
    const A = TORRE, D = dist(c.g[0], c.g[2], k.x, k.z), alvoCarro = this.carroDe(k.e), tv = D / (A.v0 * .93), X = k.x + (k.ve ? k.vx * tv : 0), Z = k.z + (k.ve ? k.vz * tv : 0), Y = alvoCarro ? alvoCarro.g[1] + 1.15 : k.y + (k.ve ? k.h?.[0] ?? 1 : .8), [y, p] = this.para(c, X, Y + 4.9 * tv * tv, Z), pr = this.gira(c, y, p, dt); c.torR = (c.torR || 0) - dt; if (k.ve) cb.tm += dt; cb.my = Math.atan2(c.g[0] - k.x, c.g[2] - k.z);
    if (c.torRec > 0) { c.torRec -= dt; return 1; } const supr = cb.t - k.t < 6 && (k.er || 0) < 10; if (!pr || c.torR > 0 || !k.ve && !supr || D > 480 || D < 6 || cb.eq.trava && !k.bateu || cb.segura > G.t) return 1;
    if (!(c.torN > 0)) { c.torN = 2 + acaso() * 4 | 0; const e = (.0042 + .008 * (1 - cb.exp)) * (1 + 2 * Math.exp(-cb.tm / 1.2)) * (1 + Math.abs(c.anda) * .4) * (k.ve ? 1 + Math.hypot(k.vx, k.vz) * .14 : 2.6) * (1 + (1 - G.luz) * .9) * (k.e.fp ? G.dif * (k.tk ? 1.25 : 3) : 1); c.torE = k.e.fp && !k.tk && D > 20 && G.tensao.quieto > 3 ? [(acaso() < .5 ? -1 : 1) * (1.6 + acaso() * 1.4) / D, .3 / D, .2 / D] : [gau() * e * 1.5, gau() * e, e]; k.tk = 1; }
    const b = this.boca(c), T = [X - b[0], Y + 4.9 * tv * tv - b[1], Z - b[2]], l = Math.hypot(...T), u = T.map(v => v / l), E = c.torE, ex = E[0] + gau() * E[2] * .7, ey = E[1] + gau() * E[2] * .6, d = [u[0] - u[2] * ex, u[1] + ey, u[2] + u[0] * ex], q = Math.hypot(...d); for (let i = 0; i < 3; i++) d[i] /= q; if (!cb.livre(b, d, D) || this.j.col.raio(...b, ...d, Math.min(7, D - 1), { vidro: 0, menos: c })) { c.torR = .4; c.torN = 0; return 1; }
    c.torN--; c.torB = (c.torB ?? A.cabe) - 1; s.tiroT = G.t; c.torC = 1; c.torR = c.torN > 0 ? A.ritmo : .7 + acaso() * 1.3 + D * .003; if (c.torB <= 0) { c.torB = A.cabe; c.torRec = 6 + acaso() * 3; } G.dispara(s, A, b, d, c); c.impulso(b, d.map(v => -v * 170)); return 1;
  }
  // ângulos da torre para apontar para um lugar
  para(c, x, y, z) { const l = c.local(x, y, z), X = l[0], Z = l[2] + .97, h = Math.hypot(X, Z), a = Math.atan2(-X, -Z); return [a, Math.atan2(l[1] - EIXO[1], Math.max(1, h - .24))]; }
  // ---------- blindado e quem vai com ele ----------
  // parado longe atira de torre; quando some o alvo, avança devagar com a tropa atrás da lataria; se levar foguete, dá ré. Devolve 1 se cuidou do carro
  couraca(v, m, dt) {
    const c = v.c, G = this.G, s = m.s, e = s.cb.eq, D = this.j.dir; if (D?.car === c || v.modo == 'espera' || m.descendo) return 0; if (m.lon || c.d > 270 || c.fogo > .1) { if (v.asl) { this.solta(v); v.asl = null; } return 0; } const cr = v.L.filter(q => q.noCarro?.car === c && q.cb?.pode), K = cr.map(q => q.cb.alvo).filter(k => k && k.ok && !k.fora && !k.isca), k = K.sort((a, b) => b.t + (b.ve ? 5 : 0) - a.t - (a.ve ? 5 : 0))[0]; let a = v.asl; const t = G.t;
    if (!k || s.cb.t - k.t > 25) { if (!a) return 0; if ((a.livre = (a.livre || 0) + dt) < 6) { m.P = null; m.dirige(dt); return 1; } return this.recolhe(v, m, dt); }
    if (!a) { if (v.por == 'ordem' && v.eu || v.por == 'foge') return 0; const d = dist(c.g[0], c.g[2], k.x, k.z); if (d > 260) return 0; a = v.asl = { f: 'para', t: 0, sd: c.saude, k }; G.fala(s.cb, 'pararb'); } a.livre = 0; a.k = k; a.t += dt; const d = dist(c.g[0], c.g[2], k.x, k.z), vel = Math.abs(c.anda);
    if (a.f != 're' && (c.saude < a.sd - 8 || (c.medoR || 0) > t)) { a.f = 're'; a.t = 0; a.sd = c.saude; c.medoR = 0; a.P = null; m.P = null; this.solta(v); this.G.fala(s.cb, 'foguetada'); } a.sd = c.saude;
    if (a.f == 're') { /* de ré até perder de vista quem tem o foguete, ou vai embora por outra rua */ const u = c.anda; a.la ??= (acaso() - .5) * .3; if ((a.tb = (a.tb || 0) - dt) < 0) { a.tb = .3; const o = c.mundo(0, 1, c.F.caixa[5] + .1), f = c.frente; a.bate = this.j.col.raio(...o, -f[0], 0, -f[2], 6, { vidro: 0, menos: c }) ? 1 : 0; } c.mao = 0; c.marcha = u < .8 ? -1 : c.marcha; c.acel = !a.bate && c.marcha < 0 && u > -7 ? 1 : 0; c.freio = u > .8 || a.bate ? .9 : 0; m.vol(a.la, 3, dt); if (a.t > 6 || a.bate && a.t > 1.5) { const an = Math.atan2(c.g[0] - k.x, c.g[2] - k.z); v.asl = null; v.por = 'foge'; v.medo = { x: k.x, z: k.z }; v.alvo = [c.g[0] + Math.sin(an) * 420, c.g[2] + Math.cos(an) * 420]; v.perto = 40; v.modo = 'vai'; m.pressa = 20; if (!this.carona.caminho(m, ...v.alvo)) this.carona.passeia(m); } return 1; }
    if (a.f == 'para') { m.P = null; m.dirige(dt); if (vel > .5) return 1; if (!a.desceu && d > 24) { a.desceu = 1; this.tropa(v, cr); a.t = 0; } if (a.t > 4 && !k.ve && t > (a.pausa || 0)) { a.f = 'avanca'; a.t = 0; a.tp = 0; } else if (k.ve && d > 110 && a.t > 14 && t > (a.pausa || 0)) { a.f = 'avanca'; a.t = 0; a.tp = 0; } return 1; }
    // avança na velocidade de quem anda, sem deixar a tropa para trás
    a.tp -= dt; const E = v.esc || [], L = E.filter(q => q.cb?.pode && q.cb.esc?.v === v), atraso = L.reduce((x, q) => Math.max(x, dist(q.x, q.z, c.g[0], c.g[2])), 0); if (a.tp < 0) { a.tp = 5; if (!this.carona.caminho(m, k.x, k.z, { vel: 3 })) { a.f = 'para'; a.t = 0; a.pausa = t + 12; return 1; } }
    m.teto_ = atraso > 13 ? .01 : 1.9; m.re = 0; c.mao = 0; m.dirige(dt); m.teto_ = undefined; if (d < 42 || k.ve && a.t > 2.5 && d < 110 || a.t > 40 || m.chegou) { a.f = 'para'; a.t = 0; m.chegou = 0; m.P = null; if (d < 42) { a.pausa = t + 20; this.solta(v); } } return 1;
  }
  get carona() { return this.j.motoristas?.carona; }
  // a tropa desce e vai andar atrás do carro
  tropa(v, cr) { const c = v.c, art = this.artilheiro(c), Q = cr.filter(q => q !== art && q.noCarro.i > 0); v.esc ||= []; if (Q[0]) this.G.fala(Q[0].cb, 'atrasdele'); Q.forEach((q, n) => { v.esc.push(q); this.carona.M.depois(.3 + n * .55, () => { if (q.noCarro?.car !== c || !q.cb?.pode) return; this.carona.M.sai({ c }, q, q.noCarro.i); const i = v.L.indexOf(q); if (i >= 0) v.L.splice(i, 1); q.vg = null; this.carona.volta(q); q.cb.esc = { v, n }; }); }); }
  solta(v) { for (const q of v.esc || []) if (q.cb) q.cb.esc = null; }
  // acabou a briga: chama de volta quem desceu, espera e segue
  recolhe(v, m, dt) { const c = v.c; this.solta(v); v.asl = null; const L = (v.esc || []).filter(q => this.carona.apto(q) && q.cb.modo == 'calmo' && dist(q.x, q.z, c.g[0], c.g[2]) < 90); v.esc = null; m.P = null; if (L.length) { this.carona.enche(L, c, v); v.modo = 'espera'; v.te = 0; } else if (v.modo == 'vai' && v.alvo && v.alvo != 'eu') this.carona.caminho(m, ...v.alvo) || (v.modo = 'passeio', this.carona.passeia(m)); else if (v.modo != 'para') this.carona.passeia(m); return 1; }
  // lugar de cada um atrás do carro: dois na quina, de onde dá para ver e atirar, o resto no meio
  vaga(cb) { const { v, n } = cb.esc, c = v.c, z = c.F.caixa[5], k = cb.alvo, V = [[-1.62, .75], [1.62, .75], [-.6, 1.1], [.6, 1.1], [-.9, 2.3], [.9, 2.3], [0, 3.4]][n % 7]; if (!k) return c.mundo(V[0], 0, z + V[1]); const l = c.local(k.x, c.g[1], k.z), a = Math.abs(Math.atan2(l[0], -l[2])); if (a < .95) return c.mundo(V[0], 0, z + V[1]); /* o inimigo está de lado: fica do outro lado do casco */ const s = l[0] > 0 ? -1 : 1; return c.mundo(s * (c.F.caixa[3] + .6 + (n % 2) * .5), 0, -2 + n * 1.1); }
  // passo de quem vai atrás do blindado
  escolta(cb, dt, k, d) {
    const e = cb.esc, s = cb.s, v = e?.v, c = v?.c; if (!e || !v || v.fim || !v.asl || c.fogo > .1 || c.quei > .2 || k.ve && d < 26 || cb.papel) { cb.esc = null; cb.ac = null; return; } const P = this.vaga(cb), D = dist(s.x, s.z, P[0], P[2]); cb.ag = 1; cb.baixo = 0; if (D > 9) { cb.mira = 0; cb.ag = 0; cb.baixo = 1; if (!cb.P && !cb.pediu) { cb.pediu = 1; this.G.pede(() => { cb.pediu = 0; if (cb.esc) cb.vai(P[0], P[2], {}, 4.6); }); } if (cb.P) { if (dist(cb.fim[0], cb.fim[1], P[0], P[2]) > 6) cb.P = null; else cb.segue(dt, 4.6); } return; } cb.P = null;
    const w = this.carona.desvio(c, s, (l => [l[0], l[2]])(c.local(P[0], c.g[1] + .4, P[2]))); if (w) { cb.mira = 0; cb.ag = 0; cb.chegaEm(w[0], w[2], 3.2, .3); return; } const anda = Math.abs(c.anda) > .3; cb.mira = 1; cb.aponta(k.x, k.y + 1.1, k.z); if (D > (anda ? .35 : .6)) { cb.ag = D > 2 ? 0 : 1; cb.chegaEm(P[0], P[2], 2.9, .2); } else cb.parado(); if (k.ve) cb.fogo(dt, k, 0);
  }
  // ---------- foguete ----------
  // um por grupo leva o tubo nas costas. Só pega nele quando o alvo é veículo, e guarda de novo
  rpgDe(s, n = 2) { s.tras = RPG; s.rp = n; }
  troca(s, cb) { const o = s.ax; s.ax = s.tras; s.tras = o; const g = cb.gr2; cb.gr2 = { bala: cb.bala, pentes: cb.pentes }; if (g) { cb.bala = g.bala; cb.pentes = g.pentes; } else { cb.bala = 1; cb.pentes = Math.max(0, s.rp - 1); } cb.rec = 0; cb.nr = 0; cb.tt = .9; cb.tm = 0; this.G.som('poe', s, .5); }
  usaRpg(cb) {
    const s = cb.s, k = cb.alvo; if (s.tras === undefined || s.queda || s.noCarro || !this.j.gente.arm?.[RPG]) return; const tem = s.ax == RPG, c = k && k.ok && !k.fora ? this.carroDe(k.e) : null, d = k ? dist(s.x, s.z, k.x, k.z) : 0, mun = tem ? cb.bala + cb.pentes : cb.gr2 ? cb.gr2.bala + cb.gr2.pentes : s.rp, quer = c && mun > 0 && d > 22 && d < 175 && (c.blinda > 1 || c.gente?.filter(g => g).length > 1 || !this.G.E.some(e => e.lado != s.lado && e.V.some(q => (q.noCarro?.car?.blinda || 0) > 1)) && acaso() < .3); if (quer && !tem) { cb.quisR = (cb.quisR || 0) + 1; if (cb.quisR > 1) { cb.quisR = 0; this.troca(s, cb); this.G.fala(cb, 'pegarpg'); } } else if (!quer) { cb.quisR = 0; if (tem && (mun <= 0 || !c && cb.t - (cb.tR ??= cb.t) > 5)) { cb.tR = undefined; this.troca(s, cb); if (cb.gr2.bala + cb.gr2.pentes <= 0) { s.tras = undefined; s.rp = 0; } } } if (c) cb.tR = undefined;
  }
  // ---------- poucos contra muitos ----------
  // em menor número e ainda sem ser visto: ninguém atira até eles chegarem perto. Vale para quem defende, e nasce da conta de cada grupo
  tocaia(e, V, n, d, T) {
    const t = this.G.t, visto = V.some(s => s.cb.sup > .22 || [...s.cb.K.values()].some(k => k.bateu)); if (e.toc) { let m = 1e9; for (const s of V) for (const k of s.cb.K.values()) if (k.ok && !k.fora && k.ve) m = Math.min(m, dist(s.x, s.z, k.x, k.z)); if (visto || m < e.toc || t - e.tToc > 75) { e.toc = 0; e.fToc = t + 90; if (!visto && m < 1e8) { this.G.fala(e.lider.cb, 'agora'); for (const s of V) { s.cb.tt = acaso() * .12; s.cb.tm = .5; if (s.cb.ac == 'escondido') s.cb.te = 0; } } } return; }
    if (visto || t < (e.fToc || 0) || e.ordem == 'segue' || V.length > 4 || n < V.length * 1.6 || d < 52 || !V.some(s => s.cb.cob && s.cb.cob.espia !== undefined || e.trin)) return; e.toc = 24 + 22 * V.reduce((a, s) => a + s.cb.nervo, 0) / V.length; e.tToc = t; this.G.fala(e.lider.cb, 'tocaia');
  }
  // ---------- trincheira ----------
  // lugar bom para ficar: a trincheira mais perto do líder, se de dentro dela dá para ver alguma coisa
  trincheira(e) { const l = e.lider, m = this.j.mapa; let M = null, mm = 260; for (const T of m.trincheiras) { if (T.vig && T.vig.length < Math.min(2, e.V.length) || T.cega) continue; for (let i = 0; i < T.p.length; i++) { const d = dist(l.x, l.z, ...T.p[i]); if (d < mm) { mm = d; M = { T, i }; } } } if (!M) return null; for (const o of this.G.E) if (o !== e && o.trin?.T === M.T && o.V.length) return null; e.trin = { ...M, ate: 0, dur: 70 + acaso() * 120 }; this.mede(M.T); const p = M.T.p[M.i]; return [p[0], p[1]]; }
  // procura ao longo dela onde dá para subir no degrau da parede e espiar por cima. Faz a conta uma vez, aos poucos
  mede(T) {
    if (T.vig || T.med) return; T.med = 1; const { mapa: m, col } = this.j, f = T.lado ? -1 : 1, C = [], V = []; for (let i = 0; i < T.p.length; i++) { C.push(T.p[i]); if (T.p[i + 1]) C.push([(T.p[i][0] + T.p[i + 1][0]) / 2, (T.p[i][1] + T.p[i + 1][1]) / 2]); }
    const um = () => { const c = C.shift(); if (!c) { T.vig = V; T.med = 0; if (!V.length) T.cega = 1; return; } const y = m.altura(...c); for (let o = .45; o < 1.35; o += .1) { const x = c[0] + f * o, h = m.altura(x, c[1]) - y; if (h < .52) continue; if (h > 1.05) break; const e = y + h + 1.5; let n = 0, sx = 0, sz = 0; for (let a = -1.2; a <= 1.21; a += .3) for (const d of [42, 95]) { const X = c[0] + f * Math.cos(a) * d, Z = c[1] + Math.sin(a) * d; if (col.ve(x, e, c[1], X, m.altura(X, Z) + 1.1, Z) > .1) { n++; sx += X - x; sz += Z - c[1]; } } if (n > 4) { V.push({ x: c[0], z: c[1], px: x, pz: c[1], a: Math.atan2(-sx, -sz), n }); break; } } this.G.pede(um); }; this.G.pede(um);
  }
  // o posto de cada um: perto do líder, com pelo menos uns passos entre um e outro
  posto(e, n) { const { T, i } = e.trin, c = T.p[i], U = e.trin.U ||= (() => { const L = [...T.vig].sort((a, b) => dist(a.x, a.z, ...c) - a.n * .5 - dist(b.x, b.z, ...c) + b.n * .5), R = []; for (const q of L) if (!R.some(o => dist(o.x, o.z, q.x, q.z) < 3.4)) R.push(q); return R; })(); return U[n % Math.max(1, U.length)]; }
  // sobe no degrau para olhar por cima ou desce para se esconder. Devolve 1 quando chegou
  sobe(cb, em, dt) { const P = cb.pst.p; return cb.chegaEm(em ? P.px : P.x, em ? P.pz : P.z, em ? 1.2 : 1.6, .13); }
  // na trincheira: cada um no seu canto, abaixado, sobe de vez em quando para olhar a frente. Devolve 1 se cuidou
  guarda(e, cb, dt) {
    const Q = e.trin, s = cb.s, t = this.G.t; if (!Q) return 0; if (!Q.T.vig) this.mede(Q.T); if (e.destR || e.ordem || Q.T.cega) { e.trin = null; e.ntr = t + 60; return 0; } if (!Q.ate) { const p = Q.T.p[Q.i], l = e.lider; if (dist(l.x, l.z, ...p) > 9 || !Q.T.vig) { if (s === l && !cb.P && !cb.pediu && (Q.perd = (Q.perd || 0) + dt) > 25) e.trin = null; return 0; } Q.ate = t + Q.dur; } if (e.obj && this.G.partida && e.obj.a.dono == e.lado && !e.obj.a.n[1 - e.lado] && e.est == 'calmo' && Q.ate - t > 45) Q.ate = t + 30 + acaso() * 15; if (t > Q.ate) { e.trin = null; e.ntr = t + 200; e.trilha.length = 0; e.pausa = 1; return 0; }
    const n = e.V.indexOf(s); if (cb.pst?.q !== Q || cb.pst.n != n) cb.pst = { q: Q, n, p: this.posto(e, n) }; const P = cb.pst.p, d = dist(s.x, s.z, P.x, P.z); if (d > 2) { cb.ag = d < 9 ? 1 : 0; if (d > 6) { if (!cb.P && !cb.pediu) { cb.pediu = 1; this.G.pede(() => { cb.pediu = 0; cb.vai(P.x, P.z, {}, 1.8); }); } if (cb.P) { cb.segue(dt, 1.8); return 1; } } cb.P = null; cb.chegaEm(P.x, P.z, 1.5, .5); return 1; }
    const w = Math.sin(t * .13 + s.sem * 40), ol = w > 0 || s === e.lider && w > -.7; cb.P = null; cb.ag = ol ? 0 : 1; if (this.sobe(cb, ol, dt)) { s.quer = 0; s.para = 1; s.rumo = P.a + (P.a2 ??= 0) + Math.sin(t * .23 + s.sem * 9) * .75; } return 1;
  }
  quadro(dt) {
    for (const c of this.j.vei?.L || []) if (c.torC > 0) c.torC = Math.max(0, c.torC - dt * 9); for (const r of this.j.balas?.R || []) if (r.dono && !r.viu_) for (const c of this.j.vei.L) if (c.blinda > 1 && c.dono?.bot && c !== r.dono.noCarro?.car && this.G.hostil(c.dono.bot.s, r.dono) && Math.hypot(r.p[0] - c.g[0], r.p[2] - c.g[2]) < 24) { r.viu_ = 1; c.medoR = this.G.t + 2; } if ((this.tq -= dt) > 0) return; this.tq = .6; for (const e of this.G.E) for (const s of e.L) { const q = s.cb; if (q?.pode && q.modo == 'guerra' && s.tras !== undefined) this.usaRpg(q); }
  }
}
const gau = () => acaso() + acaso() + acaso() - 1.5, chegaA = (a, b, k) => a + lim(b - a, -k, k);
