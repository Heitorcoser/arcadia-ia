/* O que fica salvo neste aparelho: progresso, rascunhos, revisão, metas do dia */
window.GUARDA = (() => {
  const K = 'parque.aprender.v1', dia = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const nada = () => ({ v: 1, lingua: '', nome: '', nivel: '', meta: 1, som: true, tema: '', feitas: {}, rascunho: {}, revisar: {}, dias: {}, conquistas: {}, vistos: {}, meu: null });
  let d = nada(); try { const x = JSON.parse(localStorage.getItem(K)); if (x && x.v === 1) d = { ...nada(), ...x }; } catch (e) {}
  let tempo = 0; const grava = () => { try { localStorage.setItem(K, JSON.stringify(d)); } catch (e) {} };
  const salva = () => { clearTimeout(tempo); tempo = setTimeout(grava, 250); }; addEventListener('pagehide', grava);
  const chave = m => d.lingua + ':' + m;
  const PASSOS = [1, 3, 7, 16, 35]; // dias até a lâmpada pedir revisão de novo
  return {
    d, salva, dia, grava,
    fez: m => !!d.feitas[chave(m)],
    feita(m, dicas) { const k = chave(m), nova = !d.feitas[k]; d.feitas[k] = { em: Date.now(), dicas: nova ? dicas : Math.min(dicas, d.feitas[k].dicas ?? 9) }; const r = d.revisar[k] || { n: 0 }; d.revisar[k] = { n: r.n, em: dia(new Date(Date.now() + PASSOS[Math.min(r.n, 4)] * 864e5)) }; const h = dia(); d.dias[h] = (d.dias[h] || 0) + 1; salva(); return nova; },
    revisou(m, bem) { const k = chave(m), r = d.revisar[k] || { n: 0 }; const n = bem ? r.n + 1 : 0; d.revisar[k] = { n, em: dia(new Date(Date.now() + PASSOS[Math.min(n, 4)] * 864e5)) }; const h = dia(); d.dias[h] = (d.dias[h] || 0) + 1; salva(); },
    piscando: () => Object.entries(d.revisar).filter(([k, r]) => k.startsWith(d.lingua + ':') && r.em <= dia()).map(([k]) => k.slice(d.lingua.length + 1)),
    hoje: () => d.dias[dia()] || 0, noites: () => Object.keys(d.dias).length,
    rascunho: (id, v) => { const k = chave(id); if (v === undefined) return d.rascunho[k]; if (v === null) delete d.rascunho[k]; else d.rascunho[k] = v; salva(); },
    zera() { d = Object.assign(d, nada()); grava(); },
  };
})();
