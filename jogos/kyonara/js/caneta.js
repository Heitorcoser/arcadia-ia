/* A mão que risca. Tudo no jogo é uma lista de riscos anotados ponto por ponto, sem forma preenchida e sem régua.
   Cada desenho tem três versões tortas, trocadas poucas vezes por segundo. */
let c, V = 0, papel = '#000', tinta = '#fff'; export const mao = { calma: false, u: 1, vao: 0 }; // u: quantas unidades do mundo valem um ponto da tela
const h = (a, b, v) => { let n = (a * 374761393 + b * 668265263 + v * 1442695041) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); n ^= n >>> 16; return ((n >>> 0) / 4294967295) * 2 - 1; };
export const sorte = (a, b = 0) => h(a, b, 77), ctx = () => c, cor = () => tinta, fundo = () => papel;
export function comeca(x, t, inv) { c = x; V = mao.calma ? 0 : Math.floor(t * 4.6); papel = inv ? '#fff' : '#000'; tinta = inv ? '#000' : '#fff'; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = tinta; c.fillStyle = papel; }
/* põe o risco num caminho: pedaços de uns 13, cada ponto sai até 1 do lugar, barriga leve, às vezes a caneta falha */
function traça(A, B, p, s, v, t, falha, barriga, passo) {
  let k0 = 0, x0 = p[0] + h(s, 1, v) * t, y0 = p[1] + h(s, 2, v) * t; A.moveTo(x0, y0); const N = p.length - 2; for (let i = 0; i < N; i += 2) {
    const x = p[i], y = p[i + 1], X = p[i + 2], Y = p[i + 3], d = Math.hypot(X - x, Y - y) || 1, n = Math.max(1, Math.round(d / passo)), nx = -(Y - y) / d, ny = (X - x) / d, b = h(s * 31 + i, 7, v) * Math.min(d * .02, 3) * barriga;
    for (let k = 1; k <= n; k++) { const u = k / n, q = Math.sin(u * Math.PI) * b, a = x + (X - x) * u + nx * q + h(s * 13 + i * 5 + k, 1, v) * t, e = y + (Y - y) * u + ny * q + h(s * 17 + i * 5 + k, 2, v) * t; k0++; if (falha && k0 > 1 && Math.abs(h(s, k0 + 40, v)) > 1 - falha) A.moveTo(a, e); else A.lineTo(a, e); if (B && Math.abs(h(s + 5, k0, v)) > .955) { B.moveTo(x0, y0); B.lineTo(a, e); } x0 = a; y0 = e; }
  }
}
/* risco solto, feito na hora (para o que se mexe) */
export function risco(p, s = 1, { w = 1.7, t = .8, falha = 0, barriga = .6, passo = 14 } = {}) { const u = mao.u; c.beginPath(); traça(c, null, p, s, (V + (s & 7)) % 3, t * u, falha, barriga, passo * u); c.lineWidth = w * u + mao.vao * u; c.stroke(); }
/* tampa: apaga o que está atrás, sem contorno */
export function tampa(p) { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fillStyle = papel; c.fill(); }
/* desenho parado: guarda as três versões prontas. lista: [pontos] ou [pontos, grossura]; o.tampa: contorno que apaga o fundo */
export function desenho(lista, o = {}) {
  const s0 = o.s || 1; let G = null, uG = 0; const faz = u => { uG = u; G = [0, 1, 2].map(v => { const m = new Map(); lista.forEach((q, i) => { const [p, w] = Array.isArray(q[0]) ? q : [q, o.w || 1.6]; let g = m.get(w); if (!g) m.set(w, g = [new Path2D(), new Path2D()]); traça(g[0], g[1], p, s0 * 97 + i * 3, v, (o.t ?? .8) * u, o.falha ?? (p.length > 14 ? .02 : 0), .7, 14 * u); }); return [...m]; }); };
  const T = o.tampa && (Array.isArray(o.tampa[0]) ? o.tampa : [o.tampa]).map(q => { const P = new Path2D(); P.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) P.lineTo(q[i], q[i + 1]); P.closePath(); return P; });
  return (x = 0, y = 0, e = 1, g = 0, fase = 0) => { const u = mao.u / (typeof e === 'number' ? e : Math.abs(e[1])); if (Math.abs(u - uG) > uG * .2) faz(u); c.save(); c.translate(x, y); if (g) c.rotate(g); if (e !== 1) typeof e === 'number' ? c.scale(e, e) : c.scale(e[0], e[1]); if (T) { c.fillStyle = papel; for (const q of T) c.fill(q); } for (const [w, [a, b]] of G[(V + s0 + fase) % 3]) { c.lineWidth = (w + mao.vao) * u; c.stroke(a); c.lineWidth = (w * 1.55 + mao.vao) * u; c.stroke(b); } c.restore(); };
}
export function com(x, y, g, e, fn) { c.save(); c.translate(x, y); if (g) c.rotate(g); if (e !== 1) typeof e === 'number' ? c.scale(e, e) : c.scale(e[0], e[1]); fn(); c.restore(); }

/* desenha duas vezes: antes em preto e mais grosso, para o que está atrás não encostar no traço */
export function solto(fn, vao = 7) { mao.vao = vao; c.strokeStyle = papel; fn(); mao.vao = 0; c.strokeStyle = tinta; fn(); }
/* cobre tudo de preto, menos o que está dentro de p */
export function furo(p, m) { c.beginPath(); c.rect(-60, -60, m.W + 120, m.H + 120); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fillStyle = papel; c.fill('evenodd'); }
