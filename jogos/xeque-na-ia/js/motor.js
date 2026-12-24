/* Robô da casa e treinador. Roda num worker para a tela nunca travar.
   Mensagens: {id, tipo:'analisar', fen, ms, prof} -> {id, lances:[{san, uci, nota, resposta}]} do melhor para o pior.
   nota: em centésimos de peão, do ponto de vista de quem joga. */
'use strict';
importScripts('regras.js' + self.location.search);
const { lerFen, aplicar, quaseLegais, comSan, emXeque, casa } = self.Regras;
const VALOR = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
const MATE = 100000;
let limite = 0, nos = 0;

function avaliar(p) {
  let s = 0, pecas = 0;
  for (const c of p.b) if (c && !'pPkK'.includes(c)) pecas++;
  const final = pecas <= 6;
  for (let i = 0; i < 64; i++) {
    const c = p.b[i]; if (!c) continue;
    const t = c.toLowerCase(), w = c !== t, x = i & 7, y = w ? 7 - (i >> 3) : i >> 3; // y: 0 é a própria primeira fileira
    const centro = 3.5 - Math.max(Math.abs(x - 3.5), Math.abs(y - 3.5));
    let v = VALOR[t];
    if (t === 'p') v += y * (final ? 14 : 4) + (x > 1 && x < 6 ? y * 4 : 0);
    else if (t === 'n') v += centro * 12 - (y === 0 ? 14 : 0);
    else if (t === 'b') v += centro * 7 - (y === 0 ? 12 : 0);
    else if (t === 'r') v += y === 6 ? 18 : x > 2 && x < 5 ? 6 : 0;
    else if (t === 'q') v += centro * 3;
    else v += final ? centro * 14 : y === 0 && (x > 5 || x < 3) ? 32 : -y * 22;
    s += w ? v : -v;
  }
  return p.vez === 'w' ? s : -s;
}
const ganho = (p, m) => (p.b[m.para] ? 10 * VALOR[p.b[m.para].toLowerCase()] - VALOR[p.b[m.de].toLowerCase()] / 10 : m.ep ? 1000 : 0) + (m.promo === 'q' ? 9000 : 0);
const ordenar = (p, ms) => ms.map(m => [ganho(p, m), m]).sort((a, b) => b[0] - a[0]).map(x => x[1]);

function quieta(p, a, b, d) {
  if ((++nos & 1023) === 0 && Date.now() > limite) throw 'tempo';
  const v = avaliar(p);
  if (v >= b || d <= 0) return v;
  if (v > a) a = v;
  for (const m of ordenar(p, quaseLegais(p).filter(m => p.b[m.para] || m.ep || m.promo === 'q'))) {
    const q = aplicar(p, m); if (emXeque(q, p.vez)) continue;
    const n = -quieta(q, -b, -a, d - 1);
    if (n >= b) return n;
    if (n > a) a = n;
  }
  return a;
}
function buscar(p, d, a, b, dist, linha) {
  if ((++nos & 1023) === 0 && Date.now() > limite) throw 'tempo';
  if (p.meio >= 100) return 0;
  if (d <= 0) return quieta(p, a, b, 6);
  let melhor = -Infinity;
  for (const m of ordenar(p, quaseLegais(p))) {
    const q = aplicar(p, m); if (emXeque(q, p.vez)) continue;
    const n = -buscar(q, d - 1, -b, -a, dist + 1);
    if (n > melhor) { melhor = n; if (linha) linha.m = m; }
    if (n > a) a = n;
    if (a >= b) break;
  }
  if (melhor === -Infinity) return emXeque(p) ? -MATE + dist : 0;
  return melhor;
}

function analisar({ fen, ms = 1200, prof = 3 }) {
  const p = lerFen(fen);
  let r = comSan(p).map(m => ({ m, san: m.san, uci: m.uci, nota: 0, resposta: null }));
  const responder = (q, m) => (m ? { de: casa(m.de), para: casa(m.para), peca: q.b[m.de], captura: q.b[m.para] || (m.ep ? 'p' : '') } : null);
  const fim = Date.now() + ms;
  for (let d = 1; d <= prof; d++) {
    limite = d === 1 ? Infinity : fim; // a profundidade 1 sempre termina
    try {
      const nova = r.map(x => {
        const q = aplicar(p, x.m), linha = {};
        const nota = -buscar(q, d - 1, -Infinity, Infinity, 1, linha);
        return { ...x, nota, resposta: responder(q, linha.m) ?? x.resposta };
      });
      r = nova.sort((a, b) => b.nota - a.nota);
    } catch (e) { if (e !== 'tempo') throw e; break; }
    if (Math.abs(r[0]?.nota) > MATE - 50) break;
  }
  return r.map(({ san, uci, nota, resposta }) => ({ san, uci, nota, resposta }));
}
self.onmessage = e => {
  try { self.postMessage({ id: e.data.id, agora: avaliar(lerFen(e.data.fen)), lances: analisar(e.data) }); }
  catch (er) { self.postMessage({ id: e.data.id, erro: String(er) }); }
};
