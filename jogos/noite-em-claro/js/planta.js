/* A casa e a rua: medidas, paredes, portas, móveis, esconderijos. Usado pelo jogo, pelas regras e pelo estúdio.
   x para leste, z para o sul (rua), y para cima. Metros. andar 0 = térreo, 1 = andar de cima. */
export const PISO1 = 3, TETO0 = 2.65, TETO1 = 5.6, ESP = .12;
export const ESC = { x0: 6.5, x1: 7.5, z0: 4.25, z1: 8, n: 16 }; // sobe do sul (z1) para o norte (z0)

/* paredes: [x0,z0,x1,z1,andar, aberturas] ; abertura: [centro ao longo da parede, largura, y0, y1, tipo, id] */
export const PAREDES = [
  // térreo, fora
  { n: 'sul', a: [0, 9], b: [12, 9], an: 0, fora: 1, ab: [[2.2, 2, .9, 2.15, 'janela', 'j_sala'], [5.65, .9, 0, 2.1, 'porta', 'frente'], [9.7, 1.4, .95, 2.15, 'janela', 'j_irma']] },
  { n: 'norte', a: [0, 0], b: [12, 0], an: 0, fora: 1, ab: [[1.6, 1.3, 1.1, 2.1, 'janela', 'j_cozinha'], [4.3, .85, 0, 2.1, 'porta', 'fundos'], [6.4, .8, 1.3, 2.1, 'janela', 'j_costura'], [9.6, 1.4, .95, 2.15, 'janela', 'j_pais']] },
  { n: 'oeste', a: [0, 0], b: [0, 9], an: 0, fora: 1, ab: [] },
  { n: 'leste', a: [12, 0], b: [12, 9], an: 0, fora: 1, ab: [[3.85, .55, 1.15, 2.1, 'janela', 'j_corredor']] },
  // térreo, dentro
  { n: 'coz_sala', a: [0, 4.45], b: [5.2, 4.45], an: 0, ab: [[4.3, 1.1, 0, 2.2, 'arco', 'arco_coz']] },
  { n: 'coz_leste', a: [5.2, 0], b: [5.2, 4.45], an: 0, ab: [[3.85, .85, 0, 2.15, 'arco', 'arco_cor']] },
  { n: 'cor_norte', a: [5.2, 3.25], b: [12, 3.25], an: 0, ab: [[6.4, .8, 0, 2.1, 'porta', 'costura'], [9.2, .85, 0, 2.1, 'porta', 'pais']] },
  { n: 'cor_sul', a: [5.2, 4.45], b: [12, 4.45], an: 0, ab: [[5.85, 1.05, 0, 2.2, 'arco', 'arco_sala'], [8.8, .85, 0, 2.1, 'porta', 'irma']] },
  { n: 'cost_pais', a: [7.6, 0], b: [7.6, 3.25], an: 0, ab: [] },
  { n: 'escada_irma', a: [7.56, 4.45], b: [7.56, 9], an: 0, ab: [] },
  // andar de cima
  { n: 'q_sul', a: [0, 9], b: [7.56, 9], an: 1, fora: 1, ab: [[2.7, 1.9, .85, 2.1, 'janela', 'j_quarto'], [6.6, .7, 1, 2.1, 'janela', 'j_galeria']] },
  { n: 'q_oeste', a: [0, 3.9], b: [0, 9], an: 1, fora: 1, ab: [] },
  { n: 'q_norte', a: [0, 3.9], b: [5.6, 3.9], an: 1, fora: 1, ab: [] },
  { n: 'q_leste', a: [5.6, 2.9], b: [5.6, 9], an: 1, ab: [[5, .85, 0, 2.1, 'porta', 'quarto']] },
  { n: 'h_norte', a: [5.6, 2.9], b: [10.5, 2.9], an: 1, fora: 1, ab: [[6.6, .9, 1, 2, 'janela', 'j_hall'], [8.3, .6, 1.5, 2.05, 'janela', 'j_banho']] },
  { n: 'b_oeste', a: [7.56, 2.9], b: [7.56, 9], an: 1, ab: [[3.55, .8, 0, 2.1, 'porta', 'banheiro']] },
  { n: 'b_leste', a: [10.5, 2.9], b: [10.5, 5.9], an: 1, fora: 1, ab: [] },
  { n: 'b_sul', a: [7.56, 5.9], b: [10.5, 5.9], an: 1, fora: 1, ab: [] },
];
/* cômodos: retângulos [x0,z0,x1,z1] */
export const COMODOS = {
  sala: { nome: 'Sala', an: 0, r: [[0, 4.45, 6.45, 9], [6.45, 8, 7.56, 9]] },
  escada: { nome: 'Escada', an: 0, r: [[6.45, 4.25, 7.56, 8]] },
  cozinha: { nome: 'Cozinha', an: 0, r: [[0, 0, 5.2, 4.45]] },
  costura: { nome: 'Quartinho de costura', an: 0, r: [[5.2, 0, 7.6, 3.25]] },
  corredor: { nome: 'Corredor', an: 0, r: [[5.2, 3.25, 12, 4.45]] },
  pais: { nome: 'Quarto dos pais', an: 0, r: [[7.6, 0, 12, 3.25]] },
  irma: { nome: 'Quarto da sua irmã', an: 0, r: [[7.56, 4.45, 12, 9]] },
  quarto: { nome: 'Seu quarto', an: 1, r: [[0, 3.9, 5.6, 9]] },
  hall: { nome: 'Corredor de cima', an: 1, r: [[5.6, 2.9, 7.56, 4.25], [5.6, 4.25, 6.45, 9], [6.45, 8, 7.56, 9]] },
  banheiro: { nome: 'Banheiro', an: 1, r: [[7.56, 2.9, 10.5, 5.9]] },
  quintal: { nome: 'Quintal', an: 0, r: [[-1.7, -7, 13.4, 0]] },
  lateral: { nome: 'Lado da casa', an: 0, r: [[-1.7, 0, 0, 9]] },
  jardim: { nome: 'Jardim', an: 0, r: [[-1.7, 9, 13.4, 13]] },
  venda: { nome: 'Vendinha', an: 0, r: [[-41, 24.8, -33.6, 30.2]] },
  amigo: { nome: 'Casa do Caio', an: 0, r: [[36, 24.8, 46, 31]] },
  rua: { nome: 'Rua', an: 0, r: [[-75, 13, 80, 34]] },
};
export const DENTRO = ['sala', 'escada', 'cozinha', 'costura', 'corredor', 'pais', 'irma', 'quarto', 'hall', 'banheiro'];
export function comodo(x, z, an) { for (const k in COMODOS) { const c = COMODOS[k]; if (c.an !== an && !(k === 'escada')) continue; for (const [a, b, d, e] of c.r) if (!(k === 'escada' && !an && z < 4.45) && x >= a && x <= d && z >= b && z <= e) return k; } return an ? 'hall' : 'rua'; }

/* portas que mexem: dobradiça (x,z), direção fechada (ang), largura, lado que abre */
export const PORTAS = {
  quarto: { an: 1, x: 5.6, z: 5, w: .85, eixo: 'z', dob: -1, abre: -1, salas: ['quarto', 'hall'], ini: 1 },
  banheiro: { an: 1, x: 7.56, z: 3.55, w: .8, eixo: 'z', dob: -1, abre: 1, salas: ['hall', 'banheiro'], ini: 0, tranca: 1 },
  costura: { an: 0, x: 6.4, z: 3.25, w: .8, eixo: 'x', dob: -1, abre: -1, salas: ['corredor', 'costura'], ini: 0 },
  pais: { an: 0, x: 9.2, z: 3.25, w: .85, eixo: 'x', dob: 1, abre: -1, salas: ['corredor', 'pais'], ini: .35 },
  irma: { an: 0, x: 8.8, z: 4.45, w: .85, eixo: 'x', dob: 1, abre: 1, salas: ['corredor', 'irma'], ini: .4 },
  fundos: { an: 0, x: 4.3, z: 0, w: .85, eixo: 'x', dob: 1, abre: 1, salas: ['quintal', 'cozinha'], ini: 0 },
  frente: { an: 0, x: 5.65, z: 9, w: .9, eixo: 'x', dob: -1, abre: -1, salas: ['jardim', 'sala'], ini: 0, chave: 1 },
  portao: { an: 0, x: 5.65, z: 13, w: 1, eixo: 'x', dob: -1, abre: -1, salas: ['rua', 'jardim'], ini: 0, ferro: 1 },
};
/* móveis fixos: m = modelo, c = centro x,z ; t = tamanho x,z,altura ; g = giro em graus ; y = altura do chão do móvel; s = sem colisão */
export const MOVEIS = [
  // sala
  { m: 'sofa', c: [3.5, 6.8], t: [.95, 2.15, .82], g: -90 }, { m: 'rack', c: [.32, 6.8], t: [.5, 1.7, .5], g: 90 }, { m: 'tv', c: [.36, 6.8], t: [.55, .8, .65], y: .5, g: 90, s: 1 }, { m: 'mesinha', c: [1.95, 6.8], t: [.62, 1.05, .4], g: 90 },
  { m: 'poltrona', c: [1.55, 5.15], t: [.85, .85, .85], g: 20 }, { m: 'estante', c: [3, 4.7], t: [1.1, .36, 1.95], g: 0 }, { m: 'tapete_sala', c: [2.2, 6.8], t: [2.6, 2.4, .01], s: 1, g: 0 }, { m: 'aparador', c: [4.55, 8.78], t: [.85, .32, .8], g: 180 }, { m: 'samambaia', c: [.4, 8.55], t: [.45, .45, 1], g: 0 }, { m: 'relogio', c: [6.36, 6.1], t: [.1, .4, .7], y: 1.55, s: 1, g: -90, livre: 1 }, { m: 'quadros_sala', c: [.07, 5.5], t: [.04, 1, .5], y: 1.5, s: 1, g: 90 }, { m: 'cortina_sala', c: [2.2, 8.86], t: [2.5, .14, 2.2], y: .2, s: 1, g: 180 }, { m: 'lustre', c: [2.6, 6.8], t: [.5, .5, .5], y: 2.1, s: 1, g: 0 },
  // cozinha
  { m: 'pia', c: [1.45, .34], t: [2.8, .6, .9], g: 0 }, { m: 'fogao', c: [3.16, .36], t: [.58, .6, .9], g: 0 }, { m: 'geladeira', c: [.42, 3.72], t: [.74, .72, 1.75], g: 90 }, { m: 'mesa_coz', c: [2.45, 2.6], t: [1.3, .82, .77], g: 0 }, { m: 'cadeira', c: [2.05, 3.22], t: [.42, .42, .9], g: 176 }, { m: 'cadeira', c: [2.9, 3.28], t: [.42, .42, .9], g: 188 }, { m: 'cadeira', c: [2.15, 1.98], t: [.42, .42, .9], g: 6 }, { m: 'cadeira', c: [3.5, 2.62], t: [.42, .42, .9], g: -105 }, { m: 'filtro', c: [2.55, .32], t: [.28, .28, .55], y: .9, s: 1, g: 0 }, { m: 'microondas', c: [.42, .32], t: [.5, .38, .3], y: .9, s: 1, g: 0 }, { m: 'armario_alto', c: [.62, .2], t: [1.1, .36, .65], y: 1.55, s: 1, g: 0 }, { m: 'armario_alto', c: [3.05, .2], t: [.95, .36, .65], y: 1.6, s: 1, g: 0 }, { m: 'louca', c: [2.0, .3], t: [.4, .35, .25], y: .9, s: 1, g: 0 }, { m: 'lixeira', c: [4.98, 1.0], t: [.3, .3, .5], g: 0 }, { m: 'paneleiro', c: [4.95, 2.2], t: [.4, .9, 1.7], g: -90 }, { m: 'calendario', c: [5.13, 3.05], t: [.02, .3, .45], y: 1.4, s: 1, g: -90 }, { m: 'lampada_coz', c: [2.45, 2.5], t: [.3, .3, .5], y: 2.1, s: 1, g: 0 }, { m: 'pano_prato', c: [3.16, .69], t: [.3, .03, .4], y: .45, s: 1, g: 0 },
  // costura
  { m: 'maquina_costura', c: [7.28, 1.15], t: [.5, 1.05, 1.05], g: -90 }, { m: 'cadeira', c: [6.72, 1.15], t: [.42, .42, .9], g: 95 }, { m: 'prateleira_panos', c: [5.42, 2.1], t: [.36, 1.3, 1.9], g: 90 }, { m: 'tabua_passar', c: [7.4, 2.45], t: [.22, .5, 1.45], g: -90 }, { m: 'caixas', c: [5.5, .35], t: [.5, .45, .9], g: 0 },
  // corredor
  { m: 'oratorio', c: [11.76, 3.85], t: [.36, .5, .85], g: -90 }, { m: 'passadeira', c: [8.6, 3.85], t: [5.8, .7, .01], s: 1, g: 0 }, { m: 'retratos', c: [7.6, 3.33], t: [1.4, .04, .7], y: 1.35, s: 1, g: 0 }, { m: 'retratos2', c: [10.7, 4.37], t: [1.2, .04, .6], y: 1.4, s: 1, g: 180 },
  // quarto dos pais
  { m: 'cama_casal', c: [10.92, 1.6], t: [2.06, 1.55, .55], g: -90 }, { m: 'criado', c: [11.74, .55], t: [.42, .42, .55], g: -90 }, { m: 'criado', c: [11.74, 2.72], t: [.42, .42, .55], g: -90 }, { m: 'guarda_roupa', c: [7.98, 1.55], t: [.6, 2, 2.2], g: 90 }, { m: 'penteadeira', c: [9.0, .28], t: [.9, .42, 1.4], g: 0, livre: 1 }, { m: 'cruz', c: [11.9, 1.6], t: [.04, .2, .3], y: 1.7, s: 1, g: -90 }, { m: 'cortina_pais', c: [9.9, .14], t: [1.5, .12, 2], y: .25, s: 1, g: 0 }, { m: 'tapete_pais', c: [9.6, 2.5], t: [1.1, .6, .01], s: 1, g: 0 },
  // quarto da irmã
  { m: 'cama_irma', c: [11.42, 7.6], t: [1, 2.05, .6], g: 180 }, { m: 'criado_irma', c: [11.72, 6.3], t: [.42, .4, .5], g: -90 }, { m: 'casinha', c: [7.86, 8.3], t: [.45, .9, .95], g: 90 }, { m: 'prateleira_brinq', c: [7.8, 6.6], t: [.34, 1.4, 1.2], g: 90 }, { m: 'guarda_roupa_irma', c: [10.6, 4.8], t: [1.2, .5, 1.9], g: 0 }, { m: 'escrivaninha_irma', c: [9.4, 8.7], t: [1, .45, .72], g: 180 }, { m: 'tapete_irma', c: [9.6, 6.8], t: [1.7, 1.7, .01], s: 1, g: 0 }, { m: 'cortina_irma', c: [9.7, 8.88], t: [1.7, .12, 1.9], y: .4, s: 1, g: 180 }, { m: 'bandeirinhas', c: [9.8, 7], t: [3.6, 3.2, .3], y: 2.3, s: 1, g: 0 },
  // seu quarto
  { m: 'cama', c: [.62, 7.7], t: [1.04, 2.1, .5], an: 1, g: 180, id: 'cama0' }, { m: 'cama', c: [4.98, 7.7], t: [1.04, 2.1, .5], an: 1, g: 180, id: 'cama1' }, { m: 'escrivaninha', c: [1.9, 4.27], t: [1.5, .6, .75], an: 1, g: 0 }, { m: 'pc', c: [1.9, 4.2], t: [1.3, .5, .6], y: .75, an: 1, s: 1, g: 0 }, { m: 'cadeira_pc', c: [1.98, 5.0], t: [.5, .5, .95], an: 1, s: 1, g: 168 }, { m: 'guarda_roupa_meu', c: [3.85, 4.22], t: [1.3, .52, 2], an: 1, g: 0 }, { m: 'criado', c: [1.4, 8.72], t: [.42, .4, .5], an: 1, g: 180, id: 'criado' }, { m: 'tapete_meu', c: [2.7, 6.2], t: [2, 1.4, .01], an: 1, s: 1, g: 6 }, { m: 'posteres', c: [.07, 6.1], t: [.03, 1.6, .8], y: 1.3, an: 1, s: 1, g: 90 }, { m: 'prateleira_minha', c: [.2, 4.9], t: [.3, 1, .3], y: 1.5, an: 1, s: 1, g: 90 }, { m: 'violao', c: [5.3, 6.2], t: [.4, .3, 1], an: 1, s: 1, g: -90 }, { m: 'cortina_meu', c: [2.7, 8.88], t: [2.3, .12, 2.1], y: .2, an: 1, s: 1, g: 180 }, { m: 'bagunca', c: [3.6, 5.6], t: [.9, .8, .2], an: 1, s: 1, g: 0 }, { m: 'pipa_parede', c: [5.52, 7.2], t: [.03, .8, .8], y: 1.4, an: 1, s: 1, g: -90 },
  // hall de cima
  { m: 'planta_hall', c: [5.86, 8.72], t: [.36, .36, .8], an: 1, g: 0 }, { m: 'quadro_hall', c: [5.67, 6.8], t: [.03, .6, .7], y: 1.35, an: 1, s: 1, g: 90 },
  // banheiro
  { m: 'lavatorio', c: [9.1, 3.16], t: [.62, .46, .85], an: 1, g: 0 }, { m: 'espelho', c: [9.1, 2.98], t: [.55, .04, .7], y: 1.2, an: 1, s: 1, g: 0 }, { m: 'privada', c: [10.12, 4.15], t: [.7, .42, .8], an: 1, g: -90 }, { m: 'box_banho', c: [9.55, 5.42], t: [1.8, .85, .1], an: 1, s: 1, g: 180 }, { m: 'cesto_roupa', c: [7.9, 5.55], t: [.42, .42, .62], an: 1, g: 0 }, { m: 'tapete_banho', c: [9.1, 3.75], t: [.7, .45, .02], an: 1, s: 1, g: 0 },
  // quintal
  { m: 'puxadinho', c: [1, -5.7], t: [4.4, 2.2, 2.4], s: 1, g: 0 }, { m: 'gerador', c: [.1, -5.7], t: [.85, .6, .65], g: 0, id: 'ger0', dyn: 1 }, { m: 'gerador', c: [1.7, -5.7], t: [.85, .6, .65], g: 0, id: 'ger1', dyn: 1 }, { m: 'quadro_luz', c: [.9, -6.86], t: [.5, .16, .7], y: 1.1, s: 1, g: 0 }, { m: 'tanque', c: [7.4, -.42], t: [1.2, .6, .95], g: 180 }, { m: 'maquina_lavar', c: [8.4, -.42], t: [.6, .6, .95], g: 180 }, { m: 'varal', c: [7.6, -3.4], t: [5.6, .1, 2.1], s: 1, g: 0 }, { m: 'jabuticabeira', c: [11.7, -5.1], t: [.5, .5, 4], g: 0 }, { m: 'botijao', c: [3.05, -.3], t: [.4, .4, .6], g: 0 }, { m: 'entulho', c: [4.6, -6.5], t: [1.8, .7, .8], g: 0 }, { m: 'bicicleta', c: [10.6, -.35], t: [1.6, .4, 1], g: 0 }, { m: 'vasos', c: [-1.3, -1.2], t: [.5, 1.6, .7], g: 0 },
  // jardim
  { m: 'canteiro', c: [.8, 12.4], t: [4.4, .8, .7], g: 0 }, { m: 'canteiro', c: [10.4, 12.3], t: [4.6, 1, .7], g: 180 }, { m: 'banco_jardim', c: [2.2, 9.5], t: [1.4, .5, .8], g: 0 }, { m: 'anao', c: [7.5, 12.2], t: [.3, .3, .6], g: 200 }, { m: 'arbusto', c: [10.8, 10.2], t: [1.4, 1, 1.2], g: 0 },
];
/* cortinas, armários e outros lugares onde dá para sumir: p = onde o corpo fica; de = de onde se entra */
export const ESCONDE = [
  { id: 'cortina', nome: 'Atrás da cortina', x: 3.55, z: 8.72, an: 0, y: 0, olha: 0, com: 'sala' },
  { id: 'escada', nome: 'Debaixo da escada', x: 6.95, z: 5.1, an: 0, y: 0, olha: 1.57, com: 'sala', de: [6.15, 5.1], abaixa: 1 },
  { id: 'mesa', nome: 'Debaixo da mesa', x: 2.45, z: 2.6, an: 0, y: 0, olha: -1.57, com: 'cozinha', de: [3.0, 1.9], abaixa: 1 },
  { id: 'cortina_costura', nome: 'Atrás dos panos', x: 5.5, z: 2.95, an: 0, y: 0, olha: -1.57, com: 'costura' },
  { id: 'cama_irma', nome: 'Debaixo da cama', x: 11.4, z: 7.6, an: 0, y: 0, olha: 1.57, com: 'irma', de: [10.6, 7.5], abaixa: 2 },
  { id: 'guarda_meu', nome: 'Dentro do guarda-roupa', x: 3.6, z: 4.25, an: 1, y: 0, olha: 3.14, com: 'quarto', de: [3.6, 4.85] },
  { id: 'box', nome: 'Atrás da cortina do banho', x: 10, z: 5.45, an: 1, y: 0, olha: 0, com: 'banheiro', de: [9.2, 4.75] },
  { id: 'tanque', nome: 'Atrás do tanque', x: 9.1, z: -.4, an: 0, y: 0, olha: 0, com: 'quintal', abaixa: 1 },
  { id: 'arbusto_j', nome: 'Atrás do arbusto', x: 11.6, z: 10.9, an: 0, y: 0, olha: 3.14, com: 'jardim', abaixa: 1 },
  // rua: servem para o tio
  { id: 'cacamba', nome: 'Atrás da caçamba', x: -12, z: 24.05, an: 0, y: 0, olha: 0, com: 'rua', abaixa: 1 },
  { id: 'banca', nome: 'Atrás da banca', x: -24.5, z: 24.1, an: 0, y: 0, olha: 0, com: 'rua', abaixa: 1 },
  { id: 'moita1', nome: 'Na moita', x: 14.6, z: 24, an: 0, y: 0, olha: 0, com: 'rua', abaixa: 1 },
  { id: 'moita2', nome: 'Na moita', x: 27, z: 14.0, an: 0, y: 0, olha: 3.14, com: 'rua', abaixa: 1 },
  { id: 'ponto', nome: 'Atrás do ponto de ônibus', x: 31.4, z: 24.1, an: 0, y: 0, olha: 0, com: 'rua', abaixa: 1 },
  { id: 'fusca', nome: 'Atrás do carro parado', x: -5.6, z: 14.4, an: 0, y: 0, olha: 3.14, com: 'rua', abaixa: 1 },
  { id: 'kombi', nome: 'Atrás da perua', x: 21, z: 23.2, an: 0, y: 0, olha: 0, com: 'rua', abaixa: 1 },
  { id: 'poste_lixo', nome: 'Atrás dos latões', x: -19, z: 14, an: 0, y: 0, olha: 3.14, com: 'rua', abaixa: 1 },
];
/* rua */
export const RUA = { z0: 15.4, z1: 22.4, xa: -72, xb: 78, venda: { x: -37.3, z: 24.8, porta: 2.6 }, amigo: { x: 40.5, z: 26.2 } };
export const OBJ_RUA = [
  { m: 'carro_parado', c: [-5.6, 16.4], t: [4, 1.7, 1.45], g: 0, cor: '#6d7f86' }, { m: 'perua', c: [21, 21.3], t: [4.4, 1.8, 1.95], g: 0 }, { m: 'cacamba', c: [-12, 22.95], t: [2.6, 1.5, 1.3], g: 2 }, { m: 'banca', c: [-24.5, 23], t: [2.6, 1.6, 2.4], g: 0 }, { m: 'ponto', c: [31.4, 23.3], t: [2.6, .5, 2.3], g: 0 }, { m: 'moita', c: [14.6, 23.2], t: [2.2, 1.1, 1.25], g: 0 }, { m: 'moita', c: [27, 14.8], t: [2.2, 1.0, 1.25], g: 180 }, { m: 'latoes', c: [-19, 14.8], t: [1.8, .7, 1.1], g: 0 }, { m: 'carro_parado', c: [36.2, 16.5], t: [4, 1.7, 1.45], g: 180, cor: '#7a3d33' }, { m: 'carro_parado', c: [-47, 21.3], t: [4, 1.7, 1.45], g: 0, cor: '#58614a' },
  ...[-60, -42, -16, 9.8, 24, 46, 64].map((x, i) => ({ m: 'poste', c: [x, 14.9], t: [.3, .3, 7], g: 0 })),
  ...[[-29, 14.6], [2, 14.5], [18, 24.1], [-7, 24.1], [52, 14.5], [-52, 24.1], [33, 14.5]].map(([x, z], i) => ({ m: 'arvore' + (i % 2), c: [x, z], t: [.45, .45, 5], g: i * 77 })),
];
/* muro do quintal e do jardim: colisões e desenho */
export const MUROS = [[-1.7, -7, 13.4, -7, 2.3], [-1.7, -7, -1.7, 13, 2.3], [13.4, -7, 13.4, 13, 2.3], [-1.7, 13, 5.15, 13, 1.15], [6.15, 13, 13.4, 13, 1.15]];
/* dinheiro escondido: x,z,y,andar, onde */
export const DINHEIRO = [
  [4.35, 8.78, .86, 0, 'na tigela das chaves'], [3.9, 7.55, .5, 0, 'no vão do sofá'], [1.95, 7.15, .43, 0, 'na mesinha, do lado do seu pai'], [3.2, 4.78, 1.02, 0, 'na estante'], [1.35, 5.3, .5, 0, 'na poltrona'], [.4, 8.3, .1, 0, 'embaixo da samambaia'],
  [.62, .34, 1.24, 0, 'em cima do micro-ondas'], [4.93, 2.45, 1.05, 0, 'no pote de açúcar'], [2.9, 2.75, .8, 0, 'na mesa da cozinha'], [.42, 3.72, 1.78, 0, 'em cima da geladeira'],
  [7.25, 1.55, .82, 0, 'na caixa de botões'], [5.45, 1.7, .78, 0, 'no meio dos panos'], [11.7, 3.98, .87, 0, 'aos pés do santo'], [6.95, 3.6, .02, 0, 'no tapete do corredor'],
  [8.7, .3, .8, 0, 'na bolsa da sua mãe'], [11.72, 2.7, .58, 0, 'no criado-mudo dos seus pais'], [9.7, 8.68, .75, 0, 'no cofrinho da sua irmã'], [7.84, 6.3, .62, 0, 'na prateleira de brinquedos'],
  [8.4, -.4, .97, 0, 'no bolso da calça, na máquina'], [4.2, -6.4, .55, 0, 'no entulho'], [2.2, 9.5, .47, 0, 'no banco do jardim'], [7.5, 12.0, .05, 0, 'atrás do anão'], [9.1, 3.1, .88, 1, 'na pia do banheiro'], [7.9, 5.5, .64, 1, 'numa calça suja'],
];
export const RATOEIRAS = [[4.5, 5.1, 0], [5.0, 7.2, 0], [5.85, 4.0, 0], [4.15, 1.1, 0], [3.3, 1.25, 0], [1.2, 3.6, 0], [7.4, 3.65, 0], [10.1, 4.1, 0], [6.2, 2.2, 0], [6.1, 8.4, 0], [4.95, 5.95, 0], [8.7, 5.0, 0], [6.05, 5.9, 1], [6.3, 3.4, 1], [4.6, 3.7, 0], [2.6, 5.6, 0]];
/* tábuas que rangem: x0,z0,x1,z1,andar */
export const RANGE = [[4.2, 5.7, 4.75, 6.4, 0], [5.4, 6.8, 6.1, 7.2, 0], [7.7, 3.4, 8.3, 4.3, 0], [10.2, 3.4, 10.7, 4.3, 0], [5.68, 6.1, 6.4, 6.7, 1], [6.5, 3.3, 7.3, 3.7, 1], [2.4, 5.5, 3.1, 6.1, 1]];
export const DEGRAUS = [4, 9, 13]; // rangem
export const BRINQUEDOS = [[9.3, 6.2, 0], [10.2, 6.9, 0], [9.0, 7.5, 0], [10.1, 8.0, 0], [8.7, 6.0, 0]];
export const CAMAS = [{ x: .62, z: 7.7, y: .56, sai: [1.5, 7.3] }, { x: 4.98, z: 7.7, y: .56, sai: [4.1, 7.3] }, { x: 2.15, z: 7.75, y: .2, sai: [2.15, 6.5] }, { x: 3.4, z: 7.75, y: .2, sai: [3.4, 6.5] }];
/* câmeras do PC */
export const CAMERAS = [
  { id: 'sala', nome: 'Sala', x: 6.25, y: 2.4, z: 4.75, an: 0, yaw: 2.12, pitch: -.42, com: 'sala' },
  { id: 'corredor', nome: 'Corredor', x: 5.4, y: 2.45, z: 3.42, an: 0, yaw: -1.62, pitch: -.3, com: 'corredor' },
  { id: 'cozinha', nome: 'Cozinha', x: 4.95, y: 2.4, z: 4.2, an: 0, yaw: .85, pitch: -.45, com: 'cozinha' },
  { id: 'irma', nome: 'Babá eletrônica', x: 7.75, y: 1.6, z: 5.75, an: 0, yaw: -1.95, pitch: -.2, com: 'irma' },
  { id: 'escada', nome: 'Escada', x: 6.05, y: 5.35, z: 8.75, an: 1, yaw: -.12, pitch: -.42, com: 'hall' },
  { id: 'quintal', nome: 'Gerador', x: 3.9, y: 2.35, z: -4.2, an: 0, yaw: 1.15, pitch: -.35, com: 'quintal' },
  { id: 'rua', nome: 'Portão', x: 5.0, y: 2.6, z: 12.7, an: 0, yaw: 2.75, pitch: -.22, com: 'rua' },
];

/* ---------- colisão ---------- */
export function alturaEscada(z) { const k = (ESC.z1 - z) / (ESC.z1 - ESC.z0); return Math.max(0, Math.min(1, k)) * PISO1; }
export const naEscada = (x, z) => x > ESC.x0 - .06 && x < ESC.x1 + .06 && z > ESC.z0 && z < ESC.z1;
export const chaoEm = (x, z, an) => naEscada(x, z) ? alturaEscada(z) : an ? PISO1 : 0;
const caixas = [[], []], poe = (an, x0, z0, x1, z1, h, tag) => caixas[an].push({ x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1), h, tag });
export const SEGS = [[], []]; // pedaços de parede inteiros, para visão: [x0,z0,x1,z1]
for (const p of PAREDES) {
  const hz = p.a[1] === p.b[1], e = ESP / 2; let c = hz ? p.a[0] : p.a[1]; const fim = hz ? p.b[0] : p.b[1], k = hz ? p.a[1] : p.a[0];
  const ab = p.ab.filter(a => a[4] !== 'janela').sort((a, b) => a[0] - b[0]); const pedaco = (a, b) => { if (b - a < .01) return; hz ? poe(p.an, a, k - e, b, k + e, 9, p.n) : poe(p.an, k - e, a, k + e, b, 9, p.n); SEGS[p.an].push(hz ? [a, k, b, k] : [k, a, k, b]); };
  for (const [m, w] of ab) { pedaco(c, m - w / 2); c = m + w / 2; } pedaco(c, fim);
}
for (const [x0, z0, x1, z1, h] of MUROS) poe(0, x0 - .08, z0 - .08, x1 + .08, z1 + .08, h < 2 ? 1.15 : 9, 'muro'), h > 2 && SEGS[0].push([x0, z0, x1, z1]);
for (const m of [...MOVEIS, ...OBJ_RUA]) if (!m.s) poe(m.an || 0, m.c[0] - m.t[0] / 2, m.c[1] - m.t[1] / 2, m.c[0] + m.t[0] / 2, m.c[1] + m.t[1] / 2, m.t[2], m.m);
// escada: lado aberto (corrimão), fundo e o vão de cima
poe(0, 6.42, 4.45, 6.5, 8.0, 1.0, 'corrimao'); poe(0, 6.45, 4.2, 7.56, 4.45, 9, 'fundo_escada'); SEGS[0].push([6.45, 4.45, 7.56, 4.45]);
poe(1, 6.42, 4.25, 6.5, 8.04, 1, 'corrimao'); poe(1, 6.45, 7.98, 7.56, 8.06, 1, 'corrimao');
// limites da rua e fachadas dos vizinhos
poe(0, -75, 10, -1.9, 13.05, 9, 'viz'); poe(0, 13.5, 10, 80, 13.05, 9, 'viz'); poe(0, RUA.xa - 3, 13, RUA.xa, 34, 9, 'fim'); poe(0, RUA.xb, 13, RUA.xb + 3, 34, 9, 'fim');
poe(0, -75, 24.7, -41, 34, 9, 'viz'); poe(0, -33.6, 24.7, 36, 34, 9, 'viz'); poe(0, 46, 24.7, 80, 34, 9, 'viz');
// vendinha: paredes, balcão, prateleiras; casa do Caio: garagem aberta
poe(0, -41, 24.7, -39.2, 25, 9, 'venda'); poe(0, -35.4, 24.7, -33.6, 25, 9, 'venda'); poe(0, -41.1, 24.7, -40.9, 30.4, 9, 'venda'); poe(0, -33.7, 24.7, -33.5, 30.4, 9, 'venda'); poe(0, -41, 30.1, -33.6, 30.4, 9, 'venda'); poe(0, -40.9, 28.0, -35.6, 28.65, 1.05, 'balcao'); poe(0, -40.9, 25.1, -40.35, 27.6, 2, 'prat'); poe(0, -34.3, 25.1, -33.7, 29.9, 2, 'prat'); poe(0, -38.4, 26.2, -36.6, 26.75, 1.3, 'gondola');
poe(0, 36, 24.7, 38.6, 31, 9, 'amigo'); poe(0, 42.4, 24.7, 46, 31, 9, 'amigo'); poe(0, 38.6, 29.6, 42.4, 31, 9, 'amigo'); poe(0, 38.7, 28.2, 40.0, 29.2, .5, 'sofa_caio');
for (const [a, b, c, d] of [[-41, 24.8, -39.2, 24.8], [-35.4, 24.8, -33.6, 24.8], [-41, 24.8, -41, 30.2], [-33.6, 24.8, -33.6, 30.2], [-75, 24.7, -41, 24.7], [-33.6, 24.7, 36, 24.7], [46, 24.7, 80, 24.7], [38.6, 24.7, 38.6, 30], [42.4, 24.7, 42.4, 30]]) SEGS[0].push([a, b, c, d]);
export const CAIXAS = caixas;

/* folha da porta como caixa/segmento, conforme a abertura (0 fechada, 1 aberta) */
export function folha(id, ab) { const p = PORTAS[id], hx = p.eixo === 'x' ? p.x + p.dob * p.w / 2 : p.x, hz = p.eixo === 'z' ? p.z + p.dob * p.w / 2 : p.z; let dx = p.eixo === 'x' ? -p.dob : 0, dz = p.eixo === 'z' ? -p.dob : 0; const nx = p.eixo === 'z' ? p.abre : 0, nz = p.eixo === 'x' ? p.abre : 0, a = ab * 1.65; const ux = dx * Math.cos(a) + nx * Math.sin(a), uz = dz * Math.cos(a) + nz * Math.sin(a); return { hx, hz, ux, uz, x1: hx + ux * p.w, z1: hz + uz * p.w }; }

/* empurra um círculo para fora das caixas. Devolve [x,z] */
export function empurra(x, z, r, an, portas, y = null) {
  const L = caixas[an]; for (let v = 0; v < 3; v++) { let mexeu = false; for (let i = 0; i < L.length; i++) { const c = L[i]; if (x < c.x0 - r || x > c.x1 + r || z < c.z0 - r || z > c.z1 + r) continue; const qx = Math.max(c.x0, Math.min(c.x1, x)), qz = Math.max(c.z0, Math.min(c.z1, z)); let dx = x - qx, dz = z - qz; const d = Math.hypot(dx, dz); if (d >= r) continue; if (d > 1e-5) { x = qx + dx / d * r; z = qz + dz / d * r; } else { const e = [x - c.x0, c.x1 - x, z - c.z0, c.z1 - z], m = Math.min(...e), k = e.indexOf(m); if (k === 0) x = c.x0 - r; else if (k === 1) x = c.x1 + r; else if (k === 2) z = c.z0 - r; else z = c.z1 + r; } mexeu = true; }
    if (portas) for (const id in PORTAS) { const p = PORTAS[id]; if (p.an !== an || Math.abs(p.x - x) > 1.6 || Math.abs(p.z - z) > 1.6) continue; const ab = portas[id]; if (ab > .15 && ab < .75) continue; const f = folha(id, ab); if (ab >= .75) continue; const t = Math.max(0, Math.min(1, ((x - f.hx) * f.ux + (z - f.hz) * f.uz) / p.w)), qx = f.hx + f.ux * p.w * t, qz = f.hz + f.uz * p.w * t, dx = x - qx, dz = z - qz, d = Math.hypot(dx, dz); if (d < r && d > 1e-5) { x = qx + dx / d * r; z = qz + dz / d * r; mexeu = true; } }
    if (!mexeu) break; }
  return [x, z];
}
const cruzaSeg = (ax, az, bx, bz, cx, cz, dx, dz) => { const r = (bx - ax) * (dz - cz) - (bz - az) * (dx - cx); if (Math.abs(r) < 1e-9) return false; const t = ((cx - ax) * (dz - cz) - (cz - az) * (dx - cx)) / r, u = ((cx - ax) * (bz - az) - (cz - az) * (bx - ax)) / r; return t > 0 && t < 1 && u > 0 && u < 1; };
const cruzaCaixa = (ax, az, bx, bz, c) => { let t0 = 0, t1 = 1; const dx = bx - ax, dz = bz - az; for (const [o, d, a, b] of [[ax, dx, c.x0, c.x1], [az, dz, c.z0, c.z1]]) { if (Math.abs(d) < 1e-9) { if (o < a || o > b) return false; } else { let q = (a - o) / d, w = (b - o) / d; if (q > w) [q, w] = [w, q]; t0 = Math.max(t0, q); t1 = Math.min(t1, w); if (t0 > t1) return false; } } return true; };
/* dá para ver de a até b? alt = altura do que é olhado (abaixado some atrás de móvel) */
export function ve(ax, az, aan, bx, bz, ban, alt, portas) {
  if (aan !== ban && !(naEscada(ax, az) || naEscada(bx, bz))) return false; const an = naEscada(ax, az) ? ban : aan;
  for (const s of SEGS[an]) if (cruzaSeg(ax, az, bx, bz, ...s)) return false;
  for (const id in PORTAS) { const p = PORTAS[id]; if (p.an !== an || p.ferro) continue; if (portas[id] > .75) continue; const f = folha(id, portas[id]); if (cruzaSeg(ax, az, bx, bz, f.hx, f.hz, f.x1, f.z1)) return false; }
  for (const c of caixas[an]) if (c.h < 8 && c.h > alt - .12 && !(c.tag === 'corrimao') && !(bx > c.x0 && bx < c.x1 && bz > c.z0 && bz < c.z1) && !(ax > c.x0 - .3 && ax < c.x1 + .3 && az > c.z0 - .3 && az < c.z1 + .3) && cruzaCaixa(ax, az, bx, bz, c)) return false;
  return true;
}

/* ---------- caminho da família ---------- */
const PASSO = .2, GX0 = -1.8, GZ0 = -7.2, GW = Math.ceil(15.4 / PASSO), GH = Math.ceil(20.6 / PASSO); const grade = [0, 1].map(an => { const g = new Uint8Array(GW * GH); for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const x = GX0 + i * PASSO, z = GZ0 + j * PASSO; let ok = 1; for (const c of caixas[an]) if (x > c.x0 - .24 && x < c.x1 + .24 && z > c.z0 - .24 && z < c.z1 + .24) { ok = 0; break; } if (an === 1 && !(x > .1 && x < 10.4 && z > 3 && z < 8.9)) ok = 0; if (an === 0 && naEscada(x, z)) ok = 0; if (an === 1 && x > 6.45 && x < 7.56 && z > 4.2 && z < 8.05) ok = 0; g[j * GW + i] = ok; } return g; });
// vão das portas sempre livre na grade (a porta abre)
for (const id in PORTAS) { const p = PORTAS[id]; for (let k = -2; k <= 2; k++) { const x = p.x + (p.eixo === 'z' ? k * PASSO : 0), z = p.z + (p.eixo === 'x' ? k * PASSO : 0); const i = Math.round((x - GX0) / PASSO), j = Math.round((z - GZ0) / PASSO); if (i >= 0 && j >= 0 && i < GW && j < GH) grade[p.an][j * GW + i] = 1; } }
// só vale o que se alcança a pé
for (const [an, sx, sz] of [[0, 4.3, 7.3], [1, 6, 5.5]]) { const g = grade[an], s = Math.round((sz - GZ0) / PASSO) * GW + Math.round((sx - GX0) / PASSO), v = new Uint8Array(GW * GH), F = [s]; v[s] = 1; while (F.length) { const n = F.pop(); for (const d of [1, -1, GW, -GW]) { const m = n + d; if (m >= 0 && m < v.length && g[m] && !v[m]) { v[m] = 1; F.push(m); } } } for (let i = 0; i < g.length; i++) if (!v[i]) g[i] = 0; }
const cel = (x, z) => [Math.max(0, Math.min(GW - 1, Math.round((x - GX0) / PASSO))), Math.max(0, Math.min(GH - 1, Math.round((z - GZ0) / PASSO)))];
const livrePerto = (g, i, j) => { if (g[j * GW + i]) return [i, j]; for (let r = 1; r < 12; r++) { let m = null, q = 1e9; for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { if (Math.max(Math.abs(a), Math.abs(b)) !== r) continue; const x = i + a, y = j + b; if (x < 0 || y < 0 || x >= GW || y >= GH || !g[y * GW + x]) continue; const d = a * a + b * b; if (d < q) { q = d; m = [x, y]; } } if (m) return m; } return null; };
const gs = new Float32Array(GW * GH), vem = new Int32Array(GW * GH), marca = new Int32Array(GW * GH); let vez = 0;
function aestrela(an, ax, az, bx, bz) {
  const g = grade[an], A = livrePerto(g, ...cel(ax, az)), B = livrePerto(g, ...cel(bx, bz)); if (!A || !B) return null; vez++; const s = A[1] * GW + A[0], t = B[1] * GW + B[0]; const heap = [[0, s]]; gs[s] = 0; vem[s] = -1; marca[s] = vez; const h = n => { const dx = Math.abs(n % GW - B[0]), dy = Math.abs((n / GW | 0) - B[1]); return Math.max(dx, dy) + .414 * Math.min(dx, dy); };
  const push = (f, n) => { let i = heap.length; heap.push([f, n]); while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } }, pop = () => { const r = heap[0], u = heap.pop(); if (heap.length) { heap[0] = u; let i = 0; for (; ;) { let l = 2 * i + 1; if (l >= heap.length) break; if (l + 1 < heap.length && heap[l + 1][0] < heap[l][0]) l++; if (heap[i][0] <= heap[l][0]) break; [heap[l], heap[i]] = [heap[i], heap[l]]; i = l; } } return r; };
  while (heap.length) { const [f, n] = pop(); if (n === t) break; if (f > gs[n] + h(n) + 1e-3) continue; const x = n % GW, y = n / GW | 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { if (!a && !b) continue; const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= GW || Y >= GH) continue; const m = Y * GW + X; if (!g[m]) continue; if (a && b && (!g[y * GW + X] || !g[Y * GW + x])) continue; const c = gs[n] + (a && b ? 1.414 : 1); if (marca[m] !== vez || c < gs[m] - 1e-6) { marca[m] = vez; gs[m] = c; vem[m] = n; push(c + h(m), m); } } }
  if (marca[t] !== vez) return null; const P = []; for (let n = t; n >= 0; n = vem[n]) P.push([GX0 + (n % GW) * PASSO, GZ0 + (n / GW | 0) * PASSO]); P.reverse(); // estica a corda
  const limpo = (p, q) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]), k = Math.ceil(d / .1); for (let i = 1; i < k; i++) { const [u, v] = cel(p[0] + (q[0] - p[0]) * i / k, p[1] + (q[1] - p[1]) * i / k); if (!g[v * GW + u]) return false; } return true; };
  const R = [P[0]]; let i = 0; while (i < P.length - 1) { let j = Math.min(P.length - 1, i + 40); while (j > i + 1 && !limpo(P[i], P[j])) j--; R.push(P[j]); i = j; } return R;
}
/* caminho entre andares: lista de [x,z,andar] */
export function caminho(ax, az, aan, bx, bz, ban) {
  const nE = naEscada(ax, az); const pe = [7, 8.35], topo = [7, 3.95]; if (nE) { const vai = ban ? [7, ESC.z0 - .3, 1] : [7, ESC.z1 + .35, 0]; const r = aestrela(ban, vai[0], vai[1], bx, bz); return r ? [vai, ...r.map(p => [p[0], p[1], ban])] : null; }
  if (aan === ban) { const r = aestrela(aan, ax, az, bx, bz); return r && r.map(p => [p[0], p[1], aan]); }
  const [p, q] = aan ? [topo, pe] : [pe, topo], r1 = aestrela(aan, ax, az, ...p), r2 = aestrela(ban, ...q, bx, bz); return r1 && r2 ? [...r1.map(p => [p[0], p[1], aan]), [q[0], q[1], ban, 1], ...r2.map(p => [p[0], p[1], ban])] : null;
}

/* ---------- som pelos cômodos: distância que o barulho percorre ---------- */
const PORTAIS = [['sala', 'cozinha', 4.3, 4.45, 0, null], ['cozinha', 'corredor', 5.2, 3.85, 0, null], ['sala', 'corredor', 5.85, 4.45, 0, null], ['sala', 'escada', 7, 8, 0, null], ['escada', 'hall', 7, 4.25, 1, null], ...Object.entries(PORTAS).map(([id, p]) => [...p.salas, p.x, p.z, p.an, id]), ['quintal', 'lateral', -.85, 0, 0, null], ['lateral', 'jardim', -.85, 9, 0, null], ['jardim', 'rua', 5.6, 13, 0, 'livre2'], ['rua', 'venda', -37.3, 24.8, 0, null], ['rua', 'amigo', 40.5, 24.8, 0, null],
  // o que vaza por parede, janela e laje
  ['quarto', 'sala', 3, 6.8, 0, 'laje'], ['pais', 'quintal', 9.6, 0, 0, 'vidro'], ['cozinha', 'quintal', 1.6, 0, 0, 'vidro'], ['irma', 'jardim', 9.7, 9, 0, 'vidro'], ['sala', 'jardim', 2.2, 9, 0, 'vidro'], ['quarto', 'jardim', 2.7, 9, 1, 'vidro'], ['escada', 'irma', 7.56, 6.4, 0, 'parede'], ['corredor', 'irma', 10, 4.45, 0, 'parede'], ['corredor', 'pais', 10.6, 3.25, 0, 'parede'], ['costura', 'pais', 7.6, 1.6, 0, 'parede'], ['banheiro', 'irma', 9, 5, 0, 'laje'], ['sala', 'irma', 7.56, 8.5, 0, 'parede']];
const CUSTO = { laje: 6.5, vidro: 5.5, parede: 4.2, livre2: .5 }; const yDe = an => an ? PISO1 : 0;
export function distSom(ax, az, aan, bx, bz, ban, portas) {
  const A = naEscada(ax, az) ? 'escada' : comodo(ax, az, aan), B = naEscada(bx, bz) ? 'escada' : comodo(bx, bz, ban); const dd = (x, z, an, X, Z, AN) => Math.hypot(x - X, z - Z, (an - AN) * PISO1); if (A === B) return dd(ax, az, aan, bx, bz, ban);
  const D = PORTAIS.map(() => 1e9), feito = PORTAIS.map(() => false), extra = PORTAIS.map(p => { const k = p[5]; return k == null ? .3 : CUSTO[k] ?? (portas ? 5.5 * (1 - Math.min(1, portas[k] * 1.6)) + .3 : 2); });
  PORTAIS.forEach((p, i) => { if (p[0] === A || p[1] === A) D[i] = dd(ax, az, aan, p[2], p[3], p[4]) + extra[i]; }); let melhor = 1e9;
  for (; ;) { let i = -1, m = 1e9; for (let k = 0; k < D.length; k++) if (!feito[k] && D[k] < m) { m = D[k]; i = k; } if (i < 0 || m >= melhor || m > 80) break; feito[i] = true; const p = PORTAIS[i]; if (p[0] === B || p[1] === B) melhor = Math.min(melhor, m + dd(p[2], p[3], p[4], bx, bz, ban)); PORTAIS.forEach((q, k) => { if (feito[k] || !(q[0] === p[0] || q[0] === p[1] || q[1] === p[0] || q[1] === p[1])) return; const n = m + dd(p[2], p[3], p[4], q[2], q[3], q[4]) + extra[k]; if (n < D[k]) D[k] = n; }); }
  return melhor;
}
