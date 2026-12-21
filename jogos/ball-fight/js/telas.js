/* =====================================================================
   BALL FIGHT · telas: menus, coleção, baús, ranking, partidas (bot,
   sandbox, multiplayer, ranqueada, amigo), HUD e o laço principal.
   ===================================================================== */
(function () {
'use strict';
const BF = window.BF, R = BF.Render, N = BF.Rede;
const { $, $$ } = BF;
const { esc, fmt, pick, clamp, hoje, rnd } = BF.u;

/* ---------------- ícones desenhados (SVG) ---------------- */
const IC = {
  seta: '<path d="M4 12h14M12 5l7 7-7 7"/>', onda: '<path d="M3 13a9 9 0 0 1 18 0"/><path d="M7 13a5 5 0 0 1 10 0"/><circle cx="12" cy="13" r="1.2"/>',
  flecha: '<path d="M4 20L19 5"/><path d="M13 4h7v7"/><path d="M4 20l1.5-5M4 20l5-1.5"/>', estrela: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  tornado: '<path d="M3 5h18M5 9h14M8 13h9M10 17h6M12 21h2"/>', serra: '<circle cx="12" cy="12" r="5"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
  ninja: '<path d="M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/><circle cx="12" cy="12" r="1.5"/>', olho: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  martelo: '<path d="M13 3l8 8-3 3-8-8z"/><path d="M11.5 8.5L3 17l4 4 8.5-8.5"/>', punho: '<path d="M7 11V6a2 2 0 0 1 4 0v4M11 9V5a2 2 0 0 1 4 0v5M15 9a2 2 0 0 1 4 0v4a8 8 0 0 1-8 8H9a5 5 0 0 1-5-5v-3a2 2 0 0 1 3-1.7"/>',
  bomba: '<circle cx="10" cy="14" r="7"/><path d="M15 9l3-3M18 3l1.5 1.5M21 6l-1.5 1"/>', explosao: '<path d="M12 2l2 6 6-3-3 6 5 2-6 2 3 6-6-3-1 5-2-5-6 3 3-6-6-2 6-2-3-6 6 3z"/>',
  osso: '<path d="M7 17l10-10M5.5 15.5a2 2 0 1 0 3 3 2 2 0 1 0 3-3M18.5 8.5a2 2 0 1 0-3-3 2 2 0 1 0-3 3"/>', pixel: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h3v3h-3zM17 17h3v3h-3z"/>',
  cura: '<circle cx="12" cy="12" r="9"/><path d="M12 7v10M7 12h10"/>', gota: '<path d="M12 3s7 7.5 7 12a7 7 0 0 1-14 0c0-4.5 7-12 7-12z"/>',
  espada: '<path d="M14.5 3.5L21 3l-.5 6.5L10 20l-3-3z"/><path d="M5 15l4 4M3 21l3-3"/>', orbe: '<circle cx="12" cy="12" r="5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  fogo: '<path d="M12 22c4 0 7-3 7-7 0-5-5-7-4-12-3 1-6 5-6 8-1-1-2-2-2-4-2 2-2 5-2 8 0 4 3 7 7 7z"/>', feixe: '<circle cx="5" cy="12" r="3"/><path d="M8 12h14M8 9l14-2M8 15l14 2"/>',
  gelo: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 4l3 3 3-3M9 20l3-3 3 3"/>', raio: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  garra: '<path d="M6 21c0-7 2-13 6-18M11 21c0-6 2-11 6-15M16 21c0-4 1-8 4-11"/>', morcego: '<path d="M2 9c3 0 4 2 5 4 1-2 3-3 5-3s4 1 5 3c1-2 2-4 5-4-1 4-3 8-7 9l-3-2-3 2c-4-1-6-5-7-9z"/>',
  lua: '<path d="M20 15A8 8 0 1 1 9 4a7 7 0 0 0 11 11z"/>', missil: '<path d="M14 4l6 0 0 6-9 9-6-6z"/><path d="M5 13l-2 6 6-2M9 15l-3 3"/>',
  escudo: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>', asas: '<path d="M12 12C9 6 5 5 2 6c1 4 4 7 10 6zM12 12c3-6 7-7 10-6-1 4-4 7-10 6z"/><path d="M12 12v8"/>',
  meteoro: '<circle cx="15" cy="15" r="5"/><path d="M3 3l8 8M7 3l6 6M3 7l6 6"/>', lanca: '<path d="M4 20L17 7"/><path d="M15 3l6 0 0 6-4-2z"/>',
  pilar: '<path d="M9 2h6v16H9z"/><path d="M5 22h14M7 18h10"/>', buraco: '<circle cx="12" cy="12" r="3"/><path d="M12 3a9 9 0 0 1 9 9M21 12a9 9 0 0 1-9 9M12 21a9 9 0 0 1-9-9M3 12a9 9 0 0 1 9-9"/>',
  portal: '<ellipse cx="12" cy="12" rx="6" ry="9"/><ellipse cx="12" cy="12" rx="2.5" ry="5"/>', tempo: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  espelho: '<path d="M12 2l7 10-7 10-7-10z"/><path d="M9 9l2-2"/>', prisma: '<path d="M12 3l8 16H4z"/><path d="M20 12h3M19.5 15.5l2.5 1.5M19.5 8.5l2.5-1.5"/>',
  tentaculo: '<path d="M6 21c0-6 6-6 6-11a3 3 0 0 0-6 0"/><path d="M12 21c0-5 6-5 6-9"/>', pena: '<path d="M20 4C10 4 6 10 5 19l2-1c1-6 5-9 9-10-3 0-5 1-7 3 2-4 6-6 11-7z"/><path d="M5 19l-1 2"/>',
  sol: '<circle cx="12" cy="12" r="4.5"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
  coroa: '<path d="M3 18h18M4 18L3 7l5 4 4-7 4 7 5-4-1 11"/>',
  // interface
  play: '<path d="M7 4l13 8-13 8z" fill="currentColor"/>', voltar: '<path d="M15 5l-7 7 7 7"/>', engrenagem: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
  colecao: '<circle cx="7" cy="7" r="3.5"/><circle cx="17" cy="7" r="3.5"/><circle cx="7" cy="17" r="3.5"/><circle cx="17" cy="17" r="3.5"/>', bau: '<path d="M3 10h18v10H3z"/><path d="M3 10a9 5 0 0 1 18 0"/><path d="M10 12h4v3h-4z"/>',
  trofeu: '<path d="M8 3h8v6a4 4 0 0 1-8 0z"/><path d="M8 5H4c0 3 2 5 4 5M16 5h4c0 3-2 5-4 5M12 13v4M8 21h8M9 17h6"/>', bot: '<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01M9 16h6"/><circle cx="12" cy="3" r="1"/>',
  mundo: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>', amigo: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c1-4 4-6 7-6s6 2 7 6"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14c2.5 0 4.5 1.5 5 4.5"/>',
  caixa: '<path d="M3 7l9-4 9 4-9 4z"/><path d="M3 7v10l9 4 9-4V7M12 11v10"/>', pausa: '<path d="M8 5v14M16 5v14"/>', auto: '<path d="M4 12a8 8 0 0 1 14-5l2-2v6h-6l2-2a5 5 0 0 0-9 3"/><path d="M20 12a8 8 0 0 1-14 5l-2 2v-6h6l-2 2a5 5 0 0 0 9-3"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>', mais: '<path d="M12 5v14M5 12h14"/>', copiar: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V5a1 1 0 0 1 1-1h11"/>', cadeado: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  rapido: '<path d="M4 6l8 6-8 6zM12 6l8 6-8 6z"/>', recomecar: '<path d="M4 12a8 8 0 1 0 3-6.2L4 8"/><path d="M4 3v5h5"/>'
};
const icone = (n, est = '') => `<svg class="ic" viewBox="0 0 24 24" style="${est}">${IC[n] || IC.estrela}</svg>`;
function pintarIcones(raiz = document) { raiz.querySelectorAll('svg[data-i]').forEach(s => { s.setAttribute('viewBox', '0 0 24 24'); s.innerHTML = IC[s.dataset.i] || ''; }); }
const MOEDA = '<svg class="moeda" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#ffb703" stroke="#7a4a00" stroke-width="2"/><circle cx="12" cy="12" r="6.5" fill="none" stroke="#ffe36b" stroke-width="2"/><path d="M12 8v8" stroke="#7a4a00" stroke-width="2.4" stroke-linecap="round"/></svg>';
const moedas = n => `<span style="display:inline-flex;align-items:center;gap:5px;font-weight:900">${MOEDA.replace('class="moeda"', 'class="moeda" width="20" height="20"')}${fmt(n)}</span>`;
function toast(t, ms = 2400) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), ms); }
BF.toast = toast;

/* ---------------- navegação ---------------- */
const TELAS = ['inicio', 'modos', 'bot', 'online', 'sandbox', 'colecao', 'baus', 'perfil', 'config'];
let telaAtual = 'inicio';
function ir(id, extra) {
  if (id !== 'online' && telaAtual === 'online') N.fechar();
  telaAtual = id;
  TELAS.forEach(t => $('#' + t).classList.toggle('hide', t !== id));
  BF.som('clique');
  const f = MONTAR[id]; if (f) f(extra);
}
document.addEventListener('click', e => { const b = e.target.closest('[data-ir]'); if (b) ir(b.dataset.ir); });

/* ---------------- estado da partida ---------------- */
let J = null; // partida atual
let demo = null; // luta de fundo do menu
const canvas = $('#cena');
R.iniciar(canvas);

function areaMenu() { const w = innerWidth, h = innerHeight, t = Math.max(w, h) * .95; return { x: (w - t) / 2, y: (h - t) / 2, t }; }
function novoDemo() {
  const lista = BF.LISTA.filter(b => b.raridade !== 'comum'); const a = pick(lista); let b = pick(lista); while (b === a) b = pick(lista);
  demo = BF.novoMundo({ arena: pick(Object.keys(BF.ARENAS).filter(x => x !== 'queda')), bolas: [{ def: a.id, dif: 3 }, { def: b.id, dif: 3 }], modo: 'demo' });
  R.limpar(); R.redimensionar(areaMenu());
}

/* ---------------- telas: montagem ---------------- */
const MONTAR = {};
MONTAR.inicio = () => {
  const D = BF.D, r = BF.rank(D.pr), id = BF.bolaSel(), d = BF.BOLAS[id];
  $('#pMoedas').innerHTML = MOEDA + fmt(D.moedas);
  $('#pRank').innerHTML = BF.emblemaRank(D.pr, 26) + r.nomeCompleto;
  $('#pPlano').innerHTML = BF.temMax() ? '<span class="selo promax">Pro Max</span>' : BF.temPro() ? '<span class="selo pro">Pro</span>' : '';
  $('#vNome').textContent = d.nome;
  $('#vRar').innerHTML = `<span class="selo" style="background:${BF.RARIDADES[d.raridade].cor};color:#111">${BF.RARIDADES[d.raridade].nome}</span> <span class="selo">Nível ${BF.nivel(id)}</span>`;
  const tem = Object.values(BF.BOLAS).filter(b => BF.tem(b.id)).length;
  $('#qBolas').textContent = tem + '/' + BF.LISTA.length;
  const pode = D.bauDiario !== hoje() || D.moedas >= 150;
  $('#qBaus').querySelector('.bolinha')?.remove();
  if (pode) $('#qBaus').insertAdjacentHTML('beforeend', '<span class="bolinha"></span>');
  if (!demo) novoDemo();
};

const MODOS = [
  { id: 'bot', nome: 'Contra bot', desc: 'Cinco dificuldades. Mais difícil, mais moedas.', ico: 'bot', cor: 'linear-gradient(135deg,#5b8cff,#3d3df5)', extra: () => 'até ' + Math.round(180 * BF.multMoedas()) },
  { id: 'casual', nome: 'Multiplayer', desc: 'Luta 1 contra 1 com qualquer pessoa online.', ico: 'mundo', cor: 'linear-gradient(135deg,#21c065,#0d8a7a)', extra: () => Math.round(60 * BF.multMoedas()) + ' por vitória' },
  { id: 'ranqueada', nome: 'Ranqueada', desc: 'Só contra gente da sua liga. Vale pontos de ranking.', ico: 'trofeu', cor: 'linear-gradient(135deg,#ffb703,#fb5607)', extra: () => BF.rank(BF.D.pr).nomeCompleto },
  { id: 'amigo', nome: 'Jogar com amigo', desc: 'Crie uma sala com código e chame quem você quiser.', ico: 'amigo', cor: 'linear-gradient(135deg,#ff4fd8,#8b3dff)', extra: () => '' },
  { id: 'sandbox', nome: 'Sandbox', desc: 'Escolha as bolas e assista elas lutarem sozinhas.', ico: 'caixa', cor: 'linear-gradient(135deg,#3dd6f5,#2c6fd6)', extra: () => BF.temPro() ? 'até 6 bolas' : '' }
];
MONTAR.modos = () => {
  $('#listaModos').innerHTML = MODOS.map(m => `<button class="modo" data-modo="${m.id}"><span class="ico" style="background:${m.cor}">${icone(m.ico)}</span><span><b>${m.nome}</b><small>${m.desc}</small></span><span class="extra">${esc(m.extra())}</span></button>`).join('');
  $$('#listaModos [data-modo]').forEach(b => b.onclick = () => { const m = b.dataset.modo; if (m === 'bot') ir('bot'); else if (m === 'sandbox') ir('sandbox'); else ir('online', m); });
};

const DIFS = [
  { nome: 'Fácil', desc: 'Bots que demoram para usar os poderes.', cor: '#5ef38c', vit: 25, der: 5, rar: ['comum'], hp: 1 },
  { nome: 'Normal', desc: 'Um adversário justo.', cor: '#3dd6f5', vit: 45, der: 8, rar: ['comum', 'raro'], hp: 1 },
  { nome: 'Difícil', desc: 'Bolas raras e épicas, poderes na hora certa.', cor: '#ffd23f', vit: 75, der: 12, rar: ['raro', 'epico'], hp: 1.05 },
  { nome: 'Insano', desc: 'Épicas e lendárias, reação quase instantânea.', cor: '#ff9f1c', vit: 120, der: 18, rar: ['epico', 'lendario'], hp: 1.12 },
  { nome: 'Pesadelo', desc: 'Lendárias e míticas com mais vida e dano.', cor: '#ff4d6d', vit: 180, der: 25, rar: ['lendario', 'mitico'], hp: 1.2, dmg: 1.1 }
];
MONTAR.bot = () => {
  const m = BF.multMoedas();
  $('#listaDif').innerHTML = DIFS.map((d, i) => `<button class="modo" data-d="${i}"><span class="ico" style="background:${d.cor}22;border:2px solid ${d.cor}">${icone('bot', 'color:' + d.cor)}</span><span><b style="color:${d.cor}">${d.nome}</b><small>${d.desc}</small>${BF.D.botVit[i] ? `<small style="color:${d.cor}">${BF.D.botVit[i]} vitórias</small>` : ''}</span><span class="extra">${moedas(Math.round(d.vit * m))}</span></button>`).join('')
    + (BF.nivelPlano() ? '' : `<div class="alerta">Com o plano Pro você ganha 50% a mais de moedas. Com o Pro Max, o dobro. <button style="text-decoration:underline;font-weight:800" id="verPlanos1">Ver planos</button></div>`);
  $$('#listaDif [data-d]').forEach(b => b.onclick = () => partidaBot(+b.dataset.d));
  const vp = $('#verPlanos1'); if (vp) vp.onclick = BF.abrirPlanos;
};

/* ---------------- coleção ---------------- */
let filtroCol = 'todas', modoEscolha = null;
MONTAR.colecao = (escolha) => {
  modoEscolha = escolha || null;
  $('#colTitulo').textContent = modoEscolha ? 'Escolha uma bola' : 'Bolas';
  $('#voltarColecao').dataset.ir = modoEscolha ? 'sandbox' : 'inicio';
  const tem = BF.LISTA.filter(b => BF.tem(b.id)).length;
  const F = [['todas', 'Todas ' + tem + '/' + BF.LISTA.length], ['minhas', 'Minhas'], ...Object.entries(BF.RARIDADES).map(([k, v]) => [k, v.nome])];
  $('#filtroCol').innerHTML = F.map(([k, n]) => `<button class="${k === filtroCol ? 'on' : ''}" data-f="${k}">${esc(n)}</button>`).join('');
  $$('#filtroCol button').forEach(b => b.onclick = () => { filtroCol = b.dataset.f; MONTAR.colecao(modoEscolha); });
  const lista = BF.LISTA.filter(b => filtroCol === 'todas' || (filtroCol === 'minhas' ? BF.tem(b.id) : b.raridade === filtroCol)).sort((a, b) => a.ordem - b.ordem);
  const sel = BF.bolaSel();
  $('#grade').innerHTML = lista.map(b => { const t = BF.tem(b.id), rc = BF.RARIDADES[b.raridade].cor; return `<button class="bc ${b.id === sel && !modoEscolha ? 'sel' : ''}" data-b="${b.id}" style="border-color:${t ? rc : 'var(--linha)'}">${t && b.raridade !== 'pro' && b.raridade !== 'promax' ? `<span class="nv">Nv ${BF.nivel(b.id)}</span>` : ''}${b.raridade === 'pro' ? '<span class="tag selo pro">Pro</span>' : b.raridade === 'promax' ? '<span class="tag selo promax">Max</span>' : ''}<canvas data-ret="${b.id}" data-bloq="${t || b.raridade === 'pro' || b.raridade === 'promax' ? '' : 1}"></canvas><b>${t || b.raridade === 'pro' || b.raridade === 'promax' ? esc(b.nome) : '???'}</b></button>`; }).join('');
  requestAnimationFrame(() => $$('#grade canvas').forEach(c => BF.retrato(c, c.dataset.ret, { bloqueada: !!c.dataset.bloq })));
  $$('#grade .bc').forEach(b => b.onclick = () => { BF.som('clique'); if (modoEscolha) { const id = b.dataset.b; if (!podeSandbox(id)) { detalhe(id); return; } modoEscolha(id); ir('sandbox'); } else detalhe(b.dataset.b); });
};
function podeSandbox(id) { return BF.tem(id) || BF.temPro(); }
function detalhe(id) {
  const d = BF.BOLAS[id], t = BF.tem(id), rar = BF.RARIDADES[d.raridade], exc = d.raridade === 'pro' || d.raridade === 'promax';
  const nv = BF.nivel(id), mult = 1 + (nv - 1) * .04;
  let botao;
  if (t) botao = id === BF.bolaSel() ? `<button class="btn cinza" style="width:100%" disabled>Escolhida</button>` : `<button class="btn verde" style="width:100%" id="escolher">Escolher esta bola</button>`;
  else if (exc) botao = `<div class="alerta">Bola exclusiva do plano ${d.raridade === 'pro' ? 'Pro (o Pro Max também libera)' : 'Pro Max'}. Quem tem o plano já recebe ela no nível 5.</div><button class="btn ouro" style="width:100%" id="planos">Ver planos</button>`;
  else botao = `<div class="alerta">Você ainda não tem esta bola. Ela pode sair em baús: ${raridadeEmBaus(d.raridade)}.</div><button class="btn ouro" style="width:100%" id="irBaus">Abrir baús</button>`;
  abrirJanela(`<div class="det-topo"><canvas id="detRet"></canvas><div><h3>${esc(d.nome)}</h3><span class="selo" style="background:${rar.cor};color:#111">${rar.nome}</span> <span class="selo">${esc(d.tema)}</span>${t && !exc ? ` <span class="selo" style="background:#ffd23f;color:#3a2500">Nível ${nv}</span>` : ''}<p class="mudo" style="margin:8px 0 0;font-size:13.5px">${esc(d.desc)}</p></div></div>
  <div class="status"><div><b>${Math.round((d.hp || 100) * mult)}</b>Vida</div><div><b>${(d.vel || 330) >= 350 ? 'Alta' : (d.vel || 330) <= 300 ? 'Baixa' : 'Média'}</b>Velocidade</div><div><b>${d.armas ? d.armas.length : 0}</b>Armas</div></div>
  <div class="pass"><b>Passiva:</b> ${esc(d.passiva)}</div>
  ${d.hab.map(h => `<div class="hab"><span class="hi" style="color:${d.cor}">${icone(h.icone)}</span><span><b>${esc(h.nome)}</b><small>${esc(h.desc)}</small></span><span class="cd">${h.ult ? '<span style="color:#ffd23f">ESPECIAL</span>' : h.cd + ' s'}</span></div>`).join('')}
  <p class="mudo" style="font-size:12px;margin:10px 0">${d.hab.some(h => h.ult) ? 'O especial carrega com o dano que você causa e recebe.' : ''}</p>
  ${botao}`);
  requestAnimationFrame(() => BF.retrato($('#detRet'), id, { bloqueada: !t && !exc }));
  const e = $('#escolher'); if (e) e.onclick = () => { BF.D.sel = id; BF.salvar(); fecharJanela(); BF.som('moeda'); MONTAR.colecao(modoEscolha); };
  const p = $('#planos'); if (p) p.onclick = BF.abrirPlanos;
  const ib = $('#irBaus'); if (ib) ib.onclick = () => { fecharJanela(); ir('baus'); };
}
function raridadeEmBaus(r) { return BF.BAUS.filter(b => b.chances[r] > 0).map(b => `${b.nome} (${String(b.chances[r]).replace('.', ',')}%)`).join(', '); }
function abrirJanela(html) { $('#janelaCorpo').innerHTML = html; $('#janela').classList.remove('hide'); }
function fecharJanela() { $('#janela').classList.add('hide'); }
$('#janela').addEventListener('click', e => { if (e.target.id === 'janela') fecharJanela(); });

/* ---------------- baús ---------------- */
function arteBau(c1, c2, aberto) {
  return `<svg class="arte" viewBox="0 0 120 104"><defs><linearGradient id="bg${c1.slice(1)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>
  <ellipse cx="60" cy="96" rx="46" ry="6" fill="rgba(0,0,0,.4)"/>
  <rect x="14" y="44" width="92" height="50" rx="8" fill="url(#bg${c1.slice(1)})" stroke="#0b0a14" stroke-width="4"/>
  <rect x="14" y="58" width="92" height="8" fill="#ffd23f" stroke="#0b0a14" stroke-width="3"/>
  <g transform="${aberto ? 'rotate(-28 14 44)' : ''}"><path d="M14 46 Q14 14 60 14 Q106 14 106 46 Z" fill="url(#bg${c1.slice(1)})" stroke="#0b0a14" stroke-width="4"/><path d="M14 40h92" stroke="#ffd23f" stroke-width="6"/></g>
  <rect x="50" y="50" width="20" height="22" rx="4" fill="#ffd23f" stroke="#0b0a14" stroke-width="3"/><circle cx="60" cy="60" r="3" fill="#0b0a14"/>
  <path d="M24 72v14M96 72v14" stroke="rgba(255,255,255,.35)" stroke-width="3"/></svg>`;
}
MONTAR.baus = () => {
  const D = BF.D;
  $('#pMoedas2').innerHTML = MOEDA + fmt(D.moedas);
  const gratis = D.bauDiario !== hoje(), gratisMax = BF.temMax() && D.bauMax !== hoje();
  const fmtCh = b => Object.entries(b.chances).filter(([, v]) => v > 0).map(([k, v]) => `<span style="color:${BF.RARIDADES[k].cor}">${BF.RARIDADES[k].nome} ${String(v).replace('.', ',')}%</span>`).join(' · ');
  $('#listaBaus').innerHTML = BF.BAUS.map((b, i) => {
    let botoes = `<button class="preco" data-bau="${i}" ${D.moedas < b.preco ? 'disabled' : ''}>${MOEDA.replace('class="moeda"', 'width="22" height="22"')}${fmt(b.preco)}</button>`;
    if (i === 0 && gratis) botoes = `<button class="preco gratis" data-bau="0" data-gratis="dia">Grátis hoje</button>` + botoes;
    if (i === 1 && gratisMax) botoes = `<button class="preco gratis" data-bau="1" data-gratis="max">Grátis Pro Max</button>` + botoes;
    return `<div class="bau">${arteBau(b.cor, b.cor2)}<b>${b.nome}</b><div class="chances">${fmtCh(b)}</div><div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center">${botoes}</div></div>`;
  }).join('') + `<div class="bau" style="justify-content:center"><b>Como ganhar moedas</b><div class="chances" style="font-size:13px">Vencer bots (até ${Math.round(180 * BF.multMoedas())}), multiplayer (${Math.round(60 * BF.multMoedas())}) e ranqueada (${Math.round(80 * BF.multMoedas())}). Perder também dá um pouco. Todo dia tem um Baú Simples grátis.${BF.temMax() ? ' Pro Max: um Baú Raro grátis por dia.' : ''}</div>${BF.nivelPlano() ? '' : '<button class="preco" id="verPlanos2">Pro: +50% de moedas</button>'}</div>`;
  $$('#listaBaus [data-bau]').forEach(b => b.onclick = () => abrirBau(+b.dataset.bau, b.dataset.gratis));
  const vp = $('#verPlanos2'); if (vp) vp.onclick = BF.abrirPlanos;
};
function abrirBau(i, gratis) {
  const bau = BF.BAUS[i], D = BF.D;
  if (gratis === 'dia') { if (D.bauDiario === hoje()) return; D.bauDiario = hoje(); }
  else if (gratis === 'max') { if (!BF.temMax() || D.bauMax === hoje()) return; D.bauMax = hoje(); }
  else { if (D.moedas < bau.preco) return toast('Moedas insuficientes.'); D.moedas -= bau.preco; }
  const res = BF.sortearBau(bau);
  const ov = $('#abrindo'), corpo = $('#abrindoCorpo');
  ov.className = 'tremendo'; corpo.innerHTML = arteBau(bau.cor, bau.cor2) + '<p style="margin-top:20px">Toque para abrir</p>';
  BF.som('bau'); BF.vibrar(40);
  let fase = 0;
  const revelar = () => {
    if (fase === 0) {
      fase = 1; ov.className = ''; corpo.innerHTML = arteBau(bau.cor, bau.cor2, true); BF.som('explo'); BF.vibrar(80);
      setTimeout(() => {
        const d = res.bola, rar = BF.RARIDADES[d.raridade];
        ov.className = 'revelou'; ov.style.background = `radial-gradient(circle at 50% 45%, ${rar.cor}55, #07060f 70%)`;
        corpo.innerHTML = `<canvas id="retBau"></canvas><span class="selo" style="position:relative;background:${rar.cor};color:#111;font-size:13px">${rar.nome}</span><h3>${esc(d.nome)}</h3><p>${res.nova ? 'Bola nova na coleção!' : res.moedas ? 'Já está no nível máximo: você ganhou ' + res.moedas + ' moedas.' : 'Repetida: subiu para o nível ' + res.nivel + '.'}</p><div style="display:flex;gap:10px;position:relative">${res.nova ? '<button class="btn verde" id="usarNova">Usar agora</button>' : ''}<button class="btn cinza" id="fecharBau">Continuar</button></div>`;
        requestAnimationFrame(() => BF.retrato($('#retBau'), d.id));
        BF.som('revelar'); fase = 2;
        $('#fecharBau').onclick = e => { e.stopPropagation(); ov.classList.add('hide'); ov.style.background = ''; MONTAR.baus(); };
        const u = $('#usarNova'); if (u) u.onclick = e => { e.stopPropagation(); BF.D.sel = d.id; BF.salvar(); ov.classList.add('hide'); ov.style.background = ''; ir('inicio'); };
      }, 450);
    }
  };
  ov.onclick = () => { if (fase === 0) revelar(); };
  setTimeout(revelar, 1400);
}

/* ---------------- ranking ---------------- */
MONTAR.perfil = () => {
  const D = BF.D, r = BF.rank(D.pr), c = BF.conta();
  const pct = r.prox ? r.pts : 100;
  $('#perfilCorpo').innerHTML = `<div class="card" style="display:flex;gap:14px;align-items:center">${BF.emblemaRank(D.pr, 86)}<div style="flex:1"><div class="mudo" style="font-size:12px;font-weight:800">SUA LIGA</div><div style="font-size:26px;font-weight:900;color:${r.cor}">${r.nomeCompleto}</div><div class="mudo" style="font-size:13px">${r.prox ? r.pts + '/100 pontos para subir' : D.pr + ' pontos de ranking'}</div><div style="height:10px;border-radius:99px;background:#2a2748;overflow:hidden;margin-top:6px"><i style="display:block;height:100%;width:${pct}%;background:linear-gradient(90deg,${r.cor2},${r.cor})"></i></div></div></div>
  <div class="status" style="margin-top:12px"><div><b>${D.vit}</b>Vitórias</div><div><b>${D.der}</b>Derrotas</div><div><b>${D.partidas ? Math.round(D.vit / D.partidas * 100) : 0}%</b>Aproveitamento</div></div>
  <div class="status"><div><b>${BF.rank(D.prMax).nomeCompleto}</b>Melhor liga</div><div><b>${D.serie}</b>Vitórias seguidas</div><div><b>${D.abertos}</b>Baús abertos</div></div>
  ${c.logado ? `<p class="mudo" style="font-size:13px">Jogando como <b style="color:#fff">${esc(c.nome)}</b>. Seu progresso fica salvo na sua conta da Arcádia.</p>` : `<div class="card" style="margin-top:12px"><b>Seu nome nas partidas online</b><input class="txt" id="nomeJog" maxlength="16" style="font-size:18px;letter-spacing:1px;text-transform:none;margin-top:8px" value="${esc(D.nome)}" placeholder="Jogador"><p class="mudo" style="font-size:12px;margin:8px 0 0">Entre na sua conta da Arcádia para salvar o progresso na nuvem.</p></div>`}
  <h3 style="margin:16px 0 4px">Ligas</h3><p class="mudo" style="font-size:13px;margin:0">A ranqueada só junta pessoas da mesma liga. Vitória dá pontos e sequências de vitória dão bônus. Cada liga tem as divisões III, II e I.</p>
  <div class="ligas">${BF.TIERS.slice().reverse().map((t, i) => { const ti = BF.TIERS.length - 1 - i; return `<div class="liga ${ti === r.ti ? 'atual' : ''}">${BF.emblemaRank(ti * 300 + (ti === 6 ? 0 : 200), 38)}<b style="color:${t.cor};flex:1">${t.nome}</b><span class="mudo" style="font-size:12px">${ti === 6 ? '1800+ pontos' : ti * 300 + ' a ' + (ti * 300 + 299)}</span></div>`; }).join('')}</div>`;
  const n = $('#nomeJog'); if (n) n.onchange = () => { D.nome = n.value.trim().slice(0, 16); BF.salvar(); };
};
MONTAR.config = () => {
  const C = BF.D.config;
  const op = (chave, nome, vals) => `<div class="card" style="margin-bottom:10px"><b>${nome}</b><div class="chips" style="margin-top:8px">${vals.map(([v, n]) => `<button class="chip ${C[chave] === v ? 'on' : ''}" data-c="${chave}" data-v="${v}">${n}</button>`).join('')}</div></div>`;
  $('#configCorpo').innerHTML = op('som', 'Som', [[true, 'Ligado'], [false, 'Desligado']]) + op('vibrar', 'Vibração', [[true, 'Ligada'], [false, 'Desligada']]) + op('efeitos', 'Efeitos visuais', [[0, 'Leves'], [1, 'Médios'], [2, 'Máximos']]) + `<p class="mudo" style="font-size:12.5px">Se o jogo ficar lento no celular, use efeitos leves. Versão ${BF.VERSAO}.</p>`;
  $$('#configCorpo [data-c]').forEach(b => b.onclick = () => { const v = b.dataset.v; C[b.dataset.c] = v === 'true' ? true : v === 'false' ? false : +v; BF.salvar(); MONTAR.config(); });
};

/* ---------------- sandbox ---------------- */
const SB = { bolas: [], arena: 'classica', vel: 1, hp: 1 };
MONTAR.sandbox = () => {
  const max = BF.temPro() ? 6 : 2;
  if (!SB.bolas.length) { const minhas = BF.LISTA.filter(b => podeSandbox(b.id)); SB.bolas = [BF.bolaSel(), pick(minhas).id]; }
  SB.bolas = SB.bolas.filter(podeSandbox).slice(0, max);
  while (SB.bolas.length < 2) SB.bolas.push(BF.bolaSel());
  $('#slots').innerHTML = SB.bolas.map((id, i) => `<button class="slot" data-s="${i}">${SB.bolas.length > 2 ? `<span class="tirar" data-tirar="${i}">${icone('x', 'width:16px;height:16px')}</span>` : ''}<canvas data-ret="${id}"></canvas><b>${esc(BF.BOLAS[id].nome)}</b><small class="mudo">Toque para trocar</small></button>`).join('')
    + (SB.bolas.length < max ? `<button class="slot" id="addSlot">${icone('mais', 'width:40px;height:40px;color:var(--mudo)')}<b>Adicionar bola</b></button>` : (!BF.temPro() ? `<button class="slot" id="slotPro">${icone('cadeado', 'width:34px;height:34px;color:var(--pro)')}<b>Até 6 bolas</b><small class="mudo">com o plano Pro</small></button>` : ''));
  requestAnimationFrame(() => $$('#slots canvas').forEach(c => BF.retrato(c, c.dataset.ret)));
  $$('#slots [data-s]').forEach(b => b.onclick = e => { if (e.target.closest('[data-tirar]')) { SB.bolas.splice(+e.target.closest('[data-tirar]').dataset.tirar, 1); MONTAR.sandbox(); return; } const i = +b.dataset.s; ir('colecao', id => { SB.bolas[i] = id; }); });
  const add = $('#addSlot'); if (add) add.onclick = () => ir('colecao', id => { SB.bolas.push(id); });
  const sp = $('#slotPro'); if (sp) sp.onclick = BF.abrirPlanos;
  const g = (nome, chave, vals) => `<div class="grupo"><b>${nome}</b><div class="chips">${vals.map(([v, n]) => `<button class="chip ${SB[chave] === v ? 'on' : ''}" data-sb="${chave}" data-v="${v}">${n}</button>`).join('')}</div></div>`;
  $('#opcoesSandbox').innerHTML = g('Arena', 'arena', Object.entries(BF.ARENAS).map(([k, a]) => [k, a.nome])) + g('Vida das bolas', 'hp', [[.5, 'Metade'], [1, 'Normal'], [2, 'Dobro'], [4, '4x']]) + (BF.temPro() ? '' : `<p class="mudo" style="font-size:12.5px;margin:0">No plano grátis, o sandbox usa as bolas da sua coleção. Com o Pro, você usa todas as bolas e até 6 de uma vez.</p>`);
  $$('#opcoesSandbox [data-sb]').forEach(b => b.onclick = () => { const v = b.dataset.v; SB[b.dataset.sb] = isNaN(+v) ? v : +v; MONTAR.sandbox(); });
};
$('#comecarSandbox').onclick = () => {
  iniciarPartida({ arena: SB.arena, hpMult: SB.hp, bolas: SB.bolas.map((id, i) => ({ def: id, nivel: BF.tem(id) ? BF.nivel(id) : 1, dif: 3, ctrl: 'ia', time: i })), modo: 'sandbox' }, { modo: 'sandbox' });
};

/* ---------------- online ---------------- */
let buscaT0 = 0, buscaTimer = 0;
MONTAR.online = (modo) => {
  modo = modo || J?.modoRede || 'casual';
  const tit = { casual: 'Multiplayer', ranqueada: 'Ranqueada', amigo: 'Jogar com amigo' }[modo];
  $('#onTitulo').textContent = tit;
  const corpo = $('#buscaCorpo'), r = BF.rank(BF.D.pr), id = BF.bolaSel();
  clearInterval(buscaTimer);
  const radar = txt => { corpo.innerHTML = `<div class="radar"><canvas id="radarRet"></canvas></div><b style="font-size:18px" id="busTxt">${esc(txt)}</b><div class="mudo" id="busTempo">0:00</div>${modo === 'ranqueada' ? `<div class="pilula">${BF.emblemaRank(BF.D.pr, 26)}Liga ${esc(r.nome)}</div><p class="mudo" style="font-size:13px">Você só enfrenta gente da liga ${esc(r.nome)}. Se ninguém aparecer, chame alguém para jogar a ranqueada junto.</p>` : ''}<p class="mudo" style="font-size:13px">Lutando com <b style="color:#fff">${esc(BF.BOLAS[id].nome)}</b></p>`; requestAnimationFrame(() => BF.retrato($('#radarRet'), id)); buscaT0 = Date.now(); buscaTimer = setInterval(() => { const s = Math.floor((Date.now() - buscaT0) / 1000), el = $('#busTempo'); if (el) el.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }, 500); };
  const status = t => { const el = $('#busTxt'); if (el) el.textContent = t; };
  const erro = t => { clearInterval(buscaTimer); corpo.innerHTML = `<div class="alerta" style="font-size:15px">${esc(t)}</div><button class="btn" id="tentarDeNovo">Tentar de novo</button>`; $('#tentarDeNovo').onclick = () => MONTAR.online(modo); };
  const pareado = outro => { clearInterval(buscaTimer); comecarOnline(modo, outro); };
  if (modo === 'amigo') {
    corpo.innerHTML = `<div class="card" style="width:100%"><b>Criar sala</b><p class="mudo" style="font-size:13px;margin:4px 0 10px">Você recebe um código para mandar para o seu amigo.</p><button class="btn" style="width:100%" id="criarSala">Criar sala</button></div>
    <div class="card" style="width:100%"><b>Entrar na sala de um amigo</b><input class="txt" id="codSala" maxlength="5" placeholder="CÓDIGO" style="margin:10px 0"><button class="btn verde" style="width:100%" id="entrarSala">Entrar</button></div><div id="msgAmigo" class="mudo"></div>`;
    $('#criarSala').onclick = () => { radar('Criando sala…'); N.criarSala({ aoCodigo: cod => { status('Mande este código para o seu amigo:'); $('#busTxt').insertAdjacentHTML('afterend', `<div class="codigo" id="codigoTxt">${cod}</div><button class="mini-bt" id="copiarCod">${icone('copiar', 'width:18px;height:18px')}Copiar código</button>`); $('#copiarCod').onclick = () => { try { navigator.clipboard.writeText(cod); toast('Código copiado'); } catch (e) {} }; }, aoPareado: pareado, aoErro: erro }); };
    $('#entrarSala').onclick = () => { const c = $('#codSala').value; radar('Conectando…'); N.entrarSala(c, { aoStatus: status, aoPareado: pareado, aoErro: erro }); };
    return;
  }
  radar('Procurando adversário…');
  N.buscar(modo, { aoStatus: status, aoPareado: pareado, aoErro: erro });
};
$('#cancelarBusca').onclick = () => { clearInterval(buscaTimer); N.fechar(); ir('modos'); };

function comecarOnline(modo, outro) {
  if (N.papel === 'host') {
    const cfg = { arena: pick(Object.keys(BF.ARENAS)), modo, bolas: [
      { def: BF.bolaSel(), nivel: BF.nivel(BF.bolaSel()), nome: BF.nomeJogador(), ctrl: 'jogador', time: 0, pr: BF.D.pr },
      { def: BF.BOLAS[outro.bola] ? outro.bola : 'lamina', nivel: clamp(outro.nivel | 0, 1, 10), nome: String(outro.nome || 'Adversário').slice(0, 20), ctrl: 'rede', time: 1, pr: outro.pr | 0 }] };
    N.enviar({ t: 'ini', cfg });
    iniciarPartida(cfg, { modo, rede: 'host', meuI: 0, modoRede: modo });
  } else {
    N.ouvir({ aoMsg: d => { if (d.t === 'ini' && d.cfg) { const cfg = JSON.parse(JSON.stringify(d.cfg)); cfg.bolas.forEach(b => b.ctrl = 'rede'); iniciarPartida(cfg, { modo, rede: 'convidado', meuI: 1, modoRede: modo }); } } });
  }
}

/* ---------------- partidas ---------------- */
function partidaBot(di) {
  const d = DIFS[di], meu = BF.bolaSel();
  const opcoes = BF.LISTA.filter(b => d.rar.includes(b.raridade) && b.id !== meu);
  const inimigo = pick(opcoes);
  const nvBot = clamp(BF.nivel(meu) + (di - 2), 1, 10);
  iniciarPartida({ arena: pick(Object.keys(BF.ARENAS)), bolas: [
    { def: meu, nivel: BF.nivel(meu), nome: BF.nomeJogador(), ctrl: 'jogador', time: 0 },
    { def: inimigo.id, nivel: nvBot, nome: inimigo.nome, ctrl: 'ia', dif: di, time: 1, hpMult: d.hp, dmgMult: d.dmg || 1 }], modo: 'bot' }, { modo: 'bot', dif: di, meuI: 0 });
}

function iniciarPartida(cfg, o) {
  const W = BF.novoMundo(cfg);
  J = Object.assign({ W, cfg, meuI: null, rede: null, acc: 0, vel: 1, auto: false, evBuf: [], fotoT: 0, acabou: false, fimMostrado: false, revEu: false, revOutro: false }, o);
  demo = null; R.limpar();
  $('#abrindo').classList.add('hide'); fecharJanela();
  TELAS.forEach(t => $('#' + t).classList.add('hide'));
  $('#fim').classList.add('hide');
  montarHud(); montarControles(); layout();
  if (J.rede) N.ouvir({ aoMsg: msgRede, aoSair: oponenteSaiu });
  BF.avisar('iniciado');
}
function msgRede(d) {
  if (!J) { if (d.t === 'ini') comecarOnline(N.modo, N.outro); return; }
  if (J.rede === 'host') {
    if (d.t === 'h' && J.W && !J.W.fim) BF.usarHab(J.W, 1, d.k | 0);
    if (d.t === 'rev') { J.revOutro = true; tentarRevanche(); }
  } else {
    if (d.t === 's') { N.aplicarFoto(J.W, d); for (const e of d.ev || []) R.evento(e, J.W); }
    if (d.t === 'ini' && d.cfg) { const cfg = JSON.parse(JSON.stringify(d.cfg)); cfg.bolas.forEach(b => b.ctrl = 'rede'); iniciarPartida(cfg, { modo: J.modo, rede: 'convidado', meuI: 1, modoRede: J.modoRede }); }
    if (d.t === 'rev') { J.revOutro = true; const b = $('#btRev'); if (b) b.innerHTML = 'Aceitar revanche'; }
  }
}
function oponenteSaiu() {
  if (!J) return;
  if (!J.W.fim) { J.W.fim = { venc: J.W.bolas[J.meuI].time, t: J.W.t, saiu: true }; toast('O adversário saiu da partida.'); }
  else toast('O adversário saiu.');
  J.semOponente = true;
  const b = $('#btRev'); if (b) b.remove();
}
function tentarRevanche() {
  if (J.rede === 'host' && J.revEu && J.revOutro) comecarOnline(J.modoRede, N.outro);
}

/* ---------------- HUD ---------------- */
function montarHud() {
  const W = J.W, h = $('#hud'); h.classList.remove('hide');
  const B = W.bolas;
  const sub = b => { if (J.modo === 'bot' && b.ctrl === 'ia') return DIFS[J.dif].nome + ' · Nv ' + b.nivel; const pr = J.cfg.bolas[b.i].pr; if (pr != null) return BF.rank(pr).nomeCompleto + ' · ' + b.d.nome; if (J.modo === 'sandbox') return BF.RARIDADES[b.d.raridade].nome; return b.d.nome + ' · Nv ' + b.nivel; };
  if (B.length === 2) {
    const a = J.meuI === 1 ? B[1] : B[0], c = J.meuI === 1 ? B[0] : B[1];
    const lado = (b, cls) => `<div class="lado ${cls}"><canvas data-ret="${b.def}"></canvas><div class="info"><div class="nm" style="color:${b.cor === '#1a1033' || b.cor === '#2b0a3d' || b.cor === '#3a3f58' ? b.d.cor3 || '#fff' : b.cor}">${esc(b.nome)}</div><div class="sub">${esc(sub(b))}</div><div class="barra"><i id="hp${b.i}" style="background:linear-gradient(90deg,${b.cor2 === '#000000' ? b.d.cor3 : b.cor2},${b.cor})"></i></div></div></div>`;
    h.innerHTML = lado(a, '') + '<span class="vs">VS</span>' + lado(c, 'dir');
  } else h.innerHTML = `<div class="lista" style="display:flex">${B.map(b => `<div class="mini"><canvas data-ret="${b.def}"></canvas><span>${esc(b.d.nome)}</span><div class="barra"><i id="hp${b.i}" style="background:${b.cor}"></i></div></div>`).join('')}</div>`;
  requestAnimationFrame(() => $$('#hud canvas').forEach(c => BF.retrato(c, c.dataset.ret)));
}
function atualizarHud() {
  for (const b of J.W.bolas) { const el = document.getElementById('hp' + b.i); if (el) el.style.width = Math.max(0, b.hp / b.hpMax * 100) + '%'; }
  const rel = $('#relogio'), t = J.W.t;
  rel.classList.remove('hide'); rel.textContent = (J.W.sobre > 1 ? 'SOBRECARGA ' : '') + Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  rel.style.color = J.W.sobre > 1 ? '#ff4d6d' : '';
}

/* ---------------- botões de poder ---------------- */
function montarControles() {
  const c = $('#controles'), bp = $('#barraPartida');
  bp.classList.remove('hide'); c.classList.remove('hide');
  const sair = `<button class="mini-bt" id="btSair">${icone('pausa', 'width:18px;height:18px')}</button>`;
  if (J.modo === 'sandbox') {
    c.innerHTML = '';
    bp.innerHTML = sair + [.5, 1, 2, 4].map(v => `<button class="mini-bt ${J.vel === v ? 'on' : ''}" data-vel="${v}">${String(v).replace('.', ',')}x</button>`).join('') + `<button class="mini-bt" id="btRec">${icone('recomecar', 'width:18px;height:18px')}</button>`;
    $$('#barraPartida [data-vel]').forEach(b => b.onclick = () => { J.vel = +b.dataset.vel; $$('#barraPartida [data-vel]').forEach(x => x.classList.toggle('on', +x.dataset.vel === J.vel)); });
    $('#btRec').onclick = () => iniciarPartida(J.cfg, { modo: 'sandbox', vel: J.vel });
  } else {
    const b = J.W.bolas[J.meuI];
    c.innerHTML = b.hab.map((h, k) => `<div class="hb ${h.ult ? 'ult' : ''}" data-k="${k}" style="--c:${b.cor}"><span class="tecla">${k + 1}</span><button class="bt" aria-label="${esc(h.nome)}"><span class="cd"></span>${icone(h.icone, 'color:' + (h.ult ? '#ffd23f' : '#fff'))}<span class="num"></span></button><small>${esc(h.nome)}</small></div>`).join('');
    $$('#controles .hb').forEach(el => { const f = e => { e.preventDefault(); usar(+el.dataset.k); }; el.querySelector('.bt').addEventListener('pointerdown', f); });
    bp.innerHTML = sair + (J.rede ? '' : `<button class="mini-bt ${J.auto ? 'on' : ''}" id="btAuto">${icone('auto', 'width:18px;height:18px')}Auto</button>`);
    const au = $('#btAuto'); if (au) au.onclick = () => { J.auto = !J.auto; au.classList.toggle('on', J.auto); const me = J.W.bolas[J.meuI]; me.ctrl = J.auto ? 'ia' : 'jogador'; me.dif = 3; };
  }
  $('#btSair').onclick = pausar;
}
function usar(k) {
  if (!J || !J.W || J.W.fim) return;
  const b = J.W.bolas[J.meuI]; if (!b) return;
  if (J.rede === 'convidado') { if (BF.podeUsar(J.W, b, k)) { N.enviar({ t: 'h', k }); BF.vibrar(15); const h = b.hab[k]; if (h.ult) h.carga = 0; else h.t = h.cd; } return; }
  if (BF.usarHab(J.W, J.meuI, k)) BF.vibrar(15);
}
document.addEventListener('keydown', e => { if (!J) return; const k = '123'.indexOf(e.key) >= 0 ? '123'.indexOf(e.key) : 'qwe'.indexOf(e.key.toLowerCase()); if (k >= 0) usar(k); if (e.key === 'Escape') pausar(); });
function atualizarControles() {
  if (J.modo === 'sandbox') return;
  const b = J.W.bolas[J.meuI]; if (!b) return;
  $$('#controles .hb').forEach(el => {
    const k = +el.dataset.k, h = b.hab[k]; if (!h) return;
    const pode = BF.podeUsar(J.W, b, k), bloq = !b.vivo || b.st.silencio > 0 || b.st.atord > 0 || b.st.cong > 0;
    el.classList.toggle('pronto', pode); el.classList.toggle('bloq', bloq);
    const cd = el.querySelector('.cd'), num = el.querySelector('.num');
    if (h.ult) { const p = h.carga / 100; cd.style.background = p >= 1 ? 'radial-gradient(circle,rgba(255,210,63,.35),transparent)' : `conic-gradient(rgba(255,210,63,.55) ${p * 360}deg, rgba(0,0,0,.55) 0)`; num.textContent = p >= 1 ? '' : Math.floor(p * 100) + '%'; num.style.fontSize = '15px'; }
    else { const p = h.t > 0 ? h.t / h.cd : 0; cd.style.background = p > 0 ? `conic-gradient(rgba(0,0,0,.62) ${p * 360}deg, transparent 0)` : 'transparent'; num.textContent = h.t > 0 ? Math.ceil(h.t) : ''; }
  });
}

/* ---------------- pausa e fim ---------------- */
function pausar() {
  if (!J) return;
  const online = !!J.rede, rank = J.modo === 'ranqueada' && !J.W.fim;
  abrirJanela(`<h3 style="margin:0 0 6px;font-size:22px">Sair da partida?</h3><p class="mudo">${rank ? 'Sair da ranqueada conta como derrota.' : online ? 'O adversário vence se você sair.' : J.modo === 'sandbox' ? 'A luta do sandbox acaba.' : 'Sair agora conta como derrota.'}</p><div style="display:flex;gap:10px"><button class="btn cinza" style="flex:1" id="contJogo">Continuar</button><button class="btn verm" style="flex:1" id="sairJogo">Sair</button></div>`);
  $('#contJogo').onclick = fecharJanela;
  $('#sairJogo').onclick = () => { fecharJanela(); if (J && !J.W.fim && J.modo !== 'sandbox') registrarResultado(false, true); sairPartida(); };
}
function sairPartida() {
  if (J && J.rede) N.fechar();
  J = null; ['#hud', '#controles', '#barraPartida', '#fim', '#relogio'].forEach(s => $(s).classList.add('hide'));
  novoDemo(); ir('inicio');
}
function registrarResultado(venceu, abandonou) {
  const D = BF.D, m = J.modo, res = { moedas: 0, pr: 0 };
  if (m === 'sandbox') return res;
  D.partidas++; if (venceu) { D.vit++; D.serie++; } else { D.der++; D.serie = 0; }
  let base = 0;
  if (m === 'bot') { const d = DIFS[J.dif]; base = venceu ? d.vit : abandonou ? 0 : d.der; if (venceu) D.botVit[J.dif] = (D.botVit[J.dif] || 0) + 1; }
  else if (m === 'casual') base = venceu ? 60 : abandonou ? 0 : 20;
  else if (m === 'amigo') base = venceu ? 30 : abandonou ? 0 : 10;
  else if (m === 'ranqueada') { base = venceu ? 80 : abandonou ? 0 : 25; const antes = D.pr; D.pr = venceu ? D.pr + 25 + Math.min(10, (D.serie - 1) * 2) : Math.max(0, D.pr - 18); res.pr = D.pr - antes; res.prAntes = antes; D.prMax = Math.max(D.prMax, D.pr); }
  if (base) res.moedas = BF.ganharMoedas(base); else BF.salvar();
  if (venceu && !D.concluido) { D.concluido = true; BF.salvar(); BF.avisar('concluido', { final: 'primeira-vitoria' }); }
  return res;
}
function mostrarFim() {
  if (J.fimMostrado) return; J.fimMostrado = true;
  const W = J.W, f = $('#fim');
  $('#controles').classList.add('hide');
  if (J.modo === 'sandbox') {
    const v = W.bolas.find(b => b.time === W.fim.venc);
    f.innerHTML = `<canvas id="fimRet" style="width:150px;height:150px"></canvas><h2 class="v">${v ? esc(v.d.nome) : 'Empate'}</h2><p class="mudo" style="margin:0">${v ? 'venceu a luta em ' + Math.round(W.fim.t) + ' segundos' : ''}</p><div class="botoes"><button class="btn verde" id="fimDeNovo">Lutar de novo</button><button class="btn cinza" id="fimTrocar">Trocar bolas</button><button class="btn cinza" id="fimMenu">Menu</button></div>`;
    f.classList.remove('hide'); if (v) requestAnimationFrame(() => BF.retrato($('#fimRet'), v.def));
    $('#fimDeNovo').onclick = () => iniciarPartida(J.cfg, { modo: 'sandbox', vel: J.vel });
    $('#fimTrocar').onclick = () => { sairPartida(); ir('sandbox'); };
    $('#fimMenu').onclick = sairPartida;
    return;
  }
  const eu = W.bolas[J.meuI], venceu = W.fim.venc === eu.time;
  const res = registrarResultado(venceu);
  BF.som(venceu ? 'vitoria' : 'derrota'); BF.vibrar(venceu ? [40, 60, 80] : 120);
  let rank = '';
  if (J.modo === 'ranqueada') {
    const r = BF.rank(BF.D.pr), r0 = BF.rank(res.prAntes || 0), subiu = r.ti > r0.ti || (r.ti === r0.ti && r.div !== r0.div && res.pr > 0), caiu = r.nomeCompleto !== r0.nomeCompleto && res.pr < 0;
    rank = `<div class="card rankbox">${BF.emblemaRank(BF.D.pr, 64)}<div style="flex:1"><b style="color:${r.cor};font-size:18px">${r.nomeCompleto}</b> <b style="color:${res.pr >= 0 ? '#5ef38c' : '#ff4d6d'}">${res.pr >= 0 ? '+' : ''}${res.pr}</b>${subiu ? '<div style="color:#ffd23f;font-weight:900">SUBIU DE LIGA!</div>' : caiu ? '<div class="mudo">Caiu de divisão</div>' : ''}<div class="prog"><i id="fimProg" style="width:${r0.prox ? r0.pts : 100}%"></i></div></div></div>`;
  }
  const botoesOnline = J.rede ? (J.modo === 'ranqueada' ? `<button class="btn" id="fimBuscar">Buscar outra</button>` : (J.semOponente ? '' : `<button class="btn" id="btRev">${J.revOutro ? 'Aceitar revanche' : 'Revanche'}</button>`)) : `<button class="btn verde" id="fimDeNovo">Jogar de novo</button>`;
  f.innerHTML = `<h2 class="${venceu ? 'v' : 'd'}">${venceu ? 'VITÓRIA!' : 'DERROTA'}</h2><p class="mudo" style="margin:0">${W.fim.saiu ? 'O adversário saiu.' : venceu ? 'Sua ' + esc(eu.d.nome) + ' ficou de pé.' : 'Não foi dessa vez.'}</p>
  <div class="ganhos">${res.moedas ? `<span class="pilula" style="font-size:18px;height:44px">${MOEDA}+${res.moedas}</span>` : ''}${BF.nivelPlano() && res.moedas ? `<span class="selo ${BF.temMax() ? 'promax' : 'pro'}">bônus ${BF.temMax() ? 'Pro Max' : 'Pro'}</span>` : ''}</div>${rank}
  <div class="botoes">${botoesOnline}<button class="btn cinza" id="fimBaus">Baús</button><button class="btn cinza" id="fimMenu">Menu</button></div>`;
  f.classList.remove('hide');
  if (J.modo === 'ranqueada') setTimeout(() => { const r = BF.rank(BF.D.pr), p = $('#fimProg'); if (p) p.style.width = (r.prox ? r.pts : 100) + '%'; }, 300);
  const dn = $('#fimDeNovo'); if (dn) dn.onclick = () => partidaBot(J.dif);
  const fb = $('#fimBuscar'); if (fb) fb.onclick = () => { N.fechar(); const m = J.modoRede; J = null; ['#hud', '#controles', '#barraPartida', '#fim', '#relogio'].forEach(s => $(s).classList.add('hide')); ir('online', m); };
  const rv = $('#btRev'); if (rv) rv.onclick = () => { J.revEu = true; N.enviar({ t: 'rev' }); rv.textContent = 'Esperando o outro…'; rv.disabled = true; tentarRevanche(); };
  $('#fimBaus').onclick = () => { sairPartida(); ir('baus'); };
  $('#fimMenu').onclick = sairPartida;
}

/* ---------------- tamanho da arena na tela ---------------- */
function layout() {
  const w = innerWidth, h = innerHeight;
  if (!J) { R.redimensionar(areaMenu()); return; }
  const topo = Math.max(60, $('#hud').getBoundingClientRect().bottom) + 18;
  const deitado = w > h * 1.15, temBotoes = J.modo !== 'sandbox';
  const c = $('#controles'), bp = $('#barraPartida');
  let t, x, y;
  if (deitado) {
    const lado = temBotoes ? 120 : 0;
    t = Math.min(h - topo - 12, w - lado * 2 - 20); x = (w - t) / 2; y = topo + (h - topo - t) / 2 - 4;
    Object.assign(c.style, { right: Math.max(10, (x - 110) / 2) + 'px', left: 'auto', bottom: '50%', top: 'auto', transform: 'translateY(50%)', flexDirection: 'column-reverse', width: 'auto' });
    Object.assign(bp.style, { left: '12px', bottom: '14px', top: 'auto', right: 'auto', flexDirection: 'column', transform: 'none' });
    c.style.paddingLeft = '0';
  } else {
    const base = temBotoes ? 124 : 70;
    t = Math.min(w - 16, h - topo - base - 10); x = (w - t) / 2; y = topo + Math.max(0, (h - topo - base - t) * .3);
    Object.assign(c.style, { left: '0', right: '0', top: 'auto', bottom: 'max(12px, env(safe-area-inset-bottom))', transform: 'none', flexDirection: 'row', width: '100%' });
    Object.assign(bp.style, temBotoes ? { left: '10px', top: 'auto', bottom: 'calc(max(12px, env(safe-area-inset-bottom)) + 14px)', right: 'auto', flexDirection: 'column', transform: 'none' } : { left: '50%', top: 'auto', bottom: 'max(14px, env(safe-area-inset-bottom))', right: 'auto', flexDirection: 'row', transform: 'translateX(-50%)' });
    c.style.paddingLeft = temBotoes && w < 480 ? '52px' : '0';
  }
  $('#relogio').style.top = (topo - 16) + 'px';
  R.redimensionar({ x, y, t });
}
addEventListener('resize', () => { layout(); });

/* ---------------- laço principal ---------------- */
let ultimo = performance.now(), vitT = 0;
function quadro(agora) {
  const dt = Math.min(.05, (agora - ultimo) / 1000); ultimo = agora;
  if (J) {
    const W = J.W;
    if (J.rede === 'convidado') N.suavizar(W, dt);
    else {
      J.acc += dt * (J.vel || 1); let n = 0;
      while (J.acc >= BF.DT && n < 10) { BF.passo(W); J.acc -= BF.DT; n++; for (const e of W.ev) { R.evento(e, W); if (J.rede) J.evBuf.push(e); } W.ev.length = 0; }
      if (J.acc > BF.DT * 10) J.acc = 0;
      if (J.rede === 'host') { J.fotoT += dt; if (J.fotoT >= .05) { J.fotoT = 0; N.enviar(N.foto(W, J.evBuf.splice(0, 80))); J.evBuf.length = 0; } }
    }
    if (W.fim) { J.fimT = (J.fimT || 0) + dt; if (J.fimT > 2.2) mostrarFim(); }
    R.desenhar(W, dt * (W.slow > 0 ? .5 : 1) * (J.vel > 1 ? 1 : 1), { meuTime: J.meuI != null ? W.bolas[J.meuI].time : -1, meuI: J.meuI });
    atualizarHud(); atualizarControles();
  } else {
    if (!demo) novoDemo();
    let n = 0; const acc = dt; let a2 = (demo._acc || 0) + acc;
    while (a2 >= BF.DT && n < 6) { BF.passo(demo); a2 -= BF.DT; n++; for (const e of demo.ev) if (e[0] !== 'som') R.evento(e, demo); demo.ev.length = 0; }
    demo._acc = a2;
    if (demo.fim && demo.fimT > 2.5) novoDemo();
    R.desenhar(demo, dt, {});
    if (telaAtual === 'inicio') { vitT += dt; const c = $('#vitrine'); if (c && (vitT > .033)) { vitT = 0; BF.retrato(c, BF.bolaSel(), { giro: agora / 700, t: agora / 1000 }); } }
  }
  requestAnimationFrame(quadro);
}

/* ---------------- começo ---------------- */
pintarIcones();
ir('inicio');
layout();
requestAnimationFrame(quadro);
BF.sincronizar().then(mudou => { if (mudou && !J) MONTAR[telaAtual] && MONTAR[telaAtual](); });
try { BF.avisar('pronto'); } catch (e) {}
BF.Jogo = { estado: () => J, iniciarPartida, partidaBot, ir };
})();
