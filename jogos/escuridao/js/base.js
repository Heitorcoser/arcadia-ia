// Escuridão · base: tela, entrada (teclado e toque), pintor de pixels, texto, efeitos, espera e diálogo.
'use strict';

const W = 640, H = 480;
const tela = document.getElementById('jogo');
const ctx = tela.getContext('2d');
ctx.imageSmoothingEnabled = false;
const FONTE = '"VT323", monospace', FONTE_T = '"PressStart", monospace';

// ---------- contas ----------
const PI2 = Math.PI * 2, sen = Math.sin, cos = Math.cos;
const lim = (v, a, b) => v < a ? a : v > b ? b : v;
const mix = (a, b, k) => a + (b - a) * k;
const suave = k => k * k * (3 - 2 * k);
const dist = (a, b, c, d) => Math.hypot(a - c, b - d);
let semente = (Math.random() * 1e9) | 0;
function semear(n) { semente = n | 0; }
function R() { semente = (semente + 0x6D2B79F5) | 0; let t = Math.imul(semente ^ (semente >>> 15), 1 | semente); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
const entre = (a, b) => a + (b - a) * R();
const inteiro = (a, b) => Math.floor(entre(a, b + 1));
const sorteia = l => l[Math.floor(R() * l.length)];
function embaralha(l) { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }
const hash = (x, y = 0, z = 0) => { const s = sen(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };

// ---------- entrada ----------
const Tecla = {
  seg: { cima: false, baixo: false, esq: false, dir: false, a: false, b: false },
  nova: new Set(), toque: null, eixo: { x: 0, y: 0 },
  ap(k) { return this.nova.has(k); },
  aperta(k) { if (!this.seg[k]) this.nova.add(k); this.seg[k] = true; },
  solta(k) { this.seg[k] = false; },
  fimQuadro() { this.nova.clear(); this.toque = null; },
  soltaTudo() { for (const k in this.seg) this.seg[k] = false; this.eixo.x = this.eixo.y = 0; }
};
const MAPA = {
  ArrowUp: 'cima', KeyW: 'cima', ArrowDown: 'baixo', KeyS: 'baixo', ArrowLeft: 'esq', KeyA: 'esq', ArrowRight: 'dir', KeyD: 'dir',
  KeyZ: 'a', Enter: 'a', Space: 'a', KeyX: 'b', ShiftLeft: 'b', ShiftRight: 'b', KeyC: 'b', Escape: 'pausa', KeyP: 'pausa',
  Digit1: 'n1', Digit2: 'n2', Digit3: 'n3'
};
addEventListener('keydown', e => { const k = MAPA[e.code]; if (!k || e.ctrlKey || e.metaKey) return; e.preventDefault(); Som.liga(); if (!e.repeat) Tecla.aperta(k); });
addEventListener('keyup', e => { const k = MAPA[e.code]; if (k) Tecla.solta(k); });
addEventListener('blur', () => Tecla.soltaTudo());
tela.addEventListener('pointerdown', e => {
  Som.liga(); const r = tela.getBoundingClientRect();
  Tecla.toque = { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
});
if (!('ontouchstart' in window) && matchMedia('(pointer: fine)').matches) document.body.classList.add('pc');
function ligaToque() {
  const base = document.getElementById('manche'), bola = document.getElementById('bola'); let id = null;
  const poe = (x, y) => {
    const r = base.getBoundingClientRect(), m = r.width / 2 * .62; let dx = x - r.left - r.width / 2, dy = y - r.top - r.height / 2;
    const d = Math.hypot(dx, dy); if (d > m) { dx *= m / d; dy *= m / d; }
    bola.style.transform = `translate(${dx}px,${dy}px)`;
    let ax = dx / m, ay = dy / m; if (Math.hypot(ax, ay) < .16) ax = ay = 0;
    Tecla.eixo.x = ax; Tecla.eixo.y = ay;
    const e = { esq: ax < -.5, dir: ax > .5, cima: ay < -.5, baixo: ay > .5 };
    for (const k in e) e[k] ? Tecla.aperta(k) : Tecla.solta(k);
  };
  const fim = e => { if (e.pointerId !== id) return; id = null; bola.style.transform = ''; Tecla.eixo.x = Tecla.eixo.y = 0; for (const k of ['cima', 'baixo', 'esq', 'dir']) Tecla.solta(k); };
  base.addEventListener('pointerdown', e => { e.preventDefault(); Som.liga(); id = e.pointerId; try { base.setPointerCapture(id); } catch (x) {} poe(e.clientX, e.clientY); });
  base.addEventListener('pointermove', e => { if (e.pointerId === id) poe(e.clientX, e.clientY); });
  base.addEventListener('pointerup', fim); base.addEventListener('pointercancel', fim);
  for (const el of document.querySelectorAll('[data-k]')) {
    const k = el.dataset.k, solta = () => { Tecla.solta(k); el.classList.remove('on'); };
    el.addEventListener('pointerdown', e => { e.preventDefault(); Som.liga(); Tecla.aperta(k); el.classList.add('on'); });
    for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(ev, solta);
  }
}
function direcao() {
  const a = Tecla.eixo; if (a.x || a.y) { const l = Math.hypot(a.x, a.y), m = Math.min(1, l * 1.15); return { x: a.x / l * m, y: a.y / l * m }; }
  let x = (Tecla.seg.dir ? 1 : 0) - (Tecla.seg.esq ? 1 : 0), y = (Tecla.seg.baixo ? 1 : 0) - (Tecla.seg.cima ? 1 : 0);
  if (x && y) { x *= .7071; y *= .7071; } return { x, y };
}
const dentro = (p, r) => p && p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

// ---------- pintor de pixels: tudo no jogo é desenhado ponto a ponto, sem suavizar ----------
const _cores = new Map();
function cor(c) {
  if (typeof c === 'number') return c; let v = _cores.get(c); if (v !== undefined) return v;
  let h = c.slice(1); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  const n = parseInt(h.slice(0, 6), 16), a = h.length === 8 ? parseInt(h.slice(6), 16) : 255;
  v = ((a << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; _cores.set(c, v); return v;
}
const hex2 = n => ('0' + Math.round(lim(n, 0, 255)).toString(16)).slice(-2);
const _mist = new Map();
function mistura(a, b, k) { // mistura duas cores '#rrggbb' em 16 passos
  k = Math.round(lim(k, 0, 1) * 16); const ch = a + b + k; let v = _mist.get(ch); if (v) return v; k /= 16;
  const p = (c, i) => parseInt(c.length === 4 ? c[1 + i] + c[1 + i] : c.slice(1 + i * 2, 3 + i * 2), 16);
  v = '#' + [0, 1, 2].map(i => hex2(mix(p(a, i), p(b, i), k))).join(''); _mist.set(ch, v); return v;
}
class Pintura {
  constructor(w, h) {
    this.w = w; this.h = h; this.cv = document.createElement('canvas'); this.cv.width = w; this.cv.height = h;
    this.g = this.cv.getContext('2d'); this.img = this.g.createImageData(w, h); this.b = new Uint32Array(this.img.data.buffer);
  }
  limpa(c) { this.b.fill(c ? cor(c) : 0); return this; }
  p(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.b[y * this.w + x] = cor(c); }
  linhaH(x0, x1, y, c) { if (y < 0 || y >= this.h) return; x0 = Math.max(0, x0); x1 = Math.min(this.w - 1, x1); if (x1 >= x0) this.b.fill(c, y * this.w + x0, y * this.w + x1 + 1); }
  ret(x, y, w, h, c) { c = cor(c); x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); for (let j = Math.max(0, y); j < Math.min(this.h, y + h); j++) this.linhaH(x, x + w - 1, j, c); }
  eli(cx, cy, rx, ry, c) {
    c = cor(c); if (rx <= 0 || ry <= 0) return;
    for (let y = Math.max(0, Math.ceil(cy - ry)); y <= Math.min(this.h - 1, cy + ry); y++) { const d = (y - cy) / ry, l = rx * Math.sqrt(Math.max(0, 1 - d * d)); this.linhaH(Math.round(cx - l), Math.round(cx + l), y, c); }
  }
  aro(cx, cy, rx, ry, c, e = 1) { const n = Math.ceil((rx + ry) * 4); for (let i = 0; i < n; i++) { const a = i / n * PI2; for (let k = 0; k < e; k++) this.p(cx + cos(a) * (rx - k), cy + sen(a) * (ry - k), c); } }
  poli(pts, c) {
    c = cor(c); let y0 = 1e9, y1 = -1e9; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.max(0, Math.ceil(y0 - .5)); y <= Math.min(this.h - 1, y1); y++) {
      const xs = [], yy = y + .01;
      for (let i = 0, n = pts.length; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; if ((a[1] <= yy) !== (b[1] <= yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1])); }
      xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) this.linhaH(Math.round(xs[i]), Math.round(xs[i + 1]), y, c);
    }
  }
  lin(x0, y0, x1, y1, c, e = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) { const x = mix(x0, x1, i / n), y = mix(y0, y1, i / n); if (e <= 1) this.p(x, y, c); else if (e < 3) this.ret(x - e / 2 + .5, y - e / 2 + .5, e, e, c); else this.eli(x, y, e / 2, e / 2, c); }
  }
  // curva grossa (braços, fumaça, fios): passa por vários pontos, com espessura que muda
  curva(pts, c, e0, e1 = e0) {
    const n = pts.length - 1; for (let s = 0; s < n; s++) {
      const a = pts[Math.max(0, s - 1)], b = pts[s], d = pts[s + 1], f = pts[Math.min(n, s + 2)], q = Math.ceil(dist(b[0], b[1], d[0], d[1])) + 1;
      for (let i = 0; i <= q; i++) {
        const t = i / q, t2 = t * t, t3 = t2 * t, v = k => .5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - f[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + f[k]) * t3);
        const e = mix(e0, e1, (s + t) / n) / 2; if (e < .8) this.p(v(0), v(1), c); else this.eli(v(0), v(1), e, e, c);
      }
    }
  }
  spr(linhas, x, y, pal, vira) { x = Math.round(x); y = Math.round(y); for (let j = 0; j < linhas.length; j++) { const l = linhas[j]; for (let i = 0; i < l.length; i++) { const c = l[i]; if (c !== '.' && c !== ' ' && pal[c]) this.p(x + (vira ? l.length - 1 - i : i), y + j, pal[c]); } } }
  // contorno em volta de tudo que já foi pintado
  contorno(c, dentroSo) {
    c = cor(c); const { w, h, b } = this, m = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (b[i]) continue; if ((x && b[i - 1]) || (x < w - 1 && b[i + 1]) || (y && b[i - w]) || (y < h - 1 && b[i + w])) m.push(i); }
    for (const i of m) b[i] = c;
  }
  tinge(c, k = 1) { c = cor(c); const b = this.b; if (k >= 1) { for (let i = 0; i < b.length; i++) if (b[i]) b[i] = c; } else for (let i = 0; i < b.length; i++) if (b[i] && hash(i * .37) < k) b[i] = c; }
  // pontilhado: pinta só onde o padrão de Bayer deixa (sombra em pixel art)
  ponti(x, y, w, h, c, f) { c = cor(c); const M = Pintura.B; for (let j = Math.max(0, y | 0); j < Math.min(this.h, y + h); j++) for (let i = Math.max(0, x | 0); i < Math.min(this.w, x + w); i++) { const k = typeof f === 'function' ? f(i, j) : f; if (k * 16 > M[(j & 3) * 4 + (i & 3)]) this.b[j * this.w + i] = c; } }
  // o mesmo, mas só por cima do que já está pintado
  sombra(x, y, w, h, c, f) { c = cor(c); const M = Pintura.B; for (let j = Math.max(0, y | 0); j < Math.min(this.h, y + h); j++) for (let i = Math.max(0, x | 0); i < Math.min(this.w, x + w); i++) { const q = j * this.w + i; if (!this.b[q]) continue; const k = typeof f === 'function' ? f(i, j) : f; if (k * 16 > M[(j & 3) * 4 + (i & 3)]) this.b[q] = c; } }
  empurra(y, h, dx) { dx |= 0; if (!dx) return; for (let j = Math.max(0, y | 0); j < Math.min(this.h, y + h); j++) { const l = this.b.slice(j * this.w, (j + 1) * this.w); this.b.fill(0, j * this.w, (j + 1) * this.w); for (let i = 0; i < this.w; i++) { const k = i - dx; if (k >= 0 && k < this.w) this.b[j * this.w + i] = l[k]; } } }
  sobe() { this.g.putImageData(this.img, 0, 0); return this.cv; }
  para(c, x, y, esc = 2, alfa = 1) { this.sobe(); c.globalAlpha = alfa; c.drawImage(this.cv, Math.round(x), Math.round(y), this.w * esc, this.h * esc); c.globalAlpha = 1; }
}
Pintura.B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const _fig = new Map(); // figurinha pronta (canvas) a partir de linhas de texto
function figura(nome, linhas, pal) { let f = _fig.get(nome); if (!f) { const w = Math.max(...linhas.map(l => l.length)), p = new Pintura(w, linhas.length); p.spr(linhas, 0, 0, pal); f = p.sobe(); _fig.set(nome, f); } return f; }
function desFig(f, x, y, esc = 2, alfa = 1, ang = 0) {
  if (alfa <= 0) return; ctx.globalAlpha = alfa;
  if (ang) { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.drawImage(f, -f.width * esc / 2, -f.height * esc / 2, f.width * esc, f.height * esc); ctx.restore(); }
  else ctx.drawImage(f, Math.round(x - f.width * esc / 2), Math.round(y - f.height * esc / 2), f.width * esc, f.height * esc);
  ctx.globalAlpha = 1;
}

// ---------- texto ----------
function txt(s, x, y, tam = 28, c = '#fff', alin = 'left', fonte = FONTE) { ctx.font = `${tam}px ${fonte}`; ctx.fillStyle = c; ctx.textAlign = alin; ctx.textBaseline = 'top'; ctx.fillText(s, Math.round(x), Math.round(y)); }
function txtB(s, x, y, tam, c, alin, fonte, borda = '#000') { ctx.font = `${tam}px ${fonte || FONTE}`; ctx.textAlign = alin || 'left'; ctx.textBaseline = 'top'; ctx.lineJoin = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = borda; ctx.strokeText(s, Math.round(x), Math.round(y)); ctx.fillStyle = c; ctx.fillText(s, Math.round(x), Math.round(y)); }
function quebra(s, larg, tam) {
  ctx.font = `${tam}px ${FONTE}`; const out = [];
  for (const par of s.split('\n')) { let l = ''; const rec = par.startsWith('* ') ? '  ' : ''; for (const p of par.split(' ')) { const t = l ? l + ' ' + p : p; if (l && ctx.measureText(t).width > larg) { out.push(l); l = rec + p; } else l = t; } out.push(l); }
  return out;
}
var caixa = function (x, y, w, h, b = 4, c = '#fff', f = '#000') { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); ctx.fillStyle = f; ctx.fillRect(Math.round(x + b), Math.round(y + b), Math.round(w - b * 2), Math.round(h - b * 2)); }
class Letreiro { // texto que aparece letra por letra
  constructor(s, larg = 520, tam = 30, voz = 'narr', vel = 38) { this.l = quebra(s, larg, tam); this.tudo = this.l.join('\n'); this.n = 0; this.t = 0; this.pausa = 0; this.voz = voz; this.tam = tam; this.vel = vel; this.idade = 0; }
  get pronto() { return this.n >= this.tudo.length; }
  pula() { this.n = this.tudo.length; }
  upd(dt) {
    this.idade += dt; if (this.pronto) return; if (this.pausa > 0) { this.pausa -= dt; return; }
    this.t += dt * this.vel;
    while (this.t >= 1 && !this.pronto) {
      this.t--; const c = this.tudo[this.n++], prox = this.tudo[this.n]; if (c.trim() && this.n % 2) Som.voz(this.voz);
      if (c === ',') { this.pausa = .1; break; } if ('.!?…'.includes(c) && prox !== '.' && !this.pronto) { this.pausa = .24; break; }
    }
  }
  des(x, y, c = '#fff', alt = 32, treme = 0, alin = 'left') {
    let resta = this.n; ctx.font = `${this.tam}px ${FONTE}`;
    this.l.forEach((l, i) => {
      if (resta <= 0) return; const s = l.slice(0, resta); resta -= l.length + 1;
      if (!treme || FX.calmo) return txt(s, x, y + i * alt, this.tam, c, alin);
      let cx = x; for (let k = 0; k < s.length; k++) { txt(s[k], cx + (hash(k, i, Math.floor(this.idade * 16)) - .5) * treme, y + i * alt + (hash(k + 9, i, Math.floor(this.idade * 16)) - .5) * treme, this.tam, c); cx += ctx.measureText(s[k]).width; }
    });
  }
}

// ---------- efeitos de tela ----------
const FX = {
  calmo: false, trem: 0, cl: null, vel: 0, velAlvo: 0, velK: 1, velCor: '#000', gl: 0, part: [],
  parado: 0, tt: 0, para(s) { if (!this.calmo) this.parado = Math.max(this.parado, s); }, // pausa curtinha no impacto
  treme(f) { this.trem = Math.max(this.trem, this.calmo ? f * .25 : f); },
  clarao(c = '#fff', d = .3, a = 1) { this.cl = { c, d, t: d, a: this.calmo ? Math.min(a, .25) : a }; },
  falha(d) { this.gl = Math.max(this.gl, this.calmo ? 0 : d); },
  po(o) { if (this.part.length < 900) this.part.push(Object.assign({ vx: 0, vy: 0, g: 0, v: 1, t: 0, s: 2, c: '#fff' }, o)); },
  estouro(x, y, n, c, vel = 160, s = 3, v = .6) { for (let i = 0; i < n; i++) { const a = Math.random() * PI2, k = vel * (.3 + Math.random() * .7); this.po({ x, y, vx: cos(a) * k, vy: sen(a) * k, c, s, v: v * (.5 + Math.random() * .5), arr: 3 }); } },
  upd(dt) {
    this.tt += dt; this.tq += dt; this.trem = Math.max(0, this.trem - dt * (10 + this.trem * 4)); this.gl = Math.max(0, this.gl - dt); if (this.cl && (this.cl.t -= dt) <= 0) this.cl = null;
    const d = this.velAlvo - this.vel, p = dt / this.velK; this.vel = Math.abs(d) <= p ? this.velAlvo : this.vel + Math.sign(d) * p;
    for (const q of this.part) { q.t += dt; q.vy += q.g * dt; if (q.arr) { const k = Math.exp(-q.arr * dt); q.vx *= k; q.vy *= k; } q.x += q.vx * dt; q.y += q.vy * dt; }
    this.part = this.part.filter(q => q.t < q.v);
  },
  desPart(camada) { for (const q of this.part) if ((q.cam || 0) === camada) { ctx.globalAlpha = lim((1 - q.t / q.v) * 1.6, 0, 1); ctx.fillStyle = q.c; const s = q.s; ctx.fillRect(Math.round(q.x - s / 2), Math.round(q.y - s / 2), s, s); } ctx.globalAlpha = 1; },
  comeca() { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; if (this.trem > .2) { const k = this.trem, a = this.tt * 34; ctx.translate(Math.round(sen(a * 1.7) * k), Math.round(sen(a * 2.3 + 1) * k * .8)); } },
  termina() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (this.gl > 0) for (let i = 0; i < 9; i++) { const y = Math.random() * H | 0, h = 4 + Math.random() * 26 | 0; ctx.drawImage(tela, 0, y, W, h, (Math.random() - .5) * 60 * Math.min(1, this.gl * 3), y, W, h); }
    if (this.cl) { ctx.globalAlpha = this.cl.a * this.cl.t / this.cl.d; ctx.fillStyle = this.cl.c; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
    if (this.vel > 0) { ctx.globalAlpha = this.vel; ctx.fillStyle = this.velCor; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  },
  async escurece(s = .6, c = '#000') { this.velCor = c; this.velK = s; this.velAlvo = 1; await espera(s + .02, true); },
  async clareia(s = .6) { this.velK = s; this.velAlvo = 0; await espera(s + .02, true); }
};
// cantos escuros, prontos numa imagem
const vinheta = (() => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), r = g.createRadialGradient(W / 2, H / 2, 190, W / 2, H / 2, 420); r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(1, 'rgba(0,0,0,.85)'); g.fillStyle = r; g.fillRect(0, 0, W, H); return c; })();
const _brilho = new Map();
var brilho = function (x, y, r, c, a = 1) { // luz redonda, em degraus de pixel
  let f = _brilho.get(c); if (!f) { f = document.createElement('canvas'); f.width = f.height = 48; const g = f.getContext('2d'); for (let j = 0; j < 48; j++) for (let i = 0; i < 48; i++) { const d = Math.hypot(i - 23.5, j - 23.5) / 24; if (d < 1) { g.globalAlpha = Math.floor((1 - d) * (1 - d) * 7 + Pintura.B[(j & 3) * 4 + (i & 3)] / 16) / 7; g.fillStyle = c; g.fillRect(i, j, 1, 1); } } _brilho.set(c, f); }
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; ctx.drawImage(f, x - r, y - r, r * 2, r * 2); ctx.restore();
}

// ---------- tempo: tudo que é história usa await, contado pelo relógio do jogo ----------
let esperas = [], rapido = false; // rapido = a pessoa pediu para pular a cena
function espera(s, firme) { return new Promise(ok => esperas.push({ s, ok, firme })); }
function ate(f, firme) { return new Promise(ok => esperas.push({ f, ok, firme })); }
function anima(s, f, firme) { return new Promise(ok => esperas.push({ s, tot: s, anima: f, ok, firme })); }
function updEsperas(dt) {
  const l = esperas; esperas = [];
  for (const e of l) {
    if (e.f) { if (e.f()) e.ok(); else esperas.push(e); continue; }
    e.s -= rapido && !e.firme ? 99 : dt; if (e.anima) e.anima(lim(1 - e.s / e.tot, 0, 1)); if (e.s <= 0) e.ok(); else esperas.push(e);
  }
}

// ---------- caixa de diálogo ----------
const ROSTOS = {}, VOZES = { forca: 'forca', det: 'det', esp: 'esp', yuta: 'yuta', yaka: 'yaka', yakaC: 'yakaC', yutaC: 'crianca', mae: 'mae', rafa: 'rafa' }, NOMES = {};
const teclaA = () => document.body.classList.contains('pc') ? 'Z' : 'A'; // o nome do botão de confirmar em cada aparelho
const Fala = {
  fila: [], l: null, at: null, ok: null, alto: false, t: 0, sel: 0, escolha: 0,
  get aberta() { return !!this.l; },
  mostra(itens, alto = false) { return new Promise(ok => { this.fila = itens.slice(); this.ok = ok; this.alto = alto; this.prox(); }); },
  prox() {
    if (!this.fila.length) { this.l = this.at = null; const f = this.ok; this.ok = null; if (f) f(); return; }
    let i = this.fila.shift(); if (typeof i === 'string') i = ['', i]; this.at = { q: i[0], s: i[1], o: i[2] || {} };
    const larg = ROSTOS[this.at.q] ? 446 : 556, l = quebra(this.at.s, larg, 30);
    if (l.length > 3) { this.fila.unshift([i[0], l.slice(3).join('\n').trimStart(), i[2]]); this.at.s = l.slice(0, 3).join('\n'); }
    this.l = new Letreiro(this.at.s, larg + 30, 30, this.at.o.voz || VOZES[this.at.q] || 'narr', this.at.o.vel || 38); this.sel = 0;
  },
  upd(dt) {
    if (!this.l) return; this.t += dt; this.l.upd(dt); const op = this.at.o.op;
    if (op && this.l.pronto && !this.fila.length) {
      if (Tecla.ap('esq') || Tecla.ap('cima')) { this.sel = (this.sel + op.length - 1) % op.length; Som.fx('mexe'); }
      if (Tecla.ap('dir') || Tecla.ap('baixo')) { this.sel = (this.sel + 1) % op.length; Som.fx('mexe'); }
      let k = Tecla.ap('a') ? this.sel : -1; op.forEach((_, i) => { if (dentro(Tecla.toque, this.retOp(i))) k = i; });
      if (k >= 0) { this.escolha = k; Som.fx('ok'); this.prox(); } return;
    }
    if (rapido && !op) { this.prox(); return; }
    if (Tecla.ap('a') || Tecla.toque) { if (this.l.pronto) this.prox(); else this.l.pula(); } else if (Tecla.ap('b')) this.l.pula();
  },
  retOp(i) { const y = this.alto ? 14 : 322; const n = this.at && this.at.o.op ? this.at.o.op.length : 2; return n > 2 ? { x: 36 + i * (570 / n), y: y + 100, w: 570 / n - 8, h: 40 } : { x: 170 + i * 200, y: y + 100, w: 190, h: 40 }; },
  des() {
    if (!this.l) return; const y = this.alto ? 14 : 322; caixa(16, y, 608, 144, 5); let x = 42;
    const r = ROSTOS[this.at.q]; if (r) { r(30, y + 20, this.t, this.at.o.cara, !this.l.pronto); x = 152; }
    this.l.des(x, y + 22, this.at.o.cor || '#fff', 32, this.at.o.treme || 0);
    const op = this.at.o.op; if (op && this.l.pronto) return op.forEach((s, i) => { const q = this.retOp(i); if (i === this.sel) desAlma(1, q.x + 10, q.y + 18, 2); txt(s, q.x + 28, q.y + 2, 30, i === this.sel ? '#08d022' : '#fff'); });
    if (this.l.pronto && (this.t * 3 | 0) % 2) { ctx.fillStyle = '#fff'; ctx.fillRect(594, y + 122, 10, 5); ctx.fillRect(596, y + 127, 6, 3); }
  }
};
const fala = (...i) => Fala.mostra(i);

// ---------- progresso ----------
const CHAVE = 'escuridao_v1';
const Jogo = { fase: 0, mortes: 0, tempo: 0, fim: false, pesadelo: false, venceuPesadelo: false, porFase: [0, 0, 0, 0, 0, 0, 0], viu: {}, pag: { 0: 1 }, gata: {}, porta: false, comecou: false, max: 0, raspa: 0 };
const Opc = { musica: true, sons: true, calmo: false, nivel: 1 };
// dificuldade: dano = quanto dói, vel = velocidade dos ataques, vida = vida do chefe, inv = tempo sem levar outro golpe
const NIVEIS = [
  { n: 'Fácil', dano: .55, vel: .82, vida: .8, inv: 1.4, d: 'Os golpes doem menos e vêm mais devagar.\nPara quem quer sentir a história.' },
  { n: 'Normal', dano: 1, vel: 1, vida: 1, inv: 1, d: 'Do jeito que o jogo foi pensado.\nPerder faz parte.' },
  { n: 'Difícil', dano: 1.35, vel: 1.12, vida: 1.2, inv: .85, d: 'Os golpes doem mais e vêm mais rápido.\nOs chefes aguentam mais.' }
];
const nivel = () => NIVEIS[Jogo.pesadelo ? 1 : Opc.nivel] || NIVEIS[1]; // o Pesadelo tem a dificuldade dele
function salva() { try { localStorage.setItem(CHAVE, JSON.stringify({ j: Jogo, o: Opc })); } catch (e) {} }
function carrega() { try { const d = JSON.parse(localStorage.getItem(CHAVE) || '{}'); if (d.j) Object.assign(Jogo, d.j); if (d.o) Object.assign(Opc, d.o); if (!NIVEIS[Opc.nivel]) Opc.nivel = 1; } catch (e) {} aplicaOpc(); }
function aplicaOpc() { FX.calmo = Opc.calmo; Som.volumes(Opc.musica, Opc.sons); }
