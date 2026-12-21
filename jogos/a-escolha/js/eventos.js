/* =========================================================================
   A ESCOLHA · eventos: situações que aparecem a cada ano, sempre com
   escolhas em balões. Cada escolha muda a vida de um jeito.
   ========================================================================= */
'use strict';
(function () {
const { clamp, ri, pick, chance, R, reais, fmt } = AE.u;
const D = AE.D;
const m = (S, o) => AE.mod(S, o);
const oa = S => AE.pv(S, 'o', 'a');
const ele = p => AE.ele(p), Ele = p => AE.Ele(p);
const nome = p => p.nome;
const alguem = (S, rels) => { const l = AE.vivos(S, rels); return l.length ? pick(l) : null; };
const amigo = S => alguem(S, ['amigo']) || AE.novoAmigo(S);
const pai = S => alguem(S, ['mae', 'pai']);
const sorte = S => AE.sorte(S);
const dado = (S, p) => chance(clamp(p + sorte(S), 0.02, 0.98));
const temTrab = (S, ids) => S.trab && (!ids || ids.includes(S.trab.id));
const bom = t => [t, 'bom'], ruim = t => [t, 'ruim'];

const E = AE.EVENTOS = [];
const ev = o => E.push(o);

/* ======================= BEBÊ E INFÂNCIA ======================= */
ev({ id: 'primeira_palavra', a: [1, 2], u: 1, f: S => ({ t: 'Chegou a hora da sua primeira palavra. Todo mundo está olhando.', o: [
  ['Mamã', S => { const p = alguem(S, ['mae']); if (p) p.afeto = clamp(p.afeto + 10, 0, 100); m(S, { fel: 3 }); return 'Sua mãe chorou de emoção e gravou o vídeo três vezes.'; }],
  ['Papá', S => { const p = alguem(S, ['pai']); if (p) p.afeto = clamp(p.afeto + 10, 0, 100); m(S, { fel: 3 }); return 'Seu pai contou para o bairro inteiro.'; }],
  ['Biscoito', S => { m(S, { fel: 5, sau: -1 }); return 'Ganhou um biscoito. Funcionou.'; }],
  ['Uma palavra que não existe', S => { m(S, { int: 2 }); return 'Ninguém entendeu, mas você ficou muito orgulhos' + oa(S) + '.'; }]] }) });
ev({ id: 'tomada', a: [1, 4], f: S => ({ t: 'Você encontrou uma tomada na parede. Ela parece muito interessante.', o: [
  ['Enfiar o dedo', S => dado(S, .5) ? (m(S, { fel: -6 }), ruim('Levou um choquinho e chorou por uma hora. Lição aprendida.')) : (m(S, { sau: -8, fel: -8 }), ruim('Levou um choque daqueles. Foi parar no pronto-socorro.'))],
  ['Chamar um adulto', S => { m(S, { int: 2 }); return 'Apontou para a tomada e alguém colocou um protetor. Esperteza.'; }],
  ['Ignorar e ir brincar', S => { m(S, { fel: 2 }); return 'Achou um brinquedo mais legal.'; }]] }) });
ev({ id: 'comer_terra', a: [1, 4], f: S => ({ t: 'No quintal tem um montinho de terra com cara de chocolate.', o: [
  ['Provar', S => dado(S, .7) ? (m(S, { fel: 1 }), 'Não era chocolate. Era terra mesmo.') : (m(S, { sau: -6 }), ruim('Pegou uma verminose. Que coisa.'))],
  ['Fazer bolinho de lama', S => { m(S, { fel: 5, arte: 2 }); return 'Fez uma confeitaria inteira de lama. Obra-prima.'; }],
  ['Não mexer', S => 'Ficou só olhando. Ainda pensa nisso.']] }) });
ev({ id: 'birra', a: [2, 6], f: S => ({ t: 'No mercado, você viu um brinquedo caríssimo. Seus pais disseram não.', o: [
  ['Fazer birra no chão', S => { const p = pai(S); if (dado(S, .3)) { m(S, { fel: 6 }); return 'Funcionou. Você saiu com o brinquedo e um olhar de vitória.'; } if (p) p.afeto -= 6; m(S, { fel: -4 }); return 'Ficou de castigo e sem brinquedo.'; }],
  ['Pedir com educação', S => { const p = pai(S); if (p) p.afeto = clamp(p.afeto + 4, 0, 100); return dado(S, .35) ? bom('Seus pais ficaram tão impressionados que compraram.') : 'Não ganhou, mas ganhou um abraço.'; }],
  ['Esconder o brinquedo no carrinho', S => dado(S, .5) ? (m(S, { fel: 5, karma: -3 }), 'Ninguém percebeu no caixa. Você virou um pequeno gênio do crime.') : (m(S, { fel: -5 }), 'A moça do caixa achou e todo mundo riu.')]] }) });
ev({ id: 'amigo_imaginario', a: [3, 7], u: 1, f: S => ({ t: 'Você inventou um amigo imaginário. Qual o nome dele?', o: [
  ['Sr. Bigodes', S => { m(S, { fel: 4, arte: 2 }); return 'O Sr. Bigodes toma chá com você toda tarde.'; }],
  ['Capitão Trovão', S => { m(S, { fel: 4, escrita: 2 }); return 'Vocês salvaram o mundo onze vezes nesta semana.'; }],
  ['Floppa', S => { m(S, { fel: 6 }); return 'Um gato enorme e sério que só você vê. Ele aprova suas decisões.'; }],
  ['Não preciso disso', S => 'Você prefere amigos de verdade.']] }) });
ev({ id: 'dente_leite', a: [5, 8], u: 1, f: S => ({ t: 'Seu primeiro dente de leite caiu!', o: [
  ['Colocar embaixo do travesseiro', S => { const v = ri(2, 20); m(S, { din: v, fel: 4 }); return `A fada do dente deixou ${reais(v)}.`; }],
  ['Guardar numa caixinha', S => { m(S, { fel: 2 }); return 'Agora você tem uma coleção estranha.'; }],
  ['Vender para o amigo', S => { m(S, { din: 5, negocios: 3 }); return 'Vendeu por R$ 5. Começou cedo nos negócios.'; }]] }) });
ev({ id: 'primeiro_dia_aula', a: [6, 6], u: 1, f: S => ({ t: 'Primeiro dia de aula. Tem uma criança sozinha no canto do pátio.', o: [
  ['Chamar para brincar', S => { const p = AE.novoAmigo(S, { idade: S.idade }); m(S, { fel: 5, karma: 3 }); return bom(`Vocês viraram melhores amigos. Ela se chama ${p.nome}.`.replace('Ela', Ele(p))); }],
  ['Ficar com a turma barulhenta', S => { m(S, { fel: 3 }); AE.novoAmigo(S, { idade: S.idade }); return 'Fez um amigo barulhento.'; }],
  ['Ficar sozinh' + oa(S) + ' também', S => { m(S, { fel: -3, int: 1 }); return 'Passou o recreio lendo as figurinhas.'; }]] }) });
ev({ id: 'bullying', a: [7, 15], w: 1.2, f: S => { const b = { nome: pick(D.nomesM.concat(D.nomesF)) }; return { t: `${b.nome}, da sua turma, começou a te chamar de apelidos na frente de todo mundo.`, o: [
  ['Contar para a professora', S => { m(S, { fel: 2 }); return dado(S, .6) ? bom(`${b.nome} ficou de castigo e parou.`) : 'A professora falou "ignora". Não resolveu.'; }],
  ['Responder com um apelido melhor', S => dado(S, .55) ? (m(S, { fel: 6 }), bom('A sala inteira riu do seu apelido. Ninguém mais mexeu com você.')) : (m(S, { fel: -6 }), ruim('Não colou. Agora são dois apelidos.'))],
  ['Partir para a briga', S => dado(S, .45 + S.hab.esporte / 200) ? (m(S, { fel: 5, sau: -2, karma: -2 }), 'Você ganhou a briga e uma advertência.') : (m(S, { sau: -8, fel: -8 }), ruim('Levou a pior e um olho roxo.'))],
  ['Ignorar', S => { m(S, { fel: -4 }); return 'Doeu, mas passou.'; }]] }; } });
ev({ id: 'prova_cola', a: [9, 17], w: 1.2, c: S => S.edu.escola, f: S => ({ t: 'Amanhã tem prova de matemática e você não estudou nada.', o: [
  ['Virar a noite estudando', S => { S.edu.nota = clamp(S.edu.nota + 8, 0, 100); m(S, { sau: -2, int: 2 }); return 'Tirou nota boa, mas dormiu na aula seguinte.'; }],
  ['Fazer cola no braço', S => dado(S, .65) ? (S.edu.nota = clamp(S.edu.nota + 5, 0, 100), m(S, { karma: -3 }), 'A cola funcionou. Seu braço ficou azul.') : (S.edu.nota = clamp(S.edu.nota - 15, 0, 100), m(S, { fel: -8 }), ruim('A professora pegou a cola. Zero e bilhete para os pais.'))],
  ['Ir no improviso', S => { const ok = dado(S, S.st.int / 120); S.edu.nota = clamp(S.edu.nota + (ok ? 3 : -6), 0, 100); return ok ? 'Chutou certo quase tudo. Sorte ou talento?' : 'Foi mal. Muito mal.'; }],
  ['Fingir que está doente', S => dado(S, .5) ? 'Funcionou. Ganhou mais uma semana para estudar.' : (m(S, { fel: -4 }), 'Sua mãe não acreditou. Foi fazer a prova com "febre".')]] }) });
ev({ id: 'feira_ciencias', a: [9, 16], c: S => S.edu.escola, f: S => ({ t: 'Feira de ciências da escola. Qual vai ser o seu projeto?', o: [
  ['Vulcão de bicarbonato', S => { m(S, { ciencia: 3, fel: 3 }); return dado(S, .3) ? bom('Ganhou o terceiro lugar. O vulcão sujou o diretor.') : 'Clássico. Todo mundo gostou.'; }],
  ['Robô de sucata', S => { m(S, { codigo: 4, ciencia: 3 }); return dado(S, .25 + S.hab.codigo / 200) ? (m(S, { fel: 8 }), bom('O robô andou! Primeiro lugar!')) : 'O robô pegou fogo. Ninguém se feriu.'; }],
  ['Estudo sobre o sono do gato', S => { m(S, { ciencia: 2, escrita: 2 }); return 'Conclusão: gatos dormem muito. A banca riu.'; }],
  ['Copiar da internet', S => { m(S, { karma: -2 }); return dado(S, .5) ? 'Ninguém percebeu.' : ruim('O professor achou o mesmo projeto em três sites.'); }]] }) });
ev({ id: 'instrumento', a: [7, 14], u: 1, f: S => ({ t: 'Seus pais querem que você aprenda um instrumento.', o: [
  ['Violão', S => { m(S, { musica: 8, fel: 3 }); return 'Aprendeu três acordes e já toca tudo.'; }],
  ['Bateria', S => { m(S, { musica: 8, fel: 5 }); const p = pai(S); if (p) p.afeto -= 3; return 'Os vizinhos odeiam você.'; }],
  ['Piano', S => { m(S, { musica: 10, int: 2 }); return 'Os dedos doem, mas a música sai bonita.'; }],
  ['Recusar', S => 'Preferiu o videogame.']] }) });
ev({ id: 'esporte_escola', a: [8, 16], f: S => ({ t: 'O professor de educação física chamou você para o time da escola.', o: [
  ['Topar', S => { m(S, { esporte: 6, sau: 4, fel: 3 }); return dado(S, .3 + S.hab.esporte / 200) ? bom('Você foi destaque no campeonato entre escolas!') : 'Ficou mais no banco, mas se divertiu.'; }],
  ['Preferir a banda da escola', S => { m(S, { musica: 5, fel: 3 }); return 'Tocou na formatura. Arrasou.'; }],
  ['Preferir o teatro', S => { m(S, { atuacao: 6, fel: 3 }); return 'Fez o papel da árvore. Era a melhor árvore.'; }],
  ['Recusar', S => 'Não é a sua praia.']] }) });
ev({ id: 'bicho_rua', a: [6, 70], w: .8, c: S => !S.prisao, f: S => { const t = pick(['cachorro', 'gato']); return { t: `Um ${t === 'gato' ? 'gatinho' : 'cachorrinho'} de rua começou a seguir você até em casa.`, q: { pet: t }, o: [
  ['Levar para casa', S => { const p = AE.adotarPet(S, t); m(S, { karma: 3 }); return bom(`Agora ${p.nome} é da família.`); }],
  ['Dar comida e deixar ir', S => { m(S, { karma: 2, fel: 2 }); return 'Ele comeu, abanou o rabo e foi embora feliz.'; }],
  ['Espantar', S => { m(S, { karma: -3 }); return 'Ele foi embora triste. Você ficou com um pouco de culpa.'; }]] }; } });
ev({ id: 'quebrou_vaso', a: [5, 12], f: S => ({ t: 'Brincando de bola dentro de casa, você quebrou o vaso favorito da família.', o: [
  ['Contar a verdade', S => { m(S, { karma: 3 }); const p = pai(S); if (p) p.afeto += 2; return 'Ficou de castigo, mas seus pais respeitaram a honestidade.'; }],
  ['Culpar o irmão', S => { const i = alguem(S, ['irmao']); if (!i) { m(S, { karma: -2 }); return 'Você não tem irmãos. Ninguém acreditou.'; } i.afeto -= 15; m(S, { karma: -4 }); return `${i.nome} levou a culpa e nunca mais esqueceu.`; }],
  ['Culpar o gato', S => S.pets.some(p => p.vivo && p.tipo === 'gato') ? 'O gato levou a culpa. Ele não se importou.' : (m(S, { fel: -3 }), 'Vocês não têm gato. Péssima mentira.')],
  ['Colar com super cola', S => dado(S, .4) ? 'Ficou perfeito. Ninguém nunca soube.' : ruim('Colou o vaso na sua mão.')]] }) });
ev({ id: 'acampamento', a: [8, 14], f: S => ({ t: 'Sua turma vai fazer um acampamento no fim de semana.', o: [
  ['Ir', S => { m(S, { fel: 7, sau: 2 }); AE.novoAmigo(S); return dado(S, .2) ? 'Choveu, a barraca caiu, foi o melhor fim de semana da vida.' : 'Fez fogueira, contou histórias e fez um amigo novo.'; }],
  ['Ficar em casa jogando', S => { m(S, { fel: 2, codigo: 1 }); return 'Zerou o jogo novo.'; }]] }) });
ev({ id: 'festa_aniversario', a: [5, 12], f: S => ({ t: 'Seu aniversário está chegando. Que festa você quer?', o: [
  ['Festa de super-herói', S => { m(S, { fel: 6 }); return 'Foi a festa mais comentada da escola.'; }],
  ['Pizza com os amigos', S => { m(S, { fel: 5 }); AE.novoAmigo(S); return 'Simples e perfeito.'; }],
  ['Dinheiro em vez de festa', S => { m(S, { din: 200, negocios: 2 }); return 'Ganhou R$ 200. Mente de empresário.'; }]] }) });
ev({ id: 'vizinho_bola', a: [6, 13], f: S => ({ t: 'Sua bola caiu no quintal do vizinho bravo, que tem um cachorro enorme.', o: [
  ['Pular o muro para pegar', S => dado(S, .55) ? (m(S, { fel: 4 }), 'Pegou a bola e saiu correndo. Herói da rua.') : (m(S, { sau: -6, fel: -4 }), ruim('O cachorro rasgou sua calça. E um pouco da perna.'))],
  ['Tocar a campainha', S => dado(S, .6) ? 'O vizinho devolveu resmungando.' : 'Ele furou a bola na sua frente.'],
  ['Desistir da bola', S => { m(S, { fel: -2 }); return 'Adeus, bola.'; }]] }) });
ev({ id: 'tarefa_dificil', a: [8, 17], c: S => S.edu.escola, f: S => ({ t: 'O professor passou um trabalho em grupo. Seu grupo não faz nada.', o: [
  ['Fazer tudo sozinh' + oa(S), S => { S.edu.nota = clamp(S.edu.nota + 6, 0, 100); m(S, { fel: -3, int: 2 }); return 'Tirou dez. O grupo inteiro também. Injusto.'; }],
  ['Contar para o professor', S => { S.edu.nota += 2; return 'O professor deu notas separadas. Justo.'; }],
  ['Não fazer também', S => { S.edu.nota = clamp(S.edu.nota - 8, 0, 100); return ruim('O grupo tirou zero. Ninguém se surpreendeu.'); }]] }) });
ev({ id: 'olimpiada', a: [10, 17], c: S => S.edu.escola && S.st.int > 60, f: S => ({ t: 'A escola te inscreveu na Olimpíada de Matemática.', o: [
  ['Estudar muito para ela', S => { m(S, { int: 3, ciencia: 4 }); if (dado(S, S.st.int / 160)) { m(S, { fel: 10 }); S.flags.medalha = true; return bom('Medalha de ouro! Saiu no jornal da cidade.'); } return 'Medalha de participação. Já é alguma coisa.'; }],
  ['Fazer sem estudar', S => dado(S, S.st.int / 250) ? bom('Medalha de bronze, sem estudar nada!') : 'Não passou da primeira fase.']] }) });
ev({ id: 'videogame_vicio', a: [9, 25], f: S => ({ t: 'Saiu o jogo novo da StarDEV e todo mundo só fala disso.', o: [
  ['Jogar a noite toda', S => { m(S, { fel: 6, sau: -2, codigo: 1 }); if (S.edu.escola) S.edu.nota -= 3; return 'Você zerou em três dias. Sem arrependimentos.'; }],
  ['Fazer lives jogando', S => { const g = ri(10, 300); m(S, { seg: g, fel: 4 }); return `Ganhou ${g} seguidores na LiveZão.`; }],
  ['Esperar baixar o preço', S => { m(S, { negocios: 1 }); return 'Comprou na promoção, metade do preço.'; }]] }) });

/* ======================= ADOLESCÊNCIA ======================= */
ev({ id: 'primeira_paixao', a: [12, 16], u: 1, f: S => { const c = AE.candidatos(S, 1)[0]; c.idade = S.idade; return { t: `Você está apaixonad${oa(S)} por ${c.nome}, da sua sala.`, q: c, o: [
  ['Mandar um bilhete', S => { if (dado(S, .35 + S.st.apa / 250)) { AE.comecarNamoro(S, c); return bom(`${c.nome} respondeu "sim"! Primeiro namoro.`); } m(S, { fel: -6 }); return ruim('O bilhete foi lido em voz alta pela turma inteira.'); }],
  ['Pedir para um amigo perguntar', S => dado(S, .3) ? (AE.comecarNamoro(S, c), bom('Deu certo! Agora vocês namoram.')) : (m(S, { fel: -3 }), 'A resposta foi "acho você legal como amigo".')],
  ['Guardar segredo para sempre', S => { m(S, { fel: -2, escrita: 3 }); return 'Encheu um caderno de poemas que ninguém vai ler.'; }]] }; } });
ev({ id: 'festa_escondida', a: [14, 17], f: S => ({ t: 'Seus amigos vão a uma festa na casa de alguém mais velho. Seus pais não deixariam.', o: [
  ['Ir escondid' + oa(S), S => { if (dado(S, .55)) { m(S, { fel: 8 }); AE.novoAmigo(S); return 'Foi a melhor noite do ano e ninguém descobriu.'; } const p = pai(S); if (p) p.afeto -= 12; m(S, { fel: -6 }); return ruim('Seus pais descobriram. Castigo de um mês.'); }],
  ['Pedir permissão', S => dado(S, .35) ? (m(S, { fel: 6 }), 'Deixaram, com hora para voltar.') : 'Não deixaram. Ficou vendo as fotos de casa.'],
  ['Não ir', S => { m(S, { int: 1 }); return 'Ficou em casa. Ouviu dizer que a polícia apareceu.'; }]] }) });
ev({ id: 'cabelo_radical', a: [13, 19], f: S => ({ t: 'Você quer mudar o visual radicalmente.', o: [
  ['Pintar o cabelo de azul', S => { m(S, { fel: 5, apa: dado(S, .5) ? 3 : -3 }); return 'Ficou marcante. Sua avó quase desmaiou.'; }],
  ['Raspar tudo', S => { m(S, { fel: 3 }); S.genes.estilo = S.g === 'm' ? 2 : 5; return 'Cabeça fresquinha.'; }],
  ['Deixar crescer', S => { S.genes.estilo = S.g === 'm' ? 5 : 0; return 'Agora é cabelo de cantor de rock.'; }],
  ['Não mudar nada', S => 'Em time que está ganhando não se mexe.']] }) });
ev({ id: 'carteira_mae', a: [12, 17], f: S => ({ t: 'A carteira da sua mãe está em cima da mesa, aberta, cheia de dinheiro.', o: [
  ['Pegar R$ 50', S => { if (dado(S, .6)) { m(S, { din: 50, karma: -4 }); return 'Ninguém percebeu. Por enquanto.'; } const p = alguem(S, ['mae']); if (p) p.afeto -= 15; m(S, { karma: -4, fel: -5 }); return ruim('Ela percebeu na hora. A conversa foi longa.'); }],
  ['Fechar e entregar para ela', S => { const p = alguem(S, ['mae']); if (p) p.afeto += 6; m(S, { karma: 4 }); return 'Ela agradeceu e te deu R$ 10 de prêmio.'; }]] }) });
ev({ id: 'emprego_teen', a: [14, 17], c: S => !S.mp, f: S => ({ t: 'O dono da lanchonete do bairro precisa de ajuda nos fins de semana.', o: [
  ['Aceitar o trabalho', S => { S.mp = { id: 'mp_lanche', nome: 'Atendente na Lanchonete Mordida', sal: 9000, anos: 0 }; m(S, { negocios: 2 }); return bom('Agora você tem seu próprio dinheiro.'); }],
  ['Recusar, prefiro estudar', S => { S.flags.estudou = true; return 'Mais tempo para os livros.'; }]] }) });
ev({ id: 'redes_viral', a: [13, 40], w: .9, f: S => ({ t: 'Você gravou um vídeo engraçado. Posta?', o: [
  ['Postar no Fotogram', S => { const viral = dado(S, .12 + S.st.apa / 600); const g = viral ? ri(20000, 400000) : ri(5, 200); m(S, { seg: g, fama: viral ? 6 : 0, fel: viral ? 10 : 1 }); return viral ? bom(`Viralizou! ${fmt(g)} seguidores novos em dois dias.`) : `Teve ${ri(20, 300)} curtidas. Sua tia comentou.`; }],
  ['Postar no Tubim', S => { const viral = dado(S, .1 + S.hab.atuacao / 500); const g = viral ? ri(30000, 600000) : ri(2, 150); m(S, { seg: g, fama: viral ? 7 : 0 }); return viral ? bom(`O vídeo bateu 3 milhões de visualizações. ${fmt(g)} inscritos novos.`) : 'Ninguém viu. Nem você assistiu de novo.'; }],
  ['Apagar, que vergonha', S => 'Melhor assim.']] }) });
ev({ id: 'vestibular', a: [17, 17], u: 1, c: S => S.edu.escola, f: S => ({ t: 'Ano de vestibular. Como você vai se preparar?', o: [
  ['Cursinho puxado', S => { S.edu.nota = clamp(S.edu.nota + 10, 0, 100); m(S, { int: 4, fel: -5 }); S.flags.cursinho = true; return 'Estudou 10 horas por dia. Está preparad' + oa(S) + '.'; }],
  ['Estudar sozinh' + oa(S), S => { S.edu.nota = clamp(S.edu.nota + 5, 0, 100); m(S, { int: 2 }); return 'Videoaulas e café.'; }],
  ['Aproveitar o último ano', S => { m(S, { fel: 8 }); return 'Formatura, viagem e festa. O vestibular que espere.'; }]] }) });
ev({ id: 'amigo_cigarro', a: [13, 19], f: S => { const a = amigo(S); return { t: `${a.nome} te ofereceu um cigarro eletrônico atrás da escola.`, q: a, o: [
  ['Experimentar', S => { m(S, { sau: -4, fel: 2 }); S.flags.fumante = true; return 'Tossiu muito. Ficou com gosto de morango e arrependimento.'; }],
  ['Recusar', S => { m(S, { sau: 1 }); return 'Recusou. ' + a.nome + ' não insistiu.'; }],
  ['Contar para a direção', S => { a.afeto -= 30; m(S, { karma: 2 }); return a.nome + ' foi suspens' + AE.oa(a) + ' e nunca mais falou com você.'; }]] }; } });
ev({ id: 'fofoca', a: [12, 30], f: S => { const a = amigo(S); return { t: `Você descobriu um segredo cabeludo sobre ${a.nome}.`, q: a, o: [
  ['Guardar segredo', S => { a.afeto += 8; m(S, { karma: 2 }); return 'Segredo guardado. A amizade ficou mais forte.'; }],
  ['Contar para todo mundo', S => { a.afeto -= 35; m(S, { karma: -4, fel: 3 }); return ruim('Virou o assunto da semana. ' + a.nome + ' te odeia agora.'); }],
  ['Falar com ' + ele(a), S => { a.afeto += 4; return 'Vocês conversaram e deram risada.'; }]] }; } });
ev({ id: 'show_banda', a: [14, 30], c: S => S.hab.musica > 15, f: S => ({ t: 'Uns amigos querem montar uma banda e precisam de você.', o: [
  ['Topar, vamos fazer rock', S => { m(S, { musica: 6, fel: 6 }); S.flags.banda = true; return dado(S, .2 + S.hab.musica / 250) ? (m(S, { seg: ri(500, 5000), fama: 2 }), bom('Tocaram num festival da cidade e lotou!')) : 'Ensaiaram na garagem. A vizinhança reclamou.'; }],
  ['Topar, mas pagode', S => { m(S, { musica: 6, fel: 6 }); return 'Fazem sucesso em churrasco de família.'; }],
  ['Não tenho tempo', S => 'Fica para outra vida.']] }) });

/* ======================= VIDA ADULTA, DINHEIRO E SORTE ======================= */
ev({ id: 'carteira_rua', a: [8, 90], f: S => { const v = ri(80, 2500); return { t: `Você achou uma carteira na rua com ${reais(v)} e um documento.`, o: [
  ['Devolver ao dono', S => { m(S, { karma: 6, fel: 4 }); if (dado(S, .3)) { const r = Math.round(v * .2); m(S, { din: r }); return bom(`O dono deu ${reais(r)} de recompensa.`); } return 'O dono agradeceu muito.'; }],
  ['Ficar com o dinheiro', S => { m(S, { din: v, karma: -5 }); return `Ficou com ${reais(v)}.`; }],
  ['Entregar na delegacia', S => { m(S, { karma: 4 }); return 'O policial ficou surpreso. Isso não acontece todo dia.'; }]] }; } });
ev({ id: 'golpe_celular', a: [16, 95], w: .9, f: S => ({ t: 'Chegou uma mensagem: "Você ganhou um prêmio de R$ 50 mil! Pague só R$ 500 de taxa."', o: [
  ['Pagar a taxa', S => { m(S, { din: -500, fel: -5 }); return ruim('Era golpe. Claro que era golpe.'); }],
  ['Bloquear o número', S => { m(S, { int: 1 }); return 'Bloqueou e avisou a família.'; }],
  ['Enrolar o golpista por uma hora', S => { m(S, { fel: 6, atuacao: 2 }); return 'O golpista desistiu de você e pediu desculpas.'; }]] }) });
ev({ id: 'aposta_amigo', a: [18, 70], f: S => { const a = amigo(S); return { t: `${a.nome} jura que tem um investimento que vai dobrar seu dinheiro em um mês.`, q: a, o: [
  ['Colocar R$ 5 mil', S => { if (S.din < 5000) return 'Você não tem R$ 5 mil. Ufa.'; if (dado(S, .25)) { m(S, { din: 5000 }); return bom('Dobrou mesmo! Você ganhou R$ 5 mil.'); } m(S, { din: -5000 }); a.afeto -= 10; return ruim('Era pirâmide. O dinheiro sumiu, e ' + a.nome + ' também.'); }],
  ['Recusar', S => 'Recusou. Mais tarde viu no jornal que era golpe.'],
  ['Denunciar', S => { a.afeto -= 40; m(S, { karma: 3 }); return 'A polícia investigou. ' + a.nome + ' nunca te perdoou.'; }]] }; } });
ev({ id: 'heranca_tio', a: [18, 80], w: .3, u: 1, f: S => { const v = ri(15000, 900000); return { t: `Um tio-avô que você nem conhecia deixou uma herança de ${reais(v)} para você.`, o: [
  ['Aceitar', S => { m(S, { din: v, fel: 10 }); AE.som.dinheiro(); return bom('Que tio maravilhoso.'); }],
  ['Doar para caridade', S => { m(S, { karma: 15, fel: 6 }); AE.conta1(S, 'doado', v); return bom('Um hospital infantil ganhou uma ala nova com o nome dele.'); }],
  ['Dividir com a família', S => { m(S, { din: Math.round(v / 3), karma: 6 }); AE.vivos(S, ['mae', 'pai', 'irmao']).forEach(p => p.afeto += 10); return 'Todo mundo ficou feliz. Até o primo chato.'; }]] }; } });
ev({ id: 'loteria_sonho', a: [18, 90], w: .5, f: S => ({ t: 'Você sonhou com seis números. Parecia um sinal.', o: [
  ['Jogar os números na loteria', S => { m(S, { din: -20 }); if (chance(.0015 + sorte(S) / 30)) { const v = ri(5e6, 80e6); m(S, { din: v, fel: 30 }); AE.conta1(S, 'loteria'); AE.som.dinheiro(); return bom(`GANHOU NA LOTERIA! ${reais(v)}!`); } if (dado(S, .05)) { m(S, { din: 1200 }); return 'Acertou a quadra. R$ 1.200.'; } return 'Não deu nada. O sonho mentiu.'; }],
  ['Ignorar', S => 'Na semana seguinte, os números saíram. Mentira. Não saíram.']] }) });
ev({ id: 'assalto_rua', a: [14, 90], w: .8, c: S => !S.prisao, f: S => ({ t: 'Um assaltante te parou na rua e pediu o celular.', o: [
  ['Entregar e não reagir', S => { m(S, { din: -ri(800, 3500), fel: -6 }); return 'Levou o celular. Pelo menos você está bem.'; }],
  ['Correr', S => dado(S, .45 + S.st.sau / 300) ? (m(S, { fel: 3 }), 'Você correu tanto que ele desistiu.') : (m(S, { sau: -10, fel: -10 }), ruim('Ele te alcançou. Levou o celular e você se machucou.'))],
  ['Reagir', S => dado(S, .3 + S.hab.esporte / 300) ? (m(S, { fel: 8 }), S.flags.heroi = true, bom('Você desarmou o assaltante! Virou notícia na TV local.')) : (m(S, { sau: -25, fel: -12 }), ruim('Foi uma péssima ideia. Hospital.'))],
  ['Fingir um desmaio', S => dado(S, .4) ? 'Ele ficou com medo e fugiu. Que atuação!' : 'Ele levou o celular do mesmo jeito.']] }) });
ev({ id: 'promocao_carro', a: [18, 70], w: .7, c: S => S.lic.carro && S.din > 30000, f: S => ({ t: 'Uma concessionária está com promoção relâmpago de carros.', o: [
  ['Comprar um Volta Bola', S => { const it = D.veiculos.find(v => v.id === 'voltabola'); const err = AE.comprar(S, 'veiculo', { ...it, preco: Math.round(it.preco * .85) }); return err || bom('Carro novo na garagem.'); }],
  ['Só olhar', S => 'Olhou, sentou no banco e foi embora.']] }) });
ev({ id: 'reality', a: [18, 45], w: .5, c: S => S.st.apa > 55 || S.fama > 10, f: S => ({ t: 'Você foi chamad' + oa(S) + ' para um reality show: "Casa de Vidro".', o: [
  ['Entrar e jogar limpo', S => { if (dado(S, .15 + S.st.apa / 400)) { m(S, { din: 1500000, fama: 25, seg: ri(1e6, 4e6), fel: 15 }); return bom('VOCÊ VENCEU! R$ 1,5 milhão e o país inteiro sabe seu nome.'); } m(S, { fama: 12, seg: ri(100000, 900000) }); return 'Saiu na quarta semana, mas ganhou muitos seguidores.'; }],
  ['Entrar e causar', S => { m(S, { fama: 18, seg: ri(300000, 2e6), karma: -5 }); AE.conta1(S, 'escandalos'); return 'Você brigou com todo mundo. O Brasil inteiro te odeia e te assiste.'; }],
  ['Recusar', S => 'Assistiu de casa. Teria vencido.']] }) });
ev({ id: 'viagem_premio', a: [18, 80], w: .4, f: S => ({ t: 'Você ganhou um sorteio: uma viagem para o Japão com tudo pago!', o: [
  ['Ir agora', S => { m(S, { fel: 15 }); AE.conta1(S, 'viagens'); AE.conta1(S, 'paisesVisitados'); return bom('Comeu lámen, viu o Monte Fuji e se perdeu no metrô de Tóquio.'); }],
  ['Vender a viagem', S => { m(S, { din: 12000 }); return 'Vendeu por R$ 12 mil.'; }],
  ['Dar para os pais', S => { AE.vivos(S, ['mae', 'pai']).forEach(p => p.afeto += 20); m(S, { karma: 5 }); return 'Seus pais choraram no aeroporto.'; }]] }) });
ev({ id: 'enchente', a: [5, 95], w: .4, f: S => ({ t: 'Uma chuva forte alagou a sua rua.', o: [
  ['Ajudar os vizinhos', S => { m(S, { karma: 6, sau: -3, fel: 4 }); S.flags.heroi = S.flags.heroi || dado(S, .2); return 'Você carregou idosos e cachorros no colo. Herói do bairro.'; }],
  ['Proteger as suas coisas', S => { m(S, { din: -ri(200, 3000) }); return 'Salvou o que deu.'; }],
  ['Fazer live da enchente', S => { m(S, { seg: ri(100, 20000), karma: -2 }); return 'Muita gente assistiu. Alguns acharam de mau gosto.'; }]] }) });
ev({ id: 'ufo', a: [10, 99], w: .25, u: 1, f: S => ({ t: 'Numa noite, você viu luzes estranhas no céu e uma nave em forma de prato.', o: [
  ['Filmar tudo', S => { m(S, { seg: ri(5000, 200000), fama: 3 }); return 'O vídeo ficou tremido, mas viralizou.'; }],
  ['Acenar', S => { m(S, { fel: 5 }); return 'A nave piscou de volta. Você jura.'; }],
  ['Sair correndo', S => 'Correu tanto que melhorou o condicionamento físico.']] }) });
ev({ id: 'pato', a: [5, 99], w: .3, f: S => ({ t: 'Um pato entrou na sua casa e se recusa a sair.', o: [
  ['Adotar o pato', S => { const p = AE.adotarPet(S, 'passaro', 'Pato ' + pick(['Donaldo', 'Quack', 'Sr. Pato'])); p.especie = 'Pato'; return 'O pato mora com você agora.'; }],
  ['Expulsar com uma vassoura', S => dado(S, .5) ? 'O pato saiu ofendido.' : (m(S, { sau: -3 }), 'O pato venceu. Você foi bicad' + oa(S) + '.')],
  ['Chamar os bombeiros', S => 'Os bombeiros riram e levaram o pato para a lagoa.']] }) });
ev({ id: 'dinheiro_banco', a: [18, 90], w: .4, f: S => { const v = ri(20000, 300000); return { t: `O banco errou e depositou ${reais(v)} na sua conta.`, o: [
  ['Avisar o banco', S => { m(S, { karma: 8 }); return 'O gerente ficou impressionado com a sua honestidade.'; }],
  ['Gastar tudo rápido', S => { m(S, { din: v, fel: 10, karma: -8 }); if (dado(S, .7)) { m(S, { din: -v }); S.divida += Math.round(v * .3); return ruim('O banco pegou o dinheiro de volta e ainda cobrou juros.'); } return 'O banco nunca percebeu. Inacreditável.'; }],
  ['Fingir que não viu', S => { m(S, { karma: -3 }); return dado(S, .5) ? 'O dinheiro sumiu sozinho depois de uma semana.' : (m(S, { din: v }), 'Ninguém nunca cobrou.'); }]] }; } });

/* ======================= AMOR ======================= */
ev({ id: 'crush_trabalho', a: [18, 60], c: S => (S.trab || S.edu.estudando) && !AE.parceiro(S), f: S => { const c = AE.candidatos(S, 1)[0]; return { t: `${c.nome}, ${S.trab ? 'do trabalho' : 'da faculdade'}, vive puxando assunto com você.`, q: c, o: [
  ['Chamar para sair', S => dado(S, .4 + S.st.apa / 300) ? (AE.comecarNamoro(S, c), bom('Saíram, riram muito e agora estão namorando.')) : (m(S, { fel: -4 }), 'Era só simpatia mesmo. Que vergonha.')],
  ['Esperar ' + ele(c) + ' chamar', S => dado(S, .25) ? (AE.comecarNamoro(S, c), bom(c.nome + ' tomou a iniciativa. Namorando!')) : 'Ficou esperando. Ainda está.'],
  ['Melhor não misturar', S => 'Profissionalismo acima de tudo.']] }; } });
ev({ id: 'aniversario_namoro', a: [16, 80], c: S => AE.parceiro(S), f: S => { const p = AE.parceiro(S); return { t: `Hoje é aniversário de ${p.nome}. O que você vai fazer?`, q: p, o: [
  ['Jantar caro', S => { m(S, { din: -800 }); p.afeto += 12; return 'Foi perfeito. ' + p.nome + ' postou fotos o dia todo.'; }],
  ['Presente feito à mão', S => { p.afeto += dado(S, .7) ? 10 : -2; m(S, { arte: 2 }); return 'Foi muito fofo.'; }],
  ['Esquecer completamente', S => { p.afeto -= 25; m(S, { fel: -5 }); return ruim('Você esqueceu. Silêncio frio em casa.'); }]] }; } });
ev({ id: 'traicao_oferta', a: [18, 70], w: .8, c: S => AE.parceiro(S), f: S => { const p = AE.parceiro(S); const c = AE.candidatos(S, 1)[0]; return { t: `${c.nome} deu em cima de você numa festa, mesmo sabendo de ${p.nome}.`, q: c, o: [
  ['Ser fiel e ir embora', S => { p.afeto += 5; m(S, { karma: 3 }); return 'Foi embora e contou tudo. ' + p.nome + ' ficou orgulhos' + AE.oa(p) + '.'; }],
  ['Ficar com ' + ele(c), S => { m(S, { fel: 4, karma: -8 }); AE.conta1(S, 'parceiros'); if (dado(S, .5)) { p.afeto -= 60; AE.terminar(S, p); return ruim('Alguém tirou foto. ' + p.nome + ' descobriu e terminou tudo.'); } return 'Ninguém descobriu. A culpa ficou.'; }],
  ['Dar um fora educado', S => 'Simples e direto.']] }; } });
ev({ id: 'pedido_casamento_dele', a: [20, 70], c: S => { const p = AE.parceiro(S); return p && p.rel === 'namoro' && p.afeto > 70 && S.idade - p.desde >= 2; }, f: S => { const p = AE.parceiro(S); return { t: `${p.nome} se ajoelhou no meio do restaurante com um anel na mão!`, q: p, o: [
  ['Sim!', S => { p.rel = 'noivo'; m(S, { fel: 15 }); AE.som.amor(); return bom('Noivado! O restaurante inteiro aplaudiu.'); }],
  ['Ainda não estou pront' + oa(S), S => { p.afeto -= 20; return 'Climão. A sobremesa ninguém comeu.'; }],
  ['Não, e terminar', S => { AE.terminar(S, p); return ruim('Foi difícil, mas foi honesto.'); }]] }; } });
ev({ id: 'casamento_festa', a: [18, 90], c: S => { const p = AE.parceiro(S); return p && p.rel === 'noivo'; }, f: S => { const p = AE.parceiro(S); return { t: `Chegou a hora de casar com ${p.nome}. Como vai ser a festa?`, q: p, o: [
  ['Festança para 300 pessoas', S => { AE.casar(S, p, 120000); p.afeto += 10; return S.din < 0 ? ruim('Foi lindo, mas agora vocês estão devendo.') : bom('Teve até queima de fogos.'); }],
  ['Cerimônia simples', S => { AE.casar(S, p, 15000); return bom('Pequena, linda e cheia de amor.'); }],
  ['Só no cartório', S => { AE.casar(S, p, 0); return 'Assinaram, comeram um pastel e pronto.'; }],
  ['Fugir para Las Vegas', S => { AE.casar(S, p, 25000); AE.conta1(S, 'viagens'); return 'Casados por um sósia de cantor famoso. Inesquecível.'; }],
  ['Desistir do casamento', S => { AE.terminar(S, p); return ruim('Desistiu na véspera. A cidade só fala disso.'); }]] }; } });
ev({ id: 'acordo_prenupcial', a: [20, 80], c: S => { const p = AE.parceiro(S); return p && p.rel === 'noivo' && S.din > 500000 && !S.flags.acordo; }, f: S => ({ t: 'Você tem muito dinheiro. Seu advogado sugere um acordo pré-nupcial.', o: [
  ['Fazer o acordo', S => { S.flags.acordo = true; AE.parceiro(S).afeto -= 8; return 'Assinado. Climinha estranho no jantar.'; }],
  ['Confiar no amor', S => { AE.parceiro(S).afeto += 6; return 'O amor vence tudo. Espera-se.'; }]] }) });
ev({ id: 'querer_filho', a: [22, 48], c: S => { const p = AE.parceiro(S); return p && p.rel === 'conjuge' && AE.vivos(S, ['filho']).length < 6; }, f: S => { const p = AE.parceiro(S); return { t: `${p.nome} quer ter ${AE.vivos(S, ['filho']).length ? 'mais um filho' : 'um filho'}.`, q: p, o: [
  ['Vamos ter', S => { const idadeMae = S.g === 'f' ? S.idade : p.idade; if (dado(S, idadeMae > 42 ? .25 : .7)) { AE.terFilho(S, p); p.afeto += 10; return bom('Nasceu um bebê saudável!'); } return 'Tentaram, mas ainda não veio.'; }],
  ['Adotar uma criança', S => { AE.terFilho(S, p, true); p.afeto += 8; m(S, { karma: 6 }); return bom('Uma criança ganhou uma família.'); }],
  ['Não quero', S => { p.afeto -= 12; return 'Vocês discutiram, mas respeitaram.'; }]] }; } });
ev({ id: 'briga_casal', a: [18, 90], w: 1.2, c: S => AE.parceiro(S), f: S => { const p = AE.parceiro(S); const motivo = pick(['a louça', 'o controle da TV', 'quem esqueceu de pagar a conta de luz', 'a sua mãe', 'o volume da música', 'onde passar o Natal', 'o cachorro dormindo na cama']); return { t: `Você e ${p.nome} brigaram feio por causa de ${motivo}.`, q: p, o: [
  ['Pedir desculpas', S => { p.afeto += 8; return 'Fizeram as pazes com pizza.'; }],
  ['Insistir que você tem razão', S => dado(S, .4) ? (p.afeto -= 2, 'Você tinha razão mesmo. ' + Ele(p) + ' admitiu.') : (p.afeto -= 15, ruim('Uma semana de silêncio.'))],
  ['Sair de casa por uma noite', S => { p.afeto -= 8; m(S, { fel: -3 }); return 'Dormiu no sofá de um amigo.'; }],
  ['Terminar de vez', S => { AE.terminar(S, p); return ruim('Acabou.'); }]] }; } });
ev({ id: 'ex_volta', a: [20, 80], w: .6, c: S => alguem(S, ['ex']) && !AE.parceiro(S), f: S => { const x = alguem(S, ['ex']); return { t: `${x.nome}, ${AE.pv(x, 'seu ex', 'sua ex')}, mandou mensagem: "Saudade..."`.replace(AE.pv(x, 'seu ex', 'sua ex'), x.g === 'f' ? 'sua ex' : 'seu ex'), q: x, o: [
  ['Voltar', S => { x.rel = 'namoro'; x.afeto = 60; x.desde = S.idade; m(S, { fel: 6 }); return 'Voltaram. Os amigos reviraram os olhos.'; }],
  ['Encontrar só para conversar', S => { x.afeto += 10; return 'Conversaram e ficaram amigos.'; }],
  ['Bloquear', S => { x.afeto -= 20; return 'Página virada.'; }]] }; } });

/* ======================= FAMÍLIA ======================= */
ev({ id: 'pais_divorcio', a: [4, 17], u: 1, w: .5, c: S => AE.vivos(S, ['mae']).length && AE.vivos(S, ['pai']).length, f: S => ({ t: 'Seus pais vão se separar. Com quem você quer morar?', o: [
  ['Com a mãe', S => { alguem(S, ['mae']).afeto += 10; alguem(S, ['pai']).afeto -= 10; m(S, { fel: -10 }); return 'Mudou para a casa nova com ela.'; }],
  ['Com o pai', S => { alguem(S, ['pai']).afeto += 10; alguem(S, ['mae']).afeto -= 10; m(S, { fel: -10 }); return 'Mudou para o apartamento dele.'; }],
  ['Com os dois, revezando', S => { m(S, { fel: -6 }); return 'Duas casas, duas escovas de dente.'; }]] }) });
ev({ id: 'irmao_novo', a: [2, 12], u: 1, w: .5, c: S => AE.vivos(S, ['mae']).length && AE.vivos(S, ['mae'])[0].idade < 42, f: S => ({ t: 'Seus pais contaram que vem um irmãozinho por aí!', o: [
  ['Ficar feliz', S => { const g = chance(.5) ? 'm' : 'f'; const pa = alguem(S, ['pai']), ma = alguem(S, ['mae']); const i = AE.novaPessoa(S, 'irmao', { g, idade: 0, sobrenome: S.sobrenome, afeto: 80, genes: pa && ma ? AE.genesHerdados(pa.genes, ma.genes, g) : undefined }); m(S, { fel: 6 }); return bom(`Nasceu ${g === 'm' ? 'o' : 'a'} ${i.nome}!`); }],
  ['Ficar com ciúmes', S => { const g = chance(.5) ? 'm' : 'f'; const i = AE.novaPessoa(S, 'irmao', { g, idade: 0, sobrenome: S.sobrenome, afeto: 40 }); m(S, { fel: -4 }); return `Nasceu ${i.nome}. Ninguém mais olha para você.`; }]] }) });
ev({ id: 'pai_doente', a: [18, 80], w: .7, c: S => AE.vivos(S, ['mae', 'pai']).some(p => p.idade > 55), f: S => { const p = AE.vivos(S, ['mae', 'pai']).filter(x => x.idade > 55).sort((a, b) => b.idade - a.idade)[0]; const custo = ri(8000, 60000); return { t: `${AE.relNome(p) === 'Mãe' ? 'Sua mãe' : 'Seu pai'} ficou doente e o tratamento custa ${reais(custo)}.`, q: p, o: [
  ['Pagar o tratamento', S => { m(S, { din: -custo }); p.afeto += 20; if (dado(S, .8)) return bom(`${p.nome} se recuperou e não para de te agradecer.`); AE.morrePessoa(S, p, 'mesmo com todo o tratamento'); return 'Vocês fizeram o possível.'; }],
  ['Dividir com os irmãos', S => { const irm = AE.vivos(S, ['irmao']).length; m(S, { din: -Math.round(custo / (irm + 1)) }); p.afeto += 10; return irm ? 'Cada um ajudou com uma parte.' : 'Você não tem irmãos. Pagou tudo sozinh' + oa(S) + '.'; }],
  ['Dizer que não pode', S => { p.afeto -= 25; m(S, { karma: -5 }); if (chance(.3)) AE.morrePessoa(S, p, 'sem tratamento'); return ruim('Doeu dizer não.'); }]] }; } });
ev({ id: 'pais_pedem_sair', a: [22, 40], c: S => S.moradia === 'pais', f: S => ({ t: 'Seus pais acham que está na hora de você sair de casa.', o: [
  ['Alugar um apartamento', S => { S.moradia = 'aluguel'; m(S, { fel: 4 }); return 'Liberdade! E boletos.'; }],
  ['Pedir mais um tempo', S => { AE.vivos(S, ['mae', 'pai']).forEach(p => p.afeto -= 6); return 'Ganhou mais um ano. A mãe suspirou.'; }],
  ['Ajudar mais em casa para ficar', S => { AE.vivos(S, ['mae', 'pai']).forEach(p => p.afeto += 4); m(S, { culinaria: 2 }); return 'Agora você lava a louça todo dia.'; }]] }) });
ev({ id: 'filho_escola', a: [25, 70], c: S => AE.vivos(S, ['filho']).some(f => f.idade >= 7 && f.idade <= 16), f: S => { const f = pick(AE.vivos(S, ['filho']).filter(f => f.idade >= 7 && f.idade <= 16)); return { t: `${f.nome} chegou da escola com uma nota vermelha.`, q: f, o: [
  ['Ajudar a estudar', S => { f.afeto += 8; f.int = clamp(f.int + 6, 0, 100); return 'Vocês estudaram juntos a semana toda. A nota subiu.'; }],
  ['Pôr de castigo', S => { f.afeto -= 8; f.int = clamp(f.int + 2, 0, 100); return 'Sem celular por um mês.'; }],
  ['Pagar um professor particular', S => { m(S, { din: -3000 }); f.int = clamp(f.int + 8, 0, 100); return 'Funcionou. Ficou caro, mas funcionou.'; }],
  ['Dizer que nota não importa', S => { f.afeto += 4; f.int = clamp(f.int - 3, 0, 100); return f.nome + ' adorou ouvir isso.'; }]] }; } });
ev({ id: 'filho_pede_dinheiro', a: [38, 99], c: S => AE.vivos(S, ['filho']).some(f => f.idade >= 18) && S.din > 5000, f: S => { const f = pick(AE.vivos(S, ['filho']).filter(f => f.idade >= 18)); const v = Math.min(Math.round(S.din * .2), ri(3000, 80000)); return { t: `${f.nome} pediu ${reais(v)} emprestado para ${pick(['abrir um negócio', 'pagar a faculdade', 'dar entrada num apartamento', 'quitar dívidas', 'fazer uma viagem'])}.`, q: f, o: [
  ['Emprestar', S => { m(S, { din: -v }); f.afeto += 12; if (dado(S, .5)) { m(S, { din: v }); return bom('Um ano depois, ' + f.nome + ' devolveu tudo.'); } return 'Você nunca mais viu esse dinheiro.'; }],
  ['Dar de presente', S => { m(S, { din: -v, karma: 3 }); f.afeto += 18; return f.nome + ' te deu o maior abraço.'; }],
  ['Negar', S => { f.afeto -= 15; return 'Ficou um silêncio no almoço de domingo.'; }]] }; } });
ev({ id: 'neto', a: [40, 99], c: S => AE.vivos(S, ['filho']).some(f => f.idade >= 22 && f.idade <= 42), w: .7, f: S => { const f = pick(AE.vivos(S, ['filho']).filter(f => f.idade >= 22 && f.idade <= 42)); return { t: `${f.nome} vai ter um bebê! Você vai ser ${AE.pv(S, 'avô', 'avó')}.`, q: f, o: [
  ['Comemorar muito', S => { const g = chance(.5) ? 'm' : 'f'; const n = AE.novaPessoa(S, 'neto', { g, idade: 0, sobrenome: f.sobrenome, afeto: 80, extra: { paiId: f.id } }); f.paiDe = n.id; m(S, { fel: 12 }); AE.som.bebe(); return bom(`Nasceu ${n.nome}, seu ${g === 'm' ? 'neto' : 'neta'}.`.replace('seu neta', 'sua neta')); }],
  ['Dar conselhos não pedidos', S => { f.afeto -= 4; const g = chance(.5) ? 'm' : 'f'; AE.novaPessoa(S, 'neto', { g, idade: 0, sobrenome: f.sobrenome, extra: { paiId: f.id } }); return 'Nasceu um bebê lindo. Seus conselhos foram ignorados.'; }]] }; } });
ev({ id: 'asilo', a: [78, 120], w: .6, c: S => AE.vivos(S, ['filho']).length, f: S => ({ t: 'Seus filhos acham que você deveria ir para uma casa de repouso.', o: [
  ['Aceitar', S => { m(S, { sau: 6, fel: -4 }); S.flags.repouso = true; return 'Tem bingo às quartas. Não é tão ruim.'; }],
  ['Recusar e ficar em casa', S => { m(S, { fel: 4 }); return 'Ninguém tira você da sua poltrona.'; }],
  ['Fugir para a praia', S => { m(S, { fel: 10, sau: -2 }); AE.conta1(S, 'viagens'); return 'Você sumiu por três dias e voltou bronzead' + oa(S) + '.'; }]] }) });

/* ======================= SAÚDE ======================= */
ev({ id: 'check_up', a: [30, 99], w: .8, f: S => ({ t: 'Seu médico recomenda um check-up completo.', o: [
  ['Fazer os exames', S => { m(S, { din: -600 }); if (S.doencas.length) { const d = S.doencas.shift(); return bom('Descobriram cedo e trataram: ' + D.doencas.find(x => x.id === d.id).nome.toLowerCase() + '.'); } m(S, { sau: 3 }); return 'Está tudo bem. Ufa.'; }],
  ['Deixar para depois', S => 'Depois a gente vê.']] }) });
ev({ id: 'academia_amigo', a: [16, 70], f: S => { const a = amigo(S); return { t: `${a.nome} quer que você comece a malhar junto.`, q: a, o: [
  ['Topar', S => { m(S, { sau: 6, apa: 3, fel: 3 }); a.afeto += 5; AE.conta1(S, 'academia'); return 'Primeira semana: tudo dói. Segunda: viciou.'; }],
  ['Topar corrida no parque', S => { m(S, { sau: 5, fel: 4 }); return 'Correram 5 km. Quase morreram. Voltaram no dia seguinte.'; }],
  ['Recusar e pedir pizza', S => { m(S, { fel: 3, sau: -2 }); return 'Pizza de quatro queijos. Escolha correta.'; }]] }; } });
ev({ id: 'dieta_maluca', a: [16, 70], f: S => ({ t: 'Viralizou uma dieta que promete perder 10 quilos em uma semana: só comer melancia.', o: [
  ['Fazer a dieta', S => { m(S, { sau: -6, apa: 2, fel: -4 }); return 'Perdeu dois quilos e a paciência.'; }],
  ['Comer equilibrado', S => { m(S, { sau: 4 }); return 'Chato, mas funciona.'; }],
  ['Ignorar', S => 'Melancia é sobremesa.']] }) });
ev({ id: 'acidente_bike', a: [8, 60], w: .6, f: S => ({ t: 'Você estava de bicicleta e um carro fechou você na esquina.', o: [
  ['Desviar para a calçada', S => dado(S, .6) ? 'Desviou por pouco. O coração disparou.' : (m(S, { sau: -10 }), S.doencas.push({ id: 'fratura', desde: S.idade }), ruim('Caiu e quebrou o braço.'))],
  ['Frear forte', S => dado(S, .5) ? 'Parou a tempo.' : (m(S, { sau: -6 }), 'Voou por cima do guidão. Ralado, mas vivo.')],
  ['Xingar o motorista', S => { m(S, { fel: 2, karma: -1 }); return 'Ele nem ouviu. Mas você se sentiu melhor.'; }]] }) });
ev({ id: 'comida_rua', a: [12, 90], f: S => ({ t: 'Tem um espetinho de procedência duvidosa cheirando muito bem.', o: [
  ['Comer dois', S => dado(S, .65) ? (m(S, { fel: 5 }), 'Melhor espetinho da vida.') : (m(S, { sau: -7, fel: -5 }), ruim('Passou dois dias abraçad' + oa(S) + ' ao vaso.'))],
  ['Passar longe', S => 'Prudência.']] }) });
ev({ id: 'cirurgia_plastica', a: [20, 75], w: .5, c: S => S.din > 20000, f: S => ({ t: 'Uma clínica oferece cirurgia plástica com desconto.', o: [
  ['Fazer', S => { m(S, { din: -18000 }); if (chance(.006)) { AE.morrer(S, 'cirurgia'); return ruim('Deu errado.'); } if (dado(S, .7)) { m(S, { apa: ri(8, 18), fel: 6 }); return bom('Ficou ótimo. Ninguém percebeu que foi plástica.'); } m(S, { apa: -10, fel: -8 }); return ruim('Ficou estranho. Muito estranho.'); }],
  ['Não mexer no que está bom', S => { m(S, { fel: 2 }); return 'Gosta de você do jeito que é.'; }]] }) });

/* ======================= TRABALHO (geral) ======================= */
ev({ id: 'chefe_hora_extra', a: [16, 75], w: 1.2, c: S => S.trab && !['realeza', 'faccao', 'empresa', 'startup'].includes(S.trab.id), f: S => ({ t: 'Sexta-feira, 17h55. Seu chefe pede para você ficar até tarde de novo.', o: [
  ['Ficar sem reclamar', S => { S.trab.desemp += 8; m(S, { fel: -4 }); return 'O chefe anotou seu nome num caderninho. Bom sinal?'; }],
  ['Dizer não educadamente', S => { S.trab.desemp -= 2; m(S, { fel: 3 }); return 'Foi para casa. O chefe fez cara feia.'; }],
  ['Fingir que não ouviu e sumir', S => dado(S, .5) ? (m(S, { fel: 4 }), 'Funcionou.') : (S.trab.desemp -= 10, ruim('Ele viu você fugindo pelo estacionamento.'))]] }) });
ev({ id: 'colega_credito', a: [18, 75], c: S => S.trab && S.trab.id !== 'realeza', f: S => { const c = AE.novaPessoa(S, 'colega', { idade: S.idade + ri(-5, 10) }); return { t: `${c.nome}, seu colega, apresentou a sua ideia para o chefe como se fosse dele.`.replace('seu colega', c.g === 'f' ? 'sua colega' : 'seu colega').replace('fosse dele', c.g === 'f' ? 'fosse dela' : 'fosse dele'), q: c, o: [
  ['Confrontar na frente do chefe', S => dado(S, .5) ? (S.trab.desemp += 10, c.rel = 'inimigo', bom('O chefe percebeu tudo. Ponto para você.')) : (S.trab.desemp -= 6, c.rel = 'inimigo', 'Virou palavra contra palavra.')],
  ['Conversar em particular', S => { c.afeto += 5; return 'Ele pediu desculpas. Quem sabe.'.replace('Ele', Ele(c)); }],
  ['Deixar para lá', S => { m(S, { fel: -5 }); return 'Engoliu o sapo.'; }],
  ['Sabotar o computador ' + AE.doda(c) + ' ' + c.nome, S => { m(S, { karma: -6 }); if (dado(S, .5)) { c.rel = 'inimigo'; return 'Apagou a apresentação ' + AE.doda(c) + ' ' + c.nome + '. Ninguém soube que foi você.'; } AE.sair(S); return ruim('A câmera filmou tudo. Demitid' + oa(S) + '.'); }]] }; } });
ev({ id: 'aumento_coragem', a: [18, 75], w: .8, c: S => S.trab && S.trab.anos >= 2 && !['realeza', 'empresa', 'startup', 'faccao', 'politica'].includes(S.trab.id), f: S => ({ t: 'Você está há anos ganhando o mesmo salário. Pedir aumento?', o: [
  ['Pedir 10%', S => dado(S, .35 + S.trab.desemp / 200) ? (S.trab.aumento = (S.trab.aumento || 0) + .1, bom('Conseguiu! 10% a mais.')) : 'O chefe disse que "o momento não é bom".'],
  ['Pedir 30% com outra proposta na mão', S => dado(S, .2 + S.trab.desemp / 300) ? (S.trab.aumento = (S.trab.aumento || 0) + .3, bom('Funcionou! Cobriram a proposta.')) : (AE.sair(S, true), ruim('O chefe mandou você aceitar a outra proposta. Que não existia.'))],
  ['Esperar mais um pouco', S => 'Paciência.']] }) });
ev({ id: 'festa_firma', a: [18, 70], c: S => S.trab && S.trab.id !== 'realeza', f: S => ({ t: 'Festa de fim de ano da empresa, com open bar.', o: [
  ['Aproveitar com moderação', S => { S.trab.desemp += 3; AE.novoAmigo(S); return 'Fez amizade com o pessoal do financeiro.'; }],
  ['Dançar em cima da mesa', S => { m(S, { fel: 8 }); if (dado(S, .5)) return 'Você virou lenda da empresa.'; S.trab.desemp -= 12; return ruim('Tem vídeo. O RH tem o vídeo.'); }],
  ['Não ir', S => 'Ficou em casa. Ninguém sentiu falta. Ou sentiu.']] }) });
ev({ id: 'oferta_concorrente', a: [22, 65], w: .6, c: S => S.trab && S.trab.desemp > 65 && !['realeza', 'politica', 'faccao', 'empresa', 'startup'].includes(S.trab.id), f: S => ({ t: 'Uma empresa concorrente quer te contratar pagando 25% a mais.', o: [
  ['Aceitar', S => { const t = S.trab; t.aumento = (t.aumento || 0) + .25; t.desemp = 55; t.anos = 0; return bom('Novo crachá, novo salário.'); }],
  ['Usar a proposta para pedir aumento', S => dado(S, .55) ? (S.trab.aumento = (S.trab.aumento || 0) + .15, bom('Seu chefe cobriu. +15%.')) : 'Seu chefe disse "boa sorte lá". Você ficou.'],
  ['Recusar por lealdade', S => { S.trab.desemp += 5; return 'O chefe soube e ficou emocionado.'; }]] }) });
ev({ id: 'home_office', a: [18, 70], w: .6, c: S => S.trab && ['escritorio', 'ti', 'financas', 'contabil', 'design', 'publicidade', 'jogos'].includes(S.trab.id), f: S => ({ t: 'A empresa liberou trabalho de casa. Como você vai encarar?', o: [
  ['Trabalhar de pijama e focad' + oa(S), S => { S.trab.desemp += 5; m(S, { fel: 5 }); return 'Produtividade máxima, calça mínima.'; }],
  ['Fingir que trabalha', S => dado(S, .6) ? (m(S, { fel: 8 }), 'Mexe o mouse de vez em quando. Ninguém percebeu.') : (S.trab.desemp -= 15, ruim('Esqueceu a câmera ligada durante uma soneca.'))],
  ['Preferir o escritório', S => { S.trab.desemp += 2; AE.novoAmigo(S); return 'Café da empresa é de graça.'; }]] }) });

/* ======================= CARREIRAS ESPECÍFICAS ======================= */
ev({ id: 'med_cirurgia', a: [24, 80], c: S => temTrab(S, ['medicina', 'cirurgia']), f: S => ({ t: 'Plantão de madrugada. Chega um paciente grave e o chefe não está.', o: [
  ['Operar você mesm' + oa(S), S => dado(S, .45 + S.hab.ciencia / 200) ? (S.trab.desemp += 15, m(S, { fel: 10, karma: 6 }), bom('O paciente sobreviveu. A equipe aplaudiu.')) : (S.trab.desemp -= 15, m(S, { fel: -12 }), ruim('Não deu. Você vai pensar nisso por anos.'))],
  ['Ligar para o chefe e esperar', S => { S.trab.desemp += 2; return 'O chefe chegou e deu tudo certo.'; }],
  ['Chamar outro hospital', S => 'Transferiram o paciente a tempo.']] }) });
ev({ id: 'med_premio', a: [35, 85], w: .3, u: 1, c: S => temTrab(S, ['medicina', 'cirurgia', 'ciencia', 'universidade']) && S.trab.nivel >= 2, f: S => ({ t: 'Sua pesquisa pode render uma descoberta enorme, mas exige anos de dedicação.', o: [
  ['Mergulhar na pesquisa', S => { m(S, { fel: -5, ciencia: 10 }); if (dado(S, .3 + S.hab.ciencia / 300)) { S.flags.premioCiencia = true; m(S, { fama: 20, din: 1200000, fel: 25 }); return bom('Você ganhou o Prêmio Lumen de Ciência! O mundo inteiro conhece seu nome.'); } return 'A pesquisa não deu em nada. Mas você aprendeu muito.'; }],
  ['Seguir a rotina', S => 'Mais seguro.']] }) });
ev({ id: 'policia_perseguicao', a: [18, 65], c: S => temTrab(S, ['pm', 'bope', 'pf']), f: S => ({ t: 'Um carro em alta velocidade furou a blitz.', o: [
  ['Perseguir', S => dado(S, .55) ? (S.trab.desemp += 12, S.flags.heroi = true, bom('Pegou os ladrões de banco! Medalha de honra.')) : (m(S, { sau: -15 }), ruim('Bateu a viatura num poste.'))],
  ['Chamar reforço pelo rádio', S => { S.trab.desemp += 4; return 'O helicóptero acompanhou. Pegaram.'; }],
  ['Aceitar o suborno que ofereceram', S => { m(S, { din: 20000, karma: -12 }); if (dado(S, .6)) return 'Ninguém viu nada.'; AE.prender(S, 6, 'corrupção'); return ruim('Era uma operação da corregedoria.'); }]] }) });
ev({ id: 'bombeiro_incendio', a: [18, 60], c: S => temTrab(S, ['bombeiro']), f: S => ({ t: 'Incêndio num prédio. Tem uma criança presa no quarto andar.', o: [
  ['Entrar pela escada', S => { if (chance(.01)) { AE.morrer(S, 'fogo'); return ruim('O teto desabou.'); } if (dado(S, .65)) { S.trab.desemp += 15; S.flags.heroi = true; m(S, { fel: 15, fama: 4 }); return bom('Você saiu da fumaça com a criança no colo. Foto na capa do jornal.'); } m(S, { sau: -18 }); return ruim('Não conseguiu passar. Outro bombeiro salvou a criança.'); }],
  ['Usar a escada magirus', S => { S.trab.desemp += 6; return 'Resgate pela janela. Perfeito.'; }]] }) });
ev({ id: 'professor_aluno', a: [22, 70], c: S => temTrab(S, ['professor', 'universidade']), f: S => ({ t: 'Um aluno muito bagunceiro está atrapalhando a aula toda.', o: [
  ['Mandar para a diretoria', S => 'Paz por um dia.'],
  ['Conversar depois da aula', S => { S.trab.desemp += 6; m(S, { karma: 4 }); return dado(S, .5) ? bom('Ele contou que estava passando por dificuldades. Virou seu melhor aluno.') : 'Ele ouviu. Melhorou um pouco.'; }],
  ['Dar um trabalho extra de castigo', S => 'Ele fez o trabalho sobre o castigo. Ironia.']] }) });
ev({ id: 'ti_bug', a: [18, 70], c: S => temTrab(S, ['ti', 'jogos', 'startup']), f: S => ({ t: 'Um erro no seu código derrubou o sistema na sexta à noite.', o: [
  ['Virar a noite consertando', S => { S.trab.desemp += 8; m(S, { sau: -3, codigo: 3 }); return 'Consertou às 4h da manhã. Herói silencioso.'; }],
  ['Culpar o estagiário', S => { m(S, { karma: -5 }); return dado(S, .6) ? 'O estagiário levou a culpa.' : (S.trab.desemp -= 12, ruim('O histórico do sistema mostrou que foi você.')); }],
  ['Desligar o celular', S => { S.trab.desemp -= 15; return ruim('Na segunda, você descobriu o tamanho do problema.'); }]] }) });
ev({ id: 'advogado_caso', a: [24, 80], c: S => temTrab(S, ['advocacia', 'juiz']), f: S => ({ t: S.trab.id === 'juiz' ? 'Um empresário poderoso oferece uma fortuna para você decidir a favor dele.' : 'Um cliente rico quer que você defenda um caso claramente sujo.', o: [
  [S.trab.id === 'juiz' ? 'Recusar e julgar com justiça' : 'Recusar o caso', S => { m(S, { karma: 8 }); S.trab.desemp += 4; return 'Integridade não tem preço.'; }],
  [S.trab.id === 'juiz' ? 'Aceitar a propina' : 'Aceitar o caso', S => { m(S, { din: 300000, karma: -10 }); if (S.trab.id === 'juiz' && !dado(S, .6)) { AE.prender(S, 10, 'corrupção'); return ruim('A Polícia Federal bateu na sua porta às 6h.'); } return 'Você ganhou o caso e muito dinheiro.'; }]] }) });
ev({ id: 'eleicao', a: [21, 85], w: 3, c: S => temTrab(S, ['politica']) && S.trab.anos >= 4 && S.trab.nivel < 6, f: S => { const prox = D.carreiraPorId('politica').niveis[S.trab.nivel + 1][0]; return { t: `Ano de eleição. Você pode concorrer a ${prox}.`, o: [
  ['Campanha limpa e honesta', S => { const p = .3 + S.hab.lideranca / 250 + S.fama / 300 + S.karma / 400; S.trab.anos = 0; if (dado(S, p)) { AE.promover(S, `Você foi eleit${oa(S)} ${prox}!`); return bom('A cidade comemorou nas ruas.'); } return ruim('Perdeu a eleição por poucos votos.'); }],
  ['Campanha cara com muita propaganda', S => { m(S, { din: -Math.max(50000, Math.round(S.din * .3)) }); const p = .45 + S.hab.lideranca / 250 + S.fama / 300; S.trab.anos = 0; if (dado(S, p)) { AE.promover(S, `Eleit${oa(S)} ${prox} com folga!`); return bom('Seu rosto estava em todos os muros.'); } return ruim('Gastou uma fortuna e perdeu.'); }],
  ['Espalhar fofoca sobre o adversário', S => { m(S, { karma: -8 }); S.trab.anos = 0; if (dado(S, .55)) { AE.promover(S, `Eleit${oa(S)} ${prox}.`); return 'Ganhou. O adversário ainda está processando você.'; } AE.conta1(S, 'escandalos'); return ruim('Descobriram a mentira. Escândalo nacional.'); }],
  ['Não concorrer desta vez', S => { S.trab.anos = 2; return 'Fica para a próxima.'; }]] }; } });
ev({ id: 'politica_lei', a: [21, 90], c: S => temTrab(S, ['politica']) && S.trab.nivel >= 1, f: S => ({ t: 'Você precisa votar uma lei polêmica: feriado nacional do pastel.', o: [
  ['Votar a favor', S => { m(S, { fama: 3 }); S.trab.desemp += 4; return 'O povo amou. Os economistas choraram.'; }],
  ['Votar contra', S => { S.trab.desemp += 1; return 'Você foi chamad' + oa(S) + ' de inimig' + oa(S) + ' do pastel.'; }],
  ['Propor um feriado do caldo de cana junto', S => { m(S, { fama: 6 }); return 'Aprovado por unanimidade.'; }]] }) });
ev({ id: 'esporte_final', a: [15, 40], c: S => temTrab(S, ['esporte']), f: S => ({ t: `Final do campeonato! ${S.trab.modalidade || 'Futebol'}, último minuto, a decisão está com você.`, o: [
  ['Jogar com tudo', S => dado(S, .45 + S.hab.esporte / 250) ? (S.trab.desemp += 15, m(S, { fama: 8, fel: 15 }), AE.conta1(S, 'titulos'), bom('CAMPEÃO! Você decidiu o título.')) : (S.trab.desemp -= 5, ruim('Errou. O estádio ficou em silêncio.'))],
  ['Passar para o colega', S => dado(S, .5) ? (m(S, { fel: 10 }), bom('Assistência perfeita. Campeões!')) : 'O colega errou. Pelo menos não foi você.'],
  ['Fingir uma lesão', S => { m(S, { karma: -5 }); return 'Saiu de maca. A torcida desconfiou.'; }]] }) });
ev({ id: 'esporte_doping', a: [15, 40], w: .5, c: S => temTrab(S, ['esporte']), f: S => ({ t: 'Um "preparador" oferece uma substância proibida que ninguém detecta.', o: [
  ['Usar', S => { S.trab.desemp += 15; m(S, { sau: -8, karma: -8 }); if (dado(S, .6)) return 'Você ficou mais rápid' + oa(S) + '. E com consciência pesada.'; AE.conta1(S, 'escandalos'); AE.sair(S, true); m(S, { fama: -10 }); return ruim('O exame pegou. Banido do esporte.'); }],
  ['Recusar e denunciar', S => { m(S, { karma: 6, fama: 3 }); return 'Você virou exemplo de jogo limpo.'; }]] }) });
ev({ id: 'fama_fa', a: [14, 95], c: S => S.fama > 35, f: S => ({ t: 'Um fã está acampado na frente da sua casa há três dias.', o: [
  ['Tirar foto e dar autógrafo', S => { m(S, { fama: 2, karma: 2 }); return 'Ele chorou. Você também, um pouquinho.'; }],
  ['Chamar a segurança', S => 'Ele foi embora. Voltou no dia seguinte.'],
  ['Convidar para um café', S => { AE.novoAmigo(S); m(S, { fel: 4 }); return 'Virou seu amigo. Ainda tem seu pôster no quarto.'; }]] }) });
ev({ id: 'fama_entrevista', a: [16, 95], c: S => S.fama > 45, f: S => ({ t: 'Programa de TV ao vivo. O apresentador faz uma pergunta constrangedora.', o: [
  ['Responder com humor', S => dado(S, .6) ? (m(S, { fama: 5, seg: ri(10000, 200000) }), bom('Virou meme. Do jeito bom.')) : 'Ninguém riu. Silêncio no estúdio.'],
  ['Levantar e ir embora', S => { m(S, { fama: 6 }); AE.conta1(S, 'escandalos'); return 'Escândalo! Audiência recorde.'; }],
  ['Contar um segredo bombástico', S => { m(S, { fama: 10, karma: -3, seg: ri(100000, 800000) }); return 'O país inteiro está falando disso.'; }]] }) });
ev({ id: 'musica_contrato', a: [14, 60], c: S => temTrab(S, ['musica']) && S.trab.nivel <= 2, f: S => ({ t: 'Uma gravadora grande quer te contratar, mas vai controlar tudo: roupa, música e cabelo.', o: [
  ['Assinar', S => { if (dado(S, .5 + S.hab.musica / 300)) { AE.promover(S); m(S, { fama: 6 }); return bom('Seu clipe estreou na TV.'); } return 'Lançaram uma música que você odeia. Fez sucesso mesmo assim.'; }],
  ['Continuar independente', S => { m(S, { fel: 6, musica: 3 }); return 'Liberdade criativa. Menos dinheiro.'; }]] }) });
ev({ id: 'ator_teste', a: [12, 70], c: S => temTrab(S, ['atuacao', 'moda']), f: S => ({ t: 'Teste para um filme grande. O diretor quer que você chore em cena.', o: [
  ['Pensar no seu primeiro amor', S => dado(S, .5 + S.hab.atuacao / 250) ? (S.trab.desemp += 15, m(S, { fama: 4 }), bom('Lágrima perfeita. O diretor aplaudiu.')) : 'Saiu meio fingido.'],
  ['Usar colírio escondido', S => dado(S, .5) ? 'Funcionou. Ninguém percebeu.' : ruim('O frasco caiu no chão no meio da cena.')],
  ['Rir de nervoso', S => { S.trab.desemp -= 5; return 'O diretor achou "uma escolha ousada".'; }]] }) });
ev({ id: 'escritor_livro', a: [16, 90], c: S => temTrab(S, ['escritor']) || S.hab.escrita > 50, f: S => ({ t: 'Você terminou um livro. Que tipo de livro é?', o: [
  ['Romance', S => { m(S, { escrita: 4 }); if (dado(S, .12 + S.hab.escrita / 300)) { m(S, { din: ri(50000, 600000), fama: 6 }); return bom('Virou best-seller!'); } return 'Vendeu 300 cópias. Sua mãe comprou 40.'; }],
  ['Terror', S => { m(S, { escrita: 4 }); if (dado(S, .12 + S.hab.escrita / 300)) { m(S, { din: ri(50000, 800000), fama: 7 }); return bom('Virou filme!'); } return 'Assustou só os seus amigos.'; }],
  ['Autoajuda', S => { if (dado(S, .3)) { m(S, { din: ri(80000, 900000), fama: 4 }); return bom('Vendeu muito. Você nem segue os próprios conselhos.'); } return 'Não ajudou nem você.'; }]] }) });
ev({ id: 'chef_critico', a: [18, 80], c: S => temTrab(S, ['cozinha', 'chef_tv']), f: S => ({ t: 'O crítico de gastronomia mais temido do país sentou no seu restaurante.', o: [
  ['Fazer o prato mais ousado', S => dado(S, .35 + S.hab.culinaria / 200) ? (S.trab.desemp += 18, m(S, { fama: 6 }), bom('Três estrelas! Fila na porta por meses.')) : ruim('"Ousado demais", escreveu ele. Doeu.')],
  ['Fazer o clássico perfeito', S => dado(S, .55 + S.hab.culinaria / 300) ? (S.trab.desemp += 8, bom('Duas estrelas. Ótimo!')) : 'Uma estrela. Ok.'],
  ['Colocar laxante na sopa dele', S => { m(S, { karma: -10 }); AE.sair(S, true); return ruim('Ele escreveu a crítica do banheiro. Você foi demitid' + oa(S) + '.'); }]] }) });
ev({ id: 'astronauta_missao', a: [25, 65], c: S => temTrab(S, ['astronauta']) && S.trab.nivel >= 1, f: S => ({ t: 'A agência espacial te escolheu para uma missão de seis meses na estação espacial.', o: [
  ['Aceitar', S => { if (chance(.02)) { AE.morrer(S, 'missao'); return ruim('A cápsula perdeu contato.'); } S.flags.espaco = true; m(S, { fama: 10, fel: 15, sau: -5 }); S.trab.desemp += 15; return bom('Você viu 16 pores do sol por dia. Inesquecível.'); }],
  ['Recusar e ficar com a família', S => { m(S, { fel: 3 }); S.trab.desemp -= 5; return 'Ficou na Terra. Assistiu ao lançamento pela TV.'; }]] }) });
ev({ id: 'crime_trabalho', a: [18, 80], c: S => temTrab(S, ['faccao']), f: S => ({ t: `O chefão da ${(D.faccoes.find(f => f.id === S.trab.faccao) || D.faccoes[0]).nome} tem um "trabalho" especial para você: roubar um carregamento de joias.`, o: [
  ['Fazer o serviço', S => { if (dado(S, .6)) { const v = ri(80000, 600000); m(S, { din: v, karma: -6 }); S.trab.desemp += 15; return `Deu certo. Sua parte: ${reais(v)}.`; } AE.prender(S, ri(8, 20), 'roubo de carga'); return ruim('Era uma armadilha da polícia.'); }],
  ['Recusar', S => { S.trab.desemp -= 15; return 'O chefão não gostou. Você está sendo observad' + oa(S) + '.'; }],
  ['Entregar a facção para a polícia', S => { AE.sair(S, true); m(S, { karma: 15 }); S.flags.delator = true; return dado(S, .7) ? bom('A facção caiu. Você entrou no programa de proteção a testemunhas.') : (AE.morrer(S, 'crime'), ruim('A facção descobriu antes.')); }]] }) });
ev({ id: 'empresa_investidor', a: [18, 80], c: S => temTrab(S, ['empresa', 'startup']), f: S => ({ t: 'Um investidor quer comprar 40% da sua empresa por R$ 2 milhões.', o: [
  ['Aceitar o investimento', S => { m(S, { din: 2000000 }); if (dado(S, .5)) AE.promover(S); return bom('Com o dinheiro, a empresa cresceu rápido.'); }],
  ['Vender a empresa toda por R$ 6 milhões', S => { m(S, { din: 6000000, fel: 10 }); AE.sair(S, true); return bom('Vendeu! Agora você é milionári' + oa(S) + ' e desempregad' + oa(S) + '.'); }],
  ['Recusar e crescer sozinh' + oa(S), S => { S.trab.desemp += 6; return 'O investidor disse que você vai se arrepender.'; }]] }) });
ev({ id: 'realeza_decisao', a: [18, 110], c: S => temTrab(S, ['realeza']) && S.trab.nivel === 1, f: S => ({ t: 'O povo de Valdória está insatisfeito com os impostos.', o: [
  ['Baixar os impostos', S => { m(S, { fama: 4, karma: 4 }); return 'O povo canta o seu nome nas praças.'; }],
  ['Construir um palácio novo', S => { m(S, { fel: 6, karma: -6 }); AE.conta1(S, 'escandalos'); return 'O palácio é lindo. As greves também.'; }],
  ['Abdicar do trono', S => { AE.sair(S, true); S.flags.abdicou = true; m(S, { fel: 5 }); return 'Agora você é uma pessoa comum. Que alívio.'; }]] }) });

/* ======================= VELHICE ======================= */
ev({ id: 'idoso_tecnologia', a: [65, 110], f: S => ({ t: 'Seu neto quer te ensinar a usar o celular novo.', o: [
  ['Aprender com paciência', S => { m(S, { int: 2, fel: 4 }); return 'Agora você manda áudio de 7 minutos no grupo da família.'; }],
  ['Dizer que no seu tempo era melhor', S => 'Contou a história do telefone de fio pela quinta vez.'],
  ['Postar uma dancinha', S => { const viral = dado(S, .2); m(S, { seg: viral ? ri(50000, 900000) : ri(10, 500), fama: viral ? 6 : 0, fel: 6 }); return viral ? bom(AE.pv(S, 'Vovô', 'Vovó') + ' viral! O país inteiro te ama.') : 'Seus netos morreram de vergonha.'; }]] }) });
ev({ id: 'idoso_testamento', a: [70, 120], u: 1, c: S => AE.patrimonio(S) > 100000, f: S => ({ t: 'Está na hora de fazer um testamento. Para quem vai a maior parte?', o: [
  ['Para os filhos', S => { AE.vivos(S, ['filho']).forEach(f => f.afeto += 10); return 'Os filhos ficaram aliviados.'; }],
  ['Para a caridade', S => { m(S, { karma: 10 }); AE.conta1(S, 'doado', Math.round(AE.patrimonio(S) * .5)); return 'Muitas pessoas que você nunca conheceu vão ser ajudadas.'; }],
  ['Para o gato', S => { m(S, { fel: 6 }); return 'O gato agora é o bicho mais rico da cidade.'; }]] }) });
ev({ id: 'idoso_bingo', a: [65, 115], f: S => ({ t: 'Torneio de bingo na praça. O prêmio é uma cesta de café da manhã.', o: [
  ['Jogar com três cartelas', S => dado(S, .25) ? (m(S, { fel: 10 }), bom('BINGO! A cesta é sua.')) : 'Faltou um número. Sempre falta.'],
  ['Trapacear', S => { m(S, { karma: -4 }); return dado(S, .5) ? 'Ganhou. Ninguém desconfia de ' + AE.pv(S, 'um velhinho', 'uma velhinha') + '.' : 'Foi expuls' + oa(S) + ' do bingo.'; }]] }) });

/* ======================= EVENTOS NA PRISÃO ======================= */
ev({ id: 'prisao_briga', a: [16, 110], c: S => S.prisao, w: 3, f: S => ({ t: 'Um detento enorme quer a sua sobremesa no refeitório.', o: [
  ['Entregar', S => { m(S, { fel: -3 }); return 'Sem pudim hoje.'; }],
  ['Brigar', S => dado(S, .35 + S.hab.esporte / 250) ? (m(S, { fel: 4 }), 'Você ganhou o respeito do pavilhão.') : (m(S, { sau: -15 }), ruim('Enfermaria por duas semanas.'))],
  ['Oferecer metade', S => { AE.novoAmigo(S, { idade: S.idade + ri(-5, 15) }); return 'Viraram amigos. Ele te protege agora.'; }]] }) });
ev({ id: 'prisao_fuga', a: [16, 110], c: S => S.prisao && S.prisao.anos > 1, w: 2, f: S => ({ t: 'Seu colega de cela cavou um túnel com uma colher. Ele pergunta se você quer ir junto.', o: [
  ['Fugir pelo túnel', S => { if (dado(S, .3)) { S.prisao = null; AE.conta1(S, 'fugas'); S.flags.foragido = true; m(S, { fel: 15 }); return bom('Você está livre! Agora é foragid' + oa(S) + '.'); } S.prisao.anos += 3; S.prisao.total += 3; return ruim('Pegos na saída. Mais três anos.'); }],
  ['Denunciar ao guarda', S => { S.prisao.anos = Math.max(1, S.prisao.anos - 2); m(S, { karma: -2 }); return 'Ganhou redução de pena. E inimigos.'; }],
  ['Ficar quieto', S => 'Seu colega fugiu sozinho. Você ficou com a colher.']] }) });
ev({ id: 'prisao_bom', a: [16, 110], c: S => S.prisao, w: 2, f: S => ({ t: 'A prisão oferece um programa de estudos que reduz a pena.', o: [
  ['Estudar', S => { m(S, { int: 4 }); S.prisao.anos = Math.max(1, S.prisao.anos - 1); if (S.edu.nivel < 2) { S.edu.nivel = 2; return bom('Terminou o ensino médio na prisão! Menos um ano de pena.'); } return 'Menos um ano de pena.'; }],
  ['Trabalhar na cozinha', S => { m(S, { culinaria: 6 }); S.prisao.anos = Math.max(1, S.prisao.anos - 1); return 'Você virou o rei do arroz com feijão.'; }],
  ['Não participar', S => 'Os dias passam devagar.']] }) });

/* ======================= MAIS SITUAÇÕES ALEATÓRIAS (todas as idades) ======================= */
ev({ id: 'vizinho_barulho', a: [18, 99], f: S => ({ t: 'O vizinho de cima faz festa toda noite até as 4h.', o: [
  ['Reclamar educadamente', S => dado(S, .5) ? 'Ele pediu desculpas e baixou o som.' : 'Ele aumentou o som.'],
  ['Chamar a polícia', S => 'A polícia veio e foi embora dançando.'],
  ['Ir para a festa', S => { m(S, { fel: 8 }); AE.novoAmigo(S); return 'Melhor decisão do ano.'; }]] }) });
ev({ id: 'gato_sumiu', a: [6, 99], c: S => S.pets.some(p => p.vivo && ['gato', 'cachorro'].includes(p.tipo)), f: S => { const p = pick(S.pets.filter(p => p.vivo && ['gato', 'cachorro'].includes(p.tipo))); return { t: `${p.nome} fugiu de casa!`, q: { pet: p.tipo, cor: p.cor }, o: [
  ['Colar cartazes pela cidade', S => dado(S, .75) ? (m(S, { fel: 5 }), bom(`${p.nome} voltou depois de dois dias, sujo e feliz.`)) : (p.vivo = false, m(S, { fel: -12 }), ruim(`${p.nome} nunca mais voltou.`))],
  ['Esperar voltar sozinho', S => dado(S, .5) ? `${p.nome} voltou na hora do jantar. Claro.` : (p.vivo = false, m(S, { fel: -10 }), ruim(`${p.nome} não voltou.`))]] }; } });
ev({ id: 'presente_estranho', a: [10, 99], f: S => ({ t: 'Você recebeu uma caixa misteriosa sem remetente.', o: [
  ['Abrir', S => { const r = R(); if (r < .3) { const v = ri(500, 20000); m(S, { din: v }); return bom(`Tinha ${reais(v)} e um bilhete: "obrigado por tudo".`); } if (r < .6) { m(S, { fel: 4 }); return 'Era um bolo. Estava ótimo.'; } if (r < .8) return 'Era uma meia. Só uma.'; m(S, { fel: -5 }); return 'Era um susto: uma mola com uma cabeça de palhaço.'; }],
  ['Jogar fora', S => 'Melhor não arriscar.'],
  ['Chamar a polícia', S => 'Era um presente da sua tia.']] }) });
ev({ id: 'carona', a: [16, 80], f: S => ({ t: 'Um desconhecido de carro de luxo te oferece carona na chuva.', o: [
  ['Aceitar', S => dado(S, .8) ? (AE.novoAmigo(S, { idade: S.idade + ri(5, 30), din: ri(500000, 5000000) }), bom('Era um empresário gente boa. Vocês viraram amigos.')) : (m(S, { din: -ri(500, 3000), fel: -8 }), ruim('Era um golpista. Levou sua carteira.'))],
  ['Recusar e chamar um aplicativo', S => { m(S, { din: -45 }); return 'Chegou molhad' + oa(S) + ', mas em segurança.'; }]] }) });
ev({ id: 'idioma', a: [10, 70], f: S => ({ t: 'Você quer aprender uma língua nova.', o: [
  ['Inglês', S => { m(S, { int: 3 }); return AE.aprenderIdioma(S, 'en', 45) ? bom('Agora você fala inglês fluente!') : 'Agora você entende metade das músicas que cantava errado.'; }],
  ['Japonês', S => { m(S, { int: 4 }); return AE.aprenderIdioma(S, 'ja', 30) ? bom('Agora você fala japonês!') : 'Aprendeu a dizer "obrigado" e "onde é o banheiro".'; }],
  ['Espanhol', S => { m(S, { int: 3 }); return AE.aprenderIdioma(S, 'es', 50) ? bom('Agora você fala espanhol!') : 'Já pede um café sem apontar.'; }],
  ['Libras', S => { m(S, { int: 3, karma: 3 }); AE.novoAmigo(S); return 'Fez amigos incríveis no curso.'; }],
  ['Não tenho paciência', S => 'Fica para a próxima vida.']] }) });
ev({ id: 'voluntario', a: [12, 90], f: S => ({ t: 'Uma ONG procura voluntários no fim de semana.', o: [
  ['Ajudar no abrigo de animais', S => { m(S, { karma: 6, fel: 6 }); if (dado(S, .3)) AE.adotarPet(S, pick(['cachorro', 'gato'])); return 'Você saiu cheio de pelo e de alegria.'; }],
  ['Dar aula de reforço', S => { m(S, { karma: 6, lideranca: 3 }); return 'Uma criança aprendeu a ler com você.'; }],
  ['Distribuir comida', S => { m(S, { karma: 7, fel: 5 }); return 'Ninguém foi dormir com fome naquela rua.'; }],
  ['Não ir', S => 'Ficou em casa.']] }) });
ev({ id: 'eclipse', a: [5, 99], w: .3, f: S => ({ t: 'Vai ter um eclipse total do sol amanhã.', o: [
  ['Olhar com óculos especiais', S => { m(S, { fel: 6, ciencia: 2 }); return 'O céu ficou escuro ao meio-dia. Mágico.'; }],
  ['Olhar direto para o sol', S => { m(S, { sau: -10 }); return ruim('Péssima ideia. Viu pontinhos por um mês.'); }],
  ['Dormir', S => 'Perdeu.']] }) });
ev({ id: 'concurso_talentos', a: [8, 70], f: S => ({ t: 'Vai ter um show de talentos na cidade.', o: [
  ['Cantar', S => dado(S, .2 + S.hab.musica / 150) ? (m(S, { fama: 3, musica: 3, fel: 8 }), bom('Ganhou o primeiro lugar!')) : 'Desafinou no refrão. Aplausos de pena.'],
  ['Dançar', S => dado(S, .25 + S.st.sau / 300) ? (m(S, { fama: 2, fel: 8 }), bom('A plateia foi ao delírio.')) : 'Tropeçou no fio do microfone.'],
  ['Fazer mágica', S => dado(S, .3) ? (m(S, { fel: 6, atuacao: 3 }), 'O coelho saiu da cartola!') : 'O coelho fugiu da cartola. E do palco.'],
  ['Só assistir', S => 'Pipoca e julgamento.']] }) });
ev({ id: 'acidente_carro', a: [18, 90], w: .6, c: S => S.lic.carro || S.bens.some(b => b.tipo === 'carro'), f: S => ({ t: 'Você bateu levemente no carro da frente no trânsito.', o: [
  ['Descer e resolver com calma', S => { m(S, { din: -ri(800, 4000), karma: 2 }); return 'Trocaram contatos. O seguro resolveu.'; }],
  ['Fugir', S => { m(S, { karma: -6 }); return dado(S, .6) ? 'Ninguém anotou a placa.' : (AE.prender(S, 1, 'fugir de um acidente'), ruim('Tinha câmera. Pegaram você.')); }],
  ['Culpar o outro motorista aos gritos', S => dado(S, .4) ? 'Ele ficou com medo e pagou.' : (m(S, { din: -5000 }), 'Ele era advogado.')]] }) });
ev({ id: 'viagem_amigos', a: [16, 60], c: S => S.din > 2000, f: S => ({ t: 'Seus amigos estão organizando uma viagem para a praia.', o: [
  ['Ir', S => { m(S, { din: -1800, fel: 10 }); AE.vivos(S, ['amigo']).forEach(a => a.afeto += 4); if (chance(.004)) { AE.morrer(S, pick(['afogado', 'tubarao', 'coco'])); return ruim('A praia guardava uma surpresa terrível.'); } return 'Sol, mar e histórias para contar.'; }],
  ['Não ir, economizar', S => { m(S, { fel: -3 }); return 'Ficou vendo as fotos.'; }]] }) });
ev({ id: 'cachorro_vizinho', a: [5, 80], f: S => ({ t: 'O cachorro do vizinho fez cocô no seu portão de novo.', o: [
  ['Devolver o presente no portão dele', S => { m(S, { fel: 5, karma: -2 }); return 'Justiça poética.'; }],
  ['Conversar com o vizinho', S => 'Ele pediu desculpas. E não mudou nada.'],
  ['Adotar o cachorro', S => { AE.adotarPet(S, 'cachorro'); return 'O vizinho nem percebeu.'; }]] }) });
ev({ id: 'bolsa_valores', a: [20, 90], c: S => S.din > 10000, w: .7, f: S => ({ t: 'Todo mundo está falando de uma ação que está subindo muito: Cifrão Tech.', o: [
  ['Investir metade do que tenho', S => { const v = Math.round(S.din / 2); m(S, { din: -v }); S.invest = (S.invest || 0) + v; return `Investiu ${reais(v)}. Agora é esperar.`; }],
  ['Investir só um pouco', S => { const v = Math.min(5000, S.din); m(S, { din: -v }); S.invest = (S.invest || 0) + v; return 'Cautela.'; }],
  ['Ficar de fora', S => 'Prefere a poupança.']] }) });
ev({ id: 'tatuagem', a: [16, 70], f: S => ({ t: 'Você quer fazer uma tatuagem.', o: [
  ['O nome de quem você ama', S => { const p = AE.parceiro(S); if (p) { p.afeto += 10; return `Tatuou "${p.nome}". Tomara que dure.`; } return 'Tatuou o nome da sua mãe. Ela amou.'; }],
  ['Um desenho bonito', S => { m(S, { apa: 2, fel: 4 }); return 'Ficou lindo.'; }],
  ['Uma frase em língua estrangeira', S => { m(S, { fel: 3 }); return 'Você acha que significa "coragem". Significa "sopa".'; }],
  ['Desistir', S => 'A agulha te assustou.']] }) });
ev({ id: 'doacao_sangue', a: [18, 69], f: S => ({ t: 'O hemocentro está precisando de doadores.', o: [
  ['Doar', S => { m(S, { karma: 6, fel: 4, sau: -1 }); return 'Ganhou um suco, um biscoito e a sensação de herói.'; }],
  ['Tenho medo de agulha', S => 'Respeito.']] }) });
ev({ id: 'piada_chefe', a: [18, 70], c: S => S.trab && S.trab.id !== 'realeza', f: S => ({ t: 'Na reunião, seu chefe contou uma piada sem graça e olhou para você.', o: [
  ['Rir alto', S => { S.trab.desemp += 4; return 'O chefe ficou feliz. Seus colegas, constrangidos.'; }],
  ['Fazer cara de paisagem', S => 'Silêncio total.'],
  ['Contar uma piada melhor', S => dado(S, .5) ? (S.trab.desemp += 6, 'Todos riram. Até o chefe.') : (S.trab.desemp -= 6, 'Ninguém riu. Pior: o chefe não riu.')]] }) });
ev({ id: 'sorvete', a: [3, 99], f: S => ({ t: 'Sorveteria nova na esquina com 40 sabores.', o: [
  ['Pistache', S => { m(S, { fel: 3 }); return 'Clássico e elegante.'; }],
  ['Chiclete azul', S => { m(S, { fel: 4 }); return 'Sua língua ficou azul por horas.'; }],
  ['Todos de uma vez', S => { m(S, { fel: 6, sau: -2 }); return 'Dor de cabeça gelada. Valeu a pena.'; }]] }) });
ev({ id: 'chuva_dinheiro', a: [8, 99], w: .2, f: S => ({ t: 'Um caminhão-forte capotou e tem dinheiro voando pela rua!', o: [
  ['Pegar o que der', S => { const v = ri(200, 8000); m(S, { din: v, karma: -4 }); return dado(S, .8) ? `Pegou ${reais(v)}.` : (AE.prender(S, 1, 'pegar dinheiro do carro-forte'), ruim('As câmeras pegaram você.')); }],
  ['Ajudar a recolher para o motorista', S => { m(S, { karma: 8 }); if (dado(S, .3)) { m(S, { din: 2000 }); return bom('A empresa te deu R$ 2.000 de recompensa.'); } return 'O motorista te agradeceu muito.'; }],
  ['Filmar', S => { m(S, { seg: ri(100, 50000) }); return 'O vídeo foi parar no jornal.'; }]] }) });
ev({ id: 'aula_direcao', a: [18, 25], u: 1, c: S => !S.lic.carro, f: S => ({ t: 'Seus pais acham que está na hora de tirar a carteira de motorista.', o: [
  ['Fazer autoescola', S => { m(S, { din: -2800 }); if (dado(S, .65 + S.st.int / 400)) { S.lic.carro = true; return bom('Passou de primeira na prova!'); } return 'Bateu no cone da baliza. Vai ter que fazer de novo.'; }],
  ['Deixar para depois', S => 'Ônibus também leva.']] }) });
ev({ id: 'faculdade_festa', a: [18, 30], c: S => S.edu.estudando, f: S => ({ t: 'Calourada! A festa vai até amanhecer, e amanhã tem prova.', o: [
  ['Ir para a festa', S => { m(S, { fel: 8 }); S.edu.estudando.nota -= 6; AE.novoAmigo(S); return 'Fez amigos para a vida toda. A prova foi um desastre.'; }],
  ['Estudar', S => { S.edu.estudando.nota += 6; return 'Tirou nota alta. Perdeu a melhor festa do ano, dizem.'; }],
  ['Ir e voltar cedo', S => { m(S, { fel: 4 }); return dado(S, .6) ? 'Equilíbrio perfeito.' : 'Ninguém volta cedo de calourada.'; }]] }) });
ev({ id: 'tcc', a: [20, 35], c: S => S.edu.estudando && S.edu.estudando.ano >= S.edu.estudando.total - 1, f: S => ({ t: 'Último ano. Seu trabalho de conclusão de curso está atrasado.', o: [
  ['Escrever tudo em uma semana', S => { m(S, { sau: -4 }); S.edu.estudando.nota += dado(S, .5) ? 10 : -6; return 'Café, desespero e entrega às 23h59.'; }],
  ['Pedir prorrogação', S => { S.edu.estudando.total++; return 'Ganhou mais um semestre. Mais um ano de mensalidade.'; }],
  ['Pagar alguém para escrever', S => { m(S, { din: -3000, karma: -6 }); if (dado(S, .6)) { S.edu.estudando.nota += 15; return 'Ficou ótimo. Ninguém percebeu.'; } S.edu.estudando = null; return ruim('A banca percebeu. Reprovad' + oa(S) + '.'); }]] }) });


/* ======================= POLÍCIA MILITAR E BOPE ======================= */
ev({ id: 'pm_patrulha', a: [18, 70], w: 1.5, c: S => temTrab(S, ['pm', 'pf']), f: S => { const sit = pick([
  ['Uma senhora diz que roubaram a bolsa dela e aponta para um rapaz correndo.', 'pega'], ['Briga de vizinhos por causa de um papagaio que xinga todo mundo.', 'briga'], ['Um carro suspeito está parado há horas em frente a um banco.', 'suspeito']]);
  return { t: sit[0], o: sit[1] === 'pega' ? [
    ['Correr atrás', S => AE.mini({ tipo: 'obstaculos', skin: 'fuga', titulo: 'Perseguição a pé', dif: .45, icone: 'escudo', auto: S.st.sau / 130 }, (S, r) => { if (r.passou) { S.trab.desemp += 10; m(S, { karma: 3 }); return bom('Você alcançou o ladrão e devolveu a bolsa.'); } return 'Ele sumiu nas vielas.'; })],
    ['Chamar reforço pelo rádio', S => { S.trab.desemp += 3; return 'A viatura da esquina pegou o rapaz.'; }]] : sit[1] === 'briga' ? [
    ['Mediar com calma', S => { S.trab.desemp += 5; m(S, { lideranca: 2 }); return 'Os vizinhos fizeram as pazes. O papagaio continua xingando.'; }],
    ['Levar os dois para a delegacia', S => { S.trab.desemp += 1; return 'Muita papelada por causa de um papagaio.'; }],
    ['Prender o papagaio', S => { m(S, { fel: 4 }); return 'O papagaio foi solto em uma hora. Saiu xingando você.'; }]] : [
    ['Abordar o carro', S => dado(S, .55) ? (S.trab.desemp += 12, S.flags.heroi = true, bom('Eram assaltantes planejando um roubo. Você impediu!')) : (S.trab.desemp += 2, 'Era um motorista de aplicativo esperando passageiro. Que vergonha.')],
    ['Observar de longe', S => 'O carro foi embora. Nunca saberemos.']] };
} });
ev({ id: 'carta_bope', a: [19, 35], w: 4, c: S => S.pais === 'br' && temTrab(S, ['pm']) && S.trab.nivel >= 1 && S.trab.nivel <= 4 && S.trab.desemp > 60 && S.st.sau > 55 && (S.cont.cartasBope || 0) < 2, f: S => { AE.conta1(S, 'cartasBope'); return { t: 'Chegou uma carta lacrada com uma caveira no selo: convite para o Curso de Operações Especiais do BOPE, no Rio de Janeiro. Só um em cada dez alunos termina.' + (S.cidade !== 'rj' ? ' Se passar, você se muda para o Rio.' : ''), o: [
  ['Aceitar o desafio', S => ({ texto: 'Fase 1: a pista de obstáculos, de madrugada, debaixo de chuva.', ...AE.mini({ tipo: 'obstaculos', skin: 'pista', titulo: 'Curso do BOPE: fase 1', dif: .8, icone: 'escudo', auto: S.st.sau / 160, meta: .55 }, (S, r) => {
    if (!r.passou) { m(S, { fel: -10 }); return ruim('Você não terminou a pista. Voltou para a PM.'); }
    return AE.P('Fase 2: três dias sem dormir, molhad' + oa(S) + ' e com fome. O instrutor grita: "Pede pra sair!"', [
      ['Continuar, nem que seja rastejando', S => { m(S, { sau: -10 }); if (!dado(S, .35 + S.st.sau / 200 + S.st.fel / 400)) { return ruim('Seu corpo desligou. Você foi levad' + oa(S) + ' para a enfermaria e desligad' + oa(S) + ' do curso.'); }
        return { texto: 'Você aguentou. Fase final: tiro em situação de sequestro.', ...AE.mini({ tipo: 'tiro', titulo: 'Curso do BOPE: fase final', dif: .85, icone: 'escudo', auto: .4, meta: .6 }, (S, r2) => {
          if (!r2.passou) return ruim('Acertou um refém no treinamento. Reprovad' + oa(S) + ' na última fase.');
          AE.contratar(S, 'bope'); if (S.cidade !== 'rj') { S.cidade = 'rj'; S.moradia = 'aluguel'; AE.log(S, 'Se mudou para o Rio de Janeiro, onde fica o BOPE.', 'marco'); } S.flags.caveira = true; m(S, { fel: 20, fama: 2 }); AE.som.final(); return bom('Você é operador do BOPE! Ganhou a faca na caveira e o respeito de todos.');
        }) }; }],
      ['Pedir para sair', S => { m(S, { fel: -8 }); return 'Você tocou o sino e voltou para a PM. Ninguém julga. Quase ninguém.'; }]
    ]);
  }) })],
  ['Recusar o convite', S => 'Você guardou a carta numa gaveta.']] }; } });
ev({ id: 'bope_operacao', a: [19, 70], w: 2, c: S => temTrab(S, ['bope']), f: S => { const f = pick(D.faccoes); return { t: `Operação na área da ${f.nome}. O comandante quer um plano.`, o: [
  ['Entrar pela frente', S => AE.mini({ tipo: 'tiro', titulo: 'Operação do BOPE', dif: .6 + S.trab.nivel * .04, icone: 'escudo', auto: .55 }, (S, r) => { if (r.passou) { S.trab.desemp += 14; m(S, { fama: 1 }); S.flags.heroi = true; return bom(`A operação foi um sucesso. A ${f.nome} perdeu o controle da área.`); } if (chance(.04)) { AE.morrer(S, 'trabalho'); return ruim('Você não voltou da operação.'); } m(S, { sau: -18 }); return ruim('A operação deu errado e você se feriu.'); })],
  ['Cercar a área e esperar', S => { S.trab.desemp += dado(S, .5) ? 8 : -2; return 'Depois de doze horas, eles se renderam.'; }],
  ['Negociar a rendição', S => dado(S, .35 + S.hab.lideranca / 200) ? (S.trab.desemp += 10, bom('Ninguém se feriu. Rendição completa.')) : 'A negociação falhou. Eles fugiram pelos fundos.']] }; } });
ev({ id: 'bope_refens', a: [19, 70], w: 1.5, c: S => temTrab(S, ['bope']), f: S => ({ t: 'Um assaltante fez reféns dentro de um ônibus. Você é o negociador.', o: [
  ['Conversar com calma por horas', S => dado(S, .45 + S.hab.lideranca / 200) ? (S.trab.desemp += 15, m(S, { fama: 4, karma: 4 }), bom('Ele se entregou. Todos os reféns saíram bem.')) : ruim('Ele se irritou. A equipe teve que entrar.')],
  ['Autorizar o atirador de elite', S => AE.mini({ tipo: 'tiro', titulo: 'Tiro de precisão', dif: .9, icone: 'lupa', auto: .45 }, (S, r) => r.passou ? (S.trab.desemp += 12, bom('Tiro perfeito. Os reféns estão salvos.')) : ruim('O tiro falhou. Um refém se feriu.'))],
  ['Oferecer pizza em troca de reféns', S => dado(S, .5) ? (m(S, { fel: 5 }), 'Funcionou. Ele trocou dois reféns por uma calabresa.') : 'Ele quis de quatro queijos. Não tinha.']] }) });
ev({ id: 'faccao_batida', a: [16, 80], w: 1.2, c: S => temTrab(S, ['faccao']), f: S => ({ t: (S.pais === 'br' && S.cidade === 'rj' ? 'O BOPE está' : 'A tropa de elite da polícia está') + ' subindo para a área da sua facção!', o: [
  ['Fugir pelas vielas', S => AE.mini({ tipo: 'obstaculos', skin: 'fuga', titulo: 'Fuga da polícia', dif: .6, icone: 'sair', auto: S.st.sau / 140 }, (S, r) => r.passou ? bom('Você escapou por pouco.') : AE.julgamento(S, 'participar de facção criminosa', 6))],
  ['Se entregar', S => AE.julgamento(S, 'participar de facção criminosa', 4)],
  ['Se esconder na casa da avó', S => dado(S, .55) ? 'Sua avó te escondeu no armário e ofereceu bolo aos policiais.' : AE.julgamento(S, 'participar de facção criminosa', 6)]] }) });
ev({ id: 'faccao_rival', a: [16, 80], w: 1, c: S => temTrab(S, ['faccao']), f: S => { const r = pick(D.faccoes.filter(f => f.id !== S.trab.faccao)); return { t: `A ${r.nome} quer te comprar: oferece o dobro para você trocar de lado.`, o: [
  ['Trocar de facção', S => { if (dado(S, .5)) { S.trab.faccao = r.id; S.trab.desemp = 50; m(S, { din: 30000 }); return `Agora você é da ${r.nome}.`; } m(S, { sau: -25 }); return ruim('Sua facção descobriu antes da troca.'); }],
  ['Recusar e avisar o chefão', S => { S.trab.desemp += 12; return 'Lealdade recompensada.'; }]] }; } });
ev({ id: 'bully_vitima_vira', a: [8, 17], w: .8, c: S => (S.cont.bullying || 0) >= 2 && S.edu.escola, f: S => ({ t: 'Os alunos que você zoava se juntaram e foram reclamar com a diretora.', o: [
  ['Pedir desculpas de verdade', S => { m(S, { karma: 8 }); AE.novoAmigo(S); return 'Foi difícil, mas você mudou.'; }],
  ['Negar tudo', S => dado(S, .4) ? 'A diretora acreditou em você. Desta vez.' : AE.suspensao(S, 'as provas')],
  ['Ameaçar os dedos-duros', S => { m(S, { karma: -8 }); return dado(S, .5) ? 'Eles ficaram com medo e retiraram a reclamação.' : AE.suspensao(S, 'as provas'); }]] }) });
ev({ id: 'turma_bully', a: [8, 16], w: 1, c: S => S.edu.escola, f: S => ({ t: 'A turma popular está zoando um aluno novo e chama você para participar.', o: [
  ['Participar', S => { m(S, { karma: -5, fel: 3 }); AE.conta1(S, 'bullying'); return 'Você foi aceit' + oa(S) + ' pela turma popular. O aluno novo nunca esqueceu.'; }],
  ['Defender o aluno novo', S => { m(S, { karma: 6 }); const p = AE.novoAmigo(S, { idade: S.idade }); return bom(`A turma popular te odeia agora, mas ${p.nome} virou seu melhor amigo.`); }],
  ['Fingir que não viu', S => 'Você foi para o outro lado do pátio.']] }) });


/* ======================= FAVELA, ROÇA E CIDADE GRANDE ======================= */
const L = (S, id) => S.local === id;
ev({ id: 'fav_baile', br: 1, a: [14, 40], c: S => L(S, 'favela') && !S.prisao, f: S => ({ t: 'Sexta-feira tem baile na quadra da comunidade. O som já está tremendo as janelas.', o: [
  ['Ir para o baile', S => { m(S, { fel: 8 }); if (chance(.3)) { const p = AE.novoAmigo(S); return `Dançou até o sol nascer e fez amizade com ${p.nome}.`; } return 'Noite inesquecível.'; }],
  ['Subir no palco e cantar', S => dado(S, .2 + S.hab.musica / 150) ? (m(S, { fama: 3, musica: 4, seg: ri(500, 20000) }), bom('A quadra inteira cantou junto. Um produtor pegou seu contato.')) : (m(S, { musica: 2 }), 'Desafinou, mas a galera aplaudiu de coração.')],
  ['Ficar em casa', S => 'Dormiu com o grave batendo no peito.']] }) });
ev({ id: 'fav_varzea', br: 1, a: [8, 30], c: S => L(S, 'favela'), f: S => ({ t: 'Final do campeonato de várzea. Dizem que tem um olheiro de clube grande na arquibancada.', o: [
  ['Jogar com tudo', S => { m(S, { esporte: 5, sau: 2 }); if (dado(S, .1 + S.hab.esporte / 200)) { S.flags.olheiro = true; m(S, { fel: 15 }); if (S.idade >= 15 && S.idade <= 26 && !S.trab) { AE.contratar(S, 'esporte', { modalidade: 'Futebol', time: pick(D.timesFicticios) }); return bom('O olheiro te levou direto para a base de um clube!'); } return bom('O olheiro anotou seu nome. Vai voltar quando você crescer.'); } return 'Jogou bem. O olheiro foi embora no intervalo.'; }],
  ['Ficar no gol', S => { m(S, { esporte: 3 }); return dado(S, .4) ? bom('Pegou um pênalti na final! Campeão!') : 'Levou um frango. A comunidade não esquece.'; }],
  ['Só torcer', S => { m(S, { fel: 3 }); return 'Gritou até ficar rouco.'; }]] }) });
ev({ id: 'fav_operacao', a: [5, 90], w: .8, c: S => L(S, 'favela') && !temTrab(S, ['faccao']), f: S => ({ t: 'Começou uma operação policial no morro. Muito barulho e correria na rua.', o: [
  ['Ficar dentro de casa, deitad' + oa(S) + ' no chão', S => { m(S, { fel: -6 }); return 'Passou. O susto ficou.'; }],
  ['Ajudar os vizinhos idosos a se proteger', S => { m(S, { karma: 6, fel: -3 }); if (chance(.03)) { m(S, { sau: -20 }); return ruim('Uma bala perdida acertou seu braço.'); } return 'Você guiou três vizinhos para um lugar seguro.'; }],
  ['Filmar pela janela', S => { m(S, { seg: ri(100, 30000) }); return 'O vídeo rodou o país e mostrou o que acontece na comunidade.'; }]] }) });
ev({ id: 'fav_recrutamento', a: [13, 25], w: 1, c: S => L(S, 'favela') && !S.trab && S.karma < 70, f: S => { const f = pick(D.faccoes); return { t: `Um cara da ${f.nome} te chamou na esquina: "Tá precisando de dinheiro? A gente tem trabalho."`, o: [
  ['Aceitar e entrar para a facção', S => { if (S.idade < 16) { m(S, { karma: -4 }); return 'Disseram para você voltar quando tiver 16. Você ficou pensando.'; } AE.contratar(S, 'faccao', { faccao: f.id }); m(S, { karma: -8 }); return `Agora você é da ${f.nome}.`; }],
  ['Recusar com educação', S => { m(S, { karma: 3 }); return 'Ele deu de ombros. "A porta tá aberta."'; }],
  ['Contar para sua mãe', S => { const p = alguem(S, ['mae']); if (p) p.afeto += 10; return 'Sua mãe te abraçou forte e te matriculou num curso.'; }]] }; } });
ev({ id: 'fav_laje', br: 1, a: [18, 90], c: S => L(S, 'favela') && S.din > 5000, f: S => ({ t: 'Dá para construir mais um andar em cima da sua casa.', o: [
  ['Construir e alugar', S => { m(S, { din: -12000 }); S.rendaLaje = (S.rendaLaje || 0) + 6000; return 'Agora você tem um inquilino e uma renda extra todo ano.'; }],
  ['Fazer um terraço com churrasqueira', S => { m(S, { din: -5000, fel: 8 }); AE.vivos(S, ['amigo']).forEach(a => a.afeto += 5); return 'A laje virou o ponto de encontro dos amigos.'; }],
  ['Deixar como está', S => 'Fica para depois.']] }) });
ev({ id: 'roca_cobra', a: [4, 90], c: S => L(S, 'roca'), f: S => ({ t: 'Tem uma cobra enrolada na porta do galinheiro.', o: [
  ['Tirar com um pedaço de pau', S => dado(S, .75) ? (m(S, { fel: 3 }), 'A cobra foi embora para o mato.') : (chance(.08) ? (AE.morrer(S, 'cobra'), ruim('Era venenosa.')) : (m(S, { sau: -15 }), ruim('Levou uma picada. Hospital da cidade, de carroça.')))],
  ['Chamar o vizinho que entende de bicho', S => 'Ele pegou a cobra com a mão e soltou longe.'],
  ['Deixar as galinhas se virarem', S => { m(S, { din: -200 }); return 'Sumiram três ovos e uma galinha.'; }]] }) });
ev({ id: 'roca_colheita', a: [10, 90], c: S => L(S, 'roca'), f: S => ({ t: 'Época de colheita. O vizinho paga bem por ajuda no milharal.', o: [
  ['Trabalhar a semana toda', S => { m(S, { din: ri(800, 3000), sau: 2, fel: -2 }); return 'Mãos calejadas e bolso cheio.'; }],
  ['Plantar a sua própria roça', S => { m(S, { din: -500 }); if (dado(S, .6)) { m(S, { din: ri(1500, 8000) }); return bom('Sua colheita deu muito bem!'); } return ruim('Faltou chuva. A plantação secou.'); }],
  ['Descansar na rede', S => { m(S, { fel: 5 }); return 'Cochilou ouvindo os passarinhos.'; }]] }) });
ev({ id: 'roca_junina', br: 1, a: [3, 99], c: S => L(S, 'roca'), f: S => ({ t: 'Festa junina na igrejinha do povoado! Vai ter quadrilha, pescaria e casamento caipira.', o: [
  ['Dançar a quadrilha', S => { m(S, { fel: 7 }); if (S.idade >= 14 && !AE.parceiro(S) && chance(.25)) { const c = AE.candidatos(S, 1)[0]; AE.comecarNamoro(S, c); return bom(`Seu par da quadrilha, ${c.nome}, virou seu namoro.`); } return 'Anavantu, anarriê. Que festa!'; }],
  ['Fazer o casamento caipira', S => { m(S, { atuacao: 4, fel: 6 }); return 'Você foi o noivo fujão. Todo mundo riu.'.replace('o noivo fujão', AE.pv(S, 'o noivo fujão', 'a noiva fujona')); }],
  ['Comer até não aguentar', S => { m(S, { fel: 6, sau: -1 }); return 'Pamonha, canjica, quentão sem álcool e paçoca.'; }]] }) });
ev({ id: 'roca_seca', a: [18, 99], w: .6, c: S => L(S, 'roca') && S.din > 0, f: S => ({ t: 'A seca chegou forte este ano. O poço está quase vazio.', o: [
  ['Cavar um poço mais fundo', S => { m(S, { din: -4000 }); return dado(S, .7) ? bom('Achou água boa!') : 'Achou pedra. Muita pedra.'; }],
  ['Ir trabalhar na cidade por uns meses', S => { m(S, { din: ri(3000, 9000), fel: -5 }); return 'Voltou com saudade do cheiro de terra molhada.'; }],
  ['Rezar e esperar a chuva', S => dado(S, .4) ? 'Choveu na semana seguinte.' : (m(S, { din: -2000 }), ruim('Perdeu parte da criação.'))]] }) });
ev({ id: 'roca_cavalo', a: [6, 80], c: S => L(S, 'roca') && !S.pets.some(p => p.vivo && p.tipo === 'cavalo'), f: S => ({ t: 'Um fazendeiro está vendendo um cavalo bonito por um preço baixo.', o: [
  ['Comprar por R$ 3.000', S => { if (S.din < 3000) return 'Você não tem dinheiro.'; m(S, { din: -3000 }); const p = AE.adotarPet(S, 'cavalo'); return bom(`${p.nome} agora é seu cavalo.`); }],
  ['Só andar um pouco nele', S => dado(S, .8) ? (m(S, { fel: 5 }), 'Galopou pelo pasto. Liberdade.') : (m(S, { sau: -10 }), ruim('O cavalo te derrubou na lama.'))],
  ['Não, obrigad' + oa(S), S => 'Ele vai achar outro dono.']] }) });
ev({ id: 'cid_transito', a: [18, 80], c: S => L(S, 'cidade') && S.trab, f: S => ({ t: 'Engarrafamento gigante. Você vai chegar atrasad' + oa(S) + ' no trabalho.', o: [
  ['Avisar o chefe e esperar', S => 'O chefe entendeu. Ele também estava preso no trânsito.'],
  ['Ir pelo acostamento', S => { m(S, { karma: -2 }); return dado(S, .6) ? 'Chegou na hora.' : (m(S, { din: -880 }), ruim('Multa de R$ 880.')); }],
  ['Largar o carro e ir de metrô', S => { m(S, { fel: -2 }); return 'Metrô lotado, mas chegou.'; }]] }) });
ev({ id: 'cid_metro', a: [10, 90], c: S => L(S, 'cidade'), f: S => ({ t: 'No metrô lotado, alguém pisa no seu pé e não pede desculpas.', o: [
  ['Reclamar em voz alta', S => dado(S, .5) ? 'A pessoa pediu desculpas, envergonhada.' : 'A pessoa fingiu que não ouviu.'],
  ['Pisar de volta', S => { m(S, { karma: -2, fel: 2 }); return 'Justiça subterrânea.'; }],
  ['Respirar fundo', S => { m(S, { fel: 1 }); return 'Faltam seis estações.'; }]] }) });
ev({ id: 'cid_oportunidade', a: [20, 60], w: .7, c: S => L(S, 'cidade'), f: S => ({ t: 'Num evento de negócios, um empresário famoso parou para conversar com você.', o: [
  ['Apresentar uma ideia de negócio', S => dado(S, .15 + S.hab.negocios / 200) ? (m(S, { din: 200000, negocios: 5 }), bom('Ele investiu R$ 200 mil na sua ideia!')) : 'Ele disse "interessante" e foi embora.'],
  ['Pedir um emprego', S => dado(S, .25 + S.st.int / 300) ? (AE.contratar(S, 'corporativo'), bom('Ele te contratou na hora!')) : 'Ele te deu um cartão. O telefone não existe.'],
  ['Tirar uma selfie', S => { m(S, { seg: ri(50, 3000) }); return 'A foto bombou no Fotogram.'; }]] }) });


/* ======================= PAÍSES ======================= */
const PA = (S, ...ids) => ids.includes(S.pais);
const longeDeCasa = S => S.pais !== (S.paisNatal || 'br');
ev({ id: 'imigrante_saudade', a: [5, 110], w: 1.5, c: longeDeCasa, f: S => { const casa = D.paisPorId(S.paisNatal || 'br'); return { t: `Bateu uma saudade enorme ${casa.de}. A comida, as pessoas, o jeito de falar.`, o: [
  ['Ligar para a família', S => { AE.vivos(S, ['mae', 'pai', 'irmao']).forEach(p => p.afeto += 5); m(S, { fel: 4 }); return 'Uma hora de vídeo. Todo mundo chorou um pouquinho.'; }],
  ['Procurar a comunidade de imigrantes', S => { const p = AE.novoAmigo(S, { pais: S.paisNatal || 'br' }); m(S, { fel: 6 }); return `Achou um grupo de conterrâneos. ${p.nome} virou seu amigo.`; }],
  ['Visitar o país natal', S => S.din < 8000 ? 'A passagem está cara demais agora.' : AE.transporte(S, casa.nome, 'internacional', S => { m(S, { din: -8000, fel: 12 }); return 'Comeu tudo o que tinha saudade. Voltou com a mala cheia.'; })],
  ['Voltar a morar lá de vez', S => AE.transporte(S, casa.nome, 'internacional', S => { m(S, { din: -Math.round(12000 * casa.custo) }); AE.mudarDePais(S, casa.id); return bom('Voltou para casa.'); })]] }; } });
ev({ id: 'imigrante_idioma', a: [6, 110], w: 1.2, c: S => !AE.falaIdioma(S, D.paisPorId(S.pais).lingua), f: S => { const L = D.idiomas[D.paisPorId(S.pais).lingua]; return { t: `Você tentou pedir comida em ${L.toLowerCase()} e o atendente não entendeu nada.`, o: [
  ['Apontar para o cardápio', S => 'Veio um prato misterioso. Estava bom, por sorte.'],
  ['Tentar de novo devagar', S => { const ok = AE.aprenderIdioma(S, D.paisPorId(S.pais).lingua, 12); return ok ? bom(`Agora você fala ${L.toLowerCase()}!`) : 'Ele entendeu na terceira tentativa. Você aprendeu uma palavra nova.'; }],
  ['Usar o tradutor do celular', S => { m(S, { fel: 1 }); return 'O tradutor pediu "um cavalo frito". Riram juntos.'; }]] }; } });
ev({ id: 'imigracao_batida', a: [16, 110], w: 1.5, c: S => S.ilegal && longeDeCasa(S), f: S => ({ t: 'A imigração está fazendo uma fiscalização no seu bairro.', o: [
  ['Se esconder', S => dado(S, .6) ? 'Passaram direto pela sua porta.' : (AE.mudarDePais(S, S.paisNatal || 'br'), S.ilegal = false, ruim('Você foi deportad' + oa(S) + ' de volta para o seu país.'))],
  ['Pedir regularização com advogado', S => { m(S, { din: -12000 }); if (dado(S, .5)) { S.ilegal = false; return bom('Documentos em ordem! Agora você mora legalmente.'); } return ruim('O pedido foi negado.'); }],
  ['Fugir para outra cidade', S => { const P = D.paisPorId(S.pais); S.cidade = P.cidades ? pick(P.cidades) : pick(D.cidades).id; return 'Recomeçou em outra cidade.'; }]] }) });
ev({ id: 'jp_terremoto', pais: ['jp'], a: [4, 110], f: S => ({ t: 'O celular apitou: alerta de terremoto! A casa começou a tremer.', o: [
  ['Se proteger embaixo da mesa', S => { m(S, { fel: -3 }); return 'Tremeu por 40 segundos. Ninguém se machucou. Os japoneses nem se assustaram.'; }],
  ['Correr para a rua', S => dado(S, .7) ? 'Chegou na rua quando já tinha parado.' : (m(S, { sau: -12 }), ruim('Caiu uma telha no seu ombro.'))],
  ['Filmar', S => { m(S, { seg: ri(100, 10000) }); return 'O vídeo fez sucesso com gente que nunca sentiu um terremoto.'; }]] }) });
ev({ id: 'jp_sakura', pais: ['jp', 'kr'], a: [4, 110], f: S => ({ t: 'As cerejeiras floresceram. O parque está todo cor-de-rosa.', o: [
  ['Fazer piquenique embaixo das árvores', S => { m(S, { fel: 8 }); AE.novoAmigo(S); return 'Fez amizade com a família da toalha ao lado.'; }],
  ['Pintar a paisagem', S => { m(S, { arte: 5, fel: 4 }); return 'Ficou digno de museu. Ou de geladeira.'; }],
  ['Ficar em casa por causa da alergia', S => 'Espirrou de longe.']] }) });
ev({ id: 'kr_kpop', pais: ['kr'], a: [12, 25], c: S => S.st.apa > 50 || S.hab.musica > 30, f: S => ({ t: 'Uma agência de K-pop está fazendo testes para um grupo novo.', o: [
  ['Fazer o teste', S => { if (dado(S, .15 + S.hab.musica / 200 + S.st.apa / 400)) { AE.contratar(S, 'musica', { nivel: 1 }); m(S, { fama: 8 }); return bom('Aprovad' + oa(S) + '! Anos de treino pela frente, mas você está dentro.'); } return 'Não passou. O coreógrafo disse que faltou "brilho".'; }],
  ['Só assistir', S => 'Ficou na plateia gritando junto.']] }) });
ev({ id: 'us_saude', pais: ['us'], a: [18, 110], f: S => ({ t: 'Você torceu o pé e foi ao pronto-socorro. A conta chegou: R$ 18.000.', o: [
  ['Pagar', S => { m(S, { din: -18000, fel: -6 }); return 'Pagou chorando. O pé está ótimo.'; }],
  ['Negociar com o hospital', S => { m(S, { din: -9000 }); return 'Conseguiu metade do valor depois de 14 ligações.'; }],
  ['Contratar um plano de saúde caro', S => { m(S, { din: -12000, sau: 3 }); return 'Agora você tem plano. E menos dinheiro.'; }]] }) });
ev({ id: 'us_sonho', pais: ['us'], a: [18, 60], f: S => ({ t: 'Um investidor do Vale do Silício gostou da sua ideia num evento.', o: [
  ['Apresentar o projeto', S => dado(S, .1 + S.hab.negocios / 250 + S.hab.codigo / 300) ? (AE.contratar(S, 'startup', { nivel: 1 }), m(S, { din: 300000 }), bom('Ele investiu! Sua startup está no ar.')) : 'Ele disse "manda um e-mail" e sumiu.'],
  ['Pedir emprego na empresa dele', S => dado(S, .3) && S.edu.nivel >= 2 ? (AE.contratar(S, 'ti'), bom('Contratad' + oa(S) + '!')) : 'Não rolou.']] }) });
ev({ id: 'de_pontual', pais: ['de', 'nl'], a: [18, 80], c: S => S.trab, f: S => ({ t: 'Você chegou 3 minutos atrasado e o chefe olhou para o relógio em silêncio.', o: [
  ['Pedir desculpas formalmente', S => { S.trab.desemp += 2; return 'Ele aceitou. Amanhã você chega 10 minutos antes.'; }],
  ['Dizer que no seu país isso é pontual', S => { S.trab.desemp -= 4; return 'Ninguém riu.'; }]] }) });
ev({ id: 'eu_festa_cerveja', pais: ['de'], a: [18, 90], f: S => ({ t: 'Começou a festa da cerveja em Munique. Barracas, música e salsicha.', o: [
  ['Ir com os colegas', S => { m(S, { fel: 7 }); AE.novoAmigo(S); return 'Cantou músicas que não sabia a letra. Ninguém sabia.'; }],
  ['Só comer as salsichas', S => { m(S, { fel: 4, sau: -1 }); return 'Comeu sete. Recorde pessoal.'; }],
  ['Ficar longe da multidão', S => 'Paz e sossego.']] }) });
ev({ id: 'fr_paris', pais: ['fr'], a: [12, 90], f: S => ({ t: 'Um garçom parisiense te atendeu com cara de tédio absoluto.', o: [
  ['Pedir em francês perfeito', S => AE.falaIdioma(S, 'fr') ? (m(S, { fel: 4 }), 'Ele sorriu. Milagre.') : 'Ele respondeu em inglês, suspirando.'],
  ['Pedir um croissant e um café', S => { m(S, { fel: 4, culinaria: 1 }); return 'O melhor croissant da sua vida. O garçom continuou entediado.'; }]] }) });
ev({ id: 'it_nonna', pais: ['it'], a: [5, 90], f: S => ({ t: 'Uma senhora do prédio insiste em te ensinar a fazer massa fresca.', o: [
  ['Aprender', S => { m(S, { culinaria: 8, fel: 5 }); AE.novoAmigo(S, { idade: S.idade + 40 }); return 'Depois de três horas e muita farinha, ficou perfeita.'; }],
  ['Dizer que massa de pacote serve', S => { m(S, { karma: -2 }); return 'Ela fez o sinal da cruz e foi embora.'; }]] }) });
ev({ id: 'ar_mx_futebol', pais: ['ar', 'mx', 'co', 'cl'], a: [6, 90], f: S => ({ t: 'Hoje tem clássico do futebol local. A cidade inteira parou.', o: [
  ['Ir ao estádio', S => { m(S, { fel: 8 }); return dado(S, .5) ? 'Seu time ganhou! Festa na rua até de manhã.' : 'Seu time perdeu. Silêncio no ônibus.'; }],
  ['Assistir num bar', S => { m(S, { fel: 5 }); AE.novoAmigo(S); return 'Abraçou desconhecidos no gol.'; }],
  ['Torcer para o time rival por provocação', S => { m(S, { fel: 3, karma: -1 }); return 'Quase apanhou. Valeu a piada.'; }]] }) });
ev({ id: 'mx_muertos', pais: ['mx'], a: [4, 110], f: S => ({ t: 'É Dia dos Mortos. As ruas estão cheias de flores laranjas e caveirinhas de açúcar.', o: [
  ['Montar um altar para os seus antepassados', S => { m(S, { fel: 6, karma: 2 }); return 'Colocou fotos, velas e o doce favorito da sua avó.'; }],
  ['Pintar o rosto de caveira e desfilar', S => { m(S, { fel: 8, arte: 3 }); return 'Ganhou elogios pela maquiagem.'; }]] }) });
ev({ id: 'in_casamento', pais: ['in'], a: [10, 90], f: S => ({ t: 'Você foi convidad' + oa(S) + ' para um casamento que vai durar cinco dias.', o: [
  ['Ir aos cinco dias', S => { m(S, { fel: 10, sau: -2 }); AE.novoAmigo(S); return 'Dançou, comeu e conheceu umas 400 pessoas.'; }],
  ['Ir só no último', S => { m(S, { fel: 4 }); return 'Mesmo só no último dia, foi a maior festa da sua vida.'; }]] }) });
ev({ id: 'au_bicho', pais: ['au', 'nz'], a: [4, 110], f: S => ({ t: 'Tem uma aranha do tamanho da sua mão dentro do sapato.', o: [
  ['Chamar o vizinho australiano', S => 'Ele pegou a aranha com a mão e disse que era "das boazinhas".'],
  ['Jogar o sapato pela janela', S => { m(S, { din: -300 }); return 'Comprou sapato novo.'; }],
  ['Calçar mesmo assim', S => chance(.15) ? (m(S, { sau: -15 }), ruim('Ela não gostou. Hospital.')) : 'A aranha fugiu ofendida.']] }) });
ev({ id: 'ca_neve', pais: ['ca', 'ru'], a: [4, 110], f: S => ({ t: 'Nevou tanto que a porta de casa não abre. Fez 30 graus abaixo de zero.', o: [
  ['Cavar a saída com pá', S => { m(S, { sau: 3 }); return 'Uma hora de pá. Braço de atleta.'; }],
  ['Ficar em casa tomando chocolate quente', S => { m(S, { fel: 5 }); return 'Dia perfeito.'; }],
  ['Fazer um boneco de neve gigante', S => { m(S, { fel: 6, arte: 2 }); return 'Ficou com três metros. Os vizinhos tiraram foto.'; }]] }) });
ev({ id: 'ae_luxo', pais: ['ae'], a: [18, 90], c: S => S.din > 100000, f: S => ({ t: 'Um conhecido te chamou para um passeio de carro esportivo pelo deserto.', o: [
  ['Ir', S => { if (chance(.01)) { AE.morrer(S, 'carro'); return ruim('O carro capotou numa duna.'); } m(S, { fel: 8 }); return 'Subiu dunas a 120 por hora. Areia até na alma.'; }],
  ['Preferir o shopping com pista de esqui', S => { m(S, { fel: 5 }); return 'Esquiou dentro de um shopping no meio do deserto.'; }]] }) });
ev({ id: 'eg_piramide', pais: ['eg'], a: [6, 100], f: S => ({ t: 'Um guia oferece entrar numa parte fechada da pirâmide, sem autorização.', o: [
  ['Entrar escondid' + oa(S), S => dado(S, .6) ? (m(S, { fel: 8 }), 'Viu hieróglifos que quase ninguém viu.') : (m(S, { din: -2000 }), ruim('Pegaram vocês. Multa salgada.'))],
  ['Fazer o passeio normal', S => { m(S, { fel: 5, int: 1 }); return 'Foto clássica segurando a pirâmide com a mão.'; }]] }) });
ev({ id: 'pt_fado', pais: ['pt', 'ao'], a: [12, 110], f: S => ({ t: 'Numa noite, uma casa de música te convida para cantar no palco aberto.', o: [
  ['Cantar', S => dado(S, .2 + S.hab.musica / 150) ? (m(S, { fama: 2, musica: 3, fel: 8 }), bom('A casa inteira se emocionou.')) : 'Saiu meio desafinado, mas aplaudiram com carinho.'],
  ['Só ouvir', S => { m(S, { fel: 4 }); return 'Uma noite bonita.'; }]] }) });
ev({ id: 'cn_negocio', pais: ['cn', 'in'], a: [18, 70], f: S => ({ t: 'Uma fábrica local propõe produzir um produto inventado por você.', o: [
  ['Investir R$ 20 mil', S => { if (S.din < 20000) return 'Você não tem esse dinheiro.'; m(S, { din: -20000 }); if (dado(S, .3 + S.hab.negocios / 250)) { m(S, { din: ri(60000, 400000) }); return bom('O produto vendeu como água!'); } return ruim('Ninguém quis comprar.'); }],
  ['Não arriscar', S => 'Fica para outra vida.']] }) });

/* ---------------- sorteio de eventos ---------------- */
AE.sortearEventos = function (S, n, ja = []) {
  const usados = new Set(ja.map(e => e.id));
  const ok = E.filter(e => {
    if (usados.has(e.id)) return false;
    if (e.br && S.pais !== 'br') return false;
    if (e.pais && !e.pais.includes(S.pais)) return false;
    if (S.idade < e.a[0] || S.idade > e.a[1]) return false;
    if (S.prisao && !e.id.startsWith('prisao') && !['idoso_tecnologia', 'fofoca'].includes(e.id)) return false;
    if (!S.prisao && e.id.startsWith('prisao')) return false;
    const visto = S.vistos[e.id];
    if (visto != null && (e.u || S.idade - visto < (e.cd || 7))) return false;
    try { return !e.c || e.c(S); } catch (x) { return false; }
  });
  const res = [];
  for (let i = 0; i < n && ok.length; i++) {
    const it = AE.u.pesado(ok.map(e => ({ e, peso: e.w || 1 }))).e;
    ok.splice(ok.indexOf(it), 1);
    res.push(it);
  }
  return res;
};
AE.montarEvento = function (S, e) {
  S.vistos[e.id] = S.idade;
  const r = e.f(S);
  return { id: e.id, texto: r.t, quem: r.q || null, ops: r.o.map(([t, fn]) => ({ t, fn })) };
};

/* ---------------- marcos (aparecem sempre na idade certa) ---------------- */
AE.marcos = function (S) {
  const l = [];
  const mk = (id, f) => ({ id, a: [0, 200], f, marco: true });
  if (S.flags.formouMedio === S.idade && !S.edu.estudando && !S.prisao) l.push(mk('depois_escola', S => ({ t: 'Você terminou a escola. E agora?', o: AE.opcoesDepoisDaEscola(S) })));
  if (S.idade === 16 && !S.edu.escola && S.edu.nivel < 2 && !S.prisao && !S.flags.largou) l.push(mk('sem_escola', S => ({ t: 'Você está fora da escola. Quer voltar a estudar?', o: [['Voltar para o supletivo', S => { S.edu.escola = { fase: 'medio', ano: 1 }; return 'Voltou para a sala de aula.'; }], ['Não, quero trabalhar', S => { S.flags.largou = true; return 'Vida adulta começou cedo.'; }]] })));
  if (S.idade === 15 && S.edu.escola && !S.flags.pensouLargar && chance(.25)) { S.flags.pensouLargar = true; l.push(mk('largar_escola', S => ({ t: 'Você está cansad' + oa(S) + ' da escola. Pensa em largar tudo.', o: [['Continuar estudando', S => { m(S, { int: 2 }); return 'Seus pais respiraram aliviados.'; }], ['Largar a escola', S => { S.edu.escola = null; S.flags.largou = true; m(S, { fel: 5 }); AE.vivos(S, ['mae', 'pai']).forEach(p => p.afeto -= 20); return ruim('Largou. Seus pais ficaram arrasados.'); }]] }))); }
  if (S.trab && S.idade >= 65 && !S.apos && S.trab.id !== 'realeza' && S.idade % 3 === 2 && !S.flags.perguntouApos) { l.push(mk('aposentar', S => ({ t: `Você já tem ${S.idade} anos. Quer se aposentar?`, o: [['Aposentar', S => { AE.aposentar(S); return bom('Aposentadoria! Agora é pijama e café da tarde.'); }], ['Continuar trabalhando', S => { S.flags.perguntouApos = S.idade > 75; return 'Ainda tem lenha para queimar.'; }]] }))); }
  if (S.idade === 18 && S.lic && !S.lic.carro && chance(.3)) {}
  return l;
};
AE.aposentar = function (S) {
  const sal = AE.salario(S) || S.cont.maxSalario || 15000;
  S.pensao = Math.round(Math.max(15000, sal * .45)); S.apos = true;
  AE.log(S, `Se aposentou como ${AE.cargo(S)}. Aposentadoria de ${reais(S.pensao)} por ano.`, 'marco');
  S.trab = null; S.mp = null;
};

/* opções do fim da escola: faculdade, técnico, trabalho, exército, ano sabático */
AE.opcoesDepoisDaEscola = function (S) {
  return [
    ['Fazer faculdade', S => ({ prox: AE.perguntaFaculdade(S) })],
    ['Fazer um curso técnico', S => ({ prox: AE.perguntaTecnico(S) })],
    ['Começar a trabalhar', S => { AE.ui && AE.ui.depois && AE.ui.depois('carreira'); return 'Hora de procurar emprego. Veja as vagas em Carreira.'; }],
    ['Entrar para as Forças Armadas', S => { if (S.st.sau < 50 || S.ficha) return 'Você não passou nos testes.'; AE.contratar(S, 'militar'); return bom('Alistad' + oa(S) + '! Corte de cabelo obrigatório.'); }],
    ['Tirar um ano sabático viajando', S => { m(S, { fel: 12, din: -Math.min(S.din, 8000) }); AE.conta1(S, 'viagens'); return 'Mochilão pela América do Sul. Voltou outra pessoa.'; }]
  ];
};
AE.perguntaFaculdade = function (S, mestrado) {
  const lista = D.cursos.slice().sort((a, b) => a.nome.localeCompare(b.nome));
  return {
    id: 'escolher_curso', texto: 'Qual curso você quer fazer? A nota de corte depende da sua inteligência e das suas notas.', lista: true,
    ops: lista.map(c => ({ t: c.nome, sub: `${c.anos} anos · ${reais(c.custo)} por ano`, fn: S => {
      const nota = (S.edu.nota || 50) * .5 + S.st.int * .5 + (S.flags.cursinho ? 8 : 0);
      const passa = nota + ri(-10, 10) >= c.int || chance(.08 + AE.sorte(S));
      if (!passa) { m(S, { fel: -8 }); return ruim(`Não passou no vestibular de ${c.nome}. Pode tentar de novo no ano que vem.`); }
      return { prox: AE.perguntaPagamento(S, c, 'facul'), texto: bom(`Passou no vestibular de ${c.nome}!`) };
    } }))
  };
};
AE.perguntaTecnico = function (S) {
  return { id: 'escolher_tecnico', texto: 'Qual curso técnico?', lista: true, ops: D.tecnicos.map(c => ({ t: c.nome, sub: `${c.anos} ${c.anos > 1 ? 'anos' : 'ano'} · ${reais(c.custo)} por ano`, fn: S => ({ prox: AE.perguntaPagamento(S, c, 'tec'), texto: `Matrícula aberta em ${c.nome}.` }) })) };
};
AE.perguntaPagamento = function (S, c, tipo) {
  const fam = D.familias.find(f => f.id === S.familia) || D.familias[1];
  const pais = AE.vivos(S, ['mae', 'pai']);
  const comecar = (pago, txt) => S => { S.edu.estudando = { tipo, curso: c.id, ano: 0, total: c.anos, nota: clamp((S.edu.nota || 50) * .6 + 20, 10, 100), pago }; AE.log(S, `Começou ${tipo === 'tec' ? 'o curso de' : 'a faculdade de'} ${c.nome}.`, 'marco'); return txt; };
  const ops = [];
  if (pais.length && fam.id !== 'pobre') ops.push({ t: 'Pedir para os pais pagarem', fn: S => { const ok = chance(pais[0].afeto / 100 + (fam.id === 'media' ? -.1 : .2)); if (ok) return comecar('pais', bom('Seus pais vão pagar. Que orgulho deles!'))(S); return { texto: 'Seus pais disseram que não dá.', prox: AE.perguntaPagamento(S, c, tipo) }; } });
  ops.push({ t: 'Tentar bolsa de estudos', fn: S => { const ok = chance(((S.edu.nota || 50) + S.st.int) / 260 + AE.sorte(S)); if (ok) return comecar('bolsa', bom('Bolsa integral! Não vai pagar nada.'))(S); return { texto: 'Não conseguiu a bolsa.', prox: AE.perguntaPagamento(S, c, tipo) }; } });
  ops.push({ t: 'Empréstimo estudantil', fn: comecar('emprestimo', 'Empréstimo aprovado. A conta vem depois.') });
  ops.push({ t: 'Pagar do próprio bolso', fn: S => S.din >= c.custo ? comecar('proprio', 'Você vai pagar com o seu dinheiro.')(S) : { texto: `Você precisa de pelo menos ${reais(c.custo)} por ano.`, prox: AE.perguntaPagamento(S, c, tipo) } });
  ops.push({ t: 'Desistir', fn: S => 'Desistiu do curso.' });
  return { id: 'pagar_curso', texto: `Como você vai pagar ${c.nome}? Custa ${reais(c.custo)} por ano, por ${c.anos} ${c.anos > 1 ? 'anos' : 'ano'}.`, ops };
};
AE.totalEventos = () => E.length;
})();
