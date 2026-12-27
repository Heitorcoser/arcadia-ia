/* Quase Infinito — descobertas feitas à mão (parte 2): bichos, gente, comida, coisas */
(function (R) { (R.QI_DADOS = R.QI_DADOS || []).push(`
@Bichos
Ovo|m|com|galinha+galinha,passaro+passaro,animal+calcario,vida+pedra|Veio primeiro. Ou não.
Animal|m|ani|vida+floresta,vida+campo,vida+savana,bacteria+tempo,vida+grama,vida+carne|Planta que resolveu andar.
Inseto|m|ani|animal+flor,vida+flor,animal+folha,ovo+folha,animal+terra-fertil|Seis patas e nenhuma vergonha.
Formiga|f|ani|inseto+terra,inseto+acucar,inseto+trabalho|Carrega cinquenta de si mesma.
Abelha|f|ani|inseto+flor,inseto+jardim,inseto+doce|Sem ela, adeus fruta.
Borboleta|f|ani|lagarta+tempo,lagarta+casulo,inseto+arco-iris,inseto+cor|Já foi lagarta e não gosta de lembrar.
Lagarta|f|ani|inseto+fome,inseto+grama,borboleta+ovo|Come folha e guarda segredo.
Casulo|m|obj|lagarta+seda,lagarta+folha,lagarta+casa|Quarto trancado. Reforma em andamento.
Mosca|f|ani|inseto+lixo,inseto+carne,inseto+comida|Tinha que ser justo na sopa.
Mosquito|m|ani|inseto+sangue,inseto+pantano,inseto+poca,inseto+noite|Só canta no ouvido.
Barata|f|ani|inseto+radiacao,inseto+cozinha,inseto+casa|Voa. Foge.
Vaga-lume|m|ani|inseto+luz,inseto+estrela,inseto+eletricidade|Poste de bolso.
Aranha|f|ani|inseto+teia,inseto+medo,inseto+corda,inseto+caverna|Não é inseto, e ela faz questão.
Teia|f|obj|aranha+parede,aranha+aranha,aranha+galho|Rede de pesca aérea.
Seda|f|mat|lagarta+arvore,aranha+tecido,casulo+agua|Baba de lagarta, caríssima.
Escorpião|m|ani|aranha+deserto,inseto+deserto,inseto+veneno|Olha dentro do sapato.
Minhoca|f|ani|animal+terra,cobra+terra,animal+barro|A melhor amiga da horta.
Caracol|m|ani|animal+concha,minhoca+casa,minhoca+concha|Mora sozinho e leva a casa.
Peixe|m|ani|vida+lago,vida+rio,animal+agua,animal+mar,ovo+agua,ovo+mar,animal+rio,animal+lago|Sete segundos de memória é mentira.
Tubarão|m|ani|peixe+sangue,peixe+fome,peixe+peixe,peixe+dente|Mais velho que as árvores.
Baleia|f|ani|peixe+leite,peixe+oceano,elefante+mar,mamifero+mar|Canta para o outro lado do mundo.
Golfinho|m|ani|peixe+inteligencia,mamifero+agua|Dorme com metade do cérebro.
Polvo|m|ani|peixe+cerebro,animal+oceano,animal+abismo,peixe+mao|Três corações e nenhum osso.
Água-viva|f|ani|peixe+eletricidade,peixe+plastico,animal+espuma|Sem cérebro há 500 milhões de anos.
Coral|m|ani|vida+praia,alga+animal|Parece pedra, vive como cidade.
Caranguejo|m|ani|animal+praia,animal+mangue,aranha+mar,vida+areia|Anda de lado e com opinião.
Concha|f|obj|animal+areia,caranguejo+praia,mar+osso,vida+calcario|Encosta no ouvido.
Pérola|f|obj|concha+areia,concha+tempo,concha+mar|Um incômodo bem resolvido.
Estrela-do-mar|f|ani|estrela+mar,peixe+estrela,animal+recife|Perde um braço e faz outro.
Peixe-lanterna|m|ani|peixe+luz,peixe+abismo,peixe+escuridao,peixe+lampada|Leva a própria luz para o fundo.
Sapo|m|ani|animal+pantano,peixe+terra,peixe+perna,peixe+chuva|Não lava o pé porque não quer.
Lagarto|m|ani|animal+deserto,animal+pedra,sapo+sol,animal+sol,sapo+deserto|Bateria solar com rabo.
Camaleão|m|ani|lagarto+cor,lagarto+arco-iris,lagarto+tinta|Cadê?
Cobra|f|ani|lagarto+veneno,animal+veneno,lagarto+minhoca,lagarto+grama,animal+corda|Um rabo com cara.
Jacaré|m|ani|lagarto+rio,lagarto+pantano,lagarto+agua,lagarto+dente|Tronco que pisca.
Tartaruga|f|ani|lagarto+casa,lagarto+concha,lagarto+praia,lagarto+mar|Chega. Mas chega.
Dinossauro|m|ani|lagarto+tempo,ovo+tempo,fossil+vida,lagarto+montanha|A galinha é neta dele.
Pássaro|m|ani|animal+ceu,animal+vento,animal+ar,ovo+ceu,ovo+vento,ovo+ar,dinossauro+meteoro|Ossos ocos e agenda cheia.
Pena|f|obj|passaro+vento,passaro+faca,galinha+vento|Leve o bastante para comparar.
Asa|f|obj|passaro+osso,pena+pena,pena+osso|Braço com ambição.
Galinha|f|ani|passaro+fazenda,passaro+milho,passaro+fazendeiro,ovo+fazenda|Dinossauro de quintal.
Galo|m|ani|galinha+dia,galinha+sol,galinha+som|Quatro da manhã. Todo dia.
Pato|m|ani|passaro+lago,galinha+agua,passaro+agua,passaro+poca|Anda, nada e voa. Mal, os três.
Pinguim|m|ani|passaro+gelo,passaro+frio,pato+gelo,passaro+polo,passaro+neve|Vestido para casamento.
Coruja|f|ani|passaro+noite,passaro+sabedoria,passaro+livro|Gira a cabeça e te julga.
Águia|f|ani|passaro+montanha,passaro+aco|Lê jornal a um quilômetro.
Papagaio|m|ani|passaro+palavra,passaro+pirata,passaro+selva|Repete tudo. Cuidado.
Arara|f|ani|passaro+arco-iris,papagaio+cor,passaro+cor|Escandalosa e linda.
Beija-flor|m|ani|passaro+flor,passaro+acucar,abelha+passaro|Oitenta batidas de asa por segundo.
Urubu|m|ani|passaro+morte,passaro+lixo,passaro+deserto|Limpa a estrada e ninguém agradece.
Corvo|m|ani|passaro+escuridao,passaro+fuligem,passaro+carvao|Lembra da sua cara.
Tucano|m|ani|passaro+fruta,passaro+floresta,passaro+banana|Um bico com um pássaro atrás.
Mamífero|m|ani|animal+leite,animal+sangue,dinossauro+inverno|Esperou os dinossauros saírem.
Leite|m|liq|vaca+gente,vaca+fazendeiro,cabra+gente,coco+agua|Bigode incluso.
Rato|m|ani|mamifero+queijo,animal+queijo,mamifero+lixo,mamifero+cidade|Tem um a dois metros de você. Ou não.
Morcego|m|ani|rato+asa,passaro+rato,rato+noite,mamifero+caverna,passaro+caverna|Dorme de ponta-cabeça e está ótimo.
Coelho|m|ani|mamifero+cenoura,mamifero+grama,mamifero+campo|Dois viram vinte.
Esquilo|m|ani|rato+arvore,mamifero+castanha,rato+castanha|Esqueceu onde enterrou.
Lobo|m|ani|mamifero+floresta,mamifero+lua,mamifero+neve,animal+lua|Não uiva para a Lua. Uiva para a família.
Cachorro|m|ani|lobo+gente,lobo+casa,lobo+osso,lobo+amor|Doze mil anos de amizade.
Gato|m|ani|mamifero+casa,cachorro+preguica,mamifero+caixa,coruja+cachorro,leao+casa|Ele deixa você morar na casa dele.
Leão|m|ani|gato+savana,mamifero+savana,gato+rei,mamifero+rei|Dorme vinte horas. Rei é rei.
Onça|f|ani|gato+selva,gato+floresta,mamifero+selva|Toma água e o rio sai da frente.
Caracal|m|ani|gato+deserto,gato+orelha,gato+areia|Gato do deserto com duas antenas pretas nas orelhas.
Raposa|f|ani|cachorro+floresta,lobo+galinha,cachorro+laranja|O galinheiro está seguro com ela.
Urso|m|ani|mamifero+mel,lobo+inverno,mamifero+montanha|Tirou férias de cinco meses.
Panda|m|ani|urso+bambu,urso+tinta|Come doze horas por dia. Respeito.
Urso-polar|m|ani|urso+gelo,urso+neve,urso+polo|A pele é preta. O pelo, transparente.
Vaca|f|ani|mamifero+fazenda,mamifero+fazendeiro,mamifero+trigo|Tem um estômago com quatro salas.
Boi|m|ani|vaca+trabalho,vaca+carroca,vaca+sertao|Calmo, até não ser.
Porco|m|ani|mamifero+lama,vaca+lama|Mais esperto que o cachorro.
Ovelha|f|ani|mamifero+nuvem,mamifero+la,cabra+nuvem|Conta uma. Duas. Três...
Cabra|f|ani|vaca+montanha,ovelha+montanha,mamifero+pedra|Sobe onde não tem onde.
Bode|m|ani|cabra+sertao,cabra+barba,cabra+chifre|Barba, chifre e personalidade.
Cavalo|m|ani|mamifero+vento,vaca+vento,mamifero+estrada|Dorme em pé.
Jegue|m|ani|cavalo+sertao,cavalo+preguica|Quando empaca, tem razão.
Zebra|f|ani|cavalo+savana,cavalo+tinta,cavalo+sombra|Branca de listra preta, ou ao contrário?
Girafa|f|ani|mamifero+arvore,cavalo+arvore,zebra+arvore|Vê o fim do filme antes.
Elefante|m|ani|rato+gigante,mamifero+mamifero|Não esquece. Nem perdoa.
Macaco|m|ani|mamifero+banana,animal+arvore,mamifero+galho,animal+banana|Nosso primo que não paga aluguel.
Gorila|m|ani|macaco+montanha,macaco+macaco|Um buquê de músculos vegetariano.
Preguiça|f|ani|macaco+sono,macaco+tempo,mamifero+sono,macaco+cama|Amanhã ela chega.
Capivara|f|ani|rato+lago,rato+rio,rato+agua,porco+rio,mamifero+lago,mamifero+rio|Em paz com todo mundo, até com jacaré.
Tamanduá|m|ani|mamifero+formiga,urso+formiga,animal+formiga|Abraço perigoso.
Tatu|m|ani|mamifero+armadura,rato+armadura,rato+terra,mamifero+terra|Bola nas horas vagas.
Boto|m|ani|golfinho+rio,golfinho+rosa|Cor-de-rosa e cheio de história.
Canguru|m|ani|coelho+bolso,mamifero+mochila|Vem com porta-luvas.
Ornitorrinco|m|ani|pato+mamifero,pato+castor,ovo+mamifero,pato+rato|Sobrou peça e montaram.
Castor|m|ani|rato+madeira,rato+barragem,mamifero+madeira|Engenheiro com dentes.
Camelo|m|ani|cavalo+deserto,mamifero+deserto|A corcova é gordura, não água.
Mamute|m|ani|elefante+gelo,elefante+neve,elefante+tempo,elefante+frio|Elefante de casaco.
@Corpo e gente
Gente|m|gen|macaco+ferramenta,macaco+fogo,barro+vida,macaco+inteligencia|Macaco pelado com boleto.
Osso|m|mat|animal+tempo,calcio+vida,animal+morte,calcio+animal|O que sobra quando a gente para.
Dente|m|obj|osso+comida,calcio+gente,osso+carne|Escova. Os três minutos.
Sangue|m|liq|gente+faca,vida+ferro,gente+espinho|Tem ferro. Por isso o gosto.
Coração|m|obj|sangue+amor,sangue+vida,gente+sangue|Cem mil batidas por dia e nenhum feriado.
Cérebro|m|obj|gente+ideia,gente+inteligencia,gente+eletricidade,animal+eletricidade|O único órgão que se deu nome.
Olho|m|obj|animal+luz|Você está usando dois agora.
Mão|f|obj|gente+luva,macaco+trabalho,gente+trabalho|Cinco dedos e um mundo de ideia.
Perna|f|obj|gente+movimento,gente+caminho,animal+movimento|Uma na frente da outra.
Orelha|f|obj|animal+som|Labirinto com brinco.
Lágrima|f|liq|gente+cebola,olho+agua,gente+tristeza,olho+tristeza,olho+sal|Água, sal e um motivo.
Cabelo|m|mat|gente+vento,gente+la,gente+chapeu|Um dia bom, seis ruins.
Barba|f|obj|cabelo+tempo,cabelo+gente,gente+tempo|Leva anos ou três dias.
Esqueleto|m|ser|osso+osso,osso+gente|Todo mundo tem um. Dentro.
Bebê|m|gen|gente+amor,gente+gente,gente+leite,gente+vida|Dorme quando você acorda.
Criança|f|gen|bebe+tempo,gente+brinquedo,bebe+escola,bebe+leite|Por quê? Mas por quê?
Família|f|gen|gente+casa,bebe+casa,bebe+gente|Grupo que fala alto no domingo.
Vovó|f|gen|gente+bolo,gente+croche,familia+tempo,familia+bolo|Come mais um pouquinho, meu filho.
Fazendeiro|m|gen|gente+planta,gente+terra-fertil,gente+trigo,gente+campo,gente+semente,gente+enxada|Conversa com nuvem.
Vaqueiro|m|gen|fazendeiro+cavalo,gente+boi,fazendeiro+boi|Couro dos pés ao chapéu.
Pescador|m|gen|gente+peixe,gente+vara-de-pesca,gente+rio,gente+lago|O peixe era desse tamanho.
Caçador|m|gen|gente+arco,gente+floresta,gente+onca|Segue pegada e não faz barulho.
Cozinheiro|m|gen|gente+comida,gente+panela,gente+fogao,gente+cozinha|Prova três vezes.
Médico|m|gen|gente+remedio,gente+hospital,gente+doenca,cientista+doenca|A letra ninguém lê.
Cientista|m|gen|gente+atomo,gente+ciencia,gente+quimica,gente+laboratorio,gente+oxigenio,gente+hidrogenio,gente+silicio|E se misturar?
Professor|m|gen|gente+escola,gente+livro,gente+sabedoria,gente+giz|Silêncio, por favor.
Artista|m|gen|gente+tinta,gente+arte,gente+cor,gente+pincel|Vê o que ninguém viu.
Artesão|m|gen|gente+barro,gente+ceramica,gente+madeira|Pensa com a mão.
Músico|m|gen|gente+violao,gente+instrumento,gente+viola,gente+piano|Ensaia mais do que toca.
Repentista|m|gen|musico+sertao,musico+poesia,poeta+viola,musico+vaqueiro|Rima antes de você terminar a frase.
Poeta|m|gen|gente+poesia,gente+rosa,gente+cordel|Sofre com métrica.
Palhaço|m|gen|gente+circo,gente+riso,gente+piada|Nariz vermelho, coração maior.
Bailarina|f|gen|gente+danca,artista+danca|Leve por fora, músculo por dentro.
Ferreiro|m|gen|gente+metal,gente+aco,gente+bigorna,gente+ferro|Casa de ferreiro, espeto de pau.
Mineiro|m|gen|gente+minerio,gente+picareta,gente+carvao,gente+caverna|Vive no escuro, sonha com ouro.
Pedreiro|m|gen|gente+tijolo,gente+cimento,gente+concreto,gente+parede|Semana que vem termina.
Bombeiro|m|gen|gente+incendio,medico+fogo|Entra quando todo mundo sai.
Polícia|f|gen|gente+prisao|Documento, por favor.
Ladrão|m|gen|gente+noite,gente+mascara,gente+joia|Pé leve.
Soldado|m|gen|gente+espada,gente+guerra,gente+escudo,gente+armadura|Só queria estar em casa.
Cavaleiro|m|gen|soldado+cavalo,armadura+cavalo,soldado+castelo,gente+lanca|Lata com honra.
Samurai|m|gen|soldado+cha,soldado+bambu,cavaleiro+arroz|Um corte só.
Ninja|m|gen|soldado+sombra,samurai+noite,gente+sombra,ladrao+espada|Está atrás de você.
Pirata|m|gen|marinheiro+tesouro,soldado+mar,ladrao+barco,ladrao+mar,marinheiro+espada|Perna de pau, olho de vidro, cara de mau.
Marinheiro|m|gen|gente+barco,gente+mar,gente+navio,gente+oceano|Enjoa em terra.
Cangaceiro|m|gen|soldado+sertao,ladrao+sertao,vaqueiro+espada,soldado+caatinga|Chapéu de estrela e fama longa.
Rei|m|gen|gente+coroa,gente+castelo,gente+trono,gente+poder|Pesa mais do que parece.
Rainha|f|gen|rei+amor,rei+rosa,rei+rei,abelha+coroa|No xadrez, manda ela.
Princesa|f|gen|rainha+crianca,rei+crianca,rei+bebe,princesa+vestido|Salvou-se sozinha, obrigada.
Mago|m|gen|gente+magia,gente+varinha,gente+cristal,gente+pocao|Tarde ele nunca chega.
Bruxa|f|gen|mago+vassoura,gente+caldeirao,mago+noite,vovo+magia,gente+vassoura|Tem gato e tem razão.
Alquimista|m|gen|cientista+ouro,mago+ouro,mago+chumbo,cientista+magia,mago+cientista|Atrás da pedra que transforma tudo.
Astronauta|m|gen|gente+espaco,gente+foguete,gente+lua,gente+planeta|Do alto não se vê fronteira.
Piloto|m|gen|gente+aviao,gente+carro-de-corrida,gente+ceu,gente+helicoptero|Senhores passageiros.
Motorista|m|gen|gente+carro,gente+onibus,gente+caminhao|A seta existe.
Programador|m|gen|gente+computador,gente+codigo,cientista+computador|Na minha máquina funciona.
Hacker|m|gen|programador+escuridao,programador+mascara,ladrao+computador|A senha era 1234.
Jogador|m|gen|gente+videogame,gente+jogo,crianca+videogame|Só mais uma partida.
Detetive|m|gen|policia+lupa,gente+lupa,gente+misterio,policia+misterio|Foi o mordomo. Sempre foi.
Explorador|m|gen|gente+mapa,gente+selva,gente+bussola,gente+ilha|Perdido, mas com estilo.
Arqueólogo|m|gen|cientista+fossil,explorador+piramide,cientista+tumba,gente+fossil|Pincelzinho e paciência.
Vampiro|m|ser|gente+morcego,morcego+sangue,cadaver+morcego|Não aparece em selfie.
Zumbi|m|ser|cadaver+vida,gente+virus,cadaver+eletricidade,cadaver+terra|Quer sua opinião. E o seu cérebro.
Cadáver|m|gen|gente+morte,gente+veneno,gente+zero-absoluto|Está só descansando. Para sempre.
Múmia|f|ser|cadaver+tecido,cadaver+piramide,cadaver+deserto|Quatro mil anos e esse curativo.
Fantasma|m|ser|cadaver+noite,gente+tumba,morte+casa,morte+nuvem,cadaver+nevoa|Só veio buscar o carregador.
Super-herói|m|gen|gente+radiacao,gente+capa,gente+raio,gente+justica|Capa atrapalha, mas é bonita.
@Comida
Comida|f|com|gente+fruta,animal+fogo,carne+vegetal,arroz+feijao|O que tem para hoje?
Fome|f|abs|comida+silencio,comida+tempo|Má conselheira no mercado.
Carne|f|com|animal+faca,vaca+faca,porco+faca,animal+cacador,animal+ferramenta|Ao ponto, por favor.
Churrasco|m|com|carne+fogo,carne+carvao,carne+brasa,carne+fogueira,vaca+fogo|Traz o pão de alho.
Farinha|f|mat|trigo+pedra,trigo+moinho,mandioca+fogo,mandioca+moinho|Cai no chão e parece neve.
Massa|f|com|farinha+agua,farinha+ovo,farinha+leite|Pode virar tudo.
Pão|m|com|massa+fogo,massa+calor,massa+forno,farinha+fogo|A casquinha é a melhor parte.
Pão de queijo|m|com|pao+queijo,massa+queijo,mandioca+queijo|Um só não existe.
Torrada|f|com|pao+fogo,pao+calor|Sempre cai com a manteiga para baixo.
Sanduíche|m|com|pao+carne,pao+comida,pao+vegetal,pao+salada|Cabe tudo se apertar.
Hambúrguer|m|com|sanduiche+carne,sanduiche+queijo,sanduiche+vaca|Mais alto que a boca.
Pizza|f|com|massa+tomate,pao+tomate,massa+molho|Sexta-feira em forma de círculo.
Macarrão|m|com|massa+faca,massa+corda,massa+vapor|Alho e óleo resolve.
Molho|m|com|tomate+fogo,tomate+panela,tomate+calor|Mancha a camisa branca, só a branca.
Sopa|f|com|vegetal+agua,comida+agua,vegetal+panela,batata+agua|Abraço de colher.
Salada|f|com|vegetal+vegetal,vegetal+folha,vegetal+tomate|Segunda-feira eu começo.
Batata frita|f|com|batata+fogo,batata+oleo,batata+calor|As menores são as melhores.
Óleo|m|liq|vegetal+pressao,semente+pressao,milho+pressao,girassol+pressao|Não mistura com água nem com camisa.
Queijo|m|com|leite+tempo,leite+bacteria,leite+calor,leite+vaca|Leite que amadureceu.
Manteiga|f|com|leite+movimento,leite+energia,leite+sal|Resolve qualquer pão velho.
Iogurte|m|com|leite+fruta,leite+limao|Bactérias do bem.
Sorvete|m|com|leite+gelo,leite+frio,leite+neve,fruta+gelo,acucar+gelo|Come rápido que está pingando.
Picolé|m|com|sorvete+galho,sorvete+madeira,fruta+frio|Sorvete com cabo.
Açaí|m|com|fruta+noite,fruta+floresta|Com granola ou puro? Não briguem.
Suco|m|liq|fruta+pressao,fruta+copo,laranja+agua,limao+agua|Coado ou com gominho?
Refrigerante|m|liq|agua-com-gas+acucar,suco+gas-carbonico,acucar+gas-carbonico|Agitar é um erro.
Açúcar|m|mat|agua+carbono,cana+fogo,cana+calor,cana+pressao,mel+sol|Carbono com água. Daí o nome carboidrato.
Doce|m|com|acucar+fogo,acucar+acucar,acucar+fruta,acucar+calor,acucar+crianca|Só depois do almoço.
Algodão-doce|m|com|acucar+algodao,acucar+nuvem,acucar+vento|Nuvem que gruda.
Mel|m|com|abelha+flor,abelha+abelha,abelha+jardim,abelha+acucar|Nunca estraga. Nunca.
Chocolate|m|com|cacau+acucar,cacau+leite,cacau+fogo,cacau+manteiga|Resolve quase tudo.
Brigadeiro|m|com|chocolate+leite,chocolate+festa,chocolate+manteiga|Metade fica na panela.
Bolo|m|com|massa+acucar,farinha+acucar,massa+festa,massa+fruta,massa+chocolate|Solado também é bom.
Bolo de aniversário|m|com|bolo+vela,bolo+festa,bolo+dia|Assopra e pensa em algo bom.
Biscoito|m|com|bolo+fogo,massa+manteiga,torrada+acucar|Ou bolacha. Não vamos entrar nisso.
Pipoca|f|com|milho+fogo,milho+calor,milho+explosao|Milho que não aguentou.
Pamonha|f|com|milho+leite,milho+agua,milho+acucar|É o carro que está passando na sua rua.
Tapioca|f|com|mandioca+agua,mandioca+calor,mandioca+coco|Com coco, por gentileza.
Coxinha|f|com|galinha+massa,massa+oleo,galinha+farinha|Pelo bico ou pela base?
Feijoada|f|com|feijao+porco,feijao+carne,feijao+panela|E depois, uma rede.
Acarajé|m|com|feijao+oleo,feijao+pimenta,feijao+fogo|Quente ou frio? Fala da pimenta.
Moqueca|f|com|peixe+coco,peixe+panela,peixe+pimenta|Capixaba ou baiana? Corre.
Sushi|m|com|peixe+arroz,alga+arroz,arroz+samurai,arroz+ninja|O peixe não teve tempo de reagir.
Peixe frito|m|com|peixe+fogo,peixe+oleo,peixe+calor|Pé na areia e limão.
Omelete|m|com|ovo+fogo,ovo+calor,ovo+panela,ovo+manteiga|Sem quebrar, não sai.
Salsicha|f|com|carne+pressao,carne+fabrica,porco+fabrica|Melhor não perguntar.
Cachorro-quente|m|com|salsicha+pao,cachorro+calor,cachorro+pao,cachorro+fogo|Calma, é só salsicha.
Sal grosso|m|mat|sal+pedra,sal+churrasco,sal+brasa|Só isso. E carne.
`); })(typeof window !== 'undefined' ? window : globalThis);
