// Do lado de fora do carro: na janela, de pé, no estribo e em cima do blindado. Lugares, pose, quem pode passar para onde, e a queda.
// Vale igual para quem joga e para os bots. Quem está fora mira para quase todo lado, mas fica exposto e cai numa curva forte ou numa batida.
import { PI, lim, acaso, angulo, dist } from './nucleo.js'; import { PE, trilho, entre, dura } from './onibus.js';
// ext: tipo do lugar. de: bancos de onde dá para passar. mira: até onde o tronco vira, a partir da frente do lugar. uma: só uma mão livre, arma pequena
const J = (l, z, de) => ({ ext: 'janela', de, q: [l * .80, .99, z], olho: [l * .97, 1.70, z - .12], fora: [l * 1.35, z - .1], pe: [l * .36, .44, z - .30], abre: .1, giro: 2.95, mira: l < 0 ? [-2.2, 2.95] : [-2.95, 2.2], tomba: l * .16, nome: 'Ficar na janela', faz: 'na janela', seg: { [l < 0 ? 'R' : 'L']: [l * .56, 1.45, z - .16], [l < 0 ? 'L' : 'R']: [l * .86, 1.02, z - .24] } });
const E_ = (l, x, y, z, h, o = {}) => ({ ext: 'pendura', uma: 1, q: [l * x, y + .87, z], olho: [l * (x + .05), y + 1.62, z - .06], fora: [l * (x + .5), z], pe: [l * (x - .06), y, z + .02], abre: .1, pol: [.1, .15, -1], giro: 2.6, mira: l < 0 ? [-.35, 2.5] : [-2.5, .35], tomba: l * .10, nome: 'Pendurar por fora', faz: 'pendurado', seg: { L: h, R: h }, ...o });
const C = (l, z) => ({ ext: 'cima', de: [2, 3, 4, 5, 6, 7, 1], q: [l * .86, 1.90, z], olho: [l * .90, 2.60, z], fora: [l * 1.95, z], pe: [l * .86, 1.50, z - .50], abre: .12, vira: -l * PI / 2, giro: 2.4, mira: [-1.9, 1.9], nome: 'Ir para cima do blindado', faz: 'em cima do blindado', seg: { L: [l * .86 - .30, 1.92, z + .1], R: [l * .86 + .30, 1.92, z + .1] } });
export const EXT = {
  jipe: [{ q: [-.28, .98, 1.02], olho: [-.28, 1.58, .88], fora: [-1.15, 1.0], pe: [-.28, .60, .58] }, { q: [.28, .98, 1.02], olho: [.28, 1.58, .88], fora: [1.15, 1.0], pe: [.28, .60, .58] }, { ext: 'pe', de: [1, 2, 3], q: [0, 1.46, .78], olho: [0, 2.20, .66], fora: [1.15, .7], pe: [0, .60, .80], abre: .16, pol: [.1, .15, -1], giro: 3.1, mira: [-3.05, 3.05], nome: 'Ficar de pé', faz: 'de pé', seg: { L: [-.26, 1.32, .46], R: [.26, 1.32, .46] } }, E_(-1, .86, .62, -.05, [-.62, 1.52, -.36]), E_(1, .86, .62, -.05, [.62, 1.52, -.36])],
  caminhao: [E_(-1, 1.28, .84, -1.02, [-1.12, 2.02, -1.30]), E_(1, 1.28, .84, -1.02, [1.12, 2.02, -1.30]), E_(-1, .55, .80, 3.42, [-.55, 2.10, 3.12], { fora: [-.55, 4.1], mira: [-.4, 2.6], tomba: 0 }), E_(1, .55, .80, 3.42, [.55, 2.10, 3.12], { fora: [.55, 4.1], mira: [-2.6, .4], tomba: 0 })],
  blindado: [C(-1, .55), C(1, .55), C(-1, 1.55), C(1, 1.55)],
  seda: [J(1, -.06, [1]), J(-1, .74, [2, 3]), J(1, .74, [3, 2])],
  onibus: PE,
  quadri: [{ q: [0, 1.06, .58], olho: [0, 1.78, .46], fora: [1.1, .5], pe: [0, .52, .40], aberto: .3, garupa: 1 }]
};
const FIRME = { janela: 11.5, pe: 10, pendura: 9, cima: 8 }, NOMES = { jipe: 'no jipe', caminhao: 'no caminhão', blindado: 'no blindado', seda: 'no carro', onibus: 'no ônibus', quadri: 'no quadriciclo' };
export class Fora {
  constructor(j, B) { this.j = j; this.B = B; this.t = 0; }
  livre(c, i) { return !c.lanca && !c.gente?.[i] && !c.res?.[i]; }
  // lugares de fora que dá para alcançar daqui. i: banco de agora; sem ele, quem está no chão, em [x, y, z] do carro
  daqui(c, i, l) { const B = this.B[c.t], L = []; B.forEach((b, k) => { if (!b.ext || !this.livre(c, k)) return; if (i !== undefined ? b.de?.includes(i) || !b.de && !B[i].vira && Math.sign(b.q[0]) == Math.sign(B[i].q[0]) && !B[i].mot && c.t == 'jipe' : b.ext == 'pendura' || b.ext == 'cima' || b.ext == 'pe') L.push([l ? Math.hypot(l[0] - b.fora[0], l[2] - b.fora[1]) : Math.abs(b.q[0] - B[i].q[0]) + Math.abs(b.q[2] - B[i].q[2]), k]); }); return L.sort((a, b) => a[0] - b[0]).map(q => q[1]); }
  // banco de dentro para onde voltar
  dentro(c, i) { const B = this.B[c.t], b = B[i], L = b.de || B.map((q, k) => k).filter(k => !B[k].ext && !B[k].mot); return L.find(k => this.livre(c, k)); }
  // o que entra na lista e na roda de quem joga
  opcoes(c, i) { const j = this.j, D = j.dir, b = this.B[c.t][i], L = []; if (b.mot) return L; if (b.ext) { const k = this.dentro(c, i); if (k !== undefined) L.push([b.ext == 'cima' ? 'Entrar no blindado' : 'Voltar para o banco', () => D.banco(k)]); } const v = new Set([b.nome]); for (const k of this.daqui(c, i)) { const q = this.B[c.t][k]; if (v.has(q.nome)) continue; v.add(q.nome); L.push([q.nome, () => this.vai(c, k)]); } return L; }
  doChao(c, l) { const v = new Set(), L = []; for (const k of this.daqui(c, undefined, l)) { const q = this.B[c.t][k], n = q.ext == 'cima' ? 'Subir em cima' : q.ext == 'pe' ? 'Subir e ficar de pé' : 'Pendurar por fora'; if (v.has(n)) continue; v.add(n); L.push([n, () => { if (this.j.dir.entra(c, k)) this.dica(q); }]); } return L; }
  vai(c, k) { const q = this.B[c.t][k], p = q.ext == 'janela' && this.B[c.t][q.de[0]].porta; if (p) (c.baixoAlvo ||= {})[p] = 1; if (this.j.dir.banco(k)) { this.dica(q); if (q.ext == 'janela' && c.cinto) c.cinto[k] = 0; } }
  dica(q) { const j = this.j; if (this.ja?.[q.ext]) return; (this.ja ||= {})[q.ext] = 1; j.diz?.(q.uma ? 'Uma mão segura, a outra atira de pistola. Curva forte ou batida derruba' : 'Daqui você atira para quase todo lado. Curva forte ou batida derruba'); }
  // ---------- quem se segura e quem cai ----------
  quadro(dt) {
    this.t += dt; const j = this.j; for (const c of j.vei?.L || []) { const L = c.gente; if (!L || c.t == 'quadri') continue; const B = this.B[c.t]; for (let i = 2; i < L.length; i++) { const s = L[i], b = B[i]; if (!s || !b?.ext || b.dentro) continue; const eu = s === 'eu', S = eu ? j.dir.s : s.sent; if (!S || eu && j.dir.fase != 'dentro') continue; const mira = eu ? j.arma?.quer || j.arma?.gat : S.armado, f = Math.hypot(S.ac[0], S.ac[2]) / (FIRME[b.ext] * (mira ? .86 : 1.18)), tomba = c.emPe < .62 ? 3 : 0; S.solto_ = Math.max(0, (S.solto_ || 0) + (Math.max(f - 1, tomba) * 4 - (f < 1 && !tomba ? 1.2 : 0)) * dt); if (S.solto_ > .8 && c.d < 300) this.cai(c, i, c.v); else if (eu && S.solto_ > .15 && this.t - (this.ta || -9) > 4) { this.ta = this.t; j.som?.toca('pano', { v: .6, dentro: 1 }); } } }
  }
  cai(c, i, v0) {
    const j = this.j, s = c.gente?.[i]; if (!s) return; const v = [...(v0 || c.v)], l = Math.hypot(...v); if (s === 'eu') { if (j.dir.fase == 'sai' || j.dir.fase == 'entra') return; j.dir.cospe(v, 'Você caiu do carro'); if (l > 5) { j.fere?.(acaso() < .5 ? 'pernaE' : 'bracoD', Math.min(80, (l - 4) * 5), 'queda'); j.mo.efe.tonto = Math.max(j.mo.efe.tonto || 0, lim(l / 18)); } return; }
    const M = j.motoristas, vg = s.vg; j.vida.de(s); M.pistola(s, 0); c.gente[i] = null; const w = s.noCarro.w; s.noCarro = 0; s.sent = null; s.carro_ = null; s.banco_ = undefined; s.levanta = undefined; s.fora = 0; if (w) { s.x = w[0]; s.yv = s.y = w[1]; s.z = w[2]; } if (vg) { const k = vg.L.indexOf(s); if (k >= 0) vg.L.splice(k, 1); s.vg = null; } s.v = s.vr = 0; s.jogado = [v[0] * .9, v[2] * .9]; if (!s.sd?.morto && l > 6) j.vida.tranco(s, 4.5 + (l - 6) * .55); s.tw = 0; j.vida.cai(s, s.sd?.morto ? 'morto' : s.sd?.desmaio ? 'desmaiado' : 'caido', [0, 0, 0], 0);
  }
  // ---------- bots ----------
  passa(s, k) { const c = s.noCarro.car, i = s.noCarro.i; if (!this.livre(c, k)) return 0; const b = this.B[c.t][k], vg = s.vg, p = b.ext == 'janela' && this.B[c.t][b.de[0]].porta; if (p) (c.baixoAlvo ||= {})[p] = 1; c.gente[i] = null; this.j.motoristas.senta(s, c, k); if (s.antes) { if (c.t == 'onibus') { s.antes.troca = i; s.noCarro.dur = s.antes.dur = dura(trilho(entre(this.B[c.t], i, k)).l); } else s.antes.car = null; } /* de um lugar do carro para outro, sem passar pela porta */ s.vg = vg; if (b.ext && c.cinto) c.cinto[k] = 0; if (b.uma) this.j.motoristas.pistola(s, 1); else this.j.motoristas.pistola(s, 0); s.tfora = this.t; return 1; }
  // dentro, sem ângulo para atirar, e com coragem: sai para a janela. Calmo ou debaixo de muito fogo: volta
  pensa(s, cb, k, d, rel, da, dt) {
    const c = s.noCarro.car, i = s.noCarro.i, b = this.B[c.t][i], t = this.t; if (c.heli || t - (s.tfora ?? -9) < 2.5) return 0; if (b.ext) { if (cb.sup > .75 + cb.cor * .45 || (cb.modo == 'calmo' || !k) && t - s.tfora > 9 && b.ext != 'cima' && b.ext != 'pendura') { const q = this.dentro(c, i); if (q !== undefined && this.passa(s, q)) return 1; } return 0; }
    if (!k || c.blinda > 1 || da || d > 170 || cb.t - k.t > 3 || cb.sup > .45 || cb.cor < .32 || c.d > 260) { s.tsem = 0; return 0; } if ((s.tsem = (s.tsem || 0) + dt) < .7) return 0; s.tsem = 0; const L = this.daqui(c, i).filter(q => !this.B[c.t][q].uma); { /* no ônibus: vai para a janela do lado de onde vem o tiro */ if (c.t == 'onibus') { const q = L.find(q => (this.B[c.t][q].q[0] < 0) == (rel > 0)); return q !== undefined && this.passa(s, q) ? 1 : 0; } } if (L.length && this.passa(s, L[0])) return 1; return 0;
  }
  // na partida: parte da tropa vai em cima do blindado ou no estribo do caminhão, para saltar logo
  partiu(v) { const c = v.c; if (c.t != 'blindado' && c.t != 'caminhao' || v.por == 'foge') return; let n = 0; for (const s of v.L) { const N = s.noCarro; if (!N || N.car !== c || !N.i || c.art === s || n > 1 || acaso() < .3) continue; const L = this.B[c.t].map((b, k) => k).filter(k => this.B[c.t][k].ext && this.livre(c, k) && (c.t == 'blindado' || k < 10)); if (!L.length) break; if (this.passa(s, L[acaso() * L.length | 0])) n++; } }
  // braço de fora: até onde vira a partir da frente do lugar
  arco(s, k) { const c = s.noCarro.car, b = this.B[c.t][s.noCarro.i], r = angulo(Math.atan2(s.x - k.x, s.z - k.z) - c.yaw - (b.vira || 0)); return r > b.mira[0] && r < b.mira[1]; }
}
