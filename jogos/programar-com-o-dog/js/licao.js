/* A tela de lição: tarefa à esquerda, editor no meio, parque ao vivo à direita */
window.LICAO = (() => {
  const $ = (s, r = document) => r.querySelector(s), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const NOME = { lua: 'Lua', js: 'JavaScript', py: 'Python' }, V = MISSOES.v;
  let raiz = null, m = null, k = 0, passos = [], ed = null, dicas = 0, errou = 0, feito = false, rodando = false, aoSair = null, aoFim = null, totalDicas = 0, comPalco = false, revisao = false;
  const L = () => GUARDA.d.lingua, P = () => passos[k];

  function abre(el, missao, o = {}) {
    raiz = el; m = missao; aoSair = o.aoSair; aoFim = o.aoFim; revisao = !!o.revisao; totalDicas = 0; errou = 0;
    passos = m.passos.filter(s => MISSOES.serve(s, L()));
    if (revisao) passos = passos.filter(s => (s.tipo !== 'codigo' && s.tipo !== 'guia') || s.conserto).slice(0, 3).concat(passos.filter(s => (s.tipo === 'codigo' || s.tipo === 'guia') && !s.conserto).slice(-1));
    k = Math.min(o.passo || 0, passos.length - 1);
    raiz.innerHTML = `<div id="licao">
      <header class="l-topo"><button id="l-sair" class="b-icone" aria-label="Voltar ao parque" title="Voltar ao parque">${ICONE.volta}</button><div class="l-nome"><b>${esc(m.nome)}</b><span>${revisao ? 'Revisão' : esc(MISSOES.paradas.find(p => p.id === m.parada).nome)}</span></div><ol id="l-luzes" aria-label="Passos da lição"></ol><button id="l-som" class="b-icone" aria-label="Som"></button><button id="l-tema" class="b-icone" aria-label="Trocar tema claro ou escuro" title="Tema claro ou escuro">${ICONE.tema}</button></header>
      <aside class="l-missao" id="l-missao" aria-label="Lição"></aside>
      <section class="l-ide" id="l-ide" aria-label="Código">
        <div class="abas"><span class="aba on"><i class="tipo"></i><span id="l-arq"></span></span><button id="l-cena-bt" class="aba" aria-expanded="false" title="Mostrar os objetos da cena">Cena</button><span class="vao"></span><button id="l-volta" class="b-texto" title="Voltar ao código do começo">Recomeçar</button><button id="l-rodar" class="b-rodar">${ICONE.play}<span>Rodar</span></button></div>
        <div class="l-meio"><nav class="arvore" id="l-arvore" aria-label="Objetos da cena"></nav><div class="l-codigo" id="l-codigo"></div></div>
        <div class="teclas" id="l-teclas"></div>
        <div class="terminal"><div class="t-cab"><b>Terminal</b><button class="b-texto" id="l-limpa">Limpar</button></div><div id="l-term" role="log" aria-live="polite"></div></div>
        <footer class="barra"><span id="l-ling"></span><span id="l-pos">linha 1</span><span id="l-prob"></span></footer>
      </section>
      <section class="l-palco" aria-label="Parque ao vivo"><div class="abas"><span class="aba on"><i class="vivo"></i><span>Parque ao vivo</span></span><span class="vao"></span><button id="l-cheia" class="b-icone" aria-label="Aumentar a cena" title="Aumentar a cena">${ICONE.cheia}</button></div><div id="l-cena"><div class="espera" id="l-espera">${FUSIVEL.desenho('pensa')}<p>Montando o parque…<i id="l-carga"></i></p></div></div><p class="como" id="l-como"></p></section>
      <nav class="l-abas" aria-label="Partes da tela"><button data-v="missao" class="on">Lição</button><button data-v="ide">Código</button><button data-v="palco">Parque</button></nav></div>`;
    $('#l-sair').onclick = sai; $('#l-rodar').onclick = () => roda(); $('#l-limpa').onclick = () => { $('#l-term').innerHTML = ''; }; $('#l-volta').onclick = recomeca; $('#l-tema').onclick = APP.tema;
    const som = () => { $('#l-som').innerHTML = GUARDA.d.som ? ICONE.som : ICONE.mudo; $('#l-som').title = GUARDA.d.som ? 'Desligar os sons' : 'Ligar os sons'; }; som(); $('#l-som').onclick = () => { GUARDA.d.som = !GUARDA.d.som; GUARDA.salva(); som(); SOM.toque(); };
    $('#l-cena-bt').onclick = () => arv(!$('#licao').classList.contains('com-arvore'));
    $('#l-cheia').onclick = () => $('#licao').classList.toggle('cheia');
    for (const b of raiz.querySelectorAll('.l-abas button')) b.onclick = () => vista(b.dataset.v);
    PALCO.ouve({ log: aoLog, meta: d => acende(d.i), completo: () => completo(), rodando: () => { $('#l-cena').classList.add('ligada'); if (cobra) { const f = cobra; cobra = null; f(); } }, carga: d => { const e = $('#l-carga'); if (e) e.style.setProperty('--f', d.f); } });
    ESTUDIO.ouve({ meta: d => acende(d.i), completo: () => completo(), rodando: () => { $('#l-cena').classList.add('ligada'); }, log: d => console.warn('oficina:', d.texto) });
    comPalco = false; mostra();
  }
  const arv = v => { $('#licao').classList.toggle('com-arvore', v); $('#l-cena-bt').setAttribute('aria-expanded', v); if (ed) ed.cm.refresh(); };
  const vista = v => { const l = $('#licao'); if (!l) return; l.dataset.v = v; for (const b of raiz.querySelectorAll('.l-abas button')) b.classList.toggle('on', b.dataset.v === v); if (v === 'ide' && ed) setTimeout(() => ed.cm.refresh(), 0); };
  function sai() { PALCO.fecha(); ESTUDIO.fecha(); ed = null; const f = aoSair; raiz.innerHTML = ''; f && f(); }

  function luzes() { $('#l-luzes').innerHTML = passos.map((s, i) => `<li class="${i < k || (i === k && feito) ? 'acesa' : i === k ? 'agora' : ''}" title="Passo ${i + 1} de ${passos.length}"></li>`).join(''); }

  async function mostra() {
    const s = P(), l = L(); feito = false; dicas = 0; rodando = false; const el = $('#licao'); el.classList.remove('cheia', 'pronto'); vista('missao'); luzes();
    el.dataset.tipo = s.tipo; const temCena = !!s.cena; el.classList.toggle('sem-palco', !temCena); $('#l-term').innerHTML = ''; $('#l-prob').textContent = ''; $('#l-cena').classList.remove('ligada'); $('#l-espera').style.backgroundImage = s.tipo === 'guia' ? 'none' : `linear-gradient(rgba(10,24,28,.2),rgba(10,24,28,.75)),url(arte/fotos/${m.parada}-a.webp)`;
    $('#l-arq').textContent = (s.arquivo || m.parada) + '.' + EDITOR.EXT[l]; el.dataset.lingua = l; $('#l-ling').textContent = NOME[l];
    const edita = s.tipo === 'codigo'; $('#l-rodar').hidden = !edita; $('#l-volta').hidden = !edita; $('#l-teclas').hidden = !edita; $('#l-pos').hidden = !edita;
    missao(s, l); meio(s, l); teclas(l); arvore(s); arv(!$('#l-arvore').hidden && innerWidth >= 720 && (!!s.arvore || innerWidth >= 1500)); $('#l-cena-bt').hidden = $('#l-arvore').hidden;
    const como = $('#l-como'); setTimeout(() => { for (const tk of s.teclas || []) if (matchMedia('(pointer: coarse)').matches) { const b = document.createElement('button'); b.className = 'b-leve'; b.textContent = 'Tecla ' + tk.replace('Key', ''); b.onclick = () => PALCO.quadro && PALCO.quadro.contentWindow.postMessage({ tipo: 'robo', acoes: [{ tecla: tk }] }, '*'); como.append(' ', b); } }, 0);
    como.textContent = s.anda ? (matchMedia('(pointer: coarse)').matches ? 'Ande com o dedo no lado esquerdo e pule no botão da direita.' : 'Clique na cena e ande com W A S D ou setas. Espaço pula.') : '';
    el.classList.toggle('guiada', s.tipo === 'guia'); if (s.tipo === 'guia') { el.classList.remove('sem-palco'); $('.l-palco .aba.on span').textContent = 'Arcádia Studio'; $('.l-abas [data-v=ide]').hidden = true; $('.l-abas [data-v=palco]').textContent = 'Studio';
      try { if (!comPalco) { comPalco = true; await ESTUDIO.abre($('#l-cena')); } if (P() === s) await ESTUDIO.guia({ passo: s.id, lingua: L(), robo: LICAO.__robo }); } catch (e) { comPalco = false; term('erro', 'O Studio não abriu neste navegador: ' + e.message); fala('erro', 'O Studio não abriu neste navegador. ' + e.message); }
      return; }
    if (temCena) {
      try { if (!comPalco) { comPalco = true; await PALCO.abre($('#l-cena')); } if (P() === s && !rodando && !feito) previa(s); }
      catch (e) { comPalco = false; term('erro', 'A cena não abriu neste navegador: ' + e.message); }
    } else PALCO.para();
  }
  // a cena parada, antes de rodar: mostra o ponto de partida
  // a cada passo feito, mais lâmpadas do parque ficam acesas
  const claridade = (mais = 0) => (k + mais) / passos.length;
  const previa = s => PALCO.roda({ aceso: claridade(), projeto: projeto(s, ''), lingua: L(), avatar: APP.avatar() });
  function projeto(s, codigo) {
    const cena = s.cena(L()), l = L(), prep = V(s.sistema, l);
    const onde = s.dentro ? achaNo(cena, s.dentro) : cena.children.find(x => x.ClassName === 'ServerScriptService');
    if (prep) cena.children.find(x => x.ClassName === 'ServerScriptService').children.push(CENAS.no('Script', 'Sistema', { Language: 'JavaScript', Source: prep }));
    if (codigo.trim()) onde.children.push(CENAS.no('Script', 'Script', { Language: l === 'js' ? 'JavaScript' : 'Lua', Source: VIGIA.vigiar(codigo, l) }));
    return { formato: 'arcadia-studio', id: 'licao', nome: m ? m.nome : 'prova', tipo: 'cena', cena };
  }
  const achaNo = (n, nome) => { if (n.Name === nome) return n; for (const f of n.children || []) { const r = achaNo(f, nome); if (r) return r; } return null; };

  function missao(s, l) {
    const metas = (s.metas || []).map((x, i) => `<li id="meta${i}"><i></i><span>${V(x.t, l)}</span></li>`).join('');
    let corpo = '';
    if (s.tipo === 'prever' || s.tipo === 'escolha') corpo = `<p class="faz">${V(s.pergunta, l)}</p><div class="opcoes">${V(s.op, l).map((o, i) => `<button data-op="${i}">${o}</button>`).join('')}</div>`;
    else corpo = `<p class="faz">${V(s.faz, l) || ''}</p>` + (metas ? `<ul class="metas" aria-label="Tarefas">${metas}</ul>` : '');
    $('#l-missao').innerHTML = `<div class="m-rola"><p class="m-conta">Passo ${k + 1} de ${passos.length}${s.conserto ? ' · conserto' : ''}</p><h1>${V(s.t, l)}</h1><p class="m-texto">${V(s.d, l)}</p>${corpo}</div>
      <div class="m-pe"><div class="bicho" id="l-bicho">${FUSIVEL.desenho('ok')}</div><div class="fala"><div id="l-fala"></div><div class="botoes" id="l-botoes"></div></div></div>`;
    fala('ok', s.tipo === 'guia' ? 'O contorno amarelo mostra onde mexer. Pode explorar à vontade.' : s.tipo === 'codigo' ? (s.conserto ? 'Aqui tem coisa errada de propósito. Rode e leia.' : k === 0 && m.n === 1 && !GUARDA.fez(m.id) ? 'Oi! Eu sou o Fusível, cuido da luz do parque. Vamos ligar tudo?' : 'Rode quantas vezes quiser. Aqui não se perde nada.') : 'Pense com calma. Se errar, eu explico.');
    botoes(s);
    for (const b of $('#l-missao').querySelectorAll('[data-op]')) b.onclick = () => responde(+b.dataset.op, b);
  }
  function fala(humor, html) { $('#l-bicho').innerHTML = FUSIVEL.desenho(humor); $('#l-fala').innerHTML = html; }
  function botoes(s) {
    const d = s.dicas || [], b = $('#l-botoes'); if (feito) { b.innerHTML = `<button class="b-forte" id="l-segue">${k === passos.length - 1 ? 'Terminar a lição' : 'Continuar'}${ICONE.seta}</button>`; $('#l-segue').onclick = segue; return; }
    let h = innerWidth < 720 && s.tipo !== 'prever' && s.tipo !== 'escolha' ? `<button class="b-forte" id="l-vai">${s.tipo === 'codigo' ? 'Ir ao código' : s.tipo === 'guia' ? 'Ir ao Studio' : 'Começar'}${ICONE.seta}</button>` : ''; if (s.tipo === 'guia' && dicas < d.length) h += `<button class="b-leve" id="l-dica">${dicas ? 'Mais uma dica' : 'Quero uma dica'}</button>`; if (s.tipo === 'codigo' && (d.length || errou)) h += dicas < d.length ? `<button class="b-leve" id="l-dica">${dicas ? 'Mais uma dica' : 'Quero uma dica'}</button>` : `<button class="b-leve" id="l-resp">Mostrar uma solução</button>`;
    b.innerHTML = h; if ($('#l-vai')) $('#l-vai').onclick = () => vista(s.tipo === 'guia' ? 'palco' : 'ide'); if ($('#l-dica')) $('#l-dica').onclick = () => { fala('pensa', V(d[dicas], L())); dicas++; totalDicas++; botoes(s); SOM.toque(); vista('missao'); };
    if ($('#l-resp')) $('#l-resp').onclick = () => { ed.poe(V(s.resposta, L())); totalDicas += 2; fala('ok', 'Pus uma solução no editor. Leia linha por linha antes de rodar: consegue dizer o que cada uma faz?'); b.innerHTML = ''; vista('ide'); };
  }

  function meio(s, l) {
    const c = $('#l-codigo'); if (ed) clearTimeout(ed.cm.display.input.readDOMTimeout); c.innerHTML = ''; ed = null; c.className = 'l-codigo';
    if (s.tipo === 'codigo') {
      const guardado = GUARDA.rascunho(s.id), ini = V(s.codigo, l) || '', nomes = []; if (s.cena) (function anda(n) { if (n.Name === 'Cenario') return; nomes.push(n.Name); (n.children || []).forEach(anda); })(s.cena(l).children[0]);
      ed = EDITOR.novo(c, { codigo: guardado ?? ini, lingua: l, nomes: [...new Set(nomes)], aoRodar: () => roda(), aoMudar: v => { GUARDA.rascunho(s.id, v === ini ? null : v); $('#l-prob').textContent = ''; } });
      const pos = () => { const p = ed && ed.cm.getCursor(); if (p) $('#l-pos').textContent = `linha ${p.line + 1}, coluna ${p.ch + 1}`; }; ed.cm.on('cursorActivity', pos); pos();
      if (matchMedia('(pointer: fine)').matches) { ed.cm.focus(); const f = ini.indexOf('"'); if (!guardado && s.t && f > 0) ed.cm.setCursor(ed.cm.posFromIndex(ini.length)); }
    } else if (s.tipo === 'prever') c.append(EDITOR.pinta(V(s.codigo, l), l));
    else if (s.tipo === 'escolha') { if (s.erro) c.innerHTML = `<div class="so-erro"><p>Terminal</p><code>${esc(V(s.erro, l))}</code></div>`; else if (s.codigo) c.append(EDITOR.pinta(V(s.codigo, l), l)); else c.innerHTML = `<div class="so-bicho">${FUSIVEL.desenho('pensa')}</div>`; }
    else if (s.tipo === 'achar') achar(s, l, c);
    else if (s.tipo === 'montar') montar(s, l, c);
    else if (s.tipo === 'lacuna') lacuna(s, l, c);
    else if (s.tipo === 'misturar') misturar(s, l, c);
  }

  /* ---------- tipos de passo ---------- */
  function responde(i, b) {
    const s = P(); if (feito) return;
    if (i === s.certa) { b.classList.add('certa'); if (s.tipo === 'prever' && s.cena) { rodando = true; executa(s, V(s.codigo, L())); vistaPalco(); } completo(V(s.porque, L())); }
    else { errou++; totalDicas += .5; b.classList.add('errada'); b.disabled = true; SOM.ops(); fala('pensa', V(s.quase, L()) || (s.tipo === 'prever' ? 'Ainda não. Leia de novo, uma linha por vez, e imagine o que muda em cada uma.' : 'Ainda não. Leia a frase de cima outra vez e tente a próxima.')); }
  }
  function achar(s, l, c) {
    const f = EDITOR.pinta(V(s.codigo, l), l, true); f.classList.add('grande'); c.append(f);
    const serve = b => s.alvo instanceof RegExp ? s.alvo.test(b.dataset.t.trim()) : (b.dataset.e || '').split(' ').includes(s.alvo);
    const NOMES = { string: 'um texto, entre aspas', ordem: 'o nome de uma ordem', number: 'um número', comment: 'um comentário', nome: 'um nome', propriedade: 'uma propriedade', keyword: 'uma palavra da linguagem', atom: 'um valor pronto' };
    f.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || feito) return; if (serve(b)) { b.classList.add('certa'); completo(V(s.porque, l)); } else { b.classList.add('errada'); setTimeout(() => b.classList.remove('errada'), 700); SOM.ops(); const q = NOMES[(b.dataset.e || '').split(' ')[0]]; fala('pensa', q ? `Isso é ${q}. Procure outra cor.` : 'Isso é um sinal, serve para separar as partes. Procure outra cor.'); } });
  }
  function montar(s, l, c) {
    const linhas = V(s.linhas, l), ordem = (s.mistura || linhas.map((_, i) => i).reverse()).filter(i => i < linhas.length), usadas = [];
    c.innerHTML = '<div class="montar"><div class="m-alvo codigo cm-s-parque" aria-label="Seu programa"></div><p class="m-sub">Linhas soltas</p><div class="m-soltas"></div></div>'; const alvo = $('.m-alvo', c), sol = $('.m-soltas', c);
    const pinta1 = (i, n) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'peca'; const f = EDITOR.pinta(linhas[i], l); f.querySelectorAll('.lin>i').forEach((x, j) => { if (n) x.textContent = n; else x.remove(); }); b.append(f); return b; };
    const desenha = () => {
      alvo.innerHTML = ''; sol.innerHTML = ''; usadas.forEach((i, n) => { const b = pinta1(i, n + 1); b.title = 'Tirar daqui'; b.onclick = () => { if (feito) return; usadas.splice(n, 1); SOM.toque(); desenha(); }; alvo.append(b); });
      if (!usadas.length) alvo.innerHTML = '<p class="vazio">Toque numa linha para ela vir para cá</p>';
      ordem.filter(i => !usadas.includes(i)).forEach(i => { const b = pinta1(i); b.onclick = () => { usadas.push(i); SOM.toque(); desenha(); }; sol.append(b); });
      $('.m-sub', c).hidden = usadas.length === ordem.length; const pode = usadas.length === ordem.length; $('#l-rodar').hidden = !pode; if (pode) $('#l-rodar').focus();
    };
    c.__codigo = () => usadas.map(i => linhas[i]).join('\n'); desenha();
  }
  function lacuna(s, l, c) {
    const cod = V(s.codigo, l), pecas = V(s.pecas, l), certas = V(s.certas, l), postas = certas.map(() => null); let vez = 0;
    c.innerHTML = '<div class="lacuna"><div class="codigo cm-s-parque grande"></div><div class="m-soltas"></div></div>'; const cx = $('.codigo', c), sol = $('.m-soltas', c);
    const desenha = () => {
      cx.innerHTML = ''; cod.split('\n').forEach((ln, n) => { const d = document.createElement('div'); d.className = 'lin'; d.innerHTML = `<i>${n + 1}</i>`; const sp = document.createElement('span'); d.append(sp);
        ln.split(/⟦(\d)⟧/).forEach((t, i) => { if (i % 2 === 0) { if (!t) return; const p = EDITOR.pinta(t, l); sp.append(...p.querySelector('.lin span').childNodes); } else { const b = document.createElement('button'); b.type = 'button'; b.className = 'furo' + (postas[t] !== null ? ' cheio' : +t === vez ? ' vez' : ''); b.textContent = postas[t] !== null ? pecas[postas[t]] : ' '; b.setAttribute('aria-label', postas[t] !== null ? pecas[postas[t]] : 'espaço vazio'); b.onclick = () => { if (feito) return; postas[t] = null; vez = +t; desenha(); }; sp.append(b); } }); cx.append(d); });
      sol.innerHTML = ''; pecas.forEach((p, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'peca chip'; b.append(...EDITOR.pinta(p, l).querySelector('.lin span').childNodes); b.disabled = postas.includes(i); b.onclick = () => { const v = postas[vez] === null ? vez : postas.indexOf(null); if (v < 0) return; postas[v] = i; vez = Math.max(0, postas.indexOf(null)); SOM.toque(); desenha(); }; sol.append(b); });
      $('#l-rodar').hidden = postas.includes(null);
    };
    c.__codigo = () => cod.replace(/⟦(\d)⟧/g, (_, i) => pecas[postas[i]] ?? ''); desenha();
  }
  function misturar(s, l, c) {
    c.innerHTML = `<div class="misturar"><div class="amostras"><div><i id="mx-sua"></i><span>a sua</span></div><div><i style="background:rgb(${s.alvo})"></i><span>o alvo</span></div></div>${['Vermelho', 'Verde', 'Azul'].map((n, i) => `<label for="mx${i}"><span>${n}</span><input type="range" id="mx${i}" min="0" max="255" value="${[60, 60, 60][i]}" style="--c:${['#ff5f52', '#4fd08a', '#5aa9ff'][i]}"><output id="mo${i}">60</output></label>`).join('')}<div id="mx-cod"></div></div>`;
    const v = [60, 60, 60], up = () => { $('#mx-sua').style.background = `rgb(${v})`; $('#mx-cod').replaceChildren(EDITOR.pinta(`Color3.fromRGB(${v.join(', ')})`, l)); const d = v.reduce((a, x, i) => a + Math.abs(x - s.alvo[i]), 0); if (!feito && d < s.folga) completo(V(s.porque, l)); };
    v.forEach((_, i) => { $('#mx' + i).oninput = e => { v[i] = +e.target.value; $('#mo' + i).textContent = v[i]; up(); }; }); up();
  }

  /* ---------- rodar ---------- */
  const codigoAtual = () => ed ? ed.valor() : $('#l-codigo').__codigo ? $('#l-codigo').__codigo() : '';
  const vistaPalco = () => { if (innerWidth < 720) vista('palco'); };
  function roda() {
    const s = P(), cod = codigoAtual(); if (feito && s.tipo !== 'codigo') return; SOM.chave(); $('#l-term').innerHTML = ''; $('#l-prob').textContent = ''; if (ed) ed.limpaErro(); rodando = true; PALCO.__errou = false;
    if (!feito) for (const li of raiz.querySelectorAll('.metas li')) li.classList.remove('ok');
    if (!cod.trim()) { fala('pensa', 'O editor está vazio. Escreva a primeira ordem e rode.'); return; }
    executa(s, cod); vistaPalco();
    cobra = null; if (!feito) { const eu = s, vez = ++giro; cobra = () => setTimeout(() => { if (P() !== eu || feito || vez !== giro || PALCO.__errou) return; const faltam = raiz.querySelectorAll('.metas li:not(.ok)'); if (faltam.length && !s.anda) { errou++; fala('pensa', V(s.quase, L()) || 'Rodou sem erro, mas ainda falta: ' + faltam[0].textContent.toLowerCase().replace(/\.$/, '') + '.'); vista('missao'); } }, s.prazo || 4200); }
  }
  let giro = 0, cobra = null; // cobra: diz o que falta; o prazo só conta depois que a cena começou
  const executa = (s, cod) => { term('sis', 'rodando ' + $('#l-arq').textContent); PALCO.roda({ aceso: claridade(feito ? 1 : 0), acende: claridade(1), projeto: projeto(s, cod), passo: s.metas || s.reage ? s.id : null, codigo: cod, lingua: L(), focar: !!s.anda, nome: GUARDA.d.nome || 'Você', avatar: APP.avatar() }); };
  function term(tipo, texto) { const t = $('#l-term'); if (!t) return; const d = document.createElement('div'); d.className = tipo; d.textContent = texto; t.append(d); while (t.childElementCount > 200) t.firstChild.remove(); t.scrollTop = 1e6; return d; }
  function aoLog(d) {
    if (d.nivel !== 'error') return void term(d.nivel === 'warn' ? 'alerta' : 'log', d.texto);
    if (PALCO.__errou) return; PALCO.__errou = true; const e = TRADUZ(d.texto, d.linha), x = term('erro', ''); x.innerHTML = `<b>${e.linha ? 'Linha ' + e.linha + ': ' : ''}${e.titulo}</b><small></small>`; x.lastChild.textContent = d.texto;
    if (ed && e.linha) ed.erro(e.linha, e.titulo); $('#l-prob').textContent = '1 problema'; if (feito) return; errou++; SOM.ops(); botoes(P()); fala('erro', `<b>${e.linha ? 'Linha ' + e.linha + '. ' : ''}${e.titulo}.</b> ${e.dica}`); setTimeout(() => { if (innerWidth < 720 && !feito) vista('missao'); }, 500);
  }
  function acende(i) { const li = $('#meta' + i); if (li && !li.classList.contains('ok')) { li.classList.add('ok'); SOM.lampada(); } }
  const ELOGIO = ['Acendeu!', 'Isso aí.', 'Ficou bom.', 'Luz ligada.', 'Mandou bem.', 'Certinho.'];
  function completo(porque) {
    if (feito) return; feito = true; const s = P(); $('#licao').classList.add('pronto'); luzes(); if (!(s.metas || []).length) SOM.lampada();
    fala('feliz', `<b>${ELOGIO[(k * 7 + m.nome.length) % ELOGIO.length]}</b> ${porque || V(s.fim, L()) || ''}`); botoes(s); GUARDA.rascunho(s.id, null);
    if (innerWidth < 720) setTimeout(() => vista('missao'), s.cena ? 1500 : 0); else if (!s.anda) setTimeout(() => { const b = $('#l-segue'); if (b && !document.activeElement.closest('.CodeMirror')) b.focus(); }, 50);
  }
  function segue() {
    if (k < passos.length - 1) { k++; mostra(); return; }
    PALCO.fecha(); ESTUDIO.fecha(); const nova = !revisao && !GUARDA.fez(m.id); if (revisao) GUARDA.revisou(m.id, errou < 2); else GUARDA.feita(m.id, Math.round(totalDicas)); SOM.fim(); aoFim && aoFim({ missao: m, nova, dicas: totalDicas, errou, revisao });
  }
  function recomeca() { const s = P(); if (!ed) return; const antes = ed.valor(), ini = V(s.codigo, L()) || ''; if (antes === ini) return; ed.poe(ini); APP.aviso('Voltei ao código do começo.', 'Desfazer', () => ed && ed.poe(antes)); }

  /* ---------- enfeites úteis ---------- */
  const TEC = { lua: ['"', '(', ')', '=', '.', ',', ':', '-', '..', '{', '}', '[', ']', '#', '~', '<', '>'], js: ['"', '(', ')', '=', '.', ',', ';', '{', '}', '-', '+', '=>', '[', ']', '!', '<', '>', '`'], py: ['"', '(', ')', '=', '.', ',', ':', '-', '+', '_', '[', ']', '{', '}', '#', '<', '>'] };
  function teclas(l) { const t = $('#l-teclas'); t.innerHTML = `<button data-a="tab" aria-label="Recuo">⇥</button><button data-a="esq" aria-label="Cursor para a esquerda">←</button><button data-a="dir" aria-label="Cursor para a direita">→</button>` + TEC[l].map(x => `<button data-i="${esc(x)}">${esc(x)}</button>`).join(''); t.onpointerdown = e => { const b = e.target.closest('button'); if (!b || !ed) return; e.preventDefault(); const a = b.dataset.a; if (a === 'tab') ed.cm.replaceSelection('    ', 'end'); else if (a) ed.cm.execCommand(a === 'esq' ? 'goCharLeft' : 'goCharRight'); else ed.insere(b.dataset.i); ed.cm.focus(); }; }
  function arvore(s) {
    const a = $('#l-arvore'); a.innerHTML = ''; a.hidden = !s.cena || s.tipo !== 'codigo' && s.tipo !== 'prever'; if (a.hidden) return; const cena = s.cena(L()), F = FATOS.classes;
    const linha = (n, nv, cam) => { const tem = (n.children || []).length, fechado = n.Name === 'Cenario' || nv > 1; const d = document.createElement(tem ? 'details' : 'div'); if (tem) d.open = !fechado; const c = document.createElement(tem ? 'summary' : 'div'); c.className = 'no'; c.style.paddingLeft = 8 + nv * 12 + 'px'; c.innerHTML = `<i>${ICO(n.ClassName)}</i>`; const b = document.createElement('button'); b.type = 'button'; b.textContent = n.Name; b.title = `${n.ClassName}: ${F[n.ClassName] ? F[n.ClassName].desc : ''}`; b.onclick = e => { e.preventDefault(); if (ed) { ed.cm.replaceSelection(cam, 'end'); ed.cm.focus(); } }; c.append(b); d.append(c); for (const f of n.children || []) d.append(linha(f, nv + 1, cam + '.' + f.Name)); return d; };
    a.innerHTML = '<p>Cena</p>'; a.append(linha(cena.children.find(x => x.ClassName === 'Workspace'), 0, 'workspace')); if (s.mostra) for (const n of s.mostra) { const x = cena.children.find(y => y.ClassName === n); if (x) a.append(linha(x, 0, 'game.' + n)); }
  }
  addEventListener('keydown', e => { if (!$('#licao')) return; if (e.key === 'F5' || (e.key === 'Enter' && (e.ctrlKey || e.metaKey))) { e.preventDefault(); if (!$('#l-rodar').hidden) roda(); } });
  return { abre, sai, vista, projeto, get passo() { return P(); }, roda: () => roda(), get ed() { return ed; }, _segue: segue, get feito() { return feito; } };
})();
