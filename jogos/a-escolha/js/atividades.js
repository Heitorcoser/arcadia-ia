/* =========================================================================
   A ESCOLHA · atividades, crimes, escola, facções, BOPE, entrevistas,
   julgamentos e ações do trabalho. Tudo devolve um resultado, uma nova
   pergunta em balões ou um minijogo.
   ========================================================================= */
'use strict';
(function () {
const { clamp, ri, pick, chance, R, reais, fmt } = AE.u;
const D = AE.D;
const m = (S, o) => AE.mod(S, o);
const oa = S => AE.pv(S, 'o', 'a');
const dado = (S, p) => chance(clamp(p + AE.sorte(S), .02, .98));
const bom = t => [t, 'bom'], ruim = t => [t, 'ruim'];
const P = (texto, ops, extra = {}) => ({ texto, ops: ops.map(o => Array.isArray(o) ? { t: o[0], fn: o[1], sub: o[2] } : o), ...extra });
const mini = (cfg, depois, texto) => ({ minijogo: cfg, depois, texto });
AE.P = P; AE.mini = mini;

/* ======================= JULGAMENTO ======================= */
AE.julgamento = function (S, crime, pena) {
  if (S.idade < 18) {
    m(S, { fel: -8, karma: -3 }); AE.vivos(S, ['mae', 'pai']).forEach(p => p.afeto -= 15);
    S.ficha++;
    return ruim(`Você foi pego por ${crime}. Como é menor de idade, prestou serviço comunitário e seus pais ficaram furiosos.`);
  }
  return P(`Você foi pego por ${crime}. A pena pode chegar a ${pena} ${pena === 1 ? 'ano' : 'anos'}. Como vai ser o julgamento?`, [
    ['Contratar um advogado caro', S => { const c = 25000 + pena * 6000; m(S, { din: -c }); if (dado(S, .55)) return bom(`Absolvid${oa(S)}! O advogado custou ${reais(c)} e valeu cada centavo.`); AE.prender(S, Math.max(1, Math.round(pena * .5)), crime); return 'O advogado conseguiu reduzir a pena pela metade.'; }, `Custa uns ${reais(25000 + pena * 6000)}`],
    ['Usar o defensor público', S => { if (dado(S, .25)) return bom('O defensor público achou um erro no processo. Livre!'); AE.prender(S, pena, crime); return 'O juiz não teve pena.'; }, 'De graça, mas difícil'],
    ['Confessar e pedir desculpas', S => { m(S, { karma: 4 }); AE.prender(S, Math.max(1, Math.round(pena * .6)), crime); return 'A confissão reduziu a pena.'; }, 'Pena menor garantida'],
    ['Tentar fugir antes do julgamento', S => mini({ tipo: 'obstaculos', skin: 'fuga', titulo: 'Fuja da polícia', dif: .6, icone: 'sair', auto: S.st.sau / 140 }, (S, r) => { if (r.passou) { S.flags.foragido = true; AE.conta1(S, 'fugas'); m(S, { fel: 5 }); return bom('Você despistou a polícia. Agora é foragid' + oa(S) + '.'); } AE.prender(S, Math.round(pena * 1.5), crime + ' e tentativa de fuga'); return ruim('Pegaram você no beco.'); }), 'Minijogo de fuga']
  ]);
};
const crime = (S, nome, pChance, pena, sucesso) => { AE.conta1(S, 'crimes'); m(S, { karma: -5 }); if (dado(S, pChance)) return sucesso(S); return AE.julgamento(S, nome, pena); };

/* ======================= ENTREVISTA / CONCURSO / TESTES ======================= */
const PERGUNTAS = [
  ['Por que você quer trabalhar aqui?', [['Acredito no que vocês fazem e quero crescer junto', 2], ['Sinceramente, pelo salário', 1], ['Minha mãe mandou eu vir', -1]]],
  ['Qual é o seu maior defeito?', [['Sou perfeccionista, mas estou aprendendo a delegar', 1], ['Às vezes me atraso, mas sempre compenso', 0], ['Não tenho defeitos', -1]]],
  ['Onde você se vê daqui a cinco anos?', [['Liderando uma equipe aqui dentro', 2], ['Não sei, depende da vida', 0], ['Na sua cadeira', -1]]],
  ['Conte sobre um problema que você resolveu.', [['Contei um caso real, com começo, meio e fim', 2], ['Falei que nunca tive problemas', -1], ['Inventei uma história de super-herói', 0]]],
  ['Você trabalha bem em equipe?', [['Sim, e dou exemplos de trabalhos em grupo', 2], ['Prefiro trabalhar sozinh@', 0], ['Depende de quem for da equipe', 0]]],
  ['Qual salário você espera?', [['O justo pelo mercado, e estou aberto a conversar', 2], ['O dobro do que vocês pagam', -1], ['Qualquer coisa está ótimo', 0]]]
];
AE.candidatar = function (S, cid, extra = {}) {
  const c = D.carreiraPorId(cid);
  const falta = AE.requisitos(S, c);
  if (falta.length) return ruim('Faltam requisitos: ' + falta.join(', ') + '.');
  if (S.sonho === cid && AE.pode('sonho')) { AE.contratar(S, cid, extra); return bom('Carreira dos sonhos! Você foi contratad' + oa(S) + ' sem entrevista.'); }
  if (c.concurso) return mini({ tipo: 'prova', titulo: `Concurso: ${c.area}`, dif: cid === 'pf' ? .75 : .45, icone: 'capelo', auto: S.st.int / 110, meta: cid === 'pf' ? .7 : .6 }, (S, r) => { if (!r.passou) { m(S, { fel: -5 }); return ruim('Não passou no concurso desta vez.'); } AE.contratar(S, cid); return bom(`Aprovad${oa(S)} no concurso! ${cid === 'pm' ? 'Agora é Academia de Polícia: corrida às 5h da manhã.' : ''}`); });
  if (cid === 'esporte') return P('Qual modalidade?', D.modalidades.map(mo => [mo, S => mini({ tipo: 'obstaculos', skin: 'pista', titulo: `Peneira de ${mo}`, dif: .5, icone: 'bola', auto: (S.hab.esporte + S.st.sau) / 220 }, (S, r) => { if (r.passou || S.hab.esporte > 70) { AE.contratar(S, 'esporte', { modalidade: mo, time: pick(D.timesFicticios) }); return bom('O técnico gostou! Você está na base.'); } return ruim('Não passou na peneira.'); })]));
  if (c.tipo === 'fama' && c.hab) {
    const h = S.hab[c.hab];
    return P(`Teste para ${c.niveis[0][0]}. Como você quer se apresentar?`, [
      ['Mostrar algo seu, original', S => dado(S, h / 120 + .1) ? (AE.contratar(S, cid), bom('Aprovad' + oa(S) + '! Gostaram da sua personalidade.')) : ruim('Disseram que vão ligar. Não ligaram.')],
      ['Fazer o que está na moda', S => dado(S, h / 140 + .15) ? (AE.contratar(S, cid), bom('Aprovad' + oa(S) + '!')) : ruim('Mais um igual a todos. Reprovad' + oa(S) + '.')],
      ['Desistir na hora', S => 'Faltou coragem.']
    ]);
  }
  // entrevista em balões
  const q = pick(PERGUNTAS);
  const base = (c.hab ? S.hab[c.hab] / 200 : 0) + S.st.int / 300 + S.st.apa / 600 + (S.edu.nivel >= (c.req.edu || 0) + 1 ? .1 : 0) + .15;
  return P(`Entrevista para ${c.niveis[0][0]}. O entrevistador pergunta: "${q[0]}"`, q[1].map(([t, v]) => [t.replace('@', oa(S)), S => {
    if (dado(S, base + v * .12)) { AE.contratar(S, cid, extra); return bom('Você foi contratad' + oa(S) + '!'); }
    m(S, { fel: -3 }); return ruim('Agradecemos o interesse, mas escolhemos outra pessoa.');
  }]), { quem: { entrevistador: true } });
};

/* ======================= AÇÕES DO TRABALHO ======================= */
AE.acoesTrabalho = function (S) {
  const t = S.trab; if (!t) return [];
  const c = D.carreiraPorId(t.id), l = [];
  const add = (nome, icone, fn) => l.push({ nome, icone, fn });
  if (c.tipo === 'normal' || c.tipo === 'esporte' || c.tipo === 'fama') {
    add('Trabalhar mais duro', 'raio', S => { S.flags.trabalhouDuro = true; m(S, { sau: -1, fel: -1 }); t.desemp = clamp(t.desemp + 3, 0, 100); return 'Você chegou cedo e saiu tarde.'; });
    add('Puxar saco do chefe', 'sorriso', S => dado(S, .55) ? (t.desemp += 5, 'O chefe adorou o café que você levou.') : 'O chefe percebeu a bajulação. Ficou estranho.');
    add('Pedir promoção', 'grafico', S => { if (t.nivel >= c.niveis.length - 1) return 'Você já está no topo.'; if (t.anos < 1) return 'Muito cedo para pedir promoção.'; if (dado(S, (t.desemp - 45) / 100)) { AE.promover(S); return bom('Conseguiu!'); } t.desemp -= 4; return ruim('Ainda não. Seu chefe ficou meio incomodado.'); });
    add('Pedir aumento', 'moeda', S => dado(S, (t.desemp - 40) / 120) ? (t.aumento = (t.aumento || 0) + .08, bom('Aumento de 8%!')) : 'Não rolou.');
    add('Fazer amizade com colegas', 'pessoas', S => { const p = AE.novoAmigo(S, { idade: S.idade + ri(-6, 10) }); t.desemp += 1; return `Fez amizade com ${p.nome}.`; });
  }
  if (t.id === 'esporte') add('Treinar pesado', 'haltere', S => { m(S, { esporte: 3, sau: 2 }); t.desemp += 4; return 'Treino puxado. O técnico notou.'; });
  if (['musica', 'atuacao', 'escritor', 'artista', 'chef_tv'].includes(t.id)) add('Lançar um trabalho novo', 'estrela', S => { const h = S.hab[c.hab]; if (dado(S, h / 160 + S.fama / 300)) { m(S, { fama: 6, din: ri(10000, 200000) * (t.nivel + 1), seg: ri(10000, 300000) }); t.desemp += 12; return bom('Sucesso! Todo mundo está comentando.'); } m(S, { fel: -4 }); return 'Passou meio despercebido.'; });
  if (t.id === 'politica') { add('Fazer um discurso', 'microfone', S => { m(S, { lideranca: 2 }); return dado(S, .5) ? (m(S, { fama: 2 }), 'Aplausos de pé.') : 'Gaguejou no meio. Virou meme.'; }); add('Concorrer na próxima eleição', 'urna', S => t.anos < 2 ? 'Ainda falta para a eleição.' : AE.montarEvento(S, AE.EVENTOS.find(e => e.id === 'eleicao'))); }
  if (c.tipo === 'empresa') { add('Investir na empresa', 'grafico', S => { const v = Math.min(S.din, Math.max(10000, Math.round(S.din * .25))); if (v < 1000) return 'Você não tem dinheiro para investir.'; m(S, { din: -v }); t.desemp += 10; if (dado(S, .3 + S.hab[c.hab] / 300)) { AE.promover(S, 'O investimento fez a empresa crescer de nível!'); } return `Investiu ${reais(v)} na empresa.`; }); add('Vender a empresa', 'saco', S => { const v = Math.round(c.niveis[t.nivel][1] * (3 + R() * 4)); m(S, { din: v }); AE.sair(S, true); return bom(`Vendeu a empresa por ${reais(v)}.`); }); }
  if (t.id === 'pm' || t.id === 'bope' || t.id === 'pf') {
    add('Patrulhar', 'escudo', S => AE.montarEvento(S, AE.EVENTOS.find(e => e.id === (t.id === 'bope' ? 'bope_operacao' : 'pm_patrulha'))));
    add('Treino de tiro', 'lupa', S => mini({ tipo: 'tiro', titulo: 'Estande de tiro', dif: .4 + t.nivel * .05, icone: 'escudo', auto: .6 }, (S, r) => { t.desemp = clamp(t.desemp + (r.passou ? 8 : -2), 0, 100); return r.passou ? bom('Mira afiada. O instrutor anotou seu nome.') : 'Precisa treinar mais.'; }));
  }
  if (t.id === 'faccao') {
    const f = D.faccoes.find(x => x.id === t.faccao) || D.faccoes[0];
    add('Fazer um serviço', 'mascara', S => AE.servicoFaccao(S, f));
    if (t.nivel === D.carreiraPorId('faccao').niveis.length - 2) add('Desafiar o chefão', 'coroa', S => P(`Desafiar o chefão da ${f.nome} é tudo ou nada.`, [
      ['Desafiar no tiroteio', S => mini({ tipo: 'tiro', titulo: 'Acerto de contas', dif: .85, icone: 'mascara', auto: .35 }, (S, r) => { if (r.passou) { AE.promover(S, `Você derrubou o antigo chefão. Agora a ${f.nome} é sua.`); m(S, { fama: 8 }); return bom('Chefão!'); } if (chance(.4)) { AE.morrer(S, 'crime'); return ruim('Não deu.'); } AE.sair(S, true); return ruim('Perdeu e foi expuls' + oa(S) + ' da facção.'); })],
      ['Esperar mais', S => 'Paciência é uma arma.']
    ]));
    add('Sair da facção', 'sair', S => { if (dado(S, .5 - t.nivel * .06)) { AE.sair(S, true); return bom('Você saiu da vida do crime. Ninguém foi atrás.'); } if (chance(.25)) { AE.morrer(S, 'crime'); return ruim('A facção não aceita quem sai.'); } m(S, { sau: -20 }); return ruim('A facção mandou um recado: você ficou de molho no hospital e continua dentro.'); });
  }
  if (t.id === 'realeza') { add('Discursar ao povo', 'microfone', S => { m(S, { fama: 2 }); return 'O povo acenou bandeirinhas.'; }); add('Abdicar do trono', 'sair', S => { AE.sair(S, true); S.flags.abdicou = true; return 'Você abriu mão da coroa.'; }); }
  if (t.id !== 'realeza' && t.id !== 'faccao') add('Pedir demissão', 'sair', S => { AE.sair(S); m(S, { fel: 2 }); return 'Entregou o crachá.'; });
  if (S.idade >= 60 && t.id !== 'realeza' && t.id !== 'faccao') add('Aposentar', 'relogio', S => { AE.aposentar(S); return bom('Aposentadoria!'); });
  return l;
};

/* ======================= FACÇÕES ======================= */
AE.entrarFaccao = function (S) {
  if (S.trab && S.trab.id === 'faccao') return 'Você já é de uma facção.';
  if (S.trab && ['pm', 'bope', 'pf', 'juiz', 'politica'].includes(S.trab.id)) return 'Com o seu emprego atual, nenhuma facção confiaria em você.';
  return P('Qual facção você quer procurar? Todas são perigosas.', D.faccoes.map(f => ({ t: f.nome, sub: f.estilo, fn: S => P(`O pessoal da ${f.nome} quer uma prova de lealdade antes de aceitar você.`, [
    ['Abrir o cofre de uma loja', S => mini({ tipo: 'cofre', titulo: 'Prova de lealdade', dif: .35, icone: 'cadeado', auto: .5 }, (S, r) => { if (r.passou) { AE.contratar(S, 'faccao', { faccao: f.id }); m(S, { karma: -8 }); AE.conta1(S, 'crimes'); return bom(`Você agora é da ${f.nome}.`); } return AE.julgamento(S, 'arrombamento', 2); })],
    ['Pichar o muro da facção rival', S => dado(S, .6) ? (AE.contratar(S, 'faccao', { faccao: f.id }), m(S, { karma: -4, arte: 3 }), bom(`Ficou bonito e perigoso. Você entrou para a ${f.nome}.`)) : (m(S, { sau: -12 }), ruim('A facção rival pegou você no flagra.'))],
    ['Desistir', S => 'Melhor não.']
  ]) })));
};
AE.servicoFaccao = function (S, f) {
  const t = S.trab, n = t.nivel;
  const ganho = (min, max) => Math.round(ri(min, max) * (1 + n * .8));
  return P(`Serviço para a ${f.nome}. O que você vai fazer?`, [
    ['Roubar uma carga', S => mini({ tipo: 'cofre', titulo: 'Abrir o caminhão', dif: .4 + n * .07, icone: 'cadeado', auto: .5 }, (S, r) => { AE.conta1(S, 'crimes'); if (r.passou) { const v = ganho(15000, 60000); m(S, { din: v, karma: -4 }); t.desemp += 10; return bom(`Carga roubada. Sua parte: ${reais(v)}.`); } t.desemp -= 6; return AE.julgamento(S, 'roubo de carga', 4); }), 'Minijogo do cofre'],
    ['Fugir da polícia com a mercadoria', S => mini({ tipo: 'obstaculos', skin: 'fuga', titulo: 'Fuga pelas vielas', dif: .45 + n * .06, icone: 'sair', auto: S.st.sau / 140 }, (S, r) => { AE.conta1(S, 'crimes'); if (r.passou) { const v = ganho(10000, 40000); m(S, { din: v, karma: -3 }); t.desemp += 8; return bom(`Entregou tudo. Sua parte: ${reais(v)}.`); } return AE.julgamento(S, 'contrabando', 3); }), 'Minijogo de fuga'],
    ['Defender o território da facção rival', S => mini({ tipo: 'tiro', titulo: 'Guerra de facções', dif: .5 + n * .06, icone: 'mascara', auto: .45 }, (S, r) => { AE.conta1(S, 'crimes'); if (r.passou) { t.desemp += 14; m(S, { karma: -6, fama: 1 }); return bom('A facção rival recuou. O chefão ficou impressionado.'); } if (chance(.12)) { AE.morrer(S, 'crime'); return ruim('Foi a sua última guerra.'); } m(S, { sau: -20 }); return ruim('Levou a pior e foi parar no hospital.'); }), 'Minijogo de tiro'],
    [f.servico[0].toUpperCase() + f.servico.slice(1), S => crime(S, f.servico, .65, 3, S => { const v = ganho(8000, 30000); m(S, { din: v }); t.desemp += 6; return `Serviço feito. Ganhou ${reais(v)}.`; })],
    ['Hoje não', S => { t.desemp -= 3; return 'O chefão anotou a sua falta.'; }]
  ]);
};

/* ======================= ESCOLA ======================= */
AE.acoesEscola = function (S) {
  const l = [], add = (nome, icone, fn) => l.push({ nome, icone, fn });
  const naEscola = !!S.edu.escola, naFacul = !!S.edu.estudando;
  if (naEscola || naFacul) add('Estudar mais', 'livro', S => { S.flags.estudou = true; m(S, { int: 1 }); return 'Você estudou mais do que todo mundo.'; });
  if (naEscola) {
    add('Fazer bullying com alguém', 'mascara', S => { const vit = { nome: pick(D.nomesM.concat(D.nomesF)) }; return P(`Você escolheu ${vit.nome} como alvo. O que vai fazer?`, [
      ['Zoar na frente da turma', S => { m(S, { karma: -6 }); AE.conta1(S, 'bullying'); if (dado(S, .55)) { m(S, { fel: 4 }); return 'A turma riu. Você se sentiu poderos' + oa(S) + '. Por enquanto.'; } return AE.suspensao(S, vit.nome); }],
      ['Esconder o material', S => { m(S, { karma: -4 }); AE.conta1(S, 'bullying'); return dado(S, .6) ? vit.nome + ' passou o dia procurando a mochila.' : AE.suspensao(S, vit.nome); }],
      ['Espalhar um boato', S => { m(S, { karma: -7 }); AE.conta1(S, 'bullying'); if (dado(S, .5)) return 'O boato correu a escola inteira.'; const p = AE.novaPessoa(S, 'inimigo', { nome: vit.nome, idade: S.idade, afeto: 5 }); return ruim(`${p.nome} descobriu que foi você e agora é seu inimigo.`); }],
      ['Dar um empurrão no corredor', S => { m(S, { karma: -8 }); AE.conta1(S, 'bullying'); if (dado(S, .35)) return 'Ninguém viu.'; if (chance(.4)) { m(S, { sau: -8 }); return ruim(`${vit.nome} revidou. Você caiu de cara no chão.`); } return AE.suspensao(S, vit.nome); }],
      ['Desistir e pedir desculpas', S => { m(S, { karma: 6 }); AE.novoAmigo(S, { nome: vit.nome, idade: S.idade }); return bom(`Você e ${vit.nome} viraram amigos.`); }]
    ]); });
    add('Matar aula', 'porta', S => { m(S, { fel: 4 }); S.edu.nota -= 4; return dado(S, .6) ? 'Passou a tarde na praça. Ninguém percebeu.' : (AE.vivos(S, ['mae', 'pai']).forEach(p => p.afeto -= 6), ruim('A escola ligou para os seus pais.')); });
    add('Pregar peça no professor', 'brilho', S => { m(S, { fel: 5, karma: -2 }); return dado(S, .5) ? 'Colocou um sapo na gaveta. Lenda da escola.' : AE.suspensao(S, 'o professor'); });
    add('Fazer amigos', 'pessoas', S => { const p = AE.novoAmigo(S, { idade: S.idade }); m(S, { fel: 3 }); return `Fez amizade com ${p.nome}.`; });
    add('Entrar num clube', 'trofeu', S => P('Qual clube?', [['Teatro', S => { m(S, { atuacao: 6 }); return 'Primeira peça: você foi a árvore. Uma ótima árvore.'; }], ['Música', S => { m(S, { musica: 6 }); return 'Aprendeu a tocar na banda da escola.'; }], ['Time de futebol', S => { m(S, { esporte: 6, sau: 3 }); return 'Treinos três vezes por semana.'; }], ['Robótica', S => { m(S, { codigo: 6, ciencia: 3 }); return 'Seu robô ganhou o torneio regional.'; }], ['Jornal da escola', S => { m(S, { escrita: 6 }); return 'Publicou uma reportagem sobre a cantina.'; }], ['Grêmio estudantil', S => { m(S, { lideranca: 6 }); return 'Agora você briga pela máquina de refrigerante.'; }], ['Xadrez', S => { m(S, { int: 3, ciencia: 2 }); return 'Xeque-mate no professor.'; }], ['Culinária', S => { m(S, { culinaria: 6 }); return 'Seu bolo de cenoura virou lenda.'; }]]));
    add('Colar na prova', 'balao', S => dado(S, .6) ? (S.edu.nota += 6, m(S, { karma: -2 }), 'Ninguém viu.') : (S.edu.nota -= 12, ruim('Pegaram a cola. Zero.')));
  }
  if (naFacul) {
    add('Ir à festa da faculdade', 'musica', S => { m(S, { fel: 6 }); S.edu.estudando.nota -= 3; AE.novoAmigo(S); return 'Fez amigos e perdeu a aula das 7h.'; });
    add('Largar o curso', 'sair', S => { const c = D.cursoPorId(S.edu.estudando.curso); S.edu.estudando = null; m(S, { fel: -2 }); return `Você trancou ${c ? c.nome : 'o curso'}.`; });
  }
  if (!naEscola && !naFacul && S.idade >= 18 && !S.prisao) {
    if (S.edu.nivel >= 2) add('Fazer faculdade', 'capelo', S => AE.perguntaFaculdade(S));
    if (S.edu.nivel >= 2) add('Fazer curso técnico', 'ferramenta', S => AE.perguntaTecnico(S));
    if (S.edu.nivel < 2) add('Supletivo (terminar a escola)', 'livro', S => { S.edu.nivel = Math.max(S.edu.nivel, 1); S.edu.escola = S.idade >= 18 ? { fase: 'medio', ano: 3, supletivo: true } : { fase: 'medio', ano: 1 }; return S.idade >= 18 ? 'Entrou no supletivo à noite. Em um ano você termina a escola.' : 'Voltou para a escola à noite.'; });
    if (S.edu.nivel === 4) add('Fazer mestrado', 'capelo', S => { const c = 20000; return P(`O mestrado leva 2 anos e custa ${reais(c)} por ano.`, [['Começar', S => dado(S, S.st.int / 110) ? (S.edu.estudando = { tipo: 'mestrado', curso: 'mestrado', ano: 0, total: 2, nota: 60, pago: 'proprio' }, bom('Aprovad' + oa(S) + ' no mestrado!')) : ruim('Não passou na seleção.')], ['Agora não', S => 'Fica para depois.']]); });
    if (S.edu.nivel === 5) add('Fazer doutorado', 'capelo', S => dado(S, S.st.int / 120) ? (S.edu.estudando = { tipo: 'doutorado', curso: 'doutorado', ano: 0, total: 4, nota: 60, pago: 'bolsa' }, bom('Aprovad' + oa(S) + ' no doutorado, com bolsa!')) : ruim('Não passou na seleção do doutorado.'));
  }
  return l;
};
AE.suspensao = function (S, quem) {
  m(S, { fel: -6 }); if (S.edu.escola) S.edu.nota -= 8;
  AE.vivos(S, ['mae', 'pai']).forEach(p => p.afeto -= 8);
  return ruim(`A diretora pegou você com ${quem}. Três dias de suspensão e seus pais foram chamados.`);
};


/* ======================= TRANSPORTE (viagens e mudanças) ======================= */
AE.transporte = function (S, destino, dist, depois) {
  const temCarro = S.bens.some(b => b.tipo === 'carro') && S.lic.carro, temMoto = S.bens.some(b => b.tipo === 'moto') && S.lic.moto;
  const temBarco = S.bens.some(b => b.tipo === 'barco') && S.lic.barco, temJato = S.bens.some(b => b.tipo === 'aviao') && S.lic.aviao;
  const M = [];
  const meio = (nome, sub, custo, fn) => M.push({ t: nome, sub: sub + (custo ? ' · ' + reais(custo) : ''), fn: S => { if (S.din < custo) return 'Você não tem ' + reais(custo) + ' para isso.'; m(S, { din: -custo }); return fn(S); } });
  const segue = (txt, tipo, extra = {}) => S => { const r = depois(S, extra); if (!S.vivo) return r; const fim = Array.isArray(r) ? r[0] : (typeof r === 'string' ? r : ''); return [txt + (fim ? ' ' + fim : ''), Array.isArray(r) ? r[1] : tipo || 'n']; };
  if (dist === 'local') {
    if (S.local === 'cidade') meio('Metrô', 'Rápido, mas lotado', 10, S => { m(S, { fel: -1 }); return segue('Foi de metrô, espremid' + oa(S) + ' entre mochilas.')(S); });
    meio('Ônibus', 'Barato e demorado', 10, S => segue('Foi de ônibus, sacolejando.')(S));
    if (S.local === 'cidade') meio('Trem urbano', 'Passa por toda a cidade', 12, S => segue('Pegou o trem e viu a cidade pela janela.')(S));
    if (temCarro) meio('Seu carro', 'Você dirige', 40, S => AE.mini({ tipo: 'obstaculos', skin: 'carro', titulo: 'Dirigindo até ' + destino, dif: .3, icone: 'carro', auto: .8 }, (S, r) => r.passou ? segue('Chegou dirigindo, sem um arranhão.')(S) : (m(S, { din: -ri(800, 4000) }), segue('Bateu no caminho. O conserto ficou caro, mas chegou.', 'ruim')(S))));
    if (temMoto) meio('Sua moto', 'Rápido no trânsito', 15, S => chance(.01) ? (AE.morrer(S, 'moto'), ruim('A moto derrapou numa curva.')) : segue('Chegou costurando o trânsito.')(S));
    meio('Aplicativo de carro', 'Confortável', 60, S => segue('O motorista do aplicativo contou a vida inteira dele.')(S));
    meio('Bicicleta', 'De graça e saudável', 0, S => { m(S, { sau: 2 }); return segue('Pedalou até lá. Chegou suad' + oa(S) + '.')(S); });
    if (S.local === 'favela' || S.local === 'roca') meio(S.local === 'roca' ? 'Carona de caminhonete' : 'Mototáxi', S.local === 'roca' ? 'O vizinho vai pra lá' : 'Sobe e desce o morro', S.local === 'roca' ? 0 : 8, S => segue(S.local === 'roca' ? 'Foi na carroceria da caminhonete do vizinho, junto com duas cabras.' : 'O mototáxi subiu o morro voando.')(S));
  } else if (dist === 'nacional') {
    meio('Avião', 'Rápido e caro', 900, S => chance(.0008) ? (AE.morrer(S, 'aviao'), ruim('O avião caiu.')) : (m(S, { fel: 1 }), segue('Voou até ' + destino + '. Serviram um amendoim.')(S)));
    meio('Ônibus de viagem', 'Barato, muitas horas', 250, S => { m(S, { sau: -1 }); return segue('Foram 14 horas de ônibus até ' + destino + '.')(S); });
    meio('Trem', 'Paisagem bonita', 400, S => { m(S, { fel: 3 }); return segue('O trem cortou o país. Que paisagem!')(S); });
    if (temCarro) meio('Seu carro', 'Você dirige na estrada', 600, S => AE.mini({ tipo: 'obstaculos', skin: 'carro', titulo: 'Estrada até ' + destino, dif: .5, icone: 'carro', auto: .75 }, (S, r) => { if (r.passou) return segue('Pegou a estrada e chegou cantando no volante.')(S); if (chance(.05)) { AE.morrer(S, 'carro'); return ruim('Um acidente grave na estrada.'); } m(S, { sau: -8, din: -5000 }); return segue('Teve um acidente leve, mas chegou.', 'ruim')(S); }));
    if (temJato) meio('Seu jatinho', 'Do jeito dos ricos', 8000, S => { m(S, { fel: 5 }); return segue('Pilotou o próprio jatinho até ' + destino + '.')(S); });
    meio('Carona com desconhecidos', 'Barato e arriscado', 80, S => chance(.08) ? (m(S, { din: -ri(300, 2000), fel: -8 }), segue('O motorista te roubou no meio do caminho.', 'ruim')(S)) : segue('A carona foi divertida. Fizeram até amizade.')(S));
  } else {
    meio('Avião, classe econômica', 'Joelho no banco da frente', 0, S => chance(.0008) ? (AE.morrer(S, 'aviao'), ruim('O avião caiu no oceano.')) : segue('Doze horas de voo na econômica.')(S));
    meio('Avião, primeira classe', 'Cama, champanhe sem álcool e travesseiro', 18000, S => { m(S, { fel: 6 }); return segue('Dormiu numa cama a 10 mil metros de altura.')(S); });
    meio('Navio de cruzeiro', 'Vários dias no mar', 9000, S => { m(S, { fel: 6 }); if (chance(.002)) { AE.morrer(S, 'afogado'); return ruim('Caiu do navio numa noite de tempestade.'); } return segue('Atravessou o oceano de navio, com bufê todo dia.')(S); });
    if (temBarco) meio('Seu próprio barco', 'Aventura em alto-mar', 3000, S => chance(.03) ? (AE.morrer(S, 'afogado'), ruim('O barco não aguentou a tempestade.')) : segue('Cruzou o oceano no seu barco. Lenda.')(S));
    if (temJato) meio('Seu jatinho', 'Sem fila', 25000, S => segue('Atravessou o mundo no próprio jatinho.')(S));
  }
  M.push({ t: 'Desistir', fn: S => 'Ficou em casa.' });
  return AE.P(`Como você vai para ${destino}?`, M.map(x => ({ t: x.t, sub: x.sub, fn: x.fn })));
};

/* ======================= LISTA DE ATIVIDADES ======================= */
const A = AE.ATIVIDADES = [];
const at = (grupo, id, nome, icone, idade, fn, extra = {}) => A.push({ grupo, id, nome, icone, idade, fn, ...extra });

// mente e corpo
at('Mente e corpo', 'academia', 'Academia', 'haltere', [12, 110], S => { m(S, { sau: ri(2, 5), apa: ri(0, 2), fel: 1 }); AE.conta1(S, 'academia'); if (S.idade > 80 && chance(.03)) { m(S, { sau: -10 }); return ruim('Distendeu as costas no supino.'); } return 'Treino feito. Músculos reclamando.'; });
at('Mente e corpo', 'correr', 'Correr no parque', 'sol', [6, 110], S => { m(S, { sau: ri(1, 4), fel: 2 }); return 'Correu 5 km. Viu um cachorro fofo no caminho.'; });
at('Mente e corpo', 'meditar', 'Meditar', 'folha', [8, 120], S => { m(S, { fel: ri(2, 6) }); return 'A mente ficou em silêncio por dez minutos inteiros.'; });
at('Mente e corpo', 'biblioteca', 'Ler na biblioteca', 'livro', [5, 120], S => { m(S, { int: ri(1, 3), escrita: 1 }); return pick(['Leu um romance inteiro numa tarde.', 'Aprendeu tudo sobre os polvos.', 'Dormiu em cima de um livro de história.']); });
at('Mente e corpo', 'medico', 'Ir ao médico', 'hospital', [0, 120], S => {
  if (!S.doencas.length) { m(S, { din: -200, sau: 1 }); return 'O médico disse que está tudo bem.'; }
  return P('O que você quer tratar?', S.doencas.map(d => { const info = D.doencas.find(x => x.id === d.id); return [info.nome, S => { m(S, { din: -info.custo }); if (dado(S, info.cura)) { S.doencas.splice(S.doencas.indexOf(d), 1); m(S, { sau: 6, fel: 4 }); return bom(`Curad${oa(S)} de ${info.nome.toLowerCase()}!`); } return ruim('O tratamento não funcionou desta vez.'); }, `Custa ${reais(info.custo)}`]; }));
});
at('Mente e corpo', 'dentista', 'Dentista', 'sorriso', [3, 120], S => { m(S, { din: -250, apa: 1, sau: 1 }); return 'Nenhuma cárie. Ganhou um adesivo.'; });
at('Mente e corpo', 'salao', 'Salão de beleza', 'brilho', [10, 120], S => P('O que vai fazer?', [['Corte novo', S => { m(S, { apa: 2, din: -80 }); S.genes.estilo = ri(0, 5); return 'Cabelo novo, vida nova.'; }], ['Pintar o cabelo', S => { m(S, { apa: 1, din: -200 }); S.genes.cabelo = ri(0, 7); return 'Mudou a cor.'; }], ['Deixar a barba / tirar a barba', S => { S.genes.barba = S.genes.barba ? 0 : ri(1, 3); return 'Mudou o rosto.'; }, S.g === 'm' ? '' : 'Só para quem tem barba'], ['Trocar os óculos por lentes', S => { S.genes.oculos = !S.genes.oculos; return S.genes.oculos ? 'Óculos novos.' : 'Agora usa lentes.'; }]]));
at('Mente e corpo', 'plastica', 'Cirurgia plástica', 'cruz', [18, 90], S => P('Cirurgia plástica custa R$ 18.000. Tem riscos.', [['Fazer', S => { if (S.din < 18000) return 'Você não tem dinheiro.'; m(S, { din: -18000 }); if (chance(.006)) { AE.morrer(S, 'cirurgia'); return ruim('Complicações.'); } if (dado(S, .7)) { m(S, { apa: ri(8, 18) }); return bom('Ficou ótimo.'); } m(S, { apa: -8 }); return ruim('Ficou estranho.'); }], ['Desistir', S => 'Você é bonit' + oa(S) + ' assim.']]));

// diversão
at('Diversão', 'balada', 'Ir para a balada', 'musica', [16, 80], S => { m(S, { fel: ri(3, 8) }); if (chance(.35)) { const p = AE.novoAmigo(S); return `Dançou a noite toda e conheceu ${p.nome}.`; } if (chance(.1)) { m(S, { sau: -4 }); return 'A ressaca do dia seguinte foi histórica.'; } return 'Noite boa.'; });
at('Diversão', 'cinema', 'Cinema', 'claquete', [4, 120], S => { m(S, { fel: 3 }); return pick(['O filme era ótimo.', 'O filme era péssimo, a pipoca salvou.', 'Choraram no final. Todo mundo.']); });
at('Diversão', 'viajar', 'Viajar', 'aviao', [18, 105], S => P('Para onde?', [
  ['Praia no Nordeste', S => viajar(S, 'Porto de Galinhas', 3500, 'praia'), 'R$ 3.500'], ['Serra Gaúcha', S => viajar(S, 'Gramado', 4200, 'serra'), 'R$ 4.200'], ['Amazônia', S => viajar(S, 'a Amazônia', 6000, 'selva'), 'R$ 6.000'],
  ['Portugal', S => viajar(S, 'Lisboa', 12000, 'fora'), 'R$ 12.000'], ['Japão', S => viajar(S, 'Tóquio', 22000, 'fora'), 'R$ 22.000'], ['Estados Unidos', S => viajar(S, 'Nova York', 18000, 'fora'), 'R$ 18.000'],
  ['Neve nos Alpes', S => viajar(S, 'os Alpes', 26000, 'neve'), 'R$ 26.000'], ['Safári na África', S => viajar(S, 'o Quênia', 30000, 'safari'), 'R$ 30.000'], ['Outro país (escolher)', S => P('Qual país?', D.paises.filter(p => p.id !== S.pais).map(p => { const preco = Math.round(({ america: 9000, europa: 15000, asia: 22000, africa: 18000, oceania: 26000 })[p.regiao] * (S.pais === 'br' || D.paisPorId(S.pais).regiao !== p.regiao ? 1 : .4)); return [p.nome, S => viajar(S, pick(p.cidades || ['o Rio de Janeiro', 'Salvador', 'Foz do Iguaçu']), preco, p.id === 'br' ? 'praia' : 'fora', p.id), reais(preco)]; }), { lista: true }), 'Mais de 20 países'], ['Volta ao mundo', S => viajar(S, 'o mundo inteiro', 160000, 'mundo'), 'R$ 160.000']
]));
function viajar(S, lugar, preco, tipo, paisId) {
  if (S.din < preco) return 'Você não tem dinheiro para essa viagem.';
  return AE.transporte(S, lugar, ['praia', 'serra', 'selva'].includes(tipo) && S.pais === 'br' ? 'nacional' : 'internacional', S => { if (paisId) { S.visitados = S.visitados || []; if (!S.visitados.includes(paisId)) S.visitados.push(paisId); } return chegarViagem(S, lugar, preco, tipo); });
}
function chegarViagem(S, lugar, preco, tipo) {
  m(S, { din: -preco, fel: ri(8, 15) }); AE.conta1(S, 'viagens', tipo === 'mundo' ? 8 : 1);
  if (tipo === 'neve' && chance(.004)) { AE.morrer(S, 'avalanche'); return ruim('Uma avalanche.'); }
  if (tipo === 'praia' && chance(.003)) { AE.morrer(S, pick(['afogado', 'tubarao', 'coco'])); return ruim('O mar estava traiçoeiro.'); }
  if (tipo === 'fora' && chance(.002)) { AE.morrer(S, 'terremoto'); return ruim('A terra tremeu.'); }
  if (tipo === 'selva' && chance(.04)) { S.doencas.push({ id: 'misterio', desde: S.idade }); return ruim(`Voltou de ${lugar} com uma doença misteriosa.`); }
  if (chance(.15)) { const p = AE.novoAmigo(S, { idade: S.idade + ri(-5, 5) }); return `Conheceu ${lugar} e fez amizade com ${p.nome}.`; }
  return `A viagem para ${lugar} foi incrível.`;
}
at('Diversão', 'cassino', 'Cassino', 'dado', [18, 110], S => P('Mesa de roleta. Quanto vai apostar?', [500, 5000, 50000, 'tudo'].map(v => [v === 'tudo' ? 'Tudo o que tenho' : reais(v), S => { const val = v === 'tudo' ? Math.max(0, S.din) : v; if (val <= 0 || S.din < val) return 'Você não tem esse dinheiro.'; return P('Vermelho ou preto?', [['Vermelho', S => roleta(S, val)], ['Preto', S => roleta(S, val)], ['Desistir', S => 'Saiu antes de perder.']]); }])));
function roleta(S, v) { AE.conta1(S, 'apostas'); if (dado(S, .47)) { m(S, { din: v, fel: 6 }); AE.som.dinheiro(); return bom(`Ganhou ${reais(v)}!`); } m(S, { din: -v, fel: -6 }); return ruim(`Perdeu ${reais(v)}.`); }
at('Diversão', 'loteria', 'Jogar na loteria', 'bilhete', [18, 120], S => { m(S, { din: -20 }); if (chance(.00025 + AE.sorte(S) / 200)) { const v = ri(8e6, 120e6); m(S, { din: v, fel: 30 }); AE.conta1(S, 'loteria'); AE.som.dinheiro(); return bom(`GANHOU NA LOTERIA! ${reais(v)}!`); } if (chance(.02)) { m(S, { din: 900 }); return 'Acertou a quadra: R$ 900.'; } return 'Não deu nada.'; });
at('Diversão', 'videogame', 'Jogar videogame', 'dado', [5, 110], S => { m(S, { fel: 3, codigo: 1 }); return 'Zerou mais uma fase do Cidade Sem Lei.'; });
at('Diversão', 'festa', 'Dar uma festa em casa', 'presente', [14, 110], S => { m(S, { din: -800, fel: 6 }); AE.vivos(S, ['amigo']).forEach(a => a.afeto += 3); return chance(.2) ? 'Os vizinhos chamaram a polícia. Melhor festa do ano.' : 'Todo mundo se divertiu.'; });

// amor
at('Amor', 'namoro', 'Procurar namoro', 'coracao', [14, 110], S => {
  if (!S.prefere) return P('Quem você quer conhecer?', [['Homens', S => { S.prefere = 'm'; return AE.ATIVIDADES.find(a => a.id === 'namoro').fn(S); }], ['Mulheres', S => { S.prefere = 'f'; return AE.ATIVIDADES.find(a => a.id === 'namoro').fn(S); }], ['Qualquer um', S => { S.prefere = 'ambos'; return AE.ATIVIDADES.find(a => a.id === 'namoro').fn(S); }]]);
  const cs = AE.candidatos(S, 4);
  return P('No app Encontrinho, apareceram estas pessoas. Com quem você quer sair?', cs.map(c => ({ t: `${c.nome}, ${c.idade}`, sub: c.emprego, quem: c, fn: S => { const p = .35 + (S.st.apa - c.apa) / 200 + S.st.fel / 400; if (dado(S, p)) { AE.comecarNamoro(S, c); return bom(`O encontro foi ótimo. Você está namorando ${c.nome}!`); } m(S, { fel: -4 }); return pick([`${c.nome} não apareceu.`, `${c.nome} falou do ex a noite toda.`, `Vocês não tinham nada em comum.`]); } })).concat([{ t: 'Nenhuma, fechar o app', fn: S => 'Ninguém interessante hoje.' }]), { lista: true });
}, { c: S => !AE.parceiro(S) });

// dinheiro
at('Dinheiro', 'investir', 'Investir', 'grafico', [18, 120], S => P(`Você tem ${reais(S.invest || 0)} investido. O que fazer?`, [['Investir 10% do saldo', S => { const v = Math.round(Math.max(0, S.din) * .1); if (v < 100) return 'Pouco dinheiro.'; m(S, { din: -v }); S.invest = (S.invest || 0) + v; return `Investiu ${reais(v)}.`; }], ['Investir metade do saldo', S => { const v = Math.round(Math.max(0, S.din) * .5); if (v < 100) return 'Pouco dinheiro.'; m(S, { din: -v }); S.invest = (S.invest || 0) + v; return `Investiu ${reais(v)}.`; }], ['Resgatar tudo', S => { const v = S.invest || 0; S.invest = 0; m(S, { din: v }); return `Resgatou ${reais(v)}.`; }]]));
at('Dinheiro', 'divida', 'Pagar dívidas', 'moeda', [18, 120], S => { if (!S.divida) return 'Você não tem dívidas.'; const v = Math.min(S.divida, Math.max(0, S.din)); S.divida -= v; m(S, { din: -v }); return v ? `Pagou ${reais(v)}. Falta ${reais(S.divida)}.` : 'Sem dinheiro para pagar agora.'; }, { c: S => S.divida > 0 });
at('Dinheiro', 'doar', 'Doar para caridade', 'presente', [10, 120], S => P('Quanto quer doar?', [100, 5000, 100000, 1000000].map(v => [reais(v), S => { if (S.din < v) return 'Você não tem esse dinheiro.'; m(S, { din: -v, karma: Math.min(20, 2 + Math.log10(v) * 2), fel: 4 }); AE.conta1(S, 'doado', v); return bom('Obrigado! Sua doação vai ajudar muita gente.'); }])));
at('Dinheiro', 'negocio', 'Abrir um negócio', 'saco', [18, 90], S => P('Que negócio?', [
  ['Lanchonete', S => abrir(S, 'empresa', 30000, 'Sua lanchonete abriu as portas.'), 'R$ 30.000'], ['Loja de roupas', S => abrir(S, 'empresa', 60000, 'Loja aberta!'), 'R$ 60.000'],
  ['Oficina', S => abrir(S, 'empresa', 45000, 'Oficina funcionando.'), 'R$ 45.000'], ['Startup de tecnologia', S => S.hab.codigo < 55 ? 'Precisa de Programação 55+.' : abrir(S, 'startup', 20000, 'Sua startup nasceu numa garagem.'), 'R$ 20.000 · Programação 55+']
]), { c: S => !S.trab || !['empresa', 'startup'].includes(S.trab.id) });
function abrir(S, id, custo, txt) { if (S.din < custo) return 'Você não tem ' + reais(custo) + '.'; m(S, { din: -custo }); AE.contratar(S, id); return bom(txt); }

// fama
at('Fama', 'fotogram', 'Postar no Fotogram', 'camera', [12, 120], S => { const v = dado(S, .05 + S.st.apa / 900 + S.fama / 500); const g = v ? ri(20000, 500000) : Math.round(ri(1, 60) + S.seg * .01); m(S, { seg: g, fama: v ? 4 : 0 }); S.cont.maxSeg = Math.max(S.cont.maxSeg || 0, S.seg); return v ? bom(`Viralizou! +${fmt(g)} seguidores.`) : `+${fmt(g)} seguidores. Total: ${fmt(S.seg)}.`; });
at('Fama', 'tubim', 'Gravar vídeo no Tubim', 'claquete', [12, 120], S => P('Que tipo de vídeo?', [['Comédia', S => video(S, 'atuacao')], ['Gameplay', S => video(S, 'codigo')], ['Receita', S => video(S, 'culinaria')], ['Música', S => video(S, 'musica')], ['Desafio maluco', S => { if (chance(.01)) { AE.morrer(S, 'duelo'); return ruim('O desafio deu muito errado.'); } return video(S, 'esporte'); }]]));
function video(S, hab) { const v = dado(S, .05 + S.hab[hab] / 400 + S.fama / 400); const g = v ? ri(30000, 900000) : ri(5, 400); m(S, { seg: g, [hab]: 2, fama: v ? 5 : 0 }); if (S.seg > 100000) m(S, { din: Math.round(S.seg * .01) }); S.cont.maxSeg = Math.max(S.cont.maxSeg || 0, S.seg); return v ? bom(`O vídeo explodiu! +${fmt(g)} inscritos.`) : `${fmt(ri(30, 2000))} visualizações. Total de seguidores: ${fmt(S.seg)}.`; }
at('Fama', 'talentos', 'Show de talentos', 'microfone', [8, 90], S => AE.montarEvento(S, AE.EVENTOS.find(e => e.id === 'concurso_talentos')));

// crime
at('Crime', 'furto', 'Furtar uma loja', 'saco', [10, 99], S => crime(S, 'furto em loja', .62, 1, S => { const v = ri(40, 900); m(S, { din: v }); return `Saiu com ${reais(v)} em mercadoria. O coração ainda está disparado.`; }));
at('Crime', 'carteira', 'Bater carteira', 'mascara', [12, 99], S => crime(S, 'furto', .58, 1, S => { const v = ri(30, 1500); m(S, { din: v }); return `A carteira tinha ${reais(v)}.`; }));
at('Crime', 'pichar', 'Pichar um muro', 'paleta', [11, 70], S => { m(S, { arte: 3, fel: 3, karma: -2 }); if (dado(S, .7)) return 'Ficou estiloso. A cidade amanheceu com a sua marca.'; m(S, { din: -1200 }); S.ficha++; return ruim('Pegaram você. Multa de R$ 1.200 e uma tarde pintando o muro de volta.'); });
at('Crime', 'golpe', 'Aplicar um golpe pela internet', 'celular', [16, 99], S => crime(S, 'estelionato', .45 + S.st.int / 250, 3, S => { const v = ri(2000, 40000); m(S, { din: v }); AE.conta1(S, 'golpes'); return `O golpe funcionou. Você ganhou ${reais(v)} e um peso na consciência.`; }));
at('Crime', 'falsificado', 'Vender produto falsificado', 'saco', [15, 90], S => crime(S, 'venda de produto falsificado', .7, 1, S => { const v = ri(500, 6000); m(S, { din: v }); AE.conta1(S, 'golpes'); return `Vendeu tênis "Naique" falsos e ganhou ${reais(v)}.`; }));
at('Crime', 'roubo_carro', 'Roubar um carro', 'carro', [16, 90], S => mini({ tipo: 'cofre', titulo: 'Abrir a fechadura do carro', dif: .4, icone: 'carro', auto: .45 }, (S, r) => { AE.conta1(S, 'crimes'); m(S, { karma: -6 }); if (r.passou && dado(S, .75)) { const v = ri(8000, 60000); m(S, { din: v }); return bom(`Vendeu o carro num desmanche por ${reais(v)}.`); } return AE.julgamento(S, 'roubo de carro', 4); }));
at('Crime', 'assalto_casa', 'Assaltar uma casa', 'casa', [16, 90], S => P('Que casa?', [['Casa simples', S => assaltoCasa(S, .3, [1000, 8000], 3)], ['Casa de rico', S => assaltoCasa(S, .55, [20000, 120000], 5)], ['Mansão de um famoso', S => assaltoCasa(S, .8, [150000, 900000], 8)]]));
function assaltoCasa(S, dif, faixa, pena) { return mini({ tipo: 'cofre', titulo: 'Abrir o cofre da casa', dif, icone: 'cadeado', auto: .5 - dif / 3 }, (S, r) => { AE.conta1(S, 'crimes'); m(S, { karma: -8 }); if (r.passou && dado(S, .8 - dif / 3)) { const v = ri(...faixa); m(S, { din: v }); return bom(`Saiu com ${reais(v)}. Ninguém viu.`); } return AE.julgamento(S, 'invasão de domicílio', pena); }); }
at('Crime', 'assalto_banco', 'Assaltar um banco', 'moeda', [18, 85], S => P('Assaltar o Banco Cifrão é o crime mais arriscado da cidade. Tem certeza?', [
  ['Sim, abrir o cofre', S => mini({ tipo: 'cofre', titulo: 'Cofre do Banco Cifrão', dif: .85, icone: 'cadeado', auto: .3 }, (S, r) => { AE.conta1(S, 'crimes'); m(S, { karma: -12 }); if (!r.passou) return AE.julgamento(S, 'tentativa de assalto a banco', 12); return { texto: 'O cofre abriu! Agora corra.', ...mini({ tipo: 'obstaculos', skin: 'fuga', titulo: 'Fuga do banco', dif: .75, icone: 'sair', auto: .35 }, (S, r2) => { if (r2.passou) { const v = ri(800000, 5000000); m(S, { din: v, fama: 10 }); AE.conta1(S, 'assaltosBanco'); return bom(`O assalto do século! Você levou ${reais(v)}.`); } return AE.julgamento(S, 'assalto a banco', 15); }) }; })],
  ['Não, desistir', S => 'Boa escolha.']
]));
at('Crime', 'racha', 'Corrida ilegal (racha)', 'carro', [18, 70], S => { if (!S.bens.some(b => b.tipo === 'carro')) return 'Você precisa ter um carro.'; return mini({ tipo: 'obstaculos', skin: 'carro', titulo: 'Racha na avenida', dif: .55, icone: 'carro', auto: .5 }, (S, r) => { m(S, { karma: -3 }); AE.conta1(S, 'crimes'); if (r.passou) { const v = ri(3000, 30000); m(S, { din: v, fel: 8 }); return bom(`Venceu o racha e levou ${reais(v)}.`); } if (chance(.05)) { AE.morrer(S, 'carro'); return ruim('Bateu a mais de 200 por hora.'); } if (chance(.4)) return AE.julgamento(S, 'racha', 1); return 'Perdeu a corrida.'; }); });
at('Crime', 'faccao', 'Entrar para uma facção', 'mascara', [16, 70], S => AE.entrarFaccao(S), { c: S => !S.trab || S.trab.id !== 'faccao' });

// documentos
at('Documentos', 'carteira', 'Carteira de motorista', 'carro', [18, 100], S => S.lic.carro ? 'Você já tem carteira.' : (m(S, { din: -2800 }), mini({ tipo: 'obstaculos', skin: 'carro', titulo: 'Prova prática do Detran', dif: .3, icone: 'carro', auto: .7 }, (S, r) => r.passou ? (S.lic.carro = true, bom('Aprovad' + oa(S) + '! Carteira na mão.')) : ruim('Reprovad' + oa(S) + '. Bateu no cone.'))));
at('Documentos', 'moto', 'Carteira de moto', 'carro', [18, 100], S => S.lic.moto ? 'Você já tem.' : (m(S, { din: -1500 }), dado(S, .7) ? (S.lic.moto = true, bom('Carteira de moto aprovada!')) : ruim('Caiu no circuito.')));
at('Documentos', 'piloto', 'Licença de piloto', 'aviao', [18, 70], S => S.lic.aviao ? 'Você já tem.' : S.din < 60000 ? 'O curso custa R$ 60.000.' : (m(S, { din: -60000 }), dado(S, .4 + S.st.int / 250) ? (S.lic.aviao = true, bom('Licença de piloto aprovada!')) : ruim('Reprovad' + oa(S) + ' no simulador.')));
at('Documentos', 'barco', 'Arrais (barco)', 'barco', [18, 100], S => S.lic.barco ? 'Você já tem.' : (m(S, { din: -1200 }), S.lic.barco = true, bom('Agora pode pilotar barcos.')));

// bichos
at('Bichos', 'abrigo', 'Adotar no abrigo', 'pata', [6, 110], S => P('Quem você quer adotar?', [['Um cachorro', S => { const p = AE.adotarPet(S, 'cachorro'); m(S, { karma: 3 }); return bom(`Agora ${p.nome} é da família.`); }], ['Um gato', S => { const p = AE.adotarPet(S, 'gato'); m(S, { karma: 3 }); return bom(`Agora ${p.nome} é da família.`); }]]));
at('Bichos', 'petshop', 'Loja de animais', 'pata', [10, 110], S => P('Qual bicho?', D.pets.filter(p => p.preco > 0).map(p => [p.nome, S => S.din < p.preco ? 'Você não tem dinheiro.' : bom(`Comprou ${AE.adotarPet(S, p.id).nome}.`), reais(p.preco)])));

// mudança
at('Mudança', 'sair_casa', 'Sair da casa dos pais', 'porta', [17, 120], S => { S.moradia = 'aluguel'; m(S, { fel: 5 }); return 'Agora você mora de aluguel. Liberdade e boletos.'; }, { c: S => S.moradia === 'pais' });
at('Mudança', 'voltar_casa', 'Voltar para a casa dos pais', 'casa', [18, 120], S => { if (!AE.vivos(S, ['mae', 'pai']).length) return 'Seus pais não estão mais aqui.'; S.moradia = 'pais'; m(S, { fel: -2 }); return 'Seu quarto continua igual. Até o pôster.'; }, { c: S => S.moradia === 'aluguel' });
at('Diversão', 'passeio', 'Passear pela cidade', 'trem', [8, 110], S => AE.transporte(S, pick(['o centro', 'o parque', 'a praia', 'o shopping', 'o museu', 'a feira']), 'local', S => { m(S, { fel: ri(2, 5) }); return pick(['Passou a tarde andando sem rumo.', 'Tomou um sorvete e viu o pôr do sol.', 'Achou uma loja de discos antigos.']); }));
at('Mudança', 'regiao', 'Mudar de região (alugar)', 'mapa', [18, 120], S => AE.P('Para onde você quer se mudar? Você vai morar de aluguel.', D.locais.filter(l => l.id !== S.local).map(l => [l.nome, S => AE.transporte(S, ({ favela: 'a comunidade', roca: 'a roça', cidade: 'a cidade grande' })[l.id], 'local', S => { S.local = l.id; S.moradia = 'aluguel'; m(S, { din: -2000, fel: 3 }); return `Agora você mora ${({ favela: 'numa comunidade no morro', roca: 'na roça', cidade: 'na cidade grande' })[l.id]}.`; }), l.desc])));
at('Mudança', 'cidade', 'Mudar de cidade', 'mapa', [18, 120], S => { const lista = S.pais === 'br' ? D.cidades.map(c => [c.id, `${c.nome}, ${c.uf}`, c.nome]) : D.paisPorId(S.pais).cidades.map(c => [c, c, c]); return P('Para qual cidade?', lista.filter(c => c[0] !== S.cidade).map(([id, rot, nome]) => [rot, S => AE.transporte(S, nome, 'nacional', S => { S.cidade = id; m(S, { din: -3000, fel: 3 }); if (S.trab && S.trab.id === 'bope' && id !== 'rj') { AE.sair(S, true); return `Mudou para ${nome}. O BOPE fica no Rio de Janeiro, então você deixou a tropa.`; } return `Mudou para ${nome}.`; })]), { lista: true }); });
at('Mudança', 'emigrar', 'Morar em outro país', 'globo', [18, 100], S => P('Para qual país você quer se mudar?', D.paises.filter(p => p.id !== S.pais).map(p => ({ t: p.nome, sub: `${D.idiomas[p.lingua]}${AE.falaIdioma(S, p.lingua) ? ' (você fala)' : ''} · salários ${p.salario >= 1.5 ? 'altos' : p.salario >= .95 ? 'médios' : 'baixos'} · custa ${reais(Math.round(15000 * p.custo))}`, fn: S => {
  const custo = Math.round(15000 * p.custo);
  if (S.din < custo) return 'Você precisa de pelo menos ' + reais(custo) + ' para a mudança.';
  const cidadao = (S.cidadania || []).includes(p.id) || p.id === (S.paisNatal || 'br');
  const chanceVisto = cidadao ? 1 : p.visto + S.edu.nivel / 15 + (AE.falaIdioma(S, p.lingua) ? .2 : 0) + (S.din > 300000 ? .15 : 0) + (S.trab && S.trab.nivel >= 2 ? .1 : 0) - (S.ficha ? .3 : 0);
  return P(`Como você vai tentar entrar ${p.de}?`, [
    ['Pedir visto de trabalho', S => { if (!dado(S, chanceVisto)) { m(S, { din: -800, fel: -5 }); return ruim('O visto foi negado. A taxa de R$ 800 não volta.'); } return AE.transporte(S, p.nome, 'internacional', S => { m(S, { din: -custo, fel: 6 }); AE.conta1(S, 'viagens'); AE.mudarDePais(S, p.id); return bom(`Você agora mora em ${AE.cidadeNome(S)}.`); }); }, cidadao ? 'Você já é cidadão' : `Chance de aprovar: ${Math.round(clamp(chanceVisto, .02, .98) * 100)}%`],
    ['Pedir visto de estudante', S => { if (S.din < custo + 30000) return 'Precisa de mais ' + reais(30000) + ' para o curso.'; if (!dado(S, chanceVisto + .15)) return ruim('Visto de estudante negado.'); return AE.transporte(S, p.nome, 'internacional', S => { m(S, { din: -custo - 30000 }); AE.mudarDePais(S, p.id); AE.aprenderIdioma(S, p.lingua, 60); return bom('Chegou para estudar. Em um ano você já se vira no idioma.'); }); }],
    ...(cidadao ? [] : [['Entrar como turista e ficar escondido', S => { m(S, { karma: -4 }); return AE.transporte(S, p.nome, 'internacional', S => { m(S, { din: -custo }); AE.mudarDePais(S, p.id); S.ilegal = true; return 'Você está no país sem documentos. Cuidado com a imigração.'; }); }, 'Arriscado']]),
    ['Desistir', S => 'Ficou onde está.']
  ]);
} })), { lista: true }));
at('Mente e corpo', 'idioma', 'Curso de idiomas', 'balao', [8, 110], S => P('Qual idioma você quer aprender?', Object.entries(D.idiomas).filter(([k]) => !AE.falaIdioma(S, k)).map(([k, n]) => [n, S => { const c = 1500; if (S.din < c && S.idade >= 18) return 'O curso custa ' + reais(c) + ' por ano.'; if (S.idade >= 18) m(S, { din: -c }); const ok = AE.aprenderIdioma(S, k, 20 + Math.round(S.st.int / 3)); m(S, { int: 1 }); return ok ? bom(`Você agora fala ${n.toLowerCase()}!`) : `Um ano de aulas de ${n.toLowerCase()}. Progresso: ${Math.min(99, S.estIdioma[k])}%.`; }, `Progresso: ${Math.min(99, (S.estIdioma || {})[k] || 0)}%`])));
})();

/* ======================= AÇÕES COM PESSOAS ======================= */
(function () {
const { clamp, ri, pick, chance, reais } = AE.u;
const m = (S, o) => AE.mod(S, o);
const af = (p, v) => { p.afeto = clamp(p.afeto + v, 0, 100); };
const bom = t => [t, 'bom'], ruim = t => [t, 'ruim'];
AE.acoesPessoa = function (S, p) {
  if (!p.vivo) return [{ nome: 'Visitar o túmulo', icone: 'lapide', fn: S => { m(S, { fel: 2 }); return `Você levou flores para ${p.nome}.`; } }];
  const l = [], add = (nome, icone, fn, sub) => l.push({ nome, icone, fn, sub });
  const crianca = S.idade < 12, eleFil = p.rel === 'filho' || p.rel === 'neto';
  add('Passar um tempo junto', 'relogio', S => { af(p, ri(4, 10)); m(S, { fel: 3 }); return pick([`Vocês foram ao parque e riram muito.`, `Assistiram um filme e dividiram a pipoca.`, `Conversaram por horas sobre a vida.`, `Cozinharam juntos. Ficou comível.`]); });
  add('Conversar', 'balao', S => { af(p, ri(1, 5)); return pick([`${p.nome} contou uma fofoca ótima.`, `Falaram do tempo. Foi bom mesmo assim.`, `${p.nome} pediu um conselho e você ajudou.`]); });
  add('Elogiar', 'sorriso', S => { af(p, ri(3, 7)); return `${p.nome} ficou com um sorrisinho o resto do dia.`; });
  if (S.idade >= 10 && S.din > 50) add('Dar um presente', 'presente', S => AE.P(`Que presente para ${p.nome}?`, [[`Algo simples (${reais(80)})`, S => { m(S, { din: -80 }); af(p, 6); return 'Gostou bastante.'; }], [`Algo caro (${reais(1500)})`, S => { if (S.din < 1500) return 'Você não tem esse dinheiro.'; m(S, { din: -1500 }); af(p, 15); return bom(`${p.nome} ficou emocionad${AE.oa(p)}.`); }], ['Uma carta escrita à mão', S => { af(p, 9); m(S, { escrita: 1 }); return `${p.nome} guardou a carta na carteira.`; }]]));
  if (['mae', 'pai', 'avo'].includes(p.rel)) {
    add('Pedir dinheiro', 'moeda', S => { if (chance(p.afeto / 140)) { const v = crianca ? ri(5, 50) : ri(100, 3000) * (S.familia === 'rica' || S.familia === 'milionaria' ? 8 : 1); m(S, { din: v }); af(p, -3); return bom(`${p.nome} te deu ${reais(v)}.`); } af(p, -6); return `${p.nome} disse "dinheiro não nasce em árvore".`; });
    if (crianca) add('Pedir um bicho de estimação', 'pata', S => chance(p.afeto / 130) ? bom(`Ganhou ${AE.adotarPet(S, pick(['cachorro', 'gato', 'coelho', 'hamster', 'peixe'])).nome}!`) : 'Não deixaram. "Quem vai cuidar?"');
  }
  if (!eleFil || p.idade >= 12) add('Discutir', 'alerta', S => { af(p, -ri(6, 14)); m(S, { fel: -2 }); return pick([`Vocês discutiram por causa de política.`, `A discussão foi parar no assunto de 2009.`, `${p.nome} bateu a porta.`]); });
  add('Insultar', 'x', S => { af(p, -ri(12, 22)); m(S, { karma: -2 }); return `${p.nome} ficou muito magoad${AE.oa(p)}.`; });
  if (['amigo', 'irmao', 'colega'].includes(p.rel)) add('Pregar uma peça', 'brilho', S => chance(.6) ? (af(p, 3), m(S, { fel: 3 }), `${p.nome} caiu direitinho e riu junto.`) : (af(p, -8), `${p.nome} não achou graça.`));
  if (['amigo', 'colega', 'inimigo'].includes(p.rel) && S.idade >= 8) add('Brigar', 'mascara', S => { m(S, { karma: -3 }); if (chance(.45 + S.hab.esporte / 250)) { af(p, -20); m(S, { fel: 3 }); return `Você venceu a briga contra ${p.nome}.`; } m(S, { sau: -ri(5, 15) }); af(p, -15); return ruim(`${p.nome} te deu uma surra.`); });
  if (p.rel === 'amigo') add('Terminar a amizade', 'sair', S => { p.rel = 'ex'; p.rel = 'colega'; af(p, -30); return `Você se afastou de ${p.nome}.`; });
  if (p.rel === 'inimigo' || p.rel === 'colega') add('Fazer as pazes', 'check', S => chance(.5) ? (p.rel = 'amigo', af(p, 30), bom(`${p.nome} aceitou. Agora são amigos.`)) : `${p.nome} recusou.`);
  if (['namoro', 'noivo', 'conjuge'].includes(p.rel)) {
    add('Sair para um encontro', 'coracao', S => { m(S, { din: -150, fel: 5 }); af(p, ri(6, 12)); return pick(['Jantar à luz de velas.', 'Cinema e mãos dadas.', 'Piquenique no parque.']); });
    add('Viajar juntos', 'aviao', S => S.din < 4000 ? 'Falta dinheiro para a viagem.' : (m(S, { din: -4000, fel: 10 }), af(p, 15), AE.conta1(S, 'viagens'), 'Uma semana na praia, só vocês dois.'));
    if (p.rel === 'namoro' && S.idade >= 18) add('Pedir em casamento', 'anel', S => { const anel = Math.min(Math.max(1500, Math.round(S.din * .05)), 30000); if (chance(p.afeto / 110)) { m(S, { din: -anel }); p.rel = 'noivo'; AE.som.amor(); return bom(`${p.nome} disse SIM!`); } af(p, -15); return ruim(`${p.nome} disse que ainda não está pront${AE.oa(p)}.`); });
    if (p.rel === 'noivo') add('Marcar o casamento', 'anel', S => AE.montarEvento(S, AE.EVENTOS.find(e => e.id === 'casamento_festa')));
    if (p.rel === 'conjuge' && S.idade >= 18) add('Tentar ter um filho', 'bebe', S => { const idM = S.g === 'f' ? S.idade : p.idade; if (idM > 50 && p.g === 'f' || S.g === 'f' && S.idade > 50) return 'Não dá mais para ter filhos biológicos. Que tal adotar?'; if (chance(idM > 40 ? .25 : .6)) { AE.terFilho(S, p); af(p, 10); return bom('Vem bebê por aí, e já nasceu!'); } return 'Ainda não aconteceu.'; });
    if (p.rel === 'conjuge') add('Adotar uma criança', 'pessoas', S => { m(S, { din: -5000, karma: 5 }); AE.terFilho(S, p, true); return bom('Uma criança ganhou um lar.'); });
    add(p.rel === 'conjuge' ? 'Pedir o divórcio' : 'Terminar', 'sair', S => { AE.terminar(S, p); return ruim(p.rel === 'ex' ? 'Acabou.' : ''); });
  }
  if (eleFil) {
    if (p.idade < 12) add('Ler uma história', 'livro', S => { af(p, 6); p.int = clamp((p.int || 50) + 2, 0, 100); return `${p.nome} dormiu antes do final.`; });
    if (p.idade < 18 && S.din > 100) add('Dar mesada', 'moeda', S => { m(S, { din: -100 }); af(p, 4); return `${p.nome} gastou tudo em figurinhas.`; });
    if (p.idade >= 18 && S.din > 10000) add('Ajudar com dinheiro', 'saco', S => { const v = Math.round(S.din * .1); m(S, { din: -v }); af(p, 12); return `Deu ${reais(v)} para ${p.nome}.`; });
  }
  return l;
};
})();
