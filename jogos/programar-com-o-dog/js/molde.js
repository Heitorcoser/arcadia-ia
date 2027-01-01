/* Laços vigiados: põe __gira() em cada laço, na mesma linha, sem mudar a numeração que a pessoa vê */
window.VIGIA = (() => {
  // devolve o código com textos e comentários trocados por espaços do mesmo tamanho, para achar só código de verdade
  function limpo(src, ling) {
    let o = '', i = 0; const n = src.length, vazio = s => s.replace(/[^\n]/g, ' ');
    while (i < n) {
      const r = src.slice(i); let m;
      if (ling === 'lua') m = r.match(/^--\[(=*)\[[\s\S]*?\]\1\]/) || r.match(/^--[^\n]*/) || r.match(/^\[(=*)\[[\s\S]*?\]\1\]/) || r.match(/^"(?:\\.|[^"\\\n])*"?/) || r.match(/^'(?:\\.|[^'\\\n])*'?/);
      else if (ling === 'py') m = r.match(/^#[^\n]*/) || r.match(/^("""|''')[\s\S]*?\1/) || r.match(/^"(?:\\.|[^"\\\n])*"?/) || r.match(/^'(?:\\.|[^'\\\n])*'?/);
      else m = r.match(/^\/\/[^\n]*/) || r.match(/^\/\*[\s\S]*?\*\//) || r.match(/^`(?:\\[\s\S]|[^`\\])*`?/) || r.match(/^"(?:\\.|[^"\\\n])*"?/) || r.match(/^'(?:\\.|[^'\\\n])*'?/);
      if (m) { o += vazio(m[0]); i += m[0].length; } else { o += src[i++]; }
    }
    return o;
  }
  function poe(src, cortes) { cortes.sort((a, b) => b[0] - a[0]); for (const [p, t] of cortes) src = src.slice(0, p) + t + src.slice(p); return src; }
  function lua(src) {
    const l = limpo(src, 'lua'), c = [], re = /\b(while|for|do|repeat|function|if|end|until|then)\b/g; let m, espera = 0;
    while ((m = re.exec(l))) { if (m[1] === 'while' || m[1] === 'for') espera++; else if (m[1] === 'do' && espera) { espera--; c.push([m.index + 2, ' __gira() ']); } else if (m[1] === 'repeat') c.push([m.index + 6, ' __gira() ']); }
    return c.length ? 'local __gj = require("js").global; local function __gira() __gj:__gira() end ' + poe(src, c) : src;
  }
  function js(src) {
    const l = limpo(src, 'js'), c = [], re = /\b(while|for)\b/g; let m;
    while ((m = re.exec(l))) {
      let a = l.indexOf('(', m.index); if (a < 0) continue; if (l.slice(m.index + m[1].length, a).trim() && l.slice(m.index + m[1].length, a).trim() !== 'await') continue;
      let n = 0, f = a; for (; f < l.length; f++) { if ('([{'.includes(l[f])) n++; if (')]}'.includes(l[f]) && --n === 0) break; } if (n) continue;
      if (m[1] === 'while') { if (l.slice(a + 1, f).trim()) c.push([a + 1, '__gira()&&('], [f, ')']); continue; }
      const pv = []; n = 0; for (let k = a + 1; k < f; k++) { if ('([{'.includes(l[k])) n++; if (')]}'.includes(l[k])) n--; if (l[k] === ';' && !n) pv.push(k); }
      if (pv.length === 2) { if (l.slice(pv[0] + 1, pv[1]).trim()) c.push([pv[0] + 1, '__gira()&&('], [pv[1], ')']); else c.push([pv[1], '__gira()']); }
    }
    return poe(src, c);
  }
  function py(src) {
    const l = limpo(src, 'py').split('\n');
    return src.split('\n').map((t, i) => { const m = l[i].match(/^(\s*(?:el)?while\b)(.*):\s*$/) || l[i].match(/^(\s*while\b)(.+?):/); if (!m) return t; const a = m[1].length, b = a + m[2].length; return t.slice(0, a) + ' __gira() and (' + t.slice(a, b) + ')' + t.slice(b); }).join('\n');
  }
  return { limpo, vigiar: (src, ling) => ling === 'lua' ? lua(src) : ling === 'py' ? py(src) : js(src) };
})();
