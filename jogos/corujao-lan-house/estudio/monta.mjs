/* node estudio/monta.mjs  ->  dados/modelos.bin */
import { writeFileSync } from 'fs'; import { Peca, sombreia, empacota } from './malha.mjs'; import pecas from './pecas.mjs'; import gente from './gente.mjs';
const so = process.argv[2]; const out = {};
for (const [nome, { f, op = {} }] of Object.entries({ ...pecas, ...gente })) { if (so && !nome.includes(so)) continue; const k = new Peca(); try { f(k); } catch (e) { console.error('ERRO em', nome); throw e; } for (const v of k.m.p) if (!isFinite(v)) throw 'NaN em ' + nome; sombreia(k.m, op); out[nome] = k.m; if (k.m.nv > 5000) console.log(' pesado', nome, k.m.nv); }
if (!so) { const b = empacota(out); writeFileSync(new URL('../dados/modelos.bin', import.meta.url), b); console.log((b.length / 1e6).toFixed(2), 'MB'); }
