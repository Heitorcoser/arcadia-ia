# Estúdio de "Não É Que Eu Goste de Você!"

Músicas e efeitos feitos por código. Python 3 com numpy e scipy, mais o ffmpeg. Rode dentro desta pasta.

1. `python3 musicas.py casa oficina chuva ternura triste festa final` compõe e mixa as músicas. Os instrumentos estão em `banda.py`.
2. `python3 sons.py` faz os efeitos e escreve `js/tempos.js`.

## Pôr ou trocar vozes

Cada fala é um arquivo: `som/voz/01.mp3`, `02.mp3`... O número é o da lista em `js/falas.js`, que tem o japonês e a legenda.

- Fala sem áudio aparece só em texto. Para dar voz a ela, ponha o arquivo e acrescente o número em `js/gravadas.js`.
- Para trocar a voz toda, troque os arquivos e mude `CREDITO_VOZ` em `js/falas.js`.
- Depois, suba a `VERSAO` em `js/nucleo.js`, o `?v=` em `index.html` e a versão em `jogos.js`.

## Escrever a história

Tudo mora em `js/roteiro.js`, uma linha por acontecimento. Recuo de dois espaços põe a linha dentro da de cima.

- `# 1 | Segunda | Título` abre um dia.
- `N` narração, `V` você, `S cara: texto` a Shizuka sem número, `O Nome: texto` outra pessoa.
- `@27` toca a fala 27. Pode vir com a cara (`@27 timida`) ou com `semela` e `abafada`.
- `? pergunta` e `- resposta | d+2 r+1 f:marca` são escolhas. `d` é carinho, `r` é respeito.
- `! pergunta` é a tradução: `~o`, `~m` e `~l` são as pistas, `*` é a certa e `-` as outras.
- `/lugar`, `/musica`, `/entra`, `/some`, `/pose`, `/item`, `/mini`, `/livre`, `/se` e `/senao` são os comandos.
