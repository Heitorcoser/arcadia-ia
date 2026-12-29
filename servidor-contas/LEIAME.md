# Servidor de contas da Arcádia IA

O site é estático (GitHub Pages) e não consegue mandar e-mails sozinho. Por isso as contas ficam num **Google Apps Script** que roda na conta Google da empresa, **arcadiaaisupport@gmail.com**:

- as contas ficam numa planilha no Google Drive da empresa (“Arcádia IA · Contas (não apagar)”);
- os e-mails (códigos, boas-vindas, avisos de acesso) saem do próprio Gmail da empresa;
- é grátis e ninguém precisa saber a senha do e-mail.

## O que o sistema faz

- **Criar conta** com nome, e-mail e senha, e confirmação do e-mail por código de 6 números.
- **Verificação em duas etapas por e-mail** (a pessoa escolhe ao criar a conta e pode ligar ou desligar em “Minha conta”, confirmando a senha).
- **Aviso de acesso** para o dono da conta toda vez que alguém entra, com data e hora, navegador, sistema, tipo de aparelho, idioma, fuso horário, tela e forma de entrada (senha, senha + código, cadastro, senha nova).
- **Aviso de bloqueio**: depois de 6 senhas erradas seguidas, a conta fica bloqueada por 15 minutos e o dono recebe um e-mail.
- **Esqueci minha senha** com código por e-mail. Trocar a senha encerra todas as sessões abertas.
- **Minha conta**: acessos recentes, quantos aparelhos estão com a conta aberta, sair, sair de todos os aparelhos e trocar o nome usado nos jogos.
- **Aviso para a empresa** (arcadiaaisupport@gmail.com) a cada conta nova. Dá para desligar em `CONFIG.AVISAR_EMPRESA_NOVA_CONTA`.

### Segurança

- A senha nunca sai do aparelho: o site a transforma com PBKDF2 (150 mil rodadas) antes de enviar, e o servidor guarda um hash com sal individual e uma “pimenta” secreta.
- Os códigos valem 10 minutos e aceitam 5 tentativas. Só o hash deles fica guardado.
- As sessões duram 30 dias. Só o hash do token fica guardado.
- “Esqueci minha senha” responde igual para e-mails cadastrados e não cadastrados, para não revelar quem tem conta.

## Jeito rápido: um comando (Windows)

No PowerShell do computador:

```powershell
powershell -ExecutionPolicy Bypass -c "irm https://raw.githubusercontent.com/Heitorcoser/arcadia-ia/main/servidor-contas/publicar.ps1 | iex"
```

Ele liga a API do Apps Script, entra na conta da empresa, cria o projeto, envia o `Code.gs`, publica como App da Web, pede a permissão de planilha/e-mail e mostra o link `/exec` (já copiado). Rodar de novo atualiza o mesmo projeto, com o mesmo link. Precisa do Node.js (`winget install OpenJS.NodeJS.LTS`).

## Como publicar (uma vez, uns 5 minutos)

1. Entre no Google com **arcadiaaisupport@gmail.com** e abra <https://script.google.com>.
2. Clique em **Novo projeto** e dê o nome “Arcádia IA · Contas”.
3. Apague o que estiver no editor, cole todo o conteúdo de `Code.gs` e salve (Ctrl+S).
4. No menu de funções lá em cima, escolha **configurar** e clique em **Executar**. O Google vai pedir permissão (planilhas e envio de e-mail): clique em *Revisar permissões* → escolha a conta da empresa → *Avançado* → *Acessar Arcádia IA · Contas (não seguro)* → *Permitir*. O aviso de “não seguro” aparece porque o script é seu e não passou por revisão do Google; é normal.
5. Clique em **Implantar → Nova implantação** → engrenagem → **App da Web**, e preencha:
   - Descrição: `contas`
   - Executar como: **Eu (arcadiaaisupport@gmail.com)**
   - Quem pode acessar: **Qualquer pessoa**
6. Clique em **Implantar** e copie o **URL do app da Web** (termina em `/exec`).
7. Cole esse endereço em `conta.js`, na linha `const URL_SERVIDOR = '';`, faça commit e push. Ou mande o link para o Claude que ele faz isso.

> Sempre que mudar o `Code.gs`, faça **Implantar → Gerenciar implantações → editar (lápis) → Versão: nova versão → Implantar**. Assim o mesmo link continua valendo.

### Limpeza automática

Rodar a função **configurar** uma vez pelo editor liga sozinha a limpeza diária (`limparVencidos`, às 4h), que apaga códigos e sessões vencidos da planilha. O Google pede uma permissão nova (“executar quando você não está presente”) na primeira vez.

### Por que o servidor é rápido

- Pedidos que só leem (listas, amigos, perfis, abrir um jogo, “estou on-line”) não esperam na fila. Só quem muda a planilha espera a vez.
- Cada pedido lê cada aba uma vez só, e sessões conferidas ficam 10 minutos na memória rápida do Google.
- O site mostra na hora a última lista guardada no aparelho e troca pela nova quando o servidor responde.

## Limites do Gmail grátis

Uma conta Gmail comum manda até **100 e-mails por dia** pelo Apps Script. Cada cadastro gasta 3 a 4 e-mails (código, boas-vindas, aviso de acesso e aviso para a empresa), e cada login gasta 1 ou 2. Se o site crescer, dá para usar uma conta Google Workspace (1.500 por dia) ou um serviço de e-mail transacional.

## Testar no computador, sem Google

```bash
node servidor-contas/simulador.js
```

O simulador roda o mesmo `Code.gs` com uma planilha em memória e salva cada e-mail como arquivo HTML em `servidor-contas/emails-simulados/`. No site aberto localmente, rode no console do navegador:

```js
localStorage.setItem('arcadia.contasUrl', 'http://127.0.0.1:8790')
```

Para voltar ao servidor de verdade: `localStorage.removeItem('arcadia.contasUrl')`.

## Segurança dos jogos da comunidade

- **Regras de texto ao publicar:** nome, descrição e links passam por uma lista de sites adultos e de gore e de palavras explícitas. Se bater, a publicação é recusada na hora. Termos de abuso infantil também mandam um aviso para o criador.
- **Limite:** contas sem selo publicam até 5 jogos (`CONFIG.LIMITE_JOGOS`). Verificados e criador: sem limite.
- **Verificador automático de imagens** (nudez e gore): veja `verificador/LEIAME.md`. Precisa da propriedade `VERIFICADOR_CHAVE`. Enquanto verifica, o jogo novo fica escondido (contas com selo: visível).
- **Denúncias:** botão 🚩 Denunciar no jogo aberto. Com 3 denúncias de contas diferentes (ou 1 de abuso infantil) o jogo sai do ar sozinho e o criador recebe um e-mail, só com nomes.
- **Painel 🛡️ Moderação** (só para o criador, no canto do site): liberar, esconder ou apagar. Mostra só nomes e contagens, nunca imagens.
- Abas novas na planilha: `Moderacao` e `Denuncias`.

## Perfis personalizáveis

- Qualquer pessoa abre o perfil de outra conta (`verPerfil`); só o dono muda o dele (`salvarPerfil`). O banner vem num pedido separado (`midiaPerfil`), para o perfil abrir rápido.
- **Textos** (frase e "sobre mim") passam pelas mesmas regras dos jogos.
- **Banner de imagem ou vídeo:** vai para o verificador automático (nudez e gore; no vídeo e no GIF ele olha vários quadros). Enquanto verifica, os visitantes veem o banner antigo. Contas com selo: o novo aparece na hora e sai se for bloqueado. Criador ou sem `VERIFICADOR_CHAVE`: aparece direto.
- **Tamanhos:** imagem até ~500 KB (o site já reduz), vídeo ou GIF até ~1,4 MB (contas com selo: ~4,5 MB). O site regrava o vídeo em 960 × 320, sem som, com até 10 s.
- **Denúncias de perfil:** 3 contas diferentes (ou 1 de abuso infantil) escondem a personalização para os visitantes. Aparece no painel 🛡️ Moderação com "Liberar", "Esconder" e "Apagar" (volta ao perfil padrão).
- **Moldura própria:** cores (sólida, degradê, girando ou brilho) ou uma imagem PNG/WebP/GIF de até ~250 KB. A imagem passa pelo verificador junto com o banner (os dois numa rodada só).
- Aba nova na planilha: `Perfis` (a coluna `molduraMidia` entra sozinha).

## Arcatix e planos (1.48.0)

**Para ligar:** cole o `Code.gs` novo no Apps Script, rode `configurar` uma vez (cria as abas e o acionador de hora em hora `renovarPlanos`) e faça **Implantar → Gerenciar implantações → editar → Nova versão**.

- **Arcatix:** a moeda da Arcádia. Por enquanto vem de dois jeitos: jogo com jogadores (1 jogador jogando 1 hora = 1 Arcatix para o autor) e o 👑 Painel do dono. Pix e cartão: em breve.
- **Contra trapaça no tempo jogado** (`tempoJogo`): o site só avisa a cada 5 min de jogo de verdade (aba aberta e alguém mexendo); o servidor conta 5 min no máximo a cada 5 min, um jogo por vez; contas com menos de 3 dias e o autor jogando o próprio jogo não contam; até 2 h por jogador por dia em cada jogo.
- **Planos** (pagos com Arcatix, `comprarPlano`): Pro (50/100/950/5000), Pro Max (200/500/3679/15000), Developer Pro (60/120/1140/6000), Developer Pro Max (240/600/4415/18000) por semana/mês/ano/para sempre. Renovação automática desconta do saldo; sem saldo, a pessoa recebe um aviso.
- **Developer:** Pro = 15 jogos, ~9 MB por jogo, 10 vídeos/mês; Pro Max = 50 jogos, ~20 MB, 50 vídeos/mês. O vídeo novo de um jogo conta na hora de publicar.
- **Selos:** um por plano; cada conta mostra até 2 (`escolherSelos`). Pro Max pode enviar um selo próprio (64×64), que passa pelo verificador como os banners.
- **Pro:** moldura de imagem no perfil e avatares do Marketplace. **Pro Max:** suporte direto com o criador do jogo (`suporteCriador`, até 3 por dia, por e-mail).
- **Visuais da Arcádia:** cada pessoa guarda o próprio visual na nuvem (`salvarNuvem` chave `visual`). Pro Max publica no Marketplace (tipo `visual`); o servidor só guarda campos conhecidos (sem código), e as imagens e vídeos passam pelo verificador.
- **O dono** (`CONFIG.CRIADORES`) tem tudo, sem limites.
- **E-mails:** o Gmail de conta comum manda uns 100 por dia; o painel do dono mostra quantos ainda dá para mandar.
- Abas novas na planilha: `Carteira`, `Extrato` e `TempoJogo` (essa é limpa todo dia).

## Teste grátis, cards e trocar de conta (1.49.0)

- **Teste grátis** (`testarPlano`): Pro e Developer Pro por 7 dias, Pro Max e Developer Pro Max por 3 dias. Cada conta testa até 2 planos na vida, um de cada vez, e não repete o mesmo. A coluna `testes` entra sozinha na aba `Carteira`. Comprar durante o teste começa o plano pago na hora.
- **Cards dos jogos** nos visuais (`cards` em `limparVisual`).
- **Trocar de conta** é só no site (até 5 contas salvas no aparelho); o servidor não muda.
- **Vídeos em jogos 3D (1.51.1):** vídeo enviado do aparelho dentro da cena (data:video, como no VideoFrame) também conta no limite de vídeos dos planos Developer; vídeo por link não conta.
- **Personagem no plano grátis (1.51.1):** só rosto e cores. Cabeça, corpo, cabelo, chapéu, acessórios, animações e personagens/animações do Marketplace são do Pro. O `salvarNuvem` da chave `avatar` guarda só os campos livres para quem não tem Pro.

## Nomes dos jogadores

Ao criar conta ou trocar de nome, o servidor confere o nome:
- **Palavrão, ofensa leve ou marca de balada para adolescentes ("The Choice"):** recusa e pede outro nome.
- **Grave** (pornografia, gore, racismo e outros ódios, nazismo, abuso infantil): recusa com um aviso. Se o mesmo e-mail tentar de novo um nome assim, a conta ganha um nome aleatório ("Jogador 1234"). Os avisos ficam na aba `AvisosNome`.
- **Nomes antigos que agora são barrados:** a conta vê uma tela sem botão de fechar pedindo outro nome, e não joga nem publica até trocar. Para os outros, o nome aparece como `########`. O nome antigo não conta aviso.

## Filtro de palavras (####)

Palavrões e termos proibidos viram `####`, como no Roblox:
- **Chat dos jogos do Studio:** quem manda já envia filtrado, e quem recebe filtra de novo. Os nomes dos jogadores no chat também.
- **Títulos e descrições de jogos, frase e bio do perfil, jogo que a pessoa está jogando:** o servidor troca na hora de mostrar (vale também para o que já existia).
- **Suporte Pro Max:** a mensagem chega ao criador já filtrada.

O filtro fica em dois lugares iguais: `filtro.js` (site) e o bloco `// >>> filtro de palavras` do `Code.gs`. Ao mudar a lista, mude nos dois.

## Chat por idade e amizade confiável

- **Faixas:** até 12, 13 a 17 e 18+, pela data de nascimento. Cada uma só conversa com a própria, nas salas e no privado. A data é a que a pessoa digitou: diminui o risco, não garante a idade.
- **Menor de 18:** só frases prontas (`CHAT.FRASES`, acrescente sempre no fim) até o responsável liberar pelo link do e-mail (`responsavel.html`). Até 12 anos, mesmo liberado, texto livre só com amigo confiável.
- **Salas:** uma por jogo e a geral. As últimas 40 mensagens de cada faixa ficam só na memória rápida, até 6 h.
- **Amizade confiável:** link ou QR de um uso, 24 h, e quem convidou confirma a pessoa. Adulto e menor nunca. O privado guarda 60 mensagens por 30 dias na aba `Blobs` (`chat:…`).
- **Denúncia:** guarda o trecho, copiado do servidor. 3 contas diferentes pausam o chat por 24 h; "adulto se passando por criança" pausa na hora, até 72 h. O dono decide em 🛡️ Moderação → Chat. O trecho some 6 meses depois da decisão.
- **Limite do Google:** 30 pedidos ao mesmo tempo para o servidor inteiro. O site busca mensagens a cada 4 s com o chat aberto e 9 s jogando, e mais devagar quando ninguém fala. Se o chat crescer, é aqui que aperta primeiro.
- **Jogos do Studio:** enquanto o servidor não tem estas ações, o chat antigo (PeerJS) continua. Depois de colar este arquivo, ele sai sozinho.
- Abas novas: `Responsaveis`, `Convites`, `Confianca`, `Bloqueios`, `DenunciasChat` e `CastigosChat`.

## Mensagens (avisos na conta)

O site mostra em **Mensagens** o que antes só chegava por e-mail (os e-mails continuam saindo).
- `mensagens`: devolve avisos, extrato, planos, publicações fora do ar e acessos da própria conta, dos últimos 90 dias. `presenca` traz em `aviso` a hora do último aviso, para o site só buscar quando tem coisa nova.
- Aba nova na planilha: `Avisos` (criada sozinha, limpa depois de 90 dias). Os textos ficam no site, em `mensagens.js`.
- Um aviso que falha não atrapalha o pedido que o gerou.

## Grupos de jogos

- Abas novas na planilha, criadas sozinhas: `Grupos`, `GrupoMembros` e `GrupoJogos`. As imagens ficam em `Blobs`, como as do perfil.
- Nome e textos passam pelo filtro de palavras e não aceitam link, telefone, e-mail nem @. O nome é único, e nomes como "Arcádia" ou "suporte" são só do dono do site.
- Foto e banner entram na fila do verificador (`grupo:ID:foto` e `grupo:ID:banner`). Até passar, só o dono do grupo vê, inclusive quando o dono do grupo é o dono do site.
- 3 denúncias escondem o grupo (1 basta se for sobre criança). Ele aparece no painel de Moderação, para restaurar ou apagar.
- Membros: cada um vê gente da própria faixa de idade. O dono do grupo e o do site veem todos.
- Avisos em Mensagens: pedido para entrar, pedido aceito, entrada na equipe, imagem liberada ou barrada, grupo escondido, de volta ou apagado.

**Para ligar:** cole o `Code.gs` novo e publique em Implantar > Gerenciar implantações > lápis > Nova versão.

## Pessoas por faixa de idade

- Faixas: até 12, 13 a 17 e 18 ou mais. `buscarAmigos` e `listarPerfis` só devolvem a própria faixa e dizem `porIdade: true`. Conta sem data de nascimento não aparece para ninguém.
- `pedirAmizade` para outra faixa só vale com o código de amigo. Quem é menor vê o aviso "Não é da sua idade".
- Quem não é amigo não vê quando a pessoa apareceu nem o que ela joga. O dono continua vendo todos.
- Amizades que já existiam continuam.

**Para ligar:** cole o `Code.gs` novo e publique em Implantar > Gerenciar implantações > lápis > Nova versão. Não precisa rodar `configurar` de novo.
