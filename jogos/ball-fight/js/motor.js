/* =====================================================================
   BALL FIGHT · motor: física das bolas, armas, projéteis, efeitos,
   dano, estados e a IA dos bots. O movimento é só física: quem joga
   controla os poderes.
   ===================================================================== */
(function () {
'use strict';
const BF = window.BF;
const { clamp, rnd, pick } = BF.u;
const L = 1000, DT = 1 / 60;
const LINHA = { feixe: 1, parede: 1, corte: 1, fenda: 1, constel: 1, fogo: 1 };
BF.LINHA = LINHA;
BF.L = L;

BF.ARENAS = {
  classica: { nome: 'Clássica', cor: '#8b7bff', fundo: ['#17132e', '#090713'], obst: [] },
  vulcao: { nome: 'Vulcão', cor: '#ff6a2b', fundo: ['#2b0f08', '#0c0403'], obst: [[260, 260, 62], [740, 740, 62]] },
  geleira: { nome: 'Geleira', cor: '#6fe0ff', fundo: ['#0b2236', '#040b14'], obst: [[500, 500, 80]] },
  neon: { nome: 'Neon', cor: '#ff3dcb', fundo: ['#230b2c', '#09030d'], obst: [[250, 500, 48], [750, 500, 48]] },
  cosmos: { nome: 'Cosmos', cor: '#ffd166', fundo: ['#0c1033', '#02030c'], obst: [] },
  queda: { nome: 'Queda', cor: '#5ef38c', fundo: ['#0d2418', '#030a06'], obst: [], grav: 780 }
};

/* ---------------- armas ---------------- */
const ARMAS = {
  espada: { len: 64, larg: 10, w: 3.4, dano: 6, cab: 0, cd: .4 },
  katana: { len: 78, larg: 7, w: 4.3, dano: 6, cab: 0, cd: .38 },
  lanca: { len: 98, larg: 7, w: 2.5, dano: 5, cab: 0, cd: .45 },
  martelo: { len: 56, larg: 9, w: 2.3, dano: 10, cab: 19, cd: .5 },
  serra: { len: 58, larg: 8, w: 3, dano: 3.2, cab: 21, cd: .16 },
  garra: { len: 30, larg: 16, w: 5.2, dano: 3.5, cab: 0, cd: .22 },
  tentaculo: { len: 74, larg: 11, w: 2.2, dano: 3.5, cab: 0, cd: .35 },
  ponteiro: { len: 62, larg: 6, w: 3, dano: 4.5, cab: 0, cd: .35 },
  cetro: { len: 60, larg: 8, w: 2.8, dano: 5, cab: 13, cd: .42 },
  foice: { len: 70, larg: 8, w: 3.6, dano: 7, cab: 0, cd: .42 },
  asa: { len: 52, larg: 14, w: 2, dano: 3, cab: 0, cd: .35 },
  cristal: { len: 78, larg: 12, w: 2.4, dano: 4, cab: 0, cd: .35 }
};
for (const k in ARMAS) { ARMAS[k].len = Math.round(ARMAS[k].len * 1.32); ARMAS[k].tipo = k; }
BF.ARMAS = ARMAS;

/* ---------------- mundo ---------------- */
BF.novoMundo = function (cfg) {
  const arenaId = cfg.arena || 'classica', ar = BF.ARENAS[arenaId] || BF.ARENAS.classica;
  const W = { t: 0, L, arenaId, arena: ar, grav: ar.grav || 0, obst: ar.obst.map(o => ({ x: o[0], y: o[1], r: o[2] })), bolas: [], proj: [], efx: [], ev: [], agenda: [],
    hitstop: 0, slow: 0, fim: null, sobre: 1, parado: { dono: -1, t: 0 }, seq: 1, modo: cfg.modo || 'bot', velSim: 1, fimT: 0, combo: {} };
  const n = cfg.bolas.length;
  cfg.bolas.forEach((bc, i) => {
    let x, y;
    if (n === 2) { x = i ? 730 : 270; y = i ? 300 : 700; }
    else { const a = -Math.PI / 2 + i / n * Math.PI * 2; x = 500 + Math.cos(a) * 320; y = 500 + Math.sin(a) * 320; }
    W.bolas.push(criarBola(W, bc, i, x, y, cfg));
  });
  return W;
};

function criarBola(W, bc, i, x, y, cfg) {
  const d = BF.BOLAS[bc.def] || BF.BOLAS.lamina;
  const nv = bc.nivel || 1, mult = 1 + (nv - 1) * .04;
  const hp = Math.round((d.hp || 100) * mult * (bc.hpMult || 1) * (cfg.hpMult || 1));
  const a0 = Math.atan2(500 - y, 500 - x) + rnd(-.9, .9);
  const v0 = d.vel || 330;
  const b = {
    i, def: d.id, d, time: bc.time == null ? i : bc.time, ctrl: bc.ctrl || 'ia', dif: bc.dif == null ? 2 : bc.dif, nome: bc.nome || d.nome, nivel: nv,
    x, y, vx: Math.cos(a0) * v0, vy: Math.sin(a0) * v0, r: d.r || 62, r0: d.r || 62, hp, hpMax: hp, dmg: mult * (bc.dmgMult || 1), massa: d.massa || 1, v0,
    armas: (d.armas || []).map((a, k) => { const ar = Object.assign({}, ARMAS[a.tipo], a, { a: (a.off || 0) + rnd(0, 6.283), dir: k % 2 ? -1 : 1, hits: {}, ganho: 0, rastro: [] }); ar.dano *= 1.6; return ar; }),
    hab: (d.hab || []).map(h => Object.assign({}, h, { t: h.ult ? 0 : h.cd * .45, carga: 0, iaT: 0 })),
    st: {}, acertos: 0, vivo: true, flash: 0, extra: {}, morreuEm: 0, dano: 0, cor: d.cor, cor2: d.cor2, escala: 1, alpha: 1
  };
  if (d.init) d.init(W, b, H);
  return b;
}

/* ---------------- eventos visuais (vão também pela rede) ---------------- */
const ev = (W, ...a) => { W.ev.push(a); };

/* ---------------- helpers usados pelas habilidades ---------------- */
const H = BF.H = {};
H.ev = ev;
H.inimigos = (W, b) => W.bolas.filter(o => o.vivo && o.time !== b.time);
H.alvo = (W, b, ignorarInvis) => {
  let m = null, md = 1e9;
  for (const o of W.bolas) { if (!o.vivo || o.time === b.time) continue; if (!ignorarInvis && o.st.invis > 0) continue; const d = Math.hypot(o.x - b.x, o.y - b.y); if (d < md) { md = d; m = o; } }
  return m || (ignorarInvis ? null : H.alvo(W, b, true));
};
H.angAlvo = (W, b) => { const o = H.alvo(W, b); return o ? Math.atan2(o.y - b.y, o.x - b.x) : Math.atan2(b.vy, b.vx); };
H.depois = (W, t, fn) => W.agenda.push({ t: W.t + t, fn });
H.status = (W, alvo, nome, dur, val) => {
  if (!alvo.vivo) return;
  if ((nome === 'atord' || nome === 'cong' || nome === 'lento' || nome === 'silencio' || nome === 'queima' || nome === 'veneno') && (alvo.st.invul > 0 || alvo.st.imune > 0)) return;
  alvo.st[nome] = Math.max(alvo.st[nome] || 0, dur);
  if (val != null) alvo.st[nome + 'V'] = val;
  if (nome === 'cong') { ev(W, 'anel', alvo.x, alvo.y, alvo.r * 1.6, '#bdf3ff'); ev(W, 'som', 'gelo'); }
  if (nome === 'atord') ev(W, 'txt', alvo.x, alvo.y - alvo.r - 20, 'ATORDOADO', '#ffe066');
  if (nome === 'silencio') ev(W, 'txt', alvo.x, alvo.y - alvo.r - 20, 'SILENCIADO', '#c3c3ff');
};
H.cura = (W, b, q) => { if (!b.vivo) return; const v = Math.min(q, b.hpMax - b.hp); b.hp += v; if (v > 0) { ev(W, 'num', b.x, b.y - b.r, '+' + Math.round(v), '#6dffa8'); ev(W, 'brilho', b.x, b.y, b.r * 2.2, '#6dffa8'); } };
H.empurra = (alvo, ax, ay, f) => { if (alvo.st.cong > 0 || alvo.st.ancora > 0) return; const m = Math.hypot(ax, ay) || 1; alvo.vx += ax / m * f / alvo.massa; alvo.vy += ay / m * f / alvo.massa; };
H.dash = (W, b, a, vel, dur) => { b.vx = Math.cos(a) * vel; b.vy = Math.sin(a) * vel; b.st.dash = dur; ev(W, 'rastroDash', b.i, dur); };
H.tp = (W, b, x, y) => { ev(W, 'tp', b.x, b.y, b.cor); b.x = clamp(x, b.r + 2, L - b.r - 2); b.y = clamp(y, b.r + 2, L - b.r - 2); ev(W, 'tp', b.x, b.y, b.cor); };
H.proj = (W, b, o) => {
  const a = o.a == null ? H.angAlvo(W, b) : o.a, v = o.vel == null ? 600 : o.vel;
  const p = Object.assign({ id: W.seq++, vis: 'orbe', x: b.x + Math.cos(a) * (b.r + 6), y: b.y + Math.sin(a) * (b.r + 6), vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 10, dano: 6, cor: b.cor, vida: 3, dono: b.i, time: b.time, ang: a, gira: 0, hitCd: .5, hits: {}, t: 0 }, o);
  if (o.x != null) { p.x = o.x; p.y = o.y; }
  p.v = v;
  W.proj.push(p); return p;
};
H.efx = (W, b, o) => { const e = Object.assign({ id: W.seq++, vis: 'zona', x: b.x, y: b.y, a: 0, len: 0, larg: 0, r: 60, cor: b.cor, t: 0, dur: 1, dono: b.i, time: b.time, hits: {}, tick: .2 }, o); W.efx.push(e); return e; };
H.area = (W, b, x, y, r, dano, cor, opt = {}) => {
  ev(W, 'explo', x, y, r, cor || b.cor);
  for (const o of W.bolas) {
    if (!o.vivo || o.time === b.time) continue;
    const d = Math.hypot(o.x - x, o.y - y);
    if (d < r + o.r) {
      H.dano(W, o, dano, b, { cor });
      if (opt.empurra) H.empurra(o, o.x - x, o.y - y, opt.empurra);
      if (opt.status) H.status(W, o, opt.status, opt.dur || 1, opt.val);
    }
  }
};
H.puxar = (W, b, x, y, raio, forca) => {
  for (const o of W.bolas) { if (!o.vivo || o.time === b.time) continue; const dx = x - o.x, dy = y - o.y, d = Math.hypot(dx, dy); if (d < raio && d > 1) { o.vx += dx / d * forca * DT * 60 / o.massa; o.vy += dy / d * forca * DT * 60 / o.massa; } }
};

/* ---------------- dano ---------------- */
H.dano = function (W, alvo, q, fonte, opt = {}) {
  if (!alvo || !alvo.vivo || q <= 0 || W.fim) return 0;
  if (alvo.st.invul > 0) { if (W.t - (alvo.extra.imuneT || -9) > .5) { alvo.extra.imuneT = W.t; ev(W, 'txt', alvo.x, alvo.y - alvo.r - 14, 'IMUNE', '#fff3b0'); } return 0; }
  if (alvo.st.reflete > 0 && fonte && fonte !== alvo && !opt.refletido) {
    ev(W, 'anel', alvo.x, alvo.y, alvo.r * 1.4, '#e8f7ff'); ev(W, 'som', 'clash');
    return H.dano(W, fonte, q * .9, alvo, { refletido: true, cor: '#e8f7ff' });
  }
  if (!opt.puro && fonte) q *= fonte.dmg * (fonte.st.furia > 0 ? (fonte.st.furiaV || 1.4) : 1);
  q *= W.sobre;
  if (alvo.st.cong > 0) q *= 1.15;
  if (alvo.d.reducao) q *= alvo.d.reducao(W, alvo, opt) || 1;
  if (alvo.st.marca > 0) q *= 1.25;
  if (alvo.st.escudo > 0) {
    const abs = Math.min(alvo.st.escudoV || 0, q); alvo.st.escudoV -= abs; q -= abs;
    ev(W, 'escudoHit', alvo.x, alvo.y, alvo.r);
    if (alvo.st.escudoV <= 0) { alvo.st.escudo = 0; ev(W, 'anel', alvo.x, alvo.y, alvo.r * 1.5, '#9ef0ff'); }
    if (q <= 0) return 0;
  }
  alvo.hp -= q; alvo.flash = .12; alvo.dano += q;
  ev(W, 'num', alvo.x + rnd(-14, 14), alvo.y - alvo.r - 6, Math.max(1, Math.round(q)), opt.cor || (fonte && fonte.cor) || '#fff', q >= 14 ? 1 : 0);
  for (const h of alvo.hab) if (h.ult) h.carga = Math.min(100, h.carga + q * .55);
  if (fonte && fonte !== alvo) {
    for (const h of fonte.hab) if (h.ult) h.carga = Math.min(100, h.carga + q * .8);
    const roubo = (fonte.d.roubo || 0) + (fonte.st.sede > 0 ? .5 : 0);
    if (roubo > 0 && fonte.vivo) { const c = Math.min(q * roubo, fonte.hpMax - fonte.hp); if (c > 0.5) { fonte.hp += c; ev(W, 'num', fonte.x, fonte.y - fonte.r - 6, '+' + Math.round(c), '#6dffa8'); } }
    if (fonte.d.aoCausar) fonte.d.aoCausar(W, fonte, alvo, q, H, opt);
  }
  if (alvo.d.aoSofrer) alvo.d.aoSofrer(W, alvo, fonte, q, H, opt);
  if (q >= 16) { W.hitstop = Math.max(W.hitstop, .05); ev(W, 'tremer', Math.min(14, q * .5)); }
  if (alvo.hp <= 0) {
    if (alvo.d.renascer && !alvo.extra.renasceu) {
      alvo.extra.renasceu = true; alvo.hp = Math.round(alvo.hpMax * .4); alvo.st.invul = 1.5;
      ev(W, 'renascer', alvo.x, alvo.y, alvo.cor); ev(W, 'som', 'ult'); ev(W, 'corte', alvo.i, 'Renascer');
      return q;
    }
    alvo.hp = 0; alvo.vivo = false; alvo.morreuEm = W.t;
    ev(W, 'morte', alvo.x, alvo.y, alvo.r, alvo.cor, alvo.cor2); ev(W, 'som', 'morte'); ev(W, 'tremer', 22);
    W.slow = Math.max(W.slow, 1.1);
    if (fonte && fonte.vivo && fonte.d.aoMatar) fonte.d.aoMatar(W, fonte, alvo, H);
  }
  return q;
};

/* ---------------- habilidades ---------------- */
BF.podeUsar = (W, b, k) => {
  const h = b.hab[k]; if (!h || !b.vivo || W.fim) return false;
  if (b.st.atord > 0 || b.st.cong > 0 || b.st.silencio > 0) return false;
  if (W.parado.t > 0 && W.parado.dono !== b.i) return false;
  return h.ult ? h.carga >= 100 : h.t <= 0;
};
BF.usarHab = (W, i, k) => {
  const b = W.bolas[i]; if (!b || !BF.podeUsar(W, b, k)) return false;
  const h = b.hab[k];
  if (h.ult) { h.carga = 0; ev(W, 'corte', b.i, h.nome); ev(W, 'som', 'ult'); W.slow = Math.max(W.slow, .45); }
  else { h.t = h.cd; ev(W, 'som', h.som || 'hab'); }
  ev(W, 'hab', b.i, k);
  try { h.fx(W, b, H); } catch (e) { console.error(e); }
  return true;
};

/* ---------------- geometria ---------------- */
function segDist(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1;
  const t = clamp(((px - x1) * dx + (py - y1) * dy) / l2, 0, 1);
  return Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t));
}
function segSeg(a, b) {
  return Math.min(segDist(a.x1, a.y1, b.x1, b.y1, b.x2, b.y2), segDist(a.x2, a.y2, b.x1, b.y1, b.x2, b.y2), segDist(b.x1, b.y1, a.x1, a.y1, a.x2, a.y2), segDist(b.x2, b.y2, a.x1, a.y1, a.x2, a.y2));
}
BF.segDist = segDist;
BF.armaSeg = (b, ar) => {
  const len = (ar.len + ar.ganho) * b.escala, c = Math.cos(ar.a), s = Math.sin(ar.a), r = b.r * .82;
  return { x1: b.x + c * r, y1: b.y + s * r, x2: b.x + c * (b.r + len), y2: b.y + s * (b.r + len) };
};

/* ---------------- IA dos bots ---------------- */
function ia(W, b) {
  const alvo = H.alvo(W, b, true); if (!alvo) return;
  const d = Math.hypot(alvo.x - b.x, alvo.y - b.y) - b.r - alvo.r;
  const reac = [1.6, 1.0, .55, .28, .12][b.dif] || .55;
  const erro = [.45, .25, .12, .05, 0][b.dif] || .1;
  b.hab.forEach((h, k) => {
    if (!BF.podeUsar(W, b, k)) { h.iaT = 0; return; }
    h.iaT += DT;
    if (h.iaT < reac * rnd(.6, 1.4)) return;
    const q = h.ia || 'sempre';
    let ok = true;
    if (q === 'perto') ok = d < (h.iaD || 160);
    else if (q === 'longe') ok = d > (h.iaD || 220);
    else if (q === 'ferido') ok = b.hp < b.hpMax * .55;
    else if (q === 'alvoFerido') ok = alvo.hp < alvo.hpMax * .5 || d < 120;
    else if (q === 'defesa') ok = d < 110 || W.proj.some(p => p.time !== b.time && Math.hypot(p.x - b.x, p.y - b.y) < 170);
    if (!ok && Math.random() < erro * DT * 4) ok = true; // às vezes usa na hora errada
    if (ok || h.iaT > 7) BF.usarHab(W, b.i, k);
  });
}

/* ---------------- passo da simulação ---------------- */
BF.passo = function (W) {
  if (W.hitstop > 0) { W.hitstop -= DT; return; }
  let dt = DT;
  if (W.slow > 0) { W.slow -= DT; dt *= .28; }
  W.t += dt;
  if (W.t > 70) W.sobre = 1 + (W.t - 70) * .03;
  if (W.parado.t > 0) W.parado.t -= dt;
  // agenda
  for (let k = W.agenda.length - 1; k >= 0; k--) { const a = W.agenda[k]; if (W.t >= a.t) { W.agenda.splice(k, 1); try { a.fn(W, H); } catch (e) { console.error(e); } } }
  const B = W.bolas;
  for (const b of B) {
    if (!b.vivo) continue;
    const st = b.st, parado = W.parado.t > 0 && W.parado.dono !== b.i;
    for (const k in st) if (typeof st[k] === 'number' && !k.endsWith('V') && st[k] > 0) { st[k] -= dt; if (st[k] < 0) st[k] = 0; }
    if (st.queima > 0) { b.extra.qt = (b.extra.qt || 0) + dt; if (b.extra.qt > .5) { b.extra.qt = 0; H.dano(W, b, (st.queimaV || 2), null, { cor: '#ff8c3a', puro: true }); ev(W, 'brasa', b.x, b.y, b.r); } }
    if (st.veneno > 0) { b.extra.vt = (b.extra.vt || 0) + dt; if (b.extra.vt > .4) { b.extra.vt = 0; H.dano(W, b, (st.venenoV || 1.5), null, { cor: '#9cff57', puro: true }); } }
    if (!b.vivo) continue;
    for (const h of b.hab) if (!h.ult && h.t > 0 && !parado) h.t -= dt;
    if (b.flash > 0) b.flash -= dt;
    if (b.d.tick && !parado) b.d.tick(W, b, H, dt);
    if (b.ctrl === 'ia' && !parado) ia(W, b);
    // movimento
    if (st.cong > 0 || parado) { b.vx *= .8; b.vy *= .8; if (parado) continue; }
    const s = Math.hypot(b.vx, b.vy) || 1;
    let alvoV = b.v0 * (st.lento > 0 ? .5 : 1) * (st.atord > 0 ? .45 : 1) * (st.furia > 0 ? 1.3 : 1) * (st.rapido > 0 ? 1.45 : 1);
    if (st.dash > 0) alvoV = s;
    if (st.cong > 0) alvoV = 0;
    if (!W.grav) { const k = Math.min(1, dt * 1.6); const ns = s + (alvoV - s) * k; b.vx *= ns / s; b.vy *= ns / s; }
    else { b.vy += W.grav * dt; if (s < alvoV * .7) { b.vx *= 1.01; b.vy *= 1.01; } if (s > alvoV * 2.2) { b.vx *= .985; b.vy *= .985; } }
    if (s < 30 && st.cong <= 0) { const a = rnd(0, 6.28); b.vx += Math.cos(a) * 60; b.vy += Math.sin(a) * 60; }
    b.x += b.vx * dt; b.y += b.vy * dt;
    // paredes
    const r = b.r * b.escala;
    let bateu = false;
    if (b.x < r) { b.x = r; b.vx = Math.abs(b.vx); bateu = true; }
    if (b.x > L - r) { b.x = L - r; b.vx = -Math.abs(b.vx); bateu = true; }
    if (b.y < r) { b.y = r; b.vy = Math.abs(b.vy); bateu = true; }
    if (b.y > L - r) { b.y = L - r; b.vy = -Math.abs(b.vy); bateu = true; }
    for (const o of W.obst) {
      const dx = b.x - o.x, dy = b.y - o.y, d = Math.hypot(dx, dy) || 1;
      if (d < o.r + r) { const nx = dx / d, ny = dy / d; b.x = o.x + nx * (o.r + r); b.y = o.y + ny * (o.r + r); const dot = b.vx * nx + b.vy * ny; if (dot < 0) { b.vx -= 2 * dot * nx; b.vy -= 2 * dot * ny; } bateu = true; }
    }
    if (bateu) {
      const a = Math.atan2(b.vy, b.vx) + rnd(-.09, .09), sp = Math.hypot(b.vx, b.vy);
      b.vx = Math.cos(a) * sp; b.vy = Math.sin(a) * sp;
      ev(W, 'parede', b.x, b.y, b.cor);
      if (b.d.aoParede) b.d.aoParede(W, b, H);
    }
    // armas giram
    const wm = (st.atord > 0 ? 0 : 1) * (st.lento > 0 ? .5 : 1) * (st.furia > 0 ? 1.35 : 1) * (st.giro > 0 ? (st.giroV || 2.5) : 1);
    for (const ar of b.armas) { ar.a += ar.w * ar.dir * wm * dt; for (const k in ar.hits) if (ar.hits[k] > 0) ar.hits[k] -= dt; }
  }
  // bola com bola
  for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
    const a = B[i], c = B[j]; if (!a.vivo || !c.vivo) continue;
    if (W.parado.t > 0 && (W.parado.dono !== a.i && W.parado.dono !== c.i)) continue;
    const dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy) || 1, rr = a.r * a.escala + c.r * c.escala;
    if (d < rr) {
      const nx = dx / d, ny = dy / d, sob = (rr - d) / 2;
      a.x -= nx * sob; a.y -= ny * sob; c.x += nx * sob; c.y += ny * sob;
      const rv = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny;
      if (rv < 0) {
        const imp = -2 * rv / (1 / a.massa + 1 / c.massa);
        a.vx -= imp * nx / a.massa; a.vy -= imp * ny / a.massa; c.vx += imp * nx / c.massa; c.vy += imp * ny / c.massa;
        ev(W, 'choque', (a.x + c.x) / 2, (a.y + c.y) / 2, a.cor, c.cor);
        if (a.time !== c.time) {
          if (a.d.contato) a.d.contato(W, a, c, H); if (c.d.contato) c.d.contato(W, c, a, H);
          if (a.st.espinhos > 0) H.dano(W, c, a.st.espinhosV || 6, a); if (c.st.espinhos > 0) H.dano(W, a, c.st.espinhosV || 6, c);
          if (a.st.dash > 0 && a.d.dashDano) H.dano(W, c, a.d.dashDano, a); if (c.st.dash > 0 && c.d.dashDano) H.dano(W, a, c.d.dashDano, c);
        }
      }
    }
  }
  // armas acertam bolas / armas batem em armas
  for (const a of B) {
    if (!a.vivo || !a.armas.length || a.st.invis > 0 && a.st.invisAtk) continue;
    if (W.parado.t > 0 && W.parado.dono !== a.i) continue;
    for (const ar of a.armas) {
      const sa = BF.armaSeg(a, ar);
      for (const c of B) {
        if (!c.vivo || c.time === a.time) continue;
        const rc = c.r * c.escala;
        let toca = segDist(c.x, c.y, sa.x1, sa.y1, sa.x2, sa.y2) < rc + ar.larg / 2;
        if (!toca && ar.cab) toca = Math.hypot(c.x - sa.x2, c.y - sa.y2) < rc + ar.cab;
        if (toca && !(ar.hits[c.i] > 0)) {
          ar.hits[c.i] = ar.cd;
          const dano = (ar.dano + (ar.bonus || 0)) * (a.extra.mDano || 1);
          H.dano(W, c, dano, a, { arma: ar.tipo, cor: a.cor });
          a.acertos++;
          H.empurra(c, c.x - a.x, c.y - a.y, ar.tipo === 'martelo' ? 380 : 160);
          ev(W, 'hit', sa.x2 * .6 + c.x * .4, sa.y2 * .6 + c.y * .4, a.cor, dano);
          ev(W, 'som', dano >= 10 ? 'hitForte' : 'hit');
          if (ar.cresce) { if (ar.cresce.dano) ar.bonus = (ar.bonus || 0) + ar.cresce.dano; if (ar.cresce.len) ar.ganho = Math.min(ar.cresce.max || 80, ar.ganho + ar.cresce.len); if (ar.cresce.w) ar.w = Math.min(ar.cresce.maxW || 9, ar.w + ar.cresce.w); }
          if (ar.efeito) ar.efeito(W, a, c, H);
          if (a.d.aoAcertar) a.d.aoAcertar(W, a, c, H, ar);
        }
        // choque entre armas (aparar)
        for (const br of c.armas) {
          const sb = BF.armaSeg(c, br), chave = 'c' + c.i + '_' + c.armas.indexOf(br);
          if ((ar.hits[chave] || 0) > 0) continue;
          if (segSeg(sa, sb) < (ar.larg + br.larg) / 2 + 2) {
            ar.hits[chave] = .25; br.hits['c' + a.i + '_' + a.armas.indexOf(ar)] = .25;
            ar.dir *= -1; br.dir *= -1;
            ev(W, 'clash', (sa.x2 + sb.x2) / 2, (sa.y2 + sb.y2) / 2, a.cor, c.cor); ev(W, 'som', 'clash');
            H.empurra(a, a.x - c.x, a.y - c.y, 90); H.empurra(c, c.x - a.x, c.y - a.y, 90);
          }
        }
      }
    }
  }
  // projéteis
  for (let k = W.proj.length - 1; k >= 0; k--) {
    const p = W.proj[k]; const dono = B[p.dono];
    if (W.parado.t > 0 && W.parado.dono !== p.dono) continue;
    p.t += dt; p.vida -= dt;
    for (const h in p.hits) if (p.hits[h] > 0) p.hits[h] -= dt;
    if (p.atraso && p.t < p.atraso) { if (p.segue && dono) { p.x = dono.x + Math.cos(p.ang) * (dono.r + 20); p.y = dono.y + Math.sin(p.ang) * (dono.r + 20); } continue; }
    if (p.guiado) {
      const alvo = dono ? H.alvo(W, dono) : null;
      if (alvo) { const aw = Math.atan2(alvo.y - p.y, alvo.x - p.x), ac = Math.atan2(p.vy, p.vx); let df = aw - ac; while (df > Math.PI) df -= 6.283; while (df < -Math.PI) df += 6.283; const na = ac + clamp(df, -p.guiado * dt, p.guiado * dt); const sp = Math.hypot(p.vx, p.vy); p.vx = Math.cos(na) * sp; p.vy = Math.sin(na) * sp; }
    }
    if (p.orbita && dono) { p.oa = (p.oa || 0) + p.orbita * dt; p.x = dono.x + Math.cos(p.oa) * p.orR; p.y = dono.y + Math.sin(p.oa) * p.orR; }
    else {
      if (p.bumerangue && p.t > p.bumerangue && dono) { const aw = Math.atan2(dono.y - p.y, dono.x - p.x), sp = Math.hypot(p.vx, p.vy); p.vx += Math.cos(aw) * sp * 4 * dt; p.vy += Math.sin(aw) * sp * 4 * dt; const ns = Math.hypot(p.vx, p.vy); p.vx *= sp / ns; p.vy *= sp / ns; if (Math.hypot(dono.x - p.x, dono.y - p.y) < dono.r) p.vida = 0; }
      if (p.grav) p.vy += p.grav * dt;
      if (p.acel) { p.vx *= 1 + p.acel * dt; p.vy *= 1 + p.acel * dt; }
      p.x += p.vx * dt; p.y += p.vy * dt;
    }
    p.ang = p.gira ? p.ang + p.gira * dt : Math.atan2(p.vy, p.vx);
    if (p.cai) { // cai do céu num ponto (bigorna, meteoro)
      if (p.t >= p.cai) { if (p.aoFim) p.aoFim(W, p, H); W.proj.splice(k, 1); continue; }
      continue;
    }
    let morre = p.vida <= 0;
    if (!p.atravessa && (p.x < p.r || p.x > L - p.r || p.y < p.r || p.y > L - p.r)) {
      if (p.quica > 0) { p.quica--; if (p.x < p.r || p.x > L - p.r) p.vx *= -1; if (p.y < p.r || p.y > L - p.r) p.vy *= -1; p.x = clamp(p.x, p.r, L - p.r); p.y = clamp(p.y, p.r, L - p.r); }
      else morre = true;
    }
    if (p.x < -200 || p.x > L + 200 || p.y < -200 || p.y > L + 200) morre = true;
    for (const o of W.obst) if (!p.atravessa && Math.hypot(p.x - o.x, p.y - o.y) < o.r + p.r) morre = true;
    if (!morre) for (const c of B) {
      if (!c.vivo || c.time === p.time || (p.hits[c.i] > 0)) continue;
      if (Math.hypot(c.x - p.x, c.y - p.y) < c.r * c.escala + p.r) {
        if (c.d.absorve && c.d.absorve(W, c, p, H)) { morre = true; break; }
        H.dano(W, c, p.dano, dono, { proj: true, cor: p.cor });
        if (p.status) H.status(W, c, p.status, p.statusDur || 1, p.statusV);
        if (p.empurra) H.empurra(c, p.vx, p.vy, p.empurra);
        if (p.aoAcertar) p.aoAcertar(W, p, c, H);
        ev(W, 'hit', p.x, p.y, p.cor, p.dano); ev(W, 'som', 'hit');
        if (p.multi) p.hits[c.i] = p.hitCd; else { morre = true; break; }
      }
      // armas inimigas cortam projéteis pequenos
      if (!p.grande && c.armas.length) for (const ar of c.armas) { const s = BF.armaSeg(c, ar); if (segDist(p.x, p.y, s.x1, s.y1, s.x2, s.y2) < p.r + ar.larg / 2 + 2) { morre = true; ev(W, 'clash', p.x, p.y, c.cor, p.cor); ev(W, 'som', 'clash'); break; } }
      if (morre) break;
    }
    if (morre) { if (p.aoFim) p.aoFim(W, p, H); W.proj.splice(k, 1); }
  }
  // efeitos duradouros (feixes, zonas, pilares)
  for (let k = W.efx.length - 1; k >= 0; k--) {
    const e = W.efx[k]; const dono = B[e.dono];
    if (W.parado.t > 0 && W.parado.dono !== e.dono) continue;
    e.t += dt;
    if (e.segue && dono && dono.vivo) { e.x = dono.x; e.y = dono.y; if (e.mira) { const aw = H.angAlvo(W, dono); let df = aw - e.a; while (df > Math.PI) df -= 6.283; while (df < -Math.PI) df += 6.283; e.a += clamp(df, -e.mira * dt, e.mira * dt); } }
    if (e.giro) e.a += e.giro * dt;
    if (e.atualiza) e.atualiza(W, e, H, dt);
    const ativo = e.t >= (e.atraso || 0);
    if (ativo && (e.dano || e.status) ) for (const c of B) {
      if (!c.vivo || c.time === e.time || (e.hits[c.i] > 0)) continue;
      let toca = false;
      if (LINHA[e.vis]) { const x2 = e.x + Math.cos(e.a) * e.len, y2 = e.y + Math.sin(e.a) * e.len; toca = segDist(c.x, c.y, e.x, e.y, x2, y2) < c.r + e.larg / 2; }
      else toca = Math.hypot(c.x - e.x, c.y - e.y) < c.r + e.r;
      if (toca) {
        e.hits[c.i] = e.tick;
        if (e.dano) H.dano(W, c, e.dano, dono, { cor: e.cor, efx: true });
        if (e.status) H.status(W, c, e.status, e.statusDur || .5, e.statusV);
        if (e.empurra) H.empurra(c, c.x - e.x, c.y - e.y, e.empurra);
        if (e.aoTocar) e.aoTocar(W, e, c, H);
      }
    }
    for (const h in e.hits) if (e.hits[h] > 0) e.hits[h] -= dt;
    if (e.t >= e.dur) { if (e.aoFim) e.aoFim(W, e, H); W.efx.splice(k, 1); }
  }
  // fim da luta
  if (!W.fim) {
    const vivos = new Set(B.filter(b => b.vivo).map(b => b.time));
    if (vivos.size <= 1) { W.fim = { venc: vivos.size ? [...vivos][0] : -1, t: W.t }; W.slow = Math.max(W.slow, 1.4); ev(W, 'fim', W.fim.venc); }
  } else W.fimT += DT;
};
BF.DT = DT;
})();
