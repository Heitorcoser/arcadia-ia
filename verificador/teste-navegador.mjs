// teste do jogo rodando num Chrome sem tela (roda no GitHub Actions, que já tem o Chrome)
// Um jogo falso monta tudo só na hora de jogar: o link de uma imagem (de pedaços), um texto na tela e uma fala.
// Nada explícito: as palavras do teste são termos que o filtro barra, e a imagem é uma cor lisa.
import assert from 'node:assert';
import http from 'node:http';
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { rodarNoNavegador, acharChrome } from './navegador.mjs';
import { textoProibido } from './verificar.mjs';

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
console.log('TESTE DO NAVEGADOR OK');
