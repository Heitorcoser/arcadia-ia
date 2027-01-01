/* Broches: lembranças do que a pessoa fez. Nenhum exige jogar todo dia. */
window.CONQUISTAS = (() => {
  const G = GUARDA, br = (f, d) => `<svg viewBox="0 0 64 64" width="56" height="56" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="${f}"/><circle cx="32" cy="32" r="25" fill="none" stroke="#fff1d6" stroke-width="2" stroke-dasharray="1 5" stroke-linecap="round"/>${d}</svg>`, t = (d, f = '#fff1d6') => `<path d="${d}" fill="${f}"/>`, l = (d, w = 4, c = '#fff1d6') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const feitas = () => Object.keys(G.d.feitas).length, par = id => { const p = MISSOES.paradas.find(x => x.id === id); return p && p.missoes.length > 0 && p.missoes.every(m => ['lua', 'js', 'py'].some(g => G.d.feitas[g + ':' + m.id])); };
  const C = [
    { id: 'primeira', nome: 'Primeira luz', como: 'Termine uma lição', f: () => feitas() >= 1, desenho: br('#e8503a', t('M32 14a12 12 0 0 0-7 22c1 1 2 3 2 5h10c0-2 1-4 2-5a12 12 0 0 0-7-22z', '#ffd166') + l('M28 46h8M29 50h6', 3)) },
    { id: 'portao', nome: 'Dono da chave', como: 'Acenda o Portão', f: () => par('portao'), desenho: br('#1f9e8f', l('M24 26a7 7 0 1 1 .1 0M29 31l15 15M39 41l5-5M34 36l4-4')) },
    { id: 'semdica', nome: 'Faro bom', como: 'Termine uma lição sem pedir dica', f: x => x && !x.revisao && x.dicas === 0, desenho: br('#b96c33', t('M22 30q0-10 10-10t10 10q0 8-10 14-10-6-10-14z', '#3a2119') + l('M26 28q3-3 7-2', 2.4)) },
    { id: 'revisao', nome: 'Luz firme', como: 'Revise uma lâmpada que piscava', f: x => x && x.revisao, desenho: br('#2b7fa8', l('M44 24a14 14 0 1 0 2 10M46 16v9h-9')) },
    { id: 'dez', nome: 'Eletricista', como: 'Termine 10 lições', f: () => feitas() >= 10, desenho: br('#d99a1e', t('M36 12L20 36h10l-4 16 18-25H33z')) },
    { id: 'noites', nome: 'Da casa', como: 'Volte em 5 noites, quando quiser', f: () => G.noites() >= 5, desenho: br('#17495a', t('M40 14a19 19 0 1 0 8 27A16 16 0 0 1 40 14z', '#ffd166')) },
    { id: 'oficina', nome: 'Mão na graxa', como: 'Acenda a Oficina', f: () => par('oficina'), desenho: br('#ff8fab', l('M20 44l16-16M34 22a8 8 0 0 1 10-6l-5 6 3 4 6-3a8 8 0 0 1-10 8', 5)) },
    { id: 'duas', nome: 'Bilíngue', como: 'Faça lições em duas linguagens', f: () => new Set(Object.keys(G.d.feitas).map(k => k.split(':')[0])).size >= 2, desenho: br('#36b5a6', l('M25 22l-10 10 10 10M39 22l10 10-10 10')) },
    { id: 'jogo', nome: 'Estreia', como: 'Faça o seu próprio jogo', f: () => par('fantasma'), desenho: br('#e8503a', t('M25 18l22 14-22 14z', '#ffd166')) },
  ];
  return { lista: () => C.map(c => ({ ...c, tem: !!G.d.conquistas[c.id] })), confere(x) { const n = C.filter(c => !G.d.conquistas[c.id] && c.f(x)); for (const c of n) G.d.conquistas[c.id] = Date.now(); if (n.length) G.salva(); return n; } };
})();
