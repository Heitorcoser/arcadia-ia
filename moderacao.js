/* =========================================================================
   ARCÁDIA IA · segurança da comunidade (no site)
   - 🚩 Denunciar: botão no jogo online aberto (barra de cima do jogo)
   - 🛡️ Moderação: painel só para o criador. Mostra só nomes e contagens,
     nunca capa ou imagem de jogo denunciado.
   ========================================================================= */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const C = () => window.ArcadiaConta;
  const MOTIVOS = [['sexual', 'Nudez ou conteúdo sexual'], ['violencia', 'Gore ou violência pesada'], ['odio', 'Ódio ou preconceito'], ['menor', 'Abuso ou exploração de criança'], ['golpe', 'Golpe ou vírus'], ['outro', 'Outro motivo']];
  const NOME_MOTIVO = Object.fromEntries(MOTIVOS.map(m => [m[0], m[1]]));

  const css = document.createElement('style');
  css.textContent = `
.md-fundo{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:16px}
.md-caixa{background:var(--surface,#13131b);color:var(--text,#ececf3);border:1px solid var(--line2,#33334a);border-radius:var(--radius,14px);width:min(520px,100%);max-height:88vh;overflow:auto;padding:20px;font:14px/1.5 system-ui,sans-serif}
.md-caixa h3{margin:0 0 10px;font-size:18px}.md-caixa small{color:var(--muted,#9696ab)}
.md-op{display:flex;gap:8px;align-items:center;padding:8px 10px;border:1px solid var(--line,#262634);border-radius:10px;margin:6px 0;cursor:pointer}
.md-op:has(input:checked){border-color:var(--accent,#8b5cf6);background:rgba(139,92,246,.12)}
.md-caixa textarea{width:100%;box-sizing:border-box;min-height:64px;margin-top:8px;background:var(--surface2,#1a1a25);color:inherit;border:1px solid var(--line,#262634);border-radius:10px;padding:8px;font:inherit}
.md-acoes{display:flex;gap:8px;justify-content:flex-end;margin-top:14px;flex-wrap:wrap}
.md-btn{background:var(--surface2,#1a1a25);color:inherit;border:1px solid var(--line2,#33334a);border-radius:10px;padding:8px 14px;font:inherit;cursor:pointer}
.md-btn.pri{background:var(--accent,#8b5cf6);border-color:transparent;color:#fff}.md-btn.perigo{color:#fca5a5}
.md-aviso{background:rgba(251,191,36,.1);border:1px solid rgba(251,191,36,.4);border-radius:10px;padding:10px;margin-top:10px}
.md-item{border:1px solid var(--line,#262634);border-radius:12px;padding:10px 12px;margin:8px 0}
.md-item b{display:block}.md-item .md-acoes{justify-content:flex-start;margin-top:8px}
#md-painel-btn{position:fixed;left:14px;bottom:14px;z-index:900}`;
  document.head.appendChild(css);

  function janela(html) {
    const f = document.createElement('div'); f.className = 'md-fundo'; f.innerHTML = `<div class="md-caixa">${html}</div>`;
    f.addEventListener('click', e => { if (e.target === f) f.remove(); });
    document.body.appendChild(f); return f;
  }

  /* ---- denunciar ---- */
  const idDoFrame = () => { const f = $('#frame'); const m = f && /[?&]nuvem=([^&]+)/.exec(f.getAttribute('src') || ''); return m ? decodeURIComponent(m[1]) : ''; };
  function abrirDenuncia() {
    const id = idDoFrame(); if (!id) return;
    if (!C() || !C().logado()) { C() && C().abrir('entrar'); return; }
    const f = janela(`<h3>🚩 Denunciar este jogo</h3><small>Ninguém fica sabendo quem denunciou. Com várias denúncias o jogo sai do ar sozinho.</small>
      ${MOTIVOS.map(([v, t]) => `<label class="md-op"><input type="radio" name="md-motivo" value="${v}">${t}</label>`).join('')}
      <div class="md-aviso" id="md-menor" hidden><b>Não abra o jogo de novo.</b> O jogo sai do ar na hora. Se envolver criança, denuncie também na <a href="https://new.safernet.org.br/denuncie" target="_blank" rel="noopener">SaferNet</a>.</div>
      <textarea id="md-texto" maxlength="300" placeholder="Conte o que viu (opcional, sem links)"></textarea>
      <div class="md-acoes"><button class="md-btn" data-x>Cancelar</button><button class="md-btn pri" id="md-enviar" disabled>Enviar denúncia</button></div><div id="md-res"></div>`);
    f.querySelector('[data-x]').onclick = () => f.remove();
    f.querySelectorAll('[name=md-motivo]').forEach(r => r.onchange = () => { f.querySelector('#md-enviar').disabled = false; f.querySelector('#md-menor').hidden = r.value !== 'menor'; });
    f.querySelector('#md-enviar').onclick = async ev => {
      const b = ev.target, motivo = (f.querySelector('[name=md-motivo]:checked') || {}).value; b.disabled = true;
      try {
        const r = await C().api('denunciar', { id, motivo, texto: f.querySelector('#md-texto').value });
        f.querySelector('.md-caixa').innerHTML = `<h3>${r.jaDenunciou ? 'Você já denunciou este jogo' : 'Denúncia enviada. Obrigado!'}</h3><p>${r.oculto ? 'O jogo saiu do ar.' : 'A gente vai olhar.'}</p><div class="md-acoes"><button class="md-btn pri" data-x>Fechar</button></div>`;
        f.querySelector('[data-x]').onclick = () => f.remove();
        if (r.oculto) { const s = $('#sair'); if (s) s.click(); }
      } catch (e) { f.querySelector('#md-res').innerHTML = `<p style="color:#fca5a5">${esc(e.message)}</p>`; b.disabled = false; }
    };
  }
  function montarDenuncia() {
    const barra = $('#player .player-bar .sp') || $('#player .player-bar'); if (!barra || $('#md-denunciar')) return;
    const b = document.createElement('button'); b.className = 'btn small'; b.id = 'md-denunciar'; b.textContent = '🚩 Denunciar'; b.title = 'Denunciar este jogo'; b.hidden = true; b.style.marginRight = '6px';
    b.onclick = abrirDenuncia; barra.insertBefore(b, barra.firstChild);
    const frame = $('#frame'), ver = () => { b.hidden = !idDoFrame(); };
    if (frame) new MutationObserver(ver).observe(frame, { attributes: true, attributeFilter: ['src'] });
    ver();
  }

  /* ---- painel do criador ---- */
  const tempo = ms => { const m = Math.round((Date.now() - ms) / 60000); return !ms ? 'nunca' : m < 60 ? `há ${m} min` : m < 2880 ? `há ${Math.round(m / 60)} h` : `há ${Math.round(m / 1440)} dias`; };
  async function abrirPainel() {
    const f = janela('<h3>🛡️ Moderação</h3><p>Carregando…</p>'), caixa = f.querySelector('.md-caixa');
    const carregar = async () => {
      try {
        const r = await C().api('filaModeracao');
        const v = r.verificador, parado = v.ligado && Date.now() - v.vistoEm > 2 * 3600000;
        caixa.innerHTML = `<h3>🛡️ Moderação</h3><small>Só nomes, sem imagens. Liberar = volta ao ar. Apagar = some de vez.</small>
          <div class="md-aviso" ${v.ligado && !parado ? 'style="border-color:rgba(34,211,238,.4);background:rgba(34,211,238,.08)"' : ''}>Verificador automático: ${!v.ligado ? 'desligado (falta a chave VERIFICADOR_CHAVE)' : (parado ? '⚠ parado, último giro ' : 'ligado, último giro ') + tempo(v.vistoEm)}${v.ligado ? (v.naHora ? (String(v.chamada).startsWith('erro') ? ' · ⚠ chamada na hora falhou (' + v.chamada + '): confira o GITHUB_TOKEN' : ' · chamado na hora ao publicar') : ' · só no agendamento (falta GITHUB_TOKEN)') : ''}</div>
          ${r.fila.length ? r.fila.map(x => `<div class="md-item"><b>${esc(x.nome)}</b><small>${esc(x.tipo)} de ${esc(x.autor)} · ${esc(x.estadoTexto)}${x.denuncias ? ` · ${x.denuncias} denúncia(s): ${Object.entries(x.motivos).map(([m, n]) => esc(NOME_MOTIVO[m] || m) + ' ' + n).join(', ')}` : ''}</small>
            ${x.motivos.menor ? '<div class="md-aviso">Denúncia de abuso infantil: não abra. Se suspeitar, denuncie na <a href="https://new.safernet.org.br/denuncie" target="_blank" rel="noopener">SaferNet</a> e apague.</div>' : ''}
            <div class="md-acoes">${x.estado !== 'publico' ? `<button class="md-btn" data-op="restaurar" data-id="${esc(x.id)}">Liberar</button>` : `<button class="md-btn" data-op="ocultar" data-id="${esc(x.id)}">Esconder</button>`}<button class="md-btn perigo" data-op="remover" data-id="${esc(x.id)}">Apagar</button></div></div>`).join('') : '<p>Nada para olhar agora. 🎉</p>'}
          <div class="md-acoes">${window.ArcadiaChat && r.chatAbertas != null ? `<button class="md-btn ${r.chatAbertas ? 'pri' : ''}" data-chat>💬 Chat (${r.chatAbertas})</button>` : ''}<button class="md-btn" data-x>Fechar</button></div>`;
        const bc = caixa.querySelector('[data-chat]'); if (bc) bc.onclick = () => { f.remove(); window.ArcadiaChat.moderar(); };
        caixa.querySelector('[data-x]').onclick = () => f.remove();
        caixa.querySelectorAll('[data-op]').forEach(b => b.onclick = async () => {
          if (b.dataset.op === 'remover' && !confirm('Apagar de vez? Não dá para desfazer.')) return;
          b.disabled = true;
          try { await C().api('moderar', { id: b.dataset.id, opcao: b.dataset.op }); carregar(); } catch (e) { alert(e.message); b.disabled = false; }
        });
      } catch (e) { caixa.innerHTML = `<h3>🛡️ Moderação</h3><p style="color:#fca5a5">${esc(e.message)}</p>`; }
    };
    carregar();
  }
  // o criador pode esconder o botão flutuante (no perfil): ele atrapalha os botões dos jogos
  const CH_OCULTO = 'arcadia.moderacao.oculta';
  const oculto = () => { try { return localStorage.getItem(CH_OCULTO) === '1'; } catch (e) { return false; } };
  const ehCriador = () => !!(C() && C().logado() && (C().usuario() || {}).selo === 'criador');
  window.ArcadiaModeracao = {
    criador: ehCriador, oculto, abrir: () => abrirPainel(),
    ocultar(v) { try { if (v) localStorage.setItem(CH_OCULTO, '1'); else localStorage.removeItem(CH_OCULTO); } catch (e) {} montarPainel(); }
  };
  function montarPainel() {
    let b = $('#md-painel-btn');
    if (!ehCriador() || oculto()) { if (b) b.remove(); return; }
    if (b) return;
    b = document.createElement('button'); b.id = 'md-painel-btn'; b.className = 'md-btn'; b.textContent = '🛡️ Moderação'; b.onclick = abrirPainel;
    document.body.appendChild(b);
  }

  function iniciar() {
    if (!C()) return setTimeout(iniciar, 300); // conta.js ainda carregando
    montarDenuncia(); montarPainel();
    addEventListener('arcadia-conta', montarPainel);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
