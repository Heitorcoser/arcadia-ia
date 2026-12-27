/* Quase Infinito — descobertas feitas à mão (parte 3): coisas, lugares feitos, máquinas, ideias, assombrações e segredos */
(function (R) { (R.QI_DADOS = R.QI_DADOS || []).push(`
@Coisas
Ferramenta|f|obj|pedra+galho,metal+galho,metal+madeira,gente+pedra,macaco+pedra|O braço ficou mais comprido.
Faca|f|obj|pedra+metal,aco+pedra,ferramenta+comida|Corta. Inclusive clima.
Machado|m|obj|ferramenta+pedra,ferramenta+galho,faca+galho|A árvore não gostou.
Picareta|f|obj|ferramenta+montanha,ferramenta+caverna,ferramenta+minerio|O começo de toda mina.
Enxada|f|obj|ferramenta+terra,ferramenta+terra-fertil,ferramenta+fazendeiro|Calo garantido.
Martelo|m|obj|ferramenta+ferramenta,ferramenta+ferro,ferramenta+aco|Para ele, tudo é prego.
Serra|f|obj|faca+faca,ferramenta+madeira,faca+dente|Vai e vem, vai e vem.
Tesoura|f|obj|faca+papel,faca+cabelo,faca+tecido|Duas facas que se acertaram.
Bigorna|f|obj|metal+pressao,ferreiro+ferro,metal+martelo|Só cai em desenho animado.
Prego|m|obj|martelo+ferro,ferreiro+martelo|Leva pancada e segura tudo.
Parafuso|m|obj|prego+movimento,prego+maquina|Sempre sobra um.
Roda|f|obj|ferramenta+movimento,madeira+pedra,madeira+martelo|Ninguém patenteou.
Corda|f|obj|algodao+algodao,cabelo+cabelo,planta+ferramenta,grama+ferramenta|Sozinha não faz nada. Com nó, tudo.
Tecido|m|mat|algodao+ferramenta,la+ferramenta,corda+corda,algodao+maquina,seda+ferramenta|Mil fios combinados.
Lã|f|mat|ovelha+tesoura,ovelha+faca,ovelha+ferramenta|Coça, mas esquenta.
Croché|m|obj|la+vovo,corda+vovo,la+agulha|Capa de tudo: bule, fogão, controle.
Agulha|f|obj|metal+espinho,metal+tecido,aco+tecido|Boa sorte no palheiro.
Roupa|f|obj|tecido+gente,tecido+tesoura,tecido+agulha,la+frio|Nunca tem nada para vestir.
Vestido|m|obj|roupa+flor,roupa+danca,roupa+seda,roupa+rainha|Se tiver bolso, melhor.
Chapéu|m|obj|roupa+sol,tecido+cabelo,roupa+ventania|Protege do sol e do assunto.
Chapéu de couro|m|obj|chapeu+vaqueiro,chapeu+sertao,chapeu+boi|Meia-lua e estrela na testa.
Capa|f|obj|roupa+vento,roupa+chuva,tecido+vento|Aumenta a coragem em trinta por cento.
Luva|f|obj|roupa+mao,la+mao,roupa+inverno|Uma sempre some.
Meia|f|obj|roupa+perna,la+perna,la+inverno|Só anda em par até a primeira lavagem.
Sapato|m|obj|roupa+caminho,borracha+perna,roupa+estrada,boi+perna|Aperta um pouquinho, mas laceia.
Bolso|m|obj|roupa+roupa,roupa+dinheiro,roupa+buraco|Onde o papel vira bolinha.
Mochila|f|obj|bolso+escola,bolso+bolso,bolso+viagem,roupa+livro|Metade é coisa que não precisa.
Rede|f|obj|corda+tecido,corda+arvore,cama+corda,cama+palmeira|O melhor móvel já inventado.
Papel|m|mat|madeira+pressao,arvore+pressao,bambu+agua,madeira+maquina|Árvore achatada.
Tinta|f|liq|fuligem+agua,carvao+agua,fuligem+oleo,polvo+pressao,cor+agua,flor+pressao|Mancha o papel certo e a camisa errada.
Pincel|m|obj|cabelo+galho,cabelo+tinta,cabelo+madeira|Vassoura de precisão.
Lápis|m|obj|grafite+madeira,grafite+galho,carvao+madeira|Erra e apaga.
Giz|m|obj|calcario+escola,calcio+agua,calcario+crianca|O barulhinho no quadro. Desculpa.
Carta|f|obj|papel+amor,papel+palavra|Mensagem que demora de propósito.
Livro|m|obj|papel+papel,papel+historia,carta+carta,papel+sabedoria|Cabe um mundo e ainda fecha.
Cordel|m|obj|livro+sertao,poesia+papel,poesia+corda,papel+repentista,livro+corda|Pendurado no barbante, contando tudo em verso.
Jornal|m|obj|papel+noticia,papel+cidade,papel+policia|Amanhã embrulha peixe.
Mapa|m|obj|papel+terra,papel+ilha,papel+explorador,papel+planeta|Você está aqui.
Dinheiro|m|obj|papel+ouro,papel+rei,ouro+gente,prata+gente,papel+banco|Combinado que todo mundo finge junto.
Moeda|f|obj|ouro+rei,metal+rei,cobre+rei,dinheiro+metal|Cara ou coroa?
Anel|m|obj|ouro+mao,ouro+amor,prata+mao,ouro+ferramenta|Um círculo que promete.
Coroa|f|obj|ouro+cabelo,ouro+chapeu,ouro+poder,ouro+pedra|Chapéu que não protege do sol.
Joia|f|obj|ouro+diamante,ouro+rubi,ouro+esmeralda,prata+perola,anel+diamante|Brilha até no escuro do cofre.
Tesouro|m|obj|ouro+ouro,joia+joia,moeda+moeda,ouro+praia,joia+moeda|X marca o lugar.
Baú|m|obj|madeira+tesouro,madeira+joia,caixa+tesouro,caixa+pirata|Pesado é bom sinal.
Caixa|f|obj|madeira+prego,papel+madeira,madeira+madeira,papel+pressao|O gato já escolheu.
Chave|f|obj|metal+porta,metal+casa,metal+segredo,metal+cadeado|Estava no outro bolso.
Cadeado|m|obj|metal+bau,metal+caixa,chave+chave|Desconfiança portátil.
Porta|f|obj|madeira+parede,madeira+casa,madeira+caminho|Puxe. Está escrito empurre.
Panela|f|obj|metal+comida,ceramica+fogo,metal+cozinheiro,barro+comida,metal+fogueira|Tampa separada, sempre.
Copo|m|obj|vidro+agua,vidro+suco,vidro+leite,ceramica+agua|Meio cheio, por enquanto.
Garrafa|f|obj|vidro+copo,vidro+mar,vidro+areia,vidro+oleo|Vai e volta com a maré.
Caldeirão|m|obj|panela+panela,panela+bruxa,panela+magia,metal+sopa|Mexe para o lado esquerdo.
Vela|f|obj|cera+fogo,mel+fogo,cera+corda,abelha+fogo|Falta de luz com clima.
Cera|f|mat|abelha+casa,mel+mel,abelha+calor|Construção civil de abelha.
Sabão|m|mat|oleo+cinza,oleo+sodio,oleo+quimica|Limpa porque agarra a sujeira.
Vassoura|f|obj|galho+grama,madeira+grama,galho+folha,madeira+poeira|Também serve de microfone.
Espelho|m|obj|vidro+prata,vidro+metal,vidro+aluminio,vidro+lago|Oi.
Lente|f|obj|vidro+olho,vidro+vidro,vidro+luz|Vidro curvo, mundo torto.
Prisma|m|obj|cristal+cristal,vidro+cristal,vidro+arco-iris|Quebra a luz sem quebrar nada.
Óculos|M|obj|lente+gente,lente+lente,lente+olho|Estão na sua cabeça.
Lupa|f|obj|lente+galho,lente+madeira,lente+metal,lente+ferramenta|Aumenta até suspeita.
Microscópio|m|obj|lupa+cientista,lente+bacteria,lupa+bacteria,lente+cientista|Um zoológico numa gota.
Telescópio|m|obj|lente+ceu,lente+estrela,lupa+estrela,lente+lua,lente+espaco|Olhar longe é olhar para trás.
Relógio|m|maq|tempo+maquina,tempo+metal,tempo+engrenagem,areia+garrafa|Está sempre certo sobre estar atrasado.
Ampulheta|f|obj|areia+copo,tempo+areia,tempo+vidro|Deserto de bolso.
Bússola|f|obj|ima+agulha,ima+explorador,ima+mapa,ima+mar|Só pensa no norte.
Guarda-chuva|m|obj|tecido+chuva,capa+chuva,ferramenta+chuva|Já perdi quatro.
Espada|f|obj|aco+aco,metal+soldado,faca+aco,ferreiro+aco,metal+faca|Discussão encerrada.
Escudo|m|obj|madeira+soldado,metal+espada,madeira+espada|A melhor resposta é não levar.
Armadura|f|obj|metal+roupa,aco+roupa,escudo+roupa,escudo+escudo|Quem fechou, que abra.
Lança|f|obj|faca+madeira|Faca com alcance.
Arco|m|obj|galho+corda,corda+madeira,bambu+corda|Tensão e paciência.
Bomba|f|obj|polvora+metal,polvora+polvora,explosao+metal,polvora+caixa|Fio vermelho ou azul?
Fogos de artifício|M|obj|polvora+cor,polvora+festa,explosao+arco-iris,polvora+ceu,explosao+festa|O cachorro não gosta.
Balão|m|vei|vento+hidrogenio,ar+tecido,helio+borracha,ar+borracha,calor+tecido|Segura a cordinha.
Pipa|f|obj|papel+vento,papel+ceu,papel+crianca,papel+bambu|Sem cerol, por favor.
Bola|f|obj|borracha+jogo,borracha+crianca,borracha+borracha|Dono da bola joga sempre.
Brinquedo|m|obj|crianca+madeira,crianca+plastico,plastico+jogo,crianca+caixa,bebe+plastico|Pisar descalço dói.
Boneco de neve|m|ser|neve+cenoura,neve+gente,neve+crianca,neve+neve|Vida curta, sorriso fixo.
Lixo|m|mat|plastico+plastico,comida+bacteria,cidade+plastico,plastico+gente|Não existe jogar fora. Fora é aqui.
Remédio|m|obj|quimica+planta,planta+cientista,cha+cientista,cogumelo+cientista,folha+medico|Leia a bula.
Veneno|m|liq|planta+morte,acido+planta,cogumelo+animal,quimica+cobra,planta+doenca,acido+comida|A dose é que manda.
Poção|f|liq|magia+agua,caldeirao+planta,bruxa+agua,caldeirao+cogumelo,bruxa+planta|Muda de cor se ninguém olhar.
Varinha|f|obj|galho+magia,galho+mago,magia+madeira|Galho com diploma.
Máscara|f|obj|papel+gente,papel+festa,fantasma+madeira,tecido+ladrao|Cada um tem algumas.
Cama|f|obj|madeira+sono,casa+sono,algodao+madeira,tecido+sono|Nunca solta a gente de manhã.
Cadeira|f|obj|cama+trabalho|Onde moram as roupas.
Trono|m|obj|cadeira+rei,cadeira+ouro,cadeira+coroa,cadeira+castelo|Cadeira que se acha.
Presente|m|obj|caixa+amor,caixa+festa,caixa+brinquedo,caixa+papel|Chacoalha para ver.
Vara de pesca|f|obj|galho+peixe,corda+peixe,bambu+peixe|Desculpa para ficar em silêncio.
Dado|m|obj|osso+jogo,caixa+sorte,madeira+sorte,jogo+sorte|Seis opiniões.
@Construções
Parede|f|con|tijolo+tijolo,tijolo+cimento,pedra+tijolo,tijolo+pedreiro|De um lado ou de outro.
Casa|f|con|parede+parede|Onde o chinelo mora.
Casa de barro|f|con|casa+barro,casa+sertao,parede+barro,casa+lama|Fresquinha por dentro.
Rancho|m|con|casa+cavalo,casa+boi,casa+vaqueiro,casa+vaca|Café no fogão de lenha.
Iglu|m|con|casa+gelo,casa+neve,gelo+tijolo,neve+parede|Quentinho, por incrível que pareça.
Celeiro|m|con|casa+trigo,casa+fazenda,casa+milho|Cheiro de grão e gato.
Vila|f|con|casa+casa,casa+familia,casa+rua|Todo mundo sabe de tudo.
Cidade|f|con|vila+vila,predio+predio,vila+predio,vila+gente,vila+estrada|Barulho, luz e saudade do mato.
Favela|f|con|vila+montanha,casa+montanha,cidade+montanha|A melhor vista da cidade.
Prédio|m|con|casa+concreto,casa+aco,casa+ceu,parede+concreto,concreto+aco|O elevador está quebrado.
Arranha-céu|m|con|predio+ceu,predio+nuvem,predio+aco,cidade+ceu|Balança um pouquinho lá em cima.
Torre|f|con|parede+ceu,castelo+ceu,tijolo+ceu|Alta e solitária.
Castelo|m|con|casa+rei,torre+torre,casa+pedra,parede+soldado,casa+cavaleiro,torre+parede|Lindo e úmido.
Pirâmide|f|con|deserto+pedra,tumba+deserto,torre+deserto|Milhões de blocos e zero guindaste.
Templo|m|con|casa+marmore,marmore+marmore,casa+silencio,pedra+sabedoria|Fala baixo.
Tumba|f|con|cadaver+pedra,morte+pedra,cadaver+casa,morte+terra|Endereço fixo.
Cemitério|m|con|tumba+tumba,tumba+cidade,tumba+terra,tumba+grama|Silencioso até demais.
Ponte|f|con|madeira+rio,concreto+rio,rio+aco,estrada+rio|Atalho sobre o medo.
Barragem|f|con|parede+rio,concreto+lago,parede+lago,castor+rio|Rio de castigo.
Farol|m|con|torre+mar,luz+mar,torre+luz,luz+praia,torre+praia|Aqui tem pedra, vai para lá.
Moinho|m|con|cata-vento+casa,casa+vento,cata-vento+trigo,torre+vento|Um cavaleiro já brigou com ele.
Escola|f|con|casa+livro,casa+professor,casa+sabedoria,casa+crianca|O sinal demora mais na última aula.
Biblioteca|f|con|livro+livro,livro+predio,livro+silencio,livro+cidade|Psiu.
Hospital|m|con|casa+medico,predio+medico,casa+doenca,predio+doenca,casa+remedio|Sala de espera com TV sem som.
Laboratório|m|con|casa+cientista,predio+cientista,casa+quimica,predio+quimica|Não encosta em nada.
Fábrica|f|con|casa+maquina,predio+maquina,maquina+trabalho,maquina+maquina|Entra matéria, sai barulho.
Usina nuclear|f|con|fabrica+uranio,uranio+predio,radiacao+fabrica,uranio+maquina|Uma chaleira enorme.
Museu|m|con|casa+arte,casa+fossil,predio+arte,predio+fossil,casa+pintura|Não toque. Nem com o olhar.
Prisão|f|con|casa+policia,metal+ladrao,predio+policia,policia+ladrao,casa+ladrao|Tem hora para o sol.
Banco|m|con|casa+dinheiro,predio+dinheiro,dinheiro+dinheiro,casa+ouro|Guarda-chuva só quando faz sol.
Mercado|m|con|casa+comida,dinheiro+comida,predio+comida,loja+comida|Fui comprar pão e gastei cem.
Loja|f|con|casa+roupa,predio+roupa|Só estou olhando, obrigado.
Restaurante|m|con|casa+cozinheiro,predio+cozinheiro,cozinheiro+dinheiro,cozinheiro+mercado|A conta, por favor.
Cozinha|f|con|casa+fogo,casa+panela,casa+fogao,casa+sopa|A festa sempre acaba nela.
Banheiro|m|con|casa+agua,casa+sabao,casa+espelho|A biblioteca particular.
Circo|m|con|casa+palhaco,tecido+palhaco,festa+leao,tecido+festa,festa+animal|Respeitável público!
Zoológico|m|con|cidade+animal,cidade+leao,predio+animal,prisao+animal|Quem está olhando quem?
Estádio|m|con|bola+cidade,bola+predio,futebol+predio,futebol+cidade,futebol+concreto|Vinte mil técnicos gritando.
Aeroporto|m|con|aviao+predio,aviao+cidade,aviao+casa,aviao+estrada|Pão de queijo a preço de ouro.
Porto|m|con|navio+cidade,barco+cidade,barco+praia,navio+praia,navio+casa|Cheiro de partida.
Estátua|f|obj|gente+marmore,artista+pedra,artista+marmore|Paciência olímpica.
Chafariz|m|obj|estatua+agua,cidade+agua,jardim+agua|Moeda dentro, desejo fora.
Rua|f|lug|asfalto+cidade,asfalto+vila,casa+asfalto,cidade+caminho|Golzinho de chinelo.
Estrada|f|lug|asfalto+asfalto,rua+rua,caminho+asfalto,asfalto+terra,roda+terra|Quilômetro 143, pastel bom.
Caminho|m|lug|perna+terra,gente+grama,perna+perna|Fez-se de tanto passar.
Trilho|m|obj|metal+estrada,aco+estrada,metal+caminho,madeira+aco|Dois amigos que nunca se encontram.
@Máquinas e viagens
Máquina|f|maq|metal+ferramenta,ferramenta+energia,engrenagem+engrenagem,metal+energia,roda+metal|Faz sem reclamar. Quase.
Engrenagem|f|obj|roda+dente,maquina+roda,ferramenta+roda|Um dente ajuda o outro.
Cata-vento|m|maq|vento+ferro,vento+madeira,vento+metal|O vento trabalhando de graça.
Turbina|f|maq|cata-vento+metal,cata-vento+maquina,cata-vento+aco|Cata-vento de terno.
Sino|m|obj|metal+trovao,metal+templo,cobre+estanho|Dá para ouvir da outra cidade.
Motor|m|maq|maquina+fogo,maquina+gasolina,maquina+vapor,maquina+explosao|Mil explosõezinhas educadas.
Carroça|f|vei|roda+madeira,cavalo+roda,roda+boi,roda+jegue|Zero a dez em meia hora.
Bicicleta|f|vei|roda+gente,roda+perna,roda+crianca|Ninguém esquece.
Moto|f|vei|bicicleta+motor,motor+roda,bicicleta+gasolina|Capacete!
Carro|m|vei|carroca+motor,moto+moto,maquina+estrada,motor+estrada|Cheira bem por três meses.
Carro de corrida|m|vei|carro+energia,carro+fogo,carro+jogo,carro+carro|Duas voltas e troca o pneu.
Ônibus|m|vei|carro+cidade,carro+familia|Um passinho para trás, por gentileza.
Caminhão|m|vei|carro+caixa,carro+pedra,carro+mercado,carro+metal|No para-choque, filosofia.
Ambulância|f|vei|carro+hospital,carro+medico,carro+doenca|Dá passagem.
Trator|m|vei|carro+fazenda,carro+fazendeiro,motor+fazendeiro,carro+campo|O dono da estrada de terra.
Tanque|m|vei|carro+guerra,carro+armadura,carro+soldado,trator+soldado|Não procura vaga.
Trem|m|vei|trilho+motor,trilho+carro,trilho+vapor,motor+metal,trilho+onibus|Café com pão, café com pão.
Barco|m|vei|madeira+mar,madeira+lago,madeira+agua,arvore+rio,madeira+onda|Madeira que descobriu que boia.
Jangada|f|vei|barco+sertao,madeira+praia,barco+galho,barco+tecido|Vai com Deus e o terral.
Navio|m|vei|barco+aco,barco+metal,barco+oceano,barco+barco,barco+motor|Cidade que balança.
Submarino|m|vei|barco+abismo,navio+abismo,barco+peixe,navio+oceano,navio+agua|Um navio que afunda de propósito.
Avião|m|vei|carro+asa,metal+passaro,motor+asa,passaro+motor,passaro+maquina|Assento do meio.
Helicóptero|m|vei|cata-vento+carro,aviao+cata-vento,beija-flor+maquina,motor+cata-vento|Voa na base do barulho.
Paraquedas|m|obj|tecido+ceu,tecido+aviao,tecido+gravidade,balao+gravidade|Confere duas vezes.
Foguete|m|vei|aviao+espaco,aviao+combustivel-de-foguete,metal+combustivel-de-foguete,motor+combustivel-de-foguete,aviao+estrela,aviao+polvora|Três, dois, um.
Satélite|m|maq|espaco+maquina,espaco+metal,foguete+antena,lua+maquina,espaco+antena|Vê sua casa, mas não liga.
Estação espacial|f|con|satelite+casa,espaco+casa,espaco+astronauta,foguete+casa,espaco+laboratorio|Dezesseis pores do sol por dia.
Disco voador|m|vei|et+foguete,et+aviao,et+nuvem,et+carro|Prometo que não era balão.
Lâmpada|f|obj|vidro+eletricidade,vidro+vaga-lume|Desenho de ideia.
Bateria|f|obj|eletricidade+metal,litio+eletricidade,acido+metal,litio+metal,eletricidade+caixa|Um por cento.
Antena|f|obj|metal+som,metal+ceu,metal+radio,eletricidade+ceu|Mexe um pouco para a esquerda.
Rádio de pilha|m|maq|bateria+som,eletricidade+som,bateria+antena,antena+musica,eletricidade+musica|Futebol no domingo, chiado incluso.
Telefone|m|maq|eletricidade+palavra,radio-de-pilha+gente,som+cobre|Alô? Alô?
Celular|m|maq|telefone+bateria,telefone+computador,computador+mao,telefone+internet|Você provavelmente está dentro de um.
Televisão|f|maq|radio-de-pilha+luz,eletricidade+cinema,radio-de-pilha+olho,luz+antena,filme+eletricidade|Deixa no canal, só faz barulho.
Câmera|f|maq|lente+maquina,luz+caixa,olho+maquina,lente+caixa|Digam xis!
Fotografia|f|obj|camera+papel,camera+gente,camera+familia,camera+luz|Um segundo que não passa.
Filme|m|obj|fotografia+movimento,camera+historia,fotografia+fotografia,camera+movimento|O livro era melhor.
Cinema|m|con|filme+casa,filme+predio,filme+pipoca,filme+cidade|Desliga o celular.
Chip|m|obj|silicio+eletricidade,silicio+metal,silicio+maquina,silicio+cobre|Areia que faz conta.
Computador|m|maq|chip+maquina,chip+chip,chip+eletricidade,maquina+matematica,chip+televisao|Já tentou desligar e ligar?
Código|m|abs|computador+palavra,palavra+matematica,computador+matematica,computador+historia|Funciona. Não mexe.
Internet|f|abs|computador+computador,computador+antena,computador+satelite,celular+celular,computador+teia|Gatos, brigas e receitas.
Videogame|m|maq|computador+jogo,televisao+jogo,computador+brinquedo,televisao+brinquedo|Assopra a fita.
Robô|m|ser|computador+metal,maquina+cerebro,chip+gente,computador+perna|Bip.
Inteligência artificial|f|abs|computador+inteligencia,computador+cerebro,robo+inteligencia,codigo+cerebro,codigo+inteligencia|Às vezes acerta.
Drone|m|maq|robo+passaro,helicoptero+chip,robo+helicoptero,helicoptero+computador,camera+helicoptero|Zumbido com câmera.
Elevador|m|maq|corda+predio,motor+predio,caixa+predio|Silêncio constrangedor vertical.
Fogão|m|maq|maquina+comida,metano+panela,metano+cozinha,metal+cozinha|Um acendedor que nunca funciona.
Geladeira|f|maq|maquina+frio,maquina+gelo,frio+cozinha,eletricidade+frio|Abre, olha, fecha. Repete.
Forno|m|maq|fogo+tijolo,fogo+parede,fogao+caixa,calor+tijolo|Não abre antes da hora.
Ventilador|m|maq|maquina+vento,eletricidade+vento,motor+vento,eletricidade+cata-vento|Fala com ele e vira robô.
Despertador|m|maq|relogio+galo,relogio+som,relogio+manha,relogio+sino|O inimigo.
Máquina do tempo|f|maq|relogio+buraco-negro,maquina+buraco-negro,relogio+foguete|Já volto. Já voltei.
Ferro-velho|m|lug|ferrugem+carro,ferrugem+maquina,lixo+metal,carro+tempo,ferrugem+ferrugem|Peça de tudo que já andou.
@Ideias
Tempo|m|abs|dia+noite,dia+dia,movimento+estrela,ampulheta+gravidade,planeta+movimento|O único que não espera.
Amor|m|abs|gente+coracao,gente+flor,familia+familia,coracao+coracao,mamifero+bebe|Não cabe num quadradinho.
Tristeza|f|abs|gente+chuva,amor+tempo,amor+morte,gente+escuridao|Passa. Mas passa por dentro.
Alegria|f|abs|gente+sol,crianca+brinquedo,crianca+chuva,amor+dia,gente+arco-iris,gente+praia|Contagiosa.
Saudade|f|abs|tristeza+tempo,tristeza+amor,amor+carta,amor+estrada|Não tem tradução. Tem remédio: voltar.
Medo|m|abs|crianca+escuridao,crianca+noite,crianca+trovao,gente+fantasma,gente+tubarao|Só quer te proteger, o exagerado.
Raiva|f|abs|gente+fogo,gente+mosquito,gente+internet|Conta até dez. Onze.
Riso|m|abs|alegria+gente,palhaco+crianca,alegria+alegria|Aquele que faz doer a barriga.
Piada|f|abs|palavra+riso,palavra+palhaco,palavra+alegria,historia+riso|É pavê ou pra comer?
Sono|m|abs|gente+cama,bebe+noite,gente+rede|Só vou fechar o olho.
Sonho|m|abs|sono+gente,sono+ceu,sono+imaginacao,sono+noite,cerebro+noite,sono+sono|Eu estava em casa, mas não era a minha casa.
Pesadelo|m|abs|sonho+medo,sonho+escuridao,sono+medo|Esqueci a prova. E a calça.
Ideia|f|abs|gente+lampada,cerebro+eletricidade,cerebro+luz,cerebro+cerebro|Aparece no banho.
Inteligência|f|abs|cerebro+tempo,macaco+osso,cerebro+livro,macaco+luz,macaco+cogumelo,macaco+estrela|Saber o que não sabe.
Sabedoria|f|abs|inteligencia+tempo,vovo+livro,ideia+tempo,inteligencia+vovo|Inteligência que já errou.
Imaginação|f|abs|crianca+ideia,crianca+nuvem,ideia+arte,ideia+sonho|Um foguete numa caixa.
Palavra|f|abs|som+ideia,gente+papagaio,som+cerebro,gente+fumaca|Sopro que muda tudo.
História|f|abs|palavra+palavra,palavra+tempo,palavra+fogueira,gente+fogueira,vovo+crianca|Era uma vez, e nunca mais parou.
Poesia|f|abs|palavra+amor,palavra+flor,palavra+lua,palavra+musica,palavra+rosa|Palavra que se arrumou para sair.
Mistério|m|abs|noite+historia,sombra+historia,nevoa+casa,historia+escuridao,segredo+noite|Faltou uma peça.
Segredo|m|abs|palavra+silencio,palavra+sombra,palavra+caixa,historia+silencio|Só entre nós e essa mesa.
Notícia|f|abs|historia+cidade,palavra+cidade,historia+dia|Bomba! Você não vai acreditar.
Lei|f|abs|palavra+rei,livro+rei,palavra+justica|Vale para todos. Era para valer.
Justiça|f|abs|lei+gente,lei+sabedoria,lei+espada,rei+sabedoria|Cega, dizem. E devagar.
Poder|m|abs|energia+coroa,energia+dinheiro|Cuidado com quem quer muito.
Trabalho|m|abs|gente+ferramenta,gente+maquina,gente+dinheiro,gente+despertador|Segunda, de novo.
Festa|f|abs|gente+musica,familia+musica,alegria+musica,familia+comida|Leva um refrigerante.
Festa junina|f|abs|festa+fogueira,festa+milho,festa+balao,festa+sertao,festa+inverno|Olha a chuva! É mentira.
Carnaval|m|abs|festa+mascara,festa+rua,festa+verao,festa+cor,festa+samba|Quatro dias que valem um ano.
Natal|m|abs|festa+neve,pinheiro+festa,pinheiro+luz,pinheiro+presente,festa+presente|Uva-passa no arroz: a guerra continua.
Música|f|abs|som+gente,som+amor,som+som,som+matematica,som+passaro|Som com saudade.
Samba|m|abs|musica+tambor,musica+favela|Quem não gosta, já sabe.
Forró|m|abs|musica+sertao,musica+sanfona,danca+sertao,musica+festa-junina|Dois para lá, dois para cá.
Dança|f|abs|gente+samba,musica+movimento,musica+perna|O corpo ouvindo.
Instrumento|m|obj|madeira+som,madeira+musica,metal+musica|Passa a vida pedindo afinação.
Violão|m|obj|instrumento+corda,corda+musica,corda+som,instrumento+madeira|Toca aquela!
Viola|f|obj|violao+sertao,violao+metal,violao+vaqueiro,violao+repentista,violao+aco|Dez cordas e muito chão.
Tambor|m|obj|instrumento+boi,madeira+trovao,instrumento+trovao,instrumento+cabra|Coração de madeira.
Sanfona|f|obj|instrumento+ar,instrumento+vento,instrumento+festa-junina,piano+vento|Respira junto com quem toca.
Piano|m|obj|instrumento+dente,instrumento+elefante,instrumento+caixa,violao+martelo|Oitenta e oito chances de errar.
Arte|f|abs|gente+pintura,pedra+imaginacao,tinta+caverna,artista+artista,tinta+imaginacao|Meu filho de cinco anos faria.
Pintura|f|obj|tinta+tecido,tinta+pincel,tinta+papel,tinta+parede,artista+tinta|Dá um passo para trás.
Desenho|m|obj|lapis+papel,papel+carvao,lapis+crianca,papel+artista|Mão é difícil.
Xilogravura|f|obj|madeira+tinta,madeira+cordel,madeira+arte,faca+arte|Este jogo inteiro foi cortado assim.
Ciência|f|abs|ideia+ferramenta,inteligencia+inteligencia,gente+eclipse,gente+telescopio,gente+microscopio|Perguntar, testar, errar melhor.
Química|f|abs|ciencia+agua,ciencia+fogo,ciencia+pocao,cientista+acido,ciencia+acido,ciencia+oxigenio|Isto aqui, com mais regras.
Matemática|f|abs|ciencia+ideia,ciencia+palavra,inteligencia+dado,ciencia+ciencia,inteligencia+dinheiro|Exata. Infelizmente.
Átomo|m|abs|ciencia+pedra,ciencia+hidrogenio,ciencia+uranio,cientista+microscopio,ciencia+ferro,microscopio+microscopio|Quase todo vazio. Você também.
Jogo|m|abs|crianca+crianca,crianca+dado,alegria+lei,crianca+alegria,crianca+lei|A regra é clara.
Futebol|m|abs|bola+gente,bola+jogo,bola+rua,bola+campo,bola+bola|Foi pênalti.
Xadrez|m|abs|jogo+rei,jogo+castelo,jogo+cavalo,jogo+inteligencia|O cavalo anda em L. L de longe.
Guerra|f|abs|soldado+soldado,rei+raiva,espada+espada,soldado+raiva,raiva+raiva,cidade+raiva|Ninguém ganha essa.
Paz|f|abs|guerra+tempo,guerra+passaro,guerra+amor,silencio+amor,guerra+capivara|Silêncio bom.
Morte|f|abs|vida+tempo,vida+veneno,vida+zero-absoluto,vida+fogo|A vida virando a página.
Doença|f|abs|gente+bacteria,animal+virus,gente+rato,gente+barata|Repouso e canja.
Sorte|f|abs|trevo+gente,gente+meteoro,moeda+agua,moeda+chafariz,gente+estrela|Treina bastante que ela aparece.
Trevo|m|pla|grama+sorte,folha+folha,grama+arco-iris,grama+coracao|Quatro folhas. Conta de novo.
Magia|f|abs|imaginacao+energia,ideia+arco-iris,sonho+energia,aurora+gente,lua+cogumelo,cristal+energia|Ciência que ainda não contou como faz.
Viagem|f|abs|gente+estrada,mochila+gente,gente+trem,mapa+carro|Já estamos chegando?
@Assombrações
Dragão|m|ser|lagarto+fogo,dinossauro+fogo,lagarto+magia,cobra+asa,lagarto+vulcao|Lagartixa com autoestima.
Unicórnio|m|ser|cavalo+arco-iris,cavalo+magia,cavalo+chifre|Rinoceronte bem contado.
Chifre|m|obj|boi+osso,vaca+osso,cabra+osso,boi+raiva|Argumento na testa.
Pégaso|m|ser|cavalo+asa,cavalo+ceu,cavalo+aguia,cavalo+passaro|Não cabe no estábulo.
Fênix|f|ser|passaro+fogo,passaro+cinza,aguia+fogo,passaro+magia|Morre toda segunda, volta toda terça.
Sereia|f|ser|peixe+magia,bailarina+mar,princesa+mar,gente+golfinho|Não vá pela música.
Iara|f|ser|sereia+rio,sereia+selva,sereia+floresta|Mora no fundo do rio e canta melhor.
Saci|m|ser|tornado+crianca,vento+magia,tornado+magia,crianca+magia,ventania+gente|Uma perna, um gorro e a sua chave sumida.
Curupira|m|ser|floresta+crianca,floresta+magia,crianca+selva,saci+floresta|Pés para trás. Boa sorte seguindo.
Boitatá|m|ser|cobra+fogo,cobra+fogo-fatuo,fogo-fatuo+selva,cobra+luz|Cobra de fogo que cuida do campo.
Mula sem cabeça|f|ser|cavalo+fogo,jegue+fogo,jegue+magia,cavalo+fantasma|Solta fogo por onde faltou.
Lobisomem|m|ser|lobo+lua-cheia,gente+lua-cheia,lobo+noite,lobo+magia|Sexta-feira ele não pode.
Mapinguari|m|ser|preguica+selva,preguica+magia,preguica+medo,gorila+selva|Um olho só e a boca na barriga.
Boiuna|f|ser|cobra+rio,cobra+navio,cobra+cobra,cobra+noite|Do tamanho do rio.
Lua cheia|f|ast|lua+lua,lua+luz,lua+noite|Alguém está mudando de forma.
Bicho-papão|m|ser|medo+cama,medo+crianca,medo+noite|Mora embaixo da cama. Paga em dia.
Loira do banheiro|f|ser|fantasma+banheiro,fantasma+espelho,fantasma+escola|Três descargas e um chute na porta.
Casa mal-assombrada|f|con|casa+fantasma,castelo+fantasma,casa+medo,casa+bicho-papao|Aluguel ótimo. Desconfie.
Monstro|m|ser|animal+medo,animal+radiacao,animal+escuridao,animal+raiva,cadaver+raio|Só queria um amigo.
Gigante|m|ser|gente+montanha,monstro+montanha,gente+feijao|Atchim. Desculpa.
Golem|m|ser|barro+magia,pedra+magia,gigante+pedra,barro+gigante|Obedece ao pé da letra. Esse é o problema.
Kraken|m|ser|polvo+monstro,polvo+navio,polvo+gigante,polvo+tempestade|Abraço de oito braços.
Fada|f|ser|borboleta+magia,crianca+asa,flor+magia,vaga-lume+magia|Paga por dente, no câmbio do dia.
Gnomo|m|ser|jardim+magia,jardim+gigante,cogumelo+magia,jardim+estatua|Estava ali ontem?
ET|m|ser|vida+planeta,vida+espaco,vida+marte,gente+marte,disco-voador+gente|Leve-me ao seu líder. Ou a um pastel.
Pedra filosofal|f|obj|alquimista+pedra,alquimista+mercurio,alquimista+enxofre,alquimista+rubi|Chumbo vira ouro e o jogo vira outro.
`); })(typeof window !== 'undefined' ? window : globalThis);
