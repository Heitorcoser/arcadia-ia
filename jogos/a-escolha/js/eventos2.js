/* =========================================================================
   A ESCOLHA · mais situações com escolha (todas as idades)
   ========================================================================= */
'use strict';
(function () {
const { clamp, ri, pick, chance, reais, fmt } = AE.u;
const D = AE.D;
const m = (S, o) => AE.mod(S, o);
const oa = S => AE.pv(S, 'o', 'a');
const dado = (S, p) => chance(clamp(p + AE.sorte(S), .02, .98));
const bom = t => [t, 'bom'], ruim = t => [t, 'ruim'];
const alguem = (S, rels) => { const l = AE.vivos(S, rels); return l.length ? pick(l) : null; };
const amigo = S => alguem(S, ['amigo']) || AE.novoAmigo(S);
const pai = S => alguem(S, ['mae', 'pai']);
const temTrab = (S, ids) => S.trab && (!ids || ids.includes(S.trab.id));
const ev = o => AE.EVENTOS.push(o);
const af = (p, v) => { if (p) p.afeto = clamp(p.afeto + v, 0, 100); };

/* ---------------- primeira infância ---------------- */
ev({ id: 'bebe_choro', a: [0, 1], f: S => ({ t: 'São 3 da manhã e você acordou chorando. O que você quer?', o: [
  ['Mamar', S => { m(S, { sau: 2 }); return 'Dormiu logo depois. Missão cumprida.'; }],
  ['Colo e música', S => { m(S, { fel: 3 }); af(pai(S), 3); return 'Ouviu uma canção de ninar desafinada. Adorou.'; }],
  ['Só chorar mais alto', S => { af(pai(S), -3); return 'Acordou o prédio inteiro.'; }]] }) });
ev({ id: 'primeiros_passos', a: [1, 2], u: 1, f: S => ({ t: 'Você ficou de pé sozinh' + oa(S) + ' pela primeira vez.', o: [
  ['Dar o primeiro passo', S => { m(S, { fel: 4, esporte: 2 }); return 'Três passos e um tombo. Todo mundo aplaudiu.'; }],
  ['Sentar de novo, cansou', S => 'Engatinhar é mais rápido.'],
  ['Correr direto para o cachorro', S => { m(S, { fel: 5 }); return 'Abraçou o cachorro com toda a força.'; }]] }) });
ev({ id: 'brinquedo_irmao', a: [3, 9], c: S => AE.vivos(S, ['irmao']).length, f: S => { const i = alguem(S, ['irmao']); return { t: `${i.nome} pegou o seu brinquedo favorito e não quer devolver.`, o: [
  ['Pedir de volta', S => chance(.5) ? (af(i, 2), 'Devolveu resmungando.') : 'Não devolveu. Chorou mais alto que você.'],
  ['Puxar com força', S => { af(i, -8); return chance(.5) ? 'Você ganhou o cabo de guerra.' : 'O brinquedo quebrou no meio.'; }],
  ['Emprestar de boa', S => { af(i, 8); m(S, { karma: 3 }); return 'Brincaram juntos a tarde toda.'; }],
  ['Contar para a mãe', S => { af(i, -4); return 'A mãe confiscou o brinquedo dos dois.'; }]] }; } });
ev({ id: 'medo_escuro', a: [3, 9], f: S => ({ t: 'Você acha que tem um monstro embaixo da cama.', o: [
  ['Olhar com a lanterna', S => { m(S, { fel: 3 }); return 'Era só uma meia. Uma meia muito suspeita.'; }],
  ['Dormir na cama dos pais', S => { af(pai(S), 2); return 'Chutou todo mundo a noite inteira.'; }],
  ['Fazer amizade com o monstro', S => { m(S, { fel: 4, escrita: 2 }); return 'Deu um nome para ele: Gervásio.'; }]] }) });
ev({ id: 'parque_diversao', a: [4, 14], f: S => ({ t: 'Passeio no parque de diversões! Qual brinquedo primeiro?', o: [
  ['Montanha-russa', S => S.idade < 8 ? 'Altura mínima não atingida. Ficou olhando com inveja.' : (m(S, { fel: 7 }), chance(.2) ? 'Vomitou na saída. Valeu a pena.' : 'Gritou do começo ao fim.')],
  ['Carrinho bate-bate', S => { m(S, { fel: 6 }); return 'Bateu em todo mundo. Inclusive no seu pai.'; }],
  ['Casa mal-assombrada', S => { m(S, { fel: chance(.5) ? 5 : -3 }); return chance(.5) ? 'Riu do fantasma de lençol.' : 'Saiu correndo no meio.'; }],
  ['Algodão-doce e roda-gigante', S => { m(S, { fel: 5 }); return 'Viu a cidade inteira lá de cima.'; }]] }) });
ev({ id: 'vacina', a: [2, 12], f: S => ({ t: 'Dia de tomar vacina no posto de saúde.', o: [
  ['Ser corajos' + oa(S), S => { m(S, { sau: 3 }); return 'Nem chorou. Ganhou um pirulito.'; }],
  ['Fugir pelo corredor', S => { m(S, { sau: 3 }); return 'Três enfermeiras te pegaram. Tomou a vacina mesmo assim.'; }],
  ['Chorar antes da agulha', S => { m(S, { sau: 3 }); return 'Nem doeu. O choro foi preventivo.'; }]] }) });
ev({ id: 'desenho_parede', a: [3, 7], f: S => ({ t: 'Você achou canetinhas e uma parede branca enorme.', o: [
  ['Fazer uma obra-prima', S => { m(S, { arte: 5, fel: 4 }); af(pai(S), -6); return 'Desenhou a família inteira. Ninguém gostou da sua arte. Ainda.'; }],
  ['Desenhar no papel', S => { m(S, { arte: 3 }); return 'Sua mãe pendurou na geladeira.'; }],
  ['Desenhar no gato', S => S.pets.some(p => p.vivo && p.tipo === 'gato') ? 'O gato agora tem bolinhas azuis.' : 'Não tem gato. Desenhou no irmão.']] }) });
ev({ id: 'historia_dormir', a: [3, 8], f: S => ({ t: 'Na hora de dormir, que história você quer ouvir?', o: [
  ['De dragões', S => { m(S, { escrita: 2, fel: 3 }); return 'Sonhou que voava num dragão.'; }],
  ['De piratas', S => { m(S, { fel: 3 }); return 'Acordou querendo um tapa-olho.'; }],
  ['Inventar a sua própria', S => { m(S, { escrita: 4 }); return 'Sua história tinha um sapo astronauta. Genial.'; }]] }) });

/* ---------------- escola ---------------- */
ev({ id: 'apresentacao_classe', a: [8, 17], c: S => S.edu.escola, f: S => ({ t: 'Você tem que apresentar um trabalho na frente da turma toda.', o: [
  ['Ensaiar muito antes', S => { S.edu.nota += 5; m(S, { lideranca: 2 }); return 'Falou bonito. A professora elogiou.'; }],
  ['Improvisar', S => dado(S, .4 + S.hab.atuacao / 200) ? (S.edu.nota += 4, 'Ninguém percebeu que foi improviso.') : (S.edu.nota -= 4, m(S, { fel: -4 }), 'Travou no meio. Silêncio eterno.')],
  ['Fingir que está rouc' + oa(S), S => { S.edu.nota -= 2; return 'A professora deixou para semana que vem. A ansiedade continua.'; }]] }) });
ev({ id: 'excursao', a: [7, 16], c: S => S.edu.escola, f: S => ({ t: 'Excursão da escola! Para onde a turma vai?', o: [
  ['Museu de história', S => { m(S, { int: 3, fel: 3 }); return 'Viu um esqueleto de dinossauro de verdade.'; }],
  ['Zoológico', S => { m(S, { fel: 5, ciencia: 2 }); return 'Um macaco roubou o lanche de um colega.'; }],
  ['Fábrica de chocolate', S => { m(S, { fel: 7, sau: -1 }); return 'Comeu amostras até passar mal. Feliz.'; }],
  ['Fugir da excursão e ir ao shopping', S => dado(S, .5) ? (m(S, { fel: 6 }), 'Ninguém percebeu. Lendário.') : AE.suspensao(S, 'a turma do fundão')]] }) });
ev({ id: 'professor_injusto', a: [9, 17], c: S => S.edu.escola, f: S => ({ t: 'O professor te deu nota baixa numa prova que você tem certeza que acertou.', o: [
  ['Pedir revisão com educação', S => dado(S, .5) ? (S.edu.nota += 6, bom('Ele corrigiu de novo e aumentou sua nota.')) : 'Ele manteve a nota. Pelo menos você tentou.'],
  ['Reclamar com a direção', S => dado(S, .35) ? (S.edu.nota += 6, 'A direção te deu razão.') : (S.edu.nota -= 3, 'Agora o professor implica com você.')],
  ['Aceitar', S => { m(S, { fel: -3 }); return 'Engoliu a nota.'; }]] }) });
ev({ id: 'recreio_lanche', a: [6, 14], f: S => ({ t: 'Um colega esqueceu o lanche e está com fome no recreio.', o: [
  ['Dividir o seu', S => { m(S, { karma: 4, fel: 3 }); AE.novoAmigo(S, { idade: S.idade }); return 'Ganhou um amigo para a vida.'; }],
  ['Vender metade', S => { m(S, { din: 3, negocios: 2, karma: -1 }); return 'Cobrou R$ 3 pela metade do sanduíche. Empreendedor.'; }],
  ['Comer na frente dele', S => { m(S, { karma: -3 }); return 'Que crueldade.'; }]] }) });
ev({ id: 'eleicao_representante', a: [10, 17], c: S => S.edu.escola, f: S => ({ t: 'Eleição de representante de turma. Você vai concorrer?', o: [
  ['Concorrer prometendo recreio mais longo', S => dado(S, .35 + S.hab.lideranca / 200) ? (m(S, { lideranca: 6, fel: 6 }), bom('Eleit' + oa(S) + '! O recreio não aumentou.')) : 'Perdeu para o aluno que prometeu pizza.'],
  ['Ser cabo eleitoral de um amigo', S => { m(S, { lideranca: 3 }); return 'Seu amigo ganhou. Você virou vice informal.'; }],
  ['Votar em branco', S => 'Democracia.']] }) });
ev({ id: 'celular_aula', a: [11, 17], c: S => S.edu.escola, f: S => ({ t: 'Seu celular tocou alto no meio da aula.', o: [
  ['Desligar rápido e pedir desculpa', S => 'A professora suspirou e seguiu.'],
  ['Atender', S => { S.edu.nota -= 4; return 'Era sua avó. A turma inteira ouviu ela mandando beijo.'; }],
  ['Fingir que não é seu', S => chance(.5) ? 'Funcionou. O colega do lado levou a bronca.' : 'O toque era a sua música favorita. Todo mundo sabia.']] }) });
ev({ id: 'gincana', a: [8, 17], c: S => S.edu.escola, f: S => ({ t: 'Gincana da escola! Qual prova você assume?', o: [
  ['Corrida do saco', S => dado(S, .3 + S.st.sau / 300) ? (m(S, { fel: 6 }), 'Venceu! Sua equipe te carregou nos ombros.') : 'Caiu de cara. Mas levantou rindo.'],
  ['Quiz de conhecimentos gerais', S => dado(S, S.st.int / 120) ? (m(S, { fel: 6, int: 1 }), 'Acertou todas!') : 'Errou a capital da Austrália.'],
  ['Arrecadar mais latinhas', S => { m(S, { karma: 3 }); return 'Encheu uma caçamba. Ponto para a equipe.'; }]] }) });
ev({ id: 'formatura_baile', a: [17, 18], u: 1, f: S => ({ t: 'Baile de formatura! Com quem você vai?', o: [
  ['Com o seu par romântico', S => { const p = AE.parceiro(S); if (p) { af(p, 10); return `Você e ${p.nome} dançaram a noite toda.`; } m(S, { fel: -2 }); return 'Você não tem par. Foi com a turma.'; }],
  ['Com os amigos', S => { m(S, { fel: 7 }); AE.vivos(S, ['amigo']).forEach(a => af(a, 3)); return 'Fotos ridículas que vão durar para sempre.'; }],
  ['Não ir', S => 'Ficou em casa vendo série.']] }) });
ev({ id: 'colega_pede_cola', a: [10, 22], c: S => S.edu.escola || S.edu.estudando, f: S => { const a = amigo(S); return { t: `${a.nome} pede para copiar suas respostas na prova.`, o: [
  ['Deixar copiar', S => { af(a, 8); m(S, { karma: -2 }); return dado(S, .7) ? 'Ninguém viu. Os dois foram bem.' : AE.suspensao(S, a.nome); }],
  ['Dizer não', S => { af(a, -6); m(S, { karma: 2 }); return a.nome + ' ficou chatead' + AE.oa(a) + '. Você ficou em paz.'; }],
  ['Passar as respostas erradas de propósito', S => { af(a, -20); m(S, { karma: -3, fel: 3 }); return 'Que maldade engraçada.'; }]] }; } });

/* ---------------- adolescência ---------------- */
ev({ id: 'espinhas', a: [12, 18], f: S => ({ t: 'Apareceram espinhas na véspera da foto da escola.', o: [
  ['Espremer tudo', S => { m(S, { apa: -3 }); return 'Ficou pior. Bem pior.'; }],
  ['Usar corretivo emprestado', S => { m(S, { apa: 1 }); return 'Ninguém percebeu na foto.'; }],
  ['Não ligar', S => { m(S, { fel: 2 }); return 'Todo mundo tem espinha. Sua autoestima agradece.'; }]] }) });
ev({ id: 'quarto_bagunca', a: [11, 19], f: S => ({ t: 'Sua mãe ameaça jogar fora tudo que estiver no chão do seu quarto.', o: [
  ['Arrumar tudo', S => { af(alguem(S, ['mae']), 5); return 'Achou um sanduíche de 2023 embaixo da cama.'; }],
  ['Enfiar tudo no armário', S => chance(.5) ? 'O armário segurou. Por enquanto.' : 'O armário explodiu na frente dela.'],
  ['Desafiar', S => { af(alguem(S, ['mae']), -8); return 'Ela jogou fora seu tênis favorito. Ela não estava brincando.'; }]] }) });
ev({ id: 'fim_de_semana_teen', a: [13, 19], f: S => ({ t: 'Sábado livre. O que fazer?', o: [
  ['Maratona de série', S => { m(S, { fel: 4 }); return 'Viu uma temporada inteira. Sem arrependimentos.'; }],
  ['Andar de skate com a galera', S => { m(S, { esporte: 3, fel: 5 }); return chance(.15) ? (m(S, { sau: -6 }), 'Ralou o joelho inteiro.') : 'Acertou uma manobra nova!'; }],
  ['Ajudar em casa', S => { AE.vivos(S, ['mae', 'pai']).forEach(p => af(p, 4)); return 'Seus pais ficaram desconfiados de tanta bondade.'; }],
  ['Estudar para o futuro', S => { m(S, { int: 2 }); if (S.edu.escola) S.edu.nota += 3; return 'Seu eu do futuro agradece.'; }]] }) });
ev({ id: 'primeiro_beijo', a: [13, 17], u: 1, c: S => AE.parceiro(S), f: S => { const p = AE.parceiro(S); return { t: `Você e ${p.nome} estão sozinhos no portão. O clima está no ar.`, o: [
  ['Dar o primeiro beijo', S => { af(p, 12); m(S, { fel: 10 }); return 'Bateram os dentes. Perfeito mesmo assim.'; }],
  ['Dar só um abraço', S => { af(p, 4); return 'Fofo e seguro.'; }],
  ['Sair correndo de vergonha', S => { af(p, -5); return 'Correu tanto que tropeçou no portão.'; }]] }; } });
ev({ id: 'mesada_dobro', a: [12, 17], f: S => ({ t: 'Você quer pedir aumento de mesada.', o: [
  ['Fazer uma apresentação com gráficos', S => dado(S, .45 + S.st.int / 300) ? (m(S, { din: 300, negocios: 3 }), 'Convenceu! Seus pais ficaram impressionados.') : 'Bonito, mas não.'],
  ['Prometer lavar a louça todo dia', S => { m(S, { din: 150 }); return 'Aumento aprovado. A louça é sua.'; }],
  ['Arrumar um bico vendendo doce', S => { m(S, { din: ri(100, 600), negocios: 3 }); return 'Vendeu brigadeiro na escola. Sucesso.'; }]] }) });
ev({ id: 'grupo_amigos_briga', a: [12, 25], f: S => { const a = amigo(S), b = AE.novoAmigo(S); return { t: `${a.nome} e ${b.nome} brigaram e cada um quer que você fique do lado dele.`, o: [
  [`Ficar do lado de ${a.nome}`, S => { af(a, 10); af(b, -25); return `${b.nome} parou de falar com você.`; }],
  [`Ficar do lado de ${b.nome}`, S => { af(b, 10); af(a, -25); return `${a.nome} parou de falar com você.`; }],
  ['Juntar os dois para fazer as pazes', S => dado(S, .5) ? (af(a, 6), af(b, 6), bom('Funcionou! O grupo voltou.')) : 'Brigaram de novo, agora com você no meio.']] }; } });
ev({ id: 'show_famoso', a: [13, 40], c: S => S.din > 400, f: S => ({ t: 'Sua banda favorita vai fazer show na cidade. Ingresso: R$ 400.', o: [
  ['Comprar e ir', S => { m(S, { din: -400, fel: 10 }); return chance(.1) ? bom('O vocalista apontou para você na plateia!') : 'Gritou até perder a voz.'; }],
  ['Tentar entrar de graça', S => dado(S, .3) ? (m(S, { fel: 8 }), 'Pulou a grade e assistiu na primeira fila.') : (m(S, { fel: -4 }), 'O segurança te levou para fora.')],
  ['Ver pela live', S => 'Não é a mesma coisa.']] }) });
ev({ id: 'carteira_falsa', a: [15, 17], f: S => ({ t: 'Um amigo oferece uma carteira de identidade falsa para entrar em festas.', o: [
  ['Comprar', S => { m(S, { din: -150, karma: -3 }); return dado(S, .6) ? 'Funcionou na primeira festa.' : AE.julgamento(S, 'uso de documento falso', 1); }],
  ['Recusar', S => 'Esperar mais um pouco não mata.']] }) });

/* ---------------- faculdade e começo da vida adulta ---------------- */
ev({ id: 'republica', a: [18, 26], c: S => S.edu.estudando, f: S => ({ t: 'Você pode morar numa república de estudantes com mais seis pessoas.', o: [
  ['Morar na república', S => { S.moradia = 'aluguel'; m(S, { fel: 6 }); AE.novoAmigo(S); AE.novoAmigo(S); return 'Banheiro disputado, amizades eternas.'; }],
  ['Continuar com a família', S => 'Comida pronta e roupa lavada.']] }) });
ev({ id: 'estagio', a: [19, 26], c: S => S.edu.estudando && !S.trab, f: S => ({ t: 'Abriu uma vaga de estágio na sua área.', o: [
  ['Candidatar', S => dado(S, .35 + S.st.int / 250) ? (m(S, { din: 9000, int: 2 }), S.edu.estudando.nota += 4, bom('Passou! Experiência e uma bolsa de R$ 9 mil no ano.')) : 'Não passou desta vez.'],
  ['Focar só nos estudos', S => { S.edu.estudando.nota += 5; return 'Notas lá em cima.'; }]] }) });
ev({ id: 'professor_orientador', a: [19, 35], c: S => S.edu.estudando, f: S => ({ t: 'Um professor quer você como assistente de pesquisa.', o: [
  ['Aceitar', S => { m(S, { ciencia: 6, int: 3, fel: -2 }); S.edu.estudando.nota += 6; return 'Muito trabalho, mas seu nome vai sair num artigo.'; }],
  ['Recusar', S => 'Tempo livre preservado.']] }) });
ev({ id: 'mochilao', a: [18, 30], c: S => S.din > 5000, f: S => ({ t: 'Uns amigos vão fazer um mochilão de um mês. Topa?', o: [
  ['Topar', S => { m(S, { din: -5000, fel: 12 }); AE.conta1(S, 'viagens'); AE.vivos(S, ['amigo']).forEach(a => af(a, 5)); return chance(.1) ? 'Perdeu o passaporte, achou de volta e ganhou uma história para a vida.' : 'Dormiu em albergue, comeu macarrão instantâneo e foi feliz.'; }],
  ['Juntar dinheiro', S => 'Responsável demais.']] }) });
ev({ id: 'primeiro_salario', a: [16, 30], u: 1, c: S => S.trab || S.mp, f: S => ({ t: 'Caiu seu primeiro salário! O que fazer?', o: [
  ['Presentear os pais', S => { AE.vivos(S, ['mae', 'pai']).forEach(p => af(p, 12)); m(S, { din: -500, fel: 6 }); return 'Sua mãe guardou o embrulho do presente.'; }],
  ['Guardar tudo', S => { m(S, { negocios: 2 }); return 'Começou a poupança.'; }],
  ['Gastar tudo num fim de semana', S => { m(S, { din: -1500, fel: 8 }); return 'Segunda-feira chegou com o saldo zerado.'; }]] }) });
ev({ id: 'cartao_credito', a: [18, 40], f: S => ({ t: 'O banco te ofereceu um cartão de crédito com limite alto.', o: [
  ['Aceitar e usar com cuidado', S => { m(S, { negocios: 1 }); return 'Cartão guardado para emergências.'; }],
  ['Aceitar e comprar tudo que quer', S => { m(S, { fel: 8 }); S.divida += ri(5000, 25000); return ruim('Comprou muita coisa. A fatura chegou.'); }],
  ['Recusar', S => 'Dinheiro na mão, sem susto.']] }) });

/* ---------------- vida adulta ---------------- */
ev({ id: 'vizinho_novo', a: [18, 95], f: S => { const v = AE.novaPessoa(S, 'colega', { idade: S.idade + ri(-10, 20) }); return { t: `${v.nome} se mudou para a casa ao lado e tocou a campainha para se apresentar.`, o: [
  ['Convidar para um café', S => { v.rel = 'amigo'; af(v, 15); m(S, { fel: 3 }); return 'Virou seu amigo.'; }],
  ['Cumprimentar rápido', S => 'Educado e breve.'],
  ['Fingir que não está em casa', S => { v.rel = 'colega'; return 'Ficou quieto atrás da porta. Clássico.'; }]] }; } });
ev({ id: 'carro_quebrou', a: [18, 95], c: S => S.bens.some(b => b.tipo === 'carro'), f: S => ({ t: 'Seu carro quebrou no meio da estrada.', o: [
  ['Chamar o guincho e a oficina', S => { m(S, { din: -ri(800, 4500) }); return 'O mecânico disse que "pode ser várias coisas".'; }],
  ['Tentar consertar sozinh' + oa(S), S => dado(S, .35) ? (m(S, { fel: 5 }), 'Consertou com fita e coragem.') : (m(S, { din: -2500 }), 'Piorou. Agora tem que trocar a peça inteira.')],
  ['Vender o carro na hora', S => { const b = S.bens.find(x => x.tipo === 'carro'); AE.vender(S, b); m(S, { din: -Math.round(b.valor * .3) }); return 'Vendeu barato, mas se livrou.'; }]] }) });
ev({ id: 'reforma_casa', a: [22, 95], c: S => S.bens.some(b => b.tipo === 'imovel'), f: S => ({ t: 'Sua casa precisa de uma reforma.', o: [
  ['Contratar uma empresa boa', S => { const b = S.bens.find(x => x.tipo === 'imovel'); m(S, { din: -Math.round(b.valor * .06), fel: 5 }); b.valor = Math.round(b.valor * 1.1); return 'Ficou linda e valorizou.'; }],
  ['Fazer você mesm' + oa(S), S => dado(S, .5) ? (m(S, { din: -3000, fel: 4 }), 'Ficou ótimo! Orgulho de você.') : (m(S, { din: -6000 }), 'Caiu o reboco. Contratou alguém no fim.')],
  ['Deixar para depois', S => 'O teto continua pingando.']] }) });
ev({ id: 'amigo_casamento', a: [20, 70], f: S => { const a = amigo(S); return { t: `${a.nome} vai casar e te chamou para ser padrinho.`.replace('padrinho', AE.pv(S, 'padrinho', 'madrinha')), o: [
  ['Aceitar e fazer um discurso emocionante', S => { af(a, 12); return dado(S, .5 + S.hab.escrita / 200) ? 'Todo mundo chorou. Discurso histórico.' : 'Esqueceu o discurso no meio, mas foi fofo.'; }],
  ['Aceitar e contar histórias constrangedoras', S => { af(a, -3); m(S, { fel: 4 }); return 'Os convidados riram. A noiva não.'; }],
  ['Recusar', S => { af(a, -15); return 'Ficou um climão.'; }]] }; } });
ev({ id: 'emprestimo_amigo', a: [18, 90], c: S => S.din > 2000, f: S => { const a = amigo(S); const v = ri(500, 8000); return { t: `${a.nome} pediu ${reais(v)} emprestado. Disse que devolve mês que vem.`, o: [
  ['Emprestar', S => { m(S, { din: -v }); af(a, 8); if (chance(.55)) { m(S, { din: v }); return 'Devolveu certinho. Amigo de verdade.'; } return 'O mês que vem nunca chegou.'; }],
  ['Emprestar metade', S => { m(S, { din: -Math.round(v / 2) }); af(a, 3); return 'Ajudou no que deu.'; }],
  ['Dizer que está sem dinheiro', S => { af(a, -6); return 'Mentirinha útil.'; }]] }; } });
ev({ id: 'hobby_novo', a: [20, 90], f: S => ({ t: 'Você quer um hobby novo.', o: [
  ['Jardinagem', S => { m(S, { fel: 5, sau: 2 }); return 'Seus tomates estão enormes.'; }],
  ['Fotografia', S => { m(S, { arte: 5, fel: 3 }); return 'Tirou uma foto linda do pôr do sol.'; }],
  ['Escalada', S => { m(S, { esporte: 5, sau: 4 }); return chance(.05) ? (m(S, { sau: -12 }), 'Caiu da parede de escalada. Hospital.') : 'Chegou ao topo!'; }],
  ['Xadrez online', S => { m(S, { int: 3 }); return 'Perdeu 40 partidas seguidas para um menino de 9 anos.'; }],
  ['Marcenaria', S => { m(S, { arte: 4 }); return 'Fez uma cadeira. Ela balança, mas é sua.'; }]] }) });
ev({ id: 'burnout', a: [22, 70], w: .8, c: S => S.trab && S.st.fel < 45, f: S => ({ t: 'Você está exaust' + oa(S) + '. O trabalho está pesado demais.', o: [
  ['Tirar férias', S => { m(S, { fel: 12, sau: 4 }); S.trab.desemp -= 2; return 'Duas semanas sem olhar o e-mail. Renasceu.'; }],
  ['Pedir para diminuir a carga', S => dado(S, .5) ? (m(S, { fel: 8 }), 'O chefe entendeu.') : (S.trab.desemp -= 6, 'O chefe disse que "todo mundo está cansado".')],
  ['Continuar no ritmo', S => { m(S, { sau: -6, fel: -6 }); S.trab.desemp += 6; if (chance(.01)) { AE.morrer(S, 'cansaco'); return ruim('O corpo não aguentou.'); } return 'Continuou. O corpo reclama.'; }],
  ['Pedir demissão e recomeçar', S => { AE.sair(S); m(S, { fel: 10 }); return 'Um peso enorme saiu das costas.'; }]] }) });
ev({ id: 'colega_promovido', a: [20, 70], c: S => S.trab && S.trab.nivel < D.carreiraPorId(S.trab.id).niveis.length - 1 && !['faccao', 'realeza', 'empresa', 'startup', 'politica'].includes(S.trab.id), f: S => ({ t: 'Um colega mais novo foi promovido antes de você.', o: [
  ['Parabenizar sinceramente', S => { m(S, { karma: 3 }); S.trab.desemp += 3; return 'O chefe reparou na sua atitude.'; }],
  ['Reclamar com o chefe', S => dado(S, .35) ? (AE.promover(S), bom('Ele te ouviu e te promoveu também!')) : (S.trab.desemp -= 5, 'O chefe não gostou da reclamação.')],
  ['Procurar outro emprego', S => { AE.ui && AE.ui.depois && AE.ui.depois('carreira'); return 'Começou a olhar vagas.'; }]] }) });
ev({ id: 'aniversario_surpresa', a: [10, 100], f: S => ({ t: 'Seus amigos estão organizando uma festa surpresa para você. E você descobriu.', o: [
  ['Fingir surpresa', S => { m(S, { fel: 7, atuacao: 3 }); return 'Uma atuação digna de prêmio.'; }],
  ['Contar que sabia', S => { m(S, { fel: 3 }); return 'Os amigos ficaram decepcionados, mas a festa foi boa.'; }],
  ['Fugir de casa no dia', S => { AE.vivos(S, ['amigo']).forEach(a => af(a, -5)); return 'A festa aconteceu sem você.'; }]] }) });
ev({ id: 'sorte_rifa', a: [8, 100], f: S => ({ t: 'Estão vendendo rifa para ajudar a creche do bairro. Cada número é R$ 10.', o: [
  ['Comprar um número', S => { m(S, { din: -10, karma: 2 }); if (chance(.03 + AE.sorte(S))) { m(S, { fel: 8 }); return bom('Ganhou a rifa! Uma televisão nova.'); } return 'Não ganhou, mas ajudou a creche.'; }],
  ['Comprar dez números', S => { m(S, { din: -100, karma: 4 }); if (chance(.2 + AE.sorte(S))) { m(S, { fel: 8 }); return bom('Ganhou! Uma bicicleta zero.'); } return 'Não ganhou nada. A creche agradeceu muito.'; }],
  ['Não comprar', S => 'Passou reto.']] }) });
ev({ id: 'tempestade', a: [5, 100], f: S => ({ t: 'Acabou a luz numa noite de tempestade.', o: [
  ['Acender velas e contar histórias', S => { m(S, { fel: 5 }); AE.vivos(S, ['mae', 'pai', 'irmao', 'conjuge', 'filho']).forEach(p => af(p, 3)); return 'Foi uma noite especial.'; }],
  ['Dormir cedo', S => { m(S, { sau: 2 }); return 'Melhor noite de sono do ano.'; }],
  ['Sair para ver os raios', S => chance(.004) ? (AE.morrer(S, 'raio'), ruim('Um raio caiu perto demais.')) : (m(S, { fel: 3 }), 'O céu parecia um filme.')]] }) });
ev({ id: 'celular_caiu', a: [10, 95], f: S => ({ t: 'Seu celular caiu no vaso sanitário.', o: [
  ['Colocar no arroz', S => chance(.4) ? 'Funcionou! Um milagre do arroz.' : (m(S, { din: -1800 }), 'Não funcionou. Celular novo.')],
  ['Comprar um novo', S => { m(S, { din: -2500, fel: 2 }); return 'Pelo menos o novo é melhor.'; }],
  ['Ficar sem celular por um tempo', S => { m(S, { fel: 5, int: 2 }); return 'Descobriu que o mundo existe fora da tela.'; }]] }) });
ev({ id: 'pet_aprontou', a: [6, 100], c: S => S.pets.some(p => p.vivo && ['cachorro', 'gato'].includes(p.tipo)), f: S => { const p = pick(S.pets.filter(x => x.vivo && ['cachorro', 'gato'].includes(x.tipo))); return { t: `${p.nome} destruiu o sofá inteiro enquanto você estava fora.`, q: { pet: p.tipo, cor: p.cor }, o: [
  ['Rir e tirar foto', S => { m(S, { fel: 4, seg: ri(10, 800) }); return 'A foto fez sucesso na internet.'; }],
  ['Dar bronca', S => { p.afeto -= 5; return `${p.nome} fez cara de arrependimento. Não estava arrependido.`; }],
  ['Comprar um sofá novo', S => { m(S, { din: -3500 }); return 'Sofá novo. Dura até a próxima.'; }]] }; } });
ev({ id: 'doacao_orgaos', a: [18, 80], u: 1, f: S => ({ t: 'Na renovação do documento, perguntam se você quer ser doador de órgãos.', o: [
  ['Sim', S => { m(S, { karma: 6 }); return 'Uma decisão que pode salvar vidas.'; }],
  ['Ainda não sei', S => 'Vai pensar com calma.']] }) });
ev({ id: 'detetive_amador', a: [12, 80], w: .5, f: S => ({ t: 'Sumiram coisas do seu prédio e ninguém sabe quem foi.', o: [
  ['Investigar por conta própria', S => dado(S, .3 + S.st.int / 300) ? (m(S, { fel: 6, int: 2 }), S.flags.heroi = S.karma > 70, bom('Você descobriu o culpado: era o gato do síndico.')) : 'Suas pistas não levaram a nada.'],
  ['Instalar uma câmera', S => { m(S, { din: -400 }); return 'Filmou o culpado: um sobrinho do porteiro.'; }],
  ['Não se meter', S => 'Problema dos outros.']] }) });
ev({ id: 'invencao', a: [12, 90], w: .6, c: S => S.st.int > 55, f: S => ({ t: 'Você teve uma ideia de invenção no meio do banho.', o: [
  ['Patentear e tentar vender', S => { m(S, { din: -3000 }); if (dado(S, .1 + S.hab.ciencia / 300 + S.hab.negocios / 300)) { const v = ri(50000, 2000000); m(S, { din: v, fama: 4 }); return bom(`Uma empresa comprou sua invenção por ${reais(v)}!`); } return 'Descobriu que alguém já tinha inventado.'; }],
  ['Construir só para você', S => { m(S, { ciencia: 4, fel: 4 }); return 'Agora você tem um porta-chinelo motorizado.'; }],
  ['Esquecer', S => 'A ideia foi embora com a espuma.']] }) });
ev({ id: 'jantar_familia', a: [10, 100], f: S => ({ t: 'Almoço de domingo com a família. Seu tio puxou um assunto polêmico.', o: [
  ['Discutir até o fim', S => { m(S, { fel: -3 }); AE.vivos(S, ['mae', 'pai', 'irmao', 'avo']).forEach(p => af(p, -2)); return 'Ninguém mudou de opinião. A sobremesa ficou fria.'; }],
  ['Mudar de assunto para futebol', S => { m(S, { lideranca: 1 }); return 'Funcionou. Agora brigam por futebol.'; }],
  ['Elogiar a comida da vó', S => { af(alguem(S, ['avo']), 8); m(S, { fel: 3 }); return 'A vó ficou feliz e serviu mais.'; }]] }) });
ev({ id: 'amigo_antigo', a: [25, 100], f: S => ({ t: 'Você encontrou na rua um amigo de infância que não via há anos.', o: [
  ['Marcar um café', S => { const a = AE.novoAmigo(S); af(a, 15); m(S, { fel: 6 }); return `${a.nome} e você riram das histórias de criança.`; }],
  ['Fingir que não viu', S => 'Escapou por trás de uma banca de jornal.'],
  ['Conversar rapidinho', S => { m(S, { fel: 2 }); return 'Prometeram se ver. Não vão.'; }]] }) });

/* ---------------- dinheiro e trabalho extra ---------------- */
ev({ id: 'bico_fim_semana', a: [16, 70], f: S => ({ t: 'Apareceu um bico de fim de semana pagando bem.', o: [
  ['Garçom num casamento', S => { m(S, { din: ri(250, 600), fel: -1 }); return 'Carregou bandeja por 8 horas. Comeu os docinhos escondido.'; }],
  ['Montar palco de show', S => { m(S, { din: ri(300, 800), sau: -1 }); return 'Viu o show de graça lá de trás.'; }],
  ['Fantasiado de mascote numa loja', S => { m(S, { din: ri(200, 450), atuacao: 2 }); return 'Uma criança te chutou. Faz parte.'; }],
  ['Descansar', S => 'Fim de semana sagrado.']] }) });
ev({ id: 'conta_alta', a: [18, 100], c: S => S.moradia !== 'pais', f: S => ({ t: 'A conta de luz veio absurdamente alta.', o: [
  ['Pagar e economizar daqui pra frente', S => { m(S, { din: -900 }); return 'Agora você desliga até a geladeira.'; }],
  ['Reclamar com a companhia', S => dado(S, .5) ? 'Era erro deles. Conta corrigida.' : (m(S, { din: -900 }), 'Não era erro. Era o ar-condicionado.')],
  ['Instalar painel solar', S => S.din < 18000 ? 'Custa R$ 18 mil. Fica para depois.' : (m(S, { din: -18000, karma: 3 }), 'Agora o sol paga sua luz.')]] }) });
ev({ id: 'leilao', a: [20, 95], c: S => S.din > 20000, f: S => ({ t: 'Num leilão, tem um quadro velho que parece valioso.', o: [
  ['Comprar por R$ 8 mil', S => { m(S, { din: -8000 }); if (dado(S, .15)) { const v = ri(80000, 900000); m(S, { din: v }); return bom(`Era de um pintor famoso! Vendeu por ${reais(v)}.`); } return 'Era uma cópia. Bonita, pelo menos.'; }],
  ['Só olhar', S => 'Talvez fosse valioso. Nunca saberemos.']] }) });
ev({ id: 'criptomoeda', a: [18, 80], c: S => S.din > 3000, f: S => ({ t: 'Um amigo jura que a moeda digital "PatoCoin" vai explodir.', o: [
  ['Investir R$ 3 mil', S => { m(S, { din: -3000 }); const r = Math.random(); if (r < .08) { m(S, { din: 90000 }); return bom('A PatoCoin subiu 3.000%! Você ganhou R$ 90 mil.'); } if (r < .4) { m(S, { din: 4500 }); return 'Subiu um pouco. Saiu no lucro.'; } return ruim('A PatoCoin virou zero.'); }],
  ['Ficar de fora', S => 'Melhor não.']] }) });

/* ---------------- velhice ---------------- */
ev({ id: 'memorias', a: [60, 120], f: S => ({ t: 'Seus netos pedem para você contar como era a vida quando você era jovem.', o: [
  ['Contar a verdade', S => { AE.vivos(S, ['neto', 'filho']).forEach(p => af(p, 5)); m(S, { fel: 5 }); return 'Eles riram das histórias do seu tempo.'; }],
  ['Inventar aventuras épicas', S => { m(S, { fel: 6, escrita: 2 }); return 'Agora eles acham que você lutou contra piratas.'; }],
  ['Escrever um livro de memórias', S => { m(S, { escrita: 6 }); return dado(S, .1 + S.hab.escrita / 300) ? (m(S, { din: ri(10000, 200000), fama: 3 }), bom('O livro vendeu bem!')) : 'A família inteira leu e chorou.'; }]] }) });
ev({ id: 'esquecimento', a: [70, 120], f: S => ({ t: 'Você esqueceu onde deixou os óculos. Estão na sua cabeça.', o: [
  ['Rir de si mesm' + oa(S), S => { m(S, { fel: 3 }); return 'Bom humor é o melhor remédio.'; }],
  ['Culpar o gato', S => 'O gato nem se defendeu.'],
  ['Fazer palavras cruzadas todo dia', S => { m(S, { int: 3 }); return 'A memória agradece.'; }]] }) });
ev({ id: 'hidroginastica', a: [60, 110], f: S => ({ t: 'A turma da hidroginástica está te chamando para as aulas.', o: [
  ['Entrar na turma', S => { m(S, { sau: 5, fel: 5 }); AE.novoAmigo(S, { idade: S.idade + ri(-5, 5) }); return 'Virou a estrela da piscina.'; }],
  ['Preferir caminhar na praça', S => { m(S, { sau: 3 }); return 'Conheceu todos os pombos pelo nome.'; }],
  ['Ficar no sofá', S => { m(S, { sau: -2 }); return 'O sofá já tem o seu formato.'; }]] }) });
ev({ id: 'reencontro_amor', a: [65, 110], w: .5, c: S => !AE.parceiro(S), f: S => { const c = AE.candidatos(S, 1)[0]; return { t: `${c.nome}, um amor da juventude, apareceu na festa da cidade. Também está sozinh${AE.oa(c)}.`, o: [
  ['Chamar para dançar', S => { AE.comecarNamoro(S, c); return bom('Dançaram como antigamente. O amor voltou.'); }],
  ['Só conversar', S => { AE.novoAmigo(S, { nome: c.nome, idade: c.idade, g: c.g }); return 'Viraram grandes amigos.'; }],
  ['Ir embora cedo', S => 'Algumas histórias ficam no passado.']] }; } });

/* ---------------- facções e crime (mais) ---------------- */
ev({ id: 'faccao_aniversario_chefe', a: [16, 80], c: S => temTrab(S, ['faccao']), f: S => ({ t: 'É aniversário do chefão da facção. Todo mundo vai levar um presente.', o: [
  ['Dar um relógio caro', S => { if (S.din < 20000) return 'Você não tem dinheiro para isso.'; m(S, { din: -20000 }); S.trab.desemp += 10; return 'O chefão usou o relógio na hora. Bom sinal.'; }],
  ['Dar um bolo feito em casa', S => { S.trab.desemp += dado(S, .5) ? 6 : -3; return 'O chefão comeu dois pedaços. Ou guardou para os cachorros.'; }],
  ['Não levar nada', S => { S.trab.desemp -= 8; return 'O chefão anotou.'; }]] }) });
ev({ id: 'faccao_novato', a: [18, 80], c: S => temTrab(S, ['faccao']) && S.trab.nivel >= 2, f: S => ({ t: 'Um novato da facção fez besteira e a culpa vai sobrar para você.', o: [
  ['Assumir a culpa', S => { S.trab.desemp -= 5; m(S, { karma: 2 }); return 'O novato te deve uma. Para sempre.'; }],
  ['Entregar o novato', S => { S.trab.desemp += 5; m(S, { karma: -4 }); return 'O novato sumiu da área.'; }],
  ['Resolver o problema sozinh' + oa(S), S => AE.mini({ tipo: 'obstaculos', skin: 'fuga', titulo: 'Consertar a besteira', dif: .5, icone: 'mascara', auto: .5 }, (S, r) => r.passou ? (S.trab.desemp += 12, bom('Resolvido sem ninguém saber.')) : AE.julgamento(S, 'participar de facção criminosa', 4))]] }) });
ev({ id: 'policial_infiltrado', a: [18, 70], w: .6, c: S => temTrab(S, ['pm', 'pf']) && S.trab.desemp > 55, f: S => { const f = pick(D.faccoes); return { t: `O comando quer você infiltrad${oa(S)} na ${f.nome} por um ano.`, o: [
  ['Aceitar a missão', S => AE.mini({ tipo: 'cofre', titulo: 'Disfarce na facção', dif: .6, icone: 'mascara', auto: .45 }, (S, r) => { if (r.passou) { S.trab.desemp += 20; S.flags.heroi = true; m(S, { fama: 3 }); AE.promover(S); return bom(`A ${f.nome} caiu graças às suas provas.`); } if (chance(.2)) { AE.morrer(S, 'trabalho'); return ruim('Descobriram o seu disfarce.'); } return ruim('Seu disfarce caiu e a missão foi cancelada.'); })],
  ['Recusar', S => { S.trab.desemp -= 3; return 'Outro policial foi no seu lugar.'; }]] }; } });
ev({ id: 'testemunha', a: [10, 95], w: .6, c: S => !S.prisao, f: S => ({ t: 'Você viu um assalto acontecendo do outro lado da rua.', o: [
  ['Ligar para a polícia', S => { m(S, { karma: 4 }); return 'A polícia chegou rápido e pegou o ladrão.'; }],
  ['Gritar e chamar atenção', S => dado(S, .6) ? (m(S, { karma: 4 }), 'O ladrão fugiu sem levar nada.') : (m(S, { sau: -8 }), 'O ladrão veio para cima de você.')],
  ['Fingir que não viu', S => { m(S, { karma: -2 }); return 'Seguiu andando.'; }]] }) });

/* ---------------- roça, favela e cidade (mais) ---------------- */
ev({ id: 'roca_ovo', a: [5, 100], c: S => S.local === 'roca', f: S => ({ t: 'A galinha mais velha botou um ovo de duas gemas.', o: [
  ['Fazer um omelete', S => { m(S, { fel: 3, culinaria: 1 }); return 'Melhor omelete da roça.'; }],
  ['Vender na feira', S => { m(S, { din: 15 }); return 'Vendeu como "ovo da sorte" por R$ 15.'; }],
  ['Chocar o ovo', S => 'Nasceram dois pintinhos. Gêmeos.']] }) });
ev({ id: 'roca_rio', a: [6, 90], c: S => S.local === 'roca', f: S => ({ t: 'Dia quente. A molecada vai nadar no rio.', o: [
  ['Pular da pedra mais alta', S => chance(.01) ? (AE.morrer(S, 'afogado'), ruim('O rio estava mais fundo e forte do que parecia.')) : (m(S, { fel: 8, esporte: 2 }), 'Caiu de barriga. Ardeu, mas foi lendário.')],
  ['Pescar na beira', S => { m(S, { fel: 4 }); return chance(.4) ? 'Pegou um lambari. Foi para a frigideira.' : 'Só pegou galho.'; }],
  ['Ficar na sombra', S => 'Cochilou na rede.']] }) });
ev({ id: 'fav_mutirao', a: [10, 90], c: S => S.local === 'favela', f: S => ({ t: 'A comunidade vai fazer um mutirão para reformar a quadra.', o: [
  ['Ajudar o dia todo', S => { m(S, { karma: 6, fel: 5, sau: -1 }); AE.novoAmigo(S); return 'A quadra ficou nova. O primeiro jogo foi seu.'; }],
  ['Doar material', S => { m(S, { din: -300, karma: 4 }); return 'Seu nome foi pintado no muro dos ajudantes.'; }],
  ['Não ir', S => 'O pessoal reparou.']] }) });
ev({ id: 'fav_vista', a: [10, 100], c: S => S.local === 'favela', f: S => ({ t: 'Uns turistas querem pagar para ver a vista da sua laje.', o: [
  ['Cobrar e fazer um tour', S => { m(S, { din: ri(200, 1500), negocios: 3 }); return 'Virou guia turístico do morro.'; }],
  ['Deixar subir de graça', S => { m(S, { karma: 3 }); return 'Eles tiraram mil fotos e agradeceram.'; }],
  ['Não deixar', S => 'Laje é lugar de churrasco, não de turista.']] }) });
ev({ id: 'cid_aluguel', a: [20, 90], c: S => S.local === 'cidade' && S.moradia === 'aluguel', f: S => ({ t: 'O dono do apartamento quer aumentar o aluguel em 30%.', o: [
  ['Aceitar', S => { m(S, { din: -4000 }); return 'Mais caro, mas fica onde está.'; }],
  ['Negociar', S => dado(S, .5) ? 'Conseguiu um aumento menor.' : (m(S, { din: -4000 }), 'Ele não aceitou negociar.')],
  ['Mudar para um lugar mais barato', S => { m(S, { din: -1500, fel: -2 }); return 'Mudança cansativa, aluguel menor.'; }]] }) });
ev({ id: 'cid_assalto_onibus', a: [12, 95], w: .5, c: S => S.local === 'cidade' || S.local === 'favela', f: S => ({ t: 'O ônibus quebrou no meio do caminho. Todo mundo teve que descer.', o: [
  ['Ir a pé', S => { m(S, { sau: 2 }); return 'Chegou atrasad' + oa(S) + ', mas chegou.'; }],
  ['Pegar um mototáxi', S => { m(S, { din: -15 }); return 'Chegou rapidinho, despenteado.'; }],
  ['Esperar o próximo', S => 'Uma hora no ponto.']] }) });

/* ---------------- trabalho por carreira ---------------- */
ev({ id: 'medico_plantao', a: [24, 75], c: S => temTrab(S, ['medicina', 'cirurgia', 'enfermagem']), f: S => ({ t: 'Plantão lotado. Chegam dois pacientes graves ao mesmo tempo.', o: [
  ['Atender o mais grave primeiro', S => { S.trab.desemp += 6; m(S, { karma: 4 }); return dado(S, .7) ? bom('Os dois sobreviveram graças à sua decisão.') : 'Um deles não resistiu. Você fez o possível.'; }],
  ['Chamar reforço', S => { S.trab.desemp += 3; return 'O colega chegou a tempo. Trabalho em equipe.'; }],
  ['Fazer os dois ao mesmo tempo', S => { m(S, { fel: -4, sau: -2 }); S.trab.desemp += dado(S, .5) ? 8 : -6; return 'Uma noite que você nunca vai esquecer.'; }]] }) });
ev({ id: 'prof_aluno_trabalha', a: [22, 75], c: S => temTrab(S, ['professor', 'universidade']), f: S => ({ t: 'Um aluno seu vive dormindo na aula. Você descobre que ele trabalha de madrugada.', o: [
  ['Ajudar com material e tempo extra', S => { m(S, { karma: 6, fel: 4 }); return 'Anos depois, ele passou na faculdade e te mandou uma carta.'; }],
  ['Conversar com a família', S => { m(S, { karma: 3 }); return 'A família reorganizou a rotina dele.'; }],
  ['Dar falta e seguir', S => 'Regra é regra.']] }) });
ev({ id: 'programador_bug', a: [18, 70], c: S => temTrab(S, ['ti', 'jogos', 'startup']), f: S => ({ t: 'Sexta-feira, 17h. O sistema da empresa caiu.', o: [
  ['Virar a noite consertando', S => { S.trab.desemp += 8; m(S, { codigo: 3, fel: -4 }); return 'Às 4h da manhã, funcionou. Herói da firma.'; }],
  ['Culpar a atualização do estagiário', S => { m(S, { karma: -3 }); return 'O estagiário chorou no banheiro.'; }],
  ['Desligar e ligar de novo', S => dado(S, .4) ? (S.trab.desemp += 5, 'Funcionou. Ninguém precisa saber.') : 'Não funcionou. Fim de semana perdido.']] }) });
ev({ id: 'motorista_passageiro', a: [18, 75], c: S => temTrab(S, ['motorista', 'mototaxi']), f: S => ({ t: 'Um passageiro esqueceu uma mochila cheia de dinheiro no seu veículo.', o: [
  ['Devolver tudo', S => { m(S, { karma: 10, fama: 2 }); if (chance(.5)) { m(S, { din: 2000 }); return bom('O dono te deu R$ 2 mil de recompensa e você saiu no jornal.'); } return 'O dono agradeceu chorando.'; }],
  ['Ficar com o dinheiro', S => { m(S, { din: ri(5000, 40000), karma: -10 }); return dado(S, .7) ? 'Ninguém descobriu.' : AE.julgamento(S, 'apropriação indébita', 1); }]] }) });
ev({ id: 'atleta_lesao', a: [16, 40], c: S => temTrab(S, ['esporte']), f: S => ({ t: 'Você sentiu o joelho na véspera da final.', o: [
  ['Jogar mesmo assim', S => dado(S, .5) ? (S.trab.desemp += 15, m(S, { fama: 3 }), bom('Jogou no sacrifício e foi campeão!')) : (m(S, { sau: -15 }), S.trab.desemp -= 10, ruim('A lesão piorou. Meses fora.'))],
  ['Ficar no banco', S => { m(S, { sau: 3 }); return 'O time perdeu. Mas seu joelho agradece.'; }],
  ['Tomar injeção e entrar no segundo tempo', S => { S.trab.desemp += 6; return 'Entrou, deu uma assistência e saiu mancando.'; }]] }) });
ev({ id: 'artista_critica', a: [16, 90], c: S => temTrab(S, ['musica', 'atuacao', 'artista', 'escritor', 'mc', 'sanfoneiro']) || S.fama > 30, f: S => ({ t: 'Um crítico famoso detonou seu trabalho mais recente.', o: [
  ['Responder com elegância', S => { m(S, { fama: 2, karma: 2 }); return 'Sua resposta viralizou mais que a crítica.'; }],
  ['Brigar na internet', S => { m(S, { fama: 3, karma: -3 }); return 'A briga rendeu semanas de manchete.'; }],
  ['Usar como inspiração', S => { m(S, { arte: 4, escrita: 2 }); return 'Seu próximo trabalho ficou muito melhor.'; }]] }) });
ev({ id: 'policial_suborno', a: [20, 65], c: S => temTrab(S, ['pm', 'pf', 'bope']), f: S => ({ t: 'Um motorista parado na blitz oferece R$ 5 mil para você liberar.', o: [
  ['Recusar e autuar', S => { S.trab.desemp += 6; m(S, { karma: 6 }); return 'Fez o certo.'; }],
  ['Aceitar', S => { m(S, { din: 5000, karma: -12 }); if (dado(S, .3)) return 'Ninguém viu.'; AE.sair(S, true); return AE.julgamento(S, 'corrupção passiva', 3); }],
  ['Prender por tentativa de suborno', S => { S.trab.desemp += 10; return 'O motorista foi para a delegacia. Seu capitão te elogiou.'; }]] }) });
ev({ id: 'politico_escandalo', a: [25, 90], c: S => temTrab(S, ['politica']), f: S => ({ t: 'Um jornal achou uma conta suspeita de um assessor seu.', o: [
  ['Demitir o assessor e investigar', S => { m(S, { karma: 4 }); S.trab.desemp += 3; return 'Sua imagem saiu limpa.'; }],
  ['Negar tudo', S => dado(S, .5) ? 'O caso morreu na semana seguinte.' : (S.trab.desemp -= 15, m(S, { fama: -5 }), ruim('Apareceram mais provas. Sua popularidade caiu.'))],
  ['Contratar uma agência de imagem', S => { m(S, { din: -200000 }); return 'Agora todo mundo fala do seu cachorro, não do assessor.'; }]] }) });
ev({ id: 'chefe_ruim', a: [18, 70], c: S => S.trab && !['faccao', 'realeza', 'empresa', 'startup'].includes(S.trab.id), f: S => ({ t: 'Seu chefe novo grita com todo mundo na frente dos clientes.', o: [
  ['Conversar com ele em particular', S => dado(S, .45) ? (S.trab.desemp += 5, 'Ele pediu desculpa. Milagre.') : (S.trab.desemp -= 4, 'Ele gritou com você em particular também.')],
  ['Denunciar no RH', S => dado(S, .5) ? (m(S, { karma: 3 }), bom('O chefe foi transferido.')) : 'O RH disse que vai "analisar".'],
  ['Aguentar calad' + oa(S), S => { m(S, { fel: -5 }); return 'O estômago reclamou.'; }]] }) });

/* ---------------- países (mais) ---------------- */
ev({ id: 'estrangeiro_comida', a: [10, 100], c: S => S.pais !== 'br', f: S => ({ t: 'Você está com saudade de comida brasileira.', o: [
  ['Procurar um restaurante brasileiro', S => { m(S, { din: -150, fel: 6 }); return 'Achou um. O pão de queijo era meio estranho, mas valeu.'; }],
  ['Cozinhar feijoada para os vizinhos', S => { m(S, { culinaria: 4, fel: 5 }); AE.novoAmigo(S); return 'Os vizinhos pediram a receita.'; }],
  ['Provar a comida local', S => { m(S, { fel: 3 }); return 'Descobriu um prato novo favorito.'; }]] }) });
ev({ id: 'estrangeiro_preconceito', a: [12, 100], c: S => S.pais !== S.paisNatal, f: S => ({ t: 'Alguém fez um comentário maldoso sobre o seu sotaque.', o: [
  ['Responder com calma', S => { m(S, { karma: 2 }); return 'A pessoa ficou sem graça.'; }],
  ['Ignorar', S => { m(S, { fel: -2 }); return 'Doeu um pouco.'; }],
  ['Fazer piada de volta', S => dado(S, .5) ? (m(S, { fel: 4 }), 'Todo mundo riu dele, não de você.') : 'Virou discussão.']] }) });
ev({ id: 'visita_brasil', a: [15, 100], c: S => S.pais !== 'br' && S.paisNatal === 'br' && S.din > 6000, f: S => ({ t: 'Faz tempo que você não visita o Brasil.', o: [
  ['Passar o fim de ano com a família', S => { m(S, { din: -6000, fel: 12 }); AE.vivos(S, ['mae', 'pai', 'irmao', 'avo']).forEach(p => af(p, 10)); return 'Comeu tudo que tinha saudade.'; }],
  ['Fazer chamada de vídeo', S => { m(S, { fel: 3 }); return 'A internet travou na hora do parabéns.'; }],
  ['Voltar a morar no Brasil', S => { AE.mudarDePais(S, 'br'); m(S, { fel: 6 }); return 'Voltou para casa.'; }]] }) });
ev({ id: 'us_fastfood', a: [10, 90], pais: ['us', 'ca'], f: S => ({ t: 'O copo de refrigerante "médio" aqui é do tamanho de um balde.', o: [
  ['Pedir o grande para ver', S => { m(S, { sau: -2, fel: 3 }); return 'Não terminou. Ninguém termina.'; }],
  ['Pedir água', S => { m(S, { sau: 1 }); return 'Até a água veio gigante.'; }]] }) });
ev({ id: 'uk_chuva', a: [10, 100], pais: ['uk', 'ie'], f: S => ({ t: 'Choveu pelo vigésimo dia seguido.', o: [
  ['Comprar um guarda-chuva bom', S => { m(S, { din: -150 }); return 'Agora você é britânic' + oa(S) + ' de verdade.'; }],
  ['Tomar chá e aceitar', S => { m(S, { fel: 2 }); return 'Chá resolve.'; }],
  ['Reclamar do tempo', S => 'O assunto favorito do país. Você se integrou.']] }) });
ev({ id: 'ru_frio', a: [8, 100], pais: ['ru'], f: S => ({ t: 'Está fazendo 30 graus negativos lá fora.', o: [
  ['Sair mesmo assim', S => { m(S, { sau: -3 }); return 'Seus cílios congelaram.'; }],
  ['Ficar em casa com sopa', S => { m(S, { fel: 4 }); return 'Melhor decisão do inverno.'; }],
  ['Pular no lago gelado com os vizinhos', S => { m(S, { sau: 2, fel: 6 }); return 'Uma tradição maluca. Você sobreviveu.'; }]] }) });
ev({ id: 'kr_estudo', a: [12, 18], pais: ['kr', 'jp', 'cn'], c: S => S.edu.escola, f: S => ({ t: 'Seus colegas estudam até meia-noite num cursinho extra.', o: [
  ['Entrar no cursinho', S => { S.edu.nota += 8; m(S, { fel: -5, int: 2 }); return 'Notas lá em cima. Sono lá embaixo.'; }],
  ['Manter seu ritmo', S => { m(S, { fel: 3 }); return 'Você dorme. Eles não.'; }]] }) });
ev({ id: 'in_trem', a: [10, 90], pais: ['in'], f: S => ({ t: 'O trem está lotado até o teto.', o: [
  ['Subir no teto como todo mundo', S => chance(.02) ? (AE.morrer(S, 'queda'), ruim('Você caiu do trem.')) : (m(S, { fel: 4 }), 'Chegou com a vista mais bonita do caminho.')],
  ['Esperar o próximo', S => 'O próximo também estava lotado.'],
  ['Pegar um riquixá', S => { m(S, { din: -20 }); return 'Uma corrida emocionante pelo trânsito.'; }]] }) });
ev({ id: 'za_safari', a: [8, 90], pais: ['za', 'eg', 'ao'], f: S => ({ t: 'Um amigo te chama para um safári no fim de semana.', o: [
  ['Ir', S => { m(S, { fel: 10, din: -800 }); return chance(.02) ? (m(S, { sau: -15 }), ruim('Um elefante não gostou do seu jipe.')) : 'Viu um leão a dez metros. Inesquecível.'; }],
  ['Preferir a praia', S => { m(S, { fel: 5 }); return 'Pinguins na praia. Sério.'; }]] }) });

/* ---------------- mais vida adulta ---------------- */
ev({ id: 'academia_ano_novo', a: [16, 80], f: S => ({ t: 'Ano novo, vida nova. Você vai entrar na academia?', o: [
  ['Pagar o ano inteiro', S => { m(S, { din: -1200 }); return dado(S, .3) ? (m(S, { sau: 8, apa: 4 }), bom('Foi o ano inteiro! Ninguém acreditou.')) : 'Foi duas semanas. Pagou o ano.'; }],
  ['Correr na rua de graça', S => { m(S, { sau: 4 }); return 'Correu até março. Já é alguma coisa.'; }],
  ['Ano que vem', S => 'Clássico.']] }) });
ev({ id: 'golpe_mensagem', a: [14, 100], f: S => ({ t: 'Chegou uma mensagem: "Mãe, troquei de número, me manda um Pix urgente".', o: [
  ['Ligar para o número antigo', S => { m(S, { int: 1 }); return 'Era golpe. Sua família está bem.'; }],
  ['Mandar o dinheiro', S => { m(S, { din: -ri(500, 3000) }); return ruim('Era golpe. O dinheiro sumiu.'); }],
  ['Responder com uma piada', S => { m(S, { fel: 3 }); return 'O golpista te bloqueou.'; }]] }) });
ev({ id: 'familia_festa', a: [5, 100], f: S => ({ t: 'Festa de família. Uma tia pergunta: "E os namoradinhos?"', o: [
  ['Responder com sinceridade', S => 'A tia ficou satisfeita e espalhou para todo mundo.'],
  ['Mudar de assunto para a tia', S => { m(S, { fel: 2 }); return 'Ela passou duas horas falando da vida dela. Você escapou.'; }],
  ['Ir para a mesa dos doces', S => { m(S, { fel: 4, sau: -1 }); return 'Estratégia perfeita.'; }]] }) });
ev({ id: 'abrigo_bichos', a: [14, 95], f: S => ({ t: 'Um abrigo de animais precisa de voluntários.', o: [
  ['Ajudar todo sábado', S => { m(S, { karma: 6, fel: 5 }); if (chance(.3)) { AE.adotarPet(S, 'cachorro'); m(S, { din: AE.D.pets.find(p => p.id === 'cachorro').preco }); return 'Um cachorro te escolheu. Você levou ele para casa.'; } return 'Os bichos agora fazem festa quando você chega.'; }],
  ['Doar ração', S => { m(S, { din: -200, karma: 3 }); return 'Os bichos agradecem.'; }],
  ['Não tenho tempo', S => 'Fica para outro momento.']] }) });
ev({ id: 'sonho_estranho', a: [6, 100], f: S => ({ t: 'Você sonhou com um número três noites seguidas.', o: [
  ['Jogar na loteria', S => { m(S, { din: -10 }); if (chance(.004 + AE.sorte(S) / 4)) { const v = ri(1000000, 30000000); m(S, { din: v }); AE.conta1(S, 'loteria'); return bom(`Ganhou ${reais(v)}! O sonho estava certo.`); } return 'Não saiu. Era só um sonho.'; }],
  ['Contar para todo mundo', S => 'Agora a família inteira joga esse número.'],
  ['Ignorar', S => 'Dormiu de novo.']] }) });
ev({ id: 'acidente_casa', a: [3, 100], w: .6, f: S => ({ t: 'Você escorregou no banheiro molhado.', o: [
  ['Levantar devagar', S => { m(S, { sau: -2 }); return 'Só um roxo no braço.'; }],
  ['Pular para não cair', S => dado(S, .6) ? 'Salto digno de ginasta.' : (m(S, { sau: -8 }), ruim('Torceu o tornozelo.'))]] }) });
ev({ id: 'filho_pergunta', a: [25, 80], c: S => AE.vivos(S, ['filho']).some(f => f.idade >= 4 && f.idade <= 10), f: S => { const f = pick(AE.vivos(S, ['filho']).filter(f => f.idade >= 4 && f.idade <= 10)); return { t: `${f.nome} pergunta de onde vêm os bebês.`, o: [
  ['Explicar do jeito certo para a idade', S => { af(f, 6); return 'Ficou satisfeit' + AE.oa(f) + ' e foi brincar.'; }],
  ['Falar da cegonha', S => { af(f, 2); return 'Uma semana depois descobriu a verdade na escola.'; }],
  ['"Pergunta para sua mãe"', S => 'A pergunta voltou para você em cinco minutos.']] }; } });
ev({ id: 'filho_adolescente', a: [30, 80], c: S => AE.vivos(S, ['filho']).some(f => f.idade >= 14 && f.idade <= 18), f: S => { const f = pick(AE.vivos(S, ['filho']).filter(f => f.idade >= 14 && f.idade <= 18)); return { t: `${f.nome} chegou em casa às 3 da manhã sem avisar.`, o: [
  ['Conversar com calma', S => { af(f, 5); return 'Explicou que perdeu o ônibus. Combinaram de avisar.'; }],
  ['Deixar de castigo', S => { af(f, -6); return 'Um mês sem celular. Um mês de cara feia.'; }],
  ['Fingir que estava dormindo', S => 'Você ouviu tudo. Ele sabe que você ouviu.']] }; } });
ev({ id: 'aposentadoria_viagem', a: [60, 100], c: S => S.apos && S.din > 15000, f: S => ({ t: 'Aposentad' + oa(S) + ', você finalmente tem tempo. Para onde ir?', o: [
  ['Cruzeiro', S => { m(S, { din: -15000, fel: 12 }); AE.conta1(S, 'viagens'); return 'Ganhou o concurso de dança do navio.'; }],
  ['Excursão de ônibus com a turma', S => { m(S, { din: -3000, fel: 9 }); AE.novoAmigo(S, { idade: S.idade }); return 'Cantaram a viagem inteira.'; }],
  ['Visitar os netos', S => { m(S, { fel: 8 }); AE.vivos(S, ['neto', 'filho']).forEach(p => af(p, 6)); return 'Mimou os netos sem limite.'; }]] }) });

AE.totalEventos = () => AE.EVENTOS.length;
})();
