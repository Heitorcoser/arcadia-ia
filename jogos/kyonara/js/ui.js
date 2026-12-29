/* Botões e textos dos menus, desenhados com a mesma caneta. Funciona com dedo, mouse, teclado e controle. */
import { risca, escreve, largura, com, quebra, avesso_ } from './traco.js'; import { som } from './som.js';
let alvos = [], antes = [], foco = 0, idFoco = '', usaTecla = false, aperta = null, t0 = 0; export const ui = {
  comeca(tela) { antes = alvos; alvos = []; if (tela !== this.tela) { this.tela = tela; idFoco = ''; aperta = null; this.desde = performance.now(); } },
  acaba() { if (!alvos.length) return; let i = alvos.findIndex(a => a.id === idFoco); if (i < 0) { i = alvos.findIndex(a => a.ini); if (i < 0) i = 0; idFoco = alvos[i].id; } foco = i; },
  get idade() { return (performance.now() - (this.desde || 0)) / 1000; },
  alvos: () => alvos, foca(id) { idFoco = id; }, get foco() { return idFoco; }, tecla: () => usaTecla,
  /* botão de caixa torta */
  botao(id, x, y, w, h, txt, fn, o = {}) {
    const f = usaTecla && idFoco === id, ap = aperta === id, tam = o.tam || Math.min(20, h * .42), s = 800 + alvos.length * 7; if (!o.off) alvos.push({ id, x, y, w, h, fn, ini: o.ini, lado: o.lado });
    const d = ap ? 2 : 0; if (o.caixa !== false) risca([x + d, y + d, x + w - d, y + d + 1, x + w - d - 1, y + h - d, x + d + 1, y + h - d - 1], { w: f || o.sel ? 4 : 2, j: f ? 1.4 : .8, s, fecha: true, cheio: o.sel === 2 || ap ? 2 : 1 });
    const inv = (o.sel === 2 || ap) && o.caixa !== false; if (inv) this.avesso(() => this.dentro(x, y, w, h, txt, tam, o, s)); else this.dentro(x, y, w, h, txt, tam, o, s);
    if (o.off && !o.sub) risca([x + 8, y + h * .5, x + w - 8, y + h * .5 - 2], { w: 1.4, s: s + 5 }); if (f) { risca([x - 15, y + h / 2 - 7, x - 5, y + h / 2, x - 15, y + h / 2 + 7], { w: 2.6, s: s + 6 }); }
  },
  avesso: avesso_,
  dentro(x, y, w, h, txt, tam, o, s) { let tm = tam; const tx = o.icone ? w - h : w; while (txt && largura(txt, tm) > tx - 14 && tm > 6) tm -= .5; const cx = o.icone ? x + h * .9 + (tx - h * .1) / 2 : x + w / 2, sub = o.sub; if (o.icone) com(x + h * .52, y + h * .5, 0, 1, () => o.icone()); if (txt) escreve(txt, cx, y + h / 2 + tm / 2 - (sub ? tm * .55 : 0), tm, { s: s + 1, w: o.sel ? tm * .11 : 0 }); if (sub) escreve(sub, cx, y + h / 2 + tm * 1.12, Math.min(tm * .55, 11), { s: s + 2 }); },
  onde(x, y) { for (let i = alvos.length - 1; i >= 0; i--) { const a = alvos[i]; if (x >= a.x - 4 && x <= a.x + a.w + 4 && y >= a.y - 4 && y <= a.y + a.h + 4) return a; } return null; },
  desce(x, y) { usaTecla = false; const a = this.onde(x, y); aperta = a ? a.id : null; return !!a; },
  sobe(x, y) { const a = this.onde(x, y), id = aperta; aperta = null; if (a && a.id === id) { idFoco = a.id; this.vai(a); return true; } return false; },
  cancela() { aperta = null; },
  vai(a) { if (!a) return; som.toca(/volta|sai/.test(a.id) ? 'volta' : 'escolhe', { vol: .5 }); a.fn(); },
  seta(dx, dy) { usaTecla = true; if (!alvos.length) return; const a = alvos[foco] || alvos[0]; if (a.lado && dx) { a.lado(dx); som.toca('lapis', { vol: .5 }); return; } let m = null, ms = 1e9; const cx = a.x + a.w / 2, cy = a.y + a.h / 2; for (const b of alvos) { if (b === a) continue; const ex = b.x + b.w / 2 - cx, ey = b.y + b.h / 2 - cy, frente = dx ? ex * dx : ey * dy, lado = dx ? Math.abs(ey) : Math.abs(ex); if (frente < 4) continue; const p = frente + lado * 2.2; if (p < ms) { ms = p; m = b; } } if (m) { idFoco = m.id; foco = alvos.indexOf(m); som.toca('lapis', { vol: .5 }); } },
  entra() { usaTecla = true; this.vai(alvos[foco]); },
  texto(t, x, y, tam, max, o = {}) { const L = quebra(t, tam, max); L.forEach((l, i) => escreve(l, x, y + i * tam * 1.65, tam, { ...o, s: (o.s || 300) + i })); return L.length * tam * 1.65; },
};
