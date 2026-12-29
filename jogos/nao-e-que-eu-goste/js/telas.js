/* Título, pausa, ajustes, dicionário, finais e créditos. */
import { D, cfg, guardaCfg, salva, el, botao, VERSAO } from './nucleo.js'; import { som } from './som.js'; import { palco, imagem } from './palco.js'; import { FALAS, CREDITO_VOZ } from './falas.js'; import { GRAVADAS } from './gravadas.js'; import { LIVRES, FINAIS, DICAS } from './roteiro.js';
const T = document.getElementById('tela'), sv = (p, v = '0 0 40 40') => `<svg viewBox="${v}" aria-hidden="true">${p}</svg>`;
const st = 'fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"';
export const ICONES = {
  o: sv(`<path ${st} d="M13 34c-3-5-4-9-4-15C9 11 14 5 21 5s11 5 11 11c0 7-6 8-7 13-1 4-4 6-7 5"/><path ${st} d="M16 18c0-4 2-6 5-6s5 2 5 5-4 4-5 7"/>`),
  m: sv(`<path ${st} d="M12 21V10a2.5 2.5 0 0 1 5 0v8V7a2.5 2.5 0 0 1 5 0v11-9a2.5 2.5 0 0 1 5 0v10-6a2.5 2.5 0 0 1 5 0v11c0 8-4 12-10 12-7 0-9-4-14-12-2-4 2-5 4-3z"/>`),
  l: sv(`<path ${st} d="M3 20c5-8 11-11 17-11s12 3 17 11c-5 8-11 11-17 11S8 28 3 20z"/><circle cx="20" cy="20" r="6" fill="currentColor"/>`),
  moto: sv('<circle cx="10" cy="28" r="7" fill="none" stroke="#2b1a2e" stroke-width="3.4"/><circle cx="31" cy="28" r="7" fill="none" stroke="#2b1a2e" stroke-width="3.4"/><path d="M10 28l5-9h11l5 9M26 19l-2-8h-4" fill="none" stroke="#2b1a2e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 19c1-5 10-6 13-1l-3 5H15z" fill="#c8323a"/><path d="M5 17h10" stroke="#6b4a3a" stroke-width="4.4" stroke-linecap="round"/>'),
  panela: sv('<path d="M5 19h24l-2 12c-1 3-3 4-5 4H12c-2 0-4-1-5-4z" fill="#3f4a5a"/><path d="M29 21h8" stroke="#a4623f" stroke-width="5" stroke-linecap="round"/><path d="M6 19c2-7 20-7 22 0z" fill="#f0b45a"/><path d="M12 9q3-3 0-6M20 9q3-3 0-6" stroke="#c8323a" stroke-width="2.6" fill="none" stroke-linecap="round"/>'),
  gato: sv('<path d="M6 36C5 24 7 20 8 6l7 6h10l7-6c1 14 3 18 2 30z" fill="#2f2b3a"/><path d="M20 15l5 10c3 7-1 9-5 9s-8-2-5-9z" fill="#f7f1e8"/><circle cx="13.5" cy="20" r="2.6" fill="#ffd24a"/><circle cx="26.5" cy="20" r="2.6" fill="#ffd24a"/><path d="M18 26h4l-2 2.4z" fill="#e58a8f"/>'),
  rua: sv('<path d="M13 37L18 4h4l5 33z" fill="#5a5878"/><path d="M20 8v5M20 18v6M20 29v7" stroke="#ffe08a" stroke-width="2.4"/><circle cx="31" cy="11" r="6" fill="#f08a6a"/><path d="M3 37h34" stroke="#2f8f8a" stroke-width="4" stroke-linecap="round"/>'),
  livro: sv('<path d="M20 10c-4-4-10-4-16-3v24c6-1 12-1 16 3 4-4 10-4 16-3V7c-6-1-12-1-16 3z" fill="#8d78b8"/><path d="M20 10v24" stroke="#2b1a2e" stroke-width="2.4"/><path d="M8 14h7M8 20h7M25 14h7M25 20h7" stroke="#f7ecd9" stroke-width="2.4" stroke-linecap="round"/>'),
};
export const estrelas = n => { const d = el('div', 'estrelas'); d.setAttribute('role', 'img'); d.setAttribute('aria-label', n + ' de 3 estrelas'); d.innerHTML = [0, 1, 2].map(i => sv(`<path d="M20 4l5 10.5 11.5 1.4-8.5 7.8 2.3 11.4L20 29.400l-10.300 5.700L12 23.700 3.500 15.900 15 14.500z" fill="${i < n ? '#f0b45a' : '#d9c4a4'}" stroke="${i < n ? '#a8621f' : '#b9a284'}" stroke-width="2" stroke-linejoin="round"/>`)).join(''); return d; };
const abre = (cls, fecha) => { const t = el('div', 'tela ' + cls), d = el('div'); t.append(d); T.append(t); const f = () => { t.remove(); fecha?.(); }; t.fecha = f; d.fecha = f; return d; };
export const topo = () => T.lastElementChild; export const limpa = () => { T.textContent = ''; };
const cab = (d, h) => { d.append(botao('Voltar', 'volta', () => { som.toca('papel', .4); d.fecha(); }), el('h1', '', h)); };
/* ---------- título ---------- */
const TOQUES = ['22', '29', '25', '06', '26', '08', '23', '30']; let itoque = 0;
export function titulo(jogar) {
  limpa(); palco.lugar('sala', 'tarde'); palco.entra('cruzada', 'jaqueta'); palco.cara('emburrada'); palco.S.hud = false; palco.S.afasta = -.95; som.musica('casa');
  const t = el('div', 'titulo'), cima = el('div'), baixo = el('div', 'acoes'); const h = el('h1', 'logo'); h.style.margin = 0; h.innerHTML = 'Não é que eu <em>goste</em> de você!<small>Catorze dias com a Shizuka</small>'; cima.append(h); const J = D.jogo, ir = z => { som.liga(); som.toca('firme', .7); limpa(); jogar(z); };
  if (J) baixo.append(botao('Continuar: dia ' + J.dia, 'bt', () => ir(false))); const nb = botao(J ? 'Começar de novo' : 'Começar', 'bt' + (J ? ' b' : ''), () => { if (!J) return ir(true); const d = abre('papel'); d.append(el('h2', '', 'Começar do dia 1?'), el('p', '', 'A partida do dia ' + J.dia + ' some. Finais e dicionário ficam.'), botao('Começar de novo', 'bt', () => ir(true)), botao('Voltar', 'bt b', () => d.fecha())); }); baixo.append(nb);
  const par = el('div', 'par'); for (const [n, f] of [['Finais', album], ['Dicionário', dicionario], ['Ajustes', ajustes]]) par.append(botao(n, 'bt', () => { som.liga(); som.toca('papel', .5); f(); })); baixo.append(par, botao('Créditos', 'pe', () => { creditos(); })); baixo.lastChild.style.minHeight = '40px'; t.append(cima, baixo); T.append(t);
  /* cutucar a Shizuka no título */
  t.onclick = e => { if (e.target !== t) return; som.liga(); if (som.falando) return; const id = TOQUES[itoque++ % TOQUES.length]; palco.cara(FALAS[id][2]); if (id === '22') palco.vira(); som.diz(id); };
}
/* ---------- pausa e ajustes ---------- */
export function pausa({ mini, sair, pular, conversa }) {
  const d = abre('papel'); d.append(el('h2', '', 'Pausa'), botao('Continuar', 'bt', () => d.fecha())); if (mini) d.append(botao('Pular este minijogo', 'bt b', () => { d.fecha(); pular(); })); else d.append(botao('Reler a conversa', 'bt b', () => leConversa(conversa)));
  d.append(botao('Ajustes', 'bt b', ajustes), botao('Salvar e sair', 'bt b', () => { limpa(); sair(); }), el('p', '', 'O jogo salva sozinho a cada fala.')); return d;
}
function leConversa(L) { const d = abre('papel conversa'); d.append(botao('Voltar', 'volta', () => d.fecha()), el('h2', '', 'Conversa')); for (const [q, t] of L.slice(-60)) { const p = el('p'); if (q) p.append(el('b', '', q)); p.append(t); d.append(p); } d.parentNode.scrollTop = 1e6; }
export function ajustes() {
  const d = abre('papel'); d.append(el('h2', '', 'Ajustes')); const li = (n, i) => { const l = el('label', 'linha'); l.append(el('span', '', n), i); d.append(l); };
  for (const [k, n] of [['voz', 'Voz dela'], ['musica', 'Música'], ['sons', 'Sons']]) { const i = el('input'); i.type = 'range'; i.min = 0; i.max = 1; i.step = .05; i.value = cfg[k]; i.oninput = () => { cfg[k] = +i.value; som.volumes(); guardaCfg(); }; i.onchange = () => { som.liga(); if (k === 'voz') som.diz('29'); if (k === 'sons') som.toca('certo'); }; li(n, i); }
  const l = el('input'); l.type = 'range'; l.min = .85; l.max = 1.4; l.step = .05; l.value = cfg.letra; l.oninput = () => { cfg.letra = +l.value; guardaCfg(); }; li('Tamanho da letra', l);
  for (const [k, n] of [['jp', 'Mostrar o japonês'], ['auto', 'Avançar sozinho'], ['calmo', 'Menos movimento']]) { const i = el('input'); i.type = 'checkbox'; i.checked = cfg[k]; i.onchange = () => { cfg[k] = i.checked; guardaCfg(); }; li(n, i); }
  d.append(botao('Pronto', 'bt', () => d.fecha()));
}
/* ---------- coleção ---------- */
export function album() {
  const d = abre(''); cab(d, 'Finais'); const n = Object.keys(FINAIS).filter(k => D.finais[k]).length; d.append(el('p', '', n + ' de 5 encontrados.')); const g = el('div', 'finais'); for (const k in FINAIS) { const [t, s, f] = FINAIS[k], q = el('div', 'final' + (D.finais[k] ? '' : ' falta')); if (D.finais[k]) { const i = el('img'); i.src = 'img/' + f + '.webp?v=' + VERSAO; i.alt = ''; q.append(i); } else q.append(el('div', 'int', '?')); const x = el('div'); x.append(el('b', '', D.finais[k] ? t : 'Ainda não'), D.finais[k] ? s : 'Pista: ' + DICAS[k]); q.append(x); g.append(q); } d.append(g);
}
export function dicionario() {
  const d = abre(''); cab(d, 'Dicionário tsunderês'); const K = Object.keys(FALAS).filter(k => GRAVADAS.has(k)).sort((a, b) => a - b), n = K.filter(k => D.ouvidas[k]).length; d.append(el('p', '', n + ' de ' + K.length + ' falas ouvidas. Toque para ouvir de novo.'));
  for (const k of K) { const [j, p] = FALAS[k], tem = D.ouvidas[k], b = botao('', 'verbete', () => { som.liga(); som.diz(k); }); b.disabled = !tem; const s = el('span'); const a = el('span', 'jp', tem ? j : '……'); a.lang = 'ja'; s.append(a, el('span', 'pt', tem ? p : 'Você ainda não ouviu')); b.append(el('i'), s); d.append(b); }
}
export function creditos() {
  const d = abre(''); cab(d, 'Créditos'); for (const [h, L] of [['Ideia e direção', ['Heitorcoser']], ['História, desenho, música e programação', ['Claude (Anthropic)', 'Desenho e música feitos por código, sem imagem ou música pronta.']], ['Voz da Shizuka', [CREDITO_VOZ]], ['Homenagem', ['Aos nuggets, e ao amigo que não vive sem eles.']], ['Letra', ['Zen Maru Gothic, de Yoshimichi Ohira (licença SIL OFL 1.1)']], ['Personagens', ['Shizuka Kanda tem 25 anos. Ela, o Parafuso e todas as lojas deste jogo são inventados.']], ['Versão', [VERSAO]]]) { d.append(el('h2', '', h)); for (const x of L) d.append(el('p', '', x)); }
}
/* ---------- dia, noite livre, final ---------- */
export const cartaoDia = (n, dia, t) => new Promise(ok => { som.toca('papel', .8); const c = el('div', 'cartao'), f = el('div', 'folhinha'); f.append(el('b', '', dia), el('span', '', String(n))); c.append(f, el('h1', '', t), el('p', '', n === 14 ? 'Último dia' : n === 13 ? 'Falta 1 dia' : 'Faltam ' + (14 - n) + ' dias')); let foi = 0; const s = () => { if (foi) return; foi = 1; c.remove(); ok(); }; c.onclick = s; c.avanca = s; T.append(c); setTimeout(s, 3600); });
export const telaLivre = (E, est) => new Promise(ok => {
  const d = abre(''), n = { oficina: E.moto >= 60 ? 'A moto está pronta. Falta só o polimento.' : 'A Ferrugem avança', cozinha: 'Um jantar a quatro mãos', gato: 'O dono da casa', passeio: 'Só até a esquina', espaco: 'Ela também precisa de tempo' }; d.append(el('h1', '', 'A noite é sua'), el('p', '', 'O que você quer fazer hoje?')); const g = el('div', 'livres'); for (const k in LIVRES) { const L = LIVRES[k], i = E.livres[k] || 0, b = botao('', 'livre', () => { som.toca('firme', .5); d.fecha(); ok(k); }); b.innerHTML = ICONES[L.ic]; b.append(el('b', '', L.nome), el('span', '', i >= L.cenas.length ? 'Vocês já fizeram tudo aqui' : n[k])); b.disabled = i >= L.cenas.length; g.append(b); } d.append(g, el('h2', '', 'Ferrugem: ' + Math.min(100, Math.round(E.moto / 60 * 100)) + '% pronta')); const b = el('div', 'barra'), i = el('i'); i.style.width = Math.min(100, E.moto / 60 * 100) + '%'; b.append(i); d.append(b);
});
export const telaFinal = (id, E, nova) => new Promise(ok => {
  const [t, s] = FINAIS[id], d = el('div', 'desfecho'), n = Object.keys(D.finais).length; palco.cara('carinhosa'); som.toca('certo', .8); d.append(el('p', '', nova ? 'Final novo' : 'Final'), el('h1', '', t), el('p', '', s), el('p', '', `Traduções certas: ${E.f.certas || 0} de ${E.tradutor}. Finais: ${n} de 5.`), botao('Ver os créditos', 'bt b', creditos), botao('Voltar ao começo', 'bt', () => { d.remove(); ok(); })); T.append(d);
});
