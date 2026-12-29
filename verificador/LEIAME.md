# Verificador automático de jogos

Olha as imagens de cada jogo publicado na comunidade e de cada banner de perfil novo, e bloqueia sozinho os que têm **nudez** ou **gore**. Ninguém precisa ver as imagens.

- Roda no **GitHub Actions** (de graça, porque o repositório é público): na hora em que alguém publica (com o token, veja abaixo) e também no agendamento de ~10 minutos, que o GitHub costuma atrasar.
- Detector de nudez: [NSFWJS](https://github.com/infinitered/nsfwjs) (acerta ~90%).
- Detector de gore: [CLIP](https://huggingface.co/Xenova/clip-vit-base-patch32) comparando a imagem com descrições de sangue, ferida e corpo.
- Olha: a capa, as imagens dentro do jogo (arquivos PNG/JPG/GIF/WebP/SVG e imagens em `data:`) e as imagens de links de fora (baixa até 25 por jogo).
- Vídeos e GIFs (banner de perfil, `data:video` e arquivos .mp4/.webm/.mov/.gif dentro do jogo): tira até 12 quadros de cada um com o `ffmpeg` (já vem no GitHub Actions) e olha cada quadro. Banner de perfil com vídeo que não dá para ler é bloqueado.
- Jogos com imagens de fora são olhados de novo uma vez por dia (a imagem do link pode ter sido trocada).

## Ligar (uma vez só)

1. Republique o servidor com o `Code.gs` novo (`publicar.ps1`).
2. **Apps Script** → no editor, escolha a função `criarChaveVerificador` e clique em **Executar**. O registro mostra a chave (ela já fica salva no servidor).
3. **GitHub** → Settings → Secrets and variables → Actions → New repository secret:
   - `ARCADIA_SERVIDOR` = o link `/exec` do servidor de contas
   - `ARCADIA_VERIFICADOR_CHAVE` = a chave do passo 2
4. **Actions → Verificador de jogos → Run workflow** para a primeira rodada. Ela também olha os jogos que já estavam publicados.

Sem a chave, o servidor publica direto (como antes) e o verificador não faz nada.

## Verificar na hora (recomendado)

O agendamento do GitHub atrasa muito (às vezes 6 horas), e o jogo novo fica escondido esse tempo. Com um token, o servidor chama o verificador assim que alguém publica, e o jogo sai em poucos minutos.

1. **GitHub** → foto → Settings → Developer settings → Personal access tokens → **Fine-grained tokens** → Generate new token.
   - Repository access: **Only select repositories** → `arcadia-ia`.
   - Permissions → Repository permissions → **Actions: Read and write**. Nada mais.
   - Expiration: a maior que der. Quando vencer, o painel 🛡️ avisa "chamada na hora falhou".
2. **Apps Script** → ⚙️ Configurações do projeto → Propriedades do script → Adicionar: `GITHUB_TOKEN` = o token.
3. Ponha o `Code.gs` novo no editor e salve. **Antes de implantar**, escolha a função `testarChamadaVerificador` e clique em **Executar**. Ela pede uma permissão nova ("conectar a um serviço externo"): aceite. O registro diz se funcionou.
4. Implantar → Gerenciar implantações → editar → **Nova versão** (ou `publicar.ps1`).

A ordem do passo 3 importa: se implantar antes de dar a permissão, o servidor pode recusar pedidos até ela ser dada. Sem o token, tudo segue igual (só no agendamento).

## Além das imagens

- **Jogo rodando:** abre o jogo num Chrome sem tela por ~25 s, clicando e apertando teclas como quem joga. Tira uma foto da tela a cada ~2 s e passa pelos mesmos detectores de nudez e gore. Pega o que o código desenha ou monta na hora.
- **O que o jogo baixa enquanto roda:** imagens, sons e vídeos que o jogo busca durante o jogo, mesmo com o link montado em pedaços no código. Jogo que busca coisas de fora é olhado de novo uma vez por dia.
- **Texto:** lê o texto dos scripts, das Guis e dos nomes das peças, e também o que aparece na tela e o que o jogo manda a voz do navegador falar. Termos fortes (pornografia, abuso infantil, ofensa racial, nazismo) bloqueiam o jogo. Palavrão comum não bloqueia; no site ele vira `####`.
- **Sons:** os sons dentro do jogo, os de links e os que ele baixa rodando passam pelo Whisper (fala → texto), até 6 sons e 45 s de cada. Se a fala tiver termo forte, o jogo é bloqueado.
- **Isolado da chave:** cada jogo roda num processo próprio, sem segredo nenhum no ambiente, como outro usuário do sistema (`jogos`), que só lê uma cópia dos arquivos e não usa sudo. O Chrome roda com a proteção (sandbox) ligada. O que volta do jogo é lido só como dados (fotos, textos e sons com nome e tamanho fixos).
- **Falha não libera:** se o jogo travar, derrubar o Chrome ou passar de 90 s, ele fica esperando a próxima rodada. Nunca é aprovado sem rodar.
- **Cada edição:** publicar de novo cria uma versão nova, que passa por tudo outra vez antes de aparecer (contas com selo aparecem na hora e são verificadas logo depois).

## O que ele não pega

- **Formas montadas com peças** (um corpo feito de blocos, um desenho com partes): nenhum detector reconhece isso direito.
- **Coisas escondidas**: que só aparecem depois de muito tempo, numa fase avançada, num dia marcado, ou que percebem que estão num navegador sem tela.
- **Texto desenhado como imagem** no canvas e palavras disfarçadas de jeitos novos.
- **Sons sem palavras** (gemidos, gritos, barulhos) e falas que o Whisper não entende.
- O detector erra às vezes, para os dois lados.

Para tudo isso servem as **denúncias**: 3 denúncias de contas diferentes (ou 1 de abuso infantil) tiram o jogo do ar na hora, sem ninguém precisar olhar, e o criador recebe um e-mail só com o nome.
- O GitHub pausa agendamentos de repositórios sem nenhum commit por 60 dias. Se parar, o servidor manda um e-mail para o criador.

## Testar no computador

```
cd verificador && npm install && npm run teste && npm run teste-navegador
```
O teste usa só cores lisas e dados falsos.
