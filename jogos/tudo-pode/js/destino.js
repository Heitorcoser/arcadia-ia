/* =========================================================================
   TUDO PODE · o dado do destino: começos de vida e situações aleatórias
   ========================================================================= */
'use strict';
(function () {
const { clamp, esc, fmt, dinheiroTxt, dist } = TP.util;
const { ri, pick, R } = TP.sorte;
const J = TP.jogador, W = TP.W;

/* ---------------- começos de vida ---------------- */
const VIDAS = [
  { id: 'stardev', emoji: '🎮', nome: 'Estagiário da StarDEV', texto: 'Você testa jogos o dia todo e sonha em ver o código secreto.', dar: E => { E.dinheiro = 400; TP.carreira('dev').nivel = 1; TP.carreira('dev').vezes = 1; } },
  { id: 'cofre', emoji: '🛸', nome: 'Ex-agente da C.O.F.R.E.', texto: 'Você já viu coisas que não pode contar. Tem acesso à Fundação.', dar: E => { E.dinheiro = 300; TP.carreira('cofre').nivel = 1; TP.carreira('cofre').vezes = 1; } },
  { id: 'influencer', emoji: '🤳', nome: 'Influencer falido', texto: 'Famoso, mas sem um tostão. Seu canal na LiveZão está pronto.', dar: E => { E.dinheiro = 40; E.fama = 90; TP.carreira('streamer').vezes = 1; } },
  { id: 'herdeiro', emoji: '💎', nome: 'Herdeiro mimado', texto: 'Ganhou um carro esportivo e uma pilha de dinheiro. Nunca trabalhou.', dar: E => { E.dinheiro = 5000; E.carros.push('esportivo'); } },
  { id: 'hacker', emoji: '💻', nome: 'Hacker iniciante', texto: 'Já tem um notebook e um apelido esquisito. O 0xCaverna te espera.', dar: E => { E.dinheiro = 200; E.mochila.notebook = true; TP.carreira('hacker').vezes = 1; E.visual.oculos = true; } },
  { id: 'pizzaiolo', emoji: '🍕', nome: 'Pizzaiolo sonhador', texto: 'Sabe fazer pizza de olhos fechados e tem um cachorro fiel.', dar: E => { E.dinheiro = 250; TP.carreira('chef').nivel = 1; TP.carreira('chef').vezes = 1; E.pet = { emoji: '🐶', nome: 'Calabresa' }; } },
  { id: 'turista', emoji: '🧳', nome: 'Turista perdido', texto: 'Chegou ontem, não conhece ninguém, mas trouxe dinheiro e um chapéu.', dar: E => { E.dinheiro = 900; TP.ganharChapeu('🤠'); E.visual.chapeu = '🤠'; } },
  { id: 'ladrao', emoji: '🦹', nome: 'Ex-ladrão (quase) arrependido', texto: 'Sabe abrir qualquer fechadura. A polícia ainda está de olho.', dar: E => { E.dinheiro = 600; TP.carreira('crime').nivel = 2; TP.carreira('crime').vezes = 1; E.procurado = 1; } },
  { id: 'cientista', emoji: '🧪', nome: 'Cientista expulso', texto: 'O Dr. Pirado te demitiu. Você levou uma poção no bolso.', dar: E => { E.dinheiro = 300; TP.carreira('cientista').nivel = 2; TP.carreira('cientista').vezes = 1; E.pocao = { tipo: 'turbo', ate: 60 }; } },
  { id: 'astronauta', emoji: '👨‍🚀', nome: 'Astronauta aposentado', texto: 'Já foi para a Lua duas vezes e ainda tem o capacete.', dar: E => { E.dinheiro = 1000; TP.carreira('astronauta').nivel = 1; TP.carreira('astronauta').vezes = 1; TP.ganharChapeu('🪖'); } },
  { id: 'prefeito', emoji: '🏛️', nome: 'Filho do ex-prefeito', texto: 'Todo mundo te conhece pelo sobrenome. Falta só ganhar a eleição.', dar: E => { E.dinheiro = 1500; E.fama = 140; } },
  { id: 'artista', emoji: '🎸', nome: 'Músico de rua', texto: 'Tem um violão e uma voz que às vezes acerta a nota.', dar: E => { E.dinheiro = 120; TP.carreira('musico').nivel = 1; TP.carreira('musico').vezes = 1; E.fama = 30; } }
];
TP.VIDAS = VIDAS;
TP.vidaNome = () => { const v = VIDAS.find(v => v.id === TP.E.vida); return v ? v.emoji + ' ' + v.nome : ''; };
TP.escolherVida = function (cb, segunda) {
  const v = pick(VIDAS);
  TP.som.dado();
  TP.painel.abrir({ emoji: '🎲', titulo: 'O destino escolheu sua vida', semFechar: true, html: `<div class="cartao-destino"><div class="grande">${v.emoji}</div><h2 style="margin:6px 0 0">${esc(v.nome)}</h2><p>${esc(v.texto)}</p></div>`, ops: [
    { ic: '✅', t: 'Começar essa vida', fn: () => aplicar(v) },
    ...(segunda ? [] : [{ ic: '🎲', t: 'Rolar de novo (só uma vez)', fn: () => TP.escolherVida(cb, true) }])
  ] });
  function aplicar(v) {
    const E = TP.E; E.vida = v.id; v.dar(E);
    if (TP.temMax() && !E.carros.includes('disco')) { E.carros.push('disco'); setTimeout(() => TP.msg('💎 Bônus Pro Max: o Disco voador já está na sua garagem!', 'bom'), 1500); }
    if (E.pocao && E.pocao.ate < 100) E.pocao.ate = E.vivido + 60;
    TP.criarPetObj && TP.criarPetObj(); TP.hud(); TP.salvar(true); cb && cb();
  }
};

/* ---------------- situações aleatórias ---------------- */
const SIT = [
  { emoji: '👽', t: 'Um alien pede seu celular emprestado', d: 'Ele diz que precisa ligar para casa. Muito longe.', ops: [['📱 Emprestar', () => { TP.ganhar(ri(100, 400), 5, '👽 Ele devolveu o celular com créditos intergalácticos!'); TP.conta1('aliens'); }], ['🙅 Não emprestar', () => TP.msg('👽 Ele ficou triste e foi embora andando de lado')]] },
  { emoji: '💼', t: 'Você achou uma maleta de dinheiro', d: 'Está escrito “NÃO É DO BANCO CIFRÃO”.', ops: [['😇 Levar à delegacia', () => TP.ganhar(200, 15, '😇 Recompensa por honestidade!')], ['😈 Ficar com ela', () => { TP.ganhar(ri(1500, 3000), 0, '💼 Era MUITO dinheiro'); if (R() < .6) TP.procurar(2, 'a maleta era de alguém'); }]] },
  { emoji: '🛸', t: 'Ligação da Fundação C.O.F.R.E.', d: '“Uma anomalia fugiu perto de você. Pode ajudar?”', ops: [['🏃 Ajudar', () => TP.missaoPerseguir({ titulo: 'Anomalia à solta', icone: '🛸', emoji: pick(['🛋️', '🧸', '🪆', '🦆']), nomeAlvo: 'Anomalia', objetivo: 'Encoste na anomalia', vel: 3, premio: () => { TP.conta1('anomalias'); TP.xp('cofre'); TP.ganhar(250, 8, '🛸 A Fundação agradece!'); } })], ['📵 Fingir que não ouviu', () => {}]] },
  { emoji: '🚚', t: 'Um carro-forte tombou na esquina', d: 'Tem dinheiro espalhado pela rua.', ops: [['🤝 Ajudar o motorista', () => TP.ganhar(80, 12, '🤝 O motorista te deu uma gorjeta e um abraço')], ['💰 Pegar o dinheiro', () => { TP.ganhar(ri(600, 1500), 0); TP.procurar(2, 'pegou dinheiro do carro-forte'); TP.xp('crime'); }]] },
  { emoji: '🦆', t: 'Você acordou meio esquisito', d: 'Tem penas no seu braço. E um bico.', ops: [['🦆 QUACK', () => TP.tomarPocao('pato', 60)]] },
  { emoji: '🐉', t: 'Um dragãozinho pousou na praça', d: 'Ele parece estar com fome.', ops: [['🍖 Dar comida ($50)', () => { if (!TP.pagar(50, 'a comida')) return; if (R() < .35 && !TP.E.pet) { TP.E.pet = { emoji: '🐉', nome: 'Faísca' }; TP.criarPetObj(); TP.verConquistas(); TP.msg('🐉 Ele decidiu morar com você! Agora Faísca é seu pet.', 'bom'); } else TP.ganhar(0, 10, '🐉 Ele soltou uma fumacinha feliz e voou'); }], ['👋 Dar tchau', () => {}]] },
  { emoji: '👵', t: 'Uma senhora precisa atravessar a rua', d: 'Ela carrega 14 sacolas.', ops: [['🛍️ Ajudar', () => TP.ganhar(10, 8, '👵 Ela te deu um bolo de fubá e falou bem de você pra cidade toda')], ['🏃 Fingir pressa', () => TP.ganhar(0, -2)]] },
  { emoji: '💻', t: 'Um hacker rival te desafiou', d: '“Duvido você passar pelo meu firewall.”', ops: [['💻 Aceitar', () => TP.hackear({ alvo: 'Desafio do rival', etapas: ['firewall', 'senha'] }, (ok, d) => { if (d) return; TP.conta1('hacks'); if (ok) { TP.xp('hacker', 2); TP.ganhar(500, 15, '💻 Você humilhou o rival!'); } else TP.ganhar(-100, -3, '💻 O rival venceu e levou $100'); })], ['🙄 Ignorar', () => {}]] },
  { emoji: '🚀', t: 'Você foi sorteado pela Agência Órbita', d: 'Uma vaga de graça na próxima missão para a Lua!', ops: [['🌕 Ir agora', () => TP.abrirLugar('orbita')], ['🛋️ Fica para a próxima', () => {}]] },
  { emoji: '🕰️', t: 'Uma máquina do tempo apareceu', d: 'Tem um botão escrito “PULAR 12 HORAS”.', ops: [['🔘 Apertar', () => { TP.E.hora = (TP.E.hora + 12) % 24; TP.E.dia++; TP.ganharChapeu('👽'); TP.msg('🕰️ Você pulou 12 horas e voltou com um item do futuro', 'destino'); }], ['🚫 Não mexer', () => {}]] },
  { emoji: '🧑‍🤝‍🧑', t: 'Apareceu um clone seu', d: 'Ele está fugindo com o seu dinheiro!', ops: [['🏃 Pegar o clone', () => TP.missaoPerseguir({ titulo: 'Pegue seu clone', icone: '🧑‍🤝‍🧑', nomeAlvo: 'Seu clone', objetivo: 'Alcance o clone', vel: 3.2, desenhar: (g, t) => { const a = TP.missao.alvo; const V = TP.E.visual; TP.pessoaEm(g, a.x, a.y, { roupa: V.roupa, calca: V.calca, pele: V.pele, cabelo: V.cabelo, estilo: V.estilo, anda: t * 12, dir: Math.atan2(a.y - J.y, a.x - J.x), chapeu: '🎭' }); }, premio: () => TP.ganhar(400, 10, '🧑‍🤝‍🧑 O clone sumiu numa nuvem de fumaça e deixou o dinheiro') })], ['🤷 Deixar ele ir', () => TP.ganhar(-Math.min(150, TP.E.dinheiro), 0, '🧑‍🤝‍🧑 O clone levou um pouco do seu dinheiro')]] },
  { emoji: '☄️', t: 'Um meteoro caiu na cidade', d: 'Pedaços brilhantes estão espalhados pelas calçadas.', ops: [['💎 Coletar os pedaços', () => TP.missaoColeta({ titulo: 'Pedras do meteoro', icone: '☄️', emoji: '💎', qtd: 5, nomeAlvo: 'Pedra', objetivo: 'Pegue as 5 pedras', limite: 110, premio: () => TP.ganhar(ri(800, 1600), 8, '💎 Você vendeu as pedras para a Agência Órbita') })], ['😴 Deixar para lá', () => {}]] },
  { emoji: '🏦', t: 'O Banco Cifrão errou', d: 'Caíram $5.000 na sua conta por engano.', ops: [['😇 Avisar o banco', () => TP.ganhar(300, 15, '😇 O banco te deu $300 de recompensa pela honestidade')], ['🤑 Gastar tudo', () => { TP.ganhar(5000, 0); setTimeout(() => { if (R() < .5) { TP.ganhar(-Math.min(5000, TP.E.dinheiro), 0, '🏦 O banco descobriu e pegou de volta'); } }, 60000); }]] },
  { emoji: '💃', t: 'Uma música começou a tocar na rua', d: 'Todo mundo está olhando para você.', ops: [['💃 Dançar', () => { TP.ganhar(0, 12, '💃 Seu vídeo dançando viralizou!'); TP.confete(); if (TP.live) TP.live.evento('fama'); }], ['😳 Sair de fininho', () => {}]] },
  { emoji: '🐀', t: 'Um rato chef quer cozinhar com você', d: 'Ele puxa seu cabelo para guiar suas mãos.', ops: [['👨‍🍳 Cozinhar', () => TP.mg.montar({ titulo: 'Cozinha com o rato chef', emoji: '🐀', pedidos: 3, tempo: 45, base: 'prato', ingredientes: [{ id: 'prato', emoji: '🍽️', nome: 'Prato', base: true }, { id: 'queijo', emoji: '🧀', nome: 'Queijo' }, { id: 'tomate', emoji: '🍅', nome: 'Tomate' }, { id: 'manjericao', emoji: '🌿', nome: 'Manjericão' }, { id: 'massa', emoji: '🍝', nome: 'Massa' }] }, (ok, p, d) => { if (!d && ok) TP.ganhar(300, 10, '🐀 Que prato! O rato chorou de emoção.'); })], ['🙅 Recusar', () => {}]] },
  { emoji: '🤖', t: 'Um robô quer ser seu amigo', d: '“BIP. AMIZADE?”', ops: [['🤝 Aceitar', () => { if (!TP.E.pet) { TP.E.pet = { emoji: '🤖', nome: 'Bip' }; TP.criarPetObj(); TP.verConquistas(); TP.msg('🤖 Bip agora te segue por toda parte', 'bom'); } else TP.ganhar(0, 5, '🤖 Bip te deu um adesivo e foi embora feliz'); }], ['🚫 Desligar ele', () => {}]] },
  { emoji: '🍮', t: 'Terremoto de gelatina!', d: 'A cidade inteira está tremendo. E tem cheiro de morango.', ops: [['🤸 Aproveitar', () => { TP.cam.treme = 18; TP.som.explosao(); TP.ganhar(0, 3, '🍮 Que tremedeira gostosa') }]] },
  { emoji: '🗺️', t: 'Você achou um mapa do tesouro', d: 'Tem 4 X marcados pela cidade.', ops: [['🏴‍☠️ Caçar o tesouro', () => TP.missaoColeta({ titulo: 'Caça ao tesouro', icone: '🗺️', emoji: '❌', qtd: 4, nomeAlvo: 'X do mapa', objetivo: 'Passe pelos 4 X', limite: 120, premio: () => { TP.ganhar(ri(1500, 4000), 10, '🏴‍☠️ Era um baú de ouro de verdade!'); TP.ganharChapeu('🎩'); } })], ['🗑️ Jogar fora', () => {}]] },
  { emoji: '🕊️', t: 'Ataque de pombos!', d: 'Eles querem o seu lanche.', ops: [['👐 Espantar os pombos', () => TP.mg.alvos({ titulo: 'Xô, pombos!', emoji: '🕊️', tempo: 15, meta: 12, emojis: ['🕊️', '🐦'], movem: true, fundo: '#1e293b' }, (ok, p, d) => { if (!d) TP.ganhar(0, ok ? 5 : 0, ok ? '🕊️ Lanche salvo!' : '🕊️ Os pombos levaram seu lanche'); })]] },
  { emoji: '☄️', t: 'ALERTA: asteroide vindo para a cidade', d: 'A Agência Órbita precisa de um piloto AGORA.', ops: [['🚀 Eu vou!', () => TP.mg.desvio({ titulo: 'Salvar a cidade', emoji: '☄️', jogador: '🚀', rastro: '#ffb347', obstaculos: ['☄️', '🪨', '🔥'], tempo: 24 }, (ok, p, d) => { if (d) return; if (ok) { TP.ganhar(2000, 60, '🦸 VOCÊ SALVOU A CIDADE!'); TP.confete(); if (TP.live) TP.live.evento('fama'); } else TP.msg('☄️ O asteroide virou purpurina antes de cair. Ufa, mas ninguém te agradeceu.'); })], ['🙈 Torcer pelo melhor', () => TP.msg('☄️ Ainda bem que outro piloto foi…')]] },
  { emoji: '🎉', t: 'Festa surpresa na praça', d: 'É seu aniversário? Ninguém sabe, mas a festa é pra você.', ops: [['🥳 Ir para a festa', () => { const p = W.praca; J.x = p.x + p.w / 2; J.y = p.y + p.h - 40; if (J.carro) TP.sairCarro(); TP.confete(); TP.ganhar(150, 10, '🎉 Ganhou presentes e um bolo enorme!'); TP.E.energia = 100; TP.hud(); }]] },
  { emoji: '🧙', t: 'Um mago te oferece uma vida nova', d: '“Escolha: sabedoria, fama ou ouro.”', ops: [['📚 Sabedoria', () => { const ids = Object.keys(TP.CARREIRAS); for (let i = 0; i < 3; i++) TP.xp(pick(ids), 3); TP.msg('🧙 Você aprendeu um pouco de tudo', 'destino'); }], ['⭐ Fama', () => TP.ganhar(0, 50)], ['💰 Ouro', () => TP.ganhar(1200, 0)]] },
  { emoji: '🎤', t: 'Concurso de talentos na praça', d: 'O prêmio é bom e a plateia é grande.', ops: [['🎶 Cantar', () => TP.mg.ritmo({ titulo: 'Concurso de talentos', tempo: 20 }, (ok, p, d) => { if (!d) TP.ganhar(ok ? 600 : 0, ok ? 20 : 0, ok ? '🏆 Você venceu o concurso!' : '🍅 A plateia jogou tomates (de brinquedo)'); })], ['🪑 Só assistir', () => TP.ganhar(0, 1)]] },
  { emoji: '🧳', t: 'Uma celebridade te confundiu com o assistente dela', d: 'Ela te deu as chaves da limusine.', ops: [['🚘 Dar um rolê', () => { const c = TP.carroEstacionado('limusine', J); if (c) { c.dono = 'jogador'; TP.entrarCarro(c); TP.ganhar(0, 8, '🚘 Todo mundo achou que você era famoso'); } }], ['🙋 Explicar o engano', () => TP.ganhar(100, 3, '🙋 Ela riu e te deu $100 pela honestidade')]] },
  { emoji: '🐸', t: 'Começou a chover sapos', d: 'Eles parecem simpáticos.', ops: [['🐸 Recolher os sapos', () => { for (let i = 0; i < 10; i++) { const a = R() * 7, d = 60 + R() * 300; W.coletaveis.push({ x: J.x + Math.cos(a) * d, y: J.y + Math.sin(a) * d, emoji: '🐸', cai: 150, efeito: () => TP.ganhar(15, 1) }); } }]] },
  { emoji: '👮', t: 'Um policial pede ajuda', d: '“O ladrão fugiu por ali!”', ops: [['🚔 Correr atrás', () => TP.missaoPerseguir({ titulo: 'Pega ladrão!', icone: '🚔', emoji: '🦹', nomeAlvo: 'Ladrão', objetivo: 'Alcance o ladrão', vel: 2.8, premio: () => { TP.xp('policia'); TP.ganhar(200, 8, '🚔 Ladrão pego! Ganhou recompensa.'); } })], ['🙅 Não é comigo', () => {}]] },
  { emoji: '🍕', t: 'Pizzaria em apuros', d: 'O entregador sumiu. Pagam o dobro por uma entrega agora!', ops: [['🛵 Entregar', () => TP.missaoEntrega({ titulo: 'Entrega urgente', icone: '🍕', nomeAlvo: 'Cliente faminto', vel: 140, premio: () => { TP.conta1('entregas'); TP.xp('entregador'); TP.ganhar(180, 3, '🍕 Entrega urgente feita!'); } })], ['😴 Agora não', () => {}]] },
  { emoji: '🎁', t: 'Uma caixa misteriosa apareceu na sua frente', d: 'Ela está tremendo um pouquinho.', ops: [['📦 Abrir', () => { const r = R(); if (r < .3) TP.ganhar(ri(200, 900), 2, '🎁 Dinheiro!'); else if (r < .55) { const p = pick(TP.POCOES); TP.tomarPocao(p[0], 60); TP.msg(`🎁 Era uma ${p[2]}!`, 'destino'); } else if (r < .8) TP.ganharChapeu(pick(['🎀', '🍕', '🦆', '🧢', '🎩'])); else { TP.som.explosao(); TP.cam.treme = 10; TP.ganhar(0, 4, '🎁 Era confete explosivo!'); TP.confete(); } }], ['🚫 Não abrir', () => {}]] },
  { emoji: '🎬', t: 'Um diretor de cinema te parou na rua', d: '“Você tem cara de protagonista!”', ops: [['🎭 Fazer um teste', () => TP.abrirLugar('cinema')], ['😅 Agradecer e seguir', () => TP.ganhar(0, 2)]] },
  { emoji: '🏃', t: 'Maratona surpresa', d: 'Passe por 4 pontos antes dos outros corredores!', ops: [['👟 Correr', () => TP.missaoCorrida({ titulo: 'Maratona', icone: '🏃', voltas: 4, limite: 120, premio: () => { TP.xp('atleta'); TP.ganhar(350, 15, '🏅 Medalha de ouro na maratona!'); } })], ['🛋️ Preguiça', () => {}]] }
];
TP.SITUACOES = SIT;
function mostrarSituacao(s, viaDado) {
  TP.painel.abrir({ emoji: '🎲', titulo: s.t, sub: viaDado ? 'O dado do destino decidiu' : 'Aconteceu agora, perto de você', html: `<div class="cartao-destino"><div class="grande">${s.emoji}</div><p>${esc(s.d)}</p></div>`, semFechar: true, ops: s.ops.map(([t, fn]) => ({ ic: t.split(' ')[0], t: t.split(' ').slice(1).join(' ') || t, fn })) });
  TP.som.dado(); if (TP.live) TP.live.evento('caos');
}
TP.eventoAleatorio = function () { if (TP.painel.aberto || TP.miniAberto) return; mostrarSituacao(pick(SIT), false); };

/* rolagens rápidas do dado (efeito na hora) */
const RAPIDOS = [
  ['💰', 'Chuva de dinheiro por 20 segundos!', () => { TP.E.trap.chuvaDinheiro = true; TP.salvar(); setTimeout(() => { if (!TP.E.trapacas) TP.E.trap.chuvaDinheiro = false; }, 20000); }],
  ['🌀', 'Teletransporte para um lugar aleatório!', () => { const b = pick(Object.values(W.lugares)); if (J.carro) TP.sairCarro(); J.x = b.porta.x; J.y = b.porta.y + 20; TP.msg('🌀 Você apareceu em: ' + b.lugar.emoji + ' ' + esc(b.lugar.nome), 'destino'); }],
  ['🧪', 'Uma poção aleatória!', () => { const p = pick(TP.POCOES); TP.tomarPocao(p[0], 60); TP.msg(`🧪 ${p[1]} ${p[2]}!`, 'destino'); }],
  ['⭐', '+25 de fama do nada!', () => TP.ganhar(0, 25)],
  ['🚨', 'A polícia acha que foi você! (2 estrelas)', () => TP.procurar(2, 'confusão do destino')],
  ['🚗', 'Um carro aleatório apareceu do seu lado!', () => { const c = TP.carroEstacionado(pick(['esportivo', 'monster', 'limusine', 'kart', 'tanque']), J); if (c) { c.dono = 'jogador'; TP.msg('🚗 Ele é seu enquanto estiver com ele!', 'destino'); } }],
  ['⚡', 'Energia cheia!', () => { TP.E.energia = 100; TP.hud(); }],
  ['🎓', 'Promoção surpresa numa carreira aleatória!', () => { const ids = Object.keys(TP.CARREIRAS); const id = pick(ids); const c = TP.carreira(id); c.xp = 99; TP.xp(id, 0); }]
];
TP.rolarDestino = function (doCelular) {
  const E = TP.E, agora = E.vivido;
  if (E.proxDado && agora < E.proxDado && !E.trapacas) { TP.som.erro(); return TP.msg(`🎲 O dado está cansado. Role de novo em ${Math.ceil(E.proxDado - agora)}s`, 'ruim'); }
  E.proxDado = agora + 25; TP.conta1('dados');
  if (R() < .45) { const r = pick(RAPIDOS); TP.som.dado(); TP.painel.abrir({ emoji: '🎲', titulo: 'Dado do destino', html: `<div class="cartao-destino"><div class="grande">${r[0]}</div><p>${esc(r[1])}</p></div>`, ops: [{ ic: '👍', t: 'Beleza!', fn: r[2] }], semFechar: true }); }
  else mostrarSituacao(pick(SIT), true);
};

/* ---------------- ideias do que fazer ---------------- */
TP.abrirIdeias = function () {
  const E = TP.E; const ids = [];
  const add = (ic, t, d, lugar) => ids.push({ ic, t, d, fn: () => { const b = W.lugares[lugar]; if (b) { TP.gps = { x: b.porta.x, y: b.porta.y, nome: b.lugar.nome }; TP.msg('📍 Caminho marcado: ' + b.lugar.emoji + ' ' + esc(b.lugar.nome)); } } });
  if (!E.mochila.notebook) add('💻', 'Virar hacker', 'Compre um notebook no 0xCaverna e invada a live de um streamer', 'hacker');
  else if (!E.trapacas) add('😈', 'Hackear a StarDEV e ter tudo', 'Ganhe o menu de trapaças do Cidade Sem Lei VI', 'hacker');
  if (!(E.carreiras.cofre || {}).vezes) add('🛸', 'Trabalhar na Fundação C.O.F.R.E.', 'Conter anomalias esquisitas', 'cofre');
  if (!E.carros.length) add('🚗', 'Comprar seu primeiro carro', 'Na Concessionária Ronco (ou pegue um na rua com F, mas é roubo)', 'concessionaria');
  if (!E.prefeito) add('🏛️', E.fama >= 150 ? 'Virar prefeito' : 'Juntar 150 de fama e virar prefeito', 'Depois você assina leis malucas, como chuva de pizza', 'prefeitura');
  if (!E.contadores.lua) add('🌕', 'Ir para a Lua', 'Na Agência Órbita', 'orbita');
  if (!E.pet) add('🐾', 'Adotar um bichinho', 'Tem até dragão no Abrigo Patinhas', 'abrigo');
  add('📺', 'Fazer uma live', 'Tudo o que você fizer aparece para o chat', 'livezao');
  add('🦹', 'Assaltar o Banco Cifrão', 'E fugir da polícia de carro', 'banco');
  add('🧪', 'Virar gigante, pato ou fantasma', 'Poções do Dr. Pirado', 'lab');
  add('👻', 'Caçar fantasmas', 'Na Mansão Assombrada', 'mansao');
  add('🎤', 'Fazer um show', 'Na Casa de Shows Eco', 'palco');
  add('🎣', 'Pescar o peixe dourado', 'No lago da cidade', null);
  ids.push({ ic: '🎲', t: 'Rolar o dado do destino', d: 'Deixe a sorte decidir', fn: () => TP.rolarDestino(true) });
  TP.painel.abrir({ emoji: '💡', titulo: 'O que fazer agora?', sub: 'Toque numa ideia para marcar o caminho', ops: ids.slice(0, 10).map(i => i.t.includes('Pescar') ? { ...i, fn: () => { const l = W.lago; TP.gps = { x: l.x + l.w / 2, y: l.y + l.h + 30, nome: 'Lago' }; } } : i) });
};
})();
