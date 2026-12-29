// varredura só de leitura: passa o verificador novo nos jogos e itens já públicos e só MOSTRA o resultado.
// Não usa chave, não muda nada no servidor, não esconde nada. Usa só o que qualquer visitante vê.
// Mostra só id, tipo e motivo (sem nome, imagem, texto ou link).
import { analisar, rodarIsolado, precisaRodar, carregarModelos } from './verificar.mjs';

const URL_SERVIDOR = process.env.ARCADIA_SERVIDOR_PUBLICO;
const TIPOS = ['jogo', 'personagem', 'animacao', 'item', 'moldura', 'visual'];
async function api(acao, dados = {}) {
  const r = await fetch(URL_SERVIDOR, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ acao, ...dados }), redirect: 'follow' });
  const j = await r.json(); if (!j.ok) throw new Error(acao + ': ' + j.erro); return j;
}
await carregarModelos();
const achados = [], esperando = [], erros = []; let total = 0;
for (const tipo of TIPOS) {
  let lista = []; try { lista = (await api('listarConteudo', { tipo })).conteudos || []; } catch (e) { erros.push(tipo + ': ' + e.message); continue; }
  console.log(`${tipo}: ${lista.length}`);
  for (const m of lista) {
    total++;
    try {
      const b = await api('baixarConteudo', { id: m.id });
      const j = { tipo: m.tipo, versao: String(m.atualizadoEm), capa: m.capa || '', dados: b.dados || '' };
      const rodou = precisaRodar(j) ? await rodarIsolado(j.dados) : null;
      const r = await analisar(j, rodou);
      if (r.esperar) { esperando.push(m.id); console.log(`${m.id} ${m.tipo}: não rodou`); }
      else if (r.motivo) { achados.push({ id: m.id, tipo: m.tipo, motivo: r.motivo }); console.log(`${m.id} ${m.tipo}: ACHOU ${r.motivo}`); }
      else console.log(`${m.id} ${m.tipo}: ok`);
    } catch (e) { erros.push(m.id + ': ' + e.message.slice(0, 80)); console.log(`${m.id}: erro`); }
  }
}
console.log('\n=== RESUMO ===');
console.log(`total: ${total} · achados: ${achados.length} · não rodaram: ${esperando.length} · erros: ${erros.length}`);
achados.forEach(a => console.log(`ACHADO ${a.id} ${a.tipo} ${a.motivo}`));
esperando.forEach(id => console.log(`NAO_RODOU ${id}`));
erros.forEach(e => console.log(`ERRO ${e}`));
