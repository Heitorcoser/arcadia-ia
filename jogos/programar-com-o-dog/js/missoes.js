/* Guarda as paradas do parque e as lições. Os arquivos em missoes/ chamam estas funções. */
window.MISSOES = (() => {
  const paradas = [], missoes = [], porId = {}, passos = {};
  return {
    paradas, missoes,
    parada(p) { p.missoes = []; paradas.push(p); return p; },
    missao(m) {
      const p = paradas.find(x => x.id === m.parada); p.missoes.push(m); m.n = p.missoes.length; missoes.push(m); porId[m.id] = m;
      m.passos.forEach((s, i) => { s.id = m.id + '/' + (i + 1); s.missao = m.id; passos[s.id] = s; });
    },
    pega: id => porId[id], passo: id => passos[id],
    serve: (s, l) => !s.so || s.so.includes(l),
    v: (x, l) => typeof x === 'function' ? x(l) : x && typeof x === 'object' && !Array.isArray(x) && ('lua' in x || 'js' in x || 'py' in x) ? (x[l] ?? x.lua) : x,
  };
})();
