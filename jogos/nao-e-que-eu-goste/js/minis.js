/* Moldura dos minijogos: explica, joga, dá as estrelas. Cada jogo mora em minis2.js e minis3.js. */
import { cfg, lim, el, botao, TAU } from './nucleo.js'; import { som } from './som.js'; import { palco, W, H, DPR } from './palco.js'; import { estrelas } from './telas.js'; import { folha } from './traco.js';
import { torque, partida, chuva, mao } from './minis2.js'; import { cozinha, cha, hoquei, gato, ultimo } from './minis3.js';
const C = document.getElementById('mini'), g = C.getContext('2d', { alpha: false }), T = document.getElementById('tela'); const JOGOS = { torque, partida, chuva, mao, cozinha, cha, hoquei, gato, ultimo };
let A = null; export const emJogo = () => !!A;
/* espaço de cada jogo: 600 x 640 no meio da tela, com sobra dos lados; (0,0) é o centro */
const mede = () => { C.width = W * DPR; C.height = H * DPR; C.style.width = W + 'px'; C.style.height = H + 'px'; const m = W < H ? 0 : 6; A.k = Math.min(W / 600, (H - 64 - m) / 640); A.vw = W / A.k; A.vh = H / A.k; A.oy = 30 / A.k; };
const para = e => { const r = C.getBoundingClientRect(); return [(e.clientX - r.left - W / 2) / A.k, (e.clientY - r.top - H / 2) / A.k - A.oy]; };
C.addEventListener('pointerdown', e => { if (!A || A.fase !== 'vai') return; e.preventDefault(); try { C.setPointerCapture(e.pointerId); } catch (x) { } const [x, y] = para(e); A.p.x = x; A.p.y = y; A.p.on = true; A.p.dedo = e.pointerType !== 'mouse'; A.j.aperta?.(x, y); });
C.addEventListener('pointermove', e => { if (!A) return;[A.p.x, A.p.y] = para(e); A.p.viu = true; if (A.fase === 'vai') A.j.move?.(A.p.x, A.p.y); });
for (const n of ['pointerup', 'pointercancel']) C.addEventListener(n, e => { if (!A) return; if (A.p.on) { A.p.on = false; if (A.fase === 'vai') A.j.solta?.(...para(e)); } });
C.addEventListener('contextmenu', e => e.preventDefault());
const TEC = { ArrowLeft: 'e', a: 'e', ArrowRight: 'd', d: 'd', ArrowUp: 'c', w: 'c', ArrowDown: 'b', s: 'b' };
export function tecla(e, desce) { if (!A || A.fase !== 'vai' || A.parado) return false; if (e.key === ' ' || e.key === 'Enter') { if (e.repeat) return true; if (desce) { A.p.on = true; A.j.tecla ? A.j.tecla() : A.j.aperta?.(A.p.x, A.p.y, true); } else { A.p.on = false; A.j.solta?.(A.p.x, A.p.y); } return true; } const k = TEC[e.key]; if (k) { A.t[k] = desce ? 1 : 0; if (desce && !e.repeat) A.j.seta?.(k); return true; } return false; }
export function abandona() { if (!A) return; const a = A; fecha(); a.ok({ estrelas: 0, venceu: false }); }
export function pularMini() { if (A && A.fase !== 'fim') { const a = A; fecha(); a.ok({ estrelas: 1, venceu: false }); } }
export const paraMini = v => { if (A) { A.parado = v; if (v) som.silencia(); } };
function fecha() { som.silencia(); A.caixa?.remove(); A = null; C.hidden = true; }
export function mini(n, arg, E) {
  if (window.__t && window.__mini) return Promise.resolve(window.__mini(n, arg));
  return new Promise(ok => {
    A = { ok, g, fase: 'aviso', p: { x: 0, y: 0, on: false }, t: { e: 0, d: 0, c: 0, b: 0 }, tempo: 0, treme: 0, voa: [], E, calmo: cfg.calmo }; const eu = A; C.hidden = false; mede();
    A.diz = (t, x = 0, y = -200, cor = '#fff', tam = 34) => A && A.voa.push({ t, x, y, cor, tam, u: 0 }); A.acaba = (estr, venceu = estr >= 2) => { if (A !== eu || A.fase === 'fim') return; A.fase = 'fim'; A.p.on = false; som.silencia(); setTimeout(() => { if (A !== eu) return; som.toca(estr >= 2 ? 'certo' : 'estrela'); const c = caixa(A.j.fim?.(estr, venceu) || ['Ainda dá para melhorar', 'Bom começo!', 'Muito bem!', 'Perfeito!'][estr]); c.append(estrelas(estr), botao('Continuar', 'bt', () => { som.toca('toque'); fecha(); ok({ estrelas: estr, venceu }); })); c.lastChild.focus({ preventScroll: true }); }, A.j.pausaFim ?? 700); };
    A.j = JOGOS[n](A, arg); const c = caixa(A.j.titulo); c.append(el('p', '', A.j.como)); const b = botao('Começar', 'bt', () => { som.liga(); som.toca('firme', .7); c.remove(); if (A === eu) { A.fase = 'vai'; A.tempo = 0; A.j.comeca?.(); } }); c.append(b); b.focus({ preventScroll: true });
  });
}
function caixa(t) { A.caixa?.remove(); const c = A.caixa = el('div', 'aviso'); c.append(el('h1', '', t)); T.append(c); return c; }
export function quadroMini(dt) {
  if (!A) return false; if (C.width !== Math.round(W * DPR) || C.height !== Math.round(H * DPR)) mede(); if (A.parado) dt = 0; A.tempo += dt; const vai = A.fase === 'vai' ? dt : 0; g.setTransform(DPR, 0, 0, DPR, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#2b1a2e'; g.fillRect(0, 0, W, H); g.save(); A.treme = Math.max(0, A.treme - dt * 3); const s = cfg.calmo ? 0 : A.treme * 7; g.translate(W / 2 + Math.sin(A.tempo * 70) * s, H / 2); g.scale(A.k, A.k); g.translate(0, A.oy); A.j.quadro(vai, dt); if (!A) { g.restore(); return true; }
  for (const v of A.voa) { v.u += dt; g.save(); g.globalAlpha = lim((1.1 - v.u) * 3); g.font = `900 ${v.tam}px "Zen Maru Gothic",sans-serif`; g.textAlign = 'center'; const e = 1 + .4 * Math.max(0, 1 - v.u * 7); g.translate(v.x, v.y - v.u * 34); g.scale(e, e); g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = '#2b1a2e'; g.strokeText(v.t, 0, 0); g.fillStyle = v.cor; g.fillText(v.t, 0, 0); g.restore(); } A.voa = A.voa.filter(v => v.u < 1.1); g.restore(); return true;
}
/* piloto automático só para os testes */
export const teste = { get A() { return A; } };
