// De onde veio o tiro: uma seta 2D na tela, em volta do centro, que aponta só a direção e gira com a câmera. Na câmera do peito não há seta: a imagem leva um tranco e a borda da lente escurece (e suja de sangue, onde a sala mostra sangue) do lado do tiro.
import { lim, angulo } from './nucleo.js';
const MAX = 5, NS = 'http://www.w3.org/2000/svg', JUNTA = .42, ALTO = .85;
export class Seta {
  constructor(j) { this.j = j; this.on = 1; this.L = []; this.P = []; }
  faz() {
    const D = globalThis.document; if (this.svg || !D?.createElementNS) return; const v = this.svg = D.createElementNS(NS, 'svg'), arco = (r0, r1, a) => { const p = (r, t) => `${(Math.sin(t) * r).toFixed(1)} ${(-Math.cos(t) * r).toFixed(1)}`; return `M${p(r0, -a)}A${r0} ${r0} 0 0 1 ${p(r0, a)}L${p(r1, a * .97)}A${r1} ${r1} 0 0 0 ${p(r1, -a * .97)}Z`; };
    v.id = 'setas'; v.setAttribute('viewBox', '-200 -200 400 400'); v.setAttribute('aria-hidden', 'true'); for (let i = 0; i < MAX; i++) { const g = D.createElementNS(NS, 'g'), n = (d, c) => { const p = D.createElementNS(NS, 'path'); p.setAttribute('d', d); if (c) p.setAttribute('class', c); g.append(p); return p; }; n(arco(150, 156, .36)); n('M0 -204L14 -159Q0 -166 -14 -159Z'); g.cima = n('M0 -226L13 -204L8 -201L0 -214L-8 -201L-13 -204Z', 'c'); g.style.display = 'none'; v.append(g); this.P.push(g); } D.body?.append(v);
  }
  // d: rumo de quem levou até a origem, no mundo. f: 1 acertou, .3 passou rente
  veio(X, Y, Z, f = 1) {
    const j = this.j, h = Math.hypot(X, Z); if (j.voa || j.cuidar?.sd?.morto || !(h + Math.abs(Y) > 1e-4)) return; const a = h > 1e-3 ? Math.atan2(-X, -Z) : j.yaw, e = Math.atan2(Y, h); let q = this.L.find(q => Math.abs(angulo(q.a - a)) < JUNTA); if (f < .5 && (q && q.f >= .5 && q.t < 1.2 || !q && this.L.length >= MAX)) return;
    if (q) { q.a = angulo(q.a + angulo(a - q.a) * (f >= q.f ? 1 : .3)); q.f = Math.max(f, q.f * lim(1.5 - q.t)); q.t = 0; q.e = e; } else { if (this.L.length >= MAX) this.L.sort((p, r) => p.f / (1 + p.t) - r.f / (1 + r.t)).shift(); q = { a, f, t: 0, e }; this.L.push(q); } if (f >= .5 && j.peito?.on) j.peito.soco?.(angulo(a - j.yaw), f);
  }
  quadro(dt) {
    const j = this.j, e = j.mo.efe, cam = (j.peito?.k || 0) > .5; for (const q of this.L) q.t += dt; this.L = this.L.filter(q => q.t < (q.f < .5 ? .8 : 2.2)); const fa = q => q.f * lim((q.f < .5 ? .8 - q.t : 2.2 - q.t) / (q.f < .5 ? .6 : 1.1)) * lim(q.t * 14 + .3); let M = null; e.ladoK = 0; if (cam && this.on) { for (const q of this.L) if (!M || fa(q) > fa(M)) M = q; if (M) { e.lado = -angulo(M.a - j.yaw); e.ladoK = lim(fa(M)); e.ladoS = j.gore | 0; } }
    const ver = this.on && !cam && !j.drone?.no && !j.caido && this.L.length; if (ver) this.faz(); if (!this.svg) return; if (!ver) { if (this.vis) { this.vis = 0; this.svg.style.display = 'none'; } return; } if (!this.vis) { this.vis = 1; this.svg.style.display = ''; }
    for (let i = 0; i < MAX; i++) { const q = this.L[i], g = this.P[i]; if (!q) { if (g.v) { g.v = 0; g.style.display = 'none'; } continue; } if (!g.v) { g.v = 1; g.style.display = ''; } g.setAttribute('transform', `rotate(${(-angulo(q.a - j.yaw) * 57.2958).toFixed(1)}) scale(${(1 + .10 * Math.max(0, 1 - q.t * 7)).toFixed(3)})`); g.style.opacity = (fa(q) * .92).toFixed(2); const c = Math.abs(q.e) > ALTO; if (g.c !== c) { g.c = c; g.cima.style.display = c ? '' : 'none'; } }
  }
  zera() { this.L.length = 0; }
}
