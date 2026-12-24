/* =====================================================================
   BALL FIGHT · desenho: arena, bolas, armas, poderes e partículas em
   Canvas 2D, com brilho aditivo, rastros, tremor de tela e cortes de
   cena nos golpes especiais.
   ===================================================================== */
(function () {
'use strict';
const BF = window.BF;
const { rnd, clamp, pick } = BF.u;
const TAU = Math.PI * 2;
const R = BF.Render = {};
let cv, cx, DPR = 1, LW = 0, LH = 0;
let ax = 0, ay = 0, as = 100, k = .1; // arena na tela
let tremor = 0, flash = null, cortes = [], parts = [], numeros = [], raios = [], tempo = 0, zoom = 1;
const fantasmas = {}; // rastros das bolas
const cacheGlow = new Map();

R.iniciar = function (canvas) { cv = canvas; cx = cv.getContext('2d'); R.redimensionar(); };
R.redimensionar = function (area) {
  DPR = Math.min(2, window.devicePixelRatio || 1);
  LW = cv.clientWidth; LH = cv.clientHeight;
  cv.width = Math.round(LW * DPR); cv.height = Math.round(LH * DPR);
  if (area) R.area = area;
  const a = R.area || { x: 10, y: 10, t: Math.min(LW, LH) - 20 };
  ax = a.x; ay = a.y; as = a.t; k = as / BF.L;
};
R.limpar = () => { parts = []; numeros = []; raios = []; cortes = []; flash = null; tremor = 0; for (const i in fantasmas) delete fantasmas[i]; };
R.qualidade = () => (BF.D.config.efeitos == null ? 2 : BF.D.config.efeitos);

function glow(cor) {
  let g = cacheGlow.get(cor); if (g) return g;
  g = document.createElement('canvas'); g.width = g.height = 64;
  const c = g.getContext('2d'), gr = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, cor); gr.addColorStop(.25, cor + 'cc'); gr.addColorStop(.6, cor + '33'); gr.addColorStop(1, cor + '00');
  c.fillStyle = gr; c.fillRect(0, 0, 64, 64); cacheGlow.set(cor, g); return g;
}
const hex = c => c && c.length === 7 ? c : '#ffffff';
function brilho(X, Y, raio, cor, alpha = 1) { if (raio <= 0) return; cx.globalAlpha = alpha; cx.drawImage(glow(hex(cor)), X - raio, Y - raio, raio * 2, raio * 2); cx.globalAlpha = 1; }
const SX = x => ax + x * k, SY = y => ay + y * k;
function clarear(c, f) { const n = parseInt(hex(c).slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255; r = Math.round(r + (255 - r) * f); g = Math.round(g + (255 - g) * f); b = Math.round(b + (255 - b) * f); return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1); }
function escurecer(c, f) { const n = parseInt(hex(c).slice(1), 16); const r = Math.round((n >> 16) * (1 - f)), g = Math.round((n >> 8 & 255) * (1 - f)), b = Math.round((n & 255) * (1 - f)); return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1); }
BF.cores = { clarear, escurecer };

/* ---------------- partículas ---------------- */
function part(o) { if (parts.length > 900) parts.shift(); parts.push(Object.assign({ x: 0, y: 0, vx: 0, vy: 0, vida: .5, max: .5, tam: 4, cor: '#fff', tipo: 'faisca', rot: 0, vr: 0, g: 0, atrito: .9 }, o)); }
function faiscas(x, y, cor, n, vel = 500, tam = 3) { n = Math.round(n * [.35, .7, 1][R.qualidade()]); for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(.3, 1) * vel; part({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: rnd(.18, .45), tam: rnd(1, tam), cor, tipo: 'faisca', atrito: .86 }); } }
function anel(x, y, r, cor, dur = .45, larg = 6) { part({ x, y, tam: r, cor, tipo: 'anel', vida: dur, max: dur, larg }); }
function fumaca(x, y, n, cor = '#5a5a6a') { n = Math.round(n * [.4, .7, 1][R.qualidade()]); for (let i = 0; i < n; i++) part({ x: x + rnd(-20, 20), y: y + rnd(-20, 20), vx: rnd(-60, 60), vy: rnd(-90, 10), vida: rnd(.6, 1.2), tam: rnd(18, 40), cor, tipo: 'fumaca', atrito: .95 }); }
R.faiscas = faiscas;

/* ---------------- eventos do motor ---------------- */
R.evento = function (e, W) {
  const t = e[0];
  switch (t) {
    case 'hit': { const [, x, y, cor, d] = e; faiscas(x, y, '#ffffff', 5 + d * .6, 520, 3); faiscas(x, y, cor, 6 + d * .5, 380, 4); part({ x, y, tam: 30 + d * 3, cor, tipo: 'flare', vida: .16 }); anel(x, y, 18 + d * 2.5, '#ffffff', .22, 4); break; }
    case 'num': numeros.push({ x: e[1], y: e[2], txt: String(e[3]), cor: e[4], g: e[5], vida: .9, vy: -120 }); break;
    case 'txt': numeros.push({ x: e[1], y: e[2], txt: e[3], cor: e[4], g: 2, vida: 1.1, vy: -60 }); break;
    case 'clash': { const [, x, y, c1, c2] = e; faiscas(x, y, '#fffbe0', 16, 700, 3); faiscas(x, y, c1, 5); faiscas(x, y, c2, 5); part({ x, y, tam: 70, cor: '#ffffff', tipo: 'estrela', vida: .2, rot: rnd(0, TAU) }); tremor = Math.max(tremor, 4); break; }
    case 'choque': part({ x: e[1], y: e[2], tam: 34, cor: '#ffffff', tipo: 'flare', vida: .12 }); break;
    case 'parede': { const [, x, y, cor] = e; for (let i = 0; i < 3; i++) part({ x, y, vx: rnd(-80, 80), vy: rnd(-80, 80), vida: .3, tam: rnd(2, 4), cor, tipo: 'faisca' }); break; }
    case 'explo': { const [, x, y, r, cor] = e; anel(x, y, r, cor, .5, 10); anel(x, y, r * .7, '#ffffff', .3, 5); part({ x, y, tam: r * 1.6, cor, tipo: 'flare', vida: .3 }); faiscas(x, y, cor, 18, r * 4, 5); faiscas(x, y, '#ffffff', 8, r * 3); fumaca(x, y, 5); tremor = Math.max(tremor, r / 18); break; }
    case 'anel': anel(e[1], e[2], e[3], e[4], .45, 5); break;
    case 'brilho': part({ x: e[1], y: e[2], tam: e[3], cor: e[4], tipo: 'flare', vida: .5 }); anel(e[1], e[2], e[3] * .6, e[4], .5, 4); break;
    case 'tremer': tremor = Math.max(tremor, e[1]); break;
    case 'flash': flash = { cor: e[1], t: e[2], max: e[2] }; break;
    case 'som': BF.som(e[1]); break;
    case 'morte': { const [, x, y, r, c1, c2] = e; for (let i = 0; i < 26; i++) { const a = rnd(0, TAU), v = rnd(150, 700); part({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: rnd(.6, 1.3), tam: rnd(6, 16), cor: i % 3 ? c1 : c2, tipo: 'caco', rot: rnd(0, TAU), vr: rnd(-12, 12), atrito: .93 }); } anel(x, y, r * 4, c1, .8, 14); anel(x, y, r * 2.5, '#ffffff', .5, 8); part({ x, y, tam: r * 6, cor: c1, tipo: 'flare', vida: .6 }); faiscas(x, y, '#ffffff', 30, 900, 4); zoom = 1.06; break; }
    case 'corte': { const b = W && W.bolas[e[1]]; if (b) cortes.push({ b: b.def, nome: b.nome, hab: e[2], cor: b.cor, cor2: b.cor2, t: 0, lado: b.i % 2 }); break; }
    case 'hab': { const b = W && W.bolas[e[1]]; if (b) { anel(b.x, b.y, b.r * 2, b.cor, .4, 6); part({ x: b.x, y: b.y, tam: b.r * 3, cor: b.cor, tipo: 'flare', vida: .25 }); } break; }
    case 'raio': raios.push({ pts: raioPts(e[1], e[2], e[3], e[4]), cor: e[5], vida: .22, max: .22 }); faiscas(e[3], e[4], e[5], 8, 400); break;
    case 'raioCeu': { const x = e[1], y = e[2]; raios.push({ pts: raioPts(x + rnd(-60, 60), -50, x, y), cor: e[3], vida: .3, max: .3, grosso: 1 }); flash = flash || { cor: '#ffffff', t: .06, max: .06 }; anel(x, y, 70, e[3], .35, 8); faiscas(x, y, e[3], 14, 600); break; }
    case 'tp': { const [, x, y, cor] = e; anel(x, y, 70, cor, .35, 5); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; part({ x: x + Math.cos(a) * 60, y: y + Math.sin(a) * 60, vx: -Math.cos(a) * 200, vy: -Math.sin(a) * 200, vida: .3, tam: 3, cor, tipo: 'faisca' }); } break; }
    case 'fumaca': fumaca(e[1], e[2], 16, '#3a3d50'); break;
    case 'poeira': { for (let i = 0; i < 16; i++) { const a = rnd(0, TAU); part({ x: e[1], y: e[2], vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, vida: .7, tam: rnd(14, 26), cor: '#b6a98e', tipo: 'fumaca', atrito: .9 }); } break; }
    case 'brasa': if (R.qualidade() > 0) part({ x: e[1] + rnd(-e[3], e[3]) * .6, y: e[2] + rnd(-e[3], e[3]) * .6, vx: rnd(-20, 20), vy: rnd(-120, -60), vida: .6, tam: rnd(3, 6), cor: '#ff8c3a', tipo: 'brasa' }); break;
    case 'renascer': { const [, x, y, cor] = e; for (let i = 0; i < 40; i++) part({ x: x + rnd(-40, 40), y: y + rnd(-20, 40), vx: rnd(-60, 60), vy: rnd(-500, -150), vida: rnd(.6, 1.2), tam: rnd(5, 12), cor: i % 2 ? '#ffd000' : cor, tipo: 'brasa' }); anel(x, y, 200, '#ffd000', .7, 12); flash = { cor: '#ffcf70', t: .3, max: .3 }; break; }
    case 'rebobinar': { const [, x, y, r] = e; for (let i = 0; i < 3; i++) part({ x, y, tam: r * (2.6 - i * .5), cor: '#fff3c4', tipo: 'relogio', vida: .8, max: .8, rot: 0, vr: -8 - i * 3 }); break; }
    case 'nova': { const [, x, y] = e; for (let i = 0; i < 5; i++) part({ x, y, tam: 200 + i * 160, cor: ['#ffffff', '#fff1a8', '#ffd000', '#ff5400', '#ff3d00'][i], tipo: 'anel', vida: .6 + i * .15, max: .6 + i * .15, larg: 30 - i * 4 }); faiscas(x, y, '#fff1a8', 60, 1400, 6); break; }
    case 'portal': part({ x: e[1], y: e[2], tam: 70, cor: e[3], tipo: 'portal', vida: .6, max: .6 }); break;
    case 'escudoHit': part({ x: e[1], y: e[2], tam: e[3] * 1.35, cor: '#9ef0ff', tipo: 'hex', vida: .25, max: .25 }); break;
    case 'rastroDash': fantasmas[e[1]] = Math.max(fantasmas[e[1]] || 0, e[2] + .15); break;
    case 'fim': zoom = 1.05; break;
  }
};
function raioPts(x1, y1, x2, y2) {
  const n = 9, pts = [[x1, y1]], d = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / (d || 1), ny = (x2 - x1) / (d || 1);
  for (let i = 1; i < n; i++) { const f = i / n, o = rnd(-1, 1) * Math.min(60, d * .12); pts.push([x1 + (x2 - x1) * f + nx * o, y1 + (y2 - y1) * f + ny * o]); }
  pts.push([x2, y2]); return pts;
}

/* ---------------- fundo e arena ---------------- */
let fundoCache = null, fundoChave = '';
function fundo(W) {
  const ar = W.arena, chave = W.arenaId + LW + 'x' + LH + as;
  if (fundoChave !== chave) {
    fundoChave = chave; fundoCache = document.createElement('canvas'); fundoCache.width = cv.width; fundoCache.height = cv.height;
    const c = fundoCache.getContext('2d'); c.scale(DPR, DPR);
    const g = c.createRadialGradient(LW / 2, LH * .35, 10, LW / 2, LH / 2, Math.max(LW, LH) * .8);
    g.addColorStop(0, ar.fundo[0]); g.addColorStop(1, ar.fundo[1]); c.fillStyle = g; c.fillRect(0, 0, LW, LH);
    for (let i = 0; i < 90; i++) { c.globalAlpha = rnd(.15, .7); c.fillStyle = '#ffffff'; const s = rnd(.5, 1.8); c.fillRect(rnd(0, LW), rnd(0, LH), s, s); }
    c.globalAlpha = 1;
    // piso da arena
    const pg = c.createRadialGradient(ax + as / 2, ay + as / 2, as * .1, ax + as / 2, ay + as / 2, as * .75);
    pg.addColorStop(0, clarear(ar.fundo[0], .08)); pg.addColorStop(1, escurecer(ar.fundo[1], .2));
    c.fillStyle = pg; arred(c, ax, ay, as, as, as * .03); c.fill();
    c.save(); arred(c, ax, ay, as, as, as * .03); c.clip();
    c.strokeStyle = ar.cor; c.globalAlpha = .07; c.lineWidth = 1;
    const passo = as / 12; for (let i = 1; i < 12; i++) { c.beginPath(); c.moveTo(ax + i * passo, ay); c.lineTo(ax + i * passo, ay + as); c.stroke(); c.beginPath(); c.moveTo(ax, ay + i * passo); c.lineTo(ax + as, ay + i * passo); c.stroke(); }
    c.globalAlpha = .12; c.beginPath(); c.arc(ax + as / 2, ay + as / 2, as * .18, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(ax + as / 2, ay); c.lineTo(ax + as / 2, ay + as); c.stroke();
    const vg = c.createRadialGradient(ax + as / 2, ay + as / 2, as * .3, ax + as / 2, ay + as / 2, as * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.45)'); c.globalAlpha = 1; c.fillStyle = vg; c.fillRect(ax, ay, as, as);
    c.restore();
  }
  cx.drawImage(fundoCache, 0, 0, LW, LH);
}
function arred(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function moldura(W) {
  const ar = W.arena, pulso = .5 + Math.sin(tempo * 2) * .15;
  cx.save(); cx.globalCompositeOperation = 'lighter';
  cx.strokeStyle = ar.cor; cx.lineWidth = 10; cx.globalAlpha = .12 * pulso * 2; arred(cx, ax - 3, ay - 3, as + 6, as + 6, as * .03); cx.stroke();
  cx.lineWidth = 3; cx.globalAlpha = .9; arred(cx, ax, ay, as, as, as * .03); cx.stroke();
  cx.restore();
  for (const o of W.obst) {
    const X = SX(o.x), Y = SY(o.y), r = o.r * k;
    cx.fillStyle = 'rgba(0,0,0,.4)'; cx.beginPath(); cx.ellipse(X + r * .12, Y + r * .2, r, r * .95, 0, 0, TAU); cx.fill();
    const g = cx.createRadialGradient(X - r * .3, Y - r * .35, r * .1, X, Y, r);
    g.addColorStop(0, clarear(ar.cor, .35)); g.addColorStop(.5, escurecer(ar.cor, .35)); g.addColorStop(1, escurecer(ar.cor, .75));
    cx.fillStyle = g; cx.beginPath(); cx.arc(X, Y, r, 0, TAU); cx.fill();
    cx.strokeStyle = ar.cor; cx.lineWidth = 2.5; cx.stroke();
    cx.save(); cx.globalCompositeOperation = 'lighter'; brilho(X, Y, r * 1.6, ar.cor, .25); cx.restore();
  }
}

/* ---------------- bolas ---------------- */
function corpo(c, X, Y, r, d, opts = {}) {
  const cor = d.cor, cor2 = d.cor2;
  if (!opts.semSombra) { c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(X + r * .14, Y + r * .22, r * 1.02, r * .96, 0, 0, TAU); c.fill(); }
  decoAtras(c, X, Y, r, d, opts.t || 0);
  const g = c.createRadialGradient(X - r * .38, Y - r * .42, r * .08, X, Y, r * 1.05);
  g.addColorStop(0, clarear(cor, .55)); g.addColorStop(.45, cor); g.addColorStop(1, cor2);
  c.fillStyle = g; c.beginPath(); c.arc(X, Y, r, 0, TAU); c.fill();
  decoFrente(c, X, Y, r, d, opts.t || 0);
  c.lineWidth = Math.max(2, r * .085); c.strokeStyle = '#0b0a14'; c.beginPath(); c.arc(X, Y, r, 0, TAU); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.ellipse(X - r * .35, Y - r * .45, r * .32, r * .18, -.6, 0, TAU); c.fill();
}
BF.desenharCorpo = corpo;
function decoAtras(c, X, Y, r, d, t) {
  const dc = d.deco, c3 = d.cor3 || clarear(d.cor, .5);
  if (dc === 'asas' || dc === 'asasLuz') {
    const bate = Math.sin(t * 9) * .18;
    for (const lado of [-1, 1]) {
      c.save(); c.translate(X, Y); c.scale(lado, 1); c.rotate(-.35 + bate);
      if (dc === 'asas') { const g = c.createLinearGradient(0, 0, r * 2.2, -r); g.addColorStop(0, d.cor2); g.addColorStop(1, c3); c.fillStyle = g; c.beginPath(); c.moveTo(r * .5, -r * .2); c.quadraticCurveTo(r * 1.4, -r * 1.5, r * 2.3, -r * .9); c.lineTo(r * 1.8, -r * .45); c.lineTo(r * 2.1, -r * .1); c.lineTo(r * 1.55, -r * .05); c.lineTo(r * 1.7, r * .35); c.quadraticCurveTo(r * 1.1, r * .2, r * .6, r * .3); c.closePath(); c.fill(); c.strokeStyle = '#0b0a14'; c.lineWidth = r * .06; c.stroke(); }
      else { c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { c.rotate(.32); c.fillStyle = i ? 'rgba(255,240,190,.35)' : 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(r * 1.35, -r * .2, r * .95, r * .22, -.2, 0, TAU); c.fill(); } }
      c.restore();
    }
    if (dc === 'asasLuz') { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = '#fff3b0'; c.lineWidth = r * .1; c.beginPath(); c.ellipse(X, Y - r * 1.2, r * .55, r * .17, 0, 0, TAU); c.stroke(); brilho(X, Y - r * 1.2, r * .9, '#fff3b0', .4); c.restore(); }
  }
  if (dc === 'asasCristal') {
    const bate = Math.sin(t * 6) * .12, cc = d.cor3 || '#ff3b55';
    for (const lado of [-1, 1]) for (let i = 0; i < 4; i++) {
      c.save(); c.translate(X, Y); c.scale(lado, 1); c.rotate(-.9 + i * .38 + bate);
      const l = r * (1.9 - Math.abs(i - 1.5) * .25);
      c.save(); c.globalCompositeOperation = 'lighter'; brilho(r + l * .5, 0, r * .6, cc, .35); c.restore();
      c.fillStyle = i % 2 ? cc : clarear(cc, .25); c.strokeStyle = '#0b0a14'; c.lineWidth = r * .045;
      c.beginPath(); c.moveTo(r * .7, -r * .08); c.lineTo(r * .7 + l * .55, -r * .2); c.lineTo(r * .7 + l, 0); c.lineTo(r * .7 + l * .55, r * .2); c.lineTo(r * .7, r * .08); c.closePath(); c.fill(); c.stroke();
      c.restore();
    }
  }
  if (dc === 'disco') { c.save(); c.globalCompositeOperation = 'lighter'; c.translate(X, Y); c.rotate(t * 1.4); for (let i = 0; i < 3; i++) { c.strokeStyle = ['#b388ff', '#ff9ad5', '#ffd166'][i]; c.globalAlpha = .55; c.lineWidth = r * (.14 - i * .03); c.beginPath(); c.ellipse(0, 0, r * (1.55 + i * .2), r * (.45 + i * .06), .3 + i * .5, 0, TAU); c.stroke(); } c.restore(); }
  if (dc === 'espinhos' || dc === 'folhas') {
    const n = dc === 'folhas' ? 7 : 14; c.fillStyle = dc === 'folhas' ? '#3c9a3a' : d.cor2; c.strokeStyle = '#0b0a14'; c.lineWidth = r * .05;
    for (let i = 0; i < n; i++) { const a = dc === 'folhas' ? -Math.PI / 2 + (i / (n - 1) - .5) * 1.8 : i / n * TAU + t * .5; const l = dc === 'folhas' ? r * (1.55 - Math.abs(i / (n - 1) - .5) * .6) : r * 1.3; c.beginPath(); c.moveTo(X + Math.cos(a - .18) * r * .9, Y + Math.sin(a - .18) * r * .9); c.lineTo(X + Math.cos(a) * l, Y + Math.sin(a) * l); c.lineTo(X + Math.cos(a + .18) * r * .9, Y + Math.sin(a + .18) * r * .9); c.closePath(); c.fill(); c.stroke(); }
  }
  if (dc === 'orelhas') { for (const lado of [-1, 1]) { c.fillStyle = d.cor; c.strokeStyle = '#0b0a14'; c.lineWidth = r * .07; c.beginPath(); c.moveTo(X + lado * r * .2, Y - r * .85); c.lineTo(X + lado * r * .55, Y - r * 1.75); c.lineTo(X + lado * r * .85, Y - r * .5); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = '#1a120c'; c.lineWidth = r * .09; c.beginPath(); c.moveTo(X + lado * r * .55, Y - r * 1.72); c.lineTo(X + lado * r * .6, Y - r * 2.05); c.stroke(); } }
  if (dc === 'chamas' || dc === 'sol') { c.save(); c.globalCompositeOperation = 'lighter'; const n = 10; for (let i = 0; i < n; i++) { const a = i / n * TAU + t * (dc === 'sol' ? .6 : 0); const l = r * (1.25 + Math.sin(t * 8 + i * 1.7) * .15); c.fillStyle = dc === 'sol' ? 'rgba(255,200,60,.45)' : 'rgba(255,120,0,.5)'; c.beginPath(); c.moveTo(X + Math.cos(a - .25) * r * .8, Y + Math.sin(a - .25) * r * .8); c.quadraticCurveTo(X + Math.cos(a) * l * 1.1, Y + Math.sin(a) * l * 1.1, X + Math.cos(a + .25) * r * .8, Y + Math.sin(a + .25) * r * .8); c.fill(); } brilho(X, Y, r * 2.2, dc === 'sol' ? '#ffd000' : '#ff4800', .5); c.restore(); }
  if (dc === 'cabelo') { c.fillStyle = '#ffd60a'; c.strokeStyle = '#0b0a14'; c.lineWidth = r * .05; for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i / 5 - .5) * 2; c.beginPath(); c.moveTo(X + Math.cos(a - .3) * r * .7, Y + Math.sin(a - .3) * r * .7); c.lineTo(X + Math.cos(a) * r * 1.65, Y + Math.sin(a) * r * 1.65 - r * .15); c.lineTo(X + Math.cos(a + .3) * r * .7, Y + Math.sin(a + .3) * r * .7); c.closePath(); c.fill(); c.stroke(); } }
  if (dc === 'rabo') { c.strokeStyle = '#0b0a14'; c.lineWidth = r * .3; c.lineCap = 'round'; c.beginPath(); c.moveTo(X, Y - r * .8); c.quadraticCurveTo(X + r * .2, Y - r * 1.3, X + r * .1, Y - r * 1.35); c.stroke(); c.lineCap = 'butt'; }
}
function decoFrente(c, X, Y, r, d, t) {
  const dc = d.deco, c3 = d.cor3 || clarear(d.cor, .5);
  c.save(); c.beginPath(); c.arc(X, Y, r, 0, TAU); c.clip();
  if (dc === 'faixa') { c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(X - r, Y - r * .62, r * 2, r * .22); }
  if (dc === 'mascara') { c.fillStyle = '#111320'; c.fillRect(X - r, Y - r * .55, r * 2, r * .42); c.fillStyle = c3; c.fillRect(X - r, Y - r * .58, r * 2, r * .07); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(X - r * .35, Y - r * .34, r * .17, r * .07, .15, 0, TAU); c.ellipse(X + r * .35, Y - r * .34, r * .17, r * .07, -.15, 0, TAU); c.fill(); }
  if (dc === 'mascaraOssos') {
    c.fillStyle = '#ece6da'; c.beginPath(); c.ellipse(X, Y - r * .28, r * .98, r * .62, 0, Math.PI, TAU); c.lineTo(X + r, Y - r * .05); c.quadraticCurveTo(X, Y + r * .12, X - r, Y - r * .05); c.closePath(); c.fill();
    c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(X - r, Y - r * .14, r * 2, r * .06);
    c.fillStyle = d.cor3 || '#ff2a3d'; for (const sx of [-.12, .12]) { c.beginPath(); c.moveTo(X + sx * r - r * .04, Y - r); c.lineTo(X + sx * r + r * .04, Y - r); c.lineTo(X + sx * r + r * .02, Y - r * .02); c.lineTo(X + sx * r - r * .02, Y - r * .02); c.fill(); }
    c.fillStyle = '#0b0a14'; c.beginPath(); c.moveTo(X - r * .62, Y - r * .42); c.lineTo(X - r * .26, Y - r * .36); c.lineTo(X - r * .32, Y - r * .26); c.closePath(); c.moveTo(X + r * .62, Y - r * .42); c.lineTo(X + r * .26, Y - r * .36); c.lineTo(X + r * .32, Y - r * .26); c.closePath(); c.fill();
  }
  if (dc === 'mascaraLisa') { c.fillStyle = '#16080c'; c.fillRect(X - r, Y - r * .6, r * 2, r * .4); c.fillStyle = d.cor3 || '#ff2a3d'; c.globalAlpha = .75 + Math.sin(t * 5) * .25; c.fillRect(X - r * .75, Y - r * .45, r * 1.5, r * .08); c.globalAlpha = 1; }
  if (dc === 'visor') { c.fillStyle = '#10151c'; c.fillRect(X - r, Y - r * .62, r * 2, r * .34); c.fillStyle = c3; c.globalAlpha = .7 + Math.sin(t * 6) * .3; c.fillRect(X - r * .7, Y - r * .52, r * 1.4, r * .13); c.globalAlpha = 1; }
  if (dc === 'pixel' || dc === 'glitch') { const s = r / 4; for (let i = -4; i < 4; i++) for (let j = -4; j < 4; j++) if ((i * 7 + j * 13 + (dc === 'glitch' ? Math.floor(t * 8) : 0)) % 5 === 0) { c.fillStyle = dc === 'glitch' ? ((i + j) % 2 ? '#ff00aa' : '#00ffd5') : 'rgba(0,0,0,.18)'; c.globalAlpha = dc === 'glitch' ? .5 : 1; c.fillRect(X + i * s, Y + j * s, s, s); } c.globalAlpha = 1; }
  if (dc === 'manchas') { c.fillStyle = 'rgba(0,40,60,.35)'; for (const [a, b, s] of [[-.4, .3, .22], [.45, .4, .16], [.1, -.5, .14], [.55, -.2, .1], [-.6, -.25, .12]]) { c.beginPath(); c.arc(X + a * r, Y + b * r, s * r, 0, TAU); c.fill(); } }
  if (dc === 'relogio') { c.strokeStyle = '#4a3500'; c.lineWidth = r * .05; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.beginPath(); c.moveTo(X + Math.cos(a) * r * .78, Y + Math.sin(a) * r * .78); c.lineTo(X + Math.cos(a) * r * .92, Y + Math.sin(a) * r * .92); c.stroke(); } }
  if (dc === 'estrelas') { c.fillStyle = '#ffd166'; for (let i = 0; i < 9; i++) { const a = i * 2.4, rr = r * (.3 + (i * 37 % 10) / 15); estrela(c, X + Math.cos(a) * rr, Y + Math.sin(a) * rr, r * (.05 + (i % 3) * .025), 0, .5 + Math.sin(t * 3 + i) * .5); } }
  if (dc === 'cranio') { c.fillStyle = '#26261f'; c.beginPath(); c.ellipse(X - r * .33, Y - r * .3, r * .17, r * .2, 0, 0, TAU); c.ellipse(X + r * .33, Y - r * .3, r * .17, r * .2, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(X, Y - r * .05); c.lineTo(X - r * .07, Y + r * .08); c.lineTo(X + r * .07, Y + r * .08); c.fill(); }
  if (dc === 'rebites' || dc === 'parafusos') { c.fillStyle = 'rgba(0,0,0,.35)'; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + (dc === 'parafusos' ? t * 2 : 0); c.beginPath(); c.arc(X + Math.cos(a) * r * .78, Y + Math.sin(a) * r * .78, r * .07, 0, TAU); c.fill(); } }
  if (dc === 'presas') { c.fillStyle = '#fff'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(X + s * r * .28, Y + r * .4); c.lineTo(X + s * r * .2, Y + r * .62); c.lineTo(X + s * r * .12, Y + r * .4); c.fill(); } }
  if (dc === 'manchas' || dc === 'arcoiris') { if (dc === 'arcoiris') { const cores = ['#ff4d4d', '#ff9f1c', '#ffe94d', '#5ef38c', '#4cc9f0', '#7b6cff']; cores.forEach((cc, i) => { c.strokeStyle = cc; c.globalAlpha = .45; c.lineWidth = r * .13; c.beginPath(); c.arc(X, Y + r * .6, r * (1.05 - i * .13), Math.PI, TAU); c.stroke(); }); c.globalAlpha = 1; } }
  if (dc === 'capuz') { c.fillStyle = 'rgba(20,60,30,.55)'; c.beginPath(); c.moveTo(X - r, Y - r * .1); c.quadraticCurveTo(X, Y - r * 1.5, X + r, Y - r * .1); c.lineTo(X + r, Y - r); c.lineTo(X - r, Y - r); c.fill(); }
  if (dc === 'elmo' || dc === 'capacete') { c.fillStyle = dc === 'elmo' ? 'rgba(220,240,255,.35)' : 'rgba(255,220,80,.5)'; c.beginPath(); c.arc(X, Y - r * .1, r * 1.02, Math.PI, TAU); c.fill(); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(X - r, Y - r * .14, r * 2, r * .08); }
  if (dc === 'raios') { c.strokeStyle = '#6a3df0'; c.lineWidth = r * .07; c.beginPath(); c.moveTo(X - r * .2, Y - r * .9); c.lineTo(X + r * .1, Y - r * .3); c.lineTo(X - r * .15, Y - r * .2); c.lineTo(X + r * .2, Y + r * .5); c.stroke(); }
  c.restore();
  if (dc === 'bico') { c.fillStyle = '#ff7b00'; c.strokeStyle = '#0b0a14'; c.lineWidth = r * .05; c.beginPath(); c.ellipse(X + r * .85, Y + r * .05, r * .38, r * .17, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#111'; c.beginPath(); c.arc(X + r * .35, Y - r * .3, r * .1, 0, TAU); c.fill(); }
  if (dc === 'chapeu') { c.fillStyle = d.cor2; c.strokeStyle = '#0b0a14'; c.lineWidth = r * .06; c.beginPath(); c.moveTo(X - r * .9, Y - r * .65); c.lineTo(X + r * .15, Y - r * 2.1); c.lineTo(X + r * .9, Y - r * .65); c.quadraticCurveTo(X, Y - r * .45, X - r * .9, Y - r * .65); c.fill(); c.stroke(); c.fillStyle = '#e0f8ff'; estrela(c, X, Y - r * 1.05, r * .14, 0, 1); }
  if (dc === 'coroa' || dc === 'coroaVazio') { const cc = dc === 'coroa' ? '#ffd23f' : '#c400ff'; c.fillStyle = dc === 'coroa' ? cc : '#1a0526'; c.strokeStyle = dc === 'coroa' ? '#7a5a00' : cc; c.lineWidth = r * .06; c.beginPath(); c.moveTo(X - r * .55, Y - r * .78); c.lineTo(X - r * .65, Y - r * 1.35); c.lineTo(X - r * .3, Y - r * 1.05); c.lineTo(X, Y - r * 1.5); c.lineTo(X + r * .3, Y - r * 1.05); c.lineTo(X + r * .65, Y - r * 1.35); c.lineTo(X + r * .55, Y - r * .78); c.closePath(); c.fill(); c.stroke(); if (dc === 'coroaVazio') { c.save(); c.globalCompositeOperation = 'lighter'; brilho(X, Y - r * 1.1, r * .7, cc, .5); c.restore(); } }
  if (dc === 'pavio') { c.strokeStyle = '#4a3a2a'; c.lineWidth = r * .09; c.beginPath(); c.moveTo(X + r * .4, Y - r * .85); c.quadraticCurveTo(X + r * .8, Y - r * 1.4, X + r * .55, Y - r * 1.55); c.stroke(); c.save(); c.globalCompositeOperation = 'lighter'; brilho(X + r * .55, Y - r * 1.55, r * (.4 + Math.random() * .2), '#ffb703', 1); c.restore(); }
}
function estrela(c, x, y, r, rot, alpha = 1) { c.globalAlpha = alpha; c.beginPath(); for (let i = 0; i < 10; i++) { const a = rot - Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); c.globalAlpha = 1; }

/* ---------------- armas ---------------- */
function arma(b, ar, d) {
  const s = BF.armaSeg(b, ar), x1 = SX(s.x1), y1 = SY(s.y1), x2 = SX(s.x2), y2 = SY(s.y2);
  const len = Math.hypot(x2 - x1, y2 - y1), a = ar.a, larg = Math.max(2, ar.larg * k * b.escala);
  const cor = d.cor, c3 = d.cor3 || clarear(d.cor, .6), BX = SX(b.x), BY = SY(b.y), br = b.r * b.escala * k;
  // rastro do giro
  if (R.qualidade() > 0) {
    const rr = br + len, sw = Math.min(1, Math.abs(ar.w) * .14) * (b.st.giro > 0 ? 1.6 : 1);
    cx.save(); cx.globalCompositeOperation = 'lighter';
    const g = cx.createRadialGradient(BX, BY, br, BX, BY, rr); g.addColorStop(0, cor + '00'); g.addColorStop(1, cor + '66');
    cx.fillStyle = g; cx.beginPath(); cx.moveTo(BX + Math.cos(a) * br, BY + Math.sin(a) * br); cx.arc(BX, BY, rr, a, a - ar.dir * sw, ar.dir > 0); cx.lineTo(BX + Math.cos(a - ar.dir * sw) * br, BY + Math.sin(a - ar.dir * sw) * br); cx.closePath(); cx.globalAlpha = .55; cx.fill();
    cx.restore();
  }
  cx.save(); cx.translate(x1, y1); cx.rotate(a);
  cx.lineJoin = 'round'; cx.strokeStyle = '#0b0a14'; cx.lineWidth = Math.max(1.5, larg * .22);
  const t = ar.tipo;
  if (t === 'espada' || t === 'katana') {
    cx.fillStyle = '#3b2a20'; cx.fillRect(-2, -larg * .35, len * .18, larg * .7); cx.strokeRect(-2, -larg * .35, len * .18, larg * .7);
    cx.fillStyle = t === 'katana' ? c3 : '#c9a227'; cx.beginPath(); cx.ellipse(len * .19, 0, larg * .35, larg * (t === 'katana' ? .9 : 1.3), 0, 0, TAU); cx.fill(); cx.stroke();
    const g = cx.createLinearGradient(0, -larg, 0, larg); g.addColorStop(0, '#ffffff'); g.addColorStop(.5, '#cfd8e6'); g.addColorStop(1, '#7f8fa6');
    cx.fillStyle = g; cx.beginPath(); cx.moveTo(len * .22, -larg * .45); if (t === 'katana') { cx.quadraticCurveTo(len * .7, -larg * .75, len, -larg * .1); cx.lineTo(len * .96, larg * .3); cx.quadraticCurveTo(len * .6, larg * .2, len * .22, larg * .45); } else { cx.lineTo(len * .88, -larg * .45); cx.lineTo(len, 0); cx.lineTo(len * .88, larg * .45); cx.lineTo(len * .22, larg * .45); } cx.closePath(); cx.fill(); cx.stroke();
    cx.strokeStyle = cor; cx.globalAlpha = .7; cx.lineWidth = Math.max(1, larg * .12); cx.beginPath(); cx.moveTo(len * .25, 0); cx.lineTo(len * .85, 0); cx.stroke(); cx.globalAlpha = 1;
  } else if (t === 'lanca') {
    const g = cx.createLinearGradient(0, 0, len, 0); g.addColorStop(0, '#6b4a2b'); g.addColorStop(1, escurecer(cor, .2));
    cx.fillStyle = g; cx.fillRect(0, -larg * .35, len * .82, larg * .7); cx.strokeRect(0, -larg * .35, len * .82, larg * .7);
    cx.fillStyle = '#e6eef7'; cx.beginPath(); cx.moveTo(len * .76, -larg * 1.1); cx.lineTo(len, 0); cx.lineTo(len * .76, larg * 1.1); cx.lineTo(len * .8, 0); cx.closePath(); cx.fill(); cx.stroke();
    cx.fillStyle = cor; cx.beginPath(); cx.moveTo(len * .74, -larg * .6); cx.lineTo(len * .66, -larg * 1.4); cx.lineTo(len * .7, 0); cx.fill();
  } else if (t === 'martelo' || t === 'cetro') {
    cx.fillStyle = '#5b4332'; cx.fillRect(0, -larg * .3, len, larg * .6); cx.strokeRect(0, -larg * .3, len, larg * .6);
    const cab = (ar.cab || 10) * k * b.escala;
    if (t === 'martelo') { const g = cx.createLinearGradient(len - cab, -cab, len + cab, cab); g.addColorStop(0, '#e1e6ee'); g.addColorStop(1, '#6c7686'); cx.fillStyle = g; cx.fillRect(len - cab * .8, -cab * 1.15, cab * 1.6, cab * 2.3); cx.strokeRect(len - cab * .8, -cab * 1.15, cab * 1.6, cab * 2.3); cx.fillStyle = cor; cx.fillRect(len - cab * .8, -cab * .25, cab * 1.6, cab * .5); }
    else { cx.restore(); cx.save(); cx.globalCompositeOperation = 'lighter'; brilho(x2, y2, cab * 2.4, cor, .8); cx.restore(); cx.save(); const g = cx.createRadialGradient(x2 - cab * .3, y2 - cab * .3, 1, x2, y2, cab); g.addColorStop(0, '#ffffff'); g.addColorStop(1, cor); cx.fillStyle = g; cx.beginPath(); cx.arc(x2, y2, cab, 0, TAU); cx.fill(); cx.strokeStyle = '#0b0a14'; cx.lineWidth = 2; cx.stroke(); }
  } else if (t === 'serra') {
    cx.fillStyle = '#444b57'; cx.fillRect(0, -larg * .3, len, larg * .6); cx.strokeRect(0, -larg * .3, len, larg * .6);
    const cab = ar.cab * k * b.escala, rot = tempo * 30;
    cx.translate(len, 0); cx.rotate(rot); cx.fillStyle = '#d7dde6'; cx.beginPath();
    for (let i = 0; i < 24; i++) { const aa = i / 24 * TAU, rr = i % 2 ? cab : cab * .78; cx.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); }
    cx.closePath(); cx.fill(); cx.stroke(); cx.fillStyle = cor; cx.beginPath(); cx.arc(0, 0, cab * .4, 0, TAU); cx.fill(); cx.stroke();
    cx.strokeStyle = 'rgba(255,255,255,.5)'; cx.lineWidth = 1; cx.beginPath(); cx.arc(0, 0, cab * .62, 0, 2); cx.stroke();
  } else if (t === 'garra') {
    cx.fillStyle = '#f3ead8';
    for (const o of [-.6, 0, .6]) { cx.beginPath(); cx.moveTo(0, o * larg - larg * .15); cx.quadraticCurveTo(len * .6, o * larg - larg * .3, len, o * larg * 1.2 + larg * .25); cx.quadraticCurveTo(len * .5, o * larg + larg * .15, 0, o * larg + larg * .15); cx.closePath(); cx.fill(); cx.stroke(); }
  } else if (t === 'tentaculo') {
    const n = 10, onda = tempo * 6 + ar.a * 2; cx.fillStyle = cor; cx.beginPath();
    const pts = []; for (let i = 0; i <= n; i++) { const f = i / n; pts.push([f * len, Math.sin(onda + f * 4) * larg * .8 * f]); }
    for (let i = 0; i <= n; i++) { const f = i / n, w = larg * (1 - f * .85) * .6; cx.lineTo(pts[i][0], pts[i][1] - w); }
    for (let i = n; i >= 0; i--) { const f = i / n, w = larg * (1 - f * .85) * .6; cx.lineTo(pts[i][0], pts[i][1] + w); }
    cx.closePath(); cx.fill(); cx.stroke();
    cx.fillStyle = clarear(cor, .5); for (let i = 2; i < n; i += 2) { cx.beginPath(); cx.arc(pts[i][0], pts[i][1] + larg * .15, larg * .14 * (1 - i / n), 0, TAU); cx.fill(); }
  } else if (t === 'cristal') {
    const n = 9, onda = tempo * 4 + ar.a * 1.5, cc = d.cor3 || '#ff2a3d';
    const pts = []; for (let i = 0; i <= n; i++) { const f = i / n; pts.push([f * len, Math.sin(onda + f * 3.5) * larg * .9 * f]); }
    cx.save(); cx.globalCompositeOperation = 'lighter'; for (let i = 1; i <= n; i += 2) brilho(pts[i][0], pts[i][1], larg * 1.3, cc, .35); cx.restore();
    cx.fillStyle = escurecer(cc, .45); cx.beginPath();
    for (let i = 0; i <= n; i++) { const f = i / n, w = larg * (1 - f * .8) * .45; cx.lineTo(pts[i][0], pts[i][1] - w); }
    for (let i = n; i >= 0; i--) { const f = i / n, w = larg * (1 - f * .8) * .45; cx.lineTo(pts[i][0], pts[i][1] + w); }
    cx.closePath(); cx.fill(); cx.stroke();
    for (let i = 1; i <= n; i++) { const f = i / n, w = larg * (1 - f * .7) * .75, x = pts[i][0], y = pts[i][1]; cx.fillStyle = i === n ? '#ffd0d6' : (i % 2 ? cc : clarear(cc, .3)); cx.beginPath(); cx.moveTo(x + w * (i === n ? 1.8 : 1), y); cx.lineTo(x, y - w * .7); cx.lineTo(x - w, y); cx.lineTo(x, y + w * .7); cx.closePath(); cx.fill(); cx.lineWidth = 1.2; cx.stroke(); }
  } else if (t === 'ponteiro') {
    cx.fillStyle = '#d4af37'; cx.beginPath(); cx.moveTo(0, -larg * .4); cx.lineTo(len * .75, -larg * .3); cx.lineTo(len * .78, -larg * .9); cx.lineTo(len, 0); cx.lineTo(len * .78, larg * .9); cx.lineTo(len * .75, larg * .3); cx.lineTo(0, larg * .4); cx.closePath(); cx.fill(); cx.stroke();
    cx.fillStyle = '#fff3c4'; cx.beginPath(); cx.arc(len * .45, 0, larg * .35, 0, TAU); cx.fill();
  } else if (t === 'foice') {
    cx.fillStyle = '#2a1d2f'; cx.fillRect(0, -larg * .3, len, larg * .6); cx.strokeRect(0, -larg * .3, len, larg * .6);
    const g = cx.createLinearGradient(len, -len * .6, len, len * .2); g.addColorStop(0, clarear(cor, .5)); g.addColorStop(1, escurecer(cor, .3));
    cx.fillStyle = d.id === 'vazio' ? '#140320' : g; cx.beginPath(); cx.moveTo(len, larg * .2); cx.quadraticCurveTo(len * 1.05, -len * .55, len * .45, -len * .62); cx.quadraticCurveTo(len * .85, -len * .35, len * .88, larg * .2); cx.closePath(); cx.fill(); cx.stroke();
    if (d.id === 'vazio') { cx.strokeStyle = d.cor3; cx.lineWidth = 2; cx.stroke(); }
  } else if (t === 'asa') {
    cx.fillStyle = c3; cx.beginPath(); cx.ellipse(len * .5, 0, len * .55, larg * .6, 0, 0, TAU); cx.fill(); cx.stroke();
  }
  cx.restore();
}

/* ---------------- bola completa ---------------- */
function bola(W, b, meuTime) {
  const d = b.d, X = SX(b.x), Y = SY(b.y), r = b.r * b.escala * k;
  let alpha = 1;
  if (b.st.invis > 0) alpha = b.time === meuTime ? .45 : .14;
  if (!b.vivo) return;
  // rastro de movimento
  const f = fantasmas[b.i] || 0;
  if (f > 0 && R.qualidade() > 0) { cx.save(); for (let i = 1; i <= 4; i++) { cx.globalAlpha = .18 * (1 - i / 5) * alpha; cx.fillStyle = b.cor; cx.beginPath(); cx.arc(X - b.vx * k * .018 * i, Y - b.vy * k * .018 * i, r * (1 - i * .06), 0, TAU); cx.fill(); } cx.restore(); }
  cx.save(); cx.globalAlpha = alpha;
  if (b.st.aura > 0 || b.st.furia > 0) { cx.save(); cx.globalCompositeOperation = 'lighter'; brilho(X, Y, r * (2.4 + Math.sin(tempo * 12) * .2), b.cor, .55); cx.restore(); if (Math.random() < .5) part({ x: b.x + rnd(-b.r, b.r), y: b.y + rnd(-b.r, b.r) * .5, vx: rnd(-30, 30), vy: rnd(-260, -120), vida: .45, tam: rnd(3, 6), cor: b.cor, tipo: 'brasa' }); }
  for (const ar of b.armas) arma(b, ar, d);
  corpo(cx, X, Y, r, d, { t: tempo });
  if (b.st.glitch > 0 || d.deco === 'glitch' && Math.random() < .08) { cx.save(); cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = .45; cx.fillStyle = '#ff00aa'; cx.beginPath(); cx.arc(X + rnd(-6, 6), Y, r, 0, TAU); cx.fill(); cx.fillStyle = '#00ffd5'; cx.beginPath(); cx.arc(X + rnd(-6, 6), Y + rnd(-3, 3), r, 0, TAU); cx.fill(); cx.restore(); }
  if (b.flash > 0) { cx.globalAlpha = alpha * Math.min(1, b.flash / .12) * .85; cx.fillStyle = '#ffffff'; cx.beginPath(); cx.arc(X, Y, r, 0, TAU); cx.fill(); cx.globalAlpha = alpha; }
  // número de vida
  const hp = Math.max(0, Math.ceil(b.hp));
  cx.font = `900 ${Math.round(r * (hp >= 100 ? .62 : .72))}px system-ui,"Segoe UI",Roboto,sans-serif`;
  cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineWidth = Math.max(2, r * .13); cx.strokeStyle = '#0b0a14'; cx.lineJoin = 'round';
  cx.strokeText(hp, X, Y + r * .04); cx.fillStyle = '#ffffff'; cx.fillText(hp, X, Y + r * .04);
  // estados
  if (b.st.cong > 0) { cx.fillStyle = 'rgba(170,235,255,.45)'; cx.strokeStyle = '#e8fbff'; cx.lineWidth = 2; cx.beginPath(); for (let i = 0; i < 7; i++) { const aa = i / 7 * TAU + .3, rr = r * (1.12 + (i % 2) * .14); cx.lineTo(X + Math.cos(aa) * rr, Y + Math.sin(aa) * rr); } cx.closePath(); cx.fill(); cx.stroke(); }
  if (b.st.atord > 0) { cx.fillStyle = '#ffe066'; for (let i = 0; i < 3; i++) { const aa = tempo * 5 + i / 3 * TAU; estrela(cx, X + Math.cos(aa) * r * .8, Y - r * 1.15 + Math.sin(aa) * r * .25, r * .18, tempo * 4, 1); } }
  if (b.st.silencio > 0) { cx.strokeStyle = '#c3c3ff'; cx.lineWidth = 3; const sx = X + r * .9, sy = Y - r * .9; cx.beginPath(); cx.arc(sx, sy, r * .25, 0, TAU); cx.moveTo(sx - r * .18, sy - r * .18); cx.lineTo(sx + r * .18, sy + r * .18); cx.stroke(); }
  if (b.st.escudo > 0) { cx.save(); cx.globalCompositeOperation = 'lighter'; cx.strokeStyle = '#9ef0ff'; cx.globalAlpha = .55 + Math.sin(tempo * 8) * .2; cx.lineWidth = 3; cx.beginPath(); for (let i = 0; i <= 6; i++) { const aa = i / 6 * TAU + tempo; cx.lineTo(X + Math.cos(aa) * r * 1.3, Y + Math.sin(aa) * r * 1.3); } cx.stroke(); brilho(X, Y, r * 1.6, '#9ef0ff', .25); cx.restore(); }
  if (b.st.invul > 0) { cx.strokeStyle = '#fff3b0'; cx.lineWidth = 3; cx.globalAlpha = alpha * (.5 + Math.sin(tempo * 20) * .3); cx.beginPath(); cx.arc(X, Y, r * 1.22, 0, TAU); cx.stroke(); cx.globalAlpha = alpha; }
  if (b.st.reflete > 0) { cx.save(); cx.globalCompositeOperation = 'lighter'; cx.strokeStyle = '#e8f7ff'; cx.lineWidth = 4; cx.globalAlpha = .7; cx.beginPath(); cx.arc(X, Y, r * 1.35, tempo * 4, tempo * 4 + 2); cx.stroke(); cx.beginPath(); cx.arc(X, Y, r * 1.35, tempo * 4 + 3.14, tempo * 4 + 5.14); cx.stroke(); cx.restore(); }
  if (b.st.horizonte > 0) { cx.save(); cx.globalCompositeOperation = 'lighter'; brilho(X, Y, r * 2.4, '#b388ff', .6); cx.restore(); }
  if (b.st.queima > 0 && Math.random() < .6) part({ x: b.x + rnd(-b.r, b.r) * .7, y: b.y + rnd(-b.r, b.r) * .7, vx: rnd(-20, 20), vy: rnd(-200, -90), vida: .4, tam: rnd(4, 8), cor: '#ff7b2b', tipo: 'brasa' });
  if (b.st.lento > 0 && Math.random() < .15) part({ x: b.x + rnd(-b.r, b.r) * .6, y: b.y + b.r * .5, vy: 80, vida: .4, tam: 3, cor: '#7ab8ff', tipo: 'faisca' });
  cx.restore();
}

/* ---------------- projéteis ---------------- */
function projetil(W, p) {
  const X = SX(p.x), Y = SY(p.y), r = Math.max(2, p.r * k), a = p.ang || 0, cor = p.cor || '#fff';
  if (p.cai) { // cai do céu
    const prog = clamp(p.t / p.cai, 0, 1), alt = (1 - prog) * as * .7;
    cx.fillStyle = 'rgba(0,0,0,' + (.15 + prog * .35) + ')'; cx.beginPath(); cx.ellipse(X, Y, r * (.4 + prog * .7), r * (.25 + prog * .45), 0, 0, TAU); cx.fill();
    const yy = Y - alt;
    if (p.vis === 'bigorna') { cx.save(); cx.translate(X, yy); cx.fillStyle = '#5c6270'; cx.strokeStyle = '#0b0a14'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(-r, -r * .2); cx.lineTo(r * 1.1, -r * .2); cx.quadraticCurveTo(r * .6, r * .1, r * .4, r * .25); cx.lineTo(r * .6, r * .7); cx.lineTo(-r * .6, r * .7); cx.lineTo(-r * .4, r * .25); cx.quadraticCurveTo(-r * .8, r * .1, -r, -r * .2); cx.fill(); cx.stroke(); cx.fillStyle = '#9aa1ae'; cx.fillRect(-r, -r * .45, r * 2.1, r * .28); cx.strokeRect(-r, -r * .45, r * 2.1, r * .28); cx.font = `900 ${r * .4}px system-ui`; cx.fillStyle = '#e6e9ef'; cx.textAlign = 'center'; cx.fillText('10T', 0, r * .45); cx.restore(); }
    else { cx.save(); cx.globalCompositeOperation = 'lighter'; const c2 = p.vis === 'cadente' ? '#ffd166' : '#ff7b00'; for (let i = 1; i < 6; i++) brilho(X, yy - i * r * .6, r * (1.3 - i * .15), c2, .35); brilho(X, yy, r * 2, c2, .9); cx.restore(); cx.fillStyle = p.vis === 'cadente' ? '#fffbe0' : '#ffcf70'; if (p.vis === 'cadente') estrela(cx, X, yy, r * .7, tempo * 6, 1); else { cx.beginPath(); cx.arc(X, yy, r * .6, 0, TAU); cx.fill(); } }
    return;
  }
  cx.save();
  const v = p.vis;
  const add = () => { cx.globalCompositeOperation = 'lighter'; };
  if (v === 'flecha' || v === 'kunai' || v === 'luz' || v === 'missil' || v === 'prismaP' || v === 'pena') {
    if (R.qualidade() > 0 && (p.vx || p.vy)) { cx.save(); add(); cx.strokeStyle = cor; cx.globalAlpha = .45; cx.lineWidth = r * .9; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(X, Y); cx.lineTo(X - (p.vx || 0) * k * .05, Y - (p.vy || 0) * k * .05); cx.stroke(); cx.restore(); }
    cx.translate(X, Y); cx.rotate(a);
    if (v === 'flecha') { cx.strokeStyle = '#7a5a3a'; cx.lineWidth = r * .45; cx.beginPath(); cx.moveTo(-r * 3, 0); cx.lineTo(r, 0); cx.stroke(); cx.fillStyle = '#e6eef7'; cx.beginPath(); cx.moveTo(r * 2, 0); cx.lineTo(r * .6, -r * .8); cx.lineTo(r * .6, r * .8); cx.fill(); cx.fillStyle = cor; cx.fillRect(-r * 3.2, -r * .7, r * .9, r * 1.4); }
    else if (v === 'kunai') { cx.fillStyle = '#20222e'; cx.beginPath(); cx.moveTo(r * 2, 0); cx.lineTo(0, -r * .7); cx.lineTo(-r * 1.6, 0); cx.lineTo(0, r * .7); cx.fill(); cx.strokeStyle = cor; cx.lineWidth = 2; cx.beginPath(); cx.arc(-r * 2, 0, r * .45, 0, TAU); cx.stroke(); }
    else if (v === 'luz') { add(); brilho(0, 0, r * 3, '#fff3b0', .8); cx.fillStyle = '#ffffff'; cx.beginPath(); cx.moveTo(r * 3, 0); cx.lineTo(-r * 2, -r * .5); cx.lineTo(-r * 2.4, 0); cx.lineTo(-r * 2, r * .5); cx.fill(); }
    else if (v === 'missil') { add(); brilho(-r * 1.8, 0, r * 1.8, '#ff9f1c', .9); cx.globalCompositeOperation = 'source-over'; cx.fillStyle = '#dfe6ee'; cx.fillRect(-r * 1.3, -r * .5, r * 2.2, r); cx.fillStyle = cor; cx.beginPath(); cx.moveTo(r * 1.5, 0); cx.lineTo(r * .9, -r * .5); cx.lineTo(r * .9, r * .5); cx.fill(); }
    else if (v === 'prismaP') { add(); brilho(0, 0, r * 2.6, cor, .9); cx.fillStyle = '#ffffff'; cx.beginPath(); cx.ellipse(0, 0, r * 1.6, r * .5, 0, 0, TAU); cx.fill(); }
    else if (v === 'pena') { add(); brilho(0, 0, r * 2.2, cor, .7); cx.fillStyle = '#ffd36b'; cx.beginPath(); cx.ellipse(0, 0, r * 1.7, r * .55, 0, 0, TAU); cx.fill(); cx.strokeStyle = '#b84a00'; cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(-r * 1.9, 0); cx.lineTo(r * 1.7, 0); cx.stroke(); }
  } else if (v === 'osso') { cx.translate(X, Y); cx.rotate(a); cx.fillStyle = '#ffffff'; cx.strokeStyle = '#0b0a14'; cx.lineWidth = 2; cx.fillRect(-r * 1.3, -r * .3, r * 2.6, r * .6); for (const s of [-1, 1]) for (const t of [-1, 1]) { cx.beginPath(); cx.arc(s * r * 1.35, t * r * .32, r * .42, 0, TAU); cx.fill(); } cx.strokeRect(-r * 1.3, -r * .3, r * 2.6, r * .6); }
  else if (v === 'pixel') { add(); brilho(X, Y, r * 2.4, cor, .7); cx.globalCompositeOperation = 'source-over'; cx.fillStyle = cor; cx.fillRect(X - r, Y - r, r * 2, r * 2); cx.fillStyle = '#ffffff'; cx.fillRect(X - r, Y - r, r * .8, r * .8); }
  else if (v === 'cristalP') { cx.translate(X, Y); cx.rotate(a); add(); brilho(0, 0, r * 2.6, cor, .7); cx.globalCompositeOperation = 'source-over'; cx.fillStyle = cor; cx.strokeStyle = '#2a0008'; cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(r * 2.2, 0); cx.lineTo(0, -r * .7); cx.lineTo(-r * 1.2, 0); cx.lineTo(0, r * .7); cx.closePath(); cx.fill(); cx.stroke(); cx.fillStyle = '#ffd0d6'; cx.beginPath(); cx.moveTo(r * 1.6, 0); cx.lineTo(r * .2, -r * .25); cx.lineTo(r * .2, r * .1); cx.fill(); }
  else if (v === 'espinho' || v === 'estilhaco') { cx.translate(X, Y); cx.rotate(a); if (v === 'estilhaco') { add(); brilho(0, 0, r * 2.4, cor, .6); } cx.fillStyle = v === 'estilhaco' ? '#e8fbff' : cor; cx.beginPath(); cx.moveTo(r * 1.8, 0); cx.lineTo(-r, -r * .7); cx.lineTo(-r * .5, 0); cx.lineTo(-r, r * .7); cx.closePath(); cx.fill(); }
  else if (v === 'serra') { cx.translate(X, Y); cx.rotate(a); cx.fillStyle = '#e3e8ef'; cx.strokeStyle = '#0b0a14'; cx.lineWidth = 2; cx.beginPath(); for (let i = 0; i < 20; i++) { const aa = i / 20 * TAU, rr = i % 2 ? r : r * .76; cx.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); } cx.closePath(); cx.fill(); cx.stroke(); cx.fillStyle = cor; cx.beginPath(); cx.arc(0, 0, r * .35, 0, TAU); cx.fill(); }
  else if (v === 'clone') { const d = BF.BOLAS[p.clone] || BF.BOLAS.lamina; cx.globalAlpha = p.vidro ? .6 : .5; if (p.vidro) { add(); brilho(X, Y, r * 2, '#e8f7ff', .5); cx.globalCompositeOperation = 'source-over'; } corpo(cx, X, Y, r, d, { semSombra: true, t: tempo }); cx.globalAlpha = 1; cx.strokeStyle = cor; cx.lineWidth = 2; cx.setLineDash([5, 4]); cx.beginPath(); cx.arc(X, Y, r * 1.1, 0, TAU); cx.stroke(); cx.setLineDash([]); }
  else if (v === 'bomba') { cx.fillStyle = '#1b1b24'; cx.beginPath(); cx.arc(X, Y, r, 0, TAU); cx.fill(); cx.fillStyle = 'rgba(255,255,255,.3)'; cx.beginPath(); cx.arc(X - r * .35, Y - r * .35, r * .3, 0, TAU); cx.fill(); add(); brilho(X + r * .7, Y - r * .9, r * (1 + Math.random() * .6), '#ffb703', 1); }
  else if (v === 'gota' || v === 'tinta') { cx.translate(X, Y); cx.rotate(a); cx.fillStyle = cor; cx.beginPath(); cx.moveTo(-r * 1.8, 0); cx.quadraticCurveTo(-r * .2, -r * 1.1, r, 0); cx.quadraticCurveTo(-r * .2, r * 1.1, -r * 1.8, 0); cx.fill(); cx.fillStyle = 'rgba(255,255,255,.35)'; cx.beginPath(); cx.arc(r * .1, -r * .3, r * .25, 0, TAU); cx.fill(); }
  else if (v === 'vento') { cx.translate(X, Y); cx.rotate(a); add(); for (let i = 0; i < 3; i++) { cx.strokeStyle = i ? cor : '#ffffff'; cx.globalAlpha = .9 - i * .25; cx.lineWidth = r * (.35 - i * .08); cx.beginPath(); cx.arc(-r * i * .5, 0, r * 1.6, -1.2, 1.2); cx.stroke(); } brilho(0, 0, r * 2, cor, .5); }
  else if (v === 'gelo') { add(); brilho(X, Y, r * 2.8, '#bdf3ff', .8); cx.globalCompositeOperation = 'source-over'; cx.fillStyle = 'rgba(220,250,255,.85)'; cx.strokeStyle = '#ffffff'; cx.lineWidth = 2; cx.beginPath(); for (let i = 0; i < 6; i++) { const aa = i / 6 * TAU + tempo * 2; cx.lineTo(X + Math.cos(aa) * r, Y + Math.sin(aa) * r); } cx.closePath(); cx.fill(); cx.stroke(); }
  else if (v === 'morcego') { cx.translate(X, Y); cx.rotate(a); const bate = Math.sin(tempo * 30 + p.id) * .6; cx.fillStyle = '#2a0b28'; cx.beginPath(); cx.ellipse(0, 0, r * .6, r * .45, 0, 0, TAU); cx.fill(); for (const s of [-1, 1]) { cx.beginPath(); cx.moveTo(0, 0); cx.quadraticCurveTo(-r * .3, s * r * (1.6 + bate), -r * 1.1, s * r * (1.3 + bate)); cx.quadraticCurveTo(-r * .4, s * r * .6, 0, 0); cx.fill(); } cx.fillStyle = cor; cx.beginPath(); cx.arc(r * .3, -r * .15, r * .12, 0, TAU); cx.arc(r * .3, r * .15, r * .12, 0, TAU); cx.fill(); }
  else if (v === 'estrela') { add(); brilho(X, Y, r * 2.6, cor, .8); cx.fillStyle = '#fffbe0'; estrela(cx, X, Y, r * 1.2, a, 1); }
  else { add(); brilho(X, Y, r * 3, cor, .85); cx.fillStyle = '#ffffff'; cx.beginPath(); cx.arc(X, Y, r * .6, 0, TAU); cx.fill(); }
  cx.restore();
}

/* ---------------- efeitos duradouros ---------------- */
function efeito(W, e, camada) {
  const v = e.vis, X = SX(e.x), Y = SY(e.y), cor = e.cor || '#fff';
  const chao = v === 'zona' || v === 'chama' || v === 'arco' || v === 'cristais' || v === 'marca' || v === 'buraco' || v === 'redemoinho';
  if ((camada === 'chao') !== chao) return;
  const fade = clamp(Math.min(e.t / .12, (e.dur - e.t) / .2), 0, 1);
  const espera = e.atraso && e.t < e.atraso;
  cx.save();
  if (v === 'feixe' || v === 'fogo' || v === 'corte' || v === 'fenda' || v === 'constel' || v === 'parede') {
    const len = e.len * k, larg = e.larg * k;
    cx.translate(X, Y); cx.rotate(e.a);
    if (espera) { cx.globalAlpha = .4 + Math.sin(tempo * 40) * .3; cx.strokeStyle = cor; cx.lineWidth = 2; cx.setLineDash([10, 8]); cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(len, 0); cx.stroke(); cx.setLineDash([]); if (v === 'constel') { cx.fillStyle = cor; estrela(cx, 0, 0, 10, tempo * 4, 1); } cx.restore(); return; }
    cx.globalCompositeOperation = 'lighter';
    if (v === 'feixe') {
      const tremula = 1 + Math.sin(tempo * 60) * .08;
      for (const [f, a, c] of [[2.4, .25, cor], [1.2, .7, cor], [.45, 1, '#ffffff']]) { cx.globalAlpha = a * fade; const g = cx.createLinearGradient(0, -larg * f / 2, 0, larg * f / 2); g.addColorStop(0, c + '00'); g.addColorStop(.5, c); g.addColorStop(1, c + '00'); cx.fillStyle = g; cx.fillRect(0, -larg * f * tremula / 2, len, larg * f * tremula); }
      cx.globalAlpha = fade; brilho(0, 0, larg * 1.6, cor, 1); brilho(len, 0, larg * 1.2, cor, .6);
      if (Math.random() < .7) { const d = rnd(0, e.len); part({ x: e.x + Math.cos(e.a) * d, y: e.y + Math.sin(e.a) * d, vx: rnd(-80, 80) + Math.cos(e.a) * 300, vy: rnd(-80, 80) + Math.sin(e.a) * 300, vida: .3, tam: rnd(2, 4), cor, tipo: 'faisca' }); }
    } else if (v === 'fogo') {
      for (let i = 0; i < 14; i++) { const f = i / 13, d = f * len, w = larg * (.2 + f * .8) * (1 + Math.sin(tempo * 20 + i) * .15); cx.globalAlpha = (1 - f * .6) * fade * .7; brilho(d, Math.sin(tempo * 13 + i * 2) * w * .2, w, i % 3 ? cor : '#ffd000', 1); }
      cx.globalAlpha = fade; brilho(len * .1, 0, larg * .6, '#ffffff', .8);
    } else if (v === 'corte') {
      const p = e.t / e.dur, w = larg * Math.sin(Math.min(1, p * 1.3) * Math.PI);
      cx.globalAlpha = 1 - p * .6; cx.fillStyle = cor; cx.beginPath(); cx.moveTo(0, 0); cx.quadraticCurveTo(len / 2, -w, len, 0); cx.quadraticCurveTo(len / 2, -w * .2, 0, 0); cx.fill();
      cx.fillStyle = '#ffffff'; cx.beginPath(); cx.moveTo(len * .05, 0); cx.quadraticCurveTo(len / 2, -w * .55, len * .95, 0); cx.quadraticCurveTo(len / 2, -w * .3, len * .05, 0); cx.fill();
      brilho(len / 2, -w * .3, w * 2.2, cor, .5);
    } else if (v === 'fenda') {
      if (!e.pts) { e.pts = []; for (let i = 0; i <= 18; i++) e.pts.push([i / 18, rnd(-1, 1)]); }
      for (const [lw, c, al] of [[larg * 1.6, cor, .35], [larg * .6, cor, .9], [larg * .22, '#ffffff', 1]]) { cx.globalAlpha = al * fade; cx.strokeStyle = c; cx.lineWidth = lw; cx.beginPath(); for (const [f, o] of e.pts) cx.lineTo(f * len, o * larg * .5); cx.stroke(); }
      cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = .8 * fade; cx.strokeStyle = '#000'; cx.lineWidth = larg * .12; cx.beginPath(); for (const [f, o] of e.pts) cx.lineTo(f * len, o * larg * .5); cx.stroke();
    } else if (v === 'constel') {
      cx.globalAlpha = fade; cx.strokeStyle = cor; cx.lineWidth = larg * .9; cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(len, 0); cx.stroke(); cx.strokeStyle = '#ffffff'; cx.lineWidth = larg * .3; cx.stroke();
      cx.fillStyle = '#fffbe0'; estrela(cx, 0, 0, larg * 1.4, tempo * 3, 1); brilho(0, 0, larg * 3, cor, .8);
    } else if (v === 'parede') {
      const n = Math.floor(len / (34 * k)); cx.globalCompositeOperation = 'source-over';
      for (let i = 0; i < n; i++) { const x = (i + .5) * len / n, sub = Math.min(1, (e.t - e.atraso) * 6 + Math.sin(i) * .2); cx.save(); cx.translate(x, 0); cx.rotate(Math.PI / 2 + Math.sin(i * 3) * .2); cx.scale(sub, sub); cx.fillStyle = '#fff'; cx.strokeStyle = '#0b0a14'; cx.lineWidth = 2; const r = larg * .55; cx.fillRect(-r * 1.3, -r * .3, r * 2.6, r * .6); cx.beginPath(); for (const s of [-1, 1]) for (const t of [-1, 1]) cx.arc(s * r * 1.35, t * r * .32, r * .42, 0, TAU); cx.fill(); cx.restore(); }
    }
  } else if (v === 'zona' || v === 'chama' || v === 'arco') {
    const r = e.r * k;
    cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = fade * (v === 'zona' ? .55 : .5);
    brilho(X, Y, r * 1.25, cor, 1);
    if (v === 'zona') { cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = fade * .5; cx.strokeStyle = cor; cx.lineWidth = 2; cx.setLineDash([6, 6]); cx.beginPath(); cx.arc(X, Y, r, tempo, tempo + TAU); cx.stroke(); cx.setLineDash([]); if (Math.random() < .3) part({ x: e.x + rnd(-e.r, e.r) * .7, y: e.y + rnd(-e.r, e.r) * .7, vy: -40, vida: .5, tam: rnd(3, 7), cor, tipo: 'bolha' }); }
    if (v === 'chama' && Math.random() < .25) part({ x: e.x + rnd(-e.r, e.r) * .5, y: e.y, vy: rnd(-180, -80), vida: .5, tam: rnd(4, 9), cor: Math.random() < .5 ? '#ffd000' : cor, tipo: 'brasa' });
  } else if (v === 'cristais') {
    const r = e.r * k; cx.globalAlpha = fade; cx.save(); cx.globalCompositeOperation = 'lighter'; brilho(X, Y, r * 1.3, cor, .4); cx.restore();
    cx.fillStyle = cor; cx.strokeStyle = '#2a0008'; cx.lineWidth = 1.2;
    for (let i = 0; i < 5; i++) { const a = i * 1.26 + e.id, d = r * (.2 + (i % 3) * .25), x = X + Math.cos(a) * d, y = Y + Math.sin(a) * d, h = r * (.45 + (i % 2) * .25) * Math.min(1, e.t * 6); cx.beginPath(); cx.moveTo(x - h * .25, y); cx.lineTo(x, y - h); cx.lineTo(x + h * .25, y); cx.closePath(); cx.fill(); cx.stroke(); }
  } else if (v === 'onda') {
    const r = e.r * k; cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = 1 - e.t / e.dur; cx.strokeStyle = cor; cx.lineWidth = 10; cx.beginPath(); cx.arc(X, Y, r, 0, TAU); cx.stroke(); cx.lineWidth = 3; cx.strokeStyle = '#ffffff'; cx.beginPath(); cx.arc(X, Y, r * .92, 0, TAU); cx.stroke();
  } else if (v === 'marca') {
    const r = e.r * k, p = e.t / e.dur; cx.strokeStyle = cor; cx.lineWidth = 3; cx.globalAlpha = .9; cx.beginPath(); cx.arc(X, Y, r, 0, TAU); cx.stroke();
    cx.fillStyle = cor; cx.globalAlpha = .25; cx.beginPath(); cx.arc(X, Y, r * p, 0, TAU); cx.fill();
    cx.globalAlpha = .8; cx.lineWidth = 2; for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + tempo * 2; cx.beginPath(); cx.moveTo(X + Math.cos(a) * r * .6, Y + Math.sin(a) * r * .6); cx.lineTo(X + Math.cos(a) * r * 1.15, Y + Math.sin(a) * r * 1.15); cx.stroke(); }
  } else if (v === 'pilar') {
    const r = e.r * k;
    if (espera) { const p = e.t / e.atraso; cx.strokeStyle = cor; cx.lineWidth = 3; cx.beginPath(); cx.arc(X, Y, r, 0, TAU); cx.stroke(); cx.globalAlpha = .3; cx.fillStyle = cor; cx.beginPath(); cx.arc(X, Y, r * p, 0, TAU); cx.fill(); }
    else { cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = fade; const g = cx.createLinearGradient(X - r, 0, X + r, 0); g.addColorStop(0, cor + '00'); g.addColorStop(.3, cor); g.addColorStop(.5, '#ffffff'); g.addColorStop(.7, cor); g.addColorStop(1, cor + '00'); cx.fillStyle = g; cx.fillRect(X - r, ay - 40, r * 2, Y - ay + 40); brilho(X, Y, r * 2.4, cor, 1); if (Math.random() < .8) part({ x: e.x + rnd(-e.r, e.r) * .6, y: e.y, vy: rnd(-600, -300), vida: .5, tam: rnd(2, 5), cor: '#ffffff', tipo: 'faisca' }); }
  } else if (v === 'buraco') {
    const r = e.r * k * (e.grande ? 1.4 : 1) * Math.min(1, e.t * 4);
    cx.globalCompositeOperation = 'lighter'; brilho(X, Y, r * 3.5, cor, .55 * fade);
    cx.translate(X, Y); for (let i = 0; i < 4; i++) { cx.rotate(tempo * (2 + i)); cx.strokeStyle = i % 2 ? cor : '#ff9ad5'; cx.globalAlpha = .5 * fade; cx.lineWidth = 3; cx.beginPath(); cx.ellipse(0, 0, r * (1.4 + i * .35), r * (1.1 + i * .3), 0, 0, 4); cx.stroke(); }
    cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = fade; const g = cx.createRadialGradient(0, 0, r * .2, 0, 0, r * 1.1); g.addColorStop(0, '#000'); g.addColorStop(.8, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(0, 0, r * 1.1, 0, TAU); cx.fill();
    if (Math.random() < .8) { const a = rnd(0, TAU), d = rnd(e.r * 2, e.r * 4); part({ x: e.x + Math.cos(a) * d, y: e.y + Math.sin(a) * d, vx: -Math.cos(a) * d * 2.2, vy: -Math.sin(a) * d * 2.2, vida: .45, tam: rnd(1.5, 3.5), cor, tipo: 'faisca', atrito: 1 }); }
  } else if (v === 'redemoinho') {
    const r = e.r * k; cx.translate(X, Y); cx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 5; i++) { cx.rotate(-tempo * 3 + i * 1.3); cx.strokeStyle = i % 2 ? cor : '#bffcff'; cx.globalAlpha = .45 * fade; cx.lineWidth = 4; cx.beginPath(); cx.arc(0, 0, r * (.4 + i * .14), 0, 2.2); cx.stroke(); }
  } else if (v === 'carga') {
    const p = e.t / e.dur, r = e.r * k * (1 - p * .4); cx.globalCompositeOperation = 'lighter'; brilho(X, Y, r * (1.5 + p), cor, .5 + p * .5);
    for (let i = 0; i < 2; i++) { const a = rnd(0, TAU), d = e.r * 2.2; part({ x: e.x + Math.cos(a) * d, y: e.y + Math.sin(a) * d, vx: -Math.cos(a) * d * 3, vy: -Math.sin(a) * d * 3, vida: .3, tam: rnd(2, 4), cor, tipo: 'faisca', atrito: 1 }); }
  } else if (v === 'tentaculos') {
    const r = e.r * k; cx.translate(X, Y);
    for (let i = 0; i < 5; i++) { cx.rotate(TAU / 5); cx.fillStyle = cor; cx.strokeStyle = '#0b0a14'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(r * 1.7, -8); cx.quadraticCurveTo(r * 1.1, -r * .6 + Math.sin(tempo * 8 + i) * 6, r * .3, -r * .2); cx.quadraticCurveTo(r * 1.1, -r * .2, r * 1.7, 8); cx.fill(); cx.stroke(); }
  }
  cx.restore();
}
function telas(W) { // efeitos que pintam a arena toda
  for (const e of W.efx) {
    const fade = clamp(Math.min(e.t / .3, (e.dur - e.t) / .4), 0, 1);
    if (e.vis === 'nevasca') { cx.save(); cx.fillStyle = 'rgba(190,235,255,' + .18 * fade + ')'; cx.fillRect(ax, ay, as, as); cx.restore(); for (let i = 0; i < 3; i++) part({ x: rnd(-100, 900), y: rnd(-50, 1000), vx: rnd(300, 500), vy: rnd(100, 250), vida: .9, tam: rnd(2, 5), cor: '#ffffff', tipo: 'neve', atrito: 1 }); }
    if (e.vis === 'lua') { cx.save(); cx.fillStyle = 'rgba(120,0,20,' + .3 * fade + ')'; cx.fillRect(ax, ay, as, as); cx.globalCompositeOperation = 'lighter'; brilho(ax + as * .82, ay + as * .18, as * .22, '#ff2a55', fade); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = fade; cx.fillStyle = '#ffb3c1'; cx.beginPath(); cx.arc(ax + as * .82, ay + as * .18, as * .07, 0, TAU); cx.fill(); cx.restore(); }
    if (e.vis === 'noite') { cx.save(); cx.fillStyle = 'rgba(8,4,30,' + .55 * fade + ')'; cx.fillRect(ax, ay, as, as); cx.fillStyle = '#fffbe0'; for (let i = 0; i < 40; i++) estrela(cx, ax + ((i * 97) % 100) / 100 * as, ay + ((i * 61) % 100) / 100 * as, 2 + i % 3, 0, fade * (.4 + .6 * Math.abs(Math.sin(tempo * 2 + i)))); cx.restore(); }
  }
}

/* ---------------- partículas e números ---------------- */
function atualizarParts(dt) {
  cx.save(); cx.globalCompositeOperation = 'lighter';
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.vida -= dt; if (p.vida <= 0) { parts.splice(i, 1); continue; }
    p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= Math.pow(p.atrito, dt * 60); p.vy *= Math.pow(p.atrito, dt * 60); p.vy += p.g * dt; p.rot += p.vr * dt;
    const X = SX(p.x), Y = SY(p.y), f = p.vida / (p.max || .5), tam = p.tam * k;
    switch (p.tipo) {
      case 'faisca': cx.globalAlpha = Math.min(1, f * 2); cx.strokeStyle = p.cor; cx.lineWidth = Math.max(1, tam * .8); cx.beginPath(); cx.moveTo(X, Y); cx.lineTo(X - p.vx * k * .03, Y - p.vy * k * .03); cx.stroke(); break;
      case 'flare': cx.globalAlpha = f; brilho(X, Y, tam * (1.4 - f * .4), p.cor, 1); break;
      case 'brasa': cx.globalAlpha = f; brilho(X, Y, tam * 2, p.cor, 1); break;
      case 'bolha': cx.globalAlpha = f * .6; cx.strokeStyle = p.cor; cx.lineWidth = 1.5; cx.beginPath(); cx.arc(X, Y, tam, 0, TAU); cx.stroke(); break;
      case 'neve': cx.globalAlpha = .8; cx.fillStyle = '#ffffff'; cx.beginPath(); cx.arc(X, Y, Math.max(1, tam * .5), 0, TAU); cx.fill(); break;
      case 'anel': { const pr = 1 - p.vida / p.max; cx.globalAlpha = 1 - pr; cx.strokeStyle = p.cor; cx.lineWidth = (p.larg || 5) * (1 - pr) + 1; cx.beginPath(); cx.arc(X, Y, tam * (.3 + pr * .9), 0, TAU); cx.stroke(); break; }
      case 'estrela': cx.globalAlpha = f; cx.fillStyle = p.cor; cx.save(); cx.translate(X, Y); cx.rotate(p.rot); cx.beginPath(); cx.moveTo(0, -tam); cx.lineTo(tam * .12, 0); cx.lineTo(0, tam); cx.lineTo(-tam * .12, 0); cx.closePath(); cx.moveTo(-tam, 0); cx.lineTo(0, tam * .12); cx.lineTo(tam, 0); cx.lineTo(0, -tam * .12); cx.closePath(); cx.fill(); cx.restore(); break;
      case 'portal': { const pr = 1 - f; cx.globalAlpha = f; cx.strokeStyle = p.cor; cx.lineWidth = 4; for (let j = 0; j < 3; j++) { cx.beginPath(); cx.arc(X, Y, tam * (.4 + j * .25) * (1 - pr * .5), tempo * (6 + j) , tempo * (6 + j) + 4); cx.stroke(); } brilho(X, Y, tam, p.cor, f); break; }
      case 'hex': cx.globalAlpha = f; cx.strokeStyle = p.cor; cx.lineWidth = 3; cx.beginPath(); for (let j = 0; j <= 6; j++) { const a = j / 6 * TAU; cx.lineTo(X + Math.cos(a) * tam, Y + Math.sin(a) * tam); } cx.stroke(); break;
      case 'relogio': cx.globalAlpha = f; cx.strokeStyle = p.cor; cx.lineWidth = 3; cx.beginPath(); cx.arc(X, Y, tam, p.rot, p.rot + 4.5); cx.stroke(); break;
      default: { cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = p.tipo === 'fumaca' ? f * .35 : Math.min(1, f * 1.5); cx.fillStyle = p.cor;
        if (p.tipo === 'caco') { cx.save(); cx.translate(X, Y); cx.rotate(p.rot); cx.beginPath(); cx.moveTo(0, -tam); cx.lineTo(tam * .8, tam * .6); cx.lineTo(-tam * .7, tam * .5); cx.closePath(); cx.fill(); cx.strokeStyle = '#0b0a14'; cx.lineWidth = 1.5; cx.stroke(); cx.restore(); }
        else { cx.beginPath(); cx.arc(X, Y, tam * (p.tipo === 'fumaca' ? 1.6 - f * .6 : 1), 0, TAU); cx.fill(); }
        cx.globalCompositeOperation = 'lighter'; }
    }
  }
  cx.restore();
  // raios
  cx.save(); cx.globalCompositeOperation = 'lighter';
  for (let i = raios.length - 1; i >= 0; i--) { const r = raios[i]; r.vida -= dt; if (r.vida <= 0) { raios.splice(i, 1); continue; } const f = r.vida / r.max;
    for (const [lw, c, a] of [[r.grosso ? 16 : 9, r.cor, .35], [r.grosso ? 6 : 3.5, r.cor, .9], [1.5, '#ffffff', 1]]) { cx.globalAlpha = a * f; cx.strokeStyle = c; cx.lineWidth = lw; cx.beginPath(); for (const [x, y] of r.pts) cx.lineTo(SX(x), SY(y)); cx.stroke(); } }
  cx.restore();
  // números de dano
  cx.save(); cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round';
  for (let i = numeros.length - 1; i >= 0; i--) {
    const n = numeros[i]; n.vida -= dt; if (n.vida <= 0) { numeros.splice(i, 1); continue; }
    n.y += n.vy * dt; n.vy *= .94;
    const s = n.g === 2 ? 15 : n.g ? 26 : 18, esc = n.vida > .75 ? 1 + (n.vida - .75) * 3 : 1;
    cx.globalAlpha = Math.min(1, n.vida * 2.5); cx.font = `900 ${Math.round(s * esc * Math.max(.7, k * 1.6))}px system-ui,sans-serif`;
    cx.lineWidth = 4; cx.strokeStyle = '#0b0a14'; cx.strokeText(n.txt, SX(n.x), SY(n.y)); cx.fillStyle = n.g === 2 ? n.cor : n.cor === '#6dffa8' ? n.cor : '#ffffff'; cx.fillText(n.txt, SX(n.x), SY(n.y));
    if (n.g !== 2 && n.cor !== '#6dffa8') { cx.globalAlpha *= .6; cx.fillStyle = n.cor; cx.fillText(n.txt, SX(n.x), SY(n.y)); }
  }
  cx.restore();
}

/* ---------------- corte de cena (golpe especial) ---------------- */
function desenharCortes(dt) {
  for (let i = cortes.length - 1; i >= 0; i--) {
    const c = cortes[i]; c.t += dt; const dur = 1.25; if (c.t > dur) { cortes.splice(i, 1); continue; }
    const entra = clamp(c.t / .18, 0, 1), sai = clamp((dur - c.t) / .2, 0, 1), f = Math.min(entra, sai);
    const h = Math.min(120, as * .22), y = ay + as * .5 - h / 2, dir = c.lado ? -1 : 1;
    cx.save(); cx.globalAlpha = f;
    cx.translate(LW / 2 + (1 - entra) * LW * dir - (1 - sai) * LW * dir, y + h / 2); cx.rotate(-.08 * dir);
    const w = LW * 1.4;
    const g = cx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, c.cor2); g.addColorStop(.5, c.cor); g.addColorStop(1, c.cor2);
    cx.fillStyle = 'rgba(0,0,0,.6)'; cx.fillRect(-w / 2, -h / 2 - 8, w, h + 16);
    cx.fillStyle = g; cx.fillRect(-w / 2, -h / 2, w, h);
    cx.save(); cx.globalAlpha = f * .25; cx.strokeStyle = '#ffffff'; cx.lineWidth = 2; for (let x = -w / 2 + ((c.t * 900) % 40); x < w / 2; x += 40) { cx.beginPath(); cx.moveTo(x, -h / 2); cx.lineTo(x - h * .6, h / 2); cx.stroke(); } cx.restore();
    const d = BF.BOLAS[c.b], pr = h * .36, px = -Math.min(LW * .32, 190) * dir;
    cx.globalAlpha = f; corpo(cx, px, 0, pr, d, { semSombra: true, t: tempo });
    cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round';
    cx.font = `900 ${Math.round(h * .34)}px system-ui,sans-serif`; cx.lineWidth = 6; cx.strokeStyle = '#0b0a14';
    const tx = px * -.25; cx.strokeText(c.hab.toUpperCase(), tx, -h * .02); cx.fillStyle = '#ffffff'; cx.fillText(c.hab.toUpperCase(), tx, -h * .02);
    cx.font = `800 ${Math.round(h * .16)}px system-ui,sans-serif`; cx.lineWidth = 4; cx.strokeText(c.nome, tx, h * .3); cx.fillStyle = clarear(c.cor, .6); cx.fillText(c.nome, tx, h * .3);
    cx.restore();
  }
}

/* ---------------- quadro completo ---------------- */
R.desenhar = function (W, dt, op = {}) {
  tempo += dt;
  if (!W) return;
  cx.setTransform(DPR, 0, 0, DPR, 0, 0);
  fundo(W);
  cx.save();
  tremor *= Math.pow(.02, dt); zoom += (1 - zoom) * Math.min(1, dt * 4);
  const tx = tremor > .3 ? rnd(-tremor, tremor) : 0, ty = tremor > .3 ? rnd(-tremor, tremor) : 0;
  cx.translate(ax + as / 2 + tx, ay + as / 2 + ty); cx.scale(zoom, zoom); cx.translate(-(ax + as / 2), -(ay + as / 2));
  moldura(W);
  cx.save(); arred(cx, ax, ay, as, as, as * .03); cx.clip();
  for (const e of W.efx) efeito(W, e, 'chao');
  telas(W);
  for (const i in fantasmas) { fantasmas[i] -= dt; if (fantasmas[i] <= 0) delete fantasmas[i]; }
  for (const b of W.bolas) bola(W, b, op.meuTime);
  for (const p of W.proj) projetil(W, p);
  for (const e of W.efx) efeito(W, e, 'cima');
  atualizarParts(dt);
  if (W.parado && W.parado.t > 0) { // tempo parado: tudo cinza menos quem parou
    cx.save(); cx.globalCompositeOperation = 'saturation'; cx.fillStyle = '#808080'; cx.globalAlpha = .95; cx.fillRect(ax, ay, as, as); cx.restore();
    cx.save(); cx.fillStyle = 'rgba(212,175,55,.08)'; cx.fillRect(ax, ay, as, as); cx.restore();
    const b = W.bolas[W.parado.dono]; if (b) bola(W, b, op.meuTime);
  }
  if (op.meuI != null && W.t < 2.5) { const b = W.bolas[op.meuI]; if (b && b.vivo) { const X = SX(b.x), Y = SY(b.y) - b.r * k - 24; cx.save(); cx.globalAlpha = Math.min(1, (2.5 - W.t) * 2); cx.font = '900 14px system-ui'; cx.textAlign = 'center'; cx.fillStyle = '#ffffff'; cx.strokeStyle = '#0b0a14'; cx.lineWidth = 4; cx.strokeText('VOCÊ', X, Y); cx.fillText('VOCÊ', X, Y); cx.beginPath(); cx.moveTo(X - 7, Y + 9); cx.lineTo(X + 7, Y + 9); cx.lineTo(X, Y + 17); cx.fill(); cx.restore(); } }
  cx.restore();
  cx.restore();
  if (W.slow > 0) { cx.save(); const g = cx.createRadialGradient(LW / 2, LH / 2, Math.min(LW, LH) * .3, LW / 2, LH / 2, Math.max(LW, LH) * .7); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.45)'); cx.fillStyle = g; cx.fillRect(0, 0, LW, LH); cx.restore(); }
  if (flash) { flash.t -= dt; if (flash.t <= 0) flash = null; else { cx.save(); cx.globalAlpha = Math.min(.85, flash.t / flash.max); cx.fillStyle = flash.cor; cx.fillRect(0, 0, LW, LH); cx.restore(); } }
  desenharCortes(dt);
};

/* ---------------- retrato (menus, baús, HUD) ---------------- */
BF.retrato = function (canvas, id, opt = {}) {
  const d = BF.BOLAS[id] || BF.BOLAS.lamina, dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = canvas.clientWidth || canvas.width, h = canvas.clientHeight || canvas.height;
  canvas.width = w * dpr; canvas.height = h * dpr;
  const c = canvas.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
  const alcance = (d.armas || []).reduce((m, a) => Math.max(m, ((a.len || BF.ARMAS[a.tipo].len) + (BF.ARMAS[a.tipo].cab || 0)) / (d.r || 62)), 0);
  let r = Math.min(w, h) * (d.deco === 'asas' || d.deco === 'asasLuz' || d.deco === 'disco' ? .26 : d.deco === 'chapeu' || d.deco === 'orelhas' || d.deco === 'cabelo' ? .3 : .34);
  if (alcance) r = Math.min(r, Math.min(w, h) * .47 / (1 + alcance * .8));
  const X = w / 2, Y = h / 2 + (d.deco === 'chapeu' || d.deco === 'orelhas' || d.deco === 'coroa' || d.deco === 'coroaVazio' || d.deco === 'cabelo' || d.deco === 'folhas' ? r * .25 : 0);
  if (opt.bloqueada) { c.globalAlpha = .9; c.fillStyle = '#1a1830'; c.beginPath(); c.arc(X, Y, r, 0, TAU); c.fill(); c.strokeStyle = '#3a3760'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#5e5a8f'; c.font = `900 ${r}px system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', X, Y + r * .05); return; }
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .45; const gr = Math.min(w, h) / 2; const gl = c.createRadialGradient(X, Y, r * .6, X, Y, gr); gl.addColorStop(0, d.cor); gl.addColorStop(1, d.cor + '00'); c.fillStyle = gl; c.beginPath(); c.arc(X, Y, gr, 0, TAU); c.fill(); c.restore();
  const ARM = BF.ARMAS;
  const saved = cx; cx = c; // reaproveita o desenho das armas
  const kk = k, axx = ax, ayy = ay; k = r / (d.r || 62); ax = X - 500 * k; ay = Y - 500 * k;
  const fake = { x: 500, y: 500, r: d.r || 62, escala: 1, st: {}, d, cor: d.cor };
  (d.armas || []).forEach((a, i) => { const ar = Object.assign({}, ARM[a.tipo], a, { a: -Math.PI / 4 + (a.off || 0) + (opt.giro || 0), ganho: 0, dir: 1, w: 0 }); arma(fake, ar, d); });
  cx = saved; k = kk; ax = axx; ay = ayy;
  corpo(c, X, Y, r, d, { t: opt.t || 0 });
};
})();
