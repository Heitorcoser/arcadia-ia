/* =========================================================================
   A ESCOLHA · motor da vida: nascer, envelhecer, estudar, trabalhar,
   pessoas, dinheiro, saúde, morte e finais
   ========================================================================= */
'use strict';
(function () {
const { clamp, ri, pick, chance, R, uid, reais, fmt, pesado } = AE.u;
const D = AE.D;

/* ---------------- registro (diário da vida) ---------------- */
AE.log = function (S, texto, tipo = 'n') {
  if (!S.log.length || S.log[S.log.length - 1].idade !== S.idade) S.log.push({ idade: S.idade, l: [] });
  S.log[S.log.length - 1].l.push([texto, tipo]);
  if (S.log.length > 140) S.log.splice(0, S.log.length - 140);
  if (AE.ui && AE.ui.novaLinha) AE.ui.novaLinha(texto, tipo);
};

/* ---------------- atributos ---------------- */
AE.mod = function (S, o) {
  for (const k in o) {
    const v = o[k];
    if (k === 'din') { S.din += v; if (S.din > (S.cont.maxDin || 0)) S.cont.maxDin = S.din; }
    else if (k === 'karma') S.karma = clamp(S.karma + v, 0, 100);
    else if (k === 'fama') { S.fama = clamp(S.fama + v, 0, 100); S.cont.maxFama = Math.max(S.cont.maxFama || 0, S.fama); }
    else if (k === 'seg') S.seg = Math.max(0, Math.round(S.seg + v));
    else if (k in S.st) S.st[k] = clamp(Math.round(S.st[k] + v), 0, 100);
    else if (k in S.hab) S.hab[k] = clamp(S.hab[k] + v * (AE.temTalento(S, k) ? 2 : 1), 0, 100);
  }
};
AE.temTalento = (S, hab) => [S.talento, S.talento2].some(t => t && (D.talentos.find(x => x.id === t) || {}).hab === hab);
AE.talentoNome = id => (D.talentos.find(t => t.id === id) || {}).nome || '';
AE.conta1 = (S, k, n = 1) => { S.cont[k] = (S.cont[k] || 0) + n; return S.cont[k]; };
AE.sorte = S => (S.talento === 'sorte' || S.talento2 === 'sorte') ? 0.12 : 0;

/* ---------------- pessoas ---------------- */
AE.novaPessoa = function (S, rel, o = {}) {
  const g = o.g || (chance(.5) ? 'm' : 'f');
  const p = {
    id: uid(), nome: o.nome || pick(D.nomes(o.pais || S.pais, g)), sobrenome: o.sobrenome || pick(D.sobrenomesDe(o.pais || S.pais)), g, idade: o.idade ?? 0, rel,
    afeto: o.afeto ?? ri(55, 85), vivo: true, genes: o.genes || AE.genesAleatorios(g), apa: o.apa ?? ri(25, 90), int: o.int ?? ri(20, 90),
    din: o.din ?? 0, emprego: o.emprego || null, desde: S.idade, ...o.extra
  };
  S.pessoas.push(p);
  return p;
};
AE.nomeCompleto = p => p.nome + ' ' + p.sobrenome;
AE.pessoa = (S, id) => S.pessoas.find(p => p.id === id);
AE.vivos = (S, rels) => S.pessoas.filter(p => p.vivo && (!rels || rels.includes(p.rel)));
AE.parceiro = S => S.pessoas.find(p => p.vivo && ['namoro', 'noivo', 'conjuge'].includes(p.rel));
AE.relNome = function (p) {
  const f = p.g === 'f';
  return { mae: 'Mãe', pai: 'Pai', irmao: f ? 'Irmã' : 'Irmão', avo: f ? 'Avó' : 'Avô', amigo: f ? 'Amiga' : 'Amigo', namoro: f ? 'Namorada' : 'Namorado', noivo: f ? 'Noiva' : 'Noivo', conjuge: f ? 'Esposa' : 'Marido', ex: f ? 'Ex' : 'Ex', filho: f ? 'Filha' : 'Filho', colega: f ? 'Colega' : 'Colega', inimigo: f ? 'Inimiga' : 'Inimigo', neto: f ? 'Neta' : 'Neto' }[p.rel] || 'Conhecido';
};
const ele = p => p.g === 'f' ? 'ela' : 'ele';
const Ele = p => p.g === 'f' ? 'Ela' : 'Ele';
const o_a = (p, m = 'o', f = 'a') => p.g === 'f' ? f : m;
const do_da = p => p.g === 'f' ? 'da' : 'do';
AE.ele = ele; AE.Ele = Ele; AE.oa = o_a; AE.doda = do_da;
AE.pv = (S, m, f) => S.g === 'f' ? f : m; // palavra no gênero do jogador

/* ---------------- nascer ---------------- */
AE.novaVida = function (o = {}) {
  const g = o.g || (chance(.5) ? 'm' : 'f');
  const fam = D.familias.find(f => f.id === o.familia) || pesado(D.familias.filter(f => f.peso > 0));
  const pais = o.pais || (o.familia === 'realeza' ? 'br' : chance(.72) ? 'br' : pick(D.paises.filter(p => p.id !== 'br')).id);
  const P = D.paisPorId(pais);
  const cidade = pais === 'br' ? (D.cidades.find(c => c.id === o.cidade) || pick(D.cidades)) : { id: P.cidades.includes(o.cidade) ? o.cidade : pick(P.cidades), nome: '', uf: '' };
  if (pais !== 'br') cidade.nome = cidade.id;
  const pesosLocal = { pobre: [45, 30, 25], media: [10, 20, 70], rica: [0, 12, 88], milionaria: [0, 8, 92], realeza: [0, 0, 100] }[fam.id];
  const local = o.local || pesado(D.locais.map((l, i) => ({ id: l.id, peso: pesosLocal[i] }))).id;
  const sobrenome = o.sobrenome || pick(D.sobrenomesDe(pais));
  const S = {
    v: 1, id: uid(), criado: Date.now(), geracao: o.geracao || 1, nome: o.nome || pick(D.nomes(pais, g)), sobrenome, g, idade: 0, vivo: true,
    genes: o.genes || AE.genesAleatorios(g), cidade: cidade.id, pais, paisNatal: pais, idiomas: [P.lingua], paisesMorou: [pais], familia: fam.id,
    st: { fel: ri(60, 95), sau: ri(70, 100), int: ri(20, 90), apa: ri(15, 90) }, karma: 50, fama: 0, seg: 0,
    local, din: 0, divida: 0, talento: o.talento || pick(D.talentos).id, talento2: o.talento2 || null, talentoEscolhido: !!o.talento, talentoRevelado: !!o.talento,
    sonho: o.sonho || null, hab: {}, edu: { nivel: 0, formados: [], escola: null, estudando: null, nota: 0 },
    trab: null, mp: null, apos: false, pensao: 0, melhor: {}, historico: [],
    pessoas: [], pets: [], bens: [], doencas: [], lic: {}, ficha: 0, prisao: null, moradia: 'pais',
    log: [], cont: { maxDin: 0, maxFama: 0 }, flags: {}, vistos: {}, segunda: 1, snap: [], deus: !!o.deus, fim: null
  };
  for (const k in D.habilidades) S.hab[k] = ri(0, 6);
  for (const t of [S.talento, S.talento2]) { const T = D.talentos.find(x => x.id === t); if (T && T.hab) S.hab[T.hab] = ri(14, 24); if (t === 'beleza') S.st.apa = Math.max(S.st.apa, ri(80, 98)); if (t === 'ciencia') S.st.int = Math.max(S.st.int, ri(75, 95)); }
  if (o.st) Object.assign(S.st, o.st);
  // família
  const pai = o.pai || AE.novaPessoa(S, 'pai', { g: 'm', idade: ri(22, 42), sobrenome, din: ri(...fam.heranca) / 4 });
  const mae = o.mae || AE.novaPessoa(S, 'mae', { g: 'f', idade: ri(20, 40), din: ri(...fam.heranca) / 4 });
  if (o.pai) { pai.rel = 'pai'; S.pessoas.push(pai); } if (o.mae) { mae.rel = 'mae'; S.pessoas.push(mae); }
  if (!o.genes) S.genes = AE.genesHerdados(pai.genes, mae.genes, g);
  const EMP = { pobre: [['Pedreiro', 'Pedreira'], ['Diarista', 'Diarista'], ['Feirante', 'Feirante'], ['Motorista', 'Motorista'], ['Costureiro', 'Costureira'], ['Porteiro', 'Porteira']], media: [['Professor', 'Professora'], ['Enfermeiro', 'Enfermeira'], ['Contador', 'Contadora'], ['Vendedor', 'Vendedora'], ['Bancário', 'Bancária'], ['Técnico', 'Técnica']], rica: [['Médico', 'Médica'], ['Advogado', 'Advogada'], ['Empresário', 'Empresária'], ['Engenheiro', 'Engenheira'], ['Juiz', 'Juíza']], milionaria: [['Empresário', 'Empresária'], ['Banqueiro', 'Banqueira'], ['Herdeiro', 'Herdeira'], ['Investidor', 'Investidora']] }[fam.id];
  if (!o.pai) pai.emprego = fam.id === 'realeza' ? 'Rei de Valdória' : pick(EMP)[0];
  if (!o.mae) mae.emprego = fam.id === 'realeza' ? 'Rainha de Valdória' : pick(EMP)[1];
  const nIrmaos = o.semIrmaos ? 0 : pick([0, 0, 1, 1, 1, 2, 2, 3]);
  for (let i = 0; i < nIrmaos; i++) { const gi = chance(.5) ? 'm' : 'f'; AE.novaPessoa(S, 'irmao', { g: gi, idade: ri(1, 12), sobrenome, genes: AE.genesHerdados(pai.genes, mae.genes, gi) }); }
  if (!o.semAvos) for (let i = 0; i < ri(0, 2); i++) { const ga = chance(.5) ? 'm' : 'f'; AE.novaPessoa(S, 'avo', { g: ga, idade: ri(58, 82), sobrenome: ga === 'm' && chance(.5) ? sobrenome : undefined }); }
  if (fam.id === 'realeza') { S.trab = { id: 'realeza', nivel: 0, anos: 0, desemp: 70 }; S.flags.realeza = true; S.melhor.realeza = 0; }
  // começo
  const L = D.localPorId(local);
  const lugar = pais === 'br' ? `${cidade.nome}, ${cidade.uf}` : `${cidade.nome}, ${P.nome}`;
  const cid = fam.id === 'realeza' ? 'Valdória, no palácio real' : local === 'favela' ? (pais === 'br' ? `uma comunidade no morro de ${lugar}` : `um bairro pobre da periferia de ${lugar}`) : local === 'roca' ? (pais === 'br' ? `um sítio na roça, perto de ${lugar}` : `uma fazendinha no interior, perto de ${lugar}`) : lugar;
  const nasceu = AE.pv(S, 'Nasceu', 'Nasceu');
  AE.log(S, `${nasceu} ${S.nome} ${S.sobrenome}, ${AE.pv(S, 'um menino', 'uma menina')}, em ${cid}.`, 'marco');
  AE.log(S, `${AE.pv(S, 'Filho', 'Filha')} de ${AE.nomeCompleto(pai)} (${pai.emprego}) e ${AE.nomeCompleto(mae)} (${mae.emprego}).${fam.id === 'realeza' ? ' O reino inteiro comemorou com fogos.' : ''}`);
  if (S.talentoEscolhido) AE.log(S, `Talento: ${AE.talentoNome(S.talento)}${S.talento2 ? ' e ' + AE.talentoNome(S.talento2) : ''}.`, 'bom');
  if (S.sonho) AE.log(S, `Carreira dos sonhos: ${D.carreiraPorId(S.sonho).area}.`, 'bom');
  return S;
};

/* ---------------- escolaridade e requisitos ---------------- */
AE.formado = (S, cursos) => !cursos || cursos.some(c => S.edu.formados.includes(c));
AE.requisitos = function (S, c) {
  const r = c.req || {}, falta = [];
  if (S.prisao) falta.push('Estar fora da prisão');
  if (c.tipo === 'realeza') falta.push('Nascer na realeza');
  if (S.idade < (r.idadeMin || 18) && c.id !== 'esporte' && c.id !== 'moda' && c.id !== 'musica' && c.id !== 'atuacao') falta.push(`Ter ${r.idadeMin || 18} anos`);
  if ((c.id === 'esporte' || c.id === 'moda') && S.idade < 15) falta.push('Ter 15 anos');
  if ((c.id === 'musica' || c.id === 'atuacao') && S.idade < 12) falta.push('Ter 12 anos');
  if (r.idadeMax && S.idade > r.idadeMax) falta.push(`Ter até ${r.idadeMax} anos`);
  const okEdu = S.edu.nivel >= (r.edu || 0);
  const okCurso = AE.formado(S, r.cursos);
  const okHab = !r.hab || Object.entries(r.hab).every(([k, v]) => S.hab[k] >= v);
  if (r.ou) { if (!((okEdu && okCurso) || (S.edu.nivel >= 2 && okHab))) falta.push(`Formação em ${r.cursos.map(x => D.cursoPorId(x).nome).join(' ou ')} ou ${D.habilidades[Object.keys(r.hab)[0]]} ${Object.values(r.hab)[0]}+`); }
  else {
    if (!okEdu) falta.push(D.niveisEdu[r.edu]);
    if (!okCurso) falta.push('Formação em ' + r.cursos.map(x => (D.cursoPorId(x) || {}).nome).join(' ou '));
    if (!okHab) for (const [k, v] of Object.entries(r.hab)) if (S.hab[k] < v) falta.push(`${D.habilidades[k]} ${v}+`);
  }
  if (r.st) for (const [k, v] of Object.entries(r.st)) if (S.st[k] < v) falta.push(`${{ sau: 'Saúde', int: 'Inteligência', apa: 'Aparência', fel: 'Felicidade' }[k]} ${v}+`);
  const LP = D.paisPorId(S.pais).lingua;
  if ((r.edu || 0) >= 2 && !AE.falaIdioma(S, LP) && c.tipo !== 'realeza') falta.push('Falar ' + D.idiomas[LP].toLowerCase());
  if (['pm', 'bope', 'pf'].includes(c.id) && S.pais !== 'br') falta.push('Morar no Brasil');
  if (['politica', 'juiz'].includes(c.id) && S.pais !== (S.paisNatal || 'br') && !(S.cidadania || []).includes(S.pais)) falta.push('Ter cidadania deste país');
  if (r.local && !r.local.includes(S.local)) falta.push('Morar em: ' + r.local.map(l => D.localPorId(l).nome.toLowerCase()).join(' ou '));
  if (r.lic && !S.lic[r.lic]) falta.push({ carro: 'Carteira de motorista', aviao: 'Licença de piloto', moto: 'Carteira de moto', barco: 'Arrais (barco)' }[r.lic]);
  if (r.semFicha && S.ficha > 0) falta.push('Ficha limpa');
  return falta;
};

/* ---------------- trabalho ---------------- */
AE.cargo = S => { if (!S.trab) return null; const t = D.carreiraPorId(S.trab.id).niveis[S.trab.nivel][0]; if (S.trab.id === 'faccao') { const f = D.faccoes.find(x => x.id === S.trab.faccao); return f ? `${t} (${f.nome})` : t; } return t; };
AE.salario = S => {
  if (!S.trab) return 0;
  const c = D.carreiraPorId(S.trab.id); const base = c.niveis[S.trab.nivel][1];
  const pais = (D.paises.find(p => p.id === S.pais) || D.paises[0]).salario;
  const lingua = AE.falaIdioma(S, D.paisPorId(S.pais).lingua) ? 1 : .75;
  return Math.round(base * (1 + (S.trab.aumento || 0)) * (S.pais === 'br' ? 1 : pais) * lingua * (S.estudandoMeio ? .6 : 1));
};
AE.contratar = function (S, id, o = {}) {
  const c = D.carreiraPorId(id);
  if (S.trab && S.trab.id !== id) AE.sair(S, true);
  S.trab = { id, nivel: o.nivel || 0, anos: 0, desemp: o.desemp ?? ri(45, 62), aumento: 0, modalidade: o.modalidade, time: o.time, faccao: o.faccao };
  S.melhor[id] = Math.max(S.melhor[id] ?? -1, S.trab.nivel);
  S.historico.push(c.niveis[S.trab.nivel][0]);
  AE.conta1(S, 'empregos');
  if (S.mp && S.idade >= 18) S.mp = null;
  AE.log(S, `Começou a trabalhar como ${c.niveis[S.trab.nivel][0]}${o.modalidade ? ' (' + o.modalidade + (o.time ? ', ' + o.time : '') + ')' : ''}. Salário de ${reais(AE.salario(S))} por ano.`, 'marco');
};
AE.sair = function (S, silencioso) {
  if (!S.trab) return;
  const c = AE.cargo(S);
  S.cont.anosTrab = (S.cont.anosTrab || 0);
  S.trab = null;
  if (!silencioso) AE.log(S, `Saiu do emprego de ${c}.`);
};
AE.promover = function (S, txt) {
  const c = D.carreiraPorId(S.trab.id);
  if (S.trab.nivel >= c.niveis.length - 1) return false;
  S.trab.nivel++; S.trab.anos = 0; S.trab.desemp = clamp(S.trab.desemp - 12, 30, 100); S.trab.aumento = 0;
  S.melhor[S.trab.id] = Math.max(S.melhor[S.trab.id] ?? -1, S.trab.nivel);
  S.historico.push(c.niveis[S.trab.nivel][0]);
  AE.mod(S, { fel: 8 });
  AE.log(S, txt || `Foi promovido${AE.pv(S, '', 'a')} a ${c.niveis[S.trab.nivel][0]}! Novo salário: ${reais(AE.salario(S))} por ano.`, 'bom');
  if (S.trab.id === 'politica' && S.trab.nivel === c.niveis.length - 1) S.flags.presidente = true;
  if (S.trab.id === 'realeza' && S.trab.nivel === 1) S.flags.monarca = true;
  if (S.trab.id === 'faccao' && S.trab.nivel === c.niveis.length - 1) S.flags.chefao = true;
  return true;
};

/* ---------------- dinheiro ---------------- */
AE.patrimonio = S => S.din - S.divida + S.bens.reduce((a, b) => a + (b.valor || 0) - (b.parcelas ? b.parcela * b.parcelas : 0), 0);
AE.custoDeVida = function (S) {
  if (S.idade < 18 || S.prisao) return 0;
  const cid = (S.pais === 'br' ? (D.cidades.find(c => c.id === S.cidade) || { custo: 1 }).custo : 1) * D.localPorId(S.local).custo, pais = (D.paises.find(p => p.id === S.pais) || { custo: 1 }).custo;
  let c = 0;
  if (S.moradia === 'pais') c += 3000; else if (S.moradia === 'aluguel') c += 12000 + 14000 * cid * pais; else c += 13000 * cid * pais;
  c += AE.vivos(S, ['filho']).filter(f => f.idade < 18).length * 9000;
  c += S.bens.reduce((a, b) => a + (b.custo || 0), 0);
  c += S.pets.filter(p => p.vivo).length * 1200;
  return Math.round(c);
};

/* ---------------- morte (chance por ano) ---------------- */
function chanceMorte(S) {
  const a = S.idade;
  let p = a < 1 ? 0.0015 : a < 40 ? 0.0006 : 0.00028 * Math.exp(0.088 * (a - 30));
  if (S.st.sau < 55) p *= 1 + (55 - S.st.sau) / 12;
  if (S.st.sau > 85) p *= 0.6;
  return Math.min(p, 0.92);
}
function causaAcidente(S) {
  const op = [['carro', S.bens.some(b => b.tipo === 'carro') || S.lic.carro ? 3 : 1], ['moto', S.bens.some(b => b.tipo === 'moto') ? 4 : 0], ['queda', 2], ['engasgo', 1], ['afogado', 1], ['raio', .3], ['tubarao', .2], ['cobra', .4],
    ['cogumelo', .3], ['coco', .3], ['gato', S.pets.some(p => p.vivo && p.tipo === 'gato') ? 1.2 : 0], ['patinete', .5], ['susto', .4], ['calor', .4], ['fogo', .5], ['duelo', S.idade < 35 ? .6 : 0], ['animal', S.pets.some(p => p.vivo && p.tipo === 'cavalo') ? 1 : 0]];
  return pesado(op.filter(x => x[1] > 0).map(([id, peso]) => ({ id, peso }))).id;
}

/* ---------------- envelhecer ---------------- */
AE.envelhecer = function (S) {
  if (!S.vivo) return [];
  // máquina do tempo (Pro Max): guarda os últimos anos
  try { const c = JSON.parse(JSON.stringify(S)); c.snap = []; c.log = c.log.slice(-14); S.snap.push(JSON.stringify(c)); if (S.snap.length > 6) S.snap.shift(); } catch (e) {}
  S.idade++;
  S.flags.esteAno = {};
  AE.log(S, S.idade === 1 ? '1 ano' : S.idade + ' anos', 'idade');
  const eventos = [];

  // pessoas envelhecem e às vezes partem
  for (const p of S.pessoas) {
    if (!p.vivo) continue;
    p.idade++;
    if (['namoro', 'noivo', 'conjuge', 'amigo', 'irmao', 'filho', 'mae', 'pai', 'avo', 'neto'].includes(p.rel)) p.afeto = clamp(p.afeto - ri(0, 3), 0, 100);
    const pm = p.idade < 40 ? 0.0006 : 0.00028 * Math.exp(0.088 * (p.idade - 30));
    if (chance(Math.min(pm, .9))) morrePessoa(S, p);
  }
  // bichos
  for (const pet of S.pets) {
    if (!pet.vivo) continue; pet.idade++;
    if (pet.idade >= pet.vidaMax || chance(.02)) { pet.vivo = false; AE.mod(S, { fel: -12 }); AE.log(S, `${pet.nome}, ${pet.especie.toLowerCase()}, morreu ${pet.idade >= pet.vidaMax ? 'de velhice' : 'de repente'}. A casa ficou em silêncio.`, 'ruim'); }
  }
  // corpo e mente
  const a = S.idade;
  AE.mod(S, { sau: a < 30 ? ri(-1, 3) : a < 50 ? ri(-2, 2) : a < 70 ? ri(-3, 1) : ri(-4, 0) });
  if (S.st.sau < 50 && a < 60 && !S.doencas.length) AE.mod(S, { sau: ri(1, 4) });
  if (a < 20) AE.mod(S, { apa: ri(-2, 3) }); else if (a > 45) AE.mod(S, { apa: ri(-2, 0) });
  if (S.talento === 'beleza' || S.talento2 === 'beleza') AE.mod(S, { apa: 1 });
  if (a < 18 && chance(.5)) AE.mod(S, { int: ri(0, 1) });
  // a felicidade puxa para a média, com ajuda de quem você ama
  const amores = AE.vivos(S).filter(p => ['mae', 'pai', 'conjuge', 'namoro', 'noivo', 'filho', 'amigo'].includes(p.rel));
  const afetoMed = amores.length ? amores.reduce((s, p) => s + p.afeto, 0) / amores.length : 35;
  AE.mod(S, { fel: Math.round((55 - S.st.fel) / 8 + (afetoMed - 50) / 15 + ri(-3, 3)) });
  if (S.prisao) AE.mod(S, { fel: -6 });
  if (S.din < 0 && a >= 18) AE.mod(S, { fel: -4 });
  // habilidades crescem devagar com o talento
  for (const t of [S.talento, S.talento2]) { const T = D.talentos.find(x => x.id === t); if (T && T.hab) AE.mod(S, { [T.hab]: ri(0, 2) }); }
  // talento revelado aos 7
  if (!S.talentoRevelado && a === 7) { S.talentoRevelado = true; AE.log(S, `Todo mundo percebeu: você tem talento para ${AE.talentoNome(S.talento).toLowerCase()}.`, 'bom'); }

  escolaAnual(S, eventos);
  estudoAnual(S, eventos);
  trabalhoAnual(S, eventos);
  dinheiroAnual(S);
  saudeAnual(S);
  prisaoAnual(S);
  famaAnual(S);
  paisAnual(S);

  // marcos e eventos sorteados
  if (S.vivo) {
    const marcos = AE.marcos ? AE.marcos(S) : [];
    eventos.push(...marcos);
    const n = S.idade < 3 ? (chance(.5) ? 1 : 0) : (chance(.6) ? 2 : 1);
    eventos.push(...AE.sortearEventos(S, n, eventos));
  }
  // morte
  if (S.vivo) checarMorte(S);
  return S.vivo ? eventos : [];
};

function morrePessoa(S, p, causa) {
  p.vivo = false; p.morreuEm = S.idade;
  const perto = ['mae', 'pai', 'conjuge', 'filho', 'irmao', 'avo', 'noivo', 'namoro'].includes(p.rel);
  AE.log(S, `${AE.relNome(p)} ${AE.nomeCompleto(p)} morreu aos ${p.idade} anos${causa ? ', ' + causa : ''}.`, perto ? 'ruim' : 'n');
  if (perto) AE.mod(S, { fel: p.rel === 'conjuge' || p.rel === 'filho' ? -25 : -14 });
  if (p.rel === 'conjuge') S.flags.viuvo = true;
  if (['mae', 'pai', 'avo'].includes(p.rel)) {
    const fam = D.familias.find(f => f.id === S.familia) || D.familias[1];
    const herd = Math.round((p.din || ri(...fam.heranca) / 3) * (p.rel === 'avo' ? .3 : .5) * (p.afeto / 70));
    if (herd > 500) { AE.mod(S, { din: herd }); AE.log(S, `Você herdou ${reais(herd)}.`, 'bom'); AE.conta1(S, 'herancas'); }
  }
}
AE.morrePessoa = morrePessoa;

AE.escolaTxt = S => { const e = S.edu.escola; if (!e) return ''; if (e.supletivo) return 'Supletivo (ensino médio)'; const ano = Math.min(e.ano, e.fase === 'fund' ? 9 : 3); return (e.fase === 'fund' ? 'Ensino fundamental' : 'Ensino médio') + `, ${ano}º ano`; };
function escolaAnual(S, ev) {
  const a = S.idade, e = S.edu;
  if (S.prisao) { if (e.escola) { e.escola = null; AE.log(S, 'Saiu da escola por causa da prisão. Dá para terminar depois no supletivo.', 'ruim'); } return; }
  if (a === 4) AE.log(S, 'Entrou na pré-escola. Chorou no primeiro dia, depois não queria ir embora.');
  if (a === 6) { e.escola = { fase: 'fund', ano: 1 }; e.nota = clamp(40 + (S.st.int - 50) / 2 + ri(-10, 10), 5, 100); AE.log(S, `Começou o ensino fundamental na ${pick(['Escola Municipal Monteiro Lobato', 'Escola Estadual Cora Coralina', 'Colégio Sol Nascente', 'Escola Pingo de Gente', 'Colégio Pequeno Príncipe'])}.`, 'marco'); return; }
  if (!e.escola) return;
  e.escola.ano++;
  e.nota = clamp(e.nota + (S.st.int - 50) / 12 + (S.flags.estudou ? 6 : 0) + ri(-7, 7), 0, 100);
  S.flags.estudou = false;
  AE.mod(S, { int: e.nota > 75 ? ri(0, 2) : chance(.4) ? 1 : 0 });
  const rep = e.escola.repetiu || 0, podeRepetir = rep < 2 && a < 18;
  if (e.escola.fase === 'fund' && e.escola.ano > 9) {
    if (podeRepetir && e.nota < 20 && chance(.5)) { AE.log(S, 'Repetiu de ano. Os amigos foram para o ensino médio sem você.', 'ruim'); AE.mod(S, { fel: -10 }); e.escola.ano = 9; e.escola.repetiu = rep + 1; e.nota = clamp(e.nota + 12, 0, 100); return; }
    e.nivel = Math.max(e.nivel, 1);
    if (a >= 17) { e.escola = { fase: 'medio', ano: 3, supletivo: true }; AE.log(S, 'Terminou o ensino fundamental e foi para o supletivo, que faz o ensino médio em um ano.', 'marco'); }
    else { e.escola = { fase: 'medio', ano: 1, repetiu: rep }; AE.log(S, 'Terminou o ensino fundamental e começou o ensino médio.', 'marco'); }
  } else if (e.escola.fase === 'medio' && e.escola.ano > 3) {
    if (podeRepetir && !e.escola.supletivo && e.nota < 18 && chance(.45)) { AE.log(S, 'Repetiu o último ano do ensino médio. Mais um ano de uniforme.', 'ruim'); AE.mod(S, { fel: -8 }); e.escola.ano = 3; e.escola.repetiu = rep + 1; e.nota = clamp(e.nota + 12, 0, 100); return; }
    e.nivel = Math.max(e.nivel, 2); e.escola = null; S.flags.formouMedio = S.idade;
    AE.log(S, `Se formou no ensino médio com nota final ${Math.round(e.nota)}.`, 'marco');
  }
}

function estudoAnual(S, ev) {
  const est = S.edu.estudando; if (!est || S.prisao) return;
  const c = D.cursoPorId(est.curso) || { nome: est.tipo === 'mestrado' ? 'Mestrado' : 'Doutorado', anos: est.total };
  est.ano++;
  est.nota = clamp(est.nota + (S.st.int - 55) / 10 + (S.flags.estudou ? 7 : 0) - (S.trab ? 4 : 0) + ri(-8, 8), 0, 100);
  S.flags.estudou = false;
  AE.mod(S, { int: ri(1, 3) }); if (c.hab) AE.mod(S, { [c.hab]: ri(2, 4) });
  const custo = est.tipo === 'mestrado' ? 20000 : est.tipo === 'doutorado' ? 0 : c.custo || 0;
  if (custo) {
    if (est.pago === 'proprio') { AE.mod(S, { din: -custo }); }
    else if (est.pago === 'emprestimo') { S.divida += custo; }
    else if (est.pago === 'pais') { const pais = AE.vivos(S, ['pai', 'mae']); if (!pais.length) { est.pago = 'emprestimo'; S.divida += custo; AE.log(S, 'Sem os pais para pagar, a faculdade virou empréstimo estudantil.'); } }
  }
  if (est.nota < 12 && chance(.35)) { AE.log(S, `Foi reprovad${AE.pv(S, 'o', 'a')} e jubilad${AE.pv(S, 'o', 'a')} de ${c.nome}.`, 'ruim'); AE.mod(S, { fel: -15 }); S.edu.estudando = null; return; }
  if (est.ano >= est.total) {
    S.edu.estudando = null;
    if (est.tipo === 'facul') { S.edu.nivel = Math.max(S.edu.nivel, 4); S.edu.formados.push(est.curso); AE.conta1(S, 'diplomas'); if (S.idade < 20) S.flags.criancaGenio = true; }
    else if (est.tipo === 'tec') { S.edu.nivel = Math.max(S.edu.nivel, 3); S.edu.formados.push(est.curso); }
    else if (est.tipo === 'mestrado') S.edu.nivel = Math.max(S.edu.nivel, 5);
    else if (est.tipo === 'doutorado') S.edu.nivel = Math.max(S.edu.nivel, 6);
    AE.mod(S, { fel: 12 });
    AE.log(S, `Se formou em ${c.nome}${est.nota > 90 ? ' com honra máxima' : ''}! ${est.tipo === 'facul' ? 'O canudo está pendurado na parede.' : ''}`, 'marco');
    AE.som && AE.som.bom && AE.som.bom();
  }
}

function trabalhoAnual(S, ev) {
  if (S.prisao) { if (S.trab && S.trab.id !== 'faccao' && S.trab.id !== 'realeza') { AE.log(S, `Perdeu o emprego de ${AE.cargo(S)} por estar na prisão.`, 'ruim'); S.trab = null; } return; }
  if (S.mp) { const s = S.mp.sal; AE.mod(S, { din: Math.round(s * .95) }); S.mp.anos = (S.mp.anos || 0) + 1; }
  if (S.apos) { AE.mod(S, { din: S.pensao }); return; }
  const t = S.trab; if (!t) { if (S.idade >= 22 && !S.edu.estudando) AE.conta1(S, 'anosParado'); return; }
  const c = D.carreiraPorId(t.id);
  t.anos++; S.cont.anosTrab = (S.cont.anosTrab || 0) + 1;
  const hab = c.hab ? S.hab[c.hab] : 50;
  t.desemp = clamp(t.desemp + ri(-6, 6) + (hab - 45) / 18 + (S.flags.trabalhouDuro ? 8 : 0) + (S.sonho === t.id ? 3 : 0) + (S.st.fel < 25 ? -4 : 0), 0, 100);
  S.flags.trabalhouDuro = false;
  if (c.hab) AE.mod(S, { [c.hab]: ri(1, 3) });
  // salário
  let sal = AE.salario(S);
  if (c.tipo === 'empresa') sal = Math.round(sal * (0.3 + R() * 1.6) * (1 + (S.hab[c.hab] - 50) / 100));
  if (c.tipo === 'crime') sal = Math.round(sal * (0.5 + R()));
  AE.mod(S, { din: Math.round(sal * (c.tipo === 'crime' ? 1 : .82)) });
  if (c.fama) AE.mod(S, { fama: (c.fama[t.nivel] || 0) * .6 });
  AE.mod(S, { fel: t.desemp > 70 ? 2 : t.desemp < 30 ? -4 : 0 });
  if (S.cont.maxSalario == null || sal > S.cont.maxSalario) S.cont.maxSalario = sal;
  // promoção (política só sobe em eleição; empresa e crime têm regra própria)
  const fimDeCarreira = t.nivel >= c.niveis.length - 1;
  if (t.id === 'pm' && t.nivel === 0 && t.anos >= 1) { if (t.desemp > 25) AE.promover(S, 'Se formou na Academia de Polícia! Agora é Soldado PM.'); else { AE.log(S, 'Foi desligad' + AE.pv(S, 'o', 'a') + ' da Academia de Polícia.', 'ruim'); S.trab = null; } return; }
  if (c.tipo === 'normal' || c.tipo === 'fama' || c.tipo === 'esporte') {
    const anosMin = c.tipo === 'normal' ? 2 : 1;
    let p = t.desemp > 62 && t.anos >= anosMin ? .28 + (t.desemp - 62) / 90 : 0;
    if (c.tipo !== 'normal') p *= .55 + hab / 100;
    if (S.sonho === t.id) p *= 1.5;
    if (!fimDeCarreira && chance(p)) AE.promover(S);
    else if (t.desemp < 14 && chance(.5) && c.tipo !== 'fama') { AE.log(S, `Foi demitid${AE.pv(S, 'o', 'a')} do cargo de ${AE.cargo(S)}. O chefe disse que "não estava dando certo".`, 'ruim'); AE.mod(S, { fel: -14 }); S.trab = null; return; }
  } else if (c.tipo === 'empresa') {
    const sorte = (S.hab[c.hab] - 40) / 120 + AE.sorte(S) + t.desemp / 300;
    if (!fimDeCarreira && t.anos >= 2 && chance(.12 + sorte)) AE.promover(S, `Os negócios explodiram! Agora você é ${c.niveis[t.nivel + 1][0]}.`);
    else if (chance(.05 - sorte / 10)) { const perda = Math.round(S.din * .4); AE.mod(S, { din: -perda, fel: -18 }); AE.log(S, `A empresa faliu. Você perdeu ${reais(perda)}.`, 'ruim'); AE.conta1(S, 'falencias'); S.trab = null; return; }
  } else if (c.tipo === 'crime') {
    if (!fimDeCarreira && t.anos >= 2 && t.desemp > 60 && chance(.25)) AE.promover(S, `A facção confia em você. Agora você é ${c.niveis[t.nivel + 1][0]}.`);
    if (chance(.07 + t.nivel * .02 - AE.sorte(S))) { AE.log(S, 'Uma operação da polícia chegou até você.', 'ruim'); AE.prender(S, ri(4, 12) + t.nivel * 3, 'participar de facção criminosa'); }
  } else if (c.tipo === 'realeza') {
    const pais = AE.vivos(S, ['pai', 'mae']);
    if (t.nivel === 0 && S.idade >= 18 && (!pais.length || chance(.03))) AE.promover(S, 'Você foi coroad' + AE.pv(S, 'o', 'a') + '! Agora é ' + AE.pv(S, 'Rei', 'Rainha') + ' de Valdória.');
  }
  if (c.aposenta && S.idade >= c.aposenta && chance(.4)) { AE.log(S, `Pendurou as chuteiras. O corpo já não aguentava o ritmo de ${AE.cargo(S)}.`, 'marco'); S.trab = null; }
}

function dinheiroAnual(S) {
  // mesada
  if (S.idade >= 8 && S.idade < 18) { const fam = D.familias.find(f => f.id === S.familia); const pais = AE.vivos(S, ['pai', 'mae']); if (fam && fam.mesada && pais.length) AE.mod(S, { din: Math.round(fam.mesada * (pais[0].afeto / 80)) }); }
  // custos
  const custo = AE.custoDeVida(S);
  if (custo) AE.mod(S, { din: -custo });
  // parcelas de imóvel
  for (const b of S.bens) if (b.parcelas > 0) { AE.mod(S, { din: -b.parcela }); b.parcelas--; if (!b.parcelas) AE.log(S, `Terminou de pagar ${b.nome}. Agora é todo seu.`, 'bom'); }
  // dívida
  if (S.divida > 0) { S.divida = Math.round(S.divida * 1.06); const pg = Math.min(S.divida, Math.max(0, Math.round(S.din * .25))); S.divida -= pg; S.din -= pg; }
  if (S.din >= 1e6 && S.idade < 25 && (S.cont.anosTrab || 0) > 0) S.flags.milionarioJovem = true;
  if (S.heranca && S.idade >= 18) { AE.mod(S, { din: S.heranca }); AE.log(S, `Recebeu a herança de ${reais(S.heranca)} que esperava pelos 18 anos.`, 'bom'); S.heranca = 0; }
  if (S.din < -20000 && S.idade >= 18) { S.divida += -S.din; S.din = 0; AE.log(S, 'O banco transformou o seu saldo negativo em dívida.', 'ruim'); }
  // bens valorizam ou desvalorizam
  for (const b of S.bens) {
    if (b.tipo === 'imovel') b.valor = Math.round(b.valor * (1 + (ri(-2, 7) / 100)));
    else if (b.tipo === 'joia') b.valor = Math.round(b.valor * (1 + (ri(-1, 4) / 100)));
    else b.valor = Math.round(b.valor * .89);
  }
  if (S.rendaLaje) AE.mod(S, { din: S.rendaLaje });
  // investimentos
  if (S.invest > 0) { const r = (ri(-18, 28) + (S.hab.negocios - 40) / 8) / 100; const g = Math.round(S.invest * r); S.invest += g; if (Math.abs(g) > 1000) AE.log(S, `Seus investimentos ${g >= 0 ? 'renderam' : 'perderam'} ${reais(Math.abs(g))}.`, g >= 0 ? 'bom' : 'ruim'); }
}

function saudeAnual(S) {
  if (S.idade < 18 && S.doencas.length && AE.vivos(S, ['mae', 'pai']).length) for (const d of S.doencas.slice()) if (chance(.75)) { S.doencas.splice(S.doencas.indexOf(d), 1); AE.log(S, `Seus pais te levaram ao médico e você se curou de ${D.doencas.find(x => x.id === d.id).nome.toLowerCase()}.`, 'bom'); }
  for (const d of S.doencas.slice()) {
    const info = D.doencas.find(x => x.id === d.id);
    if (chance(info.some > 0 ? 1 : .55)) AE.mod(S, { sau: -Math.round(info.dano * (0.25 + R() * .4)), fel: -1 });
    if (chance(info.some || .04)) { S.doencas.splice(S.doencas.indexOf(d), 1); AE.log(S, `Se curou de ${info.nome.toLowerCase()} sem remédio.`, 'bom'); continue; }
    if (info.mata && chance(info.mata * (S.st.sau < 40 ? 2 : 1))) { AE.morrer(S, info.id === 'cancer' ? 'cancer' : info.id === 'coracao' ? 'coracao' : info.id === 'pneumonia' ? 'pneumonia' : info.id === 'misterio' ? 'misterio' : 'doenca'); return; }
  }
  for (const info of D.doencas) {
    if (S.idade < info.idade[0] || S.idade > info.idade[1] || S.doencas.some(d => d.id === info.id) || info.viagem) continue;
    let p = info.p * (S.st.sau < 40 ? 1.8 : S.st.sau > 80 ? .6 : 1);
    if (chance(p)) { S.doencas.push({ id: info.id, desde: S.idade }); AE.log(S, `Foi diagnosticad${AE.pv(S, 'o', 'a')} com ${info.nome.toLowerCase()}.${S.idade >= 18 ? ' Dá para tratar em Atividades, no médico.' : ''}`, 'ruim'); AE.mod(S, { fel: -6 }); }
  }
}

AE.prender = function (S, anos, crime) {
  if (S.trab && !['faccao', 'realeza'].includes(S.trab.id)) { AE.log(S, `Perdeu o emprego de ${AE.cargo(S)}.`, 'ruim'); S.trab = null; }
  S.mp = null; S.edu.estudando = null;
  S.prisao = { anos, total: anos, crime, desde: S.idade };
  S.ficha++; AE.conta1(S, 'prisoes');
  AE.mod(S, { fel: -20, fama: S.fama > 20 ? 5 : 0, karma: -6 });
  AE.log(S, `Foi condenad${AE.pv(S, 'o', 'a')} a ${anos} ${anos === 1 ? 'ano' : 'anos'} de prisão por ${crime}.`, 'ruim');
  if (S.fama > 30) AE.conta1(S, 'escandalos');
  AE.som && AE.som.ruim && AE.som.ruim();
};
function prisaoAnual(S) {
  if (!S.prisao) return;
  S.cont.anosPreso = (S.cont.anosPreso || 0) + 1;
  S.prisao.anos--;
  if (chance(.025)) { AE.morrer(S, 'prisao'); return; }
  if (S.prisao.anos <= 0) { AE.log(S, `Saiu da prisão depois de ${S.prisao.total} ${S.prisao.total === 1 ? 'ano' : 'anos'}. O ar lá fora tem outro cheiro.`, 'marco'); S.prisao = null; AE.mod(S, { fel: 15 }); }
}
function paisAnual(S) {
  if (!S.pais || S.pais === (S.paisNatal || 'br') || S.prisao) return;
  S.anosNoPais = S.anosNoPais || {}; S.anosNoPais[S.pais] = (S.anosNoPais[S.pais] || 0) + 1;
  S.cidadania = S.cidadania || [];
  if (S.anosNoPais[S.pais] >= 5 && !S.cidadania.includes(S.pais) && AE.falaIdioma(S, D.paisPorId(S.pais).lingua) && !S.ficha) { S.cidadania.push(S.pais); AE.log(S, `Você ganhou a cidadania ${D.paisPorId(S.pais).de}!`, 'bom'); AE.mod(S, { fel: 6 }); }
  if (!AE.falaIdioma(S, D.paisPorId(S.pais).lingua)) AE.aprenderIdioma(S, D.paisPorId(S.pais).lingua, ri(10, 25));
}
function famaAnual(S) {
  if (S.seg > 0) { const g = Math.round(S.seg * (ri(-12, 18) / 100) + S.fama * 120); S.seg = Math.max(0, S.seg + g); }
  if (S.seg > 1e6) AE.mod(S, { fama: 1 });
  if (!S.trab || !D.carreiraPorId(S.trab.id).fama) AE.mod(S, { fama: S.fama > 0 ? -ri(0, 2) : 0 });
}

function checarMorte(S) {
  if (S.st.sau <= 0) return AE.morrer(S, S.doencas.length ? (S.doencas.some(d => d.id === 'cancer') ? 'cancer' : 'doenca') : 'saude');
  if (S.st.fel <= 0 && S.idade > 50 && chance(.08)) return AE.morrer(S, 'tristeza');
  if (S.idade > 115 && chance(.5)) return AE.morrer(S, 'velhice');
  if (chance(chanceMorte(S))) return AE.morrer(S, S.idade >= 72 ? (chance(.7) ? 'velhice' : pick(['coracao', 'doenca', 'pneumonia', 'queda'])) : S.idade < 1 ? 'nascimento' : S.idade < 45 ? causaAcidente(S) : pick(['coracao', 'doenca', causaAcidente(S), 'pneumonia']));
  if (!S.prisao && chance(.0016 - AE.sorte(S) / 100)) return AE.morrer(S, causaAcidente(S));
}

/* ---------------- morte e final ---------------- */
AE.morrer = function (S, causa) {
  if (!S.vivo) return;
  S.vivo = false;
  S.causa = causa;
  const C = D.causas.find(c => c.id === causa) || D.causas[0];
  AE.log(S, `${S.nome} ${C.texto} aos ${S.idade} anos.`, 'morte');
  S.fim = AE.calcularFinal(S);
  S.fim.novo = AE.salvo.gravarFinal(S.fim.id, { titulo: S.fim.titulo, arq: S.fim.arq, raro: S.fim.raro });
  AE.avisar('concluido', { final: S.fim.id });
};
AE.morrerAgora = (S, causa) => AE.morrer(S, causa);

AE.faseDe = idade => D.fases.find(f => idade <= f.ate) || D.fases[D.fases.length - 1];
AE.arquetipo = function (S) {
  const m = k => S.melhor[k] ?? -1, c = k => S.cont[k] || 0;
  const filhos = S.pessoas.filter(p => p.rel === 'filho').length;
  const amigos = S.pessoas.filter(p => p.rel === 'amigo').length;
  const conj = S.pessoas.find(p => p.vivo && p.rel === 'conjuge');
  const casouCom = S.pessoas.filter(p => p.casouEm != null);
  const regras = [
    ['curta', S.idade < 16], ['presidente', S.flags.presidente], ['monarca', S.flags.monarca], ['astro', m('atuacao') >= 4], ['estrela_musica', m('musica') >= 3 && S.cont.maxFama >= 70],
    ['atleta', m('esporte') >= 3], ['bilionario', S.cont.maxDin >= 1e9 || m('empresa') >= 4 || m('startup') >= 3], ['astronauta', S.flags.espaco], ['cientista', S.flags.premioCiencia || m('ciencia') >= 3],
    ['medico', m('medicina') >= 3 || m('cirurgia') >= 2], ['jurista', m('juiz') >= 2 || m('advocacia') >= 5], ['chefao', m('faccao') >= 4], ['fugitivo', c('fugas') >= 1 && !S.prisao],
    ['presidiario', c('anosPreso') >= 15], ['escritor', m('escritor') >= 2], ['chef', m('cozinha') >= 4 || m('chef_tv') >= 1], ['artista', m('artista') >= 2], ['militar', m('militar') >= 6],
    ['heroi', m('bope') >= 0 || m('pm') >= 5 || m('pf') >= 2 || m('bombeiro') >= 3 || (S.flags.heroi && S.karma >= 65)], ['influencer', S.seg >= 1e6 || c('maxSeg') >= 1e6], ['tecnologia', m('ti') >= 4 || m('startup') >= 2 || m('jogos') >= 3],
    ['sortudo', c('loteria') >= 1], ['filantropo', c('doado') >= 500000 || (c('doado') > 50000 && c('doado') > S.cont.maxDin * .4)], ['golpista', c('golpes') >= 5], ['escandalo', c('escandalos') >= 3],
    ['celebridade', S.cont.maxFama >= 65], ['politico', m('politica') >= 1], ['familia', filhos >= 5], ['amor', conj && casouCom.length === 1 && S.idade - conj.casouEm >= 35],
    ['galanteador', c('parceiros') >= 9], ['viajante', c('viagens') >= 10], ['falido', AE.patrimonio(S) < -50000], ['bichos', c('pets') >= 5], ['estudioso', c('diplomas') >= 3 || S.edu.nivel >= 6],
    ['professor', m('professor') >= 1 || m('universidade') >= 0], ['genio', S.st.int >= 95 && S.edu.nivel < 4 && S.idade > 30], ['empresario', m('empresa') >= 0], ['atleta_amador', c('academia') >= 15],
    ['solitario', c('parceiros') === 0 && amigos <= 1 && S.idade > 40], ['nomade', S.idade > 45 && !c('casasCompradas')], ['aposentado', S.apos], ['trabalhador', c('anosTrab') >= 30],
    ['feliz', S.st.fel >= 80], ['triste', S.st.fel <= 20], ['comum', true]
  ];
  return regras.find(r => r[1])[0];
};
AE.finalRaro = function (S) {
  const c = k => S.cont[k] || 0, filhos = S.pessoas.filter(p => p.rel === 'filho').length;
  const r = [
    ['r_bebe', S.idade < 1], ['r_120', S.idade >= 120], ['r_espaco', S.causa === 'missao'], ['r_presidente_crime', S.flags.presidente && c('prisoes') > 0],
    ['r_bilionario_falido', S.cont.maxDin >= 1e9 && AE.patrimonio(S) < 0], ['r_loteria_falido', c('loteria') && AE.patrimonio(S) < 1000], ['r_rei_ator', S.flags.monarca && (S.melhor.atuacao ?? -1) >= 3],
    ['r_bombeiro_fogo', S.causa === 'fogo' && S.trab && S.trab.id === 'bombeiro'], ['r_medico_paciente', S.trab && ['medicina', 'cirurgia'].includes(S.trab.id) && ['cancer', 'doenca', 'coracao'].includes(S.causa)],
    ['r_gato_gato', S.causa === 'gato' && S.pets.filter(p => p.tipo === 'gato').length >= 5], ['r_paises', (S.paisesMorou || []).length >= 5], ['r_moto_carro0', S.idade >= 18 && ['carro', 'moto'].includes(S.causa) && !S.lic.carro && !S.lic.moto],
    ['r_imortal_pato', S.causa === 'susto' && chance(.3)], ['r_10_filhos', filhos >= 10], ['r_5_casamentos', c('casamentos') >= 5], ['r_100_amigos', S.pessoas.filter(p => p.vivo && p.rel === 'amigo').length >= 30],
    ['r_fugas_3', c('fugas') >= 3], ['r_viagens_20', c('viagens') >= 20], ['r_carros_10', S.bens.filter(b => b.tipo === 'carro').length >= 10], ['r_pets_10', c('pets') >= 10],
    ['r_crianca_genio', S.flags.criancaGenio], ['r_jovem_milionario', S.flags.milionarioJovem], ['r_fama_max', S.cont.maxFama >= 100], ['r_geracoes', S.geracao >= 5],
    ['r_todos_diplomas', c('diplomas') >= 4], ['r_tudo_perfeito', Object.values(S.st).every(v => v >= 90)], ['r_zero_tudo', S.st.fel <= 3 && AE.patrimonio(S) <= 0 && S.idade > 25],
    ['r_karma_santo', S.karma >= 98 && S.idade > 50], ['r_karma_vilao', S.karma <= 2], ['r_nunca_trabalhou', !c('empregos') && !c('anosTrab') && S.idade >= 65 && !S.flags.realeza],
    ['r_aniver', S.idade > 5 && chance(1 / 365 * 8)]
  ];
  const f = r.find(x => x[1]);
  return f ? D.finaisRaros.find(x => x.id === f[0]) : null;
};
AE.calcularFinal = function (S) {
  const raro = AE.finalRaro(S);
  const arqId = AE.arquetipo(S), arq = D.arquetipos.find(a => a.id === arqId);
  const causa = D.causas.find(c => c.id === S.causa) || D.causas[0], fase = AE.faseDe(S.idade);
  if (raro) return { id: raro.id, titulo: raro.titulo, texto: raro.texto, raro: true, arq: arqId, causa: causa.id, fase: fase.id };
  return { id: `${arqId}.${causa.id}.${fase.id}`, titulo: arq.titulo, sub: `${causa.nome}, ${fase.nome}`, texto: `${S.nome} ${arq.frase}. ${causa.texto[0].toUpperCase() + causa.texto.slice(1)} aos ${S.idade} anos.`, arq: arqId, causa: causa.id, fase: fase.id };
};

/* ---------------- continuar como filho ---------------- */
AE.continuarComo = function (S, filhoId) {
  const f = AE.pessoa(S, filhoId); if (!f || !f.vivo) return null;
  const filhos = AE.vivos(S, ['filho']);
  const heranca = Math.max(0, Math.round((S.din + S.bens.reduce((a, b) => a + b.valor, 0) - S.divida) * .8 / Math.max(1, filhos.length)));
  const N = {
    v: 1, id: S.id, criado: S.criado, geracao: S.geracao + 1, nome: f.nome, sobrenome: f.sobrenome, g: f.g, idade: f.idade, vivo: true, genes: f.genes,
    cidade: S.cidade, pais: S.pais, paisNatal: S.pais, idiomas: (S.idiomas || ['pt']).slice(0, 1).concat(S.pais !== S.paisNatal ? [D.paisPorId(S.pais).lingua] : []).filter((x, i, a) => a.indexOf(x) === i), paisesMorou: [S.pais], local: S.local, familia: AE.patrimonio(S) > 5e6 ? 'milionaria' : AE.patrimonio(S) > 8e5 ? 'rica' : AE.patrimonio(S) > 50000 ? 'media' : 'pobre',
    st: { fel: clamp(f.afeto, 20, 90), sau: ri(55, 95), int: f.int || ri(30, 80), apa: f.apa || ri(30, 80) }, karma: 50, fama: Math.round(S.fama / 3), seg: 0,
    din: f.idade >= 18 ? heranca : 0, divida: 0, talento: pick(D.talentos).id, talento2: null, talentoRevelado: f.idade >= 7, sonho: null, hab: {}, edu: { nivel: f.idade >= 18 ? 2 : f.idade >= 15 ? 1 : 0, formados: [], escola: null, estudando: null, nota: 50 },
    trab: null, mp: null, apos: false, pensao: 0, melhor: {}, historico: [], pessoas: [], pets: S.pets.filter(p => p.vivo), bens: [], doencas: [], lic: {}, ficha: 0, prisao: null, moradia: f.idade >= 18 ? 'aluguel' : 'pais',
    log: [], cont: { maxDin: 0, maxFama: 0 }, flags: {}, vistos: {}, segunda: 1, snap: [], fim: null, heranca: f.idade < 18 ? heranca : 0
  };
  for (const k in D.habilidades) N.hab[k] = ri(0, 10);
  if (f.idade >= 6 && f.idade < 15) N.edu.escola = { fase: 'fund', ano: f.idade - 5 }; else if (f.idade >= 15 && f.idade < 18) N.edu.escola = { fase: 'medio', ano: f.idade - 14 };
  if (S.flags.realeza || S.flags.monarca) { N.flags.realeza = true; N.trab = { id: 'realeza', nivel: 0, anos: 0, desemp: 70 }; N.familia = 'realeza'; }
  // família nova: o pai/mãe que morreu, o outro, irmãos
  const morto = { ...JSON.parse(JSON.stringify({ id: uid(), nome: S.nome, sobrenome: S.sobrenome, g: S.g, idade: S.idade, genes: S.genes })), rel: S.g === 'f' ? 'mae' : 'pai', afeto: f.afeto, vivo: false, morreuEm: N.idade, apa: S.st.apa, int: S.st.int, din: 0 };
  N.pessoas.push(morto);
  const conj = S.pessoas.find(p => p.vivo && p.rel === 'conjuge');
  if (conj) N.pessoas.push({ ...conj, rel: conj.g === 'f' ? 'mae' : 'pai', afeto: ri(50, 85) });
  for (const o of filhos) if (o.id !== f.id) N.pessoas.push({ ...o, rel: 'irmao', afeto: ri(40, 80) });
  for (const p of S.pessoas) if (p.vivo && p.paiDe === f.id) N.pessoas.push(p);
  for (const p of S.pessoas.filter(x => x.vivo && x.rel === 'neto' && x.paiId === f.id)) N.pessoas.push({ ...p, rel: 'filho' });
  if (f.parceiro) { const pp = S.pessoas.find(x => x.id === f.parceiro); if (pp) N.pessoas.push({ ...pp, rel: 'conjuge' }); }
  AE.log(N, `Você agora é ${f.nome} ${f.sobrenome}, ${N.idade} anos. ${AE.pv(N, 'Filho', 'Filha')} de ${S.nome}. Geração ${N.geracao} da família.`, 'marco');
  if (heranca > 0) AE.log(N, f.idade >= 18 ? `Recebeu ${reais(heranca)} de herança.` : `Uma herança de ${reais(heranca)} espera você fazer 18 anos.`, 'bom');
  return N;
};

/* ---------------- relações: namoro, casamento, filhos ---------------- */
AE.candidatos = function (S, n = 3) {
  const gOposto = S.prefere || (S.g === 'm' ? 'f' : 'm');
  return Array.from({ length: n }, () => {
    const g = S.prefere === 'ambos' ? (chance(.5) ? 'm' : 'f') : gOposto;
    const idade = clamp(S.idade + ri(-5, 6), 16, 99);
    return { id: uid(), nome: pick(D.nomes(S.pais, g)), sobrenome: pick(D.sobrenomesDe(S.pais)), g, idade, genes: AE.genesAleatorios(g), apa: ri(15, 98), int: ri(15, 98), din: ri(0, 200000), emprego: pick(['Professor', 'Enfermeira', 'Programador', 'Cozinheiro', 'Advogada', 'Vendedor', 'Designer', 'Bombeiro', 'Médica', 'Estudante', 'Artista', 'Engenheira', 'Motorista', 'Desempregado']) };
  });
};
AE.comecarNamoro = function (S, c) {
  const ex = AE.parceiro(S); if (ex) AE.terminar(S, ex, true);
  const p = AE.novaPessoa(S, 'namoro', { ...c, afeto: ri(55, 80) });
  AE.conta1(S, 'parceiros');
  AE.log(S, `Começou a namorar ${AE.nomeCompleto(p)}.`, 'bom');
  AE.mod(S, { fel: 10 }); AE.som.amor();
  return p;
};
AE.terminar = function (S, p, silencioso) {
  const era = p.rel; p.rel = 'ex'; p.afeto = clamp(p.afeto - 30, 0, 100);
  if (era === 'conjuge') {
    AE.conta1(S, 'divorcios');
    const metade = Math.round(Math.max(0, S.din) * (S.flags.acordo ? .1 : .45));
    AE.mod(S, { din: -metade, fel: -15 });
    if (!silencioso) AE.log(S, `Se divorciou de ${AE.nomeCompleto(p)}.${metade > 1000 ? ' Perdeu ' + reais(metade) + ' na partilha.' : ''}`, 'ruim');
  } else if (!silencioso) { AE.mod(S, { fel: -8 }); AE.log(S, `Terminou com ${AE.nomeCompleto(p)}.`, 'ruim'); }
};
AE.casar = function (S, p, festa) {
  p.rel = 'conjuge'; p.casouEm = S.idade; AE.conta1(S, 'casamentos');
  AE.mod(S, { fel: 15, din: -(festa || 0) });
  AE.log(S, `Casou com ${AE.nomeCompleto(p)}${festa > 50000 ? ' numa festa enorme' : festa ? '' : ' só no cartório'}.`, 'marco');
  AE.som.amor();
};
AE.terFilho = function (S, outro, adotado) {
  const g = chance(.5) ? 'm' : 'f';
  const genes = adotado || !outro ? AE.genesAleatorios(g) : AE.genesHerdados(S.genes, outro.genes, g);
  const f = AE.novaPessoa(S, 'filho', { g, idade: 0, sobrenome: S.sobrenome, genes, afeto: ri(80, 100), int: ri(20, 90), apa: ri(20, 90), extra: { outro: outro ? outro.id : null, adotado: !!adotado } });
  AE.conta1(S, 'filhos');
  AE.log(S, `${adotado ? 'Adotou' : 'Nasceu'} ${f.g === 'm' ? 'o seu filho' : 'a sua filha'}, ${f.nome}!`, 'marco');
  AE.mod(S, { fel: 15 }); AE.som.bebe();
  return f;
};
AE.novoAmigo = function (S, o = {}) {
  const p = AE.novaPessoa(S, 'amigo', { idade: clamp(S.idade + ri(-2, 2), 3, 110), afeto: ri(45, 75), ...o });
  return p;
};

/* ---------------- bens ---------------- */
AE.comprar = function (S, tipo, item, financiar) {
  const preco = item.preco;
  const b = { id: uid(), tipo: tipo === 'veiculo' ? item.tipo : tipo, ref: item.id, nome: item.nome, valor: preco, custo: item.custo || 0, compra: S.idade };
  if (financiar) {
    const entrada = Math.round(preco * .2);
    if (S.din < entrada) return 'Você não tem dinheiro para a entrada de ' + reais(entrada) + '.';
    AE.mod(S, { din: -entrada }); b.parcelas = 20; b.parcela = Math.round(preco * .8 * 1.45 / 20);
  } else {
    if (S.din < preco) return 'Dinheiro insuficiente.';
    AE.mod(S, { din: -preco });
  }
  S.bens.push(b);
  if (b.tipo === 'imovel') { b.local = item.local; AE.conta1(S, 'casasCompradas'); }
  if (b.tipo === 'carro') AE.conta1(S, 'carros');
  AE.mod(S, { fel: b.tipo === 'imovel' ? 10 : 5 });
  AE.log(S, `Comprou ${item.nome} por ${reais(preco)}${financiar ? ' (financiado em 20 anos)' : ''}.`, 'bom');
  AE.som.dinheiro();
  return null;
};
AE.vender = function (S, b) {
  const divida = b.parcelas ? b.parcela * b.parcelas : 0;
  const valor = Math.round(b.valor * .92) - divida;
  S.bens.splice(S.bens.indexOf(b), 1);
  AE.mod(S, { din: valor });
  if (S.moradia === b.id) { const outra = S.bens.find(x => x.tipo === 'imovel'); S.moradia = outra ? outra.id : 'aluguel'; }
  AE.log(S, `Vendeu ${b.nome} por ${reais(valor)}${divida ? ' (já descontando o financiamento)' : ''}.`);
  AE.som.dinheiro();
};
AE.mudarPara = function (S, b) { S.moradia = b.id; if (b.local && b.local !== S.local) { S.local = b.local; AE.log(S, `Se mudou para ${b.nome.toLowerCase()}. Agora vive ${({ favela: 'na favela', roca: 'na roça', cidade: 'na cidade grande' })[b.local]}.`, 'marco'); } else AE.log(S, `Se mudou para ${b.nome.toLowerCase()}.`); };
AE.nomeLocal = (pais, local) => pais === 'br' ? ({ favela: 'Favela', roca: 'Roça', cidade: 'Cidade grande' })[local] : ({ favela: 'Periferia', roca: 'Interior', cidade: 'Cidade grande' })[local];
AE.localTxt = S => AE.nomeLocal(S.pais, S.local) || '';
AE.cidadeNome = S => { if (S.pais === 'br') { const c = D.cidades.find(x => x.id === S.cidade); return c ? `${c.nome}, ${c.uf}` : 'Brasil'; } return `${S.cidade}, ${D.paisPorId(S.pais).nome}`; };
AE.falaIdioma = (S, lingua) => (S.idiomas || ['pt']).includes(lingua);
AE.aprenderIdioma = function (S, lingua, pontos) {
  S.idiomas = S.idiomas || ['pt']; if (S.idiomas.includes(lingua)) return true;
  S.estIdioma = S.estIdioma || {}; S.estIdioma[lingua] = (S.estIdioma[lingua] || 0) + pontos;
  if (S.estIdioma[lingua] >= 100) { S.idiomas.push(lingua); AE.log(S, `Agora você fala ${D.idiomas[lingua].toLowerCase()} fluente!`, 'bom'); return true; }
  return false;
};
AE.mudarDePais = function (S, paisId, cidade) {
  const P = D.paisPorId(paisId);
  S.pais = paisId; S.cidade = cidade || (paisId === 'br' ? pick(D.cidades).id : pick(P.cidades)); S.local = 'cidade';
  if (S.moradia === 'pais' || !S.bens.some(b => b.id === S.moradia)) S.moradia = 'aluguel';
  S.paisesMorou = S.paisesMorou || []; if (!S.paisesMorou.includes(paisId)) S.paisesMorou.push(paisId);
  if (S.trab && !['realeza', 'faccao'].includes(S.trab.id)) AE.sair(S, true);
  AE.log(S, `Se mudou para ${AE.cidadeNome(S)}.`, 'marco');
  if (!AE.falaIdioma(S, P.lingua)) { AE.mod(S, { fel: -6 }); AE.log(S, `Você ainda não fala ${D.idiomas[P.lingua].toLowerCase()}. Vai ser difícil arrumar emprego no começo.`, 'ruim'); }
};
AE.moradiaTxt = S => S.moradia === 'pais' ? 'Mora com a família' : S.moradia === 'aluguel' ? 'Mora de aluguel' : 'Mora em ' + ((S.bens.find(b => b.id === S.moradia) || {}).nome || 'casa própria').toLowerCase();

/* ---------------- bichos ---------------- */
AE.adotarPet = function (S, tipoId, nome) {
  const t = D.pets.find(p => p.id === tipoId);
  const pet = { id: uid(), tipo: t.id, especie: t.nome, nome: nome || pick(D.nomesPet), idade: tipoId === 'tartaruga' ? ri(1, 20) : ri(0, 3), vidaMax: ri(...t.vida), cor: pick(t.cores), afeto: ri(60, 95), vivo: true };
  S.pets.push(pet); AE.conta1(S, 'pets'); AE.mod(S, { fel: 8, din: -t.preco });
  AE.log(S, `Adotou ${pet.nome}, ${t.nome.toLowerCase()}.`, 'bom');
  return pet;
};

/* ---------------- planos: o que cada um libera ---------------- */
AE.RECURSOS = {
  talento: { nivel: 1, nome: 'Escolher o talento', desc: 'Escolha o talento natural do seu personagem ao nascer.' },
  sonho: { nivel: 1, nome: 'Carreira dos sonhos', desc: 'Escolha a carreira ao nascer. Nela você entra sem entrevista e é promovido mais rápido.' },
  familia: { nivel: 1, nome: 'Escolher família e cidade', desc: 'Nasça numa família humilde, média, rica ou milionária, na cidade que quiser.' },
  aparencia: { nivel: 1, nome: 'Escolher a aparência', desc: 'Pele, cabelo, olhos, estilo e óculos do seu personagem.' },
  segunda: { nivel: 1, nome: 'Segunda chance', desc: 'Uma vez por vida, desfaça o último ano e escolha de novo.' },
  vidas3: { nivel: 1, nome: 'Até 3 vidas salvas', desc: 'Tenha três vidas guardadas ao mesmo tempo (o grátis guarda uma).' },
  tempo: { nivel: 2, nome: 'Máquina do tempo', desc: 'Volte até 6 anos na vida, quantas vezes quiser, até depois de morrer.' },
  deus: { nivel: 2, nome: 'Modo Deus', desc: 'Mude felicidade, saúde, inteligência, aparência e habilidades quando quiser.' },
  talento2: { nivel: 2, nome: 'Dois talentos', desc: 'Nasça com dois talentos naturais ao mesmo tempo.' },
  realeza: { nivel: 2, nome: 'Nascer na realeza', desc: 'Nasça na Família Real de Valdória, com herança de reis.' },
  vidas10: { nivel: 2, nome: 'Até 10 vidas salvas', desc: 'Guarde até dez vidas ao mesmo tempo.' },
  dicas: { nivel: 2, nome: 'Dicas no Livro de Finais', desc: 'Veja dicas de como chegar aos finais que você ainda não descobriu.' }
};
AE.pode = r => AE.nivelPlano() >= (AE.RECURSOS[r] || { nivel: 0 }).nivel;
})();
