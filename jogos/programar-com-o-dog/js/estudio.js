/* Do lado de fora da Oficina: abre o Studio de verdade numa moldura isolada e manda os passos do guia */
window.ESTUDIO = (() => {
  const FONTES = ['js/dentro-estudio.js', 'lib/tres.js', 'lib/editor.js', 'js/fatos.js', 'arcadia/nucleo.js', 'arcadia/avatar.js', 'arcadia/visual.js', 'arcadia/personagens.js', 'arcadia/personagem.js', 'arcadia/autocompletar.js', 'arcadia/studio.js', 'arcadia/paineis.js', 'js/cenas.js', 'js/missoes.js'];
  const JOGO = ['js/fabrica.js', 'lib/tres.js', 'lib/lua.js', 'arcadia/nucleo.js', 'arcadia/avatar.js', 'arcadia/visual.js', 'arcadia/personagens.js', 'arcadia/motor.js', 'arcadia/rede.js', 'arcadia/jogar.js'];
  let quadro = null, pronto = null, ouvintes = {}; const texto = PALCO.texto, seguro = t => t.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');
  addEventListener('message', e => { if (!quadro || e.source !== quadro.contentWindow || !e.data || e.data.de !== 'estudio') return; const d = e.data; if (d.tipo === 'pronto') return quadro.__ok(); if (d.tipo === 'falhou') return quadro.__nao(new Error(d.texto)); const f = ouvintes[d.tipo]; if (f) f(d); });
  async function abre(el) {
    fecha(); const extras = [...document.querySelectorAll('script[src^="missoes/"]')].map(s => s.getAttribute('src')), nomes = [...FONTES, ...extras];
    const [html, css, cssEd, cssEsc, cssJogo, ...t] = await Promise.all(['arcadia/studio.html', 'arcadia/studio.css', 'lib/editor.css', 'lib/editor-escuro.css', 'arcadia/jogo.css', ...nomes].map(texto)), jogo = await Promise.all(JOGO.map(texto));
    const f = quadro = document.createElement('iframe'); f.title = 'Arcádia Studio'; f.setAttribute('sandbox', 'allow-scripts allow-pointer-lock allow-popups'); f.setAttribute('allow', 'autoplay; fullscreen');
    f.srcdoc = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"><style>${cssEd}\n${cssEsc}\n${css}</style></head><body>${html}<script>${seguro(t[0])}<\/script></body></html>`;
    pronto = new Promise((ok, nao) => { f.__ok = ok; f.__nao = nao; setTimeout(() => nao(new Error('o Studio demorou demais para abrir')), 60000); });
    f.onload = () => { const w = f.contentWindow; w.postMessage({ tipo: 'jogar', html: `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"><style>${cssJogo}</style></head><body><div id="carregando"><div class="roda"></div><div id="msg">Carregando jogo…</div></div><div id="jogo"></div><div id="erro"></div><div id="barra"><span></span><b id="titulo"></b><span id="autor"></span></div><iframe id="moldura" hidden></iframe>${jogo.map(x => `<script>${seguro(x)}<\/script>`).join('')}</body></html>` }, '*'); w.postMessage({ tipo: 'fontes', fontes: nomes.slice(1).map((n, i) => [n, t[i + 1]]) }, '*'); };
    el.prepend(f); return pronto;
  }
  function fecha() { if (quadro) quadro.remove(); quadro = null; pronto = null; }
  async function guia(o) { await pronto; if (quadro) quadro.contentWindow.postMessage({ tipo: 'guia', ...o }, '*'); }
  return { abre, fecha, guia, ouve: o => { ouvintes = o || {}; }, get quadro() { return quadro; } };
})();
