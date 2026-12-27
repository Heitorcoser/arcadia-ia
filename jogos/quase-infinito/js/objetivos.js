/* Quase Infinito — encomendas (alguém pede, você inventa) e conquistas */
(function () {
'use strict';
const QI = window.QI, D = QI.D, A = QI.A, M = QI.M;
/* ---------- encomendas ----------
   Toda encomenda é tirada de uma mistura que a pessoa já consegue fazer, então nenhuma é impossível. */
const GENTE = ['Dona Zefa', 'Seu Biu', 'Comadre Lurdes', 'Mestre Tonho', 'Vó Nena', 'Seu Raimundo', 'Dona Fátima', 'O menino da rua de cima', 'A moça da feira', 'Tio Chico', 'Dona Odete', 'O vizinho do 12', 'Zé da Prensa', 'A professora Lúcia', 'Cumpade Elias', 'A dona do circo'];
const FALA = ['Se tiver, eu levo.', 'É para presente.', 'Não me pergunte para quê.', 'Pago em pão de queijo.', 'Era para ontem.', 'Minha avó tinha um igual.', 'O outro quebrou.', 'É urgente, mas sem pressa.', 'Vi num sonho.', 'Se ficar torto, melhor.', 'Só acredito vendo.', 'Prometi para as crianças.'];
const TIPO = { ani: ['um bicho', 'm'], com: ['uma comida', 'f'], con: ['uma construção', 'f'], obj: ['um objeto', 'm'], vei: ['um veículo', 'm'], pla: ['uma planta', 'f'], maq: ['uma máquina', 'f'], ser: ['uma assombração', 'f'], lug: ['um lugar', 'm'], ast: ['um astro', 'm'] };
const um = l => l[Math.random() * l.length | 0];
const mods = n => { const h = QI.cabeca(n); return h && h.m || []; };
const atomosDe = k => k.split(/[^a-z0-9-]+/);
const contem = (n, id) => { const k = QI.chave(n); return n.t === 'a' && !n.m.length ? n.id === id : atomosDe(k).includes(id); };
const serve = QI.serveEncomenda = (e, n) => { if (!e || !n) return false; if (e.t === 'a') return QI.ehMao(n) && n.id === e.id; if (e.t === 'm') { const h = QI.cabeca(n); return !!h && n.t !== 'l' && QI.cat(h) === e.c && mods(n).includes(e.m); } if (e.t === 'h') return n.t === 'h' && (n.a === e.id || n.b === e.id); if (e.t === 'w') return n.t === 'w' && n.id === e.id && (!e.c || QI.cat(n.x) === e.c); if (e.t === 'l') return n.t === 'l' && contem(n, e.id); return false; };
const pede = { a: e => A[e.id].nome, m: e => { const t = QI.textoMod(e.m, e.c, TIPO[e.c][1], false); return TIPO[e.c][0] + ' ' + t; }, h: e => 'um cruzamento com ' + QI.nomeMin(A[e.id]), w: e => QI.nomeMin(A[e.id]) + ' que tenha ' + TIPO[e.c][0] + ' dentro', l: e => 'uma lenda com ' + QI.nomeMin(A[e.id]) };
QI.textoEncomenda = e => { const t = pede[e.t](e); return t[0].toUpperCase() + t.slice(1); };
const chaveE = e => [e.t, e.id, e.c, e.m].join('/');
QI.novaEncomenda = () => {
  const l = D.desc, antes = D.ultimas || (D.ultimas = []); let e = null;
  for (let q = 0; q < 160 && !e; q++) {
    const s = Math.random(), a = um(l), b = um(l);
    if (s < .3) { const d = QI.dica(); if (d && A[d[2]].cap !== 'Segredos') { e = { t: 'a', id: d[2] }; if (q < 120 && antes.includes(chaveE(e))) e = null; } continue; }
    if (s > .97 && D.inv.length > 40) { const c = A[a]; if (TIPO[c.cat]) e = { t: 'l', id: a }; continue; }
    const r = QI.junta(QI.at(a), QI.at(b)); if (!r || QI.temInv.has(QI.chave(r))) continue;
    if (r.t === 'a' && r.m.length === 1 && TIPO[A[r.id].cat]) e = { t: 'm', c: A[r.id].cat, m: r.m[0] };
    else if (r.t === 'h' && A[r.a].cat === 'ani' && A[r.b].cat === 'ani') e = { t: 'h', id: um([r.a, r.b]) };
    else if (r.t === 'w' && TIPO[QI.cat(r.x)] && r.x.t === 'a' && Math.random() < .5) e = { t: 'w', id: r.id, c: QI.cat(r.x) };
    if (e) { e.r = [a, b]; if (q < 120 && antes.includes(chaveE(e))) e = null; }
  }
  if (!e) return null;
  e.k = chaveE(e); antes.push(e.k); if (antes.length > 8) antes.shift(); e.q = um(GENTE); e.f = um(FALA); D.enc = e; QI.salvar(); return e;
};
QI.ENCOMENDA_DESDE = 20;
/* estampas do papel: prêmio das encomendas */
QI.ESTAMPAS = [['lisa', 0], ['listras', 3], ['xadrez', 8], ['bolinhas', 15], ['bandeirinhas', 25], ['estrelas', 40]];
QI.pintaEstampa = (g, t) => {
  const e = D.estampa || 'lisa', c = 'rgba(70,35,10,.10)'; g.fillStyle = g.strokeStyle = c;
  if (e === 'listras') for (let x = 0; x < t; x += t / 5) g.fillRect(x, 0, t / 10, t);
  else if (e === 'xadrez') { const q = t / 6; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2) g.fillRect(i * q, j * q, q, q); }
  else if (e === 'bolinhas') { const q = t / 5; for (let i = 0; i < 5; i++) for (let j = 0; j < 10; j++) { g.beginPath(); g.arc((i + (j % 2 ? .75 : .25)) * q, (j + .5) * q / 2, 6, 0, 7); g.fill(); } }
  else if (e === 'bandeirinhas') { const q = t / 5; for (let j = 0; j < 2; j++) { const y = j * t / 2 + 26; g.fillRect(0, y - 2, t, 2); for (let i = 0; i < 5; i++) { const x = i * q + 7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + q - 14, y); g.lineTo(x + q - 14, y + 44); g.lineTo(x + (q - 14) / 2, y + 31); g.lineTo(x, y + 44); g.fill(); } } }
  else if (e === 'estrelas') for (const [x, y, r] of [[40, 44, 17], [150, 30, 11], [214, 104, 18], [96, 130, 14], [26, 196, 12], [168, 206, 16], [110, 236, 8]]) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - 1.57, q = i % 2 ? r * .42 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); }
};
/* ---------- conquistas ----------
   id | nome | o que fazer | secreta | teste (n = o que nasceu, x = extra) */
const capCheia = c => { const l = QI.ORD.filter(i => A[i].cap === c); return l.length > 0 && l.every(i => QI.tem.has(i)); };
const qCap = c => D.desc.reduce((s, i) => s + (A[i].cap === c), 0), els = () => D.desc.reduce((s, i) => s + (A[i].z ? 1 : 0), 0);
const lendas = () => D.inv.reduce((s, k) => s + (k[0] === '*'), 0), peso = n => atomosDe(QI.chave(n)).length;
const C = QI.CONQ = [
  ['primeira', 'Deu liga', 'Junte duas coisas.', 0, () => D.juntadas >= 1],
  ['d25', 'Mão na massa', 'Chegue a 25 descobertas.', 0, () => D.desc.length >= 25],
  ['d100', 'Feirante', 'Chegue a 100 descobertas.', 0, () => D.desc.length >= 100],
  ['d250', 'Mascate', 'Chegue a 250 descobertas.', 0, () => D.desc.length >= 250],
  ['d500', 'Meio caminho andado', 'Chegue a 500 descobertas.', 0, () => D.desc.length >= 500],
  ['d865', 'Edição antiga', 'Chegue a 865 descobertas, o tamanho do primeiro livro.', 0, () => D.desc.length >= 865],
  ['dtudo', 'Quase', 'Ache todas as descobertas.', 0, () => D.desc.length >= QI.TOTAL],
  ['i1', 'Isso não existia', 'Faça uma invenção.', 0, () => D.inv.length >= 1],
  ['i50', 'Oficina aberta', 'Faça 50 invenções.', 0, () => D.inv.length >= 50],
  ['i300', 'Patente requerida', 'Faça 300 invenções.', 0, () => D.inv.length >= 300],
  ['i1000', 'Fábrica de esquisitice', 'Faça 1.000 invenções.', 0, () => D.inv.length >= 1000],
  ['l1', 'Virou lenda', 'Junte até passar de quatro partes.', 0, () => lendas() >= 1],
  ['l25', 'Contador de causos', 'Junte 25 lendas.', 0, () => lendas() >= 25],
  ['j1000', 'Calo na mão', 'Junte 1.000 vezes.', 0, () => D.juntadas >= 1000],
  ['e10', 'Dez prótons', 'Tenha 10 elementos da tabela.', 0, () => els() >= 10],
  ['e60', 'Metade da tabela', 'Tenha 59 elementos da tabela.', 0, () => els() >= 59],
  ['e118', 'Tabela completa', 'Tenha os 118 elementos.', 0, () => els() >= 118],
  ['bichos', 'Arca', 'Ache 60 bichos.', 0, () => qCap('Bichos') >= 60],
  ['comida', 'Mesa posta', 'Ache 40 comidas.', 0, () => qCap('Comida') >= 40],
  ['espaco', 'Cabeça na lua', 'Ache tudo do espaço.', 0, () => capCheia('Espaço')],
  ['medo', 'Sem medo do escuro', 'Ache todas as assombrações.', 0, () => capCheia('Assombrações')],
  ['musica', 'Forró completo', 'Ache tudo de música.', 0, () => capCheia('Música')],
  ['ditados', 'Como dizia minha avó', 'Ache todos os ditados.', 0, () => capCheia('Ditados')],
  ['s5', 'Curioso', 'Ache 5 segredos.', 0, () => qCap('Segredos') >= 5],
  ['s30', 'Enxerido', 'Ache 30 segredos.', 0, () => qCap('Segredos') >= 30],
  ['stodos', 'Não tem mais segredo', 'Ache todos os segredos.', 0, () => capCheia('Segredos')],
  ['enc1', 'Freguês satisfeito', 'Entregue uma encomenda.', 0, () => (D.entregues || 0) >= 1],
  ['enc15', 'Entrega em domicílio', 'Entregue 15 encomendas.', 0, () => (D.entregues || 0) >= 15],
  ['enc40', 'O bairro inteiro te conhece', 'Entregue 40 encomendas.', 0, () => (D.entregues || 0) >= 40],
  ['ouro', 'Toque de Midas', 'Faça um bicho de ouro.', 0, n => n && QI.cabeca(n) && QI.cat(QI.cabeca(n)) === 'ani' && mods(n).includes('m:ouro')],
  ['cap', 'Capivarologia', 'Tenha 15 invenções com capivara.', 0, () => { let s = 0; for (const k of D.inv) if (k.includes('capivara') && ++s >= 15) return true; return false; }],
  ['mesa', 'Bagunça organizada', 'Deixe 40 coisas no papel ao mesmo tempo.', 0, () => QI.itens && QI.itens.length >= 40],
  ['colosso', 'Maior que a mesa', 'Faça algo colossal.', 0, n => n && mods(n).includes('colossal')],
  ['comprido', 'Fôlego', 'Invente algo com nome de mais de 60 letras.', 0, n => n && QI.nome(n).length > 60],
  ['nada', 'Mãos vazias', 'Faça nada.', 1, () => QI.tem.has('nada')],
  ['tudo', 'Mãos cheias', 'Faça tudo.', 1, () => QI.tem.has('tudo')],
  ['madrugada', 'Vai dormir', 'Jogue entre três e cinco da manhã.', 1, n => { const h = new Date().getHours(); return !!n && h >= 3 && h < 5; }],
  ['vassoura', 'Casa limpa', 'Varra 30 coisas de uma vez.', 1, (n, x) => x && x.varreu >= 30],
  ['palavra', 'Palavra mágica', 'Escreva uma palavra escondida na busca.', 1, (n, x) => x && x.palavra],
  ['sete', 'Toc toc', 'Bata sete vezes no nome do jogo.', 1, (n, x) => x && x.sete],
];
/* devolve as que acabaram de sair */
QI.confere = (n, x) => { const l = D.conq || (D.conq = []), o = []; for (const c of C) if (!l.includes(c[0])) { let v = false; try { v = c[4](n, x); } catch (e) {} if (v) { l.push(c[0]); o.push(c); } } if (o.length) QI.salvar(); return o; };
})();
