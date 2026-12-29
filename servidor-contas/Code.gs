/* =========================================================================
   ARCÁDIA IA · servidor de contas (Google Apps Script)
   Roda na conta Google da empresa (arcadiaaisupport@gmail.com):
   - guarda as contas numa planilha do Google Drive da empresa
   - manda os e-mails pelo Gmail da empresa (códigos e avisos de acesso)
   Como publicar: veja servidor-contas/LEIAME.md
   ========================================================================= */

var CONFIG = {
  NOME: 'Arcádia IA',
  SITE: 'https://heitorcoser.github.io/arcadia-ia/',
  SUPORTE: 'arcadiaaisupport@gmail.com',
  AVISAR_EMPRESA_NOVA_CONTA: true,   // manda um aviso para o e-mail da empresa quando alguém cria conta
  CODIGO_MINUTOS: 10,                // validade dos códigos enviados por e-mail
  CODIGO_TENTATIVAS: 5,              // tentativas erradas antes de invalidar o código
  LOGIN_TENTATIVAS: 6,               // senhas erradas antes de bloquear a conta por um tempo
  LOGIN_BLOQUEIO_MIN: 15,
  SESSAO_DIAS: 30,
  ACESSOS_GUARDADOS: 15,
  // contas de criador da Arcádia: dão e tiram o selo de verificado; publicam sem limite
  CRIADORES: ['hdcoser@gmail.com'],
  REPO_GITHUB: 'Heitorcoser/arcadia-ia',  // onde roda o verificador (.github/workflows/verificador.yml)
  SELO_CURTIDAS: 1000,               // um jogo com essa quantidade de curtidas dá o selo de verificado ao autor, sozinho
  LIMITE_PUBLICACOES: 60,            // contas comuns (verificados e criadores: sem limite)
  LIMITE_JOGOS: 5,                   // jogos no ar por conta comum (verificados e criadores: sem limite)
};

/* ---------------------------- entrada HTTP ---------------------------- */
function doPost(e) {
  if (e && e.parameter && e.parameter.mcp) return mcpHttp(e); // MCP pela internet (conector do app Claude)
  var resp;
  try {
    var req = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var fn = ACOES[req.acao];
    if (!fn) throw erro('Ação desconhecida.');
    novoPedido();
    if (SEM_FILA[req.acao]) resp = fn(req); // só lê (ou mexe numa linha que só o dono mexe): não espera na fila
    else {
      var lock = LockService.getScriptLock();
      // muitos pedidos que mudam a planilha ao mesmo tempo: espera a vez; se demorar demais, avisa antes do site desistir
      if (!lock.tryLock(15000)) throw erro('O servidor está ocupado agora. Tente de novo em alguns segundos.');
      try { resp = fn(req); } finally { lock.releaseLock(); }
    }
    resp.ok = true;
  } catch (err) {
    // erro interno: manda um resumo curto junto, para dar para saber o que houve sem abrir os registros
    var det = err && !err.publico ? String(err.message || err).replace(/\s+/g, ' ').slice(0, 140) : '';
    resp = { ok: false, erro: err && err.publico ? err.message : 'Erro no servidor. Tente de novo.' + (det ? ' (' + det + ')' : '') };
    if (err && err.extra) for (var k in err.extra) resp[k] = err.extra[k];
    if (!(err && err.publico)) console.error(err && err.stack || err);
  }
  return ContentService.createTextOutput(JSON.stringify(resp)).setMimeType(ContentService.MimeType.JSON);
}
function doGet(e) {
  if (e && e.parameter && e.parameter.mcp) return ContentService.createTextOutput(JSON.stringify({ ok: true, servico: 'MCP do Arcádia Studio', uso: 'POST JSON-RPC' })).setMimeType(ContentService.MimeType.JSON);
  return ContentService.createTextOutput(JSON.stringify({ ok: true, servico: 'contas ' + CONFIG.NOME })).setMimeType(ContentService.MimeType.JSON);
}
function erro(msg, extra) { var e = new Error(msg); e.publico = true; if (extra) e.extra = extra; return e; }

/* ---------------------------- MCP pela internet ----------------------------
   Para usar o MCP do Studio no celular (sem Node.js): o app do Claude fala com este servidor
   (conector personalizado com o link .../exec?mcp=CHAVE), e o Studio aberto no navegador
   pega os comandos aqui (mcpPegar) e devolve as respostas (mcpResponder).
   A CHAVE é criada pelo Studio e só quem tem o link manda comandos. Tudo fica no cache (10 min). */
var MCP_ESPERA = 50000, MCP_PEDACO = 90000;
function mcpChaveOk(k) { return /^[A-Za-z0-9]{24,64}$/.test(String(k || '')); }
function mcpGuardar(base, valor) {
  var s = JSON.stringify(valor), n = Math.max(1, Math.ceil(s.length / MCP_PEDACO)), obj = {};
  if (n > 80) throw erro('Resposta grande demais para o MCP pela internet.');
  for (var i = 0; i < n; i++) obj[base + ':' + i] = s.slice(i * MCP_PEDACO, (i + 1) * MCP_PEDACO);
  obj[base + ':n'] = String(n);
  cache().putAll(obj, 600);
}
function mcpLer(base, apagar) {
  var c = cache(), n = +c.get(base + ':n'); if (!n) return undefined;
  var chaves = []; for (var i = 0; i < n; i++) chaves.push(base + ':' + i);
  var partes = c.getAll(chaves), s = '';
  for (var j = 0; j < n; j++) { if (partes[chaves[j]] == null) return undefined; s += partes[chaves[j]]; }
  if (apagar) c.removeAll(chaves.concat([base + ':n']));
  return JSON.parse(s);
}
function mcpFila(chave, mudar) {
  var lock = LockService.getScriptLock(); if (!lock.tryLock(8000)) throw erro('Servidor ocupado.');
  try { var k = 'mcp:' + chave + ':fila', fila = JSON.parse(cache().get(k) || '[]'), r = mudar(fila); cache().put(k, JSON.stringify(fila), 600); return r; }
  finally { lock.releaseLock(); }
}
// Studio: pega o próximo comando (espera até 6 s por um)
function mcpPegar(req) {
  if (!mcpChaveOk(req.chave)) throw erro('Chave do MCP inválida.');
  var c = cache(), base = 'mcp:' + req.chave, ini = Date.now();
  c.put(base + ':visto', String(Date.now()), 600);
  while (true) {
    if ((c.get(base + ':fila') || '[]') !== '[]') {
      var id = mcpFila(req.chave, function (f) { return f.shift(); });
      if (id) { var cmd = mcpLer(base + ':c:' + id, true); if (cmd) return { cmd: cmd }; }
    }
    if (Date.now() - ini > 6000) return { cmd: null };
    Utilities.sleep(350);
  }
}
// Studio: devolve a resposta de um comando
function mcpResponder(req) {
  if (!mcpChaveOk(req.chave)) throw erro('Chave do MCP inválida.');
  mcpGuardar('mcp:' + req.chave + ':r:' + String(req.id).replace(/[^A-Za-z0-9]/g, ''), { ok: !!req.okCmd, resultado: req.resultado, erro: req.erro ? String(req.erro).slice(0, 2000) : '' });
  cache().put('mcp:' + req.chave + ':visto', String(Date.now()), 600);
  return {};
}
function mcpFerramentas() {
  var c = cache(), g = c.get('mcp:ferramentas'); if (g) return JSON.parse(g);
  var r = UrlFetchApp.fetch(CONFIG.SITE + 'mcp/ferramentas.json?t=' + Date.now(), { muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) throw erro('Não consegui ler a lista de ferramentas do MCP.');
  var t = r.getContentText(); try { c.put('mcp:ferramentas', t, 1800); } catch (e) { }
  return JSON.parse(t);
}
function mcpChamar(chave, nome, args) {
  var c = cache(), base = 'mcp:' + chave, txt = function (t) { return { type: 'text', text: typeof t === 'string' ? t : JSON.stringify(t, null, 2) }; };
  if (!mcpFerramentas().some(function (f) { return f.name === nome; })) return { content: [txt('Ferramenta desconhecida: ' + nome)], isError: true };
  var ini = Date.now();
  while (Date.now() - (+c.get(base + ':visto') || 0) > 20000) {
    if (Date.now() - ini > 8000) return { content: [txt('O Arcádia Studio não está conectado. Abra o Studio no navegador, toque em "MCP" e ligue "MCP pela internet" (no celular, deixe o Studio e o Claude em tela dividida).')], isError: true };
    Utilities.sleep(500);
  }
  var id = Utilities.getUuid().replace(/-/g, '').slice(0, 12);
  mcpGuardar(base + ':c:' + id, { id: id, ferramenta: nome, args: args || {} });
  mcpFila(chave, function (f) { f.push(id); });
  ini = Date.now(); var r;
  while (Date.now() - ini < MCP_ESPERA) { r = mcpLer(base + ':r:' + id, true); if (r) break; Utilities.sleep(400); }
  if (!r) { mcpFila(chave, function (f) { var i = f.indexOf(id); if (i >= 0) f.splice(i, 1); }); return { content: [txt('O Studio não respondeu "' + nome + '" a tempo. No celular, deixe a aba do Studio aberta na tela (tela dividida com o Claude).')], isError: true }; }
  if (!r.ok) return { content: [txt('Erro: ' + r.erro)], isError: true };
  if (nome === 'capturar_tela' && typeof r.resultado === 'string') { var m = r.resultado.match(/^data:(image\/[a-z]+);base64,(.+)$/); if (m) return { content: [{ type: 'image', mimeType: m[1], data: m[2] }] }; }
  return { content: [txt(r.resultado === undefined || r.resultado === null ? 'ok' : r.resultado)] };
}
function mcpTratar(chave, m) {
  if (!m || typeof m !== 'object') return { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'JSON inválido' } };
  var id = m.id, p = m.params || {}, ok = function (r) { return id === undefined ? null : { jsonrpc: '2.0', id: id, result: r }; };
  if (m.method === 'initialize') return ok({ protocolVersion: p.protocolVersion || '2025-06-18', capabilities: { tools: { listChanged: false } }, serverInfo: { name: 'arcadia-studio', title: 'Arcádia Studio', version: '1.0.0' }, instructions: 'Controla o Arcádia Studio aberto no navegador (também no celular): cria jogos 3D com partes e scripts Lua/JavaScript, ou projetos web de arquivos; testa e publica. Comece por estado_do_studio e leia documentacao antes de escrever scripts.' });
  if (m.method === 'ping') return ok({});
  if (m.method === 'tools/list') return ok({ tools: mcpFerramentas() });
  if (m.method === 'tools/call') { try { return ok(mcpChamar(chave, p.name, p.arguments)); } catch (er) { return ok({ content: [{ type: 'text', text: 'Erro: ' + (er.message || er) }], isError: true }); } }
  if (m.method === 'resources/list') return ok({ resources: [] });
  if (m.method === 'prompts/list') return ok({ prompts: [] });
  if (String(m.method || '').indexOf('notifications/') === 0) return null;
  return id === undefined ? null : { jsonrpc: '2.0', id: id, error: { code: -32601, message: 'Método não suportado: ' + m.method } };
}
function mcpHttp(e) {
  var saida;
  try {
    var chave = e.parameter.mcp;
    if (!mcpChaveOk(chave)) throw erro('Link do MCP inválido. Copie de novo no Studio (botão MCP).');
    var corpo = JSON.parse((e.postData && e.postData.contents) || 'null');
    if (Array.isArray(corpo)) { saida = corpo.map(function (m) { return mcpTratar(chave, m); }).filter(function (r) { return r; }); if (!saida.length) saida = null; }
    else saida = mcpTratar(chave, corpo);
  } catch (err) { saida = { jsonrpc: '2.0', id: null, error: { code: -32603, message: err && err.publico ? err.message : 'Erro no servidor do MCP.' } }; if (!(err && err.publico)) console.error(err && err.stack || err); }
  return ContentService.createTextOutput(saida ? JSON.stringify(saida) : '').setMimeType(ContentService.MimeType.JSON);
}

/* ---------------------------- planilha ---------------------------- */
var TABELAS = {
  Contas: ['id', 'email', 'nome', 'sal', 'hash', 'verificado', 'doisFatores', 'criadoEm', 'falhas', 'bloqueadoAte', 'ultimoAcesso', 'foto', 'selo'],
  Codigos: ['desafio', 'email', 'tipo', 'hashCodigo', 'expira', 'tentativas', 'usado', 'dados'],
  Sessoes: ['hashToken', 'email', 'criadoEm', 'expira', 'dispositivo', 'ativa'],
  Acessos: ['email', 'data', 'dispositivo', 'metodo', 'resultado'],
};
// cada pedido abre a planilha uma vez só e lê cada aba uma vez só (antes, um pedido lia a mesma aba inteira 2 a 4 vezes)
var memo = { ss: null, abas: {}, linhas: {} };
function novoPedido() { memo = { ss: null, abas: {}, linhas: {} }; abaConferida = {}; }
function esquecer(nome) { delete memo.linhas[nome]; }
function cache() { return CacheService.getScriptCache(); }
function planilha() {
  if (memo.ss) return memo.ss;
  var props = PropertiesService.getScriptProperties(), id = props.getProperty('PLANILHA_ID'), ss = null;
  if (id) { try { ss = SpreadsheetApp.openById(id); } catch (e) { ss = null; } }
  if (!ss) { ss = SpreadsheetApp.create(CONFIG.NOME + ' · Contas (não apagar)'); props.setProperty('PLANILHA_ID', ss.getId()); }
  return (memo.ss = ss);
}
function aba(nome) {
  if (memo.abas[nome]) return memo.abas[nome];
  var ss = planilha(), sh = ss.getSheetByName(nome);
  if (!sh) {
    sh = ss.insertSheet(nome); sh.appendRow(TABELAS[nome]); sh.setFrozenRows(1);
    var padrao = ss.getSheetByName('Página1') || ss.getSheetByName('Sheet1');
    if (padrao && ss.getSheets().length > 1) ss.deleteSheet(padrao);
  } else if (!abaConferida[nome] && !cache().get('aba:' + nome + ':' + TABELAS[nome].length)) {
    var n = TABELAS[nome].length;
    if (sh.getMaxColumns() < n) sh.insertColumnsAfter(sh.getMaxColumns(), n - sh.getMaxColumns());
    if (sh.getRange(1, n).getValue() === '') sh.getRange(1, n).setValue(TABELAS[nome][n - 1]); // a tabela ganhou coluna nova
    cache().put('aba:' + nome + ':' + n, '1', 21600); // conferida: não precisa conferir de novo nas próximas 6 horas
  }
  abaConferida[nome] = true;
  return (memo.abas[nome] = sh);
}
var abaConferida = {};
// lê só as colunas da tabela (a aba pode ter colunas a mais) e guarda o resultado até o fim do pedido
function linhas(nome) {
  if (memo.linhas[nome]) return memo.linhas[nome].slice();
  var sh = aba(nome), cab = TABELAS[nome], n = sh.getLastRow(), out = [];
  var v = n > 1 ? sh.getRange(2, 1, n - 1, cab.length).getValues() : [];
  for (var i = 0; i < v.length; i++) { var o = { _linha: i + 2 }; for (var j = 0; j < cab.length; j++) o[cab[j]] = v[i][j]; out.push(o); }
  memo.linhas[nome] = out;
  return out.slice();
}
function achar(nome, campo, valor) { var l = linhas(nome); for (var i = 0; i < l.length; i++) if (String(l[i][campo]) === String(valor)) return l[i]; return null; }
function inserir(nome, obj) { aba(nome).appendRow(TABELAS[nome].map(function (c) { return obj[c] === undefined ? '' : obj[c]; })); esquecer(nome); }
function apagarLinha(nome, linhaObj) { aba(nome).deleteRow(linhaObj._linha); esquecer(nome); }
function atualizar(nome, linhaObj, mudancas) {
  var sh = aba(nome), cab = TABELAS[nome];
  Object.keys(mudancas).forEach(function (c) { var j = cab.indexOf(c); if (j >= 0) { sh.getRange(linhaObj._linha, j + 1).setValue(mudancas[c]); linhaObj[c] = mudancas[c]; } });
}

/* ---------------------------- segurança ---------------------------- */
function hex(bytes) { return bytes.map(function (b) { return ('0' + (b & 0xff).toString(16)).slice(-2); }).join(''); }
function sha256(txt) { return hex(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, txt, Utilities.Charset.UTF_8)); }
function aleatorio() { return (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''); }
function pimenta() {
  var props = PropertiesService.getScriptProperties(), p = props.getProperty('PIMENTA');
  if (!p) { p = aleatorio(); props.setProperty('PIMENTA', p); }
  return p;
}
function hashSenha(sal, senhaHash) { return sha256(sal + ':' + senhaHash + ':' + pimenta()); }
function novoCodigo() { var n = parseInt(Utilities.getUuid().replace(/-/g, '').slice(0, 12), 16) % 1000000; return ('000000' + n).slice(-6); }
function iguais(a, b) { a = String(a); b = String(b); if (a.length !== b.length) return false; var r = 0; for (var i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; }
function limparEmail(e) { e = String(e || '').trim().toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) || e.length > 120) throw erro('E-mail inválido.'); return e; }
function limparNome(n) { n = String(n || '').replace(/[<>]/g, '').trim().slice(0, 24); if (n.length < 2) throw erro('Escolha um nome com pelo menos 2 letras.'); return n; }
function exigirSenhaHash(h) { if (!/^[0-9a-f]{64}$/.test(String(h || ''))) throw erro('Senha inválida.'); return String(h); }
function limparDispositivo(d) {
  d = d || {};
  var s = function (v, n) { return String(v || '').replace(/[<>]/g, '').slice(0, n || 80); };
  return { navegador: s(d.navegador), sistema: s(d.sistema), tipo: s(d.tipo, 20), app: s(d.app, 40), idioma: s(d.idioma, 20), fuso: s(d.fuso, 50), tela: s(d.tela, 20) };
}
function descreverDispositivo(d) { return [d.navegador, d.sistema && 'no ' + d.sistema, d.app && '(' + d.app + ')'].filter(String).join(' ') || 'Dispositivo desconhecido'; }
function agoraBR() { return Utilities.formatDate(new Date(), 'America/Sao_Paulo', "dd/MM/yyyy 'às' HH:mm:ss"); }

/* ---------------------------- códigos por e-mail ---------------------------- */
function criarDesafio(email, tipo, dados) {
  var codigo = novoCodigo(), desafio = aleatorio().slice(0, 32);
  inserir('Codigos', { desafio: desafio, email: email, tipo: tipo, hashCodigo: sha256(desafio + codigo), expira: Date.now() + CONFIG.CODIGO_MINUTOS * 60000, tentativas: 0, usado: false, dados: JSON.stringify(dados || {}) });
  return { desafio: desafio, codigo: codigo };
}
function conferirDesafio(desafio, codigo, tipo) {
  var c = achar('Codigos', 'desafio', String(desafio || ''));
  if (!c || c.tipo !== tipo || c.usado === true || String(c.usado) === 'TRUE') throw erro('Código expirado. Peça um novo.');
  if (Date.now() > Number(c.expira)) throw erro('Código expirado. Peça um novo.');
  if (Number(c.tentativas) >= CONFIG.CODIGO_TENTATIVAS) throw erro('Muitas tentativas. Peça um novo código.');
  var limpo = String(codigo || '').replace(/\D/g, '');
  if (!iguais(sha256(c.desafio + limpo), c.hashCodigo)) {
    atualizar('Codigos', c, { tentativas: Number(c.tentativas) + 1 });
    var resta = CONFIG.CODIGO_TENTATIVAS - Number(c.tentativas);
    throw erro(resta > 0 ? 'Código errado. Você ainda tem ' + resta + ' tentativa' + (resta > 1 ? 's' : '') + '.' : 'Muitas tentativas. Peça um novo código.');
  }
  atualizar('Codigos', c, { usado: true });
  return c;
}

/* ---------------------------- sessões ---------------------------- */
function criarSessao(conta, disp, metodo) {
  var token = aleatorio();
  inserir('Sessoes', { hashToken: sha256(token), email: conta.email, criadoEm: Date.now(), expira: Date.now() + CONFIG.SESSAO_DIAS * 86400000, dispositivo: JSON.stringify(disp), ativa: true });
  atualizar('Contas', conta, { ultimoAcesso: Date.now(), falhas: 0, bloqueadoAte: '' });
  registrarAcesso(conta.email, disp, metodo, 'sucesso');
  avisarAcesso(conta, disp, metodo);
  return { token: token, usuario: publico(conta) };
}
// sessões conferidas ficam 10 min na memória rápida do Google: assim a aba Sessoes (que só cresce) não é lida a cada pedido
var SESSAO_CACHE_S = 600;
function contaDoToken(token) {
  if (!token) throw erro('Entre na sua conta para fazer isso.', { sessao: false });
  var h = sha256(String(token || '')), guardada = null, s;
  try { guardada = JSON.parse(cache().get('s:' + h) || 'null'); } catch (e) { guardada = null; }
  if (guardada && Date.now() < Number(guardada.expira)) s = { hashToken: h, email: guardada.email, expira: guardada.expira, ativa: true, _cache: true };
  else {
    s = achar('Sessoes', 'hashToken', h);
    if (!s || !(s.ativa === true || String(s.ativa) === 'TRUE') || Date.now() > Number(s.expira)) throw erro('Sua sessão terminou. Entre de novo.', { sessao: false });
    cache().put('s:' + h, JSON.stringify({ email: s.email, expira: Number(s.expira) }), SESSAO_CACHE_S);
  }
  var c = achar('Contas', 'email', s.email); if (!c) throw erro('Conta não encontrada.', { sessao: false });
  return { conta: c, sessao: s };
}
// encerra uma sessão na planilha e na memória rápida
function encerrarSessao(s) {
  cache().remove('s:' + s.hashToken);
  if (s._cache) s = achar('Sessoes', 'hashToken', s.hashToken);
  if (s) atualizar('Sessoes', s, { ativa: false });
}
function publico(c) { return { id: String(c.id), nome: c.nome, email: c.email, doisFatores: c.doisFatores === true || String(c.doisFatores) === 'TRUE', criadoEm: Number(c.criadoEm), foto: String(c.foto || ''), selo: seloDe(c), seloOrigem: origemSelo(c), limites: limitesTexto(c) }; }
/* ---------------------------- selos ----------------------------
   'criador': as contas da equipe (CONFIG.CRIADORES). 'verificado': dado pelo criador ou por um jogo com 1.000 curtidas.
   Quem tem selo publica sem limite de quantidade e com até ~20 MB por jogo (contas comuns: 60 de até ~2 MB). */
function ehCriador(c) { return !!c && CONFIG.CRIADORES.indexOf(String(c.email || '').trim().toLowerCase()) >= 0; }
function seloDe(c) { if (ehCriador(c)) return 'criador'; return String(c && c.selo || '').indexOf('verificado') === 0 ? 'verificado' : ''; }
function origemSelo(c) { if (ehCriador(c)) return 'criador'; var s = String(c && c.selo || ''); return s.indexOf('verificado:') === 0 ? s.split(':')[1] : ''; }
function limitesDe(c) { return seloDe(c) ? { publicacoes: 0, blocos: MAX_BLOCOS_SELO } : { publicacoes: CONFIG.LIMITE_PUBLICACOES, blocos: MAX_BLOCOS }; }
function limitesTexto(c) { var l = limitesDe(c); return l.publicacoes ? 'até ' + CONFIG.LIMITE_JOGOS + ' jogos e ' + l.publicacoes + ' publicações de até ~2 MB' : 'publicações ilimitadas, até ~20 MB cada'; }
function mapaSelos() { var m = {}; linhas('Contas').forEach(function (c) { var s = seloDe(c); if (s) m[String(c.email)] = s; }); return m; }
function registrarAcesso(email, disp, metodo, resultado) {
  inserir('Acessos', { email: email, data: Date.now(), dispositivo: JSON.stringify(disp), metodo: metodo, resultado: resultado });
}

/* ---------------------------- ações ---------------------------- */
var ACOES = {
  mcpPegar: mcpPegar, mcpResponder: mcpResponder,
  // 1. criar conta: guarda a conta como "não verificada" e manda o código para o e-mail
  cadastrar: function (r) {
    var email = limparEmail(r.email), nome = limparNome(r.nome), sh = exigirSenhaHash(r.senhaHash), disp = limparDispositivo(r.dispositivo);
    var c = achar('Contas', 'email', email);
    if (c && (c.verificado === true || String(c.verificado) === 'TRUE')) throw erro('Já existe uma conta com esse e-mail. Tente entrar ou use "Esqueci minha senha".');
    var sal = aleatorio().slice(0, 24), dados = { id: aleatorio().slice(0, 16), email: email, nome: nome, sal: sal, hash: hashSenha(sal, sh), verificado: false, doisFatores: !!r.doisFatores, criadoEm: Date.now(), falhas: 0, bloqueadoAte: '', ultimoAcesso: '' };
    if (c) atualizar('Contas', c, dados); else inserir('Contas', dados);
    var d = criarDesafio(email, 'verificar', { disp: disp });
    enviarCodigo(email, nome, d.codigo, 'Confirme seu e-mail', 'Falta pouco para criar sua conta na ' + CONFIG.NOME + '. Use este código para confirmar que este e-mail é seu:', disp);
    return { etapa: 'codigo', desafio: d.desafio, email: email, motivo: 'verificar' };
  },
  // 2. confirmar o e-mail: ativa a conta e já entra
  verificarEmail: function (r) {
    var c0 = conferirDesafio(r.desafio, r.codigo, 'verificar'), conta = achar('Contas', 'email', c0.email);
    if (!conta) throw erro('Conta não encontrada.');
    atualizar('Contas', conta, { verificado: true });
    var disp = limparDispositivo(r.dispositivo);
    enviarBoasVindas(conta);
    if (CONFIG.AVISAR_EMPRESA_NOVA_CONTA) avisarEmpresaNovaConta(conta, disp);
    return criarSessao(conta, disp, 'cadastro');
  },
  entrar: function (r) {
    var email = limparEmail(r.email), sh = exigirSenhaHash(r.senhaHash), disp = limparDispositivo(r.dispositivo);
    var c = achar('Contas', 'email', email);
    if (c && c.bloqueadoAte && Date.now() < Number(c.bloqueadoAte)) {
      var min = Math.ceil((Number(c.bloqueadoAte) - Date.now()) / 60000);
      throw erro('Muitas senhas erradas. Por segurança, esta conta está bloqueada por mais ' + min + ' min.');
    }
    if (!c || !iguais(hashSenha(c.sal, sh), c.hash)) {
      if (c) {
        var falhas = Number(c.falhas || 0) + 1, mud = { falhas: falhas };
        if (falhas >= CONFIG.LOGIN_TENTATIVAS) { mud.bloqueadoAte = Date.now() + CONFIG.LOGIN_BLOQUEIO_MIN * 60000; mud.falhas = 0; avisarBloqueio(c, disp); }
        atualizar('Contas', c, mud); registrarAcesso(email, disp, 'senha', 'senha errada');
      }
      throw erro('E-mail ou senha errados.');
    }
    if (!(c.verificado === true || String(c.verificado) === 'TRUE')) {
      var dv = criarDesafio(email, 'verificar', { disp: disp });
      enviarCodigo(email, c.nome, dv.codigo, 'Confirme seu e-mail', 'Você ainda não confirmou seu e-mail. Use este código para ativar sua conta:', disp);
      return { etapa: 'codigo', desafio: dv.desafio, email: email, motivo: 'verificar' };
    }
    if (c.doisFatores === true || String(c.doisFatores) === 'TRUE') {
      var d = criarDesafio(email, 'login', { disp: disp });
      enviarCodigo(email, c.nome, d.codigo, 'Seu código de acesso', 'Alguém (provavelmente você) acertou a senha da sua conta. Para terminar de entrar, use este código:', disp);
      return { etapa: 'codigo', desafio: d.desafio, email: email, motivo: 'login' };
    }
    return criarSessao(c, disp, 'senha');
  },
  // segunda etapa do login
  confirmarCodigo: function (r) {
    var c0 = conferirDesafio(r.desafio, r.codigo, 'login'), conta = achar('Contas', 'email', c0.email);
    if (!conta) throw erro('Conta não encontrada.');
    return criarSessao(conta, limparDispositivo(r.dispositivo), 'senha + código por e-mail');
  },
  reenviarCodigo: function (r) {
    var c = achar('Codigos', 'desafio', String(r.desafio || ''));
    if (!c || String(c.usado) === 'TRUE' || c.usado === true) throw erro('Esse código já foi usado. Comece de novo.');
    if (Date.now() - (Number(c.expira) - CONFIG.CODIGO_MINUTOS * 60000) < 45000) throw erro('Espere alguns segundos antes de pedir outro código.');
    atualizar('Codigos', c, { usado: true });
    var conta = achar('Contas', 'email', c.email), dados = JSON.parse(c.dados || '{}'), d = criarDesafio(c.email, c.tipo, dados);
    var textos = { verificar: ['Confirme seu e-mail', 'Aqui está um novo código para confirmar seu e-mail:'], login: ['Seu código de acesso', 'Aqui está um novo código para terminar de entrar:'], senha: ['Redefinir sua senha', 'Aqui está um novo código para criar uma senha nova:'] }[c.tipo];
    enviarCodigo(c.email, conta ? conta.nome : '', d.codigo, textos[0], textos[1], dados.disp || {});
    return { etapa: 'codigo', desafio: d.desafio, email: c.email, motivo: c.tipo };
  },
  esqueciSenha: function (r) {
    var email = limparEmail(r.email), c = achar('Contas', 'email', email), disp = limparDispositivo(r.dispositivo);
    // responde igual mesmo se a conta não existir (não entrega quem tem conta)
    var desafio = aleatorio().slice(0, 32);
    if (c && (c.verificado === true || String(c.verificado) === 'TRUE')) {
      var d = criarDesafio(email, 'senha', { disp: disp }); desafio = d.desafio;
      enviarCodigo(email, c.nome, d.codigo, 'Redefinir sua senha', 'Recebemos um pedido para trocar a senha da sua conta. Se foi você, use este código. Se não foi, ignore este e-mail: sua senha continua a mesma.', disp);
    }
    return { etapa: 'codigo', desafio: desafio, email: email, motivo: 'senha' };
  },
  redefinirSenha: function (r) {
    var c0 = conferirDesafio(r.desafio, r.codigo, 'senha'), conta = achar('Contas', 'email', c0.email), sh = exigirSenhaHash(r.senhaHash);
    var sal = aleatorio().slice(0, 24);
    atualizar('Contas', conta, { sal: sal, hash: hashSenha(sal, sh), falhas: 0, bloqueadoAte: '' });
    encerrarSessoes(conta.email, null);
    var disp = limparDispositivo(r.dispositivo);
    enviarAviso(conta, '🔑 Sua senha foi trocada', '<p>A senha da sua conta acabou de ser trocada e <b>todas as sessões abertas foram encerradas</b>.</p>' + tabelaDispositivo(disp, 'troca de senha') + '<p>Se não foi você, peça uma senha nova em "Esqueci minha senha" agora e responda este e-mail.</p>');
    return criarSessao(conta, disp, 'senha nova');
  },
  eu: function (r) {
    var x = contaDoToken(r.token), acessos = linhas('Acessos').filter(function (a) { return a.email === x.conta.email; }).slice(-CONFIG.ACESSOS_GUARDADOS).reverse()
      .map(function (a) { return { data: Number(a.data), dispositivo: JSON.parse(a.dispositivo || '{}'), metodo: a.metodo, resultado: a.resultado }; });
    var sessoes = linhas('Sessoes').filter(function (s) { return s.email === x.conta.email && (s.ativa === true || String(s.ativa) === 'TRUE') && Date.now() < Number(s.expira); }).length;
    return { usuario: publico(x.conta), acessos: acessos, sessoesAbertas: sessoes };
  },
  alterarDoisFatores: function (r) {
    var x = contaDoToken(r.token), sh = exigirSenhaHash(r.senhaHash);
    if (!iguais(hashSenha(x.conta.sal, sh), x.conta.hash)) throw erro('Senha errada.');
    atualizar('Contas', x.conta, { doisFatores: !!r.ativar });
    enviarAviso(x.conta, r.ativar ? '🛡️ Verificação em duas etapas ativada' : '⚠️ Verificação em duas etapas desativada',
      r.ativar ? '<p>A partir de agora, além da senha, vamos pedir um código enviado para este e-mail sempre que alguém entrar na sua conta.</p>' : '<p>A verificação em duas etapas foi <b>desligada</b>. Agora só a senha é pedida para entrar. Se não foi você, troque sua senha agora.</p>');
    return { usuario: publico(x.conta) };
  },
  alterarNome: function (r) { var x = contaDoToken(r.token); atualizar('Contas', x.conta, { nome: limparNome(r.nome) }); return { usuario: publico(x.conta) }; },
  sair: function (r) { try { var x = contaDoToken(r.token); encerrarSessao(x.sessao); } catch (e) {} return {}; },
  sairTodos: function (r) { var x = contaDoToken(r.token); var n = encerrarSessoes(x.conta.email, null); return { encerradas: n }; },
};
/* ---------------------------- conteúdo da comunidade e nuvem ----------------------------
   Jogos (e depois personagens, animações e itens) publicados por quem tem conta ficam
   visíveis para todo mundo. O conteúdo vai para a aba "Blobs" em pedaços de 45 mil
   caracteres (limite de uma célula); assim não precisa de nenhuma permissão nova. */
TABELAS.Conteudos = ['id', 'tipo', 'nome', 'descricao', 'genero', 'subgenero', 'autorId', 'autorNome', 'autorEmail', 'capa', 'criadoEm', 'atualizadoEm', 'jogadas', 'curtidas', 'tamanho', 'ativo'];
TABELAS.Curtidas = ['id', 'email', 'data'];
TABELAS.Nuvem = ['email', 'chave', 'atualizadoEm', 'tamanho'];
var TIPOS = ['jogo', 'personagem', 'animacao', 'item'], BLOCO = 45000, MAX_BLOCOS = 44, MAX_BLOCOS_SELO = 450, POR_LINHA = 44;
function sim(v) { return v === true || String(v) === 'TRUE'; }
function abaBlobs() { var ss = planilha(), sh = ss.getSheetByName('Blobs'); if (!sh) { sh = ss.insertSheet('Blobs'); sh.appendRow(['chave', 'partes']); sh.setFrozenRows(1); } return sh; }
function linhaBlob(sh, chave) {
  var n = sh.getLastRow(); if (n < 2) return -1;
  var v = sh.getRange(2, 1, n - 1, 1).getValues();
  for (var i = 0; i < v.length; i++) if (String(v[i][0]) === chave) return i + 2;
  return -1;
}
// dados grandes ficam em várias linhas: "chave" (com o total de pedaços) e "chave#2", "chave#3"... com até 44 pedaços cada
function gravarBlob(chave, texto, maxBlocos) {
  texto = String(texto == null ? '' : texto); maxBlocos = maxBlocos || MAX_BLOCOS;
  var partes = []; for (var i = 0; i < texto.length; i += BLOCO) partes.push('~' + texto.slice(i, i + BLOCO)); // o "~" impede a planilha de ler o texto como fórmula ou número
  if (partes.length > maxBlocos) throw erro(maxBlocos > MAX_BLOCOS ? 'Grande demais: o limite do servidor é de uns 20 MB.' : 'Grande demais: o limite é de uns 2 MB. Contas verificadas podem publicar até uns 20 MB.');
  apagarBlob(chave);
  var sh = abaBlobs();
  for (var k = 0, n = 0; k === 0 || n < partes.length; k++) {
    var pedaco = partes.slice(n, n + POR_LINHA); n += POR_LINHA;
    gravarLinhaBlob(sh, k === 0 ? chave : chave + '#' + (k + 1), [k === 0 ? partes.length : pedaco.length].concat(pedaco));
  }
}
function gravarLinhaBlob(sh, chave, resto) {
  var valores = [chave].concat(resto), l = linhaBlob(sh, ''); // reaproveita uma linha apagada
  if (l < 0) { sh.appendRow(valores); return; }
  var larg = Math.max(sh.getLastColumn(), valores.length), linha = [];
  // a aba nasce com 26 colunas: uma linha mais larga precisa de colunas novas antes de escrever
  var max = sh.getMaxColumns(); if (larg > max) sh.insertColumnsAfter(max, larg - max);
  for (var k = 0; k < larg; k++) linha.push(k < valores.length ? valores[k] : '');
  sh.getRange(l, 1, 1, larg).setValues([linha]);
}
function lerBlob(chave) {
  var sh = abaBlobs(), l = linhaBlob(sh, chave); if (l < 0) return null;
  var total = Number(sh.getRange(l, 2, 1, 1).getValues()[0][0]) || 0; if (!total) return '';
  var nesta = Math.min(total, POR_LINHA), out = sh.getRange(l, 3, 1, nesta).getValues()[0].map(function (p) { return String(p).slice(1); });
  for (var k = 2; out.length < total; k++) {
    var lk = linhaBlob(sh, chave + '#' + k); if (lk < 0) break;
    var n = Number(sh.getRange(lk, 2, 1, 1).getValues()[0][0]) || 0; if (!n) break;
    out = out.concat(sh.getRange(lk, 3, 1, n).getValues()[0].map(function (p) { return String(p).slice(1); }));
  }
  return out.join('');
}
function apagarBlob(chave) {
  var sh = abaBlobs(), l = linhaBlob(sh, chave); if (l < 0) return;
  var total = Number(sh.getRange(l, 2, 1, 1).getValues()[0][0]) || 0;
  sh.getRange(l, 1, 1, sh.getLastColumn()).clearContent();
  for (var k = 2; (k - 1) * POR_LINHA < total; k++) { var lk = linhaBlob(sh, chave + '#' + k); if (lk > 0) sh.getRange(lk, 1, 1, sh.getLastColumn()).clearContent(); }
}
function limparTexto(t, max) { return String(t == null ? '' : t).replace(/[<>]/g, '').trim().slice(0, max); }
function contaOpcional(token) { try { return token ? contaDoToken(token).conta : null; } catch (e) { return null; } }
function metaConteudo(c, curtidos, selos) {
  return { autorSelo: selos ? selos[String(c.autorEmail)] || '' : '', id: String(c.id), tipo: c.tipo, nome: c.nome, descricao: c.descricao, genero: c.genero, subgenero: c.subgenero, autor: c.autorNome, autorId: String(c.autorId),
    capa: String(c.capa || '').replace(/^~/, ''), criadoEm: Number(c.criadoEm), atualizadoEm: Number(c.atualizadoEm), jogadas: Number(c.jogadas || 0), curtidas: Number(c.curtidas || 0),
    tamanho: Number(c.tamanho || 0), curti: !!(curtidos && curtidos[c.id]) };
}
function curtidosPor(conta) { var m = {}; if (conta) linhas('Curtidas').forEach(function (x) { if (x.email === conta.email) m[x.id] = true; }); return m; }
function conteudoAtivo(id) { var c = achar('Conteudos', 'id', String(id || '')); if (!c || !sim(c.ativo)) throw erro('Esse conteúdo não existe mais.'); return c; }
// roda fn na fila (para pedidos que ficam fora da fila mas precisam escrever um pouco)
function comFila(ms, fn) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(ms)) throw erro('O servidor está ocupado agora. Tente de novo em alguns segundos.');
  try { return fn(); } finally { lock.releaseLock(); }
}
// +1 jogada; se a fila estiver cheia, deixa de contar essa (melhor que travar quem quer jogar)
function contarJogada(c) {
  try { comFila(3000, function () { var cel = aba('Conteudos').getRange(c._linha, TABELAS.Conteudos.indexOf('jogadas') + 1); c.jogadas = Number(cel.getValue() || 0) + 1; cel.setValue(c.jogadas); }); } catch (e) {}
}
function chaveNuvem(ch) { ch = String(ch || ''); if (!/^[\w.:-]{1,80}$/.test(ch)) throw erro('Nome de dado inválido.'); return ch; }

var ACOES_CONTEUDO = {
  // publica (ou atualiza, se "id" for seu) um jogo, personagem, animação ou item para todo mundo
  publicarConteudo: function (r) {
    var conta = contaDoToken(r.token).conta, tipo = String(r.tipo || 'jogo');
    if (TIPOS.indexOf(tipo) < 0) throw erro('Tipo de conteúdo inválido.');
    var nome = limparTexto(r.nome, 60); if (nome.length < 2) throw erro('Dê um nome com pelo menos 2 letras.');
    var dados = String(r.dados || ''); if (!dados) throw erro('Nada para publicar.');
    try { JSON.parse(dados); } catch (e) { throw erro('O conteúdo está corrompido.'); }
    // confere o tamanho ANTES de criar a entrada (senão ficava um "jogo fantasma" contando no limite)
    var maxB = limitesDe(conta).blocos; if (Math.ceil(dados.length / BLOCO) > maxB) throw erro(maxB > MAX_BLOCOS ? 'Grande demais: o limite do servidor é de uns 20 MB.' : 'Grande demais: o limite é de uns 2 MB. Contas verificadas podem publicar até uns 20 MB.');
    var capa = String(r.capa || ''); if (!/^data:image\/(jpeg|png|webp);base64,[\w+\/=]+$/.test(capa) || capa.length > 44000) capa = '';
    var agora = Date.now(), c = r.id ? achar('Conteudos', 'id', String(r.id)) : null;
    if (c && c.autorEmail !== conta.email) throw erro('Esse conteúdo é de outra pessoa.');
    var campos = { tipo: tipo, nome: nome, descricao: limparTexto(r.descricao, 600), genero: limparTexto(r.genero, 40), subgenero: limparTexto(r.subgenero, 60),
      autorId: String(conta.id), autorNome: conta.nome, autorEmail: conta.email, capa: capa ? '~' + capa : '', atualizadoEm: agora, tamanho: dados.length, ativo: true };
    if (c) atualizar('Conteudos', c, campos);
    else {
      var lim = limitesDe(conta).publicacoes;
      if (lim) { var meus = linhas('Conteudos').filter(function (x) { return x.autorEmail === conta.email && sim(x.ativo); }).length;
        if (meus >= lim) throw erro('Você já tem ' + lim + ' publicações. Apague alguma para publicar outra (contas verificadas não têm limite).'); }
      c = { id: aleatorio().slice(0, 12), criadoEm: agora, jogadas: 0, curtidas: 0 };
      for (var k in campos) c[k] = campos[k];
      inserir('Conteudos', c);
    }
    gravarBlob('c:' + c.id, dados, limitesDe(conta).blocos);
    return { conteudo: metaConteudo(c) };
  },
  listarConteudo: function (r) {
    var conta = contaOpcional(r.token), curt = curtidosPor(conta), tipo = r.tipo ? String(r.tipo) : '';
    var l = linhas('Conteudos').filter(function (c) { return sim(c.ativo) && (!tipo || c.tipo === tipo) && (!r.autorId || String(c.autorId) === String(r.autorId)); })
      .sort(function (a, b) { return Number(b.atualizadoEm) - Number(a.atualizadoEm); }).slice(0, 300);
    var selos = mapaSelos();
    return { conteudos: l.map(function (c) { return metaConteudo(c, curt, selos); }) };
  },
  // roda fora da fila: se pegar o jogo no meio de uma atualização (texto quebrado), lê de novo esperando a vez
  baixarConteudo: function (r) {
    var c = conteudoAtivo(r.id), dados = lerBlob('c:' + c.id);
    if (dados == null) throw erro('Esse conteúdo não existe mais.');
    try { JSON.parse(dados); } catch (e) { dados = comFila(10000, function () { return lerBlob('c:' + c.id); }); if (dados == null) throw erro('Esse conteúdo não existe mais.'); }
    if (r.contar) contarJogada(c);
    return { conteudo: metaConteudo(c, curtidosPor(contaOpcional(r.token)), mapaSelos()), dados: dados };
  },
  apagarConteudo: function (r) {
    var conta = contaDoToken(r.token).conta, c = conteudoAtivo(r.id);
    if (c.autorEmail !== conta.email) throw erro('Esse conteúdo é de outra pessoa.');
    atualizar('Conteudos', c, { ativo: false }); apagarBlob('c:' + c.id);
    return {};
  },
  curtir: function (r) {
    var conta = contaDoToken(r.token).conta, c = conteudoAtivo(r.id);
    var ja = linhas('Curtidas').filter(function (x) { return x.id === String(c.id) && x.email === conta.email; })[0];
    if (ja) apagarLinha('Curtidas', ja); else inserir('Curtidas', { id: String(c.id), email: conta.email, data: Date.now() });
    var n = Math.max(0, Number(c.curtidas || 0) + (ja ? -1 : 1)); atualizar('Conteudos', c, { curtidas: n });
    // um jogo que chega a 1.000 curtidas dá o selo de verificado ao autor (e ele fica, mesmo se as curtidas caírem depois)
    if (!ja && n >= CONFIG.SELO_CURTIDAS) { var autor = achar('Contas', 'email', c.autorEmail); if (autor && !seloDe(autor)) { atualizar('Contas', autor, { selo: 'verificado:curtidas:' + Date.now() }); try { enviarParabensSelo(autor, 'curtidas', c); } catch (e) { console.error(e); } } }
    return { curti: !ja, curtidas: n };
  },
  meusConteudos: function (r) {
    var conta = contaDoToken(r.token).conta;
    return { conteudos: linhas('Conteudos').filter(function (c) { return c.autorEmail === conta.email && sim(c.ativo); }).map(function (c) { return metaConteudo(c); }) };
  },
  perfil: function (r) {
    var c = achar('Contas', 'id', String(r.autorId || '')); if (!c || !sim(c.verificado)) throw erro('Perfil não encontrado.');
    var l = linhas('Conteudos').filter(function (x) { return String(x.autorId) === String(c.id) && sim(x.ativo); });
    return { perfil: { id: String(c.id), nome: c.nome, selo: seloDe(c), membroDesde: Number(c.criadoEm), publicacoes: l.length, jogadas: l.reduce(function (a, x) { return a + Number(x.jogadas || 0); }, 0), curtidas: l.reduce(function (a, x) { return a + Number(x.curtidas || 0); }, 0) },
      conteudos: l.map(function (x) { return metaConteudo(x); }) };
  },
  // nuvem: cada conta guarda seus dados (projetos do Studio, notas, progresso dos jogos)
  salvarNuvem: function (r) {
    var conta = contaDoToken(r.token).conta, ch = chaveNuvem(r.chave), valor = String(r.valor == null ? '' : r.valor), agora = Date.now();
    gravarBlob('n:' + conta.id + ':' + ch, valor, limitesDe(conta).blocos);
    var ex = linhas('Nuvem').filter(function (x) { return x.email === conta.email && x.chave === ch; })[0];
    if (ex) atualizar('Nuvem', ex, { atualizadoEm: agora, tamanho: valor.length }); else inserir('Nuvem', { email: conta.email, chave: ch, atualizadoEm: agora, tamanho: valor.length });
    return { atualizadoEm: agora };
  },
  lerNuvem: function (r) {
    var conta = contaDoToken(r.token).conta, ch = chaveNuvem(r.chave);
    var ex = linhas('Nuvem').filter(function (x) { return x.email === conta.email && x.chave === ch; })[0];
    return { valor: ex ? lerBlob('n:' + conta.id + ':' + ch) : null, atualizadoEm: ex ? Number(ex.atualizadoEm) : 0 };
  },
  listarNuvem: function (r) {
    var conta = contaDoToken(r.token).conta;
    return { dados: linhas('Nuvem').filter(function (x) { return x.email === conta.email; }).map(function (x) { return { chave: x.chave, atualizadoEm: Number(x.atualizadoEm), tamanho: Number(x.tamanho) }; }) };
  },
  apagarNuvem: function (r) {
    var conta = contaDoToken(r.token).conta, ch = chaveNuvem(r.chave);
    var ex = linhas('Nuvem').filter(function (x) { return x.email === conta.email && x.chave === ch; })[0];
    if (ex) { apagarLinha('Nuvem', ex); apagarBlob('n:' + conta.id + ':' + ch); }
    return {};
  },
};
for (var acaoNova in ACOES_CONTEUDO) ACOES[acaoNova] = ACOES_CONTEUDO[acaoNova];

/* ---------------------------- amizades ----------------------------
   Pedidos entre contas verificadas: pendente → aceita (ou some, se recusar).
   Os ids vão com um "c" na frente: assim a planilha nunca transforma um id em número.
   Presença: o site avisa de tempos em tempos que a pessoa está on-line (e em qual jogo). */
TABELAS.Amizades = ['de', 'para', 'estado', 'criadoEm', 'atualizadoEm'];
TABELAS.Presenca = ['id', 'quando', 'jogo'];
var MAX_AMIGOS = 200, MAX_PEDIDOS = 50, ONLINE_MS = 3 * 60000;
function cid(id) { return 'c' + String(id); }
function codigoAmigo(id) { return String(id).slice(0, 8).toUpperCase(); }
function mapaPresenca() { var m = {}; linhas('Presenca').forEach(function (p) { var k = String(p.id); if (!m[k] || Number(p.quando) > Number(m[k].quando)) m[k] = p; }); return m; }
function cartaoConta(c, pres) {
  var p = pres[cid(c.id)], on = !!(p && Date.now() - Number(p.quando) < ONLINE_MS);
  return { id: String(c.id), nome: c.nome, foto: String(c.foto || ''), selo: seloDe(c), codigo: codigoAmigo(c.id), desde: Number(c.criadoEm), online: on, vistoEm: p ? Number(p.quando) : 0, jogo: on ? String(p.jogo || '') : '' };
}
function amizadeEntre(a, b) {
  var l = linhas('Amizades'), A = cid(a), B = cid(b);
  for (var i = 0; i < l.length; i++) if ((l[i].de === A && l[i].para === B) || (l[i].de === B && l[i].para === A)) return l[i];
  return null;
}
function relacoesDe(eu) {
  var m = {}, E = cid(eu);
  linhas('Amizades').forEach(function (x) {
    if (x.de === E) m[String(x.para).slice(1)] = x.estado === 'aceita' ? 'amigo' : 'enviado';
    else if (x.para === E) m[String(x.de).slice(1)] = x.estado === 'aceita' ? 'amigo' : 'recebido';
  });
  return m;
}
var ACOES_AMIGOS = {
  // procura contas pelo nome (pedaço) ou pelo código de amigo (exato)
  buscarAmigos: function (r) {
    var conta = contaDoToken(r.token).conta, q = String(r.q || '').trim().replace(/^#/, '');
    if (q.length < 2) throw erro('Digite pelo menos 2 letras do nome, ou o código de amigo.');
    var qn = q.toLowerCase(), qc = q.toUpperCase(), pres = mapaPresenca(), rel = relacoesDe(conta.id);
    var l = linhas('Contas').filter(function (c) { return sim(c.verificado) && String(c.id) !== String(conta.id) && (codigoAmigo(c.id) === qc || String(c.nome).toLowerCase().indexOf(qn) >= 0); })
      .sort(function (a, b) { return (codigoAmigo(b.id) === qc) - (codigoAmigo(a.id) === qc); }).slice(0, 20);
    return { contas: l.map(function (c) { var k = cartaoConta(c, pres); k.relacao = rel[k.id] || ''; return k; }) };
  },
  pedirAmizade: function (r) {
    var conta = contaDoToken(r.token).conta, eu = String(conta.id), outro = achar('Contas', 'id', String(r.id || ''));
    if (!outro || !sim(outro.verificado)) throw erro('Conta não encontrada.');
    if (String(outro.id) === eu) throw erro('Esse é você 🙂');
    var ex = amizadeEntre(eu, outro.id);
    if (ex) {
      if (ex.estado === 'aceita') throw erro('Vocês já são amigos.');
      if (ex.de === cid(eu)) throw erro('Pedido já enviado. Agora é só esperar.');
      atualizar('Amizades', ex, { estado: 'aceita', atualizadoEm: Date.now() }); // os dois pediram: já vira amizade
      return { estado: 'aceita' };
    }
    var todas = linhas('Amizades'), E = cid(eu);
    if (todas.filter(function (x) { return x.de === E && x.estado === 'pendente'; }).length >= MAX_PEDIDOS) throw erro('Você tem pedidos demais esperando resposta. Cancele alguns antes.');
    if (todas.filter(function (x) { return (x.de === E || x.para === E) && x.estado === 'aceita'; }).length >= MAX_AMIGOS) throw erro('Você chegou ao limite de ' + MAX_AMIGOS + ' amigos.');
    inserir('Amizades', { de: E, para: cid(outro.id), estado: 'pendente', criadoEm: Date.now(), atualizadoEm: Date.now() });
    return { estado: 'pendente' };
  },
  responderAmizade: function (r) {
    var eu = String(contaDoToken(r.token).conta.id), ex = amizadeEntre(eu, String(r.id || ''));
    if (!ex || ex.estado !== 'pendente' || ex.para !== cid(eu)) throw erro('Esse pedido não existe mais.');
    if (r.aceitar) atualizar('Amizades', ex, { estado: 'aceita', atualizadoEm: Date.now() }); else apagarLinha('Amizades', ex);
    return { estado: r.aceitar ? 'aceita' : '' };
  },
  // desfaz a amizade ou cancela um pedido enviado
  removerAmizade: function (r) {
    var eu = String(contaDoToken(r.token).conta.id), ex = amizadeEntre(eu, String(r.id || ''));
    if (ex) apagarLinha('Amizades', ex);
    return {};
  },
  // todos os perfis (contas verificadas), quem está on-line primeiro; de 30 em 30
  listarPerfis: function (r) {
    var conta = contaDoToken(r.token).conta, pres = mapaPresenca(), rel = relacoesDe(conta.id), por = 30, ini = Math.max(0, Math.floor(Number(r.inicio) || 0));
    var l = linhas('Contas').filter(function (c) { return sim(c.verificado) && String(c.id) !== String(conta.id); })
      .map(function (c) { var k = cartaoConta(c, pres); k.relacao = rel[k.id] || ''; return k; })
      .sort(function (a, b) { return (b.online - a.online) || (b.vistoEm - a.vistoEm) || (b.desde - a.desde); });
    return { contas: l.slice(ini, ini + por), total: l.length, proximo: ini + por < l.length ? ini + por : 0 };
  },
  // foto de perfil: um emoji sobre uma cor (ex.: "🦊|#8b5cf6")
  alterarFoto: function (r) {
    var x = contaDoToken(r.token), f = String(r.foto || ''), m = f.split('|');
    var ehImagem = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(f);
    if (ehImagem && f.length > 24000) throw erro('Foto grande demais. Tente outra imagem.');
    if (f && !ehImagem && (m.length !== 2 || !m[0] || m[0].length > 12 || /[<>"'&\s]/.test(m[0]) || !/^#[0-9a-fA-F]{6}$/.test(m[1]))) throw erro('Foto inválida.');
    atualizar('Contas', x.conta, { foto: f });
    return { usuario: publico(x.conta) };
  },
  listarAmizades: function (r) {
    var conta = contaDoToken(r.token).conta, E = cid(conta.id), pres = mapaPresenca(), contas = {};
    linhas('Contas').forEach(function (c) { contas[cid(c.id)] = c; });
    var amigos = [], recebidos = [], enviados = [];
    linhas('Amizades').forEach(function (x) {
      if (x.de !== E && x.para !== E) return;
      var c = contas[x.de === E ? x.para : x.de]; if (!c) return;
      var k = cartaoConta(c, pres); k.em = Number(x.atualizadoEm || x.criadoEm);
      if (x.estado === 'aceita') amigos.push(k); else if (x.para === E) recebidos.push(k); else enviados.push(k);
    });
    amigos.sort(function (a, b) { return (b.online - a.online) || (b.vistoEm - a.vistoEm); });
    return { meuCodigo: codigoAmigo(conta.id), amigos: amigos, recebidos: recebidos, enviados: enviados };
  },
  // "estou on-line" (e em qual jogo); devolve quantos pedidos de amizade estão esperando
  // fica fora da fila: cada pessoa só mexe na própria linha da aba Presenca (e nada apaga linhas dela)
  presenca: function (r) {
    var conta = contaDoToken(r.token).conta, id = cid(conta.id), p = mapaPresenca()[id], jogo = limparTexto(r.jogo, 60);
    if (p) atualizar('Presenca', p, { quando: Date.now(), jogo: jogo }); else inserir('Presenca', { id: id, quando: Date.now(), jogo: jogo });
    return { pedidos: linhas('Amizades').filter(function (x) { return x.para === id && x.estado === 'pendente'; }).length };
  },
};
for (var acaoAmigo in ACOES_AMIGOS) ACOES[acaoAmigo] = ACOES_AMIGOS[acaoAmigo];

// pedidos que só leem (ou só mexem na própria presença): não entram na fila e não esperam quem está salvando.
// Quem muda a planilha (publicar, salvar na nuvem, curtir, amizades, contas) continua na fila, um de cada vez.
var SEM_FILA = { mcpPegar: 1, mcpResponder: 1, listarConteudo: 1, baixarConteudo: 1, meusConteudos: 1, perfil: 1, listarNuvem: 1, listarPerfis: 1, listarAmizades: 1, buscarAmigos: 1, eu: 1, presenca: 1, verPerfil: 1, midiaPerfil: 1 };

/* ---------------------------- só para o criador ---------------------------- */
// o criador pode tirar uma foto imprópria (a conta volta a mostrar a inicial do nome)
ACOES.apagarFoto = function (r) {
  var eu = contaDoToken(r.token).conta;
  if (!ehCriador(eu)) throw erro('Só o criador da Arcádia pode tirar a foto de outra conta.');
  var alvo = achar('Contas', 'id', String(r.id || '')); if (!alvo) throw erro('Conta não encontrada.');
  atualizar('Contas', alvo, { foto: '' });
  return {};
};
ACOES.darSelo = function (r) {
  var eu = contaDoToken(r.token).conta;
  if (!ehCriador(eu)) throw erro('Só o criador da Arcádia pode dar o selo de verificado.');
  var alvo = achar('Contas', 'id', String(r.id || ''));
  if (!alvo || !sim(alvo.verificado)) throw erro('Conta não encontrada.');
  if (ehCriador(alvo)) throw erro('Essa já é uma conta de criador.');
  var jaTinha = !!seloDe(alvo);
  atualizar('Contas', alvo, { selo: r.dar ? 'verificado:criador:' + Date.now() : '' });
  if (r.dar && !jaTinha) { try { enviarParabensSelo(alvo, 'criador'); } catch (e) { console.error(e); } }
  return { conta: cartaoConta(alvo, mapaPresenca()) };
};

function encerrarSessoes(email, exceto) {
  var n = 0; linhas('Sessoes').forEach(function (s) { if (s.email === email && s.hashToken !== exceto && (s.ativa === true || String(s.ativa) === 'TRUE')) { encerrarSessao(s); n++; } });
  return n;
}

/* ---------------------------- segurança do conteúdo ----------------------------
   Para jogos com nudez, gore e outras coisas proibidas não aparecerem para ninguém:
   1. Ao publicar: nome, descrição e links passam por regras de texto (sites adultos ou de gore,
      palavras explícitas). Se bater, a publicação é recusada na hora.
   2. Verificador automático (GitHub Actions, de graça, veja verificador/LEIAME.md): olha as imagens
      de cada jogo novo (capa, imagens dentro do jogo e de links de fora) com dois detectores de IA,
      um de nudez e um de gore. Enquanto verifica, o jogo fica escondido (contas com selo: visível).
      Se achar algo, o jogo fica bloqueado e o autor recebe um e-mail.
   3. Denúncias: qualquer conta pode denunciar. Com 3 denúncias de contas diferentes (ou 1 de abuso
      infantil) o jogo sai do ar sozinho e o criador recebe um aviso, só com nomes, sem imagens.
   4. O criador tem um painel (🛡️ Moderação no site) para liberar, esconder ou apagar.
   Contas sem selo publicam até 5 jogos. */
TABELAS.Moderacao = ['id', 'estado', 'motivo', 'denuncias', 'versao', 'verificadoEm', 'externas', 'liberado', 'atualizadoEm'];
TABELAS.Denuncias = ['id', 'email', 'motivo', 'texto', 'data'];
var ESCONDIDOS = { bloqueado: 1, oculto: 1, removido: 1 }, DENUNCIAS_PARA_OCULTAR = 3, DENUNCIAS_POR_DIA = 10;
var MOTIVOS_DENUNCIA = { sexual: 'nudez ou conteúdo sexual', violencia: 'gore ou violência pesada', odio: 'ódio ou preconceito', menor: 'abuso ou exploração de menores', golpe: 'golpe ou vírus', outro: 'outro motivo' };

// texto em minúsculas, sem acentos e sem "l33t" (p0rn → porn), para as regras pegarem variações
function normalizarTexto(t, semTrocar) {
  t = String(t || '').toLowerCase();
  try { t = t.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) {}
  return semTrocar ? t : t.replace(/[0134578@$]/g, function (ch) { return { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '8': 'b', '@': 'a', '$': 's' }[ch]; });
}
// sites de pornografia e de gore (links para eles nunca entram)
var SITES_PROIBIDOS = /(^|[^a-z0-9])(pornhub|xvideos|xnxx|xhamster|redtube|youporn|tube8|spankbang|onlyfans|fansly|chaturbate|stripchat|bongacams|cam4|livejasmin|motherless|eporner|hqporner|porntrex|rule34|e621|nhentai|hentaihaven|hanime|gelbooru|danbooru|sankakucomplex|fakku|bestgore|kaotic|theync|goregrish|documentingreality|crazyshit|seegore|watchpeopledie|liveleak)\.[a-z]{2,}/;
// palavras explícitas no nome ou na descrição ("pelada" fica de fora: é futebol)
var TEXTO_PROIBIDO = /\b(porn\w*|hentai|xxx+|nsfw|rule ?34|r34|sexo|sexy|sex|nudes?|nudez|nua|nuas|putaria|buceta|xoxota|pussy|boobs|peitos? de fora|gore|snuff|estupr\w*|rape|onlyfans)\b/;
// abuso infantil: em qualquer lugar (nome, descrição ou dentro do jogo)
var TEXTO_ABUSO = /\b(loli|lolis|lolicon|shota|shotacon|pedofil\w*|pedophil\w*|child ?porn\w*|pornografia infantil|cp ?pack)\b/;

function conferirTextos(conta, nome, descricao, dados) {
  var cru = String(nome || '') + ' \n ' + String(descricao || ''), curto = normalizarTexto(cru) + ' \n ' + normalizarTexto(cru, true), longo = String(dados || '').replace(/data:[\w\/+.-]+;base64,[A-Za-z0-9+\/=]+/g, ' ').toLowerCase(); // imagens embutidas não contam (base64 formava palavras por acaso)
  if (TEXTO_ABUSO.test(curto) || TEXTO_ABUSO.test(longo)) {
    try { avisarCriador('🚨 Publicação bloqueada: termo de abuso infantil', '<p>A conta <b>' + conta.nome + '</b> (' + conta.email + ') tentou publicar <b>' + limparTexto(nome, 60) + '</b> com um termo ligado a abuso infantil. A publicação foi recusada e nada foi guardado.</p><p>Se suspeitar de crime, denuncie em <a style="color:#c4b5fd" href="https://new.safernet.org.br/denuncie">new.safernet.org.br/denuncie</a>.</p>'); } catch (e) { console.error(e); }
    throw erro('Publicação recusada: o conteúdo quebra as regras da ' + CONFIG.NOME + '.');
  }
  if (SITES_PROIBIDOS.test(curto) || SITES_PROIBIDOS.test(longo)) throw erro('Publicação recusada: o jogo tem link para um site adulto ou de gore. Tire o link e publique de novo.');
  var m = curto.match(TEXTO_PROIBIDO);
  if (m) throw erro('Publicação recusada: o nome ou a descrição tem uma palavra proibida ("' + m[1] + '"). Jogos com nudez, sexo ou gore não podem ser publicados.');
}

function mapaModeracao() { var m = {}; linhas('Moderacao').forEach(function (x) { m[String(x.id)] = x; }); return m; }
function moderacaoDe(id) { return achar('Moderacao', 'id', String(id)); }
function gravarModeracao(id, mudancas) {
  var x = moderacaoDe(id); mudancas.atualizadoEm = Date.now();
  if (x) atualizar('Moderacao', x, mudancas);
  else { x = { id: String(id), estado: 'publico', motivo: '', denuncias: 0, versao: '', verificadoEm: '', externas: '', liberado: '' }; for (var k in mudancas) x[k] = mudancas[k]; inserir('Moderacao', x); }
  return x;
}
function estadoDe(mod, id) { var x = mod[String(id)]; return x && x.estado ? String(x.estado) : 'publico'; }
// quem pode ver: o público vê só os liberados; em verificação, só aparece para todo mundo se o autor tem selo
function visivel(c, mod, selos) {
  var e = estadoDe(mod, c.id);
  if (ESCONDIDOS[e]) return false;
  if (e === 'verificando') return !!(selos && selos[String(c.autorEmail)]);
  return true;
}
function verificadorLigado() { return !!PropertiesService.getScriptProperties().getProperty('VERIFICADOR_CHAVE'); }
function avisarCriador(assunto, corpo) { CONFIG.CRIADORES.forEach(function (e) { enviar(e, assunto + ' · ' + CONFIG.NOME, moldura(assunto, corpo)); }); }
function textoEstado(e, motivo) {
  return { verificando: 'Em verificação automática', bloqueado: 'Bloqueado pela verificação' + (motivo ? ' (' + motivo + ')' : ''), oculto: 'Fora do ar por denúncias', removido: 'Removido' }[e] || '';
}
// algo novo espera a verificação: chama o verificador do GitHub na hora (sem esperar o agendamento,
// que o GitHub atrasa horas) e, se ele estiver parado há muito tempo, avisa o criador
function pedirVerificacao() {
  try { chamarVerificador(); } catch (e) { console.error(e); }
  conferirVerificadorParado();
}
// precisa da propriedade GITHUB_TOKEN: token "fine-grained" só deste repositório, com Actions: Read and write.
// sem o token, nada muda: o verificador roda só no agendamento.
function chamarVerificador() {
  var p = PropertiesService.getScriptProperties(), token = p.getProperty('GITHUB_TOKEN');
  if (!token || !verificadorLigado()) return;
  var ultimo = Number(p.getProperty('VERIFICADOR_CHAMADO') || 0);
  if (Date.now() - ultimo < 30000) return; // uma chamada a cada 30 s basta: a rodada pega tudo o que estiver esperando
  p.setProperty('VERIFICADOR_CHAMADO', String(Date.now()));
  var resp = UrlFetchApp.fetch('https://api.github.com/repos/' + CONFIG.REPO_GITHUB + '/actions/workflows/verificador.yml/dispatches', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' },
    payload: JSON.stringify({ ref: 'main' })
  });
  var cod = resp.getResponseCode();
  p.setProperty('VERIFICADOR_CHAMADA', cod === 204 ? 'ok' : 'erro ' + cod);
}
// rode no editor (Executar) depois de pôr o GITHUB_TOKEN: dá a permissão de "conectar a serviço externo" e testa a chamada
function testarChamadaVerificador() {
  var p = PropertiesService.getScriptProperties();
  if (!p.getProperty('GITHUB_TOKEN')) { UrlFetchApp.fetch('https://api.github.com/zen'); return console.log('Permissão dada. Agora ponha o GITHUB_TOKEN nas propriedades do script e rode de novo.'); }
  p.deleteProperty('VERIFICADOR_CHAMADO');
  chamarVerificador();
  console.log(p.getProperty('VERIFICADOR_CHAMADA') === 'ok' ? 'Funcionou: o verificador foi chamado. Veja em Actions no GitHub.' : 'Falhou (' + p.getProperty('VERIFICADOR_CHAMADA') + '). Confira o token: só o repositório arcadia-ia, com Actions: Read and write.');
}
// se o verificador parou (ex.: o GitHub pausou o agendamento), avisa o criador no máximo 1 vez a cada 12 h
function conferirVerificadorParado() {
  var p = PropertiesService.getScriptProperties(), visto = Number(p.getProperty('VERIFICADOR_VISTO') || 0), avisou = Number(p.getProperty('VERIFICADOR_AVISOU') || 0);
  // com a chamada na hora funcionando, o agendamento do GitHub fica horas sem rodar e está tudo bem:
  // só avisa se a última chamada falhou ou se o verificador não rodou 20 min depois dela
  var chamado = Number(p.getProperty('VERIFICADOR_CHAMADO') || 0), chamadaOk = p.getProperty('VERIFICADOR_CHAMADA') === 'ok';
  if (chamadaOk && chamado && (visto >= chamado || Date.now() - chamado < 20 * 60000)) return;
  if (Date.now() - visto < 2 * 3600000 || Date.now() - avisou < 12 * 3600000) return;
  p.setProperty('VERIFICADOR_AVISOU', String(Date.now()));
  avisarCriador('⚠️ O verificador automático parou', '<p>' + (visto ? 'O verificador de imagens não roda desde ' + Utilities.formatDate(new Date(visto), 'America/Sao_Paulo', "dd/MM 'às' HH:mm") + '.' : 'O verificador de imagens ainda não rodou nenhuma vez.') +
    ' Jogos novos de contas sem selo ficam escondidos até ele voltar.</p><p>No GitHub, abra <b>Actions → Verificador de jogos</b> e clique em <b>Enable workflow</b> ou <b>Run workflow</b>.</p>');
}

(function () {
  var publicar = ACOES.publicarConteudo, listar = ACOES.listarConteudo, baixar = ACOES.baixarConteudo, meus = ACOES.meusConteudos, perfil = ACOES.perfil;

  ACOES.publicarConteudo = function (r) {
    var conta = contaDoToken(r.token).conta, tipo = String(r.tipo || 'jogo');
    conferirTextos(conta, r.nome, r.descricao, r.dados);
    var antigo = r.id ? achar('Conteudos', 'id', String(r.id)) : null, novo = !(antigo && antigo.autorEmail === conta.email && sim(antigo.ativo));
    // contas sem selo: até 5 jogos no ar (os que já existem continuam; só não dá para publicar outro)
    // (planos Developer Pro e Developer Pro Max aumentam esse limite: veja limiteJogos, na parte do Arcatix)
    var limJ = limiteJogos(conta);
    if (novo && tipo === 'jogo' && limJ) {
      var jogos = linhas('Conteudos').filter(function (x) { return x.autorEmail === conta.email && x.tipo === 'jogo' && sim(x.ativo); }).length;
      if (jogos >= limJ) throw erro('Sua conta publica até ' + limJ + ' jogos. Apague um em "Minha conta" para publicar outro' + (limJ < 50 ? ' (os planos Developer Pro e Developer Pro Max deixam publicar mais).' : '.'));
    }
    var res = publicar(r), id = res.conteudo.id, x = moderacaoDe(id), versao = String(res.conteudo.atualizadoEm);
    var estado = x && (x.estado === 'oculto') ? 'oculto' : (ehCriador(conta) || !verificadorLigado() ? 'publico' : 'verificando');
    gravarModeracao(id, { estado: estado, motivo: estado === 'oculto' ? x.motivo : '', versao: versao, verificadoEm: ehCriador(conta) ? Date.now() : '' });
    if (estado === 'verificando') pedirVerificacao();
    res.moderacao = { estado: estado, texto: textoEstado(estado), visivel: estado === 'publico' || (estado === 'verificando' && !!seloDe(conta)) };
    return res;
  };

  ACOES.listarConteudo = function (r) {
    var res = listar(r), mod = mapaModeracao(), selos = mapaSelos(), porId = {};
    linhas('Conteudos').forEach(function (c) { porId[String(c.id)] = c; });
    res.conteudos = res.conteudos.filter(function (m) { var c = porId[m.id]; return c && visivel(c, mod, selos); });
    return res;
  };

  ACOES.perfil = function (r) {
    var res = perfil(r), mod = mapaModeracao(), selos = mapaSelos(), porId = {};
    linhas('Conteudos').forEach(function (c) { porId[String(c.id)] = c; });
    res.conteudos = res.conteudos.filter(function (m) { var c = porId[m.id]; return c && visivel(c, mod, selos); });
    res.perfil.publicacoes = res.conteudos.length;
    res.perfil.jogadas = res.conteudos.reduce(function (a, x) { return a + x.jogadas; }, 0);
    res.perfil.curtidas = res.conteudos.reduce(function (a, x) { return a + x.curtidas; }, 0);
    return res;
  };

  // jogo escondido: só o autor e o criador conseguem abrir
  ACOES.baixarConteudo = function (r) {
    var c = achar('Conteudos', 'id', String(r.id || ''));
    if (c && sim(c.ativo)) {
      var mod = mapaModeracao(), sel = mapaSelos();
      if (!visivel(c, mod, sel)) {
        var eu = contaOpcional(r.token);
        if (!eu || (eu.email !== c.autorEmail && !ehCriador(eu))) {
          throw erro(estadoDe(mod, c.id) === 'verificando' ? 'Esse jogo ainda está em verificação automática. Tente de novo daqui a pouco.' : 'Esse conteúdo está fora do ar.');
        }
      }
    }
    return baixar(r);
  };

  ACOES.meusConteudos = function (r) {
    var res = meus(r), mod = mapaModeracao();
    res.conteudos.forEach(function (m) { var x = mod[m.id], e = x ? String(x.estado) : 'publico'; m.estado = e; m.estadoTexto = textoEstado(e, x && x.motivo); });
    return res;
  };
})();

// denunciar um jogo (ou personagem, animação, item) da comunidade
ACOES.denunciar = function (r) {
  var conta = contaDoToken(r.token).conta, c = conteudoAtivo(r.id), motivo = String(r.motivo || '');
  if (!MOTIVOS_DENUNCIA[motivo]) throw erro('Escolha o motivo da denúncia.');
  if (c.autorEmail === conta.email) throw erro('Esse jogo é seu: para tirar do ar, use "Minha conta".');
  var todas = linhas('Denuncias'), hoje = Date.now() - 86400000;
  if (todas.some(function (d) { return d.id === String(c.id) && d.email === conta.email; })) return { jaDenunciou: true };
  if (todas.filter(function (d) { return d.email === conta.email && Number(d.data) > hoje; }).length >= DENUNCIAS_POR_DIA) throw erro('Você já fez muitas denúncias hoje. Tente amanhã.');
  inserir('Denuncias', { id: String(c.id), email: conta.email, motivo: motivo, texto: limparTexto(r.texto, 300), data: Date.now() });
  var x = moderacaoDe(c.id), n = Number(x && x.denuncias || 0) + 1, estado = x ? String(x.estado || 'publico') : 'publico', ocultou = false;
  var mud = { denuncias: n };
  // o criador decide sobre os próprios jogos; os outros saem do ar com 3 denúncias (ou 1 de abuso infantil)
  if (!ESCONDIDOS[estado] && !ehCriador({ email: c.autorEmail }) && (motivo === 'menor' || n >= DENUNCIAS_PARA_OCULTAR)) { mud.estado = 'oculto'; mud.motivo = 'denúncias: ' + MOTIVOS_DENUNCIA[motivo]; ocultou = true; }
  gravarModeracao(c.id, mud);
  if (ocultou) {
    try {
      avisarCriador('🚩 Jogo tirado do ar por denúncias', '<p>O conteúdo <b>' + c.nome + '</b> de <b>' + c.autorNome + '</b> saiu do ar sozinho depois de ' + n + ' denúncia' + (n > 1 ? 's' : '') + ' (última: ' + MOTIVOS_DENUNCIA[motivo] + ').</p>' +
        '<p>Nada foi apagado. No site, abra <b>🛡️ Moderação</b> para liberar de volta ou apagar de vez. O painel mostra só nomes, sem imagens.</p>' +
        (motivo === 'menor' ? '<p><b>Denúncia de abuso infantil:</b> não abra o jogo. Se houver suspeita, denuncie em <a style="color:#c4b5fd" href="https://new.safernet.org.br/denuncie">new.safernet.org.br/denuncie</a> e apague pelo painel.</p>' : ''));
    } catch (e) { console.error(e); }
  }
  return { oculto: ocultou };
};

/* painel do criador: só nomes e contagens (nunca capa ou imagem do jogo) */
ACOES.filaModeracao = function (r) {
  var eu = contaDoToken(r.token).conta; if (!ehCriador(eu)) throw erro('Só o criador da Arcádia pode ver a moderação.');
  var conteudos = {}; linhas('Conteudos').forEach(function (c) { conteudos[String(c.id)] = c; });
  var porMotivo = {}; linhas('Denuncias').forEach(function (d) { var m = porMotivo[d.id] = porMotivo[d.id] || {}; m[d.motivo] = (m[d.motivo] || 0) + 1; });
  var fila = linhas('Moderacao').filter(function (x) { var c = conteudos[String(x.id)]; return c && sim(c.ativo) && (x.estado !== 'publico' || Number(x.denuncias) > 0); })
    .map(function (x) { var c = conteudos[String(x.id)]; return { id: String(x.id), nome: c.nome, tipo: c.tipo, autor: c.autorNome, estado: String(x.estado), estadoTexto: textoEstado(String(x.estado), x.motivo) || 'No ar', motivo: String(x.motivo || ''), denuncias: Number(x.denuncias || 0), motivos: porMotivo[String(x.id)] || {}, atualizadoEm: Number(x.atualizadoEm) }; })
    .sort(function (a, b) { var ordem = { oculto: 0, bloqueado: 1, verificando: 2, publico: 3 }; return (ordem[a.estado] || 0) - (ordem[b.estado] || 0) || b.atualizadoEm - a.atualizadoEm; });
  var p = PropertiesService.getScriptProperties();
  return { fila: fila.slice(0, 200), verificador: { ligado: verificadorLigado(), vistoEm: Number(p.getProperty('VERIFICADOR_VISTO') || 0), naHora: !!p.getProperty('GITHUB_TOKEN'), chamada: String(p.getProperty('VERIFICADOR_CHAMADA') || '') } };
};
ACOES.moderar = function (r) {
  var eu = contaDoToken(r.token).conta; if (!ehCriador(eu)) throw erro('Só o criador da Arcádia pode moderar.');
  var c = conteudoAtivo(r.id), acao = String(r.opcao || '');
  if (acao === 'restaurar') gravarModeracao(c.id, { estado: 'publico', motivo: 'liberado pelo criador', denuncias: 0, liberado: String(c.atualizadoEm) });
  else if (acao === 'ocultar') gravarModeracao(c.id, { estado: 'oculto', motivo: 'escondido pelo criador' });
  else if (acao === 'remover') { atualizar('Conteudos', c, { ativo: false }); apagarBlob('c:' + c.id); gravarModeracao(c.id, { estado: 'removido', motivo: 'apagado pelo criador' }); }
  else throw erro('Ação de moderação inválida.');
  return {};
};

/* verificador automático (GitHub Actions): entra com a chave secreta VERIFICADOR_CHAVE */
// Rode uma vez pelo editor: cria a chave e mostra no registro para colar no GitHub (segredo ARCADIA_VERIFICADOR_CHAVE)
function criarChaveVerificador() {
  var p = PropertiesService.getScriptProperties(), k = p.getProperty('VERIFICADOR_CHAVE');
  if (!k) { k = aleatorio(); p.setProperty('VERIFICADOR_CHAVE', k); }
  Logger.log('Chave do verificador (cole no GitHub como ARCADIA_VERIFICADOR_CHAVE): ' + k);
}
function exigirVerificador(r) {
  var chave = PropertiesService.getScriptProperties().getProperty('VERIFICADOR_CHAVE');
  if (!chave || !iguais(String(r.chave || ''), chave)) throw erro('Não autorizado.');
  PropertiesService.getScriptProperties().setProperty('VERIFICADOR_VISTO', String(Date.now()));
}
ACOES.verificadorPendentes = function (r) {
  exigirVerificador(r);
  var mod = mapaModeracao(), agora = Date.now(), primeiro = [], depois = [];
  linhas('Conteudos').forEach(function (c) {
    if (!sim(c.ativo) || ehCriador({ email: c.autorEmail })) return;
    var x = mod[String(c.id)], e = estadoDe(mod, c.id), versao = String(c.atualizadoEm), item = { id: String(c.id), versao: versao, tipo: c.tipo };
    if (e === 'verificando') primeiro.push(item);
    else if (e === 'publico' && (!x || !x.verificadoEm)) depois.push(item); // jogos de antes do verificador
    else if (e === 'publico' && sim(x.externas) && agora - Number(x.verificadoEm) > 86400000 && String(x.liberado) !== versao) depois.push(item); // imagem de fora pode ter sido trocada
  });
  return { pendentes: primeiro.concat(depois).slice(0, Math.min(Number(r.max) || 20, 50)) };
};
ACOES.verificadorBaixar = function (r) {
  exigirVerificador(r);
  var c = conteudoAtivo(r.id);
  return { id: String(c.id), versao: String(c.atualizadoEm), tipo: c.tipo, nome: c.nome, descricao: c.descricao, capa: String(c.capa || '').replace(/^~/, ''), dados: lerBlob('c:' + c.id) || '' };
};
ACOES.verificadorResultado = function (r) {
  exigirVerificador(r);
  var c = achar('Conteudos', 'id', String(r.id || '')); if (!c || !sim(c.ativo)) return { ignorado: true };
  if (String(c.atualizadoEm) !== String(r.versao)) return { ignorado: true }; // o autor publicou de novo no meio: verifica a versão nova depois
  var x = moderacaoDe(c.id), e = x ? String(x.estado) : 'publico', mud = { verificadoEm: Date.now(), externas: !!r.externas };
  if (r.ok || (x && String(x.liberado) === String(c.atualizadoEm))) { if (e === 'verificando') mud.estado = 'publico'; gravarModeracao(c.id, mud); return { estado: mud.estado || e }; }
  if (e === 'oculto' || e === 'removido') { gravarModeracao(c.id, mud); return { estado: e }; }
  var motivo = { nudez: 'nudez', gore: 'gore', texto: 'texto proibido', som: 'som proibido' }[String(r.motivo)] || 'imagem imprópria';
  var onde = { texto: 'no texto (na tela, nos scripts ou na voz)', som: 'num som' }[String(r.motivo)] || 'numa imagem (ou na tela do jogo rodando)';
  mud.estado = 'bloqueado'; mud.motivo = motivo; gravarModeracao(c.id, mud);
  var autor = achar('Contas', 'email', c.autorEmail);
  if (autor) { try { enviarAviso(autor, '🛡️ Seu jogo foi bloqueado', '<p>A verificação automática achou <b>' + motivo + '</b> ' + onde + ' de <b>' + escHtml(c.nome) + '</b>, e ele saiu do ar.</p><p>Tire o que foi barrado e publique de novo pelo Studio: a verificação roda outra vez. Se acha que foi engano, responda este e-mail.</p>'); } catch (err) { console.error(err); } }
  return { estado: 'bloqueado' };
};

// >>> filtro de palavras (o mesmo bloco está no filtro.js do site e no Code.gs do servidor: mude nos dois)
var ArcadiaFiltro = (function () {
  var GRAVE = 'porn\\w*|hentai|nsfw|rule34|r34|sexo|sexy|sex|nudes?|nudez|nuas?|putaria|buceta|xoxota|pussy|boobs|penis|vagina|punheta|gozad\\w*|gore|snuff|decapitad\\w*|esquartej\\w*|estupr\\w*|rape|onlyfans|nigg(a|er|uh)s?|crioul[oa]s?|negrinh[oa]s?|nazis?|nazistas?|hitler|heil|holocausto|viad[oa]s?|viadinh[oa]s?|bichas?|traveco|sapatao|retardad[oa]s?|mongoloides?|terrorist\\w*|loli(s|con)?|shota(con)?|pedofil\\w*|pedophil\\w*';
  var LEVE = 'porra|caralh\\w*|merdas?|bostas?|fod[ae]\\w*|fodid[oa]s?|put[ao]s?|putinh[ao]s?|fdp|pqp|vsf|vtnc|tnc|krl|crl|arrombad\\w*|cuzao|cuzinho|cu|desgracad[oa]s?|piranhas?|vagabund[oa]s?|otari[oa]s?|babac[ao]s?|cornos?|idiotas?|imbecis?|imbecil|shit|fuck\\w*|bitch\\w*|asshole|cock|cunt|bastard|tchoice|dchoice|thechoice|dachoice|dechoice';
  var FRASES = /^(pau duro|sieg heil|white power|rule 34|macaco preto|(th?e|teh|tha|da|de|d|t) t?choi[cs]e)$/;
  var PALAVRA = new RegExp('^(' + GRAVE + '|' + LEVE + ')$');
  var RAIZ = /(porn|hentai|xvideo|nigger|nigga|hitler|buceta|xoxota|pedofil|lolicon|shotacon|estupr|punheta|caralh|onlyfans|arrombad)/;
  // termos fortes: bastam para bloquear um jogo (texto na tela, nos scripts ou falado nos sons)
  var FORTE = new RegExp('^(porn\\w*|hentai|xvideos?|rule34|r34|buceta|xoxota|pussy|punheta|nudes|onlyfans|nigg(a|er|uh)s?|crioul[oa]s?|hitler|loli(s|con)?|shota(con)?|pedofil\\w*|pedophil\\w*|estupr\\w*|snuff)$');
  var FORTE_RAIZ = /(porn|hentai|xvideo|nigger|nigga|buceta|xoxota|pedofil|lolicon|shotacon|estupr|punheta|onlyfans)/;
  var FORTE_FRASES = /^(sieg heil|white power|child porn\w*|rule 34)$/;
  var LEET = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '8': 'b', '@': 'a', '$': 's' };
  function semAcento(t) { t = String(t || '').toLowerCase(); try { t = t.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) {} return t; }
  // formas de uma palavra para comparar: com troca de números por letras, sem números e com letras repetidas juntadas
  function formas(tok) {
    var t = semAcento(tok), a = t.replace(/[0134578@$]/g, function (c) { return LEET[c] || c; }).replace(/[^a-z]/g, ''), b = t.replace(/[^a-z]/g, '');
    var f = [a, b, a.replace(/(.)\1{2,}/g, '$1'), b.replace(/(.)\1{2,}/g, '$1')];
    return f.filter(function (x, i) { return x && f.indexOf(x) === i; });
  }
  function ruim(tok) { return formas(tok).some(function (f) { return PALAVRA.test(f) || RAIZ.test(f); }); }
  function parRuim(a, b) { var fa = formas(a), fb = formas(b); return fa.some(function (x) { return fb.some(function (y) { return FRASES.test(x + ' ' + y); }); }); }
  function tampar(t) { return new Array(t.length + 1).join('#'); }
  // troca cada palavra proibida por ####, como no Roblox
  function censurar(texto) {
    if (texto == null) return texto;
    var p = String(texto).split(/(\s+)/), idx = [];
    for (var i = 0; i < p.length; i++) if (p[i] && !/^\s+$/.test(p[i])) idx.push(i);
    var tapar = {};
    idx.forEach(function (i, k) { if (ruim(p[i])) tapar[i] = 1; if (k > 0 && parRuim(p[idx[k - 1]], p[i])) { tapar[i] = 1; tapar[idx[k - 1]] = 1; } });
    for (var j in tapar) p[j] = tampar(p[j]);
    return p.join('');
  }
  // true se o texto tem um termo forte (pornografia, abuso infantil, ódio racial, nazismo)
  function temGrave(texto) {
    var p = String(texto == null ? '' : texto).split(/\s+/).filter(Boolean);
    for (var i = 0; i < p.length; i++) {
      var f = formas(p[i]);
      if (f.some(function (x) { return FORTE.test(x) || FORTE_RAIZ.test(x); })) return true;
      if (i > 0) { var fa = formas(p[i - 1]); if (fa.some(function (x) { return f.some(function (y) { return FORTE_FRASES.test(x + ' ' + y); }); })) return true; }
    }
    return false;
  }
  function temProibido(texto) { return censurar(texto) !== String(texto == null ? '' : texto); }
  return { censurar: censurar, temProibido: temProibido, temGrave: temGrave };
})();
// <<< filtro de palavras

/* ---------------------------- nomes dos jogadores ----------------------------
   - palavrão ou ofensa leve: o servidor recusa e pede outro nome;
   - grave (pornografia, gore, racismo e outros ódios, abuso infantil, nazismo): recusa com um aviso;
     na próxima vez (mesmo e-mail), a conta ganha um nome aleatório ("Jogador 1234").
   Vale para criar conta e para trocar de nome. Conta com nome antigo barrado: o site pede um nome novo
   (tela sem fechar), sem contar aviso pelo nome antigo. */
TABELAS.AvisosNome = ['email', 'avisos', 'ultimoNome', 'atualizadoEm'];
var NOME_GRAVE = /\b(porn\w*|hentai|nsfw|rule ?34|r34|sexo|sexy|sex|nudes?|nudez|putaria|buceta|xoxota|pussy|boobs|penis|vagina|pau ?duro|punheta|gozad\w*|gore|snuff|decapitad\w*|esquartej\w*|estupr\w*|rape|onlyfans|nigg(a|er|uh)s?|crioul[oa]s?|negrinh[oa]|macaco preto|nazis?t?a?s?|hitler|heil|sieg ?heil|white ?power|holocausto|viad[oa]s?|bichas?|traveco|sapatao|retardad[oa]s?|mongoloide|terrorist\w*)\b/;
var NOME_GRAVE_JUNTO = /(porn|hentai|xvideo|nigger|nigga|hitler|buceta|xoxota|pedofil|lolicon|shotacon|estupr|punheta|siegheil|whitepower|onlyfans)/;
var NOME_LEVE = /\b((th?e|teh|tha|da|de|d|t)[^a-z0-9]*t?choi[cs]e[s]?([^a-z0-9]*sp)?|porra|caralh\w*|merda|bosta|fod[ae]\w*|fodid[oa]|put[ao]s?|putinh[ao]|fdp|pqp|vsf|tnc|krl|crl|arrombad[oa]|cuzao|cuzinho|cu|desgracad[oa]|piranha|vagabund[oa]|otari[oa]|babac[ao]|corno|shit|fuck\w*|bitch|asshole|cock|cunt|bastard)\b/;
// "The Choice" (balada para adolescentes) escrito junto ou disfarçado: thechoice, dchoice, dachoice...
var NOME_LEVE_JUNTO = /(the|teh|tha|da|de|^d|^t)t?choi[cs]e/;
function avaliarNome(n) {
  var bruto = String(n || ''), t = normalizarTexto(bruto) + ' \n ' + normalizarTexto(bruto, true) + ' \n ' + normalizarTexto(bruto, true).replace(/[0-9_]+/g, ' '), junto = normalizarTexto(bruto).replace(/[^a-z]/g, '') + ' ' + normalizarTexto(bruto, true).replace(/[^a-z]/g, '');
  if (TEXTO_ABUSO.test(t) || NOME_GRAVE.test(t) || NOME_GRAVE_JUNTO.test(junto) || SITES_PROIBIDOS.test(t)) return 'grave';
  if (NOME_LEVE.test(t) || NOME_LEVE_JUNTO.test(normalizarTexto(bruto).replace(/[^a-z]/g, ''))) return 'leve';
  return 'ok';
}
function nomeAleatorio() { return 'Jogador ' + (1000 + Math.floor(Math.random() * 9000)); }
// devolve o nome que pode ser usado (o mesmo ou um aleatório) e um aviso, ou recusa com erro
function conferirNome(email, nome) {
  var nivel = avaliarNome(nome);
  if (nivel === 'ok') return { nome: nome };
  if (nivel === 'leve') throw erro('Esse nome tem uma palavra que não é permitida na ' + CONFIG.NOME + '. Escolha outro nome.');
  email = String(email || '').trim().toLowerCase();
  var x = email ? achar('AvisosNome', 'email', email) : null, avisos = x ? Number(x.avisos || 0) : 0;
  var mud = { email: email, avisos: avisos + 1, ultimoNome: limparTexto(nome, 40), atualizadoEm: Date.now() };
  if (email) { if (x) atualizar('AvisosNome', x, mud); else inserir('AvisosNome', mud); }
  if (avisos < 1) throw erro('⚠️ Esse nome quebra as regras da ' + CONFIG.NOME + ' (conteúdo adulto, violento ou de ódio). Escolha outro. Aviso: se tentar de novo um nome assim, sua conta ganha um nome aleatório.');
  return { nome: nomeAleatorio(), aviso: 'Esse nome quebra as regras da ' + CONFIG.NOME + '. Como você já tinha sido avisado, sua conta ganhou um nome aleatório. Você pode trocar por um nome permitido.' };
}
(function () {
  var cadastrar = ACOES.cadastrar, alterarNome = ACOES.alterarNome;
  ACOES.cadastrar = function (r) {
    var ok = conferirNome(r.email, limparNome(r.nome)); r.nome = ok.nome;
    var res = cadastrar(r); if (ok.aviso) res.avisoNome = ok.aviso; return res;
  };
  // contas com nome de antes da checagem: o site pede um nome novo (sem contar aviso)
  var publicoN = publico;
  publico = function (c) { var u = publicoN(c); u.nomeTrocar = avaliarNome(c.nome) !== 'ok'; return u; };
  ACOES.alterarNome = function (r) {
    var conta = contaDoToken(r.token).conta, ok = conferirNome(conta.email, limparNome(r.nome)); r.nome = ok.nome;
    var res = alterarNome(r); if (ok.aviso) res.aviso = ok.aviso; return res;
  };
})();

/* ---------------------------- e-mails ---------------------------- */
function moldura(titulo, corpo) {
  return '<div style="background:#0d0718;padding:28px 12px;font-family:Segoe UI,Arial,sans-serif">' +
    '<div style="max-width:520px;margin:0 auto;background:#1c1033;border:1px solid #45297c;border-radius:18px;overflow:hidden">' +
    '<div style="background:linear-gradient(135deg,#8b5cf6,#22d3ee);padding:18px 24px;color:#fff;font-size:20px;font-weight:800;letter-spacing:.5px">🎮 ' + CONFIG.NOME + '</div>' +
    '<div style="padding:24px;color:#ece7f8;font-size:15px;line-height:1.6"><h2 style="margin:0 0 12px;font-size:21px;color:#fff">' + titulo + '</h2>' + corpo + '</div>' +
    '<div style="padding:14px 24px;border-top:1px solid #2f2154;color:#9f93c0;font-size:12px;line-height:1.5">Você recebeu este e-mail porque tem uma conta na ' + CONFIG.NOME + ' (<a style="color:#c4b5fd" href="' + CONFIG.SITE + '">' + CONFIG.SITE.replace(/^https?:\/\//, '') + '</a>). Dúvidas: responda este e-mail ou escreva para ' + CONFIG.SUPORTE + '.</div>' +
    '</div></div>';
}
function tabelaDispositivo(d, metodo) {
  var l = [['Quando', agoraBR() + ' (horário de Brasília)'], ['Dispositivo', descreverDispositivo(d)], ['Tipo', d.tipo], ['Idioma', d.idioma], ['Fuso horário do aparelho', d.fuso], ['Tela', d.tela], ['Como entrou', metodo]];
  return '<table style="width:100%;border-collapse:collapse;margin:14px 0;font-size:14px">' + l.filter(function (x) { return x[1]; }).map(function (x) {
    return '<tr><td style="padding:6px 10px;color:#9f93c0;border-bottom:1px solid #2f2154;white-space:nowrap">' + x[0] + '</td><td style="padding:6px 10px;color:#fff;border-bottom:1px solid #2f2154">' + x[1] + '</td></tr>';
  }).join('') + '</table>';
}
function enviar(para, assunto, html, texto) {
  MailApp.sendEmail({ to: para, subject: assunto, htmlBody: html, body: texto || assunto, name: CONFIG.NOME, replyTo: CONFIG.SUPORTE });
}
function enviarCodigo(email, nome, codigo, assunto, texto, disp) {
  var html = moldura(assunto, '<p>Oi' + (nome ? ', <b>' + nome + '</b>' : '') + '!</p><p>' + texto + '</p>' +
    '<div style="font-size:38px;font-weight:800;letter-spacing:10px;text-align:center;background:#120922;border:2px dashed #8b5cf6;border-radius:14px;padding:16px;margin:18px 0;color:#ffd166">' + codigo + '</div>' +
    '<p style="color:#9f93c0;font-size:13px">O código vale por ' + CONFIG.CODIGO_MINUTOS + ' minutos. Nunca passe esse código para ninguém: a equipe da ' + CONFIG.NOME + ' nunca vai pedir ele.</p>' + tabelaDispositivo(disp || {}, ''));
  enviar(email, codigo + ' é o seu código · ' + CONFIG.NOME, html, 'Seu código: ' + codigo + ' (vale por ' + CONFIG.CODIGO_MINUTOS + ' minutos).');
}
function enviarBoasVindas(c) {
  enviar(c.email, 'Bem-vindo(a) à ' + CONFIG.NOME + '!', moldura('Sua conta está pronta, ' + c.nome + '! 🎉',
    '<p>Agora seu nome aparece nos jogos e você pode entrar de qualquer aparelho.</p>' +
    (c.doisFatores === true || String(c.doisFatores) === 'TRUE' ? '<p>🛡️ A <b>verificação em duas etapas</b> está ligada: todo acesso vai pedir um código enviado para cá.</p>' : '<p>Dica: ligue a <b>verificação em duas etapas</b> em "Minha conta" para deixar a conta mais segura.</p>') +
    '<p>Sempre que alguém entrar na sua conta, você recebe um aviso aqui com os detalhes do acesso.</p>' +
    '<p style="text-align:center;margin:22px 0"><a href="' + CONFIG.SITE + '" style="background:#8b5cf6;color:#fff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:700">Jogar agora</a></p>'));
}
function avisarAcesso(c, d, metodo) {
  enviarAviso(c, '🔔 Novo acesso à sua conta', '<p>Alguém acabou de entrar na sua conta. Os detalhes do acesso:</p>' + tabelaDispositivo(d, metodo) +
    '<p><b>Foi você?</b> Então está tudo certo, não precisa fazer nada.</p><p><b>Não foi você?</b> Entre no site, vá em <i>Minha conta → Sair de todos os aparelhos</i> e troque sua senha em "Esqueci minha senha". Recomendamos também ligar a verificação em duas etapas.</p>');
}
function avisarBloqueio(c, d) {
  enviarAviso(c, '🚫 Tentativas de acesso bloqueadas', '<p>Alguém errou a senha da sua conta ' + CONFIG.LOGIN_TENTATIVAS + ' vezes seguidas. Por segurança, bloqueamos novos acessos por ' + CONFIG.LOGIN_BLOQUEIO_MIN + ' minutos.</p>' + tabelaDispositivo(d, 'senha errada') + '<p>Se não foi você, sua senha continua segura, mas recomendamos ligar a verificação em duas etapas.</p>');
}
// parabéns pelo selo de verificado: diz por que ganhou (jogo com 1.000 curtidas ou escolha do criador) e o que muda
function enviarParabensSelo(c, origem, jogo) {
  var porCurtidas = origem === 'curtidas', nf = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
  var img = function (nome, px, alt) { return '<img src="' + CONFIG.SITE + 'img/selos/' + nome + '.png" width="' + px + '" height="' + px + '" alt="' + alt + '" style="display:block;border:0;outline:none;width:' + px + 'px;height:' + px + 'px">'; };
  var rotulo = function (t) { return '<div style="color:#9f93c0;font-size:12px;text-transform:uppercase;letter-spacing:1.2px;font-weight:700;margin:0 0 6px">' + t + '</div>'; };
  // selo grande no centro, com o nome embaixo
  var selo = '<table role="presentation" width="100%" style="border-collapse:collapse;margin:4px 0 20px"><tr><td align="center">' +
    '<div style="width:120px;margin:0 auto">' + img('verificado-grande', 120, 'Selo de verificado') + '</div>' +
    '<div style="margin-top:12px"><span style="display:inline-block;background:#120922;border:1px solid #45297c;border-radius:999px;padding:8px 16px;font-weight:800;color:#fff;font-size:15px">' + c.nome +
    ' &nbsp;<span style="color:#67e8f9">Verificado</span></span></div></td></tr></table>';
  var motivo = '<table role="presentation" width="100%" style="border-collapse:separate;background:#120922;border:1px solid #45297c;border-radius:14px;margin:0 0 18px"><tr>' +
    '<td width="52" style="padding:14px 0 14px 14px;vertical-align:top">' + (porCurtidas ? img('icone-coracao', 40, '') : img('criador', 40, '')) + '</td>' +
    '<td style="padding:14px 16px 14px 12px;vertical-align:top">' + rotulo('Por que você ganhou') +
    (porCurtidas
      ? '<div style="font-size:16px;color:#fff">Seu jogo <b style="color:#ffd166">' + (jogo && jogo.nome || 'publicado') + '</b> passou de <b>' + nf(CONFIG.SELO_CURTIDAS) + ' curtidas</b>!</div><div style="color:#c9bfe6;font-size:14px;margin-top:6px">Mil pessoas diferentes jogaram e gostaram do que você criou. Esse selo é delas para você.</div>'
      : '<div style="font-size:16px;color:#fff">O <b style="color:#ffd166">criador da ' + CONFIG.NOME + '</b> escolheu você pessoalmente.</div><div style="color:#c9bfe6;font-size:14px;margin-top:6px">Ele viu o que você anda fazendo por aqui e quis reconhecer. Não é todo dia que isso acontece!</div>') +
    '</td></tr></table>';
  var item = function (ic, t, d) { return '<tr><td width="52" style="padding:8px 0;vertical-align:top">' + img(ic, 40, '') + '</td><td style="padding:8px 0 8px 10px;vertical-align:top"><b style="color:#fff;font-size:15px">' + t + '</b><div style="color:#c9bfe6;font-size:14px;line-height:1.5">' + d + '</div></td></tr>'; };
  var ganhos = rotulo('O que você ganha') + '<table role="presentation" width="100%" style="border-collapse:collapse">' +
    item('icone-selo', 'Selo ao lado do seu nome', 'Aparece no seu perfil, na lista de amigos e em todos os jogos que você publicar.') +
    item('icone-infinito', 'Publicações ilimitadas', 'Publique quantos jogos, personagens, animações e itens quiser (contas comuns: até 5 jogos e 60 publicações).') +
    item('icone-caixa', 'Jogos até 10 vezes maiores', 'Cada jogo pode ter até ~20 MB (antes eram ~2 MB): mais fases, mais modelos, mais código em three.js, Phaser e 2D.') +
    item('icone-nuvem', 'Nuvem maior no Studio', 'Seus projetos salvos na nuvem também podem ter até ~20 MB.') +
    item('icone-pasta', 'Importar pastas sem limite', 'Traga projetos inteiros do seu computador para o Studio, sem o limite de 40 MB.') + '</table>';
  var botao = '<table role="presentation" width="100%" style="border-collapse:collapse;margin:24px 0 6px"><tr><td align="center">' +
    '<a href="' + CONFIG.SITE + 'studio/index.html" style="display:inline-block;background:#8b5cf6;background-image:linear-gradient(135deg,#8b5cf6,#22d3ee);color:#fff;text-decoration:none;font-weight:800;font-size:16px;padding:14px 28px;border-radius:12px">Criar no Studio agora &rarr;</a>' +
    '</td></tr></table><p style="text-align:center;color:#9f93c0;font-size:13px;margin:10px 0 0">Continue criando: a gente mal pode esperar pelo seu próximo jogo.<br>Equipe ' + CONFIG.NOME + '</p>';
  enviar(c.email, 'Parabéns, ' + c.nome + '! Sua conta agora é verificada · ' + CONFIG.NOME,
    moldura('Parabéns, ' + c.nome + '! Agora você é verificado.', selo + '<p style="margin:0 0 14px">Oi, <b>' + c.nome + '</b>! Temos uma notícia incrível para você:</p>' + motivo + ganhos + botao),
    'Parabéns, ' + c.nome + '! Sua conta na ' + CONFIG.NOME + ' agora é verificada (' + (porCurtidas ? 'seu jogo passou de ' + CONFIG.SELO_CURTIDAS + ' curtidas' : 'escolha do criador') + '). Você ganhou publicações ilimitadas, jogos de até ~20 MB e o selo de verificado ao lado do nome.');
}
function enviarAviso(c, assunto, corpo) { enviar(c.email, assunto + ' · ' + CONFIG.NOME, moldura(assunto, '<p>Oi, <b>' + c.nome + '</b>!</p>' + corpo)); }
function avisarEmpresaNovaConta(c, d) {
  enviar(CONFIG.SUPORTE, '👤 Nova conta: ' + c.nome, moldura('Nova conta criada', '<p>Uma nova conta foi criada e confirmada.</p>' +
    '<table style="width:100%;border-collapse:collapse;font-size:14px"><tr><td style="padding:6px 10px;color:#9f93c0">Nome</td><td style="padding:6px 10px;color:#fff">' + c.nome + '</td></tr><tr><td style="padding:6px 10px;color:#9f93c0">E-mail</td><td style="padding:6px 10px;color:#fff">' + c.email + '</td></tr><tr><td style="padding:6px 10px;color:#9f93c0">Duas etapas</td><td style="padding:6px 10px;color:#fff">' + (c.doisFatores === true || String(c.doisFatores) === 'TRUE' ? 'ligada' : 'desligada') + '</td></tr></table>' + tabelaDispositivo(d, 'cadastro')));
}

/* ---------------------------- manutenção ---------------------------- */
// Rode uma vez pelo editor para criar a planilha e autorizar o envio de e-mails.
// Também liga a limpeza diária (sessões e códigos vencidos), para as abas não crescerem para sempre.
function configurar() {
  Object.keys(TABELAS).forEach(aba); pimenta();
  var temLimpeza = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'limparVencidos'; });
  if (!temLimpeza) ScriptApp.newTrigger('limparVencidos').timeBased().everyDays(1).atHour(4).create();
  limparVencidos();
  Logger.log('Pronto! Planilha: ' + planilha().getUrl());
  Logger.log('E-mails que ainda dá para mandar hoje: ' + MailApp.getRemainingDailyQuota());
}
// Opcional: agende (Acionadores → por dia) para apagar códigos e sessões vencidos.
// Reescreve a aba de uma vez só (apagar linha por linha demorava minutos com muitas sessões).
function limparVencidos() {
  var lock = LockService.getScriptLock(); if (!lock.tryLock(60000)) return;
  try {
    novoPedido();
    ['Codigos', 'Sessoes'].forEach(function (nome) {
      var sh = aba(nome), cab = TABELAS[nome], n = sh.getLastRow(); if (n < 2) return;
      var v = sh.getRange(2, 1, n - 1, cab.length).getValues(), ie = cab.indexOf('expira');
      var fica = v.filter(function (x) { return !(Date.now() > Number(x[ie]) + 86400000); });
      if (fica.length === v.length) return;
      sh.getRange(2, 1, n - 1, cab.length).clearContent();
      if (fica.length) sh.getRange(2, 1, fica.length, cab.length).setValues(fica);
      esquecer(nome);
    });
  } finally { lock.releaseLock(); }
}

/* ---------------------------- aceite dos Termos de uso ----------------------------
   O site (termos.js) mostra os termos uma vez por aparelho e, quando a pessoa tem conta,
   manda o aceite para cá. Cada versão aceita vira uma linha na aba "Termos" (comprovante:
   conta, versão, quando aceitou no aparelho, quando chegou aqui e o aparelho). */
TABELAS.Termos = ['id', 'email', 'versao', 'aceitoEm', 'registradoEm', 'idadeOk', 'dispositivo'];
ACOES.aceitarTermos = function (r) {
  var conta = contaDoToken(r.token).conta, versao = String(r.versao || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}[a-z]?$/.test(versao)) throw erro('Versão dos termos inválida.');
  var ja = linhas('Termos').some(function (x) { return String(x.id) === String(conta.id) && String(x.versao) === versao; });
  if (!ja) {
    var agora = Date.now(), em = Number(r.aceitoEm);
    if (!isFinite(em) || em > agora + 600000 || em < agora - 400 * 86400000) em = agora;
    inserir('Termos', { id: String(conta.id), email: conta.email, versao: versao, aceitoEm: em, registradoEm: agora, idadeOk: r.idadeOk === true, dispositivo: JSON.stringify(limparDispositivo(r.dispositivo)) });
  }
  return { versao: versao };
};

/* ---------------------------- data de nascimento ----------------------------
   Pedida uma vez: no cadastro e, para contas antigas, numa tela que o site abre ao entrar.
   Depois de salva, a pessoa não muda mais (só o dono, editando a aba "Idades" na planilha).
   A data não vai para o perfil público: o site só recebe se ela existe, a faixa de idade e a maior classificação que a conta pode abrir.
   Menor de 12 anos: o responsável precisa confirmar que está junto (LGPD, art. 14). */
TABELAS.Idades = ['email', 'nascimento', 'responsavelOk', 'definidoEm'];
function lerNascimento(txt) {
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(txt || '').trim());
  if (!m) throw erro('Informe a sua data de nascimento.');
  var a = +m[1], me = +m[2], d = +m[3], dt = new Date(Date.UTC(a, me - 1, d));
  if (dt.getUTCFullYear() !== a || dt.getUTCMonth() !== me - 1 || dt.getUTCDate() !== d) throw erro('Data de nascimento inválida.');
  var hoje = diaBR(), anos = idadeEm(m[0], hoje);
  if (m[0] > hoje) throw erro('A data de nascimento não pode ser no futuro.');
  if (anos > 120) throw erro('Confira o ano de nascimento.');
  return m[0];
}
function idadeEm(nasc, hoje) { var a = +hoje.slice(0, 4) - +nasc.slice(0, 4); if (hoje.slice(5) < nasc.slice(5)) a--; return a; }
function faixaIdade(nasc) { if (!nasc) return ''; var i = idadeEm(String(nasc), diaBR()); return i < 12 ? 'crianca' : i < 18 ? 'adolescente' : 'adulto'; }
// maior classificação que a conta pode abrir (0 = só jogos Livres). O site recebe isto, nunca a data nem a idade exata.
function idadeMaxima(nasc) { if (!nasc) return 0; var i = idadeEm(String(nasc), diaBR()); return [18, 16, 14, 12, 10].filter(function (n) { return i >= n; })[0] || 0; }
// a data vai com ' na frente para a planilha não transformar em data; se transformar mesmo assim, volta para texto
function textoNascimento(v) {
  if (v instanceof Date) { try { return Utilities.formatDate(v, 'America/Sao_Paulo', 'yyyy-MM-dd'); } catch (e) { return ''; } }
  v = String(v || '').replace(/^'/, ''); return /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : '';
}
function linhaIdade(email) { return achar('Idades', 'email', String(email || '').toLowerCase()); }
function gravarNascimento(email, nasc, responsavelOk, podeTrocar) {
  if (idadeEm(nasc, diaBR()) < 12 && responsavelOk !== true) throw erro('Menores de 12 anos precisam do pai, mãe ou responsável junto. Peça para ele confirmar.');
  var l = linhaIdade(email), dados = { email: String(email).toLowerCase(), nascimento: "'" + nasc, responsavelOk: responsavelOk === true, definidoEm: Date.now() };
  if (l && textoNascimento(l.nascimento)) { if (!podeTrocar) throw erro('A data de nascimento já foi salva e não pode ser mudada.'); atualizar('Idades', l, dados); }
  else if (l) atualizar('Idades', l, dados);
  else inserir('Idades', dados);
}
(function () {
  var publico1 = publico;
  publico = function (c) {
    var u = publico1(c), l = linhaIdade(c.email), n = l ? textoNascimento(l.nascimento) : '';
    u.temNascimento = !!n; u.faixaIdade = faixaIdade(n); u.idadeMax = idadeMaxima(n);
    return u;
  };
  var cadastrar0 = ACOES.cadastrar;
  ACOES.cadastrar = function (r) {
    var nasc = lerNascimento(r.nascimento), email = limparEmail(r.email);
    if (idadeEm(nasc, diaBR()) < 12 && r.responsavelOk !== true) throw erro('Menores de 12 anos precisam do pai, mãe ou responsável junto. Peça para ele confirmar.');
    var res = cadastrar0(r);
    gravarNascimento(email, nasc, r.responsavelOk === true, true); // conta ainda não confirmada: pode trocar se cadastrar de novo
    return res;
  };
})();
ACOES.definirNascimento = function (r) {
  var conta = contaDoToken(r.token).conta, nasc = lerNascimento(r.nascimento);
  gravarNascimento(conta.email, nasc, r.responsavelOk === true, false);
  return { usuario: publico(conta) };
};

/* ---------------------------- perfis personalizáveis ----------------------------
   Qualquer pessoa abre o perfil de outra conta. Só o dono personaliza: banner (cores, imagem ou
   vídeo curto), cor de destaque, fundo, moldura da foto, fonte, efeito, frase, "sobre mim",
   jogos favoritos e a ordem das seções.
   Segurança, igual aos jogos da comunidade:
   - textos passam pelas mesmas regras (sites adultos/gore, palavras explícitas, abuso infantil);
   - banner de imagem ou vídeo vai para o verificador automático (nudez e gore; no vídeo ele olha
     vários quadros). Enquanto verifica, quem visita continua vendo o banner antigo
     (contas com selo: o novo aparece na hora). Se o verificador bloquear, o banner sai e o dono recebe e-mail;
   - denúncia de perfil: com 3 contas diferentes (ou 1 de abuso infantil) a personalização some
     para os visitantes, e o criador vê no painel 🛡️ (só nomes). */
TABELAS.Perfis = ['id', 'dados', 'midia', 'midiaPendente', 'midiaEstado', 'midiaMotivo', 'estado', 'motivo', 'denuncias', 'atualizadoEm', 'molduraMidia'];
var PERFIL = {
  FUNDOS: ['noite', 'aurora', 'fogo', 'oceano', 'floresta', 'neon', 'doce', 'mono'],
  MOLDURAS: ['nenhuma', 'neon', 'ouro', 'arcoiris', 'fogo', 'gelo', 'personalizada', 'imagem'],
  ESTILOS_MOLDURA: ['solida', 'degrade', 'girando', 'brilho'],
  FONTES: ['padrao', 'grotesk', 'pixel', 'mono'],
  EFEITOS: ['nenhum', 'estrelas', 'neve', 'bolhas', 'brilhos'],
  SECOES: ['sobre', 'favoritos', 'publicacoes', 'estatisticas'],
  MAX_FAVORITOS: 8,
  MAX_IMAGEM: 700000,                 // caracteres do data: (uns 500 KB)
  MAX_MOLDURA: 350000,                // moldura de imagem própria (PNG com fundo transparente ou GIF)
  MAX_VIDEO: MAX_BLOCOS * BLOCO,      // uns 1,4 MB de vídeo para contas comuns
  MAX_VIDEO_SELO: 140 * BLOCO,        // uns 4,7 MB para contas com selo
};
var MIDIA_RE = /^data:(image\/(jpeg|png|webp|gif)|video\/(mp4|webm));base64,[A-Za-z0-9+\/=]+$/;
function cor6(v, padrao) { v = String(v || ''); return /^#[0-9a-fA-F]{6}$/.test(v) ? v.toLowerCase() : padrao; }
function umDe(v, lista) { v = String(v || ''); return lista.indexOf(v) >= 0 ? v : lista[0]; }
function perfilPadrao() {
  return { frase: '', bio: '', destaque: '#8b5cf6', fundo: 'noite', banner: { tipo: 'gradiente', cor1: '#8b5cf6', cor2: '#22d3ee' }, moldura: 'nenhuma', fonte: 'padrao', efeito: 'nenhum',
    molduraCores: { cor1: '#8b5cf6', cor2: '#22d3ee', estilo: 'degrade', espessura: 6 },
    favoritos: [], secoes: PERFIL.SECOES.map(function (s) { return { id: s, ver: true }; }), mostrarJogando: true };
}
// limpa tudo o que vem do aparelho: só valores conhecidos passam
function limparPerfil(d) {
  d = d && typeof d === 'object' ? d : {}; var p = perfilPadrao(), b = d.banner || {};
  p.frase = limparTexto(d.frase, 80);
  p.bio = String(d.bio == null ? '' : d.bio).replace(/[<>]/g, '').replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim().slice(0, 400);
  p.destaque = cor6(d.destaque, p.destaque);
  p.fundo = umDe(d.fundo, PERFIL.FUNDOS); p.moldura = umDe(d.moldura, PERFIL.MOLDURAS); p.fonte = umDe(d.fonte, PERFIL.FONTES); p.efeito = umDe(d.efeito, PERFIL.EFEITOS);
  p.banner = { tipo: umDe(b.tipo, ['gradiente', 'imagem', 'video']), cor1: cor6(b.cor1, p.banner.cor1), cor2: cor6(b.cor2, p.banner.cor2) };
  var mc = d.molduraCores || {}, esp = Math.round(Number(mc.espessura));
  p.molduraCores = { cor1: cor6(mc.cor1, p.molduraCores.cor1), cor2: cor6(mc.cor2, p.molduraCores.cor2), estilo: umDe(mc.estilo, PERFIL.ESTILOS_MOLDURA), espessura: esp >= 3 && esp <= 12 ? esp : 6 };
  var vistos = {};
  p.favoritos = (Array.isArray(d.favoritos) ? d.favoritos : []).filter(function (f) {
    if (!f || (f.t !== 'o' && f.t !== 'c') || !/^[\w-]{1,60}$/.test(String(f.id || ''))) return false;
    var k = f.t + ':' + f.id; if (vistos[k]) return false; vistos[k] = 1; return true;
  }).slice(0, PERFIL.MAX_FAVORITOS).map(function (f) { return { t: f.t, id: String(f.id) }; });
  var ordem = [], ja = {};
  (Array.isArray(d.secoes) ? d.secoes : []).forEach(function (s) { var id = s && String(s.id); if (PERFIL.SECOES.indexOf(id) >= 0 && !ja[id]) { ja[id] = 1; ordem.push({ id: id, ver: s.ver !== false }); } });
  PERFIL.SECOES.forEach(function (id) { if (!ja[id]) ordem.push({ id: id, ver: true }); });
  p.secoes = ordem; p.mostrarJogando = d.mostrarJogando !== false;
  return p;
}
// as mesmas regras de texto dos jogos (mensagens próprias para o perfil)
function conferirTextosPerfil(conta, p) {
  var cru = p.frase + ' \n ' + p.bio, curto = normalizarTexto(cru) + ' \n ' + normalizarTexto(cru, true);
  if (TEXTO_ABUSO.test(curto)) {
    try { avisarCriador('🚨 Perfil recusado: termo de abuso infantil', '<p>A conta <b>' + conta.nome + '</b> (' + conta.email + ') tentou salvar o perfil com um termo ligado a abuso infantil. Nada foi guardado.</p><p>Se suspeitar de crime, denuncie em <a style="color:#c4b5fd" href="https://new.safernet.org.br/denuncie">new.safernet.org.br/denuncie</a>.</p>'); } catch (e) { console.error(e); }
    throw erro('O perfil não foi salvo: o texto quebra as regras da ' + CONFIG.NOME + '.');
  }
  if (SITES_PROIBIDOS.test(curto)) throw erro('O perfil não foi salvo: tem link para um site adulto ou de gore. Tire o link e salve de novo.');
  var m = curto.match(TEXTO_PROIBIDO);
  if (m) throw erro('O perfil não foi salvo: a frase ou o "sobre mim" tem uma palavra proibida ("' + m[1] + '").');
}
function linhaPerfil(contaId) { return achar('Perfis', 'id', cid(contaId)); }
function jsonOu(v, padrao) { try { var o = JSON.parse(String(v || '')); return o && typeof o === 'object' ? o : padrao; } catch (e) { return padrao; } }
function chaveMidia(contaId, versao) { return 'pm:' + contaId + ':' + versao; }
function apagarMidia(contaId, m) { if (m && m.versao) apagarBlob(chaveMidia(contaId, m.versao)); }
// moldura de imagem própria: { a: aprovada, p: esperando verificação } (as duas são descrições; o arquivo fica nos Blobs)
function chaveMoldura(contaId, versao) { return 'pmm:' + contaId + ':' + versao; }
function apagarMoldura(contaId, m) { if (m && m.versao) apagarBlob(chaveMoldura(contaId, m.versao)); }
function molduraDe(lp) { var m = lp ? jsonOu(lp.molduraMidia, {}) : {}; return { a: m.a || null, p: m.p || null }; }
// o que o verificador recebe de um perfil: banner e moldura que esperam, numa versão só ("banner|moldura")
function versaoPendente(lp) { var b = jsonOu(lp.midiaPendente, null), m = molduraDe(lp).p; return (b ? b.versao : '') + '|' + (m ? m.versao : ''); }
function contaDoPerfil(id) { var c = achar('Contas', 'id', String(id || '')); if (!c || !sim(c.verificado)) throw erro('Perfil não encontrado.'); return c; }
function textoMidiaEstado(e, motivo) { return { verificando: 'Em verificação automática: quem visita vê o banner ou a moldura nova assim que passar.', bloqueado: 'O banner ou a moldura foi bloqueado pela verificação' + (motivo ? ' (' + motivo + ')' : '') + '. Escolha outro.' }[e] || ''; }

ACOES.salvarPerfil = function (r) {
  var conta = contaDoToken(r.token).conta, id = String(conta.id), p = limparPerfil(r.perfil);
  conferirTextosPerfil(conta, p);
  var lp = linhaPerfil(id), midia = lp ? jsonOu(lp.midia, null) : null, pend = lp ? jsonOu(lp.midiaPendente, null) : null;
  var mud = { dados: JSON.stringify(p), atualizadoEm: Date.now() };
  if (typeof r.midia === 'string') {
    var nova = r.midia;
    // tira o que estava esperando (o novo substitui)
    if (pend && (!midia || pend.versao !== midia.versao)) apagarMidia(id, pend);
    mud.midiaPendente = ''; mud.midiaEstado = ''; mud.midiaMotivo = ''; pend = null;
    if (!nova) { apagarMidia(id, midia); mud.midia = ''; midia = null; }
    else {
      var mm = /^data:([a-z]+)\/([a-z0-9]+);/.exec(nova.slice(0, 40)), tipo = mm && mm[1] === 'video' ? 'video' : 'imagem';
      if (!mm || !MIDIA_RE.test(nova)) throw erro('Esse arquivo não pode ser usado como banner. Use JPG, PNG, WebP, GIF, MP4 ou WebM.');
      var lim = tipo === 'imagem' && mm[2] !== 'gif' ? PERFIL.MAX_IMAGEM : (seloDe(conta) ? PERFIL.MAX_VIDEO_SELO : PERFIL.MAX_VIDEO);
      if (nova.length > lim) throw erro(tipo === 'video' || mm[2] === 'gif' ? 'Vídeo grande demais para o banner. Use um mais curto' + (seloDe(conta) ? '.' : ' (contas com selo podem usar vídeos maiores).') : 'Imagem grande demais para o banner.');
      var desc = { versao: String(Date.now()), tipo: tipo === 'video' || mm[2] === 'gif' ? (tipo === 'video' ? 'video' : 'gif') : 'imagem', mime: mm[1] + '/' + mm[2], tamanho: nova.length };
      gravarBlob(chaveMidia(id, desc.versao), nova, Math.ceil(lim / BLOCO) + 1);
      var direto = ehCriador(conta) || !verificadorLigado();
      if (direto) { if (midia) apagarMidia(id, midia); mud.midia = JSON.stringify(desc); midia = desc; }
      else {
        mud.midiaPendente = JSON.stringify(desc); mud.midiaEstado = 'verificando'; pend = desc;
        // conta com selo: o banner novo já aparece (como nos jogos); se o verificador bloquear, ele sai
        if (seloDe(conta)) { if (midia) apagarMidia(id, midia); mud.midia = JSON.stringify(desc); midia = desc; }
        pedirVerificacao();
      }
    }
  }
  var mol = molduraDe(lp);
  if (typeof r.molduraMidia === 'string') {
    var nm = r.molduraMidia;
    if (mol.p && (!mol.a || mol.p.versao !== mol.a.versao)) apagarMoldura(id, mol.p);
    mol.p = null;
    if (!nm) { apagarMoldura(id, mol.a); mol.a = null; }
    else {
      var mt = /^data:image\/(png|webp|gif|jpeg);/.exec(nm.slice(0, 30));
      if (!mt || !MIDIA_RE.test(nm)) throw erro('Essa imagem não pode ser usada como moldura. Use PNG, WebP ou GIF.');
      if (nm.length > PERFIL.MAX_MOLDURA) throw erro('Moldura grande demais. Use uma imagem menor ou um GIF mais curto.');
      var dm = { versao: String(Date.now()), tipo: mt[1] === 'gif' ? 'gif' : 'imagem', mime: 'image/' + mt[1], tamanho: nm.length };
      gravarBlob(chaveMoldura(id, dm.versao), nm, Math.ceil(PERFIL.MAX_MOLDURA / BLOCO) + 1);
      if (ehCriador(conta) || !verificadorLigado()) { apagarMoldura(id, mol.a); mol.a = dm; }
      else { mol.p = dm; if (seloDe(conta)) { apagarMoldura(id, mol.a); mol.a = dm; } }
    }
    mud.molduraMidia = JSON.stringify(mol);
  }
  // estado da verificação: "verificando" enquanto banner ou moldura esperam
  if (typeof r.midia === 'string' || typeof r.molduraMidia === 'string') {
    var esperaBanner = typeof r.midia === 'string' ? !!mud.midiaPendente : !!(lp && jsonOu(lp.midiaPendente, null));
    if (esperaBanner || mol.p) { mud.midiaEstado = 'verificando'; mud.midiaMotivo = ''; pedirVerificacao(); }
    else if (typeof r.midia === 'string' || (lp && String(lp.midiaEstado) === 'verificando')) { mud.midiaEstado = ''; mud.midiaMotivo = ''; }
  }
  if (lp) atualizar('Perfis', lp, mud);
  else { var nova2 = { id: cid(id), midia: '', midiaPendente: '', midiaEstado: '', midiaMotivo: '', estado: 'publico', motivo: '', denuncias: 0, molduraMidia: '' }; for (var k in mud) nova2[k] = mud[k]; inserir('Perfis', nova2); }
  var lp2 = linhaPerfil(id), mol2 = molduraDe(lp2);
  return { perfil: p, midia: midia, midiaPendente: pend, moldura: mol2.a, molduraPendente: mol2.p, midiaEstado: lp2 ? String(lp2.midiaEstado || '') : '', midiaTexto: lp2 ? textoMidiaEstado(String(lp2.midiaEstado || ''), lp2.midiaMotivo) : '' };
};

ACOES.verPerfil = function (r) {
  var c = contaDoPerfil(r.id), id = String(c.id), eu = contaOpcional(r.token), dono = !!eu && String(eu.id) === id, criador = ehCriador(eu);
  var lp = linhaPerfil(id), oculto = !!lp && String(lp.estado) === 'oculto';
  var p = lp && (!oculto || dono) ? limparPerfil(jsonOu(lp.dados, {})) : perfilPadrao();
  var midia = lp && (!oculto || dono) ? jsonOu(lp.midia, null) : null, pend = lp && dono ? jsonOu(lp.midiaPendente, null) : null;
  if (!midia && p.banner.tipo !== 'gradiente' && !pend) p.banner.tipo = 'gradiente';
  var mol = molduraDe(lp), molA = lp && (!oculto || dono) ? mol.a : null, molP = dono ? mol.p : null;
  if (p.moldura === 'imagem' && !molA && !molP) p.moldura = 'nenhuma';
  var base = ACOES.perfil({ autorId: id, token: r.token }); // publicações e números (só o que está no ar)
  var pres = mapaPresenca(), cart = cartaoConta(c, pres), selos = mapaSelos(), mod = mapaModeracao(), porId = {};
  linhas('Conteudos').forEach(function (x) { porId[String(x.id)] = x; });
  var favs = p.favoritos.map(function (f) {
    if (f.t === 'o') return { t: 'o', id: f.id };
    var x = porId[f.id]; if (!x || !sim(x.ativo) || !visivel(x, mod, selos)) return null;
    var m = metaConteudo(x, null, selos); m.t = 'c'; return m;
  }).filter(Boolean);
  var E = cid(id), amigos = linhas('Amizades').filter(function (x) { return (x.de === E || x.para === E) && x.estado === 'aceita'; }).length;
  var rel = eu && !dono ? (relacoesDe(eu.id)[id] || '') : '';
  var mostrar = p.mostrarJogando || dono;
  return {
    perfil: { id: id, nome: c.nome, foto: String(c.foto || ''), selo: seloDe(c), codigo: codigoAmigo(c.id), membroDesde: Number(c.criadoEm),
      online: mostrar ? cart.online : false, jogo: mostrar ? cart.jogo : '', vistoEm: mostrar ? cart.vistoEm : 0, amigos: amigos, relacao: rel,
      publicacoes: base.perfil.publicacoes, jogadas: base.perfil.jogadas, curtidas: base.perfil.curtidas },
    personalizacao: p, midia: midia, moldura: molA, molduraPendente: molP, favoritos: favs, conteudos: base.conteudos,
    dono: dono, podeModerar: criador && !dono,
    // só para o dono: o que está esperando a verificação, ou se algo foi bloqueado
    midiaPendente: pend, midiaEstado: dono && lp ? String(lp.midiaEstado || '') : '', midiaTexto: dono && lp ? textoMidiaEstado(String(lp.midiaEstado || ''), lp.midiaMotivo) : '',
    ocultoTexto: dono && oculto ? 'Seu perfil personalizado está escondido para os visitantes (' + (lp.motivo || 'denúncias') + '). Mude o que pode quebrar as regras e salve: o criador vai olhar.' : ''
  };
};

// a imagem ou o vídeo do banner vem num pedido separado (o perfil abre rápido e o banner chega depois)
ACOES.midiaPerfil = function (r) {
  var c = contaDoPerfil(r.id), id = String(c.id), lp = linhaPerfil(id), v = String(r.versao || ''); if (!lp || !v) throw erro('Banner não encontrado.');
  var eu = contaOpcional(r.token), dono = !!eu && String(eu.id) === id, moldura = r.qual === 'moldura';
  var mm = molduraDe(lp), midia = moldura ? mm.a : jsonOu(lp.midia, null), pend = moldura ? mm.p : jsonOu(lp.midiaPendente, null);
  var pode = (midia && midia.versao === v && (String(lp.estado) !== 'oculto' || dono)) || (pend && pend.versao === v && dono);
  if (!pode) throw erro('Banner não encontrado.');
  var dados = lerBlob(moldura ? chaveMoldura(id, v) : chaveMidia(id, v)); if (!dados) throw erro('Banner não encontrado.');
  return { midia: dados, versao: v };
};

ACOES.denunciarPerfil = function (r) {
  var conta = contaDoToken(r.token).conta, alvo = contaDoPerfil(r.id), motivo = String(r.motivo || '');
  if (!MOTIVOS_DENUNCIA[motivo]) throw erro('Escolha o motivo da denúncia.');
  if (String(alvo.id) === String(conta.id)) throw erro('Esse perfil é seu 🙂');
  var chave = 'perfil:' + alvo.id, todas = linhas('Denuncias'), hoje = Date.now() - 86400000;
  if (todas.some(function (d) { return d.id === chave && d.email === conta.email; })) return { jaDenunciou: true };
  if (todas.filter(function (d) { return d.email === conta.email && Number(d.data) > hoje; }).length >= DENUNCIAS_POR_DIA) throw erro('Você já fez muitas denúncias hoje. Tente amanhã.');
  inserir('Denuncias', { id: chave, email: conta.email, motivo: motivo, texto: limparTexto(r.texto, 300), data: Date.now() });
  var lp = linhaPerfil(alvo.id);
  if (!lp) { inserir('Perfis', { id: cid(alvo.id), dados: '', midia: '', midiaPendente: '', midiaEstado: '', midiaMotivo: '', estado: 'publico', motivo: '', denuncias: 0, atualizadoEm: Date.now() }); lp = linhaPerfil(alvo.id); }
  var n = Number(lp.denuncias || 0) + 1, mud = { denuncias: n }, ocultou = false;
  if (String(lp.estado) !== 'oculto' && !ehCriador(alvo) && (motivo === 'menor' || n >= DENUNCIAS_PARA_OCULTAR)) { mud.estado = 'oculto'; mud.motivo = 'denúncias: ' + MOTIVOS_DENUNCIA[motivo]; ocultou = true; }
  atualizar('Perfis', lp, mud);
  if (ocultou) {
    try {
      avisarCriador('🚩 Perfil escondido por denúncias', '<p>O perfil personalizado de <b>' + alvo.nome + '</b> ficou escondido para os visitantes depois de ' + n + ' denúncia' + (n > 1 ? 's' : '') + ' (última: ' + MOTIVOS_DENUNCIA[motivo] + '). A conta continua normal, só sem banner, frase e "sobre mim" para os outros.</p>' +
        '<p>No site, abra <b>🛡️ Moderação</b> para liberar de volta ou apagar a personalização. O painel mostra só nomes, sem imagens.</p>' +
        (motivo === 'menor' ? '<p><b>Denúncia de abuso infantil:</b> não abra o perfil. Se houver suspeita, denuncie em <a style="color:#c4b5fd" href="https://new.safernet.org.br/denuncie">new.safernet.org.br/denuncie</a> e apague pelo painel.</p>' : ''));
    } catch (e) { console.error(e); }
  }
  return { oculto: ocultou };
};

(function () {
  var fila = ACOES.filaModeracao, moderar = ACOES.moderar, pendentes = ACOES.verificadorPendentes, baixarV = ACOES.verificadorBaixar, resultado = ACOES.verificadorResultado;
  function idPerfil(r) { var m = /^perfil:(.+)$/.exec(String(r.id || '')); return m ? m[1] : ''; }

  // painel 🛡️: perfis denunciados, escondidos ou com banner bloqueado entram na mesma lista (só nomes)
  ACOES.filaModeracao = function (r) {
    var res = fila(r), contas = {}, porMotivo = {};
    linhas('Contas').forEach(function (c) { contas[cid(c.id)] = c; });
    linhas('Denuncias').forEach(function (d) { if (String(d.id).indexOf('perfil:') !== 0) return; var m = porMotivo[d.id] = porMotivo[d.id] || {}; m[d.motivo] = (m[d.motivo] || 0) + 1; });
    var perfis = linhas('Perfis').filter(function (x) { return contas[String(x.id)] && (String(x.estado) === 'oculto' || Number(x.denuncias) > 0 || String(x.midiaEstado) === 'bloqueado'); }).map(function (x) {
      var c = contas[String(x.id)], chave = 'perfil:' + c.id, oculto = String(x.estado) === 'oculto';
      return { id: chave, nome: 'Perfil de ' + c.nome, tipo: 'perfil', autor: c.nome, estado: oculto ? 'oculto' : 'publico',
        estadoTexto: oculto ? 'Personalização escondida (' + (x.motivo || 'denúncias') + ')' : String(x.midiaEstado) === 'bloqueado' ? 'No ar · banner bloqueado pelo verificador (' + (x.midiaMotivo || 'imagem imprópria') + ')' : 'No ar',
        motivo: String(x.motivo || ''), denuncias: Number(x.denuncias || 0), motivos: porMotivo[chave] || {}, atualizadoEm: Number(x.atualizadoEm || 0) };
    });
    res.fila = perfis.filter(function (p) { return p.estado === 'oculto'; }).concat(res.fila, perfis.filter(function (p) { return p.estado !== 'oculto'; })).slice(0, 200);
    return res;
  };
  // Liberar = volta a aparecer; Esconder = some para os visitantes; Apagar = volta ao perfil padrão (apaga banner e textos)
  ACOES.moderar = function (r) {
    var id = idPerfil(r); if (!id) return moderar(r);
    var eu = contaDoToken(r.token).conta; if (!ehCriador(eu)) throw erro('Só o criador da Arcádia pode moderar.');
    var alvo = contaDoPerfil(id), lp = linhaPerfil(alvo.id), op = String(r.opcao || ''); if (!lp) throw erro('Esse perfil não tem personalização.');
    if (op === 'restaurar') atualizar('Perfis', lp, { estado: 'publico', motivo: 'liberado pelo criador', denuncias: 0, atualizadoEm: Date.now() });
    else if (op === 'ocultar') atualizar('Perfis', lp, { estado: 'oculto', motivo: 'escondido pelo criador', atualizadoEm: Date.now() });
    else if (op === 'remover') {
      apagarMidia(alvo.id, jsonOu(lp.midia, null)); apagarMidia(alvo.id, jsonOu(lp.midiaPendente, null));
      var mo = molduraDe(lp); apagarMoldura(alvo.id, mo.a); apagarMoldura(alvo.id, mo.p);
      atualizar('Perfis', lp, { dados: '', midia: '', midiaPendente: '', midiaEstado: '', midiaMotivo: '', molduraMidia: '', estado: 'publico', motivo: 'apagado pelo criador', denuncias: 0, atualizadoEm: Date.now() });
    } else throw erro('Ação de moderação inválida.');
    return {};
  };

  // verificador automático: banners novos entram na fila antes dos jogos antigos
  ACOES.verificadorPendentes = function (r) {
    var res = pendentes(r), max = Math.min(Number(r.max) || 20, 50), novos = [];
    linhas('Perfis').forEach(function (x) {
      var v = versaoPendente(x);
      if (String(x.midiaEstado) === 'verificando' && v !== '|') novos.push({ id: 'perfil:' + String(x.id).slice(1), versao: v, tipo: 'perfil' });
    });
    res.pendentes = novos.concat(res.pendentes).slice(0, max);
    return res;
  };
  ACOES.verificadorBaixar = function (r) {
    var id = idPerfil(r); if (!id) return baixarV(r);
    exigirVerificador(r);
    var lp = linhaPerfil(id); if (!lp || versaoPendente(lp) === '|') throw erro('Nada para verificar.');
    var pend = jsonOu(lp.midiaPendente, null), mp = molduraDe(lp).p;
    // banner e moldura vão como "dados": o verificador acha as imagens (data:image) e os vídeos (data:video) sozinho
    return { id: 'perfil:' + id, versao: versaoPendente(lp), tipo: 'perfil', nome: '', descricao: '', capa: '',
      dados: JSON.stringify({ banner: pend ? lerBlob(chaveMidia(id, pend.versao)) || '' : '', moldura: mp ? lerBlob(chaveMoldura(id, mp.versao)) || '' : '' }) };
  };
  ACOES.verificadorResultado = function (r) {
    var id = idPerfil(r); if (!id) return resultado(r);
    exigirVerificador(r);
    var lp = linhaPerfil(id);
    if (!lp || versaoPendente(lp) === '|' || versaoPendente(lp) !== String(r.versao)) return { ignorado: true }; // o dono trocou no meio: verifica a versão nova depois
    var pend = jsonOu(lp.midiaPendente, null), midia = jsonOu(lp.midia, null), mol = molduraDe(lp);
    if (r.ok) {
      var mudOk = { midiaEstado: '', midiaMotivo: '' };
      if (pend) { if (midia && midia.versao !== pend.versao) apagarMidia(id, midia); mudOk.midia = JSON.stringify(pend); mudOk.midiaPendente = ''; }
      if (mol.p) { if (mol.a && mol.a.versao !== mol.p.versao) apagarMoldura(id, mol.a); mudOk.molduraMidia = JSON.stringify({ a: mol.p, p: null }); }
      atualizar('Perfis', lp, mudOk);
      return { estado: 'publico' };
    }
    var motivo = { nudez: 'nudez', gore: 'gore', video: 'vídeo que não deu para conferir' }[String(r.motivo)] || 'imagem imprópria';
    var mud = { midiaEstado: 'bloqueado', midiaMotivo: motivo };
    if (pend) { apagarMidia(id, pend); mud.midiaPendente = ''; if (midia && midia.versao === pend.versao) mud.midia = ''; } // conta com selo: já estava aparecendo e sai agora
    if (mol.p) { apagarMoldura(id, mol.p); mud.molduraMidia = JSON.stringify({ a: mol.a && mol.a.versao === mol.p.versao ? null : mol.a, p: null }); }
    atualizar('Perfis', lp, mud);
    var dono = achar('Contas', 'id', id);
    if (dono) { try { enviarAviso(dono, '🛡️ Uma imagem do seu perfil foi bloqueada', '<p>A verificação automática achou <b>' + motivo + '</b> no banner ou na moldura do seu perfil, e ela não vai aparecer.</p><p>Escolha outra em <b>Meu perfil → Personalizar</b>. Se acha que foi engano, responda este e-mail.</p>'); } catch (err) { console.error(err); } }
    return { estado: 'bloqueado' };
  };
})();

/* ------------------- molduras de perfil do Marketplace (Studio de molduras) -------------------
   O Studio de molduras (studio/molduras.html) cria a moldura já no formato do perfil: PNG de 320x320
   com o meio transparente. Publicada, ela vira um conteúdo do tipo "moldura" e passa pela mesma
   verificação automática dos jogos. Qualquer conta pode usar no perfil: a imagem é copiada para o
   perfil e, se a moldura do Marketplace sair do ar pela moderação, some dos perfis também. */
TIPOS.push('moldura');
var MOLDURA_MK_RE = /^data:image\/(png|webp|gif);base64,[A-Za-z0-9+\/=]+$/;
function lerMolduraMk(txt) {
  var o = jsonOu(txt, null), im = o && String(o.imagem || '');
  return im && MOLDURA_MK_RE.test(im) && im.length <= PERFIL.MAX_MOLDURA ? { imagem: im } : null;
}
// moldura que veio do Marketplace e foi tirada do ar pela moderação (bloqueada, escondida ou removida)
function origemFora(m) { if (!m || !m.origem) return false; var x = moderacaoDe(m.origem); return !!(x && ESCONDIDOS[String(x.estado)]); }

(function () {
  var publicar = ACOES.publicarConteudo, ver = ACOES.verPerfil, midia = ACOES.midiaPerfil;

  ACOES.publicarConteudo = function (r) {
    var tipo = String(r.tipo || 'jogo'), antigo = r.id ? achar('Conteudos', 'id', String(r.id)) : null;
    if (antigo && sim(antigo.ativo) && (antigo.tipo === 'moldura') !== (tipo === 'moldura')) r.id = ''; // não troca um jogo por uma moldura (nem o contrário)
    if (tipo === 'moldura') {
      var o = lerMolduraMk(r.dados);
      if (!o) throw erro('Essa moldura não está no formato certo. Crie ou abra ela no Studio de molduras.');
      r.dados = JSON.stringify({ v: 1, tamanho: 320, imagem: o.imagem }); // só a imagem: nada de código ou texto escondido
    }
    return publicar(r);
  };

  // usar uma moldura do Marketplace no próprio perfil
  ACOES.usarMoldura = function (r) {
    var conta = contaDoToken(r.token).conta, id = String(conta.id), c = conteudoAtivo(r.id);
    if (c.tipo !== 'moldura') throw erro('Isso não é uma moldura.');
    var mod = mapaModeracao(), x = mod[String(c.id)], e = estadoDe(mod, c.id), meu = c.autorEmail === conta.email;
    if (!visivel(c, mod, mapaSelos()) && !meu && !ehCriador(conta)) throw erro(e === 'verificando' ? 'Essa moldura ainda está em verificação automática. Tente de novo daqui a pouco.' : 'Essa moldura saiu do ar.');
    if (ESCONDIDOS[e]) throw erro('Essa moldura saiu do ar.');
    var o = lerMolduraMk(lerBlob('c:' + c.id)); if (!o) throw erro('Essa moldura não existe mais.');
    // já passou pela verificação? então entra no perfil na hora; se não, espera a verificação do perfil
    var aprovada = ehCriador(conta) || !verificadorLigado() || (e === 'publico' && !!(x && x.verificadoEm));
    var lp = linhaPerfil(id), mol = molduraDe(lp), mt = /^data:image\/(png|webp|gif);/.exec(o.imagem);
    if (mol.p && (!mol.a || mol.p.versao !== mol.a.versao)) apagarMoldura(id, mol.p);
    mol.p = null;
    var dm = { versao: String(Date.now()), tipo: mt[1] === 'gif' ? 'gif' : 'imagem', mime: 'image/' + mt[1], tamanho: o.imagem.length, origem: String(c.id) };
    gravarBlob(chaveMoldura(id, dm.versao), o.imagem, Math.ceil(PERFIL.MAX_MOLDURA / BLOCO) + 1);
    if (aprovada) { apagarMoldura(id, mol.a); mol.a = dm; }
    else { mol.p = dm; if (seloDe(conta)) { apagarMoldura(id, mol.a); mol.a = dm; } }
    var p = lp ? limparPerfil(jsonOu(lp.dados, {})) : perfilPadrao(); p.moldura = 'imagem';
    var mud = { dados: JSON.stringify(p), molduraMidia: JSON.stringify(mol), atualizadoEm: Date.now() };
    if (mol.p) { mud.midiaEstado = 'verificando'; mud.midiaMotivo = ''; pedirVerificacao(); }
    else if (lp && String(lp.midiaEstado) === 'verificando' && !jsonOu(lp.midiaPendente, null)) { mud.midiaEstado = ''; mud.midiaMotivo = ''; }
    if (lp) atualizar('Perfis', lp, mud);
    else { var nova = { id: cid(id), midia: '', midiaPendente: '', midiaEstado: '', midiaMotivo: '', estado: 'publico', motivo: '', denuncias: 0, molduraMidia: '' }; for (var k in mud) nova[k] = mud[k]; inserir('Perfis', nova); }
    if (!meu) atualizar('Conteudos', c, { jogadas: Number(c.jogadas || 0) + 1 });
    return { moldura: mol.a, molduraPendente: mol.p, nome: c.nome,
      texto: mol.p && mol.a !== mol.p ? 'A moldura entra no seu perfil assim que passar pela verificação automática.' : 'Pronto! A moldura já está no seu perfil.' };
  };

  // moldura do Marketplace que a moderação tirou do ar some dos perfis de quem visita
  ACOES.verPerfil = function (r) {
    var res = ver(r);
    if (!res.dono && origemFora(res.moldura)) { res.moldura = null; if (res.personalizacao.moldura === 'imagem') res.personalizacao.moldura = 'nenhuma'; }
    return res;
  };
  ACOES.midiaPerfil = function (r) {
    if (r.qual === 'moldura') {
      var lp = linhaPerfil(String(r.id || '')), eu = contaOpcional(r.token), a = lp ? molduraDe(lp).a : null;
      if (a && a.versao === String(r.versao || '') && origemFora(a) && !(eu && String(eu.id) === String(r.id))) throw erro('Banner não encontrado.');
    }
    return midia(r);
  };
})();

/* =========================================================================
   ARCATIX E PLANOS
   Arcatix é a moeda da Arcádia. Por enquanto ela só vem de dois jeitos:
   - jogo com jogadores: 1 jogador jogando 1 hora num jogo seu = 1 Arcatix para você;
   - o dono da Arcádia dá pelo 👑 Painel do dono.
   (Compra com Pix ou cartão: mais para frente.)
   Contra trapaça no tempo jogado:
   - o site só avisa "estou jogando" a cada 5 minutos de jogo de verdade (aba aberta e alguém mexendo);
   - o servidor conta no máximo 5 minutos a cada 5 minutos, um jogo por vez por jogador;
   - contas com menos de 3 dias não contam; o autor jogando o próprio jogo não conta;
   - cada jogador conta no máximo 2 horas por dia em cada jogo.
   Planos (pagos com Arcatix): Pro, Pro Max, Developer Pro, Developer Pro Max.
   - Pro: selo, avatares do Marketplace, moldura de perfil, sem anúncios e vantagens nos jogos;
   - Pro Max: tudo do Pro + selo próprio (imagem pequena, passa pela verificação) e suporte direto
     com o criador do jogo;
   - Developer Pro / Pro Max: mais jogos, mais espaço e vídeos nos jogos (10 ou 50 por mês).
   Nenhum plano pula a verificação de imagens. O dono tem tudo, sem limites.
   Cada conta mostra até 2 selos no nome e no perfil (escolhe em ⭐ Planos).
   ========================================================================= */
TABELAS.Carteira = ['id', 'saldo', 'minutos', 'planos', 'selos', 'seloProprio', 'seloPendente', 'seloEstado', 'videos', 'atualizadoEm', 'testes'];
TABELAS.Extrato = ['id', 'quando', 'tipo', 'valor', 'saldo', 'texto', 'por'];
TABELAS.TempoJogo = ['chave', 'minutos', 'dia'];
var PLANOS = {
  pro:       { nome: 'Pro', emoji: '⭐', cor: 'linear-gradient(135deg,#60a5fa,#a78bfa)', precos: { semana: 50, mes: 100, ano: 950, vitalicio: 5000 } },
  promax:    { nome: 'Pro Max', emoji: '💎', cor: 'linear-gradient(135deg,#fbbf24,#ec4899)', precos: { semana: 200, mes: 500, ano: 3679, vitalicio: 15000 } },
  devpro:    { nome: 'Developer Pro', emoji: '🛠️', cor: 'linear-gradient(135deg,#34d399,#22d3ee)', precos: { semana: 60, mes: 120, ano: 1140, vitalicio: 6000 } },
  devpromax: { nome: 'Developer Pro Max', emoji: '🚀', cor: 'linear-gradient(135deg,#fb923c,#ef4444)', precos: { semana: 240, mes: 600, ano: 4415, vitalicio: 18000 } },
};
var PERIODOS = { semana: 7, mes: 30, ano: 365, vitalicio: 0 };
var NOME_PERIODO = { semana: '1 semana', mes: '1 mês', ano: '1 ano', vitalicio: 'para sempre' };
var ARCATIX = {
  MIN_POR_ARCATIX: 60,      // minutos de jogadores para ganhar 1 Arcatix
  PING_MIN: 5,              // o site avisa a cada 5 minutos de jogo
  LIMITE_DIA_JOGO: 120,     // minutos que cada jogador conta por dia em cada jogo
  CONTA_DIAS: 3,            // contas mais novas que isso não contam
  SELO_MAX: 16000,          // selo próprio: imagem pequena (o site já compacta para 64x64)
  SUPORTE_POR_DIA: 3,       // mensagens de suporte por dia (Pro Max)
};
// Developer: mais jogos, mais espaço e vídeos (tamanho em caracteres do arquivo em base64)
var DEV = {
  devpro:    { jogos: 15, publicacoes: 150, blocos: 200, videosMes: 10, videoMax: 4200000 },   // ~9 MB por jogo, vídeos de ~3 MB
  devpromax: { jogos: 50, publicacoes: 0, blocos: 450, videosMes: 50, videoMax: 16000000 },   // ~20 MB por jogo, vídeos de ~12 MB
};
var SELOS_PLANO = ['promax', 'pro', 'devpromax', 'devpro'];
var EXT_VIDEO_JOGO = /\.(mp4|webm|ogv|mov|m4v)$/i;

function escHtml(t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function diaBR(t) { return new Date((t || Date.now()) - 3 * 3600000).toISOString().slice(0, 10); }
function mesBR(t) { return diaBR(t).slice(0, 7); }
function linhaCarteira(contaId) { return achar('Carteira', 'id', cid(contaId)); }
function garantirCarteira(conta) {
  var l = linhaCarteira(conta.id); if (l) return l;
  inserir('Carteira', { id: cid(conta.id), saldo: 0, minutos: 0, planos: '{}', selos: '', seloProprio: '', seloPendente: '', seloEstado: '', videos: '', atualizadoEm: Date.now(), testes: '' });
  return linhaCarteira(conta.id);
}
function registrarExtrato(conta, tipo, valor, saldo, texto, por) {
  inserir('Extrato', { id: cid(conta.id), quando: Date.now(), tipo: tipo, valor: valor, saldo: saldo, texto: limparTexto(texto, 120), por: por || '' });
}
// planos que estão valendo agora: { pro: { ate: data ou -1 (para sempre), renovar: 'mes'... } }
function planosAtivos(conta, l) {
  var out = {}, agora = Date.now();
  if (ehCriador(conta)) { Object.keys(PLANOS).forEach(function (p) { out[p] = { ate: -1, renovar: '', dono: true }; }); return out; }
  var linha = l === undefined ? linhaCarteira(conta.id) : l, m = linha ? jsonOu(linha.planos, {}) : {};
  Object.keys(m).forEach(function (p) { var x = m[p]; if (PLANOS[p] && x && (Number(x.ate) === -1 || Number(x.ate) > agora)) out[p] = { ate: Number(x.ate), renovar: String(x.renovar || ''), dado: !!x.dado, teste: !!x.teste }; });
  return out;
}
function temPlanoPago(conta, l) { return ehCriador(conta) || Object.keys(planosAtivos(conta, l)).length > 0; }
function nivelDev(conta, l) { if (ehCriador(conta)) return 'dono'; var a = planosAtivos(conta, l); return a.devpromax ? 'devpromax' : a.devpro ? 'devpro' : ''; }
function limiteJogos(c) {
  if (seloDe(c)) return 0; // verificados e o dono: sem limite
  var n = nivelDev(c); return n === 'devpromax' ? DEV.devpromax.jogos : n === 'devpro' ? DEV.devpro.jogos : CONFIG.LIMITE_JOGOS;
}
// selos: 'criador' ou 'verificado' (o de sempre) + um por plano + o selo próprio do Pro Max ("proprio:ID:VERSAO")
function selosDisponiveis(conta, l) {
  var linha = l === undefined ? linhaCarteira(conta.id) : l, d = [], base = seloDe(conta), at = planosAtivos(conta, linha);
  if (base) d.push(base);
  SELOS_PLANO.forEach(function (p) { if (at[p]) d.push(p); });
  var prop = linha ? jsonOu(linha.seloProprio, null) : null;
  if (prop && prop.versao && at.promax) d.push('proprio:' + conta.id + ':' + prop.versao);
  return d;
}
function selosVisiveis(conta, l) {
  var linha = l === undefined ? linhaCarteira(conta.id) : l, d = selosDisponiveis(conta, linha), esc = linha ? jsonOu(linha.selos, null) : null, out = [];
  if (Array.isArray(esc)) esc.forEach(function (s) {
    s = String(s); var achado = s === 'proprio' ? d.filter(function (x) { return x.indexOf('proprio:') === 0; })[0] : (d.indexOf(s) >= 0 ? s : '');
    if (achado && out.indexOf(achado) < 0 && out.length < 2) out.push(achado);
  });
  return out.length ? out : d.slice(0, 2); // sem escolha: o selo de sempre + o melhor plano
}
// selos de todas as contas (por e-mail e por id), guardado 2 min na memória rápida
function mapaSelosVisiveis() {
  if (memo.selosVis) return memo.selosVis;
  var m = null; try { m = JSON.parse(cache().get('selosVis') || 'null'); } catch (e) { m = null; }
  if (!m) {
    m = {}; var cart = {};
    linhas('Carteira').forEach(function (l) { cart[String(l.id)] = l; });
    linhas('Contas').forEach(function (c) { if (!sim(c.verificado)) return; var s = selosVisiveis(c, cart[cid(c.id)] || null); if (s.length) { m['e:' + c.email] = s; m['i:' + c.id] = s; } });
    try { cache().put('selosVis', JSON.stringify(m), 120); } catch (e) {}
  }
  return (memo.selosVis = m);
}
function esquecerSelos() { delete memo.selosVis; try { cache().remove('selosVis'); } catch (e) {} }

/* ---- os selos e planos aparecem em todo lugar onde já aparecia o selo ---- */
(function () {
  var publico0 = publico, meta0 = metaConteudo, cartao0 = cartaoConta, limites0 = limitesDe;
  publico = function (c) {
    var u = publico0(c), l = linhaCarteira(c.id), at = planosAtivos(c, l);
    u.planos = Object.keys(at); u.planosInfo = at;
    u.selos = selosVisiveis(c, l); u.selosDisponiveis = selosDisponiveis(c, l);
    u.arcatix = l ? Number(l.saldo || 0) : 0; u.semAnuncios = temPlanoPago(c, l); u.dono = ehCriador(c);
    return u;
  };
  metaConteudo = function (c, curtidos, selos) { var m = meta0(c, curtidos, selos); m.autorSelos = mapaSelosVisiveis()['e:' + c.autorEmail] || []; return m; };
  cartaoConta = function (c, pres) { var k = cartao0(c, pres); k.selos = mapaSelosVisiveis()['i:' + c.id] || []; return k; };
  limitesDe = function (c) {
    var l = limites0(c), n = nivelDev(c); if (!n || n === 'dono') return l;
    var d = DEV[n]; return { publicacoes: l.publicacoes ? d.publicacoes : 0, blocos: Math.max(l.blocos, d.blocos) };
  };
  limitesTexto = function (c) {
    var l = limitesDe(c), j = limiteJogos(c), mb = Math.round(l.blocos * BLOCO / 1e6);
    return (j ? 'até ' + j + ' jogos' : 'jogos ilimitados') + ', ' + (l.publicacoes ? l.publicacoes + ' publicações' : 'publicações ilimitadas') + ' de até ~' + mb + ' MB cada';
  };
  var perfil0 = ACOES.perfil, ver0 = ACOES.verPerfil;
  ACOES.perfil = function (r) { var res = perfil0(r); res.perfil.selos = mapaSelosVisiveis()['i:' + res.perfil.id] || []; return res; };
  ACOES.verPerfil = function (r) { var res = ver0(r); res.perfil.selos = mapaSelosVisiveis()['i:' + res.perfil.id] || []; return res; };
})();

/* ---- e-mails bonitos dos planos ---- */
function cartaoPlanoHtml(p, info) {
  var P = PLANOS[p], ate = Number(info.ate) === -1 ? 'Para sempre ♾️' : 'Até ' + Utilities.formatDate(new Date(Number(info.ate)), 'America/Sao_Paulo', 'dd/MM/yyyy');
  return '<div style="margin:18px 0;border-radius:18px;padding:22px;background:' + P.cor + ';color:#fff;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.35)">' +
    '<div style="font-size:46px;line-height:1">' + P.emoji + '</div>' +
    '<div style="font-size:12px;letter-spacing:3px;text-transform:uppercase;opacity:.85;margin-top:8px">' + CONFIG.NOME + '</div>' +
    '<div style="font-size:28px;font-weight:900;margin:2px 0 6px">' + P.nome + '</div>' +
    '<div style="display:inline-block;background:rgba(0,0,0,.25);border-radius:99px;padding:5px 14px;font-size:13px;font-weight:700">' + ate + '</div></div>';
}
function beneficiosHtml(p) {
  var b = {
    pro: ['Selo ⭐ Pro no nome e no perfil', 'Avatares do Marketplace e moldura no perfil', 'Sem anúncios', 'Vantagens nos jogos da Arcádia'],
    promax: ['Tudo do Pro', 'Selo 💎 Pro Max e selo próprio com a sua imagem', 'Suporte direto com o criador de cada jogo', 'Muito mais vantagens nos jogos'],
    devpro: ['Até 15 jogos e ~9 MB por jogo', '10 vídeos por mês nos jogos (até 20 s, 720p)', 'Selo 🛠️ Developer Pro', 'Sem anúncios'],
    devpromax: ['Até 50 jogos e ~20 MB por jogo', '50 vídeos por mês nos jogos (até 1 min, HD)', 'Selo 🚀 Developer Pro Max', 'Sem anúncios'],
  }[p] || [];
  return '<ul style="padding-left:20px;margin:10px 0">' + b.map(function (x) { return '<li style="margin:4px 0">' + x + '</li>'; }).join('') + '</ul>';
}
function enviarPlanoEmail(conta, p, info, como, extra) {
  var P = PLANOS[p], titulo = como === 'presente' ? '🎁 Você ganhou o ' + P.nome + '!' : como === 'renovado' ? '🔁 Seu ' + P.nome + ' foi renovado' : como === 'teste' ? '🧪 Seu teste do ' + P.nome + ' começou!' : '🎉 Bem-vindo ao ' + P.nome + '!';
  var corpo = '<p>Oi, <b>' + escHtml(conta.nome) + '</b>!</p>' +
    (como === 'presente' ? '<p>O dono da ' + CONFIG.NOME + ' te deu um presente:</p>' : como === 'teste' ? '<p>Aproveite o teste grátis. Quando ele acabar, você pode pegar o plano com Arcatix em ⭐ Planos.</p>' : como === 'renovado' ? '<p>Seu plano continua valendo. Os Arcatix da renovação saíram do seu saldo.</p>' : '<p>Sua compra deu certo. Aproveite!</p>') +
    cartaoPlanoHtml(p, info) + (extra ? '<p style="background:#2a1a4a;border-radius:12px;padding:12px 14px;margin:12px 0"><i>"' + escHtml(extra) + '"</i></p>' : '') + '<p><b>O que você ganhou:</b></p>' + beneficiosHtml(p) +
    '<p style="text-align:center;margin-top:20px"><a href="' + CONFIG.SITE + '" style="display:inline-block;background:#8b5cf6;color:#fff;text-decoration:none;padding:12px 22px;border-radius:12px;font-weight:800">Abrir a ' + CONFIG.NOME + '</a></p>';
  enviar(conta.email, titulo + ' · ' + CONFIG.NOME, moldura(titulo, corpo));
}
function enviarArcatixEmail(conta, valor, saldo, motivo) {
  var titulo = '🪙 Você ganhou ' + valor + ' Arcatix!';
  var corpo = '<p>Oi, <b>' + escHtml(conta.nome) + '</b>!</p><p>O dono da ' + CONFIG.NOME + ' te deu Arcatix.</p>' +
    '<div style="margin:18px 0;border-radius:18px;padding:22px;background:linear-gradient(135deg,#f59e0b,#8b5cf6);color:#fff;text-align:center"><div style="font-size:44px">🪙</div><div style="font-size:30px;font-weight:900">+' + valor + ' Arcatix</div><div style="opacity:.9">Saldo agora: ' + saldo + '</div></div>' +
    (motivo ? '<p style="background:#2a1a4a;border-radius:12px;padding:12px 14px"><i>"' + escHtml(motivo) + '"</i></p>' : '') + '<p>Use em <b>⭐ Planos</b> no site para pegar o Pro, o Pro Max ou os planos Developer.</p>';
  enviar(conta.email, titulo + ' · ' + CONFIG.NOME, moldura(titulo, corpo));
}
function textoParaHtml(t) { return escHtml(t).replace(/\r?\n/g, '<br>'); }

/* ---- carteira, compra e renovação ---- */
function resumoCarteira(conta) {
  var l = linhaCarteira(conta.id), at = planosAtivos(conta, l), vids = l ? jsonOu(l.videos, {}) : {}, n = nivelDev(conta, l);
  var extrato = linhas('Extrato').filter(function (x) { return x.id === cid(conta.id); }).slice(-40).reverse()
    .map(function (x) { return { quando: Number(x.quando), tipo: x.tipo, valor: Number(x.valor), saldo: Number(x.saldo), texto: x.texto }; });
  return {
    saldo: l ? Number(l.saldo || 0) : 0, minutos: l ? Number(l.minutos || 0) : 0, minPorArcatix: ARCATIX.MIN_POR_ARCATIX,
    planos: at, precos: Object.keys(PLANOS).reduce(function (o, p) { o[p] = PLANOS[p].precos; return o; }, {}),
    selos: selosVisiveis(conta, l), selosDisponiveis: selosDisponiveis(conta, l), escolhidos: l ? (jsonOu(l.selos, null) || []) : [],
    seloProprio: l ? jsonOu(l.seloProprio, null) : null, seloPendente: l ? jsonOu(l.seloPendente, null) : null, seloEstado: l ? String(l.seloEstado || '') : '',
    videos: { usados: vids.mes === mesBR() ? Number(vids.n || 0) : 0, limite: n === 'dono' ? 0 : n ? DEV[n].videosMes : 0, nivel: n },
    extrato: extrato, dono: ehCriador(conta), semAnuncios: temPlanoPago(conta, l), usuario: publico(conta), testes: infoTestes(conta, l),
  };
}
ACOES.minhaCarteira = function (r) { return resumoCarteira(contaDoToken(r.token).conta); };
ACOES.comprarPlano = function (r) {
  var conta = contaDoToken(r.token).conta, p = String(r.plano || ''), per = String(r.periodo || '');
  if (!PLANOS[p] || !(per in PERIODOS)) throw erro('Plano inválido.');
  if (ehCriador(conta)) throw erro('Você é o dono: já tem todos os planos, para sempre.');
  var P = PLANOS[p], preco = P.precos[per], l = garantirCarteira(conta), saldo = Number(l.saldo || 0), agora = Date.now();
  if (saldo < preco) throw erro('Faltam ' + (preco - saldo) + ' Arcatix para o ' + P.nome + ' (' + NOME_PERIODO[per] + ').');
  var planos = jsonOu(l.planos, {}), atual = planos[p];
  if (atual && Number(atual.ate) === -1) throw erro('Você já tem o ' + P.nome + ' para sempre.');
  var base = atual && Number(atual.ate) > agora ? Number(atual.ate) : agora;
  if (atual && atual.teste) base = Math.max(agora, Math.min(base, agora)); // compra durante o teste: o plano pago começa agora (o resto do teste não soma)
  planos[p] = { ate: per === 'vitalicio' ? -1 : base + PERIODOS[per] * 86400000, renovar: per === 'vitalicio' ? '' : per, desde: (atual && atual.desde) || agora };
  atualizar('Carteira', l, { saldo: saldo - preco, planos: JSON.stringify(planos), atualizadoEm: agora });
  registrarExtrato(conta, 'compra', -preco, saldo - preco, 'Plano ' + P.nome + ' (' + NOME_PERIODO[per] + ')');
  esquecerSelos();
  try { enviarPlanoEmail(conta, p, planos[p], 'compra'); } catch (e) { console.error(e); }
  var res = resumoCarteira(conta); res.texto = 'Pronto! Você agora tem o ' + P.nome + '.'; return res;
};
// liga ou desliga a renovação automática (desconta do saldo de Arcatix quando o plano vence)
ACOES.renovacaoPlano = function (r) {
  var conta = contaDoToken(r.token).conta, p = String(r.plano || ''), l = linhaCarteira(conta.id), planos = l ? jsonOu(l.planos, {}) : {};
  if (!planos[p] || Number(planos[p].ate) === -1) throw erro('Esse plano não tem renovação.');
  var per = String(r.periodo || ''); if (r.ligar && !(per in PERIODOS && per !== 'vitalicio')) per = planos[p].ultimo || 'mes';
  if (planos[p].renovar) planos[p].ultimo = planos[p].renovar;
  planos[p].renovar = r.ligar ? per : ''; planos[p].avisado = '';
  atualizar('Carteira', l, { planos: JSON.stringify(planos), atualizadoEm: Date.now() });
  return resumoCarteira(conta);
};
// roda de hora em hora (configurar cria o acionador): renova planos que vencem, ou avisa se faltar saldo
function renovarPlanos() {
  var lock = LockService.getScriptLock(); if (!lock.tryLock(60000)) return;
  try {
    novoPedido();
    var agora = Date.now(), contas = {};
    linhas('Contas').forEach(function (c) { contas[cid(c.id)] = c; });
    linhas('Carteira').forEach(function (l) {
      var c = contas[String(l.id)]; if (!c) return;
      var planos = jsonOu(l.planos, {}), saldo = Number(l.saldo || 0), mudou = false;
      Object.keys(planos).forEach(function (p) {
        var x = planos[p], ate = Number(x && x.ate); if (!PLANOS[p] || !x || ate === -1 || ate > agora + 3600000) return;
        if (!x.renovar || !PERIODOS[x.renovar]) return;
        if (ate < agora - 86400000) { x.renovar = ''; mudou = true; return; } // venceu faz mais de um dia: para de tentar
        var preco = PLANOS[p].precos[x.renovar];
        if (saldo >= preco) {
          saldo -= preco; x.ate = Math.max(ate, agora) + PERIODOS[x.renovar] * 86400000; x.avisado = ''; mudou = true;
          registrarExtrato(c, 'renovacao', -preco, saldo, 'Renovação do ' + PLANOS[p].nome + ' (' + NOME_PERIODO[x.renovar] + ')');
          try { enviarPlanoEmail(c, p, x, 'renovado'); } catch (e) { console.error(e); }
        } else if (!x.avisado) {
          x.avisado = agora; mudou = true;
          avisarNoSite(c.id, 'plano-sem-saldo', { plano: p, falta: preco - saldo });
          try { enviarAviso(c, '⚠️ Seu ' + PLANOS[p].nome + ' vai acabar', '<p>Seu plano <b>' + PLANOS[p].nome + '</b> vence em breve e faltam <b>' + (preco - saldo) + ' Arcatix</b> para renovar.</p><p>Ganhe Arcatix com jogos seus que tenham jogadores: cada jogador jogando 1 hora dá 1 Arcatix.</p>'); } catch (e) { console.error(e); }
        }
      });
      if (mudou) atualizar('Carteira', l, { saldo: saldo, planos: JSON.stringify(planos), atualizadoEm: agora });
    });
    esquecerSelos();
  } finally { lock.releaseLock(); }
}

/* ---- teste grátis: Pro e Developer Pro 7 dias; Pro Max e Developer Pro Max 3 dias.
   Cada conta testa no máximo 2 planos na vida, um de cada vez, e não testa o mesmo plano duas vezes. ---- */
var TESTE = { DIAS: { pro: 7, devpro: 7, promax: 3, devpromax: 3 }, MAX: 2 };
function infoTestes(conta, l) {
  var usados = l ? (jsonOu(l.testes, null) || []) : [], at = planosAtivos(conta, l), ativo = Object.keys(at).filter(function (p) { return at[p].teste; })[0] || '';
  if (!Array.isArray(usados)) usados = [];
  return { usados: usados.map(function (x) { return x.plano; }), restantes: Math.max(0, TESTE.MAX - usados.length), ativo: ativo, dias: TESTE.DIAS };
}
ACOES.testarPlano = function (r) {
  var conta = contaDoToken(r.token).conta, p = String(r.plano || '');
  if (!PLANOS[p]) throw erro('Plano inválido.');
  if (ehCriador(conta)) throw erro('Você é o dono: já tem todos os planos.');
  var l = garantirCarteira(conta), t = infoTestes(conta, l), at = planosAtivos(conta, l);
  if (at[p]) throw erro('Você já tem o ' + PLANOS[p].nome + '.');
  if (t.usados.indexOf(p) >= 0) throw erro('Você já testou o ' + PLANOS[p].nome + '.');
  if (t.restantes < 1) throw erro('Você já usou os ' + TESTE.MAX + ' testes grátis da sua conta.');
  if (t.ativo) throw erro('Você já está testando o ' + PLANOS[t.ativo].nome + '. Um teste de cada vez.');
  var agora = Date.now(), planos = jsonOu(l.planos, {}), usados = jsonOu(l.testes, null) || [];
  planos[p] = { ate: agora + TESTE.DIAS[p] * 86400000, renovar: '', teste: true, desde: agora };
  usados.push({ plano: p, inicio: agora });
  atualizar('Carteira', l, { planos: JSON.stringify(planos), testes: JSON.stringify(usados), atualizadoEm: agora });
  registrarExtrato(conta, 'teste', 0, Number(l.saldo || 0), 'Teste grátis do ' + PLANOS[p].nome + ' (' + TESTE.DIAS[p] + ' dias)');
  esquecerSelos();
  try { enviarPlanoEmail(conta, p, planos[p], 'teste'); } catch (e) { console.error(e); }
  var res = resumoCarteira(conta); res.texto = 'Seu teste do ' + PLANOS[p].nome + ' começou! Vale por ' + TESTE.DIAS[p] + ' dias.'; return res;
};

/* ---- ganhar Arcatix: tempo de jogadores nos seus jogos ---- */
ACOES.tempoJogo = function (r) {
  var conta = contaDoToken(r.token).conta, c = conteudoAtivo(r.id), agora = Date.now();
  if (c.tipo !== 'jogo') return { contou: false, motivo: 'tipo' };
  if (c.autorEmail === conta.email) return { contou: false, motivo: 'seu jogo' };
  if (agora - Number(conta.criadoEm || agora) < ARCATIX.CONTA_DIAS * 86400000) return { contou: false, motivo: 'conta nova' };
  var chave = 'tj:' + conta.id, ant = null; try { ant = JSON.parse(cache().get(chave) || 'null'); } catch (e) { ant = null; }
  var minutos = 0;
  if (ant && ant.id === String(c.id)) {
    var dt = agora - Number(ant.t);
    if (dt < (ARCATIX.PING_MIN - 0.5) * 60000) return { contou: false, motivo: 'cedo' }; // aviso antes da hora: ignora (e não reinicia)
    if (dt <= 60 * 60000) minutos = ARCATIX.PING_MIN;
  }
  cache().put(chave, JSON.stringify({ id: String(c.id), t: agora }), 3600); // um jogo por vez: outro jogo reinicia a contagem
  if (!minutos) return { contou: false, motivo: 'inicio' };
  return comFila(5000, function () {
    var dia = diaBR(agora), k = conta.id + ':' + c.id + ':' + dia, t = achar('TempoJogo', 'chave', k), ja = t ? Number(t.minutos || 0) : 0;
    if (ja >= ARCATIX.LIMITE_DIA_JOGO) return { contou: false, motivo: 'limite do dia' };
    var conta2 = Math.min(minutos, ARCATIX.LIMITE_DIA_JOGO - ja);
    if (t) atualizar('TempoJogo', t, { minutos: ja + conta2 }); else inserir('TempoJogo', { chave: k, minutos: conta2, dia: dia });
    var autor = achar('Contas', 'email', c.autorEmail); if (!autor) return { contou: false, motivo: 'sem autor' };
    var l = garantirCarteira(autor), total = Number(l.minutos || 0) + conta2, ganhou = Math.floor(total / ARCATIX.MIN_POR_ARCATIX);
    var mud = { minutos: total % ARCATIX.MIN_POR_ARCATIX, atualizadoEm: agora };
    if (ganhou) { mud.saldo = Number(l.saldo || 0) + ganhou; registrarExtrato(autor, 'jogo', ganhou, mud.saldo, 'Jogadores em ' + c.nome); }
    atualizar('Carteira', l, mud);
    return { contou: true, minutos: conta2 };
  });
};

/* ---- selos: escolher até 2 e o selo próprio do Pro Max ---- */
ACOES.escolherSelos = function (r) {
  var conta = contaDoToken(r.token).conta, l = garantirCarteira(conta), d = selosDisponiveis(conta, l);
  var lista = (Array.isArray(r.selos) ? r.selos : []).map(String).filter(function (s, i, a) { return a.indexOf(s) === i; });
  if (lista.length > 2) throw erro('Escolha no máximo 2 selos.');
  lista.forEach(function (s) { var ok = s === 'proprio' ? d.some(function (x) { return x.indexOf('proprio:') === 0; }) : d.indexOf(s) >= 0; if (!ok) throw erro('Você não tem esse selo.'); });
  atualizar('Carteira', l, { selos: JSON.stringify(lista), atualizadoEm: Date.now() });
  esquecerSelos();
  return resumoCarteira(conta);
};
function chaveSelo(contaId, versao) { return 'selo:' + contaId + ':' + versao; }
ACOES.enviarSelo = function (r) {
  var conta = contaDoToken(r.token).conta, l = garantirCarteira(conta), at = planosAtivos(conta, l), img = String(r.imagem || '');
  if (!at.promax) throw erro('O selo próprio é um benefício do Pro Max.');
  var prop = jsonOu(l.seloProprio, null), pend = jsonOu(l.seloPendente, null);
  if (!img) { // tirar o selo próprio
    if (prop) apagarBlob(chaveSelo(conta.id, prop.versao)); if (pend) apagarBlob(chaveSelo(conta.id, pend.versao));
    atualizar('Carteira', l, { seloProprio: '', seloPendente: '', seloEstado: '', atualizadoEm: Date.now() }); esquecerSelos();
    return resumoCarteira(conta);
  }
  if (!/^data:image\/(png|webp);base64,[A-Za-z0-9+\/=]+$/.test(img)) throw erro('Use uma imagem PNG ou WebP.');
  if (img.length > ARCATIX.SELO_MAX) throw erro('Imagem grande demais para um selo.');
  if (pend) apagarBlob(chaveSelo(conta.id, pend.versao));
  var d = { versao: String(Date.now()) };
  gravarBlob(chaveSelo(conta.id, d.versao), img, 1);
  if (ehCriador(conta) || !verificadorLigado()) {
    if (prop) apagarBlob(chaveSelo(conta.id, prop.versao));
    atualizar('Carteira', l, { seloProprio: JSON.stringify(d), seloPendente: '', seloEstado: '', atualizadoEm: Date.now() });
  } else {
    atualizar('Carteira', l, { seloPendente: JSON.stringify(d), seloEstado: 'verificando', atualizadoEm: Date.now() });
    pedirVerificacao();
  }
  esquecerSelos();
  var res = resumoCarteira(conta); res.texto = res.seloEstado === 'verificando' ? 'Seu selo entra assim que passar pela verificação automática.' : 'Pronto! Seu selo próprio já aparece.'; return res;
};
// a imagem do selo próprio (o site guarda depois de baixar)
ACOES.seloImagem = function (r) {
  var id = String(r.id || ''), v = String(r.versao || ''), l = linhaCarteira(id), prop = l ? jsonOu(l.seloProprio, null) : null;
  var pend = l ? jsonOu(l.seloPendente, null) : null, eu = contaOpcional(r.token), dono = !!eu && String(eu.id) === id;
  if (!((prop && prop.versao === v) || (dono && pend && pend.versao === v))) throw erro('Selo não encontrado.');
  var img = lerBlob(chaveSelo(id, v)); if (!img) throw erro('Selo não encontrado.');
  return { imagem: img, versao: v };
};
// verificador automático: o selo próprio passa pela mesma verificação dos banners de perfil
(function () {
  var pendentes = ACOES.verificadorPendentes, baixarV = ACOES.verificadorBaixar, resultado = ACOES.verificadorResultado;
  function idSelo(r) { var m = /^selo:(.+)$/.exec(String(r.id || '')); return m ? m[1] : ''; }
  ACOES.verificadorPendentes = function (r) {
    var res = pendentes(r), max = Math.min(Number(r.max) || 20, 50), novos = [];
    linhas('Carteira').forEach(function (l) { var p = jsonOu(l.seloPendente, null); if (String(l.seloEstado) === 'verificando' && p) novos.push({ id: 'selo:' + String(l.id).slice(1), versao: p.versao, tipo: 'perfil' }); });
    res.pendentes = novos.concat(res.pendentes || []).slice(0, max);
    return res;
  };
  ACOES.verificadorBaixar = function (r) {
    var id = idSelo(r); if (!id) return baixarV(r);
    exigirVerificador(r);
    var l = linhaCarteira(id), p = l ? jsonOu(l.seloPendente, null) : null; if (!p) throw erro('Nada para verificar.');
    return { id: 'selo:' + id, versao: p.versao, tipo: 'perfil', nome: '', descricao: '', capa: '', dados: JSON.stringify({ selo: lerBlob(chaveSelo(id, p.versao)) || '' }) };
  };
  ACOES.verificadorResultado = function (r) {
    var id = idSelo(r); if (!id) return resultado(r);
    exigirVerificador(r);
    var l = linhaCarteira(id), p = l ? jsonOu(l.seloPendente, null) : null;
    if (!p || p.versao !== String(r.versao)) return { ignorado: true };
    if (r.ok) {
      var prop = jsonOu(l.seloProprio, null); if (prop) apagarBlob(chaveSelo(id, prop.versao));
      atualizar('Carteira', l, { seloProprio: JSON.stringify(p), seloPendente: '', seloEstado: '' }); esquecerSelos();
      return { estado: 'publico' };
    }
    apagarBlob(chaveSelo(id, p.versao));
    atualizar('Carteira', l, { seloPendente: '', seloEstado: 'bloqueado' });
    var dono = achar('Contas', 'id', id);
    if (dono) { try { enviarAviso(dono, '🛡️ Seu selo próprio foi bloqueado', '<p>A verificação automática achou algo proibido na imagem do seu selo, e ela não vai aparecer. Escolha outra em <b>⭐ Planos</b>.</p>'); } catch (e) { console.error(e); } }
    return { estado: 'bloqueado' };
  };
})();

/* ---- vídeos nos jogos (Developer Pro: 10 por mês; Developer Pro Max: 50 por mês) ---- */
function videosDoJogo(dados) {
  var o = null; try { o = typeof dados === 'string' ? JSON.parse(dados) : dados; } catch (e) { o = null; }
  var a = o && o.arquivos, out = []; if (!o || typeof o !== 'object') return out;
  // projetos de arquivos: arquivos .mp4/.webm/... do projeto
  if (a && typeof a === 'object') Object.keys(a).forEach(function (n) { var f = a[n]; if (f && f.b64 && EXT_VIDEO_JOGO.test(n)) out.push({ nome: n, tam: String(f.conteudo || '').length }); });
  // jogos 3D (cenas): vídeo enviado do aparelho fica dentro da cena como data:video (VideoFrame.Video, por exemplo)
  var vistos = {};
  (function andar(x, prof) {
    if (prof > 60 || x == null) return;
    if (typeof x === 'string') {
      if (x.length > 200 && /^data:video\/[\w.+-]+;base64,/.test(x.slice(0, 60))) {
        var id = 'cena:' + x.length + ':' + sha256(x.slice(0, 3000) + x.slice(-3000)).slice(0, 16);
        if (!vistos[id]) { vistos[id] = 1; out.push({ nome: id, tam: x.length - x.indexOf(',') - 1 }); }
      }
      return;
    }
    if (typeof x !== 'object') return;
    if (x === a) return; // os arquivos já foram contados acima
    if (Array.isArray(x)) { for (var i = 0; i < x.length; i++) andar(x[i], prof + 1); return; }
    for (var k in x) andar(x[k], prof + 1);
  })(o, 0);
  return out;
}
(function () {
  var publicar = ACOES.publicarConteudo;
  ACOES.publicarConteudo = function (r) {
    var conta = contaDoToken(r.token).conta, vids = videosDoJogo(r.dados), novos = [];
    if (vids.length) {
      var antigo = r.id ? achar('Conteudos', 'id', String(r.id)) : null, ja = {};
      if (antigo && antigo.autorEmail === conta.email && sim(antigo.ativo)) videosDoJogo(lerBlob('c:' + antigo.id)).forEach(function (v) { ja[v.nome + ':' + v.tam] = 1; });
      novos = vids.filter(function (v) { return !ja[v.nome + ':' + v.tam]; });
    }
    var n = novos.length ? nivelDev(conta) : '', l = null, vm = null;
    if (novos.length && n !== 'dono') {
      if (!n) throw erro('Vídeos nos jogos são um benefício dos planos Developer Pro e Developer Pro Max (veja ⭐ Planos).');
      var lim = DEV[n];
      novos.forEach(function (v) { if (v.tam > lim.videoMax) throw erro('O vídeo "' + v.nome + '" é grande demais para o seu plano. Importe pelo Studio, que ajusta o tamanho.'); });
      l = garantirCarteira(conta); vm = jsonOu(l.videos, {}); var usados = vm.mes === mesBR() ? Number(vm.n || 0) : 0;
      if (usados + novos.length > lim.videosMes) throw erro('Seu plano deixa ' + lim.videosMes + ' vídeos por mês e você já usou ' + usados + '. Este jogo tem ' + novos.length + ' vídeo(s) novo(s).');
      vm = { mes: mesBR(), n: usados + novos.length };
    }
    var res = publicar(r);
    if (l && vm) atualizar('Carteira', l, { videos: JSON.stringify(vm), atualizadoEm: Date.now() });
    return res;
  };
})();

/* ---- benefícios do Pro: moldura de imagem no perfil ---- */
(function () {
  var usar = ACOES.usarMoldura, salvar = ACOES.salvarPerfil;
  function exigirPro(conta) { var a = planosAtivos(conta); if (!(a.pro || a.promax)) throw erro('Molduras de imagem no perfil são um benefício do plano Pro (veja ⭐ Planos).'); }
  ACOES.usarMoldura = function (r) { exigirPro(contaDoToken(r.token).conta); return usar(r); };
  ACOES.salvarPerfil = function (r) { if (typeof r.molduraMidia === 'string' && r.molduraMidia) exigirPro(contaDoToken(r.token).conta); return salvar(r); };
})();

/* ---- Pro Max: suporte direto com o criador do jogo ---- */
ACOES.suporteCriador = function (r) {
  var conta = contaDoToken(r.token).conta, a = planosAtivos(conta), c = conteudoAtivo(r.id), texto = ArcadiaFiltro.censurar(limparTexto(r.texto, 1500));
  if (!a.promax) throw erro('O suporte direto com o criador é um benefício do Pro Max.');
  if (texto.length < 5) throw erro('Escreva a sua mensagem.');
  if (c.autorEmail === conta.email) throw erro('Esse jogo é seu 🙂');
  var k = 'sup:' + conta.id + ':' + diaBR(), n = Number(cache().get(k) || 0);
  if (n >= ARCATIX.SUPORTE_POR_DIA) throw erro('Você já mandou ' + ARCATIX.SUPORTE_POR_DIA + ' mensagens de suporte hoje. Tente amanhã.');
  var autor = achar('Contas', 'email', c.autorEmail); if (!autor) throw erro('Não achei o criador desse jogo.');
  var titulo = '💎 Suporte Pro Max: ' + c.nome;
  MailApp.sendEmail({ to: autor.email, replyTo: conta.email, name: CONFIG.NOME, subject: titulo + ' · ' + CONFIG.NOME, body: texto,
    htmlBody: moldura(titulo, '<p>Oi, <b>' + escHtml(autor.nome) + '</b>! Um jogador <b>Pro Max</b> mandou uma mensagem sobre o seu jogo <b>' + escHtml(c.nome) + '</b>:</p>' +
      '<div style="background:#2a1a4a;border-radius:12px;padding:14px;margin:12px 0">' + textoParaHtml(texto) + '</div><p>De: <b>' + escHtml(conta.nome) + '</b>. Responda este e-mail para falar direto com ele.</p>') });
  cache().put(k, String(n + 1), 21600);
  return { texto: 'Mensagem enviada! O criador responde no seu e-mail.' };
};

/* ---- 👑 Painel do dono ---- */
function exigirDono(r) { var eu = contaDoToken(r.token).conta; if (!ehCriador(eu)) throw erro('Só o dono da Arcádia pode fazer isso.'); return eu; }
function contaAlvo(id) { var c = achar('Contas', 'id', String(id || '')); if (!c || !sim(c.verificado)) throw erro('Conta não encontrada.'); return c; }
function cartaoDono(c, cart) {
  var l = cart ? cart[cid(c.id)] || null : linhaCarteira(c.id), at = planosAtivos(c, l);
  return { id: String(c.id), nome: c.nome, email: c.email, foto: String(c.foto || ''), selo: seloDe(c), selos: selosVisiveis(c, l), codigo: codigoAmigo(c.id),
    criadoEm: Number(c.criadoEm), ultimoAcesso: Number(c.ultimoAcesso || 0), saldo: l ? Number(l.saldo || 0) : 0, planos: at, dono: ehCriador(c) };
}
ACOES.donoContas = function (r) {
  exigirDono(r);
  var q = normalizarTexto(String(r.q || ''), true).trim(), cart = {};
  linhas('Carteira').forEach(function (l) { cart[String(l.id)] = l; });
  var l = linhas('Contas').filter(function (c) { return sim(c.verificado) && (!q || normalizarTexto(c.nome + ' ' + c.email + ' ' + codigoAmigo(c.id), true).indexOf(q) >= 0); });
  l.sort(function (a, b) { return Number(b.ultimoAcesso || 0) - Number(a.ultimoAcesso || 0); });
  var total = { contas: 0, arcatix: 0, planos: {} };
  linhas('Contas').forEach(function (c) { if (!sim(c.verificado) || ehCriador(c)) return; total.contas++; var cl = cart[cid(c.id)] || null; total.arcatix += cl ? Number(cl.saldo || 0) : 0; Object.keys(planosAtivos(c, cl)).forEach(function (p) { total.planos[p] = (total.planos[p] || 0) + 1; }); });
  var cota = 0; try { cota = MailApp.getRemainingDailyQuota(); } catch (e) {}
  return { contas: l.slice(0, 40).map(function (c) { return cartaoDono(c, cart); }), total: total, emailsHoje: cota, nomes: Object.keys(PLANOS).reduce(function (o, p) { o[p] = PLANOS[p].nome; return o; }, {}) };
};
ACOES.donoExtrato = function (r) {
  exigirDono(r); var c = contaAlvo(r.id);
  return { conta: cartaoDono(c), extrato: linhas('Extrato').filter(function (x) { return x.id === cid(c.id); }).slice(-60).reverse()
    .map(function (x) { return { quando: Number(x.quando), tipo: x.tipo, valor: Number(x.valor), saldo: Number(x.saldo), texto: x.texto }; }) };
};
// dar um plano por X dias (ou para sempre); a pessoa recebe um e-mail bonito
ACOES.donoDarPlano = function (r) {
  var eu = exigirDono(r), c = contaAlvo(r.id), p = String(r.plano || ''); if (!PLANOS[p]) throw erro('Plano inválido.');
  if (ehCriador(c)) throw erro('Essa conta já tem tudo.');
  var dias = Math.floor(Number(r.dias) || 0), sempre = !!r.vitalicio; if (!sempre && (dias < 1 || dias > 36500)) throw erro('Escolha de 1 a 36500 dias, ou "para sempre".');
  var l = garantirCarteira(c), planos = jsonOu(l.planos, {}), atual = planos[p], agora = Date.now();
  var base = atual && Number(atual.ate) > agora ? Number(atual.ate) : agora;
  planos[p] = { ate: sempre ? -1 : (atual && Number(atual.ate) === -1 ? -1 : base + dias * 86400000), renovar: '', dado: true, desde: (atual && atual.desde) || agora };
  atualizar('Carteira', l, { planos: JSON.stringify(planos), atualizadoEm: agora });
  registrarExtrato(c, 'presente', 0, Number(l.saldo || 0), PLANOS[p].nome + ' de presente (' + (sempre ? 'para sempre' : dias + ' dias') + ')', eu.email);
  esquecerSelos();
  var mail = r.email !== false; if (mail) { try { enviarPlanoEmail(c, p, planos[p], 'presente', limparTexto(r.mensagem, 300)); } catch (e) { console.error(e); mail = false; } }
  return { conta: cartaoDono(c), email: mail };
};
ACOES.donoTirarPlano = function (r) {
  var eu = exigirDono(r), c = contaAlvo(r.id), p = String(r.plano || ''), l = linhaCarteira(c.id), planos = l ? jsonOu(l.planos, {}) : {};
  if (!planos[p]) throw erro('Essa conta não tem esse plano.');
  delete planos[p];
  atualizar('Carteira', l, { planos: JSON.stringify(planos), atualizadoEm: Date.now() });
  registrarExtrato(c, 'tirado', 0, Number(l.saldo || 0), PLANOS[p].nome + ' tirado pelo dono', eu.email);
  esquecerSelos();
  return { conta: cartaoDono(c) };
};
// dar (ou tirar, com valor negativo) Arcatix
ACOES.donoArcatix = function (r) {
  var eu = exigirDono(r), c = contaAlvo(r.id), v = Math.trunc(Number(r.valor) || 0);
  if (!v || Math.abs(v) > 1000000) throw erro('Valor inválido.');
  var l = garantirCarteira(c), saldo = Math.max(0, Number(l.saldo || 0) + v), motivo = limparTexto(r.motivo, 200);
  atualizar('Carteira', l, { saldo: saldo, atualizadoEm: Date.now() });
  registrarExtrato(c, v > 0 ? 'presente' : 'tirado', v, saldo, (v > 0 ? 'Presente do dono' : 'Tirado pelo dono') + (motivo ? ': ' + motivo : ''), eu.email);
  var mail = v > 0 && r.email !== false; if (mail) { try { enviarArcatixEmail(c, v, saldo, motivo); } catch (e) { console.error(e); mail = false; } }
  return { conta: cartaoDono(c), email: mail };
};
// mandar uma mensagem direto para o e-mail da pessoa
ACOES.donoMensagem = function (r) {
  exigirDono(r); var c = contaAlvo(r.id), assunto = limparTexto(r.assunto, 100), texto = String(r.texto || '').trim().slice(0, 4000);
  if (assunto.length < 2 || texto.length < 2) throw erro('Escreva o assunto e a mensagem.');
  try { if (MailApp.getRemainingDailyQuota() < 1) throw erro('Acabou a cota de e-mails de hoje do Gmail. Tente amanhã.'); } catch (e) { if (e.publico) throw e; }
  enviarAviso(c, '📬 ' + escHtml(assunto), '<p>Uma mensagem do dono da ' + CONFIG.NOME + ':</p><div style="background:#2a1a4a;border-radius:12px;padding:14px;margin:12px 0">' + textoParaHtml(texto) + '</div>');
  return { texto: 'Mensagem enviada para ' + c.nome + '.' };
};

/* ---- planilha: tabelas novas, acionador de renovação e limpeza ---- */
for (var semFilaArc in { minhaCarteira: 1, seloImagem: 1, tempoJogo: 1 }) SEM_FILA[semFilaArc] = 1;
(function () {
  var conf = configurar, limpar = limparVencidos;
  configurar = function () {
    conf();
    var tem = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'renovarPlanos'; });
    if (!tem) ScriptApp.newTrigger('renovarPlanos').timeBased().everyHours(1).create();
  };
  limparVencidos = function () {
    limpar();
    var lock = LockService.getScriptLock(); if (!lock.tryLock(60000)) return;
    try {
      novoPedido();
      var sh = aba('TempoJogo'), cab = TABELAS.TempoJogo, n = sh.getLastRow(); if (n < 2) return;
      var v = sh.getRange(2, 1, n - 1, cab.length).getValues(), ontem = diaBR(Date.now() - 86400000);
      var fica = v.filter(function (x) { return String(x[2]) >= ontem; });
      if (fica.length === v.length) return;
      sh.getRange(2, 1, n - 1, cab.length).clearContent();
      if (fica.length) sh.getRange(2, 1, fica.length, cab.length).setValues(fica);
    } finally { lock.releaseLock(); }
  };
})();

/* ---------------------------- visuais da Arcádia (Pro e Pro Max) ----------------------------
   O visual de cada pessoa (fundo, cores, ícones, plugins) fica no aparelho e na nuvem dela.
   Pro Max publica e usa visuais do Marketplace (tipo "visual"). Visual publicado passa pela
   mesma verificação automática dos jogos (imagens e vídeo de fundo). Só entram campos conhecidos:
   nada de código. */
TIPOS.push('visual');
var VISUAL = {
  FUNDOS: ['padrao', 'preset', 'cor', 'imagem', 'video'], PRESETS: ['aurora', 'galaxia', 'por-do-sol', 'oceano', 'floresta', 'neon', 'lava', 'doce', 'mono', 'arcade'],
  FONTES: ['padrao', 'grotesk', 'pixel', 'mono', 'serif', 'arredondada'], ICONES: ['padrao', 'neon', 'retro', 'fofo', 'minimal', 'espacial'],
  PARTICULAS: ['nenhuma', 'estrelas', 'neve', 'vagalumes', 'bolhas', 'confete'], CORES: ['accent', 'accent2', 'bg', 'surface', 'text'],
  PLUGINS: ['pesquisa', 'hd', 'foco', 'relogio', 'recentes', 'particulas', 'atalhos'],
  MAX_MIDIA: 2600000, MAX_LOGO: 60000,
};
function limparVisual(o) {
  o = o && typeof o === 'object' ? o : {};
  var f = o.fundo || {}, v = { v: 1, nome: limparTexto(o.nome, 40), fundo: { tipo: umDe(f.tipo, VISUAL.FUNDOS), preset: umDe(f.preset, VISUAL.PRESETS), cor: cor6(f.cor, '#0a0a0f'),
    escurecer: Math.max(0, Math.min(0.9, Number(f.escurecer) || 0)), desfoque: Math.max(0, Math.min(20, Math.round(Number(f.desfoque) || 0))), midia: '' } };
  var m = String(f.midia || '');
  if ((v.fundo.tipo === 'imagem' && /^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+\/=]+$/.test(m)) || (v.fundo.tipo === 'video' && /^data:video\/(mp4|webm);base64,[A-Za-z0-9+\/=]+$/.test(m))) {
    if (m.length > VISUAL.MAX_MIDIA) throw erro('O fundo está grande demais. Use uma imagem menor ou um vídeo mais curto.');
    v.fundo.midia = m;
  } else if (v.fundo.tipo === 'imagem' || v.fundo.tipo === 'video') v.fundo.tipo = 'padrao';
  v.cores = {}; var c = o.cores || {}; VISUAL.CORES.forEach(function (k) { if (/^#[0-9a-fA-F]{6}$/.test(String(c[k] || ''))) v.cores[k] = String(c[k]).toLowerCase(); });
  v.fonte = umDe(o.fonte, VISUAL.FONTES); v.cantos = Math.max(0, Math.min(28, Math.round(Number(o.cantos == null ? 14 : o.cantos))));
  var i = o.icones || {}, logo = String(i.logo || '');
  v.icones = { pack: umDe(i.pack, VISUAL.ICONES), logo: /^data:image\/(png|webp);base64,[A-Za-z0-9+\/=]+$/.test(logo) && logo.length <= VISUAL.MAX_LOGO ? logo : '' };
  var p = o.plugins || {}; v.plugins = {}; VISUAL.PLUGINS.forEach(function (k) { v.plugins[k] = !!p[k]; });
  v.particulas = umDe(o.particulas, VISUAL.PARTICULAS);
  var k = o.cards || {}, n = function (x, a, b, p) { x = Number(x); return isFinite(x) ? Math.max(a, Math.min(b, Math.round(x))) : p; };
  v.cards = { estilo: umDe(k.estilo, ['padrao', 'vidro', 'neon', 'minimal', 'retro', 'holo', 'poster']), borda: /^#[0-9a-fA-F]{6}$/.test(String(k.borda || '')) ? String(k.borda).toLowerCase() : '',
    fundo: /^#[0-9a-fA-F]{6}$/.test(String(k.fundo || '')) ? String(k.fundo).toLowerCase() : '', larguraBorda: n(k.larguraBorda, 0, 4, 1), brilho: n(k.brilho, 0, 30, 0), cantos: n(k.cantos, 0, 30, 18),
    tamanho: n(k.tamanho, 200, 420, 285), titulo: n(k.titulo, 14, 26, 19), capa: umDe(k.capa, ['16/9', '4/3', '1/1', '3/4']), efeito: umDe(k.efeito, ['levantar', 'zoom', 'inclinar', 'brilho', 'nenhum']), descricao: k.descricao !== false };
  return v;
}
(function () {
  var publicar = ACOES.publicarConteudo;
  ACOES.publicarConteudo = function (r) {
    if (String(r.tipo || '') !== 'visual') {
      var antigo = r.id ? achar('Conteudos', 'id', String(r.id)) : null;
      if (antigo && antigo.tipo === 'visual') r.id = ''; // não troca um visual por um jogo
      return publicar(r);
    }
    var conta = contaDoToken(r.token).conta, a = planosAtivos(conta);
    if (!a.promax) throw erro('Publicar no Marketplace de visuais é um benefício do Pro Max.');
    var o = jsonOu(r.dados, null); if (!o) throw erro('Esse visual está corrompido.');
    var ant = r.id ? achar('Conteudos', 'id', String(r.id)) : null; if (ant && ant.tipo !== 'visual') r.id = '';
    r.dados = JSON.stringify(limparVisual(o));
    return publicar(r);
  };
})();

/* ---- personagem no plano grátis: só rosto e cores (cabeça, corpo, cabelo, chapéu, acessórios e animações são do Pro).
   A nuvem guarda o personagem já limitado, para não dar para montar skins do Marketplace e levar para outros aparelhos. ---- */
var AVATAR_LIVRES = ['formato', 'versao', 'nome', 'pele', 'camisa', 'calca', 'sapato', 'rosto', 'emoji', 'corRosto', 'atualizado'];
(function () {
  var salvarN = ACOES.salvarNuvem;
  ACOES.salvarNuvem = function (r) {
    if (String(r.chave || '') === 'avatar') {
      var conta = contaDoToken(r.token).conta, a = planosAtivos(conta);
      if (!(a.pro || a.promax)) {
        var o = jsonOu(r.valor, null);
        if (o) { var limpo = {}; AVATAR_LIVRES.forEach(function (k) { if (o[k] !== undefined) limpo[k] = o[k]; }); limpo.formato = 'arcadia-avatar'; r.valor = JSON.stringify(limpo); }
      }
    }
    return salvarN(r);
  };
})();

/* ---- nome barrado de antes da checagem: aparece como "########" para os outros até a pessoa trocar;
   palavrões e termos proibidos em títulos, descrições, frase e bio do perfil viram #### ----
   (fica no fim do arquivo para pegar todas as versões de perfil, verPerfil, cartaoConta e metaConteudo) */
function nomeVisivel(n) { n = String(n == null ? '' : n); return avaliarNome(n) === 'ok' ? n : new Array(Math.max(4, Math.min(12, n.length)) + 1).join('#'); }
(function () {
  var meta = metaConteudo, cartao = cartaoConta, perfilN = ACOES.perfil, verN = ACOES.verPerfil, publicarN = ACOES.publicarConteudo;
  var F = ArcadiaFiltro.censurar;
  metaConteudo = function () { var m = meta.apply(null, arguments); if (m) { m.autor = nomeVisivel(m.autor); m.nome = F(m.nome); m.descricao = F(m.descricao); } return m; };
  cartaoConta = function () { var k = cartao.apply(null, arguments); if (k) { k.nome = nomeVisivel(k.nome); if (k.jogo) k.jogo = F(k.jogo); } return k; };
  ACOES.perfil = function (r) { var res = perfilN(r); if (res && res.perfil) res.perfil.nome = nomeVisivel(res.perfil.nome); return res; };
  ACOES.verPerfil = function (r) {
    var res = verN(r); if (res && res.perfil) { res.perfil.nome = nomeVisivel(res.perfil.nome); if (res.perfil.jogo) res.perfil.jogo = F(res.perfil.jogo); }
    var p = res && res.personalizacao; if (p) { p.frase = F(p.frase); p.bio = F(p.bio); }
    return res;
  };
  ACOES.publicarConteudo = function (r) {
    var conta = contaDoToken(r.token).conta;
    if (avaliarNome(conta.nome) !== 'ok') throw erro('Troque o seu nome em "Minha conta" antes de publicar: o nome atual não segue as regras da ' + CONFIG.NOME + '.');
    return publicarN(r);
  };
})();

/* ---------------------------- chat por idade, amizade confiável e responsável ----------------------------
   Regras (combinadas com o dono em 29/12/2026):
   - faixas: até 12, 13 a 17 e 18+. Cada uma só conversa com a própria, em sala de jogo e no privado;
   - menor de 18 começa só com frases prontas. Texto livre abre quando o responsável libera pelo link do e-mail
     (Lei 15.211/2025, art. 21). Até 12 anos, mesmo liberado, texto livre só com amigo confiável;
   - conversa privada só entre amigos confiáveis: link ou QR de um uso, vale 24 h, e quem convidou confirma a pessoa.
     Adulto e menor nunca viram amigos confiáveis;
   - bloquear, denunciar e ####. A denúncia guarda o trecho da conversa, copiado daqui (não do aparelho).
   Sala de jogo: as últimas mensagens ficam só na memória rápida (até 6 h). Privado: últimas 60 mensagens, por 30 dias.
   A idade é a que a pessoa digitou: ninguém confere documento. Não prometa mais do que isso no site. */
TABELAS.Responsaveis = ['id', 'responsavel', 'hash', 'faixa', 'texto', 'voz', 'pedidoEm', 'decididoEm'];
TABELAS.Convites = ['hash', 'de', 'criadoEm', 'expira', 'usadoPor'];
TABELAS.Confianca = ['a', 'b', 'estado', 'criadoEm', 'ultimaEm'];          // a convidou, b aceitou; estado: confirmar | aceita | desfeita
TABELAS.Bloqueios = ['de', 'para', 'criadoEm'];
TABELAS.DenunciasChat = ['id', 'quando', 'de', 'alvo', 'onde', 'motivo', 'trecho', 'estado', 'decididoEm'];
TABELAS.CastigosChat = ['id', 'ate', 'motivo', 'recurso', 'atualizadoEm'];
var CHAT = {
  MAX_TEXTO: 160, GUARDA_SALA: 40, GUARDA_PRIVADO: 60, DIAS_PRIVADO: 30, SALA_S: 21600, IDENT_S: 120,
  ENTRE_MS: 1500, POR_MINUTO: 15, CONVITES_DIA: 10, CONVITE_H: 24, DENUNCIAS_DIA: 10, CONTAS_PARA_PAUSAR: 3, PAUSA_H: 24, PAUSA_GRAVE_H: 72,
  SEMPRE: 4102444800000, // "para sempre": ano 2100
  // só acrescente no fim: a mensagem guarda o número da frase
  FRASES: ['Oi!', 'Tchau!', 'Vamos jogar?', 'Bora!', 'Boa!', 'Parabéns!', 'Valeu!', 'Desculpa!', 'Me ajuda?', 'Eu te ajudo', 'Me segue', 'Espera aí', 'Já volto', 'Sim', 'Não', 'De novo?', 'Que legal!', 'Haha!', 'Quase!', 'Cuidado!', 'Olha isso!', 'Não entendi', 'Qual fase você está?', 'Gostei do seu personagem', 'Bom jogo!', 'Tenho que sair'],
  MOTIVOS: { bullying: 'bullying ou ameaça', sexual: 'conteúdo sexual', odio: 'ódio ou preconceito', contato: 'pediu contato, foto ou encontro', menor: 'adulto se passando por criança', spam: 'spam ou golpe', outro: 'outro motivo' },
};

/* ---- quem é a pessoa no chat (faixa, permissões, bloqueios), guardado 2 min para a busca de mensagens não ler a planilha ---- */
function faixaChat(email) { var l = linhaIdade(email), n = l ? textoNascimento(l.nascimento) : ''; if (!n) return ''; var i = idadeEm(n, diaBR()); return i < 13 ? 'ate12' : i < 18 ? '13a17' : '18mais'; }
function mudouChat(id) { cache().put('cz:' + id, String(Date.now()), 600); } // o que estava guardado sobre essa pessoa não vale mais
function linhaResponsavel(id) { return achar('Responsaveis', 'id', cid(id)); }
function castigoDe(id) { var x = achar('CastigosChat', 'id', cid(id)); return x && Number(x.ate) > Date.now() ? x : null; }
function parConfianca(a, b) {
  var l = linhas('Confianca'), A = cid(a), B = cid(b);
  for (var i = 0; i < l.length; i++) if ((l[i].a === A && l[i].b === B) || (l[i].a === B && l[i].b === A)) return l[i];
  return null;
}
function bloqueados(a, b) { var A = cid(a), B = cid(b); return linhas('Bloqueios').some(function (x) { return (x.de === A && x.para === B) || (x.de === B && x.para === A); }); }
function quemNoChat(token) {
  if (!token) throw erro('Entre na sua conta para conversar.', { sessao: false });
  var c = cache(), k = 'ci:' + sha256(String(token)), g = null;
  try { g = JSON.parse(c.get(k) || 'null'); } catch (e) { g = null; }
  if (g && !(Number(c.get('cz:' + g.id)) >= g.em)) return g;
  var em = Date.now(), conta = contaDoToken(token).conta, id = String(conta.id), E = cid(id), faixa = faixaChat(conta.email), r = linhaResponsavel(id), cas = castigoDe(id);
  var liberado = !!(r && r.decididoEm && String(r.faixa) === faixa), texto = faixa === '18mais' || (liberado && sim(r.texto));
  g = { id: id, em: em, nome: nomeVisivel(conta.nome), foto: /^data:/.test(String(conta.foto || '')) ? '' : String(conta.foto || ''), faixa: faixa,
    publico: texto && faixa !== 'ate12', privado: !!faixa && texto, voz: faixa === '18mais' || (faixa === '13a17' && liberado && sim(r.voz)),
    castigo: cas ? Number(cas.ate) : 0, esconde: {}, conf: {} };
  linhas('Bloqueios').forEach(function (x) { if (x.de === E) g.esconde[String(x.para).slice(1)] = 1; else if (x.para === E) g.esconde[String(x.de).slice(1)] = 1; });
  if (faixa) {
    var emails = null;
    linhas('Confianca').forEach(function (x) {
      if (x.estado !== 'aceita' || (x.a !== E && x.b !== E)) return;
      if (!emails) { emails = {}; linhas('Contas').forEach(function (y) { emails[cid(y.id)] = y.email; }); }
      var o = x.a === E ? x.b : x.a; if (emails[o] && faixaChat(emails[o]) === faixa) g.conf[String(o).slice(1)] = 1; // aniversário muda a faixa: a conversa para
    });
  }
  c.put(k, JSON.stringify(g), CHAT.IDENT_S);
  return g;
}
function exigirChat(eu) {
  if (!eu.faixa) throw erro('Coloque sua data de nascimento em "Minha conta" para usar o chat.', { falta: 'nascimento' });
  if (eu.castigo) throw erro(eu.castigo >= CHAT.SEMPRE ? 'Seu chat foi desligado por quebrar as regras.' : 'Seu chat está pausado até ' + Utilities.formatDate(new Date(eu.castigo), 'America/Sao_Paulo', "dd/MM 'às' HH:mm") + '.', { castigo: eu.castigo });
}

/* ---- texto: #### nos palavrões, e nada de contato (link, e-mail, telefone, @) ---- */
function tamparTudo(t) { return String(t).replace(/\S/g, '#'); }
function limparMensagem(txt, faixa, privado) {
  var t = String(txt == null ? '' : txt).replace(/[<>]/g, '').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, CHAT.MAX_TEXTO);
  var menor = faixa !== '18mais';
  if (menor || !privado) {
    t = t.replace(/(https?:\/\/|www\.)\S+/gi, tamparTudo).replace(/\S+@\S+\.\S+/g, tamparTudo)
      .replace(/\b[\w-]+\s?(\.|\(?ponto\)?)\s?(com|net|org|gg|br|io|me|app|tv|xyz|link|site|online)\b\S*/gi, tamparTudo)
      .replace(/@[\w.]{3,}/g, tamparTudo).replace(/(?:\+?\d[\s().-]*){8,}/g, tamparTudo);
    if (menor) t = t.replace(/\b(whats\w*|w?hatsapp|zap|zapzap|insta(gram)?|discord|telegram|snap(chat)?|tik ?tok|facebook)\b/gi, tamparTudo);
  }
  // letra por letra ("p o r r a"): junta e confere
  t = t.replace(/(?:^|\s)(?:\S[\s.\-_]+){2,}\S(?=\s|$)/g, function (m) { return ArcadiaFiltro.temProibido(m.replace(/[\s.\-_]+/g, '')) ? tamparTudo(m) : m; });
  return ArcadiaFiltro.censurar(t);
}

/* ---- salas de jogo ---- */
function jogosOficiais() {
  var g = cache().get('jogosOf'); if (g) return JSON.parse(g);
  var r = UrlFetchApp.fetch(CONFIG.SITE + 'jogos.js?t=' + Date.now(), { muteHttpExceptions: true }), m = {}, re = /^\s*\{?\s*["']?id["']?\s*:\s*["']([a-z0-9-]{1,60})["']/gm, x;
  if (r.getResponseCode() !== 200) return m;
  var t = r.getContentText(); while ((x = re.exec(t))) m[x[1]] = 1;
  cache().put('jogosOf', JSON.stringify(m), 3600);
  return m;
}
// só salas que existem: um nome inventado viraria um lugar escondido para conversar
function conferirSala(s) {
  s = String(s || 'geral'); if (s === 'geral') return s;
  var c = cache(), k = 'so:' + s, ok = false; if (!/^[oc]:[\w-]{1,60}$/.test(s)) throw erro('Sala inválida.');
  if (c.get(k)) return s;
  if (s.charAt(0) === 'o') ok = !!jogosOficiais()[s.slice(2)];
  else { var j = achar('Conteudos', 'id', s.slice(2)); ok = !!(j && sim(j.ativo) && j.tipo === 'jogo' && !ESCONDIDOS[estadoDe(mapaModeracao(), j.id)]); }
  if (!ok) throw erro('Este jogo não tem sala de chat.');
  c.put(k, '1', 600); return s;
}
function chaveSala(eu, sala) { return 'ch:' + eu.faixa + ':' + sala; }
function lerLista(txt) { try { var l = JSON.parse(txt || '[]'); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
function chavePar(a, b) { a = String(a); b = String(b); return a < b ? a + ':' + b : b + ':' + a; }
function lerPrivado(par) {
  var c = cache(), t = c.get('cp:' + par);
  if (t == null) { t = lerBlob('chat:' + par) || '[]'; c.put('cp:' + par, t, CHAT.SALA_S); }
  var desde = Date.now() - CHAT.DIAS_PRIVADO * 86400000;
  return lerLista(t).filter(function (m) { return m.n > desde; });
}
// frase pronta todo mundo vê; texto livre só aparece para quem também pode escrever livre naquele lugar
function paraMim(eu, l, desde, livre) {
  var escondidas = 0, m = l.filter(function (x) { if (!(x.n > desde) || eu.esconde[x.id]) return false; if (x.x != null && !livre && x.id !== eu.id) { escondidas++; return false; } return true; });
  return { m: m.map(function (x) { var o = { n: x.n, id: x.id, nome: x.nome, foto: x.foto || '', eu: x.id === eu.id }; if (x.f != null) { o.f = x.f; o.x = CHAT.FRASES[x.f]; } else o.x = x.x; return o; }), escondidas: escondidas };
}
function estadoChat(eu) { return { faixa: eu.faixa, publico: eu.publico, privado: eu.privado, voz: eu.voz, castigo: eu.castigo, id: eu.id }; }
function naoLidas(eu) { var o = lerLista('[' + (cache().get('cu:' + eu.id) || '{}') + ']')[0] || {}, r = {}; for (var k in o) if (eu.conf[k]) r[k] = o[k]; return r; }

ACOES.chatLer = function (r) {
  var eu = quemNoChat(r.token), desde = Number(r.desde) || 0, res = { eu: estadoChat(eu), privado: naoLidas(eu), agora: Date.now() }, p;
  if (!eu.faixa) return res;
  if (r.com) {
    var com = String(r.com); if (!eu.conf[com]) throw erro('Vocês não podem conversar aqui.', { semConversa: true });
    p = paraMim(eu, lerPrivado(chavePar(eu.id, com)), desde, eu.privado);
  } else p = paraMim(eu, lerLista(cache().get(chaveSala(eu, conferirSala(r.sala)))), desde, eu.publico);
  res.m = p.m; res.escondidas = p.escondidas;
  return res;
};
function ritmoChat(eu, assinatura) {
  var c = cache(), k = 'cr:' + eu.id, agora = Date.now(), l = lerLista(c.get(k)).filter(function (x) { return agora - x[0] < 60000; });
  if (l.length && agora - l[l.length - 1][0] < CHAT.ENTRE_MS) throw erro('Calma! Espere um pouquinho para mandar outra.');
  if (l.length >= CHAT.POR_MINUTO) throw erro('Muitas mensagens seguidas. Espere um minuto.');
  if (l.filter(function (x) { return x[1] === assinatura; }).length >= 2) throw erro('Você já mandou isso. Escreva outra coisa.');
  l.push([agora, assinatura]); c.put(k, JSON.stringify(l), 60);
}
ACOES.chatEnviar = function (r) {
  var eu = quemNoChat(r.token); exigirChat(eu);
  var com = r.com ? String(r.com) : '', msg = { id: eu.id, nome: eu.nome, foto: eu.foto }, livre = com ? eu.privado : eu.publico;
  if (com && !eu.conf[com]) throw erro('Vocês não podem conversar aqui.', { semConversa: true });
  var sala = com ? '' : conferirSala(r.sala);
  if (r.frase != null && r.frase !== '') { var f = Number(r.frase); if (!(f >= 0 && f < CHAT.FRASES.length && f === Math.floor(f))) throw erro('Frase inválida.'); msg.f = f; }
  else {
    if (!livre) throw erro(eu.faixa === 'ate12' && !com ? 'Aqui você conversa com as frases prontas.' : 'Escrever livre precisa do ok do seu responsável.', { falta: 'responsavel' });
    var cru = String(r.texto || ''), n = normalizarTexto(cru) + ' \n ' + normalizarTexto(cru, true);
    if (TEXTO_ABUSO.test(n) || SITES_PROIBIDOS.test(n)) {
      ritmoChat(eu, 'proibido');
      comFila(8000, function () { novaDenuncia({ de: 'automatica', alvo: cid(eu.id), onde: com ? 'privado' : sala, motivo: TEXTO_ABUSO.test(n) ? 'menor' : 'sexual', trecho: [{ n: Date.now(), id: eu.id, nome: eu.nome, x: cru.slice(0, CHAT.MAX_TEXTO), aqui: 1 }] }); });
      throw erro('Essa mensagem quebra as regras da ' + CONFIG.NOME + ' e não foi enviada.');
    }
    msg.x = limparMensagem(cru, eu.faixa, !!com); if (!msg.x) throw erro('Escreva alguma coisa.');
  }
  ritmoChat(eu, msg.f != null ? 'f' + msg.f : msg.x);
  comFila(8000, function () {
    var c = cache(), l;
    if (com) {
      novoPedido(); var par = parConfianca(eu.id, com); if (!par || par.estado !== 'aceita') throw erro('Vocês não podem conversar aqui.', { semConversa: true }); // confere de novo, agora na planilha
      var k = chavePar(eu.id, com); l = lerPrivado(k);
      msg.n = Math.max(Date.now(), l.length ? l[l.length - 1].n + 1 : 0); l.push(msg); l = l.slice(-CHAT.GUARDA_PRIVADO);
      var t = JSON.stringify(l); gravarBlob('chat:' + k, t); c.put('cp:' + k, t, CHAT.SALA_S);
      atualizar('Confianca', par, { ultimaEm: msg.n });
      var u = lerLista('[' + (c.get('cu:' + com) || '{}') + ']')[0] || {}; u[eu.id] = msg.n; c.put('cu:' + com, JSON.stringify(u), CHAT.SALA_S);
    } else {
      var ks = chaveSala(eu, sala); l = lerLista(c.get(ks));
      msg.n = Math.max(Date.now(), l.length ? l[l.length - 1].n + 1 : 0); l.push(msg);
      c.put(ks, JSON.stringify(l.slice(-CHAT.GUARDA_SALA)), CHAT.SALA_S);
    }
  });
  return paraMim(eu, [msg], 0, true);
};

/* ---- amizade confiável ---- */
function cartaoChat(c, pres) { var k = cartaoConta(c, pres); return { id: k.id, nome: k.nome, foto: k.foto, online: k.online, jogo: k.jogo, vistoEm: k.vistoEm }; }
ACOES.chatInicio = function (r) {
  var eu = quemNoChat(r.token), E = cid(eu.id), pres = mapaPresenca(), contas = {}, amigos = [], confirmar = [], esperando = [], bloq = [];
  linhas('Contas').forEach(function (c) { contas[cid(c.id)] = c; });
  linhas('Confianca').forEach(function (x) {
    if (x.estado === 'desfeita' || (x.a !== E && x.b !== E)) return;
    var c = contas[x.a === E ? x.b : x.a]; if (!c) return;
    var k = cartaoChat(c, pres); k.ultimaEm = Number(x.ultimaEm) || 0;
    if (x.estado === 'aceita') { k.pode = !!eu.conf[k.id]; amigos.push(k); } else (x.a === E ? confirmar : esperando).push(k);
  });
  linhas('Bloqueios').forEach(function (x) { if (x.de === E && contas[x.para]) bloq.push({ id: String(x.para).slice(1), nome: nomeVisivel(contas[x.para].nome) }); });
  amigos.sort(function (a, b) { return (b.ultimaEm - a.ultimaEm) || (b.online - a.online); });
  var resp = linhaResponsavel(eu.id), cas = castigoDe(eu.id);
  var den = linhas('DenunciasChat').filter(function (d) { return d.de === E; }).slice(-5).reverse().map(function (d) { return { quando: Number(d.quando), alvo: contas[d.alvo] ? nomeVisivel(contas[d.alvo].nome) : 'Conta', motivo: CHAT.MOTIVOS[d.motivo] || '', resultado: { aberta: 'Esperando a gente olhar', punida: 'Olhamos e tomamos uma atitude', arquivada: 'Olhamos e não achamos quebra de regra' }[d.estado] || '' }; });
  return { eu: estadoChat(eu), frases: CHAT.FRASES, motivos: CHAT.MOTIVOS, amigos: amigos, confirmar: confirmar, esperando: esperando, bloqueados: bloq, denuncias: den, privado: naoLidas(eu),
    responsavel: resp ? { pedido: Number(resp.pedidoEm) || 0, respondeu: !!resp.decididoEm && String(resp.faixa) === eu.faixa, email: String(resp.responsavel).replace(/^(.{2}).*(@.*)$/, '$1•••$2') } : null,
    castigo: cas ? { ate: Number(cas.ate), motivo: cas.motivo, recurso: !!cas.recurso } : null };
};
ACOES.conviteCriar = function (r) {
  var eu = quemNoChat(r.token); exigirChat(eu);
  var E = cid(eu.id), hoje = Date.now() - 86400000;
  if (linhas('Convites').filter(function (x) { return x.de === E && Number(x.criadoEm) > hoje; }).length >= CHAT.CONVITES_DIA) throw erro('Você já criou muitos convites hoje. Tente amanhã.');
  var cod = aleatorio().slice(0, 32), exp = Date.now() + CHAT.CONVITE_H * 3600000;
  inserir('Convites', { hash: 'h' + sha256(cod), de: E, criadoEm: Date.now(), expira: exp, usadoPor: '' });
  return { codigo: cod, expira: exp, link: CONFIG.SITE + '#confiar=' + cod };
};
function lerConvite(r, eu) {
  var x = achar('Convites', 'hash', 'h' + sha256(String(r.codigo || '')));
  if (!x || x.usadoPor || Number(x.expira) < Date.now()) throw erro('Este convite já foi usado ou venceu. Peça outro.');
  var c = achar('Contas', 'id', String(x.de).slice(1)); if (!c) throw erro('Este convite já foi usado ou venceu. Peça outro.');
  if (String(c.id) === eu.id) throw erro('Este convite é seu. Mande para a pessoa que você conhece.');
  // não diz o porquê: não entrega a idade nem o bloqueio de ninguém
  if (faixaChat(c.email) !== eu.faixa || bloqueados(c.id, eu.id) || castigoDe(c.id)) throw erro('Este convite não pode ser usado pela sua conta.');
  return { x: x, c: c };
}
ACOES.conviteVer = function (r) { var eu = quemNoChat(r.token); exigirChat(eu); var v = lerConvite(r, eu); return { conta: cartaoChat(v.c, mapaPresenca()), expira: Number(v.x.expira) }; };
ACOES.conviteAceitar = function (r) {
  var eu = quemNoChat(r.token); exigirChat(eu);
  var v = lerConvite(r, eu), ex = parConfianca(eu.id, v.c.id);
  if (ex && ex.estado === 'aceita') throw erro('Vocês já são amigos confiáveis.');
  var d = { a: cid(v.c.id), b: cid(eu.id), estado: 'confirmar', criadoEm: Date.now(), ultimaEm: '' };
  atualizar('Convites', v.x, { usadoPor: cid(eu.id) });
  if (ex) atualizar('Confianca', ex, d); else inserir('Confianca', d);
  avisarNoSite(v.c.id, 'chat-convite', { nome: eu.nome });
  return { nome: nomeVisivel(v.c.nome) };
};
// o link pode ter sido repassado: quem convidou diz se é mesmo a pessoa que conhece
ACOES.conviteConfirmar = function (r) {
  var eu = quemNoChat(r.token); exigirChat(eu);
  var o = achar('Contas', 'id', String(r.id || '')), x = o && parConfianca(eu.id, o.id);
  if (!x || x.estado !== 'confirmar' || x.a !== cid(eu.id)) throw erro('Esse pedido não existe mais.');
  if (r.aceitar && (faixaChat(o.email) !== eu.faixa || bloqueados(eu.id, o.id))) throw erro('Essa conta não pode ser sua amiga confiável.');
  atualizar('Confianca', x, { estado: r.aceitar ? 'aceita' : 'desfeita', criadoEm: Date.now() });
  mudouChat(eu.id); mudouChat(o.id);
  if (r.aceitar) avisarNoSite(o.id, 'chat-confiavel', { nome: eu.nome });
  return {};
};
function desfazerConfianca(a, b) { var x = parConfianca(a, b); if (x && x.estado !== 'desfeita') atualizar('Confianca', x, { estado: 'desfeita', criadoEm: Date.now() }); mudouChat(a); mudouChat(b); }
ACOES.confiancaRemover = function (r) { var eu = quemNoChat(r.token); desfazerConfianca(eu.id, String(r.id || '')); return {}; };
ACOES.chatBloquear = function (r) {
  var eu = quemNoChat(r.token), id = String(r.id || ''), E = cid(eu.id), o = achar('Contas', 'id', id);
  if (!o || id === eu.id) throw erro('Conta não encontrada.');
  var ex = linhas('Bloqueios').filter(function (x) { return x.de === E && x.para === cid(id); })[0];
  if (r.bloquear === false) { if (ex) apagarLinha('Bloqueios', ex); }
  else {
    if (!ex) inserir('Bloqueios', { de: E, para: cid(id), criadoEm: Date.now() });
    var am = amizadeEntre(eu.id, id); if (am) apagarLinha('Amizades', am);
    desfazerConfianca(eu.id, id);
  }
  mudouChat(eu.id); mudouChat(id);
  return {};
};

/* ---- denúncias: o trecho sai do servidor, então ninguém inventa conversa ---- */
function novaDenuncia(d) { var x = { id: 'd' + aleatorio().slice(0, 12), quando: Date.now(), de: d.de, alvo: d.alvo, onde: d.onde, motivo: d.motivo, trecho: JSON.stringify(d.trecho).slice(0, 45000), estado: 'aberta', decididoEm: '' }; inserir('DenunciasChat', x); return x; }
function castigar(id, ate, motivo) {
  var x = achar('CastigosChat', 'id', cid(id)), d = { id: cid(id), ate: ate, motivo: motivo, recurso: '', atualizadoEm: Date.now() };
  if (x) atualizar('CastigosChat', x, d); else inserir('CastigosChat', d);
  mudouChat(id); avisarNoSite(id, 'chat-pausado', { ate: ate >= CHAT.SEMPRE ? 0 : ate, motivo: motivo });
}
ACOES.chatDenunciar = function (r) {
  var eu = quemNoChat(r.token), motivo = String(r.motivo || ''), n = Number(r.n), E = cid(eu.id), com = r.com ? String(r.com) : '';
  if (!eu.faixa) throw erro('Coloque sua data de nascimento para usar o chat.');
  if (!CHAT.MOTIVOS[motivo]) throw erro('Escolha o motivo da denúncia.');
  if (com) { var par = parConfianca(eu.id, com); if (!par || par.estado === 'confirmar') throw erro('Conversa não encontrada.'); }
  var sala = com ? '' : conferirSala(r.sala), l = com ? lerPrivado(chavePar(eu.id, com)) : lerLista(cache().get(chaveSala(eu, sala))), i = -1;
  l.forEach(function (m, k) { if (m.n === n) i = k; });
  if (i < 0) throw erro('Essa mensagem já sumiu do servidor. Se acontecer de novo, denuncie na hora.');
  var alvo = l[i].id; if (alvo === eu.id) throw erro('Essa mensagem é sua 🙂');
  var todas = linhas('DenunciasChat'), hoje = Date.now() - 86400000, A = cid(alvo);
  if (todas.some(function (d) { return d.de === E && d.alvo === A && Number(d.quando) > hoje && d.estado === 'aberta'; })) return { jaDenunciou: true };
  if (todas.filter(function (d) { return d.de === E && Number(d.quando) > hoje; }).length >= CHAT.DENUNCIAS_DIA) throw erro('Você já fez muitas denúncias hoje. Tente amanhã.');
  var trecho = l.slice(Math.max(0, i - 15), i + 6).map(function (m) { return { n: m.n, id: m.id, nome: m.nome, x: m.f != null ? CHAT.FRASES[m.f] : m.x, aqui: m.n === n ? 1 : undefined }; });
  novaDenuncia({ de: E, alvo: A, onde: com ? 'privado' : sala, motivo: motivo, trecho: trecho });
  var semana = Date.now() - 7 * 86400000, quem = {}; quem[E] = 1;
  todas.forEach(function (d) { if (d.alvo === A && d.estado === 'aberta' && d.de !== 'automatica' && Number(d.quando) > semana) quem[d.de] = 1; });
  var grave = motivo === 'menor', muitas = Object.keys(quem).length >= CHAT.CONTAS_PARA_PAUSAR, conta = achar('Contas', 'id', alvo), pausou = false;
  if (conta && !ehCriador(conta) && (grave || muitas) && !castigoDe(alvo)) { castigar(alvo, Date.now() + (grave ? CHAT.PAUSA_GRAVE_H : CHAT.PAUSA_H) * 3600000, 'denúncias em análise'); pausou = true; }
  if (conta && (grave || pausou)) { try { avisarCriador('🚩 Denúncia no chat', '<p>A conta <b>' + escHtml(conta.nome) + '</b> foi denunciada no chat por <b>' + CHAT.MOTIVOS[motivo] + '</b>' + (pausou ? ', e o chat dela ficou pausado até você olhar' : '') + '.</p><p>No site, abra <b>🛡️ Moderação → Chat</b> para ver o trecho e decidir.</p>' + (grave ? '<p>Se suspeitar de crime contra criança, denuncie em <a style="color:#c4b5fd" href="https://new.safernet.org.br/denuncie">new.safernet.org.br/denuncie</a>.</p>' : '')); } catch (e) { console.error(e); } }
  return { pausou: pausou };
};
ACOES.chatRecurso = function (r) {
  var conta = contaDoToken(r.token).conta, x = castigoDe(conta.id), t = limparTexto(r.texto, 300);
  if (!x) throw erro('Seu chat não está pausado.'); if (x.recurso) throw erro('Você já pediu a revisão. A gente vai olhar.'); if (t.length < 5) throw erro('Conte o que aconteceu.');
  atualizar('CastigosChat', x, { recurso: '~' + t }); return {};
};
// só o dono: denúncias abertas e pedidos de revisão
ACOES.chatFila = function (r) {
  exigirDono(r); var contas = {}, cas = {}; linhas('Contas').forEach(function (c) { contas[cid(c.id)] = c; });
  linhas('CastigosChat').forEach(function (x) { if (Number(x.ate) > Date.now()) cas[x.id] = x; });
  var nome = function (k) { return k === 'automatica' ? 'Filtro automático' : contas[k] ? contas[k].nome : 'Conta apagada'; };
  return {
    denuncias: linhas('DenunciasChat').filter(function (d) { return d.estado === 'aberta'; }).sort(function (a, b) { return ((b.motivo === 'menor') - (a.motivo === 'menor')) || (Number(b.quando) - Number(a.quando)); }).slice(0, 100).map(function (d) {
      return { id: d.id, quando: Number(d.quando), de: nome(d.de), alvo: nome(d.alvo), alvoId: String(d.alvo).slice(1), onde: d.onde, motivo: d.motivo, motivoTexto: CHAT.MOTIVOS[d.motivo] || d.motivo, trecho: jsonOu(d.trecho, []), pausadoAte: cas[d.alvo] ? Number(cas[d.alvo].ate) : 0 }; }),
    recursos: Object.keys(cas).filter(function (k) { return cas[k].recurso; }).map(function (k) { return { alvoId: k.slice(1), alvo: nome(k), texto: String(cas[k].recurso).slice(1), ate: Number(cas[k].ate), motivo: cas[k].motivo }; }),
  };
};
ACOES.chatDecidir = function (r) {
  exigirDono(r); var op = String(r.opcao || ''), dias = { dia: 1, semana: 7, mes: 30 }[op], d = r.id ? achar('DenunciasChat', 'id', String(r.id)) : null, alvo = d ? String(d.alvo).slice(1) : String(r.alvoId || '');
  if (!alvo || (r.id && !d)) throw erro('Denúncia não encontrada.');
  if (op === 'liberar') { var x = castigoDe(alvo); if (x) atualizar('CastigosChat', x, { ate: 0, recurso: '', atualizadoEm: Date.now() }); mudouChat(alvo); if (x) avisarNoSite(alvo, 'chat-voltou', {}); }
  else if (dias) castigar(alvo, Date.now() + dias * 86400000, 'quebrou as regras do chat');
  else if (op === 'sempre') castigar(alvo, CHAT.SEMPRE, 'quebrou as regras do chat');
  else if (op !== 'arquivar') throw erro('Opção inválida.');
  if (d) {
    var punida = !!dias || op === 'sempre', abertas = linhas('DenunciasChat').filter(function (y) { return y.estado === 'aberta' && (y.id === d.id || (punida && y.alvo === d.alvo)); });
    abertas.forEach(function (y) { atualizar('DenunciasChat', y, { estado: punida ? 'punida' : 'arquivada', decididoEm: Date.now() }); if (y.de !== 'automatica') avisarNoSite(String(y.de).slice(1), 'chat-denuncia', { punida: punida }); });
  }
  return {};
};

/* ---- responsável: libera pelo link que chega no e-mail dele (a pessoa não vê o link) ---- */
ACOES.responsavelPedir = function (r) {
  var conta = contaDoToken(r.token).conta, faixa = faixaChat(conta.email), email = limparEmail(r.email), x = linhaResponsavel(conta.id);
  if (!faixa) throw erro('Coloque sua data de nascimento primeiro.');
  if (faixa === '18mais') throw erro('Sua conta não precisa de responsável.');
  if (email === String(conta.email).toLowerCase()) throw erro('Use o e-mail do seu responsável, não o seu.');
  var dele = achar('Contas', 'email', email); if (dele && faixaChat(email) && faixaChat(email) !== '18mais') throw erro('Esse e-mail é de uma conta de menor de idade. Use o do seu pai, mãe ou responsável.');
  if (x && x.decididoEm && String(x.responsavel) !== email) throw erro('Seu responsável já respondeu. Para trocar de responsável, escreva para ' + CONFIG.SUPORTE + '.');
  if (x && Date.now() - Number(x.pedidoEm) < 10 * 60000) throw erro('O e-mail já foi enviado. Espere uns 10 minutos para mandar de novo.');
  var k = 'cq:' + conta.id, n = Number(cache().get(k) || 0); if (n >= 3) throw erro('Muitos pedidos por hoje. Tente mais tarde.');
  if (MailApp.getRemainingDailyQuota() < 25) throw erro('O correio da ' + CONFIG.NOME + ' está cheio hoje. Tente amanhã.'); // sobra para os códigos de entrar
  var chave = aleatorio(), d = { id: cid(conta.id), responsavel: email, hash: 'h' + sha256(chave), pedidoEm: Date.now() };
  if (x) atualizar('Responsaveis', x, d); else { d.faixa = d.texto = d.voz = d.decididoEm = ''; inserir('Responsaveis', d); }
  cache().put(k, String(n + 1), 21600);
  enviar(email, 'Pedido de ' + nomeVisivel(conta.nome) + ' para usar o chat · ' + CONFIG.NOME, moldura('Você libera o chat?', '<p><b>' + escHtml(nomeVisivel(conta.nome)) + '</b> disse que você é o pai, a mãe ou o responsável e pediu para escrever no chat da ' + CONFIG.NOME + ', um site de jogos.</p>' +
    '<p>Sem o seu ok, a conta só usa frases prontas, como "Boa!" e "Vamos jogar?". No link você escolhe o que liberar, vê com quem a conta tem conversa privada e pode mudar quando quiser.</p>' +
    '<p style="text-align:center;margin:22px 0"><a href="' + CONFIG.SITE + 'responsavel.html#' + chave + '" style="background:#8b5cf6;color:#fff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:700">Ver e decidir</a></p>' +
    '<p style="color:#9f93c0;font-size:13px">Guarde este e-mail: o link é seu, não passe para a criança. Se você não conhece essa pessoa, ignore. Nada é liberado sozinho.</p>'));
  return {};
};
function porChaveResp(r) {
  var x = achar('Responsaveis', 'hash', 'h' + sha256(String(r.chave || ''))); if (!x) throw erro('Este link não vale mais. Peça para a criança mandar de novo.');
  var c = achar('Contas', 'id', String(x.id).slice(1)); if (!c) throw erro('Essa conta não existe mais.');
  return { x: x, c: c, faixa: faixaChat(c.email) };
}
function telaResponsavel(v) {
  var E = v.x.id, contas = {}, atual = String(v.x.faixa) === v.faixa; linhas('Contas').forEach(function (c) { contas[cid(c.id)] = c; });
  return { nome: nomeVisivel(v.c.nome), faixa: v.faixa, texto: atual && sim(v.x.texto), voz: atual && sim(v.x.voz), respondeu: !!v.x.decididoEm && atual, castigo: castigoDe(v.c.id) ? Number(castigoDe(v.c.id).ate) : 0,
    amigos: linhas('Confianca').filter(function (x) { return x.estado === 'aceita' && (x.a === E || x.b === E); }).map(function (x) { var o = x.a === E ? x.b : x.a; return contas[o] ? { id: String(o).slice(1), nome: nomeVisivel(contas[o].nome), desde: Number(x.criadoEm) } : null; }).filter(Boolean) };
}
ACOES.responsavelVer = function (r) { return telaResponsavel(porChaveResp(r)); };
ACOES.responsavelSalvar = function (r) {
  var v = porChaveResp(r); if (r.souResponsavel !== true) throw erro('Marque que você é o responsável legal e tem 18 anos ou mais.');
  if (v.faixa === '18mais' || !v.faixa) throw erro('Essa conta não precisa mais de responsável.');
  atualizar('Responsaveis', v.x, { faixa: v.faixa, texto: r.texto === true, voz: r.voz === true && v.faixa === '13a17', decididoEm: Date.now() });
  mudouChat(v.c.id); avisarNoSite(v.c.id, 'chat-responsavel', { texto: r.texto === true }); return telaResponsavel(v);
};
ACOES.responsavelTirarAmigo = function (r) { var v = porChaveResp(r); desfazerConfianca(v.c.id, String(r.id || '')); return telaResponsavel(v); };

/* ---- encaixes no resto do servidor ---- */
for (var semFilaChat in { chatLer: 1, chatEnviar: 1, chatInicio: 1, conviteVer: 1, responsavelVer: 1, chatFila: 1 }) SEM_FILA[semFilaChat] = 1;
(function () {
  var enc = encerrarSessao, nasc = ACOES.definirNascimento, nomeA = ACOES.alterarNome, pedir = ACOES.pedirAmizade, pres = ACOES.presenca, fila = ACOES.filaModeracao, limpar = limparVencidos;
  encerrarSessao = function (s) { cache().remove('ci:' + s.hashToken); return enc(s); };
  ACOES.definirNascimento = function (r) { var res = nasc(r); mudouChat(res.usuario.id); return res; };
  ACOES.alterarNome = function (r) { var res = nomeA(r); mudouChat(res.usuario.id); return res; };
  ACOES.pedirAmizade = function (r) { var eu = contaDoToken(r.token).conta; if (bloqueados(eu.id, String(r.id || ''))) throw erro('Não dá para mandar pedido para essa conta.'); return pedir(r); };
  // a página já chama "presenca" de tempos em tempos: aproveita para avisar de conversa nova
  ACOES.presenca = function (r) { var res = pres(r); try { res.chatPrivado = naoLidas(quemNoChat(r.token)); } catch (e) {} return res; };
  ACOES.filaModeracao = function (r) { var res = fila(r); res.chatAbertas = linhas('DenunciasChat').filter(function (d) { return d.estado === 'aberta'; }).length + linhas('CastigosChat').filter(function (x) { return x.recurso && Number(x.ate) > Date.now(); }).length; return res; };
  limparVencidos = function () {
    limpar();
    var lock = LockService.getScriptLock(); if (!lock.tryLock(60000)) return;
    try {
      novoPedido(); var agora = Date.now(), dia = 86400000;
      var tirar = function (nome, velho) { linhas(nome).filter(velho).sort(function (a, b) { return b._linha - a._linha; }).slice(0, 200).forEach(function (x) { apagarLinha(nome, x); }); };
      linhas('Confianca').forEach(function (x) { if (x.ultimaEm && Number(x.ultimaEm) < agora - CHAT.DIAS_PRIVADO * dia) { var k = chavePar(String(x.a).slice(1), String(x.b).slice(1)); apagarBlob('chat:' + k); cache().remove('cp:' + k); atualizar('Confianca', x, { ultimaEm: '' }); } });
      tirar('Confianca', function (x) { return x.estado === 'desfeita' && !x.ultimaEm && Number(x.criadoEm) < agora - CHAT.DIAS_PRIVADO * dia; });
      tirar('Convites', function (x) { return Number(x.expira) < agora - 2 * dia; });
      tirar('DenunciasChat', function (x) { return x.estado !== 'aberta' && Number(x.decididoEm) < agora - 180 * dia; }); // trecho some 6 meses depois da decisão
    } finally { lock.releaseLock(); }
  };
})();
/* ---------------------------- Mensagens (o que aconteceu na conta) ----------------------------
   O site mostra em "Mensagens" o que a pessoa antes só via por e-mail. Quase tudo já está guardado em
   outras abas (Amizades, Extrato, Acessos, Moderacao, Carteira) e só é lido na hora. A aba "Avisos" guarda
   o que não ficava em lugar nenhum: jogo liberado ou bloqueado, denúncias, senha trocada, recado do dono...
   - tipo e dados: os textos ficam no site (mensagens.js, AVISOS), então dá para melhorar sem mexer aqui.
   - um aviso nunca pode derrubar o pedido que o gerou: se falhar, só registra o erro.
   - os e-mails de sempre continuam saindo.
   (fica no fim do arquivo para pegar as versões finais de cada ação) */
TABELAS.Avisos = ['id', 'conta', 'quando', 'tipo', 'dados'];
var AVISOS_DIAS = 90, AVISOS_MAX = 80, CURTIDAS_AVISO = [1, 10, 50, 100, 250, 500, 1000];
function avisarNoSite(contaId, tipo, dados) {
  try {
    if (!contaId) return;
    var agora = Date.now();
    inserir('Avisos', { id: aleatorio().slice(0, 12), conta: cid(contaId), quando: agora, tipo: tipo, dados: JSON.stringify(dados || {}) });
    cache().put('aviso:' + contaId, String(agora), 21600); // o "estou on-line" lê daqui: o site só busca quando tem coisa nova
  } catch (e) { console.error(e); }
}
function avisarAutor(c, tipo, mais) {
  if (!c) return;
  var d = { id: String(c.id), nome: String(c.nome), versao: String(c.atualizadoEm) }; for (var k in mais || {}) d[k] = mais[k];
  avisarNoSite(c.autorId, tipo, d);
}
ACOES.mensagens = function (r) {
  var conta = contaDoToken(r.token).conta, eu = cid(conta.id), desde = Date.now() - AVISOS_DIAS * 86400000, mod = mapaModeracao(), l = linhaCarteira(conta.id);
  var planos = ehCriador(conta) || !l ? {} : jsonOu(l.planos, {}), saida = {};
  Object.keys(planos).forEach(function (p) { var x = planos[p]; if (PLANOS[p] && x) saida[p] = { ate: Number(x.ate), renovar: String(x.renovar || ''), teste: !!x.teste }; });
  return {
    avisos: linhas('Avisos').filter(function (x) { return String(x.conta) === eu && Number(x.quando) > desde; }).slice(-AVISOS_MAX)
      .map(function (x) { return { id: String(x.id), quando: Number(x.quando), tipo: String(x.tipo), dados: jsonOu(x.dados, {}) }; }),
    extrato: linhas('Extrato').filter(function (x) { return x.id === eu && Number(x.quando) > desde; }).slice(-AVISOS_MAX).reverse()
      .map(function (x) { return { quando: Number(x.quando), tipo: x.tipo, valor: Number(x.valor), saldo: Number(x.saldo), texto: x.texto }; }),
    planos: saida, // com os que já venceram, para o site dizer que acabou
    conteudos: linhas('Conteudos').filter(function (c) { return c.autorEmail === conta.email && sim(c.ativo) && estadoDe(mod, c.id) !== 'publico'; })
      .map(function (c) { return { id: String(c.id), nome: c.nome, atualizadoEm: Number(c.atualizadoEm), estado: estadoDe(mod, c.id), moderadoEm: Number(mod[String(c.id)].atualizadoEm || 0) }; }),
    acessos: linhas('Acessos').filter(function (a) { return a.email === conta.email; }).slice(-CONFIG.ACESSOS_GUARDADOS).reverse()
      .map(function (a) { return { data: Number(a.data), dispositivo: jsonOu(a.dispositivo, {}), metodo: a.metodo, resultado: a.resultado }; }),
  };
};
SEM_FILA.mensagens = 1; // só lê

(function () {
  // troca ACOES[nome] por uma versão que olha antes, faz o de sempre e avisa depois
  function envolver(nome, fn) { var de = ACOES[nome]; ACOES[nome] = function (r) { return fn(r, de); }; }
  function seguro(fn) { try { return fn(); } catch (e) { console.error(e); return null; } }
  function conteudo(id) { return achar('Conteudos', 'id', String(id || '')); }
  function partes(id) { var m = /^(perfil|selo):(.+)$/.exec(String(id || '')); return m ? { tipo: m[1], id: m[2] } : { tipo: 'jogo', id: String(id || '') }; }

  envolver('presenca', function (r, de) {
    var res = de(r);
    seguro(function () { res.aviso = Number(cache().get('aviso:' + contaDoToken(r.token).conta.id) || 0); });
    return res;
  });

  /* ---- verificação automática ---- */
  envolver('verificadorResultado', function (r, de) {
    var x = partes(r.id), antes = x.tipo === 'jogo' ? seguro(function () { var m = moderacaoDe(x.id); return m ? String(m.estado) : ''; }) : '';
    var res = de(r); if (res.ignorado) return res;
    seguro(function () {
      if (x.tipo === 'jogo') {
        if (res.estado === 'bloqueado' && antes !== 'bloqueado') avisarAutor(conteudo(x.id), 'jogo-bloqueado', { motivo: String((moderacaoDe(x.id) || {}).motivo || '') });
        else if (res.estado === 'publico' && antes === 'verificando') avisarAutor(conteudo(x.id), 'jogo-liberado');
      } else if (x.tipo === 'perfil') avisarNoSite(x.id, res.estado === 'bloqueado' ? 'perfil-bloqueado' : 'perfil-liberado', { motivo: res.estado === 'bloqueado' ? String((linhaPerfil(x.id) || {}).midiaMotivo || '') : '' });
      else avisarNoSite(x.id, res.estado === 'bloqueado' ? 'selo-bloqueado' : 'selo-liberado');
    });
    return res;
  });

  /* ---- denúncias e moderação (sem dizer quem denunciou) ---- */
  envolver('denunciar', function (r, de) { var res = de(r); if (res.oculto) seguro(function () { avisarAutor(conteudo(r.id), 'jogo-oculto', { motivo: 'denuncias' }); }); return res; });
  envolver('denunciarPerfil', function (r, de) { var res = de(r); if (res.oculto) avisarNoSite(String(r.id), 'perfil-oculto', { motivo: 'denuncias' }); return res; });
  envolver('moderar', function (r, de) {
    var x = partes(r.id), op = String(r.opcao || ''), c = x.tipo === 'jogo' ? conteudo(x.id) : null;
    var antes = seguro(function () { var m = x.tipo === 'jogo' ? moderacaoDe(x.id) : linhaPerfil(x.id); return m ? String(m.estado || 'publico') : 'publico'; });
    var res = de(r), dono = contaDoToken(r.token).conta;
    seguro(function () {
      if (x.tipo === 'jogo') {
        if (!c || c.autorEmail === dono.email) return;
        if (op === 'restaurar' && antes !== 'publico') avisarAutor(c, antes === 'verificando' ? 'jogo-liberado' : 'jogo-voltou');
        else if (op === 'ocultar' && antes !== 'oculto') avisarAutor(c, 'jogo-oculto', { motivo: 'dono' });
        else if (op === 'remover') avisarAutor(c, 'jogo-removido');
      } else if (x.tipo === 'perfil' && x.id !== String(dono.id)) {
        if (op === 'restaurar' && antes === 'oculto') avisarNoSite(x.id, 'perfil-voltou');
        else if (op === 'ocultar' && antes !== 'oculto') avisarNoSite(x.id, 'perfil-oculto', { motivo: 'dono' });
        else if (op === 'remover') avisarNoSite(x.id, 'perfil-apagado');
      }
    });
    return res;
  });
  envolver('apagarFoto', function (r, de) { var res = de(r); avisarNoSite(String(r.id), 'foto-removida'); return res; });

  /* ---- curtidas e selo de verificado ---- */
  envolver('curtir', function (r, de) {
    var c0 = seguro(function () { return conteudo(r.id); }), autor = c0 && achar('Contas', 'email', c0.autorEmail), tinha = autor ? seloDe(autor) : '';
    var res = de(r);
    seguro(function () {
      var c = conteudo(r.id); if (!res.curti || !autor || c.autorEmail === contaDoToken(r.token).conta.email) return;
      if (!tinha && seloDe(achar('Contas', 'email', c.autorEmail)) === 'verificado') avisarNoSite(autor.id, 'verificado', { nome: c.nome });
      if (CURTIDAS_AVISO.indexOf(res.curtidas) < 0) return;
      // quem descurte e curte de novo não gera outro aviso do mesmo número
      var ja = linhas('Avisos').some(function (x) { if (x.tipo !== 'jogo-curtidas' || String(x.conta) !== cid(autor.id)) return false; var d = jsonOu(x.dados, {}); return d.id === String(c.id) && Number(d.n) >= res.curtidas; });
      if (!ja) avisarAutor(c, 'jogo-curtidas', { n: res.curtidas });
    });
    return res;
  });
  envolver('darSelo', function (r, de) {
    var a = seguro(function () { return achar('Contas', 'id', String(r.id || '')); }), tinha = a ? !!seloDe(a) : false, res = de(r);
    if (r.dar && !tinha) avisarNoSite(String(r.id), 'verificado'); else if (!r.dar && tinha) avisarNoSite(String(r.id), 'verificado-tirado');
    return res;
  });
  envolver('suporteCriador', function (r, de) { var res = de(r); seguro(function () { avisarAutor(conteudo(r.id), 'jogo-suporte'); }); return res; });

  /* ---- segurança da conta ---- */
  envolver('redefinirSenha', function (r, de) {
    var res = de(r), d = limparDispositivo(r.dispositivo);
    avisarNoSite(res.usuario.id, 'senha-trocada', { navegador: d.navegador, sistema: d.sistema });
    return res;
  });
  envolver('alterarDoisFatores', function (r, de) { var res = de(r); avisarNoSite(res.usuario.id, 'duas-etapas', { ligou: !!r.ativar }); return res; });
  envolver('entrar', function (r, de) {
    var bloqueio = function () { var c = achar('Contas', 'email', String(r.email || '').trim().toLowerCase()); return c ? { id: c.id, ate: Number(c.bloqueadoAte || 0) } : null; };
    var antes = seguro(bloqueio);
    try { return de(r); } catch (e) {
      seguro(function () { var d = bloqueio(); if (antes && d && d.ate > Date.now() && d.ate !== antes.ate) avisarNoSite(d.id, 'conta-bloqueada'); });
      throw e;
    }
  });

  /* ---- recado do dono: chega em Mensagens mesmo quando acabou a cota de e-mails do dia ---- */
  envolver('donoMensagem', function (r, de) {
    var res, semCota = false; exigirDono(r);
    try { semCota = MailApp.getRemainingDailyQuota() < 1; } catch (e) {}
    var c = contaAlvo(r.id), assunto = limparTexto(r.assunto, 100), texto = String(r.texto || '').trim().slice(0, 4000);
    if (semCota && assunto.length >= 2 && texto.length >= 2) res = { texto: 'Mensagem entregue para ' + c.nome + ' no site. O e-mail não saiu: acabou a cota de hoje.' };
    else res = de(r);
    avisarNoSite(c.id, 'recado-dono', { assunto: assunto, texto: texto });
    return res;
  });

  /* ---- limpeza diária: avisos com mais de 90 dias ---- */
  var limparA = limparVencidos;
  limparVencidos = function () {
    limparA();
    var lock = LockService.getScriptLock(); if (!lock.tryLock(60000)) return;
    try {
      novoPedido();
      var sh = aba('Avisos'), cab = TABELAS.Avisos, n = sh.getLastRow(); if (n < 2) return;
      var v = sh.getRange(2, 1, n - 1, cab.length).getValues(), corte = Date.now() - AVISOS_DIAS * 86400000;
      var fica = v.filter(function (x) { return Number(x[2]) > corte; });
      if (fica.length === v.length) return;
      sh.getRange(2, 1, n - 1, cab.length).clearContent();
      if (fica.length) sh.getRange(2, 1, fica.length, cab.length).setValues(fica);
    } finally { lock.releaseLock(); }
  };
})();

/* ---------------------------- achar pessoas, por faixa de idade ----------------------------
   Faixas: até 12, 13 a 17 e 18 ou mais. Pelo nome (e na lista de perfis) cada um só acha gente da
   própria faixa. Quem não informou a data de nascimento não aparece pelo nome para ninguém.
   Outra faixa (um primo, um irmão) só pelo código de amigo, que a pessoa passa por fora.
   Quem não é amigo não vê quando a conta apareceu nem o que está jogando.
   O dono continua vendo todos, para dar selo e tirar foto imprópria. */
function faixaDe(email) { return faixasDe()[String(email || '').toLowerCase()] || ''; }
function faixasDe() { // uma leitura da aba para a lista inteira
  var m = {}, hoje = diaBR();
  linhas('Idades').forEach(function (l) { var n = textoNascimento(l.nascimento); if (!n) return; var i = idadeEm(n, hoje); m[String(l.email).toLowerCase()] = i < 13 ? 'ate12' : i < 18 ? '13a17' : '18mais'; });
  return m;
}
function mesmaFaixa(a, b, faixas) { var f = faixas || faixasDe(), x = f[String(a.email).toLowerCase()]; return !!x && x === f[String(b.email).toLowerCase()]; }
(function () {
  var buscar = ACOES.buscarAmigos, listar = ACOES.listarPerfis, pedir = ACOES.pedirAmizade, amizades = ACOES.listarAmizades, ver = ACOES.verPerfil;
  function porId() { var m = {}; linhas('Contas').forEach(function (c) { m[String(c.id)] = c; }); return m; }
  function semPresenca(k) { if (k.relacao !== 'amigo') { k.online = false; k.vistoEm = 0; k.jogo = ''; k.codigo = ''; } return k; }
  ACOES.buscarAmigos = function (r) {
    var eu = contaDoToken(r.token).conta, q = String(r.q || '').trim().replace(/^#/, '').toUpperCase();
    if (ehCriador(eu)) { var d = buscar(r); d.porIdade = true; return d; }
    if (q.length < 2) throw erro('Digite pelo menos 2 letras do nome, ou o código de amigo.');
    var pres = mapaPresenca(), rel = relacoesDe(eu.id), fx = faixasDe();
    var l = linhas('Contas').filter(function (c) {
      if (!sim(c.verificado) || String(c.id) === String(eu.id)) return false;
      return codigoAmigo(c.id) === q || (String(c.nome).toUpperCase().indexOf(q) >= 0 && (rel[String(c.id)] || mesmaFaixa(eu, c, fx)));
    }).slice(0, 20);
    return { porIdade: true, contas: l.map(function (c) { var k = cartaoConta(c, pres), pelo = k.codigo === q; k.relacao = rel[k.id] || ''; semPresenca(k); if (pelo) k.codigo = q; return k; }) };
  };
  ACOES.listarPerfis = function (r) {
    var eu = contaDoToken(r.token).conta; if (ehCriador(eu)) return listar(r);
    var pres = mapaPresenca(), rel = relacoesDe(eu.id), fx = faixasDe(), por = 30, ini = Math.max(0, Math.floor(Number(r.inicio) || 0));
    var l = linhas('Contas').filter(function (c) { return sim(c.verificado) && String(c.id) !== String(eu.id) && mesmaFaixa(eu, c, fx); })
      .sort(function (a, b) { return Number(b.criadoEm) - Number(a.criadoEm); });
    return { porIdade: true, contas: l.slice(ini, ini + por).map(function (c) { var k = cartaoConta(c, pres); k.relacao = rel[k.id] || ''; return semPresenca(k); }), total: l.length, proximo: ini + por < l.length ? ini + por : 0 };
  };
  ACOES.pedirAmizade = function (r) {
    var eu = contaDoToken(r.token).conta, outro = achar('Contas', 'id', String(r.id || ''));
    if (outro && String(outro.id) !== String(eu.id) && !amizadeEntre(eu.id, outro.id) && !ehCriador(eu) && !mesmaFaixa(eu, outro) && String(r.codigo || '').trim().replace(/^#/, '').toUpperCase() !== codigoAmigo(outro.id))
      throw erro('Para adicionar esta pessoa, peça o código de amigo dela e procure em Amigos.');
    return pedir(r);
  };
  // quem é menor de 18 vê que o pedido veio de um adulto (ou de conta sem idade)
  ACOES.listarAmizades = function (r) {
    var res = amizades(r), eu = contaDoToken(r.token).conta, fx = faixasDe(), minha = fx[String(eu.email).toLowerCase()] || '', contas = porId();
    if (minha !== '18mais') res.recebidos.forEach(function (k) { var c = contas[k.id], f = c ? fx[String(c.email).toLowerCase()] : ''; if (f === '18mais' || !f) k.adulto = true; });
    res.recebidos.concat(res.enviados).forEach(function (k) { k.online = false; k.vistoEm = 0; k.jogo = ''; });
    return res;
  };
  ACOES.verPerfil = function (r) {
    var res = ver(r), p = res.perfil; if (res.dono || p.relacao === 'amigo') return res;
    var eu = contaOpcional(r.token); if (ehCriador(eu)) return res;
    var alvo = achar('Contas', 'id', String(p.id));
    p.codigo = ''; if (!eu || !mesmaFaixa(eu, alvo)) { p.online = false; p.jogo = ''; p.vistoEm = 0; p.outraFaixa = true; }
    return res;
  };
})();

/* ---------------------------- grupos de jogos ----------------------------
   Uma página própria para juntar jogos: o dono cria, liga os jogos dele e personaliza nome, foto,
   banner, cores e textos (grupos.js no site).
   Quem é quem: 'dono' (um só, muda tudo), 'equipe' (escolhida pelo dono, liga os PRÓPRIOS jogos),
   'membro' (só acompanha) e 'pedido' (esperando o dono, quando a entrada é com aprovação).
   Regras: cada jogo só entra num grupo pela mão de quem publicou, e fica num grupo por vez.
   Segurança, porque criança vê tudo isso:
   - o nome passa pela checagem dos nomes de jogador; os textos, pelas regras dos jogos, sem links nem contatos;
   - foto e banner de imagem só aparecem para os outros DEPOIS do verificador automático (vale para todo mundo,
     com selo ou não). Só entra JPEG simples: nada de GIF, PNG animado ou vídeo, que mostram outra coisa depois;
   - denúncia: com 3 contas diferentes (ou 1 de abuso infantil) o grupo sai do ar e vai para o painel 🛡️.
   Não tem conversa em grupo: isso é do chat.
   O que acontece no grupo também chega em Mensagens (avisarNoSite, tipos "grupo-..." em mensagens.js).
   (fica no fim do arquivo para usar as versões finais de metaConteudo, cartaoConta e verPerfil) */
TABELAS.Grupos = ['id', 'dono', 'chave', 'dados', 'foto', 'fotoPendente', 'banner', 'bannerPendente', 'fotoEstado', 'bannerEstado', 'estado', 'motivo', 'denuncias', 'criadoEm', 'atualizadoEm', 'ativo'];
TABELAS.GrupoMembros = ['grupo', 'conta', 'papel', 'desde'];
TABELAS.GrupoJogos = ['grupo', 'jogo', 'conta', 'desde'];
var GRUPO = {
  MAX_COMUM: 2, MAX_SELO: 5,          // grupos que cada conta pode CRIAR (o criador da Arcádia: sem limite)
  MAX_PARTICIPA: 30,                  // grupos em que a conta entra, contando os dela
  MAX_JOGOS: 40, MAX_EQUIPE: 10,
  MAX_FOTO: 40000, MAX_BANNER: 400000, // caracteres do data: (uns 30 KB e 300 KB)
  IMAGENS_6H: 20, CRIAR_6H: 5,
  POR_PAGINA: 24,
  FORMATOS: ['quadrado', 'escudo', 'hexagono', 'ficha', 'redondo'],
  ENTRADAS: ['aberta', 'pedido'],
};
var GRUPO_LINK = /(https?:|www\.|[a-z0-9-]{2,}\.(com|net|org|gg|io|me|app|link|ly|br|tv|xyz|site|online|store|dev|info|club)\b|[^\s@]+@[^\s@]+|(^|\s)@\w{2,}|(\d[\s().+-]*){8,})/i;
var GRUPO_RESERVADO = /^(a )?arcadia( ia)?\b|\b(oficial|moderacao|moderador(es|as?)?|suporte|administra\w*|admins?)\b/;

function grupoPadrao(nome) {
  return { nome: nome, frase: '', sobre: '', destaque: '#8b5cf6', fundo: 'noite', fonte: 'padrao', efeito: 'nenhum', formato: 'quadrado', entrada: 'aberta',
    banner: { tipo: 'cores', cor1: '#8b5cf6', cor2: '#22d3ee' }, foto: { tipo: 'emoji', emoji: '🎮', cor: '#8b5cf6' }, ordem: [] };
}
function limparNomeGrupo(n) { return limparTexto(n, 30).replace(/\s+/g, ' '); }
function chaveGrupo(nome) { return 'n:' + normalizarTexto(nome, true).replace(/[^a-z0-9]+/g, ''); } // "Os Tapas" e "os-tapas" são o mesmo nome
// limpa tudo o que vem do aparelho: só valores conhecidos passam
function limparGrupo(d, nome) {
  d = d && typeof d === 'object' ? d : {}; var g = grupoPadrao(nome), b = d.banner || {}, f = d.foto || {}, emo = String(f.emoji || '');
  g.frase = limparTexto(d.frase, 80).replace(/\s+/g, ' ');
  g.sobre = String(d.sobre == null ? '' : d.sobre).replace(/[<>\r]/g, '').replace(/\n{3,}/g, '\n\n').trim().slice(0, 600);
  g.destaque = cor6(d.destaque, g.destaque); g.fundo = umDe(d.fundo, PERFIL.FUNDOS); g.fonte = umDe(d.fonte, PERFIL.FONTES); g.efeito = umDe(d.efeito, PERFIL.EFEITOS);
  g.formato = umDe(d.formato, GRUPO.FORMATOS); g.entrada = umDe(d.entrada, GRUPO.ENTRADAS);
  g.banner = { tipo: umDe(b.tipo, ['cores', 'imagem']), cor1: cor6(b.cor1, g.banner.cor1), cor2: cor6(b.cor2, g.banner.cor2) };
  g.foto = { tipo: umDe(f.tipo, ['emoji', 'imagem']), emoji: emo && emo.length <= 12 && !/[<>"'&\s|]/.test(emo) && !ArcadiaFiltro.temProibido(emo) ? emo : g.foto.emoji, cor: cor6(f.cor, g.foto.cor) };
  var ja = {}; g.ordem = (Array.isArray(d.ordem) ? d.ordem : []).map(String).filter(function (k) { if (!/^[co]:[\w-]{1,60}$/.test(k) || ja[k]) return false; ja[k] = 1; return true; }).slice(0, GRUPO.MAX_JOGOS);
  return g;
}
function conferirTextosGrupo(conta, g) {
  if (g.nome.length < 3) throw erro('O nome do grupo precisa ter pelo menos 3 letras.');
  if (!/[a-zA-ZÀ-ÿ0-9]{2}/.test(g.nome)) throw erro('Use letras ou números no nome do grupo.');
  conferirTextos(conta, g.nome, g.frase + ' \n ' + g.sobre, '');
  if (avaliarNome(g.nome) !== 'ok' || ArcadiaFiltro.temProibido(g.nome)) throw erro('Esse nome de grupo não segue as regras da ' + CONFIG.NOME + '. Escolha outro.');
  if (ArcadiaFiltro.temProibido(g.frase)) throw erro('A frase do grupo tem uma palavra que não é permitida.');
  if (ArcadiaFiltro.temProibido(g.sobre)) throw erro('O texto "sobre" tem uma palavra que não é permitida.');
  if (GRUPO_LINK.test(g.nome) || GRUPO_LINK.test(g.frase) || GRUPO_LINK.test(g.sobre)) throw erro('Links, @ de redes sociais, e-mails e telefones não podem ir na página do grupo. Tire e salve de novo.');
  if (!ehCriador(conta) && GRUPO_RESERVADO.test(normalizarTexto(g.nome, true))) throw erro('Esse nome parece de um grupo da equipe da ' + CONFIG.NOME + '. Escolha outro.');
}
function nomeDeGrupoLivre(nome, menosId) {
  var k = chaveGrupo(nome);
  if (linhas('Grupos').some(function (x) { return sim(x.ativo) && String(x.chave) === k && String(x.id) !== menosId; })) throw erro('Já existe um grupo com esse nome. Escolha outro.');
  return k;
}
// JPEG de verdade, com o tamanho que o site gera. Olha só o começo e o fim do arquivo.
function tamanhoJpeg(uri) {
  var m = /^data:image\/jpeg;base64,([A-Za-z0-9+\/]+={0,2})$/.exec(uri); if (!m || m[1].length % 4) return null;
  var ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  var bytes = function (t) { var o = []; for (var i = 0; i + 3 < t.length; i += 4) { var n = 0; for (var j = 0; j < 4; j++) n = n * 64 + Math.max(0, ABC.indexOf(t.charAt(i + j))); o.push((n >> 16) & 255, (n >> 8) & 255, n & 255); } var s = t.slice(-2); return s === '==' ? o.slice(0, -2) : s.charAt(1) === '=' ? o.slice(0, -1) : o; };
  var b = bytes(m[1].slice(0, 32000)), fim = bytes(m[1].slice(-8)), n = fim.length;
  if (b[0] !== 0xFF || b[1] !== 0xD8 || fim[n - 2] !== 0xFF || fim[n - 1] !== 0xD9) return null;
  for (var p = 2; p + 9 < b.length;) {
    if (b[p] !== 0xFF) return null;
    var mk = b[p + 1], tam = b[p + 2] * 256 + b[p + 3]; if (tam < 2) return null;
    if (mk === 0xC0 || mk === 0xC2) return { a: b[p + 5] * 256 + b[p + 6], l: b[p + 7] * 256 + b[p + 8] };
    p += 2 + tam;
  }
  return null;
}
function conferirImagemGrupo(uri, qual) {
  var foto = qual === 'foto', t = uri.length <= (foto ? GRUPO.MAX_FOTO : GRUPO.MAX_BANNER) ? tamanhoJpeg(uri) : { grande: true };
  if (t && t.grande) throw erro((foto ? 'Foto' : 'Banner') + ' grande demais. Tente outra imagem.');
  if (!t || t.l < 64 || t.a < 64 || t.l > 2000 || t.a > 2000) throw erro('Essa imagem não pode ser usada. Escolha de novo pelo site.');
}
// no máximo n vezes a cada 6 horas (contado na memória rápida)
function freioGrupo(oque, conta, n, msg) { var k = 'gfreio:' + oque + ':' + conta.id, v = Number(cache().get(k) || 0); if (v >= n && !ehCriador(conta)) throw erro(msg); cache().put(k, String(v + 1), 21600); }

function grupoAtivo(id) { var g = achar('Grupos', 'id', String(id || '')); if (!g || !sim(g.ativo)) throw erro('Esse grupo não existe mais.'); return g; }
function dadosGrupo(g) { var d = jsonOu(g.dados, {}); return limparGrupo(d, limparNomeGrupo(d.nome)); }
function papelNoGrupo(gid, conta) { if (!conta) return ''; var C = cid(conta.id), m = linhas('GrupoMembros').filter(function (x) { return x.grupo === gid && x.conta === C; })[0]; return m ? String(m.papel) : ''; }
// aviso em Mensagens para o dono do grupo (ou para outra conta, com o "c" na frente)
function avisarGrupo(g, tipo, mais, para) { var d = { id: String(g.id), nome: dadosGrupo(g).nome }; for (var k in mais) d[k] = mais[k]; avisarNoSite(String(para || g.dono).slice(1), tipo, d); }
// muita gente pedindo para entrar vira um aviso só a cada 6 horas
function avisarPedidoGrupo(g, conta) { var k = 'gpedido:' + g.id; if (cache().get(k)) return; cache().put(k, '1', 21600); avisarGrupo(g, 'grupo-pedido', { quem: nomeVisivel(conta.nome) }); }
function linhaMembro(gid, contaId) { var C = cid(contaId); return linhas('GrupoMembros').filter(function (x) { return x.grupo === gid && x.conta === C; })[0] || null; }
function soDono(gid, conta) { var g = grupoAtivo(gid); if (g.dono !== cid(conta.id)) throw erro('Só o dono do grupo pode fazer isso.'); return g; }
function maxGrupos(conta) { return ehCriador(conta) ? 0 : seloDe(conta) ? GRUPO.MAX_SELO : GRUPO.MAX_COMUM; }
function chaveImgGrupo(gid, qual, v) { return (qual === 'foto' ? 'gf:' : 'gb:') + gid + ':' + v; }
function apagarImgGrupo(gid, qual, v) { if (v) { apagarBlob(chaveImgGrupo(gid, qual, v)); cache().remove(chaveImgGrupo(gid, qual, v)); } }
function esquecerListaGrupos() { cache().remove('grupos:lista'); }
function pessoaGrupo(c) { var k = cartaoConta(c, {}), o = { id: k.id, nome: k.nome, foto: k.foto, selo: k.selo }; if (k.selos) o.selos = k.selos; return o; } // sem código de amigo nem on-line
function versaoTxt(v) { return v ? String(v) : ''; }

// jogos do grupo que o visitante pode ver, na ordem que o dono escolheu
function jogosDoGrupo(gid, d) {
  var mod = mapaModeracao(), selos = mapaSelos(), porId = {}, pos = {};
  linhas('Conteudos').forEach(function (c) { porId[String(c.id)] = c; });
  d.ordem.forEach(function (k, i) { pos[k] = i + 1; });
  return linhas('GrupoJogos').filter(function (x) { return x.grupo === gid; }).map(function (x) {
    var k = String(x.jogo), id = k.slice(2), m;
    if (k.charAt(0) === 'o') m = { t: 'o', id: id };
    else { var c = porId[id]; if (!c || !sim(c.ativo) || c.tipo !== 'jogo' || !visivel(c, mod, selos)) return null; m = metaConteudo(c, null, selos); m.t = 'c'; }
    m.chave = k; m.donoDoLink = String(x.conta).slice(1); m._p = pos[k] || 1000 + Number(x.desde) / 1e13; return m;
  }).filter(Boolean).sort(function (a, b) { return a._p - b._p; }).map(function (m) { delete m._p; return m; });
}
// lista pública de todos os grupos (sem imagens), guardada 2 min na memória rápida para não abrir a planilha a cada visita
function resumoGrupos() {
  var g = cache().get('grupos:lista'); if (g) { try { return JSON.parse(g); } catch (e) {} }
  var membros = {}, jogos = {}, contas = {};
  linhas('GrupoMembros').forEach(function (m) { if (m.papel !== 'pedido') membros[m.grupo] = (membros[m.grupo] || 0) + 1; });
  linhas('GrupoJogos').forEach(function (j) { jogos[j.grupo] = (jogos[j.grupo] || 0) + 1; });
  linhas('Contas').forEach(function (c) { contas[cid(c.id)] = c; });
  var l = linhas('Grupos').filter(function (x) { return sim(x.ativo) && String(x.estado) !== 'oculto' && contas[x.dono]; }).map(function (x) {
    var d = dadosGrupo(x);
    return { id: String(x.id), nome: d.nome, frase: d.frase, destaque: d.destaque, formato: d.formato, cor1: d.banner.cor1, cor2: d.banner.cor2, emoji: d.foto.emoji, cor: d.foto.cor, foto: d.foto.tipo === 'imagem' ? versaoTxt(x.foto) : '',
      dono: nomeVisivel(contas[x.dono].nome), membros: membros[x.id] || 0, jogos: jogos[x.id] || 0, em: Number(x.atualizadoEm) };
  }).sort(function (a, b) { return (b.jogos > 0) - (a.jogos > 0) || b.membros - a.membros || b.em - a.em; });
  try { cache().put('grupos:lista', JSON.stringify(l), 120); } catch (e) {} // passou de 100 KB: fica sem guardar
  return l;
}

var ACOES_GRUPOS = {
  listarGrupos: function (r) {
    var todos = resumoGrupos(), q = normalizarTexto(String(r.q || '').slice(0, 40), true).trim(), ini = Math.max(0, Math.floor(Number(r.inicio) || 0)), conta = contaOpcional(r.token), res = {};
    var l = q ? todos.filter(function (g) { return normalizarTexto(g.nome + ' ' + g.frase + ' ' + g.dono, true).indexOf(q) >= 0; }) : todos;
    res.grupos = l.slice(ini, ini + GRUPO.POR_PAGINA); res.total = l.length; res.proximo = ini + GRUPO.POR_PAGINA < l.length ? ini + GRUPO.POR_PAGINA : 0;
    if (conta && !ini && !q) {
      var C = cid(conta.id), papel = {}, porId = {}, pedidos = {};
      linhas('GrupoMembros').forEach(function (m) { if (m.conta === C) papel[m.grupo] = String(m.papel); if (m.papel === 'pedido') pedidos[m.grupo] = (pedidos[m.grupo] || 0) + 1; });
      todos.forEach(function (g) { porId[g.id] = g; });
      // o dono continua vendo o grupo dele mesmo fora do ar
      linhas('Grupos').forEach(function (x) { if (x.dono === C && sim(x.ativo) && !porId[x.id]) { var d = dadosGrupo(x); porId[x.id] = { id: String(x.id), nome: d.nome, frase: d.frase, destaque: d.destaque, formato: d.formato, cor1: d.banner.cor1, cor2: d.banner.cor2, emoji: d.foto.emoji, cor: d.foto.cor, foto: '', dono: conta.nome, membros: 0, jogos: 0, foraDoAr: true }; } });
      var ordem = { dono: 0, equipe: 1, membro: 2, pedido: 3 };
      res.meus = Object.keys(papel).filter(function (id) { return porId[id]; }).map(function (id) { var g = {}; for (var k in porId[id]) g[k] = porId[id][k]; g.papel = papel[id]; if (papel[id] === 'dono') g.pedidos = pedidos[id] || 0; return g; })
        .sort(function (a, b) { return ordem[a.papel] - ordem[b.papel]; });
      var meus = res.meus.filter(function (g) { return g.papel === 'dono'; }).length, max = maxGrupos(conta);
      res.limite = max; res.podeCriar = !max || meus < max;
    }
    return res;
  },
  // fotos dos cartões, várias de uma vez (só as já aprovadas)
  fotosGrupos: function (r) {
    var pedido = (Array.isArray(r.fotos) ? r.fotos : []).map(String).filter(function (k) { return /^g\w{8,20}:\d{5,16}$/.test(k); }).slice(0, GRUPO.POR_PAGINA + 10), fotos = {};
    if (!pedido.length) return { fotos: fotos };
    var ok = {}; linhas('Grupos').forEach(function (x) { if (sim(x.ativo) && String(x.estado) !== 'oculto' && x.foto) ok[x.id + ':' + versaoTxt(x.foto)] = 1; });
    pedido = pedido.filter(function (k) { return ok[k]; });
    var c = cache().getAll(pedido.map(function (k) { return 'gf:' + k; }));
    pedido.forEach(function (k) { var d = c['gf:' + k] || lerBlob('gf:' + k); if (d) { fotos[k] = d; if (!c['gf:' + k]) cache().put('gf:' + k, d, 21600); } });
    return { fotos: fotos };
  },
  verGrupo: function (r) {
    var g = grupoAtivo(r.id), gid = String(g.id), eu = contaOpcional(r.token), dono = !!eu && g.dono === cid(eu.id), criador = ehCriador(eu), oculto = String(g.estado) === 'oculto';
    if (oculto && !dono) throw erro('Esse grupo está fora do ar.');
    var d = dadosGrupo(g), ms = linhas('GrupoMembros').filter(function (m) { return m.grupo === gid; }), papel = papelNoGrupo(gid, eu), contas = {};
    linhas('Contas').forEach(function (c) { contas[cid(c.id)] = c; });
    var lista = function (p) { return ms.filter(function (m) { return m.papel === p && contas[m.conta]; }).map(function (m) { return pessoaGrupo(contas[m.conta]); }); };
    var res = { grupo: d, id: gid, dono: lista('dono')[0] || null, equipe: lista('equipe'), membros: ms.filter(function (m) { return m.papel !== 'pedido'; }).length, criadoEm: Number(g.criadoEm), jogos: jogosDoGrupo(gid, d), papel: papel,
      fotoVersao: versaoTxt(g.foto), bannerVersao: versaoTxt(g.banner), podeModerar: criador && !dono };
    delete res.grupo.ordem;
    // na equipe, quem já ligou jogo é autor e aparece para todos; o resto só para o próprio grupo e para gente da mesma faixa de idade
    if (res.equipe.length && !criador && papel !== 'dono' && papel !== 'equipe') {
      var autores = {}, fx = eu ? faixasDe() : {}; linhas('GrupoJogos').forEach(function (j) { if (j.grupo === gid) autores[j.conta] = 1; });
      res.equipe = ms.filter(function (m) { var c = contas[m.conta]; return m.papel === 'equipe' && c && (autores[m.conta] || (eu && mesmaFaixa(eu, c, fx))); }).map(function (m) { return pessoaGrupo(contas[m.conta]); });
    }
    if (dono) {
      res.pedidos = lista('pedido'); res.fotoPendente = versaoTxt(g.fotoPendente); res.bannerPendente = versaoTxt(g.bannerPendente);
      var av = [];
      if (oculto) av.push('Seu grupo está fora do ar (' + (g.motivo || 'denúncias') + '). O criador da Arcádia vai olhar.');
      var esp = [g.fotoPendente ? 'foto' : '', g.bannerPendente ? 'banner' : ''].filter(String);
      if (esp.length) av.push((esp.length > 1 ? 'A foto e o banner novos estão' : esp[0] === 'foto' ? 'A foto nova está' : 'O banner novo está') + ' em verificação automática. Por enquanto, só você vê.');
      [['foto', 'A foto'], ['banner', 'O banner']].forEach(function (q) {
        var e = String(g[q[0] + 'Estado'] || '');
        if (e && !g[q[0] + 'Pendente']) av.push(q[1] + ' foi ' + (q[0] === 'foto' ? 'barrada' : 'barrado') + ' pela verificação (' + e + '). Escolha outra imagem.');
      });
      res.avisos = av;
    }
    return res;
  },
  // foto grande e banner do grupo: a imagem que ainda não passou na verificação só sai para o dono
  imagemGrupo: function (r) {
    var g = grupoAtivo(r.id), qual = r.qual === 'foto' ? 'foto' : 'banner', v = String(r.versao || ''), eu = contaOpcional(r.token), dono = !!eu && g.dono === cid(eu.id);
    var pode = v && ((versaoTxt(g[qual]) === v && (String(g.estado) !== 'oculto' || dono)) || (dono && versaoTxt(g[qual + 'Pendente']) === v));
    var k = chaveImgGrupo(g.id, qual, v), img = pode ? cache().get(k) || lerBlob(k) : null; if (!img) throw erro('Imagem não encontrada.');
    try { cache().put(k, img, 21600); } catch (e) {} // banner acima de 100 KB não cabe na memória rápida
    return { imagem: img, versao: v };
  },
  membrosGrupo: function (r) {
    // só para quem tem conta, e cada um vê gente da própria faixa de idade (o dono do grupo e o da Arcádia veem todos)
    var eu = contaDoToken(r.token).conta, fx = faixasDe(), g = grupoAtivo(r.id), todos = ehCriador(eu) || g.dono === cid(eu.id), gid = String(g.id), ini = Math.max(0, Math.floor(Number(r.inicio) || 0)), contas = {}; if (String(g.estado) === 'oculto') throw erro('Esse grupo está fora do ar.');
    linhas('Contas').forEach(function (c) { contas[cid(c.id)] = c; });
    var l = linhas('GrupoMembros').filter(function (m) { return m.grupo === gid && m.papel === 'membro' && contas[m.conta] && (todos || mesmaFaixa(eu, contas[m.conta], fx)); }).sort(function (a, b) { return Number(b.desde) - Number(a.desde); });
    return { membros: l.slice(ini, ini + GRUPO.POR_PAGINA).map(function (m) { return pessoaGrupo(contas[m.conta]); }), total: l.length, porIdade: !todos, proximo: ini + GRUPO.POR_PAGINA < l.length ? ini + GRUPO.POR_PAGINA : 0 };
  },
  criarGrupo: function (r) {
    var conta = contaDoToken(r.token).conta, C = cid(conta.id), g = grupoPadrao(limparNomeGrupo(r.nome)), max = maxGrupos(conta);
    if (avaliarNome(conta.nome) !== 'ok') throw erro('Troque o seu nome em "Minha conta" antes de criar um grupo.');
    if (max && linhas('Grupos').filter(function (x) { return x.dono === C && sim(x.ativo); }).length >= max) throw erro('Sua conta pode criar até ' + max + ' grupos. Apague um para criar outro.');
    if (linhas('GrupoMembros').filter(function (m) { return m.conta === C; }).length >= GRUPO.MAX_PARTICIPA && max) throw erro('Você já está em ' + GRUPO.MAX_PARTICIPA + ' grupos. Saia de um para criar outro.');
    conferirTextosGrupo(conta, g); var chave = nomeDeGrupoLivre(g.nome, '');
    freioGrupo('criar', conta, GRUPO.CRIAR_6H, 'Você criou muitos grupos hoje. Tente mais tarde.');
    var id = 'g' + aleatorio().slice(0, 11), agora = Date.now();
    inserir('Grupos', { id: id, dono: C, chave: chave, dados: JSON.stringify(g), foto: '', fotoPendente: '', banner: '', bannerPendente: '', fotoEstado: '', bannerEstado: '', estado: 'publico', motivo: '', denuncias: 0, criadoEm: agora, atualizadoEm: agora, ativo: true });
    inserir('GrupoMembros', { grupo: id, conta: C, papel: 'dono', desde: agora });
    esquecerListaGrupos();
    return ACOES.verGrupo({ id: id, token: r.token });
  },
  // salva a personalização. foto/banner: "data:image/jpeg..." = imagem nova; '' = tirar; ausente = não mexeu
  salvarGrupo: function (r) {
    var conta = contaDoToken(r.token).conta, g = soDono(r.id, conta), gid = String(g.id), pedido = r.grupo && typeof r.grupo === 'object' ? r.grupo : {}, d = limparGrupo(pedido, limparNomeGrupo(pedido.nome)), mud = {}, novas = 0;
    if (!Array.isArray(pedido.ordem)) d.ordem = dadosGrupo(g).ordem; // não mexeu nos jogos
    conferirTextosGrupo(conta, d); mud.chave = nomeDeGrupoLivre(d.nome, gid);
    ['foto', 'banner'].forEach(function (q) { if (typeof r[q] === 'string' && r[q]) { conferirImagemGrupo(r[q], q); novas++; } });
    if (novas) freioGrupo('imagem', conta, GRUPO.IMAGENS_6H, 'Você trocou muitas imagens agora há pouco. Tente mais tarde.');
    ['foto', 'banner'].forEach(function (q) {
      if (typeof r[q] !== 'string') return;
      apagarImgGrupo(gid, q, versaoTxt(g[q + 'Pendente'])); mud[q + 'Pendente'] = ''; mud[q + 'Estado'] = '';
      if (!r[q]) { apagarImgGrupo(gid, q, versaoTxt(g[q])); mud[q] = ''; return; }
      var v = String(Date.now()); gravarBlob(chaveImgGrupo(gid, q, v), r[q]); mud[q + 'Pendente'] = v;
    });
    var tem = function (q) { return mud[q] !== undefined ? mud[q] : versaoTxt(g[q]); }, temP = function (q) { return mud[q + 'Pendente'] !== undefined ? mud[q + 'Pendente'] : versaoTxt(g[q + 'Pendente']); };
    if (d.foto.tipo === 'imagem' && !tem('foto') && !temP('foto')) d.foto.tipo = 'emoji';
    if (d.banner.tipo === 'imagem' && !tem('banner') && !temP('banner')) d.banner.tipo = 'cores';
    mud.dados = JSON.stringify(d); mud.atualizadoEm = Date.now();
    atualizar('Grupos', g, mud); esquecerListaGrupos();
    if (novas) pedirVerificacao();
    return ACOES.verGrupo({ id: gid, token: r.token });
  },
  apagarGrupo: function (r) { var conta = contaDoToken(r.token).conta; apagarGrupoTodo(soDono(r.id, conta), 'apagado pelo dono'); return {}; },
  entrarGrupo: function (r) {
    var conta = contaDoToken(r.token).conta, g = grupoAtivo(r.id), gid = String(g.id), ja = papelNoGrupo(gid, conta), C = cid(conta.id);
    if (String(g.estado) === 'oculto') throw erro('Esse grupo está fora do ar.');
    if (ja) return { papel: ja };
    if (linhas('GrupoMembros').filter(function (m) { return m.conta === C; }).length >= GRUPO.MAX_PARTICIPA) throw erro('Você já está em ' + GRUPO.MAX_PARTICIPA + ' grupos. Saia de um para entrar em outro.');
    var papel = dadosGrupo(g).entrada === 'pedido' ? 'pedido' : 'membro';
    inserir('GrupoMembros', { grupo: gid, conta: C, papel: papel, desde: Date.now() }); esquecerListaGrupos();
    if (papel === 'pedido') avisarPedidoGrupo(g, conta);
    return { papel: papel };
  },
  // sai do grupo (ou cancela o pedido); os jogos da pessoa saem junto
  sairGrupo: function (r) {
    var conta = contaDoToken(r.token).conta, g = grupoAtivo(r.id), m = linhaMembro(String(g.id), conta.id);
    if (m && m.papel === 'dono') throw erro('O dono não sai do grupo. Se quiser, apague o grupo em Personalizar.');
    if (m) tirarDoGrupo(m);
    return { papel: '' };
  },
  // o dono aceita ou recusa um pedido, põe ou tira alguém da equipe, ou tira a pessoa do grupo
  papelGrupo: function (r) {
    var conta = contaDoToken(r.token).conta, g = soDono(r.id, conta), gid = String(g.id), m = linhaMembro(gid, String(r.conta || '')), papel = String(r.papel || '');
    if (!m) throw erro('Essa pessoa não está mais no grupo.');
    if (m.papel === 'dono') throw erro('Esse é você 🙂');
    if (papel === 'fora') { tirarDoGrupo(m); return { papel: '' }; }
    if (papel !== 'membro' && papel !== 'equipe') throw erro('Papel inválido.');
    if (m.papel === 'pedido' && papel === 'equipe') throw erro('Aceite a pessoa antes de pôr na equipe.');
    if (papel === 'equipe' && m.papel !== 'equipe' && linhas('GrupoMembros').filter(function (x) { return x.grupo === gid && x.papel === 'equipe'; }).length >= GRUPO.MAX_EQUIPE) throw erro('A equipe tem lugar para ' + GRUPO.MAX_EQUIPE + ' pessoas.');
    if (m.papel === 'equipe' && papel === 'membro') tirarJogosDe(gid, m.conta);
    var antes = String(m.papel); atualizar('GrupoMembros', m, { papel: papel }); esquecerListaGrupos();
    if (antes === 'pedido') avisarGrupo(g, 'grupo-aceito', {}, m.conta); else if (papel === 'equipe' && antes !== 'equipe') { var ke = 'gequipe:' + g.id + ':' + m.conta; if (!cache().get(ke)) { cache().put(ke, '1', 21600); avisarGrupo(g, 'grupo-equipe', {}, m.conta); } }
    return { papel: papel };
  },
  // jogos que a pessoa publicou, com o grupo de cada um (para a janela "Ligar jogos")
  jogosParaLigar: function (r) {
    var conta = contaDoToken(r.token).conta, g = grupoAtivo(r.id), gid = String(g.id), papel = papelNoGrupo(gid, conta), nomes = {}, onde = {};
    if (papel !== 'dono' && papel !== 'equipe') throw erro('Só o dono e a equipe ligam jogos.');
    linhas('Grupos').forEach(function (x) { if (sim(x.ativo)) nomes[x.id] = dadosGrupo(x).nome; });
    linhas('GrupoJogos').forEach(function (x) { onde[x.jogo] = String(x.grupo); });
    var com = function (m, k) { m.chave = k; m.aqui = onde[k] === gid; m.outroGrupo = onde[k] && onde[k] !== gid ? nomes[onde[k]] || '' : ''; return m; };
    return { jogos: ACOES.meusConteudos({ token: r.token }).conteudos.filter(function (c) { return c.tipo === 'jogo'; }).map(function (c) { return com(c, 'c:' + c.id); }), oficiais: ehCriador(conta), oficiaisAqui: Object.keys(onde).filter(function (k) { return k.charAt(0) === 'o' && onde[k] === gid; }) };
  },
  // liga um jogo ao grupo: só quem publicou o jogo. Os jogos oficiais da Arcádia (o:...) são do criador
  ligarJogo: function (r) {
    var conta = contaDoToken(r.token).conta, g = grupoAtivo(r.id), gid = String(g.id), k = String(r.jogo || ''), papel = papelNoGrupo(gid, conta);
    if (papel !== 'dono' && papel !== 'equipe') throw erro('Só o dono e a equipe ligam jogos.');
    if (/^o:[\w-]{1,60}$/.test(k)) { if (!ehCriador(conta)) throw erro('Os jogos oficiais são do criador da Arcádia.'); }
    else { var c = /^c:/.test(k) ? conteudoAtivo(k.slice(2)) : null; if (!c || c.tipo !== 'jogo') throw erro('Escolha um jogo publicado.'); if (c.autorEmail !== conta.email) throw erro('Só quem publicou o jogo pode ligar ele a um grupo.'); }
    var l = linhas('GrupoJogos'), ja = l.filter(function (x) { return x.jogo === k; })[0];
    if (ja && ja.grupo === gid) return {};
    if (ja && linhas('Grupos').some(function (x) { return x.id === ja.grupo && sim(x.ativo); })) throw erro('Esse jogo já está em outro grupo. Tire de lá primeiro.');
    if (l.filter(function (x) { return x.grupo === gid; }).length >= GRUPO.MAX_JOGOS) throw erro('O grupo já tem ' + GRUPO.MAX_JOGOS + ' jogos.');
    if (ja) apagarLinha('GrupoJogos', ja);
    inserir('GrupoJogos', { grupo: gid, jogo: k, conta: cid(conta.id), desde: Date.now() }); esquecerListaGrupos();
    return {};
  },
  // tira um jogo do grupo: quem ligou ou o dono
  desligarJogo: function (r) {
    var conta = contaDoToken(r.token).conta, g = grupoAtivo(r.id), k = String(r.jogo || ''), x = linhas('GrupoJogos').filter(function (y) { return y.grupo === g.id && y.jogo === k; })[0];
    if (!x) return {};
    if (x.conta !== cid(conta.id) && g.dono !== cid(conta.id)) throw erro('Só quem ligou o jogo ou o dono do grupo pode tirar.');
    apagarLinha('GrupoJogos', x); esquecerListaGrupos();
    return {};
  },
  denunciarGrupo: function (r) {
    var conta = contaDoToken(r.token).conta, g = grupoAtivo(r.id), motivo = String(r.motivo || ''), chave = 'grupo:' + g.id, todas = linhas('Denuncias'), hoje = Date.now() - 86400000;
    if (!MOTIVOS_DENUNCIA[motivo]) throw erro('Escolha o motivo da denúncia.');
    if (g.dono === cid(conta.id)) throw erro('Esse grupo é seu 🙂');
    if (todas.some(function (d) { return d.id === chave && d.email === conta.email; })) return { jaDenunciou: true };
    if (todas.filter(function (d) { return d.email === conta.email && Number(d.data) > hoje; }).length >= DENUNCIAS_POR_DIA) throw erro('Você já fez muitas denúncias hoje. Tente amanhã.');
    inserir('Denuncias', { id: chave, email: conta.email, motivo: motivo, texto: limparTexto(r.texto, 300).replace(/^[=+@-]+/, ''), data: Date.now() });
    var n = Number(g.denuncias || 0) + 1, mud = { denuncias: n }, dono = achar('Contas', 'id', String(g.dono).slice(1)), ocultou = false;
    if (String(g.estado) !== 'oculto' && !ehCriador(dono) && (motivo === 'menor' || n >= DENUNCIAS_PARA_OCULTAR)) { mud.estado = 'oculto'; mud.motivo = 'denúncias: ' + MOTIVOS_DENUNCIA[motivo]; ocultou = true; }
    atualizar('Grupos', g, mud);
    if (ocultou) {
      esquecerListaGrupos(); avisarGrupo(g, 'grupo-oculto', { motivo: 'denuncias' });
      try {
        avisarCriador('🚩 Grupo tirado do ar por denúncias', '<p>O grupo <b>' + dadosGrupo(g).nome + '</b> saiu do ar sozinho depois de ' + n + ' denúncia' + (n > 1 ? 's' : '') + ' (última: ' + MOTIVOS_DENUNCIA[motivo] + '). Os jogos ligados a ele continuam normais.</p><p>No site, abra <b>🛡️ Moderação</b> para liberar de volta ou apagar. O painel mostra só nomes, sem imagens.</p>' +
          (motivo === 'menor' ? '<p><b>Denúncia de abuso infantil:</b> não abra o grupo. Se houver suspeita, denuncie em <a style="color:#c4b5fd" href="https://new.safernet.org.br/denuncie">new.safernet.org.br/denuncie</a> e apague pelo painel.</p>' : ''));
      } catch (e) { console.error(e); }
    }
    return { oculto: ocultou };
  },
};
for (var acaoGrupo in ACOES_GRUPOS) ACOES[acaoGrupo] = ACOES_GRUPOS[acaoGrupo];
['listarGrupos', 'fotosGrupos', 'verGrupo', 'imagemGrupo', 'membrosGrupo', 'jogosParaLigar'].forEach(function (a) { SEM_FILA[a] = 1; }); // só leem

// apagar linhas uma a uma muda a numeração das outras: relê a aba a cada vez
function apagarLinhasOnde(nome, serve) { for (var i = 0; i < 5000; i++) { var x = linhas(nome).filter(serve)[0]; if (!x) return; apagarLinha(nome, x); } }
function tirarJogosDe(gid, contaCid) { apagarLinhasOnde('GrupoJogos', function (x) { return x.grupo === gid && x.conta === contaCid; }); }
function tirarDoGrupo(m) { var gid = m.grupo, c = m.conta; apagarLinha('GrupoMembros', m); tirarJogosDe(gid, c); esquecerListaGrupos(); }
function apagarGrupoTodo(g, motivo) {
  var gid = String(g.id);
  ['foto', 'banner'].forEach(function (q) { apagarImgGrupo(gid, q, versaoTxt(g[q])); apagarImgGrupo(gid, q, versaoTxt(g[q + 'Pendente'])); });
  atualizar('Grupos', g, { ativo: false, dados: '', chave: '', foto: '', banner: '', fotoPendente: '', bannerPendente: '', motivo: motivo, atualizadoEm: Date.now() });
  apagarLinhasOnde('GrupoJogos', function (x) { return x.grupo === gid; }); apagarLinhasOnde('GrupoMembros', function (x) { return x.grupo === gid; });
  esquecerListaGrupos();
}
(function () {
  var fila = ACOES.filaModeracao, moderar = ACOES.moderar, pendentes = ACOES.verificadorPendentes, baixarV = ACOES.verificadorBaixar, resultado = ACOES.verificadorResultado, verP = ACOES.verPerfil;
  // painel 🛡️: grupos denunciados, fora do ar ou com imagem barrada (só nomes)
  ACOES.filaModeracao = function (r) {
    var res = fila(r), contas = {}, porMotivo = {};
    linhas('Contas').forEach(function (c) { contas[cid(c.id)] = c; });
    linhas('Denuncias').forEach(function (d) { if (String(d.id).indexOf('grupo:') !== 0) return; var m = porMotivo[d.id] = porMotivo[d.id] || {}; m[d.motivo] = (m[d.motivo] || 0) + 1; });
    var l = linhas('Grupos').filter(function (x) { return sim(x.ativo) && (String(x.estado) === 'oculto' || Number(x.denuncias) > 0 || x.fotoEstado || x.bannerEstado); }).map(function (x) {
      var k = 'grupo:' + x.id, oculto = String(x.estado) === 'oculto', barrada = x.fotoEstado || x.bannerEstado;
      return { id: k, nome: 'Grupo ' + dadosGrupo(x).nome, tipo: 'grupo', autor: contas[x.dono] ? contas[x.dono].nome : '?', estado: oculto ? 'oculto' : 'publico', estadoTexto: oculto ? 'Fora do ar (' + (x.motivo || 'denúncias') + ')' : barrada ? 'No ar · imagem barrada pelo verificador (' + barrada + ')' : 'No ar',
        motivo: String(x.motivo || ''), denuncias: Number(x.denuncias || 0), motivos: porMotivo[k] || {}, atualizadoEm: Number(x.atualizadoEm || 0) };
    });
    res.fila = l.filter(function (x) { return x.estado === 'oculto'; }).concat(res.fila, l.filter(function (x) { return x.estado !== 'oculto'; })).slice(0, 200);
    return res;
  };
  ACOES.moderar = function (r) {
    var m = /^grupo:(g\w+)$/.exec(String(r.id || '')); if (!m) return moderar(r);
    var eu = contaDoToken(r.token).conta; if (!ehCriador(eu)) throw erro('Só o criador da Arcádia pode moderar.');
    var g = grupoAtivo(m[1]), op = String(r.opcao || ''), meu = g.dono === cid(eu.id), estava = String(g.estado);
    if (!meu && op === 'remover') avisarGrupo(g, 'grupo-apagado');
    if (op === 'restaurar') atualizar('Grupos', g, { estado: 'publico', motivo: 'liberado pelo criador', denuncias: 0, fotoEstado: '', bannerEstado: '' });
    else if (op === 'ocultar') atualizar('Grupos', g, { estado: 'oculto', motivo: 'escondido pelo criador' });
    else if (op === 'remover') apagarGrupoTodo(g, 'apagado pelo criador');
    else throw erro('Ação de moderação inválida.');
    if (!meu && op === 'ocultar' && estava !== 'oculto') avisarGrupo(g, 'grupo-oculto', { motivo: 'dono' }); else if (!meu && op === 'restaurar' && estava === 'oculto') avisarGrupo(g, 'grupo-voltou');
    esquecerListaGrupos();
    return {};
  };
  // verificador automático: cada imagem é um item ("grupo:ID:foto"), para uma ruim não derrubar a outra
  function imgDe(r) { var m = /^grupo:(g\w+):(foto|banner)$/.exec(String(r.id || '')); return m ? { id: m[1], qual: m[2] } : null; }
  ACOES.verificadorPendentes = function (r) {
    var res = pendentes(r), max = Math.min(Number(r.max) || 20, 50), novos = [];
    linhas('Grupos').forEach(function (g) { if (sim(g.ativo)) ['foto', 'banner'].forEach(function (q) { var v = versaoTxt(g[q + 'Pendente']); if (v) novos.push({ id: 'grupo:' + g.id + ':' + q, versao: v, tipo: 'perfil' }); }); });
    res.pendentes = novos.concat(res.pendentes).slice(0, max);
    return res;
  };
  ACOES.verificadorBaixar = function (r) {
    var x = imgDe(r); if (!x) return baixarV(r);
    exigirVerificador(r);
    var g = grupoAtivo(x.id), v = versaoTxt(g[x.qual + 'Pendente']); if (!v) throw erro('Nada para verificar.');
    // tipo "perfil": o verificador trata igual a um banner de perfil (só imagens)
    return { id: String(r.id), versao: v, tipo: 'perfil', exigirImagem: true, nome: '', descricao: '', capa: '', dados: JSON.stringify({ imagem: lerBlob(chaveImgGrupo(x.id, x.qual, v)) || '' }) };
  };
  ACOES.verificadorResultado = function (r) {
    var x = imgDe(r); if (!x) return resultado(r);
    exigirVerificador(r);
    var g = achar('Grupos', 'id', x.id), q = x.qual, v = g && sim(g.ativo) ? versaoTxt(g[q + 'Pendente']) : '';
    if (!v || v !== String(r.versao)) return { ignorado: true }; // o dono trocou no meio: verifica a imagem nova depois
    var mud = {}; mud[q + 'Pendente'] = '';
    if (r.ok) { if (g[q]) apagarImgGrupo(x.id, q, versaoTxt(g[q])); mud[q] = v; mud[q + 'Estado'] = ''; atualizar('Grupos', g, mud); esquecerListaGrupos(); avisarGrupo(g, 'grupo-imagem', { qual: q }); return { estado: 'publico' }; }
    var motivo = { nudez: 'nudez', gore: 'gore', ilegivel: 'uma imagem que não deu para conferir' }[String(r.motivo)] || 'imagem imprópria';
    apagarImgGrupo(x.id, q, v); mud[q + 'Estado'] = motivo; atualizar('Grupos', g, mud); avisarGrupo(g, 'grupo-barrada', { qual: q, motivo: motivo });
    var dono = achar('Contas', 'id', String(g.dono).slice(1));
    if (dono) { try { enviarAviso(dono, '🛡️ Uma imagem do seu grupo foi barrada', '<p>A verificação automática achou <b>' + motivo + '</b> ' + (q === 'foto' ? 'na foto' : 'no banner') + ' do grupo <b>' + dadosGrupo(g).nome + '</b>, e a imagem não vai aparecer.</p><p>Escolha outra em <b>Personalizar grupo</b>. Se acha que foi engano, responda este e-mail.</p>'); } catch (e) { console.error(e); } }
    return { estado: 'bloqueado' };
  };
  // o perfil de cada pessoa mostra os grupos em que ela é dona ou da equipe
  ACOES.verPerfil = function (r) {
    var res = verP(r); if (!res || !res.perfil) return res;
    var C = cid(res.perfil.id), papel = {}; linhas('GrupoMembros').forEach(function (m) { if (m.conta === C && (m.papel === 'dono' || m.papel === 'equipe')) papel[m.grupo] = m.papel; });
    res.grupos = linhas('Grupos').filter(function (g) { return papel[g.id] && sim(g.ativo) && String(g.estado) !== 'oculto'; }).map(function (g) { var d = dadosGrupo(g); return { id: String(g.id), nome: d.nome, emoji: d.foto.emoji, cor: d.foto.cor, formato: d.formato, foto: d.foto.tipo === 'imagem' ? versaoTxt(g.foto) : '', papel: papel[g.id] }; });
    return res;
  };
})();
