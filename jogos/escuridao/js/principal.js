// Escuridão · principal: o laço do jogo, os menus, a pausa e a ordem da história.
'use strict';
// ---------- menu: uma lista de escolhas com uma alma apontando ----------
const Cardapio = {
  l: null, o: null, sel: 0, ok: null, t: 0,
  ret(i) { const o = this.o, c = o.cols || 1, larg = o.larg || 280, alt = o.alt || 34; return { x: (o.centro ? o.x - larg / 2 : o.x) + (i % c) * larg, y: o.y + Math.floor(i / c) * alt, w: larg - 6, h: alt }; },
  upd(dt) {
    this.t += dt; const n = this.l.length, c = this.o.cols || 1; let s = this.sel; if (Tecla.ap('baixo')) s += c; if (Tecla.ap('cima')) s -= c; if (c > 1) { if (Tecla.ap('dir')) s++; if (Tecla.ap('esq')) s--; } else s = (s + n) % n;
    if (s >= 0 && s < n && s !== this.sel) { this.sel = s; Som.fx('mexe'); } let k = Tecla.ap('a') ? this.sel : -1; if (Tecla.toque) for (let i = 0; i < n; i++) if (dentro(Tecla.toque, this.ret(i))) k = this.sel = i;
    if (Tecla.ap('b') && this.o.volta) { Som.fx('volta'); return this.sai(-1); } if (k >= 0) { if (this.l[k].off) Som.fx('nega'); else { Som.fx('ok'); this.sai(k); } }
  },
  sai(k) { const f = this.ok; this.l = this.ok = null; f(k); },
  des() { const o = this.o, cl = o.cor || TR.w; this.l.forEach((e, i) => { const r = this.ret(i), s = i === this.sel, n = typeof e.n === 'function' ? e.n() : e.n, c = e.off ? LETRA.off : e.feito && !s ? LETRA.fraca : s ? e.c || TR.v : cl; if (o.centro) { txtB(n, o.x, r.y, 30, c, 'center'); if (s) { ctx.font = `30px ${FONTE}`; desAlma(1, o.x - ctx.measureText(n).width / 2 - 24, r.y + 16, 2); } } else { txtB(n, r.x + 26, r.y, 28, c); if (s) desAlma(1, r.x + 8, r.y + 16, 2); } }); }
};
function menu(l, o) { return new Promise(ok => { Cardapio.l = l; Cardapio.o = o; Cardapio.sel = lim(o.sel || 0, 0, l.length - 1); Cardapio.ok = ok; Tecla.nova.clear(); }); }

// ---------- pausa ----------
const liga01 = v => v ? 'ligado' : 'desligado', OPCOES = [{ n: () => 'Músicas: ' + liga01(Opc.musica), k: 'musica' }, { n: () => 'Sons: ' + liga01(Opc.sons), k: 'sons' }, { n: () => 'Menos tremor e clarões: ' + liga01(Opc.calmo), k: 'calmo' }, { n: () => 'Dificuldade: ' + NIVEIS[Opc.nivel].n, k: 'nivel' }];
const mudaOpc = k => { if (k === 'nivel') { Opc.nivel = (Opc.nivel + 1) % NIVEIS.length; if (cena instanceof Luta) cena.nivelou(); } else Opc[k] = !Opc[k]; aplicaOpc(); salva(); };
const Pausa = {
  ab: false, guarda: null,
  async abre() {
    this.ab = true; this.guarda = Cardapio.l ? { l: Cardapio.l, o: Cardapio.o, sel: Cardapio.sel, ok: Cardapio.ok } : null; Som.fx('volta', .6); Som.abafa(.55); Tecla.soltaTudo(); let sel = 0;
    for (;;) { const l = [{ n: 'Continuar' }, ...OPCOES, { n: 'Ler o diário' }, { n: 'Sair para o começo' }]; const k = await menu(l, { x: 320, y: 160, larg: 440, alt: 34, centro: 1, sel, volta: 1 }), n = OPCOES.length; if (k <= 0) break; sel = k; if (k <= n) mudaOpc(OPCOES[k - 1].k); else if (k === n + 1) { this.ab = false; await Diario.abre(); this.ab = true; Som.abafa(.55); } else { salva(); try { sessionStorage.setItem('escuridao_aviso', '1'); } catch (e) {} location.reload(); return new Promise(() => {}); } }
    this.ab = false; Som.abafa(0); Tecla.nova.clear(); Tecla.soltaTudo(); if (this.guarda) Object.assign(Cardapio, this.guarda); this.guarda = null;
  },
  des() { ctx.fillStyle = '#000'; ctx.globalAlpha = .86; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; caixa(76, 74, 488, 338, 5); txt('PAUSA', 320, 100, 44, TR.w, 'center'); }
};

// ---------- o laço ----------
let ultimo = 0, parou = false;
function passo(dt) {
  if (Pausa.ab) { if (Tecla.ap('pausa')) { Tecla.nova.clear(); if (Cardapio.l) Cardapio.sai(-1); } else if (Cardapio.l) Cardapio.upd(dt); }
  else if (Diario.ab) Diario.upd(dt);
  else if (FX.parado > 0) FX.parado -= dt;
  else {
    if (Tecla.ap('pausa') && cena && !cena.fim && !cena.titulo && FX.velAlvo < 1) { Pausa.abre(); } else {
      updEsperas(dt); if (cena && !Diario.ab) cena.upd(dt); if (!Diario.ab) { const f = Fala.aberta; if (f) Fala.upd(dt); if (Cardapio.l && !f && !Pausa.ab) Cardapio.upd(dt); } if (cena && !cena.titulo) Jogo.tempo += dt;
    }
  }
  FX.upd(FX.parado > 0 ? 0 : dt); Tecla.fimQuadro();
}
function desenha() {
  FX.comeca(); ctx.fillStyle = '#000'; ctx.fillRect(-30, -30, W + 60, H + 60); const livro = Diario.ab;
  if (livro) Diario.des(); else { if (cena) cena.des(); Fala.des(); if (Cardapio.l && !Pausa.ab) Cardapio.des(); } FX.termina(); if (Pausa.ab) { Pausa.des(); if (Cardapio.l) Cardapio.des(); }
}
function laco(t) { const dt = Math.min(.05, (t - ultimo) / 1000 || 0); ultimo = t; try { passo(dt); desenha(); } catch (e) { if (!parou) console.error(e); parou = true; } requestAnimationFrame(laco); }
document.addEventListener('visibilitychange', () => { const a = Som.ac; if (a) document.hidden ? a.suspend() : a.resume(); if (document.hidden) { salva(); Tecla.soltaTudo(); } });

// ---------- tela inicial ----------
class Titulo {
  constructor() { this.t = 0; this.titulo = true; }
  upd(dt) { this.t += dt; }
  des() {
    desCidade(this.t, { sentado: Jogo.fim ? 3 : 2 }); if (this.esconde) return; if (this.nivel && Cardapio.l) { txtB('QUAL DIFICULDADE?', 320, 60, 44, TR.w, 'center'); const v = NIVEIS[Cardapio.sel]; caixa(16, 366, 608, 98, 4); (v ? v.d + '\nDá para trocar depois, na pausa.' : 'Voltar para o começo.').split('\n').forEach((s, i) => txt(s, 38, 376 + i * 27, 26, i === 2 ? LETRA.fraca : TR.w)); return; } const s = 'ESCURIDÃO', q = quadroT(3); ctx.font = `44px ${FONTE_T}`; const w = ctx.measureText('E').width; for (let i = 0; i < s.length; i++) { const y = 42 + (hash(i, 3) - .5) * 12 + (hash(i, q) - .5) * 2, x = 320 + (i - (s.length - 1) / 2) * (w + 4); txtB(s[i], x, y, 44, i === 4 ? TR.v : TR.w, 'center', FONTE_T); }
    txtB('Sakamoto to Yakamatsu', 320, 112, 28, LETRA.fraca, 'center'); txt('v' + (window.VERSAO_JOGO || '1.0.0'), 632, 456, 18, LETRA.off, 'right');
  }
}
async function titulo() {
  const T = cena = new Titulo(); T.t = 3; FX.vel = 1; FX.velCor = '#000'; Som.ambiente(null); Som.toca('titulo', { entra: 1.5 }); FX.clareia(1.4); let sel = 0;
  for (;;) {
    const l = [{ n: Jogo.fim ? 'Jogar de novo' : Jogo.comecou ? 'Continuar' : 'Começar', f: 'joga' }]; if (Jogo.comecou || Jogo.fim) l.push({ n: `Diário (${contaPag()} de ${DIARIO.length})`, f: 'diario' }); if (Jogo.fim) l.push({ n: 'Escolher uma fase', f: 'fases' }, { n: 'Pesadelo' + (Jogo.venceuPesadelo ? ' (vencido)' : ''), f: 'pesadelo' }, { n: 'Ver os créditos', f: 'creditos' }); l.push({ n: 'Opções', f: 'opcoes' }); if (Jogo.comecou || Jogo.fim) l.push({ n: 'Apagar tudo', f: 'apaga' });
    const k = await menu(l, { x: 200, y: 172, larg: 330, alt: 33, sel }), f = l[k].f; sel = k;
    if (f === 'joga') { if (Jogo.fim || !Jogo.comecou) { T.nivel = 1; const i = await menu([...NIVEIS.map(v => ({ n: v.n })), { n: 'Voltar' }], { x: 150, y: 168, larg: 180, alt: 40, volta: 1, sel: Opc.nivel }); T.nivel = 0; if (i < 0 || i >= NIVEIS.length) continue; Opc.nivel = i; salva(); } if (Jogo.fim) { zera(true); } return 'historia'; } if (f === 'diario') await Diario.abre(Jogo.fim ? 0 : undefined);
    if (f === 'creditos') { await FX.escurece(.5); await creditos(); return 'titulo'; }
    if (f === 'opcoes') { let s = 0; for (;;) { const i = await menu([...OPCOES, { n: 'Voltar' }], { x: 150, y: 178, larg: 420, sel: s, volta: 1 }); if (i < 0 || i === OPCOES.length) break; s = i; mudaOpc(OPCOES[i].k); } }
    if (f === 'fases') { const i = await menu([...NOMES_AREA.map((n, j) => ({ n: `${j + 1}. ${n}` })), { n: 'Voltar' }], { x: 150, y: 164, larg: 360, alt: 31, volta: 1 }); if (i >= 0 && i < 7) { Jogo.fase = i; Jogo.porta = false; Jogo.comecou = true; Jogo.pesadelo = false; return 'historia'; } }
    if (f === 'pesadelo') { const i = await menu([{ n: 'Os sete, seguidos, muito piores' }, { n: 'Melhor não' }], { x: 140, y: 210, larg: 420, volta: 1, sel: 1 }); if (i === 0) return 'pesadelo'; }
    if (f === 'apaga') { const i = await menu([{ n: 'Não, voltar' }, { n: 'Apagar o meu progresso' }], { x: 170, y: 210, larg: 360, volta: 1 }); if (i === 1) { zera(false); salva(); Som.fx('raspa'); sel = 0; } }
  }
}
function zera(fim) { Object.assign(Jogo, { fase: 0, porta: false, comecou: false, pesadelo: false, porFase: [0, 0, 0, 0, 0, 0, 0], mortes: 0, tempo: 0 }); for (const k in Jogo.viu) if (k !== 'final') delete Jogo.viu[k]; if (!fim) { Jogo.fim = Jogo.venceuPesadelo = false; Jogo.pag = { 0: 1 }; Jogo.gata = {}; Jogo.max = 0; Jogo.raspa = 0; Jogo.viu = {}; } }

// ---------- a história, na ordem ----------
async function luta(f) { let forma = 0; for (;;) { const L = await briga(CHEFES[f], { rapido: Jogo.porFase[f] > 0, forma }); if (L.ganhou) return true; forma = L.formaI || 0; if (!await derrota(f, L)) return false; } }
async function historia() {
  Jogo.pesadelo = false; if (!Jogo.comecou) await prologo();
  for (;;) {
    const f = Jogo.fase; Som.prepara(AREAS[f].mus, CHEFES[f].musica); if (!Jogo.porta) { await andar(f); Jogo.porta = true; salva(); }
    if (!await luta(f)) return; if (f === 6) { await final(); return; }
    Som.toca('vitoria', { some: .2 }); await FX.escurece(1.6); ganhaPag(...PAG_CHEFE[f]); await Cenas.lembranca(f); Jogo.fase = f + 1; Jogo.max = Math.max(Jogo.max, f + 1); Jogo.porta = false; salva(); await fogueira(f);
  }
}
async function pesadelo() {
  Jogo.pesadelo = true; for (let f = 0; f < 7; f++) if (!await luta(f)) { Jogo.pesadelo = false; return; } Jogo.pesadelo = false; Jogo.venceuPesadelo = true; salva(); Som.para(1);
  await palco(async C => { C.fundo = TR.k; C.oy = 0; C.f = t => { gente('mochi', 320, 300, t, 3); poeira(t, 10); }; await FX.clareia(1); await fala('* A Mochi olha para você.', '* Ela também tomou banho.\n* Ninguém viu. Ela não quer falar sobre isso.', ['det', 'Você venceu tudo duas vezes. Vai dormir. Dormir de verdade.', { cara: 'feliz' }]); await FX.escurece(1); });
}
async function comeca() {
  carrega(); ligaToque(); requestAnimationFrame(laco); Som.prepara('titulo'); try { await Promise.all([document.fonts.load(`30px ${FONTE}`), document.fonts.load(`30px ${FONTE_T}`)]); } catch (e) {}
  let ja = false; try { ja = sessionStorage.getItem('escuridao_aviso') === '1'; sessionStorage.removeItem('escuridao_aviso'); } catch (e) {} if (!ja) await avisoInicial();
  for (;;) { const o = await titulo(); if (o === 'titulo') continue; Som.para(1); await FX.escurece(1); if (o === 'historia') await historia(); else await pesadelo(); Pausa.ab = false; }
}
if (!window.SEM_COMECO) comeca();
