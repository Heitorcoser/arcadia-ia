// O ônibus por dentro: 24 bancos, lugares de pé na janela, quatro portas de folha dupla, e o corredor por onde se anda da porta até o banco.
// Quem entra sobe o degrau, anda pelo meio e senta; quem sai faz o caminho de volta. Vale igual para quem joga e para os bots.
import { PI, lim, dist } from './nucleo.js';
const CHAO = .64, alto = z => z > 5.05 ? 1.30 : z > 4.45 ? 1.0 : CHAO; // o chão sobe em cima do motor
// [x, alto do assento, z, virado para (-1 frente, 1 trás), chão no pé]
const L_ = [[-1.004, 1.397, -3.467, 1, .64], [-.572, 1.397, -3.467, 1, .64], [.572, 1.397, -3.467, 1, .64], [1.008, 1.397, -3.467, 1, .64], [1.008, 1.397, -4.511, -1, .885], [.578, 1.397, -4.511, -1, .885], [.578, 1.212, -.989, -1, .64], [1.011, 1.212, -.989, -1, .64], [1.011, 1.212, -.359, 1, .64], [.578, 1.212, -.359, 1, .64], [-.933, 1.212, -.989, -1, .64], [-.933, 1.212, -.259, -1, .64], [-1.012, 1.429, 2.265, -1, .64], [-.562, 1.429, 2.265, -1, .64], [-.562, 1.429, 2.898, 1, .64], [-1.012, 1.429, 2.898, 1, .64], [1.012, 1.429, 2.898, 1, .64], [.563, 1.429, 2.898, 1, .64], [.563, 1.429, 2.28, -1, .64], [1.012, 1.429, 2.28, -1, .64], [-1.012, 1.477, 4.461, -1, .999], [-.55, 1.477, 4.461, -1, .999], [.166, 1.325, 5.429, -1, 1.276], [.71, 1.325, 5.429, -1, 1.276]];
// meio de cada folha de porta: a da frente abre sozinha, as outras três abrem juntas, pelo mesmo botão
const VAO = [[-5.51, 'porta_fd'], [-2.70, 'porta_td'], [-1.98, 'porta_td'], [.47, 'porta_td'], [1.19, 'porta_td'], [4.0, 'porta_td']], FORA = 1.92;
const perto = z => VAO.reduce((m, v) => Math.abs(v[0] - z) < Math.abs(m[0] - z) ? v : m);
export const BANCO = [{ mot: 1, porta: 'porta_fd', q: [-.62, 1.32, -5.40], olho: [-.62, 1.93, -5.50], fora: [FORA, -5.51], pe: [-.62, .73, -5.95], giro: 2.3, vol: { c: [-.6237, 1.6043, -5.864], e: [0, .909, .4169], r: .275, g: 9 }, cambio: [-.28, 1.36, -5.72] },
  ...L_.map(([x, y, z, f, c]) => { const v = perto(z + f * .5); return { porta: v[1], q: [x, y + .10, z - f * .07], olho: [x, y + .72, z + f * .06], fora: [FORA, v[0]], pe: [x, Math.max(c + .06, y - .37), z - f * .07 - .47], abre: .11, ...(f > 0 ? { vira: PI } : {}), ...(Math.abs(x) < .85 ? { meio: 1 } : {}) }; })];
const D_ = BANCO.map((b, i) => i).filter(i => i);
// de pé, virado para o vidro, uma mão no ferro quando não está atirando
const P_ = (l, z) => { const c = CHAO, v = perto(z), x = l * .70; return { ext: 'pe', dentro: 1, de: D_, porta: v[1], q: [x, c + .86, z], olho: [x + l * .10, c + 1.60, z], fora: [FORA, v[0]], pe: [x, c, z + .02], abre: .16, pol: [.1, .15, -1], vira: -l * PI / 2, giro: 2.2, mira: [-1.45, 1.45], nome: l < 0 ? 'Ficar de pé na janela da esquerda' : 'Ficar de pé na porta da direita', faz: 'de pé no ônibus', seg: { L: [x - .24, c + 1.18, z - .40], R: [x + .24, c + 1.18, z - .40] } }; };
export const PE = [P_(-1, .62), P_(-1, 1.42), P_(-1, -1.85), P_(-1, -2.60), P_(1, -2.34), P_(1, .83), P_(1, 4.0)];
const Y = [0, 1, 0], folha = (k, z, a, seg) => ({ s: 1, p: [1.235, 0, z], e: Y, a, ...(seg ? { seg: 'porta_td' } : {}) });
// folha gira para dentro, presa na beirada de fora do vão
export const PORTA = { porta_fd: folha(0, -5.89, -1.48), porta_td: folha(0, -3.07, -1.48), porta_x3: folha(0, -1.60, 1.48, 1), porta_x4: folha(0, .11, -1.48, 1), porta_x5: folha(0, 1.55, 1.48, 1), porta_x6: folha(0, 4.41, 1.48, 1) };
// ---------- corredor ----------
// ponto de pé ao lado do banco
const lado = b => { if (b.mot) return [-.12, CHAO, -5.15]; if (b.ext) return [b.q[0] * .55, CHAO, b.q[2]]; const f = b.vira ? 1 : -1, z = b.q[2] + f * .42, x = Math.sign(b.q[0]) * (b.q[2] > 5 ? .1 : .16); return [x, alto(z), z]; };
// pontos do chão, do lugar i até fora da porta f = [x, z]. y0: altura do chão lá fora, medida no ônibus
export function caminho(B, i, f, y0 = 0) { const b = B[i], a = lado(b), z = f[1], L = [a]; if (Math.abs(a[2] - z) > .5) L.push([.08, alto(z), z + Math.sign(a[2] - z) * .30]); L.push([.62, CHAO - .02, z], [1.08, .49, z], [1.40, .40, z], [f[0], y0, z]); return L; }
// de um lugar para outro, sem sair
export const entre = (B, i, k) => [lado(B[i]), lado(B[k])];
// anda por uma lista de pontos: tamanho total e onde se está depois de tantos metros
export function trilho(L) { const S = [0]; for (let i = 1; i < L.length; i++) S.push(S[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][2] - L[i - 1][2])); const l = S[S.length - 1]; return { l, em(d) { d = Math.max(0, Math.min(l, d)); let i = 1; while (i < L.length - 1 && S[i] < d) i++; const a = L[i - 1], b = L[i] || a, t = lim((d - S[i - 1]) / ((S[i] ?? 1) - S[i - 1] || 1)); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }, rumo(d) { const a = this.em(d - .22), b = this.em(d + .22); return Math.atan2(a[0] - b[0], a[2] - b[2]); } }; }
export const TEMPO = { sai: .42, senta: .55, v: 2.3 }; // segundos para levantar, para sentar, e passo de quem anda lá dentro
export const dura = l => TEMPO.sai + l / TEMPO.v + TEMPO.senta;
