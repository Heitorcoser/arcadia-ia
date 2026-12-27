// Escuridão · estúdio: lê a partitura (acordes + faixas em texto) e grava em estéreo.
import { SR, INST, BAT, FXF, hz, rnd, semear, coro, eco, reverb, mestre } from './sintetizador.mjs';
const NT = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
export function midi(s) { const m = /^([a-g])([#b]?)(-?\d)$/.exec(s); if (!m) throw Error('nota inválida: ' + s); return 12 * (+m[3] + 1) + NT[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); }
const TIPOS = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], dim: [0, 3, 6], aug: [0, 4, 8], sus4: [0, 5, 7], sus2: [0, 2, 7], add9: [0, 4, 7, 14], madd9: [0, 3, 7, 14], 5: [0, 7] };
export function acorde(s, tr = 0) { const m = /^([A-G])([#b]?)([^/]*)(?:\/([A-G])([#b]?))?$/.exec(s); if (!m || !(m[3] in TIPOS)) throw Error('acorde inválido: ' + s); const pc = (a, b) => (NT[a.toLowerCase()] + (b === '#' ? 1 : b === 'b' ? -1 : 0) + tr + 24) % 12; const r = pc(m[1], m[2]); return { r, iv: TIPOS[m[3]], bx: m[4] ? pc(m[4], m[5]) : r }; }
const BATIDAS = {
  rock: { b: 'x..x..x.x.......', c: '....X.......X...', h: 'x.x.x.x.x.x.x.x.' },
  rockG: { b: 'x..x..x.x..x..x.', c: '....X.......X..o', o: '..x...x...x...x.' },
  duplo: { b: 'xoxoxoxoxoxoxoxo', c: '....X.......X...', r: 'x.x.x.x.x.x.x.x.' },
  galope: { b: 'x.xxx.xxx.xxx.xx', c: '....X.......X...', h: 'x...x...x...x...' },
  punk: { b: 'x...x...x...x...', c: '..X...X...X...X.', h: 'x.x.x.x.x.x.x.x.' },
  pick: { b: 'x.........x.....', c: '....X..o.o..X..o', h: 'x.x.x.x.x.x.x.x.' },
  pick2: { b: 'x.x.......x..x..', c: '....X..o.o..X.o.', o: '..............x.', h: 'xxxxxxxxxxxxxx..' },
  casa: { b: 'x...x...x...x...', k: '....X.......X...', o: '..x...x...x...x.', s: 'xoxoxoxoxoxoxoxo' },
  meio: { b: 'x.....x.........', c: '........X.......', h: 'x...x...x...x...' },
  meioG: { b: 'x..x..x.....x.x.', c: '........X.......', h: 'x.x.x.x.x.x.x.x.', q: 'x...............' },
  lerdo: { b: 'x......x..x.....', c: '....X.......X..o', h: 'x.oxx.oxx.oxx.ox' },
  trip: { b: 'x.....x...x.....', c: '....X.......X...', h: 'x.x.x.xxx.x.x.x.', s: '..o...o...o...o.' },
  coracao: { x: 'x..o............' }, relogio: { l: 'x.......o.......' },
  tribo: { q: 'x.......x.......', g: '...x..x....x..x.', m: '......x.......xx' },
  triboG: { q: 'x.....x.x.....x.', g: '..x.x..x..x.x..x', m: '...x.....x.x....', c: '........X.......' },
  marcha: { b: 'x.......x.......', c: 'X..xx.x.X..xx.xx', q: 'x...............' },
  valsa: { b: 'x...........', c: '....o...o...', s: '....x...x...' },
  valsaG: { b: 'x.....x.....', c: '....X...X..o', h: 'x.x.x.x.x.x.' },
  valsaR: { b: 'x.x...x.x...', c: '....X.....X.', o: 'x...x...x...' },
  viraA: { b: 'x...x...x...x...', c: 'x.xxx...X.X.XXXX', t: '....xx......x...', m: '......xx........' }, viraV: { b: 'x...x...x...', c: 'x.xxX.X.XXXX' },
  prato: { p: 'x...............' }, nada: {}
};
const ALVO = { m: -17, m2: -18.5, m3: -18.5, mf: -21, mb: -23, mt: -20, l: -18, p: -17, sn: -25, k: -26, kp: -25, k2: -28, c: -26, u: -25, g: -23, g2: -23, gf: -25, gf2: -25, o: -27, a: -23, e: -23, b: -18, s: -20, w: -21, bf: -20, d: -16, df: -15, tk: -27, h: -20 };
export function grava(song, { furia = false, so = null } = {}) {
  semear(song.sm ?? 77); const comp = song.comp ?? 16, st = 60 / song.bpm / 4, seq = song.ordem.split(' ');
  const niveis = {}; let passos = 0; const partes = seq.map(k => { const s = song.partes[k]; if (!s) throw Error('parte ' + k); const ac = s.ac.trim().split(/\s+/).map(b => b.split(',').map(c => acorde(c, s.tr ?? 0))); const o = { s, ac, ini: passos, n: ac.length * comp }; passos += o.n; return o; });
  const loop = song.solto ? 0 : 1, dur = passos * st, cauda = song.cauda ?? 5, N = Math.ceil((dur + cauda) * SR), L = new Float32Array(N), D = new Float32Array(N), RV = new Float32Array(N), EC = new Float32Array(N), LN = Math.round(dur * SR);
  const quando = p => { const q = Math.floor(p), sw = q % 2 ? (song.swing ?? 0) : 0; return (p + sw) * st; };
  for (const [nome, m] of Object.entries(song.mix)) {
    if (m.c === 1 && !furia || m.c === -1 && furia || so && !so.includes(nome)) continue;
    const B = new Float32Array(N); let usou = false;
    const toca = (p, n, d, v) => { usou = true; const hum = m.reto ? 0 : (rnd() - .5) * .006; INST[m.i](B, Math.max(0, Math.floor((quando(p) + hum) * SR)), n + (m.tr ?? 0), Math.max(.03, d * st * (m.leg ?? .96)), v * (.93 + rnd() * .1), m.op); };
    for (const { s, ac, ini, n } of partes) {
      let val = s[nome]; if (val == null) continue; let tr = s.tr ?? 0; if (Array.isArray(val)) { tr += val[1]; val = val[0]; }
      const nb = ac.length, noAc = (b, q) => { const l = ac[b]; return l[Math.min(l.length - 1, Math.floor(q / comp * l.length))]; };
      if (m.t === 'n') {
        let p = 0, d = 4; for (const tk of val.split(/[\s|]+/).filter(Boolean)) { const v = tk.includes('!') ? 1 : tk.includes('?') ? .5 : .8, [a, l] = tk.replace(/[!?]/g, '').split(':'); if (l) d = +l; if (a !== '.') for (const x of a.split('+')) toca(ini + p, midi(x) + tr, d, v); p += d; }
        if (Math.abs(p % n) > .01 && Math.abs(p - n) > .01) throw Error(`${song.nome}/${nome}: ${p} passos, devia ter ${n}`);
        if (p < n) throw Error(`${song.nome}/${nome}: melodia curta (${p}/${n})`);
      } else if (m.t === 'd') {
        const nomes = val.split(' '); for (let b = 0; b < nb; b++) { const bt = BATIDAS[nomes[b % nomes.length]]; if (!bt) throw Error('batida ' + val); for (const [q, pt] of Object.entries(bt)) for (let i = 0; i < comp; i++) { const ch = pt[i % pt.length]; if (ch === '.') continue; usou = true; BAT[q](B, Math.floor((quando(ini + b * comp + i) + (q === 'b' ? 0 : rnd() * .003)) * SR), (ch === 'X' ? 1 : ch === 'x' ? .8 : .35) * (.92 + rnd() * .12)); } }
      } else {
        const pats = val.split(' '); for (let b = 0; b < nb; b++) {
          const pt = pats[b % pats.length]; if (pt.length !== comp) throw Error(`${song.nome}/${nome}: desenho "${pt}" tem ${pt.length}, devia ter ${comp}`);
          for (let i = 0; i < comp; i++) {
            const ch = pt[i]; if (ch === '.' || ch === '-') continue; let d = 1; while (i + d < comp && pt[i + d] === '.') d++; if (ch === 'x' && m.t === 'a') d = Math.min(d, 1);
            const c = noAc(b, i), lo = m.lo ?? 48, p = ini + b * comp + i, sobe = pc => { let q = lo + ((pc - lo) % 12 + 12) % 12; return q; };
            if (m.t === 'b') { const base = sobe(c.bx), q = ({ R: base, r: base + 12, 5: base + c.iv[2 % c.iv.length], 3: base + c.iv[1], 7: base + 10, q: base - 5, s: base + 1 })[ch]; if (q == null) throw Error('baixo ' + ch); toca(p, q, d, ch === 'R' ? .95 : .8); }
            else if (m.t === 'a') { const ns = m.voz === 'quinta' ? [sobe(c.r), sobe(c.r) + (c.iv[2] ?? 7), sobe(c.r) + 12] : [...new Set(c.iv.map(k => sobe(c.r + k)))].sort((a, b) => a - b); ns.forEach((q, k) => toca(p + (m.rasga ? k * .12 : 0), q, d, ch === 'X' ? .9 : .7)); }
            else if (m.t === 'k') { const ns = c.iv.map(k => sobe(c.r + k)).sort((a, b) => a - b), k = parseInt(ch, 16); toca(p, ns[k % ns.length] + 12 * Math.floor(k / ns.length), m.solta ? d + 6 : d, i % 4 ? .65 : .85); }
          }
        }
      }
    }
    if (!usou) continue;
    for (const [f, ...a] of m.fx ?? []) FXF[f](B, ...a);
    // nível de cada faixa: mede o volume enquanto ela toca e leva até o alvo do papel dela (dB)
    let q = 0, h = 0, u = 0; for (let i = 0; i < N; i += 3) { h += (B[i] - h) * .3; const x = B[i] + (B[i] - h) * .6; q += x * x; } for (let i = 0; i < N; i += 2205) { let e = 0; for (let j = i; j < Math.min(N, i + 2205); j += 21) e = Math.max(e, Math.abs(B[j])); if (e > .004) u++; }
    const agora = 10 * Math.log10(q / Math.max(1, u * 735) + 1e-9), meta = m.alvo ?? ALVO[nome] ?? -22; niveis[nome] = Math.round(agora);
    const v = Math.pow(10, (meta + (m.db ?? 0) - agora) / 20), pn = m.p ?? 0, gl = v * Math.cos((pn + 1) * Math.PI / 4) * 1.3, gd = v * Math.sin((pn + 1) * Math.PI / 4) * 1.3;
    if (m.coro) coro(B, L, D, v, m.coro); else for (let i = 0; i < N; i++) { L[i] += B[i] * gl; D[i] += B[i] * gd; }
    if (m.r) for (let i = 0; i < N; i++) RV[i] += B[i] * v * m.r; if (m.e) for (let i = 0; i < N; i++) EC[i] += B[i] * v * m.e;
  }
  eco(EC, L, D, st * (song.ecoP ?? 3)); reverb(RV, L, D, song.sala ?? .84, song.abafa ?? .32);
  if (loop) for (let i = LN; i < N; i++) { L[i - LN] += L[i]; D[i - LN] += D[i]; } // o fim da música entra no começo: emenda sem corte
  const fL = loop ? L.subarray(0, LN) : L, fD = loop ? D.subarray(0, LN) : D; const pico = mestre(fL, fD, song.forca ?? .17);
  if (!loop) for (let i = 0, q = SR * 1.5; i < q; i++) { fL[N - 1 - i] *= i / q; fD[N - 1 - i] *= i / q; }
  return { L: fL, D: fD, dur: fL.length / SR, loop: !!loop, pico, niveis };
}
export function wav({ L, D, loop }, folga = .3) { // no loop, sobra um pouco de cada lado para o MP3 emendar em qualquer navegador
  const f = loop ? Math.round(folga * SR) : 0, n = L.length, T = n + f * 2, b = Buffer.alloc(44 + T * 4); b.write('RIFF', 0); b.writeUInt32LE(36 + T * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(T * 4, 40);
  for (let i = 0; i < T; i++) { const j = ((i - f) % n + n) % n; b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[j])) * 32700), 44 + i * 4); b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, D[j])) * 32700), 46 + i * 4); } return b;
}
