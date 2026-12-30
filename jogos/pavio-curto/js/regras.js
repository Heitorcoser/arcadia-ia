/* As regras da mesa, sem desenho e sem segredo nenhum.
   A Mesa nunca sabe a ordem das cargas: ela PEDE (mesa.pede) e alguém responde com um fato (mesa.aplica).
   Assim o mesmo código serve para jogar sozinho e para o online, onde ninguém pode saber a ordem.

   A regra do tiro (de Heitorcoser):
     - virou para as próprias velas e saiu vazia: joga de novo;
     - virou para outra pessoa e saiu vazia: vem o TROCO, um tiro obrigatório nas próprias velas, e depois passa a vez;
     - saiu com bala: apaga uma vela de quem estava na mira e passa a vez. */
import { dado } from './sorte.js';
export const ITENS = {
  lamparina: { nome: 'Lamparina', faz: 'Ilumina o cano. Só você vê se a próxima carga tem bala.', peso: 3 },
  gancho: { nome: 'Gancho', faz: 'Puxa a próxima carga para fora, sem disparar. Todos veem o que era.', peso: 3 },
  fosforo: { nome: 'Fósforo', faz: 'Acende de novo uma vela sua.', peso: 3 },
  polvora: { nome: 'Pólvora dupla', faz: 'Se o próximo tiro tiver bala, apaga duas velas.', peso: 3 },
  rede: { nome: 'Rede', faz: 'Quem você escolher cochila e perde a próxima vez.', peso: 2.4, alvo: 'outro' },
  espelho: { nome: 'Espelho', faz: 'Troca a próxima carga: bala vira vazia, vazia vira bala.', peso: 2 },
  concha: { nome: 'Concha', faz: 'Cochicha só para você o que é uma das cargas mais à frente.', peso: 2 },
  fole: { nome: 'Fole', faz: 'Sopra a brasa: metade das vezes acende duas velas, metade apaga uma.', peso: 1.6 },
  maoleve: { nome: 'Mão leve', faz: 'Pega um item de alguém e usa na mesma hora.', peso: 2, alvo: 'item' },
  redoma: { nome: 'Redoma', faz: 'Cobre suas velas. O próximo tiro com bala quebra o vidro no lugar delas.', peso: 1.6 },
  catavento: { nome: 'Cata-vento', faz: 'Muda o lado: a vez passa a correr ao contrário.', peso: 2, min: 3 },
};
export const LISTA = Object.keys(ITENS), CABE = 8;
const TETO = { rede: 2, fosforo: 2, redoma: 1, fole: 2, polvora: 3 };
export const MODOS = {
  tres: { nome: 'Melhor de três', velas: [2, 3, 4], itens: [0, 2, 3], vitorias: 2 },
  rapida: { nome: 'Rodada única', velas: [4], itens: [3], vitorias: 1 },
};
const da = (l, r) => l[Math.min(r - 1, l.length - 1)];

export class Mesa {
  constructor({ n = 2, velas = [2, 3, 4], itens = [0, 2, 3], vitorias = 2, primeiro = 0, cargas = null } = {}) {
    this.cfg = { n, velas, itens, vitorias, cargas }; this.rodada = 0; this.dir = 1; this.primeiro = primeiro; this.fim = null; this.ev = []; this.passos = 0;
    this.J = Array.from({ length: n }, (_, i) => ({ i, velas: 0, max: 0, itens: [], dorme: false, imune: false, redoma: false, fora: false, saiu: false, pontos: 0 }));
    this.novaRodada();
  }
  /* ---------- quem está na mesa ---------- */
  vivos() { return this.J.filter(j => !j.fora && !j.saiu); }
  proximo(q, dir = this.dir) { const n = this.J.length; for (let k = 1; k <= n; k++) { const j = this.J[((q + dir * k) % n + n) % n]; if (!j.fora && !j.saiu) return j.i; } return q; }
  resta() { return this.carga ? this.carga.n - this.carga.pos : 0; }
  /* quantas balas e vazias ainda estão no cano, contando pelo que cada carga ERA antes do espelho */
  conta() { const c = this.carga; if (!c) return { bala: 0, vazia: 0 }; const b = c.saiu.filter(s => s.era).length; return { bala: c.L - b, vazia: c.B - (c.saiu.length - b) }; }

  novaRodada() {
    this.rodada++; const v = da(this.cfg.velas, this.rodada); this.dir = 1; this.quedas = [];
    for (const j of this.J) Object.assign(j, { velas: j.saiu ? 0 : v, max: v, itens: [], dorme: false, imune: false, redoma: false, fora: j.saiu });
    this.vez = this.J[this.primeiro].saiu ? this.proximo(this.primeiro) : this.primeiro; this.carga = null; this.troco = false; this.dupla = false; this.nCarga = 0; this.espera = null;
    this.ev.push({ t: 'rodada', r: this.rodada, velas: v, itens: da(this.cfg.itens, this.rodada) }); this.pede = { t: 'carga' };
  }
  carrega(semente) {
    const r = dado(semente + ':carga'), fixo = this.cfg.cargas?.[this.nCarga]; let n, L;
    if (fixo) { L = fixo.L; n = fixo.L + fixo.B; }
    else if (this.rodada === 1 && !this.nCarga) { n = 3; L = 1; }
    else { n = this.rodada === 1 && this.cfg.itens.length > 1 ? r.int(3, 5) : r.int(2, 8); L = Math.max(1, Math.min(n - 1, r.int(Math.ceil(n * .34), Math.floor(n * .6)))); }
    this.nCarga++; this.carga = { n, L, B: n - L, pos: 0, saiu: [], espelho: {}, r, quem: this.vivos().map(j => j.i) }; this.dupla = false; this.ev.push({ t: 'carga', L, B: n - L });
    const q = da(this.cfg.itens, this.rodada), vivos = this.vivos(), deu = [];
    if (fixo?.itens) fixo.itens.forEach((l, i) => { const ok = l.slice(0, CABE - this.J[i].itens.length); this.J[i].itens.push(...ok); if (ok.length) deu.push({ q: i, l: ok }); });
    else if (q) for (const j of vivos) {
      const l = [];
      for (let k = 0; k < q && j.itens.length < CABE; k++) { const P = {}; for (const id of LISTA) { const I = ITENS[id], tem = j.itens.filter(x => x === id).length; if ((I.min || 2) <= vivos.length && tem < (TETO[id] || 3)) P[id] = I.peso; } const id = r.peso(P); j.itens.push(id); l.push(id); }
      if (l.length) deu.push({ q: j.i, l });
    }
    if (deu.length) this.ev.push({ t: 'itens', deu }); this.segue();
  }
  /* decide o que a mesa precisa agora */
  segue() {
    if (this.fim) { this.pede = null; return; }
    if (!this.resta()) { this.pede = { t: 'carga' }; return; }
    if (this.troco) { this.espera = { t: 'troco', de: this.vez, em: this.vez }; this.ev.push({ t: 'troco', q: this.vez }); this.pede = { t: 'abre', k: this.carga.pos }; return; }
    this.espera = null; this.J[this.vez].imune = false; this.pede = { t: 'acao', q: this.vez };
  }
  passa() {
    this.troco = false; this.dupla = false; let q = this.vez;
    for (let k = 0; k < 12; k++) { q = this.proximo(q); const j = this.J[q]; if (!j.dorme) break; j.dorme = false; j.imune = true; this.ev.push({ t: 'pulou', q }); }
    this.vez = q; this.ev.push({ t: 'vez', q }); this.segue();
  }
  /* ---------- fatos ---------- */
  aplica(f) {
    const p = this.pede; if (!p || !f) return null; this.ev = [];
    if (f.t === 'saiu') return this.sai(f.q) ? this.solta() : null;
    if (f.t === 'engasgou') { if (!this.carga) return null; this.recarrega(); return this.solta(); }
    if (f.t === 'carga') { if (p.t !== 'carga') return null; this.carrega(f.semente); return this.solta(); }
    if (f.t === 'moeda') { if (p.t !== 'moeda') return null; this.fole(dado(f.semente + ':moeda')() < .5); return this.solta(); }
    if (f.t === 'espiou') { if (p.t !== 'espia' || f.k !== p.k) return null; this.ev.push({ t: 'espiou', q: p.q, k: p.k, com: p.com }); this.segue(); return this.solta(); }
    if (f.t === 'abre') { if (p.t !== 'abre' || f.k !== p.k) return null; this.abre(!!f.bala); return this.solta(); }
    if (p.t !== 'acao' || f.q !== p.q) return null;
    if (f.t === 'mira') { const a = this.J[f.a]; if (!a || a.fora || a.saiu) return null; this.espera = { t: 'tiro', de: f.q, em: f.a }; this.ev.push({ t: 'mira', de: f.q, em: f.a, dupla: this.dupla }); this.pede = { t: 'abre', k: this.carga.pos }; return this.solta(); }
    if (f.t === 'usa') { if (this.porque(f)) return null; this.usa(f); return this.solta(); }
    return null;
  }
  solta() { this.passos++; const e = this.ev; this.ev = []; return e; }
  /* por que este item não pode ser usado agora ('' = pode) */
  porque(f, id = this.J[f.q].itens[f.i], roubo = false) {
    const j = this.J[f.q], a = this.J[f.a], c = this.carga; if (!id) return 'Não tem item aqui.';
    if ((ITENS[id].min || 2) > this.vivos().length) return 'Só faz diferença com três ou mais na mesa.';
    if (id === 'fosforo' || id === 'fole') return j.velas >= j.max ? 'Suas velas já estão todas acesas.' : '';
    if (id === 'polvora') return this.dupla ? 'O canhão já está com pólvora dupla.' : '';
    if (id === 'redoma') return j.redoma ? 'Suas velas já estão cobertas.' : '';
    if (id === 'concha') return this.resta() < 2 ? 'Só resta uma carga no canhão.' : '';
    if (id === 'rede') { const alvo = q => q && q !== j && !q.fora && !q.saiu, ok = q => alvo(q) && !q.dorme && !q.imune; if (f.a == null) return this.J.some(ok) ? '' : 'Ninguém para cochilar agora. Quem acabou de acordar joga primeiro.'; return ok(a) ? '' : alvo(a) ? a.dorme ? 'Já está cochilando.' : 'Acabou de acordar. Joga primeiro.' : 'Escolha outra pessoa.'; }
    if (id === 'maoleve') {
      if (roubo) return 'Mão leve não pega outra mão leve.';
      if (f.a == null) return this.J.some(q => q !== j && !q.fora && !q.saiu && q.itens.some((x, k) => !this.porque({ q: f.q, a: x === 'rede' ? undefined : q.i }, x, true))) ? '' : 'Ninguém tem item que dê para usar agora.';
      if (!a || a === j || a.fora || a.saiu) return 'Escolha outra pessoa.'; const x = a.itens[f.j]; return x ? this.porque({ q: f.q, a: f.b }, x, true) : 'Escolha um item.';
    }
    return c ? '' : 'Espere carregar.';
  }
  usa(f) {
    const j = this.J[f.q]; let id = j.itens[f.i], alvo = f.a; j.itens.splice(f.i, 1);
    if (id === 'maoleve') { const de = this.J[f.a]; id = de.itens[f.j]; de.itens.splice(f.j, 1); alvo = f.b; this.ev.push({ t: 'roubou', q: f.q, de: f.a, id, i: f.i, j: f.j }); if (id === 'rede' && alvo == null) alvo = this.J.find(q => q !== j && !q.fora && !q.saiu && !q.dorme && !q.imune)?.i; }
    const c = this.carga; this.ev.push({ t: 'usa', q: f.q, id, i: this.ev.length ? undefined : f.i, a: ITENS[id].alvo === 'outro' ? alvo : undefined });
    switch (id) {
      case 'lamparina': this.pede = { t: 'espia', q: f.q, k: c.pos, com: id }; return;
      case 'concha': this.pede = { t: 'espia', q: f.q, k: c.r.int(c.pos + 1, c.n - 1), com: id }; return;
      case 'gancho': this.espera = { t: 'gancho', de: f.q }; this.pede = { t: 'abre', k: c.pos }; return;
      case 'fole': this.pede = { t: 'moeda' }; return;
      case 'fosforo': j.velas++; this.ev.push({ t: 'acende', q: f.q, n: 1 }); break;
      case 'polvora': this.dupla = true; break;
      case 'redoma': j.redoma = true; break;
      case 'espelho': c.espelho[c.pos] = !c.espelho[c.pos]; break;
      case 'rede': this.J[alvo].dorme = true; break;
      case 'catavento': this.dir *= -1; this.ev.push({ t: 'girou', dir: this.dir }); break;
    }
    this.segue();
  }
  fole(bom) { const j = this.J[this.vez]; if (bom) { const n = Math.min(2, j.max - j.velas); j.velas += n; this.ev.push({ t: 'acende', q: j.i, n, fole: 1 }); this.segue(); } else { this.ev.push({ t: 'falhou', q: j.i }); if (this.apaga(j, 1, 'fole')) this.segue(); } }
  /* apaga velas; devolve false se a rodada acabou aqui */
  apaga(j, n, com) {
    n = Math.min(n, j.velas); j.velas -= n; this.ev.push({ t: 'apaga', q: j.i, n, com }); if (j.velas > 0) return true;
    j.fora = true; j.dorme = false; this.quedas.push(j.i); this.ev.push({ t: 'fora', q: j.i }); const v = this.vivos(); if (v.length > 1) { if (this.vez === j.i && com === 'fole') { this.passa(); return false; } return true; }
    this.fechaRodada(v[0]); return false;
  }
  fechaRodada(v) {
    v.pontos++; this.primeiro = this.quedas[0] ?? 0; this.carga = null; this.ev.push({ t: 'fimRodada', q: v.i, r: this.rodada, pontos: this.J.map(j => j.pontos) });
    if (v.pontos >= this.cfg.vitorias) { this.fim = { q: v.i }; this.pede = null; this.ev.push({ t: 'fim', q: v.i }); } else this.novaRodada();
  }
  abre(era) {
    const c = this.carga, k = c.pos++, esp = !!c.espelho[k], bala = era !== esp, e = this.espera; c.saiu.push({ k, era, bala, esp, como: e.t }); this.espera = null;
    if (e.t === 'gancho') { this.ev.push({ t: 'puxou', q: e.de, k, bala, esp }); this.segue(); return; }
    const a = this.J[e.em], dupla = this.dupla; this.dupla = false; this.ev.push({ t: 'tiro', de: e.de, em: e.em, bala, esp, k, dupla, troco: e.t === 'troco' });
    if (bala) { if (a.redoma) { a.redoma = false; this.ev.push({ t: 'quebrou', q: a.i }); } else if (!this.apaga(a, dupla ? 2 : 1, 'bala')) return; this.passa(); }
    else if (e.t === 'troco') this.passa();
    else if (e.em === e.de) { this.ev.push({ t: 'denovo', q: e.de }); this.segue(); }
    else { this.troco = true; this.segue(); }
  }
  /* alguém foi embora: a ordem das cargas se perde junto, então o canhão é recarregado */
  sai(q) {
    const j = this.J[q]; if (!j || j.saiu) return false; const jogava = !j.fora; j.saiu = true; j.velas = 0; j.itens = []; j.dorme = false; this.ev.push({ t: 'saiu', q }); if (this.fim) return true;
    const jogavaCarga = this.carga?.quem.includes(q); if (jogava) { j.fora = true; this.quedas.push(q); } const v = this.vivos(), ficam = this.J.filter(x => !x.saiu);
    if (ficam.length < 2) { this.fim = { q: ficam[0]?.i ?? q, porSaida: true }; this.pede = null; this.ev.push({ t: 'fim', q: this.fim.q, porSaida: true }); return true; }
    if (jogava && v.length < 2) { this.fechaRodada(v[0]); return true; }
    if (this.vez === q) { this.troco = false; this.vez = this.proximo(q); } if (jogavaCarga) this.recarrega(); return true;
  }
  recarrega() { this.espera = null; this.dupla = false; this.carga = null; this.ev.push({ t: 'engasgou' }); this.pede = { t: 'carga' }; }
}
