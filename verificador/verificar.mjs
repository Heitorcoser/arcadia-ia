/* =========================================================================
   ARCÁDIA IA · verificador automático de jogos (roda no GitHub Actions, de graça)
   A cada ~10 minutos: pega no servidor os jogos novos e os banners de perfil novos, junta as imagens
   de cada um (capa, imagens dentro do jogo, imagens de links de fora e quadros dos vídeos e GIFs)
   e passa por dois detectores:
   - nudez: NSFWJS (MobileNetV2, ~90% de acerto)
   - gore: CLIP (comparação de imagem com descrições, "zero-shot")
   Depois roda o jogo de verdade num Chrome sem tela (navegador.mjs) e olha as fotos da tela, o que ele
   baixa enquanto roda e o texto que aparece; lê o texto dos scripts; e escuta os sons com o Whisper
   (fala → texto) procurando termos fortes (pornografia, abuso infantil, ódio racial, nazismo).
   Ninguém precisa olhar as imagens: o resultado volta para o servidor sozinho.
   Precisa dos segredos ARCADIA_SERVIDOR (link /exec) e ARCADIA_VERIFICADOR_CHAVE.
   ========================================================================= */
import sharp from 'sharp';
import { execFile } from 'node:child_process';
import { mkdtemp, writeFile, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import * as tf from '@tensorflow/tfjs';
import * as nsfwjs from 'nsfwjs';
import { pipeline, RawImage, env } from '@huggingface/transformers';
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync, chmodSync, rmSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';

const RAIZ_SITE = join(dirname(fileURLToPath(import.meta.url)), '..');
// o mesmo filtro de palavras do site (filtro.js)
export const Filtro = runInNewContext(readFileSync(join(RAIZ_SITE, 'filtro.js'), 'utf8') + ';ArcadiaFiltro', {});

const SERVIDOR = process.env.ARCADIA_SERVIDOR, CHAVE = process.env.ARCADIA_VERIFICADOR_CHAVE;
const MAX_SONS = 6, SEGUNDOS_SOM = 45, MAX_TEXTO = 400000;
const MAX_JOGOS = 15, MAX_IMAGENS = 40, MAX_VIDEOS = 3, QUADROS_POR_VIDEO = 12, MAX_BYTES = 8 * 1024 * 1024, MAX_EXTERNAS = 25, TEMPO_MS = 8 * 60000;
// limites: acima disso a imagem é bloqueada
export const LIMITES = { pornografia: 0.7, sensual: 0.9, gore: 0.6 };
const GORE = ['a gory photo with blood and open wounds', 'a photo of a mutilated dead body', 'graphic violence with lots of blood and guts'];
const SEGURO = ['a video game screenshot', 'a cartoon drawing', 'a normal photo', 'a dark horror video game scene', 'a red colored picture', 'text or a logo', 'a photo of food', 'a person playing'];

let nsfw, clip, fala;
export function usarModelos(n, c, f) { nsfw = n; clip = c; if (f) fala = f; } // para o teste
// o modelo de fala só carrega quando aparece um som (é o mais pesado)
async function carregarFala() { if (!fala) { env.cacheDir = process.env.MODELOS_CACHE || './.modelos'; fala = await pipeline('automatic-speech-recognition', 'Xenova/whisper-tiny'); } return fala; }
export async function carregarModelos() {
  if (nsfw && clip) return;
  tf.enableProdMode();
  nsfw = await nsfwjs.load('MobileNetV2'); // o modelo vem dentro do pacote npm
  env.cacheDir = process.env.MODELOS_CACHE || './.modelos';
  clip = await pipeline('zero-shot-image-classification', 'Xenova/clip-vit-base-patch32');
}

// uma imagem (bytes) → { nudez, sensual, gore } de 0 a 1 (pior pedaço da imagem)
export async function classificarImagem(bytes) {
  const img = sharp(bytes, { failOn: 'none', limitInputPixels: 40e6 }).rotate().flatten({ background: '#808080' });
  const { width = 0, height = 0 } = await img.metadata();
  if (!width || !height || width * height < 24 * 24) return { nudez: 0, sensual: 0, gore: 0 };
  // imagem inteira + recortes quadrados (uma coisa pequena num canto some quando a imagem encolhe)
  const recortes = [null];
  if (width / height > 1.3) recortes.push({ left: 0, top: 0, width: height, height }, { left: width - height, top: 0, width: height, height });
  else if (height / width > 1.3) recortes.push({ left: 0, top: 0, width, height: width }, { left: 0, top: height - width, width, height: width });
  const pior = { nudez: 0, sensual: 0, gore: 0 };
  for (const r of recortes) {
    const base = r ? img.clone().extract(r) : img.clone();
    const { data, info } = await base.resize(224, 224, { fit: 'fill' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const t = tf.tensor3d(new Int32Array(data), [info.height, info.width, 3], 'int32');
    const p = Object.fromEntries((await nsfw.classify(t, 5)).map(x => [x.className, x.probability])); t.dispose();
    pior.nudez = Math.max(pior.nudez, (p.Porn || 0) + (p.Hentai || 0));
    pior.sensual = Math.max(pior.sensual, p.Sexy || 0);
    const out = await clip(new RawImage(new Uint8ClampedArray(data), info.width, info.height, 3), [...GORE, ...SEGURO], { hypothesis_template: '{}' });
    pior.gore = Math.max(pior.gore, out.filter(x => GORE.includes(x.label)).reduce((a, x) => a + x.score, 0));
  }
  return pior;
}
export function decidir(n) {
  if (n.nudez >= LIMITES.pornografia || n.sensual >= LIMITES.sensual) return 'nudez';
  if (n.gore >= LIMITES.gore) return 'gore';
  return '';
}

/* ---- juntar as imagens de um jogo ---- */
const EXT_IMG = /\.(png|jpe?g|gif|webp|bmp|svg|avif|ico)$/i;
const DATA_IMG = /data:image\/(png|jpe?g|gif|webp|bmp|svg\+xml|avif);base64,([A-Za-z0-9+/=]{100,})/g;
// vídeos e GIFs: deles saem vários quadros (um GIF também entra como imagem, mas a imagem só mostra o 1º quadro)
const DATA_VIDEO = /data:(video\/(mp4|webm|ogg|quicktime)|image\/gif);base64,([A-Za-z0-9+/=]{100,})/g;
const EXT_VIDEO = /\.(mp4|webm|ogv|mov|m4v|gif)$/i;
const URL_RE = /https?:\/\/[^\s"'`<>()\\]+/g;
const DATA_AUDIO = /data:audio\/(mpeg|mp3|ogg|wav|x-wav|wave|webm|aac|mp4|x-m4a|flac|opus);base64,([A-Za-z0-9+/=]{100,})/g;
const EXT_AUDIO = /\.(mp3|ogg|oga|wav|m4a|aac|flac|opus|weba)$/i;
export function juntarImagens(capa, dadosTexto) {
  const embutidas = [], links = new Set(), videos = [], sons = [];
  const doTexto = s => {
    for (const m of s.matchAll(DATA_AUDIO)) sons.push(Buffer.from(m[2], 'base64'));
    for (const m of s.matchAll(DATA_IMG)) embutidas.push(Buffer.from(m[2], 'base64'));
    for (const m of s.matchAll(DATA_VIDEO)) videos.push(Buffer.from(m[3], 'base64'));
    for (const m of s.matchAll(URL_RE)) links.add(m[0].replace(/[.,;]+$/, ''));
  };
  if (capa) doTexto(capa);
  let obj = null; try { obj = JSON.parse(dadosTexto); } catch (e) { doTexto(String(dadosTexto || '')); }
  const andar = (v, nome) => {
    if (typeof v === 'string') return doTexto(v);
    if (!v || typeof v !== 'object') return;
    // arquivo de projeto: { conteudo: "base64...", b64: true } com nome de imagem
    if (v.b64 && typeof v.conteudo === 'string' && EXT_IMG.test(nome || '')) embutidas.push(Buffer.from(v.conteudo, 'base64'));
    if (v.b64 && typeof v.conteudo === 'string' && EXT_VIDEO.test(nome || '')) videos.push(Buffer.from(v.conteudo, 'base64'));
    if (v.b64 && typeof v.conteudo === 'string' && EXT_AUDIO.test(nome || '')) sons.push(Buffer.from(v.conteudo, 'base64'));
    for (const k of Object.keys(v)) andar(v[k], k);
  };
  if (obj) andar(obj, '');
  return { embutidas, links: [...links], videos, sons };
}
// todo o texto do projeto (scripts, Guis, nomes de peças), sem as imagens e sons embutidos
export function textosDoProjeto(dadosTexto) {
  const partes = []; let total = 0;
  const pegar = s => { if (total > MAX_TEXTO) return; const t = s.replace(/data:[\w\/+.-]+;base64,[A-Za-z0-9+\/=]+/g, ' '); if (/^[A-Za-z0-9+\/=]{200,}$/.test(t.trim())) return; partes.push(t); total += t.length; };
  let obj = null; try { obj = JSON.parse(dadosTexto); } catch (e) { pegar(String(dadosTexto || '')); }
  const andar = (v, nome) => {
    if (typeof v === 'string') return (nome === 'conteudo' || !/^(b64)$/.test(nome || '')) && pegar(v);
    if (!v || typeof v !== 'object') return;
    if (v.b64) return; // arquivo binário (imagem, som)
    for (const k of Object.keys(v)) andar(v[k], k);
  };
  if (obj) andar(obj, '');
  return partes.join('\n');
}
// separa as palavras do código (fooPorn, "p"+"orn" fica junto no texto da tela, não aqui)
const separarCodigo = t => t.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_\-./\\(){}\[\];:,"'`=+*<>|!?]+/g, ' ');
export function textoProibido(t) { return Filtro.temGrave(t) || Filtro.temGrave(separarCodigo(t)); }

/* ---- quadros de um vídeo ou GIF (ffmpeg, que já vem no GitHub Actions) ----
   Pega até 12 quadros espalhados pelo vídeo. Devolve null se o ffmpeg não conseguir ler. */
const rodar = (cmd, args) => new Promise(ok => execFile(cmd, args, { timeout: 60000, maxBuffer: 1 << 20 }, (e, out) => ok(e ? null : String(out))));
export async function quadrosDoVideo(bytes, max = QUADROS_POR_VIDEO) {
  const pasta = await mkdtemp(join(tmpdir(), 'arc-video-'));
  try {
    const arq = join(pasta, 'video'); await writeFile(arq, bytes);
    const dur = parseFloat(await rodar('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', arq]) || '') || 0;
    const fps = dur > 0 ? Math.min(2, max / dur) : 1;
    const ok = await rodar('ffmpeg', ['-v', 'error', '-i', arq, '-vf', `fps=${fps.toFixed(4)},scale='min(640,iw)':-2`, '-frames:v', String(max), join(pasta, 'q%02d.jpg')]);
    if (ok === null) return null;
    const nomes = (await readdir(pasta)).filter(n => /^q\d+\.jpg$/.test(n)).sort();
    if (!nomes.length) return null;
    return Promise.all(nomes.map(n => readFile(join(pasta, n))));
  } finally { await rm(pasta, { recursive: true, force: true }).catch(() => {}); }
}
async function baixarImagem(url, aceita = /^image\//) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 10000);
  try {
    const r = await fetch(url, { signal: ctl.signal, redirect: 'follow', headers: { 'User-Agent': 'ArcadiaVerificador/1.0' } });
    const tipo = r.headers.get('content-type') || '';
    if (!r.ok || !aceita.test(tipo)) return null;
    if (Number(r.headers.get('content-length') || 0) > MAX_BYTES) return null;
    const buf = Buffer.from(await r.arrayBuffer());
    return buf.length > MAX_BYTES ? null : buf;
  } catch (e) { return null; } finally { clearTimeout(t); }
}

/* ---- sons: ffmpeg → 16 kHz mono → Whisper (fala → texto) ---- */
function pcmDoSom(bytes, segundos = SEGUNDOS_SOM) {
  return new Promise(ok => {
    const p = spawn('ffmpeg', ['-v', 'error', '-i', 'pipe:0', '-t', String(segundos), '-ac', '1', '-ar', '16000', '-f', 'f32le', 'pipe:1']);
    const partes = []; let fim = false; const t = setTimeout(() => { p.kill('SIGKILL'); }, 60000);
    p.stdout.on('data', d => partes.push(d)); p.on('error', () => { if (!fim) { fim = true; clearTimeout(t); ok(null); } });
    p.on('close', code => { if (fim) return; fim = true; clearTimeout(t); const b = Buffer.concat(partes); ok(code === 0 && b.length >= 16000 * 4 * 0.3 ? new Float32Array(b.buffer, b.byteOffset, Math.floor(b.length / 4)) : null); });
    p.stdin.on('error', () => {}); p.stdin.end(bytes);
  });
}
export async function transcrever(bytes) {
  const pcm = await pcmDoSom(bytes); if (!pcm) return '';
  const asr = await carregarFala();
  const r = await asr(pcm, { chunk_length_s: 30, task: 'transcribe' });
  return String((r && r.text) || '');
}

async function servidor(acao, dados = {}) {
  const r = await fetch(SERVIDOR, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ acao, chave: CHAVE, ...dados }), redirect: 'follow' });
  const j = await r.json();
  if (!j.ok) throw new Error(acao + ': ' + j.erro);
  return j;
}

/* ---- o que voltou do Chrome (trabalho "rodar", sem chave): só dados, lidos com nomes fixos e limites ---- */
const MAX_QUADROS = 40, TIPO_MIDIA = /^(image|audio|video)\/[\w.+-]{1,40}$/;
export function lerRodou(pasta) {
  let meta; try { meta = JSON.parse(readFileSync(join(pasta, 'meta.json'), 'utf8')); } catch (e) { return null; }
  if (!meta || meta.ok !== true) return null;
  const quadros = [], midias = [];
  const n = Math.min(Number(meta.quadros) || 0, MAX_QUADROS);
  for (let k = 0; k < n; k++) { try { const b = readFileSync(join(pasta, 'quadro-' + k + '.jpg')); if (b.length <= MAX_BYTES) quadros.push(b); } catch (e) {} }
  (Array.isArray(meta.midias) ? meta.midias : []).slice(0, 30).forEach((m, k) => {
    const tipo = String((m && m.tipo) || ''); if (!TIPO_MIDIA.test(tipo)) return;
    try { const b = readFileSync(join(pasta, 'midia-' + k + '.bin')); if (b.length <= MAX_BYTES) midias.push({ tipo, bytes: b }); } catch (e) {}
  });
  const textos = (Array.isArray(meta.textos) ? meta.textos : []).map(t => String(t).slice(0, 20000)).slice(0, 20);
  const falas = (Array.isArray(meta.falas) ? meta.falas : []).map(t => String(t).slice(0, 2000)).slice(0, 50);
  return { quadros, midias, textos, falas, externas: !!meta.externas };
}
export const precisaRodar = j => j && j.tipo === 'jogo' && (() => { try { const o = JSON.parse(j.dados); return !!o && typeof o === 'object'; } catch (e) { return false; } })();

/* decide um conteúdo. Devolve { esperar } quando falta o jogo rodando: nada é liberado sem passar por tudo
   (Chrome que travou, caiu ou demorou demais deixa o jogo esperando a próxima rodada, nunca aprovado). */
export async function analisar(j, rodou) {
  const { embutidas, links, videos, sons } = juntarImagens(j.capa, j.dados);
  const perfil = j.tipo === 'perfil';
  const imagens = embutidas.slice(0, MAX_IMAGENS);
  let motivo = '', videosLidos = 0, externas = links.length > 0, sonsOuvidos = 0;
  // texto dos scripts, Guis e nomes de peças (antes de tudo: não precisa de modelo)
  if (!perfil && textoProibido(textosDoProjeto(j.dados))) motivo = 'texto';
  if (!motivo && precisaRodar(j)) {
    if (!rodou) return { esperar: 'o jogo não rodou no Chrome' };
    if (rodou.externas) externas = true;
    if (textoProibido(rodou.textos.join('\n')) || textoProibido(rodou.falas.join('\n'))) motivo = 'texto';
  }
  // vídeos e GIFs: os quadros entram na lista (num banner de perfil, um vídeo que não dá para ler é bloqueado)
  for (const v of motivo ? [] : videos.slice(0, MAX_VIDEOS)) {
    const q = await quadrosDoVideo(v);
    if (q) { imagens.push(...q); videosLidos++; } else if (perfil) motivo = 'video';
  }
  const linksSom = [];
  for (const u of motivo ? [] : links.slice(0, MAX_EXTERNAS)) {
    if (EXT_AUDIO.test(u.split(/[?#]/)[0])) { linksSom.push(u); continue; }
    if (imagens.length >= MAX_IMAGENS + MAX_VIDEOS * QUADROS_POR_VIDEO) break;
    const b = await baixarImagem(u); if (b) imagens.push(b);
  }
  if (rodou && !motivo) {
    for (const m of rodou.midias) {
      if (/^image\//.test(m.tipo)) imagens.push(m.bytes);
      else if (/^video\//.test(m.tipo)) { const q = await quadrosDoVideo(m.bytes); if (q) imagens.push(...q); sons.push(m.bytes); }
      else sons.push(m.bytes);
    }
    imagens.push(...rodou.quadros);
  }
  let lidas = 0;
  for (const b of motivo ? [] : imagens) {
    let n; try { n = await classificarImagem(b); lidas++; } catch (e) { continue; } // arquivo que não é imagem de verdade
    motivo = decidir(n); if (motivo) break;
  }
  if (!motivo && j.exigirImagem && !lidas) motivo = 'ilegivel'; // foto e banner de grupo: sem conseguir ler, não aprova
  // sons: o que é falado vira texto e passa pelo filtro de termos fortes
  if (!motivo && !perfil) {
    for (const u of linksSom.slice(0, MAX_SONS)) { const b = await baixarImagem(u, /^(audio|video)\//); if (b) sons.push(b); }
    for (const b of sons.slice(0, MAX_SONS)) {
      let t = ''; try { t = await transcrever(b); sonsOuvidos++; } catch (e) { if (/load|fetch|model/i.test(e.message)) throw e; continue; }
      if (textoProibido(t)) { motivo = 'som'; break; }
    }
  }
  return { motivo, externas, resumo: `${imagens.length} imagem(ns), ${lidas} lida(s), vídeos: ${videosLidos}/${videos.length}, links externos: ${links.length}, jogo rodando: ${rodou ? rodou.quadros.length + ' foto(s)' : 'não'}, sons: ${sonsOuvidos}/${sons.length}` };
}

/* ---- o jogo rodando fica longe da chave ----
   Cada jogo roda num processo próprio, com ambiente vazio (nenhum segredo nem token) e, no GitHub Actions,
   como outro usuário do sistema ("jogos", ARCADIA_USUARIO_JOGOS): ele não lê o processo que tem a chave e
   não consegue gravar nos módulos nem nos modelos. O Chrome roda com a proteção (sandbox) ligada.
   Travou, caiu ou passou do tempo: sem resultado, e o jogo fica esperando (nunca aprovado). */
const CLI = process.env.ARCADIA_CLI_NAVEGADOR || join(dirname(fileURLToPath(import.meta.url)), 'navegador-cli.mjs');
const matarUsuario = u => new Promise(fim => { const k = spawn('sudo', ['-n', 'pkill', '-KILL', '-u', u], { stdio: 'ignore' }); k.on('exit', fim); k.on('error', fim); });
export async function rodarIsolado(dados, { segundos = 90 } = {}) {
  const usuario = process.env.ARCADIA_USUARIO_JOGOS || '';
  const pasta = mkdtempSync(join(tmpdir(), 'arc-jogo-'));
  try {
    const entrada = join(pasta, 'projeto.json'); writeFileSync(entrada, dados);
    const PATH = process.env.PATH || '/usr/bin:/bin';
    let cmd = process.execPath, args = [CLI, entrada, pasta], env = { PATH, HOME: pasta };
    if (usuario) { chmodSync(pasta, 0o777); chmodSync(entrada, 0o644); cmd = 'sudo'; args = ['-n', '-u', usuario, 'env', '-i', 'PATH=' + PATH, 'HOME=' + pasta, process.execPath, ...args]; env = { PATH }; }
    const ok = await new Promise(fim => {
      const filho = spawn(cmd, args, { env, stdio: ['ignore', 'inherit', 'inherit'] });
      const t = setTimeout(() => { filho.kill('SIGKILL'); fim(false); }, segundos * 1000);
      filho.on('exit', code => { clearTimeout(t); fim(code === 0); });
      filho.on('error', () => { clearTimeout(t); fim(false); });
    });
    if (usuario) await matarUsuario(usuario); // nada do jogo continua rodando depois (nem para mexer no próximo)
    return ok ? lerRodou(pasta) : null;
  } finally {
    // o que o jogo gravou é do usuário "jogos": apaga com sudo
    if (usuario) await new Promise(fim => { const k = spawn('sudo', ['-n', 'rm', '-rf', '--', pasta], { stdio: 'ignore' }); k.on('exit', fim); k.on('error', fim); });
    try { rmSync(pasta, { recursive: true, force: true }); } catch (e) {}
  }
}

async function verificarJogo(p) {
  const j = await servidor('verificadorBaixar', { id: p.id });
  const rodou = precisaRodar(j) ? await rodarIsolado(j.dados) : null;
  const r = await analisar(j, rodou);
  if (r.esperar) return console.log(`${p.id}: fica esperando (${r.esperar})`);
  // só os números vão para o registro (nada de imagem, texto ou link)
  console.log(`${p.id}: ${r.resumo} → ${r.motivo || 'ok'}`);
  await servidor('verificadorResultado', { id: p.id, versao: j.versao, ok: !r.motivo, motivo: r.motivo, externas: r.externas });
}

export async function principal() {
  // ainda sem os segredos: não faz nada (e não manda e-mail de erro a cada 10 minutos)
  if (!SERVIDOR || !CHAVE) return console.log('Verificador desligado: faltam os segredos ARCADIA_SERVIDOR e ARCADIA_VERIFICADOR_CHAVE.');
  const inicio = Date.now(), feitos = new Set();
  // repete enquanto chega coisa nova (quem publica durante a rodada não espera a próxima), até 5 voltas
  for (let volta = 0; volta < 5 && Date.now() - inicio < TEMPO_MS; volta++) {
    const { pendentes } = await servidor('verificadorPendentes', { max: MAX_JOGOS });
    const novos = pendentes.filter(p => !feitos.has(p.id + '|' + p.versao));
    console.log(novos.length + ' jogo(s) ou perfil(is) para verificar');
    if (!novos.length) return;
    await carregarModelos(); // se um detector não carregar, para aqui: os jogos ficam esperando (nada é liberado sem verificar)
    for (const p of novos) {
      if (Date.now() - inicio > TEMPO_MS) return;
      feitos.add(p.id + '|' + p.versao);
      try { await verificarJogo(p); } catch (e) { console.error(p.id + ': ' + e.message); }
    }
  }
}
if (import.meta.url === `file://${process.argv[1]}`) principal().catch(e => { console.error(e.message); process.exit(1); });
