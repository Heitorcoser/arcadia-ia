/* Quase Infinito — a mesa: um papel sem fim onde tudo se arrasta e se junta */
(function () {
'use strict';
const QI = window.QI, D = QI.D, S = QI.som, $ = s => document.querySelector(s);
const cv = $('#mesa'), g = cv.getContext('2d'); let W = 0, H = 0, dpr = 1;
const IC = 78, PERTO = 56; const itens = QI.itens = [], cam = QI.cam = { x: 0, y: 0, z: 1 };
let pontos = [], fusoes = [], ultimo = 0, rodando = false, grao = null; const EF = QI.EF = [];
/* ---------- carimbos ---------- */
const guarda = new Map(); const carimbo = QI.carimbo = (n, px = 232) => { const k = QI.chave(n) + '@' + px; let c = guarda.get(k); if (c) { guarda.delete(k); guarda.set(k, c); return c; } c = QI.gravura(n, px); guarda.set(k, c); if (guarda.size > 320) guarda.delete(guarda.keys().next().value); return c; };
const letra = '600 14.5px QITexto, "Zilla Slab", Georgia, serif';
const quebra = t => { g.font = letra; const o = []; let l = ''; for (const p of t.split(' ')) { const q = l ? l + ' ' + p : p; if (l && g.measureText(q).width > 122) { o.push(l); l = p; } else l = q; } o.push(l); return o; };
const cria = QI.cria = (n, x, y, o) => { const i = Object.assign({ n, k: QI.chave(n), x, y, r: (Math.random() - .5) * .09, s: 1, vs: 0, alvo: 1, tr: 0, linhas: quebra(QI.nome(n)) }, o || {}); itens.push(i); return i; };
const tiraItem = i => { const p = itens.indexOf(i); if (p >= 0) itens.splice(p, 1); };
QI.guardaMesa = () => { D.mesa = itens.slice(-120).map(i => [i.k, Math.round(i.x), Math.round(i.y)]); QI.salvar(); };
/* ---------- medidas ---------- */
const livre = () => { const v = $('#gaveta').getBoundingClientRect(), lado = v.width < innerWidth * .7; return { x0: 0, y0: 58, x1: lado ? v.left : W, y1: lado ? H : v.top }; };
const mundo = (x, y) => [(x - W / 2) / cam.z + cam.x, (y - H / 2) / cam.z + cam.y], telaDe = (x, y) => [(x - cam.x) * cam.z + W / 2, (y - cam.y) * cam.z + H / 2];
QI.mundo = mundo; QI.livre = livre;
const mede = () => { W = innerWidth; H = innerHeight; dpr = Math.min(2.5, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; grao = null; acorda(); };
addEventListener('resize', mede);
const fazGrao = () => { const c = QI.tela(260, 260), q = c.getContext('2d'), r = QI.sorte('papel'); q.fillStyle = QI.corPapel(); q.fillRect(0, 0, 260, 260); for (let i = 0; i < 900; i++) { q.fillStyle = r() < .5 ? 'rgba(60,35,10,.05)' : 'rgba(255,255,255,.07)'; q.fillRect(r() * 260, r() * 260, 1 + r() * 1.6, 1 + r() * 1.2); } q.lineWidth = .7; for (let i = 0; i < 46; i++) { q.strokeStyle = r() < .6 ? 'rgba(70,40,15,.13)' : 'rgba(255,255,255,.18)'; const x = r() * 250, y = r() * 250, a = r() * 6; q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x + Math.cos(a) * 5, y + Math.sin(a) * 5, x + Math.cos(a + .7) * 10, y + Math.sin(a + .7) * 10); q.stroke(); } if (QI.pintaEstampa) QI.pintaEstampa(q, 260); return grao = g.createPattern(c, 'repeat'); };
QI.trocaPapel = () => { document.documentElement.style.setProperty('--papel', QI.corPapel()); grao = null; const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = QI.corPapel(); acorda(); };
/* ---------- desenho ---------- */
const desenhaItem = (i, t) => {
  const [x, y] = telaDe(i.x, i.y); if (x < -150 || x > W + 150 || y < -150 || y > H + 170) return; const z = cam.z * i.s, e = IC * z;
  g.save(); g.translate(x, y); g.rotate(i.r + i.tr);
  if (i.perto) { g.fillStyle = 'rgba(255,250,232,.75)'; g.beginPath(); const q = QI.sorte(i.k + (t / 130 | 0)); for (let a = 0; a < 16; a++) { const R = e * (.66 + q() * .1), w = a / 16 * 6.283; g.lineTo(Math.cos(w) * R, Math.sin(w) * R); } g.closePath(); g.fill(); }
  if (i.k !== 'nada') g.drawImage(carimbo(i.n), -e * .62, -e * .62, e * 1.24, e * 1.24);
  else if (i === peg.item || i.perto) { g.strokeStyle = 'rgba(23,18,15,.35)'; g.setLineDash([5, 6]); g.lineWidth = 2; g.strokeRect(-e / 2, -e / 2, e, e); g.setLineDash([]); }
  g.rotate(-i.tr * .6 - i.r); g.scale(z, z); g.font = letra; g.textAlign = 'center'; g.textBaseline = 'top'; g.lineJoin = 'round'; let ly = IC * .53;
  if (cam.z > .42) for (let l of i.linhas) { if (QI.bugado) l = l.split('').map(c => c !== ' ' && Math.random() < .3 ? '#%&?/='[Math.random() * 6 | 0] : c).join(''); g.lineWidth = 5; g.strokeStyle = QI.corPapel(); g.globalAlpha = .82; g.strokeText(l, 0, ly); g.globalAlpha = 1; g.fillStyle = '#17120f'; g.fillText(l, 0, ly); ly += 16; }
  g.restore();
};
const quadro = t => {
  const dt = Math.min(.05, (t - ultimo) / 1000 || .016); ultimo = t; let vivo = false;
  for (const i of itens) { const f = (i.alvo - i.s) * 420 - i.vs * 26; i.vs += f * dt; i.s += i.vs * dt; const ta = i === peg.item ? Math.max(-.22, Math.min(.22, peg.vx * .012)) : 0; i.tr += (ta - i.tr) * Math.min(1, dt * 12); if (Math.abs(i.vs) > .01 || Math.abs(i.alvo - i.s) > .002 || Math.abs(i.tr) > .002) vivo = true; if (i.vx || i.vy) { i.x += i.vx * dt; i.y += i.vy * dt; const a = Math.pow(.04, dt); i.vx *= a; i.vy *= a; if (Math.hypot(i.vx, i.vy) < 4) i.vx = i.vy = 0; vivo = true; } }
  peg.vx *= .86;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.save(); let tx = 0, ty = 0; for (const e of EF) if (e.treme) { const f = 1 - (t - e.t0) / e.dur; tx += (Math.random() - .5) * 16 * f; ty += (Math.random() - .5) * 16 * f; }
  const [ox, oy] = telaDe(0, 0); g.translate(tx, ty); g.save(); g.translate(ox % 260, oy % 260); g.fillStyle = grao || fazGrao(); g.fillRect(-280, -280, W + 560, H + 560); g.restore();
  if (QI.espelhado) { g.translate(W, 0); g.scale(-1, 1); }
  for (const e of EF) if (e.atras) e.atras(g, (t - e.t0) / e.dur, W, H, t);
  for (const i of itens) if (i !== peg.item) desenhaItem(i, t);
  for (let q = fusoes.length - 1; q >= 0; q--) { const f = fusoes[q], p = Math.min(1, (t - f.t0) / f.dur), e = p * p; for (const [i, sx, sy, d] of [[f.a, f.ax, f.ay, 1], [f.b, f.bx, f.by, -1]]) { i.x = sx + (f.x - sx) * e; i.y = sy + (f.y - sy) * e; i.s = 1 - .35 * e; i.r = d * e * .9; desenhaItem(i, t); } if (p >= 1) { fusoes.splice(q, 1); f.fim(); } vivo = true; }
  for (let q = pontos.length - 1; q >= 0; q--) { const p = pontos[q]; p.v += dt / p.dur; if (p.v >= 1) { pontos.splice(q, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .92; p.vy *= .92; const [x, y] = telaDe(p.x, p.y), r = p.r * cam.z * (1 - p.v * p.v); g.fillStyle = p.c; g.beginPath(); for (let a = 0; a < 6; a++) { const w = a / 6 * 6.28 + p.a, R = r * p.f[a]; g.lineTo(x + Math.cos(w) * R, y + Math.sin(w) * R); } g.fill(); vivo = true; }
  if (peg.item) { desenhaItem(peg.item, t); vivo = true; }
  for (let q = EF.length - 1; q >= 0; q--) { const e = EF[q], p = (t - e.t0) / e.dur; if (e.passo) e.passo(itens, dt, p); if (e.frente) e.frente(g, p, W, H, t); if (p >= 1) { EF.splice(q, 1); if (e.fim) e.fim(); } vivo = true; }
  g.restore(); if (vivo) requestAnimationFrame(quadro); else rodando = false;
};
const acorda = QI.acorda = () => { if (!rodando) { rodando = true; ultimo = performance.now(); requestAnimationFrame(quadro); } };
QI.respinga = (x, y, n, cores, forca = 1) => { if (D.calmo) n = n / 3 | 0; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = (60 + Math.random() * 260) * forca; pontos.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 2 + Math.random() * 7, a, f: Array.from({ length: 6 }, () => .6 + Math.random() * .7), v: 0, dur: .35 + Math.random() * .4, c: cores[Math.random() * cores.length | 0] }); } acorda(); };
/* ---------- juntar ---------- */
const TI = '#17120f';
QI.une = (a, b) => {
  const r = QI.junta(a.n, b.n), x = b.x, y = b.y; b.perto = false;
  if (!r) { S.nao(); a.x = b.x + (a.x < b.x ? -96 : 96); a.vs = 3; b.vs = -3; QI.recado(a.n.t === 'l' || b.n.t === 'l' ? 'Essa lenda já está completa.' : 'Esses dois não se misturam.'); QI.guardaMesa(); acorda(); return null; }
  tiraItem(a); tiraItem(b); QI.passado.push([a.k, b.k]); if (QI.passado.length > 8) QI.passado.shift();
  const fim = () => {
    const novo = QI.registra(r, a.n, b.n), i = cria(r, x, y, { s: D.calmo ? 1 : 1.42, vs: 0 }), A = QI.A[r.id], seg = novo === 'nova' && A.cap === 'Segredos';
    QI.respinga(x, y, novo === 'nova' ? 26 : 10, novo === 'nova' ? [TI, TI, QI.CORES.r, QI.CORES.y, QI.CORES.b] : [TI], novo === 'nova' ? 1.25 : .8);
    if (seg) S.segredo(); else if (novo === 'nova') S.nova(); else if (novo) S.invento(); else S.velha();
    if (navigator.vibrate && D.vibra !== false) try { navigator.vibrate(novo === 'nova' ? [12, 40, 22] : 9); } catch (e) {}
    QI.saiu(r, novo, i); QI.guardaMesa(); acorda();
  };
  if (D.calmo) fim(); else { fusoes.push({ a, b, ax: a.x, ay: a.y, bx: b.x, by: b.y, x, y, t0: performance.now(), dur: 150, fim }); acorda(); }
  return r;
};
QI.passado = [];
/* ---------- dedo e mouse ---------- */
const peg = QI.peg = { item: null, vx: 0 }, dedos = new Map(); let pan = null, zoom = null, longo = 0, toque = null;
const achaItem = (x, y, menos) => { const [mx, my] = mundo(x, y); let m = null, d0 = 1e9; for (let q = itens.length - 1; q >= 0; q--) { const i = itens[q]; if (i === menos) continue; const dx = mx - i.x, dy = my - i.y; if (Math.abs(dx) < 46 && dy > -44 && dy < 44 + i.linhas.length * 15) { const d = Math.hypot(dx, dy); if (d < d0) { d0 = d; m = i; } } } return m; };
const achaPar = i => { let m = null, d0 = PERTO; for (const o of itens) if (o !== i) { const d = Math.hypot(o.x - i.x, (o.y - i.y) * .92); if (d < d0) { d0 = d; m = o; } } return m; };
const naGaveta = (x, y) => { const r = $('#gaveta').getBoundingClientRect(); return x >= r.left && y >= r.top && y <= r.bottom; };
const pega = QI.pega = (i, id, x, y, novo) => { peg.item = i; peg.id = id; peg.dx = novo ? 0 : mundo(x, y)[0] - i.x; peg.dy = novo ? 30 / cam.z : mundo(x, y)[1] - i.y; peg.ux = x; peg.par = null; peg.novo = novo; i.alvo = 1.14; const p = itens.indexOf(i); itens.splice(p, 1); itens.push(i); S.pega(); document.body.classList.add('pegando'); move(x, y); acorda(); };
const move = (x, y) => { const i = peg.item; if (!i) return; if (QI.espelhado && !naGaveta(x, y)) x = W - x; const [mx, my] = mundo(x, y); i.x = mx - peg.dx; i.y = my - peg.dy; peg.vx += (x - peg.ux) * .5; peg.ux = x; const fora = naGaveta(x, y); document.body.classList.toggle('largar', fora && !peg.novo); const p = fora ? null : achaPar(i); if (p !== peg.par) { if (peg.par) { peg.par.perto = false; peg.par.alvo = 1; } peg.par = p; if (p) { p.perto = true; p.alvo = 1.1; } } acorda(); };
const larga = (x, y) => { const i = peg.item; if (!i) return; const p = peg.par; peg.item = null; peg.par = null; i.alvo = 1; document.body.classList.remove('pegando', 'largar'); if (naGaveta(x, y)) { tiraItem(i); if (!peg.novo) S.papel(); QI.guardaMesa(); acorda(); return; } if (p) { p.alvo = 1; p.perto = false; QI.une(i, p); return; } S.solta(); QI.guardaMesa(); acorda(); };
cv.addEventListener('pointerdown', e => {
  S.abre(); QI.fechaMini && QI.fechaMini(); dedos.set(e.pointerId, [e.clientX, e.clientY]); try { cv.setPointerCapture(e.pointerId); } catch (x) {}
  if (dedos.size === 2) { clearTimeout(longo); if (peg.item) { const i = peg.item; peg.item = null; i.alvo = 1; if (peg.par) { peg.par.perto = false; peg.par.alvo = 1; peg.par = null; } document.body.classList.remove('pegando', 'largar'); } pan = null; const [a, b] = [...dedos.values()]; zoom = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: cam.z, m: mundo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) }; return; }
  if (dedos.size > 2) return; let x = e.clientX, y = e.clientY; const ex = QI.espelhado ? W - x : x, i = achaItem(ex, y);
  if (e.button === 2) { if (i) { tiraItem(i); S.papel(); QI.guardaMesa(); acorda(); } dedos.delete(e.pointerId); return; }
  toque = { x, y, t: e.timeStamp, i, mexeu: false };
  if (i) { pega(i, e.pointerId, ex, y); longo = setTimeout(() => { if (toque && !toque.mexeu && peg.item === i) { peg.item = null; i.alvo = 1; document.body.classList.remove('pegando'); toque = null; QI.ficha(i.n); } }, 520); } else pan = { x, y, cx: cam.x, cy: cam.y };
});
cv.addEventListener('contextmenu', e => e.preventDefault());
const mexe = e => {
  if (dedos.has(e.pointerId)) dedos.set(e.pointerId, [e.clientX, e.clientY]);
  if (zoom && dedos.size >= 2) { const [a, b] = [...dedos.values()], cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2; cam.z = Math.max(.3, Math.min(2.2, zoom.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / zoom.d)); cam.x = zoom.m[0] - (cx - W / 2) / cam.z; cam.y = zoom.m[1] - (cy - H / 2) / cam.z; acorda(); return; }
  if (toque && Math.hypot(e.clientX - toque.x, e.clientY - toque.y) > 7) { toque.mexeu = true; clearTimeout(longo); }
  if (peg.item && e.pointerId === peg.id) { if (!toque || toque.mexeu || peg.novo) move(e.clientX, e.clientY); } else if (pan && dedos.has(e.pointerId)) { cam.x = pan.cx - (e.clientX - pan.x) / cam.z * (QI.espelhado ? -1 : 1); cam.y = pan.cy - (e.clientY - pan.y) / cam.z; acorda(); }
};
let duplo = null;
const solta = e => {
  dedos.delete(e.pointerId); clearTimeout(longo); if (dedos.size < 2) zoom = null; pan = null;
  if (peg.item && e.pointerId === peg.id) {
    const i = peg.item;
    if (toque && toque.i === i && !toque.mexeu && !peg.novo) { peg.item = null; i.alvo = 1; if (peg.par) { peg.par.perto = false; peg.par.alvo = 1; peg.par = null; } document.body.classList.remove('pegando', 'largar'); if (duplo && duplo.i === i && e.timeStamp - duplo.t < 360) { duplo = null; const c = cria(i.n, i.x + 74, i.y + 26, { s: .6 }); S.solta(); c.vs = 4; QI.guardaMesa(); } else duplo = { i, t: e.timeStamp }; acorda(); }
    else if (e.type === 'pointercancel') { peg.item = null; i.alvo = 1; document.body.classList.remove('pegando', 'largar'); if (peg.novo) tiraItem(i); acorda(); } else larga(e.clientX, e.clientY);
  }
  toque = null;
};
addEventListener('pointermove', mexe); addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
cv.addEventListener('wheel', e => { e.preventDefault(); const m = mundo(e.clientX, e.clientY); cam.z = Math.max(.3, Math.min(2.2, cam.z * Math.exp(-e.deltaY * .0012))); cam.x = m[0] - (e.clientX - W / 2) / cam.z; cam.y = m[1] - (e.clientY - H / 2) / cam.z; acorda(); }, { passive: false });
/* põe algo num lugar vazio perto do meio */
QI.poeNaMesa = n => { if (itens.length >= 160) { QI.recado('A mesa encheu. Passa a vassoura.'); S.nao(); return null; } const v = livre(), cx = (v.x0 + v.x1) / 2, cy = (v.y0 + v.y1) / 2; let b = null; const lb = $('#ladoB').getBoundingClientRect(); for (const sep of [104, 88, 74, 58]) { for (let q = 0; q < 260 && !b; q++) { const a = q * 2.4, R = 13 * Math.sqrt(q) * 1.9, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R * .95; if (x < v.x0 + 52 || x > v.x1 - 52 || y < v.y0 + 48 || y > v.y1 - 60 || (x > lb.left - 40 && y > lb.top - 74 && y < lb.bottom + 40)) continue; const [mx, my] = mundo(x, y); if (itens.every(i => Math.hypot(i.x - mx, (i.y - my) * .82) > sep)) b = [mx, my]; } if (b) break; } if (!b) { const [mx, my] = mundo(cx + (Math.random() - .5) * 150, cy + (Math.random() - .5) * 150); b = [mx, my]; } const i = cria(n, b[0], b[1], { s: D.calmo ? 1 : 1.35 }); S.solta(); QI.guardaMesa(); acorda(); return i; };
QI.varre = () => { if (!itens.length) return; S.varre(); const l = itens.splice(0); D.varrido = l.map(i => [i.k, i.x, i.y]); if (!D.calmo) for (const i of l) { const [x, y] = [i.x, i.y]; QI.respinga(x, y, 3, [TI], .6); } QI.guardaMesa(); acorda(); return l.length; };
QI.desvarre = () => { for (const [k, x, y] of D.varrido || []) { const n = QI.ler(k); if (n) cria(n, x, y, { s: .7 }); } D.varrido = null; QI.guardaMesa(); acorda(); };
QI.centra = () => { if (!itens.length) { cam.x = cam.y = 0; cam.z = 1; return acorda(); } const v = livre(); let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const i of itens) { a = Math.min(a, i.x - 60); b = Math.max(b, i.x + 60); c = Math.min(c, i.y - 50); d = Math.max(d, i.y + 90); } cam.z = Math.max(.35, Math.min(1.1, (v.x1 - v.x0) / (b - a), (v.y1 - v.y0) / (d - c))); cam.x = (a + b) / 2 - ((v.x0 + v.x1) / 2 - W / 2) / cam.z; cam.y = (c + d) / 2 - ((v.y0 + v.y1) / 2 - H / 2) / cam.z; acorda(); };
QI.montaMesa = () => { itens.length = 0; for (const [k, x, y] of D.mesa || []) { const n = QI.ler(k); if (n) cria(n, x, y); } mede(); };
QI.refazNomes = () => { for (const i of itens) i.linhas = quebra(QI.nome(i.n)); acorda(); };
QI.tiraItem = tiraItem;
})();
