// Sprites do Capítulo 2, Fase 4 (A Luz da Aurora): a SOMBRA sem a Carmim,
// os Fragmentos de Sombra, a Sombrinha (o que sobra dela no final)
// e as seis almas coloridas que voltam pra ajudar.
'use strict';

// A Sombra: só fumaça, braços compridos e dois olhos vermelhos (24x27)
const SOMBRA_REI = [
  '.........kkkkkk.........',
  '.......kkDDDDDDkk.......',
  '......kDDDDDDDDDDk......',
  '.....kDDDddddddDDDk.....',
  '....kDDDdDDDDDDdDDDk....',
  '....kDDdDDDDDDDDdDDk....',
  '...kDDDdDEEDDEEDdDDDk...',
  '...kDDDdDEeDDEeDdDDDk...',
  '...kDDDDdDDDDDDdDDDDk...',
  '..kDDDDDDdDDDDdDDDDDDk..',
  '..kDDDDDDDdDDdDDDDDDDk..',
  '.kDDdDDDDDDDDDDDDDDdDDk.',
  '.kDdkDDDDDDDDDDDDDDkdDk.',
  'kDdk.kDDDDDDDDDDDDk.kdDk',
  'kDk..kDDDDDDDDDDDDk..kDk',
  'kdk..kDDDDDdDDDDDDk..kdk',
  'kDk..kDDDDdDDDDDDDk..kDk',
  '.kk..kDDDDDDDdDDDDk..kk.',
  '.....kDDDDDDDDDDDDk.....',
  '.....kDDDdDDDDDDDDk.....',
  '....kDDDDDDDDDdDDDDk....',
  '....kDDDDDDDDDDDDDDk....',
  '...kDDDdDDDDDDDDdDDDk...',
  '...kDDkDDDkDDDkDDkDDk...',
  '..kDDk.kDk.kDk.kDk.kDk..',
  '..kDk...k...k...k...kk..',
  '..kk....................',
];
const SOMBRA_PAL = { D: '#160a24', d: '#2e1646', E: '#ff1a2a', e: '#ffb0b8' };

// Fragmento de Sombra: um pedacinho que se soltou dela (16x13)
const FRAGMENTO = [
  '.....kkkkk......',
  '...kkDDDDDkk....',
  '..kDDdddddDDk...',
  '.kDDdDDDDDdDDk..',
  '.kDDEEDDDEEDDk..',
  'kDDDEeDDDEeDDDk.',
  'kDDDDDDDDDDDDDk.',
  'kDDDDDkkkDDDDDk.',
  'kDDDDDDDDDDDDDk.',
  '.kDDDDDDDDDDDk..',
  '.kDDkDDDDkDDDk..',
  '..kk.kDDk.kDk...',
  '......kk...k....',
];

// As seis almas (as mesmas cores dos potes do Altar)
const ALMAS4 = [
  { c: '#ff3b3b', nome: 'VERMELHA', virtude: 'AMOR' },
  { c: '#ff9a3a', nome: 'LARANJA', virtude: 'BRAVURA' },
  { c: '#ffe680', nome: 'AMARELA', virtude: 'JUSTIÇA' },
  { c: '#7aff9a', nome: 'VERDE', virtude: 'BONDADE' },
  { c: '#5ac8ff', nome: 'AZUL', virtude: 'PACIÊNCIA' },
  { c: '#c87aff', nome: 'ROXA', virtude: 'PERSEVERANÇA' },
];

function buildSprites11() {
  SPR.sombraRei = spriteFromRows(SOMBRA_REI, false, SOMBRA_PAL);
  SPR.fragmento = spriteFromRows(FRAGMENTO, false, SOMBRA_PAL);
  // a Sombrinha: o mesmo fragmento, mas lilás e de olhos brancos (sem medo)
  SPR.sombrinha = spriteFromRows(FRAGMENTO, false, { D: '#6a5a9a', d: '#8a7aba', E: '#ffffff', e: '#2a1a4a' });
  SPR.almas4 = ALMAS4.map(a => spriteFromRows(SOUL, false, { R: a.c }));
  // dois fragmentos juntos (a segunda luta da trilha)
  const f = SPR.fragmento, fl = spriteFromRows(FRAGMENTO, true, SOMBRA_PAL);
  SPR.fragmentos = makeCanvas(f.width * 2 + 2, f.height, g => { g.drawImage(f, 0, 0); g.drawImage(fl, f.width + 2, 0); });
  // chão de pedra do topo da montanha (onde fica o farol)
  SPR.f4T = {
    stone: [0, 1, 2].map(v => makeTile(g => {
      g.fillStyle = '#8a94a8'; g.fillRect(0, 0, 16, 16);
      g.fillStyle = '#6a748a'; g.fillRect(0, 7, 16, 1); g.fillRect(0, 15, 16, 1); g.fillRect(v * 3 + 4, 0, 1, 7); g.fillRect((v * 5 + 10) % 16, 8, 1, 7);
      g.fillStyle = '#a4aec2'; g.fillRect(1, 1, 5, 1); g.fillRect(9, 9, 4, 1);
      g.fillStyle = '#f4f8ff'; if (v === 1) g.fillRect(11, 2, 3, 2); if (v === 2) g.fillRect(2, 10, 4, 2);
    })),
  };
}
