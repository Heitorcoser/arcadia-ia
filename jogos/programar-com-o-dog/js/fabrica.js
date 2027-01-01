/* Onde eval é proibido, o JavaScript da pessoa entra como <script>. Usado no jogo que roda dentro do Studio da Oficina. */
(() => {
  const proto = Object.getPrototypeOf(async function () {}); let n = 0;
  Object.defineProperty(proto, 'constructor', { configurable: true, value: function (...a) {
    const corpo = a.pop(), nome = '__f' + (++n), el = document.createElement('script'); let falha = null; const pega = e => { falha = e.message; e.preventDefault(); e.stopImmediatePropagation(); };
    addEventListener('error', pega, true); el.textContent = `window.${nome}=async function(${a.join(',')}){${corpo}\n}`; document.head.append(el); el.remove(); removeEventListener('error', pega, true);
    const f = window[nome]; delete window[nome]; if (!f) throw new SyntaxError(String(falha || 'erro de escrita').replace(/^Uncaught SyntaxError: /, '')); return f; } });
})();
