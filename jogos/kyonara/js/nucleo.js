/* Ajustes, gravação e conversa com o site. */
export const ID = 'kyonara', VERSAO = '2.1.0', CHAVE = ID + ':dados';
export const lim = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, um = a => a[Math.random() * a.length | 0];
export const suave = t => { t = lim(t); return t * t * (3 - 2 * t); }, sino = t => t <= 0 || t >= 1 ? 0 : Math.sin(Math.PI * t);
export const toque = typeof matchMedia === 'function' && (matchMedia('(pointer: coarse)').matches || ('ontouchstart' in window && !matchMedia('(pointer: fine)').matches));
export const cfg = {
  musica: .8, voz: 1, sons: .8, calmo: typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches,
  nome: '',
};
try { Object.assign(cfg, JSON.parse(localStorage.getItem(ID + ':ajustes') || '{}')); } catch (e) { }
export const guardaCfg = () => { try { localStorage.setItem(ID + ':ajustes', JSON.stringify(cfg)); } catch (e) { } };
export const avisar = (evento, x) => { try { if (parent !== window) parent.postMessage({ fonte: 'arcadia-jogo', id: ID, evento, ...x }, '*'); } catch (e) { } };

/* D.fases[id] = { ok: já terminou, s: sorrisos (1 a 3), e: estrelas } */
export const D = { v: 2, fases: {}, minis: {}, venceu: 0, em: 0 };
const bom = d => d && d.v === 2 && d.fases && typeof d.fases === 'object';
try { const d = JSON.parse(localStorage.getItem(CHAVE) || 'null'); if (bom(d)) Object.assign(D, d); } catch (e) { }
const conta = () => { try { const C = parent !== window && parent.ArcadiaConta; if (C && C.logado && C.logado() && C.api) return C; } catch (e) { } return null; };
export function salva() {
  D.em = Date.now(); const t = JSON.stringify(D);
  try { localStorage.setItem(CHAVE, t); } catch (e) { }
  const C = conta(); if (C) try { Promise.resolve(C.api('salvarNuvem', { chave: 'jogo:' + ID, valor: t })).catch(() => { }); } catch (e) { }
}
export async function leNuvem() {
  const C = conta(); if (!C) return false;
  try {
    const r = await Promise.race([C.api('lerNuvem', { chave: 'jogo:' + ID }), new Promise(k => setTimeout(() => k(null), 5000))]);
    let v = r && (r.valor ?? r); if (typeof v === 'string') v = JSON.parse(v); if (!bom(v)) return false;
    for (const k in v.fases) { const a = D.fases[k] = D.fases[k] || { ok: 0, s: 0, e: 0 }, b = v.fases[k] || {}; for (const c of ['ok', 's', 'e']) a[c] = Math.max(+a[c] || 0, +b[c] || 0); }
    for (const k in v.minis || {}) D.minis[k] = Math.max(D.minis[k] || 0, +v.minis[k] || 0);
    D.venceu = Math.max(D.venceu, v.venceu || 0); return true;
  } catch (e) { return false; }
}
