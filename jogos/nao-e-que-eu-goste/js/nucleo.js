/* Ajustes, gravação e conversa com o site. */
export const ID = 'nao-e-que-eu-goste', VERSAO = '1.0.0', CHAVE = ID + ':dados';
export const lim = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, um = a => a[Math.random() * a.length | 0], TAU = Math.PI * 2;
export const suave = t => { t = lim(t); return t * t * (3 - 2 * t); }, espera = ms => new Promise(r => setTimeout(r, ms));
export const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
export const botao = (txt, cls, fn) => { const b = el('button', cls, txt); b.type = 'button'; b.onclick = fn; return b; };
export const cfg = { musica: .7, voz: 1, sons: .8, letra: 1, jp: true, auto: false, calmo: typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches };
try { Object.assign(cfg, JSON.parse(localStorage.getItem(ID + ':ajustes') || '{}')); } catch (e) { }
export const guardaCfg = () => { try { localStorage.setItem(ID + ':ajustes', JSON.stringify(cfg)); } catch (e) { } document.documentElement.style.setProperty('--letra', cfg.letra); };
export const avisar = (evento, x) => { try { if (parent !== window) parent.postMessage({ fonte: 'arcadia-jogo', id: ID, evento, ...x }, '*'); } catch (e) { } };

/* D: o que fica para sempre (finais, falas ouvidas) e a partida em andamento (jogo). */
export const D = { v: 1, finais: {}, ouvidas: {}, jogo: null, em: 0 };
export const novo = () => ({ dia: 1, passo: 0, log: [], d: 0, r: 0, moto: 0, gato: 0, itens: [], f: {}, livres: {}, tradutor: 0 });
const bom = d => d && d.v === 1 && d.finais && typeof d.finais === 'object';
try { const d = JSON.parse(localStorage.getItem(CHAVE) || 'null'); if (bom(d)) Object.assign(D, d); } catch (e) { }
const conta = () => { try { const C = parent !== window && parent.ArcadiaConta; if (C && C.logado && C.logado() && C.api) return C; } catch (e) { } return null; };
let nuvem = 0;
export function salva(ja) {
  D.em = Date.now(); try { localStorage.setItem(CHAVE, JSON.stringify(D)); } catch (e) { }
  const C = conta(); if (!C) return; clearTimeout(nuvem);
  nuvem = setTimeout(() => { try { Promise.resolve(C.api('salvarNuvem', { chave: 'jogo:' + ID, valor: JSON.stringify(D) })).catch(() => { }); } catch (e) { } }, ja ? 0 : 6000);
}
export async function leNuvem() {
  const C = conta(); if (!C) return;
  try {
    const r = await Promise.race([C.api('lerNuvem', { chave: 'jogo:' + ID }), new Promise(k => setTimeout(() => k(null), 5000))]);
    let v = r && (r.valor ?? r); if (typeof v === 'string') v = JSON.parse(v); if (!bom(v)) return;
    Object.assign(D.finais, v.finais); Object.assign(D.ouvidas, v.ouvidas); if ((v.em || 0) > (D.em || 0) && v.jogo) D.jogo = v.jogo;
  } catch (e) { }
}
