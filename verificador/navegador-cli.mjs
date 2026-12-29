// roda UM jogo no Chrome e grava o que viu numa pasta (chamado pelo verificar.mjs, com ambiente vazio e, no GitHub, como outro usuário)
// uso: node navegador-cli.mjs <projeto.json> <pasta de saída>
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rodarNoNavegador } from './navegador.mjs';

const [entrada, saida] = process.argv.slice(2);
// defesa extra: este processo nunca pode ter segredo no ambiente
if (Object.keys(process.env).some(k => /ARCADIA_|TOKEN|SECRET|CHAVE/i.test(k))) { console.error('ambiente com segredo: parei'); process.exit(4); }
const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const projeto = JSON.parse(readFileSync(entrada, 'utf8'));
const r = await rodarNoNavegador(projeto, { raiz });
if (!r) { console.error('sem Chrome'); process.exit(3); }
r.quadros.forEach((b, k) => writeFileSync(join(saida, 'quadro-' + k + '.jpg'), b));
r.midias.forEach((m, k) => writeFileSync(join(saida, 'midia-' + k + '.bin'), m.bytes));
writeFileSync(join(saida, 'meta.json'), JSON.stringify({ ok: true, quadros: r.quadros.length, midias: r.midias.map(m => ({ tipo: m.tipo })), textos: r.textos, falas: r.falas, externas: r.externas }));
process.exit(0);
