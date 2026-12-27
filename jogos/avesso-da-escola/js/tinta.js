/* Tinta: o jeito de desenhar do jogo. Cor chapada de impressão antiga, sombra de pincel seco, borda que não sai perfeita. */
(function () {
'use strict';
const AV = window.AV, T = AV.T = {};
const tela = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
T.tela = tela;
const rgb = h => { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; };
T.rgb = rgb;
T.mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };

/* pincel seco: riscos finos com falhas, tingidos na cor pedida */
let mascara; const secas = {};
const fazMascara = () => {
  const n = 256, c = tela(n, n), g = c.getContext('2d'), im = g.createImageData(n, n), r = AV.sorteio(77);
  const lin = []; for (let y = 0; y < n; y++) lin.push({ a: r(), f: 2 + r() * 5, p: r() * 6.3, q: r() });
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const L = lin[y], M = lin[(y + 1) % n], u = x / n * 6.2832;
    let v = L.a * .62 + M.a * .2 + Math.sin(u * Math.round(L.f) + L.p) * .16 + Math.sin(u * 2 + L.q * 6) * .1 + (r() - .5) * .34;
    const i = (y * n + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = v > .5 ? 255 : v > .42 ? 120 : 0; }
  g.putImageData(im, 0, 0); return c;
};
T.seca = cor => { if (secas[cor]) return secas[cor]; mascara = mascara || fazMascara(); const c = tela(256, 256), g = c.getContext('2d'); g.drawImage(mascara, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = cor; g.fillRect(0, 0, 256, 256); return secas[cor] = c; };

/* k: um lápis com unidades próprias por cima do canvas */
T.lapis = (ctx, u) => {
  const pats = {}; const cam = {}; const P = d => d instanceof Path2D ? d : (cam[d] || (cam[d] = new Path2D(d)));
  const k = { ctx, u: u || 1,
    f(d, cor) { ctx.fillStyle = cor; ctx.fill(P(d)); return k; },
    s(d, cor, l, ponta) { ctx.strokeStyle = cor; ctx.lineWidth = l || 1; ctx.lineCap = ponta || 'round'; ctx.lineJoin = 'round'; ctx.stroke(P(d)); return k; },
    c(x, y, r, cor, ry) { ctx.fillStyle = cor; ctx.beginPath(); ctx.ellipse(x, y, Math.max(0, r), Math.max(0, ry == null ? r : ry), 0, 0, 7); ctx.fill(); return k; },
    a(x, y, r, cor, l, i, f) { ctx.strokeStyle = cor; ctx.lineWidth = l || 1; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), i || 0, f == null ? 7 : f); ctx.stroke(); return k; },
    r(x, y, w, h, cor, ang) { ctx.fillStyle = cor; if (ang) { ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(ang); ctx.fillRect(-w / 2, -h / 2, w, h); ctx.restore(); } else ctx.fillRect(x, y, w, h); return k; },
    l(x1, y1, x2, y2, cor, l) { ctx.strokeStyle = cor; ctx.lineWidth = l || 1; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); return k; },
    /* sombra de pincel dentro da forma: ang em graus, esc = grossura do risco */
    seca(d, cor, ang, esc, alfa) { const p = pats[cor] || (pats[cor] = ctx.createPattern(T.seca(cor), 'repeat')); ctx.save(); ctx.clip(P(d)); ctx.globalAlpha = alfa == null ? 1 : alfa; const e = (esc || 1) * .16; p.setTransform(new DOMMatrix().rotate(ang || 0).scale(e * 1.6, e)); ctx.fillStyle = p; ctx.fillRect(-2000, -2000, 4000, 4000); ctx.restore(); return k; },
    dentro(d, fn) { ctx.save(); ctx.clip(P(d)); fn(k); ctx.restore(); return k; },
    em(x, y, e, fn, ang, ey) { ctx.save(); ctx.translate(x, y); if (ang) ctx.rotate(ang); ctx.scale(e, ey == null ? Math.abs(e) : ey); fn(k); ctx.restore(); return k; },
    t(txt, x, y, tam, cor, al, peso) { ctx.fillStyle = cor; ctx.font = (peso || 800) + ' ' + tam + 'px AVTitulo, Arial, sans-serif'; ctx.textAlign = al || 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, x, y + tam * .06); return k; }
  };
  return k;
};
/* contas de forma */
T.poli = (x, y, r, n, g) => { let s = ''; for (let i = 0; i < n; i++) { const a = (g || 0) + i / n * 6.28318; s += (i ? 'L' : 'M') + (x + Math.cos(a) * r).toFixed(2) + ' ' + (y + Math.sin(a) * r).toFixed(2); } return s + 'Z'; };
T.estrela = (x, y, r, q, n, g) => { let s = ''; for (let i = 0; i < n * 2; i++) { const a = (g || -1.5708) + i / n * 3.14159, z = i % 2 ? r * q : r; s += (i ? 'L' : 'M') + (x + Math.cos(a) * z).toFixed(2) + ' ' + (y + Math.sin(a) * z).toFixed(2); } return s + 'Z'; };
T.circ = (x, y, r, ry) => { ry = ry == null ? r : ry; return `M${x - r} ${y}a${r} ${ry} 0 1 0 ${r * 2} 0a${r} ${ry} 0 1 0 ${-r * 2} 0Z`; };

/* impressão: entorta a borda menos de um ponto e deixa a tinta falhar. Só em desenho parado. */
let R1; const ruido = () => { if (R1) return R1; const n = 128, r = AV.sorteio(5), b = new Float32Array(n * n); for (let i = 0; i < b.length; i++) b[i] = r() - .5; let a = b; for (let v = 0; v < 2; v++) { const c = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) s += a[((y + j + n) % n) * n + (x + i + n) % n]; c[y * n + x] = s / 4.6; } a = c; } return R1 = a; };
T.imprime = (cv, forca, dpr) => {
  if (AV.semImpressao) return cv; const w = cv.width, h = cv.height, g = cv.getContext('2d', { willReadFrequently: true }); if (!w || !h) return cv;
  let a; try { a = g.getImageData(0, 0, w, h); } catch (e) { return cv; }
  const o = g.createImageData(w, h), s = new Uint32Array(a.data.buffer), d = new Uint32Array(o.data.buffer), px = o.data, N = ruido(), z = dpr || 2, amp = (forca == null ? 1 : forca) * 2.3 * z, R = AV.sorteio(w * 31 + h), q = 1 / (1.6 * z);
  for (let y = 0; y < h; y++) { const ny = y * q | 0; for (let x = 0; x < w; x++) { const nx = x * q | 0, n1 = N[(ny & 127) * 128 + (nx & 127)], n2 = N[((ny + 37) & 127) * 128 + ((nx + 71) & 127)];
    let sx = x + n1 * amp | 0, sy = y + n2 * amp | 0; if (sx < 0) sx = 0; else if (sx >= w) sx = w - 1; if (sy < 0) sy = 0; else if (sy >= h) sy = h - 1; const i = y * w + x; d[i] = s[sy * w + sx];
    const j = i * 4; if (px[j + 3]) { const v = (n1 * 26 + (R() - .5) * 11) * (forca == null ? 1 : forca); px[j] += v; px[j + 1] += v; px[j + 2] += v; } } }
  g.putImageData(o, 0, 0); return cv;
};
/* figurinha pronta, guardada: desenha uma vez, carimba sempre */
const guard = new Map();
T.figura = (chave, w, h, fn, forca) => { const z = Math.min(3, devicePixelRatio || 1), kk = chave + '|' + w + '|' + h + '|' + z; let c = guard.get(kk); if (c) return c; c = tela(w * z, h * z); const g = c.getContext('2d'); g.scale(z, z); fn(T.lapis(g), w, h); T.imprime(c, forca == null ? .7 : forca, z); c.lw = w; c.lh = h; if (guard.size > 400) guard.clear(); guard.set(kk, c); return c; };
T.poe = (ctx, c, x, y, e, ang) => { e = e || 1; if (ang) { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.drawImage(c, -c.lw * e / 2, -c.lh * e / 2, c.lw * e, c.lh * e); ctx.restore(); } else ctx.drawImage(c, x - c.lw * e / 2, y - c.lh * e / 2, c.lw * e, c.lh * e); };
T.limpa = () => guard.clear();
})();
