// O dia passa e o tempo muda sozinho durante a partida: amanhece, fecha, garoa, chove, abre. Quem começa a partida pode escolher a hora e o céu.
// Quem abriu a sala manda; para os amigos a hora anda igual e de vez em quando chega o acerto.
import { acaso, lim } from './nucleo.js';
export const HORAS = [['Sorteada', 0], ['Amanhecer', 6.35], ['Manhã', 9], ['Meio-dia', 12.4], ['Fim da tarde', 16.6], ['Noite', 21.6]], CEUS = [['Muda sozinho', -1], ['Firme', 0], ['Nublado', 3], ['Neblina', 4], ['Chuva', 1], ['Tempestade', 2]];
// de cada tempo, para onde ele pode ir e com que peso
const VAI = { 0: [[0, 5], [3, 4]], 3: [[0, 4], [1, 4], [3, 2]], 1: [[3, 5], [2, 2.2], [1, 1]], 2: [[1, 1]], 4: [[3, 3], [0, 4]] };
const AVISA = { 0: 'O tempo abriu', 3: 'O céu está fechando', 1: 'Vai chover. O barulho esconde seus passos', 2: 'Vem tempestade. Helicópteros e caças ficam no chão', 4: 'A neblina desceu. Ninguém enxerga longe' };
const puxa = L => { let k = acaso() * L.reduce((a, q) => a + q[1], 0); for (const q of L) if ((k -= q[1]) < 0) return q[0]; return L[0][0]; };
export const VEL = .2; // horas de jogo por minuto
export class Dia {
  constructor(j) { this.j = j; this.t = 0; this.solto = 0; this.te = 0; const le = (k, n) => { try { const v = +localStorage.getItem('lz-' + k); return v > 0 && v < n ? v | 0 : 0; } catch { return 0; } }; this.h = le('hora', HORAS.length); this.c = le('ceu', CEUS.length); }
  escolhe(k, v) { this[k == 'hora' ? 'h' : 'c'] = v; try { localStorage.setItem('lz-' + k, v); } catch { } }
  // começo de partida, só para quem manda
  comeca() {
    const mo = this.j.mo, C = this.j.clima; const h = HORAS[this.h][1] || puxa([[6.4, 2], [8 + acaso() * 5, 5], [13 + acaso() * 2, 2], [16.4, 2.2], [21.5, .6]]); mo.hora = h; const e = CEUS[this.c][1]; this.solto = e < 0 ? 1 : 0; const i = e >= 0 ? e : puxa([[0, 5], [3, 2.5], [4, h < 7.5 ? 3 : .5], [1, 1.2], [2, .4]]); C.muda(i, 1); this.t = 130 + acaso() * 110; this.te = 0;
  }
  // voo de helicóptero e de caça: com tempestade ou neblina fechada, não
  get fechado() { const a = this.j.clima.a; return a.tempes > .75 || a.neb > .55; }
  // a guerra longe: clarões atrás do horizonte, e o som que só chega muitos segundos depois
  longe(dt) {
    const j = this.j, mo = j.mo, U = mo.uClar.value; this.tl = (this.tl ?? 6) - dt; if (this.tl < 0) { const a = acaso() * 6.283, d = 4500 + acaso() * 5500, n = 1 + acaso() * 5 | 0; U.x = Math.cos(a); U.y = Math.sin(a); this.cl = []; let t = 0; for (let i = 0; i < n; i++) { this.cl.push([t, .5 + acaso() * .5]); t += .12 + acaso() * .55; } this.tc = 0; this.tl = 7 + acaso() * 24; const c = mo.cam.position, p = [c.x + U.x * 60, c.y + 4, c.z + U.y * 60]; for (const [q, f] of this.cl) j.som?.toca('explosaol', { p, v: f * .16 * (1 - lim(mo.chuva || 0) * .6), ref: 80, max: 99, ar: 260, at: d / 343 + q, solto: .2 }); }
    let k = 0; if (this.cl) { this.tc += dt; for (const [q, f] of this.cl) { const t = this.tc - q; if (t > 0) k += f * Math.exp(-t * 7); } } U.z = k * (mo.noite > .5 ? .075 : .12 * (1 - (mo.luzDia || 0))) * (1 - (mo.neb || 0));
  }
  quadro(dt) {
    if (this.j.partida?.on) this.longe(dt); const j = this.j, P = j.partida, R = j.rede, mo = j.mo; if (this.pausa || !P?.on || P.D?.fim || P.espera && !R?.on) return; mo.hora = (mo.hora + dt * VEL / 60) % 24; if (R?.cli) return;
    if (this.solto && (this.t -= dt) < 0) { const i = puxa(VAI[j.clima.i] || VAI[0]); this.t = (i == 2 ? 80 : 130) + acaso() * 120; if (i != j.clima.i) this.vira(i); }
    if (R?.host && (this.te -= dt) < 0) { this.te = 15; R.manda_('cl', [j.clima.i, Math.round(mo.hora * 1e3) / 1e3]); }
  }
  vira(i) { const de = this.j.clima.i; this.j.clima.muda(i); this.te = 0; this.diz(i, de); }
  diz(i, de) { this.j.diz?.(de == 2 && i == 1 ? 'A tempestade passou, mas ainda chove' : de == 1 && (i == 3 || !i) ? 'A chuva parou' : de == 4 ? 'A neblina está subindo' : AVISA[i]); }
  // o que vai pela rede ao mudar
  chega(i, h) { const j = this.j; if (!Number.isFinite(h) || !(i >= 0 && i < 5)) return; if (j.clima.i != i) { const de = j.clima.i; j.clima.muda(i); this.diz(i, de); } let d = h - j.mo.hora; if (d > 12) d -= 24; if (d < -12) d += 24; j.mo.hora = Math.abs(d) > .05 ? h : j.mo.hora + d * .3; }
}
