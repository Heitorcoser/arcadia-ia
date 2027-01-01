/* Roda DENTRO da moldura isolada da Oficina: prepara o terreno para o Studio de verdade (arcadia/studio.js) e guia a pessoa.
   Nada daqui toca na conta, nos projetos salvos nem na rede: a memória é só desta moldura. */
(() => {
  'use strict';
  const avisa = (tipo, d) => parent.postMessage({ de: 'estudio', tipo, ...d }, '*');
  const mem = {}; Object.defineProperty(window, 'localStorage', { configurable: true, value: { getItem: k => k in mem ? mem[k] : null, setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; }, clear() { for (const k in mem) delete mem[k]; }, key: i => Object.keys(mem)[i] || null, get length() { return Object.keys(mem).length; } } });
  try { Object.defineProperty(window, 'sessionStorage', { configurable: true, value: window.localStorage }); } catch (e) {}
  mem['studio.tutorial'] = '1';
  window.confirm = () => true; window.prompt = (t, v) => v || null; window.alert = () => {};
  // onde eval é proibido, a barra de comando passa por <script>
  const proto = Object.getPrototypeOf(async function () {}); let n = 0;
  Object.defineProperty(proto, 'constructor', { configurable: true, value: function (...a) { const c = a.pop(), f = '__c' + (++n), s = document.createElement('script'); s.textContent = `window.${f}=async function(${a.join(',')}){${c}\n}`; document.head.append(s); s.remove(); const r = window[f]; delete window[f]; if (!r) throw new SyntaxError('Código com erro de escrita'); return r; } });

  const LOJA = { projetos: new Map(), publicados: new Map() };
  window.__antesDoStudio = () => { const N = window.ASN; N.salvarDb = async (l, o) => { LOJA[l].set(o.id, structuredClone(o)); }; N.lerDb = async (l, id) => structuredClone(LOJA[l].get(id)); N.listarDb = async l => [...LOJA[l].values()].map(x => structuredClone(x)); N.apagarDb = async (l, id) => { LOJA[l].delete(id); }; };

  /* ---------- guia ---------- */
  const $ = s => document.querySelector(s), foco = document.createElement('div'); foco.id = 'guia-foco'; let passo = null, timer = 0, ini = 0, dados = {};
  const est = document.createElement('style'); est.textContent = `#guia-foco{position:fixed;z-index:99998;pointer-events:none;border:3px solid #ffd166;border-radius:10px;box-shadow:0 0 0 4px #0c1b1e88,0 0 26px 6px #ffd16688;transition:all .22s ease-out;opacity:0}#guia-foco.on{opacity:1}#guia-foco::after{content:"";position:absolute;inset:-3px;border:3px solid #ffd166;border-radius:10px;animation:gf 1.5s ease-out infinite}@keyframes gf{to{inset:-16px;opacity:0;border-radius:18px}}@media (prefers-reduced-motion:reduce){#guia-foco::after{animation:none;opacity:0}}#ir-plataforma,#conta-lugar,#btn-mcp{display:none!important}`;
  const visivel = e => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth && getComputedStyle(e).visibility !== 'hidden'; };
  // t: o que os passos usam para saber se a pessoa fez
  const t = { get e() { return studio.estado(); }, get p() { return studio.exportar ? null : null; }, dados, $, visivel,
    nos() { const l = []; const anda = (x, pai) => { l.push({ ...x, pai }); for (const f of x.filhos || x.children || []) anda(f, x); }; for (const r of window.__proj().cena.children) anda(r, null); return l; },
    acha: q => t.nos().filter(x => typeof q === 'function' ? q(x) : typeof q === 'string' ? x.Name === q || x.ClassName === q : false), um: q => t.acha(q)[0], get sel() { return t.nos().filter(x => (t.e.selecionado || []).includes(x.id)); },
    get faixa() { const a = $('#topo .aba-r.on'); return a && a.dataset.faixa; }, get jogando() { return !!$('#faixa-jogo.on'); }, saida: () => ($('#saida') || {}).innerText || '', botao: a => [...document.querySelectorAll(`#faixa [data-acao="${a}"]`)].find(visivel) || $(`[data-acao="${a}"]`), get tempo() { return (performance.now() - ini) / 1000; }, cam: () => window.__cam && window.__cam() };
  window.__guia = t;
  function alvo() { let a = passo && passo.olha; if (typeof a === 'function') try { a = a(t); } catch (e) { a = null; } if (typeof a === 'string') a = [...document.querySelectorAll(a)].find(visivel); return a && visivel(a) ? a : null; }
  function ronda() {
    if (!passo) return; const a = alvo();
    if (a) { const r = a.getBoundingClientRect(); Object.assign(foco.style, { left: r.left - 5 + 'px', top: r.top - 5 + 'px', width: r.width + 4 + 'px', height: r.height + 4 + 'px' }); foco.classList.add('on'); } else foco.classList.remove('on');
    if (passo.reage) try { passo.reage(t); } catch (e) {}
    (passo.metas || []).forEach((m, i) => { if (dados.feitas.has(i)) return; let ok = false; try { ok = !!m.f(t); } catch (e) {} if (ok) { dados.feitas.add(i); avisa('meta', { i }); } });
    if (dados.feitas.size === (passo.metas || []).length && !dados.fim) { dados.fim = true; foco.classList.remove('on'); avisa('completo', {}); }
  }
  async function guia(d) {
    clearInterval(timer); passo = window.MISSOES.passo(d.passo); for (const k in dados) delete dados[k]; dados.feitas = new Set(); ini = performance.now(); if (t.jogando) studio.parar();
    window.__lingua = d.lingua || 'lua'; if (passo.projeto) await window.__abre({ id: 'oficina', nome: passo.nomeProjeto || 'Minha oficina', tipo: 'cena', criado: Date.now(), atualizado: Date.now(), cena: passo.projeto(window.__lingua), arquivos: {} });
    if (passo.antes) try { await passo.antes(t); } catch (e) { console.warn(e); }
    if (d.robo) { ronda(); try { await passo.robo(t); } catch (e) { avisa('log', { nivel: 'error', texto: 'robô: ' + (e.stack || e) }); } }
    timer = setInterval(ronda, 150); avisa('rodando', {});
  }
  addEventListener('message', e => {
    if (e.source !== parent) return; const d = e.data || {};
    if (d.tipo === 'fontes') { try { for (const [nome, txt] of d.fontes) { const s = document.createElement('script'); s.textContent = txt + '\n//# sourceURL=' + nome; document.head.append(s); if (nome === 'arcadia/nucleo.js') window.__antesDoStudio(); } document.head.append(est); document.body.append(foco); const espera = () => window.studio && $('#vista-cena canvas') ? avisa('pronto', {}) : setTimeout(espera, 60); espera(); } catch (er) { avisa('falhou', { texto: String(er) }); } }
    if (d.tipo === 'jogar') window.__JOGAR = d.html;
    if (d.tipo === 'guia') guia(d);
  });
  addEventListener('error', e => avisa('log', { nivel: 'error', texto: e.message }));
  avisa('oi', {});
})();
