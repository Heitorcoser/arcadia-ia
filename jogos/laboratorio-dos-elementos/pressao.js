/* =========================================================================
   LABORATÓRIO DOS ELEMENTOS · pressão, explosão e vácuo
   Um campo de pressão por célula (atm acima ou abaixo do ambiente), com um
   campo de vento. Paredes sólidas seguram a pressão; ar, gás, líquido e pó
   deixam passar. O que muda a pressão:
   - ferver ou sublimar (líquido/sólido → gás) aumenta; condensar diminui;
   - reação que solta gás aumenta, reação que consome gás diminui;
   - explosão dá um pico enorme, que corre como onda de choque;
   - bomba de vácuo puxa para perto de 0 atm, compressor empurra.
   O vento empurra gás, fumaça, fogo, pó e (com força) líquido.
   Se a diferença de pressão entre os dois lados de uma parede passar da
   resistência dela, a parede quebra (vidro ~3,5 atm) ou amassa (lata fina).
   Com pressão baixa a água ferve fria (Clausius-Clapeyron) e pode congelar.
   ========================================================================= */
'use strict';

registrar({ chave: 'BombaVacuo', nome: 'Bomba de vácuo', formula: '—', tipo: 'especial2', cores: ['#5b4a9a'], d: 8, cp: 0.5, lam: 1, inerte: true, fixo: 0, bombaVac: true });
registrar({ chave: 'Compressor', nome: 'Compressor de ar (4 atm)', formula: '—', tipo: 'especial2', cores: ['#9a6a2a'], d: 8, cp: 0.5, lam: 1, inerte: true, fixo: 0, compressor: true });
registrar({ chave: 'LataAluminio', nome: 'Lata de alumínio (parede fina)', formula: 'Al', tipo: 'especial2', cores: ['#c8ccd4', '#e8e0d0'], d: 2.7, cp: 0.9, lam: 200, fixo: 0, condutor: true, amassa: true, resPressao: 0.5, resFora: 6, uso: 'Parede bem fina: aguenta pouca diferença de pressão e amassa.' });
// vapor de água abaixo de 100 °C (só existe com pressão baixa): volta a ser água quando a pressão sobe
registrar({ chave: 'VaporFrio', nome: 'Vapor d’água (pressão baixa)', formula: 'H2O', tipo: 'especial', cores: [null, null, '#dfe8f4'], Mgas: 18, M: 18, pf: -200, pe: -190, d: 0.997, cp: 2, lam: 0.02, vaporFrio: true });

const PR = {
  p: null, vx: null, vy: null, bl: null, fase: null, matF: null, gu: null, mov: null, reg: null, regVol: [], regAberta: [], regDelta: null, regTick: -99, sujo: true, img: null, cv: null, W: 0, H: 0,
  ver: false, viraGasPreso: 0, menor: 1, pico: 0, minimo: 1, estouros: 0, implosoes: 0, amassou: 0, ferveuFrio: 0, minFerv: 999, gelouVacuo: 0, ultimoAviso: 0,
};
const PR_REAC = 20, PR_KV = 0.42, PR_KP = 0.42, PR_AMORT = 0.996, PR_ITER = 3;
const PR_AGUA = new Set(['H2O', 'AguaTorneira']);
const pAmb = () => (typeof pressaoAr === 'function' ? pressaoAr() : 1);
function prGrade() {
  if (PR.p && PR.W === L.W && PR.H === L.H) return;
  const N = L.W * L.H; PR.W = L.W; PR.H = L.H;
  PR.p = new Float32Array(N); PR.vx = new Float32Array(N); PR.vy = new Float32Array(N); PR.bl = new Uint8Array(N);
  PR.fase = new Uint8Array(N); PR.matF = new Uint16Array(N); PR.gu = new Float32Array(N); PR.mov = new Uint8Array(N); PR.reg = new Int32Array(N).fill(-1); PR.sujo = true; PR.img = null;
}
function prZerar() { PR.fase0 = Math.random() * 6; PR.viraGasPreso = 0; PR.estouros = 0; PR.implosoes = 0; PR.amassou = 0; PR.ferveuFrio = 0; PR.minFerv = 999; if (!PR.p) return; PR.p.fill(0); PR.vx.fill(0); PR.vy.fill(0); PR.matF.fill(0); PR.pico = 0; PR.minimo = 1; PR.menor = 1; }
// pressão absoluta (atm) na célula
function pAbs(i) { return PR.p && i >= 0 && i < PR.p.length ? Math.max(0, pAmb() + PR.p[i]) : pAmb(); }
// temperatura de ebulição da água com a pressão P (Clausius-Clapeyron, ΔHvap = 40,7 kJ/mol)
function tEbulAgua(P) { return 1 / (1 / 373.15 - 8.314 / 40700 * Math.log(Math.max(1e-4, P))) - 273.15; }
// evaporar é mais fácil com pressão baixa (usado pelo motor nos líquidos voláteis)
function fatorEvap(i) { const P = pAbs(i); return P >= 0.95 ? 1 : Math.min(25, 1 / Math.max(0.04, P)); }
// soma pressão em volta de uma célula (espalha num disco, para não virar um pico de uma célula só)
function prSomar(i, q, r = 3) {
  if (!PR.p || i < 0 || i >= PR.p.length || !q) return;
  const W = L.W, x0 = i % W, y0 = (i / W) | 0, cel = [];
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { if (dx * dx + dy * dy > r * r + r) continue; const x = x0 + dx, y = y0 + dy; if (x < 0 || y < 0 || x >= W || y >= L.H) continue; const j = y * W + x; if (!PR.bl[j]) cel.push(j); }
  if (!cel.length) cel.push(i);
  const v = q / cel.length; for (const j of cel) PR.p[j] += v; PR.acordar = true;
}
// gás que aparece (ou some) num espaço fechado: a pressão do espaço inteiro muda junto (no aberto, o gás sai e não muda nada)
// q = quanto gás, em "células de gás a 1 atm"
function prGas(i, q) {
  if (!PR.reg || i < 0 || i >= PR.reg.length || !q) return false;
  let r = PR.reg[i];
  if (r < 0) { const W = L.W; for (const v of [i - W, i + W, i - 1, i + 1]) if (v >= 0 && v < PR.reg.length && PR.reg[v] >= 0) { r = PR.reg[v]; break; } }
  if (r < 0 || PR.regAberta[r]) return false;
  PR.regDelta[r] += q / Math.max(40, PR.regVol[r]); PR.temDelta = true; PR.acordar = true; return true;
}
// quanto gás sai de uma célula de líquido/sólido que vira gás (a água se expande ~1700 vezes; aqui um décimo, para dar tempo de ver)
function expansao(M, s0) { const d0 = M.dens[Math.min(1, s0)] || 1, dg = M.dens[2] || 0.001; return Math.max(20, Math.min(170, d0 / dg / 10)); }
// separa os espaços: o que encosta na borda da caixa é aberto (é a sala); o resto está fechado por paredes
function rotular() {
  const W = L.W, H = L.H, N = L.N, bl = PR.bl, reg = PR.reg; reg.fill(-1);
  const vol = [], aberta = [], pilha = new Int32Array(N); let n = 0;
  for (let s0 = 0; s0 < N; s0++) {
    if (bl[s0] || reg[s0] >= 0) continue;
    let topo = 0, v = 0, ab = false; pilha[topo++] = s0; reg[s0] = n;
    while (topo) {
      const i = pilha[--topo]; v++; const x = i % W, y = (i / W) | 0;
      if (x === 0 || y === 0 || x === W - 1 || y === H - 1) ab = true;
      if (x > 0 && !bl[i - 1] && reg[i - 1] < 0) { reg[i - 1] = n; pilha[topo++] = i - 1; }
      if (x < W - 1 && !bl[i + 1] && reg[i + 1] < 0) { reg[i + 1] = n; pilha[topo++] = i + 1; }
      if (y > 0 && !bl[i - W] && reg[i - W] < 0) { reg[i - W] = n; pilha[topo++] = i - W; }
      if (y < H - 1 && !bl[i + W] && reg[i + W] < 0) { reg[i + W] = n; pilha[topo++] = i + W; }
    }
    vol.push(v); aberta.push(ab); n++;
  }
  PR.regVol = vol; PR.regAberta = aberta; PR.regDelta = new Float32Array(n); PR.regTick = L.tick; PR.sujo = false;
}
function ehGasCel(i) { const m = mt[i]; return m !== 0 && estadoDe(MATS[m], T[i]) >= 2 ? 1 : 0; }
// resistência de uma parede (diferença de pressão, em atm, que ela aguenta)
function resistencia(M) {
  if (M.resPressao !== undefined) return M.resPressao;
  if (M.inerte || M.tempFixa !== undefined || M.tipo === 'especial2' || M.fixo !== undefined) return Infinity;
  if (M.vidro) return M.chave === 'Vidro' ? 2.5 : 8;
  if (M.liga || M.condutor) return 40;
  if (M.objeto || M.tipo === 'alimento') return 12;
  return M.fragil ? 6 : 20;
}

/* ---------- um passo da pressão ---------- */
function prPasso() {
  prGrade();
  const W = L.W, H = L.H, N = L.N, p = PR.p, vx = PR.vx, vy = PR.vy, bl = PR.bl, Pa = pAmb(), minP = -Pa;
  const bombas = [];
  if (PR.paAnt !== undefined && PR.paAnt !== Pa) { const d = Pa - PR.paAnt; for (let i = 0; i < N; i++) p[i] = Math.max(minP, p[i] - d); PR.acordar = true; } // mudou a atmosfera: o que está fechado guarda a pressão de antes
  PR.paAnt = Pa;
  if (PR.sujo || L.tick - PR.regTick > 20) rotular();
  PR.temDelta = false;
  // 1. o que bloqueia (sólido em bloco) e mudanças de estado (fontes)
  for (let i = 0; i < N; i++) {
    const m = mt[i];
    if (!m) { if (bl[i]) { bl[i] = 0; PR.sujo = true; } PR.matF[i] = 0; PR.fase[i] = 9; PR.gu[i] = 0; continue; }
    const M = MATS[m], s = estadoDe(M, T[i]);
    const b = s === 0 && !(flg[i] & PO) ? 1 : 0; if (b !== bl[i]) { bl[i] = b; PR.sujo = true; }
    if (M.bombaVac || M.compressor) bombas.push(i);
    // cada célula de gás guarda quanto gás ela "carrega" (PR.gu): o que ferveu num espaço fechado carrega muito;
    // quando condensa, tira da pressão exatamente o que tinha posto
    if (PR.matF[i] === m) {
      const s0 = PR.fase[i];
      if (s !== s0 && M.tipo !== 'especial') {
        if (s >= 2 && s0 < 2) { const q = expansao(M, s0); if (prGas(i, q)) { PR.gu[i] = q; PR.viraGasPreso++; } else PR.gu[i] = 1; } // ferveu / sublimou: o gás ocupa muito mais espaço
        else if (s < 2 && s0 >= 2 && s0 < 9) { // condensou: o gás vira um pinguinho de líquido
          const u = PR.gu[i]; PR.gu[i] = 0;
          if (prGas(i, -u) && rnd() > u / expansao(M, s)) { limparCelula(i); PR.matF[i] = 0; PR.fase[i] = 9; bl[i] = 0; continue; } // gás ralo (que estava a 1 atm) vira só umas gotículas: a célula fica vazia
        }
      }
    } else PR.gu[i] = s >= 2 ? 1 : 0;
    PR.matF[i] = m; PR.fase[i] = s;
    if (s === 1 && !corpo[i] && (PR_AGUA.has(M.chave) || M.comoAgua || M.tipo === 'solucao') && (Pa < 0.5 || (PR.reg[i] >= 0 && !PR.regAberta[PR.reg[i]]))) vacuoFerver(i, M, Pa);
    else if (M.vaporFrio) vaporCondensa(i, Pa);
  }
  if (PR.temDelta) { const reg = PR.reg, dl = PR.regDelta; for (let i = 0; i < N; i++) { const r = reg[i]; if (r >= 0 && dl[r]) { const q = p[i] + dl[r]; p[i] = q < minP ? minP : q; } } dl.fill(0); }
  // 2. bombas e compressores
  for (const b of bombas) {
    const M = MATS[mt[b]], alvo = M.bombaVac ? 0.003 - Pa : 4 - Pa;
    noRaio(b % W, (b / W) | 0, 2, v => {
      if (bl[v]) return;
      p[v] += (alvo - p[v]) * 0.6;
      if (M.bombaVac && mt[v] && ehGasCel(v) && rnd() < 0.5) limparCelula(v); // o gás é sugado
    });
  }
  // tudo parado (o normal, sem nada fechado nem explosão): não precisa calcular a onda
  if (!PR.acordar && !bombas.length && (PR.maxAbs || 0) < 0.002) return;
  PR.acordar = false;
  // 3. a onda: o vento acelera do alto para o baixo e a pressão muda com o que entra e sai
  for (let it = 0; it < PR_ITER; it++) {
    for (let y = 0; y < H; y++) {
      const base = y * W;
      for (let x = 0; x < W; x++) {
        const i = base + x;
        if (bl[i]) { vx[i] = 0; vy[i] = 0; continue; }
        vx[i] = x + 1 < W && !bl[i + 1] ? (vx[i] + (p[i] - p[i + 1]) * PR_KV) * PR_AMORT : 0;
        vy[i] = y + 1 < H && !bl[i + W] ? (vy[i] + (p[i] - p[i + W]) * PR_KV) * PR_AMORT : 0;
      }
    }
    for (let y = 0; y < H; y++) {
      const base = y * W;
      for (let x = 0; x < W; x++) {
        const i = base + x; if (bl[i]) continue;
        if (x === 0 || y === 0 || x === W - 1 || y === H - 1) { p[i] = 0; continue; } // a borda da caixa é o ar da sala
        let q = p[i] - (vx[i] - vx[i - 1] + vy[i] - vy[i - W]) * PR_KP;
        p[i] = q < minP ? minP : q > 300 ? 300 : q;
      }
    }
  }
  // no espaço aberto a onda vai embora para a sala (que é bem maior que a caixa): some aos poucos
  { const reg = PR.reg, ab = PR.regAberta; for (let i = 0; i < N; i++) { const r = reg[i]; if (r >= 0 && ab[r]) { p[i] *= 0.94; vx[i] *= 0.9; vy[i] *= 0.9; } } }
  // 4. dentro das paredes a pressão é a média dos vizinhos (é a tensão que a parede sente)
  let pico = 0, minimo = 99, maxAbs = 0;
  for (let y = 0; y < H; y++) {
    const base = y * W;
    for (let x = 0; x < W; x++) {
      const i = base + x;
      if (!bl[i]) { const q = p[i], a = Pa + q; if (q > maxAbs) maxAbs = q; else if (-q > maxAbs) maxAbs = -q; if (mt[i] || a > 1.3 || a < 0.7) { if (a > pico) pico = a; if (a < minimo) minimo = a; } continue; }
      let s = 0, n = 0, s2 = 0, n2 = 0;
      for (const v of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, y > 0 ? i - W : -1, y < H - 1 ? i + W : -1]) { if (v < 0) { s2 += 0; n2++; continue; } if (!bl[v]) { s += p[v]; n++; } else { s2 += p[v]; n2++; } }
      p[i] = n ? s / n : (p[i] * 0.5 + (n2 ? s2 / n2 : 0) * 0.5);
    }
  }
  PR.maxAbs = maxAbs; PR.pico = Math.max(PR.pico * 0.995, pico || 1); PR.minimo = minimo > 50 ? 1 : minimo; PR.menor = Math.min(PR.menor, PR.minimo);
  // 5. paredes que não aguentam
  if (maxAbs > 0.22) quebras();
  // 6. o vento empurra as coisas
  if (maxAbs > 0.12) vento();
}

/* ---------- água fervendo com pressão baixa ---------- */
function vacuoFerver(i, M, Pa) {
  const P = Pa + PR.p[i]; if (P > 0.95) return;
  const tb = tEbulAgua(P); if (T[i] <= tb + 0.2) return;
  const W = L.W, x = i % W;
  let sup = false; for (const v of [i - W, x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i + W]) if (v >= 0 && v < L.N && (mt[v] === 0 || ehGasCel(v))) { sup = true; break; }
  if (!sup && rnd() > 0.015) return; // no meio do líquido, a bolha precisa nascer (núcleo)
  if (rnd() > Math.min(0.3, (T[i] - tb) * 0.03)) return;
  // a célula vira vapor e leva calor embora: o líquido em volta esfria até a nova temperatura de ebulição
  for (const v of [i - W, x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i + W, i - W - 1, i - W + 1, i + W - 1, i + W + 1]) if (v >= 0 && v < L.N && mt[v] && estadoDe(MATS[mt[v]], T[v]) === 1) T[v] = Math.max(tb - 0.3, T[v] - 3.5);
  const t = T[i]; limparCelula(i); mt[i] = id('VaporFrio'); T[i] = Math.max(tb, t - 3);
  PR.matF[i] = mt[i]; PR.fase[i] = 2; PR.gu[i] = prGas(i, 135) ? 135 : 1;
  if (t < 90) { PR.ferveuFrio++; PR.minFerv = Math.min(PR.minFerv, t); if (t < 60) fenomeno('vacuoferve', '🫧 Água fervendo sem esquentar (vácuo)', `T ebulição = ${n1(tb, 0)} °C a ${n1(P, 2)} atm`, 'Ferver é quando a água vira vapor dentro do líquido, formando bolhas. Para a bolha existir, a pressão do vapor precisa vencer a pressão em cima da água. A 1 atm isso só acontece a 100 °C; tirando o ar, a pressão cai e a água ferve fria (a 0,05 atm, já a ~33 °C). Cada bolha leva calor embora, então a água esfria enquanto ferve: com vácuo bom ela chega a congelar. No alto do Everest (~0,33 atm) a água ferve a ~71 °C, por isso o feijão demora a cozinhar; a panela de pressão faz o contrário (ferve a ~120 °C).'); }
}
function vaporCondensa(i, Pa) {
  const P = Pa + PR.p[i];
  if (T[i] < tEbulAgua(P) - 0.5 && rnd() < 0.06) { mt[i] = H2O; T[i] += 2; flg[i] &= TK; PR.matF[i] = H2O; PR.fase[i] = estadoDe(MATS[H2O], T[i]); prGas(i, -PR.gu[i]); PR.gu[i] = 0; }
}

/* ---------- paredes quebrando ou amassando ---------- */
function quebras() {
  const W = L.W, H = L.H, p = PR.p, bl = PR.bl;
  let quebrou = 0, amassou = 0, sinalDentro = 0; PR.mov.fill(0);
  for (let y = 1; y < H - 1; y++) {
    const base = y * W;
    for (let x = 1; x < W - 1; x++) {
      const i = base + x; if (!bl[i] || corpo[i]) continue;
      const dX = p[i - 1] - p[i + 1], dY = p[i - W] - p[i + W];
      const st = Math.max(Math.abs(dX), Math.abs(dY)); if (st < 0.45) continue;
      const M = MATS[mt[i]], res = resistencia(M); if (st <= res) continue;
      // de que lado está a pressão maior? a parede vai para o lado da menor
      let dx = 0, dy = 0; if (Math.abs(dX) >= Math.abs(dY)) dx = dX > 0 ? 1 : -1; else dy = dY > 0 ? 1 : -1;
      const alto = i - dx - dy * W, baixo = i + dx + dy * W;
      if (M.amassa && Pa() + p[baixo] < Pa() - 0.3) {
        // a parede fina dobra para dentro: um pedaço da parede (até 7 células) anda junto uma célula para dentro, sem abrir fresta.
        // A profundidade varia ao longo da parede (uma ondulação): a lata fica torta, como uma lata amassada de verdade
        const ao = dx ? W : 1, prof = c => { const o = Math.sin(0.3 * (dx ? ((c / W) | 0) : c % W) + (PR.fase0 || 0)); return Math.round(1 + 7 * Math.max(0, o)); };
        if (!dx || vida[i] >= prof(i) || rnd() > 0.07) continue; // só as paredes do lado dobram (a tampa e o fundo seguram)
        const d1 = dx + dy * W, mi = mt[i], vi = vida[i], seg = [i]; let pontas = [];
        for (const sg of [-1, 1]) { let k = 1; for (; k <= 3; k++) { const c = i + sg * k * ao; if (mt[c] !== mi || vida[c] !== vi || vida[c] >= prof(c)) break; seg.push(c); } pontas.push(i + sg * k * ao); }
        // sem fresta: a parede vizinha de cada ponta não pode ficar dois passos atrás, e canto (parede dos dois lados) não anda
        let livre = !PR.mov[i] && pontas.every(c => c >= 0 && c < L.N && (mt[c] === mi || mt[c + d1] === mi || mt[c + 2 * d1] === mi));
        if (livre) for (const c of seg) { const t = c + d1; if ((mt[t] && !ehGasCel(t)) || mt[c - d1] === mi) { livre = false; break; } }
        if (!livre) continue;
        let u = 0; for (const c of seg) { const t = c + d1; u += PR.gu[t]; limparCelula(t); troca(c, t); vida[t]++; bl[t] = 1; bl[c] = 0; PR.mov[t] = 1; }
        PR.sujo = true; prGas(baixo + dx + dy * W, u); amassou += seg.length; continue; // o gás que estava ali fica espremido no resto
      }
      if (M.resFora && st <= M.resFora) continue;
      if (rnd() > 0.5) continue;
      flg[i] |= PO; bl[i] = 0; PR.sujo = true; quebrou++;
      // cacos voam para o lado de pressão menor
      if (mt[baixo] === 0 || ehGasCel(baixo)) troca(i, baixo);
      if (Pa() + p[baixo] < 0.6 * Pa() && Math.abs(p[alto]) < 0.4 && L.tick - (PR.ultimoEstouro || -999) > 90) sinalDentro--; else sinalDentro++;
    }
  }
  if (quebrou) {
    if (sinalDentro < 0) { PR.implosoes += quebrou; fenomeno('implosao', '💨 Implosão: o vácuo puxou a parede', 'P fora > P dentro', 'Quando o lado de dentro tem pressão bem menor que o de fora, o ar de fora empurra a parede para dentro. A diferença máxima é de 1 atm (o vácuo perfeito), mas isso já é uns 10 toneladas por metro quadrado: o bastante para esmagar um tambor de metal fino ou estourar um tubo de TV.'); }
    else { PR.estouros += quebrou; PR.ultimoEstouro = L.tick; fenomeno('estouro', '💥 O recipiente estourou com a pressão', 'P dentro − P fora > resistência da parede', 'Um gás preso não tem para onde ir: quando mais gás aparece (água fervendo, gelo seco virando gás, reação que solta gás, explosão), a pressão sobe. O vidro de laboratório aguenta só uns poucos atm de diferença; passou disso, ele trinca de uma vez e o gás sai num estouro, levando cacos junto. Por isso nunca se aquece ou se põe gelo seco num recipiente fechado: panelas de pressão têm válvula justamente para isso.'); }
    if (L.tick - PR.ultimoAviso > 120) { PR.ultimoAviso = L.tick; if (typeof som === 'function') som('boom'); if (typeof tremor !== 'undefined') tremor = Math.max(tremor, 5); }
  }
  if (amassou) { PR.amassou += amassou; fenomeno('amassou', '🥫 A lata amassou sozinha', 'P fora (1 atm) > P dentro', 'O vapor dentro da lata virou água ao esfriar e quase não sobrou gás lá dentro: a pressão caiu. O ar de fora, com 1 atm, empurra a parede fina para dentro e a lata amassa, sem ninguém encostar.'); }
}

/* ---------- vento: a diferença de pressão empurra o que pode se mexer ---------- */
const PR_LIM = [2.2, 1.4, 0.25]; // velocidade mínima para mexer: sólido em pó, líquido, gás
function vento() {
  const W = L.W, H = L.H, vx = PR.vx, vy = PR.vy, mov = PR.mov;
  mov.fill(0);
  for (let y = 1; y < H - 1; y++) {
    const base = y * W;
    for (let x = 1; x < W - 1; x++) {
      const i = base + x, m = mt[i]; if (!m || mov[i] || corpo[i] || PR.bl[i] || (bfl[i] & 1)) continue;
      const ux = 0.5 * (vx[i] + vx[i - 1]), uy = 0.5 * (vy[i] + vy[i - W]), sp = Math.abs(ux) + Math.abs(uy);
      if (sp < PR_LIM[2]) continue;
      const M = MATS[m], s = estadoDe(M, T[i]), k = s >= 2 ? 2 : s === 1 ? 1 : 0, lim = PR_LIM[k];
      if (sp < lim || M.tempFixa !== undefined) continue;
      const passos = Math.min(3, 1 + ((sp - lim) * (k === 2 ? 1.5 : 0.5)) | 0);
      if (rnd() > Math.min(0.95, (sp - lim) * (k === 2 ? 1.2 : 0.6))) continue;
      let c = i, cx = x, cy = y;
      for (let n = 0; n < passos; n++) {
        let dx = 0, dy = 0; if (rnd() * sp < Math.abs(ux)) dx = ux > 0 ? 1 : -1; else dy = uy > 0 ? 1 : -1;
        const nx = cx + dx, ny = cy + dy;
        if (nx <= 0 || ny <= 0 || nx >= W - 1 || ny >= H - 1) { if (k === 2) limparCelula(c); break; } // saiu da caixa
        const j = ny * W + nx, b = mt[j];
        if (b !== 0) { const sb = estadoDe(MATS[b], T[j]); if (PR.bl[j] || corpo[j] || !(sb > s || (sb === s && k === 2 && rnd() < 0.5))) break; }
        troca(c, j); mov[j] = 1; c = j; cx = nx; cy = ny;
      }
    }
  }
}
function Pa() { return pAmb(); }

/* ---------- ganchos no motor ---------- */
{
  const aplOrig = aplicar;
  aplicar = function (r, i, j) {
    if (!PR.gu) return aplOrig.apply(this, arguments);
    const gi = ehGasCel(i), gj = mt[j] ? ehGasCel(j) : 0, ui = PR.gu[i], uj = PR.gu[j];
    const res = aplOrig.apply(this, arguments);
    let d = 0;
    for (const [c, g0, u0] of [[i, gi, ui], [j, gj, uj]]) {
      const g = mt[c] ? ehGasCel(c) : 0;
      if (g0 && !g) d -= u0; else if (!g0 && g) d += PR_REAC;
    }
    const fechado = d && prGas(i, d);
    for (const [c, g0, u0] of [[i, gi, ui], [j, gj, uj]]) { const g = mt[c] ? ehGasCel(c) : 0; PR.gu[c] = g ? (g0 ? u0 : fechado ? PR_REAC : 1) : 0; PR.matF[c] = mt[c]; PR.fase[c] = mt[c] ? estadoDe(MATS[mt[c]], T[c]) : 9; }
    return res;
  };
  const espOrig = espalhar;
  espalhar = function (i, x, y, matId, temp) { const res = espOrig.apply(this, arguments); if (matId >= 0 && estadoDe(MATS[matId], temp) >= 2) prGas(i, PR_REAC); return res; };
  const expOrig = explosao;
  explosao = function (x, y, r) {
    const res = expOrig.apply(this, arguments);
    const forca = r && r.pressaoExp ? r.pressaoExp : r && /Explosão|Combustão/.test(r.nome || '') ? 14 : 4;
    if (x >= 0 && y >= 0 && x < L.W && y < L.H) prSomar(y * L.W + x, forca * 30, 5);
    return res;
  };
  const passoOrig = passo;
  passo = function () { passoOrig.apply(this, arguments); prPasso(); };
  const limpOrig = limparTudo;
  limparTudo = function () { const r = limpOrig.apply(this, arguments); prZerar(); PR.estourosVistos = PR.estouros; return r; };
}

/* ---------- ferramentas: soprar pressão e fazer vácuo ---------- */
function soprarPressao(cx, cy, r, q) { prGrade(); PR.acordar = true; noRaio(cx, cy, r, i => { if (!PR.bl[i]) PR.p[i] = Math.min(30, PR.p[i] + q); }); }
function fazerVacuo(cx, cy, r) { prGrade(); PR.acordar = true; const alvo = 0.003 - pAmb(); noRaio(cx, cy, r, i => { if (PR.bl[i]) return; PR.p[i] += (alvo - PR.p[i]) * 0.7; if (mt[i] && ehGasCel(i) && rnd() < 0.4) limparCelula(i); }); }

/* ---------- desenho: vermelho = pressão alta, azul = baixa ---------- */
function desenharPressao(ctx) {
  if (!PR.p || PR.W !== L.W) return;
  const W = L.W, H = L.H, N = W * H, p = PR.p, ver = PR.ver;
  if (!PR.cv || PR.cv.width !== W || PR.cv.height !== H) { PR.cv = document.createElement('canvas'); PR.cv.width = W; PR.cv.height = H; PR.img = PR.cv.getContext('2d').createImageData(W, H); }
  const d = PR.img.data; let algum = false;
  for (let i = 0, o = 0; i < N; i++, o += 4) {
    const q = p[i], a0 = Math.abs(q);
    let a = ver ? Math.min(170, a0 * 70 + (a0 > 0.02 ? 12 : 0)) : a0 > 0.5 ? Math.min(110, (a0 - 0.5) * 45) : 0;
    if (PR.bl[i] && !ver) a = 0;
    if (a < 3) { d[o + 3] = 0; continue; }
    algum = true;
    if (q > 0) { d[o] = 255; d[o + 1] = 70; d[o + 2] = 50; } else { d[o] = 60; d[o + 1] = 150; d[o + 2] = 255; }
    d[o + 3] = a;
  }
  if (!algum) return;
  PR.cv.getContext('2d').putImageData(PR.img, 0, 0);
  ctx.save(); ctx.imageSmoothingEnabled = true; ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(PR.cv, 0, 0, W, H); ctx.restore();
}
function statusPressao(i) {
  if (!PR.p || i < 0 || i >= PR.p.length) return '';
  const P = pAbs(i); if (!PR.ver && Math.abs(P - pAmb()) < 0.05 && pAmb() > 0.5) return '';
  return `<span>🎈 ${P < 0.1 ? n1(P, 3) : n1(P, 2)} atm${P < 0.95 && mt[i] && estadoDe(MATS[mt[i]], T[i]) === 1 && (PR_AGUA.has(MATS[mt[i]].chave) || MATS[mt[i]].comoAgua) ? ' · ferve a ' + n1(tEbulAgua(P), 0) + ' °C' : ''}</span>`;
}

/* ---------- experimentos ---------- */
{
  const frasco = (x0, y0, w, h, mat = 'Vidro') => { EXP.bequer(x0, y0, w, h, mat); EXP.ret(x0, y0, x0 + w, y0, mat); };
  EXPERIMENTOS.push(
    { n: '🫙 Frasco fechado no fogo', d: 'Água num frasco de vidro tampado, numa placa aquecedora com as paredes quentes. O vapor não tem para onde ir: a pressão sobe até o vidro estourar. (Nunca faça: é assim que acontecem acidentes.)', f: (W, H) => {
      const x0 = W * 0.4 | 0, w = W * 0.2 | 0, y0 = H * 0.45 | 0, fundo = H - 5; frasco(x0, y0, w, fundo - y0); const meio = (y0 + fundo) / 2 | 0; EXP.ret(x0 + 1, meio, x0 + w - 1, fundo - 1, 'H2O', { temp: 85 }); EXP.ret(x0 - 2, fundo, x0 + w + 2, H - 1, 'AQUECEDOR'); EXP.ret(x0 - 2, y0, x0 - 1, fundo, 'CHAPA'); EXP.ret(x0 + w + 1, y0, x0 + w + 2, fundo, 'CHAPA'); PR.ver = true; botaoPressao();
    }, r: { objetivo: 'Ver por que nunca se aquece um recipiente fechado.', passos: [{ t: 'A água ferve dentro do frasco', ok: () => PR.viraGasPreso > 0 }, { t: 'A pressão passa de 2 atm (veja o vermelho)', ok: () => PR.pico > 2 }, { t: 'O vidro estoura', ok: () => PR.estouros > 0 }], conclusao: 'Água virando vapor ocupa ~1700 vezes mais espaço. Preso no frasco, o vapor aumenta a pressão até passar do que o vidro aguenta, e ele estoura de uma vez. Panelas de pressão têm válvula e trava por isso: deixam a pressão subir só até ~2 atm (a água ferve a ~120 °C e cozinha mais rápido).' } },
    { n: '🧊 Gelo seco em garrafa fechada', d: 'Pedaços de gelo seco (CO₂ a −78 °C) numa garrafa de vidro tampada. Ele vira gás direto (sublima) e a pressão sobe até estourar. NUNCA faça: é perigoso de verdade.', f: (W, H) => {
      const x0 = W * 0.42 | 0, w = W * 0.16 | 0, y0 = H * 0.4 | 0, fundo = H - 4; frasco(x0, y0, w, fundo - y0); EXP.ret(x0 + 2, fundo - 8, x0 + w - 2, fundo - 1, 'CO2', { temp: -90 }); PR.ver = true; botaoPressao();
    }, r: { objetivo: 'Ver o gás de um sólido aumentar a pressão.', passos: [{ t: 'O gelo seco vira gás (sublima)', ok: () => PR.viraGasPreso > 0 }, { t: 'A pressão passa de 2 atm', ok: () => PR.pico > 2 }, { t: 'A garrafa estoura', ok: () => PR.estouros > 0 }], conclusao: 'O gelo seco não derrete: vira gás direto (sublima a −78 °C). Um pedacinho vira centenas de vezes o volume em gás. Numa garrafa fechada não há para onde ir, a pressão sobe e a garrafa explode com cacos voando. Gelo seco só se guarda em caixa de isopor que deixa o gás sair.' } },
    { n: '🫧 Água fervendo no vácuo', d: 'Um copo de água morna (35 °C) dentro de uma câmara fechada com bomba de vácuo. Sem ar em cima, a água ferve sem fogo nenhum e vai esfriando até congelar.', f: (W, H) => {
      const x0 = W * 0.25 | 0, w = W * 0.5 | 0, y0 = H * 0.2 | 0, fundo = H - 3; frasco(x0, y0, w, fundo - y0); EXP.ret(x0 + w, y0 + 4, x0 + w, y0 + 7, 'BombaVacuo');
      const bx = x0 + w * 0.3 | 0, bw = w * 0.4 | 0, by = fundo - (fundo - y0) * 0.45 | 0; EXP.bequer(bx, by, bw, fundo - by - 1); EXP.ret(bx + 1, by + 3, bx + bw - 1, fundo - 2, 'H2O', { temp: 35 }); PR.ver = true; botaoPressao();
    }, r: { objetivo: 'Ver que a temperatura em que a água ferve depende da pressão.', passos: [{ t: 'A bomba tira o ar (menos de 0,1 atm)', ok: () => PR.menor < 0.1 }, { t: 'A água ferve abaixo de 40 °C', ok: () => PR.minFerv < 40 }, { t: 'A água esfria fervendo (abaixo de 15 °C)', ok: S => { for (let i = 0; i < L.N; i++) if (mt[i] === H2O && T[i] < 15) return true; return false; } }], conclusao: 'A água ferve quando a pressão do vapor dela vence a pressão em cima. Tirando o ar, a água ferve fria; e cada bolha leva calor embora, então ela esfria enquanto ferve (com vácuo bom, chega a congelar). É o contrário da panela de pressão. Liofilização (café solúvel, comida de astronauta) usa isso para secar sem esquentar.' } },
    { n: '🥫 Lata que amassa sozinha', d: 'Uma lata de alumínio fechada, cheia de vapor quente, mergulhada em água gelada. O vapor vira água, a pressão dentro cai e o ar de fora esmaga a lata.', f: (W, H) => {
      const x0 = W * 0.2 | 0, w = W * 0.6 | 0, y0 = H * 0.45 | 0, fundo = H - 3; EXP.bequer(x0, y0, w, fundo - y0); EXP.ret(x0 + 1, y0 + 6, x0 + w - 1, fundo - 1, 'H2O', { temp: 2 });
      const lx = W * 0.42 | 0, lw = W * 0.16 | 0, ly = H * 0.3 | 0, lf = fundo - 3; frasco(lx, ly, lw, lf - ly, 'LataAluminio'); EXP.ret(lx + 1, ly + 1, lx + lw - 1, lf - 1, 'H2O', { temp: 104 }); PR.ver = true; botaoPressao();
    }, r: { objetivo: 'Ver a força do ar de fora quando dentro quase não tem gás.', passos: [{ t: 'O vapor dentro da lata vira água', ok: () => PR.menor < 0.9 }, { t: 'A pressão dentro cai abaixo de 0,5 atm', ok: () => PR.menor < 0.5 }, { t: 'A lata amassa', ok: () => PR.amassou >= 3 }], conclusao: 'O vapor quente enchia a lata. Na água gelada ele condensa e vira um pouco de água líquida, que ocupa ~1700 vezes menos espaço: dentro fica quase vácuo. A pressão de fora (1 atm, o peso de toda a atmosfera em cima) não é mais equilibrada e amassa a lata. Dá para fazer com latinha de refrigerante, mas só com um adulto (a lata e o vapor queimam).' } },
    { n: '💥 Onda de choque', d: 'Um balão de vidro com hidrogênio e oxigênio no meio da caixa, com sal em pó em duas prateleiras dos lados. Solte uma faísca dentro do balão: a explosão estoura o vidro e a onda empurra tudo para fora.', f: (W, H) => {
      const cx = W / 2 | 0, cy = H * 0.55 | 0;
      noRaio(cx, cy, 7, i => { const x = i % L.W, y = (i / L.W) | 0, d = Math.hypot(x - cx, y - cy); if (d > 6) put(x, y, id('Vidro')); else put(x, y, rnd() < 0.66 ? id('H') : id('O')); });
      EXP.ret(0, H - 3, W - 1, H - 1, 'Parede'); EXP.ret(cx - 1, cy + 7, cx + 1, H - 4, 'Parede');
      for (const lado of [-1, 1]) { const xa = cx + lado * 12, xb = cx + lado * (W * 0.4 | 0); EXP.ret(Math.min(xa, xb), cy + 4, Math.max(xa, xb), cy + 4, 'Parede'); EXP.ret(Math.min(xa, xb), cy + 1, Math.max(xa, xb), cy + 3, 'NaCl', { po: true }); } PR.ver = true; botaoPressao();
    }, r: { objetivo: 'Ver a onda de pressão de uma explosão.', passos: [{ t: 'Solte uma ⚡ faísca dentro do balão', ok: S => S.reacao('Explosão de hidrogênio') }, { t: 'O balão estoura', ok: () => PR.estouros > 0 }, { t: 'A pressão passa de 3 atm', ok: () => PR.pico > 3 }], conclusao: 'Uma explosão é uma reação que solta muito gás quente de uma vez. O gás empurra o ar em volta, que empurra o próximo: uma onda de pressão (alta na frente, baixa atrás) que corre mais rápido que o som. É ela, mais que o fogo, que derruba paredes e quebra vidros longe da explosão.' } },
  );
}

function botaoPressao() { const b = document.getElementById('b-pressao'); if (b) b.classList.toggle('on', PR.ver); }
function alternarPressao(v) { PR.ver = v === undefined ? !PR.ver : v; botaoPressao(); if (typeof toast === 'function' && PR.ver) toast('🎈 Pressão', 'Vermelho: pressão acima do ambiente. Azul: abaixo (vácuo). Passe o mouse para ver em atm.', 4500); }
window.PRESSAO = { PR, pAbs, tEbulAgua, desenhar: desenharPressao, status: statusPressao, alternar: alternarPressao, soprar: soprarPressao, vacuo: fazerVacuo, zerar: prZerar };

if (window.Melhor && Melhor.DESAFIOS) Melhor.DESAFIOS.push(
  { id: 'estouro', c: 1, ic: '🫙', n: 'Pressão demais', m: 'Estoure um recipiente fechado só com a pressão.', dica: 'Tampe um frasco de vidro com água dentro e ponha uma placa aquecedora embaixo. Ou gelo seco numa garrafa fechada.', ok: () => PR.estouros > 0, cena: '🫙 Frasco fechado no fogo' },
  { id: 'vacuoferve', c: 5, ic: '🫧', n: 'Ferver sem fogo', m: 'Faça água ferver abaixo de 50 °C usando vácuo.', dica: 'Feche água num recipiente e use 🕳️ Vácuo lá dentro, ou ponha uma bomba de vácuo (aba Laboratório) na parede.', ok: () => PR.minFerv < 50, cena: '🫧 Água fervendo no vácuo' },
  { id: 'amassou', c: 5, ic: '🥫', n: 'A força do ar', m: 'Amasse uma lata só com a pressão do ar.', dica: 'Lata de alumínio (aba Laboratório) fechada, com vapor dentro, em água gelada. Ou faça vácuo dentro dela.', ok: () => PR.amassou >= 3, cena: '🥫 Lata que amassa sozinha' },
);
