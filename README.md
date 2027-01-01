# ARCÁDIA·IA — Jogos criados por IA

Uma plataforma de jogos para navegador em que **todos os jogos são criados por inteligência artificial**. Cada jogo tem nome, gênero, subgênero, descrição, ficha técnica e uma **nota em estrelas** dada por quem joga. A nota fica salva no navegador e pode ser exportada ou importada em JSON.


## ▶️ Jogue agora

### **[heitorcoser.github.io/arcadia-ia](https://heitorcoser.github.io/arcadia-ia/)**

Abre direto no navegador, no computador ou no celular. Não precisa instalar nada.

| Aparelho | Como instalar |
|---|---|
| 📱 **iPhone e iPad** | Abra **[o site](https://heitorcoser.github.io/arcadia-ia/)** no **Safari** → toque em **Compartilhar** (quadrado com a seta para cima) → **Adicionar à Tela de Início** → **Adicionar**. Abre em tela cheia como um app e os jogos já abertos funcionam sem internet. |
| 🤖 **Android** | **[Baixar ArcadiaIA.apk](https://github.com/Heitorcoser/arcadia-ia/releases/latest/download/ArcadiaIA.apk)** (permita "apps desconhecidos"), ou abra o site no Chrome e toque em **Instalar**. |
| 🪟 **Windows** | **[Baixar ArcadiaIA-Setup.exe](https://github.com/Heitorcoser/arcadia-ia/releases/latest/download/ArcadiaIA-Setup.exe)** (se o Windows avisar, clique em "Mais informações" → "Executar assim mesmo"). |
| 🛠️ **Criar jogos** | **[Arcádia Studio](https://heitorcoser.github.io/arcadia-ia/studio/index.html)**: monte jogos 3D ou de código e publique para todo mundo. |
| 🖼️ **Criar molduras** | **[Studio de molduras](https://heitorcoser.github.io/arcadia-ia/studio/molduras.html)**: crie a moldura da sua foto de perfil no formato certo (anel, peças prontas, emojis e imagens suas), use no perfil ou publique no Marketplace. Funciona no celular. |

> **Por que o iPhone não tem arquivo para baixar?** A Apple só deixa instalar apps pela App Store. Por isso, no iPhone a Arcádia é um *app web instalável* (PWA): mesmo ícone, tela cheia e atualização automática, sem loja.

## Menu, Amigos e Mensagens

- **`menu.js` + `menu.css`**: a barra de áreas (na lateral no computador, embaixo no celular), a gaveta dos três traços, a faixa de amigos da página inicial e a tela Amigos. Cada parte do `index.html` diz em que tela aparece com `data-em`; o começo do `menu.js` explica como pôr uma área nova.
- **Celular**: as regras ficam no fim do `menu.css` (em pé até 620 px, deitado até 500 px de altura). O que abre por cima (ficha, jogo, perfil, conta) avisa `ArcadiaMenu.folha`, para o voltar do celular fechar isso antes de sair do site.
- **`mensagens.js`**: junta o que aconteceu na conta. Os textos dos avisos do servidor ficam em `AVISOS`.
- **Pessoas por idade**: pelo nome, cada um só acha gente da própria faixa (até 12, 13 a 17, 18 ou mais). Outra faixa, só pelo código de amigo. Quem separa é o servidor; com um servidor antigo o site não sugere ninguém e só aceita o código.

## Grupos de jogos

- **`grupos.js`**: a tela Grupos do menu (lista, busca, criar), a página do grupo, o editor e as janelas. Usa as cores, fundos e letras do perfil (`ArcadiaPerfil.pecas`). Link de um grupo: `#grupo=ID`.
- **Quem faz o quê**: o dono muda tudo; a equipe (até 10) liga os próprios jogos; membro só participa. Cada jogo fica em um grupo por vez. Os limites ficam em `GRUPO`, no `Code.gs`.
- **Foto e banner** só aparecem para os outros depois da verificação automática. Com um servidor antigo, a tela diz que os grupos chegam em breve.

## Novidades

Os textos da página de novidades ficam em **`novidades.txt`** (o guia está no começo do arquivo). Jogos novos e a atualização atual de cada jogo já entram sozinhos, a partir de `jogos.js`. Para conferir antes de publicar: `node novidades.js`.

## Jogos

| Jogo | Gênero | Subgênero | Duração |
|---|---|---|---|
| **Programar com o Dog** | Educativo | Aprender a programar, do zero até o próprio jogo | Lições de 3 a 10 min |
| **Pavio Curto** (12+) | Estratégia | Duelo de sorte e cálculo na mesa, com itens | 3 a 10 min |
| **Não É Que Eu Goste de Você!** (12+) | Romance | História com escolhas e minijogos | 14 dias de história |
| **Último a Sair** | Terror | Sobrevivência num shopping gigante, em primeira pessoa | Sem fim (dias de 15 min) |
| **Kyonara** | Plataforma | Fases, minijogos e boss em preto e branco | Uns 15 min |
| **Maré Dourada** | Esporte | Surfe em 3D, com tubos e ondas gigantes | Livre (sem fim) |
| **Noite em Claro** | Terror | Sobrevivência em casa, em primeira pessoa | 12, 22 ou 42 min por noite |
| **Corujão: Simulador de Lan House** | Simulação | Gestão de lan house dos anos 2000 | Várias horas |
| **O Avesso da Escola** | Quebra-cabeça | Minijogos de ciência, matemática e religiões (educativo) | Várias horas |
| **Quase Infinito** | Sandbox | Combinar elementos (alquimia sem fim) | Sem fim |
| **Four Nights in Forest** (14+) | Terror | Sobrevivência em primeira pessoa (série FNIF) | Noites de 4–6 min |
| **Escuridão** (16+) | RPG | RPG de chefões e história (estilo Undertale) | Cerca de 2 horas |
| **Xeque na IA** | Estratégia | Xadrez contra inteligência artificial (com treinador) | Partidas de 5 a 30 min |
| **Ball Fight** | Ação | Luta de bolas com física (PvP, ranqueada e sandbox) | Lutas de 30 s a 1 min e meio |
| **A Escolha** | Simulação | Simulador de vida em escolhas (estilo BitLife) | Uma vida em 10–30 min |
| **Hospital Vida Plena** | Simulação | Gestão hospitalar e raciocínio clínico (educativo) | Livre (sem fim) |
| **Tudo Pode** ⭐ Pro | Sandbox | Mundo aberto aleatório (faça qualquer coisa) | Livre (sem fim) |
| **Baía Neon** | Ação | Mundo aberto (direção e perseguição) | Livre (missões de 2–6 min) |
| **A Casa Que Lembra** | Terror | Terror Psicológico | 15–25 min |
| **Arena dos Desejos** | Party Game | Sandbox de Palavras | Partidas de 4 min |
| **GONGO! O Show das 6 Provas** | Party Game | Party Royale (show de eliminação) | Temporadas de 7–9 min |
| **Detetive** | Dedução Social | Ladrões, detetives e clones | Partidas de 3–5 min |
| **Roube um Emoji** | Tycoon | Coleção e roubo | Sem fim (progresso salvo) |
| **Sete Noites na Neve** | Sobrevivência | Sobrevivência no frio | 20–30 min |
| **MADANG! Festival dos Jogos Coreanos** | Party Game | Party Royale (brincadeiras tradicionais coreanas) | Festivais de 6–8 min |
| **Roleta de Chefões** | Ação | Boss Rush roguelite | Runs de 8–14 min |
| **Defesa da Feira** | Estratégia | Tower Defense | Mapas de 12–25 min |
| **Gol de Placa** | Esporte | Futebol arcade | Partidas de 2–6 min |
| **Laboratório dos Elementos** | Simulação | Sandbox de química (educativo) | Livre |
| **Ladeira Abaixo** | Corrida | Carrinho de rolimã (física) | Corridas de ~1 min |
| **Zona Quente** | Tiro em primeira pessoa | FPS tático de domínio de pontos | Partidas de até 15 min |
| **Labirinto Maluco** | Obby | Corrida em labirinto com poderes | Corridas de 4–7 min |
| **Funil faminto** | Arcade | Crescer engolindo (você é o tornado) | Partidas de 1–3 min |
| **Raio certeiro** | Arcade | Descer a tempestade (você é o raio) | Níveis de 15–25 s |
| **Lanterna do Abismo** | Quebra-cabeça | Luz e espelhos no fundo do mar | Níveis de 1–3 min |
| **Losters: Perdido** | RPG | RPG de batalhas por turno (estilo Undertale) | Várias horas (18 fases) |

### Não É Que Eu Goste de Você!
Catorze dias morando com a Shizuka, 25 anos, mecânica de motos e tsundere. Ideia de Heitorcoser.

- **Traduza o que ela diz:** as respostas mostram se você entendeu o que ela quis dizer, e o Dicionário guarda as falas
- **12 minijogos e 5 finais**, com noites livres para escolher o que fazer
- **Falas em japonês** com legenda em português. Voz テスト女性3, de kay, feita no Fish Audio. Fala sem áudio aparece só em texto
- **Pôr ou trocar vozes:** arquivos em `som/voz/` e a lista em `js/gravadas.js` (passo a passo em `estudio/LEIAME.md`)
- **Como foi feito:** `js/roteiro.js` é a história, `js/motor.js` a conversa, `js/palco.js` a personagem e os cenários, `js/minis2.js` e `js/minis3.js` os minijogos

### Kyonara
Um menino de palito que anda sempre reto, do quintal até a lua, em preto e branco. Ideia de Heitorcoser.

- **Oito fases:** Quintal, Padaria, Praia, Trem, Parque, Lua, Noite e a Borracha, com um minijogo em cada lugar
- **Até 4 pessoas online**, por código ou sala pública, com nomes sorteados (ninguém digita texto)
- **Falas em japonês** com legenda em português. Os textos ficam em `js/falas.js`
- **Trocar a voz:** ponha os arquivos `01.mp3` a `40.mp3` em `som/voz/` e mude `CREDITO_VOZ` em `js/falas.js`
- **Como foi feito:** `js/caneta.js` é a caneta, `js/anda.js` é a caminhada, `js/fases.js` são as fases, e `estudio/` faz músicas, efeitos e a voz reserva

### Maré Dourada
Surfe em 3D numa praia de fim de tarde. Ideia de Heitorcoser.

- **Onda numa peça só:** a água sobe a parede, o lábio cai, o tubo abre e a espuma explode. O mar é uma conta do tempo, igual para todo mundo na sala
- **Prancha com peso:** quatro pranchas, dez desafios, batidas, aéreos, tubo, duck dive e skimboard
- **Caldo de verdade:** a correnteza joga o corpo, a cordinha puxa e a câmera mergulha junto
- **Tutorial:** 11 passos que ensinam surfando, no toque ou no teclado, com câmera lenta para quem está sozinho. Abre sozinho só para quem nunca jogou
- **Jogo antigo:** `antigo/index.html` é a versão 1.4 guardada como era, com salas online próprias
- **Como foi feito:** `js/jogo.js` é o jogo, `js/surfista.js` são os bonecos e `js/perfil.js` o perfil das ondas, os dois gerados pelos arquivos de `estudio/`

### Pavio Curto
Mesa em 3D com cara de xilogravura: um canhão, cargas misturadas e velas. Ideia e regra do tiro de Heitorcoser.

- **A regra:** vazia nas suas velas, joga de novo. Vazia nas de outro, vem o troco: um tiro nas suas, e a vez passa
- **Onze itens**, seis rivais, mesa de até quatro e tutorial jogável
- **Online de 2 a 4:** todos os aparelhos trancam as cargas juntos, então nem quem abriu a sala sabe a ordem. Se alguém cai, a mesa espera; se cai quem abriu, outro assume
- **Como foi feito:** `js/regras.js` é o jogo sem desenho, `js/junto.js` e `js/cripto.js` o sorteio online, `js/rede.js` a sala, `js/cena.js` e `js/direcao.js` o que se vê. `estudio/` refaz modelos, sons e músicas

### Último a Sair
Terror em 3D: sobreviver num shopping abandonado de três andares, contando os dias. Ideia de Heitorcoser.

- **Shopping inteiro aberto:** 281 lojas, praça de alimentação, banheiros e bebedouros, com quase todo móvel solto para carregar
- **Base:** gire, tombe, empilhe e pregue. Elas escalam, então base sem teto não segura ninguém
- **Três criaturas:** Tateante (cega, segue som e cheiro), Sacola (só anda sem ninguém olhar) e Imitador (usa o rosto de um jogador)
- **Celular:** joguinhos, planta, vídeos, sites e o Criaturas de ficção, com pistas de verdade
- **Até 6 pessoas** no mesmo shopping. Quem abre a sala simula tudo e guarda a base
- **Como foi feito:** `js/sim.js` e `js/outras.js` são as regras sem desenho, `js/predio.js` e `js/mundo.js` desenham, e `estudio/tudo.sh` refaz planta, móveis, luz e texturas

### Noite em Claro
Terror em 3D: uma noite inteira acordado sem acordar a família. Ideia de Heitorcoser.

- **Família que escuta:** cada passo, porta e gerador faz barulho de verdade, e eles procuram, conferem a cama e lembram
- **Noite de tarefas:** sede, fome, tédio, sono, banheiro e chatice, dois geradores, câmeras e chamadas de spam
- **Fugir de casa:** manequim na cama, rua com carros, vendinha, casa do amigo e o tio de viatura
- **7 finais, 4 níveis e até 4 pessoas** na mesma casa
- **Como foi feito:** `js/sim.js` é a noite sem desenho nenhum, `js/mundo.js` desenha, e `estudio/` constrói tudo: `casa.py` (casa e luz), `gente.py` (bonecos), `sons.py`, `vozes.py` e `musica.py`

### Corujão: Simulador de Lan House
Gestão em 3D: uma lan de bairro que começa na garagem da vó, em 2004. Ideia de Heitorcoser.

- **Loja viva:** cada cliente anda, faz fila, paga, joga, reclama, come e deixa recado
- **Montar tudo:** 38 móveis, pisos, paredes, internet, energia e as peças de cada PC
- **Consertar com o dedo:** cinco defeitos de computador e o quadro de luz
- **Histórias:** dez fregueses, quatro épocas, corujão com RG na porta e campeonatos
- **Como foi feito:** `js/sim.js` é a loja sem desenho nenhum, `js/cena.js` desenha, `estudio/` esculpe os modelos (`node estudio/monta.mjs`) e grava os sons (`node estudio/sons.mjs`)

### O Avesso da Escola
Jogo educativo difícil: uma escola com nove andares escondidos embaixo. Ideia de Heitorcoser.

- **30 minijogos** com 4 níveis cada, e nenhum é prova disfarçada: a ideia se aprende mexendo nela
- **Andar dos jogos:** sementes, sorte falsa, números que dão a volta e terreno feito de ruído
- **120 fichas e 184 curiosidades**, marcadas como fato, hipótese ou curiosidade, com fonte
- **Religiões** com o mesmo espaço e o mesmo respeito, em ordem alfabética

### Quase Infinito
Jogo de combinar elementos, com figuras no estilo da xilogravura de cordel. Ideia de Heitorcoser.

- **Onze começos:** fogo, água, terra, frio, calor, vento, hidrogênio, carbono, oxigênio, silício e ferro
- **1.244 descobertas** com receita própria, todas alcançáveis a partir dos onze, com os 118 elementos da tabela periódica
- **Invenções:** a dupla sem receita ganha nome e desenho na hora. São 712.195 resultados em uma mistura e cerca de 387 milhões em duas
- **Encomendas, 40 conquistas** e 36 ditados populares
- **70 segredos**, lendas, tabela periódica para completar e palavras escondidas na busca
- **Como foi feito:** `js/dados*.js` guarda as receitas, `js/gramatica.js` inventa os nomes e `js/gravura.js` corta as figuras

### Four Nights in Forest
Terror 3D em primeira pessoa, o primeiro da série FNIF. Ideia de Heitorcoser.

- **O emprego:** vigiar a Torre 1 da Serra do Breu por quatro noites, em junho de 1987, até as seis da manhã
- **A bateria** alimenta a luminária, a lanterna e a trava do alçapão. Quando acaba, é preciso descer e ligar o próximo gerador
- **Sete ameaças**, cada uma com seu jeito de vir e de escapar: Escora, Rastro, Olheira, Compadre, Guará-Cego, mariposas e a Torre 2
- **Quatro noites** com clima próprio: céu limpo, neblina, tempestade e lua vermelha
- **Oito folhas** do antigo vigia, um final verdadeiro e o modo Pesadelo
- **Como foi feito:** `estudio/` guarda os programas que esculpem os bichos, pintam as texturas e criam os sons

### Escuridão
RPG de chefões em pixel art sobre luto, para 16 anos ou mais. História de Heitorcoser.

- **A história:** Yuta perdeu Yakamatsu e não sai do quarto há dois meses. Ele atravessa a própria escuridão para escrever a última página do diário. No fim, a amiga Kazumira Satõ ajuda ele a pedir ajuda
- **Três almas** para trocar no meio da luta: Força investe, Determinação atira e Esperança defende
- **Sete chefes difíceis**, sem poupar ninguém; quem perde continua da mesma luta
- **Três dificuldades:** Fácil, Normal e Difícil mudam o dano, a velocidade dos ataques e a vida dos chefes; dá para trocar no meio do jogo. O Pesadelo tem a dificuldade dele
- **Sete lugares** com enigmas, conversas, páginas perdidas e uma gata escondida
- **Diário completo** com 22 páginas
- **Arte e som próprios:** desenhos de traço torto feitos por código, mais de 25 músicas e efeitos com sons de objetos
- **Aviso de conteúdo:** fala de morte, luto, doença e depressão, e mostra uma crise forte; há uma tentativa de suicídio, que não aparece na tela. O contato do CVV (188) aparece no começo e no fim

### Xeque na IA
Xadrez contra a IA que você escolher, com um treinador para quem está começando.

- **Contra uma IA:** cole a sua chave de API (Groq, OpenRouter, Gemini, OpenAI ou outro provedor compatível) e escolha o modelo. A chave vai direto do aparelho para o provedor; só fica salva no aparelho se a pessoa marcar "Lembrar"
- **Contra o robô:** três níveis, sem chave
- **Duas pessoas** no mesmo aparelho
- **Treinador:** dicas em dois passos, aviso antes de um lance ruim, peças em perigo marcadas e voltar lances
- **Vantagem:** o adversário pode jogar sem uma torre ou sem a dama
- **Claude x Qwen:** a partida real que deu origem ao jogo, para assistir

### A Escolha
Simulador de vida em 2D com escolhas em balões, inspirado em BitLife. Grátis para todos; os planos Pro e Pro Max só liberam extras.

- **Onde nascer:** 26 países, na favela, na roça ou na cidade grande, cada lugar com situações e empregos próprios
- **Países e idiomas:** aprender idiomas, emigrar com visto ou sem documentos e ganhar cidadania
- **255 situações de escolha** em balões, de bebê a idoso
- **66 carreiras e 294 cargos:** de médico e juiz a MC, peão de rodeio e presidente da República
- **PM e BOPE:** concurso, academia, carta lacrada e o Curso de Operações Especiais em três fases
- **Cinco facções inventadas:** do Novato ao Chefão, com serviços, guerras e batidas policiais
- **Crimes, bullying, julgamentos e prisão**, com fugas e condicional
- **Amor e família:** namoro, casamento, filhos, netos e continuar a vida como seu filho
- **Casas, carros e viagens:** do barraco à ilha particular, de avião, trem, metrô, carro ou navio
- **Minijogos 2D:** tiro ao alvo, fuga, cofre, prova e racha
- **8.131 finais** no Livro de Finais

**Pro:** escolher talento, carreira dos sonhos, onde nascer, família e aparência, segunda chance e 3 vidas salvas. **Pro Max:** máquina do tempo, Modo Deus, dois talentos, nascer na realeza, dicas de finais e 10 vidas salvas.

Todos os nomes de facções, empresas e redes sociais são inventados.

### Tudo Pode ⭐ (plano Pro)
Sandbox de mundo aberto, visto de cima ou em 3D: uma cidade nova a cada vida, e você pode fazer qualquer coisa. Só para quem tem o plano Pro ou Pro Max (o Pro Max ganha o disco voador).

- 🎲 **Aleatório**: a cidade, o começo da sua vida (12 tipos) e as situações do dado do destino (30) mudam sempre
- 🏙️ **32 lugares e 28 carreiras**: Fundação C.O.F.R.E. de anomalias, hacker no 0xCaverna, StarDEV, streamer na LiveZão, banco, polícia, bombeiro, Lua, prefeitura e muito mais
- 😭 **Hacks de mentirinha**: invada a live de um streamer fictício até ele chorar, ou roube o menu de trapaças da StarDEV
- 🚗 **Carros e polícia**: dirija qualquer carro, fuja de até 5 estrelas e cave um túnel na prisão
- 🏛️ **Prefeito**: leis como chuva de pizza, Dia do Pato e noite eterna
- 📺 **Lives** com chat que reage ao que você faz pela cidade
- 🧊 **Modo 3D**: a mesma cidade em 3D, com câmera atrás de você (arraste a tela para girar)
- 🏠 **Casas e negócios**: compre casas e prédios, decore, alugue, seja dono de lugares e assalte casas pela cidade

Todos os nomes de empresas, streamers e marcas são inventados.

**Controles:** `WASD` anda (`Shift` corre) · `E` ação · `F` carro · `C` celular · arrastar a tela gira a câmera no 3D · no celular, analógico e botões

### Losters: Perdido
RPG em pixel art inspirado em Undertale e Deltarune, feito por Heitorcoser (versão de navegador do repositório heitorcoser/losters).

- ❤️ **Batalhas**: LUTAR, AGIR, ITEM ou POUPAR, e desviar com a ALMA
- 🛤️ **3 rotas**: Pacifista, Neutra e Genocida
- 🐉 **Dragão parceiro** que evolui e grupo com Kai e Luna
- 🗺️ **18 fases** em 2 capítulos
- 👥 **Co-op online** de 1 a 4 jogadores

**Controles:** setas/`WASD` andam · `Z`/`Enter` confirmam · `X`/`Esc` cancelam · no celular, analógico e botões A e B

### Lanterna do Abismo
Quebra-cabeça calmo para celular, no fundo do mar: você é um peixinho-lanterna e acorda as criaturas que dormem no escuro.

- 🐚 **Conchas-espelho**: um toque gira a concha e muda o caminho da luz; as de coral rosa estão presas
- 💎 **Cristais**: deixam a luz passar e também a refletem, e ela vira duas
- 🪼 **Águas-vivas**: pintam a luz de azul, rosa ou verde; cada criatura só acorda com a cor do anel dela
- 🌊 **24 níveis** em 3 capítulos: Recife raso, Gruta de cristal e Fossa das cores
- ⭐ Meta de toques para 3 estrelas, botão de voltar e dica

**Controles:** toque (ou clique) numa concha ou cristal para girar · `Z`/`Backspace` voltam · `R` recomeça · `Esc` abre os níveis

### Raio certeiro
Arcade rápido para celular: você é o raio e desce a tempestade até o chão.

- ⚡ **Carga que acaba**: faíscas amarelas e nuvens de chuva recarregam; pássaros, balões, aviões e drones tiram
- 🌿 **Galho**: o raio se divide por um instante e pega faíscas de longe
- 🎯 **Alvos no chão**: lago ×0,5, campo ×1, pedra ×1,5, árvore ×2, torre ×3, para-raios ×5
- 🌪️ **8 níveis**, de Chuvisco até a Supercélula, onde o tornado vale ×10
- ⭐ Até 3 estrelas por nível e recorde salvo no aparelho

**Controles:** arraste o dedo (ou o mouse) para guiar · botão ⚡ ou `Espaço` solta o galho · `A`/`D`/setas guiam · `Esc`/`P` pausa

### Funil faminto
Arcade rápido para celular, visto de cima: você é o tornado.

- 🌪️ **F0 a F5**: engula grama, galinhas, vacas, carros, casas e prédios para crescer, do Redemoinho ao Monstro do céu
- 💨 **Força que acaba**: a tempestade enfraquece com o tempo, e cada coisa engolida devolve força
- 💪 **Arrancar**: coisas um pouco maiores saem se você insistir em cima delas
- 📡 **Antenas azuis** acalmam o vento; no F4 você engole elas também
- 🗺️ Mundo gerado na hora (campos, fazendas, florestas e cidades) e recorde salvo no aparelho

**Controles:** arraste o dedo (ou o mouse) para mover · `WASD`/setas movem · `Esc`/`P` pausa

### Labirinto Maluco
Corrida até o terraço de um prédio de 10 andares, e cada andar é um labirinto fechado sorteado na hora.

- 🛗 **Elevadores**: 10 no 1º andar, um a menos a cada andar, só 1 no 10º
- 🏢 **Andares empilhados**: buraco no chão derruba para o andar de baixo; com **Q** a mira passa para o **andar de cima** (minimapa mostra quem está lá)
- 🎓 **5 classes, 25 poderes**: Demolidor (buraco, marreta, cratera, bomba-relógio, terremoto), Construtor (tapar, pilar, ponte, muralha, túnel), Feiticeiro do Obby (lava, gelo, pisca-pisca, hélice, mar de lava), Trapaceiro (esteira, mola, remexer, armadilha, embaralhar) e Velocista (disparada, pulo duplo, radar, escudo, fantasma)
- 🤖 Eventos do prédio, bots e 🌐 **online até 12**; pontos desbloqueiam poderes novos

**Controles:** `WASD` anda · `Espaço` pula · mouse gira a câmera · `1`–`5` escolhe o poder · clique ou `E` usa · `Q` mira no andar de cima · `R` volta ao começo do andar

### Zona Quente
Tiro em primeira pessoa na Serra Alta: três morros fictícios ligados pela rodovia BR-707.

- 🏴 **4 lados**: Bonde do Trovão, Tropa da Garça e Os Corvos (cada facção por si) e a **Força Integrada** — BOEPF, PCM e EXANTF lutando juntos, sem fogo amigo
- 🔫 **9 armas** (pistola, revólver, 2 submetralhadoras, AK-47, M4, escopeta, fuzil de precisão com luneta, metralhadora) + granada de fragmentação e de fumaça
- 🎯 **Balística**: bala com velocidade e queda, perda de dano, penetração (madeira, vidro, lataria), ricochete e dano por região
- 🔊 **Sons reais** (CC0/CC-BY/domínio público): tiros gravados de perto e de longe, zunido de bala passando, vidro quebrando e impacto por material, com atraso pela velocidade do som
- 📦 **Munição limitada** (loja de munição grátis) e ⛽ **gasolina** (posto grátis na BR); carros, viatura, blindado e helicóptero
- 🤖 Bots com visão, audição, granadas e idas à loja; modo **Domínio** com 5 pontos; toque no celular
- 🌐 **Online até 10** (código ou sala pública): cada um escolhe o lado, bots completam

**Controles:** `WASD` anda · `Shift` corre · mouse mira/atira · botão direito mira pela alça · `R` recarrega · `G`/`T` granadas · `F` interage · `Q`/`E` inclina · `M` mapa · `Esc` pausa

### Ladeira Abaixo
Corrida de carrinho de rolimã em 3D, sem motor: quem empurra é a gravidade.

- 🧮 **Física de verdade**: peso na rampa, atrito dos rolamentos (maior no paralelepípedo), arrasto do ar e aderência nas curvas; abaixado, chega a ~60 km/h numa ladeira de 10%
- 🌬️ **Vácuo** atrás de outro carrinho, **largada** com empurrão no "JÁ!" e freio com o pé
- 🏘️ **4 ladeiras**: Ladeira da Matriz, Rua das Bandeirinhas (festa junina), Estrada Velha da Serra e Morro do Mirante
- 🏆 **Campeonato** com pontos e moedas, **oficina** (rolamentos, carenagem, direção, freio, pintura) e **contra o relógio** com fantasma
- 👥 **2 jogadores** na tela dividida e 🌐 **online até 6** (código ou sala pública, bots completam)

**Controles:** `A`/`D` ou setas viram · `W`/`↑`/`Shift` abaixa · `S`/`↓`/`Espaço` freia · `Esc` pausa

### Laboratório dos Elementos
Sandbox de química com a tabela periódica inteira, para estudar e testar.

- 🏆 **Versão 2.0**: 44 **desafios** com dica e cena pronta, **caderno de descobertas** que guarda toda reação vista (títulos de Estagiário a Prêmio Nobel), **gráficos HD** (brilho do fogo e do metal em brasa, líquidos com profundidade, sólidos com relevo, clarão nas explosões), **desfazer** (Ctrl+Z), **4 cenas salvas**, materiais recentes e sons novos
- 🎈 **Pressão, explosão e vácuo**: recipiente fechado guarda a pressão e o vidro estoura; explosões mandam onda de choque; com vácuo a água ferve fria e lata fina amassa. Ferramentas de ar comprimido e vácuo, bomba de vácuo e compressor
- 🎨 **Corantes** em 7 cores: tingem água, peróxido e detergente sem mudar a química; pasta de dente de elefante colorida e mistura de cores

- ⚗️ **118 elementos** com ficha completa (dados PubChem/NIH); 95 dá para colocar na caixa, nas abas Gases, Líquidos e Sólidos (que mudam com a temperatura)
- 🔥 Cada célula tem **temperatura**: derrete, ferve e congela nos pontos reais; densidade e condução de calor também são reais
- 🧪 **Mais de 1.200 reações** (reatividade dos metais, solubilidade, ácido + base, combustão, termite, eletrólise, ligas…) com equação, ΔH e condições, e um **combinador** para testar qualquer par
- 🧫 Ferramentas: aquecer, resfriar, faísca/corrente, ímã, martelo, fita de pH, Geiger e coleta de amostra
- 🧭 **Modo simulador**: experimentos com roteiro (objetivo, passos que se marcam sozinhos e explicação), bancada para montar o seu com quantidades, sondas com gráfico de temperatura e caderno de laboratório
- ⛽ **Combustíveis e pirotecnia**: gasolina (o vapor escorre e leva o fogo), gás de cozinha, fósforo que risca na lixa, pólvora, pavio, madeira e papel; bico de Bunsen e chama de fósforo
- 🏠 **Aba Casa**: detergente, sabão, água sanitária, vinagre, limão, óleo, leite, vela, palha de aço… (espuma, emulsão, sabão caseiro, leite coalhando e por que nunca jogar água em óleo quente)
- ✨ **Faíscas** que voam e acendem o que tocam, arco elétrico e fios que esquentam com a corrente
- 🧴 **Reagentes de laboratório**: peróxido de hidrogênio 30% e água oxigenada 3%, permanganato de potássio, água destilada e da torneira, fenolftaleína, repolho roxo, lugol, amido, glicerina e acetona (catalisadores, titulação, indicadores de pH, teste do amido)
- 🫧 **Física de verdade, sem efeitos prontos**: gás dissolvido pela lei de Henry, bolhas que nascem em superfícies ásperas, grudam, crescem e estouram; detergente vira espuma; objetos boiam ou afundam por Arquimedes e giram pelo torque das bolhas (**milho dançante**, Mentos, rolha, gelo, pipoca que estoura a 180 °C)
- 🍞 **Alimentos de verdade**: comida é mistura de componentes reais; o amido gelatiniza, a proteína coagula, a levedura fermenta, o açúcar carameliza e a casca doura (Maillard) nas temperaturas reais. Pão, tapioca, caramelo, ovo cozido, claras em neve, maionese… são reconhecidos pelo que viraram, com calorias
- 🌱 **Dos elementos à comida**: Haber-Bosch (amônia do ar), algas fazendo fotossíntese, açúcar pela formose e gordura por esterificação
- 🧪 **Mais ácidos e reagentes**: fórmico, oxálico, lático, tartárico, málico, cítrico, vitamina C, benzoico, salicílico, perclórico; Benedict, biureto, Sudan III, alaranjado de metila, azul de bromotimol, tornassol, dicromato (bafômetro), tiossulfato (reação do relógio)
- 🔬 **Microscópio**: mostra as moléculas de qualquer ponto (formas pela fórmula, cores CPK) e explica o fenômeno com os números da simulação
- 🫀 **Simulação no organismo**: beba, coma ou inale a amostra e veja quais órgãos seriam afetados, com fontes (ATSDR/CDC, NIH, MSD). Educativo, não é orientação médica · Disque-Intoxicação 0800 722 6001

**Controles:** arraste na caixa para usar a ferramenta · `Espaço` pausa · `Ctrl+Z` desfaz · `Esc` fecha janelas

### Gol de Placa
Futebol arcade 5 contra 5 visto de cima, com 8 times fictícios.

- ⚽ **Um botão de chute**: a bola vai para onde o jogador olha; um toque é passe leve, segurar é chute forte (sem a bola, vira carrinho)
- 🧤 **Goleiros** que mergulham, espalmam e agarram; lateral, escanteio, tiro de meta e intervalo
- 🏆 **Copa Arcádia**: 8 times em mata-mata, com disputa de pênaltis no empate
- 🎮 **2 jogadores** no mesmo computador (teclado ou controles) e 🌐 **online 1 contra 1** (sala com código ou pública)

**Controles:** `WASD`/setas movem · `K`/`J`/`Espaço` chuta · `Q` troca de jogador · `Shift` corre · `Esc` pausa

### Defesa da Feira
Domingo de feira e os bichos querem o seu pastel. Um tower defense com 3 mapas (Feira da Rua, Praça da Matriz e Mercadão), estrelas e modo infinito.

- 🥟 **7 barracas com 3 níveis**: Pastelaria, Caldo de Cana (deixa lento), Pipoqueiro (área), Estilingue (anti-voador), Ventilador (empurra de volta), Fogueteiro (explosão) e Caixa (rende moedas)
- 🐜 **10 tipos de bicho**: formigas, baratas com casco, pombos e moscas voadores, ratos, baratas-mães que se dividem, caramujos que se curam e 3 chefes (Ratão do Esgoto, Pombo-Rei e Rei Barata)
- 📢 **Habilidades**: Promoção Relâmpago (todos param) e Vassourada
- 📱 **Celular**: em pé o mapa gira para caber; deitado a loja fica do lado

**Controles:** clique/toque monta e escolhe · `1`–`7` loja · `Espaço` começa a onda · `U`/`S` melhora/vende · `Q`/`W` habilidades · `F` velocidade · `P` pausa

### Roleta de Chefões
Uma roleta sorteia 6 chefões entre 28 e, no fim, uma **roleta dourada** sorteia o **superchefão final** (3 fases) entre 6: Rei das Maldições em Forma Ancestral, Boitatá, Noob Supremo, Sol de Meio-Dia de Janeiro, Máquina do Fim versão Ômega e Bisavó do Chinelo de Ouro. Depois de cada luta você escolhe 1 de 3 poderes (18 no total).

- ✨ **Esquiva perfeita**: esquivar em cima de um ataque desacelera o tempo e enche o especial
- 🌟 **Especial**: limpa os tiros da tela e atordoa o chefe
- 🔥 **Combo**: acertos seguidos aumentam o dano até +60%
- 🌀 **Efeitos**: mel, gelo, fogo, tornados, poços de gravidade, controles invertidos e tinta que apaga a tela
- 📱 **Celular**: câmera que segue você, mira e tiro automáticos, botões de esquiva e especial

**Controles:** `WASD` andar · `Mouse` mirar · `Clique` atirar · `Espaço`/`Shift` esquivar · `Q` especial · `Esc` pausar

### Baía Neon
Mundo aberto em 3D numa cidade litorânea inventada: Centro, Vila Pastel, Orla, Píer com roda-gigante e Porto Velho, com dia e noite e letreiros de neon.

- 🚗 Pegue qualquer carro (até os do trânsito, puxando o motorista). Tem física com derrapagem, dano e rádio com 3 estações.
- ⭐ Nível de procurado de 1 a 5 estrelas, com viaturas e helicóptero. Suma da vista deles ou passe na oficina de pintura para escapar.
- 📱 5 trabalhos da Rê (entrega, táxi, corrida de rua, fuga e o Grande Golpe) e 12 flamingos dourados.

**Controles:** `WASD` andar/dirigir · `F` entrar/sair · `Espaço` freio de mão · `R` rádio · `Tab` celular

### MADANG! Festival dos Jogos Coreanos
Noite de festival no madang, o pátio da vila: até 50 jogadores (pessoas e bots) enfrentam 6 brincadeiras tradicionais coreanas, que existem de verdade. A cada uma, o tambor buk tira uma parte. Só um vence.

1. 🌺 **Flor de Mugunghwa** (무궁화 꽃이 피었습니다): ande enquanto o pegador canta de costas; quando ele vira, fique parado
2. 🪶 **Jegichagi** (제기차기): mantenha a peteca coreana no ar, chutando na hora certa
3. 🏺 **Tuho** (투호): arremesse flechas dentro do jarro na força certa
4. 🪢 **Cabo de Guerra** (줄다리기): dois times puxam no ritmo do “Yeongcha!”
5. 🟥 **Ddakjichigi** (딱지치기): duelos para virar o ddakji do adversário
6. 🌀 **Final: Batalha de Piões** (팽이치기): piões no gelo; o último girando vence

**Controles:** `WASD` andar · `Espaço` ação da brincadeira · salas online com código de 4 letras ou sala pública sem código (até 50 pessoas)

### Sete Noites na Neve
Seu avião caiu num vale congelado e o resgate só chega depois de sete noites. Um jogo de sobrevivência no frio em 3D:

- 🔥 **Calor**: à noite e nas nevascas o frio corta. Fogueira, abrigo, tocha e casaco de pele seguram o frio.
- 🍖 **Fome**: frutinhas nos arbustos, peixe nos buracos do lago congelado e coelhos nas armadilhas (asse no fogo: cru faz mal).
- 🛠️ **Criar**: machado, fogueira, tocha, vara de pesca, armadilha, abrigo, casaco de pele e fogueira de sinal.
- 🐺 **Lobos**: rondam no escuro, atacam quem está desprotegido e fogem do fogo e dos golpes.

Dois finais: aguentar as sete noites, ou acender a fogueira de sinal no alto do morro à noite. O jogo salva a cada amanhecer.

**Controles:** `WASD` andar · `Shift` correr · segurar `E` ação · `C` criar · `Q` comer · `F` tocha · `Espaço` ou clique golpe

### Roube um Emoji
Um tycoon 3D de coleção e roubo para até 8 bases (pessoas e bots). Os emojis desfilam num tapete vermelho no meio do mapa:

- 🛒 **Compre**: chegue perto de um emoji do desfile e aperte `E`; ele anda sozinho até um pedestal da sua base.
- 💰 **Lucre**: cada emoji rende $/s, que se acumula no cofre dourado da base. Pise nele para coletar.
- 🫳 **Roube**: segure `E` num emoji da base de um rival e corra para casa. Um tapa faz o ladrão largar o roubo.
- 🔒 **Tranque**: o botão vermelho da base liga lasers que barram os rivais por 40 s.

30 emojis em 6 raridades (Comum → Secreto), mutações de Ouro ×2, Diamante ×4 e Arco-íris ×8, e a Chuva de Sorte, quando os raros aparecem 4× mais. Junte $1 milhão para virar milionário. No modo com bots o progresso fica salvo no navegador.

**Controles:** `WASD` andar · arrastar gira a câmera · `E` comprar/trancar · segurar `E` roubar/vender · `Espaço` ou clique tapa · salas online com código de 4 letras ou sala pública sem código (até 8 bases)

### Detetive
Noite no Shopping Estrela, com até 30 pessoas ou bots. Cada um recebe um papel secreto:

- 🦹 **Ladrão**: rouba os objetos das lojas, coloca câmeras em loop e causa apagões.
- 🕵️ **Detetive**: vê pegadas frescas, fareja quem roubou há pouco e prende (prisão errada custa um distintivo).
- 🧰 **Ajudante**: vigia as câmeras ao vivo, conserta vitrines e câmeras, religa a luz e faz tarefas que inocentam gente.

**Os clones:** cada pessoa nasce com o próprio visual ou com o de outra pessoa (nome e rosto sempre juntos), e o mesmo visual pode estar em dois corpos. Na metade da partida, todo mundo troca de disfarce. De fora de uma loja não dá para ver quem está lá dentro: só quem está na loja ou quem olha as câmeras.

**Controles:** `WASD` andar · segurar `Espaço` ação · `Q` habilidade · salas online com código de 4 letras ou sala pública sem código (até 30 pessoas)

## Contas
Quem tem conta pode **publicar jogos do Studio para todo mundo** (aba Jogos de Players → 🌍 Online, com o selo ✓ de conta verificada), **curtir** jogos da comunidade e ter **projetos do Studio e notas salvos na nuvem**, abrindo em qualquer aparelho. Tudo fica no mesmo servidor do Apps Script (abas Conteudos, Curtidas, Nuvem e Blobs da planilha).

**Amigos:** em *Minha conta → 👥 Amigos* dá para adicionar outras contas pelo nome ou pelo **código de amigo** (8 letras e números), aceitar ou recusar pedidos e ver quem está **on-line e em qual jogo**. Quando chega um pedido, o botão da conta mostra um número. Tudo fica nas abas Amizades e Presenca da planilha.

**Perfis:** toque na foto ou no nome de alguém (em 👥 Amigos, ou no "por …" de um jogo da comunidade) para abrir o perfil. No seu perfil (*Minha conta → 👤 Ver e personalizar meu perfil*) você muda o banner (cores, imagem ou um vídeo curto sem som), a cor de destaque, o fundo, a moldura da foto (pronta, com as suas cores ou uma imagem própria em PNG/GIF com o meio transparente), a fonte, um efeito no banner, a frase, o "sobre mim", até 8 jogos favoritos e a ordem das seções. Todo perfil tem link próprio (`index.html#perfil=ID`). Banners de imagem e vídeo passam pelo verificador automático antes de aparecer para os outros, e perfis podem ser denunciados (🚩).

O botão **Entrar** da plataforma cria uma conta com verificação por e-mail e, se a pessoa quiser, verificação em duas etapas. Toda entrada na conta gera um aviso detalhado no e-mail do dono. O servidor roda em Google Apps Script na conta da empresa; veja [servidor-contas/LEIAME.md](servidor-contas/LEIAME.md).

O selo **Novo** de cada jogo some sozinho 2 dias depois do lançamento (campo `lancadoEm` em `jogos.js`).

### GONGO! O Show das 6 Provas
Um game show apresentado por um robô: até 50 competidores (pessoas e bots) passam por 6 provas bem diferentes, e a cada uma o Gongo elimina uma parte. Só um vence.

1. ⚡ **Corda de Laser**: lasers giram a partir do centro; pule na hora certa
2. ❓ **Quiz Corre-Corre**: corra para o quadrado da resposta certa antes que o chão das erradas suma
3. 💣 **Bomba-Relógio**: passe a bomba encostando nos outros antes que ela exploda
4. 🧠 **Piso da Memória**: decore os símbolos do chão e corra para o certo quando o Gongo gritar
5. 🧊 **Sumô no Gelo**: empurre os outros para fora de uma arena escorregadia que encolhe
6. 🎨 **Final: Guerra de Tinta**: quem pintar mais chão com a sua cor vence o show

**Controles:** `WASD` andar · `Espaço` ação da prova · salas online com código de 4 letras ou sala pública sem código (até 50 pessoas)

### A Casa Que Lembra
Vinte anos depois, você volta à casa onde sua irmã mais nova desapareceu. Para ir embora, precisa encontrar as cinco memórias dela, mas a casa não quer que você lembre.

- Um manequim que só se move quando não é visto, ou quando está no escuro
- Sanidade que cai no escuro e quando você encara a criatura
- Lanterna com bateria limitada
- A casa se transforma a cada memória encontrada
- Áudio 100% procedural (Web Audio API)
- Dois finais

**Controles:** `WASD` andar · `Mouse` olhar · `Shift` correr · `F` lanterna · `E` interagir · `Esc` pausar

### Arena dos Desejos
Todo mundo nasce numa arena. A cada rodada, alguém vira o Gênio e escreve um pedido em texto livre, e o jogo transforma as palavras-chave em ação:
`vire borboleta`, `vire borboleta 10 segundos`, `ataque 5 tubarões`, `chova pizza`, `o chão é lava`, `Zé vire galinha`…

- 27 palavras-marca, mais de 130 coisas, alvos, números, tempos e modificadores
- Salas online com código de 4 letras ou 🌍 sala pública sem código (PeerJS/WebRTC), ou partida solo com bots
- 139 easter eggs escondidos (Undertale, animes, games, memes, filmes e TV brasileira)

**Controles:** `WASD` andar · `Mouse` mirar · `Clique`/`Espaço` atacar · `Enter` escrever o pedido

## Arcádia Studio
Um estúdio de jogos no navegador (`studio/index.html`), com layout parecido com o de estúdios de jogos populares: faixa de ferramentas, Explorer, Propriedades, viewport 3D com gizmo, editor de código com abas, Saída e barra de comando. Os painéis são redimensionáveis: arraste as bordas (duplo clique volta ao tamanho padrão).

- **Jogos 3D**: partes, modelos prontos e scripts em **Lua** ou **JavaScript** com uma API parecida com a de estúdios populares (`Touched:Connect`, `Instance.new`, `leaderstats`, `TweenService`…).
- **Multijogador nos jogos 3D**: o criador liga o botão 👥 **Multijogador** (ou `Players.Multiplayer`) e escolhe o máximo de jogadores. Quem abre o jogo cai num servidor com outras pessoas: vê os outros jogadores (avatar, nome e movimento), o placar de todos e conversa no chat (Enter). Cada jogador roda o mundo no próprio aparelho; para combinar coisas entre todos há o **RemoteEvent** (`FireServer`, `FireAllClients`, `FireClient`), além de `Players:GetPlayers()`, `PlayerAdded`/`PlayerRemoving` e `player.Chatted`. Se o anfitrião sair, outro jogador assume o servidor sem parar o jogo.
- **Projetos de arquivos**: HTML/CSS/JS, TypeScript, JSX, Lua e Python, com pastas.
- **Publicar**: o jogo aparece em **Jogos de Players** na plataforma e ganha um link para qualquer pessoa jogar.
- **IA pelo MCP**: o servidor em [`mcp/`](mcp/README.md) deixa uma IA (Claude Code, Claude Desktop…) criar, testar e publicar jogos dentro do Studio.

### Jogos de Players
A aba mostra os jogos publicados neste navegador e os da **comunidade** (`comunidade/index.json`). Para colocar um jogo na comunidade, adicione o `.arcadia.json` (botão “Baixar arquivo” ao publicar) à pasta `comunidade/` e uma entrada em `comunidade/index.json`, ou peça à IA para usar a ferramenta `publicar_na_comunidade` do MCP.

## Como jogar
Abra o `index.html` no navegador (Chrome, Edge ou Firefox). É preciso estar conectado à internet, porque o three.js e o modelo 3D são carregados online.

## Versões
- A versão da plataforma aparece no rodapé (e a do app, quando aberto pelo app Android/Windows). Cada jogo mostra a própria versão na barra de cima ("Detetive · v1.2.0"), na ficha técnica e num selo no canto da tela do jogo.
- Ao publicar uma mudança: aumente `window.ARCADIA_VERSAO` em `jogos.js`, `VERSAO_HTML` em `index.html`, `window.VERSAO_STUDIO` em `studio/index.html` e `studio/jogar.html` (e o `?v=` dos scripts deles) e `versao.json` (todos iguais). O Studio também confere `versao.json` ao abrir e recarrega sozinho se estiver velho. No jogo alterado, aumente `versao` em `jogos.js` e `window.VERSAO_JOGO` no fim do arquivo do jogo.
- O site confere `versao.json` sem cache ao abrir: se a página estiver velha, recarrega sozinho. Os jogos abrem com `?v=versão`, então o app nunca usa um arquivo antigo do cache.

## Adicionar um jogo novo
1. Crie a pasta `jogos/<id-do-jogo>/index.html`.
2. Acrescente um objeto ao array `window.JOGOS` em `jogos.js`.
3. Se a `classificacao` não for `"Livre"`, ponha a trava de idade no `<head>` do jogo, logo depois do charset: `<script src="../../idade.js" data-idade="16" data-nome="Nome do jogo" onerror="location.replace('../../offline.html')"></script>`. Confira com `node verificador/idade.mjs`.

### Idade mínima
Jogo `"Livre"` abre para todos. Jogo com idade só abre numa conta com data de nascimento e a idade certa, pelo botão ou por link direto (`idade.js`). O servidor manda só a maior classificação que a conta pode abrir (`idadeMax`), nunca a data. A idade é a que a pessoa declarou, e o site é público: a trava barra o caminho normal, não quem sabe mexer nos arquivos. Jogos da comunidade ainda não têm classificação e não passam por ela.

## Créditos
- Jogos e plataforma criados por Claude (Anthropic)
- [three.js](https://threejs.org) r160 (r170 em Four Nights in Forest, em Floppa: Último Sinal, em Corujão e em Noite em Claro)
- three.js r128, [PeerJS](https://peerjs.com) e [MQTT.js](https://github.com/mqttjs/MQTT.js) (licença MIT) e letra Bowlby One SC (licença OFL), em Maré Dourada
- Letras Rozha One, Bricolage Grotesque e Caveat Brush (licença OFL), em Noite em Claro
- Sons gravados de domínio público (CC0) do Freesound, via ESC-50, em Noite em Claro: nomes em `jogos/noite-em-claro/som/creditos.json`
- Letras Barlow Semi Condensed, Bowlby One, National Park, Shrikhand e Special Elite (licença OFL), em Último a Sair
- Letra Londrina Solid (licença OFL), em Pavio Curto
- Sons gravados de domínio público (CC0) do Freesound, via ESC-50, em Pavio Curto: nomes em `jogos/pavio-curto/som/creditos.json`
- Sons gravados de domínio público (CC0) do Freesound, via ESC-50, em Último a Sair: nomes em `jogos/ultimo-a-sair/som/creditos.json`
- Letra Zen Maru Gothic (licença OFL) e voz テスト女性3, de kay, feita no Fish Audio, em Não É Que Eu Goste de Você!
- Letras Shrikhand, Barlow Semi Condensed, Kalam e VT323 (licença OFL), em Corujão
- Letras Bowlby One, Patrick Hand e Gochi Hand (licença OFL), em Floppa: Último Sinal
- Letras League Spartan e Atkinson Hyperlegible Next (licença OFL), em O Avesso da Escola
- Letras Alfa Slab One e Zilla Slab (licença OFL), em Quase Infinito
- Letras National Park, Reenie Beanie e Special Elite (licença OFL), em Four Nights in Forest
- Manequim: modelo *Xbot* dos exemplos do three.js (Mixamo)
