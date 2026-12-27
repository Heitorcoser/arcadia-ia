/* Quase Infinito — os easter eggs que mexem com a mesa: algumas coisas não ficam quietas quando nascem */
(function () {
'use strict';
const QI = window.QI, D = QI.D, S = QI.som, EF = QI.EF, TI = '#17120f';
const poe = e => { e.t0 = performance.now(); EF.push(e); QI.acorda(); };
const empurra = (x, y, f, raio = 900) => { for (const i of QI.itens) { const dx = i.x - x, dy = i.y - y, d = Math.hypot(dx, dy) || 1; if (d < raio && d > 1) { const v = f * (1 - d / raio); i.vx = (i.vx || 0) + dx / d * v; i.vy = (i.vy || 0) + dy / d * v; } } };
const gotas = (n, dur, cor, w, h, vy, incl) => { const l = Array.from({ length: D.calmo ? n / 3 | 0 : n }, () => [Math.random(), Math.random(), .7 + Math.random() * .6]); return { dur, frente: (g, p, W, H) => { g.save(); g.globalAlpha = Math.min(1, p * 8, (1 - p) * 6); g.fillStyle = cor; for (const q of l) { const y = ((q[1] + p * vy * q[2]) % 1.1 - .05) * H, x = ((q[0] + p * incl * q[2] + (h < 6 ? Math.sin(p * 20 + q[1] * 9) * .012 : 0)) % 1.05) * W; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y + h * .3); g.lineTo(x + w * .4 + incl * 20, y + h); g.lineTo(x - w * .5, y + h * .5); g.fill(); } g.restore(); } }; };
const CONF = [QI.CORES.r, QI.CORES.y, QI.CORES.b, QI.CORES.g, QI.CORES.p, TI];
const festa = i => { for (let q = 0; q < 5; q++) setTimeout(() => QI.respinga(i.x + (Math.random() - .5) * 260, i.y + (Math.random() - .5) * 260, 18, CONF, 1.3), q * 170); };
const noite = (dur, a) => ({ dur, frente: (g, p, W, H, t) => { g.save(); g.globalAlpha = a * Math.min(1, p * 6, (1 - p) * 5); g.fillStyle = '#141026'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff6dc'; const r = QI.sorte('ceu'); for (let i = 0; i < 46; i++) { const x = r() * W, y = r() * H, z = 1 + r() * 2; if (r() > .2 + .15 * Math.sin(t / 300 + i)) { g.beginPath(); g.moveTo(x - z, y); g.lineTo(x, y - z); g.lineTo(x + z, y); g.lineTo(x, y + z); g.fill(); } } g.restore(); } });
const treme = dur => poe({ dur: D.calmo ? 1 : dur, treme: true });
const E = {
  terremoto() { S.estrondo(); treme(1100); }, trovao() { S.estrondo(); treme(260); }, vulcao(i) { S.estrondo(); treme(500); QI.respinga(i.x, i.y - 30, 40, [QI.CORES.r, QI.CORES.o, QI.CORES.y], 1.6); },
  explosao(i) { S.estrondo(); treme(420); empurra(i.x, i.y, 900, 420); }, bomba(i) { S.estrondo(); treme(600); empurra(i.x, i.y, 1500, 700); }, supernova(i) { S.estrondo(); treme(500); empurra(i.x, i.y, 1200, 800); QI.respinga(i.x, i.y, 60, CONF, 2); },
  'big-bang'(i) { S.estrondo(); treme(900); empurra(i.x, i.y, 2200, 1500); QI.respinga(i.x, i.y, 90, CONF, 2.6); poe({ dur: 700, frente: (g, p, W, H) => { g.save(); g.globalAlpha = (1 - p) * .85; g.fillStyle = '#fff6dc'; g.fillRect(0, 0, W, H); g.restore(); } }); },
  tornado(i) { S.sopro(); poe({ dur: 1900, passo: (l, dt, p) => { for (const o of l) { const dx = o.x - i.x, dy = o.y - i.y, d = Math.hypot(dx, dy); if (d < 460 && d > 6) { const a = Math.atan2(dy, dx) + dt * 5 * (1 - p) * (1 - d / 600); o.x = i.x + Math.cos(a) * d; o.y = i.y + Math.sin(a) * d; } } } }); }, furacao(i) { E.tornado(i); },
  ventania() { S.sopro(); for (const o of QI.itens) { o.vx = 260 + Math.random() * 300; o.vy = (Math.random() - .5) * 120; } }, tsunami() { S.agua(); for (const o of QI.itens) o.vy = -300 - Math.random() * 250; },
  chuva() { S.agua(); poe(gotas(90, 4200, QI.CORES.b, 2.4, 17, 9, -.5)); }, tempestade() { S.agua(); S.estrondo(); poe(gotas(150, 4200, QI.CORES.b, 2.6, 22, 13, -1.4)); }, neve() { poe(gotas(80, 6500, '#fffaf0', 4.5, 5, 3, .3)); }, nevasca() { S.sopro(); poe(gotas(170, 5200, '#fffaf0', 5, 5, 5, 4)); }, granizo() { S.agua(); poe(gotas(60, 2600, '#e4f3f7', 7, 7.5, 9, 0)); },
  noite() { poe(noite(9000, .62)); }, escuridao() { poe(noite(6000, .9)); }, eclipse() { poe(noite(4200, .8)); }, constelacao() { poe(noite(5000, .7)); },
  gravidade() { S.sopro(); const v = QI.livre(), y = QI.mundo(0, v.y1 - 70)[1]; poe({ dur: 1300, passo: (l, dt) => { for (const o of l) if (o.y < y) { o.vy = (o.vy || 0) + 2600 * dt; if (o.y + o.vy * dt >= y) { o.y = y; o.vy = -(o.vy || 0) * .3; if (Math.abs(o.vy) > 60) S.solta(); } } } }); },
  ima(i) { for (const o of QI.itens) if (o !== i) { const dx = i.x - o.x, dy = i.y - o.y, d = Math.hypot(dx, dy); if (d > 130 && d < 700) { o.vx = dx / d * (d - 120) * 2.6; o.vy = dy / d * (d - 120) * 2.6; } } },
  'buraco-negro'(i) { S.sopro(); poe({ dur: 1700, passo: (l, dt, p) => { for (const o of l.slice()) if (o !== i && o !== QI.peg.item) { const dx = i.x - o.x, dy = i.y - o.y, d = Math.hypot(dx, dy); if (d < 340) { const a = Math.atan2(-dy, -dx) + dt * 6, q = Math.max(0, d - dt * 330 * (1 + p)); o.x = i.x + Math.cos(a) * q; o.y = i.y + Math.sin(a) * q; o.alvo = Math.max(.1, q / 340); if (q < 14) { QI.tiraItem(o); S.velha(); } } } }, fim: () => { for (const o of QI.itens) o.alvo = 1; QI.guardaMesa(); } }); },
  espelho() { QI.espelhado = true; QI.acorda(); setTimeout(() => { QI.espelhado = false; QI.acorda(); }, 5200); }, bug() { QI.bugado = true; poe({ dur: 4200, passo() {}, fim: () => { QI.bugado = false; QI.acorda(); } }); },
  silencio() { S.calar(6000); }, 'fogos-de-artificio': festa, carnaval: festa, festa, 'festa-junina': festa, 'sexta-feira': festa, natal() { E.neve(); },
  aurora() { poe({ dur: 5200, atras: (g, p, W, H, t) => { g.save(); g.globalAlpha = .5 * Math.min(1, p * 5, (1 - p) * 4); for (let b = 0; b < 3; b++) { g.fillStyle = [QI.CORES.g, QI.CORES.v, QI.CORES.p][b]; g.beginPath(); g.moveTo(0, H * .1); for (let x = 0; x <= W; x += W / 14) g.lineTo(x, H * (.12 + b * .1) + Math.sin(x / 70 + t / 500 + b * 2) * 26); for (let x = W; x >= 0; x -= W / 14) g.lineTo(x, H * (.24 + b * .1) + Math.sin(x / 60 + t / 420 + b) * 30); g.fill(); } g.restore(); } }); },
  'arco-iris'(i) { QI.respinga(i.x, i.y, 50, CONF, 1.6); }, gigante(i) { i.s = 3; treme(300); }, monstro() { treme(240); },
  'maquina-do-tempo'(i) { const l = QI.passado.slice(0, -1).slice(-3); S.varre(); l.forEach(([a, b], q) => setTimeout(() => { for (const [k, d] of [[a, -70], [b, 70]]) { const n = QI.ler(k); if (n && QI.itens.length < 160) QI.cria(n, i.x + d + (Math.random() - .5) * 30, i.y - 120 - q * 104, { s: .3 }); } S.solta(); QI.guardaMesa(); QI.acorda(); }, 260 + q * 240)); },
  voce() { const n = QI.nomeDaPessoa(); setTimeout(() => QI.recado(n ? 'Achou você, ' + n + '.' : 'Achou você.'), 3300); },
  tudo() { setTimeout(() => QI.final(), 2600); },
};
QI.acontece = (n, i) => { const f = n.t === 'a' && !n.m.length && E[n.id]; if (f) f(i); };
/* palavras que fazem coisa na busca */
QI.PALAVRAS = {
  emoji: () => 'Aqui não tem disso. É tudo cortado à mão.', heitor: () => 'Foi ele que pediu este jogo.', cordel: () => { festa({ x: QI.cam.x, y: QI.cam.y }); return 'Pendurado no barbante, contando tudo em verso.'; },
  abracadabra: () => { E.aurora(); return 'Funcionou, mas não era para tanto.'; }, 'chuva de capivara': () => { S.agua(); poe({ dur: 6000, frente: (g, p, W, H) => { const c = QI.carimbo(QI.at('capivara')); for (let q = 0; q < 16; q++) { const y = ((q * .37 + p * 1.7) % 1.3 - .15) * H, x = (q * .618 % 1) * W; g.save(); g.translate(x, y); g.rotate(p * 5 * (q % 2 ? 1 : -1) + q); g.drawImage(c, -42, -42, 84, 84); g.restore(); } } }); return 'Previsão do tempo confirmada.'; },
  vassoura: () => { QI.varre(); return 'Varrido.'; }, 42: () => 'Certo. Mas qual era a pergunta?', gravidade: () => { E.gravidade(); return 'Tudo cai.'; }, socorro: () => 'Calma. Aperta em Dica.', infinito: () => 'Quase.',
};
QI.efeitos = E;
})();
