# Estúdio do Kyonara

Músicas, efeitos e voz reserva. Python 3 com numpy, scipy, soundfile, pyworld e pyopenjtalk, mais o ffmpeg.

1. `python3 toca.py` compõe e mixa as músicas. As notas estão em `musicas.py` e os instrumentos em `banda.py`.
2. `python3 sons.py` gera `som/sons.mp3` e `dados/sons.json` (todos os efeitos numa folha só).
3. `python3 fala.py ..` grava as falas que ainda não existem em `som/voz/`, com a HTS Voice Mei (CC BY 3.0). Arquivo que já existe fica como está.

## Trocar a voz

Cada fala é um arquivo: `som/voz/01.mp3` a `som/voz/40.mp3`, na ordem de `js/falas.js`. Troque os arquivos, ajuste `CREDITO_VOZ` no mesmo arquivo e suba a versão do jogo.
