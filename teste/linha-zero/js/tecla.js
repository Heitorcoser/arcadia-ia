// Ctrl + W não pode fechar o jogo no meio da partida.
// Em tela cheia aberta pela página, o navegador entrega Ctrl + W ao jogo. Fora dela ninguém consegue segurar a tecla: a página pergunta antes de fechar, e um aviso na tela diz que a trava está solta.
import { V } from './versao.js';
const PRESAS = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyN', 'KeyT', 'KeyR', 'KeyQ', 'KeyE', 'KeyF', 'ControlLeft', 'ControlRight', 'Tab']; // Esc fica de fora: um toque sai da tela cheia, como sempre
export class Tecla {
  constructor(j) {
    this.j = j; this.quer = 1; this.disse = 0; this.presa = 0; this.tt = -9e9; const d = document;
    // vale para quem abre a sala e para quem entra. O navegador só faz a pergunta se a pessoa já clicou na página
    const pergunta = e => { if (!this.jogando) return; e.preventDefault(); return e.returnValue = 'A partida está em andamento.'; }; addEventListener('beforeunload', pergunta);
    d.addEventListener('fullscreenchange', () => { if (d.fullscreenElement) this.tranca(); else { this.presa = 0; navigator.keyboard?.unlock?.(); } });
    // saiu da tela cheia, ou o navegador não abriu: o próximo clique ou tecla no jogo tenta de novo
    const tenta = e => { if (!this.jogando || d.fullscreenElement || d.querySelector('.tela') || e.code == 'Escape' || performance.now() - this.tt < 1500) return; if (e.type == 'keydown' && !d.pointerLockElement) return; this.cheia(); }; addEventListener('mousedown', tenta, true); addEventListener('keydown', tenta, true);
    setInterval(() => this.placa(), 700);
  }
  get jogando() { const P = this.j.partida; return !!(P?.on && !P.D?.fim); }
  // só dentro de um clique
  cheia() { const d = document, e = d.documentElement; if (!this.quer || d.fullscreenElement || !e.requestFullscreen || !(this.j.partida?.on || this.j.indo)) return; this.tt = performance.now(); try { e.requestFullscreen({ navigationUI: 'hidden' })?.then?.(() => { if (!this.disse) { this.disse = 1; setTimeout(() => this.presa && this.j.diz?.('Em tela cheia, Ctrl + W não fecha o jogo. Esc sai da tela cheia, e um clique volta'), 2500); } }, () => { }); } catch { } }
  tranca() { this.presa = 0; const k = navigator.keyboard; if (!k?.lock) return; try { const p = k.lock(PRESAS); p?.then ? p.then(() => { this.presa = document.fullscreenElement ? 1 : 0; this.placa(); }, () => { }) : this.presa = 1; } catch { } }
  sai() { if (document.fullscreenElement) document.exitFullscreen?.()?.catch?.(() => { }); }
  // a trava está solta no meio da partida? Diz na tela, com um botão
  placa() {
    const d = document, solta = this.jogando && !this.presa && !d.querySelector('.tela'); if (!solta) { if (this.pl) this.pl.hidden = true; return; }
    if (!this.pl) { const p = this.pl = d.createElement('div'); p.id = 'trava'; const s = d.createElement('span'), b = d.createElement('button'); b.type = 'button'; b.textContent = 'Tela cheia'; b.addEventListener('mousedown', e => e.stopPropagation()); b.addEventListener('click', () => { this.quer = 1; this.cheia(); this.j.pegaMouse?.(); }); p.append(s, b); d.body.append(p); }
    const pode = !!navigator.keyboard?.lock; this.pl.hidden = false; this.pl.lastChild.hidden = !!d.fullscreenElement; const t = pode ? 'Cuidado: agora Ctrl + W fecha o jogo.' + (d.pointerLockElement ? ' Clique para travar' : '') : 'Este navegador não segura o Ctrl + W. Agache com C'; if (this.pl.firstChild.textContent !== t) this.pl.firstChild.textContent = t;
  }
}
// Número da versão no menu. Se o site já tem uma mais nova que a deste navegador, mostra um botão que busca a nova
export function versao() {
  const d = document, e = d.createElement('div'); e.id = 'versao'; e.textContent = `Versão ${V}`; d.body.append(e); const cr = d.createElement('button'); cr.type = 'button'; cr.className = 'cr'; cr.textContent = 'Créditos'; cr.addEventListener('click', () => creditos()); e.append(cr); if (globalThis.claude || /claude/i.test(location.hostname)) return;
  const ve = async () => { if (!d.querySelector('.tela') && globalThis.jogo?.partida?.on) return; try { const r = await fetch(`versao.txt?v=${Date.now()}`, { cache: 'no-store' }); const n = r.ok ? parseInt(await r.text(), 10) : 0; if (!(n > V) || e.querySelector('.nova')) return; const b = d.createElement('button'); b.type = 'button'; b.className = 'nova'; b.textContent = `Saiu a versão ${n}. Atualizar`; b.addEventListener('click', () => location.replace(`${location.pathname}?v=${n}`)); e.append(b); } catch { } }; ve(); setInterval(ve, 30000);
}
// quem fez os modelos, as fotos e os sons
async function creditos() { const d = document; if (d.getElementById('creditos')) return; const r = d.createElement('div'), c = d.createElement('div'), h = d.createElement('h2'), p = d.createElement('pre'), b = d.createElement('button'); r.className = 'tela'; r.id = 'creditos'; r.setAttribute('role', 'dialog'); r.setAttribute('aria-label', 'Créditos'); h.textContent = 'Créditos'; b.type = 'button'; b.textContent = 'Fechar'; b.addEventListener('click', () => r.remove()); r.addEventListener('keydown', e => { if (e.key == 'Escape') r.remove(); }); p.textContent = 'Abrindo'; c.append(h, p, b); r.append(c); d.body.append(r); b.focus({ preventScroll: true }); try { const q = await fetch('licencas/creditos.txt'); if (!q.ok) throw 0; p.textContent = await q.text(); } catch { p.textContent = 'A lista não abriu. Ela fica no arquivo licencas/creditos.txt do jogo.'; } }
// Ctrl vale como C. Devolve o código da tecla que o jogo deve ver
export const vale = e => e.code == 'ControlLeft' || e.code == 'ControlRight' ? 'KeyC' : e.code;
