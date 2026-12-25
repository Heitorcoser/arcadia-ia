/* =========================================================================
   ARCÁDIA IA · aceite dos Termos de uso e da Política de privacidade
   - Na primeira visita (e a cada versão nova dos termos) mostra uma tela que
     só fecha depois do aceite.
   - O aceite fica guardado no aparelho e, se a pessoa tiver conta, também na
     conta (servidor de contas, ação "aceitarTermos").
   - Para pedir o aceite de novo depois de mudar os textos: troque VERSAO.
   - Conta sem data de nascimento (contas de antes dessa regra): pede a data uma vez,
     sem botão de fechar. Depois de salva, não muda mais.
     Se a sessão da conta terminar com essa tela aberta, ela dá lugar à tela de entrar
     (a data digitada volta depois do login).
   ========================================================================= */
(function () {
  'use strict';
  const VERSAO = '2026-12-20b';
  const CHAVE = 'arcadia.termos', CHAVE_CONTAS = 'arcadia.termosContas';
  const base = (document.currentScript && document.currentScript.src) || location.href;
  const link = p => new URL(p, base).href;
  const ler = (k, padrao) => { try { return JSON.parse(localStorage.getItem(k)) || padrao; } catch (e) { return padrao; } };
  const gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const aceitou = () => (ler(CHAVE, {}) || {}).versao === VERSAO;
  const ehPaginaLegal = /\/(termos|privacidade)\.html$/.test(location.pathname);
  const dentroDeOutraPagina = (() => { try { return window.top !== window.self; } catch (e) { return true; } })();

  /* ---------- guarda o aceite na conta (quando estiver logado) ---------- */
  let enviando = false;
  function sincronizar() {
    pedirIdade();
    if (!aceitou() || enviando) return;
    const C = window.ArcadiaConta;
    if (!C || !C.logado || !C.logado() || !C.usuario || !C.api) return;
    const u = C.usuario(); if (!u || !u.id) return;
    const contas = ler(CHAVE_CONTAS, {});
    if (contas[u.id] === VERSAO) return;
    const local = ler(CHAVE, {});
    enviando = true;
    C.api('aceitarTermos', { versao: VERSAO, aceitoEm: local.em || Date.now(), idadeOk: !!local.idadeOk, dispositivo: C.dispositivo ? C.dispositivo() : {} })
      .then(() => { const m = ler(CHAVE_CONTAS, {}); m[u.id] = VERSAO; gravar(CHAVE_CONTAS, m); })
      .catch(() => {}) // servidor antigo ou sem internet: tenta de novo na próxima visita
      .finally(() => { enviando = false; });
  }
  /* ---------- data de nascimento (uma vez só) ---------- */
  const hojeBR = () => new Date(Date.now() - 3 * 3600000).toISOString().slice(0, 10);
  function idadeDe(n) { if (!/^\d{4}-\d{2}-\d{2}$/.test(n || '') || n > hojeBR() || n < '1900-01-01') return null; const h = hojeBR(); let a = +h.slice(0, 4) - +n.slice(0, 4); if (h.slice(5) < n.slice(5)) a--; return a; }
  let dataDigitada = null; // { id, valor }: guardada só na memória, para não digitar de novo depois do login
  function pedirIdade() {
    if (dentroDeOutraPagina || ehPaginaLegal || !aceitou() || document.getElementById('arc-idade') || document.getElementById('ct-nome-novo') || !document.body) return; // uma tela por vez: a de nome novo vem antes, senão esta rouba o teclado dela
    const C = window.ArcadiaConta; if (!C || !C.logado || !C.logado() || !C.usuario || !C.api) return;
    const u = C.usuario(); if (!u || u.temNascimento !== false) return; // servidor antigo não manda o campo: não pede nada
    estilo();
    const fundo = document.createElement('div');
    fundo.id = 'arc-idade'; fundo.className = 'arc-modal';
    fundo.setAttribute('role', 'dialog'); fundo.setAttribute('aria-modal', 'true'); fundo.setAttribute('aria-labelledby', 'ai-tit');
    fundo.innerHTML = `<div class="at-caixa">
  <h2 id="ai-tit">Sua data de nascimento 🎂</h2>
  <p>A Arcádia agora pede a data de nascimento de todas as contas, para aplicar as regras de idade dos <a href="${link('termos.html')}#t3" target="_blank" rel="noopener">Termos de uso</a>. Ela não aparece no seu perfil.</p>
  <p><b style="color:#fbbf24">Atenção:</b> depois de salvar, não dá para mudar. Confira antes.</p>
  <input type="date" id="ai-data" min="1900-01-01" max="${hojeBR()}" autocomplete="bday" class="at-data">
  <label id="ai-resp-box" style="display:none"><input type="checkbox" id="ai-resp"> <span><b>Sou o pai, mãe ou responsável</b> e estou junto. Autorizo esta conta e aceito os termos pela criança (menor de 12 anos).</span></label>
  <p id="ai-conf" style="display:none"></p>
  <p id="ai-erro" style="display:none;color:#f87171"></p>
  <button id="ai-ok" disabled>Salvar data</button>
</div>`;
    document.body.appendChild(fundo);
    const data = fundo.querySelector('#ai-data'), resp = fundo.querySelector('#ai-resp'), box = fundo.querySelector('#ai-resp-box'),
      ok = fundo.querySelector('#ai-ok'), conf = fundo.querySelector('#ai-conf'), errEl = fundo.querySelector('#ai-erro');
    let confirmando = false, saindo = false;
    const fecharIdade = () => { saindo = true; clearInterval(vigia); fundo.remove(); liberarRolagem(); };
    // a tela só faz sentido para esta conta, logada e sem data: se isso mudar, ela sai da frente
    const conferirConta = () => {
      if (saindo) return true;
      const a = C.logado() ? C.usuario() : null;
      if (a && a.id === u.id && a.temNascimento === false) return false;
      if (!a && data.value) dataDigitada = { id: u.id, valor: data.value };
      fecharIdade();
      if (!a && C.abrir) C.abrir('entrar', { email: u.email, aviso: 'Sua sessão terminou. Entre de novo para continuar.' });
      else if (a) pedirIdade(); // trocou de conta: confere a nova
      return true;
    };
    const vigia = setInterval(conferirConta, 1000);
    const atualizar = () => {
      const i = idadeDe(data.value); confirmando = false; ok.textContent = 'Salvar data'; conf.style.display = 'none'; errEl.style.display = 'none';
      box.style.display = i !== null && i < 12 ? '' : 'none';
      ok.disabled = i === null || (i < 12 && !resp.checked);
    };
    data.oninput = atualizar; data.onchange = atualizar; resp.onchange = atualizar;
    ok.onclick = async () => {
      const i = idadeDe(data.value); if (i === null || ok.disabled) return;
      if (!confirmando) { // segundo toque confirma: a data não muda depois
        confirmando = true; const [a, m, d] = data.value.split('-');
        conf.textContent = `Você nasceu em ${d}/${m}/${a} e tem ${i} ${i === 1 ? 'ano' : 'anos'}. Está certo? Toque de novo para confirmar.`;
        conf.style.display = ''; ok.textContent = 'Confirmar e salvar'; return;
      }
      ok.disabled = true; ok.textContent = 'Salvando…';
      try {
        const j = await C.api('definirNascimento', { nascimento: data.value, responsavelOk: i < 12 && resp.checked });
        if (j && j.usuario && C.atualizarUsuario) C.atualizarUsuario(j.usuario);
        dataDigitada = null; fecharIdade();
      } catch (e) {
        if (conferirConta()) return; // a sessão terminou: já foi para a tela de entrar
        // a data pode ter sido salva antes (outro aparelho, ou a resposta se perdeu): pergunta ao servidor
        try { const j = await C.api('eu'); if (j && j.usuario && C.logado() && C.usuario().id === j.usuario.id && C.atualizarUsuario) C.atualizarUsuario(j.usuario); } catch (er) {}
        if (conferirConta()) return;
        errEl.textContent = e.message || 'Não deu para salvar. Tente de novo.'; errEl.style.display = '';
        ok.disabled = false; ok.textContent = 'Confirmar e salvar';
      }
    };
    fundo.addEventListener('keydown', ev => ev.stopPropagation());
    if (dataDigitada && dataDigitada.id === u.id) { data.value = dataDigitada.valor; atualizar(); }
    travarRolagem();
    setTimeout(() => data.focus(), 50);
  }

  // o conta.js carrega depois deste arquivo: confere algumas vezes no começo
  let tentativas = 0;
  const timer = setInterval(() => { sincronizar(); if (++tentativas > 20) clearInterval(timer); }, 3000);

  window.ArcadiaTermos = { versao: VERSAO, aceitou, sincronizar, termos: link('termos.html'), privacidade: link('privacidade.html') };

  let overflowAntes = null;
  function travarRolagem() { if (overflowAntes === null) overflowAntes = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden'; }
  function liberarRolagem() { if (document.querySelector('.arc-modal')) return; document.documentElement.style.overflow = overflowAntes || ''; overflowAntes = null; }
  function estilo() {
    if (document.getElementById('arc-termos-css')) return;
    const css = document.createElement('style'); css.id = 'arc-termos-css';
    css.textContent = `
.arc-modal{position:fixed;inset:0;z-index:2147483000;background:rgba(5,5,10,.82);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;padding:16px;font-family:Inter,system-ui,sans-serif;color:#ececf3}
.arc-modal .at-caixa{width:100%;max-width:520px;max-height:calc(100vh - 32px);overflow:auto;background:#13131b;border:1px solid #33334a;border-radius:18px;padding:22px 22px 18px;box-shadow:0 20px 60px rgba(0,0,0,.6)}
.arc-modal h2{margin:0 0 6px;font-family:'Space Grotesk',Inter,sans-serif;font-size:22px}
.arc-modal p{margin:0 0 12px;color:#b9b9cc;font-size:14.5px;line-height:1.55}
.arc-modal ul{margin:0 0 14px;padding-left:20px}
.arc-modal li{color:#d6d6e2;font-size:14px;line-height:1.5;margin:4px 0}
.arc-modal a{color:#22d3ee}
.arc-modal .at-links{display:flex;gap:10px;flex-wrap:wrap;margin:0 0 14px}
.arc-modal .at-links a{flex:1 1 180px;text-align:center;text-decoration:none;border:1px solid #33334a;border-radius:10px;padding:9px 10px;font-size:14px;font-weight:600;color:#ececf3;background:#1a1a25}
.arc-modal .at-links a:hover{border-color:#8b5cf6}
.arc-modal label{display:flex;gap:10px;align-items:flex-start;margin:0 0 10px;font-size:14px;line-height:1.45;color:#ececf3;cursor:pointer}
.arc-modal input[type=checkbox]{width:20px;height:20px;flex:0 0 20px;margin:1px 0 0;accent-color:#8b5cf6}
.arc-modal button{width:100%;margin-top:6px;height:46px;border:0;border-radius:12px;font:inherit;font-weight:700;font-size:15px;color:#fff;background:linear-gradient(135deg,#8b5cf6,#22d3ee);cursor:pointer}
.arc-modal button:disabled{opacity:.4;cursor:not-allowed}
.arc-modal small{display:block;margin-top:10px;color:#7c7c95;font-size:12.5px;line-height:1.45}
.arc-modal .at-data{width:100%;height:46px;margin:0 0 12px;padding:0 12px;border-radius:10px;border:1px solid #33334a;background:#1a1a25;color:#ececf3;font:inherit;font-size:16px;color-scheme:dark}`;
    document.head.appendChild(css);
  }

  if (aceitou() || ehPaginaLegal || dentroDeOutraPagina) return;

  /* ---------- tela de aceite ---------- */
  function mostrar() {
    if (document.getElementById('arc-termos')) return;
    estilo();
    const fundo = document.createElement('div');
    fundo.id = 'arc-termos'; fundo.className = 'arc-modal';
    fundo.setAttribute('role', 'dialog'); fundo.setAttribute('aria-modal', 'true'); fundo.setAttribute('aria-labelledby', 'at-tit');
    fundo.innerHTML = `<div class="at-caixa">
  <h2 id="at-tit">Antes de jogar 🎮</h2>
  <p>Para usar a Arcádia IA, leia e aceite os nossos termos. Os pontos principais:</p>
  <ul>
    <li>A Arcádia é grátis e oferecida como está, sem garantia de ficar sempre no ar.</li>
    <li>Você responde pelo que publica. Nada de nudez, gore, ódio, golpes, vírus ou conteúdo copiado.</li>
    <li>Contas e conteúdos que quebrem as regras podem ser removidos ou banidos.</li>
    <li>O Arcatix não vale dinheiro e não pode ser sacado.</li>
    <li>Os jogos da comunidade são feitos por outras pessoas. Nunca digite sua senha dentro de um jogo.</li>
    <li>Toda conta informa a data de nascimento uma vez. Ela não pode ser mudada depois.</li>
  </ul>
  <div class="at-links"><a href="${link('termos.html')}" target="_blank" rel="noopener">📄 Termos de uso</a><a href="${link('privacidade.html')}" target="_blank" rel="noopener">🔒 Política de privacidade</a></div>
  <label><input type="checkbox" id="at-li"> <span>Li e aceito os <b>Termos de uso</b> e a <b>Política de privacidade</b>.</span></label>
  <label><input type="checkbox" id="at-idade"> <span>Tenho 18 anos ou mais, <b>ou</b> meu pai, mãe ou responsável leu estes termos e deixou eu usar a Arcádia.</span></label>
  <button id="at-ok" disabled>Aceitar e continuar</button>
  <small>Menores de 12 anos: o responsável deve aceitar por você. Se não concordar, não use a Arcádia.</small>
</div>`;
    document.body.appendChild(fundo);
    travarRolagem();
    const li = fundo.querySelector('#at-li'), idade = fundo.querySelector('#at-idade'), ok = fundo.querySelector('#at-ok');
    const conferir = () => { ok.disabled = !(li.checked && idade.checked); };
    li.onchange = conferir; idade.onchange = conferir;
    ok.onclick = () => {
      if (ok.disabled) return;
      gravar(CHAVE, { versao: VERSAO, em: Date.now(), idadeOk: true });
      fundo.remove(); liberarRolagem();
      sincronizar();
    };
    // não deixa o teclado agir na página de trás enquanto a tela estiver aberta
    fundo.addEventListener('keydown', ev => ev.stopPropagation());
    setTimeout(() => li.focus(), 50);
  }
  if (document.body) mostrar(); else document.addEventListener('DOMContentLoaded', mostrar);
})();
