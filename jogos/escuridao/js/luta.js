// Escuridão · luta: turno do jogador (LUTAR, ALMAS, ITEM, POUPAR), turno do chefe (desviar com três almas) e tudo que aparece na tela.
'use strict';
const BOTOES = [{ n: 'LUTAR', c: '#ff8a2a' }, { n: 'ALMAS', c: '#ff8a2a' }, { n: 'ITEM', c: '#ff8a2a' }, { n: 'POUPAR', c: '#4a4a55' }];
const retBotao = i => ({ x: 32 + i * 147, y: 432, w: 135, h: 42 });
const CAIXA_MENU = { x: 32, y: 250, w: 576, h: 132 };
const PODER = ['INVESTIDA', 'TIRO', 'ESCUDO'], RECARGA = [.8, .24, 2.3];
const ITENS = {
  agua: { n: 'Copo d\'água', q: 2, d: 'Cura 24 de quem está pior.', f: 0 }, coberta: { n: 'Casaco dela', q: 1, d: 'Metade do dano no próximo ataque.', f: 0 },
  recado: { n: 'Recado da mãe', q: 1, d: 'Cura 16 de todas.', f: 1 }, fosforo: { n: 'Fósforo', q: 1, d: 'Acende de novo uma alma apagada.', f: 2 },
  foto: { n: 'Foto dos dois', q: 1, d: 'Mais 50 de LUZ.', f: 3 }, laco: { n: 'Laço verde', q: 1, d: 'Cura tudo e enche a LUZ. Uma vez só.', f: 6 }
};
class Luta {
  constructor(ch, o = {}) {
    this.ch = ch; this.o = o; this.fase = ch.fase; this.hpM = this.hp = ch.hp; this.t = 0; this.turno = 0; this.f = 0; this.fA = 0; this.dor = 0; this.k = 0; this.formaI = o.forma || 0; this.usaForma();
    const n = Math.min(this.fase, 6); this.almas = [34, 30, 26].map(b => ({ hp: b + n * 3, m: b + n * 3 })); this.at = 1; this.luz = o.luz ?? 20; this.itens = {}; for (const k in ITENS) if (n >= ITENS[k].f) this.itens[k] = ITENS[k].q;
    this.cx = { ...CAIXA_MENU }; this.cxA = { ...CAIXA_MENU }; this.a = { x: 320, y: 316, vx: 0, vy: 0, inv: 0, cd: [0, 0, 0], dash: 0, dx: 0, dy: -1, esc: 0, chao: false, corda: 1 };
    this.balas = []; this.tiros = []; this.cos = []; this.num = []; this.golpes = []; this.modo = 'nada'; this.ui = null; this.sel = 0; this.enc = 0; this.def = 1; this.fim = false; this.balao = null; this.flash = 0; this.stats = { dano: 0, turnos: 0, raspa: 0 };
  }
  usaForma() { const c = this.ch, f = c.formas ? c.formas[this.formaI] : c; this.F = f; this.hpM = this.hp = Math.round(f.hp * nivel().vida); this.saco = []; this.visto = 0; this.ult = false; this.virou = false; this.fA = f.f0 || 0; }
  // ---- limites da caixa por dentro ----
  get E() { return this.cx.x + 4; } get D() { return this.cx.x + this.cx.w - 4; } get T() { return this.cx.y + 4; } get B() { return this.cx.y + this.cx.h - 4; } get CX() { return this.cx.x + this.cx.w / 2; } get CY() { return this.cx.y + this.cx.h / 2; }
  // a dificuldade mudou no meio da luta: a vida do chefe se ajusta e continua na mesma altura
  nivelou() { const m = Math.round(this.F.hp * nivel().vida); if (this.hp > 0) this.hp = Math.max(1, Math.round(this.hp / this.hpM * m)); this.hpM = m; }
  caixa(w, h, x = 320, base = 382) { this.cxA = { x: x - w / 2, y: base - h, w, h }; }
  get dano() { return this.F.dano + (Jogo.pesadelo ? 4 : 0); }
  vivas() { return this.almas.map((a, i) => a.hp > 0 ? i : -1).filter(i => i >= 0); }

  // ================= roteiro da luta =================
  async roda() {
    try {
      await espera(.3, true); if (this.F.abre && !this.o.rapido) for (const s of this.F.abre) await this.narra(s); if (this.F.roteiro) return await this.F.roteiro(this);
      for (; ;) {
        await this.jogador(); if (this.fim) return; if (this.hp <= 0 && this.ult) return await this.vence();
        if (!this.virou && this.hp <= this.hpM / 2) await this.vira();
        const u = this.hp <= 0 && !this.ult; if (u) { this.ult = true; this.hp = 1; for (const s of this.F.txUltimo || ['* Não acabou.']) await this.narra(s); }
        await this.chefe(u ? this.F.ultimo : null); if (this.fim) return; if (u) { this.hp = 0; return await this.vence(); }
      }
    } catch (e) { console.error(e); throw e; }
  }
  async vira() { this.virou = true; this.fA = 1; Som.furia(); Som.fx(this.F.grito || 'rugido1', 1); FX.treme(9); FX.clarao(this.F.cor || '#fff', .5, .6); for (const s of this.F.txVira || []) await this.narra(s); }
  async vence() {
    if (this.ch.formas && this.formaI < this.ch.formas.length - 1) { await this.F.troca(this); this.formaI++; this.usaForma(); this.turno = 0; this.k = 0; if (FX.velAlvo) await FX.clareia(1.2); if (this.F.roteiro) return await this.F.roteiro(this); if (this.F.abre) for (const s of this.F.abre) await this.narra(s); return await this.roda2(); }
    this.modo = 'fim'; Som.para(.3); this.dor = .8; Som.fx('dano_chefe'); FX.treme(10); await espera(1.1, true);
    for (const s of this.F.morte || []) await this.diz(s, true); Som.fx('morre'); FX.clarao('#fff', .8, .7); await anima(2.9, k => { this.k = k; if (Math.random() < .3) FX.treme(3); }, true); await espera(.6, true);
    this.fim = true; this.o.venceu(this);
  }
  async roda2() { this.o.rapido = true; return await this.roda(); }

  // ================= turno do jogador =================
  async jogador() {
    this.turno++; this.stats.turnos++; this.modo = 'menu'; this.cxA = { ...CAIXA_MENU }; const F = this.F; this.texto = new Letreiro(this.ult ? '* Falta só mais um pouco.' : F.txt[(this.turno - 1) % F.txt.length], 530, 30);
    for (; ;) {
      this.modo = 'menu'; const b = await this.pede({ tipo: 'botoes' });
      if (b === 0) { await this.lutar(); return; }
      if (b === 1) { const l = this.listaAlmas(), i = await this.pede({ tipo: 'lista', l }); if (i < 0) continue; await l[i].f(); return; }
      if (b === 2) { const ks = Object.keys(this.itens).filter(k => this.itens[k] > 0), l = ks.map(k => ({ n: ITENS[k].n + (this.itens[k] > 1 ? ' x' + this.itens[k] : ''), d: ITENS[k].d, off: k === 'fosforo' && this.vivas().length === 3 })); if (!l.length) { this.texto = new Letreiro('* Os bolsos estão vazios.', 530, 30); Som.fx('nega'); continue; } const i = await this.pede({ tipo: 'lista', l }); if (i < 0) continue; await this.usa(ks[i]); return; }
      Som.fx('nega'); this.poupou = (this.poupou || 0) + 1; this.texto = new Letreiro(['* O botão está riscado de caneta.\n* Não dá para poupar o que mora dentro de você.', '* Você aperta de novo.\n* A tinta está seca faz 2 meses.', '* DETERMINAÇÃO: Para de apertar isso.', '* ...', '* FORÇA: EU GOSTO DESSE BOTÃO. ELE É TEIMOSO.'][Math.min(4, this.poupou - 1)], 530, 30);
    }
  }
  pede(ui) { if (ui.tipo !== 'botoes') this.selL = 0; return new Promise(ok => { this.ui = { ...ui, ok }; }); }
  responde(v) { const u = this.ui; this.ui = null; u.ok(v); }
  async narra(s, o = {}) { this.modo = 'texto'; this.cxA = { ...CAIXA_MENU }; this.texto = new Letreiro(s, 530, 30, o.voz); await new Promise(ok => { this.ui = { tipo: 'texto', ok }; }); }
  listaAlmas() {
    const v = i => this.almas[i].hp > 0, l = [{ n: 'Encarar', d: 'Grátis. Olha de frente: +12 de LUZ' + (this.enc < 3 ? ' e enfraquece.' : '.'), c: '#fff', f: () => this.encarar() }];
    l.push({ n: 'Golpe da Força', p: 45, d: 'Um soco só. Dói muito.', c: COR.forca, off: !v(0), f: () => this.golpe() }, { n: 'Não Desistir', p: 40, d: 'Reacende as apagadas com metade da vida.', c: COR.det, off: !v(1) || this.vivas().length === 3, f: () => this.reacende() }, { n: 'Luz Quente', p: 35, d: `Cura ${this.curaLuz()} de cada alma acesa.`, c: COR.esp, off: !v(2), f: () => this.luzQuente() });
    if (this.fase >= 2) l.push({ n: 'As Três Juntas', p: 100, d: 'O coração inteiro, de uma vez.', c: COR.luz, off: this.vivas().length < 3, f: () => this.uniao() }); for (const q of l) if (q.p > this.luz) q.off = true; return l;
  }
  curaLuz() { return 13 + this.fase * 2; }
  async encarar() { const e = this.F.encarar, i = Math.min(this.enc, e.length - 1); this.enc++; this.ganha(12); if (this.enc <= 3) this.def += .1; for (const s of [].concat(e[i])) await this.narra(s); if (this.enc <= 3) await this.narra('* Olhar de frente dói menos agora.\n* O ataque de vocês subiu 10%.'); }
  async golpe() { this.luz -= 45; await this.narra('* FORÇA: SAI DA FRENTE!'); this.modo = 'golpe'; Som.fx('carrega', .7, 1.3); await espera(.7, true); await this.acerta(0, (52 + this.fase * 9) * (.95 + R() * .1), true); await espera(.6, true); }
  async reacende() { this.luz -= 40; this.almas.forEach(a => { if (a.hp <= 0) a.hp = Math.ceil(a.m / 2); }); Som.fx('fogo'); Som.fx('refaz', .7); FX.clarao(COR.det, .5, .5); await this.narra('* DETERMINAÇÃO: Levanta. Ainda não.\n* A luz voltou.'); }
  async luzQuente() { this.luz -= 35; const c = this.curaLuz(); this.almas.forEach((a, i) => { if (a.hp > 0) this.cura(i, c); }); Som.fx('cura'); FX.clarao(COR.esp, .5, .4); await this.narra(`* ESPERANÇA: Chega perto. Assim, ó.\n* Cada alma acesa recuperou ${c}.`); }
  async uniao() { this.luz -= 100; await this.narra('* As três batem no mesmo ritmo.\n* É o ritmo do coração dela.'); this.modo = 'golpe'; Som.fx('uniao'); this.unida = 1; await anima(.88, k => { this.uniK = k; }, true); FX.clarao('#fff', .9, 1); FX.treme(16); this.uniK = 0; await this.acerta(3, 150 + this.fase * 14, true); await espera(.9, true); }
  async usa(k) {
    this.itens[k]--; const v = this.vivas(); let s;
    if (k === 'agua') { const i = v.sort((a, b) => this.almas[a].hp / this.almas[a].m - this.almas[b].hp / this.almas[b].m)[0]; this.cura(i, 24); Som.fx('sede'); s = `* Água. Simples assim.\n* ${ALMAS[i].id === 'det' ? 'DETERMINAÇÃO' : ALMAS[i].nome} recuperou 24.`; }
    if (k === 'coberta') { this.capa = 1; Som.fx('escudo'); s = '* Ainda tem o cheiro dela.\n* O próximo ataque vai doer metade.'; }
    if (k === 'recado') { v.forEach(i => this.cura(i, 16)); Som.fx('mensagem'); s = '* "Filho, deixei comida na porta. Te amo."\n* Todas recuperaram 16.'; }
    if (k === 'fosforo') { const i = this.almas.findIndex(a => a.hp <= 0); this.almas[i].hp = this.almas[i].m; Som.fx('fogo'); s = '* Um risco, uma luz.\n* A alma apagada voltou inteira.'; }
    if (k === 'foto') { this.ganha(50); Som.fx('luz', .7); s = '* Vocês dois no festival, de boca cheia.\n* Ganhou 50 de LUZ.'; }
    if (k === 'laco') { this.almas.forEach(a => { a.hp = a.m; }); this.luz = 100; Som.fx('luz'); FX.clarao(COR.luz, .8, .7); s = '* Você amarra o laço verde no pulso.\n* De repente, não está mais tão escuro.'; }
    await this.narra(s);
  }
  cura(i, n) { const a = this.almas[i], g = Math.min(n, a.m - a.hp); a.hp += g; if (g) this.num.push({ s: '+' + g, x: 90 + i * 194, y: 392, c: '#8dff9a', t: 0 }); }
  ganha(n) { this.luz = Math.min(100, this.luz + n); }
  async lutar() {
    this.modo = 'mira'; const v = embaralha(this.vivas()); let at = 0; this.mira = v.map((i, k) => { at += k ? entre(.16, .42) : 0; return { i, x: 588 + at * 430, v: entre(390, 470) + this.fase * 12, r: null }; }); this.miraT = 0;
    await ate(() => this.mira.every(m => m.r !== null), true); await espera(.15, true); this.modo = 'golpe';
    for (const m of this.mira.slice().sort((a, b) => a.i - b.i)) { if (m.r <= 0) continue; await this.acerta(m.i, ([17, 13, 10][m.i] + this.fase * 2.2) * m.r * (.94 + R() * .12)); await espera(.24, true); } if (this.mira.every(m => m.r <= 0)) { this.num.push({ s: 'ERROU', x: 320, y: 110, c: '#999', t: 0 }); await espera(.5, true); } await espera(.35, true); this.mira = null;
  }
  async acerta(i, d, grande) {
    d = Math.max(1, Math.round(d * this.def * (Jogo.pesadelo ? .92 : 1) * (this.o.fraco || 1))); this.golpes.push({ i, t: 0, x: 320 + entre(-46, 46), y: 105 + entre(-22, 22), g: grande }); Som.fx(i > 2 ? 'explode' : 'corte' + (i + 1)); await espera(.16, true);
    this.hp = Math.max(0, this.hp - d); this.dor = grande ? .8 : .45; FX.para(grande ? .13 : .05); Som.fx('dano_chefe', grande ? 1 : .55, 1 + R() * .15); FX.treme(grande ? 13 : 5); this.num.push({ s: String(d), x: 320 + (i - 1) * 74, y: 92, c: i > 2 ? COR.luz : ALMAS[i].c, t: 0, g: grande }); FX.estouro(320, 110, grande ? 60 : 16, i > 2 ? COR.luz : ALMAS[i].c, 260, 4, .8); if (!grande) this.ganha(2);
  }

  // ================= turno do chefe =================
  proximo() { const F = this.F, l = F.at.concat(this.virou ? F.furia || [] : []); if (this.virou && !this.jaF) { this.jaF = 1; this.saco = embaralha(l.filter(a => a !== this.ultAt)); if (F.furia) { this.saco = this.saco.filter(a => !F.furia.includes(a)); this.saco.push(...embaralha(F.furia)); } } if (!this.saco.length) this.saco = this.visto++ ? embaralha(l) : l.slice().reverse(); let a = this.saco.pop(); if (a === this.ultAt && this.saco.length) { const b = this.saco.pop(); this.saco.push(a); a = b; } return this.ultAt = a; }
  async chefe(at) {
    at = at || this.proximo(); this.at0 = at; const F = this.F; this.modo = 'turno'; this.balas = []; this.tiros = []; this.cos = []; this.grav = null; this.cordas = null; this.espelho = false; this.inv = false; this.escuro = 0; this.recorte = !!at.recorte; this.luzT = 0; const [w, h, x] = at.cx; this.caixa(w, h, x);
    const a = this.a; Object.assign(a, { x: 320, y: 382 - h / 2, vx: 0, vy: 0, inv: 0, dash: 0, esc: 0, cd: [0, 0, 0], corda: 1 }); if (this.almas[this.at].hp <= 0) this.at = this.vivas()[0];
    const fl = at.fala || (F.falas && F.falas[(this.turno - 1) % F.falas.length]); if (fl && !this.o.mudo) await this.diz(fl); else await espera(.35, true);
    this.modo = 'desvia'; this.a.x = this.CX; this.a.y = this.CY; if (at.antes) at.antes(this); const d = this.virou || this.ult || Jogo.pesadelo ? 1 : 0, m = this.junta(at.g(this, d)); await ate(() => m.fim || this.fim, true); if (this.fim) return new Promise(() => {});
    this.cos = []; for (const b of this.balas) b.some = .25; await espera(.28, true); this.balas = []; this.tiros = []; this.grav = this.cordas = null; this.espelho = this.inv = false; this.escuro = 0; this.capa = 0; this.cx.ang = 0; this.ganha(3);
  }
  junta(g) { const c = { g, t: 0, fim: false }; this.cos.push(c); return c; }
  async diz(s, firme) { const [q, r] = Array.isArray(s) ? s : [null, s]; this.balao = { l: new Letreiro(r, 168, 24, q || this.F.voz, 34), q, t: 0 }; await ate(() => { const b = this.balao; if (!b) return true; if (b.l.pronto && (b.t += 1 / 60) > (firme ? 1.7 : .9) + r.length * .012) return true; if (Tecla.ap('a') || Tecla.toque) { if (b.l.pronto) return true; b.l.pula(); } return false; }, true); this.balao = null; }
  bala(o) { const b = Object.assign({ x: 0, y: 0, vx: 0, vy: 0, r: 5, t: 0, ang: 0, atr: 0, fora: 60 }, o); if (b.hp === undefined) b.hp = b.r <= 6 && !b.w && !b.fura && !b.luz ? 1 : 0; this.balas.push(b); return b; }
  mira1(x, y, v, desv = 0) { const a = Math.atan2(this.a.y - y, this.a.x - x) + desv; return { vx: cos(a) * v, vy: sen(a) * v, ang: a }; }
  // raio com aviso: linha fina piscando, depois o estouro
  raio(x, y, ang, larg, av = .7, dur = .45, o = {}) { Som.fx('aviso', .7); return this.bala(Object.assign({ x, y, ang, comp: 900, larg, av, dur, fura: 1, hp: 0, fora: 1e4, vida: av + dur, raio: 1, des: desRaio, w: 1, h: 1, toca(b, s) { if (b.t < b.av) return false; const dx = s.x - b.x, dy = s.y - b.y, c = cos(b.ang), n = sen(b.ang), l = dx * c + dy * n, p = Math.abs(-dx * n + dy * c); return l > (b.dois ? -b.comp : 0) && l < b.comp && p < b.larg / 2 + 3; }, upd(b, dt) { if (!b.foi && b.t >= b.av) { b.foi = 1; Som.fx(b.som || 'raio', .5); FX.treme(b.larg / 9); if (b.aoSoltar) b.aoSoltar(b); } } }, o)); }
  faixaV(x, larg, av, dur, o) { return this.raio(x, this.T - 200, Math.PI / 2, larg, av, dur, { comp: 1000, ...o }); }
  faixaH(y, larg, av, dur, o) { return this.raio(this.E - 200, y, 0, larg, av, dur, { comp: 1100, ...o }); }
  anel(x, y, n, v, o = {}, a0 = 0) { for (let i = 0; i < n; i++) { const a = a0 + i / n * PI2; this.bala({ x, y, vx: cos(a) * v, vy: sen(a) * v, ang: a, ...o }); } }

  tocou(b, s) { if (b.toca) return b.toca(b, s); if (b.w) { let dx = s.x - b.x, dy = s.y - b.y; if (b.ang && b.gira !== 0) { const c = cos(-b.ang), n = sen(-b.ang), q = dx * c - dy * n; dy = dx * n + dy * c; dx = q; } const mx = Math.max(0, Math.abs(dx) - b.w / 2), my = Math.max(0, Math.abs(dy) - b.h / 2); return mx * mx + my * my < 16; } const r = b.r + 4; return (s.x - b.x) ** 2 + (s.y - b.y) ** 2 < r * r; }
  troca(i) { if (i === this.at || this.almas[i].hp <= 0 || this.a.trava > 0) return; this.at = i; this.a.trava = .1; Som.fx('troca', .6); FX.estouro(this.a.x, this.a.y, 10, ALMAS[i].c, 120, 3, .35); }
  proxAlma() { for (let k = 1; k < 3; k++) { const i = (this.at + k) % 3; if (this.almas[i].hp > 0) return this.troca(i); } }

  updAlma(dt) {
    const a = this.a, A = this.at, m = direcao(); if (this.inv) { m.x *= -1; m.y *= -1; } a.inv = Math.max(0, a.inv - dt); a.trava = Math.max(0, (a.trava || 0) - dt); for (let i = 0; i < 3; i++) a.cd[i] = Math.max(0, a.cd[i] - dt);
    if (Tecla.ap('b')) this.proxAlma(); for (let i = 0; i < 3; i++) if (Tecla.ap('n' + (i + 1))) this.troca(i);
    if (m.x || m.y) { a.dx = m.x; a.dy = m.y; } const l = Math.hypot(a.dx, a.dy) || 1; let v = [186, 180, 172][A];
    if (A === 0 && Tecla.ap('a') && a.cd[0] <= 0) { a.dash = .17; a.cd[0] = RECARGA[0]; a.ddx = a.dx / l; a.ddy = a.dy / l; Som.fx('investida', .6); }
    if (A === 1 && Tecla.seg.a) { v *= .62; if (a.cd[1] <= 0) { a.cd[1] = RECARGA[1]; this.tiros.push({ x: a.x, y: a.y - 8 }); Som.fx('tiro', .5, 1 + R() * .08); } }
    if (A === 2 && Tecla.ap('a') && a.cd[2] <= 0) { a.esc = .55; a.cd[2] = RECARGA[2]; this.escN = 0; this.luzT = 1.1; Som.fx('escudo', .6); } a.esc = Math.max(0, a.esc - dt);
    if (a.dash > 0) { a.dash -= dt; a.x += a.ddx * 640 * dt; a.y += a.ddy * 640 * dt; a.vy = 0; FX.po({ x: a.x, y: a.y, c: COR.forca, s: 8, v: .25, cam: 1 }); }
    else if (this.cordas) { a.x += m.x * v * dt; const n = this.cordas.length; if (Tecla.ap('cima')) a.corda = Math.max(0, a.corda - 1); if (Tecla.ap('baixo')) a.corda = Math.min(n - 1, a.corda + 1); a.y += (this.cordas[a.corda] - a.y) * Math.min(1, dt * 26); }
    else if (this.grav) { // com gravidade: anda no chão e pula para o lado contrário
      const g = this.grav, hor = g.x === 0, s = hor ? g.y : g.x, quer = hor ? m.y * s < -.4 : m.x * s < -.4; if (hor) a.x += m.x * v * dt; else a.y += m.y * v * dt; const lim2 = hor ? (s > 0 ? this.B - 8 : this.T + 8) : (s > 0 ? this.D - 8 : this.E + 8), pos = hor ? a.y : a.x; a.chao = Math.abs(pos - lim2) < 1.5;
      if (a.chao && quer && !a.pulou) { a.vy = -350 * s; a.pulou = true; a.chao = false; } if (!quer) { a.pulou = false; if (a.vy * s < -90) a.vy = -90 * s; } a.vy += (g.f || 850) * s * dt * (a.vy * s > 0 ? 1.15 : 1); if (hor) a.y += a.vy * dt; else a.x += a.vy * dt;
    } else { a.x += m.x * v * dt; a.y += m.y * v * dt; }
    if (this.puxa) { a.x += this.puxa.x * dt; a.y += this.puxa.y * dt; }
    const ox = a.x, oy = a.y; a.x = lim(a.x, this.E + 8, this.D - 8); a.y = lim(a.y, this.T + 8, this.B - 8); if (this.grav && (ox !== a.x || oy !== a.y)) if (this.grav.x === 0 ? oy !== a.y : ox !== a.x) a.vy = 0;
  }
  updBalas(dt) {
    const a = this.a, cl = this.espelho ? { x: 2 * this.CX - a.x, y: a.y } : null;
    for (const s of this.tiros) { s.y -= 560 * dt; if (s.y < this.T - 6 && !s.saiu) { s.saiu = 1; if (!this.ult && this.hp > 1) { this.hpFrac = (this.hpFrac || 0) + .5 * (this.o.fraco || 1); if (this.hpFrac >= 1) { this.hpFrac--; this.hp = Math.max(1, this.hp - 1); } } } }
    for (const b of this.balas) {
      if (b.some !== undefined) { b.some -= dt; continue; } b.t += dt; if (b.atr > 0) { b.atr -= dt; if (b.updAtr) b.updAtr(b, dt); continue; }
      b.vx += (b.ax || 0) * dt; b.vy += (b.ay || 0) * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.va) b.ang += b.va * dt; if (b.upd) b.upd(b, dt); if (b.vida && b.t > b.vida) b.morta = 1;
      if (b.x < -b.fora || b.x > W + b.fora || b.y < -b.fora || b.y > H + b.fora) b.morta = 1; if (b.morta) continue;
      if (b.hp > 0) for (const s of this.tiros) if (!s.morta && Math.abs(s.x - b.x) < Math.max(b.r, (b.w || 0) / 2) + 5 && Math.abs(s.y - b.y) < Math.max(b.r, (b.h || 0) / 2) + 9) { s.morta = 1; if (--b.hp <= 0) this.racha(b); else { b.pisca = .1; Som.fx('tilinta', .4); } break; } if (b.morta) continue; b.pisca = Math.max(0, (b.pisca || 0) - dt);
      const d = b.w ? 0 : Math.hypot(b.x - a.x, b.y - a.y);
      if (b.luz) { if (d < 16 + b.r) { b.morta = 1; if (b.luz === 2) { this.cura(this.at, 6); Som.fx('mensagem', .7); } else Som.fx('absorve', .7); this.ganha(6); FX.estouro(b.x, b.y, 10, COR.luz, 90, 3, .5); } continue; }
      if (a.esc > 0 && !b.fura && (b.w ? this.tocou({ ...b, w: b.w + 40, h: b.h + 40 }, a) : d < 31 + b.r)) { b.morta = 1; if (this.escN++ < 8) this.ganha(2); Som.fx('absorve', .35, 1 + this.escN * .06); FX.estouro(b.x, b.y, 5, COR.esp, 80, 3, .3); continue; }
      const toque = this.tocou(b, a), t2 = !toque && cl && this.tocou(b, cl);
      if (toque || t2) { if (a.dash > 0) { if (b.hp > 0 || b.quebra) this.racha(b); continue; } if (a.inv <= 0) { this.ferir(b.dano || this.dano); if (!b.fura && !b.w && !b.fica) b.morta = 1; } }
      else if (!b.rasp && a.inv <= 0) { const g = b.w || b.raio ? this.tocou(b.raio ? { ...b, larg: b.larg + 26 } : { ...b, w: b.w + 26, h: b.h + 26 }, a) : d < b.r + 19; if (g) { b.rasp = 1; this.ganha(1); this.stats.raspa++; Som.fx('raspa', .4); this.raspou = .15; } }
    }
    this.balas = this.balas.filter(b => !b.morta && !(b.some <= 0)); this.tiros = this.tiros.filter(s => !s.morta && s.y > this.T - 240); this.raspou = Math.max(0, (this.raspou || 0) - dt); this.luzT = Math.max(0, (this.luzT || 0) - dt);
  }
  racha(b) { b.morta = 1; Som.fx('quebra', .55, 1 + R() * .2); FX.estouro(b.x, b.y, 12, b.cor || '#fff', 170, 4, .5); this.ganha(1); if (b.aoRachar) b.aoRachar(b); }
  ferir(d) {
    const a = this.a; if (this.capa) d = Math.ceil(d / 2); d = Math.max(1, Math.round(d * nivel().dano * (this.o.leve || 1))); const A = this.almas[this.at]; A.hp = Math.max(0, A.hp - d); this.stats.dano += d; a.inv = .95 * nivel().inv; FX.treme(8); FX.clarao(TR.w, .16, .35); FX.para(.07); Som.fx('dano', .8); this.num.push({ s: '-' + d, x: a.x, y: a.y - 26, c: ALMAS[this.at].c, t: 0 });
    if (this.o.imortal) A.hp = Math.max(1, A.hp); if (A.hp > 0) return; const v = this.vivas();
    if (!v.length) { if (!this.recusou) { this.recusou = true; this.almas[1].hp = 6; this.at = 1; a.inv = 2.4; Som.fx('fogo'); Som.fx('refaz', .6); FX.clarao(COR.det, .6, .7); this.num.push({ s: 'MAS ELA SE RECUSOU', x: 320, y: this.T - 34, c: COR.det, t: -.8 }); return; } return this.morre(); }
    Som.fx('caiu', .8); this.num.push({ s: ALMAS[this.at].nome + ' APAGOU', x: 320, y: this.T - 34, c: ALMAS[this.at].c, t: -.6 }); FX.estouro(a.x, a.y, 40, ALMAS[this.at].c, 220, 4, .9); FX.treme(12); this.at = v[0]; a.inv = 1.7;
  }
  morre() { if (this.fim) return; this.fim = true; this.modo = 'morto'; Som.para(.05); this.o.perdeu(this); }

  // ================= quadro =================
  upd(dt) {
    this.t += dt; this.dor = Math.max(0, this.dor - dt); this.f += lim(this.fA - this.f, -dt, dt); if (this.fim && this.modo === 'morto') return; const c = this.cx, A = this.cxA, q = Math.min(1, dt * 13); for (const k of ['x', 'y', 'w', 'h']) c[k] += (A[k] - c[k]) * q;
    if (this.texto) this.texto.upd(dt); if (this.balao) this.balao.l.upd(dt); for (const n of this.num) n.t += dt; this.num = this.num.filter(n => n.t < 1.1); for (const g of this.golpes) g.t += dt; this.golpes = this.golpes.filter(g => g.t < .4);
    if (this.modo === 'desvia') { const v = dt * nivel().vel; for (const k of this.cos.slice()) { k.t -= v; let n = 0; while (!k.fim && k.t <= 0 && n++ < 60) { const r = k.g.next(); if (r.done) k.fim = true; else k.t += r.value || 0; } } this.updAlma(dt); this.updBalas(v); }
    if (this.modo === 'mira') { this.miraT += dt; const ap = Tecla.ap('a') || Tecla.toque; let usou = false; for (const m of this.mira.slice().sort((a, b) => a.x - b.x)) { if (m.r !== null) continue; m.x -= m.v * dt; if (ap && !usou) { usou = true; const d = Math.abs(m.x - 128); m.r = d < 7 ? 1.5 : d < 18 ? 1.2 : d < 42 ? 1 : d < 90 ? .6 : .3; m.b = .3; Som.fx(d < 7 ? 'perfeito' : 'ok', .7); } else if (m.x < 60) { m.r = 0; Som.fx('erra'); } } }
    if (this.ui) this.updUi();
  }
  updUi() {
    const u = this.ui;
    if (u.tipo === 'texto') { if (Tecla.ap('a') || Tecla.toque) { if (this.texto.pronto) this.responde(0); else this.texto.pula(); } else if (Tecla.ap('b')) this.texto.pula(); return; }
    if (u.tipo === 'botoes') { if (Tecla.ap('esq')) { this.sel = (this.sel + 3) % 4; Som.fx('mexe'); } if (Tecla.ap('dir')) { this.sel = (this.sel + 1) % 4; Som.fx('mexe'); } let k = Tecla.ap('a') ? this.sel : -1; for (let i = 0; i < 4; i++) if (dentro(Tecla.toque, retBotao(i))) k = this.sel = i; if (k >= 0) { if (k < 3) Som.fx('ok'); this.responde(k); } return; }
    const n = u.l.length; if (Tecla.ap('b') || (Tecla.toque && Tecla.toque.y > 428)) { Som.fx('volta'); return this.responde(-1); }
    let s = this.selL; if (Tecla.ap('dir') || Tecla.ap('esq')) s ^= 1; if (Tecla.ap('baixo')) s += 2; if (Tecla.ap('cima')) s -= 2; if (s >= 0 && s < n && s !== this.selL) { this.selL = s; Som.fx('mexe'); }
    let k = Tecla.ap('a') ? this.selL : -1; if (Tecla.toque) for (let i = 0; i < n; i++) if (dentro(Tecla.toque, this.retItem(i))) { if (this.selL === i || !document.body.classList.contains('pc')) k = i; this.selL = i; } if (k >= 0) { if (u.l[k].off) Som.fx('nega'); else { Som.fx('ok'); this.responde(k); } }
  }
  retItem(i) { return { x: 48 + (i % 2) * 276, y: 258 + (i >> 1) * 29, w: 268, h: 29 }; }

  des() {
    const c = this.cx, e = { f: this.f, dor: this.dor, fala: this.balao && !this.balao.q && !this.balao.l.pronto ? 1 : 0, ax: this.modo === 'desvia' ? this.a.x : 320, ay: this.modo === 'desvia' ? this.a.y : 330, k: this.k, v: 1 - this.hp / this.hpM }; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); desFundo(this.F.fundo || this.F.mon, this.t, this.f); 
    if (this.k < 1) desMonstro(this.F.mon, this.t, e, 320, 14 + (this.F.dy || 0) - Math.max(0, 232 - c.y) * .22, this.modo === 'desvia' ? .82 : 1);
    if (this.modo !== 'fim') { const v = this.hp / this.hpM; ctx.fillStyle = TR.k; ctx.fillRect(196, 3, 248, 15); linhaT(198, 17, 442, 16, 2, TR.b, 5); this.hpV = this.hpV === undefined ? v : this.hpV + (v - this.hpV) * .06; ctx.fillStyle = TR.b; ctx.fillRect(200, 7, 240 * this.hpV, 7); for (let i = 0; i < 24; i++) if (i / 24 < v) { ctx.fillStyle = TR.w; ctx.fillRect(200 + i * 10, 6 + (hash(i, quadroT(2)) * 3 | 0), Math.min(11, (v - i / 24) * 240 + 1), 7); }  txtB(this.F.nome, 14, 4, 24, '#fff'); }
    for (const g of this.golpes) desGolpe(g); if (this.uniK > 0) for (let i = 0; i < 3; i++) { const a = this.t * 9 + i * 2.094, r = 150 * (1 - this.uniK) + 8; brilho(320 + cos(a) * r, 116 + sen(a) * r * .7, 60 + this.uniK * 60, ALMAS[i].c, .7); desAlma(i, 320 + cos(a) * r, 116 + sen(a) * r * .7, 4); } FX.desPart(0);
    this.desCaixa(); this.desHud(); if (this.balao) this.desBalao();
    for (const n of this.num) { const k = Math.max(0, n.t), y = n.y - Math.min(1, k * 5) * 18 + Math.max(0, k - .2) * 10; ctx.globalAlpha = lim((1.1 - n.t) * 3, 0, 1); txtB(n.s, n.x + (n.s.length < 5 ? (hash(n.x | 0, quadroT(6)) - .5) * 4 : 0), y, n.g ? 24 : n.s.length > 6 ? 13 : 16, n.c, 'center', FONTE_T); ctx.globalAlpha = 1; }
  }
  desCaixa() {
    const c = this.cx, D = this.modo === 'desvia' || this.modo === 'turno'; ctx.save(); if (c.ang) { ctx.translate(this.CX, this.CY); ctx.rotate(c.ang); ctx.translate(-this.CX, -this.CY); } caixa(c.x, c.y, c.w, c.h, 4, this.raspou > 0 ? TR.v : TR.w);
    if (D) {
      ctx.save(); if (this.recorte) { ctx.beginPath(); ctx.rect(this.E, this.T, this.D - this.E, this.B - this.T); ctx.clip(); }
      if (this.atras) this.atras(this); if (this.cordas) for (const y of this.cordas) { linhaT(this.E, y, this.D, y, 3, TR.b, y); } if (this.espelho) { ctx.fillStyle = TR.b; for (let y = this.T; y < this.B; y += 10) ctx.fillRect(this.CX - 1, y, 2, 6); }
      if (this.grav) { const g = this.grav, k = this.t * 1.6 % 1; ctx.fillStyle = TR.a; for (let i = 0; i < 6; i++) { const x = this.E + (i + .5) / 6 * (this.D - this.E), y = this.T + (i + .5) / 6 * (this.B - this.T); if (g.x === 0) ctx.fillRect(x, this.T + (g.y > 0 ? (k + i * .37) % 1 : 1 - (k + i * .37) % 1) * (this.B - this.T - 12), 3, 12); else ctx.fillRect(this.E + (g.x > 0 ? (k + i * .37) % 1 : 1 - (k + i * .37) % 1) * (this.D - this.E - 12), y, 12, 3); } }
      for (const b of this.balas) if (b.raio) desBala(b, this); for (const b of this.balas) if (!b.raio) desBala(b, this); for (const s of this.tiros) if (!s.morta) { ctx.fillStyle = COR.det; ctx.fillRect(s.x - 2 + quadroT(9), s.y - 8, 4, 16); ctx.fillStyle = '#fff'; ctx.fillRect(s.x - 1, s.y - 8, 2, 12); } FX.desPart(1); if (this.modo === 'desvia' || this.modo === 'turno') this.desSoul(); if (this.escuro > 0) this.desEscuro(); ctx.restore();
    } else if (this.modo === 'mira') this.desMira();
    else if (this.ui && this.ui.tipo === 'lista') { const l = this.ui.l; l.forEach((q, i) => { const r = this.retItem(i), on = i === this.selL; if (on) desFig(FIG.alma[1], r.x + 9, r.y + 15, 1); txt(q.n, r.x + 24, r.y + 1, 26, q.off ? '#666' : on ? TR.v : q.c || '#fff'); if (q.p) txt(q.p, r.x + 262, r.y + 2, 24, q.off ? '#666' : COR.luz, 'right'); }); ctx.fillStyle = '#333'; ctx.fillRect(48, 349, 544, 2); txt(l[this.selL].d, 48, 352, 23, '#aaa'); }
    else if (this.texto && (this.modo === 'menu' || this.modo === 'texto')) { this.texto.des(54, 268, '#fff', 33, this.ult ? 1.5 : 0); if (this.modo === 'texto' && this.texto.pronto && (this.t * 3 | 0) % 2) { ctx.fillStyle = '#fff'; ctx.fillRect(582, 362, 10, 5); ctx.fillRect(584, 367, 6, 3); } }
    ctx.restore();
  }
  desSoul() {
    const a = this.a, A = this.at, vis = a.inv <= 0 || (a.inv * 14 | 0) % 2; if (this.espelho && vis) desAlma(A, 2 * this.CX - a.x, a.y, 2, .55); if (a.esc > 0) { const r = 30 + sen(a.esc * 30) * 2; brilho(a.x, a.y, 44, COR.esp, .55); ctx.strokeStyle = COR.esp; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i <= 9; i++) { const q = i / 9 * PI2 + this.t * 2, R1 = r + (hash(i % 9, Math.floor(this.t * 12)) - .5) * 9; ctx[i ? 'lineTo' : 'moveTo'](Math.round(a.x + cos(q) * R1), Math.round(a.y + sen(q) * R1)); } ctx.stroke(); }
    brilho(a.x, a.y, 26, ALMAS[A].c, .35); if (vis) desAlma(A, a.x, a.y, 2); if (this.grav) { ctx.fillStyle = TR.w; const g = this.grav; ctx.fillRect(a.x - 2 + g.x * 13, a.y - 2 + g.y * 13, 4, 4); }
    if (a.cd[A] > 0 && A !== 1) { const k = 1 - a.cd[A] / RECARGA[A]; ctx.fillStyle = '#000a'; ctx.fillRect(a.x - 11, a.y + 13, 22, 4); ctx.fillStyle = ALMAS[A].c; ctx.fillRect(a.x - 10, a.y + 14, 20 * k, 2); }
  }
  desEscuro() { // só se enxerga perto da alma; a ESPERANÇA ilumina mais, e o escudo dela mostra tudo
    const N = Luta.nev || (Luta.nev = document.createElement('canvas')), g = N.getContext('2d'); N.width = W / 4; N.height = H / 4; let r = this.escuro * (this.at === 2 ? 1.55 : 1) + sen(this.t * 9) * 2; g.globalAlpha = this.luzT > 0 ? 1 - Math.min(1, this.luzT * 1.6) : 1; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'destination-out'; const fr = (x, y, r) => { for (const [k, a] of [[1, .35], [.82, .5], [.62, 1]]) { g.globalAlpha = a; g.beginPath(); g.arc(x / 4, y / 4, r * k / 4, 0, PI2); g.fill(); } }; fr(this.a.x, this.a.y, r); for (const b of this.balas) if (b.brilha) fr(b.x, b.y, b.brilha); g.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.beginPath(); ctx.rect(this.E, this.T, this.D - this.E, this.B - this.T); ctx.clip(); ctx.drawImage(N, 0, 0, W, H); ctx.restore(); for (const b of this.balas) if (b.olhos) { ctx.fillStyle = '#fff'; ctx.fillRect(b.x - 5, b.y - 2, 3, 4); ctx.fillRect(b.x + 2, b.y - 2, 3, 4); }
  }
  desMira() { const y0 = 262; ctx.fillStyle = '#fff'; ctx.fillRect(126, y0, 4, 108); ctx.fillStyle = '#ffffff22'; ctx.fillRect(110, y0, 36, 108); ctx.fillStyle = '#ffffff12'; ctx.fillRect(86, y0, 84, 108); for (const m of this.mira) { const y = y0 + m.i * 37; ctx.fillStyle = '#222'; ctx.fillRect(66, y + 15, 526, 3); desAlma(m.i, 50, y + 16, 2); if (m.r === null || m.b > 0) { if (m.r !== null) m.b -= 1 / 60; ctx.fillStyle = m.r !== null ? '#fff' : ALMAS[m.i].c; if (m.x < 590) ctx.fillRect(m.x - (m.r !== null ? 5 : 3), y + 2, m.r !== null ? 10 : 6, 30); } if (m.r !== null) txt(m.r >= 1.5 ? 'PERFEITO' : m.r >= 1.2 ? 'ÓTIMO' : m.r >= 1 ? 'BOM' : m.r > 0 ? 'FRACO' : 'ERROU', 184, y + 4, 24, m.r >= 1.5 ? COR.luz : m.r > .6 ? '#fff' : '#888'); } if (this.miraT < 1.4 && this.turno < 3) { ctx.fillStyle = '#000'; ctx.fillRect(134, 230, 392, 27); txt('Aperte ' + teclaA() + ' quando a barra chegar na linha', 330, 232, 24, '#fff', 'center'); } }
  desHud() {
    this.almas.forEach((a, i) => { const x = 32 + i * 194, on = i === this.at && (this.modo === 'desvia' || this.modo === 'turno'), A = ALMAS[i], v = a.hp > 0; caixa(x, 388, 188, 38, on ? 4 : 3, on ? A.c : TR.b); desAlma(i, x + 15, 406, 2, 1, !v); txt(A.nome, x + 30, 389, 20, v ? '#fff' : '#555'); txt(v ? `${a.hp}/${a.m}` : 'APAGADA', x + 181, 389, 20, !v ? LETRA.off : a.hp <= a.m * .3 && (this.t * 4 | 0) % 2 ? A.c : TR.w, 'right'); ctx.fillStyle = TR.a; ctx.fillRect(x + 30, 410, 88, 9); ctx.fillStyle = A.c; ctx.fillRect(x + 30, 410, Math.ceil(88 * a.hp / a.m), 9); txt(PODER[i], x + 181, 407, 15, on && this.a.cd[i] <= 0 ? TR.w : LETRA.off, 'right'); });
    caixa(7, 248, 18, 180, 3, TR.w); const h = 172 * this.luz / 100; ctx.fillStyle = this.luz >= 100 && (this.t * 6 | 0) % 2 ? '#fff' : COR.luz; ctx.fillRect(11, 424 - h, 10, h); txt('LUZ', 16, 230, 18, COR.luz, 'center'); txt(Math.floor(this.luz), 16, 428, 18, '#fff', 'center');
    BOTOES.forEach((b, i) => { const r = retBotao(i), on = this.ui && this.ui.tipo === 'botoes' && this.sel === i, at = this.modo === 'menu', c = i === 3 ? (on ? LETRA.fraca : TR.b) : on ? TR.v : at ? TR.w : LETRA.off; caixa(r.x, r.y, r.w, r.h, 3, c); if (on) desAlma(1, r.x + 19, r.y + 21, 2); else desIcone(i, r.x + 19, r.y + 21, c); txt(b.n, r.x + 37, r.y + 6, 30, c); if (i === 3) { ctx.strokeStyle = on ? TR.w : LETRA.off; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(r.x + 8, r.y + 30); ctx.lineTo(r.x + 40, r.y + 12); ctx.lineTo(r.x + 60, r.y + 32); ctx.lineTo(r.x + 92, r.y + 11); ctx.lineTo(r.x + 126, r.y + 29); ctx.stroke(); } });
  }
  desBalao() { const b = this.balao, l = b.l, h = l.l.length * 23 + 20, x = b.q ? 28 : 430, y = b.q ? 60 : 44; ctx.fillStyle = '#fff'; ctx.fillRect(x + 4, y, 188, h); ctx.fillRect(x, y + 4, 196, h - 8); ctx.beginPath(); if (b.q) { ctx.moveTo(x + 40, y + h - 2); ctx.lineTo(x + 52, y + h + 16); ctx.lineTo(x + 64, y + h - 2); } else { ctx.moveTo(x + 2, y + 24); ctx.lineTo(x - 18, y + 38); ctx.lineTo(x + 2, y + 44); } ctx.fill(); l.des(x + 13, y + 9, '#000', 23, this.f > .5 && !b.q ? 1.6 : 0); }
}
function desIcone(i, x, y, c) { const q = Pintura._ic || (Pintura._ic = {}), ch = i + c; if (!q[ch]) q[ch] = figura('ic' + ch, [['......cc', '.....ccc', '....ccc.', 'c..ccc..', 'cccc....', '.cc.....', 'cccc....', 'cc..c...'], ['.cc.cc..', 'ccccccc.', 'ccccccc.', '.ccccc.c', '..ccc.cc', '...c.ccc', '......c.', '........'], ['..cccc..', '..c..c..', '.cccccc.', 'cccccccc', 'cc.cc.cc', 'cccccccc', 'cccccccc', '.cccccc.'], ['c......c', '.c....c.', '..c..c..', '...cc...', '...cc...', '..c..c..', '.c....c.', 'c......c']][i], { c }); desFig(q[ch], x, y, 2); }
function desGolpe(g) { // Força: um murro. Determinação: três riscos. Esperança: faíscas. As três juntas: tudo de uma vez
  const k = g.t / .4, c = g.i > 2 ? TR.v : ALMAS[g.i].c, L = g.g ? 190 : 116, q = Math.floor(g.t * 24), l = (X, Y, Z, V, e, c, s) => { ctx.fillStyle = c; const n = Math.ceil(dist(X, Y, Z, V) / 7); for (let i = 0; i <= n; i++) { const a = i / n, w = e * Math.sin(a * Math.PI) * (1 - k * .8) + 1.5; ctx.fillRect(Math.round(mix(X, Z, a) + (hash(i, s, q) - .5) * 5 - w / 2), Math.round(mix(Y, V, a) + (hash(i, s + 1, q) - .5) * 5 - w / 2), Math.ceil(w), Math.ceil(w)); } };
  ctx.save(); ctx.translate(Math.round(g.x), Math.round(g.y));
  if (g.i === 0 || g.i > 2) for (let i = 0; i < 9; i++) { const a = i * .698 + .2, r = L * (.18 + k * .5), z = L * (.4 + k * .55) * (.7 + hash(i, 4) * .5); l(cos(a) * r, sen(a) * r, cos(a) * z, sen(a) * z, g.g ? 15 : 9, i % 2 ? c : TR.w, i); }
  if (g.i === 1 || g.i > 2) for (let i = -1; i <= 1; i++) { const p = Math.min(1, k * 3 - (i + 1) * .3); if (p > 0) { const x = i * 26; l(x + L * .5, -L * .55, x + L * .5 - L * p, -L * .55 + L * 1.1 * p, g.g ? 15 : 10, i ? c : TR.w, i + 9); } }
  if (g.i === 2) for (let i = 0; i < 7; i++) { const a = i * .9 + g.x, r = L * (.15 + hash(i, 7) * .5), X = cos(a) * r, Y = sen(a) * r * .8 - k * 20, z = 16 * (1 - k) * (.6 + hash(i, 8)); l(X - z, Y, X + z, Y, 4, i % 2 ? c : TR.w, i); l(X, Y - z, X, Y + z, 4, i % 2 ? c : TR.w, i + 20); }
  ctx.restore();
}
function desRaio(b, L) { // aviso: listras tortas. depois: um rasgo branco
  const al = lim((b.vida - b.t) * 8, 0, 1), q = quadroT(12), x0 = b.dois ? -b.comp : 0, w = b.comp * (b.dois ? 2 : 1), s = Math.round(b.x + b.y); ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.ang);
  if (b.t < b.av) { const k = b.t / b.av; ctx.fillStyle = k > .7 ? TR.w : TR.b; for (let x = 0; x < w; x += 18) { const o = (hash(x, s, q) - .5) * 4; ctx.fillRect(x0 + x, -b.larg / 2 + o, 12, 2); ctx.fillRect(x0 + x + 5, b.larg / 2 + o - 2, 12, 2); } ctx.fillStyle = TR.a; for (let x = 0; x < w; x += 22) { const h = b.larg * k * .8; ctx.fillRect(x0 + x + (hash(x, s) * 8 | 0), -h / 2, 4, h); } }
  else { const l = b.larg * al; ctx.fillStyle = TR.w; for (let x = 0; x < w; x += 14) { const u = hash(x, s, q) * 7 - 2, v = hash(x, s + 3, q) * 7 - 2; ctx.fillRect(x0 + x, -l / 2 - u, 15, l + u + v); } ctx.fillStyle = TR.b; if (l > 14) for (let x = 0; x < w; x += 40) ctx.fillRect(x0 + x + hash(x, q) * 20, (hash(x, q, 2) - .5) * l * .6, 16, 2); }
  ctx.restore();
}
// bolinhas e barras tortas, três versões de cada
const _bola = new Map();
function bolota(r) { r = lim(Math.round(r / 2), 2, 40); return tres('bola' + r, r * 2 + 5, r * 2 + 5, P => { P.bola(r + 2, r + 2, r, r, TR.w, TR.w); if (r > 4) { P.lin(r, r + 1, r + 3, r - 1, TR.b); P.p(r - 1, r + 4, TR.b); } }, { f: r > 3 ? 1 : 0, fora: null })[quadroT(7, r)]; }
function barraT(w, h, s, c = TR.w) { const q = quadroT(7), hor = w >= h, L = hor ? w : h, E = hor ? h : w, n = Math.max(1, Math.round(L / 11)); ctx.fillStyle = c; for (let i = 0; i < n; i++) { const o = E > 5 ? (hash(i, s, q) - .5) * 4 : (hash(i, s, q) - .5) * 2, g = E > 8 ? hash(i, s, q + 5) * 3 - 1 : 0, a = -L / 2 + i * L / n, d = L / n + 1; if (hor) ctx.fillRect(a, -E / 2 + o, d, E + g); else ctx.fillRect(-E / 2 + o, a, E + g, d); } }
function desBala(b, L) {
  let al = b.some !== undefined ? lim(b.some * 4, 0, 1) : b.atr > 0 ? .3 + .2 * sen(b.t * 20) : b.alfa ?? 1; if (b.des) { if (al < 1) ctx.globalAlpha = al; b.des(b, L); ctx.globalAlpha = 1; return; }
  const cb = b.luz ? TR.v : b.pisca > 0 ? TR.b : TR.w; if (b.luz) raiosT(b.x, b.y, b.r + 8, TR.v, 6, 1);
  if (b.rastro) { ctx.fillStyle = TR.b; for (let k = 1; k < 4; k++) ctx.fillRect(Math.round(b.x - b.vx * .02 * k + (hash(k, quadroT(9)) - .5) * 5), Math.round(b.y - b.vy * .02 * k + (hash(k, 2, quadroT(9)) - .5) * 5), 5 - k, 5 - k); }
  if (b.fig) return desFig(fa(b.fig, cb === TR.w ? '' : cb), b.x, b.y, b.esc || 2, al, b.ang && b.gira !== 0 ? b.ang + (b.a0 || 0) : 0);
  ctx.globalAlpha = al; ctx.fillStyle = cb;
  if (b.txt) { ctx.font = `${b.tam || 26}px ${FONTE}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.save(); ctx.translate(b.x, b.y); ctx.rotate((b.ang || 0) + (b.fundo ? 0 : (quadroT(4, b.txt.length) - 1) * .05)); if (b.fundo) { ctx.fillStyle = TR.k; ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); ctx.fillStyle = cb; } ctx.fillText(b.txt, 0, 1); ctx.restore(); }
  else if (b.w) { ctx.save(); ctx.translate(b.x, b.y); if (b.ang) ctx.rotate(b.ang); barraT(b.w, b.h, Math.round(b.w + b.h), cb); ctx.restore(); }
  else if (b.luz) { ctx.fillStyle = TR.v; const r = Math.round(b.r); ctx.fillRect(b.x - r, b.y - r * .5, r * 2, r); ctx.fillRect(b.x - r * .5, b.y - r, r, r * 2); }
  else { const f = bolota(b.r * 1.1); ctx.drawImage(f, Math.round(b.x - f.width), Math.round(b.y - f.height), f.width * 2, f.height * 2); } ctx.globalAlpha = 1;
}
