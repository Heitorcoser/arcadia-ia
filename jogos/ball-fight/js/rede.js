/* =====================================================================
   BALL FIGHT · rede (PeerJS): quem abre a sala simula a luta e manda o
   estado 20 vezes por segundo; o outro só manda os poderes que usou.
   Ranqueada procura salas da mesma liga; amigo usa um código.
   ===================================================================== */
(function () {
'use strict';
const BF = window.BF;
const BASE = 'arcadia-ballfight-v1-';
const N = BF.Rede = { peer: null, conn: null, papel: '', ativo: false, outro: null, modo: '' };
let cb = {};

N.prefixo = (modo, tier) => modo === 'ranqueada' ? BASE + 'r-' + tier + '-' : modo === 'amigo' ? BASE + 'a-' : BASE + 'c-';
N.fechar = function () { try { N.conn && N.conn.close(); } catch (e) {} try { N.peer && N.peer.destroy(); } catch (e) {} N.peer = N.conn = null; N.ativo = false; N.papel = ''; N.outro = null; cb = {}; };
N.enviar = m => { try { if (N.conn && N.conn.open) N.conn.send(m); } catch (e) {} };
const meuInfo = () => ({ t: 'oi', v: BF.VERSAO, bola: BF.bolaSel(), nivel: BF.nivel(BF.bolaSel()), nome: BF.nomeJogador().slice(0, 20), pr: BF.D.pr, modo: N.modo });
const semRede = () => !window.Peer ? 'Sem internet: não deu para carregar o sistema de partidas online.' : '';

function ligarConexao(c) {
  N.conn = c;
  c.on('data', d => {
    if (!d || typeof d !== 'object') return;
    if (d.t === 'oi') { // chegou o convidado
      if (N.papel !== 'host') return;
      if (d.modo !== N.modo) { c.send({ t: 'cheio' }); return; }
      N.outro = d; N.ativo = true; c.send(Object.assign(meuInfo(), { t: 'ola' }));
      cb.aoPareado && cb.aoPareado(N.outro);
    } else if (d.t === 'ola') { N.outro = d; N.ativo = true; cb.aoPareado && cb.aoPareado(N.outro); }
    else if (cb.aoMsg) cb.aoMsg(d);
  });
  c.on('close', () => { const estava = N.ativo; N.ativo = false; if (estava && cb.aoSair) cb.aoSair(); });
  c.on('error', () => {});
}
function hospedar(peer, o) {
  N.peer = peer; N.papel = 'host';
  peer.on('connection', c => {
    if (N.conn && N.conn.open) { c.on('open', () => { c.send({ t: 'cheio' }); setTimeout(() => { try { c.close(); } catch (e) {} }, 300); }); return; }
    ligarConexao(c);
  });
  peer.on('disconnected', () => { try { peer.reconnect(); } catch (e) {} });
  peer.on('error', e => { if (e.type !== 'peer-unavailable' && !N.ativo) o.aoErro && o.aoErro('Erro de conexão (' + e.type + ').'); });
}
function entrar(prefixo, cod, o, falhou) {
  const peer = new Peer({ debug: 0 }); N.peer = peer; N.papel = 'convidado';
  let ok = false;
  const desistir = msg => { if (ok) return; ok = true; try { peer.destroy(); } catch (e) {} if (N.peer === peer) N.peer = null; if (falhou) falhou(); else o.aoErro && o.aoErro(msg); };
  const limite = setTimeout(() => desistir('Não achei essa sala. Confira o código.'), 11000);
  peer.on('open', () => {
    const c = peer.connect(prefixo + cod, { reliable: true });
    c.on('open', () => c.send(meuInfo()));
    c.on('data', d => { if (d && d.t === 'cheio') { clearTimeout(limite); desistir('Essa sala já está cheia.'); } else if (d && d.t === 'ola') { ok = true; clearTimeout(limite); } });
    ligarConexao(c);
  });
  peer.on('error', e => { clearTimeout(limite); desistir(e.type === 'peer-unavailable' ? 'Sala não encontrada. Confira o código.' : 'Erro de conexão (' + e.type + ').'); });
}

/* procura partida (casual ou ranqueada) nas salas públicas */
N.buscar = function (modo, o) {
  N.fechar(); cb = o; N.modo = modo;
  const erro = semRede(); if (erro) return o.aoErro(erro);
  if (!window.ArcadiaPublica) return o.aoErro('Não deu para carregar o sistema de salas.');
  const pref = N.prefixo(modo, BF.rank(BF.D.pr).id);
  ArcadiaPublica.procurar({ Peer, prefixo: pref,
    aoStatus: t => o.aoStatus && o.aoStatus(t.replace('sala pública', 'adversário')),
    aoHospedar: (p) => { hospedar(p, o); o.aoStatus && o.aoStatus('Esperando um adversário…'); },
    aoEntrar: (cod, falhou) => entrar(pref, cod, o, falhou),
    aoErro: t => o.aoErro(t) });
};
/* sala com código para jogar com um amigo */
N.criarSala = function (o) {
  N.fechar(); cb = o; N.modo = 'amigo';
  const erro = semRede(); if (erro) return o.aoErro(erro);
  const tentar = n => {
    const cod = Array.from({ length: 5 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 31)]).join('');
    const p = new Peer(N.prefixo('amigo') + cod, { debug: 0 });
    p.on('open', () => { hospedar(p, o); o.aoCodigo && o.aoCodigo(cod); });
    p.on('error', e => { if (e.type === 'unavailable-id' && n < 4) { try { p.destroy(); } catch (er) {} tentar(n + 1); } else if (!N.ativo) o.aoErro('Erro de conexão (' + e.type + ').'); });
  };
  tentar(0);
};
N.entrarSala = function (cod, o) {
  N.fechar(); cb = o; N.modo = 'amigo';
  const erro = semRede(); if (erro) return o.aoErro(erro);
  cod = String(cod || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (cod.length !== 5) return o.aoErro('O código tem 5 letras ou números.');
  o.aoStatus && o.aoStatus('Conectando…');
  entrar(N.prefixo('amigo'), cod, o);
};
N.ouvir = o => { Object.assign(cb, o); };

/* ---------------- estado da luta pela rede ---------------- */
const r1 = v => Math.round(v * 10) / 10, r0 = Math.round;
const ST = ['invis', 'cong', 'atord', 'silencio', 'escudo', 'invul', 'reflete', 'horizonte', 'aura', 'furia', 'queima', 'lento', 'glitch'];
N.foto = function (W, ev) {
  return { t: 's', tt: r1(W.t), sl: r1(W.slow), pa: W.parado.t > 0 ? [W.parado.dono, r1(W.parado.t)] : 0,
    b: W.bolas.map(b => { const st = {}; for (const k of ST) if (b.st[k] > 0) st[k] = r1(b.st[k]); return [r0(b.x), r0(b.y), r0(b.vx), r0(b.vy), r1(b.hp), b.hpMax, r1(b.escala), b.vivo ? 1 : 0, st, b.armas.map(a => [Math.round(a.a * 100) / 100, r0(a.ganho), a.dir]), b.hab.map(h => h.ult ? -r0(h.carga) - 1 : r1(Math.max(0, h.t))), r0(b.r), r0(b.v0)]; }),
    p: W.proj.map(p => [p.id, p.vis, r0(p.x), r0(p.y), r0(p.vx || 0), r0(p.vy || 0), r0(p.r), Math.round((p.ang || 0) * 100) / 100, p.cor, p.clone || 0, r1(p.t), p.cai || 0, p.vidro ? 1 : 0]),
    e: W.efx.map(e => [e.id, e.vis, r0(e.x), r0(e.y), Math.round(e.a * 100) / 100, r0(e.len), r0(e.larg), r0(e.r), e.cor, r1(e.t), e.dur, e.atraso || 0, e.grande ? 1 : 0]),
    ev, fim: W.fim ? W.fim.venc : null };
};
N.aplicarFoto = function (W, s) {
  W.t = s.tt; W.slow = s.sl; W.parado = s.pa ? { dono: s.pa[0], t: s.pa[1] } : { dono: -1, t: 0 };
  s.b.forEach((q, i) => {
    const b = W.bolas[i]; if (!b) return;
    b.alvoX = q[0]; b.alvoY = q[1]; b.vx = q[2]; b.vy = q[3];
    if (q[4] < b.hp - .4) b.flash = .12;
    b.hp = q[4]; b.hpMax = q[5]; b.escala = q[6]; b.vivo = !!q[7]; b.st = q[8]; b.r = q[11] || b.r;
    q[9].forEach((a, j) => { const ar = b.armas[j]; if (ar) { ar.alvoA = a[0]; ar.ganho = a[1]; ar.dir = a[2]; } });
    q[10].forEach((v, j) => { const h = b.hab[j]; if (!h) return; if (v < 0) h.carga = -v - 1; else h.t = v; });
    if (b.x == null || Math.hypot(b.x - q[0], b.y - q[1]) > 150) { b.x = q[0]; b.y = q[1]; }
  });
  const velhos = new Map(W.proj.map(p => [p.id, p]));
  W.proj = s.p.map(q => { const o = velhos.get(q[0]) || { id: q[0], hits: {} }; Object.assign(o, { vis: q[1], alvoX: q[2], alvoY: q[3], vx: q[4], vy: q[5], r: q[6], ang: q[7], cor: q[8], clone: q[9] || null, t: q[10], cai: q[11] || 0, vidro: q[12] }); if (o.x == null) { o.x = q[2]; o.y = q[3]; } return o; });
  const ve = new Map(W.efx.map(e => [e.id, e]));
  W.efx = s.e.map(q => { const o = ve.get(q[0]) || { id: q[0] }; Object.assign(o, { vis: q[1], x: q[2], y: q[3], a: q[4], len: q[5], larg: q[6], r: q[7], cor: q[8], t: q[9], dur: q[10], atraso: q[11], grande: q[12] }); return o; });
  if (s.fim != null && !W.fim) W.fim = { venc: s.fim, t: W.t };
};
/* entre uma foto e outra, o convidado move tudo suavemente */
N.suavizar = function (W, dt) {
  for (const b of W.bolas) {
    if (b.alvoX == null) continue;
    b.x += b.vx * dt; b.y += b.vy * dt;
    b.x += (b.alvoX - b.x) * Math.min(1, dt * 12); b.y += (b.alvoY - b.y) * Math.min(1, dt * 12);
    b.alvoX += b.vx * dt; b.alvoY += b.vy * dt;
    if (b.flash > 0) b.flash -= dt;
    for (const ar of b.armas) if (ar.alvoA != null) { ar.alvoA += ar.w * ar.dir * dt; let d = ar.alvoA - ar.a; while (d > Math.PI) d -= 6.283; while (d < -Math.PI) d += 6.283; ar.a += d * Math.min(1, dt * 14); }
  }
  for (const p of W.proj) { if (p.alvoX == null) continue; p.alvoX += p.vx * dt; p.alvoY += p.vy * dt; p.x += (p.alvoX - p.x) * Math.min(1, dt * 14); p.y += (p.alvoY - p.y) * Math.min(1, dt * 14); p.t += dt; }
  for (const e of W.efx) e.t += dt;
};
})();
