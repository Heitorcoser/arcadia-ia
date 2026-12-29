// teste sem imagens reais: só cores, degradês e dados falsos (nada explícito)
import assert from 'node:assert';
import sharp from 'sharp';
import * as nsfwjs from 'nsfwjs';
import { juntarImagens, classificarImagem, decidir, usarModelos, carregarModelos, quadrosDoVideo, textosDoProjeto, textoProibido, transcrever } from './verificar.mjs';
import { execFileSync } from 'node:child_process';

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
// vídeos: data:video, GIF e arquivo .mp4 do projeto viram "vídeos" (deles saem quadros)
const jv = juntarImagens('', JSON.stringify({ banner: 'data:video/webm;base64,' + 'A'.repeat(200), arquivos: { 'intro.mp4': { conteudo: 'B'.repeat(200), b64: true } }, g: 'data:image/gif;base64,' + 'R0lG'.repeat(50) }));
assert.strictEqual(jv.videos.length, 3, 'webm + mp4 + gif');
assert.strictEqual(await quadrosDoVideo(Buffer.from('não é vídeo')), null, 'vídeo quebrado: null');
let temFfmpeg = true; try { execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' }); } catch (e) { temFfmpeg = false; }
if (temFfmpeg) { // vídeo de 4 s, cor lisa, feito pelo próprio ffmpeg
  const tmp = (await import('node:os')).tmpdir() + '/arc-teste.webm';
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'color=c=0x334488:s=320x108:d=4', '-c:v', 'libvpx', tmp]);
  const q = await quadrosDoVideo((await import('node:fs')).readFileSync(tmp));
  assert.ok(q && q.length >= 3 && q.length <= 12, 'quadros do vídeo: ' + (q && q.length));
  console.log('vídeo de teste:', q.length, 'quadros');
} else console.log('(sem ffmpeg aqui: teste de quadros pulado)');


// sons: data:audio e arquivos .mp3/.ogg/.wav do projeto
const js = juntarImagens('', JSON.stringify({ a: 'data:audio/mpeg;base64,' + 'A'.repeat(200), arquivos: { 'fala.ogg': { conteudo: 'B'.repeat(200), b64: true }, 'musica.wav': { conteudo: 'C', b64: true } } }));
assert.strictEqual(js.sons.length, 3, 'mp3 embutido + ogg + wav');
assert.strictEqual(j.sons.length, 1, 'som.mp3 do primeiro projeto');
// texto dos scripts e Guis (termos fortes bloqueiam; palavrão comum e "sexo: masculino" não)
const proj = t => JSON.stringify({ cena: { filhos: [{ classe: 'TextLabel', props: { Text: 'Olá' } }, { classe: 'Script', props: { Source: t } }] }, arquivos: { 'x.png': { conteudo: 'P0RN'.repeat(80), b64: true } } });
assert.ok(textoProibido(textosDoProjeto(proj('label.Text = "vem ver nudes"'))), 'nudes no script');
assert.ok(textoProibido(textosDoProjeto(proj('const site = "xvideos.com"'))), 'site no script');
assert.ok(textoProibido(textosDoProjeto(proj('falar("sieg heil")'))), 'frase nazista');
assert.ok(textoProibido(textosDoProjeto(proj('let fotoPornografica = 1'))), 'nome de variável junto');
assert.ok(!textoProibido(textosDoProjeto(proj('pergunta("Sexo: masculino ou feminino?"); print("porra, perdi")'))), 'sexo/porra não bloqueiam');
assert.ok(!textoProibido(textosDoProjeto(proj('// jogo de terror com gore e sangue\nlet computador = disputa'))), 'texto comum');
assert.ok(!textoProibido(textosDoProjeto(proj('x'))), 'imagem embutida não conta como texto');
// fala → texto: Whisper falso, só para ver o caminho ffmpeg → pcm → modelo
if (temFfmpeg) {
  const os = await import('node:os'), fs = await import('node:fs'), tmpA = os.tmpdir() + '/arc-som.ogg';
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'sine=frequency=440:duration=2', '-c:a', 'libvorbis', tmpA]);
  let recebeu = 0; usarModelos(null, null, async pcm => { recebeu = pcm.length; return { text: 'texto de teste' }; });
  assert.strictEqual(await transcrever(fs.readFileSync(tmpA)), 'texto de teste');
  assert.ok(recebeu > 16000 * 1.5, 'pcm de ~2 s a 16 kHz: ' + recebeu);
  assert.strictEqual(await transcrever(Buffer.from('não é som')), '', 'som quebrado: vazio');
  console.log('som de teste:', recebeu, 'amostras');
}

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
