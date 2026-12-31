// O que quem joga sente ao levar tiro: um solavanco curto da cabeça para onde a bala empurrou, o corpo que encolhe ou o joelho que cede, a arma que sai da mira, o ouvido que tampa e o fôlego que volta. Tudo assenta em meio segundo, para não enjoar.
import { lim, acaso, chega } from './nucleo.js';
export class Soco {
  constructor(j) { this.j = j; this.a = [0, 0, 0, 0, 0, 0]; this.v = [0, 0, 0, 0, 0, 0]; this.enc = 0; this.t = 9; this.fo = 0; }
  // giros: 0 cima e baixo, 1 lado, 2 inclinado; lugar: 3 direita, 4 altura, 5 trás
  bate(parte, d, forca, pr, W) {
    const j = this.j, c = Math.cos(j.yaw), n = Math.sin(j.yaw), x = d[0] * c - d[2] * n, z = d[0] * n + d[2] * c, f = lim(forca, .35, 1.4) * (.85 + acaso() * .3), v = this.v, l = /E$/.test(parte) ? -1 : 1, k = this.menos ? .5 : 1; this.t = 0; this.parte = parte; this.placa = pr?.placa ? 1 : 0;
    if (parte == 'cabeca') { v[0] += (z > 0 ? 2.4 : -2.1) * f * k; v[1] += -x * 2.2 * f * k; v[2] += -x * 2.6 * f * k + (acaso() - .5) * .5; v[5] += z * .5 * f; v[3] += x * .5 * f; this.tampa = Math.max(this.tampa || 0, .55 * f); }
    else if (parte.startsWith('perna')) { v[4] -= 1.5 * f; v[2] += -l * .85 * f * k; v[0] -= .6 * f * k; v[3] += l * .35 * f; this.enc = Math.max(this.enc, .16); }
    else if (parte.startsWith('braco')) { v[1] += -l * z * 1.5 * f * k; v[2] += l * 1.1 * f * k; v[0] -= .6 * f * k; v[3] += x * .4 * f; }
    else { v[0] += (z * .5 - .75) * f * k; v[1] += -x * .6 * f * k + (acaso() - .5) * .5; v[2] += -x * .9 * f * k + (acaso() - .5) * .35; v[3] += x * .8 * f; v[4] -= .55 * f; v[5] += z * .95 * f; this.enc = Math.max(this.enc, parte == 'barriga' ? .15 : .09); }
    if (this.placa) { this.fo = 2.6; } else if (/peito|barriga/.test(parte)) this.fo = Math.max(this.fo, 1.8);
    /* a arma sai do lugar e demora um instante para voltar à mira */ const a = j.arma; if (a?.lag) { const g = (parte == 'bracoD' ? 1.6 : parte == 'bracoE' ? 1.25 : 1) * f; a.lag[0] = lim(a.lag[0] - (parte.startsWith('braco') ? l * z : x) * .10 * g, -.16, .16); a.lag[1] = lim(a.lag[1] + (.07 + acaso() * .04) * g, -.16, .16); }
    j.mo.efe.tremor = Math.max(j.mo.efe.tremor || 0, .22 * f); if (parte == 'cabeca') j.mo.efe.tonto = Math.max(j.mo.efe.tonto || 0, .4 * f);
  }
  quadro(dt, cam) {
    const a = this.a, v = this.v; this.t += dt; const n = Math.max(1, Math.ceil(dt / .012)), h = dt / n; for (let i = 0; i < n; i++) for (let k = 0; k < 6; k++) { const w = k < 3 ? 15 : 12, z = k < 3 ? .52 : .6; v[k] += (-a[k] * w * w - 2 * z * w * v[k]) * h; a[k] += v[k] * h; }
    /* encolhido: baixa uns centímetros e volta devagar. O fôlego sobe e desce o peito */ this.enc = this.t > .5 ? chega(this.enc, 0, 1.6, dt) : this.enc; this.e_ = chega(this.e_ || 0, this.enc, 9, dt); this.fo = Math.max(0, this.fo - dt); const r = lim(this.fo) * lim(this.t / .4), ar = Math.sin(this.t * 7.4) * .006 * r; if (this.tampa > 0) { this.tampa = Math.max(0, this.tampa - dt * .28); this.j.mo.efe.tonto = Math.max(this.j.mo.efe.tonto || 0, this.tampa * .5); }
    if (Math.abs(a[0]) + Math.abs(a[1]) + Math.abs(a[2]) + Math.abs(a[3]) + Math.abs(a[4]) + Math.abs(a[5]) + this.e_ + r < .0004) return;
    const y = cam.rotation.y, c = Math.cos(y), s = Math.sin(y), X = lim(a[3], -.09, .09), Z = lim(a[5], -.10, .10); cam.position.x += X * c + Z * s; cam.position.z += -X * s + Z * c; cam.position.y += lim(a[4], -.16, .05) - this.e_ + ar; cam.rotation.x += lim(a[0], -.11, .11) - this.e_ * .35 + ar * .5; cam.rotation.y += lim(a[1], -.10, .10); cam.rotation.z += lim(a[2], -.10, .10);
  }
}
