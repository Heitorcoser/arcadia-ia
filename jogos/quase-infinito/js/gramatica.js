/* Quase Infinito — o motor das combinações.
   1. Receita feita à mão. 2. Se não houver, a gramática abaixo monta uma invenção que faz sentido:
   material, clima, lugar, jeito, profissão, "com", "no", híbridos e moldes ("Livro sobre...").
   Cada coisa junta no máximo 4 partes. Quem passa disso vira Lenda. */
(function (R) {
const QI = R.QI = R.QI || {};
const norm = QI.norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const MAX = QI.MAX = 4;

/* ---------- átomos: tudo que foi escrito à mão ---------- */
const A = QI.A = Object.create(null), ORD = QI.ORD = [], REC = QI.REC = new Map(), POR = QI.POR = Object.create(null), CAPS = QI.CAPS = [];
const par = (a, b) => a < b ? a + '+' + b : b + '+' + a;
const novo = (id, o) => { o.id = id; o.i = ORD.length; A[id] = o; ORD.push(id); return o; };
const receita = (a, b, r) => { const k = par(a, b); if (!REC.has(k)) { REC.set(k, r); (POR[r] = POR[r] || []).push([a, b]); } };
QI.INICIO = 'fogo agua terra frio calor vento hidrogenio carbono oxigenio silicio ferro'.split(' ');
QI.EL = [];
let cap = '', pend = [];
for (const l of R.QI_DADOS.join('\n').split('\n')) {
  if (!l) continue;
  if (l[0] === '@') { cap = l.slice(1); if (!CAPS.includes(cap)) CAPS.push(cap); continue; }
  const p = l.split('|'), id = norm(p[0]);
  novo(id, { nome: p[0], g: p[1].toLowerCase(), pl: p[1] < 'a', cat: p[2], cap, frase: p[4] || '' });
  for (const r of p[3].split(',')) if (r) pend.push([r, id]);
}
CAPS.splice(CAPS.length - 1, 0, 'Tabela periódica');
for (const e of R.QI_ELEMENTOS) { const id = norm(e.nome); novo(id, { nome: e.nome, g: e.g, cat: e.fam === 'g' ? 'gas' : 'mat', cap: 'Tabela periódica', frase: e.frase, z: e.z, s: e.s, fam: e.fam }); QI.EL[e.z] = id; }
/* o que chegou na 1.1 entra depois, para a ordem das antigas (e o nome das invenções guardadas) não mudar */
for (const l of (R.QI_DADOS2 || []).join('\n').split('\n')) {
  if (!l) continue;
  if (l[0] === '@') { cap = l.slice(1); if (!CAPS.includes(cap)) CAPS.splice(CAPS.indexOf('Tabela periódica'), 0, cap); continue; }
  const p = l.split('|'), id = norm(p[0]);
  novo(id, { nome: p[0], g: p[1].toLowerCase(), pl: p[1] < 'a', cat: p[2], cap, frase: p[4] || '' });
  for (const r of p[3].split(',')) if (r) pend.push([r, id]);
}
for (const r of (R.QI_EXTRAS + ';' + (R.QI_EXTRAS2 || '')).split(';')) { const q = r.trim().split('='); if (q[1]) pend.push([q[0], q[1]]); }
for (const [r, id] of pend) { const q = r.split('+'); receita(q[0], q[1], id); }
QI.TOTAL = ORD.length;

/* ---------- português: plural, gênero, artigos ---------- */
const PL = { 'agua-viva': 'Águas-vivas', 'estrela-do-mar': 'Estrelas-do-mar', 'beija-flor': 'Beija-flores', 'vaga-lume': 'Vaga-lumes', 'guarda-chuva': 'Guarda-chuvas', 'cata-vento': 'Cata-ventos', 'arranha-ceu': 'Arranha-céus', 'arco-iris': 'Arco-íris', 'bicho-papao': 'Bichos-papões', 'vira-lata-caramelo': 'Vira-latas caramelo', 'cao': 'Cães', 'pao': 'Pães', 'pao-de-queijo': 'Pães de queijo', 'mao': 'Mãos', 'alemao': 'Alemães', 'peixe-lanterna': 'Peixes-lanterna', 'capivara-na-banheira': 'Capivaras na banheira', 'onibus': 'Ônibus', 'lapis': 'Lápis', 'virus': 'Vírus', 'oasis': 'Oásis', 'et': 'ETs', 'et-do-interior': 'ETs do interior', 'mula-sem-cabeca': 'Mulas sem cabeça', 'chinelo-de-vo': 'Chinelos de vó', 'voce': 'Vocês', 'acai': 'Açaís', 'pao-que-caiu-para-cima': 'Pães que caíram para cima', 'galinha-espacial': 'Galinhas espaciais', 'fogo-fatuo': 'Fogos-fátuos', 'cristal': 'Cristais', 'inteligencia-artificial': 'Inteligências artificiais', 'estacao-espacial': 'Estações espaciais', 'algodao-doce': 'Algodões-doces', 'super-heroi': 'Super-heróis', 'cachorro-quente': 'Cachorros-quentes', 'gas-carbonico': 'Gás carbônico', 'gato-de-schrodinger': 'Gatos de Schrödinger', 'torrada-com-gato': 'Torradas com gato', 'girassol': 'Girassóis', 'farol': 'Faróis', 'anzol': 'Anzóis' };
const pal = w => {
  if (/ão$/.test(w)) return w.slice(0, -2) + 'ões'; if (/m$/.test(w)) return w.slice(0, -1) + 'ns';
  if (/[aeou]l$/.test(w)) { const x = w.slice(0, -2), v = w[w.length - 2]; return x + ({ a: 'a', e: 'é', o: 'ó', u: 'u' })[v] + 'is'; }
  if (/il$/.test(w)) return w.slice(0, -2) + 'is'; if (/ês$/.test(w)) return w.slice(0, -2) + 'eses'; if (/ás$/.test(w)) return w.slice(0, -2) + 'ases';
  if (/[rz]$/.test(w)) return w + 'es'; if (/[sx]$/.test(w)) return w; return w + 's';
};
const PREP = /^(de|do|da|dos|das|com|sem|na|no|que|para)$/;
QI.plural = nome => { const w = nome.split(' '); for (let i = 0; i < w.length; i++) { if (PREP.test(w[i])) break; w[i] = w[i].includes('-') ? w[i].split('-').map(pal).join('-') : pal(w[i]); } return w.join(' '); };
for (const id of ORD) { const a = A[id]; a.plural = a.pl ? a.nome : PL[id] || QI.plural(a.nome); }
/* o que não se conta fica no singular: "chuva de areia" */
const CONTA = { con: 1, vei: 1, maq: 1, obj: 1, ani: 1, ser: 1, gen: 1, pla: 1, com: 1, lug: 1, ast: 1 };
const NCONTA = new Set('arroz feijao milho comida carne farinha acai lixo algodao bambu grama musgo trigo cana sol universo espaco ceu marte saturno jupiter lua mel manteiga sal pipoca feijoada policia gente familia claude floppa arcadia iara voce criador fogos-de-artificio macarrao molho sopa batata-frita queijo chocolate iogurte pave sertao caatinga polo mamute-x sistema-solar loira-do-banheiro alga'.split(' '));
const PROPRIO = new Set('marte saturno jupiter claude floppa arcadia big-bang et et-do-interior iara natal carnaval saci curupira boitata sol-x voce-x quase-infinito'.split(' '));
const SEMART = new Set('marte saturno jupiter claude voce'.split(' '));
const min = s => /^[A-ZÀ-Ú]{2}/.test(s) ? s : s[0].toLowerCase() + s.slice(1);

/* ---------- modificadores ----------
   casa (só um por casa) | texto. {o}: o/a/os/as  {r}: r/ra/res/ras  {s}: ''/s  {l}: l/is  {z}: z/zes  {vel}: el/eis */
const flex = (t, g, p) => t.replace(/\{(\w+)\}/g, (_, k) => {
  const f = g === 'f'; switch (k) { case 'o': return (f ? 'a' : 'o') + (p ? 's' : ''); case 'r': return p ? (f ? 'ras' : 'res') : f ? 'ra' : 'r'; case 's': return p ? 's' : ''; case 'l': return p ? 'is' : 'l'; case 'z': return p ? 'zes' : 'z'; case 'el': return p ? 'eis' : 'el'; }
  return '';
});
const VIVO = 'ani ser gen', CONC = 'con vei maq obj ani ser gen pla com lug ast', FEITO = 'con vei maq obj';
const cats = s => { const o = Object.create(null); for (const c of s.split(' ')) o[c] = 1; return o; };
/* id | casa | aceita | texto (ou texto por tipo) | quem aplica */
const M = QI.M = Object.create(null), VEM = QI.VEM = Object.create(null);
const V = 'V', TODO = CONC + ' abs fen';
const LISTA = `
fogo|TEMP|${CONC}|em chamas|fogo incendio brasa lava fogueira plasma
calor|TEMP|${CONC} mat liq|V:suad{o};com:quentinh{o};lug:escaldante{s};mat:derretid{o};liq:fervendo;con:abafad{o};*:quente{s}|calor verao sol
frio|TEMP|${CONC} mat liq|V:congelad{o};com:gelad{o};liq:gelad{o};*:congelad{o}|frio inverno zero-absoluto nevasca geladeira
zumbi|VIDA|ani gen pla com vei con|zumbi{s}|zumbi
fantasma|VIDA|${CONC}|fantasma{s}|fantasma cadaver
robo|VIDA|ani gen ser pla|robô{s}|robo
mecanico|VIDA|ani gen ser pla|mecânic{o}|maquina motor engrenagem
vampiro|VIDA|ani pla com gen obj vei maq con|vampir{o}|vampiro
et|VIDA|${CONC}|alienígena{s}|et disco-voador
mumia|VIDA|ani gen ser com|mumificad{o}|mumia tumba
magia|VIDA|${CONC} liq mat gas|mágic{o}|magia mago varinha pocao
encantado|VIDA|${CONC} liq|encantad{o}|fada bruxa
monstro|VIDA|con vei maq obj com pla lug ast gen|monstruos{o}|monstro
heroico|VIDA|ani ser obj vei maq|heroic{o}|super-heroi
bebe|IDADE|ani ser|bebê{s}|bebe crianca
vivo|VIDA|obj con vei maq com lug|viv{o}|vida
tempo|IDADE|${TODO}|antig{o}|tempo relogio ampulheta
prehist|IDADE|${CONC}|pré-históric{o}|dinossauro fossil caverna mamute
futuro|IDADE|${CONC} abs|do futuro|maquina-do-tempo
vovo|IDADE|con vei maq obj com lug ast pla|da vovó|vovo croche
medieval|IDADE|gen vei obj maq com con|medieva{l}|cavaleiro castelo
gigante|TAM|${CONC} mat liq gas abs fen|abs:enorme{s};fen:enorme{s};mat:em montanha;liq:sem fim;gas:sem fim;*:gigante{s}|gigante
colossal|TAM|${CONC}|colossa{l}|
mini|TAM|${CONC} abs fen|minúscul{o}|microscopio bacteria formiga
atomico|TAM|${CONC}|atômic{o}|atomo usina-nuclear
raio|FORCA|${CONC}|elétric{o}|raio eletricidade tempestade tomada bateria lampada
radiacao|FORCA|${CONC} liq mat|radioativ{o}|radiacao
ima|FORCA|${CONC}|magnétic{o}|ima magnetismo
laser|FORCA|vei maq obj con ani ser|a laser|laser
explosivo|FORCA|con vei maq obj ani ser pla com lug ast liq mat abs|explosiv{o}|explosao bomba polvora
luz|FORCA|${CONC} liq|luminos{o}|luz vaga-lume
sombra|FORCA|${CONC} abs|sombri{o}|escuridao sombra
digital|FORCA|${CONC} abs|digita{l}|computador codigo chip
online|FORCA|${CONC} abs|da internet|internet
pesado|FORCA|${CONC}|pesad{o}|gravidade buraco-negro
espremido|FORCA|${CONC}|espremid{o}|pressao
tremulo|FORCA|${CONC}|trêmul{o}|terremoto
oco|FORCA|${CONC}|oc{o}|vacuo buraco
barulho|JEITO|${CONC} abs|barulhent{o}|som trovao sino tambor
quieto|JEITO|${CONC} abs|silencios{o}|silencio
amor|JEITO|${TODO}|V:apaixonad{o};fen:apaixonad{o};*:do amor|amor coracao
triste|JEITO|${TODO}|triste{s}|tristeza lagrima
feliz|JEITO|${TODO}|feli{z}|alegria riso
raiva|JEITO|${TODO}|furios{o}|raiva
medo|JEITO|${TODO}|V:medros{o};*:do medo|medo
sono|JEITO|${TODO}|sonolent{o}|sono cama preguica rede
sabio|JEITO|${VIVO} con obj maq pla|sábi{o}|sabedoria coruja biblioteca
esperto|JEITO|${CONC}|inteligente{s}|inteligencia cerebro
ia|JEITO|${CONC}|com inteligência artificial|inteligencia-artificial
musical|JEITO|${CONC}|musica{l}|musica instrumento
danca|JEITO|${CONC}|dançante{s}|danca
poetico|JEITO|${TODO}|poétic{o}|poesia
secreto|JEITO|${TODO}|secret{o}|segredo ninja
misterio|JEITO|${TODO}|misterios{o}|misterio
sorte|JEITO|${CONC}|da sorte|sorte trevo
rico|JEITO|${TODO}|V:ric{o};*:car{o}|dinheiro tesouro
poder|JEITO|${TODO}|poderos{o}|poder
justo|JEITO|${CONC}|justiceir{o}|justica
foralei|JEITO|${CONC}|fora da lei|lei
paz|JEITO|${CONC}|da paz|paz
guerra|JEITO|${CONC}|de guerra|guerra
morte|JEITO|${CONC} abs|da morte|morte
doente|JEITO|${CONC} abs|V:doente{s};*:contagios{o}|doenca virus
fome|JEITO|${CONC}|famint{o}|fome
veneno|JEITO|${CONC} abs|venenos{o}|veneno
piada|JEITO|${TODO}|engraçad{o}|piada palhaco
genial|JEITO|${TODO}|genia{l2}|ideia
sonho|JEITO|${CONC}|dos sonhos|sonho
pesadelo|JEITO|${CONC}|dos pesadelos|pesadelo
faz|JEITO|${TODO}|imaginári{o}|imaginacao miragem
fama|JEITO|${TODO}|famos{o}|noticia
arte|JEITO|${CONC} abs|artístic{o}|arte
ciencia|JEITO|${CONC} abs|científic{o}|ciencia
quimico|JEITO|${CONC}|químic{o}|quimica
mate|JEITO|${CONC} abs|matemátic{o}|matematica
saudade|JEITO|abs fen|saudos{o}|
bug|JEITO|${TODO}|bugad{o}|bug
nada|JEITO|${TODO}|invisív{el}|nada
tudo|JEITO|${TODO}|perfeit{o}|tudo
paradoxo|JEITO|${TODO}|impossív{el}|paradoxo
gambiarra|JEITO|${CONC}|de gambiarra|gambiarra
clima|JEITO|${CONC}|climatizad{o}|clima
trabalho|JEITO|${CONC} abs|trabalhado{r}|trabalho
pressa|JEITO|${CONC} abs|apressad{o}|movimento
ferias|JEITO|${CONC}|de férias|viagem
segunda|EPOCA|${CONC} abs|de segunda-feira|segunda-feira
sexta|EPOCA|${CONC} abs|de sexta-feira|sexta-feira
natal|EPOCA|${CONC} abs|de Natal|natal
carnaval|EPOCA|${CONC} abs|de Carnaval|carnaval
junino|EPOCA|${CONC}|junin{o}|festa-junina
samba|EPOCA|${CONC}|sambista{s}|samba
forro|EPOCA|${CONC}|forrozeir{o}|forro
futebol|EPOCA|${CONC}|V:craque{s} de bola;*:de futebol|futebol estadio
xadrez|EPOCA|${CONC}|de xadrez|xadrez
dia|EPOCA|${CONC} abs|diurn{o}|dia
noite|EPOCA|${CONC} abs|noturn{o}|noite
manha|EPOCA|${CONC} abs|da manhã|manha
flor|EPOCA|${CONC}|florid{o}|primavera flor
outono|EPOCA|${CONC} abs|de outono|outono
asa|CORPO|${CONC}|alad{o}|asa
voa|CORPO|${CONC}|voado{r}|vento ventania
rodas|CORPO|con obj maq ani ser pla com|com rodas|roda
chifre|CORPO|${CONC}|chifrud{o}|chifre
dente|CORPO|${CONC}|dentuç{o}|dente
cabelo|CORPO|${CONC}|cabelud{o}|cabelo
barba|CORPO|${CONC}|barbud{o}|barba
perna|CORPO|${CONC}|pernud{o}|perna
espinho|CORPO|${CONC}|espinhos{o}|espinho cacto
orelha|CORPO|${CONC}|orelhud{o}|orelha
invertido|CORPO|${CONC}|de ponta-cabeça|morcego
vermelho|COR|${CONC}|vermelh{o}|sangue
cor|COR|${TODO} mat liq gas|colorid{o}|cor arco-iris
pintado|COR|${CONC}|pintad{o}|tinta
molhado|SUJO|${CONC}|lug:alagad{o};*:molhad{o}|agua poca
chuva|SUJO|con lug pla gen vei maq|encharcad{o}|chuva
lama|SUJO|${CONC}|enlamead{o}|lama
terra|SUJO|${CONC}|enterrad{o}|terra
poeira|SUJO|${CONC}|empoeirad{o}|poeira tempestade-de-areia
ferrugem|SUJO|con vei maq obj ani ser|enferrujad{o}|ferrugem ferro-velho
sabao|SUJO|${CONC}|cheiros{o}|sabao espuma rosa
nevado|SUJO|${CONC}|nevad{o}|neve
lixo|SUJO|${CONC}|fedorent{o}|lixo metano
nevoa|SUJO|${CONC}|envolt{o} em névoa|nevoa fumaca
lunar|LUGAR|${CONC}|lunar{es}|lua
solar|LUGAR|obj|solar{es}|
estelar|LUGAR|${CONC}|estelar{es}|estrela
universal|LUGAR|${CONC} abs|universa{l}|universo
marte|LUGAR|${CONC}|marcian{o}|marte
submarino|LUGAR|${CONC}|submarin{o}|mar submarino oceano
espacial|LUGAR|${CONC}|do espaço|espaco foguete
polar|LUGAR|${CONC}|polar{es}|polo
`;
const pt = (t, g, p) => flex(t.replace('{l2}', p ? 'is' : 'l').replace('{es}', p ? 'es' : ''), g, p);
let mi = 0;
for (const l of LISTA.split('\n')) {
  if (!l) continue; const p = l.split('|'), id = p[0], t = p[3], o = { id, casa: p[1], ok: cats(p[2]), i: mi++, de: p[4].split(' ').filter(Boolean) };
  if (t.includes(':')) { o.tx = {}; for (const q of t.split(';')) { const [c, v] = q.split(':'); if (c === 'V') o.tx.ani = o.tx.ser = o.tx.gen = v; else o.tx[c] = v; } } else o.tx = { '*': t };
  M[id] = o; for (const a of o.de) if (A[a]) VEM[a] = id;
}
/* modificadores que nascem dos próprios átomos */
const auto = (pre, casa, aid, ok) => { const id = pre + ':' + aid; M[id] = { id, casa, ok, i: 1000 + A[aid].i, de: [aid], aid }; if (!VEM[aid]) VEM[aid] = id; };
const okMat = cats(CONC + ' fen abs'), okCom = cats('con vei maq obj ani ser pla com lug ast fen'), okBanho = cats(CONC), okLug = cats('con vei maq obj ani ser gen pla com'), okProf = cats('ani ser');
for (const id of ORD) {
  const a = A[id];
  if (a.cat === 'mat') auto('m', 'MAT', id, okMat);
  else if (a.cat === 'com') auto('m', 'MAT', id, okCom);
  else if (a.cat === 'liq') auto('b', 'BANHO', id, okBanho);
  else if (a.cat === 'gas') auto('g', 'BANHO', id, okBanho);
  else if (a.cat === 'lug' || a.cat === 'con' || a.cat === 'ast') auto('l', 'LUGAR', id, okLug);
  else if (a.cat === 'gen') auto('p', 'PROF', id, okProf);
}
const nuv = { nuvem: 1, nevoa: 0, aurora: 1 }; for (const k in nuv) if (nuv[k]) { delete VEM[k]; auto('m', 'MAT', k, okMat); }
const feminino = n => { if (n === 'Rei') return 'Rainha'; if (/or$/.test(n)) return n + 'a'; if (/(eiro|ico|ano|aço|eta|ário|edro|ólogo)$/.test(n) && !/eta$/.test(n)) return n.slice(0, -1) + 'a'; return n; };
const daCom = (a, g2) => { /* "de + artigo" */ if (SEMART.has(a.id)) return 'de ' + a.nome; const art = a.pl ? (a.g === 'f' ? 'das ' : 'dos ') : a.g === 'f' ? 'da ' : 'do '; return art + nomeMin(a); };
const nomeMin = a => a.id === 'indio' ? 'índio metálico' : PROPRIO.has(a.id) ? a.nome : min(a.nome);
const texto = QI.textoMod = (mid, cat, g, p) => {
  const m = M[mid]; if (!m.aid) return pt(m.tx[cat] || m.tx['*'], g, p);
  const a = A[m.aid];
  switch (mid[0]) { case 'm': return 'de ' + nomeMin(a); case 'b': return pt('banhad{o} em ', g, p) + nomeMin(a); case 'g': return pt('chei{o} de ', g, p) + nomeMin(a); case 'l': return daCom(a); case 'p': { const n = min(g === 'f' ? feminino(a.nome) : a.nome); return p ? QI.plural(n) : n; } }
};
const ORDEM = { CORPO: 0, VIDA: 1, PROF: 2, JEITO: 3, TAM: 4, IDADE: 5, FORCA: 6, COR: 7, SUJO: 8, MAT: 9, BANHO: 10, TEMP: 11, LUGAR: 12, EPOCA: 13 };

/* ---------- moldes: coisas que embrulham outra ----------
   {x} singular  {xs} plural (ou singular, se não se conta)  {do} do/da x  {dos} dos/das xs */
const W = QI.W = Object.create(null);
const TUDO = CONC + ' mat liq gas fen abs';
for (const l of `
livro|90|${TUDO}|Livro sobre {xs}
cordel|92|${CONC} fen abs|Cordel {do}
historia|60|${TUDO}|História {do}
filme|88|${TUDO}|Filme sobre {xs}
jornal|58|${TUDO}|Jornal {do}
piada|40|${CONC}|Piada de {x}
museu|95|${TUDO}|Museu {dos}
estatua|80|ani ser gen vei obj maq com pla con ast|Estátua de {x}
pintura|70|${CONC} fen abs|Pintura de {x}
fotografia|72|${CONC} fen|Foto de {x}
desenho|68|${CONC} fen abs|Desenho de {x}
xilogravura|74|${CONC} fen abs|Xilogravura de {x}
brinquedo|30|con vei maq obj ani ser gen ast|{X} de brinquedo
loja|93|vei maq obj ani com pla ser|Loja de {xs}
fabrica|94|vei maq obj com ani ser mat liq gas abs|Fábrica de {xs}
mercado|91|com pla mat liq obj ani|Mercado de {xs}
zoologico|91|ani ser|Zoológico de {xs}
templo|89|ani ser gen com obj maq vei fen abs ast|Templo {do}
restaurante|89|ani ser gen com|Restaurante {do}
circo|87|ani ser gen vei|Circo {dos}
festa|50|${CONC}|Festa {dos}
jogo|55|${CONC} fen abs|Jogo {do}
videogame|57|${CONC} fen abs|Videogame {do}
planeta|96|ani ser gen vei maq obj com pla con|Planeta {dos}
constelacao|65|ani ser gen vei maq obj com pla con|Constelação {do}
som|35|ani ser vei maq obj fen con lug|Som de {x}
chuva|45|ani ser obj com mat ast liq|Chuva de {xs}
tornado|47|ani ser obj com mat vei liq maq gen pla|Tornado de {xs}
furacao|47|ani ser obj com mat vei liq maq gen pla|Furacão de {xs}
avalanche|46|ani ser obj com mat vei maq gen pla|Avalanche de {xs}
onda|44|ani ser obj com mat vei maq gen liq|Onda de {xs}
arvore|48|com obj maq vei|Pé de {x}
semente|36|vei maq obj con ani ser com pla lug ast|Semente de {x}
ovo|37|ani ser vei maq con|Ovo de {x}
mascara|38|ani ser gen com ast pla|Máscara de {x}
caixa|43|ani com obj maq mat fen|Caixa de {xs}
presente|42|ani com obj maq vei|{X} de presente
carta|41|ani ser gen ast|Carta para {um}
mapa|48|lug con ast|Mapa {do}
fossil|39|obj maq vei com pla ser|Fóssil de {x}
saudade|33|${CONC} fen abs|Saudade {do}
medo|31|con vei maq obj com lug pla fen abs|Medo de {x}
sonho|32|${CONC} fen abs|Sonho com {xs}
escola|86|ani ser gen vei maq com|Escola de {xs}
hospital|86|ani ser gen vei maq obj com pla|Hospital de {xs}
fantasia|1|ani|Fantasia de {x}
porto|1|ani|Porto de {xs}
corrida|1|ani|Corrida de {xs}
sorvete|44|com|Sorvete de {x}
pizza|45|com|Pizza de {x}
bolo|46|com|Bolo de {x}
suco|43|com|Suco de {x}
sopa|42|com|Sopa de {x}
torre|85|obj com ani vei maq|Torre de {xs}
estadio|84|ani ser gen|Estádio {dos}
prisao|84|ani ser obj maq com|Prisão de {xs}
aeroporto|83|ani ser gen obj com|Aeroporto de {xs}
clube|1|ani|Clube {dos}
`.split('\n')) { if (!l) continue; const p = l.split('|'); if (A[p[0]]) W[p[0]] = { id: p[0], pri: +p[1], ok: cats(p[2]), t: p[3] }; }

/* ---------- a árvore de uma coisa ----------
   a átomo {id,m} · h híbrido {a,b,m} · e "com" {a,l} · n "no" {a,b} · d "que dá" {a,b} · x mistura {l} · w molde {id,m,x} · l lenda {x} */
const RANK = { gen: 16, ani: 15, ser: 14, vei: 13, con: 12, maq: 11, pla: 10, obj: 9, com: 8, lug: 7, ast: 6, abs: 5, fen: 4, liq: 3, mat: 2, gas: 1 };
const RCOM = { con: 16, lug: 15, ast: 14, vei: 13, maq: 12, gen: 11, ser: 10, ani: 9, pla: 8, obj: 7, com: 6, fen: 5, abs: 4, mat: 3, liq: 2, gas: 1 };
const at = (id, m) => ({ t: 'a', id, m: m || [] });
const cat = QI.cat = n => { switch (n.t) { case 'a': return A[n.id].cat; case 'h': return A[n.a].cat; case 'e': case 'n': case 'd': return cat(n.a); case 'x': return 'mat'; case 'w': return A[n.id].cat; case 'l': return 'lenda'; } };
const peso = QI.peso = n => { switch (n.t) { case 'a': return 1 + n.m.length; case 'h': return 2 + n.m.length; case 'e': return peso(n.a) + n.l.reduce((s, x) => s + peso(x), 0); case 'n': case 'd': return peso(n.a) + peso(n.b); case 'x': return n.l.length; case 'w': return 1 + n.m.length + peso(n.x); case 'l': return MAX + 1; } };
const ms = m => m.length ? '~' + (m.length > 1 ? m.slice().sort().join(',') : m[0]) : '';
const chave = QI.chave = n => {
  if (n.k) return n.k; let k;
  switch (n.t) {
    case 'a': k = n.id + ms(n.m); break;
    case 'h': k = '(' + n.a + '^' + n.b + ')' + ms(n.m); break;
    case 'e': k = '(' + chave(n.a) + '&' + n.l.map(chave).sort().join('&') + ')'; break;
    case 'n': k = '(' + chave(n.a) + '@' + chave(n.b) + ')'; break;
    case 'd': k = '(' + chave(n.a) + '!' + chave(n.b) + ')'; break;
    case 'x': k = '{' + n.l.slice().sort().join('+') + '}'; break;
    case 'w': k = n.id + ms(n.m) + '[' + chave(n.x) + ']'; break;
    case 'l': k = '*' + chave(n.x); break;
  }
  return n.k = k;
};
/* lê a chave de volta (é assim que o jogo salva) */
QI.ler = k => {
  let i = 0; const nomear = /[a-z0-9-]/;
  const id = () => { let s = ''; while (i < k.length && nomear.test(k[i])) s += k[i++]; return s; };
  const mods = () => { const m = []; if (k[i] === '~') { i++; for (;;) { let s = ''; while (i < k.length && /[a-z0-9:-]/.test(k[i])) s += k[i++]; if (!M[s]) throw 0; m.push(s); if (k[i] === ',') i++; else break; } } return m; };
  const no = () => {
    if (k[i] === '*') { i++; return { t: 'l', x: no() }; }
    if (k[i] === '{') { i++; const l = [id()]; while (k[i] === '+') { i++; l.push(id()); } i++; if (l.some(x => !A[x])) throw 0; return { t: 'x', l }; }
    if (k[i] === '(') {
      i++; const a = no(), op = k[i++]; let r;
      if (op === '^') { const b = id(); if (!A[b]) throw 0; r = { t: 'h', a: a.id, b, m: [] }; }
      else if (op === '&') { const l = [no()]; while (k[i] === '&') { i++; l.push(no()); } r = { t: 'e', a, l }; }
      else if (op === '@') r = { t: 'n', a, b: no() }; else if (op === '!') r = { t: 'd', a, b: no() }; else throw 0;
      if (k[i++] !== ')') throw 0; if (r.t === 'h') r.m = mods(); return r;
    }
    const d = id(); if (!A[d]) throw 0; const m = mods();
    if (k[i] === '[') { i++; const x = no(); if (k[i++] !== ']' || !W[d]) throw 0; return { t: 'w', id: d, m, x }; }
    return at(d, m);
  };
  try { const n = no(); return i === k.length ? n : null; } catch (e) { return null; }
};

/* ---------- nomes ---------- */
const gen = QI.gen = n => { switch (n.t) { case 'a': case 'w': return n.t === 'w' && W[n.id].t[1] === 'X' ? gen(n.x) : n.id === 'arvore' && n.t === 'w' ? 'm' : A[n.id].g; case 'h': return A[n.a].g; case 'e': case 'n': case 'd': return gen(n.a); case 'x': return 'f'; case 'l': return 'f'; } };
const conta = n => { switch (n.t) { case 'a': return !!CONTA[A[n.id].cat] && !NCONTA.has(n.id); case 'h': return true; case 'e': case 'n': case 'd': return conta(n.a); case 'w': return !!CONTA[A[n.id].cat] || n.id === 'som'; } return false; };
const plu = n => n.t === 'a' ? A[n.id].pl : false;
const comMods = (base, m, c, g, p) => { if (!m.length) return base; const l = m.length > 1 ? m.slice().sort((a, b) => ORDEM[M[a].casa] - ORDEM[M[b].casa]) : m; for (const x of l) base += ' ' + texto(x, c, g, p); return base; };
const nom = (n, p) => {
  switch (n.t) {
    case 'a': { const a = A[n.id]; return comMods(p ? a.plural : a.nome, n.m, a.cat, a.g, p || a.pl); }
    case 'h': { const a = A[n.a], b = A[n.b]; const j = (p ? a.plural : a.nome).split(' ')[0] + '-' + min((p ? b.plural : b.nome)); return comMods(j, n.m, a.cat, a.g, p); }
    case 'e': { const l = n.l.map(x => nomI(x)); return nom(n.a, p) + ' com ' + (l.length > 1 ? l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1] : l[0]); }
    case 'n': { const f = gen(n.b) === 'f'; return nom(n.a, p) + (f ? ' na ' : ' no ') + nomI(n.b); }
    case 'd': return nom(n.a, p) + (p ? ' que dão ' : ' que dá ') + nomI(n.b, conta(n.b));
    case 'x': { const l = n.l.slice().sort((a, b) => A[a].i - A[b].i).map(x => nomeMin(A[x])); return 'Mistura de ' + l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1]; }
    case 'w': {
      const w = W[n.id], a = A[n.id], x = n.x, c = conta(x), g = gen(x), f = g === 'f', pl = plu(x);
      const semA = x.t === 'a' && SEMART.has(x.id);
      let t = w.t.replace('{xs}', () => nomI(x, c)).replace('{x}', () => nomI(x)).replace('{X}', () => nom(x)).replace('{um}', () => semA ? nomI(x) : (f ? 'uma ' : 'um ') + nomI(x))
        .replace('{do}', () => semA ? 'de ' + nomI(x) : (pl ? (f ? 'das ' : 'dos ') : f ? 'da ' : 'do ') + nomI(x))
        .replace('{dos}', () => semA ? 'de ' + nomI(x) : c ? (f ? 'das ' : 'dos ') + nomI(x, true) : (pl ? (f ? 'das ' : 'dos ') : f ? 'da ' : 'do ') + nomI(x));
      if (w.t[1] === 'X') return comMods(p ? t.replace(nom(x), nom(x, true)) : t, n.m, a.cat, g, p);
      const i = t.indexOf(' '); let h = t.slice(0, i); if (p) h = QI.plural(h);
      return comMods(h, n.m, a.cat, gen(n), p) + t.slice(i);
    }
    case 'l': { const f = gen(n.x) === 'f', x = n.x; return 'A lenda ' + (x.t === 'a' && SEMART.has(x.id) ? 'de ' : plu(x) ? (f ? 'das ' : 'dos ') : f ? 'da ' : 'do ') + nomI(x); }
  }
};
const nomI = (n, p) => { const s = nom(n, p); const id = n.t === 'a' || n.t === 'h' ? (n.t === 'a' ? n.id : n.a) : n.t === 'e' || n.t === 'n' || n.t === 'd' ? (n.a.t === 'a' ? n.a.id : '') : ''; return PROPRIO.has(id) ? s : min(s); };
QI.nome = n => nom(n);

/* ---------- juntar ---------- */
const simples = n => n.t === 'a' && !n.m.length;
const cabeca = n => { switch (n.t) { case 'a': return n; case 'h': case 'w': return n; case 'e': case 'n': case 'd': return cabeca(n.a); } return null; };
const trocaCabeca = (n, h) => { switch (n.t) { case 'a': case 'h': case 'w': return h; case 'e': return { t: 'e', a: trocaCabeca(n.a, h), l: n.l }; case 'n': return { t: 'n', a: trocaCabeca(n.a, h), b: n.b }; case 'd': return { t: 'd', a: trocaCabeca(n.a, h), b: n.b }; } };
const essencia = n => { switch (n.t) { case 'a': return n.m.length ? at(n.id) : n; case 'h': return at(n.a); case 'e': case 'n': case 'd': return essencia(n.a); case 'x': return at(n.l[0]); case 'w': return at(n.id); case 'l': return essencia(n.x); } };
/* põe um modificador; devolve null se não couber no tipo ou se já estiver lá */
const pode = (mid, n) => { const h = cabeca(n); return h && M[mid].ok[cat(h)] && !(mid === 'amor' && MIUDO.test(chave(n))) && !(h.t === 'a' && (M[mid].aid === h.id || M[mid].de.includes(h.id))); };
const poe = (n, mid) => {
  const h = cabeca(n); if (!pode(mid, n) || h.m.includes(mid)) return null;
  const casa = M[mid].casa, m = h.m.filter(x => M[x].casa !== casa); m.push(mid);
  return trocaCabeca(n, { ...h, m, k: undefined });
};
const tira = (n, ids) => { const h = cabeca(n); if (!h || !h.m.length) return null; const m = h.m.filter(x => !ids.includes(x)); return m.length === h.m.length ? null : trocaCabeca(n, { ...h, m, k: undefined }); };
/* antídotos: o que desfaz o quê */
const DESFAZ = {};
const anti = (q, ids) => { for (const a of q.split(' ')) if (A[a]) DESFAZ[a] = ids.split(' '); };
anti('fogo calor brasa lava sol fogueira verao incendio', 'frio nevado'); anti('agua gelo frio neve inverno chuva', 'fogo calor');
anti('sabao banheiro', 'lama poeira terra lixo ferrugem'); anti('remedio medico hospital ambulancia', 'zumbi doente veneno'); anti('luz sol', 'sombra'); anti('escuridao', 'luz');
anti('alegria piada', 'triste raiva medo'); anti('paz', 'raiva guerra'); anti('cafe despertador', 'sono'); anti('comida', 'fome'); anti('gravidade', 'voa asa'); anti('silencio', 'barulho'); anti('vento ventilador', 'molhado chuva');
for (const k in A) if (A[k].cat === 'com' && !DESFAZ[k]) DESFAZ[k] = ['fome'];

const lenda = n => ({ t: 'l', x: n });
/* respeita o limite de partes: se passar, a coisa vira lenda */
const cabe = (r, A0, B0) => {
  if (!r) return null; if (r.t === 'l' || peso(r) <= MAX) return r;
  const g = peso(A0) >= peso(B0) ? A0 : B0;
  return peso(g) >= MAX ? lenda(g) : null;
};
const nivelW = n => n.t === 'w' ? 1 + nivelW(n.x) : 0;
const temW = (n, id) => n.t === 'w' && (n.id === id || temW(n.x, id));

/* criança não mexe com coisa perigosa: a vó resolve */
const MIUDO = /\b(crianca|bebe|irmao|gemeos|familia|esconde-esconde)\b/, PERIGO = /\b(bomba|polvora|faca|veneno|tanque|explosao|explosivo|espada|lanca|usina-nuclear|radiacao|canhao|catapulta|botao-vermelho|chuva-de-canivete|fogo|incendio|fogueira|brasa|lava|plasma|laser|gasolina|acido|piranha|raio|eletricidade|tomada|machado|serra)\b/, LUTO = /\b(morte|cadaver|tumba|cemiterio|doenca|virus)\b/;
/* escola, hospital e casa de fé em apuros chamam o bombeiro. Bicho parente nosso não vira apelido de gente. */
const ABRIGO = /\b(escola|hospital|igreja|templo|santo-de-casa)\b/, ATAQUE = /\b(bomba|polvora|tanque|explosao|explosivo|canhao|botao-vermelho|fogo|incendio|guerra)\b/, SIMIO = /\b(macaco|gorila|macaco-no-galho|mico-leao-dourado)\b/;
const deGente = n => { const h = cabeca(n); return !!h && cat(h) === 'gen' || /\b(samba|capoeira|frevo|p:[a-z-]+)\b/.test(chave(n)); };
const vigia = (a, b) => {
  const x = chave(a), y = chave(b);
  if ((SIMIO.test(x) && deGente(b)) || (SIMIO.test(y) && deGente(a))) return 'alegria';
  if ((ABRIGO.test(x) && ATAQUE.test(y)) || (ABRIGO.test(y) && ATAQUE.test(x))) return 'bombeiro';
  const c = MIUDO.test(x) ? y : MIUDO.test(y) ? x : '', m = c === y ? x : y; if (!c) return '';
  if (/\b(noiva|cupido)\b/.test(c) && /\b(crianca|bebe|irmao|gemeos)\b/.test(m)) return 'familia';
  if (sagrada(a, b)) return '';
  return PERIGO.test(c) ? 'chinelo-de-vo' : LUTO.test(c) ? 'tristeza' : '';
};
/* receita feita à mão com nome próprio vale mais que o aviso */
const sagrada = (a, b) => simples(a) && simples(b) && REC.has(par(a.id, b.id));
const junta1 = (a, b) => { /* a e b já em ordem fixa */
  const sa = simples(a), sb = simples(b);
  if (a.t === 'l' || b.t === 'l') return null;
  { const v = vigia(a, b); if (v) return at(v); }
  /* 1. receita feita à mão */
  if (sa && sb) { const r = REC.get(par(a.id, b.id)); if (r) return at(r); const x = A[a.id], y = A[b.id]; if (x.z && y.z) { const z = x.z + y.z; return at(z <= 118 ? QI.EL[z] : 'radiacao'); } }
  /* 2. iguais: cresce */
  if (chave(a) === chave(b)) { const h = cabeca(a); if (!h) return null; if (h.m.includes('colossal')) return lenda(a); return cabe(h.m.includes('gigante') ? poe(a, 'colossal') || lenda(a) : poe(a, 'gigante'), a, b) || (peso(a) >= MAX ? lenda(a) : null); }
  /* 3. antídoto */
  if (sb && DESFAZ[b.id]) { const r = tira(a, DESFAZ[b.id]); if (r) return r; }
  if (sa && DESFAZ[a.id]) { const r = tira(b, DESFAZ[a.id]); if (r) return r; }
  /* 4. a receita das duas essências, herdando os modificadores */
  if (a.t === 'a' && b.t === 'a') {
    const r = REC.get(par(a.id, b.id));
    if (r) { let n = at(r); for (const m of a.m.concat(b.m)) { const h = n.m.some(x => M[x].casa === M[m].casa); if (!h && peso(n) < MAX) n = poe(n, m) || n; } return n; }
  }
  /* 5. moldes */
  const wa = a.t === 'a' && W[a.id], wb = b.t === 'a' && W[b.id];
  const embrulha = (w, x) => { const ww = W[w.id]; if (!ww.ok[cat(x)] || nivelW(x) > 1 || temW(x, w.id) || (x.t === 'a' && x.id === w.id)) return null; return { t: 'w', id: w.id, m: w.m, x }; };
  if (wa || wb) {
    const op = wa && wb ? (wa.pri > wb.pri || (wa.pri === wb.pri && a.id < b.id) ? [[a, b], [b, a]] : [[b, a], [a, b]]) : wa ? [[a, b]] : [[b, a]];
    for (const [w, x] of op) { const r = cabe(embrulha(w, x), a, b); if (r) return r; }
  }
  /* 6. algo já embrulhado: material e clima ficam no molde, o resto entra no recheio */
  for (const [w, o] of a.t === 'w' && b.t === 'w' ? (W[a.id].pri >= W[b.id].pri ? [[a, b]] : [[b, a]]) : a.t === 'w' ? [[a, b]] : b.t === 'w' ? [[b, a]] : []) {
    const mo = o.t === 'a' && VEM[o.id], c = mo && M[mo].casa;
    if (c && (c === 'MAT' || c === 'TEMP' || c === 'TAM' || c === 'SUJO') && pode(mo, w)) { const r = cabe(poe(w, mo), a, b); if (r) return r; }
    const d = o.t === 'w' ? o.x : o, x = junta(w.x, d);
    if (x && x.t !== 'l' && W[w.id].ok[cat(x)] && !temW(x, w.id)) { const r = cabe({ t: 'w', id: w.id, m: w.m, x }, a, b); if (r) return r; }
    return peso(w) >= MAX ? lenda(w) : peso(o) >= MAX ? lenda(o) : junta(w, essenciaMenor(o)) ;
  }
  /* 7. modificadores: quem é mais "coisa" recebe */
  const ma = a.t === 'a' ? VEM[a.id] : a.t === 'x' ? VEM[a.l[0]] : 0, mb = b.t === 'a' ? VEM[b.id] : b.t === 'x' ? VEM[b.l[0]] : 0;
  const ca = cat(a), cb = cat(b);
  const alvo = RANK[ca] > RANK[cb] || (RANK[ca] === RANK[cb] && chave(a) < chave(b)) ? [[a, mb, b], [b, ma, a]] : [[b, ma, a], [a, mb, b]];
  for (const [x, mid, y] of alvo) {
    if (!mid || !pode(mid, x)) continue;
    let r = poe(x, mid); if (!r) continue;
    if (y.t === 'a') for (const m of y.m) { const h = cabeca(r); if (!h.m.some(q => M[q].casa === M[m].casa) && peso(r) < MAX) r = poe(r, m) || r; }
    r = cabe(r, a, b); if (r) return r;
  }
  /* 8. por tipo */
  return tipos(a, b, ca, cb);
};
const essenciaMenor = o => { const e = essencia(o); return chave(e) === chave(o) ? at('misterio') : e; };
const VIVOS = { ani: 1, ser: 1 }, MIST = { mat: 1, liq: 1, gas: 1 };
const lista = n => n.t === 'x' ? n.l : n.t === 'a' ? [n.id] : [essencia(n).id];
const tipos = (a, b, ca, cb) => {
  const pa = peso(a), pb = peso(b); let r = null;
  if (MIST[ca] && MIST[cb]) {
    const l = [...new Set(lista(a).concat(lista(b)))].sort(); if (l.length < 2) return poe(a, 'gigante') || null;
    if (l.length > MAX) return null; r = { t: 'x', l }; return chave(r) === chave(a) || chave(r) === chave(b) ? lenda(r) : r;
  }
  if (a.t === 'x' || b.t === 'x') { const x = a.t === 'x' ? a : b, y = x === a ? b : a; return junta(y, at(x.l.find(q => q !== essencia(y).id) || x.l[0])); }
  const hib = (VIVOS[ca] && VIVOS[cb]) || (ca === cb && (ca === 'gen' || ca === 'vei' || ca === 'maq' || ca === 'pla')) || (VIVOS[ca] && cb === 'pla') || (VIVOS[cb] && ca === 'pla');
  if (hib) {
    const ea = essencia(a), eb = essencia(b);
    if (ea.id !== eb.id && a.t !== 'h' && b.t !== 'h' && a.t === 'a' && b.t === 'a') {
      const [p, q] = RANK[ca] > RANK[cb] || (RANK[ca] === RANK[cb] && A[ea.id].i < A[eb.id].i) ? [a, b] : [b, a];
      let n = { t: 'h', a: p.id, b: q.id, m: [] };
      for (const m of p.m.concat(q.m)) if (peso(n) < MAX && !n.m.some(x => M[x].casa === M[m].casa)) n = poe(n, m) || n;
      return n;
    }
  }
  const vivo = c => VIVOS[c] || c === 'gen';
  if ((vivo(ca) && cb === 'vei') || (vivo(cb) && ca === 'vei')) { const [x, v] = cb === 'vei' ? [a, b] : [b, a]; if (x.t !== 'n' && v.t !== 'n' && v.t !== 'e') { r = { t: 'n', a: x, b: v }; if (peso(r) <= MAX) return r; r = { t: 'n', a: x, b: essencia(v) }; if (peso(r) <= MAX) return r; } }
  if ((ca === 'pla' && CONTA[cb]) || (cb === 'pla' && CONTA[ca])) { const [p, x] = ca === 'pla' ? [a, b] : [b, a]; if (p.t === 'a' && x.t !== 'd') { r = { t: 'd', a: p, b: x }; if (peso(r) <= MAX) return r; } }
  /* "com": o maior carrega o menor */
  const [m, q] = RCOM[ca] > RCOM[cb] || (ca === cb && (pa > pb || (pa === pb && chave(a) < chave(b)))) ? [a, b] : [b, a];
  const poeCom = (m, q) => { const itens = q.t === 'e' ? [q.a, ...q.l] : [q]; if (m.t === 'n') { const z = poeCom(m.a, q); return z && { t: 'n', a: z, b: m.b }; } if (m.t === 'd') return null; const l = m.t === 'e' ? m.l.slice() : []; const base = m.t === 'e' ? m.a : m; for (const x of itens) if (!l.some(y => chave(y) === chave(x)) && chave(x) !== chave(base)) l.push(x); return l.length ? { t: 'e', a: base, l: l.sort((x, y) => chave(x) < chave(y) ? -1 : 1) } : null; };
  r = poeCom(m, q); if (r && peso(r) <= MAX && chave(r) !== chave(m)) return r;
  r = poeCom(m, essencia(q)); if (r && peso(r) <= MAX && chave(r) !== chave(m)) return r;
  const g = pa >= pb ? a : b; return peso(g) >= MAX ? lenda(g) : null;
};
let fundo = 0;
const junta = (a, b) => {
  if (fundo > 6) return null; fundo++;
  let r; try { r = chave(a) <= chave(b) ? junta1(a, b) : junta1(b, a); } finally { fundo--; }
  if (!r) { const g = peso(a) >= peso(b) ? a : b; if (peso(g) >= MAX && g.t !== 'l') r = lenda(g); }
  /* última saída: ninguém volta de mão vazia, só a lenda, que já está pronta */
  if (!r && fundo === 0 && a.t !== 'l' && b.t !== 'l') {
    const [g, q] = peso(a) > peso(b) || (peso(a) === peso(b) && chave(a) < chave(b)) ? [a, b] : [b, a], e = essencia(q);
    if (peso(g) < MAX) { const r1 = g.t !== 'e' && g.t !== 'n' && essencia(g).id !== e.id && !chave(g).includes(e.id) && { t: 'e', a: g, l: [e] }; const r2 = r1 && QI.ler(chave(r1)); r = r2 && chave(r2) === chave(r1) ? r1 : poe(g, 'gigante') || poe(g, 'colossal') || null; }
    if (!r) r = lenda(g);
  }
  if (r) { const k = chave(r); if (fundo === 0 && (k === chave(a) || k === chave(b))) { const g = peso(a) >= peso(b) ? a : b; const x = poe(g, 'gigante'); r = x && peso(x) <= MAX ? x : g.t === 'l' ? null : peso(g) >= MAX ? lenda(g) : r; } }
  return r;
};
QI.junta = junta; QI.at = at; QI.essencia = essencia; QI.cabeca = cabeca;
QI.ehMao = n => n.t === 'a' && !n.m.length;
QI.genero = gen; QI.nomeMin = nomeMin;
})(typeof window !== 'undefined' ? window : globalThis);
if (typeof module !== 'undefined') module.exports = globalThis.QI;
