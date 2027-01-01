/* Do lado de fora: cria a moldura isolada, entrega o motor da Arcádia e conversa com ela por mensagens */
window.PALCO = (() => {
  const TOCO = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body,#jogo{margin:0;height:100%;overflow:hidden;background:#13262a;color:#fff;font-family:system-ui,sans-serif;touch-action:none}#jogo{position:fixed;inset:0;user-select:none;-webkit-user-select:none}#jogo canvas{outline:none;display:block}</style></head><body><div id="jogo"></div></body></html>`;
  const FONTES = ['js/dentro.js', 'lib/tres.js', 'lib/lua.js', 'js/fatos.js', 'arcadia/nucleo.js', 'arcadia/avatar.js', 'arcadia/visual.js', 'arcadia/personagens.js', 'arcadia/motor.js', 'js/cenario.js', 'js/cenas.js', 'js/missoes.js'];
  const guardado = new Map(), texto = u => { if (!guardado.has(u)) guardado.set(u, fetch(u).then(r => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.text(); }).catch(e => { guardado.delete(u); throw e; })); return guardado.get(u); };
  // cenário modelado: malhas, luz gravada e letra da placa vão como dados, a moldura não busca nada na rede
  const PRECISA = { portao: ['portao'], praca: ['portao', 'pecas', 'praca'], tunel: ['portao', 'pecas', 'tunel'] }, pacotes = {};
  const carga = [2, 0], conta = () => { const f = ouvintes.carga; if (f) f({ f: Math.min(1, carga[1] / carga[0]) }); };
  const abre1 = async b => { const c = new Uint8Array(await b.slice(0, 2).arrayBuffer()); return c[0] === 31 && c[1] === 139 ? new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b.arrayBuffer(); }; // as malhas vão comprimidas: metade do tamanho
  const pacote = nome => pacotes[nome] || (pacotes[nome] = (async () => {
    const D = 'arte/' + nome + '/', h = await fetch(D + 'cenario.json').then(r => r.json()), blob = (u, w = 1) => fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.blob(); }).then(b => { carga[1] += w; conta(); return b; }), nomes = Object.keys(h.imagens), peso = nomes.length * .8; carga[0] += nomes.length + peso; conta();
    const [bin, letra, ruido, ...im] = await Promise.all([blob(D + 'malhas.bin', peso).then(abre1), nome === 'portao' ? blob('fontes/pintada.woff2').then(b => b.arrayBuffer()) : null, nome === 'portao' ? blob('arte/comum-ruido.webp') : null, ...nomes.map(n => blob(D + n + '.webp'))]);
    return { nome, h, bin, letra, imagens: Object.fromEntries([...nomes.map((n, i) => [n, im[i]]), ...(ruido ? [['comum-ruido', ruido]] : [])]) };
  })().catch(e => { delete pacotes[nome]; console.warn('cenário', nome, e); return null; }));
  // manda para a moldura o que falta do cenário pedido e espera ela dizer que guardou; sem o pacote, a cena abre do jeito simples
  async function veste(cenario) {
    const f = quadro; if (!f || !PRECISA[cenario]) return;
    await Promise.all(PRECISA[cenario].map(n => f.__tem[n] || (f.__tem[n] = pacote(n).then(p => { if (!p || f !== quadro) return; return new Promise(ok => { f.__veste[n] = ok; f.contentWindow.postMessage({ tipo: 'cenario', ...p }, '*'); setTimeout(ok, 60000); }); }))));
  }
  let quadro = null, pronto = null, ouvintes = {}, rodadas = 0, lugar = null, nivel = 0; // nivel: quanto a imagem já foi aliviada neste aparelho
  const ouve = (o) => { ouvintes = o || {}; };
  addEventListener('message', e => {
    if (!quadro || e.source !== quadro.contentWindow || !e.data || e.data.de !== 'palco') return; const d = e.data;
    if (d.tipo === 'pronto') { const f = quadro; veste('portao').then(() => f.__ok()); return; }
    if (d.tipo === 'vestido') return quadro.__veste[d.nome] && quadro.__veste[d.nome]();
    if (d.tipo === 'falhou') return quadro.__nao && quadro.__nao(new Error(d.texto));
    if (d.tipo === 'ritmo') nivel = d.nivel;
    const f = ouvintes[d.tipo]; if (f) f(d);
  });
  // o próprio dentro.js é escrito na moldura; o resto chega por mensagem e roda lá dentro
  async function abre(el) {
    fecha(); lugar = el; rodadas = 0;
    const extras = [...document.querySelectorAll('script[src^="missoes/"]')].map(s => s.getAttribute('src'));
    const nomes = [...FONTES, ...extras], textos = await Promise.all(nomes.map(texto)), css = await texto('arcadia/jogo.css');
    if (lugar !== el) return;
    const f = quadro = document.createElement('iframe'); f.__tem = {}; f.__veste = {}; f.title = 'Cena do parque, ao vivo'; f.setAttribute('sandbox', 'allow-scripts allow-pointer-lock'); f.setAttribute('allow', 'autoplay; fullscreen');
    const seguro = t => t.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');
    f.srcdoc = TOCO.replace('</body>', () => `<script>${seguro(textos[0])}<\/script></body>`);
    const p = new Promise((ok, nao) => { f.__ok = ok; f.__nao = nao; setTimeout(() => nao(new Error('a cena demorou demais para abrir')), 240000); });
    f.onload = () => { f.contentWindow.postMessage({ tipo: 'css', css: css.replace(/^\s*(html|body)[^{]*\{[^}]*\}/gm, '') }, '*'); f.contentWindow.postMessage({ tipo: 'fontes', fontes: nomes.slice(1).map((n, i) => [n, textos[i + 1]]) }, '*'); };
    el.prepend(f); pronto = p; return p;
  }
  function fecha() { if (quadro) quadro.remove(); quadro = null; pronto = null; lugar = null; }
  async function roda(o) {
    if (!quadro) return; if (++rodadas > 25 && lugar) { const l = lugar; await abre(l); rodadas = 1; } // moldura nova de tempos em tempos: não acumula memória
    await pronto; const cen = o.projeto && o.projeto.cena.cenario; if (cen) await veste(cen); if (!quadro) return; if (o.focar) quadro.focus(); quadro.contentWindow.postMessage({ tipo: 'roda', nivel, ...o }, '*');
  }
  const para = () => { if (quadro) quadro.contentWindow.postMessage({ tipo: 'para' }, '*'); };
  return { abre, fecha, roda, para, ouve, texto, get quadro() { return quadro; }, get pronto() { return pronto; } };
})();
