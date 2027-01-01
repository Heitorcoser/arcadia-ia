/* Telas, tema e navegação */
window.ICONE = (() => { const s = (p, x = '') => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${x}>${p}</svg>`;
  return { volta: s('<path d="M15 5l-7 7 7 7"/>'), seta: s('<path d="M5 12h13M13 6l6 6-6 6"/>'), play: s('<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>'), tema: s('<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 010 16z" fill="currentColor"/>'), som: s('<path d="M4 9.5v5h3.5L12 18V6L7.5 9.5z" fill="currentColor"/><path d="M15.5 9a4.5 4.5 0 010 6M18 6.5a8 8 0 010 11"/>'), mudo: s('<path d="M4 9.5v5h3.5L12 18V6L7.5 9.5z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>'), cheia: s('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>') }; })();
window.APP = (() => {
  const app = document.getElementById('app'), av = document.getElementById('aviso'); let tAv = 0;
  function aviso(txt, bt, f) { av.innerHTML = ''; const s = document.createElement('span'); s.textContent = txt; av.append(s); if (bt) { const b = document.createElement('button'); b.textContent = bt; b.onclick = () => { av.classList.remove('on'); f(); }; av.append(b); } av.classList.add('on'); clearTimeout(tAv); tAv = setTimeout(() => av.classList.remove('on'), 5000); }
  const temaAtual = () => GUARDA.d.tema || 'escuro';
  const poeTema = () => { document.documentElement.dataset.tema = temaAtual(); };
  const tema = () => { GUARDA.d.tema = document.documentElement.dataset.tema === 'claro' ? 'escuro' : 'claro'; GUARDA.salva(); poeTema(); };
  poeTema();
  // quem já montou um personagem na Arcádia joga com ele; quem não tem usa o ajudante do parque
  const avatar = () => { try { const a = JSON.parse(localStorage.getItem('arcadia.avatar')); if (a) return a; } catch (e) {} return { nome: 'Ajudante', pele: '#c98a5e', camisa: '#ff6a4d', calca: '#1d4a52', sapato: '#fff1d6', cabelo: 'cacheado', corCabelo: '#2b1a14', chapeu: 'bone', corChapeu: '#ffd166', rosto: 'sorriso', corpo: 'normal' }; };
  return { app, aviso, tema, avatar, ini: null };
})();

/* ---------- o parque (tela inicial) ---------- */
(() => {
  const { app, aviso } = APP, G = GUARDA, $ = (s, r = document) => r.querySelector(s), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const LINGUAS = { lua: ['Lua', 'A mais simples de ler. É a linguagem padrão dos jogos 3D do Studio.'], js: ['JavaScript', 'Serve para jogos 3D no Studio e também para jogos de página.'] };
  const todas = () => MISSOES.paradas.filter(p => !p.so || p.so.includes(G.d.lingua));
  const estado = () => { const pisca = G.piscando(), ps = todas().map(p => { const f = p.missoes.filter(m => G.fez(m.id)).length; return { ...p, feitas: f, pisca, luz: p.missoes.length ? f / p.missoes.length : 0 }; }); const prox = proxima(); if (prox) { const a = ps.find(p => p.id === prox.parada); if (a) a.agora = true; } return { ps, pisca, prox }; };
  const proxima = () => { for (const p of todas()) for (const m of p.missoes) if (!G.fez(m.id)) return m; return null; };
  let rolagem = null;

  function parque(ir) {
    PALCO.fecha(); const { ps, pisca, prox } = estado(), feitas = ps.reduce((a, p) => a + p.feitas, 0), total = ps.reduce((a, p) => a + p.missoes.length, 0), hoje = G.hoje(), meta = G.d.meta;
    app.innerHTML = `<div id="mapa"><div class="m-rolo" id="m-rolo" tabindex="-1">${PARQUE.svg(ps)}</div>
      <header class="m-topo"><h1>${JOGO.logo(true)}</h1><nav aria-label="Menu"><button id="m-lingua" class="b-menu"><i class="tipo" data-l="${G.d.lingua}"></i>${LINGUAS[G.d.lingua][0]}</button><button id="m-dic" class="b-menu">Dicionário</button><button id="m-cad" class="b-menu">Caderno</button></nav></header>
      <section class="m-placa"><p class="m-conta2"><span><b>${feitas}</b> de ${total} lâmpadas acesas</span><span class="m-hoje" title="Meta de hoje: ${meta} ${meta > 1 ? 'lições' : 'lição'}">${Array.from({ length: Math.max(meta, Math.min(hoje, 5)) }, (_, i) => `<i class="${i < hoje ? 'on' : ''}"></i>`).join('')}<span>${hoje >= meta ? 'meta de hoje feita' : 'hoje'}</span></span></p>
        ${prox ? `<button class="b-forte grande" id="m-segue">${feitas ? 'Continuar' : 'Começar'}: ${esc(prox.nome)}${ICONE.seta}</button>` : '<p class="tudo">O parque inteiro está aceso. Que noite!</p>'}${pisca.length ? `<button class="b-leve" id="m-rev"><i class="pis"></i>${pisca.length === 1 ? 'Uma lâmpada piscando' : pisca.length + ' lâmpadas piscando'}: revisar</button>` : ''}</section>
      <button class="m-lado esq" aria-label="Ver as atrações à esquerda">${ICONE.volta}</button><button class="m-lado dir" aria-label="Ver as atrações à direita">${ICONE.seta}</button></div>`;
    const rolo = $('#m-rolo'), svg = $('svg.parque', rolo), centro = i => PARQUE.centro(i) * svg.clientHeight / PARQUE.ALT - rolo.clientWidth / 2;
    const alvo = ir ? ps.findIndex(p => p.id === ir) : ps.findIndex(p => p.agora); requestAnimationFrame(() => { rolo.scrollLeft = rolagem !== null && !ir ? rolagem : centro(Math.max(0, alvo)); });
    rolo.addEventListener('scroll', () => { rolagem = rolo.scrollLeft; }, { passive: true });
    rolo.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { rolo.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
    let arr = null, moveu = 0; rolo.addEventListener('pointerdown', e => { moveu = 0; if (e.pointerType === 'mouse') arr = { x: e.clientX, s: rolo.scrollLeft }; }); addEventListener('pointermove', e => { if (!arr) return; moveu = Math.max(moveu, Math.abs(e.clientX - arr.x)); rolo.scrollLeft = arr.s - (e.clientX - arr.x); }); addEventListener('pointerup', () => { arr = null; });
    const abreP = e => { const g = e.target.closest('.atr'); if (g && moveu < 8) { SOM.toque(); parada(g.dataset.p); } }; svg.addEventListener('click', abreP); svg.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); moveu = 0; abreP(e); } }); svg.addEventListener('focusin', e => { const g = e.target.closest('.atr'); if (g && g.matches(':focus-visible')) rolo.scrollTo({ left: centro(ps.findIndex(p => p.id === g.dataset.p)), behavior: 'smooth' }); });
    for (const b of app.querySelectorAll('.m-lado')) b.onclick = () => rolo.scrollBy({ left: (b.classList.contains('dir') ? 1 : -1) * Math.min(rolo.clientWidth * .8, 900), behavior: 'smooth' });
    if (prox) $('#m-segue').onclick = () => joga(prox); if ($('#m-rev')) $('#m-rev').onclick = () => joga(MISSOES.pega(pisca[0]), true);
    $('#m-lingua').onclick = linguas; $('#m-cad').onclick = caderno; $('#m-dic').onclick = () => window.DICIONARIO ? DICIONARIO.abre() : aviso('O dicionário ainda está sendo montado.');
  }

  /* folha lateral */
  function folha(html, cls = '') { fecha(); const d = document.createElement('div'); d.id = 'folha'; d.className = cls; d.innerHTML = `<div class="f-fundo"></div><section class="f-corpo" role="dialog" aria-modal="true" tabindex="-1"><button class="b-icone f-x" aria-label="Fechar"><svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>${html}</section>`; document.body.append(d); d.querySelector('.f-fundo').onclick = d.querySelector('.f-x').onclick = fecha; const volta = document.activeElement; d.__volta = volta; d.querySelector('.f-corpo').focus(); requestAnimationFrame(() => d.classList.add('on')); return d; }
  function fecha() { const d = $('#folha'); if (d) { d.remove(); try { d.__volta && d.__volta.focus({ preventScroll: true }); } catch (e) {} } }
  addEventListener('keydown', e => { const d = $('#folha'); if (!d) return; if (e.key === 'Escape') fecha(); if (e.key === 'Tab') { const f = [...d.querySelectorAll('button:not([hidden]),input,select,a[href],textarea')].filter(x => x.offsetParent); if (!f.length) return; const i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { f.at(-1).focus(); e.preventDefault(); } else if (!e.shiftKey && i === f.length - 1) { f[0].focus(); e.preventDefault(); } } });

  // a mesma foto do brinquedo com a luz apagada e acesa: a de cima aparece conforme as lâmpadas acendem
  const foto = p => `<div class="foto"><img src="arte/fotos/${p.id}-a.webp" alt=""><img src="arte/fotos/${p.id}-b.webp" alt="" style="--luz:${p.luz}"></div>`;
  function parada(id) {
    const { ps, pisca } = estado(), i = ps.findIndex(p => p.id === id), p = ps[i], antes = ps.slice(0, i).find(x => x.luz < 1 && x.missoes.length), fd = id === 'oficina' ? null : antes;
    const d = folha(`<div class="f-desenho">${foto(p)}</div><h2>${p.nome}</h2><p class="f-sub">${p.tema}. ${p.resumo || ''}</p>${p.missoes.length ? `<ol class="f-lista">${p.missoes.map(m => `<li><button data-m="${m.id}" class="${G.fez(m.id) ? 'feita' : ''}${pisca.includes(m.id) ? ' pisca' : ''}"><i></i><span><b>${m.nome}</b><small>${pisca.includes(m.id) ? 'Piscando: hora de revisar' : m.aprende}</small></span></button></li>`).join('')}</ol>${fd && !p.feitas ? `<p class="f-nota">Fica mais fácil depois de ${fd.nome}, mas pode entrar quando quiser.</p>` : ''}` : '<p class="f-nota">As lições daqui estão sendo escritas.</p>'}`, 'lado');
    for (const b of d.querySelectorAll('[data-m]')) b.onclick = () => { const m = MISSOES.pega(b.dataset.m); fecha(); joga(m, pisca.includes(m.id)); };
  }
  function linguas() {
    const d = folha(`<h2>Em qual linguagem?</h2><p class="f-sub">O progresso de cada uma fica guardado separado. Dá para trocar quando quiser.</p>${opLing()}`, 'meio'); for (const b of d.querySelectorAll('[data-l]')) b.onclick = () => { G.d.lingua = b.dataset.l; G.salva(); rolagem = null; fecha(); parque(); };
  }
  const EXEMPLO = { lua: 'local cor = "azul"\nprint(cor)', js: 'let cor = "azul";\nprint(cor);', py: 'cor = "azul"\nprint(cor)' };
  const opLing = () => `<div class="linguas">${Object.entries(LINGUAS).map(([k, [n, t]]) => `<button data-l="${k}" class="${G.d.lingua === k ? 'on' : ''}"><b><i class="tipo" data-l="${k}"></i>${n}</b>${EDITOR.pinta(EXEMPLO[k], k).outerHTML}<span>${t}</span></button>`).join('')}</div><p class="logo-vem"><b>Em breve:</b> ${['Python', 'HTML', 'TypeScript'].map(n => `<span>${n}</span>`).join('')}</p>`;

  function caderno() {
    const d0 = G.d, dias = Array.from({ length: 14 }, (_, i) => { const x = new Date(); x.setDate(x.getDate() - 13 + i); return [G.dia(x), x.getDate(), d0.dias[G.dia(x)] || 0]; }), feitas = Object.keys(d0.feitas).length;
    const d = folha(`<h2>Caderno</h2><div class="numeros"><div><b>${feitas}</b><span>lições feitas</span></div><div><b>${G.noites()}</b><span>${G.noites() === 1 ? 'noite' : 'noites'} no parque</span></div><div><b>${CONQUISTAS.lista().filter(c => c.tem).length}</b><span>broches</span></div></div>
      <h3>Últimas duas semanas</h3><div class="semanas" role="img" aria-label="Lições por dia nos últimos 14 dias">${dias.map(([, n, q]) => `<span class="${q >= d0.meta ? 'on' : q ? 'meio' : ''}" title="dia ${n}: ${q}"><i></i>${n}</span>`).join('')}</div><p class="f-nota">Faltou um dia? As luzes que você acendeu continuam acesas.</p>
      <h3>Meta do dia</h3><div class="escolhas" id="c-meta">${[1, 2, 3, 5].map(n => `<button data-n="${n}" class="${d0.meta === n ? 'on' : ''}">${n} ${n > 1 ? 'lições' : 'lição'}</button>`).join('')}</div>
      <h3>Broches</h3><ul class="broches">${CONQUISTAS.lista().map(c => `<li class="${c.tem ? 'on' : ''}">${c.desenho}<b>${c.nome}</b><small>${c.como}</small></li>`).join('')}</ul>
      <h3>Seu nome no jogo</h3><input id="c-nome" maxlength="16" value="${esc(d0.nome)}" placeholder="Como o placar chama você" autocomplete="off">
      <h3>Quem fez</h3><p class="f-nota">Ideia de Heitorcoser. Código, desenhos, sons e o parque inteiro foram criados por IA para este jogo. As lições rodam no motor de verdade do Arcádia Studio. <button class="b-link" id="c-cred">Licenças das letras e bibliotecas</button></p><pre class="cred" id="c-cred-t" hidden></pre>
      <h3>Começar de novo</h3><button class="b-leve" id="c-zera">Apagar meu progresso neste aparelho</button>`, 'lado');
    d.querySelector('#c-meta').onclick = e => { const b = e.target.closest('button'); if (!b) return; d0.meta = +b.dataset.n; G.salva(); for (const x of d.querySelectorAll('#c-meta button')) x.classList.toggle('on', x === b); };
    d.querySelector('#c-nome').oninput = e => { d0.nome = e.target.value.trim(); G.salva(); }; let certeza = false; d.querySelector('#c-zera').onclick = e => { if (!certeza) { certeza = true; e.target.textContent = 'Toque de novo para apagar tudo'; e.target.classList.add('perigo'); return; } G.zera(); fecha(); comeco(); };
    d.querySelector('#c-cred').onclick = async () => { const t = d.querySelector('#c-cred-t'); t.hidden = !t.hidden; if (!t.textContent) t.textContent = await fetch('creditos/licencas.txt').then(r => r.text()).catch(() => 'Não consegui abrir as licenças agora.'); };
    d.querySelector('.f-x').addEventListener('click', () => parque()); d.querySelector('.f-fundo').addEventListener('click', () => parque());
  }

  /* ---------- começo, lição e fim ---------- */
  const EX = { lua: 'print("au au")', js: 'print("au au");' };
  function comeco() {
    G.d.lingua = G.d.lingua || 'lua'; let nivel = 'zero', vez = 0;
    app.innerHTML = `<main id="inicio"><div class="i-foto" aria-hidden="true"></div><section class="i-esq"><h1>${JOGO.logo()}</h1><p class="i-frase">Aprenda a programar do zero e faça os seus próprios jogos na Arcádia.</p>
      <div class="i-ide" aria-label="Um exemplo de código"><div class="abas"><span class="aba on"><i class="tipo" id="i-tipo"></i><span id="i-arq"></span></span><span class="vao"></span><button class="b-forte" id="i-roda">${ICONE.roda || ''}Rodar</button></div><div class="i-cod"><b>1</b><code id="i-cod" class="cm-s-parque"></code></div><div class="i-saida" id="i-saida" aria-live="polite"></div></div></section>
      <section class="i-dir"><div class="i-dog"><div class="bicho" id="i-dog">${FUSIVEL.desenho('ok')}</div><p id="i-fala">Oi, eu sou o Fusível. Aperte <b>Rodar</b> e veja o que eu faço.</p></div><h2>Escolha a linguagem</h2>${opLing()}<div class="escolhas grande" id="c-nivel"><button class="on" data-n="zero">Nunca programei</button><button data-n="pouco">Já mexi um pouco</button></div><button class="b-forte grande" id="c-vai">Começar a programar${ICONE.seta}</button></section></main>`;
    const d = $('#inicio'), mostra = () => { const l = G.d.lingua, eu = ++vez, txt = EX[l]; $('#i-tipo').dataset.l = l; $('#i-arq').textContent = 'dog.' + l; $('#i-saida').textContent = ''; let k = matchMedia('(prefers-reduced-motion: reduce)').matches ? txt.length : 0; (function passo() { if (eu !== vez || !$('#i-cod')) return; const c = $('#i-cod'); c.innerHTML = ''; const p = EDITOR.pinta(txt.slice(0, k), l).querySelector('.lin span'); if (p) c.append(...p.childNodes); if (k++ < txt.length) setTimeout(passo, 55); })(); };
    const late = () => { SOM.lampada && SOM.lampada(); vez++; const c = $('#i-cod'); c.innerHTML = ''; c.append(...EDITOR.pinta(EX[G.d.lingua], G.d.lingua).querySelector('.lin span').childNodes); $('#i-saida').textContent = '› au au'; $('#i-dog').innerHTML = FUSIVEL.desenho('feliz'); $('#i-fala').innerHTML = '<b>Au au!</b> Viu? Você escreve, eu obedeço. Isso é programar.'; };
    mostra(); $('#i-roda').onclick = late;
    d.addEventListener('click', e => { const l = e.target.closest('.linguas [data-l]'), n = e.target.closest('#c-nivel button'); if (l) { G.d.lingua = l.dataset.l; for (const x of d.querySelectorAll('.linguas button')) x.classList.toggle('on', x === l); mostra(); } if (n) { nivel = n.dataset.n; for (const x of d.querySelectorAll('#c-nivel button')) x.classList.toggle('on', x === n); } });
    $('#c-vai').onclick = () => { G.d.nivel = nivel; G.d.vistos.comeco = true; G.salva(); if (nivel === 'zero') joga(MISSOES.missoes[0]); else { parque(); aviso('Todas as atrações estão abertas. Entre em qualquer uma.'); } };
  }
  function joga(m, revisao) { SOM.chave(); fecha(); LICAO.abre(app, m, { revisao, aoSair: () => parque(), aoFim: fim }); }
  function fim({ missao, nova, dicas, revisao }) {
    const novos = CONQUISTAS.confere({ missao, dicas, revisao }), { ps, prox, pisca } = estado(), p = ps.find(x => x.id === missao.parada), acendeu = nova && p.luz === 1; if (acendeu) rolagem = null;
    app.innerHTML = `<div id="fim" class="${acendeu ? 'inteira' : ''}"><div class="fim-d">${foto(p)}</div><div class="fim-t"><h1>${revisao ? 'Lâmpada firme de novo' : acendeu ? `${p.nome} aceso!` : 'Mais uma lâmpada acesa'}</h1><p>${revisao ? 'Você lembrou. Ela só volta a piscar daqui a alguns dias.' : `Agora você sabe: <b>${missao.aprende}</b>.`}</p>
      <ol class="fim-l" aria-label="${p.feitas} de ${p.missoes.length} lições">${p.missoes.map(m => `<li class="${G.fez(m.id) ? 'on' : ''}${m.id === missao.id ? ' nova' : ''}"></li>`).join('')}</ol>${novos.length ? `<div class="fim-b">${novos.map(c => `<div>${c.desenho}<span><small>Broche novo</small><b>${c.nome}</b></span></div>`).join('')}</div>` : ''}
      <div class="botoes">${prox ? `<button class="b-forte grande" id="f-prox">${esc(prox.nome)}${ICONE.seta}</button>` : ''}<button class="b-leve grande" id="f-mapa">Voltar ao parque</button></div></div></div>`;
    if (prox) $('#f-prox').onclick = () => joga(prox); $('#f-mapa').onclick = () => parque(missao.parada); (prox ? $('#f-prox') : $('#f-mapa')).focus();
  }
  Object.assign(APP, { parque, folha, fecha, joga, LINGUAS });
  addEventListener('resize', () => { const r = $('#m-rolo'); if (r) rolagem = r.scrollLeft; });
  const q = new URLSearchParams(location.search);
  if (q.has('prova')) { if (!G.d.lingua) G.d.lingua = 'lua'; }
  else if (q.get('m')) { G.d.lingua = q.get('l') || G.d.lingua || 'lua'; LICAO.abre(app, MISSOES.pega(q.get('m')), { passo: +q.get('p') || 0, aoSair: () => parque(), aoFim: fim }); }
  else if (!G.d.vistos.comeco) comeco(); else parque();
})();
