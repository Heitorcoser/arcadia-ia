/* A história. Uma linha por acontecimento; o guia da escrita fica em estudio/LEIAME.md. */
export const DIAS = String.raw`
# 1 | Segunda | Uma mala e um guarda-chuva a menos
/lugar porta noite
/musica casa
/some
N Um cano estourou no seu prédio. Reforma: catorze dias.
N Você mandou mensagem para um hotel. Quem respondeu foi a sua namorada.
N Shizuka Kanda, 25 anos, mecânica de motos. Respondeu em quatro segundos:
N "Hotel é caro. Tenho um sofá. Não é convite, é lógica."
N São nove e quarenta da noite. Você tinha dito oito.
/entra cruzada jaqueta
@02
@61
? 
- "Duas vezes? Você fez chá pra mim?" | d+2
  @25
  @62
- "Desculpa, o trem atrasou. Devia ter avisado." | r+2
  @101
@01
N Atrás dela tem uma mesa posta para dois. E três recados não enviados na tela do celular.
! O que ela quis dizer com isso?
~o A orelha está vermelha até a ponta.
~m Ela esconde o celular no bolso. A tela ainda está na sua conversa.
~l O olhar vai para a mesa posta e volta correndo.
* "Eu estava te esperando." 
  V Também senti saudade.
  @03
- "Estou brava por causa do chá." 
  @102
- "Quero que você vá embora." 
  @63
/lugar sala noite
/pose bolsos
@64
/item gato
N O gato se chama Parafuso. Ele sobe na sua mala, dá uma volta e deita em cima da sua única camisa limpa.
@103
@104
@05
N "Demais" são duas tigelas exatas, uma com a cebola separada no canto. Você odeia cebola. Você só falou disso uma vez.
? 
- "Você lembrou da cebola." | d+3
  @26
  @65
- Comer tudo e lavar a louça sem falar nada. | r+3
  N Ela seca os pratos ao seu lado. Nenhum dos dois fala. É um silêncio bom.
  @105
- "Tá uma delícia. Sério." | d+2 r+1
  @13
N Quando você volta do banho, tem uma caneca azul do lado da caneca dela. A etiqueta do preço ainda está colada.
/item caneca
@04
N Primeira noite no sofá. O Parafuso ronca. Do quarto, bem baixinho, alguém ensaia "boa noite" umas quatro vezes.

# 2 | Terça | O cabelo e a ferrugem
/lugar sala manha
/musica casa
/some
N Seis e meia. Alguma coisa grande e preta atravessa a sala em silêncio. É o cabelo dela.
/entra bolsos casa
@31
? 
- "Tá linda." | d+3
  @25
  @66
- Virar de costas e estender o pente. | r+3
  S normal: ...
  @106
- "Parece que o Parafuso dormiu aí." | d+1
  @29
  N Mas o canto da boca dela subiu. Você viu.
/pose cruzada jaqueta
@107
@34
/lugar oficina tarde
/musica oficina
/some
N No fim do dia você desce a escada. A oficina cheira a óleo, borracha e café.
O Dona Fumi: Menina, você salvou minha motinho! Quanto eu devo?
/entra bolsos jaqueta
@108
O Dona Fumi: Ela grita com todo mundo. É assim que a gente sabe que ela gostou.
@22
@35
N A moto da Dona Fumi brilha. Lá no fundo, embaixo de um pano, tem outra. Essa não brilha nada.
V E aquela ali?
@67
@109
? 
- "E você, o que quer fazer com ela?" | r+4
  @110
  @111
  @68
- "Eu te ajudo a consertar!" | d+3 r+1
  @112
  V O parafuso mia.
  @28
- "Vender dava uma grana boa." | d-1
  @113
  N Ela cobre a moto de novo, devagar. Você percebe que errou a resposta.
  V Desculpa. O que VOCÊ quer fazer com ela?
  @114
@115
@69
/marca ferrugem
/mini torque roda
/se estrelas>=2
  @116
  @13
/senao
  @117
@27
@70

# 3 | Quarta | Setenta por cento de chance
/lugar sala manha
/musica casa
/entra cruzada jaqueta
@118
V O céu tá limpo!
@119
N Você não levou.
/lugar rua chuva
/musica chuva
/some
N Cinco da tarde. O joelho da Dona Fumi tinha razão.
N Uma jaqueta amarela dobra a esquina correndo, com um guarda-chuva só. E o outro braço todo molhado.
/entra cruzada jaqueta
@09
! Por que ela veio?
~o A orelha está vermelha, e não é de frio.
~m O guarda-chuva está inclinado para o seu lado. O ombro dela está encharcado.
~l Ela confere você inteiro, da cabeça ao pé, antes de gritar.
* "Fiquei preocupada com você."
  V Você fechou a oficina mais cedo?
  @10
- "Vim te dar bronca, só isso."
  @120
  @121
- "Eu estava passando por aqui."
  @122
@71
/mini chuva
@08
/lugar sala chuva
/pose bolsos casa
/musica casa
N Em casa ela joga uma toalha na sua cabeça e esfrega com muita força.
/se estrelas>=2
  @123
/senao
  @72
? 
- Pegar outra toalha e secar o cabelo dela também. | d+3
  N Ela trava. Depois senta no chão, de costas para você, e deixa.
  @23
  @124
- "Seu ombro molhou por minha causa. Troca de roupa, eu faço o chá." | r+4
  @125
  @126
- "Amanhã eu levo o guarda-chuva." | r+2
  @127
  V Eu levo mesmo assim.
  @30
/livre

# 4 | Quinta | Operação nugget
/lugar cozinha
/musica casa
/entra bolsos casa
N Tem fumaça na cozinha. E uma mecânica premiada olhando para o fogão como se ele tivesse ofendido a família dela.
@37
N Na frigideira: doze nuggets. Pretos.
@128
V De propósito.
@73
! O que ela quis dizer?
~o A orelha está da cor da bandana.
~m Atrás dela tem um caderno aberto: "NUGGETS PARA IMPRESSIONAR", sublinhado duas vezes.
~l Ela olha para o lixo, onde já tem outra leva queimada.
* "Eu queria te surpreender e deu errado."
  @74
  V Agora é.
  @26
- "Eu gosto deles assim."
  N Ela morde um. Mastiga. Olha para o horizonte.
  @129
  N Ela cospe na pia.
- "O fogão está com defeito."
  @130
  N Demorou dez minutos para você convencer a mecânica a soltar a chave de boca.
@131
/mini cozinha nuggets
/se estrelas>=2
  @36
  @132
/senao
  @133
  V É uma técnica.
  @51
N Vocês comem no chão da cozinha, direto da frigideira. O Parafuso ganha um sem empanado.
? 
- "Da próxima vez me chama. É mais legal junto." | d+2 r+2
  @134
  N Ela anota no caderno. Você finge que não viu.
- "Eu comeria os pretos também." | d+3
  @25
  @75
/livre

# 5 | Sexta | Cadê o mecânico?
/lugar oficina tarde
/musica oficina
/entra cruzada jaqueta
O Cliente: Boa tarde. Cadê o mecânico?
@135
O Cliente: Não, moça. O MECÂNICO.
@24
N Ela aperta a chave de boca. Dá para ouvir o metal reclamar.
? 
- Esperar. Isso ela resolve. | r+4
  N Você cruza os braços ao lado dela, igualzinho. E fica quieto.
  @136
  @137
  O Cliente: ...Quanto fica o rolamento?
- "A melhor da cidade está bem na sua frente." | d+3 r+1
  @25
  @76
  @138
- "Ô, meu senhor, respeito!" | d+1 r-1
  @139
  @140
N Quarenta minutos depois o cliente sai pedindo desculpa e deixando gorjeta.
@07
V Você nem suou.
@141
/marca respeito
@77
? 
- "Não precisa provar nada pra mim." | r+3
  @52
  @15
- "Quer que eu coloque uma placa com seu nome?" | d+3
  @142
  N No dia seguinte você pinta uma. Ela pendura do lado de dentro, onde só ela vê.
/lugar konbini
/musica casa
/some
N Dez da noite. A fome bate. A konbini da esquina está acesa, e o cartaz na vitrine tem quatro nuggets e um nome de gato.
N Nyan Mart. Fica a quarenta passos da oficina. Ela sabe porque já contou.
/entra bolsos jaqueta
@143
V Pilha.
@144
O Moça do caixa: Shizuka-san! O de sempre?
S flagrada: ...
/pose nuggets jaqueta
@56
! O que ela quis dizer?
~o Vermelha de um lado só. É o lado do caixa.
~m Ela já abriu a caixinha. Com uma mão só. Sem olhar.
~l Está contando os nuggets. São sete. Ela contou de novo.
* "É a minha coisa favorita neste mundo."
  @78
  O Moça do caixa: Eu já sabia.
- "Não gosto de nugget."
  N Ela confirma que sim com a cabeça. De boca cheia.
- "Prefiro os nossos, os queimados."
  @145
N Vocês comem na calçada, encostados na vitrine. A luz da loja deixa tudo dourado, até ela.
@57
V Achei que você nem gostava.
@79
N Seis já foram. Sobrou um. Dois palitos param no ar.
@58
/mini ultimo
/se venceu
  @146
  V Metade?
  N Você parte o nugget em dois. Ela escolhe o pedaço maior. É justo.
/senao
  @147
  N Ela olha para o nugget. Olha para você. Olha para o nugget. Suspira.
@59
? 
- Abrir a boca. | d+4
  N Está quente, crocante e um pouco torto. É o melhor nugget da sua vida.
  @60
- "Assopra primeiro. Deve estar quente." | r+3 d+2
  @148
  N Ela assoprou umas nove vezes.
  @60
- "Faz o barulho da motinho." | d+4
  @51
  @80
O Moça do caixa: Boa noite, Shizuka-san! Até amanhã!
@149
/livre

# 6 | Sábado | O caso do pudim
/lugar sala tarde
/musica casa
/some
N Você abriu a geladeira. Tinha um pudim. Você comeu o pudim.
N Embaixo do pote vazio tem uma etiqueta: "SHIZUKA. NÃO TOCAR. É SÉRIO."
/entra cruzada casa
@38
V Eu posso explicar.
@11
N Ela está passando pano num prato que já está seco. Faz quatro minutos.
V Você tá brava.
@12
! O que está acontecendo?
~o Orelha normal. Hoje não é vergonha.
~m O prato vai quebrar.
~l Ela olha para o calendário. Sábado está marcado: "PUDIM!!!"
* "Esperei a semana inteira por isso."
  @150
  @151
- "Não estou brava." 
  N Ela falou isso duas vezes. Com volume. Você decide não acreditar.
- "Quero terminar com você."
  @81
? O que você faz?
- "Não é bobo. Desculpa, era seu e eu não perguntei." | r+4
  S flagrada: ...
  @152
  N Você já está calçando o sapato. A padaria fecha às seis.
- Sair correndo sem falar nada e voltar com dois pudins. | d+4
  N Você correu. Era o último. Mais um, que a moça da padaria tinha guardado para ela.
- "Era só um pudim..." | d-1 r-2
  @21
  N Trinta minutos de silêncio. Até o Parafuso está do lado dela.
  N Você vai até a padaria. É o mínimo.
/pose pudim casa
N Seis e dez. Dois pudins na mesa. Duas colheres.
@14
@153
@49
? 
- "Sábado que vem eu fico na fila com você." | d+2 r+2
  @23
  @154
- "Escreve maior da próxima vez." | d+2
  @51
/livre

# 7 | Domingo | Não é um encontro
/lugar sala tarde
/musica casa
/entra bolsos jaqueta
V Quer sair comigo hoje? Tipo... um encontro.
@41
N Ela já estava com o sapato bom. Desde o almoço.
/lugar fliperama
/musica festa
@155
@82
/mini hoquei
/se venceu
  @43
  N Vocês jogaram mais quatro. Ela ganhou as quatro. Você acha que ganhou outra coisa.
/senao
  @07
  @156
O Alguém: Ei! Quanto tempo! Você sumiu, hein?
N É uma pessoa do seu trabalho antigo. Vocês conversam dois minutos. Quando você vira, a Shizuka está encarando a máquina de pelúcia com ódio.
@45
! O que ela quis dizer?
~o Um pouquinho vermelha.
~m Já gastou seis fichas na máquina. Não pegou nada.
~l Ela olha para a pessoa indo embora. Depois para você. Depois para o chão.
* "Fiquei com ciúme e estou com vergonha disso."
  V Trabalhou comigo. E me perguntou quem era a moça bonita da jaqueta.
  @25
- "Quero muito essa pelúcia."
  @157
- "Não ligo a mínima."
  @158
? 
- "Era alguém do trabalho. Pode me perguntar essas coisas sempre." | r+4
  @159
  @160
- "Ciúme combina com você." | d+2
  @29
  @83
- Pegar a pelúcia para ela. | d+4
  N Uma ficha. Uma só. O bicho amarelo cai de cara.
  @14
/item pelucia
/lugar rua tarde
/musica ternura
N Vocês voltam a pé. As lojas estão fechando.
@42
/mini mao
N A mão dela está quente. Muito quente. Nenhum dos dois comenta.

# 8 | Segunda | O segredo do Parafuso
/lugar sala tarde
/musica casa
/some
N Você chegou mais cedo. A porta estava aberta. Tem uma voz fininha vindo da sala.
@39 semela
N Você conhece essa voz. Você nunca ouviu essa voz.
/entra bolsos casa
@40
V Desde o "miau, miau".
@15
? 
- "Miau." | d+4
  @26
  N Ela joga uma almofada em você. Erra de propósito.
- "Meu segredo e seu." | r+4
  @161
  N O Parafuso boceja.
@162
@163
V Quanto tempo faz?
@164
@165
? 
- "Eu também vim só por catorze noites." | d+4
  S vergonha: ...
  @30
- "Porque você cuida bem das coisas." | r+3 d+1
  @19
/mini gato
/se estrelas>=2
  @84
/senao
  @166
/livre

# 9 | Terça | Torque errado
/lugar oficina noite
/musica triste
/entra bolsos jaqueta
N A oficina devia ter fechado faz duas horas.
@16
V Aconteceu alguma coisa?
@46
@86
@167
? 
- "Quer conselho ou quer que eu só escute?" | r+5
  @168
  @85
  /marca escutou
- "Todo mundo erra. Relaxa." | d+0
  @169
  V Você tem razão. Desculpa.
- "Conta exatamente como foi." | r+2
  N Ela conta. Conta de novo. Na terceira vez, a voz falha.
@18
! O que ela quis dizer?
~o Pálida. Nada de vermelho.
~m As mãos estão paradas no colo. Abertas.
~l Ela não está fugindo do seu olhar. Só está cansada.
* "Preciso ficar sozinha." 
  N Hoje não tem mensagem escondida. Ela disse o que queria.
- "Insiste mais um pouco."
  N Não. A mão aberta, o olhar parado... Hoje ela disse exatamente o que queria.
- "A culpa é sua."
  N Não. Não tem nada seu aqui. Ela só disse o que queria.
? 
- "Tá bom. Tô lá em cima. Tem sopa, sem pressa." | r+6 d+1
  /some
  N Você sobe. Esquenta a sopa. Apaga a luz forte e deixa só a pequena.
  N Uma hora depois, o sofá afunda do seu lado.
  /lugar sala noite
  /entra bolsos casa
  /musica ternura
  @17
  N Ela encosta a cabeça no seu ombro. Vocês não falam por muito tempo.
  @50
  /marca espaco
- "Não, eu fico aqui com você." | r-3
  @170
  /some
  N Ela sobe sozinha. Você fica olhando para o painel de ferramentas.
  N Mais tarde, você deixa um bilhete na porta do quarto: "Você pediu espaço e eu não dei. Desculpa."
  /lugar sala noite
  /entra bolsos casa
  /musica ternura
  @49
  V Quem exagerou fui eu.
  @171
N No dia seguinte, um cartaz novo na oficina: "CONFERIR O TORQUE. DUAS VEZES. ASS: EU."

# 10 | Quarta | Trinta e oito e meio
/lugar sala manha
/musica casa
/entra bolsos casa
@47
N O termômetro discorda: 38,5.
@172
? 
- "As motos esperam. Eu ligo pros clientes." | r+3 d+1
  @173
  V A Dona Fumi já respondeu: "Se ela descer, eu grito com ela."
  @28
- "Cama. Agora. É lógica, não é convite." | d+4
  @25
  @88
- "O que você precisa? Me diz e eu faço." | r+5
  @174
  V E?
  @175
/mini cha
/se estrelas>=2
  @176
/senao
  @177
/pose bolsos casa
N Ela dorme a tarde toda. Você atende o telefone da oficina e anota tudo, até o que não entende: "barulho de tec tec, mas triste".
/lugar sala noite
/musica ternura
@178
V Trabalhei daqui. O Parafuso ajudou.
@87
@179
? 
- Fazer o barulho da moto com a boca. | d+5
  V Vrum... tec tec tec... vrum.
  @51
  @180
  N Ela dorme em dois minutos.
- "Falta pouco pra ela ligar." | r+2 d+2
  @181
  N Ela dorme segurando a manga da sua camisa.
N Quase dormindo, ela fala. Acha que você não ouve.
@19

# 11 | Quinta | Agora é a sua vez
/lugar sala manha
/musica casa
/some
N Você acorda com a garganta pegando fogo. O teto está girando devagar.
/entra cruzada jaqueta
@48
@89
V Valeu a pena.
@29
N Ela arregaça as mangas. Você já viu essa cara. É a cara que ela faz para motor fundido.
/pose canja casa
@90
@182
? 
- "Você não precisa parar tudo por minha causa." | r+1
  @183
  @184
- "Garantia da vida toda, hein..." | d+4
  @26
  N A canja quase caiu.
- Aceitar a canja e fechar os olhos. | d+2 r+2
  N Tem gosto de gengibre e de alguém que leu a receita quatro vezes.
N Ela lê o manual da Ferrugem em voz alta até você dormir. Faz as vozes dos parafusos.
/lugar sala noite
/musica ternura
N De noite a febre baixou. Ela está sentada no chão, ao lado do sofá, com a testa encostada no seu braço.
@10
@52
/item flores
/livre

# 12 | Sexta | O envelope
/lugar sala manha
/musica casa
/some
/entra cruzada jaqueta
@32
/pose obento jaqueta
@33
N O arroz tem o formato de um capacete. Embaixo dele, um bilhete: "não ria".
/lugar oficina noite
/musica triste
/pose cruzada jaqueta
N De noite, ela aperta o mesmo parafuso da Ferrugem faz dez minutos. Tem um envelope aberto na bancada.
V Aconteceu alguma coisa?
@11
@12
! O que está escondido aí?
~o Vermelha, mas de nervoso.
~m Ela empurra o envelope para baixo de um pano. Dá para ler: "EQUIPE HAYATE RACING".
~l Ela olha para a Ferrugem. Para o troféu. Para você. Nessa ordem.
* "Recebi uma coisa boa e estou com medo."
  @185
- "Estou brava com você."
  @186
- "O parafuso espanou."
  @187
@91
@188
? 
- "Que orgulho! E o que VOCÊ quer?" | r+6 d+1 f:apoia
  @189
  V Quero saber o que você quer. Depois a gente dá um jeito no resto.
  @92
  V Não é, não.
  @54
- "Vou morrer de saudade. Mas vai." | d+4 r+3 f:apoia
  @25
  @190
  V Quase não vale.
  @30
- "Fica. Por mim." | d+1 r-4 f:pediu
  S triste: ...
  @191
  @18
  /some
  N Ela sobe. O envelope fica. Você lê o nome dela impresso, bem grande. Ela lutou muito por aquilo.
  N Meia hora depois você bate na porta.
  V Eu falei com medo. O sonho é seu. Eu quero ver você lá.
  /lugar sala noite
  /entra bolsos casa
  @49
  @93
/musica ternura
@192
@193
/mini torque motor
/livre

# 13 | Sábado | Flores de fogo
/lugar sala tarde
/musica casa
/some
N Fila da padaria, sete da manhã. Dois pudins. Dois casacos. Missão cumprida.
N Hoje tem festival no rio. Você tem um pacote escondido embaixo do sofá. O Parafuso está sentado em cima.
/entra bolsos jaqueta
V Abre.
/pose capacete jaqueta
N É um capacete azul. Do tamanho da cabeça dela você já sabia. Este é do tamanho da sua.
@94
V Se tiver vaga na garupa.
@14
/item capacete2
N Ela fica segurando o capacete por muito tempo.
/lugar festival
/musica festa
/pose bolsos jaqueta
@95
N O plano dura quatro minutos. Depois vocês se perdem, se acham e dividem uma raspadinha azul.
? 
- "Sua língua está azul." | d+3
  @194
  @51
- "Obrigado por estes dias." | r+3 d+1
  @195
- Ficar olhando para ela em vez do plano. | d+3
  @06
  V É que você está feliz.
  @25
/musica ternura
/some
/fogos
N O primeiro estoura. O rio inteiro fica dourado.
/entra bolsos jaqueta
@44
! Do que ela estava falando?
~o Vermelha. Azul. Vermelha. Depende do foguete.
~m Ela achou a sua mão sem olhar.
~l Ela não estava olhando para o céu.
* "De você."
  @03
  N Ela não solta a sua mão.
- "Dos fogos."
  @196
- "Da raspadinha."
  @197
N Falta o último, o maior. O barulho cobre tudo.
@20 abafada
? Você ouviu?
- "Ouvi." | d+5 r+1 f:ouviu
  @15
  V Não vou esquecer.
  @30
- "O barulho... o que você disse?" | d+2
  @21
  @96
  N Você ouviu. Mas ela vai querer dizer de novo, do jeito dela.
- "Eu também." | d+6 r+2 f:ouviu
  S flagrada: ...
  @198
  N Foi o "tá" mais bonito que você já ouviu.
/semfogos

# 14 | Domingo | Antes do sol
/lugar oficina noite
/musica ternura
/entra bolsos jaqueta
N Três e meia da manhã. Hoje a sua mala volta para casa.
/se moto>=60
  N A Ferrugem está embaixo da luz. Vermelha. Inteira.
  @199
  ? 
  - "É sua. Você liga." | r+3
    N Ela segura a chave com as duas mãos.
  - "Juntos?" | d+3
    N Ela coloca a sua mão em cima da dela.
  /mini partida
  @54
  /ir farol
/senao
  N A Ferrugem está embaixo da luz. Faltam o escapamento, o para-lama e uma porção de paciência.
  @200
  ? 
  - "Então falta. Não quer dizer que acabou." | r+3 d+2
    @181 flagrada
    @97
  - "Eu volto toda noite até ela ligar." | d+4
    @25
    @30
  /ir garagem

# farol
/lugar mirante
/musica final
/some
N A estrada sobe pelo mar. Ela dirige. Você segura firme. Ela não reclama nem uma vez.
N O farol apaga bem na hora em que o céu acende.
/entra bolsos jaqueta
@98
@99
V E você grita com todo mundo.
@51
/desfecho

# garagem
/lugar sala manha
/musica final
/entra bolsos casa
N O sol nasce na janela da sala. Dá para ver um pedacinho do mar, se você ficar na ponta do pé.
@201
/desfecho

# morar
@202
V Acabou.
@100
V Não é convite?
S carinhosa: ...
@203
@53
? 
- "Quero." | d+2
  @54
- "Quero. Mas eu escolho o sofá novo." | d+2 r+1
  @51
@204
@55
N Deu.
/fim morar

# equipe
@205
@206
V Eu vou estar na primeira corrida. De capacete azul.
@54
@207
@19
V Você já disse isso uma vez.
@208
N Ela põe uma chave na sua mão. É da casa.
@209
V Vai lá. E vê se volta cedo.
@210
@55
/fim equipe

# cedo
@202
V Acabou.
@211
@212
N Ela aponta para o próprio peito, com a chave de boca.
? 
- "Sem pressa. Sábado tem pudim?" | r+3
  @28
  @154 alegre
- "Posso voltar pra terminar a Ferrugem?" | d+2
  @23
  @213
@34
N Na escada, você ouve a porta abrir de novo.
@01
N A caneca azul continua do lado da dela.
/fim cedo

# dentes
@214
V Está.
@215
V O quê?
@216
@53
? 
- Desfazer a mala. | d+2
  N O Parafuso deita na sua camisa limpa. De novo.
- "Isso é lógica ou é convite?" | d+3
  @217
@55
N No banheiro tem duas escovas de dente. A azul está ali desde o primeiro dia.
/fim dentes

# parafuso
/some
N Você faz a mala. Fecha a mala. A mala mia.
N Você abre a mala. O Parafuso está dentro, em cima da camisa. Ele não vai sair.
/entra cruzada casa
@218
V Todas?
@219
@220
@39
N Ela está falando com o gato. Você acha que ela está falando com o gato.
@40
V Eu moro aqui, pelo visto.
@51
@55
/fim parafuso
`;

/* Noites livres: cada lugar tem quatro encontros, em ordem. */
export const LIVRES = {
  oficina: { nome: 'Consertar a Ferrugem', onde: 'Oficina', ic: 'moto', cenas: [String.raw`
/lugar oficina noite
/musica oficina
/entra bolsos jaqueta
@221
/mini torque roda
@27
@222`, String.raw`
/lugar oficina noite
/musica oficina
/entra bolsos jaqueta
@223
V Seu avô ficou bravo?
@224
/mini torque motor
@28`, String.raw`
/lugar oficina noite
/musica oficina
/entra cruzada jaqueta
@225
V Uma... chave.
@226
/mini torque roda
@13`, String.raw`
/lugar oficina noite
/musica ternura
/entra bolsos jaqueta
N Ela lixa o tanque em silêncio. Aparece vermelho por baixo da ferrugem.
@227
/mini torque motor
@52`] },
  cozinha: { nome: 'Cozinhar com ela', onde: 'Cozinha', ic: 'panela', cenas: [String.raw`
/lugar cozinha
/musica casa
/entra bolsos casa
@228
/mini cozinha omelete
@13
@229`, String.raw`
/lugar cozinha
/musica casa
/entra bolsos casa
@230
/mini cozinha guioza
@07
N O mais feio era o dela. Ela lavou a louça assobiando.`, String.raw`
/lugar cozinha
/musica casa
/entra bolsos casa
@231
V Pão de queijo.
@232
/mini cozinha pao
@36`, String.raw`
/lugar cozinha
/musica ternura
/entra bolsos casa
N Vocês já nem combinam. Ela estica a mão, você passa o sal.
/mini cozinha omelete
@52
@15`] },
  gato: { nome: 'Ficar com o Parafuso', onde: 'Sofá', ic: 'gato', cenas: [String.raw`
/lugar sala noite
/musica casa
/entra bolsos casa
@233
/mini gato
@28`, String.raw`
/lugar sala noite
/musica casa
/some
N O Parafuso traz uma meia sua. Solta no seu pé. Espera pagamento.
/mini gato
/entra bolsos casa
@234
@23`, String.raw`
/lugar sala chuva
/musica ternura
/entra bolsos casa
N Chove. O Parafuso se estica até encostar em vocês dois ao mesmo tempo.
/mini gato
@235
@30`, String.raw`
/lugar sala noite
/musica ternura
/entra bolsos casa
V Miau.
@236
N O Parafuso olha para vocês como quem adotou dois humanos.
/mini gato
@51`] },
  passeio: { nome: 'Dar uma volta', onde: 'Rua', ic: 'rua', cenas: [String.raw`
/lugar rua tarde
/musica casa
/entra bolsos jaqueta
@237
N A esquina ficou a trinta quarteirões dali.
/lugar fliperama
/musica festa
/mini hoquei
/se venceu
  @43
/senao
  @07`, String.raw`
/lugar rua tarde
/musica casa
/entra bolsos jaqueta
O Dona Fumi: Que casal bonito!
@03
O Dona Fumi: Falei do casal de gatos ali no muro, minha filha.
@25
@15`, String.raw`
/lugar rua chuva
/musica chuva
/entra cruzada jaqueta
@238
V Esqueceu o outro?
@239
/mini chuva
@30`, String.raw`
/lugar fliperama
/musica festa
/entra cruzada jaqueta
@240
/mini hoquei
@51`] },
  espaco: { nome: 'Deixar a noite para ela', onde: 'Quarto', ic: 'livro', cenas: [String.raw`
/lugar sala noite
/musica ternura
/some
N Hoje ela tem ligação com a Mika, a melhor amiga. Duas horas de fofoca atrás da porta fechada.
N Você lê um livro no sofá. De vez em quando dá para ouvir uma gargalhada.
/entra bolsos casa
@241
@28`, String.raw`
/lugar sala noite
/musica ternura
/entra bolsos casa
@242
V Beleza. Fone no ouvido. Boa sorte com o motor.
@243
V Só isso.
N Meia-noite. Um copo d'água aparece do seu lado.
@19`, String.raw`
/lugar sala noite
/musica ternura
/some
N Ela saiu para correr de kart com as amigas. Voltou às onze, com um troféu de plástico e a voz rouca.
/entra cruzada jaqueta
@07
@244`, String.raw`
/lugar sala noite
/musica ternura
/entra bolsos casa
N Cada um no seu canto do sofá, cada um com seu livro. Os pés se encontram no meio.
@52`] },
};

export const FINAIS = {
  morar: ['Deu pra ouvir', 'Ela disse. Com todas as letras.', 'mirante'],
  equipe: ['Box número 7', 'O sonho dela tem lugar para dois.', 'mirante'],
  dentes: ['Duas escovas de dente', 'A moto não ficou pronta. Que bom.', 'sala-manha'],
  cedo: ['Vê se volta cedo', 'Sem pressa também é um jeito de gostar.', 'sala-manha'],
  parafuso: ['A decisão do Parafuso', 'Nesta casa quem manda tem bigode.', 'sala-manha'],
};
export const DICAS = {
  morar: 'Termine a moto e ganhe o coração dela.', equipe: 'Dê força para o sonho dela e saiba escutar.',
  dentes: 'Ganhe o coração dela, mas deixe a moto para depois.', cedo: 'Nem toda história tem pressa.', parafuso: 'Conquiste o dono da casa. O de quatro patas.',
};
