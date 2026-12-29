/* =========================================================================
   ARCÁDIA IA · roda o jogo de verdade num Chrome sem tela (no GitHub Actions)
   Pega o que só aparece com o jogo rodando, que a leitura dos arquivos não vê:
   - fotos da tela durante ~25 s (com cliques e teclas, como alguém jogando)
   - imagens, sons e vídeos que o jogo baixa enquanto roda (mesmo com link montado no código)
   - o texto que aparece na tela (HTML e Guis) e o que o jogo manda falar (voz do navegador)
   O jogo roda numa aba isolada, com a proteção do Chrome ligada, sem conta e sem segredo nenhum:
   no GitHub Actions isso acontece num trabalho separado, numa máquina que não tem a chave do verificador.
   ========================================================================= */
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, normalize, extname, sep } from 'node:path';

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const MAX_MIDIA = 8 * 1024 * 1024, MAX_MIDIAS = 30;

// servidor só de leitura dos arquivos do site (para abrir studio/jogar.html)
export function servirSite(raiz) {
  const base = normalize(raiz + sep);
  const srv = http.createServer(async (req, res) => {
    try {
      if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (p.endsWith('/')) p += 'index.html';
      const arq = normalize(join(base, p));
      if (!arq.startsWith(base) || /(^|[\\/])\.|node_modules/.test(arq.slice(base.length))) { res.writeHead(404); return res.end(); }
      const dados = await readFile(arq);
      res.writeHead(200, { 'Content-Type': MIME[extname(arq).toLowerCase()] || 'application/octet-stream' }); res.end(req.method === 'HEAD' ? undefined : dados);
    } catch (e) { res.writeHead(404); res.end(); }
  });
  return new Promise(ok => srv.listen(0, '127.0.0.1', () => ok({ url: 'http://127.0.0.1:' + srv.address().port, fechar: () => new Promise(f => srv.close(f)) })));
}

export function acharChrome() {
  const lista = [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser'].filter(Boolean);
  return lista.find(p => existsSync(p)) || null;
}

const espera = ms => new Promise(r => setTimeout(r, ms));

/* projeto: o mesmo objeto que o Studio publica. Devolve null se não houver Chrome. */
export async function rodarNoNavegador(projeto, { raiz, segundos = 24, chrome = acharChrome() } = {}) {
  if (!chrome) return null;
  const puppeteer = (await import('puppeteer-core')).default;
  const site = await servirSite(raiz);
  // Chrome com a proteção (sandbox) ligada e sem herdar variável nenhuma do processo (nada de segredo ou token)
  const browser = await puppeteer.launch({ executablePath: chrome, headless: true, env: { PATH: process.env.PATH || '/usr/bin:/bin', HOME: process.env.HOME || '/tmp' },
    args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const quadros = [], midias = [], vistos = new Set(), textos = [];
  let externas = false;
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 960, height: 540 });
    // parece um navegador comum (um jogo que tenta perceber o robô tem menos pistas)
    await page.setUserAgent((await browser.userAgent()).replace('HeadlessChrome', 'Chrome'));
    await page.evaluateOnNewDocument(() => { try { Object.defineProperty(navigator, 'webdriver', { get: () => false }); } catch (e) {} });
    // guarda o que o jogo manda a voz do navegador falar
    await page.evaluateOnNewDocument(() => {
      window.__arcFalas = window.__arcFalas || [];
      try { const s = window.speechSynthesis; if (s && s.speak) { const o = s.speak.bind(s); s.speak = u => { try { window.__arcFalas.push(String((u && u.text) || '')); } catch (e) {} try { return o(u); } catch (e) {} }; } } catch (e) {}
    });
    page.on('request', r => { const u = r.url(); if (/^https?:/.test(u) && !u.startsWith(site.url)) externas = true; });
    page.on('response', async r => {
      try {
        const u = r.url(); if (!/^https?:/.test(u) || u.startsWith(site.url) || vistos.has(u) || midias.length >= MAX_MIDIAS) return;
        const tipo = (r.headers()['content-type'] || '').split(';')[0].trim();
        if (!/^(image|audio|video)\//.test(tipo)) return;
        if (/unpkg\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net/.test(u) && /^image\/(svg|x-icon)/.test(tipo)) return;
        vistos.add(u);
        const b = await r.buffer(); if (b.length && b.length <= MAX_MIDIA) midias.push({ url: u, tipo, bytes: b });
      } catch (e) {}
    });
    const lerTextos = async () => { for (const f of page.frames()) { try { const t = await f.evaluate(() => (document.body ? document.body.innerText : '') + ' ' + (document.title || '')); if (t && t.trim()) textos.push(t.slice(0, 20000)); } catch (e) {} } };
    const foto = async () => { try { quadros.push(await page.screenshot({ type: 'jpeg', quality: 70 })); } catch (e) {} };

    await page.goto(site.url + '/studio/jogar.html?embed', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForFunction(() => !!window.ASN || !!window.ASM, { timeout: 30000 }).catch(() => {});
    await page.evaluate(p => window.postMessage({ tipo: 'carregar', projeto: p, opcoes: {} }, '*'), projeto);
    await espera(4000); await foto();
    // joga um pouco: clica, aperta teclas e anda, tirando fotos
    const acoes = [
      async () => { await page.mouse.click(480, 270); },
      async () => { await page.keyboard.press('Enter'); await page.keyboard.press('Space'); },
      async () => { await page.keyboard.down('w'); await espera(900); await page.keyboard.up('w'); },
      async () => { await page.mouse.click(480, 360); await page.keyboard.press('e'); },
      async () => { await page.keyboard.down('d'); await espera(700); await page.keyboard.up('d'); await page.mouse.move(700, 200); },
      async () => { await page.mouse.click(300, 270); await page.keyboard.press('ArrowRight'); },
    ];
    const fim = Date.now() + segundos * 1000;
    for (let i = 0; Date.now() < fim; i++) {
      try { await acoes[i % acoes.length](); } catch (e) {}
      await espera(1600); await foto();
      if (i === 3) await lerTextos();
    }
    await lerTextos();
    let falas = [];
    for (const f of page.frames()) { try { falas = falas.concat(await f.evaluate(() => window.__arcFalas || [])); } catch (e) {} }
    return { quadros, midias, textos, falas, externas };
  } finally {
    await browser.close().catch(() => {});
    await site.fechar().catch(() => {});
  }
}

// para o teste: confere se a proteção (sandbox) do Chrome está ligada
export async function sandboxLigada(chrome = acharChrome()) {
  const puppeteer = (await import('puppeteer-core')).default;
  const b = await puppeteer.launch({ executablePath: chrome, headless: true, env: { PATH: process.env.PATH || '/usr/bin:/bin', HOME: process.env.HOME || '/tmp' } });
  try {
    const pg = await b.newPage(); await pg.goto('chrome://sandbox', { waitUntil: 'load' });
    const t = await pg.evaluate(() => document.body.innerText);
    return { ok: /adequately sandboxed|sandboxed adequadamente/i.test(t) && !/not adequately/i.test(t), texto: t.slice(0, 400) };
  } finally { await b.close().catch(() => {}); }
}
