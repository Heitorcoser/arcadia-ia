// Grava tudo usando alguns processos ao mesmo tempo. Uso: node gravar-tudo.mjs <ffmpeg> [nomes...]
import { spawn } from 'node:child_process'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url'; import { MUSICAS, FURIA } from './partituras.mjs';
const [ff, ...q] = process.argv.slice(2), fila = q.length ? q : [...Object.keys(MUSICAS), ...FURIA.map(k => k + ':f')], g = join(dirname(fileURLToPath(import.meta.url)), 'gravar.mjs');
const um = () => { const k = fila.shift(); if (k) spawn(process.execPath, [g, ff, k], { stdio: 'inherit' }).on('exit', c => { if (c) console.log('ERRO', k); um(); }); };
for (let i = 0; i < 3; i++) um();
