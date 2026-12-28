/* Onde fica cada desenho no papel de decalques (2048 x 2048). O estúdio e o jogo leem daqui. */
export const LADO = 2048;
export const MAPA = {
  branco: [2, 2, 28, 28],
  teclado: [40, 0, 480, 168], teclado2: [40, 170, 480, 168], teclado3: [40, 340, 480, 168],
  mesaMadeira: [530, 0, 380, 250], mesaFormica: [530, 256, 380, 250], mesaCarbono: [530, 512, 380, 250],
  frenteGab1: [920, 0, 140, 300], frenteGab2: [1066, 0, 140, 300], ladoGab3: [1212, 0, 300, 300],
  freezer: [1520, 0, 300, 560], estufa: [920, 310, 340, 230], salgadinhos: [1270, 310, 240, 460],
  fliperTopo: [40, 512, 230, 90], fliperLado: [280, 512, 210, 420], fliperPainel: [40, 610, 230, 110],
  capaCroche: [40, 730, 230, 230], calendario: [500, 770, 150, 210], santinho: [660, 770, 110, 160],
  botoesCaixa: [780, 770, 170, 120], grade: [960, 550, 200, 200], troncoJogos: [1160, 780, 340, 200],
  tapete: [1520, 570, 340, 230], quadroLuz: [1830, 0, 210, 260], servidor: [1830, 270, 210, 300],
  pelucia: [1520, 810, 200, 170], notas: [1730, 810, 150, 170], radio: [780, 900, 170, 80], filtro: [1870, 580, 170, 170],
  tvVarejo: [1880, 760, 160, 120], aquario: [1870, 890, 170, 90], ventil: [960, 760, 190, 190],
  // cartazes de parede (inventados)
  cartaz: [0, 1000, 256, 340], // 8 em linha
  cartaz2: [0, 1344, 256, 340], // mais 8
  letra: [0, 1690, 1024, 170],   // letreiro da fachada (muda com o nome)
  neon: [1030, 1690, 500, 170], cavalete: [1540, 1690, 200, 300], placaPadaria: [0, 1866, 700, 176], placaSalao: [706, 1866, 700, 176],
  placaCarro: [1412, 1866, 120, 44], vitrine: [1750, 1690, 290, 350], jornal: [1412, 1916, 120, 126]
};
export const uv = (nome, i = 0) => { const [x, y, w, h] = MAPA[nome]; const X = x + i * w; return [(X + 1.5) / LADO, 1 - (y + h - 1.5) / LADO, (X + w - 1.5) / LADO, 1 - (y + 1.5) / LADO]; };
