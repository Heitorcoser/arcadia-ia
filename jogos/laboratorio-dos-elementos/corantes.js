/* =========================================================================
   LABORATÓRIO DOS ELEMENTOS · corantes alimentícios
   Umas gotas colorem água, soluções, peróxido, detergente… A química não muda:
   o líquido tingido reage igual, e o que sai dele (líquido ou espuma) continua
   da mesma cor. Pasta de dente de elefante colorida, vulcão vermelho, e
   corantes que se misturam (azul + amarelo = verde).
   ========================================================================= */
'use strict';

const CORANTES = [
  ['Vermelho', '#e0202c'], ['Azul', '#1f5fe0'], ['Amarelo', '#f2c814'],
  ['Verde', '#18a848'], ['Roxo', '#8a2ad0'], ['Rosa', '#f048a8'], ['Laranja', '#f07a14'],
];
for (const [nome, cor] of CORANTES) {
  registrar({ chave: 'Corante' + nome, nome: 'Corante alimentício ' + nome.toLowerCase(), formula: 'corante em água', tipo: 'composto', casa: true,
    corante: cor, pf: -2, pe: 100, d: 1.02, cp: 4.1, lam: 0.58, comoAgua: true, ph: 7, cores: [cor, cor, '#eef2f8'], tox: 'Alimento',
    uso: 'Gotas de corante de confeitaria. Colorem a água e o que estiver misturado nela, sem mudar a química.',
    curio: 'Os corantes alimentícios (como o vermelho 40 e o azul brilhante) absorvem uma parte da luz e deixam passar o resto: é a cor que você vê.' });
}
const ehCorante = M => !!(M && M.corante);
// cor quantizada (não cria um material novo para cada tonzinho)
const quant = c => c.map(v => Math.min(255, Math.round(v / 24) * 24));
function misturaTinta(a, b) { return rgbHex(quant(misturaCor(hexRgb(a), hexRgb(b), 0.5))); }
// o que pode ser tingido: líquidos que se misturam com água
const tingivel = M => !!M && !ehCorante(M) && M.tipo !== 'especial' && M.tipo !== 'especial2' && estadoDe(M, 25) === 1 && (M.tipo === 'solucao' || M.comoAgua || POLARES.has(M.chave) || M.peroxido);
const nomeCor = cor => { const c = CORANTES.find(x => x[1] === cor); return c ? 'corante ' + c[0].toLowerCase() : 'corante'; };
function tingir(M, cor) { return tingida(M, cor, 'corante', nomeCor(cor)); }

// produto de uma reação num líquido colorido: líquido e espuma saem da mesma cor
function manterTinta(p, tinta) {
  if (p === undefined || p <= 0 || !MATS[p]) return p;
  const P = MATS[p];
  if (P.tinta || P.indicador) return p;
  if (P.espuma) return espumaTingida(p, tinta);
  if (tingivel(P)) return tingir(P, tinta);
  return p;
}
function espumaTingida(esp, tinta) {
  const E = MATS[esp]; if (!E) return esp;
  const base = E.base0 != null ? MATS[E.base0] : E;
  return tingida(base, tinta, 'corante', nomeCor(tinta));
}
// espuma que nasce de uma bolha: pega a cor do líquido em volta
function espumaPerto(i, esp) {
  const W = L.W;
  for (const v of [i, i - W, i + W, i - 1, i + 1]) { if (v < 0 || v >= L.N) continue; const M = MATS[mt[v]]; if (M && M.tinta) return espumaTingida(esp, M.tinta); }
  return esp;
}

// regras: gotas de corante colorem; o líquido colorido espalha a cor; dois corantes se misturam
function regraCorante(A, B) {
  if (!A || !B || B.id === 0 || A.id === 0) return undefined;
  if (ehCorante(A) && ehCorante(B)) {
    if (A.id === B.id) return undefined;
    const cor = misturaTinta(A.corante, B.corante), t = tingir(MATS[id('H2O')], cor);
    return { pa: t, pb: t, p: 0.25, nome: 'Corantes se misturando', eq: `${A.nome.replace('Corante alimentício ', '')} + ${B.nome.replace('Corante alimentício ', '')} → nova cor`, nota: 'As duas tintas absorvem cores diferentes da luz; juntas, sobra outra cor (azul + amarelo = verde).' };
  }
  if (ehCorante(A) || ehCorante(B)) {
    const C = ehCorante(A) ? A : B, L2 = C === A ? B : A;
    let alvo;
    if (L2.tinta) alvo = tingir(MATS[L2.base0], misturaTinta(L2.tinta, C.corante));
    else if (tingivel(L2)) alvo = tingir(L2, C.corante);
    else return undefined;
    if (alvo === L2.id) return undefined;
    return { pa: alvo, pb: alvo, p: 0.3, nome: 'Corante colorindo o líquido', eq: '(as moléculas do corante se espalham)', nota: 'Poucas gotas bastam: o corante se espalha por difusão e colore o líquido inteiro. Ele não reage: a química continua a mesma.' };
  }
  // líquido colorido encostado em outro líquido que se mistura: a cor se espalha devagar
  if (A.tinta && B.id !== A.id) {
    let alvo = null;
    if (B.id === A.base0) alvo = A.id;
    else if (!B.tinta && !B.indicador && tingivel(B)) alvo = tingir(B, A.tinta);
    if (alvo == null || alvo === B.id) return undefined;
    return { pa: A.id, pb: alvo, p: 0.05, nome: 'Corante se espalhando', eq: '(difusão)', nota: 'A cor passa para o líquido vizinho que se mistura com ele.' };
  }
  return undefined;
}
// experimento pronto: pasta de dente de elefante colorida (três faixas de cor no peróxido)
EXPERIMENTOS.push({ n: '🎨 Pasta de elefante colorida', d: 'Peróxido 30% com detergente e três corantes (vermelho, amarelo e azul). O iodeto cai, e a espuma sai colorida, da cor de cada faixa.', f: (W, H) => {
  EXP.bequer(W * 0.3 | 0, H * 0.5 | 0, W * 0.4 | 0, H * 0.45 | 0);
  const x0 = (W * 0.3 | 0) + 1, x1 = (W * 0.7 | 0) - 1, cores = ['#e0202c', '#f2c814', '#1f5fe0'];
  for (let y = H * 0.7 | 0; y < H * 0.95 - 1; y++) for (let x = x0; x < x1; x++) { const cor = cores[Math.min(2, ((x - x0) / (x1 - x0) * 3) | 0)]; put(x, y, tingir(MATS[rnd() < 0.7 ? id('H2O2') : id('Detergente')], cor)); }
  EXP.ret(W * 0.44, H * 0.3, W * 0.56, H * 0.36, solucao('K', 'I'));
}, r: { objetivo: 'Ver que o corante não muda a reação, só a cor.', passos: [{ t: 'O iodeto cai e começa a quebrar o peróxido', ok: S => S.reacao('Decomposição catalisada') }, { t: 'Sai espuma colorida', ok: () => { for (let i = 0; i < L.N; i++) { const M = MATS[mt[i]]; if (M && M.espuma && M.tinta) return true; } return false; } }], conclusao: 'O corante só pinta: o iodeto quebra o peróxido do mesmo jeito (2 H₂O₂ → 2 H₂O + O₂), e a espuma sai da cor do líquido de onde veio.' } });
{
  const crOrig = criarRegra;
  criarRegra = function (A, B) { const r = regraCorante(A, B); if (r !== undefined) return r; return crOrig.apply(this, arguments); };
}
