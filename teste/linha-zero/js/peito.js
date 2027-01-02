// Câmera no peito: o jogo visto como gravação de câmera presa no colete. Lente bem aberta, imagem de vídeo, corpo que balança e a arma chegando ao alvo antes da câmera.
// A mira de verdade não muda: a bala vai para onde a arma aponta. Só o que se vê é que atrasa e treme.
import { T } from './motor.js'; import { lim, chega, angulo, acaso } from './nucleo.js';
const n2 = v => String(v).padStart(2, '0');
export class Peito {
  constructor(j) { this.j = j; this.on = 0; this.k = 0; this.y = this.p = this.r = 0; this.vy = this.vp = 0; this.t = 0; this.fo = 0; this.so = 0; this.q = new T.Quaternion(); this.e = new T.Euler(); this.id = n2(1 + (acaso() * 40 | 0)); }
  liga(v) { this.on = v ? 1 : 0; this.oy = undefined; if (this.el) this.el.hidden = !v; }
  // levou tiro: a câmera vai para o lado contrário de onde veio. a = ângulo da origem em relação à vista
  soco(a, f = 1) { this.sy = (this.sy || 0) - Math.sin(a) * .10 * f; this.sr = (this.sr || 0) + Math.sin(a) * .09 * f; this.sp = (this.sp || 0) + Math.cos(a) * .05 * f; this.so = 1; }
  // chamado depois do jogo andar e antes de desenhar
  quadro(dt) {
    const j = this.j, mo = j.mo, lun = j.arma?.lu > .5 || j.voa; this.k = chega(this.k, this.on && !lun ? 1 : 0, 9, dt || .016); if (this.k < .004) { this.k = 0; mo.efe.corpo = 0; mo.solto = null; return this.tela(); } mo.efe.corpo = this.k; if (!(dt > 0)) return;
    this.t += dt; const car = j.dir?.car, m = lim(j.arma?.mira || 0), v = car ? 0 : lim((j.maos?.v || 0) / 5.6, 0, 1.1), M = j.maos?.s?.M, F = (M?.fase || 0) * 6.2832, d = 1 / Math.max(dt, .008); if (this.oy === undefined) { this.oy = j.yaw; this.op = j.pit; }
    /* a câmera segue o peito, que gira depois dos braços */ const gy = angulo(j.yaw - this.oy) * d, gp = (j.pit - this.op) * d; this.oy = j.yaw; this.op = j.pit; const s = 1 - m * .55; this.y = chega(this.y, lim(-gy * .045, -.075, .075) * s, 7, dt); this.p = chega(this.p, lim(-gp * .04, -.05, .05) * s, 7, dt); this.r = chega(this.r, lim(gy * .012, -.045, .045), 6, dt);
    /* passada, respiração, tranco do tiro e do estouro */ const at = j.guerra ? j.guerra.t - (j.maos?.s?.tiroT ?? -9) : 9; if (at < .05 && this.so < .5) this.so = 1; this.so *= Math.exp(-dt * 16); for (const k of ['sy', 'sr', 'sp']) this[k] = (this[k] || 0) * Math.exp(-dt * 6.5); const tr = this.so * .010 + (mo.efe.tonto || 0) * .02 + (mo.efe.sup || 0) * .004, a = v * (car ? 0 : 1), t = this.t;
    const R = i => Math.sin(t * (31 + i * 7.3) + i * 2.1) * .6 + Math.sin(t * (53 - i * 5.1) + i) * .4; this.e.set(this.sp + this.p + Math.cos(F * 2) * .013 * a + Math.sin(t * 1.5) * .0022 + R(0) * tr, this.sy + this.y + Math.sin(F) * .016 * a + Math.sin(t * .83) * .0018 + R(1) * tr, this.sr + this.r + Math.sin(F + .6) * .017 * a + (car ? R(2) * .002 : 0) + R(3) * tr * 1.4, 'YXZ'); this.q.setFromEuler(this.e); if (this.k < .99) this.q.slerp(this._i ||= new T.Quaternion(), 1 - this.k); mo.solto = this.q; this.tela();
  }
  tela() {
    const D = globalThis.document; if (!D?.body?.append) return; if (!this.el) { if (!this.on) return; const e = this.el = D.createElement('div'); e.id = 'peito'; e.setAttribute('aria-hidden', 'true'); this.a = D.createElement('b'); this.b = D.createElement('span'); this.a.textContent = 'GRAVANDO'; e.append(this.a, this.b); D.body.append(e); } const v = !this.on || this.k < .5; if (this.el.hidden !== v) this.el.hidden = v; const h = Date.now() / 1000 | 0; if (h !== this.h) { this.h = h; const q = new Date(); this.b.textContent = `CÂMERA ${this.id}  ${n2(q.getDate())}/${n2(q.getMonth() + 1)}/${q.getFullYear()}  ${n2(q.getHours())}:${n2(q.getMinutes())}:${n2(q.getSeconds())}`; }
  }
}
