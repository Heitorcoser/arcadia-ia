// Tela de abertura: mostra a etapa e, se algo parar, diz o que parou em vez de ficar muda.
import { REDE } from './baixa.js'; import { guarda } from './ajustes.js';
const MB = n => (n / 1048576).toFixed(1).replace('.', ',') + ' MB';
export class Abertura {
  constructor(E, tela, A) {
    this.E = E; this.tela = tela; this.t0 = this.vez = performance.now(); this.k = 0; this.etapa = 'Abrindo'; this.nivel = A.grafico; this.fim = 0; this.b0 = 0;
    // a placa caiu antes de abrir: da próxima vez vem no nível mais baixo
    let q = 0; try { q = +sessionStorage.getItem('lz-caiu') || 0; } catch { } if (q) this.nivel = Math.max(0, Math.min(this.nivel, 2 - q));
    tela.addEventListener('webglcontextlost', e => { e.preventDefault(); this.caiu(); });
    this.rel = setInterval(() => this.olha(), 1000);
  }
  placa() { if (this.pl) return this.pl; try { const g = this.tela.getContext('webgl2'), x = g.getExtension('WEBGL_debug_renderer_info'); this.pl = String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER)).replace(/^ANGLE \(|, D3D11.*$|Direct3D11.*$/g, '').slice(0, 70); } catch { this.pl = 'placa não respondeu'; } return this.pl; }
  anda(t, k) { if (this.fim == 2) return; if (t != this.etapa || k > this.k + .0005) { this.vez = performance.now(); this.solta(); } this.etapa = t; this.k = Math.max(this.k, k); this.E('etapa').textContent = t; this.E('barra').style.transform = `scaleX(${this.k.toFixed(3)})`; this.E('tempo').textContent = Math.floor(this.k * 100) + '%'; }
  solta() { if (!this.avisou) return; this.avisou = 0; this.E('parou').hidden = true; }
  dados() { const f = [...REDE.falta].sort((a, b) => b[1] - a[1]), nav = /(Edg|OPR|Chrome|Firefox|Version)\/(\d+)/.exec(navigator.userAgent); return [`${this.etapa}, ${Math.floor(this.k * 100)}%, ${Math.round((performance.now() - this.t0) / 1000)} s`, `Arquivos: ${REDE.prontos} de ${REDE.pedidos}, ${MB(REDE.bytes)}`, f.length && `Esperando: ${f.slice(0, 3).map(q => q[0] + (q[1] ? ` (tentativa ${q[1] + 1})` : '')).join(', ')}`, REDE.perdidos.length && `Não vieram: ${REDE.perdidos.slice(0, 3).join(', ')}`, `Placa: ${this.placa()}`, `${nav ? nav[1] + ' ' + nav[2] : 'navegador'}, ${navigator.deviceMemory || '?'} GB, ${navigator.hardwareConcurrency || '?'} núcleos, gráfico ${this.nivel}`].filter(Boolean).join('\n'); }
  mostra(titulo, fala, bt, nome = 'Abrir no gráfico mais leve') { const E = this.E; E('parou-t').textContent = titulo; E('parou-f').textContent = fala; E('parou-d').textContent = this.dados(); E('parou').hidden = false; const b = E('parou-b'); b.textContent = nome; b.hidden = !bt; b.onclick = bt || null; this.avisou = 1; }
  leve() { guarda('grafico', 0); try { sessionStorage.setItem('lz-caiu', 2); } catch { } location.reload(); }
  // de segundo em segundo: internet andando devagar não é defeito, então conta os bytes; o resto, depois de um tempo sem mudar, aparece escrito
  olha() {
    if (this.fim) return; const a = performance.now(), rede = REDE.falta.size > 0; if (REDE.bytes != this.b0) { const v = (REDE.bytes - this.b0) / Math.max(.2, (a - (this.ba || this.t0)) / 1000); this.b0 = REDE.bytes; this.ba = a; if (rede) this.vez = a; this.vel = this.vel ? this.vel * .7 + v * .3 : v; }
    if (rede && a - this.t0 > 6000) this.E('dica').textContent = `Baixando o jogo: ${MB(REDE.bytes)}, ${a - (this.ba || a) > 5000 ? 'esperando a internet' : MB(this.vel || 0) + ' por segundo'}. Só na primeira vez demora assim.`;
    const p = a - this.vez; if (p > 14000) this.mostra(rede ? 'A internet parou de responder' : 'Está demorando mais que o normal', rede ? 'O jogo continua tentando sozinho. Se não andar em um minuto, tire uma foto desta tela.' : 'Pode ser um PC mais simples trabalhando. Se não andar em um minuto, tire uma foto desta tela ou abra no gráfico mais leve.', p > 40000 && (rede ? () => location.reload() : () => this.leve()), rede ? 'Tentar de novo' : undefined);
  }
  caiu() {
    if (this.fim) return this.fim == 1 && this.depois(); this.fim = 2; clearInterval(this.rel); let q = 0; try { q = (+sessionStorage.getItem('lz-caiu') || 0) + 1; sessionStorage.setItem('lz-caiu', q); } catch { q = 9; }
    if (q < 3 && this.nivel > 0) { this.E('etapa').textContent = 'A placa de vídeo não aguentou. Abrindo mais leve'; setTimeout(() => location.reload(), 1200); } this.mostra('A placa de vídeo parou', 'O navegador desligou a placa no meio da abertura. Feche outras abas e jogos e tente no gráfico mais leve.', () => this.leve());
  }
  depois() { this.fim = 2; const E = this.E; document.exitPointerLock?.(); document.body.append(E('parou')); E('parou').classList.add('meio'); this.mostra('A placa de vídeo parou', 'O navegador desligou a placa de vídeo. Abra de novo no gráfico mais leve.', () => this.leve()); }
  falhou(e) {
    if (this.fim == 2) return; this.fim = 2; clearInterval(this.rel); const m = String(e?.message || e), gl = /webgl|context/i.test(m); this.erro = m; this.E('etapa').textContent = 'Não abriu'; this.E('tempo').textContent = '';
    this.mostra(gl ? 'O navegador está sem placa de vídeo' : 'O jogo não abriu', gl ? 'No Chrome, abra Configurações, Sistema, ligue "Usar aceleração gráfica quando disponível" e reinicie o navegador.' : 'Tire uma foto desta tela e tente de novo. Motivo: ' + m, () => location.reload(), 'Tentar de novo');
  }
  pronto() { this.fim = 1; clearInterval(this.rel); this.E('parou').hidden = true; try { sessionStorage.removeItem('lz-caiu'); } catch { } if (REDE.perdidos.length) console.warn('não vieram:', REDE.perdidos.join(' | ')); }
}
