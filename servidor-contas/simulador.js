#!/usr/bin/env node
/* Roda o Code.gs no computador, sem Google, para testar o sistema de contas.
   - planilha em memória, e-mails salvos em servidor-contas/emails-simulados/
   Uso: node servidor-contas/simulador.js [porta]   (padrão 8790)
   No site, abra o console e rode:  localStorage.setItem('arcadia.contasUrl', 'http://127.0.0.1:8790')  */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), vm = require('vm'), crypto = require('crypto');
const PORTA = +process.argv[2] || 8790, PASTA_EMAILS = path.join(__dirname, 'emails-simulados');
fs.mkdirSync(PASTA_EMAILS, { recursive: true });

const abas = {}, props = {}, colunas = {}; // colunas: como no Google, a aba nasce com 26 e o appendRow aumenta
const fakeSheet = nome => {
  const dados = abas[nome] = abas[nome] || [];
  if (!colunas[nome]) colunas[nome] = 26;
  return {
    appendRow: r => { dados.push(r.slice()); colunas[nome] = Math.max(colunas[nome], r.length); }, setFrozenRows() {},
    getMaxColumns: () => colunas[nome], insertColumnsAfter: (c, n) => { colunas[nome] += n; },
    getDataRange: () => ({ getValues: () => dados.map(r => r.slice()) }),
    getLastRow: () => { let n = dados.length; while (n > 0 && dados[n - 1].every(v => v === '' || v == null)) n--; return n; },
    getLastColumn: () => dados.reduce((m, r) => Math.max(m, r.length), 0),
    getRange: (l, c, nl = 1, nc = 1) => {
      if (c - 1 + nc > colunas[nome]) throw new Error('Os limites do intervalo estão fora das dimensões da planilha.');
      const cel = (i, j) => { const r = dados[l - 1 + i] || []; const v = r[c - 1 + j]; return v === undefined ? '' : v; };
      const por = (i, j, v) => { while (dados.length < l + i) dados.push([]); dados[l - 1 + i][c - 1 + j] = v; };
      return {
        setValue: v => por(0, 0, v), getValue: () => cel(0, 0),
        getValues: () => Array.from({ length: nl }, (_, i) => Array.from({ length: nc }, (_, j) => cel(i, j))),
        setValues: m => m.forEach((r, i) => r.forEach((v, j) => por(i, j, v))),
        clearContent: () => { for (let i = 0; i < nl; i++) for (let j = 0; j < nc; j++) por(i, j, ''); },
      };
    },
    deleteRow: l => dados.splice(l - 1, 1),
  };
};
const ss = { getId: () => 'simulada', getUrl: () => 'memória', getSheetByName: n => abas[n] ? fakeSheet(n) : null, insertSheet: n => { abas[n] = []; return fakeSheet(n); }, getSheets: () => Object.keys(abas), deleteSheet() {} };
let enviados = 0;
const memoria = new Map(); // CacheService simulado
// CACHE_ARQ=arquivo.json: o cache fica num arquivo, para dois simuladores (portas diferentes) dividirem o mesmo cache.
// Útil para testar o MCP pela internet: um simulador atende o Studio e o outro o cliente MCP (o Utilities.sleep trava o processo).
const CACHE_ARQ = process.env.CACHE_ARQ;
const lerCache = () => { if (!CACHE_ARQ) return memoria; try { return new Map(Object.entries(JSON.parse(fs.readFileSync(CACHE_ARQ, 'utf8')))); } catch (e) { return new Map(); } };
const gravarCache = m => { if (CACHE_ARQ) { const tmp = CACHE_ARQ + '.' + process.pid; fs.writeFileSync(tmp, JSON.stringify(Object.fromEntries(m))); fs.renameSync(tmp, CACHE_ARQ); } };
const vivo = (m, k) => m.has(k) && m.get(k).ate > Date.now();
const cacheSim = {
  get: k => { const m = lerCache(); return vivo(m, k) ? m.get(k).v : null; },
  getAll: ks => { const m = lerCache(), r = {}; for (const k of ks) if (vivo(m, k)) r[k] = m.get(k).v; return r; },
  put: (k, v, s = 600) => { const m = lerCache(); m.set(k, { v: String(v), ate: Date.now() + s * 1000 }); gravarCache(m); },
  putAll: (o, s = 600) => { const m = lerCache(); for (const k in o) m.set(k, { v: String(o[k]), ate: Date.now() + s * 1000 }); gravarCache(m); },
  remove: k => { const m = lerCache(); m.delete(k); gravarCache(m); },
  removeAll: ks => { const m = lerCache(); for (const k of ks) m.delete(k); gravarCache(m); },
};
const ctx = {
  console, JSON, Date, Math, Object, String, Number, parseInt, Error,
  ContentService: { MimeType: { JSON: 'json' }, createTextOutput: t => ({ setMimeType: () => ({ texto: t }) }) },
  LockService: { getScriptLock: () => ({ waitLock() {}, tryLock: () => true, releaseLock() {} }) },
  CacheService: { getScriptCache: () => cacheSim },
  // lista de ferramentas do MCP: lê o arquivo do repositório em vez de baixar do site
  UrlFetchApp: { fetch: url => { const m = /mcp\/ferramentas\.json/.test(url); const t = m ? fs.readFileSync(path.join(__dirname, '..', 'mcp', 'ferramentas.json'), 'utf8') : ''; return { getResponseCode: () => (m ? 200 : 404), getContentText: () => t }; } },
  ScriptApp: { getProjectTriggers: () => [], newTrigger: () => ({ timeBased: () => ({ everyDays: () => ({ atHour: () => ({ create() {} }) }), everyHours: () => ({ create() {} }) }) }) },
  PropertiesService: { getScriptProperties: () => ({ getProperty: k => props[k] || null, setProperty: (k, v) => { props[k] = v; } }) },
  SpreadsheetApp: { openById: () => ss, create: () => ss },
  Utilities: {
    DigestAlgorithm: { SHA_256: 'sha256' }, Charset: { UTF_8: 'utf8' },
    computeDigest: (alg, txt) => [...crypto.createHash('sha256').update(txt, 'utf8').digest()].map(b => (b > 127 ? b - 256 : b)),
    getUuid: () => crypto.randomUUID(),
    sleep: ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms),
    formatDate: d => d.toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' }),
  },
  MailApp: {
    getRemainingDailyQuota: () => 100,
    sendEmail: o => {
      const n = String(++enviados).padStart(3, '0'), arq = path.join(PASTA_EMAILS, `${n}-${o.to.replace(/[^a-z0-9]/gi, '_')}.html`);
      fs.writeFileSync(arq, `<!-- Para: ${o.to} | Assunto: ${o.subject} -->\n<meta charset="utf-8"><title>${o.subject}</title>\n` + o.htmlBody);
      console.log(`✉️  [${n}] para ${o.to}: ${o.subject}`);
    },
  },
  Logger: { log: console.log },
};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, 'Code.gs'), 'utf8'), ctx, { filename: 'Code.gs' });
if (process.env.SELO_CURTIDAS) vm.runInContext('CONFIG.SELO_CURTIDAS = ' + Number(process.env.SELO_CURTIDAS), ctx); // para testar o selo automático sem 1.000 contas
ctx.configurar();

http.createServer((req, res) => {
  const cab = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type', 'Content-Type': 'application/json; charset=utf-8' };
  if (req.method === 'OPTIONS') { res.writeHead(204, cab); return res.end(); }
  const parametros = Object.fromEntries(new URL(req.url, 'http://x').searchParams);
  if (req.method === 'GET') { res.writeHead(200, cab); return res.end(ctx.doGet({ parameter: parametros }).texto); }
  let corpo = ''; req.on('data', c => corpo += c);
  req.on('end', () => { const out = ctx.doPost({ parameter: parametros, postData: { contents: corpo } }); res.writeHead(200, cab); res.end(out.texto); });
}).listen(PORTA, '127.0.0.1', () => console.log(`Servidor de contas SIMULADO em http://127.0.0.1:${PORTA}`));
