/* Editor de código: CodeMirror com o jeito de um editor de verdade e o autocompletar do Arcádia Studio */
window.EDITOR = (() => {
  const MODO = { lua: 'text/x-lua', js: 'javascript', py: 'python', html: 'htmlmixed', css: 'css' }, EXT = { lua: 'lua', js: 'js', py: 'py' };
  // pinta também o que o editor não separa sozinho: nome de ordem (antes do parêntese) e propriedade (depois do ponto)
  CodeMirror.defineMode('parque', (cfg, p) => {
    const base = CodeMirror.getMode(cfg, p.base);
    return { ...base, startState: () => ({ b: CodeMirror.startState(base), ponto: false }), copyState: s => ({ b: CodeMirror.copyState(base, s.b), ponto: s.ponto }), indent: base.indent ? (s, t, l) => base.indent(s.b, t, l) : undefined, innerMode: undefined,
      token(st, s) {
        const e = base.token(st, s.b); let w = st.current(), r = e; const pt = w.indexOf('.'); if (pt > 0 && /^[A-Za-z_][\w.]*$/.test(w)) { st.backUp(w.length - pt); w = w.slice(0, pt); } // o modo de Lua junta a.b.c numa palavra só
        if (/^[A-Za-zÀ-ú_][\wÀ-ú]*$/.test(w) && !/comment|string|keyword|atom/.test(e || '')) { const resto = st.string.slice(st.pos); r = /^\s*\(/.test(resto) ? 'ordem' : s.ponto ? 'propriedade' : 'nome'; }
        if (/^(true|false|nil|null|undefined|True|False|None)$/.test(w)) r = 'atom';
        s.ponto = /[.:]$/.test(w) && !/string|comment/.test(e || '') ? true : /^\s+$/.test(w) ? s.ponto : false; return r;
      } };
  });
  const modo = l => ({ name: 'parque', base: MODO[l] });
  function novo(el, { codigo, lingua, nomes, aoMudar, aoRodar, le }) {
    const toque = matchMedia('(pointer: coarse)').matches;
    const cm = CodeMirror(el, { value: codigo, mode: modo(lingua), theme: 'parque', lineNumbers: true, indentUnit: lingua === 'js' ? 2 : 4, tabSize: 4, lineWrapping: true, autoCloseBrackets: true, matchBrackets: true, styleActiveLine: true, readOnly: le ? 'nocursor' : false, inputStyle: toque ? 'contenteditable' : 'textarea', gutters: ['CodeMirror-linenumbers'],
      extraKeys: { 'Ctrl-Enter': () => aoRodar && aoRodar(), 'Cmd-Enter': () => aoRodar && aoRodar(), F5: () => aoRodar && aoRodar(), 'Ctrl-/': 'toggleComment', 'Cmd-/': 'toggleComment', Tab: c => c.somethingSelected() ? c.indentSelection('add') : c.replaceSelection(' '.repeat(c.getOption('indentUnit')), 'end'), 'Shift-Tab': 'indentLess', Esc: c => c.getInputField().blur() } });
    const opcao = cm.getOption; cm.getOption = k => k === 'mode' ? { lua: 'lua', js: 'javascript', py: 'python' }[lingua] : opcao.call(cm, k); // o autocompletar do Studio reconhece a linguagem pelo nome do modo
    cm.getInputField().setAttribute('aria-label', 'Editor de código. Esc sai do editor.');
    if (!le && window.Autocompletar) Autocompletar.ligar(cm, { studio: lingua !== 'py', ext: EXT[lingua], nomes: () => nomes || [], arquivos: () => [], outros: () => '' });
    let marcas = [];
    const limpaErro = () => { marcas.forEach(m => m.clear()); marcas = []; };
    if (aoMudar) cm.on('change', () => { limpaErro(); aoMudar(cm.getValue()); });
    return { cm, limpaErro, valor: () => {
      // no celular o editor lê o teclado com um atraso: antes de rodar, pega o que ainda está sendo digitado
      const i = cm.display.input; try { if (i.composing && i.forceCompositionEnd) i.forceCompositionEnd(); else if (i.readDOMTimeout != null && i.updateFromDOM) { clearTimeout(i.readDOMTimeout); i.readDOMTimeout = null; i.updateFromDOM(); } } catch (e) {}
      return cm.getValue();
    }, poe: v => cm.setValue(v), foca: () => cm.focus(),
      erro(linha, titulo) { limpaErro(); const n = Math.max(0, Math.min(cm.lineCount() - 1, linha - 1)), t = cm.getLine(n), a = t.length - t.trimStart().length; if (t.trim()) marcas.push(cm.markText({ line: n, ch: a }, { line: n, ch: t.length }, { className: 'risco' })); cm.addLineClass(n, 'gutter', 'linha-erro'); marcas.push({ clear: () => cm.removeLineClass(n, 'gutter', 'linha-erro') }); cm.scrollIntoView({ line: n, ch: 0 }, 40); },
      insere: t => { const par = { '()': 1, '""': 1, '{}': 1, '[]': 1 }[t]; cm.replaceSelection(t, 'end'); if (par) { const c = cm.getCursor(); cm.setCursor({ line: c.line, ch: c.ch - 1 }); } cm.focus(); } };
  }
  // código parado, colorido, para mostrar em pergunta. Devolve pedaços clicáveis quando pedido
  function pinta(codigo, lingua, clicavel) {
    const f = document.createElement('div'); f.className = 'codigo cm-s-parque' + (clicavel ? ' tocavel' : '');
    let lin = null, n = 0; const nova = () => { lin = document.createElement('div'); lin.className = 'lin'; lin.innerHTML = `<i>${++n}</i>`; const s = document.createElement('span'); lin.append(s); f.append(lin); lin = s; }; nova();
    CodeMirror.runMode ? 0 : 0;
    const m = CodeMirror.getMode({ indentUnit: 4, tabSize: 4 }, modo(lingua)), st = CodeMirror.startState(m);
    codigo.split('\n').forEach((l, i) => { if (i) nova(); const s = new CodeMirror.StringStream(l, 4); if (!l && m.blankLine) m.blankLine(st);
      const ped = []; while (!s.eol()) { const e = m.token(s, st) || ''; ped.push([s.current(), e]); s.start = s.pos; }
      const junta = []; for (const [t, e] of ped) { const u = junta.at(-1); if (u && u[1] === e && e) u[0] += t; else junta.push([t, e]); }
      for (const [t, e] of junta) { const c = document.createElement(clicavel && t.trim() ? 'button' : 'span'); c.textContent = t; c.className = e.split(' ').filter(Boolean).map(x => 'cm-' + x).join(' '); c.dataset.e = e; c.dataset.t = t; if (clicavel && t.trim()) c.type = 'button'; lin.append(c); } });
    return f;
  }
  return { novo, pinta, modo, EXT };
})();
