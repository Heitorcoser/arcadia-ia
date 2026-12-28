/* Tudo que o jogo sabe: móveis, peças, jogos, gente, missões e textos. Todos os nomes são inventados. */
/* ---------------- loja de móveis ---------------- */
/* w,d em quadrados; p: [peça, x, y, z, giro]; parede: fica pendurado (y = altura); luz: [cor, força, alcance] */
export const MOVEIS = {
  balcao: { nome: 'Balcão com caixa', cat: 'loja', w: 2, d: 1, preco: 0, unico: 1, p: [['balcao', 0, 0, 0]], atras: 1, desc: 'Onde você recebe todo mundo. Dá para mudar de lugar, não dá para vender.' },
  geladeira: { nome: 'Geladeira de refri', cat: 'venda', w: 1, d: 1, preco: 180, nivel: 2, p: [['geladeira', 0, 0, 0]], vende: 'refri', watts: 3, luz: [[.75, .9, .95], .5, 1.8], desc: 'Vende refri gelado sozinha. Precisa de estoque.' },
  prateleira: { nome: 'Prateleira de salgadinho', cat: 'venda', w: 1, d: 1, preco: 80, nivel: 1, p: [['prateleira', 0, 0, 0]], vende: 'salgadinho', desc: 'Salgadinho e bolacha. Deixa farelo no teclado.' },
  estufa: { nome: 'Estufa de salgados', cat: 'venda', w: 1, d: 1, preco: 340, nivel: 4, p: [['estufa', 0, 0, 0]], vende: 'coxinha', watts: 3, luz: [[1, .7, .35], .45, 1.4], desc: 'Coxinha quente rende bem. O que sobra estraga no fim do dia.' },
  cafe: { nome: 'Cantinho do café', cat: 'venda', w: 1, d: 1, preco: 220, nivel: 5, p: [['cafe', 0, 0, 0]], vende: 'cafe', watts: 2, desc: 'Adultos adoram. No corujão, todo mundo adora.' },
  impressora: { nome: 'Impressora', cat: 'servico', w: 1, d: 1, preco: 160, nivel: 2, p: [['impressora', 0, 0, 0]], servico: 'imprime', watts: 1, desc: 'Trabalho de escola, currículo e boleto. Gasta papel.' },
  copiadora: { nome: 'Copiadora', cat: 'servico', w: 1, d: 1, preco: 900, nivel: 9, p: [['copiadora', 0, 0, 0]], servico: 'imprime', rapida: 1, watts: 2, desc: 'Imprime três vezes mais rápido.' },
  filtro: { nome: 'Filtro de barro', cat: 'conforto', w: 1, d: 1, preco: 60, nivel: 1, p: [['filtro', 0, 0, 0]], conforto: 3, beleza: 2, agua: 1, desc: 'Água fresca de graça. Quem tem sede não vai embora.' },
  ventiladorPe: { nome: 'Ventilador de pé', cat: 'clima', w: 1, d: 1, preco: 70, nivel: 1, p: [['ventiladorPe', 0, 0, 0]], helice: [[0, 1.12, .09]], frio: 2.2, raio: 4, barulho: 2, watts: 1, desc: 'Refresca quem está perto. Faz um barulhinho.' },
  sofa: { nome: 'Sofá de espera', cat: 'conforto', w: 2, d: 1, preco: 190, nivel: 3, p: [['sofa', 0, 0, 0]], conforto: 5, beleza: 3, espera: 2, desc: 'Quem espera sentado espera o dobro do tempo.' },
  mesaBar: { nome: 'Mesa de lanche', cat: 'conforto', w: 1, d: 1, preco: 80, nivel: 4, p: [['mesaBar', 0, 0, 0]], conforto: 3, beleza: 1, lanche: 1, desc: 'Menos farelo e refri em cima dos teclados.' },
  lixeira: { nome: 'Lixeira', cat: 'servico', w: 1, d: 1, preco: 25, nivel: 1, p: [['lixeira', 0, 0, 0]], lixo: 1, raio: 4, desc: 'Metade do lixo por perto vai parar nela.' },
  fliper: { nome: 'Fliperama Nave Torta', cat: 'diversao', w: 1, d: 1, preco: 620, nivel: 6, p: [['fliper', 0, 0, 0]], tela: 'fliper', ficha: 1, uso: 'fliper', beleza: 5, watts: 2, luz: [[.45, .5, 1], .7, 2], desc: 'Come fichas o dia todo. Você também pode jogar.' },
  tvConsole: { nome: 'TV com videogame', cat: 'diversao', w: 1, d: 1, preco: 480, nivel: 5, p: [['tvConsole', 0, 0, 0]], tela: 'tv', ficha: 1, uso: 'tv', beleza: 3, conforto: 2, watts: 2, luz: [[.5, .8, .5], .5, 1.8], desc: 'Dois controles, uma briga. Rende fichas.' },
  pebolim: { nome: 'Pebolim', cat: 'diversao', w: 2, d: 1, preco: 540, nivel: 8, p: [['pebolim', 0, 0, 0]], ficha: 1, uso: 'pebolim', beleza: 4, barulho: 3, desc: 'Não gasta luz e segura a turma na fila.' },
  sinuca: { nome: 'Sinuca', cat: 'diversao', w: 2, d: 1, preco: 980, nivel: 11, p: [['sinuca', 0, 0, 0]], ficha: 2, uso: 'pebolim', beleza: 6, desc: 'Atrai gente mais velha, com mais dinheiro.' },
  grua: { nome: 'Máquina de pelúcia', cat: 'diversao', w: 1, d: 1, preco: 760, nivel: 9, p: [['grua', 0, 0, 0]], ficha: 2, uso: 'fliper', beleza: 6, watts: 2, luz: [[1, .6, .75], .8, 2.2], desc: 'A garra é fraca. Todo mundo sabe e tenta mesmo assim.' },
  jukebox: { nome: 'Máquina de música', cat: 'diversao', w: 1, d: 1, preco: 1200, nivel: 13, p: [['jukebox', 0, 0, 0]], ficha: 1, uso: 'fliper', beleza: 9, barulho: 2, watts: 2, luz: [[1, .55, .2], .9, 2.4], desc: 'Bonita demais. Toca o que o cliente quiser.' },
  planta1: { nome: 'Espada-de-são-jorge', cat: 'enfeite', w: 1, d: 1, preco: 30, nivel: 1, p: [['planta1', 0, 0, 0]], beleza: 3, sorte: 1, desc: 'Espanta mau-olhado e travamento.' },
  planta2: { nome: 'Samambaia', cat: 'enfeite', w: 1, d: 1, preco: 45, nivel: 2, p: [['planta2', 0, 0, 0]], beleza: 4, desc: 'Presente da Dona Cida. Não deixe morrer.' },
  abajur: { nome: 'Abajur de pé', cat: 'enfeite', w: 1, d: 1, preco: 90, nivel: 4, p: [['abajur', 0, 0, 0]], beleza: 4, watts: 1, luz: [[1, .68, .32], 1.1, 2.6], desc: 'Luz quente no canto escuro.' },
  aquario: { nome: 'Aquário', cat: 'enfeite', w: 1, d: 1, preco: 420, nivel: 8, p: [['aquario', 0, 0, 0]], beleza: 8, conforto: 3, watts: 1, luz: [[.35, .85, .95], .9, 2], desc: 'Acalma quem acabou de perder a partida.' },
  trofeus: { nome: 'Estante de troféus', cat: 'enfeite', w: 1, d: 1, preco: 350, nivel: 7, p: [['trofeus', 0, 0, 0]], beleza: 7, fama: 1, desc: 'Atrai competidores. Cada campeonato vale mais.' },
  arvoreNatal: { nome: 'Árvore de Natal', cat: 'enfeite', w: 1, d: 1, preco: 120, nivel: 3, p: [['arvoreNatal', 0, 0, 0]], beleza: 6, watts: 1, luz: [[1, .7, .4], .5, 1.6], desc: 'Fica montada até março. Tradição.' },
  nobreak: { nome: 'No-break', cat: 'servico', w: 1, d: 1, preco: 520, nivel: 7, p: [['nobreak', 0, 0, 0]], segura: 8, desc: 'Se a luz cair, segura 8 computadores ligados.' },
  rack: { nome: 'Rack de rede', cat: 'servico', w: 1, d: 1, preco: 1400, nivel: 10, p: [['rack', 0, 0, 0]], rede: 1, watts: 3, luz: [[.4, .9, .6], .3, 1.4], desc: 'A internet rende 40% a mais.' },
  cartaz: { nome: 'Cartaz', cat: 'parede', parede: 1, preco: 15, nivel: 1, alt: 1.62, p: [], cartaz: 1, beleza: 1.5, desc: 'Dezesseis desenhos. Toque para trocar.' },
  calendario: { nome: 'Calendário do açougue', cat: 'parede', parede: 1, preco: 5, nivel: 1, alt: 1.6, p: [], quadro: ['calendario', .42, .59], beleza: 1, desc: 'Brinde do Boi Valente.' },
  santinho: { nome: 'Quadro da Dona Cida', cat: 'parede', parede: 1, preco: 10, nivel: 1, alt: 1.75, p: [], quadro: ['santinho', .36, .52], beleza: 1, sorte: 1, desc: 'Protege contra tela azul. Ela garante.' },
  ventiladorParede: { nome: 'Ventilador de parede', cat: 'clima', parede: 1, preco: 95, nivel: 2, alt: 2.15, p: [['ventiladorParede', 0, 0, 0]], helice: [[0, 0, -.02]], frio: 2.4, raio: 4.5, barulho: 2, watts: 1, desc: 'Não ocupa chão.' },
  arcond: { nome: 'Ar-condicionado', cat: 'clima', parede: 1, preco: 890, nivel: 8, alt: 2.35, p: [['arcond', 0, 0, 0]], frio: 7, raio: 7, watts: 6, desc: 'Gela de verdade. A conta de luz também.' },
  roteador: { nome: 'Roteador reserva', cat: 'servico', parede: 1, preco: 180, nivel: 5, alt: 2.2, p: [['roteador', 0, 0, 0]], reserva: 1, desc: 'Se a internet cair, volta na metade do tempo.' },
  camera: { nome: 'Câmera', cat: 'servico', parede: 1, preco: 160, nivel: 6, alt: 2.4, p: [['camera', 0, 0, 0]], vigia: 1, desc: 'Sem ela, de vez em quando some um mouse ou um salgadinho.' },
  extintor: { nome: 'Extintor', cat: 'servico', parede: 1, preco: 55, nivel: 3, alt: 0, p: [['extintor', 0, 0, 0]], seguranca: 1, desc: 'A fiscalização pergunta por ele.' },
  mural: { nome: 'Mural de recados', cat: 'parede', parede: 1, preco: 65, nivel: 3, alt: 1.55, p: [['mural', 0, 0, 0]], beleza: 2, fama: .5, desc: 'Procura-se banda. Vende-se bicicleta. Traz gente.' },
  neon: { nome: 'Neon com o seu nome', cat: 'parede', parede: 1, preco: 680, nivel: 9, alt: 2.05, p: [['neon', 0, 0, 0]], beleza: 9, watts: 1, luz: [[1, .42, .22], 1.7, 3.2], desc: 'O nome da lan aceso na parede.' },
  led: { nome: 'Fita de LED', cat: 'parede', parede: 1, preco: 110, nivel: 11, alt: 2.5, p: [['led', 0, 0, 0]], cores: 1, beleza: 4, luz: [[1, 1, 1], .8, 2.2], desc: 'Toque para trocar a cor.' },
  bandeirinhas: { nome: 'Bandeirinhas', cat: 'parede', parede: 1, preco: 20, nivel: 2, alt: 2.55, p: [['bandeirinhas', 0, 0, -.35]], beleza: 2, desc: 'Festa junina o ano inteiro.' }
};
export const CATS = [['pcs', 'PCs'], ['loja', 'Loja'], ['venda', 'Venda'], ['servico', 'Serviço'], ['clima', 'Clima'], ['conforto', 'Conforto'], ['diversao', 'Diversão'], ['enfeite', 'Enfeite'], ['parede', 'Parede'], ['chao', 'Chão e cor']];
export const LEDS = ['#ff5a36', '#37d6c0', '#7a5cff', '#ffcf4d', '#ff4fa0', '#6bd968'];
/* ---------------- computadores ---------------- */
export const KITS = [
  { id: 'k1', nome: 'PC de segunda mão', preco: 95, nivel: 1, c: { mesa: 1, mon: 1, per: 1, cad: 1, proc: 1, mem: 1, vid: 1 }, desc: 'Já foi de um escritório de contabilidade. Roda o básico.' },
  { id: 'k2', nome: 'Turbão II', preco: 460, nivel: 4, c: { mesa: 2, mon: 2, per: 2, cad: 2, proc: 2, mem: 2, vid: 2 }, desc: 'Baia de fórmica, tela maior e fone. O campeão do bairro.' },
  { id: 'k3', nome: 'Relâmpago', preco: 1250, nivel: 9, c: { mesa: 2, mon: 3, per: 2, cad: 2, proc: 3, mem: 3, vid: 3 }, desc: 'Tela fininha e placa de vídeo de respeito.' },
  { id: 'k4', nome: 'Faísca 9000', preco: 3400, nivel: 14, c: { mesa: 3, mon: 4, per: 3, cad: 3, proc: 5, mem: 5, vid: 5 }, desc: 'Brilha mais que a rua. Roda tudo que existe.' }
];
export const PARTES = {
  proc: { nome: 'Processador', niveis: ['Tartaruga 500', 'Turbão 1 GHz', 'Relâmpago 2', 'Relâmpago X4', 'Faísca Oito'], preco: [0, 75, 200, 460, 980], nivel: [1, 2, 6, 10, 14] },
  mem: { nome: 'Memória', niveis: ['128 MB', '512 MB', '2 GB', '8 GB', '32 GB'], preco: [0, 45, 120, 280, 600], nivel: [1, 2, 5, 9, 13] },
  vid: { nome: 'Placa de vídeo', niveis: ['Embutida', 'Trovoada 64', 'Trovoada 256', 'Vulcão 960', 'Vulcão 4000'], preco: [0, 85, 240, 560, 1250], nivel: [1, 2, 6, 10, 14] },
  mon: { nome: 'Monitor', niveis: ['Tubo de 15', 'Tubo de 17', 'Cristal líquido', 'Telão de 165 Hz'], preco: [0, 90, 260, 620], nivel: [1, 3, 7, 12] },
  per: { nome: 'Teclado e mouse', niveis: ['Bege com bolinha', 'Óptico com fone', 'Mecânico colorido'], preco: [0, 50, 190], nivel: [1, 3, 11] },
  cad: { nome: 'Cadeira', niveis: ['De plástico', 'De escritório', 'De campeonato'], preco: [0, 65, 260], nivel: [1, 3, 11] },
  mesa: { nome: 'Mesa', niveis: ['Madeirite', 'Baia de fórmica', 'De competição'], preco: [0, 70, 230], nivel: [1, 4, 12] }
};
export const FORCA = c => Math.min(c.proc, c.mem + .5, c.vid + .5) * .6 + (c.proc + c.mem + c.vid) / 3 * .4;
export const QUALIDADE = c => 8 + (FORCA(c) - 1) * 12 + (c.mon - 1) * 6 + (c.per - 1) * 7 + (c.cad - 1) * 6 + (c.mesa - 1) * 3; // 8..100
/* ---------------- jogos para instalar ---------------- */
export const JOGOS = {
  papo: { nome: 'Papo Reto', gen: 'conversa', req: 1, preco: 0, nivel: 1, tela: 'papo', apelo: 5, desc: 'Bate-papo. Metade da cidade está on.' },
  ponto: { nome: 'Ponto de Ruptura', gen: 'tiro', req: 1, preco: 0, nivel: 1, tela: 'ponto', apelo: 9, rede: 1, desc: 'Cinco contra cinco. O motivo de existir lan house.' },
  nave: { nome: 'Nave Torta', gen: 'arcade', req: 1, preco: 60, nivel: 1, tela: 'nave', apelo: 5, desc: 'Atire em tudo que desce. Você também pode jogar.' },
  bola: { nome: 'Bola Murcha FC', gen: 'esporte', req: 1.4, preco: 110, nivel: 2, tela: 'bola', apelo: 7, rede: 1, desc: 'Futebol de várzea com barrigudo no ataque.' },
  imperio: { nome: 'Império de Barro', gen: 'estratégia', req: 1.8, preco: 140, nivel: 3, tela: 'imperio', apelo: 7, rede: 1, desc: 'Construa, peça mais barro, perca para o vizinho.' },
  rodinha: { nome: 'Rodinha', gen: 'conversa', req: 1, preco: 40, nivel: 3, tela: 'rodinha', apelo: 7, desc: 'Rede de amigos e recados. Traz gente que não joga.' },
  racha: { nome: 'Racha Noturno', gen: 'corrida', req: 2.2, preco: 220, nivel: 4, tela: 'racha', apelo: 8, rede: 1, desc: 'Neon, nitro e batida em poste.' },
  umbra: { nome: 'Reinos de Umbra', gen: 'aventura', req: 1.9, preco: 260, nivel: 5, tela: 'umbra', apelo: 9, longo: 1, desc: 'Quem joga esse fica horas. E volta amanhã.' },
  danca: { nome: 'Dança do Teclado', gen: 'ritmo', req: 2, preco: 240, nivel: 6, tela: 'danca', apelo: 7, rede: 1, desc: 'Setas, música e teclado gasto.' },
  zumbi: { nome: 'Zumbi na Quitanda', gen: 'tiro', req: 2.8, preco: 420, nivel: 8, tela: 'zumbi', apelo: 9, rede: 1, desc: 'Defenda as bananas até o amanhecer.' },
  sitio: { nome: 'Sítio do Vizinho', gen: 'casual', req: 1.5, preco: 300, nivel: 9, tela: 'sitio', apelo: 8, desc: 'Plante, colha e roube a horta dos outros.' },
  video: { nome: 'VidTV', gen: 'vídeo', req: 2.4, preco: 380, nivel: 9, tela: 'video', apelo: 7, net: 3, desc: 'Gato cantando pagode. Come internet.' },
  torres: { nome: 'Cinco Torres', gen: 'estratégia', req: 3, preco: 900, nivel: 11, tela: 'torres', apelo: 11, rede: 1, longo: 1, desc: 'Três rotas, dez pessoas, nenhuma paciência.' },
  telhado: { nome: 'Último Telhado', gen: 'tiro', req: 4, preco: 1800, nivel: 14, tela: 'telhado', apelo: 13, rede: 1, desc: 'Cem caem, um sobra. Pede máquina forte.' }
};
export const GENEROS = ['tiro', 'esporte', 'estratégia', 'corrida', 'aventura', 'ritmo', 'conversa', 'arcade', 'casual', 'vídeo'];
/* ---------------- produtos ---------------- */
export const PRODUTOS = {
  salgadinho: { nome: 'Salgadinho', caixa: 24, custo: 14, venda: 1.5, icone: 'salgadinho' },
  refri: { nome: 'Refri', caixa: 24, custo: 20, venda: 2, icone: 'refri' },
  coxinha: { nome: 'Coxinha', caixa: 16, custo: 15, venda: 2.5, icone: 'coxinha', estraga: 1 },
  cafe: { nome: 'Café', caixa: 40, custo: 14, venda: 1, icone: 'cafe' },
  papel: { nome: 'Papel e tinta', caixa: 100, custo: 15, venda: .5, icone: 'papel' }
};
/* ---------------- contas fixas e melhorias da casa ---------------- */
export const NETS = [{ nome: 'Discada dividida', cap: 5, dia: 3, preco: 0, nivel: 1 }, { nome: 'Banda larga 1 mega', cap: 12, dia: 9, preco: 120, nivel: 2 }, { nome: '4 megas', cap: 22, dia: 20, preco: 380, nivel: 5 }, { nome: '15 megas', cap: 38, dia: 40, preco: 950, nivel: 9 }, { nome: 'Fibra 300', cap: 90, dia: 78, preco: 2600, nivel: 13 }];
export const LUZES = [{ nome: 'Gambiarra do poste', cap: 14, preco: 0, nivel: 1 }, { nome: 'Relógio próprio', cap: 32, preco: 160, nivel: 2 }, { nome: 'Fiação nova', cap: 62, preco: 520, nivel: 5 }, { nome: 'Trifásica', cap: 120, preco: 1500, nivel: 9 }, { nome: 'Transformador na calçada', cap: 260, preco: 4200, nivel: 13 }];
export const TAMANHOS = [{ w: 7, d: 6, preco: 0, nivel: 1, aluguel: 12, nome: 'Garagem da vó' }, { w: 9, d: 7, preco: 380, nivel: 3, aluguel: 22, nome: 'Garagem inteira' }, { w: 11, d: 8, preco: 1100, nivel: 6, aluguel: 40, nome: 'Loja de esquina' }, { w: 13, d: 10, preco: 2900, nivel: 9, aluguel: 72, nome: 'Loja dupla' }, { w: 16, d: 11, preco: 6800, nivel: 12, aluguel: 120, nome: 'Galpão' }, { w: 19, d: 13, preco: 15000, nivel: 15, aluguel: 190, nome: 'Arena' }];
export const PISOS = [{ id: 'caquinho', nome: 'Caquinho vermelho', preco: 0, beleza: 2 }, { id: 'cimento', nome: 'Cimento queimado', preco: 60, beleza: 2 }, { id: 'taco', nome: 'Taco de madeira', preco: 220, nivel: 3, beleza: 5 }, { id: 'ladrilho', nome: 'Ladrilho hidráulico', preco: 380, nivel: 5, beleza: 7 }, { id: 'xadrez', nome: 'Xadrez', preco: 420, nivel: 6, beleza: 6 }, { id: 'carpete', nome: 'Carpete de fliperama', preco: 900, nivel: 9, beleza: 9 }, { id: 'claro', nome: 'Porcelanato espelhado', preco: 1800, nivel: 12, beleza: 11 }];
export const PAREDES = [{ id: 'barra', nome: 'Meia parede verde', preco: 0, beleza: 2 }, { id: 'creme', nome: 'Creme e vermelho', preco: 50, beleza: 2 }, { id: 'tijolo', nome: 'Tijolinho', preco: 260, nivel: 4, beleza: 6 }, { id: 'azulejo', nome: 'Azulejo azul', preco: 420, nivel: 6, beleza: 7 }, { id: 'noite', nome: 'Azul noite', preco: 520, nivel: 8, beleza: 7 }, { id: 'grafite', nome: 'Grafite do Tuca', preco: 1100, nivel: 10, beleza: 11 }];
export const LAMPADAS = [{ id: 'fria', nome: 'Fluorescente fria', preco: 0, cor: [.86, .97, 1], f: 1, beleza: 0 }, { id: 'quente', nome: 'Luminária quente', preco: 180, nivel: 4, cor: [1, .78, .5], f: .95, beleza: 5, peca: 'lustre' }, { id: 'baixa', nome: 'Meia-luz de arena', preco: 600, nivel: 10, cor: [.62, .55, 1], f: .42, beleza: 8 }];
/* ---------------- tipos de cliente ---------------- */
export const TIPOS = {
  estudante: { nome: 'Estudante', corpo: 'estudante', peso: 24, horas: [12, 18], quer: ['conversa', 'tiro', 'esporte', 'arcade'], tempo: [1, 2], grana: .9, pac: 1, trabalho: .3 },
  jogador: { nome: 'Jogador', corpo: 'jovem', peso: 26, horas: [13, 22], quer: ['tiro', 'estratégia', 'aventura', 'corrida'], tempo: [1, 4], grana: 1, pac: 1, exige: 1 },
  crianca: { nome: 'Criança', corpo: 'crianca', peso: 12, horas: [10, 17], quer: ['arcade', 'esporte', 'corrida', 'casual'], tempo: [1, 2], grana: .75, pac: .8, barulho: 2 },
  adulto: { nome: 'Adulto', corpo: 'adulto', peso: 14, horas: [10, 21], quer: ['conversa', 'casual', 'vídeo'], tempo: [1, 2], grana: 1.25, pac: 1.2, trabalho: .45, sossego: 1 },
  idoso: { nome: 'Aposentado', corpo: 'idoso', peso: 7, horas: [10, 16], quer: ['conversa', 'casual', 'vídeo'], tempo: [1, 2], grana: 1.15, pac: 1.8, trabalho: .3, sossego: 1 },
  competidor: { nome: 'Competidor', corpo: 'jovem', peso: 7, horas: [15, 22], quer: ['tiro', 'estratégia'], tempo: [2, 5], grana: 1.5, pac: .8, exige: 2.2, nivel: 6, fone: 1 },
  streamer: { nome: 'Streamer', corpo: 'jovem', peso: 4, horas: [14, 22], quer: ['tiro', 'casual', 'ritmo'], tempo: [2, 5], grana: 1.8, pac: .8, exige: 2.8, nivel: 10, fama: 3, fone: 1 }
};
/* ---------------- equipe ---------------- */
export const CARGOS = {
  atendente: { nome: 'Atendente', faz: 'Atende o balcão e recebe o dinheiro.', nivel: 3, base: 14 }, tecnico: { nome: 'Técnico', faz: 'Conserta PC, internet e disjuntor.', nivel: 4, base: 18 },
  faxina: { nome: 'Faxina', faz: 'Recolhe o lixo e limpa as mesas.', nivel: 2, base: 10 }, repositor: { nome: 'Repositor', faz: 'Guarda caixas e pede estoque quando falta.', nivel: 6, base: 13 }, monitor: { nome: 'Monitor', faz: 'Baixa o barulho e fica de olho em todo mundo.', nivel: 7, base: 16 }
};
export const CANDIDATOS = [
  { n: 'Tati', t: 'Conversa com todo mundo. Às vezes demais.', tr: 'simpatica', id: 101 }, { n: 'Rogério', t: 'Faz tudo rápido e reclama rápido.', tr: 'rapido', id: 102 }, { n: 'Marli', t: 'Já criou cinco filhos. Nada assusta.', tr: 'calma', id: 103 }, { n: 'Edmilson', t: 'Desmonta rádio desde os oito anos.', tr: 'caprichoso', id: 104 }, { n: 'Jaque', t: 'Estuda de manhã, trabalha à tarde.', tr: 'rapido', id: 105 },
  { n: 'Seu Dirceu', t: 'Chega sempre meia hora antes.', tr: 'caprichoso', id: 106 }, { n: 'Kaíque', t: 'Aceita pagamento em coxinha.', tr: 'barato', id: 107 }, { n: 'Lurdinha', t: 'Sabe o nome de cada cliente.', tr: 'simpatica', id: 108 }, { n: 'Bruno', t: 'Fala pouco e resolve.', tr: 'calma', id: 109 }, { n: 'Nanda', t: 'Primeiro emprego e muita vontade.', tr: 'barato', id: 110 }, { n: 'Ueslei', t: 'Era campeão de Ponto de Ruptura.', tr: 'rapido', id: 111 }, { n: 'Dalva', t: 'Limpa cantando. Canta bem.', tr: 'simpatica', id: 112 }
];
export const TRACOS = { simpatica: 'Clientes saem mais contentes', rapido: 'Trabalha 25% mais rápido', calma: 'A fila espera com mais calma', caprichoso: 'Menos sujeira e menos defeito', barato: 'Cobra 25% menos' };
/* ---------------- textos soltos ---------------- */
export const NOMES = { f: ['Bia', 'Duda', 'Carol', 'Jéssica', 'Lívia', 'Rafa', 'Sabrina', 'Vitória', 'Paulinha', 'Camila', 'Letícia', 'Aninha', 'Gabi', 'Milena', 'Thaís', 'Yasmin', 'Kelly', 'Renata', 'Sônia', 'Márcia', 'Ivone', 'Célia'], m: ['Juninho', 'Vitor', 'Caio', 'Diego', 'Léo', 'Marquinhos', 'Pedrinho', 'Thiago', 'Wesley', 'Renan', 'Felipe', 'Igor', 'Alan', 'Murilo', 'Danilo', 'Edu', 'Robson', 'Nivaldo', 'Gilberto', 'Otávio', 'Sérgio', 'Nelson'] };
export const FALAS = {
  pedir: ['Me vê {h}, por favor.', 'Tem PC livre? Quero {h}.', '{H} aí, chefe.', 'Coloca {h} pra mim?', 'Quero {h}. No canto, se der.', 'Só {h}, minha mãe tá esperando.'],
  imprimir: ['Preciso imprimir {n} folhas. É pra hoje.', 'Dá pra imprimir meu trabalho? São {n} folhas.', 'Imprime meu currículo? {n} vias.', 'Segunda via de boleto. {n} folhas.'],
  certo: ['Valeu!', 'Fechou.', 'Obrigado!', 'Certinho.'], falta: ['Ei, faltou troco!', 'Tá errado isso aí.'], cheio: ['Tá lotado...', 'Volto depois.', 'Nem PC livre tem.'], demora: ['Cansei de esperar.', 'Que demora!'],
  bom: ['Ganhei!', 'Boa!', 'Só mais uma!', 'Isso!', 'Olha essa jogada!'], ruim: ['Que calor!', 'Tá travando...', 'Quem comeu aqui em cima?', 'Baixa esse som!', 'Esse mouse não anda.']
};
export const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
export const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
/* nível da lan: experiência para chegar em cada um */
export const XP = n => Math.round(40 * Math.pow(n, 2.1)); // total para passar do nível n para o seguinte
export const HORA = 32; // segundos de verdade em uma hora da loja
export const NIVEL_MAX = 20;
/* programa que libera o PC sem passar pelo balcão */
export const AUTOS = [{ nome: 'Caderno e caneta', p: 0, preco: 0, nivel: 1, desc: 'Todo mundo passa pelo balcão.' }, { nome: 'Sentinela 1.0', p: .4, preco: 420, nivel: 6, desc: 'Quem tem cadastro senta direto. 4 em cada 10.' }, { nome: 'Sentinela Rede', p: .7, preco: 1900, nivel: 10, desc: 'Crédito pré-pago. 7 em cada 10 sentam direto.' }];
