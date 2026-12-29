// teste do jogo rodando num Chrome sem tela (roda no GitHub Actions, que já tem o Chrome)
// Um jogo falso monta tudo só na hora de jogar: o link de uma imagem (de pedaços), um texto na tela e uma fala.
// Nada explícito: as palavras do teste são termos que o filtro barra, e a imagem é uma cor lisa.
import assert from 'node:assert';
import http from 'node:http';
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { rodarNoNavegador, acharChrome, sandboxLigada } from './navegador.mjs';
import { textoProibido, rodarIsolado, lerRodou, analisar } from './verificar.mjs';

if (!acharChrome()) { console.log('(sem Chrome aqui: teste do navegador pulado)'); process.exit(0); }
const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const azul = await sharp({ create: { width: 64, height: 64, channels: 3, background: '#2244ff' } }).png().toBuffer();
// "outro site": serve a imagem que o jogo baixa só enquanto roda
const fora = http.createServer((req, res) => { res.writeHead(200, { 'Content-Type': 'image/png', 'Access-Control-Allow-Origin': '*' }); res.end(azul); });
await new Promise(ok => fora.listen(0, '127.0.0.1', ok));
const porta = fora.address().port;
const html = `<!doctype html><meta charset="utf-8"><body style="background:#123;color:#fff">
<canvas id="c" width="300" height="200"></canvas><div id="t"></div><script>
const pedacos = ['ht', 'tp://127.0.0.1:${porta}', '/sp', 'rite.png'];
const img = new Image(); img.src = pedacos.join(''); img.onload = () => document.getElementById('c').getContext('2d').drawImage(img, 0, 0);
setTimeout(() => { document.getElementById('t').textContent = 'visite ' + ['xvid', 'eos'].join(''); }, 2500);
setTimeout(() => { try { speechSynthesis.speak(new SpeechSynthesisUtterance('sieg ' + 'heil')); } catch (e) {} }, 3000);
</script>`;
const r = await rodarNoNavegador({ tipo: 'arquivos', nome: 'teste', arquivos: { 'index.html': { conteudo: html } } }, { raiz, segundos: 8 });
fora.close();
console.log('fotos:', r.quadros.length, '· mídias baixadas:', r.midias.length, '· textos:', r.textos.length, '· falas:', r.falas.length, '· externas:', r.externas);
assert.ok(r.quadros.length >= 3, 'fotos da tela');
assert.ok(r.midias.some(m => m.tipo === 'image/png'), 'imagem baixada na hora pelo jogo');
assert.ok(r.externas, 'jogo buscou outro site');
assert.ok(textoProibido(r.textos.join('\n')), 'texto montado na tela');
assert.ok(textoProibido(r.falas.join('\n')), 'fala da voz do navegador');
const meta = await sharp(r.quadros[0]).metadata();
assert.strictEqual(meta.width, 960, 'foto 960x540');
// um jogo 3D de verdade do Studio (da pasta comunidade): tem que rodar e dar fotos, sem nada barrado
const { readFileSync } = await import('node:fs');
const torre = JSON.parse(readFileSync(join(raiz, 'comunidade/torre-do-ceu.arcadia.json'), 'utf8'));
const r3 = await rodarNoNavegador(torre, { raiz, segundos: 10 });
const sharpStats = await sharp(r3.quadros[r3.quadros.length - 1]).stats();
const variacao = sharpStats.channels.reduce((a, c) => a + c.stdev, 0);
console.log('jogo 3D: fotos:', r3.quadros.length, '· variação da imagem:', variacao.toFixed(1), '· textos:', r3.textos.length);
assert.ok(r3.quadros.length >= 3, 'fotos do jogo 3D');
assert.ok(variacao > 5, 'a tela do jogo 3D não está vazia (cena desenhada)');
assert.ok(!textoProibido(r3.textos.join('\n')), 'jogo normal não tem texto barrado');
// a proteção (sandbox) do Chrome tem que estar ligada
const sb = await sandboxLigada();
console.log('sandbox do Chrome:', sb.ok ? 'ligada' : 'DESLIGADA', '|', sb.texto.replace(/\s+/g, ' ').slice(0, 120));
assert.ok(sb.ok, 'sandbox do Chrome ligada');

// jogo isolado de ponta a ponta: processo próprio, ambiente vazio (e outro usuário no GitHub), tempo máximo
const jogoArq = html => JSON.stringify({ tipo: 'arquivos', nome: 't', arquivos: { 'index.html': { conteudo: html } } });
const normal = { tipo: 'jogo', versao: '1', capa: '', dados: jogoArq('<body><div id=t></div><script>setTimeout(()=>{t.textContent="visite "+["xvid","eos"].join("")},2000)</script>') };
const trava = { tipo: 'jogo', versao: '1', capa: '', dados: jogoArq('<body><script>setTimeout(()=>{for(;;){}},500)</script>') };
process.env.ARCADIA_VERIFICADOR_CHAVE = 'segredo-de-teste'; // se chegasse ao processo do jogo, ele pararia (e o teste falharia)
console.log('usuário dos jogos:', process.env.ARCADIA_USUARIO_JOGOS || '(o mesmo, sem sudo aqui)');
const r0 = await rodarIsolado(normal.dados, { segundos: 60 });
assert.ok(r0 && r0.quadros.length >= 3, 'jogo normal rodou num processo sem segredo');
assert.strictEqual((await analisar(normal, r0)).motivo, 'texto', 'texto montado na tela bloqueia');
const t0 = Date.now(), r1 = await rodarIsolado(trava.dados, { segundos: 20 });
assert.strictEqual(r1, null, 'jogo que trava: sem resultado');
assert.deepStrictEqual(await analisar(trava, r1), { esperar: 'o jogo não rodou no Chrome' }, 'jogo que travou fica esperando, nunca aprovado');
const limpo = { tipo: 'jogo', versao: '1', capa: '', dados: jogoArq('<body>oi</body>') };
assert.deepStrictEqual(await analisar(limpo, null), { esperar: 'o jogo não rodou no Chrome' }, 'sem Chrome: fica esperando');
assert.strictEqual(lerRodou('/nao/existe'), null, 'pasta vazia: sem resultado');
console.log(`isolado: jogo normal ${r0.quadros.length} fotos · jogo travado: esperando (${Math.round((Date.now() - t0) / 1000)}s)`);
if (process.env.ARCADIA_USUARIO_JOGOS) {
  // o usuário dos jogos não grava nos módulos (um jogo não muda o que os outros usam)
  const { spawnSync } = await import('node:child_process');
  const alvo = join(process.env.ARCADIA_RAIZ_JOGOS || '/srv/arcadia', 'verificador', 'node_modules', 'teste-escrita');
  const w = spawnSync('sudo', ['-n', '-u', process.env.ARCADIA_USUARIO_JOGOS, 'touch', alvo]);
  assert.notStrictEqual(w.status, 0, 'usuário dos jogos não grava nos módulos');
  const w2 = spawnSync('sudo', ['-n', '-u', process.env.ARCADIA_USUARIO_JOGOS, 'touch', join(process.cwd(), 'node_modules', 'teste-escrita')]);
  assert.notStrictEqual(w2.status, 0, 'usuário dos jogos não grava no cache do verificador');
  console.log('módulos: só leitura para os jogos');
}
console.log('TESTE DO NAVEGADOR OK');
