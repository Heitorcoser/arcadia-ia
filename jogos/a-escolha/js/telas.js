/* =========================================================================
   A ESCOLHA · telas: início, criação, jogo, folhas (carreira, bens,
   relações, atividades), perguntas em balões, morte e livro de finais
   ========================================================================= */
'use strict';
(function () {
const { clamp, ri, pick, chance, reais, fmt, esc } = AE.u;
const D = AE.D, I = AE.icone;
const UI = AE.ui = {};
let S = null;
const tela = id => { for (const t of ['inicio', 'criar', 'jogo', 'morte']) $(t).classList.toggle('hide', t !== id); fecharFolha(); };
const toast = (t, ms = 2200) => { const e = $('toast'); e.textContent = t; e.classList.remove('hide'); e.style.opacity = 1; clearTimeout(toast.t); toast.t = setTimeout(() => { e.style.opacity = 0; setTimeout(() => e.classList.add('hide'), 300); }, ms); };
UI.toast = toast;
const seloPlano = () => { const n = AE.nivelPlano(); return n === 2 ? `<span class="selo max">${I('diamante')}Pro Max</span>` : n === 1 ? `<span class="selo">${I('estrela')}Pro</span>` : `<span class="selo gratis">Grátis</span>`; };
const seloRec = r => { const n = (AE.RECURSOS[r] || {}).nivel; return n === 2 ? `<span class="selo max">${I('cadeado')}Pro Max</span>` : `<span class="selo">${I('cadeado')}Pro</span>`; };
const ret = (p, o = {}) => AE.retrato(p, { id: 'r' + Math.random().toString(36).slice(2, 7), ...o });
const retEu = (o = {}) => ret({ g: S.g, idade: S.idade, genes: S.genes, humor: S.st.fel, preso: !!S.prisao, morto: !S.vivo }, { coroa: S.trab && S.trab.id === 'realeza' && S.trab.nivel === 1, ...o });
const retPessoa = (p, o = {}) => ret({ g: p.g, idade: p.idade, genes: p.genes, humor: p.afeto, morto: p.vivo === false }, o);
const idadeTxt = n => n === 0 ? 'recém-nascid' + AE.pv(S, 'o', 'a') : n === 1 ? '1 ano' : n + ' anos';

/* ======================= PLANOS ======================= */
UI.travado = function (r) {
  AE.som.trava();
  const rec = AE.RECURSOS[r] || { nivel: 1, nome: 'Recurso dos planos', desc: '' };
  const lista = n => Object.values(AE.RECURSOS).filter(x => x.nivel === n).map(x => `<div class="kv"><b>${esc(x.nome)}</b></div>`).join('');
  abrirFolha(rec.nome, `
    <div class="cartao-info"><div>${rec.nivel === 2 ? '<span class="selo max">Pro Max</span>' : '<span class="selo">Pro</span>'}</div><p style="margin:0">${esc(rec.desc)}</p></div>
    <div class="secao">O jogo é de graça para todos</div><div class="cartao-info"><small style="color:var(--mudo)">A vida inteira, todas as carreiras, crimes, facções, BOPE, relações, minijogos e os mais de 8 mil finais são grátis. Os planos só trazem atalhos e controle extra.</small></div>
    <div class="secao">Plano Pro</div><div class="cartao-info">${lista(1)}</div>
    <div class="secao">Plano Pro Max (tudo do Pro e mais)</div><div class="cartao-info">${lista(2)}</div>
    <button class="bt-princ" id="vPlanos">${I('estrela')}Ver planos e teste grátis</button>
    <button class="bt-sec" id="vDeNovo">Já tenho, verificar de novo</button>`);
  $('vPlanos').onclick = () => { AE.som.clique(); AE.avisar('abrir-planos'); if (!AE.dentroDaArcadia()) window.open('../../index.html', '_top'); };
  $('vDeNovo').onclick = () => { AE.som.clique(); if (AE.nivelPlano() >= rec.nivel) { toast('Plano encontrado. Liberado!'); fecharFolha(); UI.atualizar && UI.atualizar(); if (!$('criar').classList.contains('hide')) UI.criar(UI._rascunho); } else toast('Ainda não encontrei o plano nesta conta.'); };
};

/* ======================= INÍCIO ======================= */
UI.inicio = function () {
  tela('inicio');
  const vidas = Object.values(AE.salvo.vidas()).filter(v => v.vivo).sort((a, b) => (b.salvoEm || 0) - (a.salvoEm || 0));
  const fin = Object.keys(AE.salvo.finais()).length;
  $('inicio').innerHTML = `
    <div class="baloes-deco"><span>Estudar?</span><span>Casar?</span><span>Fugir da polícia?</span></div>
    <h1 class="logo serif">A <em>Escolha</em></h1>
    <p class="slogan">Uma vida inteira em balões. Cada escolha leva a um final diferente, e existem ${fmt(D.totalFinais())} deles.</p>
    <div class="menu-ini">
      ${vidas.length ? `<button class="bt-princ" id="iCont">${I('seguir')}Continuar ${esc(vidas[0].nome)}, ${vidas[0].idade} anos</button>` : ''}
      <button class="${vidas.length ? 'bt-sec' : 'bt-princ'}" id="iNova">${I('bebe')}Nova vida</button>
      ${vidas.length > 1 ? `<button class="bt-sec" id="iVidas">${I('pessoas')}Minhas vidas (${vidas.length})</button>` : ''}
      <button class="bt-sec" id="iLivro">${I('livro')}Livro de finais · ${fmt(fin)} de ${fmt(D.totalFinais())}</button>
    </div>
    <div class="rodape-ini">${seloPlano()}<button class="redondo" id="iSom" aria-label="Som">${I(AE.som.ligado ? 'somOn' : 'somOff')}</button></div>`;
  if (vidas.length) $('iCont').onclick = () => { AE.som.clique(); UI.jogar(vidas[0]); };
  $('iNova').onclick = () => { AE.som.clique(); UI.novaVidaComVaga(() => UI.criar()); };
  if ($('iVidas')) $('iVidas').onclick = () => { AE.som.clique(); UI.minhasVidas(); };
  $('iLivro').onclick = () => { AE.som.clique(); UI.livro(); };
  $('iSom').onclick = () => { AE.som.alternar(); UI.inicio(); };
};
UI.novaVidaComVaga = function (seguir) {
  const vivas = Object.values(AE.salvo.vidas()).filter(v => v.vivo);
  const vagas = AE.vagasDeVida();
  if (vivas.length < vagas) return seguir();
  abrirFolha('Sem vaga para outra vida', `<div class="cartao-info"><p style="margin:0">O seu plano guarda ${vagas} ${vagas > 1 ? 'vidas' : 'vida'} ao mesmo tempo. Escolha uma para apagar ou libere mais vagas com um plano.</p></div>
    ${vivas.map(v => `<button class="item" data-apagar="${v.id}"><span class="ico ret">${AE.retrato({ g: v.g, idade: v.idade, genes: v.genes, humor: v.st.fel }, { id: 'v' + v.id })}</span><span class="tx"><b>${esc(v.nome)} ${esc(v.sobrenome)}</b><small>${v.idade} anos</small></span><span class="lado" style="color:var(--ruim)">${I('lixo')}</span></button>`).join('')}
    ${vagas < 10 ? `<button class="bt-sec" id="maisVagas">${I('estrela')}Guardar mais vidas</button>` : ''}`);
  document.querySelectorAll('[data-apagar]').forEach(b => b.onclick = () => { if (!confirm('Apagar esta vida para sempre?')) return; AE.salvo.apagarVida(b.dataset.apagar); fecharFolha(); seguir(); });
  if ($('maisVagas')) $('maisVagas').onclick = () => UI.travado(AE.nivelPlano() === 0 ? 'vidas3' : 'vidas10');
};
UI.minhasVidas = function () {
  const vidas = Object.values(AE.salvo.vidas()).filter(v => v.vivo).sort((a, b) => (b.salvoEm || 0) - (a.salvoEm || 0));
  abrirFolha('Minhas vidas', vidas.map(v => `<button class="item" data-vida="${v.id}"><span class="ico ret">${AE.retrato({ g: v.g, idade: v.idade, genes: v.genes, humor: v.st.fel }, { id: 'v' + v.id })}</span><span class="tx"><b>${esc(v.nome)} ${esc(v.sobrenome)}</b><small>${v.idade} anos · geração ${v.geracao}</small></span><span class="lado">${I('seguir')}</span></button>`).join('') + `<div class="cartao-info"><small style="color:var(--mudo)">Seu plano guarda até ${AE.vagasDeVida()} ${AE.vagasDeVida() > 1 ? 'vidas' : 'vida'}.</small></div>`);
  document.querySelectorAll('[data-vida]').forEach(b => b.onclick = () => { AE.som.clique(); UI.jogar(AE.salvo.vidas()[b.dataset.vida]); });
};

/* ======================= CRIAÇÃO ======================= */
UI.criar = function (r) {
  tela('criar');
  r = UI._rascunho = r || { g: chance(.5) ? 'm' : 'f', nome: '', sobrenome: '', pais: '', local: '', cidade: '', familia: '', talento: '', talento2: '', sonho: '', genes: null };
  if (!r.genes) r.genes = AE.genesAleatorios(r.g);
  const pro = AE.pode('talento'), max = AE.pode('talento2');
  const bloq = (rec) => AE.pode(rec) ? '' : `trancado" data-trava="${rec}`;
  $('criar').innerHTML = `
    <div class="cab-criar"><button class="voltar" id="cVoltar" aria-label="Voltar">${I('voltar')}</button><h1 class="serif">Nova vida</h1>${seloPlano()}</div>
    <div class="bloco"><h3>${I('pessoa')}Quem você vai ser</h3>
      <div class="chips"><button class="chip ${r.g === 'm' ? 'on' : ''}" data-g="m">Menino</button><button class="chip ${r.g === 'f' ? 'on' : ''}" data-g="f">Menina</button></div>
      <div class="linha2"><input class="txt" id="cNome" placeholder="Nome (aleatório)" maxlength="18" value="${esc(r.nome)}"><input class="txt" id="cSob" placeholder="Sobrenome (aleatório)" maxlength="18" value="${esc(r.sobrenome)}"></div>
    </div>
    <div class="bloco ${bloq('familia')}"><h3>${I('casa')}Onde nascer${AE.pode('familia') ? '' : seloRec('familia')}</h3>
      <select class="txt" id="cPais"><option value="">País sorteado (quase sempre Brasil)</option>${D.paises.map(p => `<option value="${p.id}" ${r.pais === p.id ? 'selected' : ''}>${p.nome} · ${D.idiomas[p.lingua]}</option>`).join('')}</select>
      <div class="chips">${D.locais.map(l => `<button class="chip ${r.local === l.id ? 'on' : ''}" data-local="${l.id}">${AE.nomeLocal(r.pais || 'br', l.id)}</button>`).join('')}<button class="chip ${!r.local ? 'on' : ''}" data-local="">Sorteado</button></div>
      <select class="txt" id="cCidade"><option value="">Cidade sorteada</option>${(r.pais && r.pais !== 'br' ? D.paisPorId(r.pais).cidades.map(c => [c, c]) : D.cidades.map(c => [c.id, `${c.nome}, ${c.uf}`])).map(([id, n]) => `<option value="${id}" ${r.cidade === id ? 'selected' : ''}>${n}</option>`).join('')}</select>
      <div class="chips">${D.familias.filter(f => !f.max || AE.pode('realeza')).map(f => `<button class="chip ${r.familia === f.id ? 'on' : ''}" data-fam="${f.id}">${f.nome}</button>`).join('')}<button class="chip ${!r.familia ? 'on' : ''}" data-fam="">Sorteada</button>${AE.pode('realeza') ? '' : `<button class="chip" data-trava2="realeza">${I('cadeado')}Realeza (Pro Max)</button>`}</div>
    </div>
    <div class="bloco ${bloq('talento')}"><h3>${I('brilho')}Talento natural${pro ? '' : seloRec('talento')}</h3>
      <small style="color:var(--mudo)">${max ? 'Toque em até dois talentos.' : pro ? 'Escolha um talento.' : 'No grátis, o talento é sorteado e aparece aos 7 anos.'}</small>
      <div class="grade-tal">${D.talentos.map(t => `<button class="tal ${[r.talento, r.talento2].includes(t.id) ? 'on' : ''}" data-tal="${t.id}">${I(t.icone)}<span><b>${t.nome}</b><small>${t.desc}</small></span></button>`).join('')}</div>
      ${!max && pro ? `<button class="chip" data-trava2="talento2">${I('cadeado')}Segundo talento (Pro Max)</button>` : ''}
    </div>
    <div class="bloco ${bloq('sonho')}"><h3>${I('maleta')}Carreira dos sonhos${AE.pode('sonho') ? '' : seloRec('sonho')}</h3>
      <small style="color:var(--mudo)">Nela você entra sem entrevista e sobe mais rápido. Os outros requisitos continuam valendo.</small>
      <select class="txt" id="cSonho"><option value="">Nenhuma</option>${D.carreiras.filter(c => !['realeza', 'bope'].includes(c.id)).sort((a, b) => a.area.localeCompare(b.area)).map(c => `<option value="${c.id}" ${r.sonho === c.id ? 'selected' : ''}>${c.area}: ${c.niveis[c.niveis.length - 1][0]}</option>`).join('')}</select>
    </div>
    <div class="bloco ${bloq('aparencia')}"><h3>${I('sorriso')}Aparência${AE.pode('aparencia') ? '' : seloRec('aparencia')}</h3>
      <div class="aparencia"><div class="ret" id="cRet"></div><div class="ap-ops">
        <button data-ap="pele">Pele</button><button data-ap="cabelo">Cor do cabelo</button><button data-ap="estilo">Penteado</button><button data-ap="olhos">Olhos</button><button data-ap="rosto">Rosto</button><button data-ap="oculos">Óculos</button><button data-ap="sardas">Sardas</button><button data-ap="roupa">Roupa</button>
      </div></div>
    </div>
    <div class="barra-fixa"><button class="bt-sec" id="cAleat">${I('dado')}Tudo aleatório</button><button class="bt-princ" id="cNascer">${I('bebe')}Nascer</button></div>`;
  const desenhar = () => { $('cRet').innerHTML = AE.retrato({ g: r.g, idade: 24, genes: r.genes, humor: 75 }, { id: 'cr' }); };
  desenhar();
  const ler = () => { r.nome = $('cNome').value.trim(); r.sobrenome = $('cSob').value.trim(); r.cidade = $('cCidade').value; r.sonho = $('cSonho').value; r.pais = $('cPais').value; };
  $('cPais').onchange = () => { ler(); r.cidade = ''; AE.som.clique(); UI.criar(r); };
  $('cVoltar').onclick = () => { AE.som.clique(); UI.inicio(); };
  document.querySelectorAll('[data-trava]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); UI.travado(b.dataset.trava); }, true));
  document.querySelectorAll('[data-trava2]').forEach(b => b.onclick = () => UI.travado(b.dataset.trava2));
  document.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { ler(); AE.som.clique(); r.g = b.dataset.g; r.genes = AE.genesAleatorios(r.g); UI.criar(r); });
  document.querySelectorAll('[data-local]').forEach(b => b.onclick = () => { ler(); AE.som.clique(); r.local = b.dataset.local; UI.criar(r); });
  document.querySelectorAll('[data-fam]').forEach(b => b.onclick = () => { ler(); AE.som.clique(); r.familia = b.dataset.fam; UI.criar(r); });
  document.querySelectorAll('[data-tal]').forEach(b => b.onclick = () => {
    ler(); AE.som.clique(); const t = b.dataset.tal;
    if (r.talento === t) r.talento = r.talento2 || ''; if (r.talento2 === t) { r.talento2 = ''; return UI.criar(r); }
    if (!r.talento || r.talento === t) r.talento = r.talento === t ? r.talento : t;
    else if (max && !r.talento2) r.talento2 = t; else r.talento = t;
    UI.criar(r);
  });
  const ciclo = { pele: AE.CORES.PELES.length, cabelo: AE.CORES.CABELOS.length, olhos: AE.CORES.OLHOS.length, rosto: 3, roupa: AE.CORES.ROUPAS.length, estilo: r.g === 'f' ? AE.CORES.ESTILOS_F.length : AE.CORES.ESTILOS_M.length };
  document.querySelectorAll('[data-ap]').forEach(b => b.onclick = () => { AE.som.clique(); const k = b.dataset.ap; if (k === 'oculos' || k === 'sardas') r.genes[k] = !r.genes[k]; else r.genes[k] = ((r.genes[k] || 0) + 1) % ciclo[k]; desenhar(); });
  $('cAleat').onclick = () => { AE.som.clique(); UI.criar({ g: chance(.5) ? 'm' : 'f', nome: '', sobrenome: '', local: '', cidade: '', familia: '', talento: '', talento2: '', sonho: '', genes: null }); };
  $('cNascer').onclick = () => {
    ler();
    const o = { g: r.g, nome: r.nome || undefined, sobrenome: r.sobrenome || undefined };
    if (AE.pode('familia')) { o.pais = r.pais || undefined; o.local = r.local || undefined; o.cidade = r.cidade || undefined; o.familia = r.familia || undefined; if (o.familia === 'realeza') o.pais = 'br'; }
    if (AE.pode('talento') && r.talento) o.talento = r.talento;
    if (AE.pode('talento2') && r.talento2) o.talento2 = r.talento2;
    if (AE.pode('sonho') && r.sonho) o.sonho = r.sonho;
    if (AE.pode('aparencia')) o.genes = r.genes;
    if (o.familia === 'realeza' && !AE.pode('realeza')) delete o.familia;
    const N = AE.novaVida(o);
    AE.som.bebe();
    UI.jogar(N);
  };
};

/* ======================= JOGO ======================= */
UI.jogar = function (vida) {
  S = AE.S = vida;
  if (!S.vivo) return UI.morte();
  tela('jogo');
  montarNav();
  UI.atualizar();
  renderDiario();
  AE.gravar();
};
function montarNav() {
  $('nav').innerHTML = `
    <button data-aba="carreira">${I('maleta')}Carreira</button>
    <button data-aba="bens">${I('casa')}Bens</button>
    <button class="envelhecer" id="bAno">${I('mais')}<span>Idade</span></button>
    <button data-aba="relacoes">${I('coracao')}Relações</button>
    <button data-aba="atividades">${I('bussola')}Atividades</button>`;
  document.querySelectorAll('[data-aba]').forEach(b => b.onclick = () => { AE.som.clique(); ({ carreira: folhaCarreira, bens: folhaBens, relacoes: folhaRelacoes, atividades: folhaAtividades })[b.dataset.aba](); });
  $('bAno').onclick = envelhecer;
}
UI.atualizar = function () {
  if (!S) return;
  const cargo = S.prisao ? `Na prisão: faltam ${S.prisao.anos} ${S.prisao.anos === 1 ? 'ano' : 'anos'}` : S.trab ? AE.cargo(S) : S.edu.estudando ? 'Estudante de ' + ((D.cursoPorId(S.edu.estudando.curso) || {}).nome || (S.edu.estudando.tipo === 'mestrado' ? 'mestrado' : 'doutorado')) : S.edu.escola ? AE.escolaTxt(S) : S.apos ? 'Aposentad' + AE.pv(S, 'o', 'a') : S.mp ? S.mp.nome : S.idade < 4 ? 'Bebê' : S.idade < 6 ? 'Pré-escola' : S.idade >= 18 ? 'Sem emprego' : '';
  $('topo').innerHTML = `<div class="ret">${retEu({ fundo: '#e8dfd0' })}</div>
    <div class="info"><h2 class="serif">${esc(S.nome)} ${esc(S.sobrenome)}</h2><div class="sub">${idadeTxt(S.idade)} · ${esc(cargo)}</div><div class="sub">${esc(AE.cidadeNome(S))} · <span class="din ${S.din < 0 ? 'neg' : ''}">${reais(S.din)}</span>${S.fama >= 10 ? ` · ${I('estrela')} ${Math.round(S.fama)}` : ''}</div></div>
    <button class="redondo" id="bMenu" aria-label="Menu">${I('menu')}</button>`;
  $('bMenu').onclick = () => { AE.som.clique(); folhaMenu(); };
  const cor = v => v > 66 ? 'var(--verde)' : v > 33 ? 'var(--mostarda)' : 'var(--coral)';
  const st = [['sorriso', 'Felicidade', S.st.fel], ['pulso', 'Saúde', S.st.sau], ['cerebro', 'Inteligência', S.st.int], ['brilho', 'Aparência', S.st.apa]];
  $('stats').innerHTML = st.map(([ic, n, v]) => `<div class="st">${I(ic)}<span class="nome">${n}</span><span class="b"><i style="width:${v}%;background:${cor(v)}"></i></span><span class="v">${Math.round(v)}%</span></div>`).join('');
};
let ultimoAno = null;
function renderDiario() {
  const d = $('diario'); d.innerHTML = ''; ultimoAno = null;
  for (const bl of S.log) { anoChip(bl.idade); for (const [t, tipo] of bl.l) if (tipo !== 'idade') linha(t, tipo, false); }
  d.scrollTop = d.scrollHeight;
}
function anoChip(idade) { if (ultimoAno === idade) return; ultimoAno = idade; const e = document.createElement('div'); e.className = 'ano'; e.textContent = idade === 0 ? 'Nascimento' : (idade === 1 ? '1 ano' : idade + ' anos'); $('diario').appendChild(e); }
function linha(t, tipo, anima = true) { const e = document.createElement('div'); e.className = 'fala ' + (tipo || 'n'); if (!anima) e.style.animation = 'none'; e.textContent = t; $('diario').appendChild(e); }
UI.novaLinha = function (t, tipo) {
  if (!S || $('jogo').classList.contains('hide')) return;
  if (tipo === 'idade') return anoChip(S.idade);
  anoChip(S.idade); linha(t, tipo);
  const d = $('diario'); d.scrollTop = d.scrollHeight;
};
let ocupado = false;
function envelhecer() {
  if (ocupado || !S || !S.vivo) return;
  ocupado = true;
  fecharFolha();
  AE.som.aniversario();
  const evs = AE.envelhecer(S);
  UI.atualizar();
  const fila = evs.slice();
  const prox = () => {
    if (!S.vivo) { ocupado = false; AE.gravar(); return setTimeout(UI.morte, 900); }
    const e = fila.shift();
    if (!e) { ocupado = false; UI.atualizar(); AE.gravar(); return; }
    try { if (e.c && !e.c(S)) return prox(); } catch (x) { return prox(); }
    mostrarPergunta(AE.montarEvento(S, e), prox);
  };
  setTimeout(prox, 350);
}
UI.depois = function (aba) { UI._depois = aba; };

/* ======================= PERGUNTAS EM BALÕES ======================= */
function quemHtml(q) {
  if (!q) return `<div class="quem ico">${I('balao')}</div>`;
  if (q.pet) return `<div class="quem">${AE.retratoPet(q.pet, q.cor)}</div>`;
  if (q.entrevistador) return `<div class="quem">${ret({ g: 'f', idade: 45, genes: { pele: 2, cabelo: 1, olhos: 0, rosto: 1, nariz: 0, estilo: 1, oculos: true, roupa: 7 }, humor: 55 })}</div>`;
  return `<div class="quem">${retPessoa({ ...q, afeto: q.afeto ?? 70, vivo: true })}</div>`;
}
function mostrarPergunta(p, fim) {
  const box = $('pergunta');
  box.classList.remove('hide');
  AE.som.balao();
  box.innerHTML = `<div class="conversa"><div class="narra">${quemHtml(p.quem)}<div class="balao-n">${esc(p.texto)}</div></div><div class="opcoes ${p.lista ? 'lista' : ''}">${p.ops.map((o, i) => `<button class="balao-op ${o.quem ? 'com-ret' : ''}" data-i="${i}" style="animation-delay:${.08 + i * .05}s">${o.quem ? `<span class="ret">${retPessoa({ ...o.quem, afeto: 70 })}</span>` : ''}<span>${esc(o.t)}${o.sub ? `<small>${esc(o.sub)}</small>` : ''}</span></button>`).join('')}</div></div>`;
  box.querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
    const o = p.ops[+b.dataset.i];
    AE.som.escolha();
    if (S && S.vivo) AE.log(S, o.t, 'eu');
    let r; try { r = o.fn(S); } catch (e) { console.error(e); r = 'Algo estranho aconteceu.'; }
    UI.atualizar();
    resolver(r, fim);
  });
}
function mostrarResultado(txt, tipo, fim) {
  if (S && txt) AE.log(S, txt, tipo === 'n' ? 'n' : tipo);
  const box = $('pergunta'); box.classList.remove('hide');
  (tipo === 'bom' ? AE.som.bom : tipo === 'ruim' ? AE.som.ruim : AE.som.balao)();
  box.innerHTML = `<div class="conversa"><div class="balao-r ${tipo}">${esc(txt)}</div><button class="bt-princ cont" id="pCont">Continuar</button></div>`;
  $('pCont').onclick = () => { AE.som.clique(); fecharPergunta(); fim && fim(); };
}
function fecharPergunta() { $('pergunta').classList.add('hide'); $('pergunta').innerHTML = ''; UI.atualizar(); }
function resolver(r, fim) {
  const done = () => { UI.atualizar(); if (S && !S.vivo) { fecharPergunta(); ocupado = false; AE.gravar(); return setTimeout(UI.morte, 700); } AE.gravar(); fim && fim(); };
  if (r == null || r === '') { fecharPergunta(); return done(); }
  if (typeof r === 'string') return mostrarResultado(r, 'n', done);
  if (Array.isArray(r)) return mostrarResultado(r[0], r[1] || 'n', done);
  if (r.minijogo) { const go = () => { fecharPergunta(); AE.minijogo(r.minijogo, res => { let x; try { x = r.depois(S, res); } catch (e) { console.error(e); x = null; } resolver(x, fim); }); }; return r.texto ? mostrarResultado(...(Array.isArray(r.texto) ? r.texto : [r.texto, 'n']), go) : go(); }
  if (r.ops) return mostrarPergunta(r, fim);
  if (r.prox) { const go = () => mostrarPergunta(r.prox, fim); return r.texto ? mostrarResultado(...(Array.isArray(r.texto) ? r.texto : [r.texto, 'n']), go) : go(); }
  fecharPergunta(); done();
}
UI.acao = function (fn) { fecharFolha(); if (!S.vivo) return; let r; try { r = fn(S); } catch (e) { console.error(e); r = 'Algo estranho aconteceu.'; } UI.atualizar(); resolver(r, () => { UI.atualizar(); if (UI._depois) { const a = UI._depois; UI._depois = null; if (a === 'carreira') folhaCarreira(); } }); };

/* ======================= FOLHAS ======================= */
function abrirFolha(titulo, html, aoFechar) {
  const c = $('camada');
  c.innerHTML = `<div class="fundo" id="fFundo"><div class="folha" role="dialog"><div class="fcab"><h2 class="serif">${esc(titulo)}</h2><button class="redondo" id="fX" aria-label="Fechar">${I('x')}</button></div><div class="fcorpo">${html}</div></div></div>`;
  $('fX').onclick = () => { AE.som.clique(); fecharFolha(); aoFechar && aoFechar(); };
  $('fFundo').onclick = e => { if (e.target.id === 'fFundo') { fecharFolha(); aoFechar && aoFechar(); } };
}
function fecharFolha() { $('camada').innerHTML = ''; }
UI.abrirFolha = abrirFolha; UI.fecharFolha = fecharFolha;
const item = (o) => `<button class="item ${o.cls || ''}" ${o.attr || ''}><span class="ico ${o.ret ? 'ret' : ''}">${o.ret || I(o.icone || 'info')}</span><span class="tx"><b>${esc(o.nome)}</b>${o.sub ? `<small>${esc(o.sub)}</small>` : ''}</span>${o.lado != null ? `<span class="lado">${o.lado}</span>` : ''}</button>`;
function ligarAcoes(lista, attr = 'data-ac') { document.querySelectorAll(`[${attr}]`).forEach(b => b.onclick = () => { AE.som.clique(); const a = lista[+b.getAttribute(attr)]; if (a.trava) return UI.travado(a.trava); if (a.bloq) return toast(a.bloq); UI.acao(a.fn); }); }

/* ---------- carreira ---------- */
function folhaCarreira() {
  let h = '', acoes = [];
  const push = a => { acoes.push(a); return acoes.length - 1; };
  // estudos
  const esc1 = AE.acoesEscola(S);
  const edu = S.edu.estudando ? (() => { const e = S.edu.estudando, c = D.cursoPorId(e.curso); return `<div class="cartao-info"><b>${esc(c ? c.nome : e.tipo === 'mestrado' ? 'Mestrado' : 'Doutorado')}</b><div class="kv"><span>Ano</span><b>${e.ano + 1} de ${e.total}</b></div><div class="kv"><span>Nota</span><b>${Math.round(e.nota)}</b></div><div class="barrinha"><i style="width:${e.nota}%"></i></div></div>`; })()
    : S.edu.escola ? `<div class="cartao-info"><b>${AE.escolaTxt(S)}</b><div class="kv"><span>Nota</span><b>${Math.round(S.edu.nota)}</b></div><div class="barrinha"><i style="width:${S.edu.nota}%"></i></div></div>` : '';
  h += `<div class="secao">Estudos · ${D.niveisEdu[S.edu.nivel]}${S.edu.formados.length ? ' · ' + S.edu.formados.map(f => (D.cursoPorId(f) || {}).nome).join(', ') : ''}</div>${edu}`;
  h += esc1.map(a => item({ nome: a.nome, icone: a.icone, attr: `data-ac="${push(a)}"`, lado: I('seguir') })).join('');
  if (S.prisao) h += `<div class="cartao-info"><b>Você está na prisão</b><small style="color:var(--mudo)">Faltam ${S.prisao.anos} ${S.prisao.anos === 1 ? 'ano' : 'anos'} por ${esc(S.prisao.crime)}. Veja as Atividades para o que dá para fazer aqui dentro.</small></div>`;
  // trabalho atual
  if (S.trab) {
    const c = D.carreiraPorId(S.trab.id);
    h += `<div class="secao">Trabalho</div><div class="cartao-info"><b>${esc(AE.cargo(S))}</b><div class="kv"><span>Salário</span><b>${reais(AE.salario(S))} por ano</b></div><div class="kv"><span>Tempo no cargo</span><b>${S.trab.anos} ${S.trab.anos === 1 ? 'ano' : 'anos'}</b></div><div class="kv"><span>Desempenho</span><b>${Math.round(S.trab.desemp)}%</b></div><div class="barrinha"><i style="width:${S.trab.desemp}%"></i></div><small style="color:var(--mudo)">Próximo cargo: ${S.trab.nivel < c.niveis.length - 1 ? esc(c.niveis[S.trab.nivel + 1][0]) : 'você está no topo'}</small></div>`;
    h += AE.acoesTrabalho(S).map(a => item({ nome: a.nome, icone: a.icone, attr: `data-ac="${push(a)}"`, lado: I('seguir') })).join('');
  }
  if (S.mp) { h += `<div class="secao">Meio período</div>` + item({ nome: S.mp.nome, sub: reais(S.mp.sal) + ' por ano', icone: 'relogio', attr: `data-ac="${push({ fn: S => { const n = S.mp.nome; S.mp = null; return 'Saiu do trabalho de ' + n + '.'; } })}"`, lado: 'Sair' }); }
  if (S.apos) h += `<div class="cartao-info"><b>Aposentad${AE.pv(S, 'o', 'a')}</b><div class="kv"><span>Aposentadoria</span><b>${reais(S.pensao)} por ano</b></div></div>`;
  // vagas
  if (!S.prisao && S.idade >= 12) {
    if (S.idade >= 14 && !S.mp && (!S.trab || S.idade < 18)) {
      h += `<div class="secao">Meio período</div>` + D.meioPeriodo.map(mp => { const ok = !mp.req || mp.req(S); return item({ nome: mp.nome, sub: reais(mp.sal) + ' por ano', icone: 'relogio', cls: ok ? '' : 'trancado', attr: `data-ac="${push(ok ? { fn: S => { if (S.idade >= 18 && S.trab) return 'Você já tem um emprego.'; S.mp = { ...mp, anos: 0 }; AE.log(S, `Começou a trabalhar como ${mp.nome}.`, 'marco'); return bom2('Contratad' + AE.pv(S, 'o', 'a') + '!'); } } : { bloq: 'Você não tem o perfil para essa vaga.' })}"`, lado: ok ? I('seguir') : I('cadeado') }); }).join('');
    }
    const lista = D.carreiras.filter(c => !c.semVaga && (!c.req.local || c.req.local.includes(S.local) || true)).map(c => ({ c, falta: AE.requisitos(S, c) }))
      .sort((a, b) => (a.falta.length > 0) - (b.falta.length > 0) || (b.c.id === S.sonho) - (a.c.id === S.sonho) || a.c.area.localeCompare(b.c.area));
    h += `<div class="secao">Vagas de emprego</div>`;
    h += lista.map(({ c, falta }) => item({ nome: c.niveis[0][0], sub: falta.length ? 'Falta: ' + falta.slice(0, 3).join(', ') : `${c.area} · chega até ${c.niveis[c.niveis.length - 1][0]}`, icone: c.icone, cls: (falta.length ? 'trancado ' : '') + (S.sonho === c.id ? 'dest' : ''), attr: `data-ac="${push(falta.length ? { bloq: 'Falta: ' + falta.join(', ') } : { fn: S => AE.candidatar(S, c.id) })}"`, lado: falta.length ? I('cadeado') : reais(c.niveis[0][1]) })).join('');
    const esp = D.carreiras.filter(c => c.semVaga && c.id !== 'realeza');
    h += `<div class="cartao-info"><small style="color:var(--mudo)">Outros caminhos: ${esp.map(c => c.area).join(', ')}. Facções em Atividades, BOPE pela carta para quem é da PM, empresas em Atividades e política começando como Assessor parlamentar.</small></div>`;
  }
  abrirFolha('Carreira', h);
  ligarAcoes(acoes);
}
const bom2 = t => [t, 'bom'];

/* ---------- bens ---------- */
function folhaBens() {
  let h = '', ac = [];
  const push = a => { ac.push(a); return ac.length - 1; };
  h += `<div class="cartao-info"><div class="kv"><span>Dinheiro</span><b class="din ${S.din < 0 ? 'neg' : ''}">${reais(S.din)}</b></div>${S.divida ? `<div class="kv"><span>Dívidas</span><b style="color:var(--ruim)">${reais(S.divida)}</b></div>` : ''}${S.invest ? `<div class="kv"><span>Investido</span><b>${reais(S.invest)}</b></div>` : ''}<div class="kv"><span>Patrimônio total</span><b>${reais(AE.patrimonio(S))}</b></div><div class="kv"><span>Custo de vida por ano</span><b>${reais(AE.custoDeVida(S))}</b></div><div class="kv"><span>Moradia</span><b>${esc(AE.moradiaTxt(S))}</b></div></div>`;
  if (S.bens.length) {
    h += `<div class="secao">Seus bens</div>`;
    h += S.bens.map(b => item({ nome: b.nome, sub: `Vale ${reais(b.valor)}${b.parcelas ? ` · faltam ${b.parcelas} parcelas de ${reais(b.parcela)}` : ''}${S.moradia === b.id ? ' · você mora aqui' : ''}`, icone: b.tipo === 'imovel' ? 'casa' : b.tipo === 'barco' ? 'barco' : b.tipo === 'aviao' ? 'aviao' : b.tipo === 'joia' ? 'diamante' : 'carro', attr: `data-ac="${push({ fn: S => AE.P(`O que fazer com ${b.nome}?`, [...(b.tipo === 'imovel' && S.moradia !== b.id ? [['Morar aqui', S => { AE.mudarPara(S, b); return 'Mudança feita. Caixas por todo lado.'; }]] : []), ['Vender por ' + reais(Math.round(b.valor * .92) - (b.parcelas ? b.parcela * b.parcelas : 0)), S => { AE.vender(S, b); return ['Vendido!', 'bom']; }], ['Deixar como está', S => null]]) })}"`, lado: I('seguir') })).join('');
  }
  if (S.idade >= 18 && !S.prisao) {
    const comprar = (it, tipo) => ({ fn: S => AE.P(`${it.nome} custa ${reais(it.preco)}${it.custo ? ` e ${reais(it.custo)} por ano de manutenção` : ''}.`, [
      ['Comprar à vista', S => { const e = AE.comprar(S, tipo, it); if (e) return e; return tipo === 'imovel' ? morarPergunta(S) : ['Comprado!', 'bom']; }],
      ...(tipo === 'imovel' ? [['Financiar (20% de entrada)', S => { const e = AE.comprar(S, tipo, it, true); if (e) return e; return morarPergunta(S); }]] : []),
      ['Desistir', S => null]]) });
    const grupo = (titulo, lista, tipo) => `<div class="secao">${titulo}</div>` + lista.map(it => item({ nome: it.nome, sub: reais(it.preco) + (it.local ? ' · ' + D.localPorId(it.local).nome : ''), icone: tipo === 'imovel' ? 'casa' : tipo === 'joia' ? 'diamante' : it.tipo === 'barco' ? 'barco' : it.tipo === 'aviao' ? 'aviao' : 'carro', cls: S.din < (tipo === 'imovel' ? it.preco * .2 : it.preco) ? 'trancado' : '', attr: `data-ac="${push(comprar(it, tipo))}"`, lado: I('seguir') })).join('');
    const imo = D.imoveis.slice().sort((a, b) => a.preco - b.preco);
    h += grupo('Comprar casa', imo, 'imovel') + grupo('Comprar veículo', D.veiculos, 'veiculo') + grupo('Comprar joias e coleções', D.joias, 'joia');
  } else if (S.idade < 18) h += `<div class="cartao-info"><small style="color:var(--mudo)">Com 18 anos você pode comprar casas, carros e muito mais.</small></div>`;
  abrirFolha('Bens', h);
  ligarAcoes(ac);
}
function morarPergunta(S) { const b = S.bens[S.bens.length - 1]; return AE.P(`Comprou ${b.nome}! Quer se mudar para lá agora?`, [['Sim, mudar agora', S => { AE.mudarPara(S, b); return ['Casa nova!', 'bom']; }], ['Não, só guardar como investimento', S => 'Guardou o imóvel.']]); }

/* ---------- relações ---------- */
function folhaRelacoes() {
  const grupos = [['Família', ['mae', 'pai', 'irmao', 'avo']], ['Amor', ['namoro', 'noivo', 'conjuge']], ['Filhos e netos', ['filho', 'neto']], ['Amigos', ['amigo']], ['Colegas e inimigos', ['colega', 'inimigo']], ['Ex', ['ex']]];
  let h = '';
  for (const [t, rels] of grupos) {
    const ps = S.pessoas.filter(p => rels.includes(p.rel) && (p.vivo || ['mae', 'pai', 'conjuge', 'filho', 'irmao'].includes(p.rel)));
    if (!ps.length) continue;
    h += `<div class="secao">${t}</div>` + ps.map(p => item({ nome: `${p.nome} ${p.sobrenome}`, sub: `${AE.relNome(p)} · ${p.vivo ? p.idade + ' anos' : 'faleceu'}`, ret: retPessoa(p), attr: `data-p="${p.id}"`, lado: p.vivo ? `<span class="barrinha" style="display:block;width:60px"><i style="width:${p.afeto}%"></i></span>` : I('lapide') })).join('');
  }
  if (S.pets.some(p => p.vivo)) h += `<div class="secao">Bichos</div>` + S.pets.filter(p => p.vivo).map(p => item({ nome: p.nome, sub: `${p.especie} · ${p.idade} ${p.idade === 1 ? 'ano' : 'anos'}`, ret: AE.retratoPet(p.tipo, p.cor), attr: `data-pet="${p.id}"`, lado: I('seguir') })).join('');
  if (!h) h = `<div class="cartao-info">Ninguém por aqui ainda.</div>`;
  abrirFolha('Relações', h);
  document.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { AE.som.clique(); folhaPessoa(AE.pessoa(S, b.dataset.p)); });
  document.querySelectorAll('[data-pet]').forEach(b => b.onclick = () => { AE.som.clique(); folhaPet(S.pets.find(x => x.id === b.dataset.pet)); });
}
function folhaPessoa(p) {
  const acs = AE.acoesPessoa(S, p);
  let h = `<div class="pessoa-cab"><div class="ret">${retPessoa(p)}</div><div><h3 class="serif">${esc(p.nome)} ${esc(p.sobrenome)}</h3><div style="color:var(--mudo)">${AE.relNome(p)} · ${p.vivo ? p.idade + ' anos' : 'faleceu aos ' + p.idade}</div>${p.emprego ? `<div style="color:var(--mudo)">${esc(p.emprego)}</div>` : ''}</div></div>`;
  if (p.vivo) h += `<div class="cartao-info"><div class="kv"><span>Relação</span><b>${Math.round(p.afeto)}%</b></div><div class="barrinha"><i style="width:${p.afeto}%"></i></div></div>`;
  h += acs.map((a, i) => item({ nome: a.nome, sub: a.sub, icone: a.icone, attr: `data-ac="${i}"`, lado: I('seguir') })).join('');
  abrirFolha(AE.relNome(p), h, folhaRelacoes);
  ligarAcoes(acs);
}
function folhaPet(p) {
  const acs = [
    { nome: 'Brincar', icone: 'bola', fn: S => { p.afeto = clamp(p.afeto + 8, 0, 100); AE.mod(S, { fel: 3 }); return `${p.nome} ficou feliz da vida.`; } },
    { nome: 'Levar ao veterinário', icone: 'cruz', fn: S => { AE.mod(S, { din: -300 }); p.vidaMax += 1; return `${p.nome} está saudável.`; } },
    { nome: 'Doar para outra família', icone: 'porta', fn: S => { S.pets.splice(S.pets.indexOf(p), 1); AE.mod(S, { fel: -6 }); return `${p.nome} foi para uma nova casa.`; } }
  ];
  abrirFolha(p.nome, `<div class="pessoa-cab"><div class="ret">${AE.retratoPet(p.tipo, p.cor)}</div><div><h3 class="serif">${esc(p.nome)}</h3><div style="color:var(--mudo)">${esc(p.especie)} · ${p.idade} ${p.idade === 1 ? 'ano' : 'anos'}</div></div></div>` + acs.map((a, i) => item({ nome: a.nome, icone: a.icone, attr: `data-ac="${i}"`, lado: I('seguir') })).join(''), folhaRelacoes);
  ligarAcoes(acs);
}

/* ---------- atividades ---------- */
function folhaAtividades() {
  let h = '', ac = [];
  const push = a => { ac.push(a); return ac.length - 1; };
  if (S.prisao) {
    const pr = [
      { nome: 'Malhar no pátio', icone: 'haltere', fn: S => { AE.mod(S, { sau: 4, esporte: 2 }); return 'Flexões até o braço tremer.'; } },
      { nome: 'Ler na biblioteca da prisão', icone: 'livro', fn: S => { AE.mod(S, { int: 3 }); return 'Leu um livro inteiro de filosofia.'; } },
      { nome: 'Fazer amizade com um detento', icone: 'pessoas', fn: S => { const p = AE.novoAmigo(S, { idade: S.idade + ri(-8, 20) }); return `${p.nome} agora é seu parceiro de cela.`; } },
      { nome: 'Pedir liberdade condicional', icone: 'balanca', fn: S => { if (S.prisao.anos <= S.prisao.total / 2 && chance(.25 + S.karma / 300)) { S.prisao.anos = 0; S.prisao = null; AE.mod(S, { fel: 12 }); return ['Condicional aprovada! Você está livre.', 'bom']; } return 'O juiz negou o pedido.'; } },
      { nome: 'Tentar fugir', icone: 'sair', fn: S => AE.mini({ tipo: 'obstaculos', skin: 'fuga', titulo: 'Fuga da prisão', dif: .7, icone: 'grade', auto: S.st.sau / 160 }, (S, r) => { if (r.passou) { S.prisao = null; AE.conta1(S, 'fugas'); S.flags.foragido = true; AE.mod(S, { fel: 15 }); return ['Você pulou o muro e sumiu na noite!', 'bom']; } S.prisao.anos += 3; S.prisao.total += 3; return ['Os guardas te pegaram. Mais 3 anos.', 'ruim']; }) },
      { nome: 'Trabalhar na lavanderia', icone: 'folha', fn: S => { S.prisao.anos = Math.max(1, S.prisao.anos - (chance(.3) ? 1 : 0)); AE.mod(S, { din: 300 }); return 'Bom comportamento conta pontos.'; } }
    ];
    h = `<div class="secao">Na prisão</div>` + pr.map(a => item({ nome: a.nome, icone: a.icone, attr: `data-ac="${push(a)}"`, lado: I('seguir') })).join('');
  } else {
    const grupos = {};
    for (const a of AE.ATIVIDADES) { if (S.idade < a.idade[0] || S.idade > a.idade[1]) continue; if (a.c && !a.c(S)) continue; (grupos[a.grupo] = grupos[a.grupo] || []).push(a); }
    for (const g in grupos) h += `<div class="secao">${g}</div>` + grupos[g].map(a => item({ nome: a.nome, icone: a.icone, attr: `data-ac="${push(a)}"`, lado: I('seguir') })).join('');
    if (!h) h = `<div class="cartao-info">Você ainda é muito pequen${AE.pv(S, 'o', 'a')}. Volte daqui a alguns anos.</div>`;
  }
  abrirFolha('Atividades', h);
  ligarAcoes(ac);
}

/* ---------- menu ---------- */
function folhaMenu() {
  const ac = [
    { nome: 'Segunda chance', sub: S.segunda ? 'Desfaz o último ano (uma vez por vida)' : 'Já usada nesta vida', icone: 'voltar', trava: AE.pode('segunda') ? null : 'segunda', fn: S => { if (!S.segunda || !S.snap.length) return 'Não dá para usar agora.'; voltarAno(1); S.segunda = 0; return ['Você voltou um ano no tempo.', 'bom']; } },
    { nome: 'Máquina do tempo', sub: 'Volte até 6 anos', icone: 'ampulheta', trava: AE.pode('tempo') ? null : 'tempo', fn: S => maquinaTempo() },
    { nome: 'Modo Deus', sub: 'Mude atributos e habilidades', icone: 'varinha', trava: AE.pode('deus') ? null : 'deus', fn: S => { setTimeout(modoDeus, 50); return null; } },
    { nome: 'Habilidades, idiomas e países', sub: AE.talentoNome(S.talento) && S.talentoRevelado ? 'Talento: ' + AE.talentoNome(S.talento) + (S.talento2 ? ' e ' + AE.talentoNome(S.talento2) : '') : 'Talento ainda escondido', icone: 'trofeu', fn: S => { setTimeout(folhaHabilidades, 50); return null; } },
    { nome: 'Livro de finais', icone: 'livro', fn: S => { setTimeout(UI.livro, 50); return null; } },
    { nome: AE.som.ligado ? 'Desligar o som' : 'Ligar o som', icone: AE.som.ligado ? 'somOff' : 'somOn', fn: S => { AE.som.alternar(); return null; } },
    { nome: 'Salvar e voltar ao início', icone: 'sair', fn: S => { AE.salvo.gravarVida(S); setTimeout(UI.inicio, 50); return null; } }
  ];
  abrirFolha('Menu', `<div class="cartao-info"><div class="kv"><span>Geração</span><b>${S.geracao}</b></div><div class="kv"><span>Plano</span>${seloPlano()}</div></div>` + ac.map((a, i) => item({ nome: a.nome, sub: a.sub, icone: a.icone, attr: `data-ac="${i}"`, lado: a.trava ? seloRec(a.trava) : I('seguir') })).join(''));
  ligarAcoes(ac);
}
function folhaHabilidades() {
  const tal = [S.talento, S.talento2].filter(Boolean).map(t => D.talentos.find(x => x.id === t));
  abrirFolha('Habilidades', `${S.talentoRevelado ? tal.map(t => `<div class="cartao-info"><b>${I(t.icone)} Talento: ${t.nome}</b><small style="color:var(--mudo)">${t.desc}</small></div>`).join('') : '<div class="cartao-info"><small>Seu talento aparece aos 7 anos.</small></div>'}
    <div class="cartao-info">${Object.entries(D.habilidades).map(([k, n]) => `<div class="kv"><span>${n}</span><b>${Math.round(S.hab[k])}</b></div><div class="barrinha"><i style="width:${S.hab[k]}%"></i></div>`).join('')}</div>
    <div class="cartao-info"><div class="kv"><span>Fama</span><b>${Math.round(S.fama)}</b></div><div class="kv"><span>Seguidores</span><b>${fmt(S.seg)}</b></div><div class="kv"><span>Ficha criminal</span><b>${S.ficha ? S.ficha + ' ' + (S.ficha > 1 ? 'crimes' : 'crime') : 'Limpa'}</b></div><div class="kv"><span>Escolaridade</span><b>${D.niveisEdu[S.edu.nivel]}</b></div><div class="kv"><span>Carteira de motorista</span><b>${S.lic.carro ? 'Sim' : 'Não'}</b></div><div class="kv"><span>Idiomas</span><b>${(S.idiomas || ['pt']).map(l => D.idiomas[l]).join(', ')}</b></div><div class="kv"><span>Países onde morou</span><b>${(S.paisesMorou || [S.pais]).map(p => D.paisPorId(p).nome).join(', ')}</b></div>${S.ilegal ? '<div class="kv"><span>Situação</span><b style="color:var(--ruim)">Sem documentos</b></div>' : ''}</div>`);
}
function voltarAno(n) {
  const alvo = S.snap[S.snap.length - n]; if (!alvo) return false;
  const snaps = S.snap.slice(0, S.snap.length - n);
  const novo = JSON.parse(alvo); novo.snap = snaps; novo.segunda = S.segunda;
  S = AE.S = novo;
  AE.log(S, 'Você voltou no tempo.', 'marco');
  renderDiario(); UI.atualizar(); AE.gravar();
  return true;
}
function maquinaTempo() {
  if (!S.snap.length) return 'Ainda não há anos para voltar.';
  return AE.P('Para qual idade você quer voltar?', S.snap.map((sn, i) => { const idade = JSON.parse(sn).idade; return [`Voltar para os ${idade} anos`, () => { voltarAno(S.snap.length - i); return ['A máquina do tempo funcionou.', 'bom']; }]; }).reverse().concat([['Cancelar', () => null]]));
}
UI.maquinaTempo = maquinaTempo;
function modoDeus() {
  const campos = [['fel', 'Felicidade'], ['sau', 'Saúde'], ['int', 'Inteligência'], ['apa', 'Aparência']];
  abrirFolha('Modo Deus', `<div class="cartao-info">${campos.map(([k, n]) => `<label class="kv"><span>${n}</span><b id="dv${k}">${S.st[k]}</b></label><input type="range" min="0" max="100" value="${S.st[k]}" data-st="${k}">`).join('')}</div>
    <div class="cartao-info">${Object.entries(D.habilidades).map(([k, n]) => `<label class="kv"><span>${n}</span><b id="dh${k}">${Math.round(S.hab[k])}</b></label><input type="range" min="0" max="100" value="${Math.round(S.hab[k])}" data-hab="${k}">`).join('')}</div>`);
  document.querySelectorAll('[data-st]').forEach(r => r.oninput = () => { S.st[r.dataset.st] = +r.value; $('dv' + r.dataset.st).textContent = r.value; UI.atualizar(); AE.gravar(); });
  document.querySelectorAll('[data-hab]').forEach(r => r.oninput = () => { S.hab[r.dataset.hab] = +r.value; $('dh' + r.dataset.hab).textContent = r.value; AE.gravar(); });
}

/* ======================= MORTE E FINAL ======================= */
UI.morte = function () {
  tela('morte');
  AE.som.morte();
  const f = S.fim || AE.calcularFinal(S);
  const total = D.totalFinais(), achados = Object.keys(AE.salvo.finais()).length;
  const filhos = AE.vivos(S, ['filho']);
  const maior = S.historico.length ? S.historico[S.historico.length - 1] : 'Nenhum';
  $('morte').innerHTML = `
    <div class="ret">${retEu({ fundo: '#e8dfd0' })}</div>
    <div style="color:var(--mudo);font-weight:700">${esc(S.nome)} ${esc(S.sobrenome)} · ${S.idade} anos</div>
    <div class="final-cartao">${f.novo ? '<span class="carimbo">Final novo</span>' : ''}<div class="sub">${f.raro ? 'Final raro' : 'Final'}</div><h1 class="serif">${esc(f.titulo)}</h1>${f.sub ? `<div class="sub">${esc(f.sub)}</div>` : ''}<p>${esc(f.texto)}</p></div>
    <div class="resumo"><div><small>Patrimônio</small><b>${reais(AE.patrimonio(S))}</b></div><div><small>Último cargo</small><b>${esc(maior)}</b></div><div><small>Filhos</small><b>${S.cont.filhos || 0}</b></div><div><small>Finais descobertos</small><b>${fmt(achados)} de ${fmt(total)}</b></div></div>
    ${filhos.length ? `<button class="bt-princ" id="mFilho">${I('pessoas')}Continuar como ${filhos.length > 1 ? 'um dos filhos' : filhos[0].nome}</button>` : ''}
    <button class="${filhos.length ? 'bt-sec' : 'bt-princ'}" id="mNova">${I('bebe')}Nova vida</button>
    <button class="bt-sec" id="mTempo">${I('ampulheta')}Voltar no tempo ${AE.pode('tempo') ? '' : seloRec('tempo')}</button>
    <button class="bt-sec" id="mLivro">${I('livro')}Livro de finais</button>
    <button class="bt-sec" id="mInicio">${I('casa')}Início</button>`;
  if (f.novo) setTimeout(() => AE.som.final(), 1600);
  AE.salvo.gravarVida(S);
  if ($('mFilho')) $('mFilho').onclick = () => { AE.som.clique(); if (filhos.length === 1) return seguirFilho(filhos[0]); abrirFolha('Continuar como', filhos.map(fi => item({ nome: fi.nome + ' ' + fi.sobrenome, sub: fi.idade + ' anos', ret: retPessoa(fi), attr: `data-f="${fi.id}"`, lado: I('seguir') })).join('')); document.querySelectorAll('[data-f]').forEach(b => b.onclick = () => seguirFilho(AE.pessoa(S, b.dataset.f))); };
  $('mNova').onclick = () => { AE.som.clique(); AE.salvo.apagarVida(S.id); UI.novaVidaComVaga(() => UI.criar()); };
  $('mTempo').onclick = () => { AE.som.clique(); if (!AE.pode('tempo')) return UI.travado('tempo'); if (!S.snap.length) return toast('Não há anos guardados.'); tela('jogo'); montarNav(); const r = maquinaTempo(); resolver(r, () => { if (!S.vivo) UI.morte(); else { renderDiario(); UI.atualizar(); } }); };
  $('mLivro').onclick = () => { AE.som.clique(); UI.livro(); };
  $('mInicio').onclick = () => { AE.som.clique(); UI.inicio(); };
};
function seguirFilho(fi) { const N = AE.continuarComo(S, fi.id); if (!N) return; AE.salvo.apagarVida(S.id); N.id = AE.u.uid(); UI.jogar(N); }

/* ======================= LIVRO DE FINAIS ======================= */
UI.livro = function () {
  const F = AE.salvo.finais(), total = D.totalFinais(), n = Object.keys(F).length;
  const porArq = {}; for (const id in F) { const a = F[id].arq; if (!F[id].raro) porArq[a] = (porArq[a] || 0) + 1; }
  const porComb = D.causas.length * D.fases.length;
  let h = `<div class="cartao-info"><div class="kv"><span>Descobertos</span><b>${fmt(n)} de ${fmt(total)}</b></div><div class="barrinha"><i style="width:${Math.max(1, n / total * 100)}%"></i></div><small style="color:var(--mudo)">Cada final junta o tipo de vida que você levou, como ela terminou e em que fase da vida. Mais os ${D.finaisRaros.length} finais raros.</small></div>`;
  h += `<div class="secao">Finais raros</div><div class="grade-fin">${D.finaisRaros.map(r => F[r.id] ? `<div class="fin"><b>${esc(r.titulo)}</b><small>${esc(r.texto)}</small></div>` : `<div class="fin vazio"><b>???</b><small>${AE.pode('dicas') ? 'Dica: ' + esc(r.texto) : 'Ainda não descoberto'}</small></div>`).join('')}</div>`;
  if (!AE.pode('dicas')) h += `<button class="bt-sec" id="lDicas">${I('cadeado')}Ver dicas dos finais (Pro Max)</button>`;
  h += `<div class="secao">Tipos de vida</div><div class="grade-fin">${D.arquetipos.map(a => `<div class="fin ${porArq[a.id] ? '' : 'vazio'}"><b>${porArq[a.id] ? esc(a.titulo) : '???'}</b><small>${porArq[a.id] || 0} de ${porComb}${AE.pode('dicas') && !porArq[a.id] ? ' · ' + esc(a.frase) : ''}</small></div>`).join('')}</div>`;
  const rec = Object.entries(F).sort((a, b) => b[1].quando - a[1].quando).slice(0, 12);
  if (rec.length) h += `<div class="secao">Últimos descobertos</div>` + rec.map(([id, v]) => { const p = id.split('.'); const c = D.causas.find(x => x.id === p[1]), fa = D.fases.find(x => x.id === p[2]); return item({ nome: v.titulo, sub: v.raro ? 'Final raro' : `${c ? c.nome : ''}, ${fa ? fa.nome : ''}`, icone: v.raro ? 'estrela' : 'lapide', lado: v.vezes > 1 ? v.vezes + 'x' : '' }); }).join('');
  abrirFolha('Livro de finais', h);
  if ($('lDicas')) $('lDicas').onclick = () => UI.travado('dicas');
};

/* ======================= COMEÇO ======================= */
function iniciar() {
  const atual = AE.salvo.atual(), vidas = AE.salvo.vidas();
  document.addEventListener('pointerdown', () => AE.som.iniciar(), { once: true });
  window.addEventListener('pagehide', () => { if (AE.S) AE.salvo.gravarVida(AE.S); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && AE.S) AE.salvo.gravarVida(AE.S); });
  window.arcadiaVoltar = () => { if ($('camada').innerHTML) { fecharFolha(); return true; } return false; };
  UI.inicio();
  try { AE.avisar('pronto'); } catch (e) {}
}
// salva a data em que cada vida foi mexida por último
const gravarOrig = AE.salvo.gravarVida;
AE.salvo.gravarVida = S => { if (S) S.salvoEm = Date.now(); gravarOrig(S); };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
