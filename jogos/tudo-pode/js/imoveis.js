/* =========================================================================
   TUDO PODE · imóveis: comprar casas e negócios, aluguel, festas e assaltar casas
   ========================================================================= */
'use strict';
(function () {
const { clamp, esc, fmt, dinheiroTxt, dist } = TP.util;
const { ri, pick, R, embaralhar } = TP.sorte;
const W = TP.W, J = TP.jogador;
const chave = b => b.tx + ',' + b.ty;
const imoveis = () => (TP.E.imoveis = TP.E.imoveis || {});
TP.minhaCasa = b => !!imoveis()[chave(b)];
TP.precoCasa = b => Math.round(((b.tipo === 'apto' ? 22000 : 8000) + (b.sem % 1000) * (b.tipo === 'apto' ? 18 : 9)) / 100) * 100;
const MORADORES = ['Dona Cida', 'Seu Jorge', 'família Silva', 'Tio Rubens', 'Malu', 'Vó Nena', 'Téo', 'Kauã', 'família Souza', 'Sabrina'];
TP.morador = b => MORADORES[b.sem % MORADORES.length];
const pertoDe = b => { let m = null, dm = Infinity; for (const p of TP.W.predios) if (p.lugar && p.lugar.id !== 'casa') { const d = Math.hypot(p.x - b.x, p.y - b.y); if (d < dm) { dm = d; m = p; } } return m ? m.lugar.nome : 'praça'; };
TP.textoResidencia = b => TP.minhaCasa(b) ? 'Entrar na sua casa' : (b.tipo === 'apto' ? 'Prédio de ' : 'Casa de ') + TP.morador(b);

/* ---------------- renda por dia (aluguéis e negócios) ---------------- */
TP.NEGOCIOS = { lanchonete: 22000, pizzaria: 20000, mercado: 30000, loja: 26000, hotel: 90000, parque: 70000, cinema: 80000, academia: 25000, kart: 45000, palco: 40000, horta: 12000, concessionaria: 120000, livezao: 150000, stardev: 400000, banco: 900000 };
const rendaDia = () => {
  const E = TP.E; let r = 0;
  for (const [k, v] of Object.entries(imoveis())) if (v.aluga) r += Math.round(v.preco * .02 + (v.moveis || 0) * 40);
  for (const id of Object.keys(E.negocios || {})) r += Math.round(TP.NEGOCIOS[id] * .03);
  return r;
};
TP.verRenda = function () {
  const E = TP.E; if (E.diaRenda == null) E.diaRenda = E.dia;
  if (E.dia > E.diaRenda) { const dias = Math.min(5, E.dia - E.diaRenda); E.diaRenda = E.dia; const r = rendaDia() * dias; if (r > 0) TP.ganhar(r, 0, `🏠 Aluguéis e negócios renderam ${dinheiroTxt(r)}`); }
};

/* ---------------- porta de uma casa da cidade ---------------- */
TP.abrirResidencia = function (b) {
  const E = TP.E, k = chave(b), meu = imoveis()[k];
  if (meu) return casaPropria(b, meu);
  const preco = TP.precoCasa(b), noite = TP.noite() > .5, roubada = (E.assaltadas || {})[k] === E.dia;
  TP.painel.abrir({ emoji: '🚪', titulo: TP.textoResidencia(b), sub: b.tipo === 'apto' ? 'Um prédio de apartamentos' : 'Uma casa da vizinhança', ops: [
    { ic: '🔔', t: 'Tocar a campainha', d: 'Quem será que atende?', fn: () => campainha(b) },
    { ic: '🏷️', t: 'Comprar este imóvel', d: 'Vira seu: dá para morar, decorar e alugar', tag: dinheiroTxt(preco), tagTipo: 'custo', fn: () => { if (!TP.pagar(preco, 'o imóvel')) return; imoveis()[k] = { preco, moveis: 0, aluga: false, nome: (b.tipo === 'apto' ? 'Apartamento' : 'Casa') + ' perto de ' + pertoDe(b) }; TP.conta1('imoveis'); TP.som.vitoria(); TP.confete(b.porta.x, b.porta.y); TP.msg('🏠 Comprou! Agora este imóvel é seu.', 'bom'); TP.verConquistas(); TP.salvar(); } },
    { ic: '🦹', t: 'Assaltar a casa', d: roubada ? 'Você já assaltou aqui hoje' : noite ? 'De noite os moradores estão dormindo' : 'De dia tem mais chance de alguém ver', bloq: roubada, porque: 'Já foi roubada hoje', tag: 'Crime', tagTipo: 'perigo', fn: () => assaltar(b) }
  ] });
};
function campainha(b) {
  const quem = TP.morador(b), r = R();
  if (TP.noite() > .6 && r < .5) return TP.painel.abrir({ emoji: '😴', titulo: 'Ninguém atendeu', sub: 'Já é tarde. Dá para ouvir alguém roncando lá dentro.' });
  const opcoes = [
    () => { TP.ganhar(0, 2); TP.E.energia = clamp(TP.E.energia + 20, 0, 100); TP.hud(); TP.painel.abrir({ emoji: '🍰', titulo: quem + ' te ofereceu bolo', sub: 'Estava quentinho. +20 de energia.' }); },
    () => TP.painel.abrir({ emoji: '📦', titulo: quem + ' pediu um favor', sub: 'Levar um pacote para um vizinho do outro lado da cidade.', ops: [{ ic: '👍', t: 'Levar o pacote', fn: () => TP.missaoEntrega({ titulo: 'Favor para ' + quem, icone: '📦', nomeAlvo: 'Vizinho', vel: 140, premio: () => TP.ganhar(120, 4, '📦 Pacote entregue! ' + quem + ' agradece.') }) }, { ic: '🙅', t: 'Agora não' }] }),
    () => TP.painel.abrir({ emoji: '😠', titulo: quem + ' bateu a porta na sua cara', sub: '“Não quero comprar nada!”' }),
    () => { TP.ganhar(60, 1); TP.painel.abrir({ emoji: '🐕', titulo: quem + ' precisa de alguém para passear com o cachorro', sub: 'Você deu uma volta no quarteirão e ganhou $60.' }); },
    () => TP.painel.abrir({ emoji: '🎮', titulo: 'O filho de ' + quem + ' te desafiou no videogame', ops: [{ ic: '🕹️', t: 'Aceitar o desafio', fn: () => TP.mg.desvio({ titulo: 'Desafio no videogame', emoji: '🎮', jogador: '🚗', obstaculos: ['🚧', '🛢️', '🚓'], coletar: ['💰'], tempo: 16 }, (ok, p, d) => { if (!d) TP.ganhar(ok ? 50 : 0, ok ? 3 : 0, ok ? '🎮 Você venceu a criança (com dificuldade)' : '🎮 A criança venceu e riu de você'); }) }, { ic: '🙅', t: 'Recusar' }] }),
    () => { if (R() < .5 && TP.E.procurado) { TP.procurar(1, quem + ' te reconheceu do jornal'); TP.painel.abrir({ emoji: '📞', titulo: quem + ' chamou a polícia!', sub: 'Te reconheceram da TV.' }); } else TP.painel.abrir({ emoji: '👋', titulo: quem + ' só acenou', sub: '“Oi, vizinho!” e fechou a porta.' }); }
  ];
  pick(opcoes)();
}

/* ---------------- casa própria ---------------- */
function casaPropria(b, m) {
  const E = TP.E;
  TP.painel.abrir({ emoji: '🏠', titulo: m.nome || 'Sua casa', sub: `Vale ${dinheiroTxt(m.preco + (m.moveis || 0) * 900)} · móveis: ${m.moveis || 0}/10 · ${m.aluga ? 'alugada, rende ' + dinheiroTxt(Math.round(m.preco * .02 + (m.moveis || 0) * 40)) + ' por dia' : 'você mora aqui'}`, ops: [
    { ic: '😴', t: 'Dormir até de manhã', d: 'Energia cheia e salva o jogo', bloq: m.aluga, porque: 'A casa está alugada para outra pessoa', fn: () => { E.energia = 100; if (E.hora > 6) E.dia++; E.hora = 7; TP.salvar(true); TP.painel.abrir({ emoji: '🌅', titulo: 'Bom dia!', sub: `Dia ${E.dia}. Energia cheia. Jogo salvo.` }); } },
    { ic: '🛋️', t: 'Decorar (comprar móveis)', d: 'Cada móvel deixa a casa mais valiosa e o aluguel maior', tag: m.moveis >= 10 ? 'Completa' : '$900', tagTipo: 'custo', bloq: m.moveis >= 10, fn: () => { if (!TP.pagar(900, 'os móveis')) return; m.moveis = (m.moveis || 0) + 1; TP.ganhar(0, 1, '🛋️ Móvel novo: ' + pick(['sofá', 'TV gigante', 'cama de casal', 'geladeira', 'quadro bonito', 'videogame', 'mesa de jantar', 'tapete', 'luminária', 'aquário'])); casaPropria(b, m); } },
    { ic: '🎉', t: 'Dar uma festa', d: 'Gasta, mas a cidade inteira fala de você', tag: '$300', tagTipo: 'custo', bloq: m.aluga, porque: 'A casa está alugada', fn: () => { if (!TP.pagar(300, 'a festa')) return; TP.confete(b.porta.x, b.porta.y); TP.som.vitoria(); const conv = 5 + (m.moveis || 0) * 2; for (let i = 0; i < 5; i++) { const n = TP.W.npcs[ri(0, TP.W.npcs.length - 1)]; n.x = b.porta.x + ri(-60, 60); n.y = b.porta.y + ri(0, 40); n.tx = Math.floor(n.x / TP.T); n.ty = Math.floor(n.y / TP.T); } TP.ganhar(0, conv, `🎉 Festa com ${conv * 3} convidados!`); if (TP.live) TP.live.evento('fama'); } },
    { ic: m.aluga ? '🔑' : '🏷️', t: m.aluga ? 'Parar de alugar' : 'Alugar para alguém', d: m.aluga ? 'Volta a ser sua para morar' : 'Rende dinheiro todo dia, mas você não mora aqui', fn: () => { m.aluga = !m.aluga; TP.msg(m.aluga ? '🏷️ Alugada! O dinheiro cai todo dia de manhã.' : '🔑 A casa voltou para você.', 'bom'); TP.salvar(); casaPropria(b, m); } },
    { ic: '👕', t: 'Guarda-roupa', fn: TP.abrirVisual },
    { ic: '🚗', t: 'Garagem', fn: TP.abrirGaragem },
    { ic: '💸', t: 'Vender', d: 'Recebe 80% do valor', tag: dinheiroTxt(Math.round((m.preco + (m.moveis || 0) * 900) * .8)), fn: () => { const v = Math.round((m.preco + (m.moveis || 0) * 900) * .8); delete imoveis()[chave(b)]; TP.ganhar(v, 0, '💸 Imóvel vendido'); } }
  ] });
}

/* ---------------- assalto a casa ---------------- */
function assaltar(b) {
  const E = TP.E; if (E.energia < 10) { TP.som.erro(); return TP.msg('🥱 Cansado demais para isso', 'ruim'); }
  E.energia -= 10; TP.hud();
  const noite = TP.noite() > .5, nv = TP.nivel('crime');
  // 1. arrombar a fechadura
  TP.mg.timing({ titulo: 'Arrombar a fechadura', emoji: '🔐', acertos: 3 + (b.tipo === 'apto' ? 1 : 0), vidas: 2 + (nv >= 2 ? 1 : 0), zona: .2 + nv * .015, vel: 1, corZona: '#fbbf24', rotulo: 'Toque quando o pino estiver na faixa dourada', textoVitoria: 'Clique! A porta abriu.', textoDerrota: 'A gazua quebrou e fez barulho.',
    desenhar: (c, W2, H2, p, ok) => { c.fillStyle = '#1c1917'; c.fillRect(0, 0, W2, H2); const cx = W2 / 2, cy = H2 * .36, r = Math.min(W2, H2) * .2; c.fillStyle = '#a8a29e'; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill(); c.fillStyle = '#57534e'; c.beginPath(); c.arc(cx, cy, r * .7, 0, 7); c.fill(); c.fillStyle = '#1c1917'; c.beginPath(); c.arc(cx, cy - r * .15, r * .18, 0, 7); c.fill(); c.fillRect(cx - r * .08, cy - r * .1, r * .16, r * .45); for (let i = 0; i < 4; i++) { c.fillStyle = i < Math.round(p * 4) ? '#fbbf24' : '#78716c'; c.fillRect(cx - r * .9 + i * r * .5, cy + r * 1.25, r * .3, r * .3); } if (ok === false) { c.fillStyle = 'rgba(239,68,68,.25)'; c.fillRect(0, 0, W2, H2); } } },
    (ok, _p, desistiu) => {
      if (desistiu) return;
      if (!ok) { if (R() < (noite ? .3 : .6)) TP.procurar(1, 'barulho na fechadura'); return; }
      saque(b, noite);
    });
}
const ITENS = [['📺', 'TV', 180], ['💻', 'Notebook', 260], ['💎', 'Joias', 420], ['🐷', 'Cofrinho', 90], ['🖼️', 'Quadro', 150], ['🕹️', 'Videogame', 200], ['⌚', 'Relógio', 140], ['📱', 'Celular', 160], ['💵', 'Dinheiro na gaveta', 120], ['🎸', 'Guitarra', 130], ['📷', 'Câmera', 110], ['🧸', 'Ursinho (sem valor)', 1]];
ITENS.forEach(i => { if (!TP.ICONES[i[0]]) TP.ICONES[i[0]] = { '⌚': 'watch', '📷': 'photo_camera' }[i[0]] || 'inventory_2'; });
function saque(b, noite) {
  const nv = TP.nivel('crime');
  const api = TP.mini.abrir({ titulo: 'Assalto: ' + TP.textoResidencia(b), emoji: '🦹', fundo: '#0c0a09' }, () => {});
  let barulho = 0, levado = 0, t = 0, fim = false; const sens = (noite ? .55 : 1) * (b.tipo === 'apto' ? 1.2 : 1) * (1 - nv * .08);
  const comodos = embaralhar(['Sala', 'Quarto', 'Cozinha', 'Escritório']).slice(0, 3);
  const itens = comodos.flatMap(c => embaralhar(ITENS.slice()).slice(0, 3).map(i => ({ c, ic: i[0], nome: i[1], v: Math.round(i[2] * (b.tipo === 'apto' ? 1.4 : 1) * (.8 + R() * .5)), peso: i[2] > 300 ? .26 : i[2] > 150 ? .18 : .1, pego: false })));
  const desenha = () => {
    api.corpo.innerHTML = `<div style="flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:10px">
      <div class="linha"><span>${noite ? '🌙 Os moradores estão dormindo' : '☀️ Tem gente acordada na casa'}</span><b id="sqLev">${dinheiroTxt(levado)}</b></div>
      <div><small class="mutado">Barulho (se encher, acordam e chamam a polícia)</small><div style="height:14px;border-radius:7px;background:rgba(255,255,255,.1);overflow:hidden"><i id="sqBar" style="display:block;height:100%;width:0;background:linear-gradient(90deg,#22c55e,#eab308,#ef4444)"></i></div></div>
      ${comodos.map(c => `<b>${c}</b><div class="grade3">${itens.filter(i => i.c === c).map(i => `<button class="app" data-it="${itens.indexOf(i)}" ${i.pego ? 'disabled style="opacity:.3"' : ''}><span>${i.ic}</span>${esc(i.nome)}<small class="mutado">${dinheiroTxt(i.v)}</small></button>`).join('')}</div>`).join('')}
      <button class="btn verde" id="sqFugir">🏃 Sair com o que pegou</button></div>`;
    api.corpo.querySelectorAll('[data-it]').forEach(bt => bt.onclick = () => { const i = itens[+bt.dataset.it]; if (i.pego || fim) return; i.pego = true; levado += i.v; barulho += i.peso * sens; TP.som.cavar(); desenha(); });
    $('sqFugir').onclick = () => sair(false);
  };
  const sair = (pego) => {
    if (fim) return; fim = true; const E = TP.E;
    E.assaltadas = E.assaltadas || {}; E.assaltadas[chave(b)] = E.dia; TP.conta1('casasAssaltadas'); TP.xp('crime', pego ? 1 : 2);
    if (pego) { const v = Math.round(levado * .5); api.fim(false, `O morador acordou e gritou! Você fugiu pela janela com só ${dinheiroTxt(v)}.`, { emoji: '🚨' }); TP.ganhar(v, 0); TP.procurar(2, 'assalto a casa'); }
    else { api.fim(true, `Você saiu sem ninguém perceber, com ${dinheiroTxt(levado)} em coisas.`, { emoji: '💰' }); TP.ganhar(levado, 0); if (!noite && R() < .35) TP.procurar(1, 'um vizinho viu você saindo'); }
    if (TP.live) TP.live.evento('roubo');
  };
  api.loop(dt => { if (fim) return; t += dt; barulho = Math.max(0, barulho - dt * .03); const bar = $('sqBar'); if (bar) bar.style.width = clamp(barulho, 0, 1) * 100 + '%'; api.info('🔊 ' + Math.round(clamp(barulho, 0, 1) * 100) + '%'); if (barulho >= 1) sair(true); });
  desenha();
}

/* ---------------- imobiliária e negócios ---------------- */
TP.LUGARES.push({ id: 'imobiliaria', nome: 'Imobiliária Chave Certa', emoji: '🔑', cor: '#fef3c7', telhado: '#92400e', altura: 72, corPlaca: '#fcd34d', desc: 'Compre casas, apartamentos e até empresas da cidade. Tudo rende dinheiro por dia.', ops: () => {
  const E = TP.E, meus = Object.entries(imoveis());
  const lista = W.predios.filter(b => !b.lugar && !TP.minhaCasa(b)).sort((a, c) => TP.precoCasa(a) - TP.precoCasa(c));
  const ops = [
    { ic: '📊', t: 'Seu patrimônio', d: `${meus.length} imóve${meus.length === 1 ? 'l' : 'is'} e ${Object.keys(E.negocios || {}).length} negócios · rende ${dinheiroTxt(rendaDia())} por dia`, fn: patrimonio },
    ...[lista[0], lista[Math.floor(lista.length / 2)], lista[lista.length - 1]].filter(Boolean).map(b => ({ ic: b.tipo === 'apto' ? '🏢' : '🏠', t: (b.tipo === 'apto' ? 'Apartamento' : 'Casa') + ' à venda', d: 'Toque para marcar no mapa e ir ver', tag: dinheiroTxt(TP.precoCasa(b)), fn: () => { TP.gps = { x: b.porta.x, y: b.porta.y, nome: 'Imóvel à venda' }; TP.msg('📍 Vá até a porta e escolha “Comprar este imóvel”'); } })),
    { ic: '🏢', t: 'Comprar empresas da cidade', d: 'Lanchonete, hotel, cinema, até a StarDEV', fn: negocios }
  ];
  return ops;
} });
TP.ICONES['🏢'] = TP.ICONES['🏢'] || 'apartment'; TP.ICONES['🏷️'] = 'sell'; TP.ICONES['🔔'] = 'doorbell'; TP.ICONES['🍰'] = 'cake'; TP.ICONES['😠'] = 'sentiment_extremely_dissatisfied'; TP.ICONES['📞'] = 'local_police'; TP.ICONES['📊'] = 'trending_up'; TP.ICONES['📷'] = 'photo_camera'; TP.ICONES['⌚'] = 'watch';
function patrimonio() {
  const E = TP.E, meus = Object.entries(imoveis());
  TP.painel.abrir({ emoji: '📊', titulo: 'Seu patrimônio', sub: `Rende ${dinheiroTxt(rendaDia())} por dia (cai de manhã)`, html: (meus.length ? meus.map(([k, v]) => `<div class="linha"><span>🏠 ${esc(v.nome || k)}</span><b>${v.aluga ? 'Alugada' : 'Sua'} · ${dinheiroTxt(v.preco)}</b></div>`).join('') : '<p class="mutado">Nenhum imóvel ainda.</p>') + Object.keys(E.negocios || {}).map(id => { const L = TP.LUGARES.find(l => l.id === id); return `<div class="linha"><span>🏢 ${esc(L ? L.nome : id)}</span><b>+${dinheiroTxt(Math.round(TP.NEGOCIOS[id] * .03))}/dia</b></div>`; }).join('') });
}
function negocios() {
  const E = TP.E; E.negocios = E.negocios || {};
  TP.painel.abrir({ emoji: '🏢', titulo: 'Empresas à venda', sub: 'Cada uma rende 3% do preço por dia', ops: Object.entries(TP.NEGOCIOS).map(([id, preco]) => { const L = TP.LUGARES.find(l => l.id === id); const tem = E.negocios[id]; return { ic: L ? L.emoji : '🏢', t: L ? L.nome : id, d: tem ? 'É sua!' : 'Rende ' + dinheiroTxt(Math.round(preco * .03)) + ' por dia', tag: tem ? 'Sua' : dinheiroTxt(preco), tagTipo: tem ? '' : 'custo', fn: () => { if (tem) return; if (!TP.pagar(preco, 'a empresa')) return; E.negocios[id] = TP.E.dia; TP.som.vitoria(); TP.ganhar(0, 20, `🏢 Agora você é dono de ${esc(L ? L.nome : id)}!`); TP.conta1('negocios'); negocios(); } }; }) });
}
TP.CONQUISTAS.push(['casa1', '🏠', 'Casa própria', 'Compre um imóvel', E => (E.contadores.imoveis || 0) >= 1], ['empresa', '🏢', 'Empresário', 'Compre uma empresa da cidade', E => (E.contadores.negocios || 0) >= 1], ['ladraocasa', '🦹', 'Visita surpresa', 'Assalte uma casa', E => (E.contadores.casasAssaltadas || 0) >= 1]);
})();
