// O corpo por dentro, igual para jogador e bot: ferimento por região, osso, sangue que se perde com o tempo, dor, desmaio e o que cada tratamento resolve. Só contas: não desenha nem toca som. Os números são escolhas de jogo.
import { lim, chega } from './nucleo.js';
export const SANGUE = 5000; // ml num adulto
// regiões: nome na tela, limite de vazão (ml por segundo de uma ferida feia), chance de quebrar osso, se aceita torniquete e tala
export const REGIAO = {
  cabeca: { nome: 'cabeça', vaz: 26, osso: .5, fatal: 1 }, peito: { nome: 'peito', vaz: 40, osso: .4 }, barriga: { nome: 'barriga', vaz: 36, osso: .15 },
  bracoE: { nome: 'braço esquerdo', vaz: 26, osso: .4, membro: 1 }, bracoD: { nome: 'braço direito', vaz: 26, osso: .4, membro: 1 }, pernaE: { nome: 'perna esquerda', vaz: 40, osso: .42, membro: 1 }, pernaD: { nome: 'perna direita', vaz: 40, osso: .42, membro: 1 }
};
// tratamentos: tempo com quem sabe, o que resolve
export const ITENS = {
  torniquete: { nome: 'torniquete', faz: 'Pondo o torniquete', t: 5.2 }, curativo: { nome: 'curativo', faz: 'Fazendo o curativo', t: 6 }, tala: { nome: 'tala', faz: 'Pondo a tala', t: 7 }, bolsa: { nome: 'bolsa de sangue', faz: 'Ligando a bolsa de sangue', t: 8 }, remedio: { nome: 'remédio para dor', faz: 'Aplicando o remédio', t: 3 }
};
export const KIT = { medico: { torniquete: 4, curativo: 8, tala: 3, bolsa: 2, remedio: 4 }, basico: { torniquete: 1, curativo: 2, tala: 0, bolsa: 0, remedio: 1 }, leigo: { torniquete: 0, curativo: 1, tala: 0, bolsa: 0, remedio: 0 } };
let SERIE = 0; const g_ = p => REGIAO[p].membro;
export class Saude {
  constructor(R = Math.random, kit = 'basico') { this.R = R; this.kit = { ...KIT[kit] }; this.sangue = SANGUE; this.F = []; this.P = {}; for (const k in REGIAO) this.P[k] = { osso: 0, tala: 0, torn: 0, dano: 0 }; this.dor = 0; this.adre = 0; this.alivio = 0; this.cons = 1; this.susto = 0; this.morto = 0; this.desmaio = 0; this.apaga = 0; this.aperto = null; this.t = 0; this.perdido = 0; this.mudou = 1; }
  get frac() { return this.sangue / SANGUE; }
  get vivo() { return !this.morto; }
  get acordado() { return !this.morto && !this.desmaio; }
  // quanto sai agora, em ml por segundo
  vazDe(f) { const g = REGIAO[f.parte], p = this.P[f.parte]; let v = f.vaz * (1 - f.cur) * (g.membro && p.torn ? .02 : 1) * (this.aperto?.f === f ? this.aperto.k : 1); return v * lim(this.frac * 1.35 - .3, .25, 1) * (this.desmaio ? .62 : 1); /* apagado, o coração bate mais fraco e sai menos */ }
  get vazao() { if (this.morto) return 0; let v = 0; for (const f of this.F) v += this.vazDe(f); return v; }
  // uma ferida nova. forca 1 = fuzil em cheio
  fere(parte, forca = 1, o = {}) {
    if (!REGIAO[parte]) parte = 'barriga'; const g = REGIAO[parte], R = this.R, tipo = o.tipo || 'bala', q = tipo == 'queimado', cheio = lim(forca, .15, 1.6) * (.55 + R() * .6), art = !q && R() < (g.membro ? .24 : .3) * forca, p = this.P[parte]; const f = { id: ++SERIE, parte, tipo, sev: lim(cheio * .75, .1, 1), vaz: q ? .3 : g.vaz * cheio * (art ? 1 : g.membro ? .22 : .34) * (tipo == 'estilhaco' ? .6 : 1), art: art ? 1 : 0, cur: 0, t: 0, saiu: 0, ...o }; this.F.push(f); if (this.F.length > 14) { let k = 0; this.F.forEach((a, i) => { if (a.vaz * (1 - a.cur) < this.F[k].vaz * (1 - this.F[k].cur)) k = i; }); this.F.splice(k, 1); }
    p.dano = lim(p.dano + f.sev * .7); if (!q && (o.osso ?? R() < g.osso * lim(forca, .3, 1.3))) { if (g.membro) { p.osso = 1; p.tala = 0; f.osso = 1; } else f.osso = 1; } this.dor = lim(this.dor + f.sev * (f.osso ? .75 : .5)); this.adre = Math.max(this.adre, 7 + R() * 5); this.susto = lim(this.susto + f.sev * .8); this.mudou = 1;
    if (o.pesc) { /* pescoço: a artéria abre e o sangue vai embora em menos de um minuto; às vezes pega a coluna e desliga na hora */ f.art = 1; f.vaz = 44 + 30 * R(); this.susto = 1; if (R() < .22) this.morre('cabeca'); } else if (parte == 'cabeca' && !q) { if (o.fatal ?? (forca > .55 || R() < forca)) this.morre('cabeca'); else this.cai(6 + R() * 10); } else if (parte == 'peito' && forca > 1.15 && R() < .4) this.morre('peito'); else if (!g.membro && !q) { this.tr = (this.tr || 0) + f.sev; if (this.tr > 1.25) { this.cai(20 + R() * 20); this.tr = .6; } if (parte == 'peito' && R() < .1 * forca * this.F.filter(a => a.parte == 'peito').length) this.morre('peito'); } return f;
  }
  // explosão ou tiro muito forte: perde a parte de baixo do membro
  perde(k) { const p = this.P[k]; if (!REGIAO[k]?.membro || p.perdeu) return null; p.perdeu = 1; p.osso = 0; p.dano = 1; p.tala = 0; for (const f of this.F) if (f.parte == k) f.vaz *= .4; const f = { id: ++SERIE, parte: k, tipo: 'toco', sev: 1, vaz: REGIAO[k].vaz * 1.15, art: 1, cur: 0, t: 0, saiu: 60, sem: this.R(), tam: .06 }; this.F.push(f); this.dor = 1; this.adre = Math.max(this.adre, 9); this.mudou = 1; return f; }
  cai(s) { this.apaga = Math.max(this.apaga, s); }
  morre(por) { if (!this.morto) { this.morto = 1; this.por = por; this.cons = 0; this.mudou = 1; } }
  passo(dt) {
    if (this.morto) { this.tm = (this.tm || 0) + dt; return; } this.t += dt; let v = 0; for (const f of this.F) { const q = this.vazDe(f); f.t += dt; f.saiu += q * dt; v += q; f.vaz *= Math.exp(-dt * (f.art ? .0008 : f.vaz < 3 ? .012 : g_(f.parte) ? .012 : .003)); } this.sangue = Math.max(0, this.sangue - v * dt); this.perdido += v * dt; if (v < .4 && this.sangue < SANGUE) this.sangue = Math.min(SANGUE, this.sangue + dt * 1.2 * (1 - (this.fome || 0) * .7));
    if (this.bolsa > 0) { const q = Math.min(this.bolsa, dt * 45); this.bolsa -= q; this.sangue = Math.min(SANGUE, this.sangue + q); } this.adre = Math.max(0, this.adre - dt); this.zonzo = Math.max(0, (this.zonzo || 0) - dt); this.folego = Math.max(0, (this.folego || 0) - dt); this.alivio = Math.max(0, this.alivio - dt); this.susto = chega(this.susto, 0, .35, dt);
    let base = 0; for (const f of this.F) base += f.sev * (1 - f.cur * .55) * (f.tipo == 'queimado' ? .5 : .28); for (const k in this.P) { const p = this.P[k]; if (p.osso) base += p.tala ? .16 : .4; if (p.torn) base += .1; } this.dor = chega(this.dor, lim(base) * (this.alivio > 0 ? .25 : 1), this.alivio > 0 ? .5 : .06, dt); this.apaga = Math.max(0, this.apaga - dt);
    // perdeu 15%: pálido e fraco. 30%: visão escurece. 40%: desmaia. metade: morre
    const fr = this.frac, alvo = lim((fr - .56) / .22) * (this.apaga > 0 ? 0 : 1) * (1 - Math.max(0, this.dorS - .8) * .8); this.cons = chega(this.cons, alvo, alvo < this.cons ? (this.apaga > 0 ? 6 : .5) : .28, dt); if (!this.desmaio && this.cons < .1) { this.desmaio = 1; this.mudou = 1; } else if (this.desmaio && this.cons > .3) { this.desmaio = 0; this.mudou = 1; } if (fr < .5) this.morre('sangue');
  }
  // dor que ele sente agora: a adrenalina segura no começo
  get dorS() { return this.dor * (this.adre > 0 ? .45 : 1); }
  get fraco() { return lim((.88 - this.frac) / .3); }
  perna(k) { const p = this.P[k]; if (p.perdeu) return 1; const F = this.F.reduce((s, f) => s + (f.parte == k ? f.sev * (1 - f.cur * .4) : 0), 0); return p.osso ? (p.tala ? .55 : 1) : lim(F * .8, 0, .8) * (this.alivio > 0 ? .6 : 1); }
  get anda() { const a = this.perna('pernaE'), b = this.perna('pernaD'), m = Math.max(a, b), q = this.P.pernaE.perdeu || this.P.pernaD.perdeu || (this.P.pernaE.osso && !this.P.pernaE.tala) || (this.P.pernaD.osso && !this.P.pernaD.tala); return { manca: m > .18 ? m : 0, lado: a > b ? -1 : 1, rasteja: q || a > .75 && b > .75, passo: lim(1 - m * .65 - this.fraco * .45 - (this.fome || 0) * .20 - this.dorS * .15 - lim((this.folego || 0) * .2, 0, .4), .16, 1) }; }
  braco(k) { const p = this.P[k]; if (p.perdeu) return 1; const F = this.F.reduce((s, f) => s + (f.parte == k ? f.sev * (1 - f.cur * .4) : 0), 0); return p.osso ? (p.tala ? .5 : 1) : lim(F * .8, 0, .8) * (this.alivio > 0 ? .55 : 1); }
  // pancada que não furou: capacete ou placa segurou. Tonteira ou falta de ar
  abala(p, k) { this.dor = lim(this.dor + k * .22); this.susto = lim(this.susto + k * .4); this.adre = Math.max(this.adre, 5); if (p == 'cabeca') { this.zonzo = Math.max(this.zonzo || 0, 1.6 + k * 4); if (this.R() < k * .22) this.cai(3 + this.R() * 6); } else { this.folego = Math.max(this.folego || 0, 1.2 + k * 2.6); } this.mudou = 1; }
  // quanto a mira treme: braço, dor, fraqueza e susto
  get treme() { return lim(lim((this.zonzo || 0) * .22) * .8 + lim((this.folego || 0) * .3) * .7 + this.braco('bracoD') * .8 + this.braco('bracoE') * .6 + this.dorS * .5 + this.fraco * .6 + (this.fome || 0) * .28 + this.susto * .3, 0, 2); }
  pior(parte) { let r = null, m = -1; for (const f of this.F) if (!parte || f.parte == parte) { const v = this.vazDe(f); if (v > m) { m = v; r = f; } } return r; }
  // o que falta fazer, do mais urgente ao que pode esperar
  precisa() { const L = []; if (this.morto) return L; for (const k in this.P) { const g = REGIAO[k], p = this.P[k]; let v = 0; for (const f of this.F) if (f.parte == k && f.cur < .5) v += this.vazDe(f); if (g.membro && !p.torn && v > 4) L.push({ item: 'torniquete', parte: k, u: 60 + v * 3 }); const ab = this.F.some(f => f.parte == k && f.cur < .5 && f.vaz > .15); if (ab) L.push({ item: 'curativo', parte: k, u: v > .5 ? 40 + v * 3 : 12 }); if (p.osso && !p.tala && !p.perdeu) L.push({ item: 'tala', parte: k, u: 10 }); } if (this.frac < .8 && !(this.bolsa > 0)) L.push({ item: 'bolsa', parte: this.P.bracoE.osso ? 'bracoD' : 'bracoE', u: this.frac < .68 ? 50 : 20 }); if (this.dor > .35 && this.alivio <= 0) L.push({ item: 'remedio', parte: 'pernaE', u: 8 + this.dor * 10 }); return L.sort((a, b) => b.u - a.u); }
  // aplica. hab 0 a 1: quem não sabe aperta mal. Devolve se ajudou
  trata(item, parte, hab = 1) {
    const g = REGIAO[parte], p = this.P[parte], F = this.F.filter(f => f.parte == parte); this.mudou = 1; if (item == 'torniquete') { if (!g?.membro) return 0; p.torn = 1; p.tornT = this.t; if (hab < .5 && this.R() > hab * 1.4) { p.torn = 0; return 0; } this.susto = lim(this.susto + .3); return F.length ? 1 : 0; }
    if (item == 'curativo') { let n = 0; for (const f of F) if (f.cur < .5 * hab) { const k = g.membro ? f.art && !p.torn ? .6 : .97 : parte == 'cabeca' ? .9 : f.art ? .35 + .5 * hab * hab : .5 + .45 * hab; f.cur = k * (.55 + .45 * hab); n = 1; } return n; } if (item == 'tala') { if (!p?.osso || p.tala) return 0; p.tala = 1; return 1; } if (item == 'bolsa') { const n = this.sangue < SANGUE * .97; this.bolsa = (this.bolsa || 0) + 1000; return n ? 1 : 0; } if (item == 'remedio') { this.alivio = 150; this.susto *= .3; return this.dor > .15 ? 1 : 0; } return 0;
  }
  // frase curta para quem verifica o corpo
  estado() { if (this.morto) return 'Sem vida'; const v = this.vazao, L = []; L.push(this.desmaio ? 'Desmaiado, respira' : 'Acordado'); L.push(v > 9 ? 'sangra muito' : v > 2.5 ? 'sangra' : v > .4 ? 'sangra pouco' : this.F.length ? 'sangue estancado' : 'sem ferimento'); if (this.frac < .72) L.push('muito pálido'); else if (this.frac < .85) L.push('pálido'); return L.join(', '); }
}
