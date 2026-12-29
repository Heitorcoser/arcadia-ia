/* As outras duas: o Sacola, que só chega quando ninguém olha, e o Imitador, que anda com a cara de alguém. */
import { ALT } from './fisica.js'; const rnd = (a, b) => a + Math.random() * (b - a), um = l => l[Math.random() * l.length | 0], hyp = Math.hypot, lim = (v, a, b) => v < a ? a : v > b ? b : v;
const livre = (S, a, x, z) => x > 1 && z > 1 && x < 299 && z < 179 && S.nav.livre[a * 216000 + (z * 2 | 0) * 600 + (x * 2 | 0)] === 1, and = y => Math.max(0, Math.min(2, Math.floor((y + .4) / ALT)));
const linha = (S, ax, ay, az, bx, by, bz) => { const dx = bx - ax, dy = by - ay, dz = bz - az, L = hyp(dx, dy, dz) || 1; return S.F.raio({ x: ax, y: ay, z: az }, { x: dx / L, y: dy / L, z: dz / L }, L).t > L - .3; };
const vira = (c, x, z, k) => { let e = Math.atan2(x - c.x, z - c.z) - c.yaw; e = Math.atan2(Math.sin(e), Math.cos(e)); c.yaw += e * Math.min(1, k); };
/* alguém está com os olhos nela? precisa de linha reta e de alguma luz */
export function visto(S, c) { for (const id in S.J) { const j = S.J[id]; if (j.caido || Math.abs(j.y - c.y) > 5) continue; const dx = c.x - j.x, dz = c.z - j.z, d = hyp(dx, dz); if (d > 48 || S.luz < .25 && !j.lan && !(j.celOn && d < 5) && d > 4) continue; const f = (-Math.sin(j.yaw) * dx - Math.cos(j.yaw) * dz) / (d || 1); if (f < .82 && d > 1) continue; if (linha(S, j.x, j.y + 1.6, j.z, c.x, c.y + 1.7, c.z)) return j; } return null; }
const alvo = (S, c) => { const j = S.J[c.quem]; if (j && !j.caido) return j; const L = S.vivos().filter(q => Math.abs(q.y - c.y) < 3); const p = um(L.length ? L : S.vivos()); c.quem = p?.id; return p; };
/* um canto escondido de quem ela persegue */
function esconde(S, c, j, min = 14, max = 34) { const a = and(c.y); for (let n = 0; n < 26; n++) { const w = rnd(0, 6.283), d = rnd(min, max), x = c.x + Math.sin(w) * d, z = c.z + Math.cos(w) * d; if (!livre(S, a, x, z) || j && (hyp(x - j.x, z - j.z) < 12 || n < 18 && linha(S, j.x, j.y + 1.6, j.z, x, a * ALT + 1.6, z))) continue; if (S.vai(c, x, a * ALT, z)) return true; } return false; }
export function sacola(S, c, dt) {
  const j = alvo(S, c); if (!j) return; const d = hyp(j.x - c.x, j.z - c.z), mesmo = Math.abs(j.y - c.y) < 2.5, v = visto(S, c); c.olhado = v ? (c.olhado || 0) + dt : Math.max(0, (c.olhado || 0) - dt * .4); c.toc -= dt;
  if (c.est === 'foge') { if (S.anda(c, 4.8, dt) || c.fase > 16) { c.est = 'espera'; c.tt = rnd(7, 16) * (S.luz > .4 ? 2.2 : 1); c.P = null; if (c.leva) { S.cai(c.leva.k, c.leva.n, c.x, c.y, c.z, .3); c.leva = null; } } return; }
  if (c.est === 'espera') { c.tt -= dt; if (c.tt <= 0) { c.est = 'vaga'; c.quem = null; } return; }
  const corre = () => { c.est = 'foge'; c.fase = 0; c.olhado = 0; if (!esconde(S, c, v || j)) { c.est = 'espera'; c.tt = 4; } S.emite('papel', { x: c.x, y: c.y, z: c.z, c: c.id }); };
  if (c.olhado > (v && hyp(v.x - c.x, v.z - c.z) < 9 ? 1 : 2.4)) return corre();
  if (c.est === 'vaga') { if (mesmo && d < 27 && linha(S, c.x, c.y + 1.7, c.z, j.x, j.y + 1.4, j.z)) { c.est = 'espia'; c.fase = 0; c.P = null; return; } if (v) return vira(c, j.x, j.z, dt * 6); if (!c.P || c.tp <= 0 && !c.noElo) { c.tp = 2.5; S.vai(c, j.x, j.y, j.z); } S.anda(c, d > 45 ? 4.4 : 2.2, dt); return; }
  if (c.est === 'espia') { vira(c, j.x, j.z, dt * 5); if (v) c.fase = 0; if (S.luz > .4 && S.fase === 'dia') { if (c.fase > 25) corre(); return; } if (c.fase > 3.2) { c.est = 'chega'; c.tp = 0; } if (!mesmo || d > 34) c.est = 'vaga'; return; }
  if (c.est === 'chega') { // só anda enquanto ninguém olha
    if (v) { c.v = 0; return; } if (d < 1.5 && mesmo && !S.tapa(c, j)) { S.emite('golpe', { x: c.x, y: c.y, z: c.z, c: c.id }); S.fere(j, rnd(18, 26), 'criatura'); const L = j.inv.map((s, i) => s && !/^lanterna/.test(s.k) ? i : -1).filter(i => i >= 0); if (L.length) { const i = um(L); c.leva = j.inv[i]; j.inv[i] = null; j.mud = 1; S.emite('levou', { id: j.id, k: c.leva.k }); } c.gesto = 'ataca'; return corre(); }
    if (!mesmo || d > 40) { c.est = 'vaga'; return; } if (c.tp <= 0 && !c.noElo) { c.tp = .9; c.ok = S.vai(c, j.x, j.y, j.z); } if (S.anda(c, 1.7, dt)) { vira(c, j.x, j.z, dt * 4); if (!c.ok && c.toc <= 0) { c.toc = rnd(7, 13); S.emite('bate3', { x: c.x, y: c.y + 1, z: c.z }); S.ruido(c.x, c.y, c.z, 17, null); c.fora = (c.fora || 0) + 1; if (c.fora > 4) { c.fora = 0; corre(); } } } return; }
  c.est = 'vaga';
}
const FALA = [0, 1, 5, 6, 10], cara = (S, c, j) => { const L = Object.values(S.J).filter(q => q.id !== j.id), q = um(L) || j; c.cara = [q.nome, q.cor]; };
export function imitador(S, c, dt) {
  const j = alvo(S, c); if (!j) return; const d = hyp(j.x - c.x, j.z - c.z), mesmo = Math.abs(j.y - c.y) < 2.5; if (!c.cara) cara(S, c, j); c.toc -= dt; c.rev = 0;
  if (c.est === 'foge') { c.rev = 1; if (S.anda(c, 5.4, dt) || c.fase > 14) { c.est = 'espera'; c.tt = rnd(35, 70); c.P = null; } return; }
  if (c.est === 'espera') { c.rev = 1; c.tt -= dt; if (c.tt <= 0) { c.est = 'vaga'; c.quem = null; c.cara = null; c.fora = 0; } return; }
  const corre = () => { c.est = 'foge'; c.fase = 0; if (!esconde(S, c, j, 20, 45)) { c.est = 'espera'; c.tt = 12; } };
  if (c.est === 'revela') { c.rev = 1; c.gesto = 'tonto'; vira(c, j.x, j.z, dt * 6); c.tt -= dt; if (c.tt <= 0) { if (c.susto) { c.susto = 0; corre(); } else { c.est = 'corre'; c.fase = 0; c.tp = 0; } } return; }
  if (c.est === 'corre') { c.rev = 1; if (d < 1.5 && mesmo && !S.tapa(c, j)) { S.emite('golpe', { x: c.x, y: c.y, z: c.z, c: c.id }); S.fere(j, rnd(28, 38), 'criatura'); return corre(); } if (c.fase > 7 || !mesmo) return corre(); if (c.tp <= 0 && !c.noElo) { c.tp = .4; S.vai(c, j.x, j.y, j.z); } S.anda(c, 5.7, dt); return; }
  const diz = () => { if (c.toc <= 0) { c.toc = rnd(11, 22); S.emite('fala', { id: 'c' + c.id, nome: c.cara[0], n: um(FALA), x: c.x, y: c.y + 1.6, z: c.z }); } };
  if (c.est === 'perto') { vira(c, j.x, j.z, dt * 4); diz(); if (d > 5.5) { c.est = 'vaga'; return; } c.tt -= dt * (visto(S, c) ? 1 : 2.2); if (c.tt <= 0) { c.est = 'revela'; c.tt = .95; S.emite('revela', { x: c.x, y: c.y, z: c.z, c: c.id }); } return; }
  c.est = 'vaga'; if (mesmo && d < 16) diz(); if (mesmo && d < 3 && !S.tapa(c, j)) { c.est = 'perto'; c.tt = rnd(6, 13); c.P = null; return; } if (!c.P || c.tp <= 0 && !c.noElo) { c.tp = 1.4; c.ok = S.vai(c, j.x, j.y, j.z); } if (S.anda(c, d > 24 ? 4.6 : 2.5, dt)) { vira(c, j.x, j.z, dt * 4); c.fora = (c.fora || 0) + dt; if (c.fora > 45) corre(); }
}
/* o assobio desmonta o disfarce */
export function assobio(S, j) { for (const c of S.C) if (c.tipo === 2 && ['vaga', 'perto'].includes(c.est) && hyp(c.x - j.x, c.z - j.z) < 15 && Math.abs(c.y - j.y) < 3) { c.est = 'revela'; c.tt = 1.5; c.susto = 1; S.emite('revela', { x: c.x, y: c.y, z: c.z, c: c.id }); } }
