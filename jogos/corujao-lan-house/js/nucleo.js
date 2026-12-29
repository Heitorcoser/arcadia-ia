/* O que todas as partes dividem: estado, ajustes, gravação e conversa com o site. */
export const ID = 'corujao-lan-house', VERSAO = '1.0.0', CHAVE = 'corujao-lan-house:dados'; window.VERSAO_JOGO = VERSAO;
export const J = { s: null, ui: null, bon: new Map(), tela: 'titulo', obra: null, foco: null, mini: null, pausas: new Set() }; if (new URLSearchParams(location.search).has('teste')) window.J = J;
export const cfg = { som: .8, musica: .5, q: -1, autoTroco: false, calmo: matchMedia('(prefers-reduced-motion: reduce)').matches, giro: 1 };
export const $ = s => document.querySelector(s), el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
export const lim = (v, a, b) => v < a ? a : v > b ? b : v, um = a => a[Math.random() * a.length | 0]; export const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const avisar = (evento, extra) => { try { parent.postMessage(Object.assign({ fonte: 'arcadia-jogo', id: ID, evento }, extra || {}), '*'); } catch (e) {} };
/* nada de gente nem de tela ligada dentro do arquivo salvo */
const FORA = new Set(['dono', 'reserva', 'tela', 'ocupado', '_tela', '_ah', 'luzTela']); export const enxuga = E => JSON.stringify(E, (k, v) => FORA.has(k) ? undefined : v);
const conta = () => { try { const C = parent && parent !== window && parent.ArcadiaConta; if (C && C.logado && C.logado() && C.api) return C; } catch (e) {} return null; };
let ultNuvem = 0; export function salva(ja) { if (!J.s || J.demo) return; const E = J.s.E; E.salvoEm = Date.now(); const t = enxuga(E); try { localStorage.setItem(CHAVE, t); } catch (e) {} if (ja || Date.now() - ultNuvem > 9e4) { const C = conta(); if (C) { ultNuvem = Date.now(); try { Promise.resolve(C.api('salvarNuvem', { chave: 'jogo:' + ID, valor: t })).catch(() => {}); } catch (e) {} } } }
export function le() { try { const t = localStorage.getItem(CHAVE); const E = t && JSON.parse(t); return E && E.v === 1 && Array.isArray(E.objs) ? E : null; } catch (e) { return null; } }
export async function leNuvem() { const C = conta(); if (!C) return null; try { const r = await Promise.race([C.api('lerNuvem', { chave: 'jogo:' + ID }), new Promise(k => setTimeout(() => k(null), 5000))]); let v = r && (r.valor ?? r); if (typeof v === 'string') v = JSON.parse(v); return v && v.v === 1 && Array.isArray(v.objs) ? v : null; } catch (e) { return null; } }
export const apaga = () => { try { localStorage.removeItem(CHAVE); } catch (e) {} const C = conta(); if (C) try { Promise.resolve(C.api('salvarNuvem', { chave: 'jogo:' + ID, valor: '' })).catch(() => {}); } catch (e) {} };
export const guardaCfg = () => { try { localStorage.setItem(CHAVE + ':ajustes', JSON.stringify(cfg)); } catch (e) {} }; try { Object.assign(cfg, JSON.parse(localStorage.getItem(CHAVE + ':ajustes') || '{}')); } catch (e) {}
