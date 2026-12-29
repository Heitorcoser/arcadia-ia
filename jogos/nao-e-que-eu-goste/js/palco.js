/* O palco: cenário, a Shizuka em camadas (rabo, corpo, cabeça, olhos, boca), tempo e emoções no ar. */
import { cfg, lim, mix, suave, TAU, VERSAO, um } from './nucleo.js'; import { som } from './som.js';
import { forma, linha, mancha, folha, FT, caminho } from './traco.js';
const C = document.getElementById('palco'), c = C.getContext('2d', { alpha: false }); export let W = 0, H = 0, DPR = 1;
/* figura: 760 x 1290 unidades a partir de (-330,-330); as imagens têm 1,15 px por unidade */
const E = 1.15, CX = { x: -330, y: -330, w: 760, h: 1290 }, naFig = (x, y) => [8 + 1.16 * (x - 6), 214 + 1.16 * (y - 182)];
const ATLAS = { ow: 272, oh: 107, bw: 88, bh: 67, caras: ['brava', 'vergonha', 'emburrada', 'flagrada', 'timida', 'carinhosa', 'alegre', 'convencida', 'hmph', 'rindo', 'normal', 'triste', 'cansada', 'doente', 'chorosa'] };
const OL = naFig(-106, -40), BO = naFig(-38, 70);
const JEITO = { brava: [-.02, 0, 2], hmph: [.13, 10, -4], emburrada: [-.05, -4, 4], vergonha: [-.07, -4, 5], flagrada: [.04, 4, -5], triste: [-.08, -2, 8], rindo: [.05, 0, -2], carinhosa: [-.09, 0, 3], timida: [-.06, -3, 5], alegre: [.03, 0, -4], convencida: [.06, 3, -5], normal: [0, 0, 0], cansada: [-.05, 0, 7], doente: [-.07, 0, 9], chorosa: [-.04, 0, 5] };
const LUZ = { 'sala-manha': 'rgba(255,236,200,.05)', 'sala-tarde': 'rgba(255,150,84,.11)', 'sala-noite': 'rgba(60,40,104,.10)', 'sala-chuva': 'rgba(70,92,140,.11)', 'oficina-tarde': 'rgba(255,160,90,.08)', 'oficina-noite': 'rgba(54,36,96,.12)', 'rua-chuva': 'rgba(58,80,132,.13)', 'rua-tarde': 'rgba(255,130,90,.13)', fliperama: 'rgba(110,50,160,.15)', festival: 'rgba(80,36,110,.15)', mirante: 'rgba(255,110,90,.15)', cozinha: 'rgba(255,190,120,.05)', porta: 'rgba(80,44,100,.08)', konbini: 'rgba(255,206,130,.08)' };
/* onde a câmera olha, em pé e deitado */
const FOCO = { 'sala-manha': [820, 540], 'sala-tarde': [820, 540], 'sala-noite': [820, 540], 'sala-chuva': [820, 540], 'oficina-tarde': [1160, 540], 'oficina-noite': [1160, 540], fliperama: [960, 540], festival: [960, 540], mirante: [1230, 540], cozinha: [960, 540], porta: [960, 540], konbini: [960, 540], 'rua-chuva': [960, 540], 'rua-tarde': [960, 540] };
const ONDE = { gato: [500, 808], caneca: [1392, 850], capacete2: [1770, 826], pelucia: [262, 772], flores: [1640, 820] };
const imgs = new Map();
export const imagem = n => { let i = imgs.get(n); if (!i) { i = new Image(); i.decoding = 'async'; i.src = 'img/' + n + '.webp?v=' + VERSAO; i.pronta = (i.decode ? i.decode() : new Promise((a, b) => { i.onload = a; i.onerror = b; })).then(() => { i.ok = 1; }).catch(() => { i.ok = i.naturalWidth > 0 ? 1 : 0; }); imgs.set(n, i); } return i; };
export const carrega = async (ns, passo) => { let k = 0; await Promise.all(ns.map(n => imagem(n).pronta.then(() => passo?.(++k / ns.length)))); };
export const TUDO = () => ['rabo', 'partes', ...ATLAS.caras.map(k => 'cara-' + k), 'corpo-cruzada-jaqueta', 'corpo-bolsos-casa', 'corpo-bolsos-jaqueta', 'corpo-cruzada-casa'];
export const lugares = Object.keys(LUZ);

let tinta = new Map(), luzAgora = '';
const comLuz = n => { const i = imagem(n); if (!i.ok) return null; let k = tinta.get(n); if (!k) { k = folha(i.naturalWidth, i.naturalHeight, g => { g.drawImage(i, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = luzAgora; g.fillRect(0, 0, i.naturalWidth, i.naturalHeight); }); if (tinta.size > 14) for (const q of tinta.keys()) if (q.startsWith('cara-') && q !== 'cara-' + S.cara && q !== 'cara-' + S.antes) { tinta.delete(q); break; } tinta.set(n, k); } return k; };
/* fundo macio atrás dela: reduz e amplia, sem filtro (o Safari não tem) */
let macio = null, macioDe = '';
const fundoMacio = n => { if (macioDe === n) return macio; const i = imagem(n); if (!i.ok) return null; macioDe = n; const a = folha(960, 540, g => { g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, 960, 540); }); macio = folha(640, 360, g => { g.imageSmoothingQuality = 'high'; g.drawImage(a, 0, 0, 640, 360); g.globalAlpha = .5; g.drawImage(a, -1.2, -1, 640, 360); g.globalAlpha = .33; g.drawImage(a, 1.2, 1, 640, 360); }); return macio; };

let sa_ = -1; const SA = () => { if (sa_ < 0) { const e = document.createElement('div'); e.style.cssText = 'position:fixed;height:env(safe-area-inset-top,0px)'; document.body.append(e); sa_ = e.offsetHeight; e.remove(); } return sa_; };
const S = { lugar: 'sala-noite', ela: false, a: 0, pose: 'cruzada-jaqueta', cara: 'normal', antes: 'normal', tc: 9, rot: 0, dx: 0, dy: 0, vr: 0, gi: 0, pulo: 0, treme: 0, pisca: 2, tp: 0, digita: 0, lado: 0, fogos: false, zoom: null, itens: [], partes: [], anel: 0, d: .12, dm: .12, hud: false, moto: -1, abano: 0, trans: 0, afasta: 0 };
export const palco = {
  S,
  mede() { DPR = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; C.width = W * DPR; C.height = H * DPR; C.style.width = W + 'px'; C.style.height = H + 'px'; },
  async lugar(nome, hora, moto = -1) {
    const n = nome === 'sala' || nome === 'oficina' || nome === 'rua' ? nome + '-' + (hora || (nome === 'rua' ? 'tarde' : 'noite')) : nome, troca = n !== S.lugar; const i = imagem(n); await Promise.race([Promise.all([i.pronta, nome === 'oficina' && moto >= 0 ? imagem('moto-' + moto).pronta : 0]), new Promise(r => setTimeout(r, 8000))]);
    if (troca && !palco.rapido) { S.trans = 1; const t0 = performance.now(); await new Promise(r => { const q = () => performance.now() - t0 > 260 ? r() : setTimeout(q, 30); q(); }); }
    S.lugar = n; S.moto = nome === 'oficina' ? moto : -1; S.fogos = false; S.trans = 0; S.zoom = null; if (LUZ[n] !== luzAgora) { luzAgora = LUZ[n]; tinta = new Map(); } som.fica('chuvinha', n === 'rua-chuva' ? .5 : n === 'sala-chuva' ? .16 : 0);
  },
  entra(pose, roupa) { palco.pose(pose, roupa); if (!S.ela) { S.ela = true; S.a = palco.rapido ? 1 : 0; S.abano = 1; } },
  some() { S.ela = false; },
  pose(pose, roupa = S.pose.split('-')[1]) { const n = pose + '-' + roupa; if (n === S.pose) return; imagem('corpo-' + n).pronta.then(() => { S.pose = n; S.abano = .7; }); },
  cara(k) { if (!JEITO[k] || k === S.cara) return; S.antes = S.cara; S.cara = k; S.tc = 0; if (k === 'hmph') S.abano = 1.6; if (k === 'flagrada' || k === 'vergonha') S.pulo = 1; if (k === 'brava') S.treme = 1; },
  vira() { S.abano = 1.8; S.gi = 1; },
  digitando(v) { S.digita = v; },
  mostra(item) { const o = ONDE[item]; if (o) { S.zoom = { x: o[0], y: o[1], z: 2.1, t: 0 }; for (let i = 0; i < 14; i++) S.partes.push({ k: 'brilho', bx: o[0] + (Math.random() - .5) * 180, by: o[1] + (Math.random() - .5) * 130, v: 0, t: -Math.random() * .5, d: 1.1 }); } },
  solta() { S.zoom = null; },
  sobe(k, n) { for (let i = 0; i < Math.min(6, 2 + n); i++) S.partes.push({ k, x: mix(.36, .64, Math.random()), y: mix(.34, .5, Math.random()), t: -i * .09, d: 1.5, s: mix(.7, 1.2, Math.random()), w: Math.random() * 6 }); },
  gira(v) { S.d = lim(v); },
  fogos(v) { S.fogos = v; S.tf = 0; },
  quadro(dt) { anda(dt); pinta(); },
  retrato, contaGiros, c, tam: () => [W, H, DPR],
};
function anda(dt) {
  S.t = (S.t || 0) + dt; S.a = lim(S.a + dt * (S.ela ? 4.5 : -5)); S.tc += dt; const J = JEITO[S.cara], k = 1 - Math.exp(-dt * 9); S.rot = mix(S.rot, J[0] + (S.gi ? .1 : 0), k); S.dx = mix(S.dx, J[1], k); S.dy = mix(S.dy, J[2], k); if (S.gi) S.gi = Math.max(0, S.gi - dt * .8);
  S.abano = Math.max(0, S.abano - dt * .9); S.pulo = Math.max(0, S.pulo - dt * 3); S.treme = Math.max(0, S.treme - dt * 3); S.pisca -= dt; if (S.pisca < -.17) S.pisca = 1.6 + Math.random() * 3.6; S.longe = mix(S.longe || 0, /^(cruz|bols)/.test(S.pose) ? 0 : 1, 1 - Math.exp(-dt * 6)); S.lado = mix(S.lado, S.afasta, 1 - Math.exp(-dt * 6)); S.dm = mix(S.dm, S.d, 1 - Math.exp(-dt * 2.2)); S.som = mix(S.som || 0, S.trans, 1 - Math.exp(-dt * 16));
  S.nit = mix(S.nit ?? 1, S.ela && !S.zoom ? 0 : 1, 1 - Math.exp(-dt * 5)); const Z = S.zoom; if (Z) Z.t += dt; const f = FOCO[S.lugar], q = S.cam || (S.cam = { x: f[0], y: f[1], z: 1.04 }), kk = 1 - Math.exp(-dt * (Z || S.zm ? 3.2 : 30)); q.x = mix(q.x, Z ? Z.x : f[0], kk); q.y = mix(q.y, Z ? Z.y : f[1], kk); q.z = mix(q.z, Z ? Z.z : 1.04, kk); S.zm = Z ? 1 : Math.max(0, (S.zm || 0) - dt * .8);
  if (S.fogos) { S.tf = (S.tf || 0) - dt; if (S.tf <= 0) { S.tf = cfg.calmo ? 1.6 : .55 + Math.random() * .8; const x = .08 + Math.random() * .84, y = .08 + Math.random() * .26; som.toca('foguete', .35); S.partes.push({ k: 'sobe', x, y, t: 0, d: .8, h: um([42, 352, 195, 18, 275, 128]) }); } }
  for (const p of S.partes) { p.t += dt; if (p.k === 'sobe' && p.t >= p.d) { som.toca('estouro', .3 + Math.random() * .25, .9 + Math.random() * .25); const n = 46, r = .1 + Math.random() * .09; S.partes.push({ k: 'flor', x: p.x, y: p.y, t: 0, d: 2, h: p.h, h2: Math.random() < .4 ? (p.h + 40) % 360 : p.h, r, n, f: Math.random() * 6 }); } } S.partes = S.partes.filter(p => p.t < p.d);
}
const camera = () => { const q = S.cam || { x: 960, y: 540, z: 1 }, s = Math.max(W / 1920, H / 1080) * q.z, x = lim(W / 2 - q.x * s, W - 1920 * s, 0), y = lim(H / 2 - q.y * s, H - 1080 * s, 0); return [s, x, y]; };
export function medidaEla() { const deit = W > H * 1.05, s = deit ? H / mix(1000, 1240, suave(S.longe || 0)) : Math.min(W * 1.2 / 760, H * .82 / 1000), topo = Math.max(H * (deit ? .035 : .085), H - CX.h * s), cx = W * (deit ? .5 - .14 * S.lado : .5) - 22 * s; return { s, x: cx, y: topo + 330 * s, deit }; }
function pinta() {
  c.setTransform(DPR, 0, 0, DPR, 0, 0); c.imageSmoothingQuality = 'high'; const [s, x, y] = camera(), b = imagem(S.lugar), mov = cfg.calmo ? 0 : 1;
  if (b.ok) { const m = S.nit < .98 ? fundoMacio(S.lugar) : null; if (m) c.drawImage(m, x, y, 1920 * s, 1080 * s); if (!m || S.nit > .02) { c.globalAlpha = m ? S.nit : 1; c.drawImage(b, x, y, 1920 * s, 1080 * s); c.globalAlpha = 1; } } else { c.fillStyle = '#2b1a2e'; c.fillRect(0, 0, W, H); }
  if (S.lugar.startsWith('sala')) for (const n of S.itens) { const i = imagem('item-' + n); if (i.ok) c.drawImage(i, x, y, 1920 * s, 1080 * s); }
  if (S.moto >= 0) { const i = imagem('moto-' + S.moto); if (i.ok) { const k = s * 1.02; c.drawImage(i, x + 590 * s - 420 * k, y + 1000 * s - 560 * k, 900 * k, 600 * k); } }
  clima(s, x, y, false); for (const p of S.partes) if (p.k === 'flor' || p.k === 'sobe') fogo(p);
  if (S.a > 0) { const a = suave(S.a), m = medidaEla(); if (S.zoom) c.globalAlpha = Math.max(0, 1 - S.zoom.t * 4); if (c.globalAlpha > 0) ela(m, a * c.globalAlpha, mov); c.globalAlpha = 1; }
  clima(s, x, y, true); for (const p of S.partes) if (p.k !== 'flor' && p.k !== 'sobe') solto(p, s, x, y);
  if (S.hud && !S.zoom) { const r = Math.min(52, 30 + W * .025), top = SA(); c.save(); c.translate(W - r - 22, r + 20 + top); contaGiros(c, r, S.dm, cfg.calmo ? 0 : Math.sin(S.t * 31) * .004 * (1 + S.pulo * 6)); c.restore(); }
  if (S.som > .01) { c.fillStyle = `rgba(30,16,34,${S.som})`; c.fillRect(0, 0, W, H); }
}
function ela({ s, x, y }, a, mov) {
  const corpo = comLuz('corpo-' + S.pose), rabo = comLuz('rabo'), cab = comLuz('cara-' + S.cara), t = S.t; if (!corpo || !cab) return; const resp = Math.sin(t * 1.9) * mov, tr = S.treme * mov * Math.sin(t * 60) * 3;
  c.save(); c.translate(x + tr * s + (1 - a) * 40 * s, y + (1 - a) * 26 * s - S.pulo * Math.sin(S.pulo * Math.PI) * 14 * s * mov); c.scale(s, s);
  mancha(c, 20, 860, 420, 260, '#2a1838', .4 * a); c.globalAlpha = a;
  const noPescoco = f => { c.save(); c.translate(8 + S.dx, 214 + S.dy - resp * 1.6); c.rotate(S.rot + Math.sin(t * .8) * .006 * mov); c.translate(-8, -214); f(); c.restore(); };
  if (rabo) { /* tiras inteiras numa folha à parte: sem emenda aparecendo no cabelo */
    const L = rabo.width, A = rabo.height, h = 20, F = cfg.calmo ? .2 : 1, q = S.folhaR || (S.folhaR = folha(L, A)), k = q.getContext('2d'); k.clearRect(0, 0, L, A); for (let Y = 0; Y < A; Y += h) { const u = Y / A, d = Math.max(0, u - .1), dx = (Math.sin(t * 1.5 - u * 5) * 9 + Math.sin(t * 7 - u * 6) * 26 * S.abano) * Math.pow(d, 1.35) * F * 1.6 * E, n = Math.min(h, A - Y); k.drawImage(rabo, 0, Y, L, n, dx, Y, L, n); }
    noPescoco(() => c.drawImage(q, CX.x, CX.y, CX.w, CX.h));
  }
  c.save(); c.translate(0, 960); c.scale(1, 1 + resp * .0022); c.translate(0, -960); c.drawImage(corpo, CX.x, CX.y, CX.w, CX.h); c.restore();
  noPescoco(() => {
    const p = lim(S.tc / .13); if (p < 1) { const v = comLuz('cara-' + S.antes); if (v) c.drawImage(v, CX.x, CX.y, CX.w, CX.h); c.globalAlpha = a * p; } c.drawImage(cab, CX.x, CX.y, CX.w, CX.h);
    const at = comLuz('partes'), i = ATLAS.caras.indexOf(S.cara), Y = i * (ATLAS.oh + 2); if (!at || i < 0) return; const { ow, oh, bw, bh } = ATLAS;
    const q = S.pisca; if (q < 0 && S.cara !== 'hmph' && S.cara !== 'rindo') { const fe = q < -.05 && q > -.12; c.drawImage(at, fe ? ow + 2 : 0, Y, ow, oh, OL[0], OL[1], ow / E, oh / E); }
    const m = S.digita ? (Math.sin(t * 21) + Math.sin(t * 13.7)) * .5 : som.boca(); const f = m > .42 ? 2 : m > .13 ? 1 : 0; if (f) c.drawImage(at, f === 1 ? ow * 2 + 4 : ow * 2 + 6 + bw, Y, bw, bh, BO[0], BO[1], bw / E, bh / E);
  });
  c.globalAlpha = a; emocao(t, mov); c.restore();
}
/* os símbolos de mangá ao lado da cabeça */
function emocao(t, mov) {
  const k = S.cara, u = S.tc, e = lim(u * 5) * (1 + .18 * Math.max(0, 1 - u * 4)); if (u > 3.4 && k !== 'doente') return; const f = u > 3 ? 1 - (u - 3) / .4 : 1; c.save(); c.globalAlpha *= lim(f); c.translate(-176, -120); c.scale(e * 1.15, e * 1.15);
  if (k === 'brava') { c.rotate(Math.sin(t * 9) * .05 * mov); for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * Math.PI / 2 + .3); linha(c, [[9, 30], [10, 12], [28, 9]], 11, '#4a1020', { p: () => 1 }); linha(c, [[9, 29], [10, 12], [27, 9]], 6.5, '#e2473c', { p: () => 1 }); c.restore(); } }
  else if (k === 'vergonha') for (let i = 0; i < 3; i++) { const v = (t * .7 + i / 3) % 1; c.globalAlpha = lim(f) * Math.sin(v * Math.PI) * .9; c.beginPath(); c.fillStyle = '#fff'; c.strokeStyle = '#b87a86'; c.lineWidth = 2.5; const X = -20 + i * 26 + Math.sin(v * 5 + i) * 5, Y = 20 - v * 56; for (const [a, b, r] of [[0, 0, 13], [11, 4, 9], [-11, 5, 9]]) { c.moveTo(X + a + r, Y + b); c.arc(X + a, Y + b, r, 0, TAU); } c.stroke(); c.fill(); }
  else if (k === 'flagrada') { c.rotate(-.2); for (const w of [[17, '#4a1020'], [10, '#ffd24a']]) { linha(c, [[0, -34], [-1, 6]], w[0], w[1], { p: q => 1 - .35 * q }); c.fillStyle = w[1]; c.beginPath(); c.arc(-1, 24, w[0] * .52, 0, TAU); c.fill(); } }
  else if (k === 'carinhosa' || k === 'rindo') { const b = 1 + .09 * Math.sin(t * 5) * mov; c.rotate(-.18); coracao(c, 0, 0, 23 * b, '#e8577a', '#6a1430'); }
  else if (k === 'alegre' || k === 'convencida') for (let i = 0; i < 3; i++) { c.save(); c.translate([0, 26, -14][i], [0, 28, 34][i]); c.rotate(Math.sin(t * 2 + i) * .2); estrela4(c, [20, 11, 9][i] * (1 + .15 * Math.sin(t * 6 + i * 2) * mov), '#ffd86a'); c.restore(); }
  else if (k === 'emburrada' || k === 'cansada') { c.rotate(.3); forma(c, [[0, -30], [15, 4], [0, 20], [-15, 4]], '#9fd4ee'); linha(c, [[0, -30], [15, 4], [0, 20], [-15, 4], [0, -30]], 3, '#3a6a8a'); }
  else if (k === 'doente') { c.globalAlpha = .8; linha(c, Array.from({ length: 24 }, (_, i) => { const a = i * .55 + t * 2 * mov, r = 2 + i * 1.1; return [Math.cos(a) * r, Math.sin(a) * r]; }), 4, '#6f8fae', { cru: true, p: () => 1 }); }
  c.restore();
}
export function coracao(g, x, y, r, cor, borda) { g.save(); g.translate(x, y); g.scale(r / 20, r / 20); g.beginPath(); g.moveTo(0, 18); g.bezierCurveTo(-30, -4, -17, -24, 0, -9); g.bezierCurveTo(17, -24, 30, -4, 0, 18); g.fillStyle = cor; if (borda) { g.lineWidth = 4; g.lineJoin = 'round'; g.strokeStyle = borda; g.stroke(); } g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(-8, -8, 4.4, 2.8, -.6, 0, TAU); g.fill(); g.restore(); }
export function estrela4(g, r, cor) { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? r * .3 : r; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fillStyle = cor; g.fill(); }
function solto(p, s, x, y) {
  if (p.t < 0) return; const u = p.t / p.d; c.save(); c.globalAlpha = Math.sin(Math.PI * lim(u * 1.05)); if (p.k === 'brilho') { c.translate(x + p.bx * s, y + (p.by - u * 30) * s); c.rotate(u * 2); estrela4(c, 15, '#fff0b8'); }
  else { const k = Math.min(W, H) / 700; c.translate(p.x * W + Math.sin(p.w + u * 5) * 14, p.y * H - u * H * .16); if (p.k === 'd') coracao(c, 0, 0, 15 * p.s * k + 3, '#f0688c', '#7a1a3a'); else { c.rotate(Math.sin(u * 6 + p.w) * .3); estrela4(c, (15 * k + 3) * p.s, '#9fe0d8'); } } c.restore();
}
function fogo(p) {
  const R = Math.min(W, H * 1.4); c.save(); c.globalCompositeOperation = 'lighter'; if (p.k === 'sobe') { const u = p.t / p.d, X = p.x * W, Y = mix(H * .7, p.y * H, 1 - (1 - u) ** 2); for (let i = 0; i < 7; i++) { c.globalAlpha = (1 - i / 7) * .7; c.fillStyle = `hsl(${p.h} 90% 75%)`; c.beginPath(); c.arc(X + Math.sin(i + p.t * 20) * 1.5, Y + i * 9, 2.6 - i * .28, 0, TAU); c.fill(); } }
  else { const u = p.t / p.d, r = p.r * R * (1 - Math.pow(1 - lim(u * 1.4), 3)), q = u * u * R * .05; if (u < .12 && !cfg.calmo) { c.globalAlpha = .28 * (1 - u / .12); c.fillStyle = `hsl(${p.h} 90% 70%)`; c.fillRect(0, 0, W, H * .7); } for (const [m, h, n] of [[1, p.h, p.n], [.62, p.h2, 26], [.3, 48, 14]]) for (let i = 0; i < n; i++) { const a = i / n * TAU + p.f + m, v = .93 + .07 * Math.sin(i * 7.3), X = p.x * W + Math.cos(a) * r * m * v, Y = p.y * H + Math.sin(a) * r * m * v + q; c.globalAlpha = Math.pow(1 - u, 1.3) * (u > .55 ? .5 + .5 * Math.sin(i * 9 + p.t * 40) : 1); c.fillStyle = `hsl(${h} 95% ${74 - u * 18}%)`; c.beginPath(); c.arc(X, Y, 2.5 - u, 0, TAU); c.fill(); if (u < .6) { c.strokeStyle = c.fillStyle; c.globalAlpha *= .35; c.lineWidth = 1.3; c.beginPath(); c.moveTo(X, Y); c.lineTo(X - Math.cos(a) * r * m * .16, Y - Math.sin(a) * r * m * .16); c.stroke(); } } } c.restore();
}
const gotas = Array.from({ length: 150 }, (_, i) => [Math.random(), Math.random(), .6 + Math.random() * .7]), po = Array.from({ length: 26 }, () => [Math.random(), Math.random(), Math.random()]);
function clima(s, x, y, frente) {
  const t = S.t, n = S.lugar, m = cfg.calmo ? .3 : 1; c.save();
  if (n === 'rua-chuva') { c.strokeStyle = frente ? 'rgba(210,228,255,.42)' : 'rgba(170,195,240,.32)'; c.lineWidth = frente ? 1.7 : 1.1; c.beginPath(); for (let i = frente ? 0 : 75; i < (frente ? 75 : 150); i++) { const g = gotas[i], v = (g[1] + t * g[2] * 1.7 * m) % 1, l = (frente ? 34 : 20) * g[2], X = (g[0] * 1.2 - v * .12) * W, Y = v * (H + 60) - 30; c.moveTo(X, Y); c.lineTo(X - l * .16, Y + l); } c.stroke(); }
  else if (!frente) { if (n === 'festival' || n === 'fliperama') { c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 12; i++) { const g = po[i]; c.globalAlpha = .05 + .05 * Math.sin(t * 1.3 * m + i * 2); c.fillStyle = ['#ffb060', '#ff7aa0', '#7ad0ff'][i % 3]; c.beginPath(); c.arc(g[0] * W, g[1] * H * .7, (18 + g[2] * 40) * Math.min(1, W / 700), 0, TAU); c.fill(); } }
    else if (n === 'mirante') { c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const g = po[i]; c.globalAlpha = Math.max(0, Math.sin(t * 2 * m + i * 3)) * .7; c.fillStyle = '#fff2c0'; c.fillRect(x + (1000 + (g[0] - .5) * 760) * s, y + (650 + g[1] * 150) * s, 26 * g[2] * s + 3, 2); } }
    else if (n !== 'sala-chuva' && n !== 'rua-tarde') for (let i = 0; i < 26; i++) { const g = po[i], X = (g[0] + Math.sin(t * .12 * m + i) * .04) * W, Y = ((g[1] - t * .012 * m * (g[2] + .4)) % 1 + 1) % 1 * H; c.globalAlpha = .10 + .14 * Math.sin(t * .6 + i * 1.7); if (c.globalAlpha <= 0) continue; c.fillStyle = '#ffeec4'; c.beginPath(); c.arc(X, Y, 1.2 + g[2] * 2, 0, TAU); c.fill(); } }
  c.restore();
}
/* o rosto dela num quadrinho, para os minijogos */
export function retrato(g, x, y, w, cara, fala) { const i = imagem('cara-' + cara), r = imagem('rabo'), b = imagem('corpo-cruzada-jaqueta'); if (!i.ok) return; const k = w / 420; g.save(); g.beginPath(); g.arc(x + w / 2, y + w / 2, w / 2, 0, TAU); g.fillStyle = '#f0b45a'; g.fill(); g.clip(); g.translate(x + w / 2 - 14 * k, y + w * .5 - 20 * k); g.scale(k, k); for (const q of [r, b, i]) if (q.ok) g.drawImage(q, CX.x, CX.y, CX.w, CX.h); if (fala) { const a = imagem('partes'), n = ATLAS.caras.indexOf(cara); if (a.ok && Math.sin(S.t * 22) > 0) g.drawImage(a, ATLAS.ow * 2 + 4, n * (ATLAS.oh + 2), ATLAS.bw, ATLAS.bh, BO[0], BO[1], ATLAS.bw / E, ATLAS.bh / E); } g.restore(); g.lineWidth = 4; g.strokeStyle = '#f7ecd9'; g.beginPath(); g.arc(x + w / 2, y + w / 2, w / 2, 0, TAU); g.stroke(); }
/* o conta-giros TSUN -> DERE */
let mostrador = null;
export function contaGiros(g, r, v, treme = 0) {
  const T = r * 2 + 26, A = a => Math.PI * (.78 + a * 1.44); if (!mostrador || mostrador.r !== r) { mostrador = folha(T * 2, T * 2, m => { m.scale(2, 2); m.translate(T / 2, T / 2); for (const [q, k] of [[r + 8, '#c9ccd2'], [r + 3, '#6d7280'], [r, '#1d1a26']]) { m.fillStyle = k; m.beginPath(); m.arc(0, 0, q, 0, TAU); m.fill(); } for (let i = 0; i < 40; i++) { m.lineWidth = r * .13; m.strokeStyle = `hsl(${4 - i / 40 * 22} ${78 + i * .1}% ${46 + i / 40 * 30}%)`; m.beginPath(); m.arc(0, 0, r * .82, A(i / 40), A((i + .86) / 40)); m.stroke(); } for (let i = 0; i <= 8; i++) { const a = A(i / 8); linha(m, [[Math.cos(a) * r * .7, Math.sin(a) * r * .7], [Math.cos(a) * r * .58, Math.sin(a) * r * .58]], r * .035, '#f4ead8', { p: () => 1 }); } m.textAlign = 'center'; m.font = `900 ${r * .19}px ${FT}`; m.fillStyle = '#ff7464'; m.fillText('TSUN', -r * .34, r * .68); m.fillStyle = '#ffb3c1'; m.fillText('DERE', r * .34, r * .68); }); mostrador.r = r; }
  g.drawImage(mostrador, -T / 2, -T / 2, T, T); const a = A(lim(v + treme)); linha(g, [[-Math.cos(a) * r * .16, -Math.sin(a) * r * .16], [Math.cos(a) * r * .74, Math.sin(a) * r * .74]], r * .09, '#fff6e8', { p: t => 1 - .7 * t }); g.fillStyle = '#c8323a'; g.beginPath(); g.arc(0, 0, r * .12, 0, TAU); g.fill();
}
