/* =========================================================================
   ARCÁDIA IA · Novidades (jogos novos, atualizações e mudanças do site)
   - Os textos ficam em novidades.txt, com o guia no começo do arquivo.
     Para publicar um texto não é preciso mexer aqui.
   - Todo jogo de jogos.js já entra sozinho: o lançamento (lancadoEm + sinopse)
     e a atualização atual (versao + atualizadoEm + novidades). Um texto em
     novidades.txt para o mesmo jogo toma o lugar do automático.
   - Entrada com defeito é pulada; as outras continuam aparecendo.
   - "Nova" = o que saiu depois da última vez que a pessoa abriu as novidades
     (fica no aparelho e, com conta, vai junto com as notas para a nuvem).
   - Conferir os textos: node novidades.js
   ========================================================================= */
(function () {
  'use strict';
  const FUSO = '-03:00'; // horário de Brasília
  const CAMPOS = { tipo: 'tipo', jogo: 'jogo', jogos: 'jogo', versao: 'versao', titulo: 'titulo', texto: 'texto' };
  const TIPOS = { novo: 'novo', 'jogo novo': 'novo', lancamento: 'novo', atualizacao: 'atualizacao', update: 'atualizacao', site: 'site', arcadia: 'site' };
  const semAcento = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const slug = s => semAcento(s).replace(/[^a-z0-9]+/g, '-').slice(0, 60);
  const diaDe = ms => new Date(ms - 3 * 3600000).toISOString().slice(0, 10); // dia em Brasília

  /* ---------- datas: "2026-12-28", "2026-12-28 21:38", "28/12/2026 21:38" ou ISO com fuso ---------- */
  function lerData(s) {
    s = String(s || '').trim();
    let m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})(.*)$/.exec(s);
    if (m) s = `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}${m[4]}`;
    m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ]+(\d{1,2}):(\d{2})(?::(\d{2}))?(Z|[+-]\d{2}:\d{2})?)?$/.exec(s);
    if (!m) return null;
    const dia = `${m[1]}-${m[2]}-${m[3]}`, meio = new Date(dia + 'T12:00:00Z');
    if (isNaN(meio) || meio.toISOString().slice(0, 10) !== dia) return null; // 31 de fevereiro
    if (m[4] === undefined) return { dia, desde: Date.parse(dia + 'T00:00:00' + FUSO), ordem: Date.parse(dia + 'T23:59:59' + FUSO) };
    const t = Date.parse(`${dia}T${m[4].padStart(2, '0')}:${m[5]}:${m[6] || '00'}${m[7] || FUSO}`);
    return isNaN(t) ? null : { dia: diaDe(t), desde: t, ordem: t };
  }

  /* ---------- novidades.txt → blocos ---------- */
  function lerTexto(txt) {
    const blocos = [], avisos = []; let b = null, campo = '';
    String(txt || '').replace(/^\uFEFF/, '').split(/\r?\n/).forEach((bruta, i) => {
      const l = bruta.trim(), n = i + 1;
      if (l[0] === '#') return;
      if (l[0] === '[') {
        const data = lerData(l.replace(/^\[|\]$/g, ''));
        if (!data) avisos.push(`linha ${n}: data que não existe ou fora do formato: ${l.slice(0, 40)}`);
        b = { linha: n, data, ruim: !data }; campo = ''; blocos.push(b); return;
      }
      if (!l) { if (b && campo === 'texto') b.texto += '\n'; return; }
      if (!b) { avisos.push(`linha ${n}: texto antes da primeira data, ignorado`); return; }
      const m = /^([\p{L}]+)\s*:\s*(.*)$/u.exec(l), chave = m && CAMPOS[semAcento(m[1])];
      if (chave) {
        if (b[chave] !== undefined) { if (!b.ruim) avisos.push(`linha ${n}: "${m[1]}" repetido. Faltou a data entre colchetes da próxima novidade?`); b.ruim = true; return; }
        b[chave] = m[2]; campo = chave; return;
      }
      if (campo === 'texto') { b.texto += (b.texto && !b.texto.endsWith('\n') ? ' ' : '') + l; return; }
      avisos.push(`linha ${n}: não entendi, ignorado: ${l.slice(0, 40)}`);
    });
    for (const x of blocos) if (x.texto !== undefined) x.texto = x.texto.replace(/\n{2,}/g, '\n').trim();
    return { blocos, avisos };
  }

  /* ---------- junta novidades.txt com jogos.js ---------- */
  function montar(jogos, txt, agora = Date.now()) {
    const cat = new Map(); for (const j of Array.isArray(jogos) ? jogos : []) if (j && j.id) cat.set(j.id, j);
    const { blocos, avisos } = lerTexto(txt), lista = [], ids = new Set(), lancados = new Set(), versoes = new Set(), dias = new Set();
    const por = e => { if (ids.has(e.id)) return false; ids.add(e.id); lista.push(e); return true; };
    for (const b of blocos) {
      if (b.ruim) continue;
      const recusa = m => avisos.push(`linha ${b.linha}: ${m}`);
      const pedidos = (b.jogo || '').split(',').map(s => s.trim()).filter(Boolean), js = pedidos.filter(id => cat.has(id));
      if (pedidos.length && !js.length) { recusa(`o jogo "${pedidos.join(', ')}" ainda não está em jogos.js. Fica escondida até ele entrar`); continue; }
      if (js.length < pedidos.length) recusa(`fora de jogos.js: ${pedidos.filter(id => !cat.has(id)).join(', ')}`);
      let tipo = TIPOS[semAcento(b.tipo || '')];
      if (b.tipo && !tipo) recusa(`tipo "${b.tipo}" não existe (use novo, atualizacao ou site)`);
      tipo ||= !js.length ? 'site' : b.versao ? 'atualizacao' : 'novo';
      if (tipo !== 'site' && !js.length) { recusa('faltou o campo jogo'); continue; }
      const j = cat.get(js[0]), versao = (b.versao || '').replace(/^v/i, '').trim();
      let texto = b.texto || '', titulo = b.titulo || (tipo !== 'site' && js.length === 1 ? j.nome : '');
      if (!titulo) { recusa('faltou o título'); continue; }
      if (!texto && tipo === 'novo') texto = j.sinopse || '';
      if (!texto && tipo === 'atualizacao' && versao && versao === j.versao) texto = j.novidades || '';
      if (!texto) { recusa('faltou o texto'); continue; }
      const id = tipo === 'site' ? `site:${b.data.dia}:${slug(titulo)}` : tipo === 'novo' ? `novo:${js.join('+')}` : `at:${js.join('+')}:${versao || b.data.dia}`;
      for (const x of js) { if (tipo === 'novo') lancados.add(x); if (versao) versoes.add(x + ' ' + versao); else if (tipo === 'atualizacao') dias.add(x + ' ' + b.data.dia); }
      if (!por({ id, tipo, jogos: js, versao, titulo, texto, ...b.data, linha: b.linha })) recusa('repetida: já existe outra igual mais acima');
    }
    for (const j of cat.values()) {
      const l = lerData(j.lancadoEm) || lerData(j.criadoEm), a = lerData(j.atualizadoEm), base = { jogos: [j.id], titulo: j.nome || j.id, auto: true };
      if (l && j.sinopse && !lancados.has(j.id)) por({ ...base, id: 'novo:' + j.id, tipo: 'novo', versao: '', texto: j.sinopse, ...l });
      if (a && j.novidades && j.versao && j.versao !== '1.0.0' && !/^Lançamento/.test(j.novidades) && !versoes.has(j.id + ' ' + j.versao) && !dias.has(j.id + ' ' + a.dia))
        por({ ...base, id: `at:${j.id}:${j.versao}`, tipo: 'atualizacao', versao: j.versao, texto: j.novidades, ...a });
    }
    for (const e of lista) if (e.desde > agora && e.linha) avisos.push(`linha ${e.linha}: data no futuro. Aparece sozinha quando chegar a hora`);
    return { lista: lista.filter(e => e.desde <= agora).sort((x, y) => y.ordem - x.ordem), avisos };
  }

  /* ---------- node novidades.js: confere os textos antes de publicar ---------- */
  if (typeof document === 'undefined') {
    module.exports = { lerData, lerTexto, montar };
    if (require.main === module) {
      const fs = require('fs'), path = require('path'); global.window = {}; require('./jogos.js');
      const { lista, avisos } = montar(global.window.JOGOS, fs.readFileSync(path.join(__dirname, 'novidades.txt'), 'utf8'));
      console.log(`${lista.length} novidades no ar (${lista.filter(e => !e.auto).length} de novidades.txt, ${lista.filter(e => e.auto).length} automáticas de jogos.js). As 5 de cima:`);
      for (const e of lista.slice(0, 5)) console.log(`  ${e.dia}  ${e.tipo.padEnd(11)}  ${e.titulo}${e.versao ? ' ' + e.versao : ''}`);
      console.log(avisos.length ? '\nPara olhar:\n  ' + avisos.join('\n  ') : '\nNenhum problema.');
      process.exitCode = avisos.length ? 1 : 0;
    }
    return;
  }

  /* =======================================================================
     Tela
     ======================================================================= */
  const LS = 'arcadia.novidades.v1', POR_VEZ = 25, RECENTE = 48 * 3600000; // primeira visita: só o que saiu nas últimas 48 h conta como novo
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let jogos = [], capa = () => '', aoMudar = () => {}, lista = [], filtro = 'tudo', mostrar = POR_VEZ, tela = null, novasAoAbrir = new Set();

  const limpar = v => v && typeof v === 'object' && v.base > 0 && Array.isArray(v.vistas) ? { base: +v.base, vistas: v.vistas.filter(x => typeof x === 'string').slice(0, 1000) } : null;
  let visto = null;
  try { visto = limpar(JSON.parse(localStorage.getItem(LS))); } catch (e) {}
  if (!visto) { visto = { base: Date.now() - RECENTE, vistas: [] }; guardar(); }
  function guardar() { try { localStorage.setItem(LS, JSON.stringify(visto)); } catch (e) {} }
  const ehNova = e => e.ordem > visto.base && !visto.vistas.includes(e.id);
  const contar = () => lista.filter(ehNova).length;
  function marcarVistas() {
    if (!contar()) return;
    visto.vistas = [...new Set([...visto.vistas, ...lista.filter(e => e.ordem > visto.base).map(e => e.id)])];
    guardar(); aoMudar();
  }

  const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const curta = dia => +dia.slice(8) + ' ' + MES[+dia.slice(5, 7) - 1] + (dia.slice(0, 4) !== diaDe(Date.now()).slice(0, 4) ? ' ' + dia.slice(0, 4) : '');
  const relativa = dia => dia === diaDe(Date.now()) ? 'Hoje' : dia === diaDe(Date.now() - 864e5) ? 'Ontem' : '';
  const jogo = id => jogos.find(j => j.id === id);
  const rotulo = e => e.tipo === 'novo' ? 'Jogo novo' : e.tipo === 'site' ? 'Na Arcádia' : 'Atualização' + (e.versao ? ' ' + e.versao : '');
  const foto = id => { try { return `<img src="${capa(jogo(id))}" alt="" loading="lazy">`; } catch (e) { return ''; } };

  const CSS = `
  .nv-abrir{position:relative}
  .nv-num{min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:var(--accent2);color:#04212a;font-size:12px;font-weight:700;display:inline-grid;place-items:center;line-height:1}
  .nv-num[hidden]{display:none}
  .nv-barra{display:none}
  .nv-casa{margin:26px 0 0}
  .nv-casa:empty{display:none}
  .nv-topo{display:flex;align-items:baseline;gap:14px;margin-bottom:12px}
  .nv-topo h2{font-family:"Space Grotesk";font-size:24px;margin:0 auto 0 0}
  .nv-link{background:none;border:0;padding:6px 0;color:#c4b5fd;font-weight:600;font-size:14px;text-decoration:underline;text-decoration-color:rgba(196,181,253,.35);text-underline-offset:4px}
  .nv-link:hover{text-decoration-color:currentColor}
  .nv-tres{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
  .nv-mini{display:grid;grid-template-columns:104px minmax(0,1fr);gap:14px;padding:16px 20px;background:none;border:0;border-left:1px solid var(--line);text-align:left;align-items:start}
  .nv-mini:first-child{border-left:0;padding-left:0} .nv-mini:last-child{padding-right:0}
  .nv-mini.sem{grid-template-columns:minmax(0,1fr)}
  .nv-mini img{width:104px;aspect-ratio:16/9;object-fit:cover;border-radius:6px;display:block}
  .nv-mini b{display:block;font-family:"Space Grotesk";font-size:16px;line-height:1.25;margin:2px 0 4px;overflow-wrap:anywhere}
  .nv-mini:hover b{text-decoration:underline;text-underline-offset:3px}
  .nv-mini p{margin:0;color:var(--muted);font-size:13px;line-height:1.45;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
  .nv-sub{font-size:12.5px;color:var(--muted)}
  .nv-sub i{font-style:normal;font-weight:600;color:var(--accent2)}

  html.nv-aberto{overflow:hidden}
  .nv-tela{position:fixed;inset:0;z-index:45;display:none;overflow-y:auto;overscroll-behavior:contain;background:rgba(3,3,6,.78);backdrop-filter:blur(6px);padding:40px 16px}
  .nv-tela.on{display:block}
  .nv-folha{width:min(860px,100%);margin:0 auto;background:var(--surface);border:1px solid var(--line);border-radius:18px}
  .nv-cab{position:sticky;top:-40px;z-index:2;background:var(--surface);border-radius:18px 18px 0 0;border-bottom:1px solid var(--line);padding:22px 28px 16px;display:flex;flex-wrap:wrap;align-items:center;gap:12px 16px}
  .nv-cab h2{font-family:"Space Grotesk";font-size:28px;margin:0 auto 0 0}
  .nv-cab .filters{order:3;width:100%}
  .nv-x{width:40px;height:40px;border-radius:10px;border:1px solid var(--line2);background:var(--surface2);display:grid;place-items:center}
  .nv-x svg{width:18px;height:18px}
  .nv-dia{display:grid;grid-template-columns:104px minmax(0,1fr);padding:0 28px;border-top:1px solid var(--line)}
  .nv-dia:first-child{border-top:0}
  .nv-quando{position:sticky;top:85px;align-self:start;padding:24px 0;font-family:"Space Grotesk";font-size:18px;font-weight:600}
  .nv-quando small{display:block;font:400 12.5px Inter,system-ui,sans-serif;color:var(--muted);margin-top:2px}
  .nv-item{padding:24px 0;display:grid;grid-template-columns:minmax(0,1fr);gap:18px}
  .nv-item + .nv-item{border-top:1px solid var(--line)}
  .nv-item.novo{grid-template-columns:200px minmax(0,1fr)}
  .nv-item.atualizacao.uma{grid-template-columns:minmax(0,1fr) 104px}
  .nv-item.atualizacao.uma .nv-capa{order:2}
  .nv-capa{padding:0;border:0;background:#000;border-radius:8px;overflow:hidden;aspect-ratio:16/9;align-self:start;display:block;width:100%}
  .nv-capa img{width:100%;height:100%;object-fit:cover;display:block;transition:opacity .15s} .nv-capa:hover img{opacity:.82}
  .nv-item h3{font-family:"Space Grotesk";font-size:20px;line-height:1.2;margin:3px 0 6px;overflow-wrap:anywhere}
  .nv-item.atualizacao h3,.nv-item.site h3{font-size:17px}
  .nv-txt{color:#c8c8d6;font-size:14.5px;line-height:1.6;overflow-wrap:anywhere}
  .nv-txt p{margin:0 0 8px} .nv-txt p:last-child{margin:0}
  .nv-txt.curto{display:-webkit-box;-webkit-line-clamp:5;-webkit-box-orient:vertical;overflow:hidden}
  .nv-pe{display:flex;flex-wrap:wrap;gap:4px 16px;align-items:center;margin-top:10px}
  .nv-pe:empty{display:none}
  .nv-vazio{padding:56px 28px;text-align:center;color:var(--muted)}
  .nv-mais{padding:20px 28px 26px;border-top:1px solid var(--line);text-align:center}
  .nv-abrir:focus-visible,.nv-tela :focus-visible,.nv-casa :focus-visible,.nv-barra:focus-visible{outline:2px solid var(--accent2);outline-offset:2px}
  .nv-folha:focus{outline:0}
  @media (max-width:1100px){
    .nv-abrir{display:none}
    .nv-barra.on{display:flex;width:100%;align-items:center;gap:10px;margin:14px 0 -12px;height:44px;padding:0 14px;border-radius:12px;border:1px solid var(--line2);background:var(--surface);font-weight:600;font-size:14px;text-align:left}
    .nv-barra svg{width:16px;height:16px;margin-left:auto;color:var(--muted)}
  }
  @media (max-width:820px){
    .nv-tres{grid-template-columns:minmax(0,1fr)}
    .nv-mini,.nv-mini:first-child,.nv-mini:last-child{padding:14px 0;border-left:0}
    .nv-mini + .nv-mini{border-top:1px solid var(--line)}
  }
  @media (max-width:620px){
    .nv-tela{padding:0}
    .nv-folha{border:0;border-radius:0;min-height:100%;padding-bottom:env(safe-area-inset-bottom)}
    .nv-cab{top:0;border-radius:0;padding:calc(14px + env(safe-area-inset-top)) 16px 12px} .nv-cab h2{font-size:24px}
    .nv-cab .filters{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none} .nv-cab .filter{white-space:nowrap;flex:none}
    .nv-dia{grid-template-columns:minmax(0,1fr);padding:0 16px}
    .nv-quando{position:static;padding:18px 0 0;display:flex;align-items:baseline;gap:8px} .nv-quando small{margin:0}
    .nv-item{padding:16px 0 20px;gap:12px}
    .nv-item.novo{grid-template-columns:minmax(0,1fr)}
    .nv-item.atualizacao.uma{grid-template-columns:minmax(0,1fr) 84px}
    .nv-link{padding:9px 0}
  }`;

  /* ---------- na página inicial ---------- */
  function desenharCasa() {
    const n = contar(), num = n > 9 ? '9+' : String(n);
    document.querySelectorAll('.nv-num').forEach(x => { x.hidden = !n; x.textContent = num; x.setAttribute('aria-label', n === 1 ? '1 novidade não vista' : num + ' novidades não vistas'); });
    const barra = document.querySelector('.nv-barra'); if (barra) { barra.classList.toggle('on', !!n); barra.querySelector('span').textContent = n === 1 ? 'novidade para ver' : 'novidades para ver'; }
    const casa = document.getElementById('novidades-casa'); if (!casa) return;
    // o lançamento do jogo que já está no destaque não se repete; e um jogo só aparece uma vez
    const topo = lista.find(e => e.tipo === 'novo'), usados = new Set(), tres = [];
    for (const e of lista) { if (tres.length === 3) break; if (e === topo) continue; const k = e.jogos[0] || e.id; if (usados.has(k)) continue; usados.add(k); tres.push(e); }
    casa.innerHTML = tres.length ? `<div class="nv-topo"><h2>Novidades</h2><button type="button" class="nv-link" data-novidades>Ver todas</button></div><div class="nv-tres">${tres.map(e => {
      const f = e.jogos.length === 1 ? foto(e.jogos[0]) : '';
      return `<button type="button" class="nv-mini${f ? '' : ' sem'}" data-novidades="${esc(e.id)}">${f}<span><span class="nv-sub">${ehNova(e) ? '<i>Nova</i> · ' : ''}${rotulo(e)} · ${relativa(e.dia) || curta(e.dia)}</span><b>${esc(e.titulo)}</b><p>${esc(e.texto)}</p></span></button>`; }).join('')}</div>` : '';
  }

  /* ---------- a lista completa ---------- */
  const passa = e => filtro === 'tudo' || (filtro === 'site' ? e.tipo === 'site' : e.tipo === filtro);
  function itemHTML(e) {
    const uma = e.jogos.length === 1, j = uma && jogo(e.jogos[0]), longo = e.texto.length > 420;
    const nomeFora = j && !e.titulo.includes(j.nome);
    return `<article class="nv-item ${e.tipo}${uma ? ' uma' : ''}" data-nv="${esc(e.id)}">
      ${uma && e.tipo !== 'site' ? `<button type="button" class="nv-capa" data-detalhes="${esc(j.id)}" aria-label="Ver detalhes de ${esc(j.nome)}">${foto(j.id)}</button>` : ''}
      <div><span class="nv-sub">${novasAoAbrir.has(e.id) ? '<i>Nova</i> · ' : ''}${rotulo(e)}${nomeFora ? ' · ' + esc(j.nome) : ''}${e.tipo === 'novo' && j && j.classificacao ? ' · ' + esc(j.classificacao) : ''}${j && j.plano ? ' · só com plano' : ''}</span>
        <h3>${esc(e.titulo)}</h3>
        <div class="nv-txt${longo ? ' curto' : ''}">${e.texto.split('\n').map(p => `<p>${esc(p)}</p>`).join('')}</div>
        <div class="nv-pe">${longo ? '<button type="button" class="nv-link" data-nv-tudo>Ler tudo</button>' : ''}${uma ? `<button type="button" class="btn small" data-jogar="${esc(j.id)}">Jogar</button>` : e.jogos.map(id => `<button type="button" class="nv-link" data-detalhes="${esc(id)}">${esc(jogo(id).nome)}</button>`).join('')}</div>
      </div></article>`;
  }
  function desenharLista() {
    if (!tela) return;
    const l = lista.filter(passa), dias = [];
    for (const e of l.slice(0, mostrar)) { const u = dias[dias.length - 1]; if (u && u[0].dia === e.dia) u.push(e); else dias.push([e]); }
    tela.querySelectorAll('[data-nv-filtro]').forEach(b => { b.classList.toggle('active', b.dataset.nvFiltro === filtro); b.setAttribute('aria-pressed', b.dataset.nvFiltro === filtro); });
    tela.querySelector('.nv-corpo').innerHTML = !l.length ? '<div class="nv-vazio">Nada por aqui ainda.</div>' : dias.map(d => {
      const r = relativa(d[0].dia); return `<section class="nv-dia"><div class="nv-quando">${curta(d[0].dia)}${r ? `<small>${r}</small>` : ''}</div><div>${d.map(e => { try { return itemHTML(e); } catch (er) { console.warn('Novidades: não deu para mostrar', e.id, er); return ''; } }).join('')}</div></section>`;
    }).join('') + (l.length > mostrar ? `<div class="nv-mais"><button type="button" class="btn" data-nv-mais>Mostrar mais antigas</button></div>` : '');
  }
  let voltarFoco = null;
  function abrir(id) {
    if (!tela) {
      tela = document.createElement('div'); tela.className = 'nv-tela'; tela.id = 'nv-tela';
      tela.innerHTML = `<div class="nv-folha" role="dialog" aria-modal="true" aria-labelledby="nv-tit" tabindex="-1">
        <div class="nv-cab"><h2 id="nv-tit">Novidades</h2>
          <div class="filters">${[['tudo', 'Tudo'], ['novo', 'Jogos'], ['atualizacao', 'Atualizações'], ['site', 'Site']].map(([v, t]) => `<button type="button" class="filter" data-nv-filtro="${v}">${t}</button>`).join('')}</div>
          <button type="button" class="nv-x" data-nv-fechar aria-label="Fechar novidades"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
        <div class="nv-corpo"></div></div>`;
      document.body.appendChild(tela);
    }
    if (tela.classList.contains('on')) return;
    voltarFoco = document.activeElement; filtro = 'tudo'; mostrar = POR_VEZ;
    novasAoAbrir = new Set(lista.filter(ehNova).map(e => e.id));
    const pos = id ? lista.findIndex(e => e.id === id) : -1; if (pos >= mostrar) mostrar = pos + 5;
    desenharLista(); tela.classList.add('on'); document.documentElement.classList.add('nv-aberto'); tela.scrollTop = 0;
    if (location.hash !== '#novidades') history.pushState(null, '', '#novidades');
    tela.querySelector('.nv-folha').focus({ preventScroll: true });
    if (pos > 0) { const a = [...tela.querySelectorAll('[data-nv]')].find(x => x.dataset.nv === id), cab = tela.querySelector('.nv-cab'); if (a) tela.scrollTop = a.getBoundingClientRect().top - cab.offsetHeight - 8; }
    marcarVistas(); desenharCasa();
  }
  const aberta = () => !!tela && tela.classList.contains('on');
  function esconder() { if (!aberta()) return; tela.classList.remove('on'); document.documentElement.classList.remove('nv-aberto'); novasAoAbrir = new Set(); if (voltarFoco && voltarFoco.isConnected) voltarFoco.focus({ preventScroll: true }); }
  function fechar() {
    if (!aberta()) return; esconder();
    // replaceState, e não history.back(): depois de jogar, "voltar" recarregaria o jogo escondido no iframe
    if (location.hash === '#novidades') history.replaceState(null, '', location.pathname + location.search);
  }
  const coberta = () => ['#player', '#detalhes'].some(s => { const x = document.querySelector(s); return x && x.classList.contains('open'); });

  async function iniciar(o) {
    jogos = o.jogos || []; capa = o.capa || capa; aoMudar = o.aoMudar || aoMudar;
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    const seta = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m9 6 6 6-6 6"/></svg>';
    const criar = document.querySelector('header .criar');
    if (criar) criar.insertAdjacentHTML('beforebegin', '<button type="button" class="criar nv-abrir" data-novidades>Novidades<b class="nv-num" hidden></b></button>');
    const hero = document.getElementById('hero');
    if (hero) { hero.insertAdjacentHTML('beforebegin', `<button type="button" class="nv-barra" data-novidades><b class="nv-num" hidden></b><span></span>${seta}</button>`); hero.insertAdjacentHTML('afterend', '<section class="nv-casa" id="novidades-casa" aria-label="Novidades"></section>'); }

    document.addEventListener('click', e => {
      const a = e.target.closest('[data-novidades]'); if (a) { abrir(a.dataset.novidades); return; }
      if (!tela || !tela.contains(e.target)) return;
      if (e.target === tela || e.target.closest('[data-nv-fechar]')) { fechar(); return; }
      const f = e.target.closest('[data-nv-filtro]'); if (f) { filtro = f.dataset.nvFiltro; mostrar = POR_VEZ; desenharLista(); tela.scrollTop = 0; return; }
      if (e.target.closest('[data-nv-mais]')) { mostrar += POR_VEZ; const y = tela.scrollTop; desenharLista(); tela.scrollTop = y; return; }
      const t = e.target.closest('[data-nv-tudo]'); if (t) { t.closest('.nv-item').querySelector('.nv-txt').classList.remove('curto'); t.remove(); }
    });
    // na captura: roda antes do Esc que fecha os detalhes, para fechar uma tela por vez
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && aberta() && !coberta()) fechar(); }, true);
    addEventListener('popstate', () => { if (location.hash === '#novidades') abrir(); else esconder(); });
    const antes = window.arcadiaVoltar; window.arcadiaVoltar = () => (antes && antes()) || (aberta() ? (fechar(), true) : false); // botão voltar do Android

    let txt = '';
    try { const r = await fetch('novidades.txt', { cache: 'no-cache' }); if (r.ok) txt = await r.text(); } catch (e) {} // sem o arquivo, ficam só as automáticas
    const m = montar(jogos, txt); lista = m.lista;
    if (m.avisos.length) console.warn('novidades.txt:\n' + m.avisos.join('\n'));
    desenharCasa(); if (location.hash === '#novidades') abrir();
  }

  window.ArcadiaNovidades = {
    iniciar: o => iniciar(o).catch(e => console.warn('Novidades:', e)), abrir, fechar,
    // texto da versão atual do jogo, para a ficha do jogo não precisar de um segundo texto em jogos.js
    doJogo: j => { const e = lista.find(x => x.tipo === 'atualizacao' && x.versao === j.versao && x.jogos.includes(j.id)); return e ? e.texto : j.novidades || ''; },
    // nuvem: o que já foi visto acompanha a conta
    vistas: () => visto,
    juntar: r => { r = limpar(r); if (!r) return; visto = { base: Math.min(visto.base, r.base), vistas: [...new Set([...visto.vistas, ...r.vistas])] }; guardar(); desenharCasa(); }
  };
})();
