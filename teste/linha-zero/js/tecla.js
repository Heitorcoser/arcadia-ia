// Ctrl + W não pode fechar o jogo no meio da partida.
// Em tela cheia aberta pela página, o navegador entrega Ctrl + W ao jogo. Fora dela ninguém consegue segurar a tecla: aí a página pergunta antes de fechar.
const PRESAS = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyN', 'KeyT', 'KeyR', 'KeyQ', 'KeyE', 'KeyF', 'ControlLeft', 'ControlRight', 'Tab']; // Esc fica de fora: um toque sai da tela cheia, como sempre
export class Tecla {
  constructor(j) { this.j = j; this.quer = 1; this.disse = 0; const d = document; addEventListener('beforeunload', e => { if (!this.jogando) return; e.preventDefault(); e.returnValue = 'A partida está em andamento.'; return e.returnValue; }); d.addEventListener('fullscreenchange', () => { if (d.fullscreenElement) this.tranca(); else navigator.keyboard?.unlock?.(); }); }
  get jogando() { const P = this.j.partida; return !!(P?.on && !P.D?.fim); }
  // só dentro de um clique
  cheia() { const d = document, e = d.documentElement; if (!this.quer || d.fullscreenElement || !e.requestFullscreen || !(this.j.partida?.on || this.j.indo)) return; try { e.requestFullscreen({ navigationUI: 'hidden' })?.then?.(() => { if (!this.disse) { this.disse = 1; setTimeout(() => this.j.diz?.('Em tela cheia, Ctrl + W não fecha o jogo. Esc sai da tela cheia, e um clique volta'), 2500); } }, () => { }); } catch { } }
  tranca() { try { navigator.keyboard?.lock?.(PRESAS)?.catch?.(() => { }); } catch { } }
  sai() { if (document.fullscreenElement) document.exitFullscreen?.()?.catch?.(() => { }); }
}
// Ctrl vale como C. Devolve o código da tecla que o jogo deve ver
export const vale = e => e.code == 'ControlLeft' || e.code == 'ControlRight' ? 'KeyC' : e.code;
