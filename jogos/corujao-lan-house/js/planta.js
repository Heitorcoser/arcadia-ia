/* A planta da loja: que quadrados cada coisa ocupa, onde se senta e por onde se anda. Sem desenho nenhum aqui. */
import { MOVEIS } from './dados.js';
export const PC = { w: 1, d: 2 };
export const medida = o => { const m = o.t === 'pc' ? PC : MOVEIS[o.t]; const w = m.w || 1, d = m.d || 1; return o.r % 2 ? [d, w] : [w, d]; };
export const celas = o => { const [w, d] = medida(o), r = []; for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) r.push([o.x + i, o.z + j]); return r; };
export const centro = o => { const [w, d] = medida(o); return [o.x + w / 2, o.z + d / 2]; };
export const ANG = [0, Math.PI / 2, Math.PI, -Math.PI / 2], DIR = [[0, 1], [1, 0], [0, -1], [-1, 0]];
/* ponto local (x para o lado, z para a frente) no mundo */
export const local = (o, x, z) => { const [cx, cz] = centro(o), a = ANG[o.r], s = Math.sin(a), c = Math.cos(a); return [cx + x * c + z * s, cz - x * s + z * c]; };
export const cadeira = o => { const [fx, fz] = DIR[o.r]; const c = celas(o); return c.reduce((a, b) => (b[0] * fx + b[1] * fz > a[0] * fx + a[1] * fz ? b : a)); };
/* quadrado na frente da peça, de onde a pessoa usa */
export const frente = o => { const [x, z] = local(o, 0, medida({ ...o, r: 0 })[1] / 2 + .5); return [Math.floor(x), Math.floor(z)]; };
export const atras = o => { const [x, z] = local(o, -.4, -1); return [Math.floor(x), Math.floor(z)]; };
export const PORTA_L = 2; // a porta tem dois quadrados
export class Planta {
  constructor(W, D, porta) { this.W = W; this.D = D; this.porta = porta; this.g = new Int32Array(W * D); this.objs = []; }
  dentro(x, z) { return x >= 0 && z >= 0 && x < this.W && z < this.D; }
  monta(objs) { this.objs = objs; this.g.fill(0); for (const o of objs) { if (o.lado != null) continue; const ch = o.t === 'pc' ? cadeira(o) : null; for (const [x, z] of celas(o)) if (this.dentro(x, z)) this.g[z * this.W + x] = ch && ch[0] === x && ch[1] === z ? -o.id : o.id; } return this; }
  em(x, z) { return this.dentro(x, z) ? this.g[z * this.W + x] : null; }
  livre(x, z) { return this.dentro(x, z) && this.g[z * this.W + x] === 0; }
  /* cadeira (número negativo) só vale como destino */
  busca(sx, sz, alvo, op = {}) { const { W, D, g } = this; const N = W * D, ant = new Int32Array(N).fill(-2), fila = [sz * W + sx]; ant[fila[0]] = -1; const ok = typeof alvo === 'function' ? alvo : (x, z) => x === alvo[0] && z === alvo[1]; for (let k = 0; k < fila.length; k++) { const i = fila[k], x = i % W, z = i / W | 0; if (ok(x, z) ) { const cam = []; for (let j = i; j !== -1; j = ant[j]) cam.push([j % W, j / W | 0]); return cam.reverse(); } if (k > 0 && g[i] < 0) continue; for (const [dx, dz] of DIR) { const a = x + dx, b = z + dz; if (a < 0 || b < 0 || a >= W || b >= D) continue; const j = b * W + a; if (ant[j] !== -2) continue; if (g[j] > 0) continue; if (g[j] < 0 && !ok(a, b) && !op.cadeiras) continue; ant[j] = i; fila.push(j); } } return null; }
  /* cabe aqui? devolve o motivo quando não cabe */
  cabe(o, ignora) {
    if (o.lado != null) { const n = o.lado % 3 === 0 ? this.W : this.D; if (o.p < 0 || o.p >= n) return 'Fora da parede'; if (o.lado === 3 && o.p >= this.porta && o.p < this.porta + PORTA_L && (MOVEIS[o.t].alt || 0) < 2.3) return 'Aqui é a porta'; for (const q of this.objs) if (q.id !== ignora && q.lado === o.lado && q.p === o.p && Math.abs((MOVEIS[q.t].alt || 0) - (MOVEIS[o.t].alt || 0)) < .55) return 'Já tem uma coisa aqui'; return null; }
    const cs = celas(o); for (const [x, z] of cs) { if (!this.dentro(x, z)) return 'Fora da loja'; const v = this.g[z * this.W + x]; if (v !== 0 && Math.abs(v) !== ignora) return 'Lugar ocupado'; if (z >= this.D - 1 && x >= this.porta && x < this.porta + PORTA_L) return 'Não tranque a porta'; }
    const t = new Planta(this.W, this.D, this.porta).monta(this.objs.filter(q => q.id !== ignora).concat([{ ...o, id: o.id || 999999 }])); const px = this.porta, pz = this.D - 1; const ido = new Uint8Array(this.W * this.D), f = [pz * this.W + px]; ido[f[0]] = 1; for (let k = 0; k < f.length; k++) { const i = f[k], x = i % this.W, z = i / this.W | 0; if (t.g[i] < 0) continue; for (const [dx, dz] of DIR) { const a = x + dx, b = z + dz; if (!this.dentro(a, b)) continue; const j = b * this.W + a; if (ido[j] || t.g[j] > 0) continue; ido[j] = 1; f.push(j); } }
    for (const q of t.objs) { if (q.lado != null) continue; const m = q.t === 'pc' ? null : MOVEIS[q.t]; if (!m) { const [x, z] = cadeira(q); if (!ido[z * this.W + x]) return 'Ninguém chegaria nesse PC'; } else if (m.vende || m.servico || m.uso) { const [x, z] = frente(q); if (!this.dentro(x, z) || !ido[z * this.W + x]) return 'Ninguém chegaria em ' + m.nome.toLowerCase(); } else if (q.t === 'balcao') { const [x, z] = frente(q), [a, b] = atras(q); if (!this.dentro(x, z) || !ido[z * this.W + x]) return 'A fila não chega no balcão'; if (!this.dentro(a, b) || !ido[b * this.W + a]) return 'Deixe lugar atrás do balcão'; } }
    return null;
  }
}
