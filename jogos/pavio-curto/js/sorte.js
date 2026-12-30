/* Sorteio. Tudo o que é sorteado nasce de uma semente, para todo aparelho da mesa chegar ao mesmo resultado. */
const K = new Uint32Array(64), H0 = new Uint32Array(8);
{ let n = 2, i = 0; const frac = x => (x - Math.floor(x)) * 4294967296 >>> 0; while (i < 64) { let primo = true; for (let d = 2; d * d <= n; d++) if (n % d === 0) { primo = false; break; } if (primo) { if (i < 8) H0[i] = frac(Math.sqrt(n)); K[i++] = frac(Math.cbrt(n)); } n++; } }
const rr = (x, n) => x >>> n | x << 32 - n;
/* SHA-256 direto, sem esperar: serve para prometer um número antes de mostrar */
export function sha(texto) {
  const b = new TextEncoder().encode(texto), n = b.length, t = new Uint8Array((n + 72 >> 6) << 6), w = new Uint32Array(64), h = H0.slice(), v = new DataView(t.buffer);
  t.set(b); t[n] = 128; v.setUint32(t.length - 4, n * 8); v.setUint32(t.length - 8, Math.floor(n / 536870912));
  for (let p = 0; p < t.length; p += 64) {
    for (let i = 0; i < 16; i++) w[i] = v.getUint32(p + i * 4);
    for (let i = 16; i < 64; i++) { const a = w[i - 15], c = w[i - 2]; w[i] = w[i - 16] + (rr(a, 7) ^ rr(a, 18) ^ a >>> 3) + w[i - 7] + (rr(c, 17) ^ rr(c, 19) ^ c >>> 10); }
    let [a, bb, c, d, e, f, g, k] = h;
    for (let i = 0; i < 64; i++) { const x = k + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + (e & f ^ ~e & g) + K[i] + w[i] | 0, y = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + (a & bb ^ a & c ^ bb & c) | 0; k = g; g = f; f = e; e = d + x | 0; d = c; c = bb; bb = a; a = x + y | 0; }
    [a, bb, c, d, e, f, g, k].forEach((x, i) => { h[i] += x; });
  }
  return [...h].map(x => x.toString(16).padStart(8, '0')).join('');
}
export function acaso(bytes = 16) { const a = new Uint8Array(bytes); crypto.getRandomValues(a); return [...a].map(x => x.toString(16).padStart(2, '0')).join(''); }
/* gerador sfc32 a partir de um texto */
export function dado(semente) {
  const h = sha('pavio:' + semente); let [a, b, c, d] = [0, 8, 16, 24].map(i => parseInt(h.slice(i, i + 8), 16) | 0);
  const r = () => { const t = (a + b | 0) + d | 0; d = d + 1 | 0; a = b ^ b >>> 9; b = c + (c << 3) | 0; c = c << 21 | c >>> 11; c = c + t | 0; return (t >>> 0) / 4294967296; };
  for (let i = 0; i < 12; i++) r();
  r.int = (x, y) => x + Math.floor(r() * (y - x + 1)); r.um = l => l[Math.floor(r() * l.length)];
  r.peso = o => { let s = 0; for (const k in o) s += o[k]; s *= r(); for (const k in o) if ((s -= o[k]) < 0) return k; return Object.keys(o)[0]; };
  r.mistura = l => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  return r;
}
