/* =========================================================================
   ARCÁDIA IA · idade mínima dos jogos
   A "classificacao" de cada jogo em jogos.js vale para todo mundo:
   - "Livre" abre sempre, com ou sem conta;
   - "10+", "12+", "14+", "16+", "18+" só abrem numa conta com data de
     nascimento e a idade do jogo. Sem conta, ou sem dar para conferir, não abre.

   Este arquivo é usado em dois lugares:
   1. index.html: jogar() pergunta ArcadiaIdade.liberar(jogo) antes de abrir.
   2. No <head> de cada jogo com idade mínima, logo depois do charset, para o
      link direto também ser barrado (a idade fica aqui e em jogos.js, iguais):
        <script src="../../idade.js" data-idade="16" data-nome="Nome do jogo" onerror="location.replace('../../offline.html')"></script>
      Confira com: node verificador/idade.mjs

   De onde vem a idade: o servidor manda só a maior classificação que a conta
   pode abrir ("idadeMax": 0, 10, 12, 14, 16 ou 18), nunca a data. Servidor
   antigo manda só a faixa: aí uma conta de 12 a 17 anos abre até 12+.
   Limite: a idade é a que a pessoa declarou, e o site é público, então isto
   barra o caminho normal, não quem sabe mexer nos arquivos.
   ========================================================================= */
(function () {
  'use strict';
  const eu = document.currentScript, RAIZ = eu ? new URL('.', eu.src).href : './';

  // "Livre" → 0, "16+" → 16. Jogo sem classificação ou com texto estranho conta como 18 (não abre por engano).
  function minima(c) { const t = String(c == null ? '' : c).trim(); if (/^(livre|l)$/i.test(t)) return 0; const n = parseInt(t, 10); return n >= 0 ? n : 18; }
  function usuario() { try { return (JSON.parse(localStorage.getItem('arcadia.conta')) || {}).usuario || null; } catch (e) { return null; } }

  // '' = pode jogar · 'conta' = sem conta · 'data' = conta sem data · 'idade' = mais novo · 'conferir' = o servidor ainda não diz
  function motivo(min) {
    if (!min) return '';
    const u = usuario(); if (!u) return 'conta';
    if (u.temNascimento !== true) return 'data';
    if (typeof u.idadeMax === 'number') return u.idadeMax >= min ? '' : 'idade';
    if (u.faixaIdade === 'adulto') return '';
    if (u.faixaIdade === 'adolescente') return min <= 12 ? '' : 'conferir'; // 12 a 17 anos
    return min <= 10 ? 'conferir' : 'idade'; // menos de 12 anos
  }

  const TEXTOS = {
    conta: ['Entre na sua conta para jogar', 'Os jogos com idade mínima só abrem para quem entrou na conta.'],
    data: ['Falta a sua data de nascimento', 'Esta conta ainda não tem a data salva. A Arcádia pede a data na página inicial.'],
    idade: ['Este jogo não é para a sua idade', 'Ele abre quando você chegar à idade certa. Na Arcádia tem muitos jogos livres para jogar agora.'],
    conferir: ['Não deu para conferir a sua idade', 'Este jogo ainda não está liberado para a sua conta. Tente de novo outro dia.'],
  };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const CSS = `
  .ai-fundo{position:fixed;inset:0;z-index:140;overflow-y:auto;display:grid;place-items:center;padding:20px;background:rgba(3,3,6,.82);color:#ececf3;font:15px/1.55 Inter,system-ui,-apple-system,"Segoe UI",sans-serif}
  .ai-fundo.cheia{background:#0a0a0f}
  .ai-caixa{box-sizing:border-box;width:100%;max-width:400px;background:#13131b;border:1px solid #33334a;border-radius:18px;padding:26px 24px;text-align:center}
  .ai-selo{display:grid;place-items:center;width:66px;height:66px;margin:0 auto 14px;border-radius:14px;color:#fff;font-weight:800;font-size:25px}
  .ai-caixa h2{margin:0 0 6px;font-size:21px;line-height:1.25} .ai-caixa p{margin:0 0 18px;color:#b9b9cc}
  .ai-caixa small{display:block;margin-bottom:8px;color:#9696ab;font-size:13.5px}
  .ai-caixa button{width:100%;min-height:46px;border-radius:12px;font:700 15px Inter,system-ui,sans-serif;cursor:pointer;color:#fff}
  .ai-pri{border:0;background:linear-gradient(135deg,#8b5cf6,#6d4ae0)} .ai-sec{border:1px solid #33334a;background:#1a1a25;margin-top:9px}
  .ai-caixa button:focus-visible{outline:3px solid #c4b5fd;outline-offset:2px}`;
  const COR = n => n >= 18 ? '#27272a' : n >= 16 ? '#dc2626' : n >= 14 ? '#ea580c' : n >= 12 ? '#a16207' : '#0369a1';

  function tela(nome, min, porque, { cheia, entrar, voltar }) {
    if (!document.getElementById('ai-css')) { const s = document.createElement('style'); s.id = 'ai-css'; s.textContent = CSS; document.head.appendChild(s); }
    const [tit, txt] = TEXTOS[porque], f = document.createElement('div');
    f.className = 'ai-fundo' + (cheia ? ' cheia' : ''); f.id = 'ai-idade';
    f.setAttribute('role', 'dialog'); f.setAttribute('aria-modal', 'true'); f.setAttribute('aria-labelledby', 'ai-tit');
    f.innerHTML = `<div class="ai-caixa"><div class="ai-selo" style="background:${COR(min)}" aria-hidden="true">${min}+</div><small>${esc(nome)} · classificação ${min}+</small><h2 id="ai-tit">${tit}</h2><p>${txt}</p>${porque === 'conta' ? '<button type="button" class="ai-pri" data-ai="entrar">Entrar</button>' : ''}<button type="button" class="${porque === 'conta' ? 'ai-sec' : 'ai-pri'}" data-ai="voltar">${cheia ? 'Ir para a Arcádia' : 'Voltar'}</button></div>`;
    f.addEventListener('click', e => { const b = e.target.closest('[data-ai]'); if (b) (b.dataset.ai === 'entrar' ? entrar : voltar)(); else if (e.target === f && !cheia) voltar(); });
    document.body.appendChild(f); f.querySelector('button').focus();
    return f;
  }

  /* ---------- 1. página inicial ---------- */
  function liberar(jogo) {
    const min = minima(jogo.classificacao), porque = motivo(min);
    if (!porque) return true;
    const velha = document.getElementById('ai-idade'); if (velha) return false;
    const focoAntes = document.activeElement, voltarAntes = window.arcadiaVoltar; // botão "voltar" do Android fecha esta tela primeiro
    const fechar = () => { f.remove(); if (window.ArcadiaMenu) ArcadiaMenu.folha.fechou(fechar); removeEventListener('keydown', tecla, true); window.arcadiaVoltar = voltarAntes; if (focoAntes && focoAntes.focus) focoAntes.focus(); };
    const tecla = e => {
      if (e.key === 'Escape') { e.stopPropagation(); fechar(); }
      if (e.key === 'Tab') { const bs = [...f.querySelectorAll('button')], i = bs.indexOf(document.activeElement); e.preventDefault(); bs[(i + (e.shiftKey ? -1 : 1) + bs.length) % bs.length].focus(); }
    };
    const f = tela(jogo.nome, min, porque, { voltar: fechar, entrar: () => { fechar(); const C = window.ArcadiaConta; if (C) C.abrir('entrar'); } });
    addEventListener('keydown', tecla, true); window.arcadiaVoltar = () => { fechar(); return true; }; if (window.ArcadiaMenu) ArcadiaMenu.folha.abriu(fechar);
    return false;
  }
  window.ArcadiaIdade = { minima, motivo, liberar };

  // index.html#entrar: vem do botão "Entrar" da tela de um jogo aberto por link direto
  if (location.hash === '#entrar') {
    let n = 0; const t = setInterval(() => {
      const C = window.ArcadiaConta; if (!(C && document.getElementById('ct-fundo')) && ++n < 100) return;
      clearInterval(t); if (!C) return;
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
      if (!C.logado()) C.abrir('entrar');
    }, 100);
  }

  /* ---------- 2. dentro da página de um jogo ---------- */
  if (!eu || !eu.dataset.idade) return;
  const min = minima(eu.dataset.idade), porque = motivo(min), nome = eu.dataset.nome || document.title || 'Este jogo';
  if (!porque) return;
  // <plaintext>: o resto da página do jogo vira texto escondido, então nenhum script dele roda
  document.write('<plaintext style="display:none">');
  const mostrar = () => {
    document.querySelectorAll('plaintext').forEach(p => p.remove());
    document.title = nome + ' · Arcádia IA';
    let naPlataforma = false; try { naPlataforma = window.parent !== window && !!window.parent.ArcadiaIdade; } catch (e) {}
    const avisar = evento => window.parent.postMessage({ fonte: 'arcadia-jogo', id: location.pathname.split('/').slice(-2)[0], evento }, location.origin);
    tela(nome, min, porque, {
      cheia: true,
      voltar: () => naPlataforma ? avisar('sair') : location.href = RAIZ + 'index.html',
      entrar: () => naPlataforma ? avisar('abrir-conta') : location.href = RAIZ + 'index.html#entrar',
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mostrar); else mostrar();
})();
