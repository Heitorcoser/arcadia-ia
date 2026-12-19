# Verificador automático de jogos

Olha as imagens de cada jogo publicado na comunidade e de cada banner de perfil novo, e bloqueia sozinho os que têm **nudez** ou **gore**. Ninguém precisa ver as imagens.

- Roda no **GitHub Actions** a cada ~10 minutos (de graça, porque o repositório é público).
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
