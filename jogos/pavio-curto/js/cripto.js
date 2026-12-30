/* Cargas que ninguém consegue ver nem mudar, nem quem abriu a sala.
   Cada aparelho tranca e embaralha todas as cargas com chaves só dele. A ordem final só aparece quando TODOS
   mostram a chave de uma carga, e isso só acontece na hora do tiro. Na lamparina e na concha, os outros mostram
   a chave deles e quem espiou completa com a sua: só essa pessoa lê o resultado.
   (Baralho mental de Shamir, Rivest e Adleman, com o primo de 1024 bits da RFC 2409.) */
import { sha } from './sorte.js';
export const P = BigInt('0xFFFFFFFFFFFFFFFFC90FDAA22168C234C4C6628B80DC1CD129024E088A67CC74020BBEA63B139B22514A08798E3404DDEF9519B3CD3A431B302B0A6DF25F14374FE1356D6D51C245E485B576625E7EC6F44C42E9A637ED6B0BFF5CB6F406B7EDEE386BFB5A899FA5AE9F24117C4B1FE649286651ECE65381FFFFFFFFFFFFFFFF'), Q = P - 1n >> 1n;
export function pot(b, e, m = P) { const t = [1n, b % m]; for (let i = 2; i < 16; i++) t[i] = t[i - 1] * t[1] % m; const h = e.toString(16); let r = 1n; for (let i = 0; i < h.length; i++) { if (i) { r = r * r % m; r = r * r % m; r = r * r % m; r = r * r % m; } const d = parseInt(h[i], 16); if (d) r = r * t[d] % m; } return r; }
function inverso(a, m) { let [x, y, u, v] = [a % m, m, 1n, 0n]; while (x > 1n) { const q = y / x; [x, y] = [y - q * x, x]; [u, v] = [v - q * u, u]; if (x === 0n) throw Error('sem inverso'); } return (u % m + m) % m; }
const hex = x => x.toString(16), grande = n => { const a = new Uint8Array(n); crypto.getRandomValues(a); let s = '0x'; for (const b of a) s += b.toString(16).padStart(2, '0'); return BigInt(s); };
export function chave() { const e = grande(32) | 1n; return { e, d: inverso(e, Q) }; }
/* cada carga vira um número diferente; os L primeiros são bala */
export const cartas = (id, n) => Array.from({ length: n }, (_, i) => { let s = ''; for (let k = 0; k < 4; k++) s += sha(`pavio:${id}:${i}:${k}`); const x = BigInt('0x' + s) % P; return x * x % P; });
const vale = x => typeof x === 'string' && /^[0-9a-f]{1,256}$/.test(x), le = x => BigInt('0x' + x);
export function lista(d, n) { if (!Array.isArray(d) || d.length !== n || !d.every(vale)) return null; const l = d.map(le); return l.every(x => x > 1n && x < P - 1n) && new Set(l).size === n ? l : null; }
const respira = () => new Promise(r => setTimeout(r, 0));
/* primeira volta: tranca tudo com uma chave só e embaralha */
export async function volta1(l) { const k = chave(), s = []; for (const x of l) { s.push(pot(x, k.e)); await respira(); } for (let i = s.length - 1; i > 0; i--) { const j = Number(grande(8) % BigInt(i + 1)); [s[i], s[j]] = [s[j], s[i]]; } return { k, d: s.map(hex) }; }
/* segunda volta: tira a chave única e põe uma chave por carga */
export async function volta2(l, k) { const ks = [], s = []; for (const x of l) { const c = chave(); ks.push(c); s.push(hex(pot(pot(x, k.d), c.e))); await respira(); } return { ks, d: s }; }
export const abre = (x, ds) => ds.reduce((y, d) => pot(y, d), x), chaveBoa = x => vale(x) && le(x) > 0n && le(x) < Q, leChave = le, mostra = hex;
