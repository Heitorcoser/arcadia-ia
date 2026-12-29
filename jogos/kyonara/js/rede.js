/* Jogar junto. Cada um anda no próprio aparelho; pela rede só vai onde está, a pose e os pontos. Ninguém escreve nada: os nomes saem de uma lista. */
import { cfg, VERSAO, lim } from './nucleo.js';
const BASE = 'arcadia-kyonara-v2-', LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', MAX = 4; const cod5 = () => Array.from({ length: 5 }, () => LETRAS[Math.random() * LETRAS.length | 0]).join('');
export const NOMES = ['RISCO', 'PINGO', 'TORTO', 'FIAPO', 'GARRANCHO', 'RABISCO', 'PALITO', 'TRACINHO', 'BOLOTA', 'FARELO', 'GRAFITE', 'PONTINHO', 'ZIGUE', 'ZAGUE', 'LINHA', 'BORRÃO'];
export const nomeLimpo = n => NOMES.includes(n) ? n : 'RISCO';
const num = (v, a, b) => Number.isFinite(+v) ? lim(+v, a, b) : a;
const ICE = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:global.stun.twilio.com:3478' }] };
export const Rede = {
  peer: null, papel: '', cod: '', L: {}, conns: {}, on: {}, id: '', jogo: { fase: 'quintal' }, prontos: null, jogando: false,
  fecha() { clearInterval(this.pg); clearInterval(this.vivo); clearTimeout(this.tp); this.on = {}; try { this.conn?.close(); } catch (e) { } for (const k in this.conns) try { this.conns[k].close(); } catch (e) { } try { this.peer?.destroy(); } catch (e) { } Object.assign(this, { peer: null, conn: null, conns: {}, L: {}, papel: '', cod: '', id: '', prontos: null, jogando: false }); },
  eu: () => ({ nome: nomeLimpo(cfg.nome) }), get ligado() { return !!this.papel; }, get chefe() { return this.papel === 'host'; }, outros() { return Object.keys(this.L).filter(k => k !== this.id); },
  /* ---- quem abre ---- */
  cria(on) { this.fecha(); this.on = on; if (!window.Peer) return on.erro?.('SEM INTERNET PARA JOGAR JUNTO'); const tenta = n => { const c = cod5(), p = new Peer(BASE + 's-' + c, { debug: 0, config: ICE }); let ok = false; p.on('open', () => { ok = true; this.hospeda(p, c); }); p.on('error', e => { if (ok) return; try { p.destroy(); } catch (x) { } if (e.type === 'unavailable-id' && n < 4) tenta(n + 1); else on.erro?.('NÃO DEU PARA ABRIR A SALA. TENTE DE NOVO'); }); this.peer = p; }; tenta(0); },
  publica(on) { this.fecha(); this.on = on; if (!window.Peer || !window.ArcadiaPublica) return on.erro?.('SEM INTERNET PARA JOGAR JUNTO'); ArcadiaPublica.procurar({ Peer, prefixo: BASE + 'p-', aoStatus: () => { }, aoHospedar: (p, nome) => { if (this.on !== on) return p.destroy(); this.hospeda(p, nome, true); }, aoEntrar: (c, falhou) => { if (this.on === on) this.liga(BASE + 'p-' + c, falhou); }, aoErro: () => on.erro?.('AS SALAS ESTÃO CHEIAS. TENTE DAQUI A POUCO') }); },
  hospeda(p, cod, pub) { this.peer = p; this.papel = 'host'; this.id = 'host'; this.cod = cod; this.pub = !!pub; this.L = { host: this.eu() }; clearInterval(this.pg); this.pg = setInterval(() => { this.todos({ p: 1 }); for (const k in this.conns) if (Date.now() - this.conns[k].viu > 14000) { const c = this.conns[k]; try { c.close(); } catch (e) { } c.some?.(); } }, 3500); p.on('connection', c => this.chega(c)); p.on('disconnected', () => { try { if (this.peer === p) p.reconnect(); } catch (e) { } }); this.on.pronto?.(); this.lista(); },
  chega(c) {
    const id = 'v' + Math.random().toString(36).slice(2, 8); let dentro = false;
    c.on('data', d => {
      if (!d || typeof d !== 'object') return; c.viu = Date.now();
      if (d.oi) { if (dentro) return; if (d.v !== VERSAO) { c.send({ nao: 'VERSÕES DIFERENTES. ATUALIZEM A PÁGINA' }); return; } if (Object.keys(this.L).length >= MAX || this.jogando) { c.send({ nao: this.jogando ? 'jogando' : 'cheio' }); setTimeout(() => { try { c.close(); } catch (e) { } }, 400); return; } dentro = true; this.conns[id] = c; this.L[id] = { nome: this.livre(nomeLimpo(d.oi.nome)) }; c.send({ ola: id }); this.lista(); this.on.chegou?.(); return; }
      if (!dentro) return; if (d.eu) { this.L[id] = { ...this.L[id], nome: nomeLimpo(d.eu.nome) }; this.lista(); }
      if (d.pr && this.prontos) { this.prontos.add(id); this.confere(); }
      if (d.j) { const m = this.limpa(d.j); this.recebe(id, m); for (const k in this.conns) if (k !== id) this.para(k, { j: m, de: id }); }
    });
    const some = () => { if (!dentro) return; dentro = false; delete this.conns[id]; delete this.L[id]; this.prontos?.add(id); this.lista(); this.on.saiu?.(id); if (this.prontos) this.confere(); }; c.some = some; c.on('close', some); c.on('error', some);
  },
  /* dois amigos nunca ficam com o mesmo nome */
  livre(n) { const u = new Set(Object.values(this.L).map(q => q.nome)); return u.has(n) ? NOMES.find(q => !u.has(q)) : n; },
  limpa(j) { const o = {}; if (j.a) o.a = { x: num(j.a.x, 0, 1e6), y: num(j.a.y, -3000, 3000), p: num(j.a.p, 0, 8) | 0 }; if (j.c) o.c = 1; if (j.fim) o.fim = { e: num(j.fim.e, 0, 999) | 0, m: num(j.fim.m, 0, 100) | 0, t: num(j.fim.t, 0, 999) | 0 }; return o; },
  lista() { const m = { l: this.L, cod: this.cod, jogo: this.jogo }; this.todos(m); this.on.lista?.(this.L); }, para(k, m) { try { this.conns[k]?.send(m); } catch (e) { } }, todos(m) { for (const k in this.conns) this.para(k, m); },
  escolhe(x) { Object.assign(this.jogo, x); this.lista(); },
  vai() { this.jogando = true; this.jogo.sem = 1 + (Math.random() * 1e6 | 0); this.prontos = new Set(); this.todos({ vai: this.jogo }); this.on.vai?.({ ...this.jogo }); clearTimeout(this.tp); this.tp = setTimeout(() => this.larga(), 25000); },
  confere() { if (this.prontos && ['host', ...Object.keys(this.conns)].every(k => this.prontos.has(k))) this.larga(); },
  larga() { if (!this.prontos) return; this.prontos = null; clearTimeout(this.tp); this.todos({ ja: 1 }); this.on.ja?.(); },
  pronto() { if (this.chefe) { this.prontos?.add('host'); this.confere(); } else this.manda({ pr: 1 }); },
  volta() { this.jogando = false; if (this.chefe) { this.todos({ lobby: 1 }); this.lista(); } },
  /* ---- quem entra ---- */
  entra(cod, on) { this.fecha(); this.on = on; if (!window.Peer) return on.erro?.('SEM INTERNET PARA JOGAR JUNTO'); cod = String(cod).toUpperCase().replace(/[^A-Z0-9]/g, ''); if (cod.length !== 5) return on.erro?.('O CÓDIGO TEM 5 LETRAS'); this.liga(BASE + 's-' + cod); },
  liga(alvo, falhou) {
    const on = this.on, p = this.peer = new Peer({ debug: 0, config: ICE }); let ok = false, morto = false; const cai = t => { if (ok || morto) return; morto = true; clearTimeout(lt); try { p.destroy(); } catch (e) { } if (falhou) falhou(); else on.erro?.(t); }; const lt = setTimeout(() => cai('NÃO ACHEI ESSA SALA. CONFIRA O CÓDIGO'), 12000);
    p.on('open', () => { const c = this.conn = p.connect(alvo, { reliable: true }); c.on('open', () => c.send({ oi: this.eu(), v: VERSAO })); c.on('data', d => { if (!d || typeof d !== 'object' || morto) return; this.viu = Date.now(); if (d.nao) return cai(d.nao === 'cheio' ? 'ESSA SALA JÁ ESTÁ CHEIA' : d.nao === 'jogando' ? 'ELES JÁ COMEÇARAM. ESPERE A FASE ACABAR' : String(d.nao).slice(0, 60)); if (d.ola) { ok = true; clearTimeout(lt); this.papel = 'cli'; this.id = d.ola; on.pronto?.(); this.vivo = setInterval(() => { if (Date.now() - this.viu > 14000) { clearInterval(this.vivo); on.caiu?.(); return; } this.manda({ p: 1 }); }, 4000); return; } if (!ok) return;
      if (d.l) { const L = {}; for (const k of Object.keys(d.l).slice(0, MAX)) L[k] = { nome: nomeLimpo(d.l[k].nome) }; const saiu = Object.keys(this.L).filter(k => !L[k]); this.L = L; this.cod = String(d.cod || '').slice(0, 20); if (d.jogo) this.jogo = this.jogoLimpo(d.jogo); on.lista?.(L); saiu.forEach(k => on.saiu?.(k)); }
      if (d.vai) { this.jogo = this.jogoLimpo(d.vai); this.jogando = true; on.vai?.({ ...this.jogo }); } if (d.ja) on.ja?.(); if (d.j && d.de) this.recebe(String(d.de), this.limpa(d.j)); if (d.lobby) { this.jogando = false; on.lobby?.(); } }); c.on('close', () => { clearInterval(this.vivo); if (ok) on.caiu?.(); else cai('A SALA FECHOU'); }); c.on('error', () => cai('A CONEXÃO FALHOU')); });
    p.on('error', e => cai(e.type === 'peer-unavailable' ? 'NÃO ACHEI ESSA SALA. CONFIRA O CÓDIGO' : 'A CONEXÃO FALHOU. TENTE DE NOVO'));
  },
  jogoLimpo: j => ({ fase: String(j.fase).slice(0, 12), sem: num(j.sem, 1, 1e7) | 0 }),
  manda(o) { try { if (this.conn?.open) this.conn.send(o); } catch (e) { } },
  /* ---- durante a fase ---- */
  diz(j) { if (this.chefe) this.todos({ j, de: 'host' }); else this.manda({ j }); }, recebe(id, m) { this.on.jogada?.(id, m); },
  mudaEu() { if (this.chefe) { this.L.host = this.eu(); this.lista(); } else if (this.papel) this.manda({ eu: this.eu() }); },
};
