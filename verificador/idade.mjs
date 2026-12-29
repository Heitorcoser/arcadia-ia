// Confere se cada jogo com idade mínima em jogos.js tem a trava de idade.js no <head>, com o mesmo número,
// antes de qualquer outro script. Uso: node verificador/idade.mjs
import fs from 'fs';
import vm from 'vm';
const raiz = new URL('../', import.meta.url), ler = a => fs.readFileSync(new URL(a, raiz), 'utf8');
const ctx = { window: {} }; vm.createContext(ctx); vm.runInContext(ler('jogos.js'), ctx);
const sw = ler('sw.js'); let erros = 0, comIdade = 0;
const erro = t => { erros++; console.error('✗ ' + t); };
for (const j of ctx.window.JOGOS) {
  const c = String(j.classificacao || '');
  if (!/^(Livre|(10|12|14|16|18)\+)$/.test(c)) { erro(`${j.id}: classificacao "${c}" não existe (use Livre, 10+, 12+, 14+, 16+ ou 18+)`); continue; }
  const min = parseInt(c, 10) || 0, html = ler(j.caminho), primeiro = (html.match(/<script\b[^>]*>/i) || [''])[0];
  const trava = /src="\.\.\/\.\.\/idade\.js"/.test(primeiro) ? +(/data-idade="(\d+)"/.exec(primeiro) || [])[1] : 0;
  if (min) comIdade++;
  if (trava !== min) erro(`${j.id}: jogos.js diz ${c}, mas a trava do jogo ${trava ? 'diz ' + trava + '+' : 'não é o primeiro script do <head>'}`);
}
if (!sw.includes("'./idade.js'")) erro('sw.js: falta ./idade.js na lista BASE');
console.log(erros ? `${erros} problema(s).` : `Tudo certo: ${comIdade} jogos com idade mínima, todos com a trava.`);
process.exit(erros ? 1 : 0);
