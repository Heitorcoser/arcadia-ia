// Escuridão · o diário "Sakamoto to Yakamatsu": as páginas, onde cada uma está e o livro que dá para folhear.
'use strict';
// i = desenho da página da esquerda; c: 0 letra dele, 1 letra dela
const DIARIO = [
  { d: '12 anos. Quarto 207', i: 'hospital', t: 'A enfermeira Cida disse que escrever ajuda. Eu acho que não ajuda, mas aqui não tem videogame.\n\nMeu nome é Yuta Sakamoto. Moro no hospital. Moro mesmo: já dei nome para todas as goteiras.' },
  { d: '12 anos. Terça', i: 'tsuru', t: 'Uma menina entrou no quarto errado e ficou. Yakamatsu. Ela dobrou um pássaro com o papel do meu remédio.\n\nDisse que quem faz mil ganha um pedido. Perguntei quantos ela já tinha.\n\n"Contando com esse? Um."' },
  { d: '12 anos. De noite', i: 'cama', t: 'Os médicos falam baixo no corredor, mas a porta é fina. O câncer chegou no coração.\n\nMinha mãe entrou sorrindo. Eu sorri de volta. Nós dois mentimos muito mal.' },
  { d: '12 anos. Domingo', i: 'tsuru3', t: 'Yakamatsu vem todo dia. Já são 212 pássaros. O quarto parece uma árvore.\n\nContei para ela do coração. Ela não falou nada. Só apertou a minha mão e disse:\n\n"Então a gente dobra mais rápido."' },
  { d: '12 anos. Não sei o dia', i: 'coracao', t: 'Acordei com um barulho estranho. Era eu. Era um coração novo.\n\nApareceu um doador de madrugada. Ninguém me diz quem foi. Eu disse obrigado para o teto, bem baixinho.\n\nA Yakamatsu não veio hoje.' },
  { d: '12 anos. Três dias depois', i: 'laco', t: 'ELA VOLTOU. Com um laço verde no cabelo e a mão muito quente.\n\nEncostou o ouvido no meu peito e ficou escutando. Um tempão.\n\n"É um bom coração", ela disse. "Cuida dele."' },
  { d: '13 anos. Casa!', i: 'porta', t: 'Tive alta. A Cida chorou e disse que era alergia.\n\nMinha mãe fez bolo. O Rafa veio e trouxe o videogame. Ganhei uma e perdi quarenta.\n\nYakamatsu mora a três ruas daqui. TRÊS RUAS.' },
  { d: '19 anos. O festival', i: 'festival', t: 'Ela comeu oito bolinhos e pôs a culpa em mim.\n\nNo último fogo de artifício, ela segurou a minha mão. Todo mundo olhou para cima.\n\nEu não vi o último fogo.' },
  { d: '19 anos. Ainda o festival', i: 'dois', t: 'Voltamos a pé porque nenhum dos dois quis pegar o ônibus.\n\nEla me beijou na esquina da padaria e saiu correndo. Depois voltou, porque a casa dela era para o outro lado.' },
  { d: '20 anos. Chuva', i: 'mochi', t: 'Achamos uma gata dentro de uma caixa de mochi. Yakamatsu jurou que era só por uma noite.\n\nJá comprou cama, prato e um sininho.\n\nO nome é Mochi. Ela manda na casa. Nós pagamos o aluguel.' },
  { d: '20 anos. A casa nova', i: 'cidade', t: 'Um quarto, uma janela e um vizinho que canta mal. É a melhor casa do mundo.\n\nDepois do trabalho, lámen na konbini. Depois do lámen, Neku Gemu. Ela sempre escolhe a gata de laço.\n\nDe noite, na laje, ela conta as janelas acesas.\n\n"Cada uma é alguém", ela diz.' },
  { d: '21 anos. Uma pergunta', i: 'morro', t: 'No morro das cerejeiras ela perguntou, do nada:\n\n"Dez anos é bastante tempo, né?"\n\nEu disse que com ela dez anos era pouco. Ela riu, mas demorou para rir.' },
  { d: '21 anos. Listas', i: 'lista', t: 'Ela faz listas. Ver o mar. Aprender violão. Ensinar o Yuta a fazer arroz sem queimar.\n\nFaz tudo com pressa, como quem tem trem para pegar.\n\nPerguntei para onde é a viagem. Ela me deu um beijo na testa.' },
  { d: '22 anos. Novecentos', i: 'tsuru3', t: 'Achei a caixa dos pássaros. São 996. Ela nunca parou.\n\nPerguntei o que vai pedir quando chegar em mil.\n\n"Nada", ela disse. "Eu já pedi."' },
  { d: '22 anos. Cansaço', i: 'flores', t: 'Ela dorme muito agora. Diz que é preguiça e pisca para mim.\n\nFui eu que amarrei o laço hoje. Ficou torto. Ela não deixou ninguém arrumar.' },
  { d: '22 anos. Segunda', i: 'dela', t: 'Chamei para o café e ela não levantou.\n\nFiquei na porta com as duas canecas na mão. Ela olhava para mim, sorrindo, sem se mexer.\n\nO café esfriou. Eu não consegui soltar as canecas.' },
  { d: '22 anos. Nenhum exame', i: 'coracao', t: 'Nenhum médico entende. Está tudo certo e tudo parando ao mesmo tempo.\n\nA Cida ainda trabalha lá. Ela leu a ficha antiga da Yakamatsu, fechou a pasta e me abraçou.\n\nNão me disse por quê.' },
  { d: '22 anos. A verdade', i: 'anjo', t: 'O coração era dela. O tempo todo era dela.\n\nEla deu para mim, e um anjo perguntou o que ela queria em troca. Ela podia pedir qualquer coisa.\n\nPediu dez anos. Para passar comigo.' },
  { d: '22 anos. Madrugada', i: 'maos', t: 'Hoje é o último dia. Ela sabe a hora. Eu não quero saber.\n\nEla pediu para eu contar as janelas acesas da rua. Contei dezessete.\n\n"Dezoito", ela disse. "Você esqueceu a nossa."' },
  { d: 'Letra dela', i: 'laco', c: 1, t: 'Bobo, eu sei que você vai achar isto só depois.\n\nNão foi sacrifício. Foi a melhor troca da minha vida.\n\nVai ter dia que você não levanta. Tudo bem. No outro você levanta.\n\nE toma banho, viu?\n\nYakamatsu' },
  { d: '22 anos. De manhã', i: 'abraco', t: 'Segurei o braço dela. A gente se abraçou, e se beijou, e eu chorei em cima dela.\n\nEla não estava triste. Enxugou o meu rosto e disse que tinha orgulho de mim.\n\nDepois dormiu.\n\nEu fiquei.' },
  { d: 'Última página', i: 'ultima', ult: 1, t: 'Ela foi perfeita, ela deu a própria vida por mim, ela sempre me amará. Se um dia alguém estiver lendo isso, quero que saiba que Yakamatsu foi a melhor pessoa para mim, e sempre será.\n\nSakamoto to Yakamatsu' }
];
const PAG_ESCONDIDA = [1, 4, 7, 10, 13, 16, 19], PAG_CHEFE = [[2, 3], [5, 6], [8, 9], [11, 12], [14, 15], [17, 18], []];
const ganhaPag = (...l) => { let n = 0; for (const i of l) if (!Jogo.pag[i]) { Jogo.pag[i] = 1; n++; } salva(); return n; };
const contaPag = () => DIARIO.filter((_, i) => Jogo.fim || Jogo.pag[i]).length;

const Diario = {
  ab: false, i: 0, vira: 0, lado: 1, ok: null, t: 0, fixo: false,
  abre(i, o = {}) { // o.escreve: a última página aparece letra por letra
    this.ab = true; this.t = 0; this.vira = 0; this.o = o; this.i = i ?? this.i; this.esc = o.escreve ? 0 : -1; this.pena = 0; Som.fx('ok', .5); Som.abafa(o.escreve ? 0 : .35);
    return new Promise(ok => { this.ok = ok; });
  },
  fecha() { this.ab = false; Som.abafa(0); Som.fx('volta'); const f = this.ok; this.ok = null; if (f) f(); },
  tem(i) { return Jogo.fim || !!Jogo.pag[i]; },
  upd(dt) {
    this.t += dt; if (this.vira > 0) this.vira = Math.max(0, this.vira - dt * 3.4);
    if (this.esc >= 0) { // escrevendo
      const s = DIARIO[this.i].t; if (this.t < 1.2) return;
      if (this.esc < s.length) { this.pena -= dt; if (this.pena <= 0) { const c = s[this.esc++]; this.pena = '.,'.includes(c) ? .5 : c === '\n' ? .5 : .062; if (c.trim() && this.esc % 2) Som.fx('raspa', .16, .55 + Math.random() * .2); } }
      else { this.pena -= dt; if (this.pena < -1.4 && (Tecla.ap('a') || Tecla.toque)) this.fecha(); } return;
    }
    const mv = (Tecla.ap('dir') || dentro(Tecla.toque, { x: 330, y: 0, w: 310, h: 430 }) ? 1 : 0) - (Tecla.ap('esq') || dentro(Tecla.toque, { x: 0, y: 0, w: 310, h: 430 }) ? 1 : 0);
    if (mv && !this.o.uma) { const n = lim(this.i + mv, 0, DIARIO.length - 1); if (n !== this.i) { this.i = n; this.lado = mv; this.vira = 1; Som.fx('sopro', .5, 1.5); } else Som.fx('nega', .5); return; }
    if (Tecla.ap('b') || Tecla.ap('pausa') || Tecla.ap('a') || (Tecla.toque && (Tecla.toque.y > 430 || this.o.uma))) this.fecha();
  },
  des() {
    ctx.fillStyle = TR.k; ctx.fillRect(0, 0, W, H); const L = tres('livro', 320, 240, P => {
      P.quad(9, 9, 302, 201, TR.b, TR.w); P.quad(14, 13, 292, 192, TR.w, TR.k); P.quad(18, 11, 284, 190, TR.w, TR.k); P.curva([[160, 11], [157, 60], [161, 130], [159, 201]], TR.k, 2); P.risco([[152, 16], [150, 90], [153, 198]], TR.b); for (let y = 43; y < 194; y += 12) P.risco([[171, y], [230, y + 1], [292, y]], '#c9c4d8', 1, .4); P.risco([[272, 4], [274, 30], [270, 58]], TR.v, 6, .6);
    }, { f: 1.2, fora: null, s: 4 }); ctx.drawImage(L[this.vira > 0 ? 1 : 0], 0, 0, W, H);
    const p = DIARIO[this.i], tem = this.tem(this.i) || this.esc >= 0;
    if (tem) { const f = figDiario(p.i)[quadroT(1.6)]; ctx.drawImage(f, 78, 68, 208, 208); txt(p.d, 180, 304, 24, TR.k, 'center'); lacoPag(this.i); txt(String(this.i + 1), 180, 366, 22, TR.b, 'center'); }
    else { txt('?', 180, 150, 96, TR.b, 'center'); txt('Página ' + (this.i + 1), 180, 304, 24, TR.b, 'center'); }
    let s = tem ? p.t : this.i > 19 ? 'Esta página ainda está em branco.' : 'Esta página se perdeu na escuridão.\n\nEla pode estar caída por lá, em algum canto.';
    const tudo = quebra(s, 244, 23); let y = 62, resta = this.esc >= 0 ? this.esc : 1e9; const alt = tudo.length > 14 ? 21 : 24; for (const l of tudo) { if (resta <= 0) break; const q = l.slice(0, resta); txt(q, 342, y, 23, tem ? (p.c ? TR.b : TR.k) : TR.b); if (this.esc >= 0 && resta <= l.length && this.esc < s.length) { ctx.font = `23px ${FONTE}`; const w = ctx.measureText(q).width, j = quadroT(9) * 2; ctx.strokeStyle = TR.k; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(346 + w, y + 16 - j); ctx.lineTo(372 + w, y - 20 - j); ctx.stroke(); ctx.strokeStyle = TR.v; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(347 + w, y + 14 - j); ctx.lineTo(372 + w, y - 20 - j); ctx.stroke(); } resta -= l.length + 1; y += alt; }
    if (this.vira > 0) { const k = this.vira, w = 270 * Math.abs(1 - 2 * (1 - k)), dir = this.lado > 0 ? k > .5 : k <= .5, x = dir ? 322 : 320 - w; ctx.fillStyle = TR.k; ctx.fillRect(x - 2, 24, w + 4, 380); ctx.fillStyle = TR.w; ctx.fillRect(x, 26, w, 376); ctx.fillStyle = TR.b; for (let i = 0; i < 12; i++) ctx.fillRect(x + w * .12, 60 + i * 25, w * (.5 + hash(i, this.i) * .3), 2); }
    if (this.esc < 0) txt(this.o.uma ? 'A  continua' : `◄ ►  folhear      B  fechar      ${contaPag()} de ${DIARIO.length} páginas`, 320, 440, 24, LETRA.fraca, 'center'); else if (this.esc >= DIARIO[this.i].t.length && this.pena < -1.4 && (this.t * 2 | 0) % 2) txt(teclaA(), 320, 440, 26, TR.v, 'center');
  }
};
function lacoPag(i) { ctx.fillStyle = TR.v; const x = 180, y = 344; ctx.fillRect(x - 3, y - 2, 6, 5); for (const s of [-1, 1]) for (let k = 0; k < 6; k++) ctx.fillRect(x + s * (4 + k * 2) - 1, y - k + (hash(i, s, k) * 2 | 0), 2, 2 + k * 2); }
// os desenhos que ele fez: caneta preta no papel, e verde só no que é dela (104 x 104)
function figDiario(n) {
  return tres('d_' + n, 104, 104, P => {
    const { k, a, b, w, v } = TR, r = (p, c = k, e = 1) => P.risco(p, c, e, .7), f = (p, d = w, c = k, e = 1) => P.forma(p, d, c, e, .7), tira = (x, y, e) => { f([[x - 11 * e, y - 3 * e], [x - 2 * e, y], [x + 1 * e, y - 11 * e], [x + 5 * e, y - 1 * e], [x + 12 * e, y - 7 * e], [x + 6 * e, y + 4 * e], [x, y + 8 * e], [x - 4 * e, y + 4 * e]]); r([[x + 1 * e, y - 11 * e], [x + 1 * e, y + 6 * e]]); };
    const ele = (x, y) => { f([[x - 5, y - 13], [x - 7, y], [x + 7, y], [x + 5, y - 13]], b); f([[x - 9, y - 18], [x - 12, y - 24], [x - 6, y - 26], [x - 4, y - 33], [x + 1, y - 27], [x + 7, y - 31], [x + 7, y - 25], [x + 12, y - 21], [x + 7, y - 13], [x - 6, y - 13]], k); r([[x - 3, y], [x - 3, y + 6]]); r([[x + 3, y], [x + 3, y + 6]]); };
    const ela = (x, y, s = 1) => { f([[x - 8, y - 26], [x, y - 31], [x + 8, y - 26], [x + 10, y - 4], [x - 10, y - 4]], k); P.eli(x, y - 20, 5, 6, w); P.p(x - 2, y - 21, k); P.p(x + 2, y - 21, k); r([[x - 2, y - 17], [x, y - 16], [x + 2, y - 17]]); f([[x - 4, y - 13], [x - 8, y + 2], [x + 8, y + 2], [x + 4, y - 13]]); lacinho(P, x + 6, y - 29, 1.3); };
    ({
      hospital() { r([[4, 78], [100, 80]], k, 2); f([[18, 58], [70, 56], [72, 70], [18, 72]]); r([[16, 44], [17, 79]], k, 2); r([[72, 54], [73, 79]], k, 2); P.bola(28, 52, 7, 6, k, k); r([[84, 79], [85, 22]]); f([[78, 24], [88, 23], [88, 38], [79, 39]]); for (const [x, y] of [[34, 10], [58, 22], [44, 34]]) f([[x, y - 5], [x + 3, y + 1], [x, y + 4], [x - 3, y + 1]], b); },
      tsuru() { r([[24, 88], [80, 87]], b); tira(50, 54, 3); },
      tsuru3() { for (const [x, y, e] of [[24, 44, 1.2], [58, 66, 1.4], [84, 34, 1.1], [32, 84, 1]]) { r([[x, 2], [x + 1, y - 10 * e]], b); tira(x, y, e); } },
      cama() { f([[60, 8], [90, 6], [92, 82], [61, 82]], w); f([[66, 24], [74, 18], [80, 26], [80, 82], [66, 82]], k); f([[80, 34], [85, 28], [90, 36], [90, 82], [80, 82]], k); r([[2, 82], [102, 83]], k, 2); f([[4, 62], [46, 60], [48, 74], [4, 75]], b); P.bola(12, 56, 6, 5, k, k); r([[4, 46], [5, 82]], k, 2); r([[48, 58], [49, 82]]); },
      coracao() { f([[52, 90], [16, 52], [14, 32], [28, 18], [44, 22], [52, 34], [62, 21], [78, 18], [91, 33], [88, 53]], w, k, 2); r([[0, 56], [28, 56], [37, 40], [47, 74], [56, 32], [64, 58], [104, 56]], v, 2); r([[24, 32], [30, 26]], b); },
      laco() { f([[52, 46], [14, 22], [16, 66]], v, k, 2); f([[52, 46], [92, 20], [88, 68]], v, k, 2); P.curva([[50, 48], [42, 70], [28, 94]], v, 8, 6); P.curva([[54, 48], [62, 72], [78, 92]], v, 8, 6); r([[46, 50], [38, 70], [24, 93]]); r([[58, 50], [66, 70], [82, 90]]); P.bola(52, 46, 7, 8, v, k, 2); r([[44, 44], [24, 34]]); r([[60, 44], [82, 32]]); },
      porta() { r([[2, 88], [102, 87]], k, 2); f([[34, 88], [36, 22], [68, 20], [70, 88]]); P.bola(64, 56, 2, 2, k, k); f([[14, 42], [52, 2], [92, 40]], w, k, 2); r([[76, 88], [78, 70]]); for (const [x, y] of [[74, 68], [80, 64], [84, 71]]) P.eli(x, y, 3, 3, b); r([[4, 88], [8, 78], [12, 88]], b); r([[42, 12], [40, 6], [44, 2]], b); },
      festival() { r([[0, 14], [52, 24], [104, 12]]); for (const [x, y] of [[16, 20], [38, 25], [64, 25], [88, 19]]) P.bola(x, y + 7, 6, 7, w, k); for (let i = 0; i < 11; i++) { const g = i * .571; r([[74 + cos(g) * 7, 52 + sen(g) * 7], [74 + cos(g) * (14 + i % 3 * 3), 52 + sen(g) * (14 + i % 3 * 3)]], i % 3 ? k : v); } ele(30, 88); ela(50, 90); r([[4, 97], [98, 96]]); },
      dois() { r([[4, 94], [100, 93]], k, 2); r([[86, 94], [85, 24], [74, 20]], k, 2); P.eli(72, 23, 4, 3, k); ele(42, 86); ela(56, 88); P.eli(49, 46, 2, 2, v); P.eli(53, 46, 2, 2, v); P.poli([[47, 47], [55, 47], [51, 52]], v); },
      mochi() { f([[12, 62], [90, 60], [84, 96], [18, 97]]); f([[12, 62], [0, 50], [34, 54], [40, 62]]); f([[90, 60], [102, 48], [72, 52], [66, 61]]); f([[32, 62], [28, 40], [30, 20], [44, 30], [58, 29], [71, 17], [74, 40], [70, 61]]); P.poli([[60, 29], [71, 18], [73, 34]], b); r([[40, 44], [46, 44]], k, 2); r([[58, 43], [64, 43]], k, 2); r([[49, 50], [52, 52], [55, 50]]); r([[34, 58], [52, 60], [70, 57]], v, 3); r([[34, 76], [66, 75]], b); r([[38, 83], [58, 82]], b); },
      cidade() { for (let i = 0; i < 5; i++) { const x = i * 21, h = 34 + hash(i, 4) * 44; f([[x, 100], [x + 1, 100 - h], [x + 19, 99 - h], [x + 19, 100]]); for (let y = 0; y < 3; y++) for (let q = 0; q < 2; q++) if (y * 12 + 16 < h) P.ret(x + 4 + q * 7, 106 - h + y * 12, 4, 5, i === 2 && y === 0 && !q ? v : hash(i, y, q) > .5 ? k : '#c9c4d8'); } P.bola(84, 16, 9, 9, k, k); P.eli(88, 13, 6, 6, w); },
      morro() { f([[-2, 90], [30, 72], [66, 68], [106, 82], [106, 106], [-2, 106]]); f([[70, 70], [73, 42], [80, 42], [82, 70]], k); f([[52, 34], [58, 16], [74, 8], [92, 14], [102, 30], [94, 46], [74, 48], [58, 46]], w); for (let i = 0; i < 7; i++) P.eli(60 + RD() * 34, 18 + RD() * 24, 1.6, 1.6, k); ele(28, 72); ela(44, 73); },
      lista() { ['', '', '', '', ''].forEach((_, i) => { const y = 14 + i * 18; f([[12, y], [23, y - 1], [24, y + 10], [12, y + 10]]); r([[32, y + 6], [58 + hash(i, 6) * 34, y + 5]], k, 2); if (i < 3) r([[13, y + 4], [17, y + 9], [28, y - 5]], v, 2); }); },
      flores() { f([[36, 60], [66, 59], [62, 98], [41, 98]]); r([[37, 72], [65, 71]], b); for (const [x, y] of [[26, 34], [48, 18], [74, 32], [40, 44], [62, 46]]) { r([[51, 60], [x, y]]); P.bola(x, y, 8, 8, w, k); P.eli(x, y, 2.5, 2.5, v); } r([[80, 98], [86, 97]], v); },
      dela() { f([[40, 6], [96, 4], [97, 44], [41, 45]]); r([[68, 5], [69, 45]]); r([[40, 25], [97, 24]]); r([[2, 92], [102, 91]], k, 2); r([[6, 46], [7, 92]], k, 2); f([[8, 70], [90, 68], [91, 80], [8, 82]]); f([[34, 66], [92, 64], [95, 84], [70, 80], [36, 85]], b); P.bola(21, 63, 11, 8, k, k); P.eli(24, 63, 5, 5, w); r([[22, 63], [24, 64]]); r([[26, 63], [28, 63]]); lacinho(P, 16, 57, 1.3); },
      anjo() { for (const l of [-1, 1]) for (let i = 0; i < 4; i++) { const g = -.7 + i * .42; f([[52 + l * 5, 48 + i * 3], [52 + l * cos(g) * 28, 40 + sen(g) * 30], [52 + l * cos(g) * (48 - i * 5), 46 + sen(g) * (46 - i * 5)], [52 + l * cos(g) * 26, 54 + sen(g) * 26]]); } f([[46, 40], [59, 41], [68, 96], [52, 92], [36, 97]]); P.bola(52, 30, 9, 10, w, k); P.aro(52, 13, 12, 4, v, 2); },
      maos() { P.curva([[-4, 82], [24, 70], [44, 62]], k, 30, 22); for (const [y, x] of [[52, 66], [59, 72], [66, 70], [72, 62]]) P.curva([[44, y + 3], [x, y - 4]], k, 8, 6); f([[104, 38], [78, 48], [70, 44], [48, 46], [42, 51], [62, 54], [44, 58], [60, 62], [52, 67], [74, 66], [104, 60]]); f([[86, 40], [80, 32], [78, 42]], v); f([[86, 40], [95, 32], [94, 42]], v); r([[86, 42], [84, 62], [80, 76]], v, 2); r([[87, 42], [91, 60], [96, 72]], v, 2); },
      abraco() { f([[56, 104], [58, 66], [72, 56], [88, 70], [93, 104]]); f([[58, 44], [62, 28], [76, 24], [88, 36], [94, 80], [80, 82], [74, 52]], k); P.eli(61, 44, 7, 9, w); r([[56, 42], [60, 43]]); r([[57, 48], [61, 48]]); f([[16, 104], [19, 74], [34, 60], [52, 66], [58, 104]], b); f([[24, 52], [18, 44], [24, 38], [20, 28], [32, 28], [38, 18], [44, 27], [54, 26], [52, 38], [54, 50], [46, 60], [30, 59]], k); P.curva([[28, 78], [52, 84], [84, 74]], k, 11, 8); P.curva([[28, 78], [52, 84], [84, 74]], b, 8, 5); f([[76, 24], [66, 14], [64, 26]], v); f([[76, 24], [90, 15], [89, 28]], v); },
      ultima() { tira(50, 40, 2.4); f([[48, 76], [38, 69], [37, 82]], v); f([[48, 76], [60, 68], [59, 83]], v); r([[47, 77], [42, 94]], v, 2); r([[50, 77], [57, 93]], v, 2); }
    })[n]();
  }, { f: 1.1, fora: null });
}
