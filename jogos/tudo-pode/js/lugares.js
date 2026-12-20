/* =========================================================================
   TUDO PODE · lugares da cidade e o que dá para fazer em cada um
   (todos os nomes são inventados: nada de empresas, marcas ou pessoas reais)
   ========================================================================= */
'use strict';
(function () {
const { clamp, esc, fmt, dinheiroTxt, dist } = TP.util;
const { ri, pick, R, embaralhar } = TP.sorte;
const W = TP.W, J = TP.jogador;

/* ---------------- ajudas ---------------- */
const pago = (base, car) => Math.round(base * (1 + TP.nivel(car) * .5));
const cansa = (n = 8) => { if (TP.E.energia < n) { TP.som.erro(); TP.msg('🥱 Você está cansado demais. Coma algo ou durma.', 'ruim'); return false; } TP.E.energia -= n; TP.hud(); return true; };
// resultado padrão de um trabalho
const trabalho = (car, base, fama = 1, extra) => (ok, pts, desistiu) => {
  if (desistiu) return;
  if (ok) { TP.xp(car); TP.ganhar(pago(base, car), fama, `${TP.CARREIRAS[car].emoji} Serviço feito: <b>${TP.cargo(car)}</b>`); if (TP.live) TP.live.evento('missao'); extra && extra(true, pts); }
  else { TP.ganhar(Math.round(pago(base, car) * .15), 0, `${TP.CARREIRAS[car].emoji} Não foi dessa vez, mas pagaram um pouquinho`); TP.carreira(car).vezes++; extra && extra(false, pts); }
};
const tag = (car, base) => '+' + dinheiroTxt(pago(base, car));
const cargoHtml = car => { const c = TP.carreira(car), C = TP.CARREIRAS[car], meta = 3 + c.nivel * 3, topo = c.nivel >= C.niveis.length - 1; return `<div class="cargo"><span>${C.emoji}</span><span style="flex:1.3">Seu cargo: <b>${esc(C.niveis[c.nivel])}</b></span><div class="barra"><i style="width:${topo ? 100 : c.xp / meta * 100}%"></i></div></div>`; };
const comprar = (preco, oque, fn) => () => { if (TP.pagar(preco, oque)) fn(); };
const alvoCasa = () => { const b = TP.predioAleatorio(b => (b.tipo === 'casa' || b.tipo === 'apto') && dist(b.porta.x, b.porta.y, J.x, J.y) > 500); return b || TP.predioAleatorio(); };

/* ---------------- missões no mundo ---------------- */
TP.missaoEntrega = function (o) {
  const b = o.destino || alvoCasa(); const d = dist(J.x, J.y, b.porta.x, b.porta.y);
  TP.iniciarMissao({ titulo: o.titulo, icone: o.icone, cor: o.cor || '#ffe066', objetivo: o.objetivo || 'Leve até a casa marcada', alvo: { x: b.porta.x, y: b.porta.y }, nomeAlvo: o.nomeAlvo || 'Entrega', limite: Math.round(d / (o.vel || 150) + 18),
    atualizar() { if (dist(J.x, J.y, b.porta.x, b.porta.y) < 46) { TP.fimMissao(true); } else if (Math.floor(TP.missao.t * 4) % 4 === 0) TP.hud(); },
    premio: o.premio, falhou: o.falhou });
};
TP.missaoPerseguir = function (o) {
  const p = TP.pontoCalcada({ x: J.x, y: J.y, r: 700, min: 260 });
  const alvo = { x: p.x, y: p.y, emoji: o.emoji, tam: o.tam || 34, vx: 0, vy: 0, cansa: 0, desenhar: o.desenhar };
  TP.iniciarMissao({ titulo: o.titulo, icone: o.icone, cor: '#ff5a6e', objetivo: o.objetivo, limite: o.limite || 70, nomeAlvo: o.nomeAlvo, alvo,
    entidades: () => [alvo],
    atualizar(dt) {
      const d = dist(alvo.x, alvo.y, J.x, J.y);
      const a = Math.atan2(alvo.y - J.y, alvo.x - J.x) + Math.sin(TP.missao.t * 1.7) * .9;
      const v = (o.vel || 2.9) * (d < 300 ? 1 : .55) * (alvo.cansa > 0 ? .45 : 1); alvo.cansa -= dt;
      const nx = alvo.x + Math.cos(a) * v, ny = alvo.y + Math.sin(a) * v;
      if (!TP.solidoEm(nx, alvo.y, 10)) alvo.x = nx; if (!TP.solidoEm(alvo.x, ny, 10)) alvo.y = ny;
      if (R() < dt * .3) alvo.cansa = 1.2;
      alvo.x = clamp(alvo.x, 20, TP.MUNDO - 20); alvo.y = clamp(alvo.y, 20, TP.MUNDO - 20);
      TP.gps = { x: alvo.x, y: alvo.y, nome: o.nomeAlvo };
      if (d < (J.carro ? 44 : 30)) TP.fimMissao(true);
      else if (Math.floor(TP.missao.t * 4) % 4 === 0) TP.hud();
    }, premio: o.premio, falhou: o.falhou });
};
TP.missaoFogo = function (o) {
  const b = alvoCasa(); const fogos = [];
  for (let i = 0; i < 3 + Math.min(2, TP.nivel('bombeiro')); i++) fogos.push({ x: b.x + 20 + R() * (b.w - 40), y: b.y + b.h + 4 + R() * 16, hp: 1, hpMax: 1 });
  W.fogos.push(...fogos); b.fogo = 1;
  TP.iniciarMissao({ titulo: 'Incêndio!', icone: '🚒', cor: '#ff7b00', objetivo: 'Chegue perto do fogo e segure a Ação para jogar água', alvo: { x: b.porta.x, y: b.porta.y }, nomeAlvo: 'Incêndio', limite: 95, acaoTexto: 'Jogar água', acaoSegurar: true, icone: '💦',
    acaoAqui: () => fogos.some(f => f.hp > 0 && dist(f.x, f.y, J.x, J.y) < 90),
    progresso: () => `🔥 ${fogos.filter(f => f.hp > 0).length} focos`,
    atualizar(dt) {
      if (TP.segurandoAcao && !J.carro) { for (const f of fogos) if (f.hp > 0 && dist(f.x, f.y, J.x, J.y) < 90) { f.hp -= dt * .55; for (let k = 0; k < 2; k++) W.parts.push({ x: J.x, y: J.y - 20, vx: (f.x - J.x) / 18 + (R() - .5), vy: (f.y - J.y) / 18 + (R() - .5), cor: '#7cc7ff', vida: .5, t: 0, tam: 4 }); if (R() < .1) TP.som.agua(); if (f.hp <= 0) { TP.particulas(f.x, f.y, '#bbb', 14, 2, 1, 7); TP.conta1('fogos'); } } }
      if (fogos.every(f => f.hp <= 0)) TP.fimMissao(true); else if (Math.floor(TP.missao.t * 4) % 4 === 0) TP.hud();
    },
    limpar() { b.fogo = 0; for (const f of fogos) { const i = W.fogos.indexOf(f); if (i >= 0) W.fogos.splice(i, 1); } },
    premio: o.premio, falhou: o.falhou });
};
TP.missaoCorrida = function (o) {
  const pts = []; let ult = { x: J.x, y: J.y };
  for (let i = 0; i < (o.voltas || 6); i++) { const c = ri(0, 7), r = ri(0, 7); const p = { x: c * 8 * 64 + 64, y: r * 8 * 64 + 64 }; if (dist(p.x, p.y, ult.x, ult.y) < 400) { i--; continue; } pts.push(p); ult = p; }
  let i = 0;
  TP.iniciarMissao({ titulo: o.titulo, icone: o.icone || '🏁', cor: '#4ff3ff', objetivo: o.objetivo || 'Passe por todos os pontos', alvo: { ...pts[0] }, nomeAlvo: 'Ponto 1', limite: o.limite || 120,
    progresso: () => `🏁 ${i}/${pts.length}`,
    atualizar() { if (dist(J.x, J.y, pts[i].x, pts[i].y) < 70) { i++; TP.som.ok(); if (i >= pts.length) return TP.fimMissao(true); TP.missao.alvo = { ...pts[i] }; TP.gps = { x: pts[i].x, y: pts[i].y, nome: 'Ponto ' + (i + 1) }; TP.hud(); } else if (Math.floor(TP.missao.t * 4) % 4 === 0) TP.hud(); },
    premio: o.premio, falhou: o.falhou });
};
TP.missaoColeta = function (o) {
  const itens = []; for (let k = 0; k < o.qtd; k++) { const p = TP.pontoCalcada({ x: J.x, y: J.y, r: 900, min: 120 }); itens.push({ x: p.x, y: p.y, emoji: o.emoji, tam: 30, pego: false }); }
  TP.iniciarMissao({ titulo: o.titulo, icone: o.icone, cor: '#c084fc', objetivo: o.objetivo, limite: o.limite || 100, entidades: () => itens.filter(k => !k.pego),
    progresso: () => `${o.emoji} ${itens.filter(k => k.pego).length}/${itens.length}`,
    atualizar() { let perto = null, dm = Infinity; for (const k of itens) { if (k.pego) continue; const d = dist(k.x, k.y, J.x, J.y); if (d < 34) { k.pego = true; TP.som.moeda(); TP.particulas(k.x, k.y, '#c084fc', 12); } else if (d < dm) { dm = d; perto = k; } } if (!perto) return TP.fimMissao(true); TP.gps = { x: perto.x, y: perto.y, nome: o.nomeAlvo }; if (Math.floor(TP.missao.t * 4) % 4 === 0) TP.hud(); },
    premio: o.premio, falhou: o.falhou });
};

/* ---------------- os lugares ---------------- */
const L = TP.LUGARES = [];
const lugar = (def) => { L.push(def); return def; };

lugar({ id: 'cofre', nome: 'Fundação C.O.F.R.E.', emoji: '🛸', cor: '#cfd6e4', telhado: '#2f3a52', altura: 120, corPlaca: '#9ad1ff', desc: 'Contenção de Objetos Fora da Realidade e Esquisitos. Contratam qualquer um.', ops: () => {
  const nv = TP.nivel('cofre');
  return [
    { ic: '🧪', t: 'Turno de contenção', d: 'Mantenha as anomalias calmas com a ferramenta certa', tag: tag('cofre', 90), fn: () => cansa() && TP.mg.contencao({ nivel: nv }, trabalho('cofre', 90, 2)) },
    { ic: '🎙️', t: 'Entrevistar uma anomalia', d: 'Responda do jeito certo para ela não surtar', tag: tag('cofre', 60), fn: () => cansa(5) && entrevista() },
    { ic: '🛋️', t: 'Recapturar anomalia fugida', d: 'Uma anomalia escapou e está correndo pela cidade', tag: tag('cofre', 160), fn: () => { const an = pick([['🛋️', 'AN-099 Sofá Corredor'], ['🧸', 'AN-104 Ursinho que Sussurra'], ['🦆', 'AN-031 Pato Infinito'], ['🪆', 'AN-301 Boneca de Olhos Grandes']]); TP.missaoPerseguir({ titulo: 'Anomalia à solta', icone: '🛸', emoji: an[0], nomeAlvo: an[1], objetivo: 'Encoste em ' + an[1] + ' para conter', vel: 3, premio: () => { TP.conta1('anomalias'); TP.xp('cofre', 2); TP.ganhar(pago(160, 'cofre'), 6, '🛸 Anomalia contida!'); } }); } },
    { ic: '🚪', t: 'Abrir a Sala Proibida', d: nv >= 3 ? 'Só agentes de campo. Ninguém sabe o que tem lá.' : 'Precisa ser Agente de campo', bloq: nv < 3, porque: '🔒 Só a partir de Agente de campo', tag: 'Mistério', tagTipo: 'perigo', fn: salaProibida },
    { ic: '📁', t: 'Ler os arquivos das anomalias', fn: () => TP.painel.abrir({ emoji: '📁', titulo: 'Arquivos C.O.F.R.E.', sub: 'Confidencial (mas tudo bem)', html: TP.ANOMALIAS.map(a => `<div class="op"><span class="oi">${a[2]}</span><span class="ot"><b>${a[0]} · ${esc(a[1])}</b><small>${esc(a[3])}</small></span></div>`).join('') }) }
  ];
} });
function entrevista() {
  const a = pick(TP.ANOMALIAS);
  TP.mg.quiz({ titulo: `Entrevista com ${a[0]} ${a[1]}`, emoji: a[2], qtd: 4, precisa: 3, perguntas: [
    { emoji: a[2], q: `${a[1]} pergunta: “Você gosta de mim?”`, ops: ['Claro! Você é a anomalia mais legal daqui', 'Não', 'Você é só um objeto esquisito'] },
    { emoji: a[2], q: '“Posso sair da minha cela só um pouquinho?”', ops: ['Hoje não, mas trouxe um presente', 'Pode, a porta está aberta', 'NUNCA, monstro!'] },
    { emoji: a[2], q: '“Qual é o seu nome?”', ops: ['Prefiro não dizer, regra da Fundação', 'Meu nome completo, CPF e endereço', 'Me chamo Seu Pesadelo'] },
    { emoji: a[2], q: '“Você trouxe biscoito?”', ops: ['Trouxe um, mas só depois da entrevista', 'Comi todos no caminho', 'Biscoito é para fracos'] },
    { emoji: a[2], q: '“Por que vocês me guardam aqui?”', ops: ['Para você ficar segura e a cidade também', 'Porque a gente quer vender você', 'Sei lá, não leio as fichas'] },
    { emoji: a[2], q: '“Quer ouvir um segredo?”', ops: ['Se você quiser contar, eu anoto com calma', 'Não ligo para seus segredos', 'Conta logo, estou com pressa'] }
  ] }, trabalho('cofre', 60, 2));
}
function salaProibida() {
  if (!cansa(10)) return;
  const r = R();
  if (r < .25) { TP.E.pocao = { tipo: pick(['gigante', 'fantasma', 'pato']), ate: TP.E.vivido + 90 }; if (TP.E.pocao.tipo === 'pato') TP.conta1('pato'); TP.painel.abrir({ emoji: '🌀', titulo: 'Você tocou num objeto brilhante…', sub: 'E agora está diferente. Dura 90 segundos.' }); }
  else if (r < .5) { TP.ganhar(pago(800, 'cofre'), 15); TP.ganharChapeu('😇'); TP.painel.abrir({ emoji: '😇', titulo: 'Achou a Auréola Anômala', sub: 'Ela flutua na sua cabeça. Ganhou também um bônus da diretoria.' }); }
  else if (r < .75) { TP.missaoPerseguir({ titulo: 'Você soltou algo!', icone: '🛸', emoji: '👾', nomeAlvo: 'AN-404 Bicho Não Encontrado', objetivo: 'Pegue o bicho antes que suma', vel: 3.4, limite: 60, premio: () => { TP.conta1('anomalias'); TP.xp('cofre', 3); TP.ganhar(pago(500, 'cofre'), 10, '🛸 Você recapturou o AN-404!'); }, falhou: () => TP.ganhar(-200, -5, '🛸 A Fundação descontou do seu salário') }); }
  else { TP.xp('cofre', 2); TP.ganhar(pago(300, 'cofre'), 5); TP.painel.abrir({ emoji: '📼', titulo: 'Era só uma fita de vídeo', sub: '“Não assista”, dizia a etiqueta. Você assistiu. Era um gato tocando piano. Ganhou um bônus por coragem.' }); }
}

lugar({ id: 'hacker', nome: 'Covil 0xCaverna', emoji: '💻', cor: '#1f2937', telhado: '#0b0f14', altura: 70, corPlaca: '#22c55e', desc: 'Onde os hackers da cidade se escondem. Tudo aqui é de mentirinha, igual hack de filme.', ops: () => {
  const E = TP.E, tem = E.mochila.notebook;
  if (!tem) return [{ ic: '💻', t: 'Comprar um notebook gamer', d: 'Sem ele não dá para hackear nada', tag: '$150', tagTipo: 'custo', fn: comprar(150, 'o notebook', () => { E.mochila.notebook = true; TP.som.ok(); TP.msg('💻 Notebook comprado! Volte ao 0xCaverna para hackear.', 'bom'); TP.salvar(); }) }];
  const hk = (alvo, dificil, fn) => () => cansa(6) && TP.hackear({ alvo, dificil }, (ok, desistiu) => { if (desistiu) return; TP.conta1('hacks'); if (ok) { TP.xp('hacker', dificil ? 2 : 1); if (TP.live) TP.live.evento('hack'); fn(); } else { TP.msg('💻 O hack falhou e o rastreador quase te achou', 'ruim'); if (R() < .4) TP.procurar(1, 'hack rastreado'); } });
  return [
    { ic: '😭', t: 'Invadir a live de um streamer', d: 'Entre na conta de um streamer da LiveZão e apronte ao vivo', tag: 'Troll', tagTipo: 'perigo', fn: hk('LiveZão', false, () => TP.mg.trollarLive({}, (ok, lado, S) => { if (lado === 'bom') { TP.ganhar(pago(400, 'hacker'), 20, `😇 ${esc(S.nome)} agradeceu: “Valeu por achar a falha!” (e te pagou uma recompensa)`); } else { TP.ganhar(0, 12, `😈 O clipe de ${esc(S.nome)} chorando viralizou`); if (R() < .5) TP.procurar(1, 'invasão de conta'); } })) },
    { ic: '🎮', t: E.trapacas ? 'Hackear a StarDEV de novo' : 'Hackear a StarDEV e ter TUDO', d: E.trapacas ? 'Mais dinheiro dos servidores de Cidade Sem Lei VI' : 'Rouba o menu de trapaças do jogo novo. Depois ele fica no seu celular.', tag: E.trapacas ? tag('hacker', 900) : 'Lendário', fn: hk('Servidores da StarDEV', true, () => { if (!E.trapacas) { E.trapacas = true; TP.ganhar(5000, 30); TP.painel.abrir({ emoji: '😈', titulo: 'Menu de trapaças liberado!', sub: 'Você entrou nos servidores da StarDEV e copiou o menu secreto do Cidade Sem Lei VI. Abra o celular → 😈 Trapaças.' }); } else TP.ganhar(pago(900, 'hacker'), 8, '💻 Mais um saque nos servidores da StarDEV'); TP.salvar(); }) },
    { ic: '🚦', t: 'Hackear os semáforos', d: 'Todos os carros da cidade param por 1 minuto', tag: 'Caos', tagTipo: 'perigo', fn: hk('Central de trânsito', false, () => { TP.semaforoAte = E.vivido + 60; TP.ganhar(0, 6, '🚦 A cidade inteira parou no vermelho!'); }) },
    { ic: '📺', t: 'Hackear o telão da praça', d: E.telaoHack ? 'Você já controla o telão (vá até a praça)' : 'Escreva o que quiser no telão', tag: E.telaoHack ? 'Feito' : 'Diversão', fn: hk('Telão da praça', false, () => { E.telaoHack = true; TP.ganhar(0, 5); TP.abrirTelao(); }) },
    { ic: '🏦', t: 'Transferir do Banco Cifrão', d: 'Muito dinheiro, mas a polícia vem com tudo', tag: 'Crime', tagTipo: 'perigo', fn: hk('Banco Cifrão', true, () => { TP.ganhar(pago(3000, 'hacker'), 5, '🏦 Transferência feita!'); TP.procurar(3, 'roubo digital ao banco'); }) },
    { ic: '🛸', t: 'Abrir as celas da Fundação C.O.F.R.E.', d: 'Uma anomalia escapa. Você pode recapturar para ganhar', tag: 'Caos', tagTipo: 'perigo', fn: hk('Sistema da C.O.F.R.E.', false, () => TP.missaoPerseguir({ titulo: 'Anomalia solta (por sua culpa)', icone: '🛸', emoji: '🛋️', nomeAlvo: 'AN-099 Sofá Corredor', objetivo: 'Recapture o sofá antes que ele saia da cidade', vel: 3.2, premio: () => { TP.conta1('anomalias'); TP.ganhar(400, 8, '🛸 Recapturado. Ninguém vai saber que foi você.'); } })) },
    { ic: '🧾', t: 'Apagar sua ficha na polícia', d: 'Zera as estrelas de procurado', tag: E.procurado ? '★'.repeat(E.procurado) : 'Ficha limpa', fn: hk('Sistema da polícia', E.procurado >= 3, () => { E.procurado = 0; TP.hud(); TP.msg('🧾 Ficha apagada!', 'bom'); }) },
    { ic: '⚽', t: 'Hackear o placar do estádio', d: 'Seu nome no placar gigante', tag: '+fama', fn: hk('Placar do Bola Cheia', false, () => TP.ganhar(0, 15, '⚽ “' + esc(E.visual.nome || 'VOCÊ') + ' É O MELHOR” apareceu no placar do estádio')) },
    { ic: '🐛', t: 'Caçar falhas por recompensa', d: 'Hacker do bem: acha falhas e as empresas pagam', tag: tag('hacker', 250), fn: hk('Programa de recompensas', false, () => TP.ganhar(pago(250, 'hacker'), 4, '🐛 A empresa pagou pela falha que você achou')) }
  ];
} });

lugar({ id: 'stardev', nome: 'StarDEV Studios', emoji: '🎮', cor: '#ede9fe', telhado: '#6d28d9', altura: 130, corPlaca: '#c4b5fd', desc: 'O estúdio que faz Cidade Sem Lei. O jogo novo está atrasado há 10 anos.', ops: () => [
  { ic: '🐛', t: 'Corrigir bugs do Cidade Sem Lei VI', d: 'Esmague os bugs, não apague o código bom', tag: tag('dev', 110), fn: () => cansa() && TP.mg.alvos({ titulo: 'Caça aos bugs', emoji: '🐛', tempo: 25, meta: 18, emojis: ['🐛', '🪲', '🐞'], ruins: ['✅', '💾'], chanceRuim: .25, movem: true, fundo: '#0b1020', desenharFundo: (c, W, H) => { c.font = '13px ui-monospace,monospace'; c.fillStyle = 'rgba(167,139,250,.25)'; for (let k = 0; k < 24; k++) c.fillText('function cidadeSemLei' + k + '() { return atraso++; }', 10, 20 + k * 24); } }, trabalho('dev', 110, 2)) },
  { ic: '🕹️', t: 'Testar o jogo secreto', d: 'Jogue uma fase do protótipo e ache o fim', tag: tag('dev', 90), fn: () => cansa(5) && TP.mg.desvio({ titulo: 'Protótipo: Corrida do Fim do Mundo', emoji: '🕹️', jogador: '🏎️', obstaculos: ['🚧', '🛢️', '🪨', '🚓'], coletar: ['⭐'], tempo: 24, fundo: '#111', rotJogador: 0, desenharFundo: (c, W, H, t) => { c.fillStyle = '#333'; c.fillRect(W * .05, 0, W * .9, H); c.fillStyle = '#ffe066'; for (let y = (t * 400) % 60 - 60; y < H; y += 60) c.fillRect(W / 2 - 4, y, 8, 30); } }, trabalho('dev', 90, 2)) },
  { ic: '🎤', t: 'Apresentar o jogo na feira', d: 'Responda à imprensa sem entregar segredos', tag: tag('dev', 150), fn: () => cansa(5) && TP.mg.quiz({ titulo: 'Coletiva da StarDEV', emoji: '🎤', qtd: 4, precisa: 3, perguntas: [
    { q: 'Quando sai Cidade Sem Lei VI?', ops: ['Quando estiver pronto e sem bugs', 'Amanhã, prometo', 'Nunca'] },
    { q: 'O jogo vai ter carros voadores?', ops: ['Não posso contar, mas fiquem de olho', 'Sim, e o mapa todo é segredo, olha aqui o mapa', 'Carros voadores são ridículos'] },
    { q: 'É verdade que alguém hackeou vocês?', ops: ['Nossa equipe de segurança está cuidando disso', 'Sim, levaram tudo, socorro', 'Fui eu mesmo'] },
    { q: 'Quanto vai custar?', ops: ['O preço será anunciado em breve', 'Um rim', 'De graça, pode piratear'] },
    { q: 'Vai ter modo online?', ops: ['Vai, e queremos que seja justo para todos', 'Só para quem pagar mais', 'Online é coisa do passado'] }
  ] }, trabalho('dev', 150, 4)) }
] });

lugar({ id: 'livezao', nome: 'Estúdio LiveZão', emoji: '📺', cor: '#fce7f3', telhado: '#be185d', altura: 95, corPlaca: '#ff9ad5', desc: 'A maior plataforma de lives da cidade. Todo mundo quer ser famoso aqui.', ops: () => {
  const novo = !TP.carreira('streamer').vezes;
  return [
    { ic: '🔴', t: novo ? 'Criar seu canal e entrar ao vivo' : 'Entrar ao vivo pela cidade', d: 'Por 2 minutos e meio, tudo o que você fizer aparece para o chat', tag: '$ + fama', fn: () => { TP.carreira('streamer').vezes++; TP.iniciarLive(); } },
    { ic: '🎮', t: 'Live de jogo no estúdio', d: 'Jogue ao vivo e não passe vergonha', tag: tag('streamer', 80), fn: () => cansa(5) && TP.mg.desvio({ titulo: 'Live: Bloquinhos Infinitos', emoji: '🎮', jogador: '🧱', obstaculos: ['💣', '🧨', '👾'], coletar: ['💎', '⭐'], tempo: 26, desenharFundo: (c, W, H, t) => { c.fillStyle = '#1e1b4b'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(255,255,255,.05)'; for (let x = 0; x < W; x += 40) for (let y = (t * 80) % 40 - 40; y < H; y += 40) c.strokeRect(x, y, 40, 40); } }, trabalho('streamer', 80, 4)) },
    { ic: '🤝', t: 'Fazer collab com um streamer famoso', d: 'Precisa de 120 de fama', bloq: TP.E.fama < 120, porque: '⭐ Precisa de 120 de fama', tag: '+fama', fn: () => { const S = pick(TP.STREAMERS); TP.xp('streamer', 2); TP.ganhar(pago(300, 'streamer'), 25, `🤝 Collab com ${esc(S.nome)}! Os fãs dele agora te seguem.`); if (TP.live) TP.live.evento('fama'); } },
    { ic: '💔', t: 'Ver os streamers da cidade', fn: () => TP.painel.abrir({ emoji: '📺', titulo: 'Streamers da LiveZão', sub: 'Todos inventados', html: TP.STREAMERS.map(S => `<div class="op"><span class="oi">🎙️</span><span class="ot"><b>${esc(S.nome)}</b><small>Joga ${esc(S.jogo)}</small></span></div>`).join('') }) }
  ];
} });

lugar({ id: 'banco', nome: 'Banco Cifrão', emoji: '🏦', cor: '#f0fdf4', telhado: '#166534', altura: 115, corPlaca: '#86efac', desc: 'Seu dinheiro rende aqui. O cofre faz barulho de risada.', ops: () => {
  const E = TP.E; E.poupanca = E.poupanca || 0;
  return [
    { ic: '🧾', t: 'Trabalhar no caixa', d: 'Dê o troco certo para os clientes', tag: tag('banco', 100), fn: () => cansa() && TP.mg.troco({ titulo: 'Caixa do Banco Cifrão', clientes: 5 + TP.nivel('banco') }, trabalho('banco', 100, 1)) },
    { ic: '🐷', t: 'Guardar dinheiro na poupança', d: `Rende 5% por dia. Guardado: ${dinheiroTxt(E.poupanca)}`, fn: () => { const v = Math.floor(E.dinheiro / 2); if (v < 10) return TP.msg('🐷 Pouco dinheiro para guardar'); E.dinheiro -= v; E.poupanca += v; E.diaPoupanca = E.dia; TP.msg(`🐷 Guardou ${dinheiroTxt(v)} (metade do que tinha)`, 'bom'); TP.hud(); TP.salvar(); } },
    { ic: '💸', t: 'Sacar a poupança', d: E.poupanca ? `Tem ${dinheiroTxt(E.poupanca)} lá` : 'Nada guardado', bloq: !E.poupanca, fn: () => { const v = E.poupanca; E.poupanca = 0; TP.ganhar(v, 0, '💸 Sacou tudo da poupança'); } },
    { ic: '🦹', t: 'Assaltar o cofre', d: 'Abra o cofre antes do alarme. Depois fuja da polícia!', tag: 'Crime ★★★★', tagTipo: 'perigo', fn: () => cansa(10) && TP.mg.cofre({ numeros: 3 + (TP.nivel('crime') >= 2 ? 1 : 0), tempo: 45 }, (ok, _p, des) => { if (des) return; TP.xp('crime', ok ? 2 : 1); if (ok) { TP.conta1('assaltos'); TP.ganhar(ri(2500, 6000) * (1 + TP.nivel('crime') * .4) | 0, 10, '💰 Você saiu com as sacolas de dinheiro!'); TP.procurar(4, 'assalto ao Banco Cifrão'); if (TP.live) TP.live.evento('roubo'); } else TP.procurar(2, 'tentativa de assalto'); }) }
  ];
} });

lugar({ id: 'delegacia', nome: 'Delegacia Central', emoji: '🚓', cor: '#dbeafe', telhado: '#1e3a8a', altura: 90, corPlaca: '#93c5fd', desc: 'Polícia da cidade. Dá para trabalhar aqui… ou acabar aqui.', ops: () => {
  const E = TP.E;
  const lista = [
    { ic: '🚔', t: 'Fazer patrulha: pegar um ladrão', d: 'Um ladrão está fugindo. Encoste nele (a pé ou de carro)', tag: tag('policia', 150), fn: () => { if (E.procurado) return TP.msg('🚨 Procurado não pode trabalhar na polícia!', 'ruim'); TP.missaoPerseguir({ titulo: 'Pega ladrão!', icone: '🚔', emoji: '🦹', nomeAlvo: 'Ladrão', objetivo: 'Alcance o ladrão antes que ele fuja', vel: 2.9 + TP.nivel('policia') * .1, premio: () => { TP.xp('policia'); TP.ganhar(pago(150, 'policia'), 4, '🚔 Ladrão preso! A cidade agradece.'); }, desenhar: (g, t) => TP.pessoaEm(g, TP.missao.alvo.x, TP.missao.alvo.y, { roupa: '#111827', calca: '#111', pele: '#e0a77a', cabelo: '#111', estilo: 'careca', chapeu: 'gorro', anda: t * 12, dir: Math.atan2(TP.missao.alvo.y - J.y, TP.missao.alvo.x - J.x), oculos: true }) }); } },
    { ic: '🚗', t: 'Pegar uma viatura emprestada', d: 'Só para policiais a partir de Sargento', bloq: TP.nivel('policia') < 2, porque: '🔒 Só a partir de Sargento', fn: () => { const c = TP.carroEstacionado('viatura', J); if (c) { c.policia = true; c.dono = 'jogador'; TP.entrarCarro(c); } } }
  ];
  if (E.procurado) lista.unshift({ ic: '🙋', t: 'Se entregar', d: 'Paga uma multa e zera as estrelas', tag: dinheiroTxt(100 * E.procurado), tagTipo: 'custo', fn: () => { E.dinheiro = Math.max(0, E.dinheiro - 100 * E.procurado); E.procurado = 0; TP.msg('🙋 Você se entregou e pagou a multa', ''); TP.hud(); TP.salvar(); } });
  return lista;
} });

lugar({ id: 'lanchonete', nome: 'Lanchonete Mordida', emoji: '🍔', cor: '#fef3c7', telhado: '#dc2626', altura: 66, corPlaca: '#fde68a', desc: 'O hambúrguer mais famoso da cidade (porque é o único).', ops: () => [
  { ic: '👨‍🍳', t: 'Trabalhar na chapa', d: 'Monte os lanches na ordem do pedido', tag: tag('chef', 90), fn: () => cansa() && TP.mg.montar({ titulo: 'Chapa da Mordida', emoji: '🍔', pedidos: 4 + TP.nivel('chef'), tempo: 60, base: 'pao', topo: 'pao', ingredientes: [{ id: 'pao', emoji: '🍞', nome: 'Pão', base: true }, { id: 'carne', emoji: '🥩', nome: 'Carne' }, { id: 'queijo', emoji: '🧀', nome: 'Queijo' }, { id: 'alface', emoji: '🥬', nome: 'Alface' }, { id: 'tomate', emoji: '🍅', nome: 'Tomate' }, { id: 'ovo', emoji: '🍳', nome: 'Ovo' }, { id: 'bacon', emoji: '🥓', nome: 'Bacon' }, { id: 'cebola', emoji: '🧅', nome: 'Cebola' }] }, trabalho('chef', 90, 1)) },
  { ic: '🍔', t: 'Comer um lanche', d: '+40 de energia', tag: '$15', tagTipo: 'custo', fn: comprar(15, 'o lanche', () => { TP.E.energia = clamp(TP.E.energia + 40, 0, 100); TP.som.ok(); TP.msg('😋 Delícia! +40 ⚡'); TP.hud(); }) },
  { ic: '🏆', t: 'Desafio do hambúrguer gigante', d: 'Coma tudo em 12 segundos e ganhe fama', tag: '+fama', fn: () => cansa(4) && TP.mg.martelar({ titulo: 'Hambúrguer de 2 kg', emoji: '🍔', icone: '🍔', botao: 'MORDER!', texto: 'Toque sem parar para comer!', tempo: 12, textoVitoria: 'Comeu tudo! Sua foto foi para a parede da fama.' }, (ok, _, d) => { if (d) return; if (ok) { TP.E.energia = 100; TP.ganhar(50, 12); if (TP.live) TP.live.evento('fama'); } }) }
] });

lugar({ id: 'pizzaria', nome: 'Pizzaria Massa Veloz', emoji: '🍕', cor: '#fee2e2', telhado: '#15803d', altura: 64, corPlaca: '#fca5a5', desc: '30 minutos ou é grátis. Ninguém sabe se é verdade.', ops: () => [
  { ic: '🛵', t: 'Fazer uma entrega', d: 'Leve a pizza até a casa marcada antes do tempo acabar', tag: tag('entregador', 70), fn: () => TP.missaoEntrega({ titulo: 'Entrega de pizza', icone: '🍕', nomeAlvo: 'Cliente', vel: 150, premio: () => { TP.conta1('entregas'); TP.xp('entregador'); TP.ganhar(pago(70, 'entregador') + ri(0, 25), 1, '🍕 Pizza entregue (e ainda ganhou gorjeta)!'); } }) },
  { ic: '👩‍🍳', t: 'Montar pizzas', d: 'Siga o pedido do cliente', tag: tag('chef', 80), fn: () => cansa() && TP.mg.montar({ titulo: 'Forno da Massa Veloz', emoji: '🍕', pedidos: 4, tempo: 55, base: 'massa', ingredientes: [{ id: 'massa', emoji: '🫓', nome: 'Massa', base: true }, { id: 'molho', emoji: '🥫', nome: 'Molho' }, { id: 'queijo', emoji: '🧀', nome: 'Queijo' }, { id: 'calabresa', emoji: '🍖', nome: 'Calabresa' }, { id: 'cogumelo', emoji: '🍄', nome: 'Cogumelo' }, { id: 'azeitona', emoji: '🫒', nome: 'Azeitona' }, { id: 'pimentao', emoji: '🫑', nome: 'Pimentão' }, { id: 'abacaxi', emoji: '🍍', nome: 'Abacaxi' }] }, trabalho('chef', 80, 1)) },
  { ic: '🍕', t: 'Comer uma fatia', d: '+25 de energia', tag: '$8', tagTipo: 'custo', fn: comprar(8, 'a fatia', () => { TP.E.energia = clamp(TP.E.energia + 25, 0, 100); TP.hud(); TP.msg('🍕 +25 ⚡'); }) }
] });

lugar({ id: 'hospital', nome: 'Hospital São Curativo', emoji: '🏥', cor: '#ffffff', telhado: '#0ea5e9', altura: 125, corPlaca: '#bae6fd', desc: 'Cura tudo, menos virar pato.', ops: () => [
  { ic: '🩺', t: 'Atender pacientes', d: 'Escolha o tratamento certo para cada um', tag: tag('medico', 130), fn: () => cansa() && TP.mg.quiz({ titulo: 'Plantão no hospital', emoji: '🩺', qtd: 5, precisa: 4, perguntas: [
    { emoji: '🤧', q: 'Paciente espirrando sem parar perto de gatos', ops: ['Remédio para alergia e longe dos gatos', 'Engessar o nariz', 'Mandar adotar mais gatos'] },
    { emoji: '🦴', q: 'Caiu do skate e o braço está torto', ops: ['Raio-X e gesso', 'Massagem forte', 'Gelo no pé'] },
    { emoji: '🥵', q: 'Febre alta e muita moleza', ops: ['Repouso, água e remédio para febre', 'Correr uma maratona', 'Comer sorvete de pimenta'] },
    { emoji: '🦆', q: 'Virou meio pato depois do laboratório do Dr. Pirado', ops: ['Esperar o efeito passar, em observação', 'Operar o bico', 'Ensinar a voar'] },
    { emoji: '😵‍💫', q: 'Ficou tonto depois de girar 300 vezes', ops: ['Sentar, respirar e beber água', 'Girar para o outro lado', 'Andar de montanha-russa'] },
    { emoji: '🐝', q: 'Picada de abelha que inchou', ops: ['Tirar o ferrão e passar gelo', 'Procurar a abelha para conversar', 'Esfregar mel'] },
    { emoji: '🦷', q: 'Dor de dente depois de comer 40 doces', ops: ['Mandar para o dentista', 'Mais doces', 'Arrancar todos os dentes'] }
  ] }, trabalho('medico', 130, 2)) },
  { ic: '💉', t: 'Tratamento completo', d: 'Energia cheia', tag: '$60', tagTipo: 'custo', fn: comprar(60, 'o tratamento', () => { TP.E.energia = 100; TP.hud(); TP.som.ok(); TP.msg('💉 Novinho em folha! ⚡100'); }) }
] });

lugar({ id: 'bombeiros', nome: 'Quartel dos Bombeiros', emoji: '🚒', cor: '#fee2e2', telhado: '#991b1b', altura: 80, corPlaca: '#fca5a5', desc: 'Heróis de capacete. Sempre tem uma casa pegando fogo.', ops: () => [
  { ic: '🔥', t: 'Atender um incêndio', d: 'Vá até a casa e jogue água em todos os focos', tag: tag('bombeiro', 180), fn: () => TP.missaoFogo({ premio: () => { TP.xp('bombeiro'); TP.ganhar(pago(180, 'bombeiro'), 6, '🚒 Fogo apagado! Ninguém se machucou.'); TP.ganharChapeu('🪖'); } }) },
  { ic: '🐈', t: 'Resgatar o gato da árvore', d: 'Suba no tempo certo', tag: tag('bombeiro', 70), fn: () => cansa(5) && TP.mg.timing({ titulo: 'Gato na árvore', emoji: '🐈', acertos: 4, vel: .9, rotulo: 'Toque no verde para subir mais um galho', desenhar: (c, W, H, p) => { c.fillStyle = '#3c8f3f'; c.beginPath(); c.arc(W / 2, H * .28, Math.min(W, H) * .28, 0, 7); c.fill(); c.fillStyle = '#6b4423'; c.fillRect(W / 2 - 14, H * .35, 28, H * .3); c.font = '46px system-ui,"Segoe UI Emoji"'; c.textAlign = 'center'; c.fillText('🐈', W / 2 + 40, H * .2); c.fillText('🧑‍🚒', W / 2 - 30, H * .62 - p * H * .38); } }, trabalho('bombeiro', 70, 3)) },
  { ic: '🚒', t: 'Pegar o caminhão de bombeiro', d: 'Para os bombeiros a partir de Bombeiro', bloq: TP.nivel('bombeiro') < 1, porque: '🔒 Trabalhe mais um pouco aqui', fn: () => { const c = TP.carroEstacionado('bombeiro', J); if (c) { c.dono = 'jogador'; TP.entrarCarro(c); } } }
] });

const POCOES = [['gigante', '🦖', 'Poção Gigante', 'Fica enorme e derruba quem encostar', 80], ['mini', '🐜', 'Poção Mini', 'Fica do tamanho de uma formiga', 40], ['pato', '🦆', 'Poção do Pato', 'Vira um pato. Só isso.', 30], ['fantasma', '👻', 'Poção Fantasma', 'Atravessa paredes e água', 120], ['turbo', '⚡', 'Poção Turbo', 'Corre muito rápido', 60], ['invisivel', '🫥', 'Poção Invisível', 'A polícia não te vê', 150]];
TP.POCOES = POCOES;
TP.tomarPocao = (tipo, seg = 60) => { TP.E.pocao = { tipo, ate: TP.E.vivido + seg }; if (tipo === 'pato') { TP.conta1('pato'); TP.som.quack(); if (TP.live) TP.live.evento('pato'); } else TP.som.pulo(); if (TP.jogador.carro && (tipo === 'pato' || tipo === 'mini')) TP.sairCarro(); TP.confete(); TP.hud(); TP.salvar(); };
lugar({ id: 'lab', nome: 'Laboratório do Dr. Pirado', emoji: '🧪', cor: '#ecfccb', telhado: '#4d7c0f', altura: 85, corPlaca: '#bef264', desc: 'Poções que ninguém aprovou. Efeitos duram 1 minuto.', ops: () => [
  ...POCOES.map(([id, ic, nome, d, preco]) => ({ ic, t: nome, d, tag: dinheiroTxt(preco), tagTipo: 'custo', fn: comprar(preco, 'a poção', () => { TP.tomarPocao(id); TP.msg(`${ic} ${nome}: o efeito dura 1 minuto`, 'destino'); }) })),
  { ic: '🐁', t: 'Ser cobaia', d: 'Poção aleatória de graça e ainda te pagam', tag: '+$50', fn: () => { const p = pick(POCOES); TP.tomarPocao(p[0], 75); TP.xp('cientista'); TP.ganhar(50, 1, `🐁 Você bebeu algo verde… virou: ${p[1]} ${p[2]}`); } },
  { ic: '⚗️', t: 'Ajudar a misturar fórmulas', d: 'Repita a ordem dos frascos', tag: tag('cientista', 100), fn: () => cansa() && TP.mg.sequencia({ titulo: 'Fórmula secreta', emoji: '⚗️', simbolos: ['🧪', '⚗️', '🧫', '🧬', '💊', '🦠'], rodadas: 4, vel: 600, cor: '#a3e635' }, trabalho('cientista', 100, 1)) }
] });

lugar({ id: 'orbita', nome: 'Agência Órbita', emoji: '🚀', cor: '#e0e7ff', telhado: '#312e81', altura: 140, corPlaca: '#a5b4fc', desc: 'Programa espacial da cidade. Próxima parada: a Lua.', ops: () => [
  { ic: '🌕', t: 'Missão para a Lua', d: 'Desvie de satélites e asteroides até pousar', tag: tag('astronauta', 400), fn: () => cansa(12) && TP.mg.desvio({ titulo: 'Rumo à Lua', emoji: '🚀', jogador: '🚀', rastro: '#ffb347', obstaculos: ['☄️', '🛰️', '🪨', '🛸'], coletar: ['⭐', '💎'], tempo: 32 - TP.nivel('astronauta') * 2 + 6, desenharFundo: (c, W, H, t, p) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, `rgb(${5 + 20 * (1 - p)},${8 + 60 * (1 - p)},${22 + 120 * (1 - p)})`); gr.addColorStop(1, '#02030a'); c.fillStyle = gr; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; for (let i = 0; i < 70; i++) c.fillRect(((i * 7919) % 997) / 997 * W, (((i * 104729) % 991) / 991 * H + t * 60 * (1 + i % 3)) % H, 2, 2); if (p > .7) { c.fillStyle = '#e5e7eb'; c.beginPath(); c.arc(W / 2, -H * .9 + (p - .7) * H * 2.6, H * .5, 0, 7); c.fill(); } }, textoVitoria: 'Pouso perfeito na Lua! Você fincou a bandeira da cidade.' }, (ok, pts, des) => { if (des) return; if (ok) { TP.conta1('lua'); TP.ganharChapeu('🪖'); } trabalho('astronauta', 400, 15)(ok, pts); }) },
  { ic: '🧑‍🚀', t: 'Treino de gravidade zero', d: 'Acerte o tempo para girar sem vomitar', tag: tag('astronauta', 120), fn: () => cansa() && TP.mg.timing({ titulo: 'Centrífuga', emoji: '🌀', acertos: 4, vel: 1.1, desenhar: (c, W, H, p) => { c.save(); c.translate(W / 2, H * .38); c.rotate(performance.now() / 300); c.strokeStyle = '#a5b4fc'; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, 80, 0, 7); c.stroke(); c.font = '40px system-ui,"Segoe UI Emoji"'; c.textAlign = 'center'; c.fillText(p > .5 ? '😵‍💫' : '🧑‍🚀', 80, 0); c.restore(); } }, trabalho('astronauta', 120, 2)) }
] });

lugar({ id: 'prefeitura', nome: 'Prefeitura', emoji: '🏛️', cor: '#f5f5f4', telhado: '#78716c', altura: 110, corPlaca: '#fde68a', desc: 'Quem manda na cidade. Pode ser você.', ops: () => {
  const E = TP.E;
  if (!E.prefeito) return [
    { ic: '🗳️', t: 'Se candidatar a prefeito', d: E.fama >= 150 ? 'Vença o debate na TV' : 'Precisa de 150 de fama', bloq: E.fama < 150, porque: '⭐ Precisa de 150 de fama para ser candidato', tag: '$300', tagTipo: 'custo', fn: () => TP.pagar(300, 'a campanha') && debate() },
    { ic: '📋', t: 'Trabalhar como assessor', d: 'Organize a papelada (sequência)', tag: tag('politico', 90), fn: () => cansa() && TP.mg.sequencia({ titulo: 'Carimbos da prefeitura', emoji: '📋', simbolos: ['📄', '📑', '📎', '🖊️', '🗂️', '📌'], rodadas: 4, cor: '#fde68a' }, trabalho('politico', 90, 2)) }
  ];
  const ativas = Object.keys(E.leis).filter(k => E.leis[k]).length;
  return [
    { ic: '💼', t: 'Pegar o salário de prefeito', d: E.salarioDia === E.dia ? 'Já pegou hoje' : 'Uma vez por dia', bloq: E.salarioDia === E.dia, porque: '📅 Volte amanhã', tag: '+$600', fn: () => { E.salarioDia = E.dia; TP.ganhar(600, 3, '💼 Salário de prefeito na conta'); } },
    { ic: '📜', t: 'Assinar leis malucas', d: `Mude a cidade inteira (até 3 leis ao mesmo tempo, ${ativas} ativas)`, fn: leis },
    { ic: '✏️', t: 'Mudar o nome da cidade', d: 'Atual: ' + esc(E.cidade || 'Vila Aleatória'), fn: () => TP.painel.abrir({ emoji: '✏️', titulo: 'Nome da cidade', html: `<input class="txt" id="cidNome" maxlength="24" value="${esc(E.cidade || '')}"><button class="btn" id="cidOk">Salvar</button>`, montar() { $('cidOk').onclick = () => { E.cidade = $('cidNome').value.trim().slice(0, 24) || 'Vila Aleatória'; TP.salvar(); TP.painel.fechar(); TP.msg('🏙️ Bem-vindo a ' + esc(E.cidade) + '!', 'bom'); }; } }) },
    { ic: '🎉', t: 'Inaugurar uma estátua sua na praça', tag: '$2.000', tagTipo: 'custo', fn: comprar(2000, 'a estátua', () => { E.estatua = true; TP.ganhar(0, 30, '🗿 Sua estátua está na praça!'); }) }
  ];
} });
function debate() {
  TP.mg.quiz({ titulo: 'Debate na TV Cidade', emoji: '🗳️', qtd: 5, precisa: 4, perguntas: [
    { emoji: '🍕', q: 'O que você fará pela merenda das escolas?', ops: ['Merenda gostosa e saudável todo dia', 'Só brócolis cru', 'Acabar com a merenda'] },
    { emoji: '🚗', q: 'E o trânsito da cidade?', ops: ['Mais ônibus e ciclovias', 'Proibir carros vermelhos', 'Trânsito é bom, faz a gente pensar'] },
    { emoji: '🛸', q: 'A Fundação C.O.F.R.E. é perigosa?', ops: ['Vamos fiscalizar para todo mundo ficar seguro', 'Vou soltar todas as anomalias', 'Que fundação?'] },
    { emoji: '🌳', q: 'O que fazer com os parques?', ops: ['Cuidar e plantar mais árvores', 'Virar estacionamento', 'Cobrar para olhar as árvores'] },
    { emoji: '🎮', q: 'E os jovens gamers?', ops: ['Campeonatos e internet grátis na praça', 'Proibir videogame', 'Só pode jogar xadrez'] },
    { emoji: '🦆', q: 'Os patos da cidade terão direitos?', ops: ['Sim, e um lago mais limpo para eles', 'Patos não votam', 'Vou virar pato'] }
  ] }, (ok, pts, d) => { if (d) return; TP.xp('politico', 2); if (ok) { const E = TP.E; E.prefeito = true; TP.ganharChapeu('👑'); TP.ganhar(0, 40); TP.confete(); TP.painel.abrir({ emoji: '👑', titulo: 'Você é o novo prefeito!', sub: `Venceu com ${60 + ri(0, 30)}% dos votos. Volte à prefeitura para assinar leis.` }); if (TP.live) TP.live.evento('promocao'); } else TP.msg('🗳️ Você perdeu a eleição. Tente de novo outro dia.', 'ruim'); });
}
TP.LEIS = [['pizza', '🍕', 'Chuva de pizza', 'Pizzas caem do céu (dão energia)'], ['pato', '🦆', 'Dia do Pato', 'Todo mundo vira pato'], ['danca', '💃', 'Dança obrigatória', 'As pessoas dançam na rua'], ['noite', '🌙', 'Noite eterna', 'Nunca amanhece'], ['dia', '☀️', 'Dia eterno', 'Nunca escurece'], ['brinquedo', '🧸', 'Carros de brinquedo', 'Os carros da cidade ficam mini e lentos'], ['neve', '❄️', 'Neve tropical', 'Neva na cidade'], ['feriado', '🎉', 'Feriado eterno', 'Todo dinheiro que você ganha vale 20% a mais']];
function leis() {
  const E = TP.E;
  TP.painel.abrir({ emoji: '📜', titulo: 'Leis da cidade', sub: 'Toque para ligar ou desligar (máximo 3)', ops: TP.LEIS.map(([id, ic, nome, d]) => ({ ic, t: nome, d, tag: E.leis[id] ? 'EM VIGOR' : 'Desligada', tagTipo: E.leis[id] ? '' : 'custo', fn: () => {
    if (!E.leis[id] && Object.keys(E.leis).filter(k => E.leis[k]).length >= 3) { TP.som.erro(); TP.msg('📜 Máximo de 3 leis ao mesmo tempo', 'ruim'); return leis(); }
    if (id === 'noite' && !E.leis[id]) E.leis.dia = false; if (id === 'dia' && !E.leis[id]) E.leis.noite = false;
    E.leis[id] = !E.leis[id]; TP.som.ok(); TP.msg(`📜 Lei “${nome}” ${E.leis[id] ? 'aprovada!' : 'revogada'}`, 'destino'); TP.salvar(); leis();
  } })) });
}

const CARROS_VENDA = [['popular', 800, '🚗'], ['sedan', 1500, '🚙'], ['van', 2000, '🚐'], ['kart', 3000, '🏎️'], ['esportivo', 6000, '🏎️'], ['limusine', 9000, '🚘'], ['monster', 15000, '🛻'], ['tanque', 25000, '🪖'], ['disco', 50000, '🛸'], ['dourado', 80000, '✨']];
lugar({ id: 'concessionaria', nome: 'Concessionária Ronco', emoji: '🚘', cor: '#e5e7eb', telhado: '#374151', altura: 72, corPlaca: '#f9fafb', desc: 'Carros novos, usados e um disco voador que ninguém sabe de onde veio.', ops: () => CARROS_VENDA.map(([t, preco, ic]) => {
  const tem = TP.E.carros.includes(t);
  return { ic, t: TP.TIPOS_CARRO[t].nome, d: tem ? 'Já é seu: toque para chamar' : `Velocidade ${Math.round(TP.TIPOS_CARRO[t].vmax * 10)} km/h de brinquedo${TP.TIPOS_CARRO[t].voa ? ' · VOA por cima de tudo' : ''}`, tag: tem ? 'Seu' : dinheiroTxt(preco), tagTipo: tem ? '' : 'custo', fn: () => { if (tem) return TP.chamarCarro(t); if (TP.pagar(preco, 'o carro')) { TP.E.carros.push(t); TP.som.vitoria(); TP.verConquistas(); TP.chamarCarro(t); TP.salvar(); if (TP.live) TP.live.evento('ganhou'); } } };
}) });

lugar({ id: 'palco', nome: 'Casa de Shows Eco', emoji: '🎤', cor: '#f3e8ff', telhado: '#581c87', altura: 88, corPlaca: '#e9d5ff', desc: 'Palco aberto. Até quem canta mal sobe aqui.', ops: () => [
  { ic: '🎸', t: 'Fazer um show', d: 'Toque as notas no ritmo (D F J K no teclado)', tag: tag('musico', 160), fn: () => cansa(10) && TP.mg.ritmo({ titulo: 'Show na Casa Eco', tempo: 30, bpm: 104 + TP.nivel('musico') * 8 }, trabalho('musico', 160, 6)) },
  { ic: '🎙️', t: 'Karaokê rápido', d: 'Uma música curtinha', tag: tag('musico', 60), fn: () => cansa(5) && TP.mg.ritmo({ titulo: 'Karaokê', tempo: 18, bpm: 96 }, trabalho('musico', 60, 3)) }
] });

const PETS = [['🐶', 'Cachorro', 50], ['🐱', 'Gato', 50], ['🐰', 'Coelho', 70], ['🦫', 'Capivara', 120], ['🐧', 'Pinguim', 200], ['🦜', 'Papagaio', 150], ['🐢', 'Tartaruga', 80], ['🦖', 'Dinossauro bebê', 2000], ['🐉', 'Dragãozinho', 6000]];
TP.criarPetObj = () => { const E = TP.E; TP.petObj = E.pet ? { x: J.x - 30, y: J.y, emoji: E.pet.emoji, anda: 0, dir: 0 } : null; };
lugar({ id: 'abrigo', nome: 'Abrigo Patinhas', emoji: '🐾', cor: '#ffedd5', telhado: '#c2410c', altura: 60, corPlaca: '#fed7aa', desc: 'Bichinhos esperando uma casa. Um deles é um dragão.', ops: () => [
  ...PETS.map(([e, n, p]) => ({ ic: e, t: 'Adotar: ' + n, d: TP.E.pet && TP.E.pet.emoji === e ? 'É o seu pet' : 'Ele vai te seguir pela cidade', tag: dinheiroTxt(p), tagTipo: 'custo', fn: comprar(p, 'a adoção', () => { const nome = pick(['Bolinha', 'Pipoca', 'Thor', 'Mel', 'Paçoca', 'Nino', 'Fumaça', 'Biscoito', 'Luna', 'Chico']); TP.E.pet = { emoji: e, nome }; TP.criarPetObj(); TP.som.vitoria(); TP.verConquistas(); TP.msg(`🐾 Você adotou ${e} ${nome}!`, 'bom'); TP.salvar(); }) })),
  { ic: '🦮', t: 'Passear com os cachorros', d: 'Toque nos cães, não nos esquilos', tag: tag('veterinario', 70), fn: () => cansa() && TP.mg.alvos({ titulo: 'Passeio da matilha', emoji: '🦮', tempo: 22, meta: 16, emojis: ['🐶', '🐕', '🐩', '🦮'], ruins: ['🐿️'], chanceRuim: .25, fundo: '#0f2a14' }, trabalho('veterinario', 70, 2)) }
] });

lugar({ id: 'escola', nome: 'Escola Saber Tudo', emoji: '🏫', cor: '#fef9c3', telhado: '#a16207', altura: 82, corPlaca: '#fef08a', desc: 'Aprenda (ou ensine) de verdade.', ops: () => [
  { ic: '📚', t: TP.nivel('professor') >= 2 ? 'Dar uma aula' : 'Assistir a uma aula', d: 'Responda certo (perguntas de verdade)', tag: tag('professor', 80), fn: () => cansa() && TP.mg.quiz({ titulo: 'Aula da Saber Tudo', emoji: '📚', qtd: 5, precisa: 3, perguntas: [
    { q: 'Quanto é 7 × 8?', ops: ['56', '54', '64'] }, { q: 'Qual é o maior planeta do Sistema Solar?', ops: ['Júpiter', 'Saturno', 'Terra'] }, { q: 'Qual é a capital do Brasil?', ops: ['Brasília', 'Rio de Janeiro', 'São Paulo'] },
    { q: 'Quantos lados tem um hexágono?', ops: ['6', '5', '8'] }, { q: 'A água ferve a quantos graus Celsius (ao nível do mar)?', ops: ['100', '50', '200'] }, { q: 'Qual animal é um mamífero?', ops: ['Baleia', 'Tubarão', 'Pinguim'] },
    { q: 'Quanto é 15 + 27?', ops: ['42', '32', '41'] }, { q: 'Qual é o oceano que banha o litoral do Brasil?', ops: ['Atlântico', 'Pacífico', 'Índico'] }, { q: 'Quantos minutos tem uma hora?', ops: ['60', '100', '30'] },
    { q: 'Que gás as plantas absorvem do ar para fazer fotossíntese?', ops: ['Gás carbônico', 'Hélio', 'Oxigênio puro'] }, { q: 'Quanto é metade de 90?', ops: ['45', '40', '50'] }, { q: 'Qual destes é um número primo?', ops: ['13', '15', '21'] }
  ] }, trabalho('professor', 80, 2)) }
] });

lugar({ id: 'academia', nome: 'Academia Marombinha', emoji: '🏋️', cor: '#e2e8f0', telhado: '#0f172a', altura: 68, corPlaca: '#fbbf24', desc: 'Puxe ferro e ganhe fama de forte.', ops: () => [
  { ic: '🏋️', t: 'Levantar peso', d: 'Toque rápido para erguer a barra', tag: tag('atleta', 60), fn: () => cansa(10) && TP.mg.martelar({ titulo: 'Supino', emoji: '🏋️', icone: '🏋️', botao: 'EMPURRA!', tempo: 10 + TP.nivel('atleta'), contra: .2 + TP.nivel('atleta') * .03 }, trabalho('atleta', 60, 2)) },
  { ic: '💪', t: 'Braço de ferro com o campeão', d: 'Valendo fama', tag: '+fama', fn: () => cansa(8) && TP.mg.martelar({ titulo: 'Braço de ferro', emoji: '💪', icone: '🤜🤛', botao: 'FORÇA!', tempo: 12, contra: .26 }, (ok, _, d) => { if (!d && ok) { TP.ganhar(100, 10, '💪 Você venceu o campeão da academia!'); TP.xp('atleta'); } }) }
] });

lugar({ id: 'aeroporto', nome: 'Aeroporto Voa Voa', emoji: '✈️', cor: '#f0f9ff', telhado: '#0369a1', altura: 70, corPlaca: '#7dd3fc', desc: 'Pilote aviões ou viaje para lugares inventados.', ops: () => [
  { ic: '🛫', t: 'Pilotar um voo', d: 'Desvie dos pássaros e das tempestades', tag: tag('piloto', 200), fn: () => cansa(10) && TP.mg.desvio({ titulo: 'Voo 042', emoji: '✈️', jogador: '✈️', rotJogador: -Math.PI / 2 + Math.PI / 4 * 0, obstaculos: ['🐦', '⛈️', '🎈', '🦅'], coletar: ['⭐'], tempo: 28, desenharFundo: (c, W, H, t) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#38bdf8'); gr.addColorStop(1, '#bae6fd'); c.fillStyle = gr; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 6; i++) { const y = ((i * 170) + t * 140) % (H + 100) - 50; c.beginPath(); c.ellipse((i * 211) % W, y, 60, 22, 0, 0, 7); c.fill(); } } }, trabalho('piloto', 200, 4)) },
  { ic: '🧳', t: 'Viajar para um lugar inventado', d: 'Volta com histórias, fama e lembrancinhas', tag: '$250', tagTipo: 'custo', fn: () => TP.pagar(250, 'a passagem') && viagem() }
] });
function viagem() {
  const v = pick([
    ['🏝️', 'Ilha Coco Doido', 'Você surfou com tartarugas e ganhou um colar de conchas.', '🎀'],
    ['🏜️', 'Deserto do Sol Rachado', 'Você achou um camelo que fala espanhol. Ele te deu um chapéu.', '🤠'],
    ['🗼', 'Neon City', 'Você comeu ramen voador e virou meme num telão gigante.', '🧢'],
    ['🧊', 'Polo Sul Fofo', 'Os pinguins te elegeram líder por um dia.', 'gorro'],
    ['🌋', 'Vulcão Bocejo', 'Você assou marshmallow na lava (com luva).', '🪖'],
    ['🏰', 'Reino de Pãonhanha', 'O rei te nomeou cavaleiro honorário do pão de queijo.', '👑']
  ]);
  TP.ganhar(0, 15); TP.ganharChapeu(v[3]); TP.E.energia = clamp(TP.E.energia - 15, 0, 100); TP.E.hora = (TP.E.hora + 6) % 24;
  TP.painel.abrir({ emoji: v[0], titulo: 'Viagem: ' + v[1], sub: v[2] + ' Você voltou 6 horas depois.' });
}

lugar({ id: 'estadio', nome: 'Estádio Bola Cheia', emoji: '⚽', cor: '#dcfce7', telhado: '#15803d', altura: 76, corPlaca: '#bbf7d0', desc: 'Futebol todo dia. A torcida grita seu nome se você jogar bem.', ops: () => [
  { ic: '🥅', t: 'Bater pênaltis', d: 'Acerte a força no verde', tag: tag('atleta', 120), fn: () => cansa(8) && TP.mg.timing({ titulo: 'Disputa de pênaltis', emoji: '⚽', acertos: 5, vidas: 3, vel: 1.1, rotulo: 'Chute quando estiver no verde', desenhar: (c, W, H, p, ok) => { c.fillStyle = '#16a34a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#fff'; c.lineWidth = 4; c.strokeRect(W * .2, H * .12, W * .6, H * .3); c.font = '44px system-ui,"Segoe UI Emoji"'; c.textAlign = 'center'; c.fillText('🧤', W / 2 + Math.sin(performance.now() / 200) * W * .2, H * .32); c.fillText(ok === true ? '🎉' : '⚽', W / 2, ok === true ? H * .25 : H * .6); } }, trabalho('atleta', 120, 5)) },
  { ic: '🧤', t: 'Ser goleiro', d: 'Defenda as bolas (cuidado com os sapatos)', tag: tag('atleta', 100), fn: () => cansa(8) && TP.mg.alvos({ titulo: 'Gol a gol', emoji: '🧤', tempo: 22, meta: 15, emojis: ['⚽'], ruins: ['👟'], chanceRuim: .2, movem: true, raio: 26, fundo: '#14532d' }, trabalho('atleta', 100, 4)) }
] });

lugar({ id: 'kart', nome: 'Kartódromo Curva Fechada', emoji: '🏎️', cor: '#fef08a', telhado: '#111827', altura: 58, corPlaca: '#fde047', desc: 'Corridas pela cidade inteira.', ops: () => [
  { ic: '🏁', t: 'Corrida pela cidade', d: 'Ganha um kart e passa por 6 pontos antes do tempo', tag: tag('corredor', 220), fn: () => { const c = TP.carroEstacionado('kart', J); if (c) { c.dono = 'jogador'; TP.entrarCarro(c); } TP.missaoCorrida({ titulo: 'Corrida de kart', limite: 110 - TP.nivel('corredor') * 6, premio: () => { TP.xp('corredor'); TP.ganhar(pago(220, 'corredor'), 6, '🏁 Você venceu a corrida!'); if (TP.live) TP.live.evento('fama'); } }); } }
] });

lugar({ id: 'museu', nome: 'Museu da Cidade', emoji: '🖼️', cor: '#fafaf9', telhado: '#57534e', altura: 100, corPlaca: '#e7e5e4', desc: 'Obras inventadas e caríssimas, como a “Mona Lambida”.', ops: () => [
  { ic: '🧑‍🏫', t: 'Ser guia do museu', d: 'Explique as obras para os turistas', tag: tag('professor', 70), fn: () => cansa(5) && TP.mg.quiz({ titulo: 'Visita guiada', emoji: '🖼️', qtd: 4, precisa: 3, perguntas: [
    { emoji: '🖼️', q: 'Um turista pergunta: pode tocar no quadro?', ops: ['Não, só olhar de perto', 'Pode lamber', 'Pode levar para casa'] },
    { emoji: '🗿', q: 'Uma criança quer subir na estátua', ops: ['Explico com calma que é proibido', 'Ajudo ela a subir', 'Subo junto'] },
    { emoji: '📸', q: 'Pode tirar foto com flash?', ops: ['Sem flash, para não estragar as cores', 'Com o flash mais forte', 'Só selfie com o segurança'] },
    { emoji: '🧭', q: 'Onde fica a saída?', ops: ['Mostro o caminho pelas placas', 'Não sei, moro aqui', 'Não tem saída'] }
  ] }, trabalho('professor', 70, 2)) },
  { ic: '🦹', t: 'Roubar a “Mona Lambida”', d: 'Passe pelos lasers e pelo alarme', tag: 'Crime ★★★★', tagTipo: 'perigo', fn: () => cansa(10) && TP.mg.sequencia({ titulo: 'Lasers do museu', emoji: '🔴', simbolos: ['↖️', '⬆️', '↗️', '⬅️', '⏺️', '➡️', '↙️', '⬇️', '↘️'], rodadas: 5, vel: 520, cor: '#ef4444', textoVitoria: 'Você saiu com o quadro debaixo do braço!' }, (ok, _, d) => { if (d) return; TP.xp('crime', 2); if (ok) { TP.ganhar(ri(4000, 9000), 15, '🖼️ A “Mona Lambida” é sua (por enquanto)'); TP.procurar(4, 'roubo de obra de arte'); TP.ganharChapeu('🎩'); } else TP.procurar(2, 'tentou roubar o museu'); }) }
] });

lugar({ id: 'mansao', nome: 'Mansão Assombrada', emoji: '👻', cor: '#a8a29e', telhado: '#1c1917', altura: 105, corPlaca: '#d6d3d1', desc: 'Dizem que tem fantasma. Tem mesmo.', ops: () => [
  { ic: '👻', t: 'Caçar fantasmas', d: 'Toque nos fantasmas, deixe o gato em paz', tag: tag('cacador', 140), fn: () => cansa(8) && TP.mg.alvos({ titulo: 'Caça-fantasmas', emoji: '👻', tempo: 25, meta: 16, emojis: ['👻', '💀', '🎃'], ruins: ['🐈‍⬛'], chanceRuim: .22, movem: true, fundo: '#0a0612', desenharFundo: (c, W, H, t) => { c.fillStyle = 'rgba(120,60,180,.12)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc((i * 230 + t * 20) % W, H * .3 + Math.sin(t + i) * 60, 90, 0, 7); c.fill(); } } }, trabalho('cacador', 140, 3)) },
  { ic: '🕯️', t: 'Passar a noite na mansão', d: 'Coragem vale fama (e talvez um susto)', tag: '+fama', fn: () => { if (!cansa(15)) return; const r = R(); TP.E.hora = 7; TP.E.dia++; if (r < .4) { TP.ganhar(0, 20); TP.painel.abrir({ emoji: '🕯️', titulo: 'Você sobreviveu à noite!', sub: 'Um fantasma até te serviu chá. Ganhou fama de corajoso.' }); } else if (r < .7) { TP.tomarPocao('fantasma', 90); TP.painel.abrir({ emoji: '👻', titulo: 'Um fantasma entrou em você!', sub: 'Por 90 segundos você atravessa paredes.' }); } else { TP.ganhar(ri(300, 900), 5); TP.painel.abrir({ emoji: '💰', titulo: 'Achou um baú no sótão', sub: 'Moedas antigas! Os fantasmas não ligam.' }); } } }
] });

lugar({ id: 'cinema', nome: 'Estúdio Holly Vila', emoji: '🎬', cor: '#fef2f2', telhado: '#7f1d1d', altura: 96, corPlaca: '#fecaca', desc: 'Faça filmes de ação, romance e terror (de mentira).', ops: () => [
  { ic: '🎭', t: 'Gravar uma cena', d: 'Escolha a fala certa para cada cena', tag: tag('ator', 130), fn: () => cansa() && TP.mg.quiz({ titulo: 'Luz, câmera, ação!', emoji: '🎬', qtd: 4, precisa: 3, perguntas: [
    { emoji: '🦖', q: 'Cena de terror: um dinossauro aparece. Você diz:', ops: ['“Corram! Ele está atrás da porta!”', '“Que fofo, vem cá”', '“Alguém quer pizza?”'] },
    { emoji: '💔', q: 'Cena triste: o herói perdeu o cachorro. Você diz:', ops: ['“A gente vai achar ele, prometo”', '“Compra outro”', '“HAHAHA”'] },
    { emoji: '🚀', q: 'Cena de ficção: a nave vai explodir. Você diz:', ops: ['“Todos para as cápsulas de fuga!”', '“Vou tirar um cochilo”', '“Que nave?”'] },
    { emoji: '😂', q: 'Cena de comédia: você escorregou na casca de banana. Você diz:', ops: ['“Quem deixou isso aqui?!”', '“Fim do filme”', '“Isso é muito triste”'] },
    { emoji: '🕵️', q: 'Cena de mistério: achou uma pista. Você diz:', ops: ['“Essa pegada… é do mordomo!”', '“Vou jogar fora”', '“Pistas são chatas”'] }
  ] }, trabalho('ator', 130, 5)) },
  { ic: '💥', t: 'Ser dublê', d: 'Corra entre as explosões', tag: tag('ator', 160), fn: () => cansa(10) && TP.mg.desvio({ titulo: 'Cena de ação', emoji: '💥', jogador: '🏃', obstaculos: ['💥', '🔥', '🚗', '🪨'], coletar: ['🎬'], tempo: 22, fundo: '#2a0b0b', desenharFundo: (c, W, H, t) => { c.fillStyle = '#3f1d0d'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(255,150,50,.15)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc((i * 170) % W, (t * 160 + i * 140) % H, 50, 0, 7); c.fill(); } } }, trabalho('ator', 160, 5)) }
] });

lugar({ id: 'tv', nome: 'TV Cidade', emoji: '📡', cor: '#ecfeff', telhado: '#155e75', altura: 135, corPlaca: '#a5f3fc', desc: 'Notícias da cidade, ao vivo.', ops: () => [
  { ic: '📰', t: 'Apresentar o jornal', d: 'Leia as notícias sem errar', tag: tag('jornalista', 110), fn: () => cansa() && TP.mg.quiz({ titulo: 'Jornal da Noite', emoji: '📰', qtd: 4, precisa: 3, perguntas: [
    { emoji: '🛋️', q: 'Notícia: um sofá foi visto correndo pela rua. Como você anuncia?', ops: ['“Fique em casa e chame a Fundação C.O.F.R.E.”', '“Pule em cima dele”', '“Sofás não existem”'] },
    { emoji: '🍕', q: 'Choveu pizza ontem. Como você anuncia?', ops: ['“Lei do prefeito causa chuva de pizza”', '“Nada aconteceu”', '“O céu está doente”'] },
    { emoji: '😭', q: 'Um streamer chorou ao vivo após ser hackeado. Você diz:', ops: ['“Proteja sua senha e use verificação em duas etapas”', '“Bem feito”', '“Vamos rir dele”'] },
    { emoji: '🚦', q: 'Os semáforos pararam a cidade. Você diz:', ops: ['“O trânsito já foi normalizado”', '“Fiquem no carro para sempre”', '“Semáforo é moda”'] }
  ] }, trabalho('jornalista', 110, 4)) },
  { ic: '🌦️', t: 'Apresentar a previsão do tempo', d: 'Você escolhe o tempo… e ele obedece', tag: tag('jornalista', 60), fn: () => TP.painel.abrir({ emoji: '🌦️', titulo: 'Previsão do tempo', sub: 'O que vai acontecer agora?', ops: [
    { ic: '☀️', t: 'Sol', fn: () => { TP.clima.alvo = 0; TP.xp('jornalista'); TP.ganhar(pago(60, 'jornalista'), 2, '☀️ Você anunciou sol, e o sol apareceu'); } },
    { ic: '🌧️', t: 'Chuva', fn: () => { TP.clima.alvo = 1; TP.xp('jornalista'); TP.ganhar(pago(60, 'jornalista'), 2, '🌧️ Você anunciou chuva, e choveu'); } }
  ] }) }
] });

lugar({ id: 'mercado', nome: 'Mercadão Tem de Tudo', emoji: '🛒', cor: '#fff7ed', telhado: '#ea580c', altura: 62, corPlaca: '#fdba74', desc: 'Comida, energético e uma melancia gigante.', ops: () => [
  { ic: '🍌', t: 'Comprar banana', d: '+15 energia', tag: '$4', tagTipo: 'custo', fn: comprar(4, 'a banana', () => { TP.E.energia = clamp(TP.E.energia + 15, 0, 100); TP.hud(); TP.msg('🍌 +15 ⚡'); }) },
  { ic: '🥤', t: 'Energético Foguete', d: '+50 energia e corre rápido por 30s', tag: '$30', tagTipo: 'custo', fn: comprar(30, 'o energético', () => { TP.E.energia = clamp(TP.E.energia + 50, 0, 100); TP.tomarPocao('turbo', 30); }) },
  { ic: '🍉', t: 'Melancia gigante', d: 'Não serve para nada. Mas é gigante.', tag: '$90', tagTipo: 'custo', fn: comprar(90, 'a melancia', () => TP.ganhar(0, 3, '🍉 Todo mundo olhou para sua melancia gigante')) },
  { ic: '🧾', t: 'Trabalhar no caixa', d: 'Troco certo, cliente feliz', tag: tag('banco', 70), fn: () => cansa() && TP.mg.troco({ titulo: 'Caixa do Mercadão', emoji: '🛒', clientes: 5 }, trabalho('banco', 70, 1)) }
] });

lugar({ id: 'parque', nome: 'Parque Giragira', emoji: '🎡', cor: '#fdf4ff', telhado: '#a21caf', altura: 74, corPlaca: '#f5d0fe', desc: 'Montanha-russa, algodão-doce e roda-gigante.', ops: () => [
  { ic: '🎢', t: 'Andar na montanha-russa', d: 'Pegue as estrelas, desvie dos pássaros', tag: '$20', tagTipo: 'custo', fn: () => TP.pagar(20, 'o ingresso') && TP.mg.desvio({ titulo: 'Montanha-russa', emoji: '🎢', jogador: '🎢', obstaculos: ['🐦', '🎈'], coletar: ['⭐', '🍬'], tempo: 18, desenharFundo: (c, W, H, t) => { c.fillStyle = '#fbcfe8'; c.fillRect(0, 0, W, H); c.strokeStyle = '#a21caf'; c.lineWidth = 6; c.beginPath(); for (let x = 0; x <= W; x += 10) c.lineTo(x, H * .5 + Math.sin(x / 50 + t * 3) * 60); c.stroke(); } }, (ok, pts, d) => { if (!d) TP.ganhar(pts * 5, 3, '🎢 Que frio na barriga!'); }) },
  { ic: '🍭', t: 'Vender algodão-doce', d: 'Monte o pedido de cores', tag: tag('chef', 60), fn: () => cansa() && TP.mg.montar({ titulo: 'Barraca de doces', emoji: '🍭', pedidos: 5, tempo: 50, min: 2, max: 4, base: 'palito', ingredientes: [{ id: 'palito', emoji: '🥢', nome: 'Palito', base: true }, { id: 'rosa', emoji: '🩷', nome: 'Rosa' }, { id: 'azul', emoji: '💙', nome: 'Azul' }, { id: 'amarelo', emoji: '💛', nome: 'Amarelo' }, { id: 'granulado', emoji: '✨', nome: 'Granulado' }] }, trabalho('chef', 60, 1)) },
  { ic: '🎡', t: 'Roda-gigante', d: 'Veja a cidade inteira lá de cima', tag: '$10', tagTipo: 'custo', fn: comprar(10, 'o ingresso', () => TP.abrirMapa()) }
] });

lugar({ id: 'horta', nome: 'Horta Comunitária', emoji: '🥕', cor: '#ecfccb', telhado: '#65a30d', altura: 50, corPlaca: '#d9f99d', desc: 'Plante, colha e venda.', ops: () => [
  { ic: '🧺', t: 'Colher legumes', d: 'Pegue os legumes, deixe as lagartas', tag: tag('fazendeiro', 70), fn: () => cansa() && TP.mg.alvos({ titulo: 'Colheita', emoji: '🧺', tempo: 22, meta: 18, emojis: ['🥕', '🥬', '🍅', '🌽', '🥔', '🍆'], ruins: ['🐛', '🐌'], chanceRuim: .22, fundo: '#2a1a0a', desenharFundo: (c, W, H) => { c.fillStyle = '#5b3a1e'; c.fillRect(0, 0, W, H); c.fillStyle = '#4a2f17'; for (let y = 30; y < H; y += 60) c.fillRect(0, y, W, 22); } }, trabalho('fazendeiro', 70, 1)) }
] });

lugar({ id: 'hotel', nome: 'Hotel Cinco Estrelas', emoji: '🏨', cor: '#fefce8', telhado: '#854d0e', altura: 150, corPlaca: '#fde68a', desc: 'Luxo, travesseiros fofos e um porteiro que sabe tudo.', ops: () => [
  { ic: '🛏️', t: 'Dormir na suíte presidencial', d: 'Energia cheia e acorda famoso', tag: '$150', tagTipo: 'custo', fn: comprar(150, 'a suíte', () => { TP.E.energia = 100; TP.E.hora = 8; TP.E.dia++; TP.ganhar(0, 5, '🛏️ Que noite! Os fãs te viram no hotel de luxo.'); }) },
  { ic: '🛎️', t: 'Trabalhar de recepcionista', d: 'Atenda os hóspedes com educação', tag: tag('banco', 80), fn: () => cansa() && TP.mg.quiz({ titulo: 'Recepção', emoji: '🛎️', qtd: 4, precisa: 3, perguntas: [
    { q: 'Um hóspede diz que o quarto tem um pato', ops: ['Peço desculpas e troco o quarto', 'Cobro mais pelo pato', 'Digo que é decoração'] },
    { q: 'Alguém pede um travesseiro extra', ops: ['Mando levar na hora', 'Digo que acabou travesseiro no mundo', 'Ofereço uma pedra'] },
    { q: 'Um famoso quer entrar escondido', ops: ['Uso a entrada dos fundos com segurança', 'Grito o nome dele', 'Chamo a imprensa'] },
    { q: 'O elevador quebrou', ops: ['Chamo a manutenção e mostro a escada', 'Mando todos pularem', 'Finjo que não vi'] }
  ] }, trabalho('banco', 80, 1)) }
] });

lugar({ id: 'loja', nome: 'Loja Estilo Total', emoji: '👗', cor: '#fdf2f8', telhado: '#db2777', altura: 66, corPlaca: '#fbcfe8', desc: 'Coisas para a cabeça e um provador mágico.', ops: () => [
  ...[['bone', 40], ['gorro', 40], ['cartola', 120], ['🧢', 60], ['🤠', 90], ['🎀', 50], ['🎩', 300], ['🍕', 80], ['🦆', 150], ['👽', 500]].map(([k, p]) => { const tem = (TP.E.visual.chapeus || []).includes(k); return { ic: k.length < 3 ? k : '🧢', t: TP.CHAPEUS[k], d: tem ? 'Você já tem' : 'Para usar na cabeça', tag: tem ? 'Seu' : dinheiroTxt(p), tagTipo: tem ? '' : 'custo', fn: () => { if (tem) { TP.E.visual.chapeu = k; TP.salvar(); return; } if (TP.pagar(p, 'o item')) { TP.ganharChapeu(k); TP.E.visual.chapeu = k; TP.salvar(); } } }; }),
  { ic: '🪞', t: 'Provador (mudar o visual)', fn: TP.abrirVisual }
] });

lugar({ id: 'area52', nome: 'Área 52½', emoji: '👽', cor: '#d1fae5', telhado: '#064e3b', altura: 78, corPlaca: '#6ee7b7', desc: 'Base “secreta” com placa na porta. Os aliens são simpáticos.', ops: () => [
  { ic: '🛸', t: 'Levar um alien de volta para casa', d: 'Pilote o disco pelo espaço', tag: tag('alien', 260), fn: () => cansa(10) && TP.mg.desvio({ titulo: 'Carona intergaláctica', emoji: '👽', jogador: '🛸', obstaculos: ['☄️', '🪐', '🌑', '🛰️'], coletar: ['💎', '⭐'], tempo: 26, rastro: '#7df9ff' }, trabalho('alien', 260, 6, ok => { if (ok) TP.ganharChapeu('👽'); })) },
  { ic: '🔬', t: 'Estudar os destroços', d: 'Repita os sinais do rádio alienígena', tag: tag('alien', 120), fn: () => cansa() && TP.mg.sequencia({ titulo: 'Sinais do espaço', emoji: '📡', simbolos: ['👾', '🛸', '🌌', '🪐', '☄️', '🌠'], rodadas: 4, cor: '#6ee7b7' }, trabalho('alien', 120, 3)) },
  { ic: '🤝', t: 'Trocar presentes com os aliens', d: 'Você dá $100 e recebe… algo', tag: '$100', tagTipo: 'custo', fn: comprar(100, 'o presente', () => { const r = R(); if (r < .3) { TP.tomarPocao(pick(['gigante', 'turbo', 'fantasma']), 90); TP.msg('👽 Ganhou uma gosma que muda o corpo!', 'destino'); } else if (r < .6) TP.ganhar(ri(150, 600), 3, '👽 Ganhou uma pedra lunar valiosa'); else TP.ganhar(0, 8, '👽 Os aliens fizeram um desenho seu. Ficou famoso na galáxia.'); }) }
] });

lugar({ id: 'vaija', nome: 'Garagem VaiJá', emoji: '🚕', cor: '#fef9c3', telhado: '#111827', altura: 56, corPlaca: '#facc15', desc: 'Seja motorista de aplicativo (inventado). Precisa de carro.', ops: () => [
  { ic: '🚕', t: 'Fazer uma corrida', d: J.carro ? 'Busque o passageiro e leve ao destino' : 'Entre num carro primeiro (o seu ou um daqui)', tag: tag('motorista', 120), fn: () => { if (!J.carro) { const c = TP.carroEstacionado('sedan', J); if (c) { c.dono = 'jogador'; c.cor = '#facc15'; TP.entrarCarro(c); } } corridaApp(); } }
] });
function corridaApp() {
  const pass = TP.predioAleatorio(b => dist(b.porta.x, b.porta.y, J.x, J.y) > 400 && dist(b.porta.x, b.porta.y, J.x, J.y) < 1600);
  const nome = pick(['Dona Cida', 'Seu Jorge', 'Malu', 'Téo', 'Lia', 'Kauã']);
  TP.missaoEntrega({ titulo: 'VaiJá: buscar ' + nome, icone: '🚕', destino: pass, nomeAlvo: nome, objetivo: 'Busque ' + nome, vel: 260, premio: () => {
    TP.msg('🚕 ' + nome + ' entrou no carro!');
    const lug = pick(Object.values(W.lugares).filter(b => dist(b.porta.x, b.porta.y, J.x, J.y) > 500));
    setTimeout(() => TP.missaoEntrega({ titulo: 'VaiJá: levar ' + nome, icone: '🚕', destino: lug, nomeAlvo: lug.lugar.nome, objetivo: 'Leve até ' + lug.lugar.nome, vel: 260, premio: () => { TP.xp('motorista'); const estrelas = ri(4, 5); TP.ganhar(pago(120, 'motorista'), 2, `🚕 Corrida feita! ${nome} deu ${'⭐'.repeat(estrelas)}`); } }), 300);
  } });
}

/* casa (não entra na lista sorteada: tem bloco próprio) */
TP.LUGAR_CASA = { id: 'casa', nome: 'Sua casa', emoji: '🏠', desc: 'Lar, doce lar.', ops: () => [
  { ic: '😴', t: 'Dormir até de manhã', d: 'Energia cheia e salva o jogo', fn: () => { const E = TP.E; E.energia = 100; if (E.hora > 6) E.dia++; E.hora = 7; if (E.poupanca && E.diaPoupanca !== E.dia) { const j = Math.round(E.poupanca * .05); E.poupanca += j; E.diaPoupanca = E.dia; TP.msg('🐷 A poupança rendeu ' + dinheiroTxt(j)); } TP.salvar(true); TP.som.ok(); TP.painel.abrir({ emoji: '🌅', titulo: 'Bom dia!', sub: `Dia ${E.dia}. Energia cheia. Jogo salvo.` }); } },
  { ic: '👕', t: 'Guarda-roupa', fn: TP.abrirVisual },
  { ic: '🚗', t: 'Garagem', fn: TP.abrirGaragem },
  { ic: '🎮', t: 'Jogar videogame', d: 'Cidade Sem Lei V, claro', fn: () => TP.mg.desvio({ titulo: 'Cidade Sem Lei V (no sofá)', emoji: '🎮', jogador: '🚗', obstaculos: ['🚓', '🚧', '🛢️'], coletar: ['💰'], tempo: 20, desenharFundo: (c, W, H, t) => { c.fillStyle = '#222'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffe066'; for (let y = (t * 300) % 50 - 50; y < H; y += 50) c.fillRect(W / 2 - 3, y, 6, 25); } }, (ok, pts, d) => { if (!d) TP.ganhar(0, 1, '🎮 Que partida!'); }) }
] };

/* ---------------- abrir um lugar ---------------- */
TP.abrirLugar = function (id) {
  const def = id === 'casa' ? TP.LUGAR_CASA : TP.LUGARES.find(l => l.id === id); if (!def) return;
  const car = { cofre: 'cofre', hacker: 'hacker', stardev: 'dev', livezao: 'streamer', banco: 'banco', delegacia: 'policia', lanchonete: 'chef', pizzaria: 'entregador', hospital: 'medico', bombeiros: 'bombeiro', lab: 'cientista', orbita: 'astronauta', prefeitura: 'politico', palco: 'musico', abrigo: 'veterinario', escola: 'professor', academia: 'atleta', aeroporto: 'piloto', estadio: 'atleta', kart: 'corredor', mansao: 'cacador', cinema: 'ator', tv: 'jornalista', horta: 'fazendeiro', area52: 'alien', vaija: 'motorista' }[id];
  TP.som.porta();
  const ops = def.ops();
  if (TP.NEGOCIOS && TP.NEGOCIOS[id]) { const E = TP.E; E.negocios = E.negocios || {}; const preco = TP.NEGOCIOS[id]; if (E.negocios[id]) ops.push({ ic: '🏢', t: 'Você é dono daqui', d: 'Rende ' + dinheiroTxt(Math.round(preco * .03)) + ' por dia' }); else ops.push({ ic: '🏢', t: 'Comprar este lugar', d: 'Vira seu negócio e rende ' + dinheiroTxt(Math.round(preco * .03)) + ' por dia', tag: dinheiroTxt(preco), tagTipo: 'custo', fn: () => { if (!TP.pagar(preco, 'o negócio')) return; E.negocios[id] = E.dia; TP.som.vitoria(); TP.conta1('negocios'); TP.ganhar(0, 20, '🏢 Agora o lugar é seu!'); } }); }
  TP.painel.abrir({ emoji: def.emoji, titulo: def.nome, sub: esc(def.desc), antes: car ? cargoHtml(car) : '', ops });
  if (TP.live) TP.live.evento('normal');
};
TP.abrirPesca = function () {
  if (!cansa(4)) return;
  TP.mg.pesca({}, (ok, v, d) => { if (d || !ok) return; TP.xp('pescador'); const p = TP.PEIXES.find(x => x[2] === v) || []; if (p[1] === 'Peixe dourado') { TP.conta1('dourado'); TP.confete(); } TP.ganhar(Math.round(v * (1 + TP.nivel('pescador') * .3)), v > 100 ? 5 : 1, `🎣 Vendeu ${p[0] || '🐟'} ${p[1] || 'o peixe'}`); });
};
})();
