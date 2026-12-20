/* =========================================================================
   TUDO PODE · mundo: cidade aleatória, gente, carros, polícia, missões e desenho
   ========================================================================= */
'use strict';
(function () {
const { clamp, lerp, dist, esc, dinheiroTxt } = TP.util;
const { ri, pick, R } = TP.sorte;
const T = 64, P = 8, NB = 7, N = NB * P + 2; // 58 x 58 blocos de 64 px
const MUNDO = N * T;
const RUA = 1, CALC = 2, SOL = 3, AGUA = 4, PRACA = 5, GRAMA = 0, JARDIM = 6;
TP.T = T; TP.MUNDO = MUNDO;
let tiles = new Uint8Array(N * N);
const tileEm = (tx, ty) => (tx < 0 || ty < 0 || tx >= N || ty >= N) ? SOL : tiles[ty * N + tx];
const tileXY = (x, y) => tileEm(Math.floor(x / T), Math.floor(y / T));
const ehRua = (tx, ty) => ((tx % P) < 2 && tx >= 0 && tx < N) || ((ty % P) < 2 && ty >= 0 && ty < N);
TP.tileXY = tileXY;
const W = TP.W = { predios: [], arvores: [], postes: [], bancos: [], npcs: [], carros: [], policiais: [], parts: [], coletaveis: [], fogos: [], lugares: {}, praca: null, lago: null, casa: null, fontes: [] };

/* ---------------- gerar a cidade ---------------- */
const CORES_PREDIO = [['#e9d8c4', '#8c5a3c'], ['#c9dcef', '#4a5f7a'], ['#f1c6c6', '#8a4b55'], ['#d6efc9', '#4d7246'], ['#f5e6a8', '#8b6b2a'], ['#d9cdf0', '#5b4a85'], ['#f0d0b0', '#7a4c2c']];
const NOMES = ['Ana', 'Beto', 'Caio', 'Duda', 'Edu', 'Fafá', 'Gui', 'Helô', 'Ivo', 'Jéssica', 'Kauã', 'Lia', 'Malu', 'Nando', 'Otto', 'Pri', 'Quim', 'Rafa', 'Sabrina', 'Téo', 'Uiara', 'Vini', 'Wesley', 'Xande', 'Yasmin', 'Zeca', 'Dona Cida', 'Seu Jorge', 'Tio Rubens', 'Vó Nena'];
const ROUPAS = ['#ef4444', '#3b82f6', '#22c55e', '#eab308', '#a855f7', '#f97316', '#14b8a6', '#ec4899', '#64748b', '#f5f5f5', '#1f2937', '#84cc16'];
const PELES = ['#f2c29b', '#e0a77a', '#c68642', '#8d5524', '#ffdbac', '#a0673b'];
const CALCAS = ['#2c3e66', '#1f2937', '#4b5563', '#7c5a3a', '#0f766e', '#3f3f46', '#1e40af', '#a3a3a3'];
const ESTILOS = ['curto', 'curto', 'longo', 'rabo', 'coque', 'cacheado', 'careca', 'moicano'];
const CABELOS = ['#2b1a10', '#5b3a1e', '#111', '#d4a544', '#8a3b12', '#888', '#e7e7e7', '#3a1f5c'];

TP.gerarCidade = function (seed, lugaresDefs) {
  TP.rand = TP.sorte.mulberry32(seed);
  tiles = new Uint8Array(N * N);
  for (const k of Object.keys(W)) if (Array.isArray(W[k])) W[k].length = 0;
  W.lugares = {};
  for (let ty = 0; ty < N; ty++) for (let tx = 0; tx < N; tx++) {
    let t = GRAMA;
    if (ehRua(tx, ty)) t = RUA; else { const lx = (tx % P) - 2, ly = (ty % P) - 2; if (lx === 0 || ly === 0 || lx === 5 || ly === 5) t = CALC; else t = JARDIM; }
    tiles[ty * N + tx] = t;
  }
  // blocos: praça no meio, lago, parques, casa, lugares e o resto residencial
  const blocos = []; for (let by = 0; by < NB; by++) for (let bx = 0; bx < NB; bx++) blocos.push([bx, by]);
  const meio = blocos.findIndex(b => b[0] === 3 && b[1] === 3);
  const resto = blocos.filter((_, i) => i !== meio); TP.sorte.embaralhar(resto);
  const tipos = [];
  tipos.push(['praca', blocos[meio]]);
  tipos.push(['lago', resto.pop()]);
  tipos.push(['parque', resto.pop()]); tipos.push(['parque', resto.pop()]);
  tipos.push(['casa', resto.pop()]);
  for (const L of lugaresDefs) { if (!resto.length) break; tipos.push(['lugar', resto.pop(), L]); }
  while (resto.length) tipos.push([R() < .55 ? 'casas' : 'apto', resto.pop()]);
  for (const [tipo, [bx, by], L] of tipos) montarBloco(tipo, bx, by, L);
  // postes nas esquinas e árvores na calçada
  for (let by = 0; by <= NB; by++) for (let bx = 0; bx <= NB; bx++) {
    const cx = bx * P * T + T, cy = by * P * T + T;
    for (const [ox, oy] of [[-1.3, -1.3], [1.3, 1.3]]) { const x = cx + ox * T, y = cy + oy * T; if (x > 0 && y > 0 && x < MUNDO && y < MUNDO && tileXY(x, y) === CALC) W.postes.push({ x, y }); }
  }
  // gente e carros
  for (let i = 0; i < 46; i++) novoNPC();
  for (let i = 0; i < 16; i++) novoCarroIA();
  for (let i = 0; i < 9; i++) carroEstacionado();
  TP.rand = Math.random;
};

function montarBloco(tipo, bx, by, L) {
  const x0 = bx * P + 2, y0 = by * P + 2; // canto do bloco (calçada)
  const ix = x0 + 1, iy = y0 + 1; // interior 4x4
  const setT = (tx, ty, v) => { tiles[ty * N + tx] = v; };
  const px = tx => tx * T;
  if (tipo === 'praca') {
    for (let y = iy; y < iy + 4; y++) for (let x = ix; x < ix + 4; x++) setT(x, y, PRACA);
    W.praca = { x: px(ix), y: px(iy), w: 4 * T, h: 4 * T, telao: { x: px(ix) + 2 * T, y: px(iy) + 26 } };
    W.fontes.push({ x: px(ix) + 2 * T, y: px(iy) + 2.6 * T });
    for (const [a, b] of [[.5, .5], [3.5, .5], [.5, 3.5], [3.5, 3.5]]) W.arvores.push({ x: px(ix) + a * T, y: px(iy) + b * T, r: 22, tipo: 1 });
    W.bancos.push({ x: px(ix) + .9 * T, y: px(iy) + 2.2 * T }, { x: px(ix) + 3.1 * T, y: px(iy) + 2.2 * T });
    return;
  }
  if (tipo === 'lago') {
    for (let y = iy; y < iy + 4; y++) for (let x = ix; x < ix + 4; x++) setT(x, y, AGUA);
    W.lago = { x: px(ix), y: px(iy), w: 4 * T, h: 4 * T, cx: px(ix) + 2 * T, cy: px(iy) + 2 * T };
    W.arvores.push({ x: px(x0) + 20, y: px(y0) + 20, r: 20, tipo: 0 });
    return;
  }
  if (tipo === 'parque') {
    for (let y = iy; y < iy + 4; y++) for (let x = ix; x < ix + 4; x++) setT(x, y, GRAMA);
    for (let i = 0; i < 7; i++) W.arvores.push({ x: px(ix) + 20 + R() * (4 * T - 40), y: px(iy) + 20 + R() * (4 * T - 40), r: 18 + R() * 10, tipo: R() < .3 ? 2 : 0 });
    W.bancos.push({ x: px(ix) + 2 * T, y: px(iy) + 2 * T });
    if (R() < .5) W.fontes.push({ x: px(ix) + 2 * T, y: px(iy) + 3.3 * T });
    return;
  }
  const cores = pick(CORES_PREDIO);
  const add = (tx, ty, tw, th, extra) => {
    for (let y = ty; y < ty + th; y++) for (let x = tx; x < tx + tw; x++) setT(x, y, SOL);
    const b = Object.assign({ tx, ty, tw, th, x: px(tx), y: px(ty), w: tw * T, h: th * T, cor: cores[0], telhado: cores[1], altura: 70, fogo: 0, sem: Math.floor(R() * 1e6) }, extra);
    b.porta = { x: b.x + b.w / 2, y: b.y + b.h + 30 };
    W.predios.push(b); return b;
  };
  if (tipo === 'lugar' || tipo === 'casa') {
    const def = tipo === 'casa' ? { id: 'casa', nome: 'Sua casa', emoji: '🏠', cor: '#f6d6a8', telhado: '#b4532a', altura: 62 } : L;
    const b = add(ix, iy, 4, 3, { tipo: 'lugar', lugar: def, cor: def.cor || cores[0], telhado: def.telhado || cores[1], altura: def.altura || 92 });
    for (let x = ix; x < ix + 4; x++) setT(x, iy + 3, PRACA);
    W.lugares[def.id] = b; if (def.id === 'casa') W.casa = b;
    if (R() < .7) W.arvores.push({ x: b.x + 18, y: b.y + b.h + 34, r: 14, tipo: 0 });
    return;
  }
  if (tipo === 'casas') {
    for (let k = 0; k < 2; k++) {
      const c = pick(CORES_PREDIO);
      add(ix + k * 2, iy, 2, 3, { tipo: 'casa', cor: c[0], telhado: c[1], altura: 46 + ri(0, 16) });
      setT(ix + k * 2, iy + 3, JARDIM); setT(ix + k * 2 + 1, iy + 3, JARDIM);
    }
    return;
  }
  add(ix, iy, 4, 3, { tipo: 'apto', altura: 110 + ri(0, 70) });
  for (let x = ix; x < ix + 4; x++) setT(x, iy + 3, JARDIM);
}

/* ---------------- gente ---------------- */
const andavel = t => t === CALC || t === PRACA || t === GRAMA || t === JARDIM;
function tileAleatorio(filtro) { for (let i = 0; i < 400; i++) { const tx = ri(1, N - 2), ty = ri(1, N - 2); if (filtro(tileEm(tx, ty))) return [tx, ty]; } return [3, 3]; }
TP.pontoCalcada = (perto) => {
  for (let i = 0; i < 300; i++) {
    let tx, ty;
    if (perto) { tx = Math.floor((perto.x + (R() * 2 - 1) * perto.r) / T); ty = Math.floor((perto.y + (R() * 2 - 1) * perto.r) / T); }
    else[tx, ty] = tileAleatorio(t => t === CALC);
    if (tileEm(tx, ty) === CALC && (!perto || !perto.min || dist(tx * T + 32, ty * T + 32, perto.x, perto.y) > perto.min)) return { x: tx * T + 32, y: ty * T + 32 };
  }
  return { x: 3 * T, y: 3 * T };
};
function novoNPC(onde) {
  const [tx, ty] = onde ? [Math.floor(onde.x / T), Math.floor(onde.y / T)] : tileAleatorio(t => t === CALC);
  const n = { x: tx * T + 32, y: ty * T + 32, tx, ty, alvo: null, dir: 0, vel: .9 + R() * .6, roupa: pick(ROUPAS), pele: pick(PELES), cabelo: pick(CABELOS), nome: pick(NOMES), estado: 'anda', t: 0, anda: R() * 9, chapeu: R() < .16 ? pick(['bone', 'cartola', 'gorro']) : '', calca: pick(CALCAS), estilo: pick(ESTILOS), sapato: pick(['#1c1c22', '#6b3f1d', '#f5f5f5', '#b91c1c']), oculos: R() < .12 };
  W.npcs.push(n); return n;
}
TP.novoNPC = novoNPC;
function passoNPC(n) {
  const opts = []; const d4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (const [dx, dy] of d4) { const t = tileEm(n.tx + dx, n.ty + dy); if (andavel(t)) opts.push([dx, dy]); }
  // atravessa a rua de vez em quando (faixa)
  if (R() < .06) for (const [dx, dy] of d4) { if (tileEm(n.tx + dx, n.ty + dy) === RUA && tileEm(n.tx + dx * 3, n.ty + dy * 3) === CALC && tileEm(n.tx + dx * 2, n.ty + dy * 2) === RUA) { n.atravessa = [dx, dy, 3]; break; } }
  if (n.atravessa) { const [dx, dy] = n.atravessa; n.tx += dx; n.ty += dy; n.atravessa[2]--; if (n.atravessa[2] <= 0) n.atravessa = null; return; }
  if (!opts.length) return;
  let esc = opts.filter(([dx, dy]) => !(n.ultimo && dx === -n.ultimo[0] && dy === -n.ultimo[1]));
  if (!esc.length) esc = opts;
  const frente = n.ultimo && esc.find(o => o[0] === n.ultimo[0] && o[1] === n.ultimo[1]);
  const o = frente && R() < .7 ? frente : pick(esc);
  n.tx += o[0]; n.ty += o[1]; n.ultimo = o;
}

/* ---------------- carros ---------------- */
TP.TIPOS_CARRO = {
  popular: { nome: 'Popular', vmax: 6.2, ac: .14, w: 44, h: 24, cor: null },
  sedan: { nome: 'Sedã', vmax: 6.8, ac: .15, w: 48, h: 25, cor: null },
  esportivo: { nome: 'Esportivo Raio', vmax: 9.5, ac: .26, w: 48, h: 23, cor: '#ff2d55' },
  monster: { nome: 'Monster Truck', vmax: 7.2, ac: .2, w: 58, h: 36, cor: '#16a34a', monstro: true },
  van: { nome: 'Van de entrega', vmax: 5.8, ac: .12, w: 56, h: 28, cor: '#f8fafc' },
  viatura: { nome: 'Viatura', vmax: 8.6, ac: .22, w: 50, h: 25, cor: '#111827', policia: true },
  bombeiro: { nome: 'Caminhão de bombeiro', vmax: 6.5, ac: .14, w: 66, h: 30, cor: '#dc2626' },
  kart: { nome: 'Kart', vmax: 8.2, ac: .3, w: 34, h: 22, cor: '#facc15' },
  limusine: { nome: 'Limusine', vmax: 7, ac: .13, w: 78, h: 26, cor: '#0f0f14' },
  tanque: { nome: 'Tanque de confete', vmax: 4.5, ac: .1, w: 62, h: 40, cor: '#4d7c0f', tanque: true },
  disco: { nome: 'Disco voador', vmax: 10.5, ac: .3, w: 56, h: 56, cor: '#9ca3af', voa: true },
  dourado: { nome: 'Supercarro dourado', vmax: 11, ac: .32, w: 50, h: 24, cor: '#fbbf24' }
};
const nos = []; // cruzamentos: centro de cada cruzamento
const noPos = (c, r) => ({ x: c * P * T + T, y: r * P * T + T });
function novoCarroIA(tipo, policia) {
  const c = ri(0, NB), r = ri(0, NB), horiz = R() < .5;
  let dc = horiz ? (R() < .5 ? 1 : -1) : 0, dr = horiz ? 0 : (R() < .5 ? 1 : -1);
  if (c + dc < 0 || c + dc > NB) dc = -dc; if (r + dr < 0 || r + dr > NB) dr = -dr;
  const t = tipo || pick(['popular', 'popular', 'sedan', 'sedan', 'van', 'esportivo', 'limusine']);
  const car = { tipo: t, cor: TP.TIPOS_CARRO[t].cor || pick(ROUPAS), x: 0, y: 0, ang: 0, vel: 0, ia: { c, r, dc, dr, s: R(), curva: null }, policia: !!policia, parado: 0 };
  posIA(car); W.carros.push(car); return car;
}
TP.novoCarroIA = novoCarroIA;
function ladoDir(dx, dy) { return [-dy, dx]; }
function posIA(car) {
  const a = car.ia; const A = noPos(a.c, a.r); const B = noPos(a.c + a.dc, a.r + a.dr);
  const [rx, ry] = ladoDir(a.dc, a.dr);
  const L = P * T - 2 * 64; const ini = 64;
  if (a.curva) { const k = a.curva, t = a.s; const u = 1 - t; car.x = u * u * k.p0.x + 2 * u * t * k.c.x + t * t * k.p1.x; car.y = u * u * k.p0.y + 2 * u * t * k.c.y + t * t * k.p1.y; car.ang = Math.atan2(2 * u * (k.c.y - k.p0.y) + 2 * t * (k.p1.y - k.c.y), 2 * u * (k.c.x - k.p0.x) + 2 * t * (k.p1.x - k.c.x)); return; }
  const d = ini + a.s * L;
  car.x = A.x + a.dc * d + rx * 32; car.y = A.y + a.dr * d + ry * 32; car.ang = Math.atan2(a.dr, a.dc);
}
function avancaIA(car, passo) {
  const a = car.ia;
  if (a.curva) { a.s += passo / a.curva.len; if (a.s >= 1) { a.curva = null; a.s = 0; } posIA(car); return; }
  const L = P * T - 128; a.s += passo / L;
  if (a.s >= 1) {
    // chegou no cruzamento: escolhe próxima rua
    const c = a.c + a.dc, r = a.r + a.dr; const opc = [];
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (dc === -a.dc && dr === -a.dr) continue; if (c + dc < 0 || c + dc > NB || r + dr < 0 || r + dr > NB) continue; opc.push([dc, dr]); }
    if (!opc.length) opc.push([-a.dc, -a.dr]);
    const reto = opc.find(o => o[0] === a.dc && o[1] === a.dr);
    const [ndc, ndr] = reto && R() < .5 ? reto : pick(opc);
    const N0 = noPos(c, r); const [r1x, r1y] = ladoDir(a.dc, a.dr), [r2x, r2y] = ladoDir(ndc, ndr);
    const p0 = { x: N0.x - a.dc * 64 + r1x * 32, y: N0.y - a.dr * 64 + r1y * 32 }, p1 = { x: N0.x + ndc * 64 + r2x * 32, y: N0.y + ndr * 64 + r2y * 32 };
    let cc; if (ndc === a.dc && ndr === a.dr) cc = { x: (p0.x + p1.x) / 2, y: (p0.y + p1.y) / 2 }; else if (ndc === -a.dc && ndr === -a.dr) cc = { x: N0.x + a.dc * 40, y: N0.y + a.dr * 40 }; else cc = { x: N0.x + r1x * 32 + r2x * 32, y: N0.y + r1y * 32 + r2y * 32 };
    a.c = c; a.r = r; a.dc = ndc; a.dr = ndr; a.s = 0; a.curva = { p0, p1, c: cc, len: Math.max(40, dist(p0.x, p0.y, cc.x, cc.y) + dist(cc.x, cc.y, p1.x, p1.y)) };
  }
  posIA(car);
}
function carroEstacionado(tipo, perto) {
  // na beira da rua, encostado na calçada
  for (let i = 0; i < 200; i++) {
    const p = perto ? TP.pontoCalcada({ x: perto.x, y: perto.y, r: 180 }) : TP.pontoCalcada();
    const tx = Math.floor(p.x / T), ty = Math.floor(p.y / T);
    for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      if (tileEm(tx + dx, ty + dy) === RUA && tileEm(tx + dx * 2, ty + dy * 2) === RUA) {
        const t = tipo || pick(['popular', 'sedan', 'van', 'esportivo', 'popular']);
        const car = { tipo: t, cor: TP.TIPOS_CARRO[t].cor || pick(ROUPAS), x: (tx + dx) * T + 32 - dx * 12, y: (ty + dy) * T + 32 - dy * 12, ang: dx ? Math.PI / 2 : 0, vel: 0, ia: null, estacionado: true, parado: 0 };
        W.carros.push(car); return car;
      }
    }
  }
  return null;
}
TP.carroEstacionado = carroEstacionado;

/* ---------------- jogador ---------------- */
const J = TP.jogador = { x: 0, y: 0, vx: 0, vy: 0, ang: Math.PI / 2, anda: 0, carro: null, escala: 1, pulo: 0, invencivel: 0 };
TP.forma = () => (TP.E && TP.E.pocao && TP.E.pocao.ate > TP.E.vivido) ? TP.E.pocao.tipo : '';
TP.posicionarNaPraca = () => { const p = W.praca; J.x = p.x + p.w / 2; J.y = p.y + p.h - 40; J.carro = null; };

function solidoEm(x, y, r) {
  for (const [ox, oy] of [[-r, -r], [r, -r], [-r, r], [r, r]]) { const t = tileXY(x + ox, y + oy); if (t === SOL || t === AGUA) return true; }
  return false;
}
TP.solidoEm = solidoEm;
function moverComColisao(o, dx, dy, r) {
  if (!solidoEm(o.x + dx, o.y, r)) o.x += dx; else dx = 0;
  if (!solidoEm(o.x, o.y + dy, r)) o.y += dy; else dy = 0;
  o.x = clamp(o.x, r, MUNDO - r); o.y = clamp(o.y, r, MUNDO - r);
  return dx || dy;
}

/* ---------------- câmera e tela ---------------- */
const cv = $('c'); let g = cv.getContext('2d');
const cam = TP.cam = { x: 0, y: 0, z: 1, zAlvo: 1, treme: 0 };
let VW = 0, VH = 0, DPR = 1;
function redimensionar() { DPR = Math.min(2, window.devicePixelRatio || 1); VW = innerWidth; VH = innerHeight; cv.width = VW * DPR | 0; cv.height = VH * DPR | 0; luz.width = cv.width >> 1; luz.height = cv.height >> 1; }
const luz = document.createElement('canvas'), gl = luz.getContext('2d'); TP._luz = luz;
addEventListener('resize', redimensionar); redimensionar();
const zoomBase = () => clamp(Math.min(VW, VH) / 560, .66, 1.05);
TP.telaParaMundo = (sx, sy) => ({ x: cam.x + (sx - VW / 2) / cam.z, y: cam.y + (sy - VH / 2) / cam.z });

/* ---------------- missões no mundo (entrega, perseguição, fogo, corrida, coleta) ---------------- */
TP.missao = null;
TP.iniciarMissao = function (m) {
  if (TP.missao && TP.missao.cancelar) TP.missao.cancelar(true);
  m.t = 0; TP.missao = m; TP.msg('🎯 ' + m.objetivo, 'missao'); TP.hud();
  if (m.alvo) TP.gps = { x: m.alvo.x, y: m.alvo.y, nome: m.nomeAlvo || 'Objetivo' };
};
TP.fimMissao = function (ok, texto) {
  const m = TP.missao; if (!m) return; TP.missao = null; TP.gps = null;
  if (m.limpar) m.limpar();
  if (ok) { TP.som.vitoria(); if (m.premio) m.premio(); } else { TP.som.derrota(); TP.msg('❌ ' + (texto || 'Missão falhou'), 'ruim'); if (m.falhou) m.falhou(); }
  TP.hud(); TP.salvar();
};

/* ---------------- polícia ---------------- */
function atualizarPolicia(dt) {
  const E = TP.E, nivel = E.procurado;
  if (nivel >= 5) E.contadores.max5 = 1;
  const invis = TP.forma() === 'invisivel';
  const quer = nivel ? nivel + 1 : 0, querCarros = nivel >= 2 ? Math.ceil(nivel / 2) + (nivel >= 4 ? 1 : 0) : 0;
  const viaturas = W.carros.filter(c => c.perseguidor);
  if (W.policiais.length < quer && R() < .03) { const p = TP.pontoCalcada({ x: J.x, y: J.y, r: 900, min: 520 }); W.policiais.push({ x: p.x, y: p.y, anda: 0, t: 0, ang: 0 }); }
  if (viaturas.length < querCarros && R() < .02) { const p = TP.pontoCalcada({ x: J.x, y: J.y, r: 1000, min: 600 }); W.carros.push({ tipo: 'viatura', cor: '#111827', x: p.x, y: p.y, ang: 0, vel: 0, ia: null, policia: true, perseguidor: true, parado: 0, sirene: 0 }); }
  let perto = Infinity, pegando = false;
  const vel = TP.missao && TP.missao.fuga ? 0 : 1;
  for (let i = W.policiais.length - 1; i >= 0; i--) {
    const p = W.policiais[i]; const d = dist(p.x, p.y, J.x, J.y); p.t += dt;
    if (!nivel) { if (d > 900) { W.policiais.splice(i, 1); continue; } p.anda += .1; const a = Math.atan2(p.y - J.y, p.x - J.x); moverComColisao(p, Math.cos(a) * 1.5, Math.sin(a) * 1.5, 10); continue; }
    if (invis) { p.anda += .05; continue; }
    perto = Math.min(perto, d);
    const a = Math.atan2(J.y - p.y, J.x - p.x); p.ang = a; const v = (2.5 + nivel * .22) * vel;
    if (!moverComColisao(p, Math.cos(a) * v, Math.sin(a) * v, 10)) { moverComColisao(p, Math.cos(a + 1.3) * v, Math.sin(a + 1.3) * v, 10); }
    p.anda += .25;
    if (d < 28 && (!J.carro || Math.abs(J.carro.vel) < 1.6)) pegando = true;
  }
  for (let i = W.carros.length - 1; i >= 0; i--) {
    const c = W.carros[i]; if (!c.perseguidor) continue;
    const d = dist(c.x, c.y, J.x, J.y);
    if (!nivel) { if (d > 1000) { W.carros.splice(i, 1); } else { c.vel *= .96; moverCarro(c, dt); } continue; }
    if (invis) { c.vel *= .95; moverCarro(c, dt); continue; }
    perto = Math.min(perto, d); c.sirene += dt;
    const alvo = Math.atan2(J.y - c.y, J.x - c.x); let da = alvo - c.ang; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2;
    c.ang += clamp(da, -.07, .07) * Math.min(1, Math.abs(c.vel) / 2 + .3);
    const vmax = (6 + nivel * .6) * vel; c.vel = clamp(c.vel + .2, -3, d < 120 ? Math.min(vmax, 3 + d / 40) : vmax);
    if (c.travado > 40) { c.vel = -3; c.ang += .5; c.travado = 0; }
    moverCarro(c, dt);
    if (d < 46 && (!J.carro || Math.abs(J.carro.vel) < 1.6)) pegando = true;
  }
  if (nivel) {
    if (pegando) { TP.pegando = (TP.pegando || 0) + dt; if (TP.pegando > 1.4) { TP.pegando = 0; TP.prender(); return; } }
    else TP.pegando = Math.max(0, (TP.pegando || 0) - dt);
    if (perto > 650 || invis) { TP.semVer = (TP.semVer || 0) + dt; if (TP.semVer > 11) { TP.semVer = 0; E.procurado--; TP.msg(E.procurado ? '👀 Perderam você de vista: ' + '★'.repeat(E.procurado) : '😮‍💨 Você despistou a polícia!', 'bom'); TP.hud(); if (!E.procurado && TP.live) TP.live.evento('fugiu'); } }
    else TP.semVer = 0;
    if (R() < dt * .6 && perto < 700) TP.som.sirene();
  }
}

/* ---------------- física dos carros ---------------- */
function moverCarro(c, dt) {
  const tp = TP.TIPOS_CARRO[c.tipo];
  const nx = c.x + Math.cos(c.ang) * c.vel, ny = c.y + Math.sin(c.ang) * c.vel;
  const r = Math.min(tp.w, tp.h) * .42;
  if (tp.voa) { c.x = clamp(nx, 20, MUNDO - 20); c.y = clamp(ny, 20, MUNDO - 20); c.vel *= .985; return; }
  if (solidoEm(nx, ny, r) || solidoEm(nx + Math.cos(c.ang) * tp.w * .35, ny + Math.sin(c.ang) * tp.w * .35, r * .6)) {
    if (Math.abs(c.vel) > 3.5 && c === J.carro) { TP.som.batida(); cam.treme = 6; particulas(nx, ny, '#ffd479', 8); }
    c.vel *= -.35; c.travado = (c.travado || 0) + 1;
    if (!solidoEm(nx, c.y, r)) c.x = nx; else if (!solidoEm(c.x, ny, r)) c.y = ny;
  } else { c.x = nx; c.y = ny; c.travado = 0; }
  c.vel *= .985;
}
function dirigir(dt) {
  const c = J.carro, tp = TP.TIPOS_CARRO[c.tipo], e = TP.eixo();
  const turbo = (TP.E.trap.velocidade ? 1.6 : 1) * (TP.leiAtiva('brinquedo') && c !== J.carro ? .6 : 1);
  if (TP.joy.ativo && (e.x || e.y)) {
    const alvo = Math.atan2(e.y, e.x); let da = alvo - c.ang; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2;
    const re = Math.abs(da) > 2.4 && c.vel < 1;
    if (re) c.vel = Math.max(c.vel - tp.ac, -tp.vmax * .4);
    else { c.ang += clamp(da, -.075, .075) * clamp(Math.abs(c.vel) / 2.5, .25, 1); c.vel = Math.min(c.vel + tp.ac * Math.hypot(e.x, e.y) * (1 - Math.min(1, Math.abs(da) / 2.2) * .7), tp.vmax * turbo); }
  } else {
    const t = TP.teclas, fr = t.has('w') || t.has('arrowup'), tr = t.has('s') || t.has('arrowdown'), es = t.has('a') || t.has('arrowleft'), di = t.has('d') || t.has('arrowright');
    if (fr) c.vel = Math.min(c.vel + tp.ac, tp.vmax * turbo); else if (tr) c.vel = Math.max(c.vel - tp.ac * 1.3, -tp.vmax * .45); else c.vel *= .975;
    const giro = .055 * clamp(Math.abs(c.vel) / 2.5, 0, 1) * Math.sign(c.vel || 1);
    if (es) c.ang -= giro; if (di) c.ang += giro;
  }
  if (t_espaco()) c.vel *= .9; // freio de mão
  moverCarro(c, dt);
  J.x = c.x; J.y = c.y; J.ang = c.ang;
  // fumaça e atropelos (desenho animado: a pessoa cai, vê estrelinhas e levanta)
  if (Math.abs(c.vel) > 2.2) {
    for (const n of W.npcs) {
      if (n.estado === 'caido' || dist(n.x, n.y, c.x, c.y) > tp.w * .5 + 8) continue;
      n.estado = 'caido'; n.t = 0; n.vx = Math.cos(c.ang) * c.vel * 1.4; n.vy = Math.sin(c.ang) * c.vel * 1.4; TP.som.batida(); cam.treme = 4;
      TP.conta1('atropelos'); TP.ganhar(0, -1); if (TP.live) TP.live.evento('caos');
      if (perto('policia', 500) || R() < .25) TP.procurar(1, 'atropelou ' + n.nome);
    }
    for (const o of W.carros) {
      if (o === c || dist(o.x, o.y, c.x, c.y) > 40) continue;
      const a = Math.atan2(o.y - c.y, o.x - c.x); o.x += Math.cos(a) * 10; o.y += Math.sin(a) * 10; o.parado = 2; if (o.ia) o.batido = 1.5;
      if (Math.abs(c.vel) > 4) { TP.som.batida(); cam.treme = 7; particulas((o.x + c.x) / 2, (o.y + c.y) / 2, '#ffd479', 10); TP.conta1('batidas'); if (o.policia && !o.perseguidor) TP.procurar(2, 'bateu na viatura'); else if (o.policia) TP.procurar(1); if (TP.live) TP.live.evento('batida'); }
      c.vel *= .55;
    }
  }
}
const t_espaco = () => TP.teclas.has(' ');
const perto = (o, r) => { if (o === 'policia') return W.policiais.some(p => dist(p.x, p.y, J.x, J.y) < r) || W.carros.some(c => c.policia && dist(c.x, c.y, J.x, J.y) < r); return false; };
TP.pertoPolicia = r => perto('policia', r);

/* ---------------- partículas ---------------- */
function particulas(x, y, cor, n, vel = 3, vida = .6, tam = 4) { for (let i = 0; i < n; i++) { const a = R() * Math.PI * 2, v = R() * vel; W.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, cor, vida, t: 0, tam }); } if (W.parts.length > 500) W.parts.splice(0, W.parts.length - 500); }
TP.particulas = particulas;
TP.confete = (x = J.x, y = J.y) => particulas(x, y - 20, pick(['#ff4fa3', '#ffe066', '#7df9ff', '#7dff9a', '#c084fc']), 40, 6, 1.2, 5);

/* ---------------- alvo da ação (o que o botão faz agora) ---------------- */
TP.alvo = null;
function acharAlvo() {
  const lista = [];
  if (J.carro) { lista.push({ tipo: 'sair', d: 0, texto: 'Sair do carro', icone: '🚪' }); }
  else {
    for (const b of W.predios) { const d = dist(J.x, J.y, b.porta.x, b.porta.y); if (d >= 58) continue; if (b.lugar) lista.push({ tipo: 'lugar', b, d, texto: (b.lugar.id === 'casa' ? 'Entrar em ' : 'Entrar: ') + b.lugar.nome, icone: b.lugar.emoji }); else if (TP.textoResidencia) lista.push({ tipo: 'residencia', b, d: d + 5, texto: TP.textoResidencia(b), icone: TP.minhaCasa && TP.minhaCasa(b) ? '🏠' : '🚪' }); }
    if (TP.missao && TP.missao.acaoTexto) { const m = TP.missao.acaoAqui && TP.missao.acaoAqui(); if (m) lista.push({ tipo: 'missao', d: -1, texto: TP.missao.acaoTexto, icone: TP.missao.icone || '🎯' }); }
    if (W.lago) { const L = W.lago; const dx = clamp(J.x, L.x, L.x + L.w), dy = clamp(J.y, L.y, L.y + L.h); const d = dist(J.x, J.y, dx, dy); if (d < 60) lista.push({ tipo: 'pesca', d: d + 20, texto: 'Pescar no lago', icone: '🎣' }); }
    if (W.praca) { const tl = W.praca.telao; const d = dist(J.x, J.y, tl.x, tl.y + 70); if (d < 70) lista.push({ tipo: 'telao', d: d + 10, texto: 'Ver o telão da praça', icone: '📺' }); }
    for (const n of W.npcs) { if (n.estado === 'caido') continue; const d = dist(J.x, J.y, n.x, n.y); if (d < 42) lista.push({ tipo: 'npc', n, d: d + 15, texto: 'Falar com ' + n.nome, icone: '💬' }); }
  }
  lista.sort((a, b) => a.d - b.d); TP.alvo = lista[0] || null;
  // carro mais perto (botão do carro)
  TP.alvoCarro = null;
  if (!J.carro) { let m = 70; for (const c of W.carros) { if (c.perseguidor) continue; const d = dist(J.x, J.y, c.x, c.y); if (d < m) { m = d; TP.alvoCarro = c; } } }
}
TP.usarAlvo = function () {
  const a = TP.alvo; if (!a) { if (TP.missao && TP.missao.acaoSegurar) return; TP.som.clique(); return; }
  TP.som.clique();
  if (a.tipo === 'sair') return TP.sairCarro();
  if (a.tipo === 'lugar') return TP.abrirLugar(a.b.lugar.id);
  if (a.tipo === 'npc') return TP.falarNPC(a.n);
  if (a.tipo === 'pesca') return TP.abrirPesca && TP.abrirPesca();
  if (a.tipo === 'telao') return TP.abrirTelao && TP.abrirTelao();
  if (a.tipo === 'residencia') { TP.som.porta(); return TP.abrirResidencia(a.b); }
  if (a.tipo === 'missao') return TP.missao.acao();
};
TP.entrarCarro = function (c) {
  if (!c) { TP.msg('🚗 Chegue perto de um carro para entrar', ''); return; }
  if (TP.forma() === 'pato' || TP.forma() === 'mini') { TP.msg('🦆 Patos não alcançam o volante!'); return; }
  const meu = c.dono === 'jogador';
  if (!meu) {
    if (c.ia) { const n = novoNPC({ x: c.x, y: c.y }); n.estado = 'foge'; n.t = 0; n.x = c.x + 20; n.y = c.y; TP.msg('😱 ' + n.nome + ' saiu correndo do carro!'); }
    c.ia = null; c.estacionado = false; c.roubado = true;
    TP.conta1('carrosRoubados'); TP.xp('crime', 1);
    if (c.policia) TP.procurar(3, 'roubou uma viatura!'); else TP.procurar(perto('policia', 600) || R() < .35 ? 1 : 0, 'roubo de carro');
    if (!c.policia && TP.E.procurado === 0) TP.msg('🤫 Ninguém viu você pegar o carro');
    if (TP.live) TP.live.evento('roubo');
  }
  c.perseguidor = false; c.vel = 0; J.carro = c; c.dono = c.dono || 'jogador-roubado'; TP.som.buzina(); TP.hud();
};
TP.sairCarro = function () {
  const c = J.carro; if (!c) return;
  const tp = TP.TIPOS_CARRO[c.tipo];
  // sai pelo lado do carro, num lugar livre
  for (const lado of [1, -1, 2, -2]) { const a = c.ang + Math.PI / 2 * Math.sign(lado); const d = tp.h * .5 + 18 + (Math.abs(lado) - 1) * 30; const x = c.x + Math.cos(a) * d, y = c.y + Math.sin(a) * d; if (!solidoEm(x, y, 10)) { J.x = x; J.y = y; break; } }
  c.vel = 0; c.estacionado = true; J.carro = null; TP.hud();
};
TP.chamarCarro = function (tipo) {
  if (J.carro && J.carro.tipo === tipo) return;
  for (let i = W.carros.length - 1; i >= 0; i--) if (W.carros[i].dono === 'jogador' && !W.carros[i].ia && W.carros[i] !== J.carro) W.carros.splice(i, 1);
  const c = carroEstacionado(tipo, { x: J.x, y: J.y }); if (!c) return;
  if (tipo === 'disco') { c.x = J.x + 60; c.y = J.y; }
  c.dono = 'jogador'; c.cor = TP.TIPOS_CARRO[tipo].cor || TP.E.visual.roupa; TP.gps = { x: c.x, y: c.y, nome: 'Seu ' + TP.TIPOS_CARRO[tipo].nome, carro: c };
  TP.msg('🔑 Seu ' + TP.TIPOS_CARRO[tipo].nome + ' está estacionado ali perto (siga a seta)', 'bom');
};

/* ---------------- prisão e desmaio ---------------- */
TP.prender = function () {
  const E = TP.E; const multa = Math.min(E.dinheiro, 150 * E.procurado + Math.round(E.dinheiro * .1));
  E.procurado = 0; TP.pegando = 0; if (J.carro) TP.sairCarro();
  W.policiais.length = 0; for (let i = W.carros.length - 1; i >= 0; i--) if (W.carros[i].perseguidor) W.carros.splice(i, 1);
  if (TP.missao) TP.fimMissao(false, 'Você foi preso no meio da missão');
  TP.conta1('presos'); TP.som.derrota(); if (TP.live) TP.live.evento('preso');
  const d = W.lugares.delegacia || W.casa; J.x = d.porta.x; J.y = d.porta.y + 20;
  TP.abrirPrisao ? TP.abrirPrisao(multa) : (E.dinheiro -= multa);
  TP.hud(); TP.salvar();
};
TP.desmaiar = function () {
  const E = TP.E; if (J.carro) TP.sairCarro();
  const conta = Math.min(E.dinheiro, 80); E.dinheiro -= conta; E.energia = 60;
  const h = W.lugares.hospital || W.casa; J.x = h.porta.x; J.y = h.porta.y + 20;
  TP.msg(`😵 Você desmaiou de cansaço e acordou no hospital. Conta: ${dinheiroTxt(conta)}`, 'ruim'); TP.som.derrota(); TP.hud(); TP.salvar();
};

/* ---------------- leis e clima ---------------- */
TP.leiAtiva = id => !!(TP.E && TP.E.leis && TP.E.leis[id]);
TP.clima = { chuva: 0, alvo: 0, t: 0 };
const gotas = [];

/* ---------------- atualizar ---------------- */
let tEnergia = 0, tEvento = 25 + R() * 30, tChuva = 60;
TP.pausado = false;
TP.atualizar = function (dt) {
  const E = TP.E;
  if (TP.pausado) return;
  E.vivido += dt;
  // relógio: 1 dia = 8 minutos
  if (TP.leiAtiva('noite')) E.hora = 23; else if (TP.leiAtiva('dia')) E.hora = 12;
  else { E.hora += dt * 24 / 480; if (E.hora >= 24) { E.hora -= 24; E.dia++; TP.msg('🌅 Começou o dia ' + E.dia); } }
  // clima
  tChuva -= dt; if (tChuva < 0) { tChuva = 60 + R() * 120; TP.clima.alvo = R() < .3 ? 1 : 0; }
  TP.clima.chuva = lerp(TP.clima.chuva, TP.leiAtiva('neve') ? 1 : TP.clima.alvo, dt * .3);
  // energia
  tEnergia += dt; if (tEnergia > 5) { tEnergia = 0; E.energia = clamp(E.energia - (J.carro ? .5 : 1.2), 0, 100); if (E.trap.imortal) E.energia = 100; TP.hud(); if (E.energia <= 0) TP.desmaiar(); else if (E.energia < 15 && R() < .3) TP.msg('🥱 Pouca energia: coma algo ou durma em casa'); }
  // poção acabou
  if (E.pocao && E.pocao.ate <= E.vivido) { E.pocao = null; TP.msg('🧪 O efeito da poção passou'); TP.hud(); }
  // movimento
  const forma = TP.forma();
  if (J.carro) dirigir(dt);
  else {
    const e = TP.eixo();
    let v = (e.correr ? 3.6 : 2.3) * (E.trap.velocidade ? 1.9 : 1);
    if (forma === 'turbo') v *= 1.9; if (forma === 'mini') v *= .8; if (forma === 'gigante') v *= 1.2; if (forma === 'pato') v *= .9;
    if (e.correr && (e.x || e.y)) E.energia = Math.max(0, E.energia - dt * .15);
    J.vx = lerp(J.vx, e.x * v, .3); J.vy = lerp(J.vy, e.y * v, .3);
    const fantasma = forma === 'fantasma' || E.trap.voar;
    if (fantasma) { J.x = clamp(J.x + J.vx, 10, MUNDO - 10); J.y = clamp(J.y + J.vy, 10, MUNDO - 10); }
    else moverComColisao(J, J.vx, J.vy, forma === 'gigante' ? 20 : 10);
    if (Math.abs(J.vx) + Math.abs(J.vy) > .2) { J.ang = Math.atan2(J.vy, J.vx); J.anda += Math.hypot(J.vx, J.vy) * .09; }
    if (forma === 'gigante' || E.trap.gigante) for (const n of W.npcs) if (n.estado !== 'caido' && dist(n.x, n.y, J.x, J.y) < 34) { n.estado = 'caido'; n.t = 0; const a = Math.atan2(n.y - J.y, n.x - J.x); n.vx = Math.cos(a) * 5; n.vy = Math.sin(a) * 5; cam.treme = 3; TP.som.batida(); }
  }
  // câmera
  cam.zAlvo = zoomBase() * (J.carro ? .8 : 1) * (forma === 'gigante' || E.trap.gigante ? .8 : 1);
  cam.z = lerp(cam.z, cam.zAlvo, .05);
  const frente = J.carro ? 90 * clamp(J.carro.vel / 8, -.3, 1) : 0;
  cam.x = lerp(cam.x, J.x + Math.cos(J.ang) * frente, .12); cam.y = lerp(cam.y, J.y + Math.sin(J.ang) * frente, .12);
  if (cam.treme > 0) cam.treme = Math.max(0, cam.treme - dt * 20);
  // gente
  const fugir = E.procurado >= 3 || (J.carro && Math.abs(J.carro.vel) > 7);
  for (const n of W.npcs) {
    n.t += dt;
    if (n.estado === 'caido') { n.x += n.vx; n.y += n.vy; n.vx *= .88; n.vy *= .88; if (solidoEm(n.x, n.y, 8)) { n.x -= n.vx * 2; n.y -= n.vy * 2; n.vx = n.vy = 0; } if (n.t > 2.5) { n.estado = 'anda'; n.tx = Math.floor(n.x / T); n.ty = Math.floor(n.y / T); if (!andavel(tileEm(n.tx, n.ty))) { const p = TP.pontoCalcada({ x: n.x, y: n.y, r: 120 }); n.tx = Math.floor(p.x / T); n.ty = Math.floor(p.y / T); } } continue; }
    if (n.estado === 'foge' || (fugir && dist(n.x, n.y, J.x, J.y) < 160)) {
      const a = Math.atan2(n.y - J.y, n.x - J.x); moverComColisao(n, Math.cos(a) * 2.6, Math.sin(a) * 2.6, 8); n.anda += .3; n.dir = a;
      if (n.estado === 'foge' && n.t > 3) { n.estado = 'anda'; n.tx = Math.floor(n.x / T); n.ty = Math.floor(n.y / T); }
      continue;
    }
    if (TP.leiAtiva('danca') && (Math.floor(n.t / 4) % 2 === 0)) { n.danca = (n.danca || 0) + dt * 6; continue; }
    const ax = n.tx * T + 32, ay = n.ty * T + 32; const d = dist(n.x, n.y, ax, ay);
    if (d < 2) { n.x = ax; n.y = ay; passoNPC(n); }
    else { const a = Math.atan2(ay - n.y, ax - n.x); n.dir = a; n.x += Math.cos(a) * Math.min(d, n.vel); n.y += Math.sin(a) * Math.min(d, n.vel); n.anda += n.vel * .09; }
  }
  // carros da cidade
  const parados = TP.semaforoAte && TP.semaforoAte > E.vivido;
  for (const c of W.carros) {
    if (c === J.carro || c.perseguidor) continue;
    if (c.ia) {
      if (c.batido > 0) { c.batido -= dt; continue; }
      let vAlvo = (TP.leiAtiva('brinquedo') ? 1.6 : 3.2) + (c.ia.curva ? -.8 : 0);
      if (parados) vAlvo = 0;
      // freia se tem algo na frente
      const fx = c.x + Math.cos(c.ang) * 46, fy = c.y + Math.sin(c.ang) * 46;
      if (dist(fx, fy, J.x, J.y) < 34) { vAlvo = 0; if (R() < .01) { TP.som.buzina(); } }
      for (const o of W.carros) if (o !== c && dist(fx, fy, o.x, o.y) < 30) { vAlvo = 0; break; }
      for (const n of W.npcs) if (n.estado !== 'caido' && dist(fx, fy, n.x, n.y) < 22) { vAlvo = 0; break; }
      c.vel = lerp(c.vel, vAlvo, .08); if (c.vel > .05) avancaIA(c, c.vel);
    } else if (!c.dono || c.dono !== 'jogador' || c.vel) { if (Math.abs(c.vel) > .05) moverCarro(c, dt); }
  }
  // polícia
  atualizarPolicia(dt);
  // missão
  if (TP.missao) { TP.missao.t += dt; if (TP.missao.atualizar) TP.missao.atualizar(dt); if (TP.missao && TP.missao.limite && TP.missao.t > TP.missao.limite) TP.fimMissao(false, 'O tempo acabou'); }
  // coletáveis (pizza que chove, dinheiro, etc.)
  if (TP.leiAtiva('pizza') && R() < dt * .8) { const a = R() * Math.PI * 2, d = 80 + R() * 380; W.coletaveis.push({ x: J.x + Math.cos(a) * d, y: J.y + Math.sin(a) * d, emoji: '🍕', cai: 120, efeito: 'pizza' }); }
  if (E.trap.chuvaDinheiro && R() < dt * 2) { const a = R() * Math.PI * 2, d = 40 + R() * 300; W.coletaveis.push({ x: J.x + Math.cos(a) * d, y: J.y + Math.sin(a) * d, emoji: '💵', cai: 140, efeito: 'grana' }); }
  for (let i = W.coletaveis.length - 1; i >= 0; i--) {
    const k = W.coletaveis[i]; if (k.cai > 0) { k.cai = Math.max(0, k.cai - dt * 260); continue; }
    k.t = (k.t || 0) + dt; if (k.t > 25) { W.coletaveis.splice(i, 1); continue; }
    if (dist(k.x, k.y, J.x, J.y) < 30) { W.coletaveis.splice(i, 1); TP.coletar(k); }
  }
  // incêndios
  for (const f of W.fogos) { f.t = (f.t || 0) + dt; if (R() < .5) particulas(f.x + (R() - .5) * 30, f.y - 10, pick(['#ff7b00', '#ffd000', '#ff3d00']), 1, 1.2, .7, 6); }
  // partículas
  for (let i = W.parts.length - 1; i >= 0; i--) { const p = W.parts[i]; p.t += dt; if (p.t > p.vida) { W.parts.splice(i, 1); continue; } p.x += p.vx; p.y += p.vy; p.vx *= .93; p.vy *= .93; p.vy -= p.sobe || 0; }
  for (let i = TP.flutuantes.length - 1; i >= 0; i--) { const f = TP.flutuantes[i]; f.t += dt; f.y -= dt * 30; if (f.t > 1.6) TP.flutuantes.splice(i, 1); }
  if (TP.verRenda) TP.verRenda();
  // pet
  if (TP.petObj) { const p = TP.petObj; const d = dist(p.x, p.y, J.x, J.y); if (d > 900) { p.x = J.x - 30; p.y = J.y; } if (d > 46) { const a = Math.atan2(J.y - p.y, J.x - p.x), v = Math.min(d - 40, J.carro ? Math.abs(J.carro.vel) + 2 : 3.3); p.x += Math.cos(a) * v; p.y += Math.sin(a) * v; p.anda += .3; p.dir = a; } }
  // eventos aleatórios do destino
  tEvento -= dt; if (tEvento < 0 && !TP.missao && !E.procurado) { tEvento = 75 + R() * 70; if (TP.eventoAleatorio) TP.eventoAleatorio(); }
  if (TP.live) TP.live.atualizar(dt);
  acharAlvo();
};
TP.coletar = function (k) {
  if (k.efeito === 'pizza') { TP.E.energia = clamp(TP.E.energia + 8, 0, 100); TP.flutuar('+8 ⚡ 🍕', '#ffd479'); TP.som.moeda(); TP.hud(); }
  else if (k.efeito === 'grana') TP.ganhar(ri(50, 400));
  else if (k.efeito && k.efeito.call) k.efeito(k);
};

/* ---------------- desenho ---------------- */
let padraoGrama = null, padraoAgua = null;
function padroes() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  x.fillStyle = '#5fa04e'; x.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 70; i++) { x.fillStyle = Math.random() < .5 ? '#6db35a' : '#548f45'; x.fillRect(Math.random() * 64, Math.random() * 64, 2, 3); }
  padraoGrama = g.createPattern(c, 'repeat');
}
const noite = () => { const h = TP.E.hora; if (h >= 7 && h <= 17) return 0; if (h > 17 && h < 20) return (h - 17) / 3; if (h > 4 && h < 7) return 1 - (h - 4) / 3; return 1; };
TP.noite = noite;
// desenha o chão da cidade inteira num canvas (o modo 3D usa como textura)
TP.chaoEm = function (ctx, esc, ox = 0, oy = 0, lw = MUNDO, lh = MUNDO) { const old = g, pg = padraoGrama, pa = padraoAgua; g = ctx; padraoGrama = null; try { padroes(); g.setTransform(esc, 0, 0, esc, -ox * esc, -oy * esc); desenharChao(ox - T, oy - T, ox + lw + T, oy + lh + T, 0); } finally { g = old; padraoGrama = pg; padraoAgua = pa; } };
TP.tileEm = tileEm; TP.TILE = { RUA, CALC, SOL, AGUA, PRACA, GRAMA, JARDIM };
TP.N = N;

function desenharChao(x0, y0, x1, y1, tempo) {
  const tx0 = Math.max(0, Math.floor(x0 / T)), ty0 = Math.max(0, Math.floor(y0 / T)), tx1 = Math.min(N - 1, Math.floor(x1 / T)), ty1 = Math.min(N - 1, Math.floor(y1 / T));
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
    const t = tiles[ty * N + tx], x = tx * T, y = ty * T;
    if (t === RUA) {
      g.fillStyle = '#3a3d46'; g.fillRect(x, y, T, T);
      const mx = tx % P, my = ty % P, cruz = mx < 2 && my < 2;
      if (!cruz) {
        g.fillStyle = '#f5d76e';
        if (mx < 2 && mx === 0) { /* rua vertical, faixa no meio */ if ((ty * 2) % 4 < 2) g.fillRect(x + T - 2, y + 8, 4, 26); else g.fillRect(x + T - 2, y + 40, 4, 18); }
        if (my < 2 && my === 0) { if ((tx * 2) % 4 < 2) g.fillRect(x + 8, y + T - 2, 26, 4); else g.fillRect(x + 40, y + T - 2, 18, 4); }
        // faixa de pedestre perto do cruzamento
        g.fillStyle = 'rgba(255,255,255,.75)';
        if (mx < 2 && (my === 2 || my === 7)) for (let k = 0; k < 4; k++) g.fillRect(x + 6 + k * 15, y + (my === 2 ? 4 : 44), 9, 16);
        if (my < 2 && (mx === 2 || mx === 7)) for (let k = 0; k < 4; k++) g.fillRect(x + (mx === 2 ? 4 : 44), y + 6 + k * 15, 16, 9);
      } else { g.fillStyle = '#363942'; g.fillRect(x, y, T, T); }
    } else if (t === CALC) {
      g.fillStyle = '#b9bcc4'; g.fillRect(x, y, T, T);
      g.fillStyle = '#a7aab3'; g.fillRect(x, y + 31, T, 2); g.fillRect(x + 31, y, 2, T);
      g.fillStyle = '#d3d5db'; g.fillRect(x, y, T, 2);
    } else if (t === AGUA) {
      g.fillStyle = '#2f7fc1'; g.fillRect(x, y, T, T);
      g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 2; g.beginPath();
      for (let k = 0; k < 3; k++) { const yy = y + 14 + k * 18 + Math.sin(tempo * 2 + tx + k) * 3; g.moveTo(x + 8, yy); g.quadraticCurveTo(x + 20, yy - 5, x + 32, yy); }
      g.stroke();
    } else if (t === PRACA) {
      g.fillStyle = (tx + ty) % 2 ? '#d9c7a7' : '#e3d3b5'; g.fillRect(x, y, T, T);
      g.strokeStyle = 'rgba(120,90,50,.18)'; g.strokeRect(x + .5, y + .5, T - 1, T - 1);
    } else {
      g.fillStyle = padraoGrama; g.fillRect(x, y, T, T);
      if (t === JARDIM && (tx * 7 + ty * 3) % 5 === 0) { g.fillStyle = ['#ff6b9a', '#ffd166', '#fff'][(tx + ty) % 3]; g.beginPath(); g.arc(x + 20, y + 40, 3, 0, 7); g.arc(x + 44, y + 22, 3, 0, 7); g.fill(); }
    }
  }
  // borda do lago
  if (W.lago) { const L = W.lago; g.strokeStyle = '#d8c48f'; g.lineWidth = 6; g.strokeRect(L.x, L.y, L.w, L.h); }
}

function sombra(x, y, rx, ry, a = .28) { g.fillStyle = `rgba(0,0,0,${a})`; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); }
function desenharPredio(b, tempo, n) {
  const k = b.altura * .6, roofY = b.y - k, frenteY = b.y + b.h - k;
  const atras = !J.carro && J.x > b.x - 10 && J.x < b.x + b.w + 10 && J.y > roofY - 10 && J.y < frenteY;
  g.save(); if (atras) g.globalAlpha = .55;
  sombra(b.x + b.w / 2 + 10, b.y + b.h + 4, b.w / 2 + 6, 10, .25);
  // parede da frente
  g.fillStyle = b.cor; g.fillRect(b.x, frenteY, b.w, k);
  g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(b.x, frenteY, b.w, 6);
  // janelas
  const luzOn = n > .4;
  const cols = Math.max(2, Math.floor(b.w / 34)), lin = Math.max(1, Math.floor((k - 20) / 30));
  for (let j = 0; j < lin; j++) for (let i = 0; i < cols; i++) {
    const wx = b.x + 10 + i * ((b.w - 20) / cols), wy = frenteY + 12 + j * 30, ww = (b.w - 20) / cols - 8;
    if (b.lugar && j === lin - 1 && Math.abs(wx + ww / 2 - (b.x + b.w / 2)) < 30) continue;
    const acesa = luzOn && ((b.sem >> ((i + j * 3) % 20)) & 1);
    g.fillStyle = acesa ? '#ffe9a3' : '#8fb7d9'; g.fillRect(wx, wy, ww, 18);
    g.fillStyle = 'rgba(255,255,255,.35)'; if (!acesa) g.fillRect(wx + 2, wy + 2, ww * .35, 4);
  }
  // porta
  if (b.lugar || b.tipo !== 'apto' || true) {
    const px = b.x + b.w / 2;
    g.fillStyle = '#3b2a1e'; g.fillRect(px - 13, b.y + b.h - 30, 26, 30);
    g.fillStyle = 'rgba(255,220,140,.5)'; g.fillRect(px - 10, b.y + b.h - 27, 20, 10);
    if (b.lugar) { g.fillStyle = b.telhado; g.beginPath(); g.moveTo(px - 26, b.y + b.h - 34); g.lineTo(px + 26, b.y + b.h - 34); g.lineTo(px + 20, b.y + b.h - 26); g.lineTo(px - 20, b.y + b.h - 26); g.fill(); }
  }
  // telhado
  if (b.tipo === 'casa' || (b.lugar && b.lugar.id === 'casa')) {
    g.fillStyle = b.telhado; g.fillRect(b.x - 4, roofY, b.w + 8, b.h);
    g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(b.x - 4, roofY, b.w + 8, b.h / 2);
    g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 2; for (let yy = roofY + 10; yy < roofY + b.h; yy += 12) { g.beginPath(); g.moveTo(b.x - 4, yy); g.lineTo(b.x + b.w + 4, yy); g.stroke(); }
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(b.x - 4, roofY + b.h / 2 - 1, b.w + 8, 3);
  } else {
    const gr = g.createLinearGradient(b.x, roofY, b.x + b.w, roofY + b.h); gr.addColorStop(0, TP.tom(b.telhado, .18)); gr.addColorStop(1, TP.tom(b.telhado, -.15));
    g.fillStyle = gr; g.fillRect(b.x, roofY, b.w, b.h);
    g.fillStyle = TP.tom(b.telhado, .32); g.fillRect(b.x, roofY, b.w, 5); g.fillRect(b.x, roofY, 5, b.h);
    g.fillStyle = TP.tom(b.telhado, -.32); g.fillRect(b.x, roofY + b.h - 5, b.w, 5); g.fillRect(b.x + b.w - 5, roofY, 5, b.h);
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(b.x + 12, roofY + 12, b.w - 24, b.h - 24);
    g.fillStyle = TP.tom(b.telhado, .05); g.fillRect(b.x + 14, roofY + 14, b.w - 28, b.h - 28);
    // caixas de ar, antenas e caixa d'água no telhado
    const s = b.sem; g.fillStyle = '#9ca3af';
    if (s % 3 !== 0) { g.fillRect(b.x + 22, roofY + 22, 22, 16); g.fillStyle = '#6b7280'; g.beginPath(); g.arc(b.x + 33, roofY + 30, 5, 0, 7); g.fill(); }
    if (s % 2) { g.fillStyle = '#cbd5e1'; g.beginPath(); g.arc(b.x + b.w - 34, roofY + b.h - 32, 11, 0, 7); g.fill(); g.fillStyle = '#94a3b8'; g.beginPath(); g.arc(b.x + b.w - 34, roofY + b.h - 32, 6, 0, 7); g.fill(); }
    if (b.tipo === 'apto' && s % 5 === 0) { g.strokeStyle = '#fbbf24'; g.lineWidth = 3; g.beginPath(); g.arc(b.x + b.w / 2, roofY + b.h / 2, 26, 0, 7); g.stroke(); g.fillStyle = '#fbbf24'; g.font = 'bold 26px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('H', b.x + b.w / 2, roofY + b.h / 2 + 1); }
  }
  // placa e ícone dos lugares
  if (b.lugar) {
    const L = b.lugar;
    const bx = b.x + b.w / 2, by = roofY + b.h / 2 + Math.sin(tempo * 2 + b.sem) * 2;
    g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.arc(bx + 3, by + 4, 30, 0, 7); g.fill();
    g.fillStyle = L.corPlaca || '#fff'; g.beginPath(); g.arc(bx, by, 30, 0, 7); g.fill();
    g.fillStyle = TP.tom(b.telhado, -.35); g.beginPath(); g.arc(bx, by, 25, 0, 7); g.fill();
    TP.glifo(g, L.emoji, bx, by + 1, 34, '#ffffff');
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'bold 13px system-ui,sans-serif'; const tw = g.measureText(L.nome).width + 16;
    g.fillStyle = 'rgba(10,10,20,.82)'; rr(b.x + b.w / 2 - tw / 2, frenteY - 11, tw, 22, 7); g.fill();
    g.fillStyle = L.corPlaca || '#fff'; g.fillText(L.nome, b.x + b.w / 2, frenteY);
  }
  if (!b.lugar && TP.minhaCasa && TP.minhaCasa(b)) { const bx = b.x + b.w / 2, by = roofY + b.h / 2; g.fillStyle = '#fbbf24'; g.beginPath(); g.arc(bx, by, 20, 0, 7); g.fill(); TP.glifo(g, 'home', bx, by + 1, 26, '#3b2a10'); }
  if (b.fogo) { g.fillStyle = 'rgba(40,20,10,.4)'; g.fillRect(b.x, roofY, b.w, b.h + k); }
  g.restore();
}
function rr(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
TP.rr = rr;

function tom(hex, k) { // clareia (k>0) ou escurece (k<0) uma cor
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, gg = n >> 8 & 255, b = n & 255;
  if (k > 0) { r += (255 - r) * k; gg += (255 - gg) * k; b += (255 - b) * k; } else { r *= 1 + k; gg *= 1 + k; b *= 1 + k; }
  return `rgb(${r | 0},${gg | 0},${b | 0})`;
}
TP.tom = tom;
// pessoa com proporção de gente: pernas, quadril, tronco com ombros, braços com mãos, pescoço, rosto e cabelo com estilo
function desenharPessoa(p, o) {
  const s = o.escala || 1, x = p.x, y = p.y;
  if (o.pato) return desenharPato(x, y, s, o.anda, o.dir);
  g.save(); g.translate(x, y); g.scale(s, s);
  if (o.fantasma) g.globalAlpha = .5;
  sombra(0, 1, 11, 4, .3);
  if (o.caido) { g.translate(0, -6); g.rotate(1.45); }
  const dir = o.dir == null ? Math.PI / 2 : o.dir, sn = Math.sin(dir), cs = Math.cos(dir);
  const vista = o.caido ? 'frente' : sn > .45 ? 'frente' : sn < -.45 ? 'costas' : 'lado';
  if (vista === 'lado' && cs < 0) g.scale(-1, 1);
  const passo = o.caido ? 0 : Math.sin(o.anda || 0), dz = o.danca ? Math.sin(o.danca) : 0;
  const pele = o.pele, roupa = o.roupa, calca = o.calca || '#2c3e66', sapato = o.sapato || '#1c1c22';
  const lado = vista === 'lado';
  g.translate(dz * 2, -Math.abs(passo) * .8);
  // pernas
  const perna = (px, fase) => {
    const sw = lado ? fase * 5 : 0, lev = lado ? 0 : Math.max(0, fase) * 2.5;
    g.fillStyle = calca; g.beginPath(); g.moveTo(px - 3.2, -15); g.lineTo(px + 3.2, -15); g.lineTo(px + 2.6 + sw, -2 - lev); g.lineTo(px - 2.6 + sw, -2 - lev); g.closePath(); g.fill();
    g.fillStyle = sapato; g.beginPath(); g.ellipse(px + sw + (lado ? 1.5 : 0), -1.2 - lev, lado ? 4.2 : 3.2, 2.2, 0, 0, 7); g.fill();
  };
  if (lado) { perna(0, -passo); } else { perna(-3.2, passo); perna(3.2, -passo); }
  if (lado) perna(.5, passo);
  // quadril e cinto
  g.fillStyle = calca; g.beginPath(); g.ellipse(0, -15, lado ? 4.6 : 6.6, 3, 0, 0, 7); g.fill();
  g.fillStyle = tom(calca, -.35); g.fillRect(lado ? -4.6 : -6.6, -17.2, lado ? 9.2 : 13.2, 1.6);
  // braço de trás (lado)
  const braco = (bx, fase, atras) => {
    const sw = (lado ? fase * 5 : fase * 1.4) + (o.danca ? dz * 4 : 0), ergue = o.danca ? -Math.abs(dz) * 6 : 0;
    g.strokeStyle = atras ? tom(roupa, -.25) : roupa; g.lineCap = 'round'; g.lineWidth = 4.2;
    g.beginPath(); g.moveTo(bx, -29); g.lineTo(bx + sw * .5, -23 + ergue * .5); g.stroke();
    g.strokeStyle = atras ? tom(pele, -.15) : pele; g.lineWidth = 3.4; g.beginPath(); g.moveTo(bx + sw * .5, -23 + ergue * .5); g.lineTo(bx + sw, -17 + ergue); g.stroke();
    g.fillStyle = atras ? tom(pele, -.15) : pele; g.beginPath(); g.arc(bx + sw, -16.3 + ergue, 2, 0, 7); g.fill();
  };
  if (lado) braco(1, -passo, true);
  // tronco com ombros e cintura
  const ow = lado ? 5.2 : 8.6, cw = lado ? 4.4 : 6.4;
  const gr = g.createLinearGradient(-ow, 0, ow, 0); gr.addColorStop(0, tom(roupa, .18)); gr.addColorStop(1, tom(roupa, -.18));
  g.fillStyle = gr; g.beginPath();
  g.moveTo(-cw, -16); g.lineTo(-ow + .6, -27); g.quadraticCurveTo(-ow, -31.5, -ow + 3.5, -31.8); g.lineTo(ow - 3.5, -31.8); g.quadraticCurveTo(ow, -31.5, ow - .6, -27); g.lineTo(cw, -16); g.closePath(); g.fill();
  if (o.brilho) { g.strokeStyle = o.brilho; g.lineWidth = 1.2; g.stroke(); }
  if (vista === 'frente') { // gola em V e detalhe da camisa
    g.fillStyle = pele; g.beginPath(); g.moveTo(-2.6, -31.8); g.lineTo(2.6, -31.8); g.lineTo(0, -27.6); g.closePath(); g.fill();
    g.strokeStyle = tom(roupa, -.3); g.lineWidth = .9; g.beginPath(); g.moveTo(-3.2, -31.6); g.lineTo(0, -27); g.lineTo(3.2, -31.6); g.stroke();
    if (o.estampa) { g.fillStyle = o.estampa; g.beginPath(); g.arc(0, -22, 2.2, 0, 7); g.fill(); }
  }
  // braços da frente
  if (lado) braco(-.5, passo, false); else { braco(-ow + .4, -passo, false); braco(ow - .4, passo, false); }
  // pescoço
  g.fillStyle = tom(pele, -.12); g.fillRect(-1.8, -35, 3.6, 4);
  // cabeça
  const hx = lado ? .6 : 0, hy = -40.5;
  const estilo = o.estilo || 'curto', cab = o.cabelo || '#2b1a10';
  if (estilo === 'longo') { g.fillStyle = tom(cab, -.12); g.beginPath();
    if (vista === 'frente') { rr(hx - 8.8, hy - 3, 4.2, 14, 2); g.fill(); rr(hx + 4.6, hy - 3, 4.2, 14, 2); }
    else if (lado) { rr(hx - 7, hy - 4, 7, 15, 3); }
    else { rr(hx - 7.6, hy - 2, 15.2, 14, 4); }
    g.fill(); }
  g.fillStyle = pele; g.beginPath(); g.ellipse(hx, hy, lado ? 6.4 : 6.9, 7.7, 0, 0, 7); g.fill();
  // queixo levemente mais estreito
  g.fillStyle = tom(pele, -.08); g.beginPath(); g.ellipse(hx, hy + 5.2, lado ? 3.6 : 4.3, 2.2, 0, 0, Math.PI); g.fill();
  if (vista !== 'costas') {
    if (!lado) { g.fillStyle = tom(pele, -.1); g.beginPath(); g.ellipse(-6.9, hy + .5, 1.5, 2.3, 0, 0, 7); g.ellipse(6.9, hy + .5, 1.5, 2.3, 0, 0, 7); g.fill(); }
    else { g.fillStyle = tom(pele, -.1); g.beginPath(); g.ellipse(-1.6, hy + .5, 1.5, 2.3, 0, 0, 7); g.fill(); }
    const olho = (ex) => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ex, hy - .2, 1.7, 1.45, 0, 0, 7); g.fill(); g.fillStyle = o.olhos || '#3b2414'; g.beginPath(); g.arc(ex + (lado ? .5 : 0), hy - .1, 1.05, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(ex + .1, hy - .9, .6, .6); };
    const sob = (ex) => { g.strokeStyle = tom(cab, -.2); g.lineWidth = .9; g.beginPath(); g.moveTo(ex - 1.8, hy - 2.9); g.quadraticCurveTo(ex, hy - 3.7, ex + 1.8, hy - 2.9); g.stroke(); };
    if (lado) { olho(3.3); sob(3.3); g.fillStyle = tom(pele, -.06); g.beginPath(); g.moveTo(6.6, hy); g.lineTo(8.1, hy + 2.4); g.lineTo(6.4, hy + 2.6); g.fill(); g.strokeStyle = '#8a3b2a'; g.lineWidth = .9; g.beginPath(); g.moveTo(4.6, hy + 4.4); g.lineTo(6.2, hy + 4.2); g.stroke(); }
    else {
      olho(-2.6); olho(2.6); sob(-2.6); sob(2.6);
      g.fillStyle = tom(pele, -.14); g.beginPath(); g.moveTo(0, hy + .6); g.lineTo(-.9, hy + 2.6); g.lineTo(.9, hy + 2.6); g.fill();
      g.strokeStyle = '#8a3b2a'; g.lineWidth = .9; g.beginPath();
      if (o.caido) g.arc(0, hy + 5.6, 1.4, 0, 7); else g.arc(0, hy + 3.4, 1.9, .25, Math.PI - .25); g.stroke();
      g.fillStyle = 'rgba(255,120,120,.25)'; g.beginPath(); g.arc(-4.4, hy + 2.4, 1.4, 0, 7); g.arc(4.4, hy + 2.4, 1.4, 0, 7); g.fill();
    }
  }
  cabelo(estilo, cab, hx, hy, vista);
  if (o.oculos) { g.fillStyle = 'rgba(10,10,20,.85)'; if (lado) g.fillRect(2, hy - 1.6, 4, 2.6); else { g.fillRect(-4.6, hy - 1.6, 4, 2.6); g.fillRect(.6, hy - 1.6, 4, 2.6); g.fillRect(-.6, hy - 1, 1.2, .8); } }
  chapeu(o.chapeu, hx, hy - 7.5);
  g.restore();
  if (o.caido) { for (let i = 0; i < 3; i++) { const a = performance.now() / 300 + i * 2.1; g.font = '12px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('⭐', x + Math.cos(a) * 14, y - 30 + Math.sin(a) * 5); } }
}
function cabelo(estilo, cor, hx, hy, vista) {
  if (estilo === 'careca') { g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(hx - 2, hy - 4.5, 2.4, 1.4, -.4, 0, 7); g.fill(); return; }
  const gr = g.createLinearGradient(0, hy - 9, 0, hy + 2); gr.addColorStop(0, tom(cor, .22)); gr.addColorStop(1, cor); g.fillStyle = gr;
  const lado = vista === 'lado', costas = vista === 'costas';
  g.beginPath();
  if (costas) { g.ellipse(hx, hy - .6, 7.2, 8.1, 0, 0, 7); g.fill(); }
  else {
    // topo + franja
    g.ellipse(hx, hy - 3.2, lado ? 6.8 : 7.3, 5.6, 0, Math.PI * .98, Math.PI * 2.02); g.fill();
    g.beginPath();
    if (lado) { g.moveTo(hx - 6.6, hy - 3); g.quadraticCurveTo(hx - 7.2, hy + 3, hx - 4.2, hy + 4); g.lineTo(hx - 2.2, hy - 2.5); g.quadraticCurveTo(hx + 2.5, hy - 2, hx + 6.4, hy - 3.6); g.closePath(); }
    else { g.moveTo(hx - 7.2, hy - 2.6); g.quadraticCurveTo(hx - 4, hy - 1, hx - 1, hy - 3.6); g.quadraticCurveTo(hx + 3, hy - 1.4, hx + 7.2, hy - 2.6); g.lineTo(hx + 7.2, hy - 4); g.lineTo(hx - 7.2, hy - 4); g.closePath(); }
    g.fill();
  }
  if (estilo === 'moicano') { g.fillStyle = tom(cor, .1); g.beginPath(); g.moveTo(hx - 1.6, hy - 6); g.lineTo(hx, hy - 12.5); g.lineTo(hx + 1.6, hy - 6); g.fill(); }
  if (estilo === 'cacheado') { g.fillStyle = cor; for (let i = 0; i < 7; i++) { const a = Math.PI + i / 6 * Math.PI; g.beginPath(); g.arc(hx + Math.cos(a) * 7, hy - 2.5 + Math.sin(a) * 6.5, 2.8, 0, 7); g.fill(); } }
  if (estilo === 'coque') { g.fillStyle = cor; g.beginPath(); g.arc(hx + (lado ? -3 : 0), hy - 9.5, 3.4, 0, 7); g.fill(); }
  if (estilo === 'rabo') { g.fillStyle = cor; g.beginPath(); if (lado) g.ellipse(hx - 7.5, hy + 1.5, 2.6, 5.5, .35, 0, 7); else if (costas) g.ellipse(hx, hy + 6, 2.6, 6, 0, 0, 7); else g.ellipse(hx, hy - 8.4, 2.4, 2, 0, 0, 7); g.fill(); }
  
}
TP.pessoaEm = function (ctx, x, y, o) { const old = g; g = ctx; try { desenharPessoa({ x, y }, o); } finally { g = old; } };
function chapeu(c, x, y) {
  if (!c) return;
  if (c === 'bone') { g.fillStyle = '#2563eb'; g.beginPath(); g.ellipse(x, y + 4.5, 7.6, 5, 0, Math.PI, 0); g.fill(); g.fillStyle = '#1d4ed8'; g.beginPath(); g.ellipse(x + 3, y + 4.6, 7, 2, 0, 0, Math.PI); g.fill(); }
  else if (c === 'cartola') { g.fillStyle = '#111'; g.fillRect(x - 9.5, y + 3, 19, 2.6); g.fillRect(x - 6, y - 9, 12, 12.5); g.fillStyle = '#b91c1c'; g.fillRect(x - 6, y, 12, 2.2); }
  else if (c === 'gorro') { g.fillStyle = '#dc2626'; g.beginPath(); g.ellipse(x, y + 5, 7.6, 6.5, 0, Math.PI, 0); g.fill(); g.fillStyle = '#fff'; g.fillRect(x - 7.6, y + 3.6, 15.2, 2.2); g.beginPath(); g.arc(x, y - 2, 2.4, 0, 7); g.fill(); }
  else if (c === 'policia') { g.fillStyle = '#1e3a8a'; g.beginPath(); g.ellipse(x, y + 4.5, 7.8, 5.2, 0, Math.PI, 0); g.fill(); g.fillStyle = '#111827'; g.fillRect(x - 8, y + 3.6, 16, 2.2); g.fillStyle = '#fbbf24'; g.beginPath(); g.arc(x, y + 1.6, 1.5, 0, 7); g.fill(); }
  else { g.font = '15px system-ui,"Segoe UI Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(c, x, y + 1); }
}
function desenharPato(x, y, s, anda, dir) {
  g.save(); g.translate(x, y); g.scale(s * (Math.cos(dir || 0) < 0 ? -1 : 1), s);
  sombra(0, 6, 12, 5, .3);
  const b = Math.sin(anda || 0) * 2;
  g.fillStyle = '#ffd23f'; g.beginPath(); g.ellipse(0, -6 + b, 14, 10, 0, 0, 7); g.fill();
  g.beginPath(); g.arc(9, -18 + b, 8, 0, 7); g.fill();
  g.fillStyle = '#ff8c1a'; g.beginPath(); g.moveTo(15, -19 + b); g.lineTo(24, -16 + b); g.lineTo(15, -14 + b); g.fill();
  g.fillStyle = '#111'; g.beginPath(); g.arc(11, -20 + b, 1.8, 0, 7); g.fill();
  g.fillStyle = '#f2b705'; g.beginPath(); g.ellipse(-3, -6 + b, 7, 5, .3, 0, 7); g.fill();
  g.restore();
}


function desenharCarro(c, tempo) {
  const tp = TP.TIPOS_CARRO[c.tipo]; let w = tp.w, h = tp.h;
  const brinq = c.ia && TP.leiAtiva('brinquedo'); if (brinq) { w *= .6; h *= .6; }
  g.save(); g.translate(c.x, c.y);
  if (tp.voa) {
    const fl = Math.sin(tempo * 3) * 4; sombra(0, 22, 26, 9, .25); g.translate(0, -24 + fl);
    g.fillStyle = '#6b7280'; g.beginPath(); g.ellipse(0, 0, 30, 12, 0, 0, 7); g.fill();
    g.fillStyle = '#d1d5db'; g.beginPath(); g.ellipse(0, -3, 30, 9, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(125,249,255,.75)'; g.beginPath(); g.arc(0, -8, 13, Math.PI, 0); g.fill();
    for (let i = 0; i < 6; i++) { g.fillStyle = (Math.floor(tempo * 6) + i) % 2 ? '#7df9ff' : '#ff4fa3'; g.beginPath(); g.arc(Math.cos(i / 6 * Math.PI * 2) * 22, Math.sin(i / 6 * Math.PI * 2) * 6, 2.5, 0, 7); g.fill(); }
    g.restore(); return;
  }
  sombra(2, 4, w * .55, h * .55, .3);
  g.rotate(c.ang);
  if (tp.monstro) { g.fillStyle = '#111'; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { rr(a * w * .32 - 9, b * h * .5 - 8, 18, 16, 5); g.fill(); } }
  else { g.fillStyle = '#111'; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.fillRect(a * w * .3 - 6, b * h * .5 - 3, 12, 6); }
  g.fillStyle = c.cor; rr(-w / 2, -h / 2, w, h, tp.tanque ? 4 : 8); g.fill();
  g.fillStyle = 'rgba(255,255,255,.18)'; rr(-w / 2 + 3, -h / 2 + 2, w - 6, h * .3, 5); g.fill();
  if (tp.tanque) { g.fillStyle = '#365314'; g.beginPath(); g.arc(0, 0, h * .32, 0, 7); g.fill(); g.fillRect(0, -4, w * .62, 8); }
  else {
    g.fillStyle = 'rgba(20,30,45,.85)'; rr(w * .05, -h / 2 + 4, w * .22, h - 8, 3); g.fill(); rr(-w * .32, -h / 2 + 4, w * .16, h - 8, 3); g.fill();
    g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(-w * .1, -h / 2 + 4, w * .15, h - 8);
  }
  // faróis
  g.fillStyle = '#fff6c4'; g.fillRect(w / 2 - 3, -h / 2 + 3, 3, 5); g.fillRect(w / 2 - 3, h / 2 - 8, 3, 5);
  g.fillStyle = '#ff3b3b'; g.fillRect(-w / 2, -h / 2 + 3, 2, 5); g.fillRect(-w / 2, h / 2 - 8, 2, 5);
  if (tp.policia) { const pis = Math.floor(tempo * 8) % 2; g.fillStyle = pis ? '#ef4444' : '#3b82f6'; g.fillRect(-4, -h / 2 + 2, 5, h / 2 - 2); g.fillStyle = pis ? '#3b82f6' : '#ef4444'; g.fillRect(-4, 0, 5, h / 2 - 2); g.fillStyle = '#fff'; g.fillRect(-w / 2 + 4, -2, w * .3, 4); }
  if (c.tipo === 'bombeiro') { g.fillStyle = '#e5e7eb'; g.fillRect(-w * .4, -3, w * .6, 6); }
  if (c.tipo === 'van') { g.fillStyle = '#ff4fa3'; g.fillRect(-w * .35, -h / 2, w * .5, 4); g.fillRect(-w * .35, h / 2 - 4, w * .5, 4); }
  if (c === J.carro) { g.strokeStyle = 'rgba(125,249,255,.8)'; g.lineWidth = 2; rr(-w / 2 - 3, -h / 2 - 3, w + 6, h + 6, 9); g.stroke(); }
  g.restore();
  if (c.dono === 'jogador' && c !== J.carro) { g.font = '14px sans-serif'; g.textAlign = 'center'; g.fillText('🔑', c.x, c.y - 26); }
}

function desenharArvore(a, tempo) {
  sombra(a.x + 6, a.y + 6, a.r * .9, a.r * .5, .25);
  g.fillStyle = '#6b4423'; g.fillRect(a.x - 4, a.y - 6, 8, 14);
  const bal = Math.sin(tempo * 1.3 + a.x) * 1.5;
  if (a.tipo === 2) { g.fillStyle = '#ffb3d1'; g.beginPath(); g.arc(a.x + bal, a.y - a.r * .7, a.r, 0, 7); g.fill(); g.fillStyle = '#ffd6e7'; g.beginPath(); g.arc(a.x - a.r * .3 + bal, a.y - a.r, a.r * .5, 0, 7); g.fill(); return; }
  g.fillStyle = a.tipo === 1 ? '#2f7d3a' : '#3c8f3f'; g.beginPath(); g.arc(a.x + bal, a.y - a.r * .7, a.r, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.arc(a.x - a.r * .35 + bal, a.y - a.r * 1.05, a.r * .45, 0, 7); g.fill();
}
function desenharPoste(p) { sombra(p.x + 3, p.y + 3, 5, 3, .3); g.fillStyle = '#4b5563'; g.fillRect(p.x - 2, p.y - 44, 4, 46); g.fillStyle = '#9ca3af'; g.fillRect(p.x - 8, p.y - 48, 16, 6); g.fillStyle = noite() > .3 ? '#fff3b0' : '#e5e7eb'; g.fillRect(p.x - 6, p.y - 43, 12, 3); }
function desenharTelao(tempo) {
  const p = W.praca; if (!p) return; const t = p.telao; const w = 220, h = 96, x = t.x - w / 2, y = t.y - 40;
  sombra(t.x, t.y + 60, 110, 10, .25);
  g.fillStyle = '#1f2937'; g.fillRect(t.x - 6, y + h, 12, 56); g.fillRect(x - 8, y - 8, w + 16, h + 16);
  g.fillStyle = '#05060f'; g.fillRect(x, y, w, h);
  let txt, cor = '#7df9ff';
  if (TP.live && TP.live.ativa) { txt = '🔴 AO VIVO: ' + TP.util.fmt(TP.live.viewers) + ' assistindo'; cor = '#ff4fa3'; }
  else if (TP.E.telao) { txt = TP.E.telao; cor = '#7dff9a'; }
  else { const ads = ['StarDEV apresenta: CIDADE SEM LEI VI', 'ZéDoLag AO VIVO na LiveZão', 'Banco Cifrão: seu dinheiro seguro*', 'Fundação C.O.F.R.E. contrata!', 'Agência Órbita: próxima parada, a Lua', 'Pizza Massa Veloz: 30 min ou é grátis']; txt = ads[Math.floor(tempo / 5) % ads.length]; }
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.fillStyle = cor; g.font = 'bold 19px system-ui,sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle';
  const tw = g.measureText(txt).width; const desl = (tempo * 60) % (tw + w);
  g.shadowColor = cor; g.shadowBlur = 10; g.fillText(txt, x + w - desl, y + h / 2);
  g.restore();
  g.fillStyle = 'rgba(125,249,255,.08)'; for (let i = 0; i < h; i += 4) g.fillRect(x, y + i, w, 1);
}

TP.desenhar = function (tempo) {
  if (!padraoGrama) padroes();
  const n = noite(); const tm = cam.treme ? (R() - .5) * cam.treme : 0;
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#20242c'; g.fillRect(0, 0, cv.width, cv.height);
  const z = cam.z * DPR; g.setTransform(z, 0, 0, z, cv.width / 2 - (cam.x + tm) * z, cv.height / 2 - (cam.y + tm) * z);
  const x0 = cam.x - VW / 2 / cam.z - 80, x1 = cam.x + VW / 2 / cam.z + 80, y0 = cam.y - VH / 2 / cam.z - 80, y1 = cam.y + VH / 2 / cam.z + 220;
  desenharChao(x0, y0, x1, y1, tempo);
  const dentro = (x, y, m = 120) => x > x0 - m && x < x1 + m && y > y0 - m && y < y1 + m;
  for (const f of W.fontes) if (dentro(f.x, f.y)) { sombra(f.x, f.y + 4, 30, 12, .2); g.fillStyle = '#9ca3af'; g.beginPath(); g.ellipse(f.x, f.y, 30, 16, 0, 0, 7); g.fill(); g.fillStyle = '#5bb5f0'; g.beginPath(); g.ellipse(f.x, f.y, 24, 11, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 5; i++) { const a = tempo * 3 + i * 1.3; g.beginPath(); g.arc(f.x + Math.cos(a) * 8, f.y - 10 - Math.abs(Math.sin(a * 2)) * 14, 2, 0, 7); g.fill(); } }
  for (const b of W.bancos) if (dentro(b.x, b.y)) { g.fillStyle = '#8b5a2b'; g.fillRect(b.x - 18, b.y - 6, 36, 10); g.fillStyle = '#6b4423'; g.fillRect(b.x - 18, b.y - 12, 36, 4); }
  // marcadores no chão
  if (TP.missao && TP.missao.alvo) { const a = TP.missao.alvo, pul = 1 + Math.sin(tempo * 5) * .12; g.strokeStyle = TP.missao.cor || '#ffe066'; g.lineWidth = 4; g.beginPath(); g.arc(a.x, a.y, 30 * pul, 0, 7); g.stroke(); g.fillStyle = (TP.missao.cor || '#ffe066') + '33'; g.fill(); }
  // tudo que tem altura, em ordem de profundidade
  const lista = [];
  for (const b of W.predios) if (dentro(b.x + b.w / 2, b.y + b.h / 2, 300)) lista.push([b.y + b.h, 0, b]);
  for (const a of W.arvores) if (dentro(a.x, a.y)) lista.push([a.y + 4, 1, a]);
  for (const p of W.postes) if (dentro(p.x, p.y)) lista.push([p.y, 2, p]);
  for (const c of W.carros) if (dentro(c.x, c.y)) lista.push([c.y + (TP.TIPOS_CARRO[c.tipo].voa ? 30 : 0), 3, c]);
  for (const npc of W.npcs) if (dentro(npc.x, npc.y)) lista.push([npc.y, 4, npc]);
  for (const p of W.policiais) if (dentro(p.x, p.y)) lista.push([p.y, 5, p]);
  for (const k of W.coletaveis) if (dentro(k.x, k.y)) lista.push([k.y, 6, k]);
  for (const f of W.fogos) if (dentro(f.x, f.y)) lista.push([f.y + 2, 7, f]);
  if (TP.missao && TP.missao.entidades) for (const e of TP.missao.entidades()) if (dentro(e.x, e.y)) lista.push([e.y, 8, e]);
  if (TP.petObj) lista.push([TP.petObj.y, 9, TP.petObj]);
  if (!J.carro) lista.push([J.y, 10, J]);
  if (W.praca) lista.push([W.praca.telao.y + 60, 11, null]);
  lista.sort((a, b) => a[0] - b[0]);
  const dia = TP.leiAtiva('pato'), danca = TP.leiAtiva('danca');
  for (const [, tipo, o] of lista) {
    if (tipo === 0) desenharPredio(o, tempo, n);
    else if (tipo === 1) desenharArvore(o, tempo);
    else if (tipo === 2) desenharPoste(o);
    else if (tipo === 3) desenharCarro(o, tempo);
    else if (tipo === 4) desenharPessoa(o, { roupa: o.roupa, pele: o.pele, cabelo: o.cabelo, chapeu: o.chapeu, calca: o.calca, estilo: o.estilo, sapato: o.sapato, oculos: o.oculos, anda: o.anda, dir: o.dir, caido: o.estado === 'caido', pato: dia, danca: danca ? o.danca : 0 });
    else if (tipo === 5) { desenharPessoa(o, { roupa: '#1e3a8a', calca: '#111827', pele: o.pele || '#e0a77a', cabelo: '#111', estilo: 'curto', chapeu: 'policia', anda: o.anda, dir: o.ang, oculos: true }); }
    else if (tipo === 6) { const fl = Math.sin(tempo * 4 + o.x) * 3; sombra(o.x, o.y + 6, 10, 4, .25); g.font = '24px system-ui,"Segoe UI Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(o.emoji, o.x, o.y - 8 - o.cai + fl); }
    else if (tipo === 7) { const s = 1 + Math.sin(tempo * 9 + o.x) * .12; g.font = `${Math.round(34 * s * (o.hp / o.hpMax * .5 + .5))}px system-ui,"Segoe UI Emoji",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'bottom'; g.fillText('🔥', o.x, o.y + 6); }
    else if (tipo === 8) { if (o.desenhar) o.desenhar(g, tempo); else { const fl = Math.sin(tempo * 5) * 3; sombra(o.x, o.y + 6, 12, 5, .3); g.font = `${o.tam || 30}px system-ui,"Segoe UI Emoji",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'bottom'; g.fillText(o.emoji, o.x, o.y + 4 + fl); } }
    else if (tipo === 9) { sombra(o.x, o.y + 4, 9, 4, .3); g.font = '26px system-ui,"Segoe UI Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'bottom'; g.save(); g.translate(o.x, o.y + 4 - Math.abs(Math.sin(o.anda)) * 4); if (Math.cos(o.dir || 0) > 0) g.scale(-1, 1); g.fillText(o.emoji, 0, 0); g.restore(); }
    else if (tipo === 10) desenharJogador(tempo);
    else if (tipo === 11) desenharTelao(tempo);
  }
  // partículas
  for (const p of W.parts) { g.globalAlpha = 1 - p.t / p.vida; g.fillStyle = p.cor; g.fillRect(p.x - p.tam / 2, p.y - p.tam / 2, p.tam, p.tam); }
  g.globalAlpha = 1;
  // noite: escurece e acende as luzes
  if (n > 0.02) {
    gl.setTransform(1, 0, 0, 1, 0, 0); gl.globalCompositeOperation = 'source-over'; gl.clearRect(0, 0, luz.width, luz.height);
    gl.fillStyle = `rgba(8,10,35,${.68 * n})`; gl.fillRect(0, 0, luz.width, luz.height);
    gl.globalCompositeOperation = 'destination-out';
    const zz = z / 2, ox = luz.width / 2 - cam.x * zz, oy = luz.height / 2 - cam.y * zz;
    const brilho = (x, y, r, a = 1) => { x = x * zz + ox; y = y * zz + oy; r *= zz; if (x < -r || y < -r || x > luz.width + r || y > luz.height + r) return; const gr = gl.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); gl.fillStyle = gr; gl.beginPath(); gl.arc(x, y, r, 0, 7); gl.fill(); };
    for (const p of W.postes) if (dentro(p.x, p.y, 200)) brilho(p.x, p.y - 30, 150, .9);
    for (const b of W.predios) if (b.lugar && dentro(b.porta.x, b.porta.y, 200)) brilho(b.porta.x, b.porta.y - 30, 110, .8);
    for (const c of W.carros) if (dentro(c.x, c.y, 200)) { brilho(c.x + Math.cos(c.ang) * 60, c.y + Math.sin(c.ang) * 60, 70, .7); }
    for (const f of W.fogos) brilho(f.x, f.y, 140, 1);
    brilho(J.x, J.y - 10, 120, .5);
    if (W.praca) brilho(W.praca.telao.x, W.praca.telao.y, 170, .9);
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(luz, 0, 0, cv.width, cv.height);
    g.setTransform(z, 0, 0, z, cv.width / 2 - (cam.x + tm) * z, cv.height / 2 - (cam.y + tm) * z);
  }
  // chuva / neve
  const ch = TP.clima.chuva; if (ch > .05) {
    const neve = TP.leiAtiva('neve'); while (gotas.length < 160 * ch) gotas.push({ x: R(), y: R(), v: .6 + R() * .6 });
    g.setTransform(1, 0, 0, 1, 0, 0); g.strokeStyle = neve ? 'rgba(255,255,255,.85)' : 'rgba(180,200,255,.45)'; g.fillStyle = 'rgba(255,255,255,.9)'; g.lineWidth = DPR;
    g.beginPath();
    for (const d of gotas.slice(0, Math.floor(160 * ch))) { d.y += d.v * (neve ? .004 : .025); d.x += neve ? Math.sin(tempo + d.v * 9) * .0007 : .004; if (d.y > 1) { d.y = 0; d.x = R(); } if (d.x > 1) d.x = 0; const sx = d.x * cv.width, sy = d.y * cv.height; if (neve) g.fillRect(sx, sy, 3 * DPR, 3 * DPR); else { g.moveTo(sx, sy); g.lineTo(sx + 4 * DPR, sy + 14 * DPR); } }
    g.stroke(); g.setTransform(z, 0, 0, z, cv.width / 2 - (cam.x + tm) * z, cv.height / 2 - (cam.y + tm) * z);
  }
  // nomes / alvo / números
  if (TP.alvo && TP.alvo.tipo === 'npc') { const o = TP.alvo.n; g.font = 'bold 12px system-ui,sans-serif'; g.textAlign = 'center'; g.fillStyle = 'rgba(0,0,0,.6)'; const tw = g.measureText(o.nome).width + 10; rr(o.x - tw / 2, o.y - 56, tw, 17, 6); g.fill(); g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.fillText(o.nome, o.x, o.y - 47); }
  if (TP.alvoCarro && !J.carro) { const c = TP.alvoCarro; g.strokeStyle = 'rgba(255,224,102,.9)'; g.setLineDash([6, 5]); g.lineWidth = 2; g.beginPath(); g.arc(c.x, c.y, 34, 0, 7); g.stroke(); g.setLineDash([]); }
  for (const f of TP.flutuantes) { g.globalAlpha = clamp(1.6 - f.t, 0, 1); g.font = 'bold 18px system-ui,sans-serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = 'rgba(0,0,0,.6)'; g.strokeText(f.texto, f.x, f.y); g.fillStyle = f.cor; g.fillText(f.texto, f.x, f.y); }
  g.globalAlpha = 1;
  // seta do GPS
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  if (TP.gps) {
    const gp = TP.gps.carro ? TP.gps.carro : TP.gps; const dx = gp.x - J.x, dy = gp.y - J.y, d = Math.hypot(dx, dy);
    if (TP.gps.carro && (J.carro === TP.gps.carro || d < 50)) TP.gps = null;
    else if (d > 60) {
      const a = Math.atan2(dy, dx), cx = VW / 2 + Math.cos(a) * Math.min(VW, VH) * .34, cy = VH / 2 + Math.sin(a) * Math.min(VW, VH) * .34;
      g.save(); g.translate(cx, cy); g.rotate(a); g.fillStyle = '#ffe066'; g.strokeStyle = '#000'; g.lineWidth = 3; g.beginPath(); g.moveTo(22, 0); g.lineTo(-10, -14); g.lineTo(-4, 0); g.lineTo(-10, 14); g.closePath(); g.stroke(); g.fill(); g.restore();
      g.font = 'bold 12px system-ui,sans-serif'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.strokeStyle = 'rgba(0,0,0,.7)'; g.lineWidth = 3; const tx = (TP.gps.nome || '') + ' · ' + Math.round(d / 10) + 'm'; g.strokeText(tx, cx, cy + 28); g.fillText(tx, cx, cy + 28);
    } else if (!TP.missao && !TP.gps.carro) TP.gps = null;
  }
  // indicador de prisão chegando
  if (TP.pegando > 0) { g.fillStyle = 'rgba(0,0,0,.5)'; rr(VW / 2 - 80, VH * .7, 160, 14, 7); g.fill(); g.fillStyle = '#ef4444'; rr(VW / 2 - 80, VH * .7, 160 * clamp(TP.pegando / 1.4, 0, 1), 14, 7); g.fill(); g.font = 'bold 13px system-ui'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText('A polícia está te pegando!', VW / 2, VH * .7 - 10); }
};

function desenharJogador(tempo) {
  const E = TP.E, f = TP.forma(), s = (f === 'gigante' || E.trap.gigante ? 2.4 : f === 'mini' ? .55 : 1.12);
  if (f === 'invisivel') { g.save(); g.globalAlpha = .25; }
  desenharPessoa(J, { roupa: E.visual.roupa, pele: E.visual.pele, cabelo: E.visual.cabelo || '#2b1a10', chapeu: E.visual.chapeu, calca: E.visual.calca || '#1f2937', estilo: E.visual.estilo || 'curto', sapato: E.visual.sapato || '#f5f5f5', oculos: E.visual.oculos, estampa: '#ffe066', escala: s, anda: J.anda, dir: J.ang, pato: f === 'pato', fantasma: f === 'fantasma' || E.trap.voar, brilho: '#ffffff' });
  if (f === 'invisivel') g.restore();
  if (f === 'turbo') TP.particulas(J.x, J.y, '#7df9ff', 1, 1, .4, 4);
  // seta em cima do jogador
  const yy = J.y - 52 * s - 6 + Math.sin(tempo * 4) * 3; g.fillStyle = '#ffe066'; g.beginPath(); g.moveTo(J.x - 6, yy); g.lineTo(J.x + 6, yy); g.lineTo(J.x, yy + 8); g.fill();
}

/* ---------------- minimapa (no celular) ---------------- */
TP.desenharMapa = function (canvas, toque) {
  const c = canvas.getContext('2d'), S = canvas.width, k = S / MUNDO;
  c.fillStyle = '#1b1f27'; c.fillRect(0, 0, S, S);
  for (let ty = 0; ty < N; ty++) for (let tx = 0; tx < N; tx++) {
    const t = tiles[ty * N + tx]; c.fillStyle = t === RUA ? '#4b5060' : t === CALC ? '#80838c' : t === SOL ? '#9a8f84' : t === AGUA ? '#2f7fc1' : t === PRACA ? '#d9c7a7' : '#4f8a43';
    c.fillRect(tx * T * k, ty * T * k, T * k + .6, T * k + .6);
  }
  c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const b of W.predios) if (b.lugar) { c.font = Math.round(S / 30) + 'px system-ui,"Segoe UI Emoji",sans-serif'; c.fillText(b.lugar.emoji, (b.x + b.w / 2) * k, (b.y + b.h / 2) * k); }
  if (TP.gps) { c.strokeStyle = '#ffe066'; c.lineWidth = 3; c.beginPath(); c.arc(TP.gps.x * k, TP.gps.y * k, 9, 0, 7); c.stroke(); }
  for (const p of W.policiais) { c.fillStyle = '#3b82f6'; c.fillRect(p.x * k - 2, p.y * k - 2, 4, 4); }
  for (const car of W.carros) if (car.perseguidor) { c.fillStyle = '#ef4444'; c.fillRect(car.x * k - 3, car.y * k - 3, 6, 6); }
  c.save(); c.translate(J.x * k, J.y * k); c.rotate(J.ang); c.fillStyle = '#ff4fa3'; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(10, 0); c.lineTo(-7, -7); c.lineTo(-3, 0); c.lineTo(-7, 7); c.closePath(); c.fill(); c.stroke(); c.restore();
};
TP.lugarMaisPerto = (x, y) => { let m = null, dm = Infinity; for (const b of W.predios) if (b.lugar) { const d = dist(x, y, b.x + b.w / 2, b.y + b.h / 2); if (d < dm) { dm = d; m = b; } } return dm < 160 ? m : null; };
TP.predioAleatorio = filtro => pick(W.predios.filter(filtro || (b => b.tipo === 'casa' || b.tipo === 'apto')));
})();
