/* Quase Infinito — descobertas feitas à mão (parte 1)
   Nome | gênero (m f, M F = plural) | tipo | receitas | frase
   Tipos: fen força, mat material, liq líquido, gas, lug lugar, ast céu, pla planta,
   ani animal, ser criatura, gen gente, com comida, obj objeto, maq máquina, vei veículo, con construção, abs ideia */
(function (R) { (R.QI_DADOS = R.QI_DADOS || []).push(`
@Começo
Fogo|m|fen|calor+oxigenio|Um dos onze primeiros. Queima, assa e ilumina.
Água|f|liq|hidrogenio+oxigenio|Dois hidrogênios de mãos dadas com um oxigênio.
Terra|f|mat|poeira+gravidade|É chão, é barro, é o que gruda no sapato.
Frio|m|fen||Na verdade, só falta de calor.
Calor|m|fen||Átomos que não param quietos.
Vento|m|fen|ar+calor,ar+frio|Ar com pressa.
@Barro e pedra
Pedra|f|mat|terra+terra,lava+frio,lava+agua|Terra que cansou de ser fofa.
Lama|f|mat|agua+terra|Metade banho, metade sujeira.
Lava|f|mat|fogo+terra,pedra+calor,pedra+fogo|Pedra que perdeu a paciência.
Poeira|f|mat|terra+vento,silicio+vento|Mora em cima do guarda-roupa.
Areia|f|mat|terra+silicio,oxigenio+silicio,pedra+vento,pedra+onda|Uma praia desmontada.
Barro|m|mat|lama+areia,lama+terra|Bom de moldar.
Tijolo|m|mat|barro+fogo,lama+fogo,barro+calor|Barro que foi ao forno e voltou sério.
Cerâmica|f|mat|barro+forno,barro+artesao|Quebra bonito.
Vidro|m|mat|areia+fogo,fogo+silicio,calor+silicio,areia+calor|Areia que aprendeu a ser invisível.
Quartzo|m|mat|frio+silicio,areia+pressao|Silício com oxigênio, em fila.
Opala|f|mat|agua+silicio,quartzo+agua|Guarda água e arco-íris por dentro.
Cristal|m|mat|quartzo+luz,pedra+arco-iris,sal+tempo|Átomos muito organizados.
Minério|m|mat|terra+ferro,pedra+ferro,montanha+picareta|Metal ainda de pijama.
Metal|m|mat|fogo+ferro,calor+ferro,minerio+fogo,minerio+calor|Frio na mão, quente na forja.
Aço|m|mat|carbono+ferro,metal+carbono,metal+carvao|Ferro que comeu carbono e ficou forte.
Ferrugem|f|mat|agua+ferro,oxigenio+ferro,metal+chuva|O ferro voltando para casa.
Ímã|m|obj|frio+ferro,metal+magnetismo|Abaixo de 770 graus o ferro começa a puxar.
Carvão|m|mat|terra+carbono,arvore+fogo|Floresta antiga, comprimida.
Brasa|f|mat|calor+carbono,fogo+calor,carvao+fogo|O fogo descansando.
Cinza|f|mat|fogo+frio,papel+fogo,fogueira+agua|O que sobra da festa.
Fuligem|f|mat|frio+carbono,fumaca+parede|Fumaça que resolveu ficar.
Grafite|m|mat|carbono+pedra,carvao+pressao|Carbono em folhas soltas.
Diamante|m|mat|grafite+pressao,carbono+pressao,carvao+vulcao|Carvão que aguentou a pressão.
Mármore|m|mat|calcario+pressao,calcario+calor|Preferido das estátuas.
Calcário|m|mat|calcio+pedra,osso+pedra|Feito de bichinhos do mar.
Cimento|m|mat|calcario+fogo,calcario+barro|Pó que odeia mudança.
Concreto|m|mat|cimento+areia,cimento+agua,cimento+pedra|Pedra por encomenda.
Asfalto|m|mat|petroleo+pedra,petroleo+areia|Cheira a viagem no verão.
Petróleo|m|liq|fossil+pressao,fossil+calor,alga+pressao|Plâncton velho, muito velho.
Gasolina|f|liq|petroleo+fogo,petroleo+calor,petroleo+fabrica|Petróleo destilado e caro.
Plástico|m|mat|petroleo+carbono,petroleo+quimica|Vai durar mais que todos nós.
Borracha|f|mat|seringueira+calor,seringueira+faca,plastico+arvore|Apaga, quica e estica.
Sal|m|mat|sodio+cloro,mar+calor,mar+sol|Um metal explosivo e um gás venenoso. No arroz.
Ácido|m|liq|agua+hidrogenio,enxofre+agua|Não põe o dedo.
Pólvora|f|mat|carvao+enxofre,fuligem+enxofre|Carvão, enxofre e pressa.
Rubi|m|mat|aluminio+fogo,aluminio+lava|Vermelho por causa de um tiquinho de cromo.
Esmeralda|f|mat|berilio+pressao,berilio+pedra|Verde e cheia de rachaduras.
Âmbar|m|mat|resina+tempo,resina+pressao|Resina que parou no tempo.
Resina|f|mat|arvore+faca,pinheiro+calor|Sangue de árvore.
Fóssil|m|mat|osso+terra,osso+tempo,dinossauro+terra,dinossauro+tempo|Osso que virou pedra esperando alguém achar.
@Água e gelo
Vapor|m|gas|agua+calor,fogo+agua|Água com pressa de subir.
Gelo|m|mat|agua+frio|Água parada no lugar.
Poça|f|lug|agua+agua,chuva+terra|Pequena, mas molha a meia toda.
Lago|m|lug|poca+agua,poca+poca,rio+terra|Uma poça que levou a sério.
Mar|m|lug|lago+agua,lago+sal,lago+lago,onda+onda|Salgado e sem fim à vista.
Oceano|m|lug|mar+mar,mar+agua|Mar com sobrenome.
Rio|m|lug|chuva+montanha,agua+montanha,geleira+calor,agua+gravidade|Nunca passa duas vezes igual.
Cachoeira|f|lug|rio+montanha,rio+pedra,rio+gravidade|Um rio que tropeçou.
Onda|f|fen|agua+vento,mar+vento|O mar tentando sair do mar.
Tsunami|m|fen|onda+terremoto,mar+terremoto|Quando o mar recua, corra para o alto.
Espuma|f|mat|onda+ar,sabao+agua,onda+areia|Noventa por cento nada.
Água com gás|f|liq|gas-carbonico+agua,carbono+refrigerante|Água com opinião.
Água oxigenada|f|liq|agua+oxigenio|Um oxigênio a mais e ela já arde.
Geleira|f|lug|gelo+montanha,gelo+gelo,neve+montanha|Um rio em câmera lentíssima.
Iceberg|m|lug|geleira+mar,gelo+mar,gelo+oceano|Só mostra a pontinha.
Gêiser|m|lug|lava+rio,vapor+terra,vulcao+agua|Chaleira do planeta.
Maré|f|fen|mar+lua,oceano+lua|A Lua puxando a coberta.
Praia|f|lug|mar+areia,onda+terra,oceano+areia|Areia até na mala.
Ilha|f|lug|mar+terra,oceano+terra,mar+vulcao,oceano+vulcao|Terra cercada de vontade de ir embora.
Recife|m|lug|coral+coral,coral+mar|Cidade de peixe.
Pântano|m|lug|lago+lama,lama+planta,lago+planta|Tem olho te olhando.
Mangue|m|lug|pantano+mar,arvore+lama,arvore+mar|Berçário de caranguejo.
@Tempo e céu
Ar|m|gas|vento+oxigenio,oxigenio+nitrogenio|Está em volta de você agora.
Fumaça|f|gas|fogo+vento,vento+carbono,fogo+ar|Sinal de que tem coisa.
Nuvem|f|fen|vapor+ar,vapor+vento,vapor+frio,ceu+vapor|Um lago que sabe voar.
Névoa|f|fen|nuvem+terra,vapor+terra-fertil,nuvem+frio|Nuvem com preguiça.
Chuva|f|fen|nuvem+agua,nuvem+nuvem,ceu+agua|Cheiro de terra molhada incluso.
Neve|f|fen|chuva+frio,gelo+nuvem|Nenhum floco pediu para ser igual.
Granizo|m|fen|chuva+gelo,granizo+vento|O céu jogando pedra.
Orvalho|m|liq|agua+manha,vapor+planta,nevoa+planta|Suor da madrugada.
Geada|f|fen|frio+terra-fertil,orvalho+frio,frio+planta|O pesadelo do café.
Ventania|f|fen|vento+vento|Segura o chapéu.
Tornado|m|fen|ventania+vento,ventania+nuvem,ventania+ventania,tempestade+ventania|Cone faminto.
Furacão|m|fen|tornado+mar,tempestade+mar,tornado+oceano|Tem nome próprio e olho no meio.
Tempestade|f|fen|nuvem+eletricidade,chuva+raio,chuva+ventania|Desliga a TV da tomada.
Nevasca|f|fen|neve+vento,neve+ventania,neve+tempestade|Branco para todo lado.
Avalanche|f|fen|neve+terremoto,neve+gravidade|Não grita na montanha.
Tempestade de areia|f|fen|areia+ventania,areia+vento,deserto+ventania|Lixa voadora.
Raio|m|fen|nuvem+metal,tempestade+terra,tempestade+energia,tempestade+arvore|Cinco vezes mais quente que a casca do Sol.
Trovão|m|fen|raio+som,tempestade+som|O raio reclamando, atrasado.
Arco-íris|m|fen|chuva+sol,luz+chuva,luz+prisma|Não tem pote no final. Já fui ver.
Céu|m|lug|ar+ar,ar+nuvem,sol+ar|O teto de todo mundo.
Aurora|f|fen|ceu+plasma,sol+magnetismo,ceu+magnetismo|O Sol soprando nos polos.
Dia|m|abs|sol+ceu,sol+tempo,sol+terra|Vinte e quatro horas, dizem.
Noite|f|abs|lua+ceu,dia+escuridao,dia+lua,lua+tempo|Hora de ver o que o Sol escondia.
Manhã|f|abs|dia+galo,noite+sol,dia+cafe|Cinco minutinhos a mais.
Inverno|m|abs|frio+vento,frio+tempo,neve+tempo|Meia com chinelo.
Verão|m|abs|calor+vento,calor+tempo,praia+tempo|Ventilador no três.
Primavera|f|abs|inverno+calor,flor+dia|A estação do espirro.
Outono|m|abs|verao+frio,folha+tempo,folha+vento|O chão fica mais bonito que a árvore.
Clima|m|abs|frio+calor,verao+inverno|Assunto de elevador.
Gás carbônico|m|gas|fogo+carbono,carbono+oxigenio,vida+ar|Você acabou de soltar um pouco.
Gelo seco|m|mat|gas-carbonico+frio,gas-carbonico+gelo|Pula direto de sólido para fumaça.
Metano|m|gas|hidrogenio+carbono,vaca+vaca,pantano+gas-carbonico|A contribuição da vaca.
Ozônio|m|gas|oxigenio+oxigenio,oxigenio+raio,oxigenio+eletricidade|Protetor solar do planeta.
Combustível de foguete|m|liq|frio+hidrogenio,frio+oxigenio,gasolina+oxigenio,hidrogenio+foguete|Dois gases congelados e muita coragem.
Amônia|f|gas|hidrogenio+nitrogenio,nitrogenio+agua|Acorda até pedra.
@Forças
Explosão|f|fen|fogo+hidrogenio,polvora+fogo,bomba+fogo,sodio+agua|Tudo ao mesmo tempo, para fora.
Incêndio|m|fen|fogo+fogo,fogo+oxigenio,fogo+floresta,floresta+raio|Chama os bombeiros. 193.
Fogueira|f|obj|fogo+madeira,fogo+galho|Traz a batata.
Fogo-fátuo|m|fen|hidrogenio+terra,metano+pantano,fogo+pantano|Luz azul que foge quando você chega.
Plasma|m|fen|calor+calor,fogo+eletricidade,gas-carbonico+raio|O quarto estado. O mais bravo.
Pressão|f|fen|pedra+pedra,gravidade+terra,gravidade+oceano,pedra+gravidade|O mundo inteiro em cima de você.
Gravidade|f|fen|terra+ferro-velho,planeta+pedra,maca+cientista,buraco-negro+terra|Tudo cai. Até o assunto.
Magnetismo|m|fen|ima+ima,ima+terra,ima+eletricidade|Puxa ou empurra. Não existe meio-termo.
Eletricidade|f|fen|raio+metal,ima+cobre,raio+ferro,ima+movimento,cata-vento+ventania|Elétrons em fila, com pressa.
Energia|f|fen|sol+vida,vento+cata-vento,plasma+plasma,agua+turbina|Não se cria nem se perde. Só muda de roupa.
Luz|f|fen|sol+vidro,fogo+noite,eletricidade+tungstenio,fogo+escuridao,plasma+ar|Oito minutos do Sol até aqui.
Escuridão|f|fen|noite+noite,caverna+noite,luz+buraco-negro|Não é uma coisa. É a falta de uma.
Sombra|f|fen|luz+arvore,luz+escuridao,luz+gente|Te segue e nunca reclama.
Som|m|fen|ar+sino,vento+sino,ar+movimento,ar+musica|Ar tremendo com intenção.
Silêncio|m|abs|som+vacuo,som+noite,som+neve,som+biblioteca|...
Movimento|m|abs|roda+roda,vento+roda,energia+gente,roda+energia|Quem está parado também anda, com o planeta.
Terremoto|m|fen|terra+energia,terra+explosao,montanha+montanha,terra+trovao|O chão mudando de ideia.
Radiação|f|fen|uranio+energia,uranio+uranio,uranio+luz,radio+energia|Invisível e mal-educada.
Laser|m|fen|luz+rubi,luz+cristal,luz+luz|Luz em fila indiana.
Cor|f|abs|luz+flor,arco-iris+arco-iris,luz+olho|Só existe porque alguém olha.
Vácuo|m|abs|espaco+espaco,ar+zero-absoluto,espaco+silencio|Cheio de nada.
Zero absoluto|m|fen|frio+frio,gelo+vacuo|273,15 abaixo. Ninguém chegou lá.
@Lugares
Deserto|m|lug|terra+calor,areia+areia,areia+sol|De dia assa, de noite gela.
Duna|f|lug|deserto+vento,deserto+areia|Onda que anda devagar.
Oásis|m|lug|deserto+agua,deserto+lago,deserto+palmeira|Se sumir quando chegar perto, era miragem.
Miragem|f|abs|deserto+luz,deserto+olho,deserto+sonho|Quase um oásis.
Tundra|f|lug|terra+frio,neve+planta|Chão que nunca descongela direito.
Montanha|f|lug|pedra+terra,pedra+terremoto,terra+pressao|Uma terra levantando a mão.
Vulcão|m|lug|lava+montanha,lava+pedra,lava+terra,montanha+fogo,lava+pressao|Montanha com azia.
Caverna|f|lug|montanha+escuridao,calcario+agua|Primeira casa da gente.
Cânion|m|lug|rio+deserto,rio+tempo|Um rio com paciência.
Vale|m|lug|montanha+terra-fertil,rio+terra-fertil,geleira+terra|Onde a sombra chega cedo.
Terra fértil|f|mat|terra+oxigenio,terra+cinza,terra+minhoca,terra+adubo,lama+vida|Cai um caroço e nasce um quintal.
Campo|m|lug|terra-fertil+grama,grama+grama,terra+grama|Bom para deitar e olhar nuvem.
Floresta|f|lug|arvore+arvore,arvore+terra-fertil,arvore+planta|Respira por nós.
Selva|f|lug|floresta+chuva,floresta+calor,floresta+onca|Barulhenta a noite toda.
Savana|f|lug|campo+calor,campo+deserto,campo+leao|Todo mundo de olho em todo mundo.
Sertão|m|lug|savana+cacto,caatinga+terra,deserto+gente,caatinga+gente|Terra de sol, viola e gente teimosa.
Caatinga|f|lug|cacto+terra-fertil,mandacaru+mandacaru,cacto+arvore|Fica branca na seca e verde num dia de chuva.
Fazenda|f|lug|fazendeiro+terra,fazendeiro+campo,casa+campo,fazendeiro+casa,celeiro+campo|Acorda antes de você.
Jardim|m|lug|flor+flor,flor+terra-fertil,flor+casa,flor+grama|Floresta com regras.
Horta|f|lug|vegetal+terra-fertil,vegetal+jardim,jardim+comida|Salada a três passos.
Polo|m|lug|gelo+terra,geleira+geleira,tundra+gelo,iceberg+iceberg|Seis meses de dia. Seis de noite.
Abismo|m|lug|oceano+escuridao,oceano+pressao,caverna+gravidade|Lá embaixo, a luz é feita à mão.
@Espaço
Estrela|f|ast|calor+hidrogenio,helio+hidrogenio,hidrogenio+gravidade,nebulosa+gravidade,plasma+hidrogenio,ceu+noite|Uma bomba que explode devagar por bilhões de anos.
Sol|m|ast|estrela+dia,estrela+terra,estrela+planeta,fogo+ceu,estrela+calor|A nossa estrela. As outras são dos outros.
Lua|f|ast|planeta+meteoro,terra+meteoro,noite+pedra,ceu+queijo,planeta+asteroide|Pedaço da Terra que saiu de casa.
Planeta|m|ast|terra+espaco,terra+ceu,estrela+poeira|Uma bola que limpou o próprio caminho.
Espaço|m|lug|ceu+estrela,estrela+estrela,estrela+escuridao,ceu+foguete,ceu+ceu|Quase tudo é ele.
Nebulosa|f|ast|estrela+poeira-estelar,espaco+poeira,espaco+nuvem,espaco+hidrogenio|Berçário de estrela.
Poeira estelar|f|mat|estrela+explosao,supernova+vento,supernova+poeira,estrela+vento|Você é feito disso.
Galáxia|f|ast|espaco+estrela,nebulosa+nebulosa,estrela+buraco-negro|Cem bilhões de sóis num redemoinho.
Universo|m|ast|galaxia+galaxia,galaxia+espaco,big-bang+tempo|Tudo o que tem, com tudo dentro.
Supernova|f|ast|estrela+pressao,estrela+ferro,estrela+bomba|Quando a estrela fabrica ferro, acabou.
Buraco negro|m|ast|supernova+gravidade,estrela+gravidade,supernova+pressao,espaco+gravidade|Nem a luz tem desculpa para sair.
Meteoro|m|ast|asteroide+ceu,pedra+ceu,asteroide+fogo,espaco+pedra|Faz um pedido. Rápido.
Asteroide|m|ast|meteoro+espaco,planeta+explosao,planeta+terremoto|Sobra de obra do Sistema Solar.
Cometa|m|ast|meteoro+gelo,asteroide+gelo,espaco+gelo|Bola de neve com cabelo.
Eclipse|m|fen|sol+lua,sol+sombra,lua+sombra|A Lua na frente da TV.
Constelação|f|ast|estrela+historia,estrela+desenho,estrela+imaginacao|Ligue os pontos.
Sistema solar|m|ast|sol+planeta,planeta+planeta,sol+espaco|Oito planetas e saudade de um nono.
Marte|m|ast|planeta+ferrugem,planeta+deserto,planeta+ferro|Um planeta enferrujado.
Saturno|m|ast|planeta+anel,planeta+vento|Flutuaria numa banheira, se coubesse.
Júpiter|m|ast|planeta+furacao,planeta+tempestade,planeta+hidrogenio|Tem uma tempestade maior que a Terra.
Órbita|f|abs|planeta+gravidade,lua+gravidade,satelite+gravidade|Cair para sempre e errar o chão.
@Vida
Vida|f|abs|lama+raio,oceano+raio,lama+energia,oceano+energia,pantano+eletricidade,mar+eletricidade,mar+raio,mar+energia|Começou pequena e não parou mais.
Bactéria|f|ani|vida+agua,vida+poca|Tem mais delas em você do que você.
Vírus|m|ser|bacteria+codigo,doenca+doenca,bacteria+veneno|Nem vivo, nem morto. Só chato.
Alga|f|pla|vida+mar,planta+mar,planta+oceano,bacteria+sol,vida+oceano|Metade do ar que você respira.
Planta|f|pla|vida+terra-fertil,vida+terra,alga+terra,semente+agua,semente+terra|Come luz.
Semente|f|pla|planta+vento,fruta+faca,planta+tempo,planta+planta|Uma árvore dobrada bem pequena.
Musgo|m|pla|planta+pedra,alga+pedra,planta+caverna|Tapete da pedra.
Grama|f|pla|planta+campo,planta+sol,planta+vaca|É proibido pisar. Todo mundo pisa.
Cogumelo|m|pla|planta+escuridao,vida+escuridao,arvore+escuridao,vida+cinza,planta+pantano|Nem planta, nem bicho. Fica na dele.
Árvore|f|pla|planta+terra-fertil,semente+terra-fertil,planta+chuva,planta+montanha|Cresce sem fazer barulho.
Pinheiro|m|pla|arvore+frio,arvore+neve,arvore+montanha|Nunca tira o casaco.
Palmeira|f|pla|arvore+praia,arvore+areia,planta+praia,arvore+ilha|Descabelada de propósito.
Seringueira|f|pla|arvore+leite,arvore+selva|Chora borracha.
Cacto|m|pla|planta+deserto,planta+areia,arvore+deserto|Guarda água e rancor.
Mandacaru|m|pla|cacto+sertao,cacto+chuva,cacto+flor|Quando flora na seca, é sinal.
Bambu|m|pla|grama+arvore,planta+panda,grama+chuva|Cresce quase um metro num dia.
Flor|f|pla|planta+primavera,planta+arco-iris,planta+amor,planta+luz,planta+cor|Propaganda de planta.
Rosa|f|pla|flor+amor,flor+espinho,flor+sangue|Com licença poética e espinho.
Girassol|m|pla|flor+sol,flor+calor|Vira o pescoço o dia inteiro.
Vitória-régia|f|pla|flor+lago,flor+rio,folha+lago|Aguenta uma criança sentada.
Planta carnívora|f|pla|planta+mosca,planta+inseto,flor+mosca,planta+sangue|Cansou de esperar adubo.
Espinho|m|obj|cacto+vento,rosa+faca,planta+faca|O jeito da planta dizer não.
Folha|f|pla|arvore+vento,arvore+outono,planta+tesoura|Caiu porque quis.
Galho|m|mat|arvore+ventania,arvore+raio,arvore+macaco|Espada de toda criança.
Madeira|f|mat|arvore+machado,arvore+serra,galho+galho,arvore+ferramenta,arvore+ferro|Árvore aposentada.
Fruta|f|com|arvore+sol,arvore+flor,flor+tempo,arvore+tempo,arvore+calor|O suborno da árvore.
Vegetal|m|com|planta+fazendeiro,planta+horta,planta+comida,planta+fome|Come antes da sobremesa.
Trigo|m|pla|grama+fazendeiro,campo+semente,grama+semente,grama+tempo,campo+sol|Pão em pé.
Milho|m|com|trigo+sol,grama+sol|Bolo, pamonha, pipoca, curau.
Arroz|m|com|trigo+agua,semente+pantano,grama+lago,grama+poca|Embaixo do feijão ou em cima? Brigas eternas.
Feijão|m|com|semente+semente,semente+algodao,semente+comida|Já nasceu em copinho de escola.
Algodão|m|mat|planta+nuvem,flor+nuvem,planta+tecido|Nuvem que dá no pé.
Cana|f|pla|bambu+acucar,grama+acucar,bambu+doce|Garapa em potencial.
Café|m|liq|semente+fogo,semente+calor,semente+noite|Bom dia só depois.
Chá|m|liq|folha+agua,folha+calor,folha+vapor|Sopa de folha.
Cacau|m|com|fruta+selva,semente+selva,arvore+chocolate|Amargo até conhecer o açúcar.
Coco|m|com|palmeira+fruta,palmeira+vento,fruta+praia,palmeira+sol|Cuidado com a cabeça.
Banana|f|com|fruta+macaco,fruta+gorila|Vem embalada de fábrica.
Maçã|f|com|fruta+arvore,fruta+cobra,fruta+outono|Já causou muita confusão.
Uva|f|com|fruta+fruta,fruta+chuva|Ninguém come só uma.
Limão|m|com|fruta+acido,fruta+verao|Careta garantida.
Laranja|f|com|fruta+sol,fruta+calor|A cor ou a fruta? A fruta veio antes.
Abacaxi|m|com|fruta+espinho,fruta+rei,fruta+cacto|Usa coroa e não divide.
Melancia|f|com|fruta+agua,fruta+lago|Água com semente e fama.
Caju|m|com|fruta+sertao,fruta+castanha,fruta+caatinga|A castanha é que é a fruta de verdade.
Abóbora|f|com|vegetal+outono,vegetal+sol,vegetal+fantasma|Carruagem até meia-noite.
Pimenta|f|com|vegetal+fogo,fruta+fogo,planta+fogo|Ai.
Batata|f|com|vegetal+terra,planta+minhoca,vegetal+lama|Tudo o que você quiser que ela seja.
Mandioca|f|com|batata+floresta,vegetal+selva|Aipim, macaxeira, mandioca. Tudo certo.
Cenoura|f|com|vegetal+coelho,vegetal+frio|O coelho nem gosta tanto assim.
Tomate|m|com|vegetal+fruta,fruta+salada,vegetal+calor|Fruta. Aceita.
Cebola|f|com|vegetal+lagrima,vegetal+tristeza|Faz chorar sem contar história triste.
Alho|m|com|vegetal+vampiro,cebola+cebola|Afasta vampiro e beijo.
Castanha|f|com|semente+arvore,semente+esquilo,semente+outono|Esquilo aprova.
Adubo|m|mat|vaca+terra,planta+bacteria,cavalo+terra,folha+terra,folha+minhoca,amonia+terra|Presente de vaca.
`); })(typeof window !== 'undefined' ? window : globalThis);
