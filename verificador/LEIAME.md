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

## O que ele não pega

- Imagens que o código do jogo cria ou baixa só na hora de jogar (de um jeito que não aparece como link).
- Vídeos que o jogo baixa de um link de fora (só os que vão dentro do jogo ou do perfil são olhados).
- O detector erra às vezes, para os dois lados. Para isso servem as denúncias e o painel 🛡️ Moderação.
- O GitHub pausa agendamentos de repositórios sem nenhum commit por 60 dias. Se parar, o servidor manda um e-mail para o criador.

## Testar no computador

```
cd verificador && npm install && npm run teste
```
O teste usa só cores lisas e dados falsos.
