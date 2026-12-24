/* Regras do xadrez: lances legais, FEN, notação e fim de jogo. Usado na página e no worker (motor.js). */
(function (raiz) {
'use strict';
const INICIAL = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

const N = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
const B = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const R = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const K = [...B, ...R];

const branca = p => p === p.toUpperCase();
const cor = p => (branca(p) ? 'w' : 'b');
const dentro = (x, y) => x >= 0 && x < 8 && y >= 0 && y < 8;
const casa = i => 'abcdefgh'[i & 7] + (8 - (i >> 3));
const indice = s => 'abcdefgh'.indexOf(s[0]) + (8 - +s[1]) * 8;

function lerFen(fen) {
  const [t, vez, roque, ep, meio, num] = fen.split(' ');
  const b = [];
  for (const c of t.replaceAll('/', '')) /\d/.test(c) ? b.push(...Array(+c).fill('')) : b.push(c);
  return { b, vez, roque: roque === '-' ? '' : roque, ep: ep === '-' ? -1 : indice(ep), meio: +meio, num: +num };
}

function escreverFen(p) {
  let t = '';
  for (let y = 0; y < 8; y++) {
    let v = 0;
    for (let x = 0; x < 8; x++) {
      const c = p.b[y * 8 + x];
      if (!c) v++;
      else { if (v) t += v; v = 0; t += c; }
    }
    if (v) t += v;
    if (y < 7) t += '/';
  }
  return `${t} ${p.vez} ${p.roque || '-'} ${p.ep < 0 ? '-' : casa(p.ep)} ${p.meio} ${p.num}`;
}

function atacada(b, i, por) {
  const x = i & 7, y = i >> 3;
  const eh = (px, py, tipos) => {
    if (!dentro(px, py)) return false;
    const c = b[py * 8 + px];
    return !!c && cor(c) === por && tipos.includes(c.toLowerCase());
  };
  const d = por === 'w' ? 1 : -1; // peão atacante está nesta direção
  if (eh(x - 1, y + d, 'p') || eh(x + 1, y + d, 'p')) return true;
  if (N.some(([a, c]) => eh(x + a, y + c, 'n'))) return true;
  if (K.some(([a, c]) => eh(x + a, y + c, 'k'))) return true;
  for (const [dirs, tipos] of [[B, 'bq'], [R, 'rq']])
    for (const [a, c] of dirs) {
      let px = x + a, py = y + c;
      while (dentro(px, py) && !b[py * 8 + px]) { px += a; py += c; }
      if (eh(px, py, tipos)) return true;
    }
  return false;
}

const outro = c => (c === 'w' ? 'b' : 'w');
const emXeque = (p, c = p.vez) => atacada(p.b, p.b.indexOf(c === 'w' ? 'K' : 'k'), outro(c));

function aplicar(p, m) {
  const b = [...p.b];
  const peca = b[m.de], tipo = peca.toLowerCase();
  const captura = !!b[m.para] || m.ep;
  b[m.para] = m.promo ? (p.vez === 'w' ? m.promo.toUpperCase() : m.promo) : peca;
  b[m.de] = '';
  if (m.ep) b[m.para + (p.vez === 'w' ? 8 : -8)] = '';
  if (m.roque) {
    const base = m.de & 56;
    const [de, para] = m.roque === 'k' ? [base + 7, base + 5] : [base, base + 3];
    b[para] = b[de]; b[de] = '';
  }
  let roque = p.roque;
  const tira = { 60: 'KQ', 4: 'kq', 63: 'K', 56: 'Q', 7: 'k', 0: 'q' };
  for (const i of [m.de, m.para]) for (const c of tira[i] ?? '') roque = roque.replace(c, '');
  return {
    b, roque, vez: outro(p.vez),
    ep: tipo === 'p' && Math.abs(m.para - m.de) === 16 ? (m.de + m.para) / 2 : -1,
    meio: tipo === 'p' || captura ? 0 : p.meio + 1,
    num: p.num + (p.vez === 'b' ? 1 : 0),
  };
}

/** Lances sem conferir se o próprio rei fica em xeque (rápido, para o motor). */
function quaseLegais(p) {
  const r = [], { b, vez } = p;
  for (let i = 0; i < 64; i++) {
    const c = b[i];
    if (!c || cor(c) !== vez) continue;
    const x = i & 7, y = i >> 3, tipo = c.toLowerCase();
    if (tipo === 'p') {
      const d = vez === 'w' ? -1 : 1, ini = vez === 'w' ? 6 : 1, fim = vez === 'w' ? 0 : 7;
      const add = (para, extra = {}) => {
        if (para >> 3 === fim) for (const promo of 'qrbn') r.push({ de: i, para, promo, ...extra });
        else r.push({ de: i, para, ...extra });
      };
      const f = i + 8 * d;
      if (!b[f]) { add(f); if (y === ini && !b[f + 8 * d]) add(f + 8 * d); }
      for (const dx of [-1, 1]) if (dentro(x + dx, y + d)) {
        const a = f + dx;
        if (b[a] ? cor(b[a]) !== vez : false) add(a);
        else if (a === p.ep) add(a, { ep: true });
      }
      continue;
    }
    const dirs = { n: N, b: B, r: R, q: K, k: K }[tipo], longo = 'brq'.includes(tipo);
    for (const [dx, dy] of dirs) {
      let px = x + dx, py = y + dy;
      while (dentro(px, py)) {
        const a = py * 8 + px;
        if (b[a]) { if (cor(b[a]) !== vez) r.push({ de: i, para: a }); break; }
        r.push({ de: i, para: a });
        if (!longo) break;
        px += dx; py += dy;
      }
    }
    if (tipo === 'k' && !emXeque(p)) {
      const inim = outro(vez), [k, q] = vez === 'w' ? 'KQ' : 'kq';
      if (p.roque.includes(k) && !b[i + 1] && !b[i + 2] && !atacada(b, i + 1, inim)) r.push({ de: i, para: i + 2, roque: 'k' });
      if (p.roque.includes(q) && !b[i - 1] && !b[i - 2] && !b[i - 3] && !atacada(b, i - 1, inim)) r.push({ de: i, para: i - 2, roque: 'q' });
    }
  }
  return r;
}

const lances = p => quaseLegais(p).filter(m => !emXeque(aplicar(p, m), p.vez));

function comSan(p) {
  const todos = lances(p);
  return todos.map(m => {
    const tipo = p.b[m.de].toUpperCase();
    let s;
    if (m.roque) s = m.roque === 'k' ? 'O-O' : 'O-O-O';
    else {
      const cap = p.b[m.para] || m.ep ? 'x' : '';
      if (tipo === 'P') s = (cap ? casa(m.de)[0] + 'x' : '') + casa(m.para) + (m.promo ? '=' + m.promo.toUpperCase() : '');
      else {
        const riv = todos.filter(o => o.de !== m.de && o.para === m.para && p.b[o.de] === p.b[m.de]);
        let dis = '';
        if (riv.length) {
          if (!riv.some(o => (o.de & 7) === (m.de & 7))) dis = casa(m.de)[0];
          else if (!riv.some(o => o.de >> 3 === m.de >> 3)) dis = casa(m.de)[1];
          else dis = casa(m.de);
        }
        s = tipo + dis + cap + casa(m.para);
      }
    }
    const q = aplicar(p, m);
    if (emXeque(q)) s += lances(q).length ? '+' : '#';
    return { ...m, san: s, uci: casa(m.de) + casa(m.para) + (m.promo ?? '') };
  });
}

/** Aceita SAN (com ou sem +/#/!), UCI e 0-0. Devolve o lance legal ou null. */
function interpretar(p, texto) {
  const limpa = s => s.replace(/[+#!?\s]/g, '').replaceAll('0', 'O');
  const t = limpa(String(texto).replace(/^\d+\.+\s*/, ''));
  const legais = comSan(p);
  return legais.find(m => limpa(m.san) === t)
    ?? legais.find(m => limpa(m.san).replace('=', '') === t.replace('=', ''))
    ?? legais.find(m => m.uci === String(texto).trim().toLowerCase()) ?? null;
}

const chave = fen => fen.split(' ').slice(0, 4).join(' ');
/** fens: todas as posições da partida, da inicial à atual. */
function resultado(fens) {
  const p = lerFen(fens.at(-1));
  if (!lances(p).length)
    return emXeque(p) ? { placar: p.vez === 'w' ? '0-1' : '1-0', motivo: 'xeque-mate' } : { placar: '1/2-1/2', motivo: 'afogamento' };
  if (p.meio >= 100) return { placar: '1/2-1/2', motivo: 'regra dos 50 lances' };
  if (fens.filter(f => chave(f) === chave(fens.at(-1))).length >= 3) return { placar: '1/2-1/2', motivo: 'tripla repetição' };
  const resto = p.b.filter(c => c && !'kK'.includes(c));
  if (!resto.length || (resto.length === 1 && 'bnBN'.includes(resto[0]))) return { placar: '1/2-1/2', motivo: 'material insuficiente' };
  return null;
}

raiz.Regras = { INICIAL, lerFen, escreverFen, casa, cor, outro, atacada, emXeque, aplicar, quaseLegais, lances, comSan, interpretar, resultado, chave };
})(typeof self !== 'undefined' ? self : globalThis);
