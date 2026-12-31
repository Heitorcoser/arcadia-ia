// Baixar arquivos sem travar calado: fila curta, repete o que parou no meio, conta os bytes e guarda o que faltou.
export const REDE = { bytes: 0, prontos: 0, pedidos: 0, vez: performance.now(), falta: new Map(), perdidos: [], ouve: null, PARA: 20000, FILA: 10 };
const fila = []; let indo = 0; const mexeu = () => { REDE.vez = performance.now(); REDE.ouve?.(); };
const espera = ms => new Promise(r => setTimeout(r, ms));
// p que não termina em ms vira erro
export const prazo = (p, ms, nome) => { let t; return Promise.race([p, new Promise((_, ruim) => { t = setTimeout(() => ruim(new Error('demorou demais: ' + nome)), ms); })]).finally(() => clearTimeout(t)); };
async function pega(u, k) {
  // parou de chegar byte por PARA ms: larga e tenta de novo. Enquanto chega, por mais devagar que seja, espera
  const c = new AbortController(); let t, bate; const parou = new Promise((_, ruim) => { bate = () => { clearTimeout(t); t = setTimeout(() => { ruim(new Error('parou de chegar')); c.abort(); }, REDE.PARA); }; bate(); });
  const vai = (async () => {
    const r = await fetch(u, k ? { signal: c.signal, cache: 'reload' } : { signal: c.signal }); if (!r.ok) { const e = new Error('resposta ' + r.status); e.st = r.status; e.ra = +r.headers?.get?.('retry-after') || 0; throw e; }
    if (!r.body?.getReader) { const b = await r.arrayBuffer(); REDE.bytes += b.byteLength; return b; }
    const L = [], q = r.body.getReader(); let n = 0; for (; ;) { const { done, value } = await q.read(); if (done) break; L.push(value); n += value.length; REDE.bytes += value.length; bate(); mexeu(); } const o = new Uint8Array(n); let i = 0; for (const b of L) { o.set(b, i); i += b.length; } return o.buffer;
  })(); vai.catch(() => { }); try { return await Promise.race([vai, parou]); } finally { clearTimeout(t); }
}
const nome = u => String(u).split('/').slice(-2).join('/');
export function baixa(u, vezes = 6) {
  REDE.pedidos++; return new Promise((ok, ruim) => {
    fila.push(async () => {
      let er; for (let k = 0; k < vezes; k++) { REDE.falta.set(nome(u), k); try { const b = await pega(u, k); if (!b.byteLength) throw new Error('veio vazio'); REDE.falta.delete(nome(u)); REDE.prontos++; mexeu(); return ok(b); } catch (e) { er = e; if ((e.st == 404 || e.st == 410) && k > 0) break; if (k < vezes - 1) await espera(Math.min(15000, e.ra * 1000 || 500 * 2 ** k) + Math.random() * 400); } }
      REDE.falta.delete(nome(u)); REDE.perdidos.push(nome(u) + ' ' + (er?.message || er)); mexeu(); ruim(new Error(`não baixou ${nome(u)} (${er?.message || er})`));
    }); puxa();
  });
}
function puxa() { while (indo < REDE.FILA && fila.length) { const f = fila.shift(); indo++; f().finally(() => { indo--; puxa(); }); } }
