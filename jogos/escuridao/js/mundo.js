// Escuridão · mundo: os sete lugares para andar, com gente para conversar, um enigma em cada um, a Mochi escondida e as páginas perdidas.
'use strict';
let cena = null; // quem está na tela agora: { upd(dt), des() }
const conv = (...i) => Fala.mostra(i, true); // andando, a conversa aparece em cima
const pergunta = async (q, s, op, o = {}) => { await conv([q, s, { op, ...o }]); return Fala.escolha; };
const NOMES_AREA = ['O Quarto', 'A Rua que Não Dorme', 'O Teatro', 'A Sala de Vidro', 'O Corredor Sem Fim', 'A Sala de Espera', 'O Fundo'];

class Area {
  constructor(fase) {
    const D = this.D = AREAS[fase]; this.fase = fase; this.t = 0; this.larg = D.larg; this.x = D.x0 || 150; this.y = 396; this.dir = 'dir'; this.anda = 0; this.cam = 0; this.ocup = false; this.trilha = []; this.passos = 0; this.v = {};
    this.objs = []; D.monta(this); this.poe({ n: 'gata', x: D.gata[0], y: D.gata[1], des: (o, t) => gente('mochi', o.x - this.cam, o.y, t, 1), usa: () => this.gata() });
    if (!Jogo.pag[PAG_ESCONDIDA[fase]]) this.poe({ n: 'pag', x: D.pag[0], y: D.pag[1], some: 0, des: (o, t) => { obj('pagina', o.x - this.cam, o.y - 4 + sen(t * 2) * 3, 2); if ((t * 1.2 | 0) % 3 === 0) raiosT(o.x - this.cam, o.y - 20, 22, TR.v, 6, 1); }, usa: o => this.pagina(o) });
    for (let i = 0; i < 90; i++) this.trilha.push([this.x - 40, this.y]);
  }
  poe(o) { this.objs.push(Object.assign({ y: 356, al: 34 }, o)); return this.objs[this.objs.length - 1]; }
  tira(o) { this.objs = this.objs.filter(q => q !== o); }
  gente(n, x, y, usa, o = {}) { return this.poe({ n, x, y, des: (q, t) => gente(n, q.x - this.cam, q.y, t + x, 2, 1, q.vira), usa, ...o }); }
  coisa(n, x, y, usa, o = {}) { return this.poe({ n, x, y, des: q => obj(n, q.x - this.cam, q.y, q.e || 2), usa, ...o }); }
  // o portão no fim de cada lugar: só abre quando o enigma acaba
  portao(x, pode, nao) { return this.coisa('portao', x, 352, async () => { if (!pode()) { Som.fx('nega'); return nao(); } if (await pergunta('det', this.D.antes, ['Entrar', 'Ainda não']) === 0) { Som.fx('porta'); await espera(.9, true); this.saiu = true; } }, { al: 40, e: 2.2 }); }
  async gata() {
    const nova = !Jogo.gata[this.fase]; Som.fx('ok', .3, 2); await conv(...(nova ? this.D.falaGata : ['* Você faz carinho na Mochi.\n* Ela finge que não gostou.'])); if (nova) { Jogo.gata[this.fase] = 1; salva(); if (Object.keys(Jogo.gata).length === 7) await conv(['esp', 'Ela tava em TODOS os lugares! Todos!', { cara: 'feliz' }], ['det', 'Gato é assim. Vai atrás de quem é dele.']); }
  }
  async pagina(o) { this.tira(o); const p = PAG_ESCONDIDA[this.fase]; ganhaPag(p); Som.fx('luz', .7); await conv('* Uma página do diário, caída no escuro.\n* É a sua letra.'); await Diario.abre(p, { uma: 1 }); }
  perto() { let m = null, d = 1e9; for (const o of this.objs) { if (!o.usa) continue; const dx = Math.abs(o.x - this.x), dy = Math.abs(o.y - this.y); if (dx > o.al + 14 || dy > 64) continue; const k = dx + dy * .5; if (k < d) { d = k; m = o; } } return m; }
  upd(dt) {
    this.t += dt; if (this.D.passo) this.D.passo(this, dt); const livre = !this.ocup && !Fala.aberta && !Diario.ab && !this.saiu; let m = livre ? direcao() : { x: 0, y: 0 };
    if (m.x || m.y) {
      const v = (this.D.vel || 150) * (Tecla.seg.b ? 1.45 : 1); let nx = this.x + m.x * v * dt, ny = lim(this.y + m.y * v * .72 * dt, 352, 452); const tr = this.trava && this.x < this.trava.x && nx >= this.trava.x - 30; if (tr) { nx = Math.min(nx, this.trava.x - 30); }
      this.x = lim(nx, 34, this.larg - 34); this.y = ny; this.dir = Math.abs(m.x) > Math.abs(m.y) * .8 ? (m.x > 0 ? 'dir' : 'esq') : m.y > 0 ? 'baixo' : 'cima'; this.anda += dt * (Tecla.seg.b ? 1.3 : 1); this.passos += dt * v; if (this.passos > 46) { this.passos = 0; Som.fx('passo', .5); }
      this.trilha.unshift([this.x, this.y]); if (this.trilha.length > 90) this.trilha.pop();
    } else this.anda = 0;
    this.cam += (lim(this.x - 300, 0, Math.max(0, this.larg - W)) - this.cam) * Math.min(1, dt * 6); this.alvo = livre ? this.perto() : null;
    if (livre && this.alvo && (Tecla.ap('a') || (Tecla.toque && Math.abs(Tecla.toque.x + this.cam - this.alvo.x) < 60))) { const o = this.alvo; this.ocup = true; this.anda = 0; if (Math.abs(o.x - this.x) > 12) this.dir = o.x > this.x ? 'dir' : 'esq'; else this.dir = 'cima'; Promise.resolve(o.usa(o)).then(() => { this.ocup = false; }, e => { console.error(e); this.ocup = false; }); }
  }
  des() {
    const c = Math.round(this.cam); desLugar(this.D.lugar, c, this.t); if (this.D.tras) this.D.tras(this, c);
    const l = this.objs.filter(o => o.x - c > -140 && o.x - c < W + 140).map(o => [o.y, () => o.des(o, this.t)]); l.push([this.y, () => { sombraPe(this.x - c, this.y, 30); desYuta(this.x - c, this.y, this.dir, this.anda); }]);
    if (!this.semAlmas) for (let i = 0; i < 3; i++) { const p = this.trilha[Math.min(this.trilha.length - 1, 20 + i * 17)]; l.push([p[1] - 1, () => desAlma(i, p[0] - c, p[1] - 44 + sen(this.t * 2.2 + i * 1.7) * 5, 2)]); }
    l.sort((a, b) => a[0] - b[0]); for (const q of l) q[1](); if (this.D.frente) this.D.frente(this, c);
    if (this.alvo && !this.ocup) { const o = this.alvo, y = Math.min(o.y, this.y) - (o.alt || 108) + (this.t * 3 | 0) % 2 * 3; txtB(teclaA(), o.x - c, y, 30, TR.v, 'center'); }
    if (this.t < 3.2) { ctx.globalAlpha = lim(Math.min(this.t * 2, (3.2 - this.t) * 2), 0, 1); txtB(NOMES_AREA[this.fase], 24, 20, 34, TR.w); ctx.globalAlpha = 1; }
  }
}
// buraco de luz torto em volta de um ponto; o resto some no preto
function breuT(x, y, r, t) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); const q = quadroT(3); for (let i = 0; i <= 16; i++) { const a = -(i % 16) / 16 * PI2, k = r * (.93 + hash(i % 16, q) * .14); ctx[i ? 'lineTo' : 'moveTo'](Math.round(x + cos(a) * k), Math.round(y + sen(a) * k * .8)); } ctx.closePath(); ctx.fillStyle = TR.k; ctx.fill('evenodd'); ctx.restore(); }

const AREAS = [
  { // ================= 0. O QUARTO: tirar três cobertas da frente
    lugar: 'quarto', mus: 'andar1', larg: 1980, x0: 170, gata: [1130, 446], pag: [52, 440], antes: 'Tem alguma coisa ENORME dormindo aí atrás. Vamos?',
    falaGata: ['* A Mochi está dormindo numa dobra da coberta.', ['yuta', 'Mochi? Você não tava na casa do Rafa?'], '* Ela abre um olho.\n* Ela fecha o olho.'],
    monta(A) {
      A.v.n = 0; const puxa = (x, y, f) => A.coisa('coberta', x, y, async o => { Som.fx('sopro', .9); await anima(.5, k => { o.k = k; }, true); A.tira(o); await f(); if (++A.v.n === 3) { await conv(['forca', 'ERA SÓ ISSO? TRÊS COBERTINHAS?', { cara: 'bravo' }], ['det', 'Demorou dois meses.'], ['forca', '...ENTÃO ERAM TRÊS COBERTAS MUITO PESADAS.']); Som.fx('baque'); A.trava = null; } }, { al: 50, des: q => obj('coberta', q.x - A.cam, q.y + 4, 2.4 - (q.k || 0), 1 - (q.k || 0) * .9) });
      A.gente('meia', 430, 372, async () => {
        if (!Jogo.viu.meia) { Jogo.viu.meia = 1; await conv(['meia', 'Ei. Você viu a minha irmã?'], ['yuta', '...Você é uma meia.'], ['meia', 'E você é um cara falando com uma meia. Quem tá pior?'], ['meia', 'Ela sumiu faz dois meses. A gente fazia tudo junto. Corria junto, lavava junto.'], ['meia', 'Falaram pra eu achar outra. Mas não é assim que funciona um par, né?'], ['yuta', '...É. Não é.', { cara: 'triste' }], ['meia', 'Tem três cobertas no caminho. Puxa. Não precisa ser bonito, só puxa.']); }
        else await conv(A.v.n < 3 ? ['meia', `Faltam ${3 - A.v.n}. Não olha o tanto que falta. Olha a próxima.`] : ['meia', 'Eu ainda esquento um pé, sabia? Um só. Mas esquento.']);
      });
      puxa(690, 396, () => conv('* Embaixo da coberta tem o seu celular.\n* 47 mensagens que você não leu.', ['yuta', 'Depois eu vejo.'], ['det', 'Você falou isso quarenta e sete vezes.']));
      puxa(1010, 430, () => conv('* Embaixo da coberta tem uma caneca.\n* É a dela. Ainda tem um dedo de café.', ['yuta', 'Eu não lavei.', { cara: 'triste' }], ['esp', 'A gente deixa aí. Não tem pressa.']));
      puxa(1330, 384, () => conv('* Embaixo da coberta não tem nada.\n* Só um lugar fundo no colchão, do tamanho dela.', ['yuta', '...', { cara: 'triste' }]));
      A.coisa('caneca', 1236, 370, () => conv('* Uma torre de copos sujos.\n* No topo, um copo limpo. Ele parece perdido.'));
      A.trava = { x: 1560 }; A.portao(1830, () => A.v.n === 3, () => conv(['meia', 'Falta coberta, hein?']));
    },
    tras(A, c) { if (A.trava) { const f = tres('monte', 90, 130, P => { P.forma([[4, 129], [8, 70], [26, 30], [48, 8], [66, 28], [80, 74], [87, 129]], TR.a, null); for (let i = 0; i < 5; i++) P.risco([[16 + i * 5, 110 - i * 19], [42 + i * 2, 98 - i * 17], [66 - i * 2, 112 - i * 19]], TR.b); }, { f: 1.5 }); poe(f, A.trava.x + 60 - c, 460, 2.4); } }
  },
  { // ================= 1. A RUA: desligar três televisões
    lugar: 'rua', mus: 'area2', larg: 2300, x0: 120, gata: [1610, 360], pag: [2262, 444], antes: 'É daqui que vem o barulho todo. Respira antes.',
    falaGata: ['* A Mochi está no meio-fio, olhando para uma parede.', ['esp', 'O que ela tá vendo?'], ['yuta', 'Nada. É por isso que ela dorme bem.']],
    monta(A) {
      A.v.n = 0; const tv = (x, y, s, f) => A.coisa('tv', x, y, async o => {
        if (o.off) return conv('* A televisão está desligada.\n* Dá para ouvir os grilos.'); await conv(...s); if (await pergunta('', '* O botão é pequeno e está quente.', ['Desligar', 'Ouvir mais']) === 1) return conv(...f, '* Ela repete tudo desde o começo.');
        Som.fx('estala', .8); FX.falha(.15); o.off = 1; A.v.n++; await espera(.5, true); if (A.v.n === 3) { Som.ritmo(.86, 1.5); await conv('* A rua ficou quieta.', ['yuta', 'Eu tinha esquecido como era.'], ['det', 'O próximo barulho é maior. Mas agora você sabe onde fica o botão.']); }
      }, { des: (q, t) => { obj('tv', q.x - A.cam, q.y, 2.4); const X = q.x - A.cam, k = quadroT(9); ctx.fillStyle = q.off ? TR.k : TR.a; ctx.fillRect(X - 26, q.y - 76, 46, 34); if (!q.off) { ctx.fillStyle = TR.w; for (let i = 0; i < 9; i++) ctx.fillRect(X - 25 + hash(i, k, x) * 40, q.y - 75 + hash(i, k, 2) * 30, 5, 2); } }, alt: 130 });
      A.gente('tv', 380, 370, async () => {
        if (!Jogo.viu.tv) { Jogo.viu.tv = 1; await conv(['tv', 'Boa madrugada, telespectador! Hoje, reprise: "Tudo O Que Você Devia Ter Feito".'], ['yuta', 'Esse passou ontem.'], ['tv', 'Passou ontem, passa hoje, passa amanhã. Campeão de audiência. Audiência: você.'], ['tv', 'Olha, eu trabalho com isso há anos. Posso te contar um segredo? Ninguém escreveu o final. É só o meio, repetindo.'], ['tv', 'Tem três aparelhos ligados nesta rua. Se quiser dormir, você vai ter que levantar pra desligar.']); }
        else await conv(['tv', A.v.n < 3 ? `Ainda no ar: ${3 - A.v.n}. Não muda de canal, não. DESLIGA.` : 'Fora do ar. Que delícia. Eu não descansava desde que eu era preto e branco.']);
      }, { al: 44 });
      tv(760, 356, ['* A TV mostra você na porta do quarto, com duas canecas.', '* "E SE você tivesse percebido antes?"'], [['yuta', 'Eu devia ter percebido.', { cara: 'triste' }]]);
      tv(1220, 356, ['* A TV mostra ela rindo e, do nada, parando de rir.', '* "E SE você tivesse perguntado?"'], [['yuta', 'Ela ia dizer que era preguiça.', { cara: 'triste' }]]);
      tv(1760, 356, ['* A TV mostra um hospital. Uma menina erra de quarto.\n* Ela olha o número, e vai embora.', '* "E SE ela nunca tivesse te conhecido?"', ['yuta', '...Ela estaria viva.', { cara: 'triste' }], ['esp', 'Mas aí ela não ia ter os dez anos dela.']], [['yuta', 'Eu não sei desligar essa.', { cara: 'triste' }]]);
      A.coisa('caixaCor', 1000, 354, () => conv('* Uma caixa de correio lotada.\n* Tem um panfleto: "NÃO CONSEGUE DORMIR?"\n* Alguém respondeu a caneta: "não".')); A.coisa('banco', 1460, 358, () => conv('* Vocês esperaram o ônibus aqui uma vez.', '* Ele passou. Vocês não entraram.\n* Ainda não tinham terminado a conversa.'));
      A.portao(2130, () => A.v.n === 3, () => conv('* É barulho demais para achar a maçaneta.', ['det', 'Desliga o que dá primeiro.']));
    },
    frente(A) { if (A.v.n < 3) { const k = quadroT(2.2); ctx.globalAlpha = .9; for (let i = 0; i < 6 - A.v.n * 2; i++) { const x = ((hash(i, 3) * 900 - A.t * (26 + i * 7)) % 860 + 860) % 860 - 160; txt(['E SE', 'DE NOVO', 'POR QUE EU', 'TARDE', 'PENSA', 'E SE'][i], x, 40 + i * 42 + (hash(i, k) - .5) * 4, 24 + i % 3 * 6, TR.b); } ctx.globalAlpha = 1; } }
  },
  { // ================= 2. O TEATRO: escolher a máscara certa
    lugar: 'teatro', mus: 'area3', larg: 2080, x0: 120, gata: [690, 446], pag: [1330, 354], antes: 'Ele vai sorrir o tempo inteiro. Não sorri de volta só por educação.',
    falaGata: ['* A Mochi está sentada numa poltrona da primeira fila.', '* Ela não aplaude ninguém. Nunca aplaudiu.']
    , monta(A) {
      A.v.m = -1; const M = ['"Tô bem"', '"Nem doeu"', 'Nenhuma'];
      A.gente('bilheteiro', 1500, 372, async () => {
        if (A.v.ok) return conv(['bilheteiro', 'Pode entrar, meu caro. A casa é sua. Infelizmente.']);
        if (A.v.m < 0) { if (Jogo.viu.bil) return conv(['bilheteiro', 'Sem máscara escolhida, sem ingresso. O cabide fica lá atrás.']); Jogo.viu.bil = 1; return conv(['bilheteiro', 'BOA NOITE! Bem-vindo ao maior espetáculo da sua vida: "Como Você Está?".'], ['bilheteiro', 'O senhor é o ator principal. Uma fala só. O público pergunta "como você está?" e o senhor responde "tô bem".'], ['yuta', 'E se eu não estiver?'], ['bilheteiro', '...Ninguém nunca perguntou isso. Escolha uma máscara no cabide e volte aqui.']); }
        await conv(['bilheteiro', 'Deixe-me ver como ficou...']);
        if (A.v.m === 0) { await conv(['bilheteiro', 'A clássica "Tô bem". O senhor usa essa faz dois meses. Está até com a marca no rosto.'], ['bilheteiro', 'Não posso vender ingresso para quem já está em cartaz. Tente outra.']); return; }
        if (A.v.m === 1) { await conv(['bilheteiro', '"Nem doeu". Muito usada em hospital, por crianças de doze anos.'], ['bilheteiro', 'Fica pequena no senhor. Tente outra.']); return; }
        await conv(['bilheteiro', '...'], ['bilheteiro', 'O senhor veio com a sua cara mesmo.'], ['yuta', 'Eu não tô bem.', { cara: 'triste' }], ['bilheteiro', '...'], '* Ele abaixa a cartola.', ['bilheteiro', 'Faz quarenta anos que eu vendo ingresso. É a primeira vez que alguém diz a fala certa.'], ['bilheteiro', 'Pode passar. Não paga nada. O senhor já pagou.']); A.v.ok = 1; Som.fx('ok');
      }, { al: 44 });
      A.coisa('cabide', 900, 362, async () => { const k = await pergunta('', '* Três ganchos.\n* Qual cara você leva?', M); A.v.m = k; Som.fx('ok'); await conv(k === 2 ? '* Você deixa as máscaras no cabide.\n* O ar bate no rosto. Arde um pouco.' : `* Você põe a máscara ${M[k]}.\n* Por dentro ela é úmida.`); }, { alt: 134 });
      A.gente('rafa', 480, 372, () => conv(['rafa', 'E aí, mano! Tudo bem?'], '* É um boneco de papelão do Rafa.\n* Ele só tem essa fala.', ['yuta', 'Eu sempre respondi "tudo".'], ['forca', 'O DE VERDADE TERIA FICADO SE VOCÊ FALASSE "NÃO".']));
      A.coisa('placa', 250, 354, () => conv('* "HOJE: COMO VOCÊ ESTÁ?\n* Em cartaz há 2 meses. Classificação: ninguém percebe."'));
      A.coisa('banco', 1180, 358, () => conv('* Duas poltronas com nome.\n* Uma diz YUTA. A outra diz GUARDADO.'));
      A.portao(1890, () => A.v.ok, () => conv(['bilheteiro', 'Ei, ei! O ingresso!']));
    }
  },
  { // ================= 3. A SALA DE VIDRO: o espelho certo não mostra você
    lugar: 'vidro', mus: 'area4', larg: 2240, x0: 120, gata: [1880, 440], pag: [1000, 446], antes: 'Vai ter a sua cara. Só não esquece qual das duas é você.',
    falaGata: ['* A Mochi bate com a pata no espelho.\n* A Mochi do espelho bate de volta.', '* As duas se respeitam.'],
    monta(A) {
      const esp = (x, f, certo) => A.coisa('espelho', x, 356, async o => { if (A.v.ok && certo) return conv('* Só o seu rosto.\n* Está cansado. Mas é ele.'); if (!certo) { await conv(...f); Som.fx('vidro', .5); return; } await espera(.8, true); await conv('* Não é você no espelho.'); A.v.v = 1; Som.toca('lembrar', { some: 1.2 }); await espera(2.4, true); await conv(['yuta', '...', { cara: 'triste' }], '* Ela arruma o laço. Fica torto do mesmo jeito.\n* Ela sorri para você.', ['yuta', 'O que é que você via quando olhava pra mim?', { cara: 'chora' }]); await espera(1.6, true); await conv('* Você pisca.\n* Agora é só o seu rosto.', '* É o mesmo rosto que ela olhou por dez anos.\n* Todo dia. Porque quis.'); A.v.v = 0; A.v.ok = 1; Som.toca('area4', { some: 1.2 }); Som.fx('vidro', .7); await conv(['yutaC', 'Achou! A porta abriu.']); }, { al: 40, alt: 150, e: 2, des: (q, t) => { obj('espelho', q.x - A.cam, q.y, 2); if (certo && !A.v.ok) { ctx.save(); ctx.beginPath(); ctx.rect(q.x - A.cam - 28, q.y - 112, 56, 100); ctx.clip(); desYaka(q.x - A.cam, q.y - 8, 'baixo', 0, { alfa: A.v.v ? 1 : (t % 6 < .5 ? 1 : 0), esc: 2 }); ctx.restore(); } } });
      A.gente('yutaC', 330, 376, async () => {
        if (A.v.ok) return conv(['yutaC', 'Você cresceu, hein? Eu achava que eu ia ser mais alto.'], ['yuta', 'Desculpa.'], ['yutaC', 'Tudo bem. Você chegou. Os médicos não tinham certeza.']);
        if (!Jogo.viu.yc) { Jogo.viu.yc = 1; await conv(['yutaC', 'Oi. Eu sou você, só que com avental de hospital.'], ['yuta', '...Oi.'], ['yutaC', 'Os espelhos daqui são mentirosos. Eles mostram o que os outros acham.'], ['yutaC', 'O certo é aquele que não mostra você.'], ['yuta', 'Mostra quem?'], ['yutaC', 'Quem você tá procurando em todo lugar.']); } else await conv(['yutaC', 'Fica parado na frente e espera. De vez em quando ela aparece.']);
      });
      esp(640, ['* O espelho mostra um Yuta forte, de braços cruzados.', '* "Pelo menos vocês tiveram dez anos", diz o reflexo.', ['forca', 'QUE FRASE HORRÍVEL.']]); esp(900, ['* O espelho mostra um Yuta coitado, bem pequeno.', '* "Ele nunca mais vai ser o mesmo", diz o reflexo.', ['det', 'Essa parte é verdade. O resto é fofoca.']]);
      esp(1480, [], 1); esp(1180, ['* O espelho mostra um Yuta que já superou.', '* "Já faz dois meses, né?", diz o reflexo.', ['yuta', 'É. Só dois meses.']]);
      A.portao(2060, () => A.v.ok, () => conv('* A porta é um espelho.\n* Ela só mostra as suas costas.'));
    }
  },
  { // ================= 4. O CORREDOR: não acaba enquanto você não bate na porta
    lugar: 'corredor', mus: 'andar2', larg: 1e9, x0: 120, gata: [980, 440], pag: [740, 446], antes: 'Quando ficar quieto demais, segura a gente.',
    falaGata: ['* A Mochi está deitada bem no meio do corredor.\n* Ela não acha que o corredor é comprido. Ela acha que é dela.'],
    passo(A) { if (!A.v.ok) for (const o of A.objs) { if (o.x < A.x - 900) o.x += 1700; if (o.x > A.x + 900 && o.x > 1800) o.x -= 1700; } if (!A.v.ok && A.x > 3300 && !A.v.d) { A.v.d = 1; A.ocup = true; conv(['esp', 'A gente não já passou aqui?'], ['det', 'Três vezes. Andar não adianta. Tem que bater numa porta.']).then(() => { A.ocup = false; }); } },
    monta(A) {
      A.v.l = {}; const carta = (k, x, s) => A.coisa('bilhete', x, 380, async () => { await conv(...s); A.v.l[k] = 1; }, { alt: 60 });
      A.gente('porteiro', 420, 370, async () => { if (!Jogo.viu.por) { Jogo.viu.por = 1; await conv(['porteiro', 'Boa noite. Apartamento 302?'], ['yuta', 'Como você sabe?'], ['porteiro', 'Porteiro sabe. Sua mãe vem toda terça e quinta. Deixa a marmita na porta, encosta a mão na madeira e fica um tempinho.'], ['porteiro', 'Eu finjo que tô arrumando o interfone.'], ['yuta', '...Eu achava que ela só deixava e ia embora.', { cara: 'triste' }], ['porteiro', 'Este corredor não acaba andando, moço. Ele acaba na porta que você tá com medo de bater.']); } else await conv(['porteiro', A.v.ok ? 'Agora sim. Pode ir, eu seguro o elevador.' : 'A porta que tem luz embaixo. O senhor já passou por ela.']); });
      A.gente('carteiro', 1100, 372, () => conv(['carteiro', 'Pru. Quarenta e sete cartas pro senhor.'], ['yuta', 'Eu não abri nenhuma.'], ['carteiro', 'Pru. Eu sei. Eu entrego de novo todo dia. O senhor acha que carta cansa? Quem escreve pra gente não cansa.']));
      carta('m', 640, ['* Um bilhete por baixo da porta. Letra da sua mãe.', '* "Fiz a sopa que você gosta. Não precisa responder.\n* Só devolve o pote quando der. Ou não devolve."']); carta('r', 860, ['* Um bilhete num guardanapo. Letra do Rafa, horrível.', '* "Mano, a Mochi tá bem. Ela deita na sua blusa.\n* Eu também tô com saudade dela, tá? Das duas coisas. De você também."']);
      A.coisa('porta', 1420, 352, async o => {
        if (A.v.ok) return conv('* A luz continua acesa lá dentro.'); if (!A.v.l.m || !A.v.l.r) return conv('* Tem luz embaixo desta porta.\n* A sua mão para no ar.', ['det', 'Lê os bilhetes primeiro. Eles são pra você.']);
        if (await pergunta('', '* Tem luz embaixo desta porta.\n* Você levanta a mão.', ['Bater', 'Ir embora'])) return conv('* O corredor cresceu mais um pouco.'); Som.para(1.5); for (const v of [1, 1, 1]) { Som.fx('baque', .6 * v, 1.6); await espera(.42, true); } await espera(2.2, true);
        await conv(['mae', '...Filho?'], ['yuta', '...', { cara: 'triste' }]); await espera(1.5, true); await conv(['yuta', '...Oi, mãe.', { cara: 'chora' }]); await espera(1.8, true); await conv('* Ela não fala nada.\n* Ela também não vai embora.', '* Vocês ficam os dois quietos,\n* cada um de um lado da porta.', ['mae', 'Eu tô aqui, tá? Não precisa abrir hoje.']); A.v.ok = 1; A.larg = A.x + 1100; for (const q of A.objs) if (q.x > A.x + 700 && q.n !== 'gata') q.x -= 1700; A.portao(A.x + 820, () => 1); Som.toca('andar2', { entra: 2 }); await conv('* No fim do corredor apareceu um fim.');
      }, { al: 40, alt: 170, des: (q, t) => { obj('porta', q.x - A.cam, q.y, 2); const X = q.x - A.cam; ctx.fillStyle = TR.w; ctx.fillRect(X - 38, q.y - 3, 76, 4); ctx.beginPath(); ctx.moveTo(X - 38, q.y + 2); ctx.lineTo(X + 38, q.y + 2); ctx.lineTo(X + 58, q.y + 26); ctx.lineTo(X - 58, q.y + 26); ctx.fillStyle = TR.a; ctx.fill(); } });
    }
  },
  { // ================= 5. A SALA DE ESPERA: a resposta certa é "não sei"
    lugar: 'espera', mus: 'area6', larg: 2140, x0: 120, gata: [1260, 366], pag: [44, 356], antes: 'Lá dentro só tem uma juíza. E ela já tem a sua letra na sentença.',
    falaGata: ['* A Mochi ocupa três cadeiras.', '* Ela não pegou senha.\n* Ninguém teve coragem de pedir.'],
    monta(A) {
      A.coisa('senha', 430, 366, async () => { if (A.v.s) return conv('* Você já tem uma senha: 47.\n* O painel mostra: 47.', '* O painel mostra 47 faz dois meses.'); A.v.s = 1; Som.fx('estala'); await conv('* Você puxa um papelzinho.\n* Senha 47.', '* No verso: "Tempo de espera: até você parar de se perguntar."'); });
      A.gente('cida', 860, 372, async () => {
        if (Jogo.viu.cida) return conv(['cida', 'Quando der, passa lá no hospital. As goteiras perguntam de você.']); Jogo.viu.cida = 1;
        await conv(['cida', 'Yuta... Olha o tamanho que você ficou.'], ['yuta', 'Cida. Você sabia?'], ['cida', '...'], ['cida', 'Fui eu que assinei a ficha. Uma menina de doze anos entrou na minha sala, sozinha, de madrugada, com um laço na mão.'], ['cida', 'Ela disse: "Pode ser o meu. O anjo já deixou."']); await espera(1, true);
        await conv(['cida', 'Eu achei que era sono meu. Aí eu escutei o peito dela, e estava quieto. E ela rindo pra mim.', { voz: 'mae' }], ['cida', 'Ela me fez prometer. "Se você contar, ele vai ficar triste antes da hora."'], ['yuta', 'Eu fiquei triste na hora.', { cara: 'chora' }], ['cida', 'Eu sei, meu bem. Mas antes disso você teve dez anos. Eu vi vocês saindo por aquela porta. Eu nunca vi ninguém tão feliz carregando tanta caixa.'], '* Ela enxuga o rosto com a manga.\n* Diz que é alergia.');
      });
      A.gente('escrivao', 1500, 372, async () => {
        if (A.v.ok) return conv(['escrivao', 'Processo arquivado por falta de culpado. É raro. Guarde a cópia.']); if (!A.v.s) return conv(['escrivao', 'Senha.'], ['yuta', 'Não tem ninguém na fila.'], ['escrivao', 'Senha.']);
        await conv(['escrivao', 'Quarenta e sete. Formulário de Culpa, em três vias. Leia comigo.']); const k = await pergunta('escrivao', '"De quem é a culpa pela morte de Yakamatsu?"', ['É minha', 'É dela', 'Não sei']);
        if (k === 0) return conv(['escrivao', 'Resposta preenchida 1.612 vezes com esta mesma letra. O sistema não aceita repetido.'], ['det', 'Ela te deu um presente, Yuta. Presente não é culpa.']); if (k === 1) return conv(['escrivao', '...'], ['yuta', 'Não. Apaga. Não é isso.', { cara: 'triste' }], ['escrivao', 'Todo mundo escreve essa uma vez. Eu nunca conto pra ninguém.']);
        await conv(['yuta', 'Não sei.', { cara: 'triste' }], ['yuta', 'Eu procurei muito. Eu acho que não é de ninguém.', { cara: 'chora' }], '* O Escrivão tira os óculos.\n* Demora para achar onde pôr.', ['escrivao', 'Trinta anos de repartição e eu nunca tive o carimbo dessa.'], '* Ele escreve à mão: "Ninguém. Ela escolheu."'); A.v.ok = 1; Som.fx('martelo', .5);
      }, { al: 44 });
      A.coisa('guiche', 1660, 352, () => conv('* Um guichê fechado.\n* "Volto em 5 minutos." O papel está amarelo de velho.'), { al: 40 }); A.coisa('banco', 640, 360, () => conv('* Sua mãe dormiu dois anos numa cadeira igual a esta.', '* Ela dizia que era confortável.')); A.portao(1960, () => A.v.ok, () => conv('* A porta tem um carimbo: "AGUARDE A SUA VEZ".'));
    }
  },
  { // ================= 6. O FUNDO: quatro tsurus no escuro
    lugar: 'fundo', mus: 'fundo', larg: 2500, x0: 110, vel: 118, gata: [1890, 380], pag: [1190, 446], antes: 'A gente tá com você. Até o fim, tá bom?',
    falaGata: ['* Dois olhos no escuro.\n* É a Mochi.', '* Ela veio até aqui embaixo.\n* Ela deita em cima do seu pé e fica.', ['yuta', '...Obrigado, Mochi.', { cara: 'chora' }]],
    monta(A) {
      A.v.n = 996; const ts = (x, y, s) => A.coisa('tsuru', x, y, async o => { A.tira(o); A.v.n++; Som.fx('tilinta', .7); await conv(...s); if (A.v.n === 999) await conv(['esp', 'Novecentos e noventa e nove...'], ['det', 'Falta um.'], '* No chão tem só uma folha em branco.\n* Você guarda no bolso.'); }, { alt: 60, des: (q, t) => obj('tsuru', q.x - A.cam, q.y - 6 + sen(t * 1.6 + x) * 4, 2) });
      ts(440, 420, ['* Um passarinho de papel. É a letra dela na asa:\n* "997. Para o Yuta comer direito."']); ts(860, 372, ['* Outro. "998. Para a Mochi não derrubar nada."', ['yuta', 'Esse não funcionou.']]); ts(1330, 424, ['* Este está torto. A mão dela já tremia.\n* "999. Para ele não ficar sozinho."', ['yuta', '...', { cara: 'chora' }]]);
      A.poe({ n: 'anjo', x: 1660, y: 372, al: 60, alt: 250, des: (q, t) => desAnjo(q.x - A.cam, q.y, t, 1.6), usa: async () => {
        if (Jogo.viu.anjo) return conv(['anjo', 'Ela te espera sem pressa. Ela pediu para eu dizer isto: sem pressa.']);
        await conv(['anjo', 'Oi, Yuta. Você tem o coração mais teimoso que eu já ouvi.'], ['yuta', 'Você é o anjo do pedido dela.'], ['anjo', 'Sou.'], ['yuta', 'Por que você não salvou ela?', { cara: 'bravo' }]); await espera(1.4, true);
        await conv(['anjo', 'Porque ela não pediu isso.'], ['anjo', 'Ela podia pedir qualquer coisa. Ouro. Cem anos. Esquecer você.'], ['anjo', 'Ela pensou bastante. Balançava o pezinho na cadeira. Aí ela disse: "Dez anos. Com ele. Dá pra fazer muita coisa em dez anos."'], ['anjo', 'Eu perguntei se ela não queria mais. Ela disse que dez era bastante tempo.']); await espera(1.2, true);
        await conv(['anjo', 'Depois ela chorou um pouquinho. E me pediu para não te contar essa parte.'], ['yuta', '...', { cara: 'chora' }], ['anjo', 'Eu vi muita gente fazer pedido, Yuta. Quase todo mundo pede para não sentir dor.'], ['anjo', 'Ela foi a única que pediu tempo para sentir tudo.']); Jogo.viu.anjo = 1; salva();
      } });
      A.portao(2330, () => A.v.n === 999 && Jogo.viu.anjo, () => conv('* Está escuro demais para achar a maçaneta.', A.v.n < 999 ? ['esp', 'Tem coisa branquinha caída no caminho. A gente pega?'] : ['det', 'Tinha alguém ali atrás, no escuro. Fala com ele.']));
    },
    frente(A, c) { breuT(this_x(A), A.y - 40, 150 + (A.v.n - 996) * 26 + sen(A.t * 1.3) * 5, A.t); for (const o of A.objs) if (o.n === 'gata' && Math.abs(o.x - A.x) > 130) { ctx.fillStyle = TR.w; if (A.t % 4 > .2) { ctx.fillRect(o.x - c - 6, o.y - 30, 4, 4); ctx.fillRect(o.x - c + 6, o.y - 30, 4, 4); } } }
  }
];
const this_x = A => Math.round(A.x - A.cam);
async function andar(fase) { const A = new Area(fase); Som.toca(AREAS[fase].mus, { some: 1.2 }); cena = A; if (fase === 1 || fase === 4) Som.ambiente('vento', .25); else Som.ambiente(null); await FX.clareia(.8); await ate(() => A.saiu, true); Som.para(1.4); await FX.escurece(1); Som.ambiente(null); }
