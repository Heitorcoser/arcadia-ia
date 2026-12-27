/* Quase Infinito — o que a pessoa já descobriu: guarda no aparelho e, com conta, na nuvem da Arcádia */
(function () {
'use strict';
const QI = window.QI; QI.ID = 'quase-infinito'; window.VERSAO_JOGO = QI.VERSAO = '1.1.0';
QI.avisar = (evento, extra) => { try { parent.postMessage(Object.assign({ fonte: 'arcadia-jogo', id: QI.ID, evento }, extra || {}), '*'); } catch (e) {} };
const CHAVE = 'quase-infinito:dados', NUVEM = 'jogo:quase-infinito';
const novo = () => ({ v: 1, desc: QI.INICIO.slice(), inv: [], rec: {}, mesa: [], juntadas: 0, papel: 'amarelo', som: true, viola: true, calmo: false, viu: false, fim: false, atualizado: 0, conq: [], entregues: 0, enc: null, estampa: 'lisa', fixo: [] });
const D = QI.D = novo(); QI.tem = new Set(); QI.temInv = new Set();
const veste = o => { Object.assign(D, novo(), o); D.desc = [...new Set(QI.INICIO.concat(D.desc || []))].filter(i => QI.A[i]); D.inv = [...new Set(D.inv || [])].filter(k => typeof k === 'string'); QI.tem = new Set(D.desc); QI.temInv = new Set(D.inv); D.fixo = (D.fixo || []).filter(k => QI.tem.has(k) || QI.temInv.has(k)); if (!Array.isArray(D.conq)) D.conq = []; };
try { const o = JSON.parse(localStorage.getItem(CHAVE)); veste(o && o.v === 1 ? o : {}); } catch (e) { veste({}); }
let t1 = 0, t2 = 0;
const grava = () => { D.atualizado = Date.now(); try { localStorage.setItem(CHAVE, JSON.stringify(D)); } catch (e) { /* cheio: fica com as invenções mais novas */ try { localStorage.setItem(CHAVE, JSON.stringify(Object.assign({}, D, { inv: D.inv.slice(-20000) }))); } catch (e2) {} } };
const api = () => { try { const C = parent && parent !== window && parent.ArcadiaConta; if (C && C.logado && C.logado() && C.api) return C; } catch (e) {} return null; };
/* na nuvem vai um pacote menor: sem a mesa e com as invenções mais novas */
const pacote = () => { const o = Object.assign({}, D, { mesa: [], rec: {}, inv: [] }); let n = 0; for (let i = D.inv.length - 1; i >= 0 && n < 45000; i--) { n += D.inv[i].length + 3; o.inv.unshift(D.inv[i]); } o.totalInv = D.inv.length; return JSON.stringify(o); };
QI.salvar = () => { clearTimeout(t1); t1 = setTimeout(grava, 350); clearTimeout(t2); t2 = setTimeout(() => { const C = api(); if (C) C.api('salvarNuvem', { chave: NUVEM, valor: pacote() }).catch(() => {}); }, 6000); };
QI.salvarJa = () => { clearTimeout(t1); grava(); };
addEventListener('pagehide', QI.salvarJa); document.addEventListener('visibilitychange', () => { if (document.hidden) QI.salvarJa(); });
/* junta o que está na nuvem com o que está aqui: nada se perde */
QI.sincronizar = async () => {
  const C = api(); if (!C) return false;
  try { const r = await C.api('lerNuvem', { chave: NUVEM }); if (r && r.valor) { const n = JSON.parse(r.valor); if (n && n.v === 1) { const a = D.desc.length, b = D.inv.length; for (const i of n.desc || []) if (QI.A[i] && !QI.tem.has(i)) { QI.tem.add(i); D.desc.push(i); } for (const k of n.inv || []) if (!QI.temInv.has(k)) { QI.temInv.add(k); D.inv.push(k); } D.juntadas = Math.max(D.juntadas, n.juntadas || 0); D.entregues = Math.max(D.entregues || 0, n.entregues || 0); for (const c of n.conq || []) if (!D.conq.includes(c)) D.conq.push(c); if (D.desc.length > a || D.inv.length > b) { QI.salvar(); return true; } } } } catch (e) {}
  return false;
};
QI.nomeDaPessoa = () => { try { const C = parent.ArcadiaConta, i = C && C.infoJogo && C.infoJogo(); if (i && i.logado && i.nome) return String(i.nome).slice(0, 24); } catch (e) {} return ''; };
QI.zerar = () => { const c = { papel: D.papel, som: D.som, viola: D.viola, calmo: D.calmo, viu: true }; veste(c); QI.salvarJa(); const C = api(); if (C) C.api('salvarNuvem', { chave: NUVEM, valor: pacote() }).catch(() => {}); };
/* registra um resultado. Devolve 'nova', 'invento' ou '' (já tinha) */
QI.registra = (n, a, b) => {
  const k = QI.chave(n); D.juntadas++;
  if (QI.ehMao(n)) { if (a && b) { const p = [QI.chave(a), QI.chave(b)].sort().join('+'), l = D.rec[k] || (D.rec[k] = []); if (l.length < 12 && !l.includes(p)) l.push(p); } if (QI.tem.has(k)) { QI.salvar(); return ''; } QI.tem.add(k); D.desc.push(k); QI.salvar(); return 'nova'; }
  if (QI.temInv.has(k)) { QI.salvar(); return ''; } QI.temInv.add(k); D.inv.push(k); QI.salvar(); return 'invento';
};
/* papéis: cada um abre com um tanto de descobertas */
QI.PAPEIS = [['amarelo', '#e9c873', 0], ['azul', '#a3cbd1', 30], ['rosa', '#e8aea0', 80], ['verde', '#b1ca98', 160], ['cru', '#efe5cf', 300], ['lilás', '#c3b2d6', 500], ['laranja', '#ea9f5e', 700], ['ouro velho', '#cfa64a', 865], ['menta', '#a9d3bf', 1000], ['prata', '#cdd0cc', 1244]];
QI.corPapel = () => (QI.PAPEIS.find(p => p[0] === D.papel) || QI.PAPEIS[0])[1];
/* dica: uma receita que a pessoa já consegue fazer e ainda não fez */
QI.dica = () => {
  const boas = [], seg = [], tem = QI.tem;
  for (const [p, r] of QI.REC) { if (tem.has(r)) continue; const i = p.indexOf('+'), a = p.slice(0, i), b = p.slice(i + 1); if (tem.has(a) && tem.has(b)) (QI.A[r].cap === 'Segredos' ? seg : boas).push([a, b, r]); }
  if (!boas.length || (seg.length && Math.random() < .08)) { const l = [...tem].filter(i => QI.A[i].z); for (const x of l) for (const y of l) { const z = QI.A[x].z + QI.A[y].z; if (z <= 118 && !tem.has(QI.EL[z]) && !QI.REC.has(x < y ? x + '+' + y : y + '+' + x)) { if (!seg.length || Math.random() < .8) return [x, y, QI.EL[z]]; } } }
  const l = boas.length ? boas : seg; if (!l.length) return null;
  /* prefere o que abre mais portas */
  let m = null, q = -1; for (let i = 0; i < 5; i++) { const c = l[Math.random() * l.length | 0]; let s = 0; for (const p of QI.REC.keys()) if (p.startsWith(c[2] + '+') || p.endsWith('+' + c[2])) s++; if (s > q) { q = s; m = c; } } return m;
};
})();
