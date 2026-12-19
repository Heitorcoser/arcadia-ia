// CAPÍTULO 2 — FASE 4: A LUZ DA AURORA
// Três dias depois do Altar, a aurora do céu da Vila Aurora se apaga. A sombra que
// morava dentro da Carmim fugiu pro FAROL no alto da montanha e roubou a luz.
// As seis almas libertadas voltam pra ajudar: cada uma acende uma LAMPARINA na trilha
// escura. Dois Fragmentos de Sombra no caminho e, no topo, a batalha no ESCURO contra
// A Sombra (quanto mais calma ela fica, menos escuro fica). No fim, a aurora volta,
// a Carmim (uma luz vermelha na aurora) se despede do irmão, e a Sombrinha conta
// que lá no fundo do buraco ainda tem muito escuro (gancho pra Fase 5).
//
// Como esta fase está organizada (o mesmo jeito das Fases 1–3):
//   1. falas e retratos novos          (VOICE_OF / PORTRAITS)
//   2. inimigos + classe da batalha    (ENEMIES / LightBattle / PATTERNS / BULLET_DRAW)
//   3. o mapa                          (MAPS.farol)
//   4. a missão da setinha             (QUESTS.farol)
//   5. o roteiro                       (L4: chegada, lamparinas, lutas, chefe, final)
//   6. a cena final do céu             (Aurora4)
// Ela é ligada à tela de CAPÍTULOS e ao save em cap2.js (procure por "farol" lá).
'use strict';

// ---------------- 1. FALAS E RETRATOS ----------------
Object.assign(VOICE_OF, { alma0: 'soft', alma1: 'bully', alma2: 'harsh', alma3: 'soft', alma4: 'old', alma5: 'kid', sombra4: 'deep', sombrinha: 'kid' });
ALMAS4.forEach((a, i) => {
  PORTRAITS['alma' + i] = (x, y, t) => {
    const g = ctx.createRadialGradient(x + 48, y + 56, 4, x + 48, y + 56, 58);
    g.addColorStop(0, a.c); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.35 + Math.sin(t * 3) * 0.1; ctx.fillStyle = g; ctx.fillRect(x - 10, y, 116, 116); ctx.globalAlpha = 1;
    drawSpr(SPR.almas4[i], x + 16, y + 28 + Math.sin(t * 2.5) * 3, 4);
  };
});
PORTRAITS.sombra4 = (x, y, t) => {
  ctx.drawImage(SPR.sombraRei, 2, 0, 20, 12, x - 2, y + 6, 20 * 5, 12 * 5);
  ctx.fillStyle = `rgba(255,30,50,${0.25 + Math.sin(t * 6) * 0.2})`; ctx.fillRect(x + 33, y + 36, 10, 10); ctx.fillRect(x + 58, y + 36, 10, 10);
};
PORTRAITS.sombrinha = (x, y, t) => drawSpr(SPR.sombrinha, x + 4, y + 22 + Math.sin(t * 3) * 3, 5.6);
const almaSay = (i, t) => ({ who: 'alma' + i, t: '* ' + t });
const S4 = t => ({ who: 'sombra4', t: '* ' + t });
const S4mini = t => ({ who: 'sombrinha', t: '* ' + t });

// cor "#rrggbb" -> "rgba(r,g,b,a)"
function rgba4(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }

// A aurora: cortinas de luz que ondulam. k = força (0 apagada, 1 linda). Usada no mapa,
// na batalha, no cartão da fase e na cena final.
const AURORA_COR = ['90,255,160', '120,200,255', '200,120,255', '255,150,210'];
function drawAurora(y0, h, k, t, x0 = 0, w = 640) {
  if (k <= 0.01) return;
  for (let i = 0; i < 4; i++) {
    const c = AURORA_COR[i];
    for (let x = x0; x < x0 + w; x += 4) {
      const top = y0 + i * h * 0.1 + Math.sin(x * 0.009 + t * 0.45 + i * 1.7) * h * 0.18 + Math.sin(x * 0.023 - t * 0.7 + i) * h * 0.06;
      const len = h * (0.45 + 0.18 * Math.sin(x * 0.015 + t * 0.9 + i * 2));
      const a = k * (0.13 + 0.07 * Math.sin(x * 0.04 + t * 2 + i * 3));
      for (let j = 0; j < 4; j++) { ctx.fillStyle = `rgba(${c},${(a * (j + 1) / 4).toFixed(3)})`; ctx.fillRect(x, top + j * len / 4, 4, len / 4 + 1); }
    }
  }
}

// ---------------- 2. INIMIGOS E A BATALHA NO ESCURO ----------------
ENEMIES.c4frag1 = {
  name: 'Fragmento', spr: 'fragmento', scale: 6, hp: 90, atk: 3, def: 1, xp: 30, gold: 0, voice: 'deep',
  boss: true, nonlethal: true, cls: 'c4luz', music: 'nevasca', bubbleW: 170, turnLen: 5.5,
  light: 90, lightGain: 0.6, dmg: 3,
  intro: '* Um FRAGMENTO DE SOMBRA bloqueia a trilha!\n* Ele treme... de frio ou de medo?',
  check: '* FRAGMENTO - ATK 3 DEF 1\n* Um pedacinho que se soltou da Sombra.\n* Tem medo de luz. E de ficar sozinho.',
  acts: {
    'Fazer careta': { text: ['* Você faz a careta mais feia que consegue.', '* O Fragmento solta uma risadinha.', '* "...hi."'], mercy: 50 },
    'Chegar perto': { text: ['* Você se aproxima devagar, sem pressa.', '* O Fragmento para de tremer um pouquinho.'], mercy: 50 },
  },
  flavor: ['* O Fragmento se esconde atrás da própria fumaça.', '* O vento da montanha assobia.', '* As almas giram ao seu redor, iluminando o caminho.'],
  talk: ['...frio...', 'sozinho...', 'luz... dói...', 'vai embora...'],
  spareTalk: '...obrigado.',
  defeatText: ['* O Fragmento se desfaz em fumaça e foge montanha acima.'],
  patterns: ['l4wisps', 'l4drops'],
};
ENEMIES.c4frag2 = {
  name: 'Fragmentos', spr: 'fragmentos', scale: 5, hp: 140, atk: 3, def: 1, xp: 50, gold: 0, voice: 'deep',
  boss: true, nonlethal: true, cls: 'c4luz', music: 'nevasca', bubbleW: 190, turnLen: 6,
  light: 80, lightGain: 0.6, dmg: 3,
  intro: '* DOIS Fragmentos de Sombra!\n* Eles se seguram um no outro.',
  check: '* FRAGMENTOS - ATK 3 DEF 1\n* Dois pedacinhos que não se largam.\n* Pelo menos eles têm um ao outro.',
  acts: {
    'Contar uma piada': { text: ['* "Por que a sombra não vai à praia?"', '* "Porque ela já é BRONZEADA!"', '* Os dois Fragmentos se olham... e riem baixinho.'], mercy: 34 },
    'Cantar com a Luna': { text: ['* Você e a Luna cantam uma música da Vila Aurora.', '* Os Fragmentos balançam no ritmo.'], mercy: 33 },
    'Elogiar a amizade': { text: ['* Você diz que é bonito eles nunca se largarem.', '* Os dois ficam vermelhinhos. (Dá pra ver pelos olhos.)'], mercy: 33 },
  },
  flavor: ['* Os Fragmentos sussurram um com o outro.', '* Um deles espia você por trás do outro.', '* O farol lá em cima continua apagado.'],
  talk: ['...somos dois...', 'ela vai ficar brava...', 'não olha pra gente...', '...ele é legal, né?'],
  spareTalk: '...a gente vai junto.',
  defeatText: ['* Os Fragmentos se abraçam e fogem, rolando morro acima.'],
  patterns: ['l4hands', 'l4wisps', 'l4eyes'],
};
ENEMIES.c4sombra = {
  name: 'A Sombra', spr: 'sombraRei', scale: 5, hp: 640, atk: 4, def: 2, xp: 0, gold: 0, voice: 'deep',
  boss: true, nonlethal: true, cls: 'c4luz', music: 'sombra4', bubbleW: 200, turnLen: 7,
  light: 48, lightGain: 0.95, dmg: 4, auroraAt: 60,
  intro: '* A SOMBRA cobre tudo.\n* Você só enxerga perto da sua alma.',
  check: '* A SOMBRA - ATK 4 DEF 2\n* Nasceu do medo de quem caiu sozinho.\n* Quanto mais calma ela fica, menos escuro fica.',
  acts: {
    'Não ter medo': { text: ['* Você fica parado no escuro e respira fundo.', '* Seu coração não treme.', '* A Sombra hesita. O escuro diminui.'], mercy: 20 },
    'Falar da Carmim': { text: ['* Você conta que a Carmim, no final, voltou a ter olhos castanhos.', '* E que ela pediu desculpa.', '* A Sombra fica em silêncio.'], mercy: 25 },
    'Contar dos amigos': { text: ['* Você conta do Instrutor, do Kai, da Luna, do Seu Jorge, dos docinhos, dos dragões...', '* "Ninguém fica sozinho pra sempre."', '* A Sombra treme.'], mercy: 25 },
    // estender a mão só funciona quando ela já está mais calma
    'Estender a mão': {
      get mercy() { const B = Game.battleObj; return B && B.e.mercy >= 60 ? 40 : 5; },
      text: B => B.e.mercy >= 100
        ? ['* Você estende a mão pro escuro.', '* ...', '* Uma mãozinha de fumaça, bem pequena, encosta na sua.']
        : ['* Você estende a mão pro escuro.', '* A Sombra recua. Ainda não confia em você.'],
    },
  },
  flavor: ['* O vento do farol uiva.', '* A luz roubada pulsa nas mãos da Sombra.', '* Kai e Luna estão do seu lado.', '* As seis almas giram ao seu redor.', '* Você sente o Carmino aqui dentro, quentinho.'],
  talk: ['Vão embora!', 'Aqui é o MEU escuro.', 'Todo mundo vai embora...', 'Ela também foi.', 'Por que vocês não têm medo?', '...'],
  spareTalk: '...você ainda tá aqui?',
  defeatText: ['* A Sombra cai de joelhos.', '* Ela não some... só vai ficando pequenininha.'],
  patterns: ['l4wisps', 'l4hands', 'l4eyes', 'l4drops', 'l4ring'],
  finale: ['l4ring', 'l4hands', 'l4eyes'],
};

// Batalha no escuro: a caixa fica preta e só tem luz em volta da sua alma.
// A luz cresce com a PIEDADE do inimigo (e com "Almas: Luz").
class LightBattle extends Battle {
  constructor(key, opts) {
    super(key, opts);
    this.soulsCd = 0; this.bright = 0; this.auroraUsed = false;
  }
  get lightR() { const e = this.e; return (e.light || 50) + Math.min(100, e.mercy) * (e.lightGain || 0.9) + (this.bright ? 90 : 0); }

  // AGIR ganha "Almas: Luz" (as seis almas iluminam o próximo ataque)
  actList() { const l = super.actList(); l.splice(1, 0, { name: 'Almas: Luz', kind: 'souls', disabled: this.soulsCd > 0 }); return l; }
  listInput(n, cols) { if (this._forced !== undefined) { const v = this._forced; this._forced = undefined; return v; } return super.listInput(n, cols); }
  st_actMenu() {
    const list = this.actList(), i = this.listInput(list.length);
    if (i < 0) return;
    const a = list[i];
    if (a.kind !== 'souls') { this._forced = i; return super.st_actMenu(); }
    if (a.disabled) { Sfx.back(); return; }
    Sfx.select(); Sfx.magic();
    this.soulsCd = 3; this.bright = 1; this.soulFx = { t: 0 };
    this.e.mercy = Math.min(100, this.e.mercy + 10);
    const t = ['* As seis almas brilham ao seu redor: LUZ!', '* O próximo ataque vai ficar bem iluminado.'];
    if (this.spareable) t.push(`* ${this.e.name} não quer mais lutar.`);
    this.say(t, () => { this.soulFx = null; this.afterPlayer(); });
  }
  toMenu() { this.bright = 0; super.toMenu(); }

  afterPlayer() {
    if (this.soulsCd > 0) this.soulsCd--;
    const e = this.e;
    // ÚLTIMA AURORA: uma vez por luta, quando ela já está calma ou quase vencida
    if (e.auroraAt && !this.auroraUsed && (e.mercy >= e.auroraAt || e.hpNow < e.hp * 0.4)) {
      this.auroraUsed = true; this.turn++; Sfx.slam();
      return this.say(['* A Sombra aperta a luz roubada contra o peito.', '* "SE EU NÃO POSSO TER A LUZ... NINGUÉM PODE!"', '* ÚLTIMA AURORA.'], () => this.startEnemyTurn('l4aurora'));
    }
    super.afterPlayer();
  }
  startEnemyTurn(p) {
    const base = this.e.turnLen || 5.5;
    super.startEnemyTurn(p);
    const P = PATTERNS[p];
    if (P.len) this.turnLen = P.len * this.turnLen / base; // respeita a Ventania do dragão
    if (p === 'l4aurora') this.bubble = null;
    else if (this.e.mercy >= 100 && this.e.spareTalk) this.bubble = { t: this.e.spareTalk, life: 2.4 };
  }
  // dano fixo (no Capítulo 2 a sua DEFESA é alta demais pro dano normal)
  hurt(dmg, who) {
    if (this.ended) return;
    const d = (this.e.dmg || 3) + (this.patternName === 'l4aurora' ? 1 : 0);
    G.hp = Math.max(0, G.hp - d);
    if (who) who.inv = 0.8; else this.soul.inv = 0.9;
    Sfx.hurt(); this.hurtFlash = 0.15;
    if (G.hp <= 0) this.end('dead');
  }

  drawBg() {
    const t = this.t, g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#02030c'); g.addColorStop(1, '#10183a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 50; i++) { ctx.fillStyle = `rgba(255,255,255,${0.25 + 0.25 * Math.sin(t * 2 + i * 7)})`; ctx.fillRect((i * 131) % 640, (i * 71) % 230, 2, 2); }
    drawAurora(-10, 200, 0.25 + Math.min(100, this.e.mercy) / 100 * 0.6, t);
    // aura da sombra atrás do inimigo
    const r = 120 + Math.sin(t * 2) * 10, a = ctx.createRadialGradient(320, 130, 10, 320, 130, r);
    a.addColorStop(0, 'rgba(60,10,90,0.55)'); a.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = a; ctx.fillRect(320 - r, 130 - r, r * 2, r * 2);
    // as seis almas girando no fundo
    for (let i = 0; i < 6; i++) {
      const q = t * 0.7 + i * Math.PI / 3, x = 320 + Math.cos(q) * 250, y = 130 + Math.sin(q) * 46;
      ctx.fillStyle = rgba4(ALMAS4[i].c, 0.25); ctx.beginPath(); ctx.arc(x, y, 14, 0, Math.PI * 2); ctx.fill();
      drawSpr(SPR.almas4[i], x - 8, y - 7, 1);
    }
    // neve
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (let i = 0; i < 30; i++) ctx.fillRect((i * 97 + Math.sin(t + i) * 15) % 640, (i * 53 + t * 40) % 240, 2, 2);
  }

  drawBoxContent() {
    const b = this.box, s = this.soul, R = this.lightR;
    if (this.state === 'enemyTurn') {
      // o chão iluminado em volta da alma (neve azulada)
      const l = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, R);
      l.addColorStop(0, 'rgba(150,175,230,0.30)'); l.addColorStop(0.6, 'rgba(110,130,200,0.14)'); l.addColorStop(1, 'rgba(60,70,140,0)');
      ctx.fillStyle = l; ctx.fillRect(b.x, b.y, b.w, b.h);
    }
    super.drawBoxContent();
    if (this.state !== 'enemyTurn') return;
    const g = ctx.createRadialGradient(s.x, s.y, R * 0.45, s.x, s.y, R);
    g.addColorStop(0, 'rgba(3,2,10,0)'); g.addColorStop(1, 'rgba(3,2,10,0.96)');
    ctx.fillStyle = g; ctx.fillRect(b.x, b.y, b.w, b.h);
    // no escuro, dá pra ver os avisos inteiros, os olhinhos de cada tiro e a aurora (que brilha sozinha)
    for (const bl of this.bullets) {
      if ((bl.warn && bl.t < bl.warn) || bl.lum) { BULLET_DRAW[bl.kind](bl, this.t); continue; }
      if (Math.hypot(bl.x - s.x, bl.y - s.y) < R * 0.55) continue;
      if (bl.w) { ctx.strokeStyle = 'rgba(170,70,255,0.45)'; ctx.lineWidth = 2; ctx.strokeRect(bl.x - bl.w / 2, bl.y - bl.h / 2, bl.w, bl.h); continue; }
      ctx.fillStyle = 'rgba(255,40,60,0.85)'; ctx.fillRect(bl.x - 3, bl.y - 1, 2, 2); ctx.fillRect(bl.x + 1, bl.y - 1, 2, 2);
    }
    if (this.bright) for (let i = 0; i < 6; i++) {
      const q = this.t * 3 + i * Math.PI / 3;
      ctx.fillStyle = ALMAS4[i].c; ctx.fillRect(s.x + Math.cos(q) * 20 - 2, s.y + Math.sin(q) * 20 - 2, 4, 4);
    }
  }
}
BATTLE_CLASSES.c4luz = LightBattle;

// ----- ataques -----
const clamp4 = (v, a, b) => Math.max(a, Math.min(b, v));
Object.assign(PATTERNS, {
  // fumacinhas vindo de todos os lados, mirando em você
  l4wisps: { len: 6.5, update(B, dt) {
    B.spawnT -= dt; if (B.spawnT > 0) return;
    B.spawnT = 0.5;
    const bx = B.box, side = (Math.random() * 4) | 0;
    const x = side === 2 ? bx.x - 8 : side === 3 ? bx.x + bx.w + 8 : bx.x + Math.random() * bx.w;
    const y = side === 0 ? bx.y - 8 : side === 1 ? bx.y + bx.h + 8 : bx.y + Math.random() * bx.h;
    const a = Math.atan2(B.soul.y - y, B.soul.x - x) + (Math.random() - 0.5) * 0.3, v = 80 + Math.random() * 25;
    B.bullets.push({ kind: 'l4wisp', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 5, life: 5 });
  } },
  // gotas de sombra caindo do alto
  l4drops: { len: 6, update(B, dt) {
    B.spawnT -= dt; if (B.spawnT > 0) return;
    B.spawnT = 0.19;
    const bx = B.box;
    B.bullets.push({ kind: 'l4drop', x: bx.x + 10 + Math.random() * (bx.w - 20), y: bx.y - 6, vx: 0, vy: 20, g: 240, r: 4, life: 3 });
  } },
  // mãos de sombra: uma coluna (e às vezes uma linha) avisa e depois esmaga
  l4hands: { len: 7, update(B, dt) {
    B.spawnT -= dt; if (B.spawnT > 0) return;
    B.spawnT = 0.95;
    const bx = B.box, S = B.pState; S.n = (S.n || 0) + 1;
    if (S.n % 3 === 0) B.bullets.push({ kind: 'l4hand', x: bx.x + bx.w / 2, y: clamp4(B.soul.y + (Math.random() - 0.5) * 30, bx.y + 14, bx.y + bx.h - 14), w: bx.w, h: 22, vx: 0, vy: 0, warn: 0.75, life: 1.2 });
    else B.bullets.push({ kind: 'l4hand', x: clamp4(B.soul.x + (Math.random() - 0.5) * 50, bx.x + 16, bx.x + bx.w - 16), y: bx.y + bx.h / 2, w: 24, h: bx.h, vx: 0, vy: 0, warn: 0.7, life: 1.15 });
  } },
  // olhos abrem na borda da caixa e atiram 3 bolinhas em você
  l4eyes: { len: 7, update(B, dt) {
    const S = B.pState, bx = B.box; S.q = S.q || [];
    for (const q of S.q) if (!q.done && B.pt >= q.at) {
      q.done = true; Sfx.toggle();
      const a = Math.atan2(B.soul.y - q.y, B.soul.x - q.x);
      for (const d of [-0.3, 0, 0.3]) B.bullets.push({ kind: 'l4orb', x: q.x, y: q.y, vx: Math.cos(a + d) * 115, vy: Math.sin(a + d) * 115, r: 5, life: 4 });
    }
    B.spawnT -= dt; if (B.spawnT > 0) return;
    B.spawnT = 1.0;
    const p = Math.random() * (bx.w + bx.h) * 2, per = bx.w + bx.h;
    let x, y;
    if (p < bx.w) { x = bx.x + p; y = bx.y + 12; } else if (p < per) { x = bx.x + bx.w - 12; y = bx.y + p - bx.w; }
    else if (p < per + bx.w) { x = bx.x + p - per; y = bx.y + bx.h - 12; } else { x = bx.x + 12; y = bx.y + p - per - bx.w; }
    B.bullets.push({ kind: 'l4eye', x, y, vx: 0, vy: 0, r: 6, warn: 0.75, life: 1.15, hitFn: () => false });
    S.q.push({ at: B.pt + 0.75, x, y });
  } },
  // anel de fumaça fechando em volta de você, com uma brecha
  l4ring: { len: 7, update(B, dt) {
    B.spawnT -= dt; if (B.spawnT > 0) return;
    B.spawnT = 1.8;
    const n = 16, gap = (Math.random() * n) | 0, cx = B.soul.x, cy = B.soul.y, R = 125;
    for (let i = 0; i < n; i++) {
      const d = Math.min(Math.abs(i - gap), n - Math.abs(i - gap));
      if (d <= 1) continue;
      const a = i / n * Math.PI * 2;
      B.bullets.push({ kind: 'l4wisp', x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R, vx: -Math.cos(a) * 70, vy: -Math.sin(a) * 70, r: 5, life: 3.2 });
    }
  } },
  // ÚLTIMA AURORA: um túnel colorido que ondula; siga a brecha
  l4aurora: { len: 9, update(B, dt) {
    const S = B.pState, bx = B.box;
    B.spawnT -= dt; if (B.spawnT > 0) return;
    B.spawnT = 0.11; S.c = (S.c || 0) + 1;
    const cy = bx.y + bx.h / 2 + Math.sin(B.pt * 1.5) * 48 + Math.sin(B.pt * 0.6) * 12;
    for (let y = bx.y + 6; y < bx.y + bx.h - 4; y += 12) {
      if (Math.abs(y - cy) < 24) continue;
      B.bullets.push({ kind: 'l4band', x: bx.x + bx.w + 6, y, vx: -125, vy: 0, r: 4, c: (S.c >> 2) % 6, lum: true, life: 6 });
    }
  } },
});
Object.assign(BULLET_DRAW, {
  l4wisp(b, t) {
    ctx.fillStyle = 'rgba(80,30,120,0.45)'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 4 + Math.sin(t * 9 + b.x) * 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#24103a'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff2a4a'; ctx.fillRect(b.x - 3, b.y - 1, 2, 2); ctx.fillRect(b.x + 1, b.y - 1, 2, 2);
  },
  l4drop(b) {
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.moveTo(b.x, b.y - 9); ctx.lineTo(b.x - 5, b.y); ctx.arc(b.x, b.y, 5, Math.PI, 0, true); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3a1a5a'; ctx.beginPath(); ctx.moveTo(b.x, b.y - 7); ctx.lineTo(b.x - 4, b.y); ctx.arc(b.x, b.y, 4, Math.PI, 0, true); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#b08aff'; ctx.fillRect(b.x - 2, b.y - 1, 1, 2);
  },
  l4hand(b, t) {
    const x = b.x - b.w / 2, y = b.y - b.h / 2;
    if (b.t < b.warn) { ctx.strokeStyle = `rgba(190,80,255,${0.45 + Math.sin(t * 30) * 0.35})`; ctx.lineWidth = 2; ctx.setLineDash([6, 4]); ctx.strokeRect(x + 2, y + 2, b.w - 4, b.h - 4); ctx.setLineDash([]); return; }
    const k = Math.min(1, (b.t - b.warn) / 0.12);
    ctx.globalAlpha = k;
    ctx.fillStyle = '#12061e'; ctx.fillRect(x, y, b.w, b.h);
    ctx.fillStyle = '#2e1248';
    for (let i = 0; i < 4; i++) { if (b.w > b.h) ctx.fillRect(x + 4 + i * (b.w - 8) / 4, y + 4, (b.w - 8) / 4 - 5, b.h - 8); else ctx.fillRect(x + 4, y + 4 + i * (b.h - 8) / 4, b.w - 8, (b.h - 8) / 4 - 5); }
    ctx.fillStyle = '#ff1a2a'; ctx.fillRect(b.x - 4, b.y - 2, 3, 3); ctx.fillRect(b.x + 1, b.y - 2, 3, 3);
    ctx.globalAlpha = 1;
  },
  l4eye(b, t) {
    const k = b.t < b.warn ? Math.min(1, b.t / (b.warn * 0.6)) : Math.max(0, 1 - (b.t - b.warn) / 0.4);
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(b.x, b.y, 10, 7 * k + 1, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f0e8ff'; ctx.beginPath(); ctx.ellipse(b.x, b.y, 8, 5 * k + 0.5, 0, 0, Math.PI * 2); ctx.fill();
    if (k > 0.3) { ctx.fillStyle = '#ff1a2a'; ctx.beginPath(); ctx.arc(b.x, b.y, 3 * k, 0, Math.PI * 2); ctx.fill(); }
  },
  l4orb(b) {
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff2a4a'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffc0c8'; ctx.fillRect(b.x - 2, b.y - 2, 2, 2);
  },
  l4band(b, t) {
    const c = ALMAS4[b.c].c;
    ctx.fillStyle = rgba4(c, 0.3); ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillRect(b.x - 1, b.y - 1, 2, 2);
  },
});

// ---------------- 3. O MAPA: A TRILHA DO FAROL ----------------
// Letras do mapa: ',' neve  '.' trilha  'S' pedra do topo  'T' pinheiro  'R' pedra
// 'N' névoa de sombra (some quando as 2 lamparinas dela acendem)  'L' farol  '#' rocha
const WALK_F4 = ',.S';
const F4_LAMPS = [[10, 63], [29, 63], [7, 48], [11, 42], [24, 31], [33, 24]]; // lamparina i = alma i
const F4_GATES = [
  { x: 17, y: 57, w: 6, h: 2, need: [0, 1], flag: 'f4g1' },
  { x: 6, y: 37, w: 6, h: 2, need: [2, 3], flag: 'f4g2' },
  { x: 28, y: 18, w: 6, h: 2, need: [4, 5], flag: 'f4g3' },
];
const F4_LAMP = { x: 320, y: 25 }; // a lâmpada lá no alto do farol (em pixels do mapa)

MAPS.farol = {
  music: 'farol',
  start: { x: tx2x(19) + 8, y: ty2y(68), dir: 'up' },

  build() {
    const MW = 40, MH = 72, g = [], F = G.flags;
    for (let y = 0; y < MH; y++) g.push(new Array(MW).fill('T'));
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (x === 0 || y === 0 || x === MW - 1 || y === MH - 1) g[y][x] = '#';
    const rect = (x, y, w, h, ch) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) g[j][i] = ch; };
    rect(8, 60, 24, 10, ',');   // clareira (começo)
    rect(17, 46, 6, 14, ',');   // subida 1
    rect(6, 46, 17, 6, ',');    // curva pro oeste
    rect(6, 30, 6, 16, ',');    // subida 2
    rect(6, 30, 28, 6, ',');    // curva pro leste
    rect(28, 16, 6, 14, ',');   // subida 3
    rect(6, 4, 28, 12, 'S');    // o topo
    // trilha batida no meio do caminho
    rect(19, 47, 2, 23, '.'); rect(8, 48, 13, 2, '.'); rect(8, 31, 2, 18, '.'); rect(8, 32, 23, 2, '.'); rect(30, 15, 2, 18, '.');
    // pedras
    for (const [x, y] of [[12, 67], [27, 61], [24, 68], [10, 35], [32, 34], [9, 10], [31, 7], [14, 14]]) g[y][x] = 'R';
    // o farol
    rect(18, 3, 4, 7, 'L'); rect(17, 1, 6, 2, 'L');
    // névoas que ainda não sumiram
    for (const gt of F4_GATES) if (!F[gt.flag]) rect(gt.x, gt.y, gt.w, gt.h, 'N');
    return { g };
  },

  solid(c) { return !WALK_F4.includes(c); },

  tileImg(c, x, y, W) {
    const T = SPR.snowT, h = (x * 73 + y * 151) % 3;
    if (c === ',' || c === 'N') return T.snow[h];
    if (c === '.') return T.path[h];
    if (c === 'S' || c === 'L') return SPR.f4T.stone[h];
    if (c === 'T') return MAPS.dragoncity.layer(T.snow[h], T.pine);
    if (c === 'R') return MAPS.dragoncity.layer(W.tile(x, y + 1) === 'S' ? SPR.f4T.stone[h] : T.snow[h], T.rock);
    return T.rockWall;
  },

  // o farol é desenhado uma vez só, por cima dos tiles
  decorate(g) {
    const cx = F4_LAMP.x;
    g.fillStyle = '#000'; g.fillRect(cx - 33, 138, 66, 24);
    g.fillStyle = '#5a6274'; g.fillRect(cx - 32, 139, 64, 22);
    g.fillStyle = '#6e788c'; for (let x = cx - 30; x < cx + 30; x += 10) g.fillRect(x, 140, 8, 9);
    for (let y = 40; y < 140; y++) {
      const k = (y - 40) / 100, hw = Math.round(15 + k * 10), band = Math.floor((y - 40) / 17) % 2;
      g.fillStyle = '#000'; g.fillRect(cx - hw - 1, y, hw * 2 + 2, 1);
      g.fillStyle = band ? '#c8302a' : '#eef0f4'; g.fillRect(cx - hw, y, hw * 2, 1);
      g.fillStyle = 'rgba(0,0,30,0.22)'; g.fillRect(cx + Math.round(hw * 0.35), y, Math.round(hw * 0.65), 1);
    }
    g.fillStyle = '#000'; g.fillRect(cx - 8, 120, 16, 20); g.fillStyle = '#3a2416'; g.fillRect(cx - 7, 121, 14, 19);
    g.fillStyle = '#ffd23a'; g.fillRect(cx + 3, 130, 2, 2);
    for (const y of [64, 94]) { g.fillStyle = '#000'; g.fillRect(cx - 4, y, 8, 11); g.fillStyle = '#22283a'; g.fillRect(cx - 3, y + 1, 6, 9); }
    g.fillStyle = '#000'; g.fillRect(cx - 24, 36, 48, 6); g.fillStyle = '#3a3a4a'; g.fillRect(cx - 23, 37, 46, 4);
    g.fillStyle = '#000'; g.fillRect(cx - 23, 27, 46, 2); for (let x = cx - 22; x <= cx + 21; x += 5) g.fillRect(x, 28, 2, 9);
    g.fillStyle = '#000'; g.fillRect(cx - 15, 11, 30, 26); g.fillStyle = '#1a2236'; g.fillRect(cx - 13, 13, 26, 23);
    g.fillStyle = '#000'; g.fillRect(cx - 1, 13, 2, 23);
    g.fillStyle = '#000'; g.beginPath(); g.moveTo(cx - 20, 13); g.lineTo(cx, -3); g.lineTo(cx + 20, 13); g.fill();
    g.fillStyle = '#c8302a'; g.beginPath(); g.moveTo(cx - 17, 12); g.lineTo(cx, -1); g.lineTo(cx + 17, 12); g.fill();
    g.fillStyle = '#f4f8ff'; g.fillRect(cx - 17, 10, 34, 2); g.fillRect(cx - 4, 2, 8, 3); g.fillRect(cx - 24, 35, 48, 2);
  },

  ents(W) {
    const F = G.flags;
    const npc = (id, spr, tx, ty, talk) => ({ id, x: tx2x(tx), y: ty2y(ty), w: 14, h: 8, solid: true, talk,
      draw(sx, sy, t) { const img = spr(); drawSpr(img, sx(this.x - img.width / 2) + (F.f4won ? 0 : Math.round(Math.sin(t * 30 + this.x) * 0.6)), sy(this.y - img.height + 1), 2); } });
    const lamp = i => ({ id: 'lamp' + i, x: tx2x(F4_LAMPS[i][0]), y: ty2y(F4_LAMPS[i][1]), w: 14, h: 8, solid: true, talk: () => L4.lamp(i),
      draw(sx, sy, t) { L4.drawLamp(i, sx(this.x), sy(this.y), t); } });
    return [
      { id: 'star', x: tx2x(32), y: ty2y(28), w: 12, h: 8, spr: 'star', solid: true, talk: () => L4.useStar() },
      { id: 'placa', x: tx2x(22), y: ty2y(67), w: 14, h: 6, spr: 'sign', solid: true,
        talk: () => c2say(['* (TRILHA DO FAROL ↑)', '* (Embaixo, entalhado na madeira: "Quando a noite for comprida demais, suba e acenda a luz.")']) },
      npc('jorge', () => SPR.jorge, 15, 65, () => L4.talk('jorge')),
      npc('crianca', () => SPR.crianca, 25, 65, () => L4.talk('crianca')),
      lamp(0), lamp(1), lamp(2), lamp(3), lamp(4), lamp(5),
      { id: 'sombrinha', x: tx2x(23), y: ty2y(11), w: 14, h: 8, solid: true, hidden: !F.f4won, talk: () => L4.talk('sombrinha'),
        draw(sx, sy, t) {
          ctx.fillStyle = 'rgba(40,20,70,0.35)'; ctx.beginPath(); ctx.ellipse(sx(this.x), sy(this.y), 12, 4, 0, 0, Math.PI * 2); ctx.fill();
          drawSpr(SPR.sombrinha, sx(this.x - 8), sy(this.y - 16) + Math.round(Math.sin(t * 3) * 2), 2);
        } },
    ];
  },

  triggers(W) {
    const F = G.flags;
    return [
      { x: 17, y: 52, w: 6, h: 2, when: () => F.f4g1 && !F.f4frag1, run: () => L4.frag(1) },
      { x: 6, y: 34, w: 6, h: 2, when: () => F.f4g2 && !F.f4frag2, run: () => L4.frag(2) },
      { x: 6, y: 12, w: 28, h: 2, when: () => F.f4g3 && !F.f4won && !L4.busy, run: () => L4.boss() },
    ];
  },

  setup(W) { Object.assign(L4, { busy: false, fly: null, descend: null, melt: {}, shrink: null, orbBack: null, rise: null, flash: null }); },
  onEnter(W) { if (!G.flags.l4arrived) L4.arrive(); },
  musicAt(W) { return G.flags.f4won ? 'aurora4' : 'farol'; },
  overlay(W, sx, sy) { L4.drawOverlay(W, sx, sy); },

  interactTile(W, c) {
    if (c === 'N') return c2say(['* (Uma névoa preta e gelada. Lá dentro, olhinhos vermelhos piscam.)', '* (Ela não deixa ninguém passar.)']);
    if (c === 'L') return c2say([G.flags.f4won ? '* (O farol brilha lá em cima. Dá pra sentir o calorzinho daqui.)' : '* (A porta do farol está congelada. A luz dele está apagada.)']);
    if (c === 'T') return c2say(['* (Um pinheiro coberto de neve. Os galhos estalam de frio.)']);
  },
  talkInstr() {},
};

// ---------------- 4. A MISSÃO (setinha amarela) ----------------
QUESTS.farol = function (W) {
  const F = G.flags;
  if (!F.l4arrived || F.f4won) return null;
  const lamps = gt => {
    const left = gt.need.filter(i => !F['f4l' + i]), [x, y] = F4_LAMPS[left[0]];
    return { t: `Leve as almas até as LAMPARINAS (${2 - left.length} de 2 acesas) pra espantar a névoa.`, x, y };
  };
  if (!F.f4g1) return lamps(F4_GATES[0]);
  if (!F.f4frag1) return { t: 'Siga a trilha morro acima.', x: 19, y: 52 };
  if (!F.f4g2) return lamps(F4_GATES[1]);
  if (!F.f4frag2) return { t: 'Siga a trilha morro acima.', x: 8, y: 35 };
  if (!F.f4g3) return lamps(F4_GATES[2]);
  return { t: 'Salve na ESTRELA e suba até o FAROL.', x: 30, y: 13 };
};

// ---------------- 5. O ROTEIRO ----------------
const F4_LAMP_TALK = [
  ['Eu sou a alma do AMOR. Fiquei presa num pote, achando que ninguém lembrava de mim.', 'Mas vocês vieram. Toma: um pouquinho do meu calor.'],
  ['BRAVURA, prazer! Medo do escuro? Eu? Hah! ...Tá, um pouquinho.', 'Mas coragem é isso: tremer e ir mesmo assim!'],
  ['Eu sou a JUSTIÇA. Aquela sombra prendeu a gente. Isso não foi justo.', 'Mas justiça não é vingança. É deixar a luz chegar pra todo mundo. Até pra ela.'],
  ['Oi... eu sou a BONDADE.', 'Sabia que a sombra também está com frio? Coitadinha.'],
  ['Eu sou a PACIÊNCIA. Esperei muito tempo naquele pote.', 'E esperar ensina uma coisa: o escuro sempre acaba. Sempre.'],
  ['PERSEVERANÇA! Eu nunca parei de bater no vidro. Nunquinha!', 'E olha eu aqui, acendendo lamparina. Não desiste também, tá?'],
];

const L4 = {
  busy: false, fly: null, descend: null, melt: {}, shrink: null, orbBack: null, rise: null, flash: null,
  ent(id) { return World.ents.find(e => e.id === id); },
  litCount() { let n = 0; for (let i = 0; i < 6; i++) if (G.flags['f4l' + i]) n++; return n; },
  async anim(key, secs) { this[key] = { t: 0 }; while (this[key].t < 1) { const dt = await nextFrame(); this[key].t = Math.min(1, this[key].t + dt / secs); } },

  async arrive() {
    const W = World, F = G.flags, p = W.player;
    W.locked = true; F.l4arrived = true;
    p.x = tx2x(19) + 8; p.y = ty2y(68); p.dir = 'up'; W.trail = []; W.updateCam(true);
    Fade.a = 1; Sfx.playMusic('farol'); Fade.to(0, 0.5);
    await wait(0.8);
    await c2say([
      '* (Três dias depois do Altar, vocês voltaram pra Vila Aurora.)',
      '* (Era pra ser uma festa. Mas, nesta noite, a AURORA do céu se apagou.)',
      '* (Sem ela, o frio voltou. As fogueiras não esquentam. As janelas estão escuras.)',
      { who: 'jorge', t: '* Setenta anos morando aqui, e eu nunca vi o céu tão preto.' },
      { who: 'crianca', t: '* Eu vi! Eu vi! Um bicho de fumaça, de olho vermelho!' },
      { who: 'crianca', t: '* Ele pegou a luz do céu no colo e subiu a montanha. Lá pro FAROL!' },
      '3: Bicho de fumaça... olho vermelho...',
      '4: A sombra do Altar. Ela não sumiu.',
      'A: Não. Ela fugiu. A sombra que morava dentro da minha irmã.',
      'A: Sem a Carmim, ela não tem forma. Só fome de luz... e medo.',
      { who: 'jorge', t: '* Os dragões não param de tremer. Esse frio não é de neve. É frio de sombra.' },
      { who: 'jorge', t: '* Toma. Sopa de peixe. Esquenta até a alma.' },
    ]);
    if (G.items.length < 8) { G.items.push('Sopa de Peixe'); Sfx.heal(); await c2say(['* Você recebeu SOPA DE PEIXE.']); }
    Sfx.magic(); F.f4souls = true;
    await this.anim('descend', 2.6);
    await c2say([
      '* (Seis luzinhas descem do céu escuro, girando em volta de você.)',
      '4: São... as almas do Altar!',
      almaSay(3, 'Oi de novo! A gente voltou pra ajudar.'),
      almaSay(1, 'Vocês tiraram a gente do pote. Agora é a NOSSA vez!'),
      almaSay(4, 'A trilha do farol tem seis lamparinas. Leve a gente até elas.'),
      almaSay(5, 'Cada lamparina acesa espanta um pedaço do escuro!'),
      'A: Vamos. Juntos.',
    ]);
    this.descend = null;
    W.saveHere(0);
    W.locked = false;
  },

  async talk(k) {
    const F = G.flags;
    if (k === 'jorge') return c2say(F.f4won
      ? [{ who: 'jorge', t: '* Olha esse céu... Eu sabia que vocês iam conseguir.' }, { who: 'jorge', t: '* Amanhã tem peixe assado pra vila inteira. Por minha conta!' }]
      : [{ who: 'jorge', t: '* Sobe com cuidado, criança. E não deixa o escuro entrar aí dentro.' }, { who: 'jorge', t: '* Eu fico aqui embaixo, com a lanterna, esperando vocês.' }]);
    if (k === 'crianca') return c2say(F.f4won
      ? [{ who: 'crianca', t: '* A luz voltou!!! Posso fazer carinho na sombrinha?' }]
      : [{ who: 'crianca', t: '* O bicho de fumaça parecia triste. Ele tava chorando, eu acho.' }, '4: ...Chorando?']);
    if (k === 'sombrinha') return c2say([S4mini('...eu gosto dessa luz.'), S4mini('...posso ficar com vocês? Só um pouquinho?'), '3: Pode ficar o tempo que quiser.']);
  },

  async lamp(i) {
    const W = World, F = G.flags, A = ALMAS4[i];
    if (F['f4l' + i]) return c2say([`* (A lamparina brilha ${A.nome}. Quentinha.)`]);
    if (!F.f4souls) return c2say(['* (Uma lamparina velha, cheia de gelo. Apagada.)']);
    W.locked = true;
    const e = this.ent('lamp' + i), p = W.player;
    this.fly = { i, x0: p.x, y0: p.y - 14, x1: e.x, y1: e.y - 25, t: 0 };
    Sfx.magic();
    while (this.fly.t < 1) { const dt = await nextFrame(); this.fly.t = Math.min(1, this.fly.t + dt / 1.1); }
    this.fly = null;
    F['f4l' + i] = true; Sfx.fire();
    this.flash = { x: e.x, y: e.y - 25, c: A.c, t: 0 };
    await c2say([`* (A alma ${A.nome} entra na lamparina. Ela ACENDE!)`].concat(F4_LAMP_TALK[i].map(t => almaSay(i, t))));
    const gi = F4_GATES.findIndex(g => g.need.includes(i)), gt = F4_GATES[gi];
    if (gt.need.every(k => F['f4l' + k])) await this.openGate(gi);
    else await c2say(['4: Falta mais uma lamparina por aqui pra espantar a névoa.']);
    W.saveHere(0);
    W.locked = false;
  },

  async openGate(gi) {
    const W = World, F = G.flags, gt = F4_GATES[gi];
    W.focus(tx2x(gt.x + 3), ty2y(gt.y));
    await wait(0.7);
    Sfx.wind(); Sfx.puff(); W.shake = 0.4;
    F[gt.flag] = true;
    for (let j = gt.y; j < gt.y + gt.h; j++) for (let i = gt.x; i < gt.x + gt.w; i++) { W.setTile(i, j, ','); W.redrawTile(i, j); }
    this.melt[gi] = 1;
    while (this.melt[gi] > 0) { const dt = await nextFrame(); this.melt[gi] = Math.max(0, this.melt[gi] - dt / 1.4); }
    delete this.melt[gi];
    await c2say(['* (A luz das lamparinas empurra a névoa pra longe. O caminho abriu!)']);
    W.focus(null);
  },

  async frag(n) {
    const W = World, F = G.flags;
    W.locked = true; F['f4frag' + n] = true;
    W.excl = 0.6; Sfx.encounter();
    await wait(0.6);
    await c2say(n === 1
      ? ['* (Um restinho de névoa se mexe no meio da trilha...)', '* "...luz... não... chega perto..."']
      : ['* (Dois pares de olhinhos vermelhos piscam no escuro.)', '* "...ela mandou... ninguém passa..."']);
    W.battle('c4frag' + n, {}, async res => {
      W.locked = true;
      await c2say(res === 'spared'
        ? (n === 1 ? ['* (O Fragmento sobe a montanha devagarinho, olhando pra trás.)', '4: Ele não era mau. Só estava com medo.'] : ['* (Os Fragmentos sobem de mãos dadas.)', '3: ...Tá. Até que eles eram fofos.'])
        : ['* (A fumaça foge morro acima, pro farol.)', 'A: Ela está chamando os pedaços dela de volta.']);
      W.saveHere(0);
      W.locked = false;
    });
  },

  async boss() {
    const W = World, F = G.flags, p = W.player;
    if (this.busy) return;
    this.busy = true; W.locked = true;
    Sfx.stopMusic(); p.dir = 'up';
    W.focus(F4_LAMP.x, 100);
    await wait(1.4);
    if (!F.f4seen) {
      Sfx.boo();
      await c2show([
        '* (Lá no alto do farol, enrolada na lâmpada apagada, está ELA.)',
        '* (A SOMBRA. Sem a Carmim, ela é só fumaça... e dois olhos vermelhos.)',
        '* (Nas mãos de fumaça, uma bola de luz verde e roxa. A AURORA.)',
        S4('Vocês. Vocês tiraram ela de mim.'),
        S4('Ela era minha. Ela me dava um nome. Uma forma.'),
        S4('Agora eu não sou NADA.'),
        '3: Devolve a luz do céu!',
        S4('Por quê? Aqui em cima é escuro. E frio. Igual ao lugar onde eu nasci.'),
        S4('Eu nasci no fundo do buraco. De todo mundo que caiu... e chorou sozinho.'),
        S4('Se eu ficar com a luz, ninguém nunca mais me deixa no escuro.'),
        'A: ...Então era isso. Você nunca quis guerra. Você tinha MEDO.',
        S4('CALA A BOCA, LUZINHA!'),
        '4: A gente não veio te destruir.',
        '4: A gente veio te mostrar que não precisa ter medo.',
        S4('Então venham. No MEU escuro.'),
      ]);
      F.f4seen = true;
    } else await c2show([S4('De novo? ...Por que vocês não desistem?'), '* (Você está cheio de DETERMINAÇÃO.)']);
    Sfx.roar();
    await c2show(['* (Um rugido corta a noite: os dragões! Tremendo de frio... mas vieram.)']);
    W.focus(null);
    G.hp = G.maxhp;
    W.saveHere(0);
    this.busy = false;
    W.battle('c4sombra', { dragon: G.dragon }, res => this.ending(res));
  },

  async ending(res) {
    const W = World, F = G.flags, p = W.player;
    W.locked = true; this.busy = true;
    F.f4spared = res === 'spared';
    Sfx.playMusic('carmino');
    W.focus(F4_LAMP.x, 110);
    await wait(0.8);
    await c2show(F.f4spared ? ['* (A Sombra para de lutar. Ela abraça a própria fumaça.)'] : ['* (A Sombra não aguenta mais. Ela se encolhe no alto do farol.)']);
    Sfx.whoosh();
    await this.anim('shrink', 2.6);
    F.f4won = true; this.shrink = null;
    this.ent('sombrinha').hidden = false;
    await c2show([
      '* (A fumaça vai encolhendo, encolhendo...)',
      '* (...até sobrar só uma sombrinha do tamanho de um gato. De olhos BRANCOS.)',
      S4mini('...'),
      S4mini('...vocês não foram embora.'),
      S4mini('Todo mundo sempre vai embora. Mas vocês ficaram.'),
      '4: Ninguém merece ficar sozinho no escuro. Nem você.',
      '3: Mas devolve a luz, hein!',
      S4mini('...tá. Desculpa. Eu só queria um pouquinho de luz pra mim.'),
      'A: Sabe de uma coisa? A luz não acaba quando a gente divide.',
      'A: Ela fica é MAIOR.',
    ]);
    Sfx.magic();
    await this.anim('orbBack', 1.8);
    this.orbBack = null; F.f4lamp = true;
    Game.flashWhite = 0.6; Sfx.save(); W.shake = 0.5;
    await c2show(['* (A luz volta pra lâmpada do farol. Ela acende com um VUUUUM!)', '* (O feixe de luz gira e corta a noite inteira.)']);
    Sfx.heal();
    this.rise = { t: 0 };
    await c2show([
      almaSay(2, 'Agora é com a gente. Vamos lá pra cima, acender o céu!'),
      almaSay(0, 'Obrigada por tudo. A gente nunca vai esquecer vocês.'),
      '* (As seis almas saem das lamparinas e sobem pro céu, deixando um rastro colorido.)',
    ]);
    await wait(1.5);
    W.saveHere(0);
    await Fade.to(1, 1.5);
    this.rise = null; W.focus(null);
    Sfx.stopMusic();
    C2.scene(Aurora4);
  },

  async useStar() {
    const W = World;
    G.hp = G.maxhp; Sfx.save(); W.saveHere(0);
    await c2say(['* (A estrela brilha mais que tudo nesta montanha escura.)', '* (Ela te enche de DETERMINAÇÃO.)', '* HP recuperado. Jogo salvo.']);
  },

  async call(o) {
    if (o === 'Instrutor' && G.flags.c2soul) { await c2say(['A: Não precisa ligar, bobinho. Eu tô aqui dentro. Hehe.']); return true; }
    if (o === '???') { Sfx.ring(); await wait(0.5); await c2say(['* (Chamando...)', '* (Esse número não existe mais.)']); return true; }
    return false;
  },

  // ----- desenho -----
  drawLamp(i, x, y, t) {
    const lit = G.flags['f4l' + i], c = ALMAS4[i].c;
    ctx.fillStyle = '#000'; ctx.fillRect(x - 3, y - 40, 6, 40); ctx.fillRect(x - 8, y - 5, 16, 5);
    ctx.fillStyle = '#3a3e50'; ctx.fillRect(x - 2, y - 40, 4, 39); ctx.fillStyle = '#50566c'; ctx.fillRect(x - 7, y - 4, 14, 3);
    ctx.fillStyle = '#000'; ctx.fillRect(x - 10, y - 62, 20, 23);
    ctx.fillStyle = lit ? rgba4(c, 0.55 + Math.sin(t * 5 + i) * 0.1) : '#141a2a'; ctx.fillRect(x - 8, y - 60, 16, 19);
    if (lit) drawSpr(SPR.almas4[i], x - 8, y - 58 + Math.round(Math.sin(t * 3 + i) * 1.5), 1);
    else { ctx.fillStyle = 'rgba(200,230,255,0.35)'; ctx.fillRect(x - 6, y - 58, 5, 1); ctx.fillRect(x + 1, y - 50, 4, 1); ctx.fillRect(x - 3, y - 45, 6, 1); }
    ctx.fillStyle = '#000'; ctx.fillRect(x - 1, y - 60, 2, 19);
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.moveTo(x - 13, y - 61); ctx.lineTo(x, y - 72); ctx.lineTo(x + 13, y - 61); ctx.fill();
    ctx.fillStyle = '#2e3244'; ctx.beginPath(); ctx.moveTo(x - 10, y - 62); ctx.lineTo(x, y - 70); ctx.lineTo(x + 10, y - 62); ctx.fill();
    ctx.fillStyle = '#f4f8ff'; ctx.fillRect(x - 8, y - 65, 16, 2);
  },

  drawOverlay(W, sx, sy) {
    const t = W.t, F = G.flags, p = W.player, won = F.f4won;
    // aurora no céu (lá no topo do mapa): fraquinha e cinza até a luz voltar
    const top = sy(0);
    if (top > -260) {
      if (F.f4lamp) drawAurora(top - 40, 220, 1, t);
      else { ctx.fillStyle = 'rgba(120,130,160,0.06)'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(0, top + 20 + i * 20); for (let x = 0; x <= 640; x += 32) ctx.lineTo(x, top + 10 + i * 18 + Math.sin(x * 0.012 + t * 0.3 + i) * 16); ctx.lineTo(640, top - 80); ctx.lineTo(0, top - 80); ctx.fill(); } }
    }
    // névoas de sombra
    F4_GATES.forEach((gt, gi) => {
      const a = F[gt.flag] ? (this.melt[gi] || 0) : 1;
      if (a <= 0) return;
      for (let j = 0; j < gt.h; j++) for (let i = 0; i < gt.w; i++) {
        const cx = sx(tx2x(gt.x + i)), cy = sy(gt.y * TS + j * TS + 8);
        for (let k = 0; k < 3; k++) {
          const ox = Math.sin(t * 1.3 + i * 2 + k * 2.1 + j) * 8, oy = Math.cos(t * 1.1 + i + k * 1.7) * 6 - (1 - a) * 40;
          ctx.fillStyle = `rgba(${18 + k * 10},6,${34 + k * 12},${0.55 * a})`; ctx.beginPath(); ctx.arc(cx + ox, cy + oy, 22 - k * 4, 0, Math.PI * 2); ctx.fill();
        }
      }
    });
    // a Sombra enrolada no farol, segurando a aurora roubada (ou encolhendo no final)
    const L = { x: sx(F4_LAMP.x), y: sy(F4_LAMP.y) };
    let shadowAt = null;
    if (!won) {
      const k = this.shrink ? this.shrink.t : 0, sc = 4 - k * 3.5;
      const end = { x: sx(tx2x(23)), y: sy(ty2y(11)) };
      const cx = L.x + (end.x - L.x) * k, cy = L.y + 10 + (end.y - 20 - L.y - 10) * k;
      shadowAt = { x: cx, y: cy, sc };
      ctx.strokeStyle = `rgba(20,6,34,${0.8 * (1 - k) * (1 - k)})`; ctx.lineWidth = 8 * (1 - k);
      if (k < 1) for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(cx, cy); ctx.bezierCurveTo(cx - 60 + i * 30, cy + 60 + Math.sin(t * 2 + i) * 20, cx - 50 + i * 25 + Math.sin(t + i) * 20, cy + 140, cx - 40 + i * 20, cy + 220); ctx.stroke(); }
      drawSpr(SPR.sombraRei, cx - 12 * sc, cy - 16 * sc + Math.sin(t * 1.5) * 4, sc, 0.92);
    }
    const orbVisible = !F.f4lamp && !won || this.orbBack;
    let orb = null;
    if (orbVisible) {
      const k = this.orbBack ? this.orbBack.t : 0;
      const from = shadowAt ? { x: shadowAt.x, y: shadowAt.y + 6 * shadowAt.sc } : { x: L.x, y: L.y + 60 };
      orb = { x: from.x + (L.x - from.x) * k, y: from.y + (L.y - from.y) * k - Math.sin(k * Math.PI) * 60 };
    }
    // ----- ESCURIDÃO com furos de luz -----
    const lit = this.litCount();
    const dark = won ? (F.f4lamp ? 0.12 : 0.4) : 0.88 - lit * 0.03;
    const dk = this.dk || (this.dk = makeCanvas(640, 480, () => {}));
    const g = dk.getContext('2d');
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 640, 480);
    g.fillStyle = `rgba(4,6,22,${dark})`; g.fillRect(0, 0, 640, 480);
    g.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(0.55, 'rgba(0,0,0,0.75)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
    const glows = [];
    hole(sx(p.x), sy(p.y - 12), (F.f4souls ? 110 : 75) + Math.sin(t * 3) * 3);
    for (let i = 0; i < 6; i++) if (F['f4l' + i]) {
      const [lx, ly] = F4_LAMPS[i], x = sx(tx2x(lx)), y = sy(ty2y(ly) - 25), r = 135 + Math.sin(t * 6 + i * 2) * 5 + Math.sin(t * 13 + i) * 3;
      hole(x, y, r); glows.push([x, y, 90, ALMAS4[i].c, 0.3]);
    }
    { const x = sx(tx2x(32)), y = sy(ty2y(28) - 8); hole(x, y, 60); glows.push([x, y, 34, '#ffe680', 0.3 + Math.sin(t * 3) * 0.08]); } // a estrela
    if (orb) { hole(orb.x, orb.y, 80); glows.push([orb.x, orb.y, 60, '#7affc8', 0.35]); }
    if (F.f4lamp) { hole(L.x, L.y, 260); glows.push([L.x, L.y, 140, '#fff4c0', 0.45]); }
    const ring = this.ringSouls();
    for (const s of ring) { hole(sx(s.x), sy(s.y), 34); glows.push([sx(s.x), sy(s.y), 26, ALMAS4[s.i].c, 0.35]); }
    if (this.fly) { const f = this.flyPos(); hole(sx(f.x), sy(f.y), 50); glows.push([sx(f.x), sy(f.y), 36, ALMAS4[this.fly.i].c, 0.5]); }
    if (this.flash) { this.flash.t += 1 / 60; if (this.flash.t < 1) { const x = sx(this.flash.x), y = sy(this.flash.y); hole(x, y, 140 + this.flash.t * 120); glows.push([x, y, 60 + this.flash.t * 140, this.flash.c, 0.6 * (1 - this.flash.t)]); } else this.flash = null; }
    ctx.drawImage(dk, 0, 0);
    if (F.f4lamp) { // a lâmpada acesa dentro do vidro
      ctx.fillStyle = '#fff4c0'; ctx.fillRect(sx(F4_LAMP.x - 13), sy(13), 24, 46); ctx.fillRect(sx(F4_LAMP.x + 1), sy(13), 24, 46);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(L.x - 8, sy(18), 16, 24);
    }
    // brilhos coloridos (luz somada)
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const [x, y, r, c, a] of glows) { const q = ctx.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, rgba4(c, a)); q.addColorStop(1, rgba4(c, 0)); ctx.fillStyle = q; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
    // feixe do farol girando
    if (F.f4lamp) {
      const a = t * 0.9;
      for (const s of [0, Math.PI]) {
        const q = ctx.createRadialGradient(L.x, L.y, 10, L.x, L.y, 420); q.addColorStop(0, 'rgba(255,240,180,0.35)'); q.addColorStop(1, 'rgba(255,240,180,0)');
        ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(L.x, L.y); ctx.arc(L.x, L.y, 420, a + s - 0.16, a + s + 0.16); ctx.closePath(); ctx.fill();
      }
    }
    ctx.restore();
    // por cima do escuro: olhos da sombra e da névoa, a aurora roubada, as almas
    if (shadowAt && !this.shrink) {
      const e = 0.6 + Math.sin(t * 5) * 0.4, s = shadowAt.sc;
      ctx.fillStyle = `rgba(255,30,50,${e})`; ctx.fillRect(shadowAt.x - 3 * s, shadowAt.y - 10 * s + Math.sin(t * 1.5) * 4, 2 * s, s); ctx.fillRect(shadowAt.x + 2 * s, shadowAt.y - 10 * s + Math.sin(t * 1.5) * 4, 2 * s, s);
    }
    F4_GATES.forEach((gt, gi) => {
      if (F[gt.flag]) return;
      for (let i = 0; i < 3; i++) {
        const blink = (t * 0.7 + i * 0.37 + gi * 0.2) % 2 > 1.85;
        if (blink) continue;
        const ex = sx(tx2x(gt.x + 1 + i * 2)) + Math.sin(t + i) * 6, ey = sy(gt.y * TS + 10 + (i % 2) * 12);
        ctx.fillStyle = 'rgba(255,40,60,0.85)'; ctx.fillRect(ex - 5, ey, 3, 3); ctx.fillRect(ex + 3, ey, 3, 3);
      }
    });
    if (orb) {
      const r = 10 + Math.sin(t * 4) * 2;
      for (let i = 0; i < 3; i++) { ctx.fillStyle = ['rgba(90,255,160,0.5)', 'rgba(120,200,255,0.5)', 'rgba(200,120,255,0.5)'][i]; ctx.beginPath(); ctx.arc(orb.x + Math.cos(t * 3 + i * 2.1) * 4, orb.y + Math.sin(t * 3 + i * 2.1) * 4, r, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(orb.x, orb.y, 4, 0, Math.PI * 2); ctx.fill();
    }
    for (const s of ring) drawSpr(SPR.almas4[s.i], sx(s.x) - 8, sy(s.y) - 7, 1);
    if (this.fly) { const f = this.flyPos(); drawSpr(SPR.almas4[this.fly.i], sx(f.x) - 8, sy(f.y) - 7, 1); }
    // as almas subindo pro céu (final)
    if (this.rise) {
      this.rise.t += 1 / 60;
      for (let i = 0; i < 6; i++) {
        const k = this.rise.t, x = 70 + i * 100 + Math.sin(k * 2 + i) * 30, y = 520 - k * 160 * (0.8 + i * 0.07);
        if (y < -20) continue;
        ctx.fillStyle = rgba4(ALMAS4[i].c, 0.25); for (let j = 1; j < 6; j++) ctx.fillRect(x - 2, y + j * 10, 4, 6);
        drawSpr(SPR.almas4[i], x - 8, y - 7, 1);
      }
    }
    // neve caindo
    ctx.fillStyle = 'rgba(235,242,255,0.8)';
    for (let i = 0; i < 55; i++) ctx.fillRect(((i * 97 + Math.sin(t * 0.8 + i) * 22 + t * 12) % 680) - 20, (i * 61 + t * (28 + (i % 4) * 6)) % 480, 2, 2);
  },

  // as almas que ainda não entraram numa lamparina giram em volta do jogador
  ringSouls() {
    const F = G.flags, p = World.player, t = World.t;
    if (!F.f4souls || F.f4won) return [];
    const list = [];
    for (let i = 0; i < 6; i++) if (!F['f4l' + i] && !(this.fly && this.fly.i === i)) list.push(i);
    const drop = this.descend ? (1 - this.descend.t) : 0;
    return list.map((i, k) => {
      const a = t * 1.4 + k * Math.PI * 2 / list.length;
      return { i, x: p.x + Math.cos(a) * (18 + drop * 60), y: p.y - 14 + Math.sin(a) * 8 - drop * drop * 160 };
    });
  },
  flyPos() {
    const f = this.fly, k = f.t;
    return { x: f.x0 + (f.x1 - f.x0) * k, y: f.y0 + (f.y1 - f.y0) * k - Math.sin(k * Math.PI) * 26 };
  },
};

// ---------------- 6. A CENA FINAL: O CÉU DA AURORA ----------------
const Aurora4 = {
  enter() {
    Object.assign(this, { t: 0, k: 0, kT: 0, lights: 0, lightsT: 0, ghost: null, red: null });
    Fade.a = 1; Fade.to(0, 0.6);
    Sfx.playMusic('aurora4');
    this.run();
  },
  async run() {
    await wait(1.4);
    await c2show(['* (O feixe do farol corta a noite.)', '* (E, lá em cima, o céu começa a acender.)'], true);
    this.kT = 1;
    await wait(3.4);
    this.lightsT = 1;
    await c2show([
      '* (Lá embaixo, uma por uma, as janelas da Vila Aurora acendem de novo.)',
      { who: 'jorge', t: '* (lá de baixo) OLHA O CÉU! A AURORA VOLTOU!' },
      '3: A gente conseguiu... DE NOVO!',
      '4: Ela está ainda mais bonita que antes.',
      S4mini('...é a coisa mais linda que eu já vi.'),
    ], true);
    Sfx.heal();
    this.ghost = { t: 0, back: 0 };
    await wait(1.6);
    await c2show([
      'A: ...Estão vendo aquela luz vermelha, bem no meio da aurora?',
      'A: É ela. A poeira que brilhava. A Carmim.',
    ], true);
    Sfx.magic();
    this.red = { t: 0 };
    await wait(5.2);
    await c2show([
      '* (A luz vermelha desce do céu e dá uma volta em volta do Carmino. Bem devagar. Como um abraço.)',
      'A: ...Oi, irmãzinha.',
      'A: Agora você pode descansar. Eu cuido deles daqui.',
      '* (A luz vermelha pisca duas vezes... e sobe de volta pra aurora.)',
    ], true);
    await wait(2.6);
    await c2show([
      '3: ...Você não vai com ela?',
      'A: Ainda não. Eu prometi que ia ficar mais um pouquinho, lembra?',
      'A: E vocês ainda têm muito o que aprender. Hehe.',
      'A: A lição de hoje foi essa: o escuro não é mau. Às vezes ele só está com medo.',
    ], true);
    this.ghost.back = 0.01; Sfx.heal();
    await wait(2.2);
    await c2show([
      '* (A alma do Carmino volta pro seu peito, quentinha.)',
      S4mini('...ei.'),
      S4mini('Eu nasci lá no fundo do buraco, sabia? Onde todo mundo cai.'),
      S4mini('E lá embaixo... ainda tem muito, muito escuro.'),
      '4: ...Então um dia a gente desce lá também.',
      '3: Com lanterna. E comida. MUITA comida.',
      '* (Lá em cima, a aurora brilha. Lá embaixo, a vila canta.)',
      '* Você está cheio de DETERMINAÇÃO.',
    ], true);
    await wait(1.5);
    await Fade.to(1, 2);
    Sfx.stopMusic();
    C2.end(4);
  },
  update(dt) {
    this.t += dt; Dialog.update(dt);
    this.k += (this.kT - this.k) * Math.min(1, dt * 0.5);
    this.lights += (this.lightsT - this.lights) * Math.min(1, dt * 0.4);
    if (this.ghost) { this.ghost.t += dt; if (this.ghost.back) this.ghost.back += dt; }
    if (this.red) this.red.t += dt;
  },
  draw() {
    const t = this.t, k = this.k;
    const g = ctx.createLinearGradient(0, 0, 0, 380);
    g.addColorStop(0, '#02030e'); g.addColorStop(1, k > 0.5 ? '#1c3256' : '#101a36');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 110; i++) { ctx.fillStyle = `rgba(255,255,255,${0.3 + 0.35 * Math.sin(t * 1.7 + i * 3.1)})`; ctx.fillRect((i * 151) % 640, (i * 89) % 300, i % 7 ? 1 : 2, i % 7 ? 1 : 2); }
    drawAurora(10, 300, k, t);
    const gh = this.ghost;
    // montanhas
    ctx.fillStyle = '#0c1630'; ctx.beginPath(); ctx.moveTo(0, 330); ctx.lineTo(90, 230); ctx.lineTo(150, 270); ctx.lineTo(250, 190); ctx.lineTo(360, 280); ctx.lineTo(470, 220); ctx.lineTo(560, 280); ctx.lineTo(640, 240); ctx.lineTo(640, 400); ctx.lineTo(0, 400); ctx.fill();
    ctx.fillStyle = 'rgba(220,235,255,0.5)'; ctx.beginPath(); ctx.moveTo(250, 190); ctx.lineTo(228, 208); ctx.lineTo(262, 204); ctx.lineTo(275, 210); ctx.fill();
    ctx.beginPath(); ctx.moveTo(470, 220); ctx.lineTo(452, 234); ctx.lineTo(486, 232); ctx.fill();
    // o farol lá no pico, com o feixe girando
    const fx = 250, fy = 150;
    ctx.fillStyle = '#000'; ctx.fillRect(fx - 7, fy, 14, 42); ctx.fillStyle = '#d8dce4'; ctx.fillRect(fx - 5, fy + 2, 10, 40);
    ctx.fillStyle = '#c8302a'; ctx.fillRect(fx - 5, fy + 12, 10, 7); ctx.fillRect(fx - 5, fy + 28, 10, 7);
    ctx.fillStyle = '#fff4c0'; ctx.fillRect(fx - 4, fy - 8, 8, 8); ctx.fillStyle = '#c8302a'; ctx.beginPath(); ctx.moveTo(fx - 7, fy - 8); ctx.lineTo(fx, fy - 15); ctx.lineTo(fx + 7, fy - 8); ctx.fill();
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const ba = t * 0.9;
    for (const s of [0, Math.PI]) { const q = ctx.createRadialGradient(fx, fy - 4, 4, fx, fy - 4, 520); q.addColorStop(0, 'rgba(255,240,180,0.4)'); q.addColorStop(1, 'rgba(255,240,180,0)'); ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(fx, fy - 4); ctx.arc(fx, fy - 4, 520, ba + s - 0.1, ba + s + 0.1); ctx.closePath(); ctx.fill(); }
    const lq = ctx.createRadialGradient(fx, fy - 4, 0, fx, fy - 4, 40); lq.addColorStop(0, 'rgba(255,250,210,0.8)'); lq.addColorStop(1, 'rgba(255,250,210,0)'); ctx.fillStyle = lq; ctx.fillRect(fx - 40, fy - 44, 80, 80);
    ctx.restore();
    // a vila lá embaixo, acendendo
    ctx.fillStyle = '#14203c'; ctx.beginPath(); ctx.moveTo(300, 400); ctx.lineTo(380, 330); ctx.lineTo(640, 320); ctx.lineTo(640, 400); ctx.fill();
    for (let i = 0; i < 9; i++) {
      const hx = 400 + i * 26 + (i % 2) * 6, hy = 336 - (i % 3) * 4;
      ctx.fillStyle = '#000'; ctx.fillRect(hx - 1, hy - 1, 20, 14); ctx.fillStyle = '#3a2a24'; ctx.fillRect(hx, hy, 18, 12);
      ctx.fillStyle = '#e8eef8'; ctx.beginPath(); ctx.moveTo(hx - 3, hy); ctx.lineTo(hx + 9, hy - 8); ctx.lineTo(hx + 21, hy); ctx.fill();
      const on = this.lights > (i + 1) / 10;
      ctx.fillStyle = on ? '#ffd36a' : '#1a1410'; ctx.fillRect(hx + 4, hy + 4, 4, 4); ctx.fillRect(hx + 11, hy + 4, 4, 4);
      if (on) { const q = ctx.createRadialGradient(hx + 9, hy + 6, 0, hx + 9, hy + 6, 22); q.addColorStop(0, 'rgba(255,210,110,0.35)'); q.addColorStop(1, 'rgba(255,210,110,0)'); ctx.fillStyle = q; ctx.fillRect(hx - 13, hy - 16, 44, 44); }
    }
    // o penhasco de neve na frente, com o grupo olhando o céu
    ctx.fillStyle = '#c8d6ea'; ctx.beginPath(); ctx.moveTo(0, 392); ctx.quadraticCurveTo(200, 368, 440, 384); ctx.lineTo(500, 480); ctx.lineTo(0, 480); ctx.fill();
    ctx.fillStyle = '#e4ecf6'; ctx.beginPath(); ctx.moveTo(0, 400); ctx.quadraticCurveTo(200, 378, 430, 392); ctx.lineTo(470, 480); ctx.lineTo(0, 480); ctx.fill();
    const up = s => (s.up || s.down)[0];
    drawSpr(SPR.dragon[G.dragon || 'lava'].left[Math.floor(t * 2) % 2], 30, 330, 3);
    drawSpr(up(SPR.partySet.kai), 160, 330, 3);
    drawSpr(SPR.player.up[0], 205, 326, 3);
    drawSpr(up(SPR.partySet.luna), 250, 330, 3);
    drawSpr(SPR.sombrinha, 300, 360 + Math.sin(t * 3) * 2, 2);
    // a alma do Carmino
    if (gh) {
      const u = gh.back ? Math.min(1, gh.back / 2) : 0, a = Math.min(1, gh.t / 1.5) * (1 - u);
      const x = 226 + Math.sin(t * 1.5) * 4 * (1 - u), y = 250 + u * 90 + Math.sin(t * 2) * 5 * (1 - u), sc = 3 * (1 - u * 0.7);
      const q = ctx.createRadialGradient(x, y + 40, 0, x, y + 40, 70); q.addColorStop(0, `rgba(150,240,255,${0.35 * a})`); q.addColorStop(1, 'rgba(150,240,255,0)');
      ctx.fillStyle = q; ctx.fillRect(x - 70, y - 30, 140, 140);
      if (a > 0.01) drawSpr(SPR.instrSoul, x - SPR.instrSoul.width * sc / 2, y, sc, a * 0.85);
    }
    if (this.red) {
      const r = this.red.t, gx = 226, gy = 290;
      let rx, ry;
      if (r < 2.4) { const q = r / 2.4; rx = 330 + (gx + 45 - 330) * q; ry = 70 + (gy - 70) * q; }
      else if (r < 5) { const a = (r - 2.4) * 2.4; rx = gx + Math.cos(a) * 45; ry = gy + Math.sin(a) * 18; }
      else { const q = Math.min(1, (r - 5) / 2.5); rx = gx + 45 + (330 - gx - 45) * q; ry = gy + (70 - gy) * q; }
      const q = ctx.createRadialGradient(rx, ry, 0, rx, ry, 30); q.addColorStop(0, 'rgba(255,90,90,0.9)'); q.addColorStop(1, 'rgba(255,40,60,0)');
      ctx.fillStyle = q; ctx.fillRect(rx - 30, ry - 30, 60, 60);
    }
    // faíscas coloridas subindo
    for (let i = 0; i < 24; i++) {
      const q = (t * 0.08 + i / 24) % 1, x = (i * 89) % 640 + Math.sin(t + i) * 10, y = 470 - q * 460;
      ctx.fillStyle = rgba4(ALMAS4[i % 6].c, 0.6 * k * (1 - q)); ctx.fillRect(x, y, 3, 3);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 40; i++) ctx.fillRect(((i * 97 + Math.sin(t + i) * 20 + t * 10) % 660) - 10, (i * 53 + t * 30) % 480, 2, 2);
    Dialog.draw();
  },
};

// Comida nova
Object.assign(ITEMS, { 'Sopa de Peixe': { heal: 60, price: 0, text: '* Você tomou a Sopa de Peixe do Seu Jorge.\n* Esquentou até a ponta dos dedos.' } });
