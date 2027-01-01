(function () {
  const params = new URLSearchParams('embed=1');
  const embutido = params.has('embed');
  const $ = s => document.querySelector(s);
  const avisarPai = msg => { try { parent.postMessage(Object.assign({ fonte: 'as-jogo' }, msg), '*'); } catch (e) {} };
  const log = (nivel, texto) => { avisarPai({ tipo: 'log', nivel, texto }); (nivel === 'error' ? console.error : nivel === 'warn' ? console.warn : console.log)(texto); if (nivel === 'error' && !embutido) mostrarErro(texto); };
  function mostrarErro(t) { const e = $('#erro'); e.style.display = 'block'; e.textContent = (e.textContent ? e.textContent + '\n' : '') + t; }
  window.addEventListener('error', e => log('error', e.message || 'Erro'));
  let instancia = null;

  async function rodar(projeto, opcoes = {}) {
    try {
      if (projeto.tipo === 'arquivos') {
        $('#msg').textContent = 'Montando projeto…';
        const html = await ASN.construirHTML(projeto, t => { $('#msg').textContent = t; }, { arcadia: opcoes.arcadia || {} });
        avisarPai({ tipo: 'pronto' });
        document.open(); document.write(html); document.close();
        return;
      }
      instancia = await ASM.iniciar($('#jogo'), projeto, Object.assign({ log }, opcoes));
      window.__jogo = instancia;
      $('#carregando').style.display = 'none';
      const d = document.createElement('div'); d.className = 'dica'; d.textContent = matchMedia('(pointer: coarse)').matches ? 'Joystick à esquerda · arraste à direita para olhar · pinça aproxima · toque clica · botão pula' : 'WASD andar · Espaço pular · botão direito arrasta a câmera · roda do mouse aproxima';
      document.body.appendChild(d); setTimeout(() => d.style.opacity = 0, 6000);
      avisarPai({ tipo: 'pronto' });
    } catch (e) { log('error', 'Falha ao iniciar: ' + (e.message || e)); $('#msg').textContent = 'Não foi possível iniciar o jogo.'; }
  }

  window.addEventListener('message', e => {
    const d = e.data; if (!d || typeof d !== 'object') return;
    if (d.tipo === 'carregar' && d.projeto) rodar(d.projeto, d.opcoes || {});
    if (d.tipo === 'captura' && instancia) avisarPai({ tipo: 'captura', imagem: instancia.captura() });
    if (d.tipo === 'executar' && instancia) { try { instancia.executar(d.codigo, d.linguagem); } catch (er) { log('error', 'Comando: ' + (er.message || er)); } }
    if (d.tipo === 'estado' && instancia) avisarPai({ tipo: 'estado', estado: instancia.estado });
    if (d.tipo === 'arvore' && instancia && instancia.arvoreAoVivo) avisarPai({ tipo: 'arvore', arvore: instancia.arvoreAoVivo() });
    if (d.tipo === 'props' && instancia && instancia.propsAoVivo) avisarPai({ tipo: 'props', dados: instancia.propsAoVivo(d.id) });
    if (d.tipo === 'definir' && instancia && instancia.definirAoVivo) { try { instancia.definirAoVivo(d.id, d.k, d.v); } catch (er) { log('error', 'Ao vivo: ' + (er.message || er)); } }
  });

  if (embutido) {
    // avisa a página de fora que tem alguém jogando de verdade (conta o tempo para o Arcatix do criador)
    let ultimoAviso = 0; const mexeu = () => { const t = Date.now(); if (t - ultimoAviso > 15000) { ultimoAviso = t; avisarPai({ tipo: 'atividade' }); } };
    ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach(n => addEventListener(n, mexeu, true));
    avisarPai({ tipo: 'aguardando' }); return;
  }

  // página aberta diretamente: carrega por link (#p=…) ou arquivo (?arquivo=…) dentro de uma moldura isolada
  (async () => {
    let projeto = null;
    try {
      const h = location.hash.match(/#p=([^&]+)/);
      if (h) projeto = await ASN.descompactar(h[1]);
      else if (params.get('arquivo')) { const r = await fetch(params.get('arquivo')); if (!r.ok) throw new Error('HTTP ' + r.status); projeto = await r.json(); }
      else if (params.get('local')) { const reg = await ASN.lerDb('publicados', params.get('local')); projeto = reg && reg.projeto; }
      else if (params.get('nuvem')) { // publicado para todo mundo por alguém com conta
        const j = await window.ArcadiaConta.api('baixarConteudo', { id: params.get('nuvem'), contar: true });
        projeto = JSON.parse(j.dados); projeto.autor = j.conteudo.autor + ' ✓';
      }
    } catch (e) { $('#msg').textContent = params.get('nuvem') ? 'Não deu para abrir: ' + e.message : 'Link de jogo inválido ou corrompido.'; $('.roda').style.display = 'none'; return; }
    if (!projeto) { $('#msg').innerHTML = 'Nenhum jogo para abrir.<br><a style="color:#93c5fd" href="index.html">Abrir o Arcádia Studio</a>'; $('.roda').style.display = 'none'; return; }
    document.title = (projeto.nome || 'Jogo') + ' · Arcádia';
    $('#titulo').textContent = projeto.nome || 'Jogo'; $('#autor').textContent = projeto.autor ? 'por ' + projeto.autor : '';
    $('#carregando').style.display = 'none';
    const f = $('#moldura'); f.style.display = 'block';
    // dentro da plataforma (que já tem a própria barra) o jogo ocupa a tela toda
    let naPlataforma = false; try { naPlataforma = window.top !== window; } catch (e) { naPlataforma = true; }
    if (naPlataforma) { f.style.top = '0'; f.style.height = '100%'; } else $('#barra').style.display = 'flex';
    const C = window.ArcadiaConta, arcadia = C && C.infoJogo ? C.infoJogo() : {};
    window.addEventListener('message', e => { if (e.source === f.contentWindow && e.data && e.data.tipo === 'aguardando') f.contentWindow.postMessage({ tipo: 'carregar', projeto, opcoes: { sala: 'jogo-' + (projeto.id || projeto.nome || 'sem-nome') + '-' + (projeto.atualizado || 0), avatar: ASN.avatar.lerSalvo(), nomeJogador: ((C && C.usuario()) || {}).nome || 'Jogador', arcadia } }, '*'); });
    // Arcatix: a cada 5 minutos jogando de verdade (aba aberta e alguém mexendo), avisa o servidor.
    // 1 jogador jogando 1 hora = 1 Arcatix para quem criou o jogo (o servidor confere e limita).
    if (params.get('nuvem') && C && C.logado()) {
      let ultimaAtividade = Date.now(), ativos = 0;
      window.addEventListener('message', e => { if (e.source === f.contentWindow && e.data && e.data.tipo === 'atividade') ultimaAtividade = Date.now(); });
      ['pointerdown', 'keydown', 'touchstart'].forEach(n => addEventListener(n, () => { ultimaAtividade = Date.now(); }, true));
      const avisar = () => C.api('tempoJogo', { id: params.get('nuvem') }).catch(() => {});
      avisar();
      setInterval(() => { if (document.hidden || Date.now() - ultimaAtividade > 120000) return; ativos += 30; if (ativos >= 300) { ativos = 0; avisar(); } }, 30000);
    }
    // chat da Arcádia: a página de fora (ou esta, quando aberta sozinha) conversa; aqui só repassa para dentro do jogo e de volta
    const daqui = d => d && d.fonte === 'arcadia-chat';
    window.addEventListener('message', e => {
      if (!daqui(e.data)) return;
      if (e.source === f.contentWindow && (e.data.tipo === 'abrir' || e.data.tipo === 'pronto')) window.parent.postMessage({ fonte: 'arcadia-chat', tipo: e.data.tipo }, location.origin);
      else if (e.origin === location.origin && (e.source === window.parent || e.source === window)) f.contentWindow.postMessage(e.data, '*');
    });
    if (!naPlataforma && params.get('nuvem')) {
      const s = document.createElement('script'); s.src = '../chat.js?v=' + window.VERSAO_STUDIO;
      s.onload = () => { const liga = () => window.ArcadiaChat ? window.ArcadiaChat.sala('c:' + params.get('nuvem'), projeto.nome || 'Jogo', { contentWindow: window, focus: () => f.focus() }) : setTimeout(liga, 200); liga(); };
      document.head.appendChild(s);
    }
    f.src = 'jogar.html?embed=1';
  })();
})();
