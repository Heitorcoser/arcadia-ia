/* O Avesso da Escola — base: progresso, ferramentas e o contrato das salas */
(function () {
'use strict';
const AV = window.AV = { ID: 'avesso-da-escola', VERSAO: '1.0.0', salas: {}, ordem: [] };
window.VERSAO_JOGO = AV.VERSAO;
AV.$ = (s, r) => (r || document).querySelector(s);
AV.cria = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
AV.limita = (v, a, b) => v < a ? a : v > b ? b : v;
AV.mistura = (a, b, t) => a + (b - a) * t;
AV.baralha = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
AV.sorteio = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
AV.num = (v, c) => v.toLocaleString('pt-BR', { maximumFractionDigits: c == null ? 0 : c, minimumFractionDigits: c == null ? 0 : c });
AV.avisar = (evento, extra) => { try { parent.postMessage(Object.assign({ fonte: 'arcadia-jogo', id: AV.ID, evento }, extra || {}), '*'); } catch (e) {} };

/* andares: parede, escuro, duas tintas, claro */
AV.ANDARES = [
  { n: 1, nome: 'Números que não cabem', pede: 0, p: '#e2552d', e: '#5e1512', a: '#ffcf4d', b: '#1c6b70', c: '#fff0d2' },
  { n: 2, nome: 'Os jogos por dentro', pede: 3, p: '#7a61b8', e: '#28194f', a: '#ffd24a', b: '#ff7a59', c: '#f4edff' },
  { n: 3, nome: 'Matemática torta', pede: 7, p: '#1a8480', e: '#08333a', a: '#ffb42e', b: '#f0705a', c: '#e6f5ea' },
  { n: 4, nome: 'O muito pequeno', pede: 12, p: '#eba929', e: '#5a2a0c', a: '#c73a2b', b: '#1d4d7c', c: '#fff3cd', ui: '#ffcf57' },
  { n: 5, nome: 'Coisas vivas', pede: 17, p: '#559a48', e: '#173d25', a: '#ff8557', b: '#ffd84a', c: '#eef7d6' },
  { n: 6, nome: 'Céu e tempo', pede: 23, p: '#2a4585', e: '#0e1a42', a: '#ffcd52', b: '#ef6d68', c: '#e4ecff' },
  { n: 7, nome: 'As fés do mundo', pede: 30, p: '#aa4470', e: '#451232', a: '#ffc25a', b: '#38a59e', c: '#ffecef' },
  { n: 8, nome: 'Máquinas e enganos', pede: 37, p: '#5a8fb1', e: '#17344b', a: '#f9d45c', b: '#d6473a', c: '#eff7fb' },
  { n: 9, nome: 'O que ninguém sabe', pede: 45, p: '#46305f', e: '#170e27', a: '#f3b740', b: '#58c2ad', c: '#eee4ff' }
];

/* sala: { id, andar, nome, larga, sobre, arte(k,W), vivo(k,W,t), niveis:[4], joga(J,nivel) } */
AV.PORTA = 70;
AV.total = () => AV.ordem.length * 4;
AV.sala = (id, o) => { o.id = id; AV.salas[id] = o; AV.ordem.push(id); };
AV.cheio = () => AV.luzes() >= AV.total();
AV.doAndar = n => AV.ordem.map(i => AV.salas[i]).filter(s => s.andar === n);

/* ---- progresso ---- */
const CHAVE = 'avesso-da-escola:dados', NUVEM = 'jogo:avesso-da-escola';
const novo = () => ({ v: 1, luz: {}, fichas: [], som: true, musica: true, calmo: false, viu: false, fim: 0, tent: {}, atualizado: 0 });
const D = AV.D = novo();
const veste = o => { Object.assign(D, novo(), o || {}); if (!Array.isArray(D.fichas)) D.fichas = []; if (!D.luz || typeof D.luz !== 'object') D.luz = {}; if (!D.tent) D.tent = {}; };
try { const o = JSON.parse(localStorage.getItem(CHAVE)); if (o && o.v === 1) veste(o); } catch (e) {}
let t1 = 0, t2 = 0;
const grava = () => { D.atualizado = Date.now(); try { localStorage.setItem(CHAVE, JSON.stringify(D)); } catch (e) {} };
const api = () => { try { const C = parent && parent !== window && parent.ArcadiaConta; if (C && C.logado && C.logado() && C.api) return C; } catch (e) {} return null; };
AV.salvar = () => { clearTimeout(t1); t1 = setTimeout(grava, 250); clearTimeout(t2); t2 = setTimeout(() => { const C = api(); if (C) C.api('salvarNuvem', { chave: NUVEM, valor: JSON.stringify(D) }).catch(() => {}); }, 5000); };
AV.salvarJa = () => { clearTimeout(t1); grava(); };
addEventListener('pagehide', AV.salvarJa); document.addEventListener('visibilitychange', () => { if (document.hidden) AV.salvarJa(); });
/* junta a nuvem com o aparelho: vale sempre o maior */
AV.sincronizar = async () => {
  const C = api(); if (!C) return false;
  try { const r = await C.api('lerNuvem', { chave: NUVEM }); if (r && r.valor) { const n = JSON.parse(r.valor); if (n && n.v === 1) { let m = false;
    for (const k in n.luz || {}) if (AV.salas[k] && (n.luz[k] | 0) > (D.luz[k] | 0)) { D.luz[k] = Math.min(4, n.luz[k] | 0); m = true; }
    for (const f of n.fichas || []) if (!D.fichas.includes(f)) { D.fichas.push(f); m = true; }
    if ((n.fim | 0) > D.fim) { D.fim = n.fim | 0; m = true; } if (n.viu && !D.viu) D.viu = true;
    if (m) AV.salvar(); return m; } } } catch (e) {}
  return false;
};
AV.zerar = () => { veste({ som: D.som, musica: D.musica, calmo: D.calmo }); AV.salvarJa(); const C = api(); if (C) C.api('salvarNuvem', { chave: NUVEM, valor: JSON.stringify(D) }).catch(() => {}); };
AV.luzes = id => id ? (D.luz[id] | 0) : AV.ordem.reduce((s, i) => s + (D.luz[i] | 0), 0);
AV.aberto = n => AV.luzes() >= AV.ANDARES[n - 1].pede;
AV.acende = (id, nivel) => { const antes = AV.luzes(id); if (nivel + 1 > antes) { D.luz[id] = nivel + 1; AV.salvar(); return true; } return false; };
AV.guardaFicha = f => { if (AV.FICHAS[f] && !D.fichas.includes(f)) { D.fichas.push(f); AV.salvar(); return true; } return false; };
})();
