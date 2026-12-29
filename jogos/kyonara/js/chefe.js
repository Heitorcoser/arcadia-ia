/* A Borracha. Três voltas: ela ataca, cai um lápis, ele risca a ponte por cima do buraco e faz cócegas nela. */
import { lim, mix } from './nucleo.js'; import { som } from './som.js'; import { risco, com, sorte, mao, solto } from './caneta.js'; import { Caminhada } from './anda.js'; import { TIPO } from './coisas.js'; import { borracha } from './coisas2.js'; import { escreve } from './traco.js';
export class Chefe extends Caminhada {
  constructor(f, o) { super(f, o); this.volta_ = 0; this.sem = o.sem || 7; this.n = 0; this.prox = 1300; this.modo = 'ataca'; this.falta = 6; this.riso = 0; this.humor = 0; this.fimX = 9e9; this.bx = null; this.total = 0; this.check = 0; }
  poe(k, x) { const T = TIPO[k]; this.L.push({ k, x, x0: x, y: T.y || 0, T, g: 0 }); }
  estrelas(x, y, n = 3) { for (let i = 0; i < n; i++) { this.E.push({ x: x + (i - (n - 1) / 2) * 88, y: y + Math.abs(i - (n - 1) / 2) * 40 }); this.total++; } }
  /* decide o próximo pedaço de caminho, sempre bem na frente dele */
  passo(dt) {
    super.passo(dt); if (this.simples) return; const v = this.volta_; this.humor += ((this.modo === 'ri' ? .6 + this.riso * .4 : this.modo === 'fim' ? 1 : v * .14) - this.humor) * dt * 5;
    if (this.modo === 'ataca' && this.x + 1900 > this.prox) { const s = sorte(this.n, this.sem), x = this.prox; this.n++; if (this.falta-- > 0) { const a = s < -.3 ? 'mao' : s < .35 ? 'farelo' : 'buraco'; if (a === 'buraco') { const w = 230 + v * 26; this.B.push({ x, w }); this.estrelas(x + w / 2, -330); this.prox = x + w + 640 - v * 40; } else { this.poe(a, x); if (a === 'farelo') this.estrelas(x, -330); this.prox = x + 760 - v * 50; } } else { this.poe('lapis', x); const w = 780 + v * 160; this.B.push({ x: x + 520, w, ponte: 1 }); this.pon = x + 520; this.dicaEm = x - 100; this.fimPonte = x + 520 + w; this.modo = 'ponte'; if (v === 0) som.ensaia('risco'); } }
    if (this.modo === 'ponte') { if (this.x > this.dicaEm && !this.avisou) { this.avisou = 1; this.dica = { q: 'ponte', ok: '_', t: this.t }; som.diz('risco', { manda: false }); } if (this.x > this.fimPonte + 260 && this.estado === 'anda') { this.dica = null; this.avisou = 0; this.modo = 'ri'; this.riso = 0; this.tRi = 0; this.muda('parado'); som.diz('ri', { manda: false }); } }
    if (this.modo === 'ri') { this.tRi += dt; this.riso = Math.max(0, this.riso - dt * (.05 + v * .02)); if (this.riso > .985) { this.volta_++; som.toca('palmas', { vol: .5 }); if (this.volta_ >= 3) { this.modo = 'fim'; this.chegou = this.t; som.diz('riu'); this.o.aoChegar?.(); } else this.continua(5 + this.volta_ * 1); } else if (this.tRi > 8) this.continua(3); }
  }
  get parte() { return lim((this.volta_ + (this.modo === 'ri' ? .5 + this.riso * .5 : this.modo === 'ponte' ? .4 : .2 * (1 - this.falta / 8))) / 3); }
  continua(n) { this.modo = 'ataca'; this.falta = n; this.prox = this.x + 1500; this.risos = Math.min(this.max, this.risos + 1); this.check = this.x; this.muda('anda'); this.baixo = this.seg = false; }
  aperta(q) { if (this.modo === 'ri') { this.coca(.075 - this.volta_ * .008); this.o.aoCoca?.(); return; } super.aperta(q); }
  coca(k) { if (this.modo !== 'ri') return; this.riso = lim(this.riso + k); this.cocou = this.t; som.toca('risco', { vol: .4, tom: 1 + this.riso * .6 }); }
  volta() { this.L.length = 0; this.B.length = 0; super.volta(); this.modo = 'ataca'; this.falta = 4; this.prox = this.x + 1300; this.avisou = 0; this.dica = null; }
  desenha(m) {
    super.desenha(m); const t = this.t, ri = this.modo === 'ri', perto = m.xK + 330, longe = m.W - (m.W < 1500 ? 230 : 290), X = ri || this.modo === 'fim' ? perto : longe; this.bx = this.bx == null ? m.W + 400 : mix(this.bx, X, .07); const by = m.chao - (ri || this.modo === 'fim' ? 190 : m.W < 1500 ? 560 : 420) + Math.sin(t * 2.2) * 16; this.by = this.by == null ? by : mix(this.by, by, .09); const tr = this.cocou != null ? Math.exp(-(t - this.cocou) * 9) : 0;
    solto(() => borracha(this.bx + Math.sin(t * 60) * tr * 12, this.by, t, this.humor, { e: ri || this.modo === 'fim' ? 1.15 : m.W < 1500 ? .8 : .82, g: this.modo === 'fim' ? Math.sin(t * 5) * .16 : 0 }));
    if (ri) { const y = m.chao - 560, a = this.bx - 170; risco([a, y, a + 340, y], 930, { w: 1.2 }); if (this.riso > .02) risco([a, y, a + 340 * this.riso, y], 931, { w: 6 }); for (let i = 0; i < 3; i++) { const u = (t * 1.6 + i / 3) % 1; if (this.riso * 3 > i) escreve('HA', this.bx + 170 + i * 46 + u * 30, this.by - 130 - u * 120 - i * 26, (15 + i * 4) * mao.u, { s: 932 + i }); } }
  }
}
