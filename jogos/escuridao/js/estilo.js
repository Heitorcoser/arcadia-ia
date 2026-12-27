// Escuridão · estilo: o jogo inteiro em 5 cores, com traço torto feito "à mão". Preto, branco e dois roxos são o mundo. O verde é dela.
'use strict';
const TR = { k: '#000000', a: '#221a34', b: '#423462', w: '#ffffff', v: '#08d022' };
const CORACOES = { forca: '#ff8a2a', det: '#ff2f4a', esp: '#5fd4ff' }; // a única exceção: cada alma tem a sua cor
const LETRA = { fraca: '#a497c9', off: '#645388' }; // só para texto: o roxo da paleta não dá leitura no preto
Pintura.B = Pintura.B.map(() => 8); // nada de pontilhado: a sombra é tudo ou nada
// sorteio só dos desenhos, para não mexer no sorteio dos ataques
let _sd = 1; function semearD(n) { _sd = n | 0; }
function RD() { _sd = (_sd + 0x6D2B79F5) | 0; let t = Math.imul(_sd ^ (_sd >>> 15), 1 | _sd); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
FX.tq = 0; // relógio do traço: a linha treme poucas vezes por segundo, como desenho refeito a cada quadro
const quadroT = (f = 4, d = 0) => FX.calmo ? 0 : Math.floor(FX.tq * f + d) % 3;

// ---------- 5 cores ----------
const _classe = new Map();
function qual(r, g, b) { const M = Math.max(r, g, b), m = Math.min(r, g, b), l = (r * .3 + g * .59 + b * .11) / 255, s = M ? (M - m) / M : 0; return l > .74 && s < .45 ? 'w' : s > .55 && M > 200 && (r > b * 1.6 || g > r * 1.3) ? 'v' : l > .36 ? 'b' : l > .16 ? 'a' : 'k'; }
const _fixas = new Set([...Object.values(TR), ...Object.values(CORACOES)].map(cor));
function traco5(u) { let c = _classe.get(u); if (c === undefined) { c = _fixas.has(u) ? u : cor(TR[qual(u & 255, (u >> 8) & 255, (u >> 16) & 255)]); _classe.set(u, c); } return c; }
const _css = new Map(), _livres = new Set([...Object.values(TR), ...Object.values(LETRA), ...Object.values(CORACOES)]);
function css5(c) {
  if (typeof c !== 'string' || c[0] !== '#' || _livres.has(c)) return c; let v = _css.get(c); if (v) return v; let h = c.slice(1); if (h.length < 6) h = [...h].map(x => x + x).join('');
  const n = parseInt(h.slice(0, 6), 16), hx = '#' + h.slice(0, 6), vm = (n >> 16) > 150 && ((n >> 8) & 255) < (n >> 16) * .5 && (n & 255) < (n >> 16) * .62;
  if (vm) v = h.length > 6 ? TR.b : TR.w; else v = // vermelho de aviso: branco no traço, roxo na mancha
    (_livres.has(hx) ? hx : TR[qual(n >> 16, (n >> 8) & 255, n & 255)]) + h.slice(6); _css.set(c, v); return v;
}
// tudo que for pintado na tela do jogo passa por aqui e sai em uma das 5 cores
for (const k of ['fillStyle', 'strokeStyle']) { const d = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, k); Object.defineProperty(ctx, k, { get() { return d.get.call(this); }, set(v) { d.set.call(this, css5(v)); } }); }

// ---------- traço torto ----------
const _tortos = new Map();
const onda = (x, s) => { const i = Math.floor(x), f = suave(x - i); return mix(hash(i, s), hash(i + 1, s), f) - .5; };
function mapaTorto(w, h, s, f) { // de onde vem cada ponto: a imagem inteira entorta um pouquinho, sem borrar
  const ch = w + '_' + h + '_' + s + '_' + f; let m = _tortos.get(ch); if (m) return m; m = new Int32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = x + Math.round((onda(y / 8, s) + onda((y + x) / 15, s + 7)) * f), Y = y + Math.round((onda(x / 10, s + 3) + onda((x - y) / 17, s + 9)) * f); m[y * w + x] = lim(Y, 0, h - 1) * w + lim(X, 0, w - 1); }
  _tortos.set(ch, m); return m;
}
Object.assign(Pintura.prototype, {
  entorta(s = 0, f = 2) { const m = mapaTorto(this.w, this.h, s, f), a = this.b.slice(), b = this.b; for (let i = 0; i < b.length; i++) b[i] = a[m[i]]; return this; },
  // contorno de caneta: falha num ponto, engrossa em outro
  caneta(c = TR.w, s = 0) {
    c = cor(c); const { w, h, b } = this, m = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (b[i]) continue; if ((x && b[i - 1]) || (x < w - 1 && b[i + 1]) || (y && b[i - w]) || (y < h - 1 && b[i + w])) m.push(i); }
    for (const i of m) { const x = i % w, y = i / w | 0; if (hash(x, y, s) > .985) continue; b[i] = c; if (onda((x + y) / 9, s + 2) > .3 && x < w - 1 && !b[i + 1]) b[i + 1] = c; } return this;
  },
  traca(s = 0, f = 2, fora = TR.w) { const b = this.b; for (let i = 0; i < b.length; i++) if (b[i]) b[i] = traco5(b[i]); if (f) this.entorta(s, f); if (fora) this.caneta(fora, s); return this; },
  // risco: linha que passa pelos pontos, sempre um pouco fora do lugar
  risco(pts, c = TR.w, e = 1, t = 1) { let [x, y] = pts[0]; for (let i = 1; i < pts.length; i++) { const [X, Y] = pts[i], d = dist(x, y, X, Y), n = Math.max(1, Math.round(d / 13)); let a = x, b = y; for (let k = 1; k <= n; k++) { const q = k / n, u = k === n ? X : mix(x, X, q) + (RD() - .5) * 2 * t, v = k === n ? Y : mix(y, Y, q) + (RD() - .5) * 2 * t; this.lin(a, b, u, v, c, e); a = u; b = v; } x = X; y = Y; } return this; },
  // forma: polígono cheio com contorno torto
  forma(pts, f = TR.k, c = TR.w, e = 1, t = 1) {
    const q = []; for (let i = 0; i < pts.length; i++) { const [x, y] = pts[i], [X, Y] = pts[(i + 1) % pts.length]; q.push([x, y]); const n = Math.round(dist(x, y, X, Y) / 15); for (let k = 1; k < n; k++) q.push([mix(x, X, k / n) + (RD() - .5) * 2 * t, mix(y, Y, k / n) + (RD() - .5) * 2 * t]); }
    if (f) this.poli(q, f); if (c) for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; this.lin(a[0], a[1], b[0], b[1], c, e); } return this;
  },
  quad(x, y, w, h, f, c, e = 1) { const j = () => (RD() - .5) * 2.4; return this.forma([[x + j(), y + j()], [x + w + j(), y + j()], [x + w + j(), y + h + j()], [x + j(), y + h + j()]], f, c, e); },
  bola(x, y, rx, ry, f, c, e = 1, n = 0) { n = n || Math.max(7, Math.round((rx + ry) / 3)); const a0 = RD() * 6, p = []; for (let i = 0; i < n; i++) { const a = a0 + i / n * PI2, k = 1 + (RD() - .5) * .16; p.push([x + cos(a) * rx * k, y + sen(a) * ry * k]); } return this.forma(p, f, c, e, .5); }
});
// desenho pronto em três versões tremidas. f(P) pinta só o miolo; o contorno sai sozinho
const _tres = new Map();
function tres(nome, w, h, f, o = {}) {
  let l = _tres.get(nome); if (l) return l; l = [0, 1, 2].map(s => { const P = new Pintura(w, h); semearD(nome.length * 31 + w); f(P); P.traca(s + (o.s || 0), o.f ?? 1.5, o.fora === undefined ? TR.w : o.fora); return P.sobe(); }); _tres.set(nome, l); return l;
}
function poe(l, x, y, e = 2, al = 1, vira, d = 0, ang = 0) { // x = meio, y = pé
  const g = l[quadroT(3.4, d)], w = g.width * e, h = g.height * e; if (al <= 0) return; ctx.globalAlpha = al; if (vira || ang) { ctx.save(); ctx.translate(Math.round(x), Math.round(y)); if (ang) ctx.rotate(ang); if (vira) ctx.scale(-1, 1); ctx.drawImage(g, Math.round(-w / 2), -h, w, h); ctx.restore(); } else ctx.drawImage(g, Math.round(x - w / 2), Math.round(y - h), w, h); ctx.globalAlpha = 1;
}

// ---------- caixas, letras e linhas feitas à mão ----------
function linhaT(x0, y0, x1, y1, e = 3, c = TR.w, s = 0) { // linha reta de régua torta
  ctx.fillStyle = c; const d = dist(x0, y0, x1, y1), n = Math.max(1, Math.round(d / 22)), q = quadroT(2.2), hor = Math.abs(x1 - x0) >= Math.abs(y1 - y0);
  for (let i = 0; i < n; i++) { const o = Math.round((hash(i, s, q) - .5) * 3.4), a = i / n, b = (i + 1) / n, x = mix(x0, x1, a), y = mix(y0, y1, a), X = mix(x0, x1, b), Y = mix(y0, y1, b); if (hor) ctx.fillRect(Math.round(x), Math.round(y + o - e / 2), Math.ceil(X - x) + 1, e); else ctx.fillRect(Math.round(x + o - e / 2), Math.round(y), e, Math.ceil(Y - y) + 1); }
}
caixa = function (x, y, w, h, b = 4, c = '#fff', f = '#000') {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); ctx.fillStyle = f; ctx.fillRect(x + 1, y + 1, w - 2, h - 2); const e = Math.max(2, b - 1), k = b / 2, s = Math.round(w + h) % 7;
  linhaT(x, y + k, x + w, y + k, e, c, 1); linhaT(x, y + h - k, x + w, y + h - k, e, c, 2); linhaT(x + k, y, x + k, y + h, e, c, 3); linhaT(x + w - k, y, x + w - k, y + h, e, c, 4);
};
function corLetra(c) { if (_livres.has(c)) return c; if (c[0] !== '#') return c; let h = c.slice(1); if (h.length === 3) h = [...h].map(x => x + x).join(''); const n = parseInt(h.slice(0, 6), 16), k = qual(n >> 16, (n >> 8) & 255, n & 255), l = ((n >> 16) * .3 + ((n >> 8) & 255) * .59 + (n & 255) * .11) / 255; return k === 'w' ? TR.w : k === 'v' ? TR.v : k === 'k' && l < .1 ? TR.k : l > .45 ? LETRA.fraca : LETRA.off; }
{ const t0 = txt, t1 = txtB; txt = (s, x, y, tam, c = '#fff', al, f) => t0(s, x, y, tam, corLetra(c), al, f); txtB = (s, x, y, tam, c, al, f, b) => t1(s, x, y, tam, corLetra(c), al, f, b); }
// uma letra ou outra sai da linha
Letreiro.prototype.des = function (x, y, c = '#fff', alt = 32, treme = 0, alin = 'left') {
  let resta = this.n; ctx.font = `${this.tam}px ${FONTE}`; const lw = ctx.measureText('M').width; c = corLetra(c); if (FX.calmo) treme = 0; const q = Math.floor(this.idade * 16);
  this.l.forEach((l, i) => {
    if (resta <= 0) return; const s = l.slice(0, resta); resta -= l.length + 1; const x0 = alin === 'center' ? x - l.length * lw / 2 : x; ctx.fillStyle = c; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    for (let k = 0; k < s.length; k++) { if (s[k] === ' ') continue; const h = hash(k, i, 5), o = h > .93 ? 2 : h < .07 ? -2 : 0; ctx.fillText(s[k], Math.round(x0 + k * lw + (treme ? (hash(k, i, q) - .5) * treme : 0)), Math.round(y + i * alt + o + (treme ? (hash(k + 9, i, q) - .5) * treme : 0))); }
  });
};
// sem brilho macio nem canto esfumado: luz aqui é risco
brilho = function () {};
vinheta.width = vinheta.height = 1;
// riscos de luz em volta de alguma coisa (o "brilho" deste traço)
function raiosT(x, y, r, c = TR.v, n = 9, s = 0) { ctx.fillStyle = c; const q = quadroT(5); for (let i = 0; i < n; i++) { const a = i / n * PI2 + hash(i, q, s) * .5, r0 = r * (.8 + hash(i, q, 2) * .2), l = 3 + hash(i, q, 3) * r * .3; for (let k = 0; k < l; k += 2) ctx.fillRect(Math.round(x + cos(a) * (r0 + k)), Math.round(y + sen(a) * (r0 + k)), 2, 2); } }
