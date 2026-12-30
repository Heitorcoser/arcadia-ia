/* Quem joga pelo computador. Só usa o que está na mesa e o que ela mesma espiou: nunca olha a ordem das cargas. */
const memo = new Map();
/* chance com o canhão recém-carregado e a vez na mão (medida em 12 mil partidas da máquina contra ela mesma) */
const W = (a, b) => a <= 0 ? 0 : b <= 0 ? 1 : Math.min(.97, 1 / (1 + Math.pow(b / a, 1.4)) + .17 / (a * b));
/* chance de vencer a rodada com a vez na mão: L balas e B vazias no cano, a velas minhas, b do outro. pula = o outro está cochilando */
function V(L, B, a, b, pula) {
  if (a <= 0) return 0; if (b <= 0) return 1; if (!L && !B) return W(a, b); const k = L + ',' + B + ',' + a + ',' + b + ',' + (pula ? 1 : 0); let v = memo.get(k); if (v !== undefined) return v;
  const T = tiros(L, B, a, b, pula, null, 1); v = Math.max(T.eu, T.ele); memo.set(k, v); return v;
}
const passa = (L, B, a, b, pula) => a <= 0 ? 0 : b <= 0 ? 1 : pula ? V(L, B, a, b, false) : 1 - V(L, B, b, a, false);
/* sabe: null = não sei, true = bala, false = vazia. inv = tem espelho na carga da vez */
function tiros(L, B, a, b, pula, sabe, dano) {
  const n = L + B, p = sabe === null ? L / n : sabe ? 1 : 0; let eu = 0, ele = 0;
  if (p > 0) { eu += p * passa(L - 1, B, a - dano, b, pula); ele += p * passa(L - 1, B, a, b - dano, pula); }
  if (p < 1) {
    eu += (1 - p) * V(L, B - 1, a, b, pula); const m = n - 1; let t;
    if (m > 0) { const q = L / m; t = 0; if (q > 0) t += q * passa(L - 1, B - 1, a - 1, b, pula); if (q < 1) t += (1 - q) * passa(L, B - 2, a, b, pula); } else t = 1 - W(b, Math.max(.6, a - .5));
    ele += (1 - p) * t;
  }
  return { eu, ele, m: Math.max(eu, ele) };
}
export const JEITOS = {
  // conta: usa a contagem certa; erro: tremida na decisão; item: chance de lembrar dos itens; brabo: prefere virar o canhão para os outros
  facil: { conta: .35, erro: .16, item: .45, brabo: 0 }, medio: { conta: .75, erro: .07, item: .8, brabo: 0 }, dificil: { conta: 1, erro: .02, item: 1, brabo: 0 }, mestre: { conta: 1, erro: 0, item: 1, brabo: 0 },
};
/* saber: { k: era bala? } do que este jogador espiou */
export function pensa(m, q, saber = {}, jeito = JEITOS.dificil, r = Math.random) {
  const eu = m.J[q], c = m.carga, outros = m.vivos().filter(j => j.i !== q), n = m.resta(), k = c.pos, inv = !!c.espelho[k]; let { bala: L, vazia: B } = m.conta();
  const conta = r() < jeito.conta; if (!conta && n > 1) { L = Math.max(0, Math.min(n, Math.round(n / 2 + (r() - .5)))); B = n - L; }
  /* cargas espiadas mais à frente saem da conta do que falta saber */
  let sL = 0, sB = 0; if (conta) for (const x in saber) if (+x > k && +x < c.n) saber[x] ? sL++ : sB++;
  let sabe = k in saber ? saber[k] : L === 0 ? false : B === 0 ? true : null; const uL = Math.max(0, L - sL), uB = Math.max(0, B - sB); if (sabe === null && conta) { if (uL === 0) sabe = false; else if (uB === 0) sabe = true; }
  const p0 = sabe === null ? uL / Math.max(1, uL + uB) : sabe ? 1 : 0, p = inv ? 1 - p0 : p0; const cur = p >= 1 ? true : p <= 0 ? false : null;
  /* com três ou mais, escolhe um rival e conta os outros como peso */
  const nota = j => (j.velas <= (m.dupla ? 2 : 1) ? 3 : 0) - j.velas * .5 + j.itens.length * .12 + (j.i === m.proximo(q) ? .5 : 0) - (j.dorme ? .8 : 0) - (j.redoma ? 1.6 : 0) + r() * (.3 + jeito.erro * 6);
  const alvo = outros.slice().sort((x, y) => nota(y) - nota(x))[0], a = eu.velas + (eu.redoma ? 1 : 0), b = alvo.velas + (alvo.redoma ? 1 : 0), pula = outros.length === 1 && alvo.dorme;
  /* L e B na conta de V valem pela carga como vai SAIR (o espelho troca uma) */
  const ajusta = (l, z, saiBala) => { let x = l, y = z; if (inv && sabe !== null) { if (saiBala && x === l && !(saber[k] ?? (L > 0 && B === 0))) { x++; y--; } else if (!saiBala) { x--; y++; } } return [Math.max(0, x), Math.max(0, y)]; };
  const [l, z] = ajusta(L, B, cur), dano = m.dupla ? 2 : 1;
  const T = (o = {}) => { let x = 'cur' in o ? o.cur : cur; const P = o.p ?? p, D = o.dano ?? dano, A = o.a ?? a, S = o.pula ?? pula, lL = o.l ?? l, zB = o.z ?? z; if (x === null) { const v = tiros(Math.max(1, lL), Math.max(1, zB), A, b, S, true, D), w = tiros(Math.max(1, lL), Math.max(1, zB), A, b, S, false, D); const s = { eu: P * v.eu + (1 - P) * w.eu, ele: P * v.ele + (1 - P) * w.ele }; s.m = Math.max(s.eu, s.ele); return s; } return tiros(x ? Math.max(1, lL) : lL, x ? zB : Math.max(1, zB), A, b, S, x, D); };
  const base = T(), G = [];
  const vale = (id, extra = {}) => {
    switch (id) {
      case 'lamparina': return cur !== null ? -1 : p * T({ cur: true }).m + (1 - p) * T({ cur: false }).m - base.m + .004;
      case 'concha': return n < 3 || cur !== null && n < 4 ? -1 : .018;
      case 'gancho': { if (n === 1) return cur === true ? -.05 : W(a, b) - base.m; const t = p * V(Math.max(0, l - 1), z, a, b, pula) + (1 - p) * V(l, Math.max(0, z - 1), a, b, pula); return t - base.m - .01; }
      case 'fosforo': return T({ a: a + 1 }).m - base.m + .03;
      case 'polvora': return b < 2 || p < .5 ? -1 : T({ dano: 2 }).ele - base.m - (cur ? 0 : .02);
      case 'redoma': return T({ a: a + 1 }).m - base.m - .015;
      case 'rede': { const x = extra.alvo || alvo; if (m.porque({ q, a: x.i }, 'rede', true)) return -1; return outros.length === 1 ? T({ pula: true }).m - base.m - .01 : .05 + (x.i === m.proximo(q) ? .05 : 0); }
      case 'espelho': { if (cur === null) return Math.abs(p - .5) < .12 ? -1 : T({ p: 1 - p, l: z ? l + (p < .5 ? 1 : -1) : l }).m - base.m - .02; return cur ? -.05 : T({ cur: true, l: l + 1, z: Math.max(0, z - 1) }).m - base.m; }
      case 'fole': return .5 * T({ a: Math.min(eu.max, a + 2) }).m + .5 * (a > 1 ? T({ a: a - 1 }).m : 0) - base.m - .01;
      case 'catavento': return .012 + (m.J[m.proximo(q)].velas > m.J[m.proximo(q, -m.dir)].velas ? .05 : -.03);
    } return -1;
  };
  eu.itens.forEach((id, i) => {
    if (r() > jeito.item || id === jeito.sem) return;
    if (id === 'maoleve') { for (const o of outros) o.itens.forEach((x, j) => { const f = { t: 'usa', q, i, a: o.i, j, b: x === 'rede' ? alvo.i : undefined }; if (!m.porque(f)) G.push([vale(x) - .012, f]); }); return; }
    const f = { t: 'usa', q, i, a: id === 'rede' ? alvo.i : undefined }; if (!m.porque(f)) G.push([vale(id), f]);
  });
  G.sort((x, y) => y[0] - x[0]); if (G.length && G[0][0] > .006) return G[0][1];
  const no = base.ele + jeito.brabo + (r() - .5) * jeito.erro * 2, em = base.eu + (r() - .5) * jeito.erro * 2; return { t: 'mira', q, a: no > em ? alvo.i : q };
}
