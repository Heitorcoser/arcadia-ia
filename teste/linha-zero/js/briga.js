// Guerra de carro: quem foge costura a rua, muda de rua e não para com o outro colado; quem persegue dá meia-volta com freio de mão, vai atrás por onde o outro sumiu e bate de lado na traseira. Pneu que estoura correndo puxa o carro.
import { lim, acaso, angulo, dist } from './nucleo.js';
const un = (x, z) => { const l = Math.hypot(x, z) || 1; return [x / l, z / l]; };
export class Briga {
  constructor(K) { this.K = K; this.j = K.j; this.t = 0; this.con = { fuga: 0, volta: 0, some: 0, pit: 0, estouro: 0, embosca: 0 }; }
  get G() { return this.j.guerra; }
  // o carro inimigo mais perto que alguém daqui de dentro conhece e que está andando ou com gente armada
  atras(v, R = 170) {
    const c = v.c, G = this.G; let M = null, m = R; for (const s of c.gente || []) { if (!s || s === 'eu' || !s.cb?.pode) continue; for (const k of s.cb.K.values()) { if (!k.ok || k.fora || k.isca || s.cb.t - k.t > 9) continue; const C = G.tatica.carroDe(k.e); if (!C || C === c || C.queimado) continue; const d = dist(c.g[0], c.g[2], k.x, k.z); if (d < m) { m = d; const f = c.frente, [x, z] = un(k.x - c.g[0], k.z - c.g[2]); M = { k, C, d, tras: -(f[0] * x + f[2] * z), S: Math.hypot(k.vx || 0, k.vz || 0), chega: -((k.vx || 0) * x + (k.vz || 0) * z), id: s.cb.t - k.t }; } } } return M;
  }
  // chamado a cada quadro para quem dirige sem estar caçando
  foge(m, dt) {
    const v = m.vg, c = m.c, F = v.fg; m.gin = m.gin || 0; if ((v.tfg = (v.tfg ?? acaso() * .3) - dt) < 0) { v.tfg = .3; const p = c.blinda > 1 ? null : this.atras(v); if (p && (p.chega > 1.5 || p.S > 4 && p.d < 70 || F && p.d < 150)) { if (!F) { v.fg = { t: 0, tr: 5 + acaso() * 3, tg: 0, g: 0 }; this.con.fuga++; this.K.fala(m.s, 'nacola'); } v.fg.p = p; v.fg.u = 0; } else if (F && (F.u += .3) > 7) { v.fg = null; this.K.fala(m.s, 'salvos'); } }
    const f = v.fg; if (!f) { m.gin += (0 - m.gin) * Math.min(1, dt * 1.5); return; } f.t += dt; m.pressa = Math.max(m.pressa, 4); v.corre = 1; const p = f.p, vel = Math.abs(c.anda);
    // costura: puxa para um lado e para o outro, sem ritmo certo, mais forte com eles perto. No quebrado só segura a linha
    if ((f.tg -= dt) < 0) { const ruim = c.R.some(r => r.quebra) || c.R.filter(r => r.fura).length > 1; f.tg = .7 + acaso() * 1.3; f.g = ruim || vel < 7 || p.d > 95 || p.tras < .2 ? 0 : (f.g > 0 ? -1 : 1) * (.9 + acaso() * 1.7) * lim(1.3 - p.d / 110, .3, 1) * (acaso() < .16 ? 0 : 1); } m.gin += (f.g - m.gin) * Math.min(1, dt * 2.2);
    // muda de rua: não deixa o outro adivinhar para onde vai
    if ((f.tr -= dt) < 0 && p.d < 120 && v.por != 'ordem' && !(v.segue || v.modo == 'segue') && !(m.re > 0) && vel > 4) { f.tr = 11 + acaso() * 9; const g = ['P', 'S', 'V', 'i', 'chegou', 're', 'reV'].map(q => [q, m[q]]); if (this.K.caca.some(v, m, { x: p.k.x, z: p.k.z }, 1)) { this.con.some++; v.alvo = null; v.modo = 'vai'; v.fug2 = 1; } else for (const [q, x] of g) m[q] = x; }
  }
  // chegou, ou quer parar, com o outro carro colado: continua. Às vezes o grupo prefere descer e esperar por eles atrás do carro
  segura(m, por) {
    const v = m?.vg, c = m?.c, s = m?.s; if (!v || !s?.cb?.pode || por != 'chegou' && por != 'tiro' || v.por == 'ordem' || v.por == 'junto' || v.eu || c.blinda > 1 || !this.K.fuga.roda(c) || c.R.filter(r => r.fura).length > 2 || (v.nsg || 0) > 5) return 0; const p = this.atras(v, 150); if (!p || por == 'chegou' && p.S < 3 && p.chega < 1) return 0; if (v.caca && por == 'tiro') return 0;
    if (this.G.t - (v.tsg ?? -99) < 4 && m.P) return 1; const g = v.L.filter(q => q.noCarro?.car === c && q.cb?.pode), cor = g.reduce((a, q) => a + q.cb.cor, 0) / (g.length || 1); if (v.nsg && g.length > 2 && p.d > 45 && acaso() < cor * .45) { this.con.embosca++; v.fg = null; return 0; }
    v.tsg = this.G.t; v.nsg = (v.nsg || 0) + 1; m.pressa = Math.max(m.pressa || 0, 6); return this.K.fuga.vai(m, p.k);
  }
  // ---------- quem persegue ----------
  // o outro passou por mim ou está atrás: freia, vira tudo e puxa o freio de mão. Devolve 1 enquanto cuida do carro
  volta(m, k, dt) {
    const c = m.c, a = m.vg.caca, u = a.uv; if (!u) return 0; u.t += dt; const [x, z] = un(k.x + (k.vx || 0) * .8 - c.g[0], k.z + (k.vz || 0) * .8 - c.g[2]), f = c.frente, al = f[0] * x + f[2] * z, v = c.anda; if (al > .45 || u.t > 5.5 || c.capotou || u.t > 1.5 && Math.abs(v) < .4 && (u.pr = (u.pr || 0) + dt) > .8) { a.uv = null; a.tuv = this.G.t + (al > .45 ? 9 : 12); c.mao = 0; m.st *= .4; m.P = null; a.tpe = 0; return 0; }
    c.marcha = 1; if (v > u.v) { c.acel = 0; c.freio = 1; c.mao = 0; m.vol(u.l * .25, 3, dt); } else { c.freio = 0; c.acel = v < 5.5 ? 1 : .55; c.mao = v > 5 && u.t < 2.6 ? 1 : 0; m.vol(u.l, 5, dt); } m.cabeca(-u.l * .7, 0, dt); return 1;
  }
  vira(m, k) {
    const c = m.c, a = m.vg.caca, K = this.K; if (a.uv || this.G.t < (a.tuv || 0) || c.blinda > 1 || c.M > 3000 || c.d > 260) return 0; const f = c.frente, x = k.x - c.g[0], z = k.z - c.g[2], la = x * -f[2] + z * f[0], w = c.F.caixa[3] + .4, cabe = l => { for (const [d, s] of [[4, 1.5], [7, 4], [8, 8], [5, 10.5], [0, 11]]) { if (!K.caca.passa(c.g[0] + f[0] * d + -f[2] * l * s, c.g[2] + f[2] * d + f[0] * l * s, w)) return 0; } return 1; };
    for (const l of la > 0 ? [1, -1] : [-1, 1]) if (cabe(l)) { a.uv = { t: 0, l, v: 9.5 }; this.con.volta++; return 1; } a.tuv = this.G.t + 2; return 0;
  }
  // o rádio avisou de carro deles rodando por aí: o lugar vem com erro. Quem joga não é procurado o tempo todo
  noRadio(v) {
    const c = v.c, G = this.G, lado = v.m.s.lado, t = G.t; if (c.t == 'onibus' || c.t == 'caminhao' || acaso() < .4) return null; let M = null, m = 1300; for (const C of this.j.vei.L) { if (C === c || C.queimado || Math.abs(C.anda) < 3 && !C.lon) continue; const g = (C.gente || []).find(s => s && (s === 'eu' ? !this.j.cuidar?.sd?.morto : s.cb?.pode)); if (!g) continue; const eu = g === 'eu'; if ((eu ? this.j.lado | 0 : g.lado) == lado || eu && t < (this.teu || 0) || C.blinda > 1 && !(c.blinda > 1)) continue; const d = dist(C.g[0], C.g[2], c.g[0], c.g[2]) * (.7 + acaso() * .6); if (d < m) { m = d; M = [C, eu]; } } if (!M) return null; if (M[1]) this.teu = t + 80 + acaso() * 60;
    const C = M[0], q = C.g, f = C.frente, a = Math.abs(C.anda) * 9; this.con.radio = (this.con.radio || 0) + 1; const x = q[0] + f[0] * a + (acaso() - .5) * 120, z = q[2] + f[2] * a + (acaso() - .5) * 120, B = this.K.M.vias.perto(x, z, 150); if (!B) return null; const p = this.K.M.vias.E[B[0]].p[B[1]]; return [p[0], p[1]];
  }
  // sumiu na curva: vai até onde viu por último e segue no rumo dele. Devolve 1 enquanto procura
  rastro(v, m, dt) {
    const a = v.caca, r = a.ras; if (!r) return 0; r.t += dt; if (r.t > 21) { a.ras = null; return 0; } m.pressa = Math.max(m.pressa, 4); if ((r.tp -= dt) < 0 || !m.P || m.chegou) { r.tp = 3.2; m.chegou = 0; const s = Math.min(r.t + 3, 14), V = this.K.M.vias; let x = r.x + r.vx * s, z = r.z + r.vz * s; const B = V.perto(x, z, 60); if (B) [x, z] = V.E[B[0]].p[B[1]]; if (dist(x, z, v.c.g[0], v.c.g[2]) < 20 || !this.K.caminho(m, x, z)) { if (++r.n > 2) { a.ras = null; return 0; } } } this.K.conduz(m, dt); return 1;
  }
  // ---------- pneu que estoura correndo ----------
  estoura(c, i) { const v = Math.abs(c.anda), r = c.R[i]; if (!r || v < 6 || c.blinda || c.dono_) return; /* o carro que outra pessoa dirige pela rede: quem sente é o jogo dela */ this.con.estouro++; const l = Math.sign(r.r[0]) || 1, f = c.frente, k = c.M * lim(v / 24, .2, 1) * (r.dir ? .85 : 1.15) * (.7 + acaso() * .5), s = r.dir ? l : -l; /* na frente puxa para o lado do pneu; atrás a traseira sai */ c.impulso(c.mundo(r.r[0], .1, r.r[2]), [-f[2] * s * k, 0, f[0] * s * k]); const m = c.dono?.bot; if (m && !m.fora) { m.st = lim(m.st - s * (.25 + acaso() * .45), -1, 1); m.susto_ = .5; m.gin = 0; if (m.vg?.fg) m.vg.fg.g = 0; } }
}
