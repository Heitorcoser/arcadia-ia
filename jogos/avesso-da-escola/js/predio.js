/* Prédio: a escola em cima, os nove andares embaixo, o elevador do Cavaco no poço */
(function () {
'use strict';
const AV = window.AV, T = AV.T, { $, cria } = AV, S = AV.som, D = AV.D, mix = T.mix;
const P = $('#predio'), TERRA = '#2b1a26'; let LARG = 0, POCO = 56, SUP = 0, pisos = [], cab, cabY = 0, alvoY = 0;
const ALT = 164, FAIXA = 38, VAO = 9, TETO = 58, LAJE = 12;
/* planta: a primeira sala larga, o resto em pares. Exposições entram no fim. */
const EXPO = { 1: [{ id: 'gigantes', nome: 'Galeria dos gigantes' }], 7: [{ id: 'tradicoes', nome: 'Salão das tradições' }], 9: [{ id: 'porta', nome: 'A porta' }] };
const planta = n => { const s = AV.doAndar(n).concat(EXPO[n] || []), L = [], w = LARG - POCO - 54; let y = TETO, meia = (w - VAO) / 2, i = 0; if (s.length % 2) { L.push({ s: s[0], x: 0, y, w, h: ALT }); y += ALT + VAO; i = 1; } for (; i < s.length; i += 2) { L.push({ s: s[i], x: 0, y, w: meia, h: ALT }, { s: s[i + 1], x: meia + VAO, y, w: meia, h: ALT }); y += ALT + VAO; } return { L, alt: y + LAJE }; };
const dpr = () => Math.min(2.5, devicePixelRatio || 1);

const terra = (k, w, h, sem) => { const r = AV.sorteio(sem); k.r(0, 0, w, h, TERRA); k.seca(`M0 0H${w}V${h}H0Z`, '#3a2431', 4, 14, .8); for (let i = 0; i < h / 26; i++) { const x = r() < .5 ? r() * 14 : w - r() * 40, y = r() * h, q = 3 + r() * 8; k.c(x, y, q, r() < .5 ? '#4b303c' : '#533a33', q * .7); } };
const superficie = (k, w, h) => {
  const ceu = '#86c9c4', ch = h - 74; k.r(0, 0, w, h, ceu); k.seca(`M0 0H${w}V${h}H0Z`, '#9ad6cc', 2, 16, .7); k.c(w * .8, 96, 44, '#ffd65c'); k.seca(T.circ(w * .8, 96, 44), '#ff9d4d', 30, 8, .6);
  const nuvem = (x, y, e) => k.em(x, y, e, () => k.f('M-40 10C-52 8 -48 -8 -34 -6C-32 -22 -8 -24 -4 -10C6 -20 26 -14 24 0C40 -4 44 12 32 12Z', '#f6fbf0')); nuvem(w * .56, 70, .8); nuvem(w * .95, 178, .7);
  k.f(`M0 ${ch - 26}Q${w * .2} ${ch - 74} ${w * .42} ${ch - 36}T${w * .8} ${ch - 58}T${w} ${ch - 30}V${ch + 5}H0Z`, '#4f9f78').seca(`M0 ${ch - 26}Q${w * .2} ${ch - 74} ${w * .42} ${ch - 36}T${w * .8} ${ch - 58}T${w} ${ch - 30}V${ch + 5}H0Z`, '#2f7a62', 80, 9, .6);
  /* a escola */
  const ex = 62, ew = w - 108, ey = ch - 132; const par = `M${ex} ${ch}V${ey}H${ex + ew}V${ch}Z`; k.f(par, '#f3dfb0'); k.seca(par, '#e0bd7d', 90, 9, .55); k.f(`M${ex - 12} ${ey + 4}L${ex + 10} ${ey - 26}H${ex + ew - 10}L${ex + ew + 12} ${ey + 4}Z`, '#d9502f'); k.seca(`M${ex - 12} ${ey + 4}L${ex + 10} ${ey - 26}H${ex + ew - 10}L${ex + ew + 12} ${ey + 4}Z`, '#9c2f1c', 0, 8, .7);
  const n = Math.max(3, Math.floor(ew / 58)), pw = ew / n; for (let a = 0; a < 2; a++) for (let i = 0; i < n; i++) { const x = ex + i * pw + pw * .16, y = ey + 16 + a * 58, ww = pw * .68; if (a === 1 && i === (n >> 1)) { k.r(x - 2, y - 2, ww + 4, 62, '#1c6b70').r(x + ww / 2 - 1, y, 2, 58, '#0f464c').c(x + ww / 2 - 5, y + 32, 2, '#ffd65c').c(x + ww / 2 + 5, y + 32, 2, '#ffd65c'); continue; } k.r(x - 2, y - 2, ww + 4, 38, '#fff6de').r(x, y, ww, 34, AV.cheio() ? '#ffd95e' : '#33757c').r(x + ww / 2 - 1, y, 2, 34, '#fff6de').r(x, y + 16, ww, 2, '#fff6de'); if ((i + a) % 3 === 0 && !AV.cheio()) k.f(`M${x} ${y}h${ww * .4}l${-ww * .3} 34h${-ww * .1}Z`, '#5fa3a4'); }
  k.r(ex + 22, ey - 78, 3, 54, '#5b3a35'); k.f(`M${ex + 25} ${ey - 77}h34l-8 9 8 9h-34Z`, '#1f7a52').c(ex + 38, ey - 68, 4.500, '#ffd65c');
  k.r(0, ch, w, 6, '#2f7a52').r(0, ch + 5, w, h, '#6b4034'); k.seca(`M0 ${ch + 5}H${w}V${h}H0Z`, '#4a2a2c', 3, 9, .8); k.f(`M0 ${ch + 34}Q${w * .3} ${ch + 26} ${w * .6} ${ch + 36}T${w} ${ch + 32}V${h}H0Z`, TERRA); for (let i = 0; i < 9; i++) { const x = POCO + 20 + i * w / 9; k.s(`M${x} ${ch + 6}q${i % 2 ? 6 : -5} 12 ${i % 2 ? 1 : -8} ${20 + i % 3 * 6}`, '#8a5a40', 1.600); }
  const arv = (x, e) => k.em(x, ch, e, () => { k.r(-3, -40, 7, 42, '#5b3a35'); k.f('M-26 -42C-36 -60 -18 -78 -4 -76C10 -88 32 -72 26 -54C34 -40 12 -34 0 -38C-10 -30 -24 -32 -26 -42Z', '#2f7a52').seca('M-26 -42C-36 -60 -18 -78 -4 -76C10 -88 32 -72 26 -54C34 -40 12 -34 0 -38C-10 -30 -24 -32 -26 -42Z', '#174a3a', 60, 8, .7); }); arv(28, 1.050); arv(w - 22, .85);
  k.r(8, ch + 4, POCO - 8, h, '#120a12').r(4, ch - 4, POCO, 10, '#3a2430'); 
};
const poco = (k, h) => { k.r(8, 0, POCO - 8, h, '#120a12'); k.r(13, 0, 2.500, h, '#4e3a45').r(POCO - 7, 0, 2.500, h, '#4e3a45'); for (let y = 10; y < h; y += 34) k.r(9, y, 4, 3, '#4e3a45').r(POCO - 4, y, 4, 3, '#4e3a45'); };
const luzDe = s => s.niveis ? AV.luzes(s.id) / 4 : 1;
const desenhaPiso = (cv, n) => {
  const { L, alt } = planta(n), c = AV.ANDARES[n - 1], z = dpr(), ab = AV.aberto(n); cv.width = LARG * z; cv.height = alt * z; const g = cv.getContext('2d'); g.scale(z, z); const k = T.lapis(g); terra(k, LARG, alt, n * 13); poco(k, alt);
  const bx = POCO + 2, bw = LARG - POCO - 50; if (!ab) { k.r(bx, TETO - 6, bw, alt - TETO - LAJE + 2, '#1d1019'); k.seca(`M${bx} ${TETO - 6}h${bw}v${alt - TETO - LAJE + 2}h${-bw}Z`, '#3a2431', 84, 12, .55); const r = AV.sorteio(n); for (let i = 0; i < 6; i++) k.r(bx - 4, TETO + 6 + i * (alt - TETO - 40) / 6, bw + 8, 17, i % 2 ? '#6b4a38' : '#7d5a42', (r() - .5) * .09); T.imprime(cv, .9, z); return; }
  k.r(bx - 2, TETO - 8, bw + 6, alt - TETO - LAJE + 14, c.e); k.seca(`M${bx - 2} ${TETO - 8}h${bw + 6}v${alt - TETO - LAJE + 14}h${-bw - 6}Z`, mix(c.e, TERRA, .5), 0, 10, .6);
  for (const q of L) { const x = bx + 2 + q.x, y = q.y, w = q.w, h = q.h - FAIXA, l = luzDe(q.s); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); k.r(0, 0, w, h, c.p); k.seca(`M0 0H${w}V${h}H0Z`, mix(c.p, '#fff3d6', .13), 88, 12, .5); const e = h / 100; g.scale(e, e); const f = AV.CENAS[q.s.id]; if (f) f(k, w / e, c); g.setTransform(z, 0, 0, z, 0, 0); g.translate(x, y);
    if (l < 1) { g.globalCompositeOperation = 'multiply'; g.fillStyle = mix('#ffffff', mix(c.e, '#2b2440', .5), [.56, .4, .26, .13][l * 4 | 0]); g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; } g.restore();
    k.r(x, y + h, w, FAIXA, l >= 1 ? c.ui || c.a : mix(c.e, '#000000', .28)); }
  T.imprime(cv, .85, z);
};
const placaHtml = s => { const l = s.niveis ? AV.luzes(s.id) : -1; return `<span>${s.nome}${l < 0 ? '' : `<i>${[0, 1, 2, 3].map(i => `<b class="${i < l ? 'on' : ''}"></b>`).join('')}</i>`}</span>`; };
const montaPiso = n => { const a = pisos[n - 1], c = AV.ANDARES[n - 1], { L, alt } = planta(n), ab = AV.aberto(n); a.el.innerHTML = ''; a.el.style.height = alt + 'px'; a.pronto = false; a.cv = cria('canvas'); a.el.append(a.cv); const pl = cria('div', 'placa', `Andar −${n}<small>${ab ? c.nome : ''}</small>`); pl.style.cssText = `left:${POCO + 5}px;top:12px;color:${ab ? '#fff3dc' : '#b79c93'}`; a.el.append(pl); a.el.setAttribute('aria-label', 'Andar menos ' + n + ': ' + c.nome);
  if (!ab) { const f = c.pede - AV.luzes(); a.el.append(cria('div', 'trava', `<div><b>Fechado com tábuas</b><span>Acenda mais ${f} ${f === 1 ? 'lâmpada' : 'lâmpadas'} para abrir.</span></div>`)); return; }
  for (const q of L) { const b = cria('button', 'quarto', placaHtml(q.s)), l = luzDe(q.s); b.style.cssText = `left:${POCO + 4 + q.x}px;top:${q.y}px;width:${q.w}px;height:${q.h}px;color:${l >= 1 ? c.e : '#fff3dc'}`; b.dataset.sala = q.s.id; b.setAttribute('aria-label', q.s.nome + (q.s.niveis ? `, ${AV.luzes(q.s.id)} de 4 lâmpadas` : '')); a.el.append(b); } };
const pintaVisiveis = () => { const y0 = scrollY - 500, y1 = scrollY + innerHeight + 500; for (const a of pisos) { const t = a.el.offsetTop, h = a.el.offsetHeight; if (t + h > y0 && t < y1) { if (!a.pronto) { a.pronto = true; desenhaPiso(a.cv, a.n); } } else if (a.pronto && (t > y1 + 2600 || t + h < y0 - 2600)) { a.pronto = false; a.cv.width = a.cv.height = 1; } } };
const andarVisto = () => { const m = scrollY + innerHeight * .45; let q = 0; for (const a of pisos) if (a.el.offsetTop <= m) q = a.n; return q; };
let visto = -1; const aoRolar = () => { pintaVisiveis(); const n = andarVisto(); if (n !== visto) { visto = n; for (const b of $('#painel').children) b.setAttribute('aria-current', +b.dataset.n === n); if (n) S.andar(n - 1); } const a = pisos[Math.max(0, n - 1)]; alvoY = n && a ? a.el.offsetTop + TETO + 74 : SUP - 96; };
const monta = () => {
  LARG = Math.min(innerWidth, 640); SUP = Math.max(560, Math.min(innerHeight * .92, 720)); P.innerHTML = ''; pisos = [];
  const s = cria('section', 'sup', `<canvas></canvas><h1>O Avesso<br>da Escola</h1><p>Embaixo dela tem nove andares que não estão na planta. Desça.</p>`); s.style.height = SUP + 'px'; P.append(s); { const cv = $('canvas', s), z = dpr(); cv.width = LARG * z; cv.height = SUP * z; const g = cv.getContext('2d'); g.scale(z, z); superficie(T.lapis(g), LARG, SUP); T.imprime(cv, .9, z); }
  for (let n = 1; n <= 9; n++) { const el = cria('section', 'piso'); P.append(el); pisos.push({ n, el }); montaPiso(n); }
  const fundo = cria('div', 'piso'); fundo.style.height = '120px'; const fc = cria('canvas'); fundo.append(fc); P.append(fundo); { const z = dpr(); fc.width = LARG * z; fc.height = 120 * z; const g = fc.getContext('2d'); g.scale(z, z); const k = T.lapis(g); terra(k, LARG, 120, 99); k.r(8, 0, POCO - 8, 34, '#120a12'); T.imprime(fc, .9, z); }
  cab = cria('canvas'); cab.id = 'cabine'; const z = dpr(), cw = POCO + 4, chh = 74; cab.width = cw * z; cab.height = chh * z; cab.style.cssText = `left:6px;top:0;width:${cw}px;height:${chh}px`; const g = cab.getContext('2d'); g.scale(z, z); const k = T.lapis(g); k.r(23, 0, 3, 12, '#8a7480').r(1, 8, 48, 60, '#d9502f').r(5, 13, 40, 50, '#ffe2a3').r(1, 64, 48, 6, '#7d1f1a').r(1, 6, 48, 6, '#7d1f1a'); k.em(24, 41, .43, () => AV.cavaco(k, 'cabine')); T.imprime(cab, .7, z); P.append(cab);
  const pn = $('#painel'); pn.innerHTML = ''; for (let n = 0; n <= 9; n++) { const b = cria('button', n && !AV.aberto(n) ? 'fechado' : '', n ? '−' + n : 'T'); b.dataset.n = n; b.setAttribute('aria-label', n ? 'Ir para o andar menos ' + n : 'Ir para o térreo'); b.onclick = () => AV.vai(n); pn.append(b); }
  conta(); visto = -1; aoRolar(); cabY = alvoY; poeCab();
};
const conta = () => { $('#conta').innerHTML = `<em></em>${AV.luzes()} de ${AV.total()}`; $('#conta').setAttribute('aria-label', AV.luzes() + ' de ' + AV.total() + ' lâmpadas acesas'); };
const poeCab = () => { cab.style.transform = `translateY(${cabY.toFixed(1)}px)`; };
AV.vai = (n, seco) => { const y = n ? pisos[n - 1].el.offsetTop - 62 : 0; S.elevador(Math.abs((visto < 0 ? 0 : visto) - n)); scrollTo({ top: y, behavior: seco || D.calmo ? 'auto' : 'smooth' }); };
let ant = 0; const passo = a => { requestAnimationFrame(passo); const dt = Math.min(.05, (a - ant) / 1000); ant = a; if (!cab || document.body.classList.contains('emsala')) return; const d = alvoY - cabY; if (Math.abs(d) > .4) { cabY += d * Math.min(1, dt * 5); poeCab(); } };
P.addEventListener('click', e => { const b = e.target.closest('[data-sala]'); if (!b) return; S.abre(); S.toca(); S.toque(); const id = b.dataset.sala; if (AV.salas[id]) AV.entra(id); else AV.expo(id); });
addEventListener('scroll', aoRolar, { passive: true }); let tr = 0, li = innerWidth; addEventListener('resize', () => { clearTimeout(tr); tr = setTimeout(() => { if (innerWidth !== li) { li = innerWidth; const n = visto; monta(); if (n > 0) AV.vai(n, true); } else aoRolar(); }, 180); });
let antes = []; AV.foto = () => { antes = AV.ANDARES.map(a => a.n).map(AV.aberto); };
AV.voltou = id => { const n = id && AV.salas[id] ? AV.salas[id].andar : 0; conta(); const ab = AV.ANDARES.map(a => a.n).map(AV.aberto), novos = []; ab.forEach((v, i) => { if (v && !antes[i]) novos.push(i + 1); if (v !== antes[i] || i + 1 === n || !v) montaPiso(i + 1); }); antes = ab; for (const b of $('#painel').children) b.className = +b.dataset.n && !AV.aberto(+b.dataset.n) ? 'fechado' : ''; visto = -1; aoRolar(); if (novos.length) { S.sineta(2); AV.fala(`Abriu o andar −${novos[0]}: ${AV.ANDARES[novos[0] - 1].nome}.`, 'viva', ['Descer', () => AV.vai(novos[0])]); } else AV.convida(); };
AV.convida = () => { if (AV.luzes() >= AV.PORTA && D.fim < 1) AV.fala('Setenta lâmpadas. A porta do último andar destrancou.', 'oi', ['Ir até lá', () => AV.vai(9)]); else if (AV.cheio() && D.fim < 2) AV.fala('Todas acesas. Suba até o térreo para ver a escola.', 'viva', ['Subir', () => AV.final(2)]); };
AV.fala = (txt, pose, bt) => { const f = $('#fala'); f.innerHTML = ''; f.append(AV.tatu(pose || 'oi', 84), cria('p', '', txt)); const b = cria('button', 'chapa', bt ? bt[0] : 'Certo'); b.onclick = () => { S.toque(); f.hidden = true; if (bt) bt[1](); }; f.append(b); f.hidden = false; };
AV.monta = () => { AV.foto(); monta(); }; AV.repinta = () => { for (const a of pisos) montaPiso(a.n); conta(); aoRolar(); };
requestAnimationFrame(passo);
})();
