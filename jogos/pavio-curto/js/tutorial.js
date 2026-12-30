/* Aprender jogando: uma partida curta, de verdade, com as cargas combinadas. */
import { COR } from './tela.js';
export const roteiro = { ordens: [[false, false, true], [false, false, true], [true, false, true, false]], jogadas: [{ t: 'mira', a: 1 }, { t: 'mira', a: 0 }] };
export const mesaTut = { velas: [3], itens: [0], vitorias: 1, primeiro: 0, cargas: [{ L: 1, B: 2 }, { L: 1, B: 2 }, { L: 2, B: 2, itens: [['lamparina', 'polvora'], ['gancho']] }] };
export class Tutorial {
  constructor(G) { this.G = G; this.feito = {}; this.msg = null; this.n = 0; }
  /* mostra um balão. pede: 'toque' ou o id do botão que a pessoa tem de usar */
  diz(txt, pede = 'toque', alvo) { this.msg = { txt, pede, alvo }; this.G.sujo(); this.G.dir.aoFalar?.(txt); return new Promise(r => { this.ok = r; }); }
  segue() { const o = this.ok; this.ok = null; this.msg = null; this.G.sujo(); o?.(); }
  /* o botão pode ser usado agora? */
  pode(id) { if (!this.msg) return true; if (this.msg.pede === 'toque') return false; return this.msg.pede.split(' ').includes(id); }
  fez(id) { if (this.msg && this.msg.pede !== 'toque' && this.msg.pede.split(' ').pop() === id) this.segue(); }
  uma(k) { if (this.feito[k]) return false; this.feito[k] = 1; return true; }
  async antes(e) {
    if (e.t === 'carga') { const n = this.nc = (this.nc || 0) + 1; if (n === 1) await this.diz('Estas velas são a sua vida na mesa. Quem ficar sem nenhuma acesa, perde.', 'toque', 'velas'); if (n === 2) await this.diz('O canhão esvaziou, então vem uma carga nova. Agora a vez é do Seu Toco.', 'toque'); if (n === 3) await this.diz('Viu? A regra vale para todo mundo. O troco pegou o Seu Toco também.', 'toque'); }
    if (e.t === 'troco' && this.uma('troco')) await this.diz('Falhou nas velas do outro? Aí vem o TROCO: o canhão vira para as suas velas e dispara. Não dá para fugir.', 'toque');
    if (e.t === 'itens' && this.uma('itens')) this.temItens = true;
  }
  /* chamado quando a cena parou e é a vez da pessoa */
  async vez() {
    if (this.msg || this.ocupado) return; this.ocupado = true; const v = this.G.dir.vis, s = v.carga?.saiu.length ?? 0;
    if (this.nc === 1 && s === 0 && this.uma('a')) { await this.diz('Entraram 1 carga com bala e 2 vazias, misturadas. Aqui fica a conta do que falta.', 'toque', 'cargas'); await this.diz('Vire o canhão para as SUAS velas. Se sair vazia, você joga de novo.', 'mim', 'mim'); }
    else if (this.nc === 1 && s === 1 && this.uma('b')) await this.diz('Deu certo! Agora restam 1 com bala e 1 vazia. Tente nas velas do Seu Toco.', 'a1', 'a1');
    else if (this.nc === 3 && s === 0 && !this.feito.lamp) { this.uma('lamp'); await this.diz('Você ganhou itens. Pode usar quantos quiser antes do tiro. Toque na Lamparina e depois em Usar.', 'i0 usa', 'i0'); }
    else if (this.nc === 3 && s === 0 && this.usou === 'lamparina' && this.uma('polv')) await this.diz('Tem bala, e só você sabe! Use a Pólvora dupla para apagar duas velas de uma vez.', 'i0 usa', 'i0');
    else if (this.nc === 3 && s === 0 && this.usou === 'polvora' && this.uma('fim')) await this.diz('Agora vire para as velas do Seu Toco.', 'a1', 'a1');
    this.ocupado = false; this.G.sujo();
  }
  desenha(T, k) {
    const m = this.msg; if (!m) return; const c = T.x, pe = T.pe; let r = null; if (m.alvo === 'velas') { const p = this.G.cena.tela(this.G.cena.castical(0)); r = { x: p.x - 95 * k, y: p.y - 62 * k, w: 190 * k, h: 105 * k }; } else if (m.alvo === 'cargas') r = { x: 6 * k + T.seg[3], y: 5 * k + T.seg[0], w: 184 * k, h: 74 * k }; else if (m.alvo) { const id = this.G.sel >= 0 && m.pede.includes('usa') ? 'usa' : m.alvo, b = T.b.find(b => b.id === id); if (b) r = { x: b.x - 5 * k, y: b.y - 5 * k, w: b.w + 10 * k, h: b.h + 10 * k }; }
    const toque = m.pede === 'toque'; if (toque) { c.fillStyle = 'rgba(15,9,6,.45)'; c.beginPath(); c.rect(0, 0, T.w, T.h); if (r) { c.rect(r.x + r.w, r.y, -r.w, r.h); } c.fill('evenodd'); }
    if (r) { const q = 3 + Math.sin(T.t * 6) * 3; c.lineWidth = 5 * k; c.strokeStyle = COR.amarelo; const P = T.recorte(r.x - q * k, r.y - q * k, r.w + q * 2 * k, r.h + q * 2 * k, 'tut'); T.linha(P); c.stroke(); c.lineWidth = 1.6 * k; c.strokeStyle = COR.preto; c.stroke(); }
    const w = Math.min(T.w - 24 * k, (pe ? 356 : 430) * k), t = 20, L = T.quebra(m.txt, t, w - 30 * k), h = (L.length * t * 1.14 + (toque ? 68 : 26)) * k, x = (T.w - w) / 2; let y = pe ? T.seg[0] + 118 * k : T.seg[0] + 88 * k; if (r && r.y < y + h && r.y + r.h > y && r.x < x + w && r.x + r.w > x) y = r.y > T.h / 2 ? r.y - h - 16 * k : r.y + r.h + 16 * k; if (this.G.sel >= 0) y = 10 * k + T.seg[0]; y = Math.max(8 * k, Math.min(T.h - h - 8 * k, y)); T.papel(x, y, w, h, { id: 'tb' + (m.txt.length % 9), cor: 'creme' }); T.txt(m.txt, x + 15 * k, y + 12 * k, t, { max: w - 30 * k, solto: 1, e: 1.14 }); if (toque) T.botao('segue', x + w / 2 - 70 * k, y + h - 52 * k, 140 * k, 42 * k, 'Entendi', () => this.segue(), { t: 21 });
  }
}
