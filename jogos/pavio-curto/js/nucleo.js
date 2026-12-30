/* Ajustes, gravação e conversa com o site. */
export const ID = 'pavio-curto', VERSAO = '1.0.0', CHAVE = ID + ':dados'; if (typeof window !== 'undefined') window.VERSAO_JOGO = VERSAO;
export const lim = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, um = l => l[Math.random() * l.length | 0];
const midia = q => typeof matchMedia === 'function' && matchMedia(q).matches;
export const toque = midia('(pointer: coarse)') || typeof window !== 'undefined' && 'ontouchstart' in window && !midia('(pointer: fine)');
export const cfg = { som: .9, musica: .6, calmo: midia('(prefers-reduced-motion: reduce)'), rapido: false, conta: true, leve: false, nome: '', bicho: 'caramelo', modo: 'tres' };
const guarda = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } }, le = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
{ const c = le(ID + ':ajustes'); if (c && typeof c === 'object') for (const k in cfg) if (typeof c[k] === typeof cfg[k]) cfg[k] = c[k]; }
export const guardaCfg = () => guarda(ID + ':ajustes', JSON.stringify(cfg));
export const avisar = (evento, x) => { try { if (parent !== window) parent.postMessage({ fonte: 'arcadia-jogo', id: ID, evento, ...x }, '*'); } catch (e) { } };
export const D = { v: 1, tutorial: 0, venceu: {}, partidas: 0, vitorias: 0, online: 0, em: 0 };
const bom = d => d && d.v === 1 && d.venceu && typeof d.venceu === 'object'; { const d = le(CHAVE); if (bom(d)) Object.assign(D, d); }
const conta = () => { try { const C = parent !== window && parent.ArcadiaConta; if (C && C.logado && C.logado() && C.api) return C; } catch (e) { } return null; };
export function salva() { D.em = Date.now(); const t = JSON.stringify(D); guarda(CHAVE, t); const C = conta(); if (C) try { Promise.resolve(C.api('salvarNuvem', { chave: 'jogo:' + ID, valor: t })).catch(() => { }); } catch (e) { } }
export async function leNuvem() {
  const C = conta(); if (!C) return false;
  try {
    const r = await Promise.race([C.api('lerNuvem', { chave: 'jogo:' + ID }), new Promise(k => setTimeout(() => k(null), 5000))]); let v = r && (r.valor ?? r); if (typeof v === 'string') v = JSON.parse(v); if (!bom(v)) return false;
    for (const k of ['tutorial', 'partidas', 'vitorias', 'online']) D[k] = Math.max(D[k], +v[k] || 0); for (const k in v.venceu) D.venceu[k] = Math.max(D.venceu[k] || 0, +v.venceu[k] || 0); return true;
  } catch (e) { return false; }
}
