/* A caneta. Tudo no jogo é linha branca em fundo preto (ou o contrário), torta e tremendo um pouco. */
export let c = null, L = 0, A = 0;                        // contexto, largura e altura em unidades de tela
let quadro = 0, conta = 0, papel = '#000', tinta = '#fff', avesso = false;
export const caneta = { trem: 1, calmo: false };          // trem: quanto a mão treme agora
export function usa(ctx) { c = ctx; }
export function tela(l, a) { L = l; A = a; }
export function comeca(t, inv) {
  const q = Math.floor(t * (caneta.calmo ? 0 : 8)); quadro = q % 97; conta = 0; avesso = !!inv; papel = inv ? '#fff' : '#000'; tinta = inv ? '#000' : '#fff';
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = papel; c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = tinta; c.fillStyle = tinta;
}
/* troca tinta e papel por um instante (botão apertado) */
export function avesso_(fn) { [papel, tinta] = [tinta, papel]; c.strokeStyle = tinta; c.fillStyle = tinta; fn(); [papel, tinta] = [tinta, papel]; c.strokeStyle = tinta; c.fillStyle = tinta; }
export const corPapel = () => papel, corTinta = () => tinta, eAvesso = () => avesso;
/* número torto, sempre o mesmo para o mesmo lugar no mesmo quadro */
export function torto(a, b = 0) { let n = (a * 374761393 + b * 668265263 + quadro * 2147483647) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); n ^= n >>> 16; return ((n >>> 0) / 4294967295) * 2 - 1; }
export function fixo(a, b = 0) { let n = (a * 374761393 + b * 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); n ^= n >>> 16; return ((n >>> 0) / 4294967295) * 2 - 1; }
/* risca uma linha quebrada. p = [x,y,x,y...]; w grossura; j tremor; s semente; fecha; cheio pinta por dentro com a cor do papel */
export function risca(p, { w = 2.2, j = .9, s = 0, fecha = false, cheio = 0, passo = 30, tr = 0, halo = 0 } = {}) {
  const n = p.length >> 1; if (n < 2) return; if (!s) s = 7000 + conta++; const J = j * caneta.trem; let k = 0;
  c.beginPath();
  const x0 = p[0] + torto(s, 0) * J, y0 = p[1] + torto(s, 1) * J; c.moveTo(x0, y0); let ax = p[0], ay = p[1];
  for (let i = 1; i <= n - (fecha ? 0 : 1); i++) {
    const q = i % n, bx = p[q * 2], by = p[q * 2 + 1], d = Math.abs(bx - ax) + Math.abs(by - ay), m = d > passo * 1.6 ? Math.min(40, Math.round(d / passo)) : 1;
    for (let z = 1; z < m; z++) { k++; c.lineTo(ax + (bx - ax) * z / m + torto(s, k * 2 + 50) * J * .8, ay + (by - ay) * z / m + torto(s, k * 2 + 51) * J * .8); }
    if (fecha && i === n) c.closePath(); else c.lineTo(bx + torto(s, i * 2 + 900) * J, by + torto(s, i * 2 + 901) * J); ax = bx; ay = by;
  }
  if (cheio) { c.fillStyle = cheio === 2 ? tinta : papel; c.fill(); c.fillStyle = tinta; }
  if (halo) { c.strokeStyle = papel; c.lineWidth = w + halo * 2; c.stroke(); c.strokeStyle = tinta; }
  if (w) { if (tr) c.setLineDash([tr, tr * 1.3]); c.lineWidth = w; c.stroke(); if (tr) c.setLineDash([]); }
}
export const roda = (x, y, rx, ry = rx, n = 9, g = 0, s = 1) => { const p = []; for (let i = 0; i < n; i++) { const a = g + i / n * Math.PI * 2, e = 1 + fixo(s, i) * .06; p.push(x + Math.cos(a) * rx * e, y + Math.sin(a) * ry * e); } return p; };
export const arco = (x, y, rx, ry, a0, a1, n = 6) => { const p = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push(x + Math.cos(a) * rx, y + Math.sin(a) * ry); } return p; };
export function com(x, y, g, e, fn) { c.save(); c.translate(x, y); if (g) c.rotate(g); if (e !== 1) typeof e === 'number' ? c.scale(e, e) : c.scale(e[0], e[1]); fn(); c.restore(); }

/* ---------- letra própria: um risco só, meio torta de propósito. 4 de largura por 6 de altura */
const G = {
  A: '06 13 20 33 46;04 45', B: '00 06 45 44 03;02 32 31 00', C: '41 20 02 04 26 45', D: '00 06 26 44 42 20 00', E: '40 00 06 46;03 33', F: '41 00 06;03 33', G: '41 20 02 04 26 45 43 23', H: '00 06;41 46;03 43', I: '10 16', J: '30 35 16 04', K: '00 06;40 03 46', L: '00 05 46', M: '06 00 23 40 46', N: '06 00 46 40', O: '20 02 04 26 44 42 20', P: '06 00 30 42 33 03', Q: '20 02 04 26 44 42 20;24 47', R: '06 00 30 42 33 03 46', S: '41 20 01 02 43 45 26 05', T: '00 41;21 26', U: '00 04 26 45 41', V: '00 26 41', W: '00 16 23 36 40', X: '00 46;40 06', Y: '00 23 41;23 16', Z: '00 41 05 46',
  0: '10 01 05 16 26 35 31 20 10', 1: '02 20 26;06 46', 2: '02 20 41 05 46', 3: '00 40 22 44 26 05', 4: '30 04 44;32 36', 5: '40 00 02 33 45 26 05', 6: '31 03 05 26 44 33 03', 7: '00 41 16', 8: '20 01 43 45 26 05 03 41 20', 9: '16 43 41 20 01 03 33 42',
  '!': '20 23;26 25', '?': '01 20 42 23 24;26 25', '.': '15 16', ',': '15 06', ':': '12 13;15 16', '-': '13 33', "'": '20 12', '%': '40 06;00 11;35 46', '+': '21 25;03 43', '/': '40 06', '(': '30 12 14 36', ')': '10 32 34 16', '×': '02 45;42 05', '=': '02 42;04 44', '>': '01 33 05', '<': '41 13 45', '·': '13 23', '…': '05 06;25 26;45 46', '♪': '15 26 30 41', '_': '06 46', '"': '10 12;30 32',
};
const LARG = { 0: 3.2, I: 2, '!': 3, '.': 2, ',': 2, ':': 2, "'": 2, '1': 4, M: 4.6, W: 4.8, '…': 5, ' ': 2.6, '(': 3.4, ')': 3.4, '-': 4 };
const ACENTO = { '\u0301': '1.4-1 2.8-2.4', '\u0300': '2.6-1 1.2-2.4', '\u0302': '1-1 2-2.4 3.2-1', '\u0303': '.6-1.2 1.6-2 2.6-1.2 3.6-2', '\u0327': '26 2.6,7 1.6,7.8', '\u0308': '1-1 1-1.6;3-1 3-1.6' };
const le = t => t.split(';').map(r => r.trim().split(' ').map(q => { if (q.includes(',')) return q.split(',').map(Number); const m = q.match(/^([\d.]+?)(-[\d.]+)$/); return m ? [+m[1], +m[2]] : [+q[0], +q.slice(1)]; }).flat());
const GL = {}; for (const k in G) GL[k] = le(G[k]); const AC = {}; for (const k in ACENTO) AC[k] = le(ACENTO[k]);
const parte = new Map(); const sep = t => { let r = parte.get(t); if (!r) { r = []; for (const ch of String(t).toUpperCase().normalize('NFD')) { if (AC[ch] && r.length) r[r.length - 1].a.push(ch); else r.push({ k: ch, a: [] }); } if (parte.size > 900) parte.clear(); parte.set(t, r); } return r; };
export const largura = (t, tam, esp = 1.5) => { let x = 0; for (const g of sep(t)) x += (LARG[g.k] ?? 4) + esp; return Math.max(0, x - esp) * tam / 6; };
/* escreve; ali: -1 esquerda, 0 meio, 1 direita. y é o pé da letra */
export function escreve(t, x, y, tam, { ali = 0, w = 0, j = .8, s = 3, esp = 1.5, danca = 0, fase = 0, halo = 0 } = {}) {
  if (halo) { const a = tinta; tinta = papel; c.strokeStyle = papel; escreve(t, x, y, tam, { ali, w: (w || Math.max(1.3, tam * .075)) + halo * 2, j, s, esp, danca, fase }); tinta = a; c.strokeStyle = tinta; }
  const e = tam / 6; let px = x - (ali + 1) / 2 * largura(t, tam, esp), i = 0; w = w || Math.max(1.3, tam * .075);
  for (const g of sep(t)) {
    const l = LARG[g.k] ?? 4, dy = danca ? Math.sin(fase * 6.283 + i * .9) * danca : 0, gl = GL[g.k];
    if (gl) for (let r = 0; r < gl.length; r++) { const q = gl[r], p = []; for (let z = 0; z < q.length; z += 2) p.push(px + (q[z] + fixo(i * 7 + r, z) * .13) * e, y - tam + dy + (q[z + 1] + fixo(i * 7 + r, z + 1) * .13) * e); risca(p, { w, j, s: s * 131 + i * 9 + r + 1, passo: 60 }); }
    for (const a of g.a) for (const q of AC[a]) { const p = []; for (let z = 0; z < q.length; z += 2) p.push(px + q[z] * e, y - tam + dy + q[z + 1] * e); risca(p, { w, j, s: s * 131 + i * 9 + 8, passo: 60 }); }
    px += (l + esp) * e; i++;
  }
  return px;
}
export function quebra(t, tam, max) { const o = []; let l = ''; for (const p of t.split(' ')) { const n = l ? l + ' ' + p : p; if (l && largura(n, tam) > max) { o.push(l); l = p; } else l = n; } if (l) o.push(l); return o; }
