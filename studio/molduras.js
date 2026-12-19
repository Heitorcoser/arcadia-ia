/* =========================================================================
   ARCÁDIA IA · Studio de molduras
   Cria a moldura da foto de perfil já no formato exato do perfil:
   PNG de 320x320, com o círculo do meio transparente (a foto aparece ali).
   - Anel pronto (cores, estilos, brilho) + detalhes: peças prontas (orelhas,
     chifres, auréola, asas...), emojis e imagens importadas (com "tirar fundo").
   - Mexe com o dedo: arrastar move, dois dedos giram e mudam o tamanho.
   - Usa no próprio perfil ou publica no Marketplace (tipo "moldura"), onde
     passa pela verificação automática antes de aparecer para todo mundo.
   ========================================================================= */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const C = () => window.ArcadiaConta;
  const L = 320, CX = 160, CY = 160;          // a moldura final
  const R_AVATAR = 125;                       // no perfil, a moldura é 128% da foto: a foto ocupa um círculo de raio 125
  const R_FOTO = 114;                         // a foto em si (dentro da borda escura do avatar)
  const MAX_DADOS = 330000;                   // o servidor aceita até ~350 mil caracteres
  const CHAVE = 'arcadia.molduras.rascunho';
  const ESCALA = 2;                           // a tela mostra em 640 px para ficar nítida
  const rad = g => g * Math.PI / 180;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const uid = () => Math.random().toString(36).slice(2, 9);

  /* ------------------------------ projeto ------------------------------ */
  const novoProjeto = () => ({ v: 1, nome: '', descricao: '', publicadoId: '',
    anel: { estilo: 'degrade', cor1: '#8b5cf6', cor2: '#22d3ee', espessura: 14, raio: 117, brilho: 0, corBrilho: '#a78bfa' },
    buraco: 112, camadas: [] });
  let P = carregar() || novoProjeto();
  let sel = null, guia = true, comFoto = true, aba = 'anel';
  const hist = [], refazer = [];

  function carregar() { try { const p = JSON.parse(localStorage.getItem(CHAVE)); return p && p.v === 1 && p.anel && Array.isArray(p.camadas) ? p : null; } catch (e) { return null; } }
  let tSalvar = 0;
  function salvarRascunho() {
    clearTimeout(tSalvar);
    tSalvar = setTimeout(() => { try { localStorage.setItem(CHAVE, JSON.stringify(P)); } catch (e) { toast('O rascunho ficou grande demais para guardar neste navegador. Baixe o PNG para não perder.'); } }, 400);
  }
  function marcar() { // guarda um passo para desfazer
    hist.push(JSON.stringify(P)); if (hist.length > 30) hist.shift(); refazer.length = 0; salvarRascunho();
  }
  function voltar(de, para) {
    if (!de.length) return; para.push(JSON.stringify(P)); P = JSON.parse(de.pop());
    if (sel && !P.camadas.some(c => c.id === sel)) sel = null; salvarRascunho(); tudo();
  }

  /* --------------------------- peças prontas --------------------------- */
  // cada peça é desenhada num canvas; "par" cria duas camadas espelhadas nos lugares certos
  const PECAS = {
    gato: { nome: 'Orelhas de gato', cor1: '#f5d0fe', cor2: '#f472b6', par: { x: 82, y: 52, rot: -24, tam: 96 } },
    coelho: { nome: 'Orelhas de coelho', cor1: '#ffffff', cor2: '#f9a8d4', par: { x: 118, y: 22, rot: -12, tam: 110 } },
    chifres: { nome: 'Chifres', cor1: '#7f1d1d', cor2: '#ef4444', par: { x: 92, y: 48, rot: -18, tam: 92 } },
    asas: { nome: 'Asas', cor1: '#ffffff', cor2: '#bae6fd', par: { x: 30, y: 176, rot: 0, tam: 128 } },
    aureola: { nome: 'Auréola', cor1: '#fde68a', cor2: '#fbbf24', um: { x: 160, y: 24, rot: 0, tam: 170, brilho: 16, corBrilho: '#fde047' } },
    coroa: { nome: 'Coroa', cor1: '#fbbf24', cor2: '#ef4444', um: { x: 160, y: 30, rot: 0, tam: 124 } },
    brilho: { nome: 'Brilho', cor1: '#ffffff', cor2: '#67e8f9', um: { x: 264, y: 62, rot: 0, tam: 62, brilho: 12, corBrilho: '#67e8f9' } },
    estrela: { nome: 'Estrela', cor1: '#fde047', cor2: '#f59e0b', um: { x: 58, y: 262, rot: -12, tam: 58 } },
    coracao: { nome: 'Coração', cor1: '#fb7185', cor2: '#e11d48', um: { x: 262, y: 262, rot: 12, tam: 56 } },
    laco: { nome: 'Laço', cor1: '#f472b6', cor2: '#be185d', um: { x: 160, y: 292, rot: 0, tam: 104 } },
    chamas: { nome: 'Chamas', cor1: '#fde047', cor2: '#f97316', um: { x: 160, y: 22, rot: 0, tam: 120 } },
    gotas: { nome: 'Gotas', cor1: '#a5f3fc', cor2: '#0ea5e9', um: { x: 256, y: 250, rot: 0, tam: 60 } },
  };
  const EMOJIS = ['👑', '⭐', '✨', '🔥', '❄️', '💎', '🌸', '🎀', '😈', '👻', '🐾', '🍀', '⚡', '🌙', '🦋', '🎮', '💜', '🍄', '🌈', '💀'];

  function desenharPeca(tipo, c1, c2) {
    const cv = document.createElement('canvas'); let W = 256, H = 256;
    if (tipo === 'aureola') H = 96; if (tipo === 'coroa') H = 190; if (tipo === 'laco') H = 150;
    cv.width = W; cv.height = H; const g = cv.getContext('2d');
    const grad = (x0, y0, x1, y1) => { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, c1); q.addColorStop(1, c2); return q; };
    g.lineJoin = 'round'; g.lineCap = 'round';
    const contorno = (w = 6) => { g.lineWidth = w; g.strokeStyle = 'rgba(0,0,0,.35)'; g.stroke(); };
    if (tipo === 'gato') {
      g.beginPath(); g.moveTo(26, 240); g.quadraticCurveTo(60, 60, 128, 14); g.quadraticCurveTo(196, 60, 230, 240); g.closePath(); g.fillStyle = c1; g.fill(); contorno();
      g.beginPath(); g.moveTo(76, 222); g.quadraticCurveTo(96, 110, 128, 78); g.quadraticCurveTo(160, 110, 180, 222); g.closePath(); g.fillStyle = c2; g.fill();
    } else if (tipo === 'coelho') {
      g.beginPath(); g.ellipse(128, 128, 56, 122, 0, 0, Math.PI * 2); g.fillStyle = c1; g.fill(); contorno();
      g.beginPath(); g.ellipse(128, 140, 26, 92, 0, 0, Math.PI * 2); g.fillStyle = c2; g.fill();
    } else if (tipo === 'chifres') {
      g.beginPath(); g.moveTo(70, 250); g.bezierCurveTo(40, 150, 110, 70, 196, 12); g.bezierCurveTo(150, 90, 150, 170, 182, 250); g.closePath();
      g.fillStyle = grad(0, 250, 200, 10); g.fill(); contorno();
    } else if (tipo === 'asas') {
      g.fillStyle = c1; g.strokeStyle = c2; g.lineWidth = 5;
      [[150, 70, 100, 40, -0.5], [150, 120, 106, 34, -0.25], [150, 168, 100, 30, 0.05], [150, 210, 84, 26, 0.35]].forEach(([x, y, rx, ry, a]) => {
        g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, Math.PI * 2); g.fill(); g.stroke();
      });
    } else if (tipo === 'aureola') {
      g.beginPath(); g.ellipse(128, 48, 112, 30, 0, 0, Math.PI * 2); g.lineWidth = 16; g.strokeStyle = grad(0, 0, 256, 96); g.stroke();
    } else if (tipo === 'coroa') {
      g.beginPath(); g.moveTo(18, 180); g.lineTo(10, 40); g.lineTo(70, 100); g.lineTo(128, 12); g.lineTo(186, 100); g.lineTo(246, 40); g.lineTo(238, 180); g.closePath();
      g.fillStyle = c1; g.fill(); contorno();
      g.fillStyle = c2; [[60, 150], [128, 140], [196, 150]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 14, 0, Math.PI * 2); g.fill(); });
      g.fillStyle = '#fff8'; g.fillRect(24, 168, 208, 8);
    } else if (tipo === 'brilho') {
      g.translate(128, 128); g.beginPath();
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; g.quadraticCurveTo(Math.cos(a + Math.PI / 4) * 18, Math.sin(a + Math.PI / 4) * 18, Math.cos(a + Math.PI / 2) * 120, Math.sin(a + Math.PI / 2) * 120); }
      g.closePath(); const q = g.createRadialGradient(0, 0, 4, 0, 0, 120); q.addColorStop(0, c1); q.addColorStop(1, c2); g.fillStyle = q; g.fill();
    } else if (tipo === 'estrela') {
      g.translate(128, 136); g.beginPath();
      for (let i = 0; i < 10; i++) { const r = i % 2 ? 50 : 120, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      g.closePath(); g.fillStyle = grad(-120, -120, 120, 120); g.fill(); contorno();
    } else if (tipo === 'coracao') {
      g.beginPath(); g.moveTo(128, 232); g.bezierCurveTo(-10, 140, 40, 10, 128, 76); g.bezierCurveTo(216, 10, 266, 140, 128, 232); g.closePath();
      g.fillStyle = grad(0, 0, 256, 256); g.fill(); contorno();
    } else if (tipo === 'laco') {
      g.fillStyle = c1;
      g.beginPath(); g.moveTo(128, 75); g.quadraticCurveTo(40, -10, 14, 60); g.quadraticCurveTo(10, 140, 128, 75); g.fill(); contorno();
      g.beginPath(); g.moveTo(128, 75); g.quadraticCurveTo(216, -10, 242, 60); g.quadraticCurveTo(246, 140, 128, 75); g.fill(); contorno();
      g.beginPath(); g.moveTo(118, 82); g.lineTo(80, 146); g.lineTo(104, 140); g.lineTo(124, 90); g.moveTo(138, 82); g.lineTo(176, 146); g.lineTo(152, 140); g.lineTo(132, 90); g.fill();
      g.beginPath(); g.ellipse(128, 76, 22, 26, 0, 0, Math.PI * 2); g.fillStyle = c2; g.fill(); contorno(4);
    } else if (tipo === 'chamas') {
      g.beginPath(); g.moveTo(10, 250);
      const picos = [[34, 120], [64, 190], [92, 40], [128, 170], [164, 10], [196, 180], [222, 90], [246, 250]];
      let px = 10; picos.forEach(([x, y]) => { g.quadraticCurveTo((px + x) / 2, 250, x, y); px = x; });
      g.closePath(); g.fillStyle = grad(0, 0, 0, 256); g.fill();
    } else if (tipo === 'gotas') {
      [[90, 70, 46], [176, 150, 36], [96, 190, 28]].forEach(([x, y, r]) => {
        g.beginPath(); g.moveTo(x, y - r * 1.9); g.bezierCurveTo(x + r * 1.1, y - r * .4, x + r, y + r, x, y + r); g.bezierCurveTo(x - r, y + r, x - r * 1.1, y - r * .4, x, y - r * 1.9);
        g.fillStyle = grad(x - r, y - r * 2, x + r, y + r); g.fill(); contorno(4);
      });
    }
    return cv;
  }
  function desenharEmoji(e) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d');
    g.font = '200px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, 128, 140);
    return cv;
  }

  /* ----------------- fontes das camadas (com cache) ----------------- */
  const cache = new Map(), imagens = new Map();
  function carregarImagem(src) {
    if (imagens.has(src)) return imagens.get(src);
    const pr = new Promise((ok, falha) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => falha(new Error('Não deu para abrir essa imagem.')); im.src = src; });
    imagens.set(src, pr); pr.then(() => { cache.clear(); desenhar(); }).catch(() => {}); return pr;
  }
  const prontas = new Map(); // imagens já carregadas
  function fonte(c) {
    const k = c.tipo === 'img' ? c.src.length + ':' + c.src.slice(-40) + ':' + (c.fundo ? c.tol : 'n') : c.tipo + ':' + c.src + ':' + c.cor1 + ':' + c.cor2;
    if (cache.has(k)) return cache.get(k);
    let cv = null;
    if (c.tipo === 'peca') cv = desenharPeca(c.src, c.cor1, c.cor2);
    else if (c.tipo === 'emoji') cv = desenharEmoji(c.src);
    else {
      const im = prontas.get(c.src);
      if (!im) { carregarImagem(c.src).then(i => { prontas.set(c.src, i); cache.clear(); desenhar(); }); return null; }
      cv = document.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight;
      cv.getContext('2d', c.fundo ? { willReadFrequently: true } : undefined).drawImage(im, 0, 0);
      if (c.fundo) cv = tirarFundo(cv, c.tol);
    }
    cache.set(k, cv); if (cache.size > 80) cache.delete(cache.keys().next().value);
    return cv;
  }
  // apaga a cor do fundo (a média dos 4 cantos), com borda suave.
  // O resultado vai num canvas novo: redesenhar o mesmo canvas deixava alguns navegadores mostrando a cópia velha (com fundo).
  function tirarFundo(cv, tol) {
    const g = cv.getContext('2d', { willReadFrequently: true }), W = cv.width, H = cv.height; let d;
    try { d = g.getImageData(0, 0, W, H); } catch (e) { return cv; }
    const p = d.data, cantos = [0, (W - 1) * 4, (H - 1) * W * 4, ((H - 1) * W + W - 1) * 4];
    let r = 0, gg = 0, b = 0; cantos.forEach(i => { r += p[i]; gg += p[i + 1]; b += p[i + 2]; }); r /= 4; gg /= 4; b /= 4;
    const t = tol * 2.2, t2 = t * 1.6;
    for (let i = 0; i < p.length; i += 4) {
      const dist = Math.hypot(p[i] - r, p[i + 1] - gg, p[i + 2] - b);
      if (dist < t) p[i + 3] = 0; else if (dist < t2) p[i + 3] = Math.round(p[i + 3] * (dist - t) / (t2 - t));
    }
    const out = document.createElement('canvas'); out.width = W; out.height = H; out.getContext('2d').putImageData(d, 0, 0);
    return out;
  }

  /* ------------------------------ desenho ------------------------------ */
  function caminhoAnel(g, a) {
    const r = a.raio + a.espessura / 2;
    g.beginPath(); g.arc(CX, CY, r, 0, Math.PI * 2);
  }
  function corGrad(g, a, tipo) {
    if (tipo === 'arcoiris') {
      if (g.createConicGradient) { const q = g.createConicGradient(0, CX, CY); ['#ef4444', '#f59e0b', '#eab308', '#22c55e', '#22d3ee', '#6366f1', '#ec4899', '#ef4444'].forEach((c, i, l) => q.addColorStop(i / (l.length - 1), c)); return q; }
      const q = g.createLinearGradient(0, 0, L, L); ['#ef4444', '#eab308', '#22c55e', '#22d3ee', '#6366f1', '#ec4899'].forEach((c, i, l) => q.addColorStop(i / (l.length - 1), c)); return q;
    }
    if (tipo === 'degrade' && g.createConicGradient) { const q = g.createConicGradient(-Math.PI / 2, CX, CY); q.addColorStop(0, a.cor1); q.addColorStop(.5, a.cor2); q.addColorStop(1, a.cor1); return q; }
    const q = g.createLinearGradient(0, CY - a.raio - a.espessura, 0, CY + a.raio + a.espessura); q.addColorStop(0, a.cor1); q.addColorStop(1, a.cor2); return q;
  }
  function desenharAnel(g) {
    const a = P.anel, e = a.estilo, t = a.espessura, r = a.raio + t / 2; if (e === 'nenhum') return;
    g.save();
    if (a.brilho) { g.shadowColor = a.corBrilho; g.shadowBlur = a.brilho; }
    if (e === 'solida' || e === 'degrade' || e === 'arcoiris' || e === 'vertical') {
      caminhoAnel(g, a); g.lineWidth = t; g.strokeStyle = e === 'solida' ? a.cor1 : corGrad(g, a, e); g.stroke();
    } else if (e === 'dupla') {
      g.lineWidth = t * .42; g.strokeStyle = a.cor1; g.beginPath(); g.arc(CX, CY, a.raio + t * .21, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = a.cor2; g.beginPath(); g.arc(CX, CY, a.raio + t * .79, 0, Math.PI * 2); g.stroke();
    } else if (e === 'tracejado') {
      g.lineWidth = t; g.strokeStyle = corGrad(g, a, 'degrade'); g.setLineDash([t * 1.4, t * .9]); caminhoAnel(g, a); g.stroke();
    } else if (e === 'pontos') {
      const n = Math.max(10, Math.round(2 * Math.PI * r / (t * 1.5)));
      for (let i = 0; i < n; i++) { const an = i / n * Math.PI * 2; g.beginPath(); g.arc(CX + Math.cos(an) * r, CY + Math.sin(an) * r, t / 2, 0, Math.PI * 2); g.fillStyle = i % 2 ? a.cor2 : a.cor1; g.fill(); }
    } else if (e === 'espinhos' || e === 'petalas' || e === 'ondas') {
      const n = e === 'petalas' ? 14 : e === 'ondas' ? 18 : 22, rIn = a.raio, rOut = a.raio + t * (e === 'espinhos' ? 1.9 : 1.3);
      g.beginPath();
      for (let i = 0; i <= n; i++) {
        const an = i / n * Math.PI * 2, meio = an - Math.PI / n;
        if (e === 'espinhos') { g.lineTo(CX + Math.cos(meio) * rOut, CY + Math.sin(meio) * rOut); g.lineTo(CX + Math.cos(an) * rIn, CY + Math.sin(an) * rIn); }
        else { const k = e === 'ondas' ? 1 : 1.25; g.quadraticCurveTo(CX + Math.cos(meio) * rOut * k / (k > 1 ? 1.12 : 1), CY + Math.sin(meio) * rOut * k / (k > 1 ? 1.12 : 1), CX + Math.cos(an) * rIn, CY + Math.sin(an) * rIn); }
      }
      g.closePath(); g.fillStyle = corGrad(g, a, 'degrade'); g.fill();
      g.shadowBlur = 0; g.lineWidth = 2; g.strokeStyle = 'rgba(0,0,0,.25)'; g.stroke();
    }
    g.restore();
  }
  function dimCamada(c, f) { const w = c.tam, h = f ? c.tam * f.height / f.width : c.tam; return [w, h]; }
  function desenharCamada(g, c) {
    const f = fonte(c); if (!f) return; const [w, h] = dimCamada(c, f);
    g.save(); g.translate(c.x, c.y); g.rotate(rad(c.rot)); g.scale(c.espelho ? -1 : 1, 1); g.globalAlpha = c.opac;
    if (c.brilho) { g.shadowColor = c.corBrilho; g.shadowBlur = c.brilho; }
    g.drawImage(f, -w / 2, -h / 2, w, h); g.restore();
  }
  // a moldura final (o que vai para o perfil)
  function comporMoldura(g) {
    g.clearRect(0, 0, L, L);
    P.camadas.filter(c => c.atras).forEach(c => desenharCamada(g, c));
    desenharAnel(g);
    P.camadas.filter(c => !c.atras).forEach(c => desenharCamada(g, c));
    // o meio sempre fica vazio: é onde a foto aparece
    g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(CX, CY, P.buraco, 0, Math.PI * 2); g.fill(); g.restore();
  }
  const saida = document.createElement('canvas'); saida.width = saida.height = L;

  /* foto de exemplo: a sua foto da conta (ou um desenho), no lugar exato do perfil */
  let fotoIm = null, fotoInfo = null;
  function lerFoto() {
    const u = C() && C().usuario(), f = String((u && u.foto) || '');
    if (/^data:image\/(jpeg|png|webp);base64,/.test(f)) { fotoInfo = { img: f }; const im = new Image(); im.onload = () => { fotoIm = im; desenhar(); previasDepois(); }; im.src = f; }
    else { const p = f.split('|'); fotoInfo = p.length === 2 ? { emoji: p[0], cor: p[1] } : u && u.nome ? { letra: Array.from(String(u.nome))[0].toUpperCase() } : { emoji: '🙂' }; fotoIm = null; }
  }
  function desenharFoto(g, cx, cy, r) {
    g.save(); g.beginPath(); g.arc(cx, cy, r * R_AVATAR / R_FOTO, 0, Math.PI * 2); g.fillStyle = '#0b0b12'; g.fill();
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.clip();
    if (fotoIm) g.drawImage(fotoIm, cx - r, cy - r, r * 2, r * 2);
    else {
      const fi = fotoInfo || { emoji: '🙂' };
      if (fi.cor) g.fillStyle = fi.cor; else { const q = g.createLinearGradient(cx - r, cy - r, cx + r, cy + r); q.addColorStop(0, '#8b5cf6'); q.addColorStop(1, '#22d3ee'); g.fillStyle = q; }
      g.fillRect(cx - r, cy - r, r * 2, r * 2);
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = `${fi.emoji ? 1.2 : .9}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",Inter,sans-serif`.replace(/^[\d.]+/, s => String(Math.round(r * parseFloat(s))));
      g.fillText(fi.emoji || fi.letra, cx, cy + r * .06);
    }
    g.restore();
  }

  const tela = $('#tela'), ctx = tela.getContext('2d');
  let quadroPedido = false;
  function desenhar() { if (quadroPedido) return; quadroPedido = true; requestAnimationFrame(() => { quadroPedido = false; desenharAgora(); }); }
  function desenharAgora() {
    comporMoldura(saida.getContext('2d'));
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, tela.width, tela.height); ctx.setTransform(ESCALA, 0, 0, ESCALA, 0, 0);
    if (comFoto) desenharFoto(ctx, CX, CY, R_FOTO);
    ctx.drawImage(saida, 0, 0);
    if (guia) {
      ctx.save(); ctx.setLineDash([5, 5]); ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(CX, CY, R_AVATAR, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(34,211,238,.7)'; ctx.beginPath(); ctx.arc(CX, CY, P.buraco, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.setLineDash([]); ctx.strokeRect(.5, .5, L - 1, L - 1);
      ctx.restore();
    }
    const c = camadaSel();
    if (c) {
      const f = fonte(c), [w, h] = dimCamada(c, f);
      ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(rad(c.rot)); ctx.setLineDash([4, 3]); ctx.lineWidth = 1.2; ctx.strokeStyle = '#c4b5fd';
      ctx.strokeRect(-w / 2 - 3, -h / 2 - 3, w + 6, h + 6); ctx.restore();
    }
    previasDepois();
  }
  let tPrev = 0;
  function previasDepois() { clearTimeout(tPrev); tPrev = setTimeout(previas, 180); }
  function previas() {
    const el = $('#previas'); if (!el) return; const url = saida.toDataURL('image/png');
    const av = fotoInfo && fotoInfo.img ? `background-image:url(${fotoInfo.img})` : fotoInfo && fotoInfo.cor ? `background:${esc(fotoInfo.cor)}` : '';
    const txt = fotoInfo && !fotoInfo.img ? esc(fotoInfo.emoji || fotoInfo.letra || '') : '';
    const um = (t, rot) => `<div class="pv"><span class="pvw" style="--t:${t}px"><span class="av" style="${av}">${txt}</span><img alt="" src="${url}"></span>${rot}</div>`;
    el.innerHTML = um(118, 'No perfil (computador)') + um(96, 'No perfil (celular)');
  }

  /* --------------------------- camadas --------------------------- */
  const camadaSel = () => P.camadas.find(c => c.id === sel) || null;
  function novaCamada(base) {
    return Object.assign({ id: uid(), nome: 'Detalhe', tipo: 'img', src: '', x: CX, y: 40, tam: 90, rot: 0, opac: 1, espelho: false, brilho: 0, corBrilho: '#ffffff', fundo: false, tol: 30, cor1: '#ffffff', cor2: '#000000', atras: false }, base);
  }
  function addPeca(tipo) {
    const d = PECAS[tipo]; marcar();
    if (d.par) {
      const a = novaCamada({ nome: d.nome + ' (esq.)', tipo: 'peca', src: tipo, cor1: d.cor1, cor2: d.cor2, x: d.par.x, y: d.par.y, rot: d.par.rot, tam: d.par.tam, atras: tipo === 'asas' });
      const b = novaCamada(Object.assign({}, a, { id: uid(), nome: d.nome + ' (dir.)', x: L - a.x, rot: -a.rot, espelho: true }));
      P.camadas.push(a, b); sel = b.id;
    } else { const c = novaCamada(Object.assign({ nome: d.nome, tipo: 'peca', src: tipo, cor1: d.cor1, cor2: d.cor2 }, d.um)); P.camadas.push(c); sel = c.id; }
    tudo(); toast(d.par ? 'Duas peças, uma de cada lado. Mexa em cada uma.' : 'Arraste para o lugar que quiser.');
  }
  function addEmoji(e) { marcar(); const c = novaCamada({ nome: 'Emoji ' + e, tipo: 'emoji', src: e, x: 262, y: 58, tam: 64 }); P.camadas.push(c); sel = c.id; tudo(); }
  async function importar(arquivos) {
    for (const arq of arquivos) {
      if (!/^image\//.test(arq.type)) { toast('Escolha uma imagem (PNG, JPG, WebP ou GIF).'); continue; }
      try {
        const url = await new Promise((ok, falha) => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.onerror = () => falha(new Error('Não deu para ler o arquivo.')); fr.readAsDataURL(arq); });
        const im = await carregarImagem(url);
        // reduz para no máximo 640 px (a moldura tem 320): fica leve no rascunho e no envio
        const M = 640, s = Math.min(1, M / Math.max(im.naturalWidth, im.naturalHeight)), cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.round(im.naturalWidth * s)); cv.height = Math.max(1, Math.round(im.naturalHeight * s));
        cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
        const src = cv.toDataURL('image/png'); const im2 = await carregarImagem(src); prontas.set(src, im2);
        // imagem quadrada do tamanho da moldura (uma moldura pronta) ocupa tudo; detalhe pequeno vai para cima
        const quase = Math.abs(cv.width - cv.height) < cv.width * .08 && cv.width >= 200;
        marcar();
        const c = novaCamada({ nome: arq.name.replace(/\.[^.]+$/, '').slice(0, 30) || 'Imagem', tipo: 'img', src, x: CX, y: quase ? CY : 46, tam: quase ? L : 110 });
        P.camadas.push(c); sel = c.id;
        if (arq.type === 'image/gif') toast('GIF entra como imagem parada (o primeiro quadro).');
      } catch (e) { toast(e.message); }
    }
    aba = 'detalhes'; tudo();
  }

  /* ------------------------ arrastar e pinça ------------------------ */
  const toques = new Map(); let gesto = null;
  const pos = ev => { const r = tela.getBoundingClientRect(); return { x: (ev.clientX - r.left) / r.width * L, y: (ev.clientY - r.top) / r.height * L }; };
  function acertou(p) { // a camada de cima que está debaixo do dedo
    for (let i = P.camadas.length - 1; i >= 0; i--) {
      const c = P.camadas[i], f = fonte(c), [w, h] = dimCamada(c, f), a = -rad(c.rot);
      const dx = p.x - c.x, dy = p.y - c.y, lx = dx * Math.cos(a) - dy * Math.sin(a), ly = dx * Math.sin(a) + dy * Math.cos(a);
      const folga = Math.max(8, 14 - w / 20);
      if (Math.abs(lx) <= w / 2 + folga && Math.abs(ly) <= h / 2 + folga) return c;
    }
    return null;
  }
  tela.addEventListener('pointerdown', ev => {
    tela.setPointerCapture(ev.pointerId); toques.set(ev.pointerId, pos(ev));
    if (toques.size === 1) {
      const p = pos(ev), c = acertou(p);
      const antes = sel; sel = c ? c.id : (camadaSel() && toques.size === 1 ? null : sel);
      if (c) { marcar(); gesto = { tipo: 'mover', id: c.id, dx: p.x - c.x, dy: p.y - c.y }; tela.classList.add('arrastando'); }
      else gesto = null;
      if (antes !== sel) { if (sel) aba = 'detalhes'; renderPainel(); if (sel) mostrarProps(); }
      desenhar();
    } else if (toques.size === 2) {
      const c = camadaSel(); if (!c) return;
      const [a, b] = [...toques.values()];
      gesto = { tipo: 'pinca', id: c.id, d0: Math.hypot(b.x - a.x, b.y - a.y), a0: Math.atan2(b.y - a.y, b.x - a.x), tam0: c.tam, rot0: c.rot, cx0: c.x, cy0: c.y, m0: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } };
    }
  });
  tela.addEventListener('pointermove', ev => {
    if (!toques.has(ev.pointerId)) return; toques.set(ev.pointerId, pos(ev));
    const c = gesto && P.camadas.find(x => x.id === gesto.id); if (!c) return;
    if (gesto.tipo === 'mover' && toques.size === 1) { const p = pos(ev); c.x = clamp(p.x - gesto.dx, -40, L + 40); c.y = clamp(p.y - gesto.dy, -40, L + 40); }
    else if (gesto.tipo === 'pinca' && toques.size >= 2) {
      const [a, b] = [...toques.values()], d = Math.hypot(b.x - a.x, b.y - a.y), an = Math.atan2(b.y - a.y, b.x - a.x), m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      c.tam = clamp(gesto.tam0 * d / Math.max(10, gesto.d0), 12, 640); c.rot = Math.round(((gesto.rot0 + (an - gesto.a0) * 180 / Math.PI) + 540) % 360 - 180);
      c.x = gesto.cx0 + m.x - gesto.m0.x; c.y = gesto.cy0 + m.y - gesto.m0.y;
    }
    desenhar(); syncProps();
  });
  const soltar = ev => {
    toques.delete(ev.pointerId); tela.classList.remove('arrastando');
    if (toques.size === 1 && gesto && gesto.tipo === 'pinca') { const c = camadaSel(), p = [...toques.values()][0]; if (c) gesto = { tipo: 'mover', id: c.id, dx: p.x - c.x, dy: p.y - c.y }; }
    if (!toques.size) { gesto = null; salvarRascunho(); }
  };
  tela.addEventListener('pointerup', soltar); tela.addEventListener('pointercancel', soltar);
  tela.addEventListener('wheel', ev => {
    const c = camadaSel(); if (!c) return; ev.preventDefault();
    if (ev.shiftKey || ev.altKey) c.rot = Math.round(((c.rot + Math.sign(ev.deltaY) * 5) + 540) % 360 - 180);
    else c.tam = clamp(c.tam * (ev.deltaY < 0 ? 1.06 : 1 / 1.06), 12, 640);
    desenhar(); syncProps(); salvarRascunho();
  }, { passive: false });
  addEventListener('keydown', ev => {
    if (/INPUT|TEXTAREA/.test(document.activeElement && document.activeElement.tagName)) return;
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'z') { ev.preventDefault(); voltar(ev.shiftKey ? refazer : hist, ev.shiftKey ? hist : refazer); return; }
    const c = camadaSel(); if (!c) return;
    const passo = ev.shiftKey ? 10 : 1, mv = { ArrowLeft: [-passo, 0], ArrowRight: [passo, 0], ArrowUp: [0, -passo], ArrowDown: [0, passo] }[ev.key];
    if (mv) { ev.preventDefault(); c.x += mv[0]; c.y += mv[1]; desenhar(); syncProps(); salvarRascunho(); }
    if (ev.key === 'Delete' || ev.key === 'Backspace') { ev.preventDefault(); apagarCamada(c.id); }
  });
  function apagarCamada(id) { marcar(); P.camadas = P.camadas.filter(c => c.id !== id); if (sel === id) sel = null; tudo(); }

  /* ------------------------------ painel ------------------------------ */
  const ESTILOS = { nenhum: 'Sem anel', solida: 'Sólido', degrade: 'Degradê', vertical: 'Degradê reto', arcoiris: 'Arco-íris', dupla: 'Duplo', tracejado: 'Tracejado', pontos: 'Bolinhas', espinhos: 'Espinhos', petalas: 'Pétalas', ondas: 'Ondas' };
  const MODELOS = {
    gatinho: ['🐱 Gatinho', () => ({ anel: { estilo: 'degrade', cor1: '#f9a8d4', cor2: '#c084fc', espessura: 14, raio: 117, brilho: 10, corBrilho: '#f9a8d4' }, pecas: ['gato'] })],
    anjo: ['😇 Anjo', () => ({ anel: { estilo: 'dupla', cor1: '#ffffff', cor2: '#fde68a', espessura: 16, raio: 117, brilho: 14, corBrilho: '#fef3c7' }, pecas: ['aureola', 'asas'] })],
    diabo: ['😈 Diabinho', () => ({ anel: { estilo: 'espinhos', cor1: '#ef4444', cor2: '#450a0a', espessura: 12, raio: 117, brilho: 12, corBrilho: '#ef4444' }, pecas: ['chifres'] })],
    rei: ['👑 Realeza', () => ({ anel: { estilo: 'solida', cor1: '#fbbf24', cor2: '#b45309', espessura: 12, raio: 117, brilho: 8, corBrilho: '#fbbf24' }, pecas: ['coroa', 'brilho'] })],
    fogo: ['🔥 Fogo', () => ({ anel: { estilo: 'petalas', cor1: '#fde047', cor2: '#dc2626', espessura: 14, raio: 116, brilho: 16, corBrilho: '#f97316' }, pecas: ['chamas'] })],
    neon: ['💡 Neon', () => ({ anel: { estilo: 'degrade', cor1: '#22d3ee', cor2: '#d946ef', espessura: 8, raio: 119, brilho: 24, corBrilho: '#22d3ee' }, pecas: [] })],
  };
  function aplicarModelo(k) {
    if (P.camadas.length && !confirm('Trocar a moldura atual por este modelo?')) return;
    marcar(); const m = MODELOS[k][1](); P.anel = m.anel; P.camadas = []; sel = null;
    m.pecas.forEach(t => { const d = PECAS[t]; if (d.par) { const a = novaCamada({ nome: d.nome + ' (esq.)', tipo: 'peca', src: t, cor1: d.cor1, cor2: d.cor2, x: d.par.x, y: d.par.y, rot: d.par.rot, tam: d.par.tam, atras: t === 'asas' }); P.camadas.push(a, novaCamada(Object.assign({}, a, { id: uid(), nome: d.nome + ' (dir.)', x: L - a.x, rot: -a.rot, espelho: true }))); } else P.camadas.push(novaCamada(Object.assign({ nome: d.nome, tipo: 'peca', src: t, cor1: d.cor1, cor2: d.cor2 }, d.um))); });
    tudo();
  }
  const faixa = (id, rot, min, max, val, passo = 1, sufixo = '') => `<div class="linha"><label for="${id}">${rot}</label><input type="range" id="${id}" min="${min}" max="${max}" step="${passo}" value="${val}"><output>${Math.round(val * 100) / 100}${sufixo}</output></div>`;
  const ops = (campo, lista, atual) => `<div class="ops">${Object.entries(lista).map(([k, v]) => `<button class="op ${k === atual ? 'on' : ''}" data-op="${campo}" data-v="${k}">${v}</button>`).join('')}</div>`;

  function renderPainel() {
    document.querySelectorAll('.abas [data-aba]').forEach(b => b.classList.toggle('on', b.dataset.aba === aba));
    const el = $('#corpo'), a = P.anel;
    if (aba === 'anel') {
      el.innerHTML = `<h4>Começar de um modelo</h4><div class="ops">${Object.entries(MODELOS).map(([k, m]) => `<button class="op" data-modelo="${k}">${m[0]}</button>`).join('')}</div>
        <h4>Estilo do anel</h4>${ops('estilo', ESTILOS, a.estilo)}
        <h4>Cores</h4><div class="linha"><label>Cor 1</label><input type="color" id="a-cor1" value="${a.cor1}"><label style="flex:0 0 auto;margin-left:10px">Cor 2</label><input type="color" id="a-cor2" value="${a.cor2}"></div>
        ${faixa('a-espessura', 'Espessura', 3, 34, a.espessura)}
        ${faixa('a-raio', 'Distância', 104, 140, a.raio)}
        <h4>Brilho em volta</h4>${faixa('a-brilho', 'Força', 0, 40, a.brilho)}
        <div class="linha"><label>Cor do brilho</label><input type="color" id="a-corBrilho" value="${a.corBrilho}"></div>
        <h4>Buraco da foto</h4>${faixa('a-buraco', 'Tamanho', 96, 126, P.buraco)}
        <p class="aviso">A linha branca tracejada é a borda da foto no perfil; a azul é o buraco. O que estiver dentro do buraco é apagado, para a foto aparecer.</p>`;
    } else if (aba === 'detalhes') {
      const c = camadaSel();
      el.innerHTML = `<h4>Peças prontas</h4><div class="grade" id="g-pecas">${Object.entries(PECAS).map(([k, d]) => `<button class="peca" data-peca="${k}"><canvas width="64" height="64" data-mini="${k}"></canvas>${esc(d.nome)}</button>`).join('')}</div>
        <h4>Emojis</h4><div class="grade">${EMOJIS.map(e => `<button class="peca" data-emoji="${e}"><span>${e}</span></button>`).join('')}</div>
        <h4>Suas imagens</h4><button class="b" id="b-importar2" style="width:100%">📁 Importar imagem (brilho, orelha, o que quiser)</button>
        <p class="aviso">Imagem com fundo branco ou de uma cor só? Selecione e ligue “Tirar fundo”. PNG com fundo transparente fica perfeito.</p>
        <h4>Camadas ${P.camadas.length ? `(${P.camadas.length})` : ''}</h4>
        ${P.camadas.length ? `<div class="camadas">${P.camadas.slice().reverse().map(x => `<div class="cam ${x.id === sel ? 'on' : ''}" data-cam="${x.id}"><canvas width="68" height="68" data-thumb="${x.id}"></canvas><button class="nm" data-selecionar="${x.id}">${x.atras ? '⬇️ ' : ''}${esc(x.nome)}</button><button class="ic" data-subir="${x.id}" title="Para frente">▲</button><button class="ic" data-descer="${x.id}" title="Para trás">▼</button><button class="ic" data-apagar="${x.id}" title="Apagar">✕</button></div>`).join('')}</div>` : '<div class="vazio">Nenhum detalhe ainda. Toque numa peça, num emoji ou importe uma imagem.</div>'}
        ${c ? propsHTML(c) : ''}`;
      el.querySelectorAll('[data-mini]').forEach(cv => { const d = PECAS[cv.dataset.mini], f = desenharPeca(cv.dataset.mini, d.cor1, d.cor2), g = cv.getContext('2d'), s = Math.min(60 / f.width, 60 / f.height); g.drawImage(f, (64 - f.width * s) / 2, (64 - f.height * s) / 2, f.width * s, f.height * s); });
      el.querySelectorAll('[data-thumb]').forEach(cv => { const x = P.camadas.find(k => k.id === cv.dataset.thumb), f = x && fonte(x); if (!f) return; const g = cv.getContext('2d'), s = Math.min(64 / f.width, 64 / f.height); g.drawImage(f, (68 - f.width * s) / 2, (68 - f.height * s) / 2, f.width * s, f.height * s); });
    } else {
      const logado = C() && C().logado();
      el.innerHTML = `<h4>Nome da moldura</h4><input type="text" id="p-nome" maxlength="60" placeholder="Ex.: Gatinho neon" value="${esc(P.nome)}">
        <h4>Descrição (opcional)</h4><textarea id="p-desc" maxlength="300" placeholder="Conte como ela é">${esc(P.descricao)}</textarea>
        <div class="acoes">
          <button class="b pri" id="b-usar">👤 Usar no meu perfil</button>
          <button class="b mk" id="b-publicar">🛒 ${P.publicadoId ? 'Atualizar no Marketplace' : 'Publicar no Marketplace'}</button>
          <button class="b" id="b-baixar">⬇️ Baixar PNG</button>
          <a class="b" href="../index.html#marketplace=moldura">Ver molduras da comunidade</a>
        </div>
        <div class="msg" id="msg"></div>
        <p class="aviso">${logado ? '' : 'Para usar no perfil ou publicar é preciso entrar numa conta (grátis). '}Tudo o que vai para o Marketplace passa pela verificação automática (nudez e gore) antes de aparecer para os outros. Imagens de outras pessoas só com permissão.</p>`;
    }
  }
  function propsHTML(c) {
    return `<div class="props" id="props"><div class="tit">✏️ ${esc(c.nome)}</div>
      ${faixa('c-tam', 'Tamanho', 12, 400, Math.round(c.tam))}
      ${faixa('c-rot', 'Girar', -180, 180, Math.round(c.rot), 1, '°')}
      ${faixa('c-opac', 'Opacidade', .1, 1, c.opac, .05)}
      ${faixa('c-brilho', 'Brilho', 0, 40, c.brilho)}
      <div class="linha"><label>Cor do brilho</label><input type="color" id="c-corBrilho" value="${c.corBrilho}"></div>
      ${c.tipo === 'peca' ? `<div class="linha"><label>Cores</label><input type="color" id="c-cor1" value="${c.cor1}"><input type="color" id="c-cor2" value="${c.cor2}"></div>` : ''}
      ${c.tipo === 'img' ? `<div class="linha"><label>Tirar fundo</label><button class="op ${c.fundo ? 'on' : ''}" data-acao="fundo">${c.fundo ? 'Ligado' : 'Desligado'}</button></div>${c.fundo ? faixa('c-tol', 'Força', 4, 80, c.tol) : ''}` : ''}
      <div class="ops" style="margin-top:8px">
        <button class="op" data-acao="espelhar">↔️ Espelhar</button>
        <button class="op" data-acao="par">🪞 Fazer par</button>
        <button class="op" data-acao="duplicar">⧉ Duplicar</button>
        <button class="op ${c.atras ? 'on' : ''}" data-acao="atras">⬇️ Atrás do anel</button>
        <button class="op" data-acao="centro">🎯 Centralizar</button>
        <button class="op b perigo" data-acao="apagar">🗑️ Apagar</button>
      </div></div>`;
  }
  // celular: o palco fica preso no topo; rola as opções para os controles da peça aparecerem logo abaixo dele
  function mostrarProps() {
    if (!matchMedia('(max-width:860px)').matches) return;
    const pr = $('#props'), pa = $('.palco'); if (!pr || !pa) return;
    const y = pr.getBoundingClientRect().top + scrollY - pa.getBoundingClientRect().bottom - 8;
    window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
  }
  function syncProps() { // atualiza os controles enquanto arrasta, sem refazer o painel
    const c = camadaSel(); if (!c) return;
    [['c-tam', Math.round(c.tam)], ['c-rot', Math.round(c.rot)]].forEach(([id, v]) => { const i = document.getElementById(id); if (i) { i.value = v; i.nextElementSibling.textContent = v + (id === 'c-rot' ? '°' : ''); } });
  }
  function tudo() { renderPainel(); desenhar(); salvarRascunho(); }

  // um passo de desfazer por arrasto de controle (não um por pixel)
  let marcouFaixa = false;
  $('#corpo').addEventListener('pointerdown', ev => { if (ev.target.matches('input[type=range],input[type=color]')) { if (!marcouFaixa) marcar(); marcouFaixa = true; } });
  addEventListener('pointerup', () => { marcouFaixa = false; });
  $('#corpo').addEventListener('input', ev => {
    const t = ev.target, v = t.type === 'range' ? +t.value : t.value, c = camadaSel();
    if (t.type === 'range' && t.nextElementSibling) t.nextElementSibling.textContent = (Math.round(v * 100) / 100) + (t.id === 'c-rot' ? '°' : '');
    if (!marcouFaixa && (t.type === 'range' || t.type === 'color')) { marcar(); marcouFaixa = true; setTimeout(() => { marcouFaixa = false; }, 600); }
    const m = /^a-(\w+)$/.exec(t.id);
    if (m) { if (m[1] === 'buraco') P.buraco = v; else P.anel[m[1]] = v; desenhar(); salvarRascunho(); return; }
    const n = /^c-(\w+)$/.exec(t.id);
    if (n && c) {
      c[n[1]] = v; desenhar(); salvarRascunho();
      if (n[1] === 'cor1' || n[1] === 'cor2' || n[1] === 'tol') { clearTimeout(t._t); t._t = setTimeout(() => { const th = document.querySelector(`[data-thumb="${c.id}"]`); if (th) { const f = fonte(c), g = th.getContext('2d'), s = Math.min(64 / f.width, 64 / f.height); g.clearRect(0, 0, 68, 68); g.drawImage(f, (68 - f.width * s) / 2, (68 - f.height * s) / 2, f.width * s, f.height * s); } }, 150); }
      return;
    }
    if (t.id === 'p-nome') { P.nome = t.value; salvarRascunho(); }
    if (t.id === 'p-desc') { P.descricao = t.value; salvarRascunho(); }
  });
  $('#corpo').addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return; const c = camadaSel();
    if (b.dataset.modelo) return aplicarModelo(b.dataset.modelo);
    if (b.dataset.op) { marcar(); P.anel.estilo = b.dataset.v; return tudo(); }
    if (b.dataset.peca) return addPeca(b.dataset.peca);
    if (b.dataset.emoji) return addEmoji(b.dataset.emoji);
    if (b.id === 'b-importar2') return $('#arquivo').click();
    if (b.dataset.selecionar) { sel = sel === b.dataset.selecionar ? null : b.dataset.selecionar; return tudo(); }
    if (b.dataset.apagar) return apagarCamada(b.dataset.apagar);
    if (b.dataset.subir || b.dataset.descer) {
      const id = b.dataset.subir || b.dataset.descer, i = P.camadas.findIndex(x => x.id === id), j = i + (b.dataset.subir ? 1 : -1);
      if (j < 0 || j >= P.camadas.length) return; marcar(); [P.camadas[i], P.camadas[j]] = [P.camadas[j], P.camadas[i]]; return tudo();
    }
    if (b.dataset.acao && c) {
      const a = b.dataset.acao; if (a !== 'apagar') marcar();
      if (a === 'espelhar') c.espelho = !c.espelho;
      else if (a === 'par') { const d = novaCamada(Object.assign({}, c, { id: uid(), nome: c.nome.replace(/ \((esq|dir)\.\)$/, '') + ' (par)', x: L - c.x, rot: -c.rot, espelho: !c.espelho })); P.camadas.push(d); sel = d.id; toast('Par criado do outro lado.'); }
      else if (a === 'duplicar') { const d = novaCamada(Object.assign({}, c, { id: uid(), x: c.x + 12, y: c.y + 12 })); P.camadas.push(d); sel = d.id; }
      else if (a === 'atras') c.atras = !c.atras;
      else if (a === 'centro') { c.x = CX; }
      else if (a === 'fundo') c.fundo = !c.fundo;
      else if (a === 'apagar') return apagarCamada(c.id);
      return tudo();
    }
    if (b.id === 'b-usar') return usarNoPerfil(b);
    if (b.id === 'b-publicar') return publicar(b);
    if (b.id === 'b-baixar') return baixar();
  });
  document.querySelectorAll('.abas').forEach(n => n.addEventListener('click', ev => {
    const b = ev.target.closest('[data-aba]'); if (!b) return; aba = b.dataset.aba; renderPainel();
    if (n.classList.contains('cel')) window.scrollTo({ top: 0, behavior: 'smooth' }); // celular: volta para o começo das opções
  }));
  $('#arquivo').addEventListener('change', ev => { const l = [...ev.target.files]; ev.target.value = ''; if (l.length) importar(l); });
  $('#b-importar').onclick = () => $('#arquivo').click();
  $('#b-guia').onclick = () => { guia = !guia; $('#b-guia').style.opacity = guia ? 1 : .55; desenhar(); };
  $('#b-foto').onclick = () => { comFoto = !comFoto; $('#b-foto').style.opacity = comFoto ? 1 : .55; desenhar(); };
  $('#b-desfazer').onclick = () => voltar(hist, refazer);
  $('#b-refazer').onclick = () => voltar(refazer, hist);
  $('#b-nova').onclick = () => { if (!confirm('Começar uma moldura nova? A atual será apagada deste navegador.')) return; marcar(); P = novoProjeto(); sel = null; aba = 'anel'; tudo(); };

  /* ------------------------------ saída ------------------------------ */
  function exportar() {
    cache.clear(); desenharAgora(); desenharAgora(); // duas vezes: alguns navegadores entregavam a imagem do "tirar fundo" atrasada na 1ª
    const g = saida.getContext('2d'), d = g.getImageData(0, 0, L, L).data; let algo = false;
    for (let i = 3; i < d.length; i += 16) if (d[i] > 8) { algo = true; break; }
    if (!algo) throw new Error('A moldura está vazia. Escolha um anel ou ponha um detalhe.');
    let url = saida.toDataURL('image/png');
    for (const q of [.92, .85, .75]) { if (url.length <= MAX_DADOS) break; const w = saida.toDataURL('image/webp', q); if (/^data:image\/webp/.test(w)) url = w; }
    if (url.length > MAX_DADOS) throw new Error('A moldura ficou pesada demais. Tire algum detalhe ou use imagens mais simples.');
    return url;
  }
  // capa do card no Marketplace: a moldura com uma foto de exemplo (nunca a sua foto)
  function capa() {
    const cv = document.createElement('canvas'), T = 220; cv.width = cv.height = T; const g = cv.getContext('2d');
    const q = g.createRadialGradient(T / 2, T / 2, 10, T / 2, T / 2, T * .75); q.addColorStop(0, '#2a1d4d'); q.addColorStop(1, '#0b0b12'); g.fillStyle = q; g.fillRect(0, 0, T, T);
    const s = T / L * .92, o = (T - L * s) / 2; g.save(); g.translate(o, o); g.scale(s, s);
    const f = fotoIm, fi = fotoInfo; fotoIm = null; fotoInfo = { emoji: '🙂' }; desenharFoto(g, CX, CY, R_FOTO); fotoIm = f; fotoInfo = fi;
    g.drawImage(saida, 0, 0); g.restore();
    let u = cv.toDataURL('image/webp', .82); if (!/^data:image\/webp/.test(u) || u.length > 42000) u = cv.toDataURL('image/jpeg', .8);
    return u.length <= 42000 ? u : '';
  }
  function msg(t, tipo) { const m = $('#msg'); if (m) { m.textContent = t; m.className = 'msg ' + (tipo || ''); } else toast(t); }
  function precisaConta() {
    const c = C(); if (!c || !c.servidorLigado()) { msg('O sistema de contas não está ligado nesta página.', 'erro'); return false; }
    if (!c.logado()) { msg('Entre numa conta (grátis) para continuar.', 'erro'); c.abrir('entrar'); return false; }
    return true;
  }
  async function usarNoPerfil(b) {
    if (!precisaConta()) return;
    let url; try { url = exportar(); } catch (e) { return msg(e.message, 'erro'); }
    b.disabled = true; msg('Enviando para o seu perfil…');
    try {
      const u = C().usuario(), atual = await C().api('verPerfil', { id: u.id });
      const p = Object.assign({}, atual.personalizacao, { moldura: 'imagem' });
      const r = await C().api('salvarPerfil', { perfil: p, molduraMidia: url });
      msg(r.molduraPendente && !r.moldura ? 'Salvo! A moldura aparece para os outros quando passar pela verificação automática.' : r.molduraPendente ? 'Salvo! Ela já aparece, e a verificação automática ainda vai conferir.' : 'Pronto! A moldura já está no seu perfil. 🎉', 'ok');
    } catch (e) { msg(e.message, 'erro'); }
    b.disabled = false;
  }
  async function publicar(b) {
    if (!precisaConta()) return;
    const nome = String(P.nome || '').trim(); if (nome.length < 2) { msg('Dê um nome para a moldura (pelo menos 2 letras).', 'erro'); const i = $('#p-nome'); if (i) i.focus(); return; }
    let url; try { url = exportar(); } catch (e) { return msg(e.message, 'erro'); }
    b.disabled = true; msg('Publicando…');
    try {
      const r = await C().api('publicarConteudo', { tipo: 'moldura', id: P.publicadoId || undefined, nome, descricao: P.descricao || '', genero: 'Moldura', capa: capa(), dados: JSON.stringify({ v: 1, tamanho: L, imagem: url }) });
      P.publicadoId = r.conteudo.id; salvarRascunho();
      const mo = r.moderacao || {};
      msg(mo.estado === 'verificando' ? (mo.visivel ? 'Publicada! Já aparece no Marketplace e a verificação automática ainda vai conferir.' : 'Publicada! Ela aparece no Marketplace assim que passar pela verificação automática (costuma levar alguns minutos).') : 'Publicada no Marketplace! Qualquer pessoa pode usar no perfil. 🎉', 'ok');
      b.textContent = '🛒 Atualizar no Marketplace';
    } catch (e) { msg(e.message, 'erro'); }
    b.disabled = false;
  }
  function baixar() {
    let url; try { url = exportar(); } catch (e) { return msg(e.message, 'erro'); }
    const a = document.createElement('a'); a.href = url; a.download = (String(P.nome || 'moldura').replace(/[^\w\- ]+/g, '').trim() || 'moldura') + (url.startsWith('data:image/webp') ? '.webp' : '.png'); a.click();
  }

  let tToast = 0;
  function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('show'); clearTimeout(tToast); tToast = setTimeout(() => el.classList.remove('show'), 3200); }

  // sem fontes carregadas os emojis podem sair vazios no primeiro desenho
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { cache.clear(); desenhar(); });
  addEventListener('arcadia-conta', () => { lerFoto(); desenhar(); });
  // imagens do rascunho
  P.camadas.filter(c => c.tipo === 'img').forEach(c => carregarImagem(c.src).then(im => { prontas.set(c.src, im); cache.clear(); desenhar(); }).catch(() => {}));
  lerFoto(); renderPainel(); desenhar();
  window.StudioMolduras = { projeto: () => P, exportar, abrirAba: a => { aba = a; renderPainel(); } };
})();
