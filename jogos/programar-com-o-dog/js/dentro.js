/* Roda DENTRO da moldura isolada (sandbox sem acesso à página, à conta nem ao que está salvo).
   Recebe o motor da Arcádia, monta a cena da lição, roda o código da pessoa e avisa o que aconteceu. */
(() => {
  'use strict';
  const avisa = (tipo, d) => parent.postMessage({ de: 'palco', tipo, ...d }, '*');
  window.__ultimoErro = null;

  /* laço sem espera travaria a aba: cada volta passa por aqui, e depois de quase 1 s no mesmo quadro o código para */
  let voltas = 0, ini = performance.now();
  const zera = () => { voltas = 0; ini = performance.now(); };
  window.__gira = () => { if (++voltas > 3000 && (voltas & 127) === 0 && performance.now() - ini > 900) { zera(); throw new Error('LACO_SEM_ESPERA'); } return true; };
  (function quadro() { zera(); requestAnimationFrame(quadro); })();

  /* JavaScript da pessoa: entra como <script>, então funciona mesmo onde eval é proibido e o erro vem com a linha certa */
  const proto = Object.getPrototypeOf(async function () {});
  let conta = 0;
  function Fabrica(...a) {
    const corpo = a.pop(), nome = '__f' + (++conta), el = document.createElement('script'); let falha = null;
    const pega = e => { falha = { m: e.message, l: e.lineno }; e.preventDefault(); e.stopImmediatePropagation(); };
    addEventListener('error', pega, true);
    el.textContent = `window.${nome}=async function(${a.join(',')}){${corpo}\n}\n//# sourceURL=codigo-${conta}.js`;
    document.head.appendChild(el); el.remove(); removeEventListener('error', pega, true);
    const f = window[nome]; delete window[nome];
    if (!f) { const e = new SyntaxError(String(falha && falha.m || 'erro de sintaxe').replace(/^Uncaught SyntaxError: /, '')); e.linha = falha ? falha.l - 1 : 0; window.__ultimoErro = e; throw e; }
    return f;
  }
  Object.defineProperty(proto, 'constructor', { value: Fabrica, configurable: true });
  const linhaDe = e => { if (!e) return 0; if (e.linha) return e.linha; const m = String(e.stack || '').match(/codigo-\d+\.js:(\d+)/); return m ? m[1] - 1 : 0; };

  /* ---------- palco ---------- */
  let jogo = null, vez = 0, timer = 0;
  const caixa = () => document.getElementById('jogo');
  function para() { clearInterval(timer); vez++; if (jogo) { try { jogo.parar(); } catch (e) {} jogo = null; } window.__vigia = null; const c = caixa(); if (c) c.innerHTML = ''; }

  async function roda(d) {
    para(); const eu = vez, c = caixa(); window.__ultimoErro = null; zera();
    const saida = [], passo = d.passo && window.MISSOES ? window.MISSOES.passo(d.passo) : null, metas = passo && passo.metas ? passo.metas : [], feitas = new Set(), mem = {};
    const log = (nivel, texto) => {
      if (eu !== vez) return; texto = String(texto); if (saida.length > 400) return;
      const linha = nivel === 'error' ? (linhaDe(window.__ultimoErro) || +(texto.match(/:(\d+):/) || [])[1] || 0) : 0; if (nivel === 'error') window.__ultimoErro = null;
      saida.push({ nivel, texto }); avisa('log', { nivel, texto, linha });
    };
    window.addEventListener('error', e => log('error', e.message));
    const projeto = d.projeto; let G = null; if (window.CENARIO) CENARIO.nivel = d.nivel || 0; if (window.CENARIO) CENARIO.usa(CENARIO.pronto && projeto.cena.cenario, d.aceso, passo ? CENAS.LADO[(window.MISSOES.missoes.find(m => m.passos.includes(passo)) || {}).parada] || 0 : 0);
    window.__vigia = g => { G = g; };
    const sss = projeto.cena.children.find(x => x.ClassName === 'ServerScriptService');
    sss.children.unshift({ id: 'vigia', ClassName: 'Script', Name: 'Vigia', props: { Language: 'JavaScript', Enabled: true, Source: 'window.__vigia({game,workspace,Enum,Vector3,Color3});' }, children: [] });
    try {
      const j = await window.ASM.iniciar(c, projeto, { log, nomeJogador: d.nome || 'Você', avatar: d.avatar || null, arcadia: {} });
      if (eu !== vez) { try { j.parar(); } catch (e) {} return; }
      jogo = j; avisa('rodando', {});
    } catch (e) { log('error', 'Não deu para abrir a cena: ' + (e.message || e)); return; }
    const t = {
      get ws() { return G && G.workspace; }, get game() { return G && G.game; }, saida, mem, codigo: d.codigo || '', lingua: d.lingua,
      get tempo() { return jogo.tempo; }, get pos() { return jogo.jogadorPos; }, get estado() { return jogo.estado; },
      p: (nome, dentro) => { const w = dentro || (G && G.workspace); return w ? w.FindFirstChild(nome, true) : undefined; },
      mat: o => { const v = o && o.Material; return v ? String(v.Name || v) : ''; }, todas: (nome, dentro) => { const w = dentro || (G && G.workspace); return w ? w.GetDescendants().filter(x => nome instanceof RegExp ? nome.test(x.Name) : x.Name === nome) : []; },
      perto: (o, x, y, z, d = 0.3) => { const q = o && o.Position; return !!q && Math.abs(q.X - x) <= d && Math.abs(q.Y - y) <= d && Math.abs(q.Z - z) <= d; },
      cor: (o, prop = 'Color') => { const v = o && o[prop]; return v ? [v.R, v.G, v.B].map(x => Math.round(x * 255)) : [0, 0, 0]; },
      disse: x => saida.some(s => s.nivel === 'log' && (x instanceof RegExp ? x.test(s.texto) : s.texto === x)),
      falas: () => saida.filter(s => s.nivel === 'log').map(s => s.texto),
      placar: nome => { const pl = G && G.game.Players.LocalPlayer, ls = pl && pl.FindFirstChild('leaderstats'), v = ls && ls.FindFirstChild(nome); return v ? v.Value : undefined; },
      guiado: nome => { const pl = G && G.game.Players.LocalPlayer; return pl && pl.PlayerGui.FindFirstChild(nome, true); },
      teve: re => (re instanceof RegExp ? re : new RegExp(re)).test(d.codigo || ''),
      erro: () => saida.some(s => s.nivel === 'error'),
    };
    window.__t = t;
    const confere = window.__confere = () => {
      if (eu !== vez || !G) return;
      if (passo && passo.reage) try { passo.reage(t); } catch (e) {}
      metas.forEach((m, i) => { if (feitas.has(i)) return; let ok = false; try { ok = !!m.f(t); } catch (e) {} if (ok) { feitas.add(i); avisa('meta', { i }); } });
      if (metas.length && feitas.size === metas.length && !mem.__fim) { mem.__fim = true; if (window.CENARIO) CENARIO.acende(d.acende || 1); avisa('completo', {}); }
    }; timer = setInterval(confere, 120);
    if (d.focar) { const cv = c.querySelector('canvas'); if (cv) { cv.tabIndex = 0; window.focus(); cv.focus(); } }
  }

  /* robô de teste: joga a lição no lugar da pessoa (usado só pelas provas em estudio/) */
  async function robo(acoes) {
    const eu = vez, dorme = ms => new Promise(r => setTimeout(r, ms)), t = window.__t; for (let i = 0; i < 100 && !t.game; i++) await dorme(20);
    const pt = window.__pintor && window.__pintor(); if (pt && !pt.__conta) { pt.__conta = 1; const r = pt.render; pt.render = function (...x) { if (pt.__pula && ++pt.__conta % 12) return; return r.apply(this, x); }; } if (pt) pt.__pula = true;
    const anda = (...x) => { jogo.avancar(...x); if (window.__confere) window.__confere(); }; // o robô é mais rápido que o relógio das metas: confere a cada passo
    const tecla = (tipo, code) => dispatchEvent(new KeyboardEvent(tipo, { code, bubbles: true }));
    for (const a of acoes) {
      if (eu !== vez) return;
      if (a.espera) for (let k = 0; k < a.espera * 4; k++) { anda(0.25); await dorme(10); }
      if (a.anda) for (let k = 0; k < 400 && eu === vez; k++) { const p = jogo.jogadorPos, dx = a.anda[0] - p[0], dz = a.anda[1] - p[2], h = t.game.Players.LocalPlayer.Character; if (!h) { await dorme(20); anda(0.1); continue; } if (k % 45 === 0) { if (k && Math.hypot(p[0] - a.eraX, p[2] - a.eraZ) < .3) break; a.eraX = p[0]; a.eraZ = p[2]; } if (Math.hypot(dx, dz) < (a.perto || 0.7)) { h.Humanoid.Move({ X: 0, Y: 0, Z: 0 }); break; } const m = Math.hypot(dx, dz); h.Humanoid.Move({ X: dx / m, Y: 0, Z: dz / m }); anda(0.04); if (k % 4 === 0) await dorme(5); }
      if (a.pula) { anda(a.pula === true ? 0.2 : a.pula, { Space: true }); }
      if (a.tecla) { tecla('keydown', a.tecla); anda(a.por || 0.1); await dorme(40); tecla('keyup', a.tecla); anda(0.05); }
      if (a.clica) { const o = t.p(a.clica), cd = o && o.FindFirstChildOfClass('ClickDetector'); if (cd) cd.MouseClick.Fire(t.game.Players.LocalPlayer); anda(0.1); await dorme(30); }
      if (a.aperta) { const o = t.guiado(a.aperta); if (o) o.MouseButton1Click.Fire(); anda(0.1); await dorme(30); }
    }
    if (pt) pt.__pula = false; avisa('roboFim', {});
  }

  addEventListener('message', e => {
    if (e.source !== parent) return; const d = e.data || {};
    if (d.tipo === 'fontes') { try { for (const [nome, txt] of d.fontes) { const s = document.createElement('script'); s.textContent = txt + '\n//# sourceURL=' + nome; document.head.appendChild(s); } avisa('pronto', {}); } catch (er) { avisa('falhou', { texto: String(er) }); } }
    if (d.tipo === 'cenario') CENARIO.recebe(d).catch(er => console.warn('cenário', er)).then(() => avisa('vestido', { nome: d.nome }));
    if (d.tipo === 'css') { const s = document.createElement('style'); s.textContent = d.css; document.head.appendChild(s); }
    if (d.tipo === 'roda') roda(d);
    if (d.tipo === 'para') para();
    if (d.tipo === 'robo') robo(d.acoes);
  });
  window.__jogoTeste = () => jogo;
  avisa('oi', {});
})();
