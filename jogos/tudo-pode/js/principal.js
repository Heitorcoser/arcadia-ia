/* =========================================================================
   TUDO PODE · início: trava do Pro, tela inicial e laço do jogo
   ========================================================================= */
'use strict';
(function () {
const { clamp } = TP.util;
let rodando = false, segura = false;

/* ---------------- trava do plano Pro ---------------- */
function travar() {
  const i = TP.conta(); $('trava').classList.remove('hide'); $('inicio').classList.add('hide');
  $('travaTexto').textContent = i.logado ? 'Este jogo é do plano Pro da Arcádia. Assine com Arcatix ou faça o teste grátis de 7 dias.' : 'Este jogo é do plano Pro da Arcádia. Entre na sua conta para jogar.';
  $('travaConta').classList.toggle('hide', i.logado);
}
const pai = () => { try { return parent !== window ? parent : null; } catch (e) { return null; } };
$('travaPlanos').onclick = () => { const p = pai(); TP.avisar('abrir-planos'); if (!p) window.open('../../index.html', '_top'); };
$('travaConta').onclick = () => { const p = pai(); TP.avisar('abrir-conta'); if (!p) window.open('../../index.html', '_top'); };
$('travaDeNovo').onclick = () => { if (TP.temPro()) { $('trava').classList.add('hide'); telaInicial(); } else { TP.som.erro(); $('travaTexto').textContent = 'Ainda não encontrei o plano Pro nesta conta. Se acabou de assinar, feche o jogo e abra de novo.'; } };

/* ---------------- tela inicial ---------------- */
function telaInicial() {
  const tem = TP.carregar();
  $('inicio').classList.remove('hide');
  const bt = [];
  if (tem) bt.push(`<button class="btn ama" id="bContinuar">▶ Continuar (dia ${tem.dia}, ${TP.util.dinheiroTxt(tem.dinheiro)})</button>`);
  bt.push(`<button class="btn ${tem ? 'sec' : 'ama'}" id="bNova">🎲 ${tem ? 'Nova vida' : 'Começar'}</button>`);
  $('inicioBotoes').innerHTML = bt.join('');
  $('inicioDica').textContent = matchMedia('(pointer:coarse)').matches ? 'Analógico à esquerda, botões à direita.' : 'WASD anda · E faz a ação · F entra no carro · C abre o celular';
  const vis = $('inicioVisao'), marcar = () => vis.querySelectorAll('button').forEach(b => b.classList.toggle('on', (b.dataset.v === '3d') === TP.preferir3D()));
  if (!TP.tem3D || !TP.tem3D()) vis.classList.add('hide');
  vis.querySelectorAll('button').forEach(b => b.onclick = () => { TP.som.clique(); try { localStorage.setItem('tudo-pode:visao', b.dataset.v); } catch (e) { } marcar(); });
  marcar();
  if (tem) $('bContinuar').onclick = () => comecar(tem);
  $('bNova').onclick = () => { if (tem && !confirm('Começar uma nova vida? A vida atual será apagada.')) return; TP.apagarSave(); comecar(null); };
}

function comecar(save) {
  TP.som.destravar();
  $('inicio').classList.add('hide');
  TP.E = save || TP.novoEstado();
  TP.gerarCidade(TP.E.seed, TP.LUGARES);
  TP.posicionarNaPraca();
  if (save && save.pos) { TP.jogador.x = save.pos.x; TP.jogador.y = save.pos.y; }
  TP.cam.x = TP.jogador.x; TP.cam.y = TP.jogador.y;
  TP.criarPetObj();
  for (const k of ['hud', 'hTopo', 'controles', 'dica']) $(k).classList.remove('hide');
  TP.hud();
  if (TP.preferir3D && TP.preferir3D()) TP.ligar3D(true);
  if (!rodando) { rodando = true; requestAnimationFrame(laco); }
  TP.avisar('iniciou');
  if (!save) TP.escolherVida(() => { TP.msg('🏙️ Bem-vindo à cidade! Abra o 📱 celular para ver ideias do que fazer.', 'destino'); TP.msg('🎲 A qualquer hora, role o dado do destino no celular.', 'destino'); });
  else { TP.msg('👋 De volta à cidade, dia ' + TP.E.dia, ''); if (TP.temMax() && !TP.E.carros.includes('disco')) { TP.E.carros.push('disco'); TP.msg('💎 Bônus Pro Max: Disco voador na garagem!', 'bom'); } }
}

/* ---------------- laço ---------------- */
let t0 = performance.now(), tempo = 0, tSalvarPos = 0;
function laco(agora) {
  const dt = Math.min(.05, (agora - t0) / 1000); t0 = agora; tempo += dt;
  try {
    // ações apertadas
    const a = TP.acoes; TP.acoes = {};
    TP.segurandoAcao = TP.teclas.has('e') || TP.teclas.has('enter') || segura;
    if (!TP.painel.aberto && !TP.miniAberto) {
      if (a.celular) TP.abrirCelular();
      else if (a.acao) TP.usarAlvo();
      else if (a.carro) { if (TP.jogador.carro) TP.sairCarro(); else TP.entrarCarro(TP.alvoCarro); }
      else if (a.buzina && TP.jogador.carro) TP.som.buzina();
    } else if (a.esc || a.celular) { if (TP.painel.aberto) TP.painel.fechar(); }
    TP.atualizar(dt);
    if (TP.modo3D && TP.desenhar3D) TP.desenhar3D(tempo, dt); else TP.desenhar(tempo);
    const parado = TP.pausado; TP.som.motor(TP.jogador.carro && !parado ? TP.jogador.carro.vel : 0, !!TP.jogador.carro && !parado); TP.som.ambiente(!parado, TP.noite());
    TP.atualizarDica();
    tSalvarPos += dt; if (tSalvarPos > 6) { tSalvarPos = 0; TP.E.pos = { x: Math.round(TP.jogador.x), y: Math.round(TP.jogador.y) }; TP.hud(); TP.salvar(); }
  } catch (e) { console.error(e); }
  requestAnimationFrame(laco);
}
TP._laco = laco;

/* ---------------- botões de toque e topo ---------------- */
TP.ligarControlesToque();
$('bAcao').addEventListener('pointerdown', () => { segura = true; });
for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) $('bAcao').addEventListener(ev, () => { segura = false; });
$('bCelTopo').onclick = () => { if (!TP.painel.aberto && !TP.miniAberto) TP.abrirCelular(); };
document.addEventListener('visibilitychange', () => { if (document.hidden && TP.E) { TP.E.pos = { x: Math.round(TP.jogador.x), y: Math.round(TP.jogador.y) }; TP.salvar(true); } });
addEventListener('pagehide', () => { if (TP.E) TP.salvar(true); });

/* ---------------- começa ---------------- */
TP.iniciar = function () { if (TP.temPro()) telaInicial(); else travar(); };
TP.iniciar();
})();
