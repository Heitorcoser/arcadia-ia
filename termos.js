/* =========================================================================
   ARCÁDIA IA · aceite dos Termos de uso e da Política de privacidade
   - Na primeira visita (e a cada versão nova dos termos) mostra uma tela que
     só fecha depois do aceite.
   - O aceite fica guardado no aparelho e, se a pessoa tiver conta, também na
     conta (servidor de contas, ação "aceitarTermos").
   - Para pedir o aceite de novo depois de mudar os textos: troque VERSAO.
   ========================================================================= */
(function () {
  'use strict';
  const VERSAO = '2026-12-20';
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
  // o conta.js carrega depois deste arquivo: confere algumas vezes no começo
  let tentativas = 0;
  const timer = setInterval(() => { sincronizar(); if (++tentativas > 20) clearInterval(timer); }, 3000);

  window.ArcadiaTermos = { versao: VERSAO, aceitou, sincronizar, termos: link('termos.html'), privacidade: link('privacidade.html') };

  if (aceitou() || ehPaginaLegal || dentroDeOutraPagina) return;

  /* ---------- tela de aceite ---------- */
  function mostrar() {
    if (document.getElementById('arc-termos')) return;
    const css = document.createElement('style');
    css.textContent = `
#arc-termos{position:fixed;inset:0;z-index:2147483000;background:rgba(5,5,10,.82);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;padding:16px;font-family:Inter,system-ui,sans-serif;color:#ececf3}
#arc-termos .at-caixa{width:100%;max-width:520px;max-height:calc(100vh - 32px);overflow:auto;background:#13131b;border:1px solid #33334a;border-radius:18px;padding:22px 22px 18px;box-shadow:0 20px 60px rgba(0,0,0,.6)}
#arc-termos h2{margin:0 0 6px;font-family:'Space Grotesk',Inter,sans-serif;font-size:22px}
#arc-termos p{margin:0 0 12px;color:#b9b9cc;font-size:14.5px;line-height:1.55}
#arc-termos ul{margin:0 0 14px;padding-left:20px}
#arc-termos li{color:#d6d6e2;font-size:14px;line-height:1.5;margin:4px 0}
#arc-termos a{color:#22d3ee}
#arc-termos .at-links{display:flex;gap:10px;flex-wrap:wrap;margin:0 0 14px}
#arc-termos .at-links a{flex:1 1 180px;text-align:center;text-decoration:none;border:1px solid #33334a;border-radius:10px;padding:9px 10px;font-size:14px;font-weight:600;color:#ececf3;background:#1a1a25}
#arc-termos .at-links a:hover{border-color:#8b5cf6}
#arc-termos label{display:flex;gap:10px;align-items:flex-start;margin:0 0 10px;font-size:14px;line-height:1.45;color:#ececf3;cursor:pointer}
#arc-termos input[type=checkbox]{width:20px;height:20px;flex:0 0 20px;margin:1px 0 0;accent-color:#8b5cf6}
#arc-termos button{width:100%;margin-top:6px;height:46px;border:0;border-radius:12px;font:inherit;font-weight:700;font-size:15px;color:#fff;background:linear-gradient(135deg,#8b5cf6,#22d3ee);cursor:pointer}
#arc-termos button:disabled{opacity:.4;cursor:not-allowed}
#arc-termos small{display:block;margin-top:10px;color:#7c7c95;font-size:12.5px;line-height:1.45}`;
    document.head.appendChild(css);
    const fundo = document.createElement('div');
    fundo.id = 'arc-termos';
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
  </ul>
  <div class="at-links"><a href="${link('termos.html')}" target="_blank" rel="noopener">📄 Termos de uso</a><a href="${link('privacidade.html')}" target="_blank" rel="noopener">🔒 Política de privacidade</a></div>
  <label><input type="checkbox" id="at-li"> <span>Li e aceito os <b>Termos de uso</b> e a <b>Política de privacidade</b>.</span></label>
  <label><input type="checkbox" id="at-idade"> <span>Tenho 18 anos ou mais, <b>ou</b> meu pai, mãe ou responsável leu estes termos e deixou eu usar a Arcádia.</span></label>
  <button id="at-ok" disabled>Aceitar e continuar</button>
  <small>Menores de 12 anos: o responsável deve aceitar por você. Se não concordar, não use a Arcádia.</small>
</div>`;
    document.body.appendChild(fundo);
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    const li = fundo.querySelector('#at-li'), idade = fundo.querySelector('#at-idade'), ok = fundo.querySelector('#at-ok');
    const conferir = () => { ok.disabled = !(li.checked && idade.checked); };
    li.onchange = conferir; idade.onchange = conferir;
    ok.onclick = () => {
      if (ok.disabled) return;
      gravar(CHAVE, { versao: VERSAO, em: Date.now(), idadeOk: true });
      fundo.remove(); css.remove();
      document.documentElement.style.overflow = overflow;
      sincronizar();
    };
    // não deixa o teclado agir na página de trás enquanto a tela estiver aberta
    fundo.addEventListener('keydown', ev => ev.stopPropagation());
    setTimeout(() => li.focus(), 50);
  }
  if (document.body) mostrar(); else document.addEventListener('DOMContentLoaded', mostrar);
})();
