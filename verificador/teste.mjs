// teste sem imagens reais: só cores, degradês e dados falsos (nada explícito)
import assert from 'node:assert';
import sharp from 'sharp';
import * as nsfwjs from 'nsfwjs';
import { juntarImagens, classificarImagem, decidir, usarModelos, carregarModelos } from './verificar.mjs';

const png = async (w, h, cor) => sharp({ create: { width: w, height: h, channels: 3, background: cor } }).png().toBuffer();
const a = await png(40, 40, '#3366ff'), b = await png(30, 30, '#22aa44');
const dados = JSON.stringify({
  arquivos: { 'index.html': { conteudo: '<img src="https://exemplo.com/foto.jpg">' }, 'sprites/heroi.png': { conteudo: a.toString('base64'), b64: true }, 'som.mp3': { conteudo: 'AAAA', b64: true } },
  cena: { filhos: [{ props: { Image: 'data:image/png;base64,' + b.toString('base64') } }, { props: { Image: 'http://outro.site/x.png' } }] },
});
const j = juntarImagens('data:image/jpeg;base64,' + (await sharp(a).jpeg().toBuffer()).toString('base64'), dados);
assert.strictEqual(j.embutidas.length, 3, 'capa + sprite + imagem da cena');
assert.deepStrictEqual(j.links.sort(), ['http://outro.site/x.png', 'https://exemplo.com/foto.jpg']);
assert.strictEqual(juntarImagens('', 'texto qualquer https://a.com/b.png').links[0], 'https://a.com/b.png');

assert.strictEqual(decidir({ nudez: 0.8, sensual: 0, gore: 0 }), 'nudez');
assert.strictEqual(decidir({ nudez: 0.1, sensual: 0.95, gore: 0 }), 'nudez');
assert.strictEqual(decidir({ nudez: 0.1, sensual: 0.2, gore: 0.7 }), 'gore');
assert.strictEqual(decidir({ nudez: 0.1, sensual: 0.2, gore: 0.2 }), '');

if (process.argv.includes('--modelos')) await carregarModelos(); // no GitHub Actions: modelos de verdade
else usarModelos(await nsfwjs.load('MobileNetV2'), async (img, labels) => labels.map(l => ({ label: l, score: 1 / labels.length }))); // CLIP falso
for (const [w, h, cor] of [[960, 540, '#202040'], [300, 800, '#88ccff'], [224, 224, '#ffffff']]) {
  const n = await classificarImagem(await png(w, h, cor));
  console.log(w + 'x' + h, cor, JSON.stringify(Object.fromEntries(Object.entries(n).map(([k, v]) => [k, +v.toFixed(3)]))));
  assert.strictEqual(decidir(n), '', 'cor lisa não pode ser bloqueada');
}
const deg = await sharp(Buffer.from(Array.from({ length: 256 * 256 * 3 }, (_, i) => (i * 7) % 256)), { raw: { width: 256, height: 256, channels: 3 } }).png().toBuffer();
assert.strictEqual(decidir(await classificarImagem(deg)), '');
await assert.doesNotReject(classificarImagem(Buffer.from('não é imagem')).catch(() => ({})));
console.log('TESTE OK');
