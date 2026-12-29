/* Lê o roteiro e conduz a história: falas, escolhas, o Tradutor, noites livres e o final. */
import { D, cfg, salva, novo, lim, el, botao, espera, avisar } from './nucleo.js'; import { som } from './som.js'; import { palco } from './palco.js'; import { FALAS } from './falas.js'; import { GRAVADAS } from './gravadas.js'; import { DIAS, LIVRES } from './roteiro.js'; import { mini, abandona } from './minis.js'; import { ICONES, telaLivre, cartaoDia, telaFinal } from './telas.js';
const $ = id => document.getElementById(id), F = $('fala'), O = $('escolhas'), nome = F.querySelector('.nome'), jp = F.querySelector('.jp'), pt = F.querySelector('.pt'), denovo = F.querySelector('.denovo');
/* ---------- leitura ---------- */
const EF = s => { const e = { d: 0, r: 0, f: [] }; for (const m of (s || '').trim().split(/\s+/)) { let q; if ((q = m.match(/^([dr])([+-]\d+)$/))) e[q[1]] += +q[2]; else if ((q = m.match(/^f:(\w+)$/))) e.f.push(q[1]); } return e; };
export function leCena(txt) {
  const L = txt.split('\n').filter(l => l.trim()).map(l => [l.match(/^ */)[0].length, l.trim()]); let i = 0;
  const bloco = rec => {
    const N = []; while (i < L.length && L[i][0] >= rec) {
      const [, l] = L[i++], filhos = () => i < L.length && L[i][0] > rec ? bloco(L[i][0]) : []; let m;
      if (l.startsWith('/se ')) { const n = { k: 'se', c: l.slice(4), sim: filhos(), nao: [] }; if (i < L.length && L[i][0] === rec && L[i][1] === '/senao') { i++; n.nao = filhos(); } N.push(n); }
      else if (l[0] === '/') { const a = l.slice(1).split(/\s+/); N.push({ k: 'cmd', n: a[0], a: a.slice(1) }); }
      else if ((m = l.match(/^@(\d{2,3})\s*(\w*)/))) N.push({ k: '@', id: m[1], ...(/^(semela|abafada)?$/.test(m[2]) ? { modo: m[2] } : { cara: m[2] }) });
      else if (l[0] === '?' || l[0] === '!') { const n = { k: l[0], p: l.slice(1).trim(), op: [] }; while (i < L.length && L[i][0] === rec && /^[-*~]/.test(L[i][1])) { const q = L[i++][1]; if (q[0] === '~') n[q[1]] = q.slice(2).trim(); else { const [t, e] = q.slice(1).split('|'); n.op.push({ t: t.trim(), e: EF(e), certa: q[0] === '*', f: filhos() }); } } N.push(n); }
      else if ((m = l.match(/^S (\w+): (.*)/))) N.push({ k: 'S', cara: m[1], t: m[2] }); else if ((m = l.match(/^O ([^:]+): (.*)/))) N.push({ k: 'O', nome: m[1], t: m[2] });
      else if (l[0] === 'V' || l[0] === 'N') N.push({ k: l[0], t: l.slice(2) }); else throw new Error('roteiro? ' + l);
    } return N;
  }; return bloco(0);
}
export const SEC = {}; for (const p of DIAS.split(/\n(?=# )/)) { const q = p.trim(); if (!q) continue; const [c, ...r] = q.split('\n'), h = c.slice(2).split('|').map(x => x.trim()); SEC[h[0]] = { dia: h[1], titulo: h[2], cena: leCena(r.join('\n')) }; }
export const LIV = {}; for (const k in LIVRES) LIV[k] = LIVRES[k].cenas.map(leCena);
/* ---------- estado ---------- */
export let E = novo(); let vez = 0, alvo = 0, passo = 0, il = 0, solta = null, larga = null, ultima = null, musica = null, cen = null; export const conversa = [];
const MAXD = 110; export const nivel = () => lim(.07 + E.d / MAXD * .93); class Saiu extends Error { }
const rapido = () => palco.rapido;
const gesto = () => new Promise((ok, no) => { solta = ok; larga = no; });
export const sai = () => { vez++; abandona(); larga?.(new Saiu()); som.cala(); som.silencia(); esconde(); palco.rapido = false; };
const vale = v => { if (v !== vez) throw new Saiu(); };
function esconde() { F.hidden = O.hidden = true; O.textContent = ''; palco.S.afasta = 0; palco.digitando(false); }
/* conta um passo; ao voltar para uma partida salva, corre até onde parou */
function anota(x) { passo++; if (rapido()) { if (passo >= alvo) chega(); return; } const J = D.jogo; if (!J) return; J.passo = passo; if (x !== undefined) J.log.push(x); il = J.log.length; salva(); }
function chega() { palco.rapido = false; if (cen) palco.lugar(...cen); if (musica) som.musica(musica); palco.gira(nivel()); }
const doLog = () => { const v = D.jogo.log[il++]; anota(); return v; };
/* ---------- fala ---------- */
const pula = () => { if (solta && !F.hidden) { const s = solta; solta = null; s(); } };
F.onclick = e => { if (e.target !== denovo) pula(); }; denovo.onclick = e => { e.stopPropagation(); if (ultima) { som.liga(); som.diz(ultima.id, ultima.modo); } };
export const avanca = pula, podeAvancar = () => !!solta && !F.hidden;
async function mostra({ tipo, quem, texto, jpt, id, modo, cara }) {
  if (id && !GRAVADAS.has(id)) id = undefined; /* ainda sem áudio: fica só o texto */
  if (rapido()) { if (cara) palco.S.cara = cara; conversa.push([quem || '', texto, id]); anota(); return; } const v = vez;
  O.hidden = true; O.textContent = ''; F.hidden = false; F.className = tipo; nome.textContent = quem || ''; jp.textContent = cfg.jp && jpt ? jpt : ''; jp.hidden = !jp.textContent; denovo.hidden = !id; ultima = id ? { id, modo } : null; if (cara) palco.cara(cara); conversa.push([quem || '', texto, id]); if (conversa.length > 90) conversa.shift();
  let f = null; if (id) { f = som.diz(id, modo); D.ouvidas[id] = 1; }
  const boca = !id && tipo === 'ela'; palco.digitando(boca); const G = [...texto]; pt.textContent = ''; const a = el('span'), b = el('s'); pt.append(a, b); let n = 0, fim = false; const t0 = performance.now(), vel = 46;
  const tira = () => { fim = true; a.textContent = texto; b.textContent = ''; palco.digitando(false); F.classList.add('pronta'); };
  const passa = () => { if (fim || v !== vez) return; n = (performance.now() - t0) / 1000 * vel | 0; if (n >= G.length || cfg.calmo) return tira(); a.textContent = G.slice(0, n).join(''); b.textContent = G.slice(n).join(''); requestAnimationFrame(passa); }; passa();
  for (; ;) {
    const g = gesto(); let to; if (cfg.auto) { const ver = () => { if (v !== vez || solta === null) return; if (fim && !som.falando && performance.now() - t0 > 900 + G.length * 52) { pula(); } else to = setTimeout(ver, 180); }; to = setTimeout(ver, 300); }
    await g; clearTimeout(to); vale(v); if (!fim) { tira(); continue; } break;
  }
  if (id) som.cala(); som.toca('papel', .22); F.classList.remove('pronta'); anota();
}
/* ---------- escolhas ---------- */
function opcoes(L, voc) { return new Promise((ok, no) => { larga = no; const bs = L.map((t, i) => botao(t, 'op' + (voc ? ' voc' : ''), () => { som.toca('toque'); ok(i); })); O.append(...bs); }); }
const mistura = n => { const a = [...Array(n).keys()]; let s = (E.dia * 131 + passo * 17) % 9973; for (let i = n - 1; i > 0; i--) { s = (s * 7919 + 13) % 9973; const j = s % (i + 1);[a[i], a[j]] = [a[j], a[i]]; } return a; };
function efeito(e) { E.d = Math.max(0, E.d + e.d); E.r = Math.max(0, E.r + e.r); for (const f of e.f) E.f[f] = 1; if (rapido()) return; if (e.d > 0) { palco.sobe('d', e.d); som.toca('coracao', .8); } if (e.r > 0) palco.sobe('r', e.r); if (e.r > 0 && e.d <= 0) som.toca('estrela', .5); palco.gira(nivel()); }
async function escolha(n) {
  let i; if (rapido()) i = doLog(); else {
    const v = vez, ord = mistura(n.op.length); F.hidden = true; O.textContent = ''; O.className = 'lado'; O.hidden = false; palco.S.afasta = 1; if (n.p) O.append(el('div', 'perg', n.p)); i = ord[await opcoes(ord.map(k => n.op[k].t))]; vale(v); esconde(); anota(i);
  } const o = n.op[i]; conversa.push(['Você', o.t]); efeito(o.e); return roda(o.f);
}
const PEGO = [['@', '06'], ['@', '245'], ['@', '25'], ['@', '246'], ['@', '247']];
async function tradutor(n) {
  let i, pego = false; if (rapido()) { i = doLog(); if (i > 9) { i -= 10; pego = true; } } else {
    const v = vez; F.hidden = true; O.textContent = ''; O.className = 'lado'; O.hidden = false; palco.S.afasta = 1; O.append(el('div', 'perg', n.p || 'O que ela quis dizer?')); const P = el('div', 'pistas'), dica = el('div', 'dica', E.tradutor ? 'Tradutor de tsundere: espie dois sinais. No terceiro, ela percebe.' : 'Ela nunca diz direto. Espie os sinais do corpo dela e traduza. Dois passam. No terceiro, ela percebe.'); let k = 0; O.append(P, dica);
    for (const [q, t] of [['o', 'Orelha'], ['m', 'Mão'], ['l', 'Olhar']]) { const b = botao('', 'pista', () => { if (b.classList.contains('vista')) { dica.textContent = n[q]; return; } b.classList.add('vista'); dica.textContent = n[q]; k++; som.toca('papel', .5); if (k === 3) { pego = true; som.toca('flagra', .6); palco.cara('flagrada'); dica.textContent = n[q] + ' (Ela percebeu você olhando!)'; } }); b.innerHTML = ICONES[q]; b.append(el('span', '', t)); P.append(b); }
    const ord = mistura(n.op.length); i = ord[await opcoes(ord.map(x => n.op[x].t), true)]; vale(v); esconde(); anota(i + (pego ? 10 : 0));
  }
  const o = n.op[i]; E.tradutor++; conversa.push(['Tradução', o.t]);
  if (o.certa) { E.f.certas = (E.f.certas || 0) + 1; if (!rapido()) som.toca('certo', .7); efeito({ d: pego ? 1 : 2, r: pego ? 1 : 2, f: [] }); } else if (!rapido()) som.toca('errado', .5);
  if (pego) { const q = PEGO[E.f.pego % PEGO.length || 0]; E.f.pego = (E.f.pego || 0) + 1; await fala({ id: q[1] }); }
  return roda(o.f);
}
const fala = ({ id, modo, cara }) => { const f = FALAS[id]; if (modo === 'abafada') return mostra({ tipo: 'ela', quem: 'Shizuka', texto: '(estrondo) ...S-se não ouviu, deixa pra lá!', jpt: '……ドーン！……き、きこえなかったなら、もういい！', id, modo, cara: f[2] }); return mostra({ tipo: 'ela', quem: modo === 'semela' ? '???' : 'Shizuka', texto: f[1], jpt: f[0], id, modo, cara: cara || f[2] }); };
/* ---------- minijogos ---------- */
async function joga(n, a) {
  let r; if (rapido()) { const x = doLog(); r = { estrelas: x % 10, venceu: x >= 10 }; } else { const v = vez; esconde(); palco.S.hud = false; r = await mini(n, a, E); vale(v); palco.S.hud = true; anota(r.estrelas + (r.venceu ? 10 : 0)); }
  E.estrelas = r.estrelas; E.venceu = r.venceu; const s = r.estrelas; if (n === 'torque') { E.moto = Math.min(100, E.moto + 9 + s * 4); efeito({ d: 0, r: s > 1 ? 1 : 0, f: [] }); } else if (n !== 'partida') efeito({ d: s > 1 ? 2 : 1, r: n === 'cha' || n === 'gato' ? 1 : 0, f: [] });
}
const cond = c => { let m; if ((m = c.match(/^(\w+)>=(\d+)$/))) return (E[m[1]] || 0) >= +m[2]; return !!(E[c] ?? E.f[c]); };
const estMoto = () => E.moto >= 60 ? 2 : E.moto >= 22 ? 1 : 0;
export function qualFinal() { const d = E.d / MAXD, r = E.r / MAXR; if (E.gato >= 4) return 'parafuso'; if (d + r < .85) return 'cedo'; if (E.f.apoia && r > d * .9) return 'equipe'; return E.moto >= 60 ? 'morar' : 'dentes'; } const MAXR = 120;
/* ---------- a história anda ---------- */
async function roda(N) {
  for (const n of N) {
    let r; const v = vez; switch (n.k) {
      case 'N': await mostra({ tipo: 'conta', texto: n.t }); break; case 'V': await mostra({ tipo: 'voce', quem: 'Você', texto: n.t }); break; case 'O': await mostra({ tipo: 'outro', quem: n.nome, texto: n.t }); break;
      case 'S': await mostra({ tipo: 'ela', quem: 'Shizuka', texto: n.t, cara: n.cara }); break; case '@': await fala(n); break;
      case 'se': r = await roda(cond(n.c) ? n.sim : n.nao); break; case '?': r = await escolha(n); break; case '!': r = await tradutor(n); break; case 'cmd': r = await comando(n.n, n.a); break;
    } vale(v); if (r) return r;
  }
}
async function comando(n, a) {
  switch (n) {
    case 'lugar': cen = [a[0], a[1], a[0] === 'oficina' ? estMoto() : -1]; if (!rapido()) { F.hidden = true; await palco.lugar(...cen); } break;
    case 'musica': musica = a[0]; if (!rapido()) som.musica(a[0]); break; case 'entra': palco.S.cara = 'normal'; palco.entra(a[0], a[1]); break; case 'some': palco.some(); break; case 'pose': palco.pose(a[0], a[1]); break;
    case 'item': if (!E.itens.includes(a[0])) E.itens.push(a[0]); palco.S.itens = E.itens; if (!rapido()) { F.hidden = true; som.toca('estrela', .7); palco.mostra(a[0]); await espera(cfg.calmo ? 900 : 1900); palco.solta(); } break;
    case 'marca': E.f[a[0]] = 1; break; case 'fogos': palco.fogos(!rapido() || true); break; case 'semfogos': palco.fogos(false); break; case 'mini': return joga(a[0], a[1]);
    case 'livre': return livre(); case 'ir': return roda(SEC[a[0]].cena); case 'desfecho': { const q = qualFinal(); return roda(SEC[q].cena); } case 'fim': return fim(a[0]); default: throw new Error('comando? ' + n);
  }
}
async function livre() {
  let k; if (rapido()) k = doLog(); else { const v = vez; esconde(); palco.S.hud = false; som.musica('casa'); k = await Promise.race([telaLivre(E, estMoto()), new Promise((_, no) => { larga = no; })]); vale(v); palco.S.hud = true; anota(k); }
  const i = E.livres[k] || 0; E.livres[k] = i + 1; efeito({ d: { oficina: 2, cozinha: 3, gato: 1, passeio: 3, espaco: 0 }[k], r: { oficina: 1, cozinha: 0, gato: 1, passeio: 0, espaco: 5 }[k], f: [] }); if (k === 'oficina') E.moto = Math.min(100, E.moto + 5); if (k === 'gato') E.gato++; return roda(LIV[k][i]);
}
async function fim(id) { esconde(); palco.S.hud = false; const nova = !D.finais[id]; D.finais[id] = (D.finais[id] || 0) + 1; const J = D.jogo; D.jogo = null; salva(true); avisar('concluido', { final: id }); avisar('fim', { final: id }); const v = vez; await telaFinal(id, E, nova); vale(v); D.ultimo = J ? id : id; return 'fim'; }
const copia = o => JSON.parse(JSON.stringify(o));
export async function comeca(doZero) {
  const v = ++vez; conversa.length = 0; if (doZero || !D.jogo) { const b = novo(); D.jogo = { dia: 1, base: b, passo: 0, log: [] }; salva(); }
  try {
    for (; ;) {
      const J = D.jogo; E = copia(J.base); E.dia = J.dia; alvo = J.passo; passo = 0; il = 0; cen = null; musica = null; palco.rapido = alvo > 0; palco.S.itens = E.itens; palco.S.hud = true; palco.some(); palco.S.a = 0; palco.S.afasta = 0; palco.S.d = palco.S.dm = nivel(); const s = SEC[J.dia]; som.prepara(s.cena.flatMap(function q(n) { return n.k === '@' ? (GRAVADAS.has(n.id) ? [n.id] : []) : [...(n.sim || []), ...(n.nao || []), ...(n.op || []).flatMap(o => o.f)].flatMap(q); }));
      $('dia').textContent = 'Dia ' + J.dia + ' · ' + s.dia; $('pausa').hidden = false; $('dia').hidden = false; if (!rapido()) { $('dia').hidden = true; await Promise.race([cartaoDia(J.dia, s.dia, s.titulo), new Promise((_, no) => { larga = no; })]); vale(v); $('dia').hidden = false; }
      const r = await roda(s.cena); vale(v); palco.rapido = false; if (r === 'fim') return 'fim'; esconde(); const b = copia(E); D.jogo = { dia: J.dia + 1, base: b, passo: 0, log: [] }; salva(true); avisar('progresso', { dia: J.dia + 1 });
    }
  } catch (e) { palco.rapido = false; if (e instanceof Saiu) return 'saiu'; throw e; } finally { if (v === vez) { esconde(); $('pausa').hidden = $('dia').hidden = true; palco.S.hud = false; } }
}
