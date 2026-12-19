/* =========================================================================
   LABORATÓRIO DOS ELEMENTOS · melhorias da versão 2
   - Gráficos HD: líquidos com profundidade e superfície, sólidos com relevo,
     gases translúcidos, fundo de bancada e brilho (luz) de fogo, faíscas,
     metal incandescente, corrente e letreiros de gás nobre.
   - Desfazer (até 10 passos) e cenas salvas no aparelho (4 espaços).
   - Descobertas (todas as reações que você já viu, somando todas as partidas),
     títulos de cientista e desafios com dica.
   - Sons mais ricos (estalo do fogo, borbulhar, explosão com ruído).
   - Materiais recentes e painel recolhível (melhor no celular).
   Tudo fica dentro deste módulo; o resto do jogo só chama window.Melhor.
   ========================================================================= */
'use strict';
(function () {
  const PRE = 'lab-elementos:';
  const ler = (k, padrao) => { try { const v = localStorage.getItem(PRE + k); return v === null ? padrao : JSON.parse(v); } catch (e) { return padrao; } };
  const gravar = (k, v) => { try { localStorage.setItem(PRE + k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const q = s => document.querySelector(s);
  const html = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const toque = matchMedia('(pointer: coarse)').matches;
  const mqCel = matchMedia('(max-width: 900px), (orientation: portrait)');
  const celular = () => mqCel.matches;

  /* ================= estado ================= */
  const G = {
    hd: ler('hd', true), somLigado: ler('som', true), esc: 1,
    explosoes: 0, ultExpl: -1e9, flashes: [], colocados: new Set(), usouMicro: false,
    maxT: 25, minT: 25, metalLiq: 0, chamaColorida: false, neon: false, bolhas: 0, fogo: 0,
    tempos: [], avisouLento: false,
    // a cena de boas-vindas reage sozinha: os desafios só contam depois que a pessoa mexe em algo,
    // e as reações que já estavam acontecendo só valem se acontecerem de novo (base = contagem naquela hora)
    jogou: false, base: new Map(), mao: null,
  };

  /* ================= gráficos HD ================= */
  let gCv, gCtx, gImg, g32, sCv, sCtx, sImg, s32, eCv, eCtx, eImg, e32, meio, meioCtx, quarto, quartoCtx, fundoCv, sArr, prof;
  const SEN = new Int8Array(64); for (let k = 0; k < 64; k++) SEN[k] = Math.round(Math.sin(k / 64 * Math.PI * 2) * 7);
  function preparar() {
    const W = L.W, H = L.H;
    if (gCv && gCv.width === W && gCv.height === H) return;
    gCv = document.createElement('canvas'); gCv.width = W; gCv.height = H; gCtx = gCv.getContext('2d'); gImg = gCtx.createImageData(W, H); g32 = new Uint32Array(gImg.data.buffer);
    sCv = document.createElement('canvas'); sCv.width = W; sCv.height = H; sCtx = sCv.getContext('2d'); sImg = sCtx.createImageData(W, H); s32 = new Uint32Array(sImg.data.buffer);
    eCv = document.createElement('canvas'); eCv.width = W; eCv.height = H; eCtx = eCv.getContext('2d'); eImg = eCtx.createImageData(W, H); e32 = new Uint32Array(eImg.data.buffer);
    meio = document.createElement('canvas'); meio.width = Math.max(1, W >> 1); meio.height = Math.max(1, H >> 1); meioCtx = meio.getContext('2d');
    quarto = document.createElement('canvas'); quarto.width = Math.max(1, W >> 2); quarto.height = Math.max(1, H >> 2); quartoCtx = quarto.getContext('2d');
    sArr = new Uint8Array(W * H); prof = new Uint8Array(W * H);
    fundoCv = null;
  }
  // fundo da bancada: degradê escuro, azulejos discretos e vinheta
  function fundo(cw, ch) {
    if (fundoCv && fundoCv.width === cw && fundoCv.height === ch) return fundoCv;
    fundoCv = document.createElement('canvas'); fundoCv.width = cw; fundoCv.height = ch;
    const c = fundoCv.getContext('2d');
    const gr = c.createLinearGradient(0, 0, 0, ch); gr.addColorStop(0, '#0e1524'); gr.addColorStop(0.7, '#0b111c'); gr.addColorStop(1, '#080c14');
    c.fillStyle = gr; c.fillRect(0, 0, cw, ch);
    const passo = Math.max(16, Math.round(G.esc * 12));
    c.strokeStyle = 'rgba(148,180,220,0.045)'; c.lineWidth = 1;
    for (let x = 0.5; x < cw; x += passo) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, ch); c.stroke(); }
    for (let y = ch - 0.5; y > 0; y -= passo) { c.beginPath(); c.moveTo(0, y); c.lineTo(cw, y); c.stroke(); }
    const v = c.createRadialGradient(cw / 2, ch * 0.45, Math.min(cw, ch) * 0.2, cw / 2, ch * 0.5, Math.max(cw, ch) * 0.75);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.45)');
    c.fillStyle = v; c.fillRect(0, 0, cw, ch);
    return fundoCv;
  }
  const cl = v => v < 0 ? 0 : v > 255 ? 255 : v | 0;
  const px = (r, g, b, a) => ((a & 255) << 24) | (cl(b) << 16) | (cl(g) << 8) | cl(r);
  function corpoNegroHD(t) { return corpoNegro(t); }

  // monta a imagem da grade (com transparência) e a imagem de brilho
  function gradeHD() {
    preparar();
    const W = L.W, H = L.H, N = L.N, tick = L.tick;
    // 1ª passada: estado de cada célula e profundidade dos líquidos
    for (let i = 0; i < N; i++) {
      const m = mt[i];
      if (m === 0 || m === FOGO || m === FUMACA || m === FAISCA) { sArr[i] = 9; prof[i] = 0; continue; }
      const s = (bfl[i] & 1) ? 7 : estadoDe(MATS[m], T[i]);
      sArr[i] = s;
      prof[i] = s === 1 ? (i >= W && sArr[i - W] === 1 ? Math.min(255, prof[i - W] + 1) : 1) : (s === 7 && i >= W ? prof[i - W] : 0);
    }
    let emissores = 0;
    const piscar = (tick >> 2) & 1;
    for (let i = 0; i < N; i++) {
      const m = mt[i], t = T[i];
      let cor = 0, luz = 0xff000000, suave = 0;
      if (m === 0) {
        if (carga[i] === 2) { cor = px(170, 170, 255, 230); luz = px(120, 120, 255, 255); emissores++; }
        else if (t > 80) { const k = Math.min(1, (t - 80) / 900); suave = px(255, 120, 40, k * 80); if (t > 300) { luz = px(90 * k, 30 * k, 0, 255); emissores++; } }
      } else if (m === FOGO) {
        const c = coresFogo[aux[i]] || [255, 140, 30], k = Math.min(1, vida[i] / 25) * (0.75 + rnd() * 0.25);
        suave = px(c[0], c[1], c[2], 110 + 145 * k); luz = px(c[0] * k, c[1] * k, c[2] * k, 255); emissores++;
      } else if (m === FAISCA) {
        const k = Math.min(1, vida[i] / 14), f = 0.85 + rnd() * 0.15;
        cor = px(255 * f, (150 + 105 * k) * f, (40 + 190 * k * k) * f, 255); luz = px(255, 190, 90, 255); emissores++;
      } else if (m === FUMACA) {
        const k = Math.min(0.7, vida[i] / 120); suave = px(96, 96, 104, k * 230);
      } else {
        const M = MATS[m], s = sArr[i], c = M.rgb[s === 7 ? 1 : s] || M.rgb[0], v = (varc[i] - 128) / 14;
        let r = c[0] + v, g = c[1] + v, b = c[2] + v, a = 255;
        const x = i % W;
        if (s === 7) { // bolha dentro do líquido
          const k = 0.35 + 0.45 * Math.min(1, gv[i]), L2 = corLiquidoEmVolta(i);
          r = L2[0] + (235 - L2[0]) * k; g = L2[1] + (242 - L2[1]) * k; b = L2[2] + (255 - L2[2]) * k;
        } else if (s === 2) { // gás: nuvem translúcida (camada suave)
          a = (varc[i] & 3) === 0 ? 175 : 125;
          if (carga[i] && M.descarga) { const d = hexRgb(M.descarga); r = d[0]; g = d[1]; b = d[2]; a = 255; luz = px(d[0], d[1], d[2], 255); emissores++; }
          if (t > 500) { const k = Math.min(0.9, (t - 500) / 1300), c2 = corpoNegroHD(t); r += (c2[0] - r) * k * 0.5; g += (c2[1] - g) * k * 0.5; b += (c2[2] - b) * k * 0.5; }
          g32[i] = 0; s32[i] = px(r, g, b, a); e32[i] = luz; continue;
        } else if (s === 1) { // líquido: fundo mais escuro, superfície clara e um brilho que passeia
          const p = prof[i], cima = i >= W ? sArr[i - W] : 9;
          const esc = Math.min(0.42, (p - 1) * 0.012);
          r *= 1 - esc; g *= 1 - esc; b *= 1 - esc * 0.6;
          if (cima !== 1 && cima !== 7) { r += (255 - r) * 0.38; g += (255 - g) * 0.38; b += (255 - b) * 0.38; }
          else if (p > 2) { const o = SEN[(x * 3 + (i / W | 0) * 2 + (tick >> 1)) & 63] * 0.6; r += o; g += o; b += o; }
          if (gv[i] > 0.01) { const k = Math.min(0.75, gv[i] * 1.2) * (0.8 + (varc[i] & 7) / 30); r += (240 - r) * k; g += (238 - g) * k; b += (230 - b) * k; }
          a = 242;
        } else { // sólido: relevo pela vizinhança
          const po = flg[i] & PO;
          const cima = i >= W ? i - W : -1, baixo = i + W < N ? i + W : -1;
          const dif = j => j < 0 || sArr[j] !== 0 || mt[j] !== m;
          if (M.vidro) { a = 150; r += 25; g += 35; b += 45; if (dif(cima) || x === 0 || dif(i - 1)) { r += 40; g += 40; b += 40; a = 210; } }
          else if (po) { const o = (varc[i] & 1) ? -14 : 6; r += o; g += o; b += o; if (dif(cima)) { r += 14; g += 14; b += 14; } }
          else {
            if (dif(cima)) { r += 26; g += 26; b += 26; } else if (dif(baixo)) { r -= 24; g -= 24; b -= 24; }
            if (x > 0 && dif(i - 1)) { r += 9; g += 9; b += 9; } else if (x < W - 1 && dif(i + 1)) { r -= 10; g -= 10; b -= 10; }
          }
        }
        if (t > 500 && s < 2) { const k = Math.min(0.9, (t - 500) / 1300), c2 = corpoNegroHD(t); r += (c2[0] - r) * k; g += (c2[1] - g) * k; b += (c2[2] - b) * k; luz = px(c2[0] * k * 0.5, c2[1] * k * 0.42, c2[2] * k * 0.3, 255); emissores++; }
        if (t < -60 && s < 2) { r += (190 - r) * 0.18; g += (225 - g) * 0.18; b += (255 - b) * 0.18; }
        if (carga[i] >= 3 && s < 2) { r += (255 - r) * 0.55; g += (250 - g) * 0.55; b += (170 - b) * 0.4 * piscar; luz = px(160, 150, 60, 255); emissores++; }
        if (M.radio >= 3) { if ((varc[i] + tick * 7) % 97 === 0) { r = 120; g = 255; b = 140; } luz = px(10, 40 + 10 * piscar, 14, 255); emissores++; }
        cor = px(r, g, b, a);
      }
      g32[i] = cor; s32[i] = suave; e32[i] = luz;
    }
    gCtx.putImageData(gImg, 0, 0); sCtx.putImageData(sImg, 0, 0);
    if (emissores) { eCtx.putImageData(eImg, 0, 0); }
    return emissores;
  }

  function desenhar(ctx) {
    const cw = ctx.canvas.width, ch = ctx.canvas.height;
    const t0 = performance.now();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (!G.hd) {
      ctx.clearRect(0, 0, cw, ch);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(desenharGrade(ctx), 0, 0, cw, ch);
    } else {
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      ctx.drawImage(fundo(cw, ch), 0, 0);
      const emissores = gradeHD();
      ctx.imageSmoothingEnabled = true; ctx.drawImage(sCv, 0, 0, cw, ch); // gás, fumaça e fogo: macios
      ctx.imageSmoothingEnabled = false; ctx.drawImage(gCv, 0, 0, cw, ch);
      if (emissores) {
        meioCtx.imageSmoothingEnabled = true; meioCtx.clearRect(0, 0, meio.width, meio.height); meioCtx.drawImage(eCv, 0, 0, meio.width, meio.height);
        quartoCtx.imageSmoothingEnabled = true; quartoCtx.clearRect(0, 0, quarto.width, quarto.height); quartoCtx.drawImage(meio, 0, 0, quarto.width, quarto.height);
        ctx.globalCompositeOperation = 'lighter'; ctx.imageSmoothingEnabled = true;
        ctx.globalAlpha = 0.85; ctx.drawImage(quarto, 0, 0, cw, ch);
        ctx.globalAlpha = 0.45; ctx.drawImage(meio, 0, 0, cw, ch);
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      }
    }
    // clarões das explosões
    const agora = performance.now();
    G.flashes = G.flashes.filter(f => agora - f.t < 600);
    for (const f of G.flashes) {
      const k = (agora - f.t) / 600, x = (f.x + 0.5) * G.esc, y = (f.y + 0.5) * G.esc, r = (3 + k * 16) * G.esc;
      ctx.globalCompositeOperation = 'lighter';
      const gr = ctx.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(255,240,200,${0.8 * (1 - k)})`); gr.addColorStop(0.5, `rgba(255,150,60,${0.4 * (1 - k)})`); gr.addColorStop(1, 'rgba(255,80,0,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = `rgba(255,255,255,${0.25 * (1 - k)})`; ctx.lineWidth = Math.max(1, G.esc * 0.6); ctx.beginPath(); ctx.arc(x, y, r * 1.15, 0, Math.PI * 2); ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.setTransform(G.esc, 0, 0, G.esc, 0, 0);
    // se o celular não der conta, desliga o HD sozinho (uma vez)
    if (G.hd && !G.avisouLento) {
      G.tempos.push(performance.now() - t0);
      if (G.tempos.length >= 90) {
        const med = G.tempos.reduce((a, b) => a + b, 0) / G.tempos.length; G.tempos = [];
        if (med > 22) { G.avisouLento = true; alternarHD(false); toast('✨ Gráficos simples', 'Seu aparelho estava lento com os gráficos HD. Dá para religar no menu.', 6000); }
      }
    }
  }
  // escala do canvas: no HD desenha em resolução maior que a grade
  function escala(pxCss) {
    if (!G.hd) return 1;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let e = Math.max(1, Math.min(5, Math.round(pxCss * dpr)));
    while (e > 1 && L.W * e * L.H * e > 2400000) e--;
    return e;
  }
  function alternarHD(v) {
    G.hd = v === undefined ? !G.hd : v; gravar('hd', G.hd); fundoCv = null;
    const b = q('#b-hd'); if (b) b.classList.toggle('on', G.hd);
    ajustarCanvas();
  }

  /* ================= desfazer ================= */
  const pilha = []; let ultFoto = 0;
  const arrays = () => [mt, T, flg, vida, carga, aux, dis, disG, gv, bfl, corpo, lat, matPrev, estPrev];
  function foto() { return { W: L.W, H: L.H, a: arrays().map(a => a.slice()), corpos: [...CORPOS].map(([k, b]) => [k, Object.assign({}, b)]), expl: G.explosoes }; }
  function guardar(forcar) {
    const agora = performance.now(); if (!forcar && agora - ultFoto < 350) return; ultFoto = agora;
    pilha.push(foto()); if (pilha.length > 10) pilha.shift(); atualizarDesfazer();
  }
  function restaurar(f) {
    if (f.W !== L.W || f.H !== L.H) return false;
    arrays().forEach((a, k) => a.set(f.a[k]));
    CORPOS.clear(); for (const [k, b] of f.corpos) CORPOS.set(k, Object.assign({}, b));
    G.explosoes = f.expl || 0; return true;
  }
  function desfazer() {
    const f = pilha.pop(); atualizarDesfazer();
    if (!f) { toast('Nada para desfazer', ''); return; }
    if (restaurar(f)) { som('clique'); toast('↶ Desfeito', pilha.length ? `Dá para voltar mais ${pilha.length} vez${pilha.length > 1 ? 'es' : ''}.` : '', 1800); }
  }
  function atualizarDesfazer() { const b = q('#r-desf'); if (b) { b.disabled = !pilha.length; b.title = `Desfazer (Ctrl+Z) · ${pilha.length} passo${pilha.length === 1 ? '' : 's'}`; } }

  /* ================= cenas salvas ================= */
  const VAGAS = 4;
  const b64 = buf => { let s = ''; const u = new Uint8Array(buf); for (let k = 0; k < u.length; k += 0x8000) s += String.fromCharCode.apply(null, u.subarray(k, k + 0x8000)); return btoa(s); };
  const deB64 = s => { const b = atob(s), u = new Uint8Array(b.length); for (let k = 0; k < b.length; k++) u[k] = b.charCodeAt(k); return u; };
  // sem CompressionStream (navegador antigo): repetição simples, byte e quantidade (a caixa tem muito ar)
  function rle(u8) { const o = []; for (let k = 0; k < u8.length;) { const v = u8[k]; let n = 1; while (n < 255 && u8[k + n] === v) n++; o.push(v, n); k += n; } return new Uint8Array(o); }
  function desRle(u8) { let t = 0; for (let k = 1; k < u8.length; k += 2) t += u8[k]; const o = new Uint8Array(t); let p = 0; for (let k = 0; k < u8.length; k += 2) { o.fill(u8[k], p, p + u8[k + 1]); p += u8[k + 1]; } return o; }
  async function comprimir(u8) {
    if (typeof CompressionStream === 'undefined') return { z: 'rle', d: b64(rle(u8)) };
    const s = new Blob([u8]).stream().pipeThrough(new CompressionStream('gzip'));
    return { z: true, d: b64(await new Response(s).arrayBuffer()) };
  }
  async function descomprimir(o) {
    const u = deB64(o.d); if (!o.z) return u; if (o.z === 'rle') return desRle(u);
    const s = new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Uint8Array(await new Response(s).arrayBuffer());
  }
  // recria materiais que nascem durante o jogo (soluções e alimentos) a partir da chave
  function idDaChave(k) {
    if (POR_CHAVE.has(k)) return POR_CHAVE.get(k);
    try {
      if (k === 'aq:Sacarose') return solucaoAcucar();
      let p = k.split(':');
      if (p[0] === 'aq' && p.length === 3) return solucao(p[1], p[2]);
      if (p[0] === 'alim' && p.length === 3 && typeof alimento === 'function') { const v = p[1].split('.').map(Number), c = {}; CK.forEach((n, j) => { c[n] = (v[j] || 0) / 100; }); return alimento(c, +p[2]); }
    } catch (e) {}
    return 0;
  }
  function miniatura() {
    const c = document.createElement('canvas'), w = 120, h = Math.max(40, Math.round(120 * L.H / L.W)); c.width = w; c.height = h;
    const x = c.getContext('2d'); x.fillStyle = '#0b111c'; x.fillRect(0, 0, w, h); x.imageSmoothingEnabled = false;
    try { x.drawImage(desenharGrade(x), 0, 0, w, h); return c.toDataURL('image/jpeg', 0.7); } catch (e) { return ''; }
  }
  async function salvarCena(vaga, nome) {
    const N = L.N, usados = new Map(), chaves = [];
    const idx = new Uint16Array(N);
    for (let i = 0; i < N; i++) { const m = mt[i]; if (!m) continue; let k = usados.get(m); if (k === undefined) { k = chaves.length + 1; usados.set(m, k); chaves.push(MATS[m].chave); } idx[i] = k; }
    const t16 = new Int16Array(N); for (let i = 0; i < N; i++) t16[i] = Math.max(-32000, Math.min(32000, Math.round(T[i] * 4)));
    const f8 = new Uint8Array(N); for (let i = 0; i < N; i++) f8[i] = flg[i] & PO;
    const partes = [idx, t16, f8, new Uint16Array(corpo), new Uint8Array(vida), new Uint16Array(aux)];
    const tam = partes.reduce((s, p) => s + p.byteLength, 0), u8 = new Uint8Array(tam); let o = 0;
    for (const p of partes) { u8.set(new Uint8Array(p.buffer, p.byteOffset, p.byteLength), o); o += p.byteLength; }
    const z = await comprimir(u8);
    const cena = { v: 1, nome: nome || 'Cena ' + (vaga + 1), quando: Date.now(), W: L.W, H: L.H, chaves, amb: L.AMB, atm: ATMOSFERA, z: z.z, d: z.d, mini: miniatura() };
    if (!gravar('cena' + vaga, cena)) { toast('Não deu para salvar', 'O espaço do navegador está cheio. Apague uma cena antiga e tente de novo.', 6000); return false; }
    toast('💾 Cena salva', html(cena.nome)); som('nova'); return true;
  }
  async function abrirCena(vaga) {
    const c = ler('cena' + vaga, null); if (!c) return;
    let u8; try { u8 = await descomprimir(c); } catch (e) { toast('Cena estragada', 'Não deu para ler esta cena.'); return; }
    const Ns = c.W * c.H, buf = u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength);
    let o = 0; const pega = (Tipo, n) => { const a = new Tipo(buf, o, n); o += n * Tipo.BYTES_PER_ELEMENT; return a; };
    const idx = pega(Uint16Array, Ns), t16 = pega(Int16Array, Ns), f8 = pega(Uint8Array, Ns);
    // Uint16 depois de um bloco de bytes ímpar precisa de cópia alinhada
    const pegaCopia = (Tipo, n) => { const b = buf.slice(o, o + n * Tipo.BYTES_PER_ELEMENT); o += n * Tipo.BYTES_PER_ELEMENT; return new Tipo(b); };
    const cp = pegaCopia(Uint16Array, Ns), vd = pegaCopia(Uint8Array, Ns), ax = pegaCopia(Uint16Array, Ns);
    const mapa = c.chaves.map(idDaChave);
    limparTudo(); L.contagem.clear();
    if (c.amb !== undefined) { L.AMB = c.amb; }
    if (c.atm) { ATMOSFERA = c.atm; const s = q('#atm'); if (s) s.value = c.atm; limparCacheRegras(); }
    const dx = (L.W - c.W) >> 1, dy = L.H - c.H; let cortou = false;
    for (let y = 0; y < c.H; y++) for (let x = 0; x < c.W; x++) {
      const s = y * c.W + x; if (!idx[s]) continue;
      const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= L.W || ny >= L.H) { cortou = true; continue; }
      const m = mapa[idx[s] - 1]; if (!m) continue;
      const i = ny * L.W + nx; mt[i] = m; T[i] = t16[s] / 4; flg[i] = (flg[i] & TK) | f8[s]; corpo[i] = cp[s]; vida[i] = vd[s]; aux[i] = ax[s];
      if (cp[s] && !CORPOS.has(cp[s])) novoCorpo(cp[s]);
    }
    for (let i = 0; i < L.N; i++) if (!mt[i]) T[i] = L.AMB;
    G.colocados = new Set(mapa.filter(Boolean));
    toast('📂 ' + html(c.nome), cortou ? 'Sua tela é menor que a da cena: as bordas ficaram de fora.' : 'Cena aberta. ↶ Desfazer volta para o que tinha antes.', 5000);
  }
  function janelaCenas() {
    const vagas = [...Array(VAGAS)].map((_, k) => ler('cena' + k, null));
    abrir(`<h2 class="titulo">💾 Cenas salvas</h2><p class="muted">Guarde o que está na caixa para continuar depois. Fica salvo neste aparelho.</p>
      <div class="cenas">${vagas.map((c, k) => `<div class="cena">${c && c.mini ? `<img src="${c.mini}" alt="">` : `<div class="vazia">${c ? '🧪' : 'Vazio'}</div>`}
        <b>${c ? html(c.nome) : 'Espaço ' + (k + 1)}</b><small class="muted">${c ? new Date(c.quando).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '—'}</small>
        <div class="cena-b"><button class="b pri" data-salvar="${k}">💾 Salvar aqui</button>${c ? `<button class="b" data-abrir="${k}">📂 Abrir</button><button class="b perigo" data-apagar="${k}" title="Apagar">🗑️</button>` : ''}</div></div>`).join('')}</div>`);
    document.querySelectorAll('[data-salvar]').forEach(b => b.onclick = async () => {
      const k = +b.dataset.salvar, velho = vagas[k];
      const nome = prompt('Nome da cena:', velho ? velho.nome : 'Minha cena ' + (k + 1)); if (nome === null) return;
      if (await salvarCena(k, nome.trim().slice(0, 40))) janelaCenas();
    });
    document.querySelectorAll('[data-abrir]').forEach(b => b.onclick = () => { fechar(); abrirCena(+b.dataset.abrir); });
    document.querySelectorAll('[data-apagar]').forEach(b => b.onclick = () => { if (!confirm('Apagar esta cena?')) return; try { localStorage.removeItem(PRE + 'cena' + b.dataset.apagar); } catch (e) {} janelaCenas(); });
  }

  /* ================= descobertas, títulos e desafios ================= */
  const TOTAL_REACOES = 1445; // pares do simulador com ar (contado pelo próprio motor de regras)
  let desc = ler('descobertas', {});
  let feitos = ler('desafios', {});
  const nDesc = () => Object.keys(desc).length;
  const TITULOS = [[0, '🧑‍🎓 Estagiário'], [5, '🥼 Aprendiz de laboratório'], [15, '🧪 Técnico de laboratório'], [35, '⚗️ Químico'], [70, '🔬 Pesquisador'], [130, '🧠 Cientista-chefe'], [220, '🏅 Professor doutor'], [400, '🏆 Prêmio Nobel']];
  const titulo = n => { let t = TITULOS[0]; for (const x of TITULOS) if (n >= x[0]) t = x; return t; };
  const proxTitulo = n => TITULOS.find(x => x[0] > n);
  // devolve true quando a reação nunca tinha sido vista neste aparelho
  function registrarDescoberta(r) {
    if (!r || !r.nome) return false;
    // a mesma reação com corante não conta como descoberta nova
    const semCor = t => String(t || '').replace(/ \+ corante( \w+)?/g, '');
    const k = semCor(r.nome) + (r.eq ? ' | ' + semCor(r.eq) : '');
    if (desc[k]) return false;
    const antes = titulo(nDesc());
    desc[k] = { n: r.nome, eq: r.eq || '', q: Date.now() }; gravar('descobertas', desc);
    const n = nDesc(), depois = titulo(n);
    atualizarSelo();
    if (depois !== antes) setTimeout(() => { toast('🎖️ Novo título: ' + depois[1], `Você já descobriu ${n} reações.`, 7000); som('conquista'); }, 900);
    return true;
  }
  const S2 = {
    // reações que aconteceram depois que a pessoa começou a jogar
    // (uma reação que já vinha da cena inicial só vale de novo depois que a pessoa colocar algo com a mão)
    novas: function* () { for (const [r, n] of L.contagem) { const b = G.base.get(r); if (b === undefined ? n > 0 : (G.mao && n > (G.mao.get(r) || 0))) yield r; } },
    alguma: () => { for (const r of S2.novas()) return true; return false; },
    r: sub => { for (const r of S2.novas()) if (r.nome.includes(sub)) return true; return false; },
    produziu: chave => { const m = id(chave); if (m < 0) return false; for (const r of S2.novas()) if (r.pa === m || r.pb === m || r.extra === m) return true; return false; },
    fez: (chave, n = 3) => { const m = id(chave); return m >= 0 && !G.colocados.has(m) && (STATS.cnt.get(m) || 0) >= n; },
  };
  const CAT = ['Primeiros passos', 'Fogo e explosões', 'Metais e água', 'Ácidos, bases e sais', 'Gases e eletricidade', 'Extremos', 'Cozinha', 'Colecionador'];
  const DESAFIOS = [
    { id: 'reacao1', c: 0, ic: '🧪', n: 'Primeira reação', m: 'Faça qualquer reação acontecer na caixa.', dica: 'Escolha sódio (Na) na tabela e arraste em cima da água.', ok: () => S2.alguma() },
    { id: 'ferver', c: 0, ic: '♨️', n: 'Água fervendo', m: 'Transforme água em vapor.', dica: 'Segure ♨️ Aquecer em cima da água. Ou ponha uma placa aquecedora (aba Laboratório) embaixo do béquer.', ok: () => S.estado('H2O', 2) >= 40 },
    { id: 'gelo', c: 0, ic: '🧊', n: 'Cubo de gelo', m: 'Congele um pouco de água.', dica: 'Use ❄️ Resfriar em cima da água, ou baixe a temperatura do ambiente para menos de 0 °C.', ok: () => S.estado('H2O', 0) >= 40 },
    { id: 'derreter', c: 0, ic: '🫠', n: 'Metal derretido', m: 'Derreta um metal que é sólido na temperatura ambiente.', dica: 'Estanho (Sn) derrete a 232 °C e chumbo (Pb) a 327 °C. Coloque um bloco e segure ♨️ Aquecer.', ok: () => G.metalLiq >= 25 },
    { id: 'micro', c: 0, ic: '🔬', n: 'Olhar de perto', m: 'Use o 🔬 Microscópio em alguma coisa na caixa.', dica: 'Escolha 🔬 Microscópio nas ferramentas e passe o dedo (ou o mouse) na água.', ok: () => G.usouMicro },
    { id: 'fogueira', c: 1, ic: '🔥', n: 'Fogueira', m: 'Faça um fogo grande, com muitas chamas ao mesmo tempo.', dica: 'Coloque madeira ou papel (aba Casa) e encoste a 🔥 Chama.', ok: () => S.conta('FOGO') >= 70 },
    { id: 'boom', c: 1, ic: '💥', n: 'Primeiro estrondo', m: 'Cause uma explosão.', dica: 'Encha um frasco com hidrogênio e oxigênio e solte uma ⚡ faísca. Ou jogue potássio na água.', ok: () => G.explosoes >= 1, cena: '💥 Hidrogênio + oxigênio' },
    { id: 'cadeia', c: 1, ic: '🎆', n: 'Show de estrondos', m: 'Cause 5 explosões separadas na mesma cena.', dica: 'Faça vários bolsões de hidrogênio com oxigênio e acenda um de cada vez. Ou jogue potássio na água várias vezes.', ok: () => G.explosoes >= 5 },
    { id: 'termite', c: 1, ic: '✨', n: 'Termite', m: 'Acenda uma termite (alumínio com ferrugem).', dica: 'Pó de alumínio misturado com óxido de ferro(III). Acenda com ⚡ faísca.', ok: () => S2.r('Termite'), cena: '✨ Termite' },
    { id: 'corchama', c: 1, ic: '🌈', n: 'Fogos de artifício', m: 'Faça uma chama verde, vermelha, roxa ou azul.', dica: 'Aqueça cloreto de cobre, de lítio ou de bário acima de 650 °C.', ok: () => G.chamaColorida, cena: '🌈 Teste de chama' },
    { id: 't3000', c: 1, ic: '🌋', n: 'Mais quente que lava', m: 'Chegue a 3.000 °C em algum ponto da caixa.', dica: 'A termite passa de 2.500 °C. Ou segure ♨️ Aquecer em cima de um metal por um bom tempo.', ok: () => G.maxT >= 3000 },
    { id: 'sodio', c: 2, ic: '💧', n: 'Sódio na água', m: 'Jogue sódio na água.', dica: 'Na está na primeira coluna da tabela.', ok: () => S2.r('Sódio + água') },
    { id: 'potassio', c: 2, ic: '💜', n: 'Potássio em chamas', m: 'Jogue potássio na água.', dica: 'K fica logo abaixo do sódio. Ele é ainda mais reativo.', ok: () => S2.r('Potássio + água') },
    { id: 'ferrugem', c: 2, ic: '🟤', n: 'Ferrugem', m: 'Faça ferro enferrujar.', dica: 'Ferro (Fe) encostado em água, com ar por perto.', ok: () => S2.r('enferrujando') },
    { id: 'prata', c: 2, ic: '🌳', n: 'Árvore de prata', m: 'Faça o cobre tirar a prata de uma solução.', dica: 'Cobre (Cu) dentro de nitrato de prata (aba Soluções).', ok: () => S2.r('deslocando prata') },
    { id: 'altoforno', c: 2, ic: '🏭', n: 'Alto-forno', m: 'Tire ferro do minério usando carvão.', dica: 'Óxido de ferro(III) com carbono (C), bem quente.', ok: () => S2.r('reduzindo óxido de ferro') },
    { id: 'liga', c: 2, ic: '⚒️', n: 'Ferreiro', m: 'Faça uma liga metálica: bronze, latão, aço ou solda.', dica: 'Derreta cobre (Cu) e estanho (Sn) encostados: vira bronze.', ok: () => ['Bronze', 'Latao', 'Aco', 'Solda', 'Inox'].some(k => S2.produziu(k) || S2.fez(k)) },
    { id: 'amalgama', c: 2, ic: '🥇', n: 'Amálgama', m: 'Dissolva ouro no mercúrio.', dica: 'Mercúrio (Hg) encostado em ouro (Au).', ok: () => S2.r('Amálgama'), cena: '🥇 Ouro e mercúrio' },
    { id: 'aguaregia', c: 2, ic: '👑', n: 'Água régia', m: 'Dissolva ouro ou platina.', dica: 'Água régia está na aba Laboratório. Só ela dissolve o ouro.', ok: () => S2.r('Água régia') },
    { id: 'neutro', c: 3, ic: '⚖️', n: 'Neutralização', m: 'Misture um ácido com uma base.', dica: 'Ácido clorídrico com soda cáustica (aba Soluções).', ok: () => S2.r('Neutraliza') || [...L.contagem.keys()].some(r => /^Hidróxido .* \+ ácido$/.test(r.nome)) },
    { id: 'precip', c: 3, ic: '🌟', n: 'Chuva colorida', m: 'Forme um precipitado (um sólido que nasce no meio do líquido).', dica: 'Nitrato de chumbo com iodeto de potássio. Ou soda cáustica em sulfato de cobre.', ok: () => S2.r('Precipitação') },
    { id: 'efervesc', c: 3, ic: '🌋', n: 'Vulcão', m: 'Faça uma efervescência de ácido com carbonato.', dica: 'Vinagre em cima de bicarbonato de sódio.', ok: () => S2.r('efervescência'), cena: '🌋 Vulcão de bicarbonato' },
    { id: 'indicador', c: 3, ic: '🌈', n: 'Arco-íris do pH', m: 'Faça um indicador mudar de cor.', dica: 'Extrato de repolho roxo pingado em vinagre ou em soda cáustica.', ok: () => S2.r('Indicador:') },
    { id: 'sal', c: 3, ic: '🧂', n: 'Sal do zero', m: 'Produza cloreto de sódio numa reação, sem colocar sal.', dica: 'Ácido clorídrico com soda cáustica forma sal e água.', ok: () => S2.produziu('NaCl') || S2.produziu('aq:Na:Cl') },
    { id: 'eletrolise', c: 4, ic: '⚡', n: 'Eletrólise', m: 'Quebre a água com corrente elétrica.', dica: 'Água com um pouco de sal e ⚡ faísca segurada em cima.', ok: () => S2.r('Eletrólise'), cena: '⚡ Eletrólise da água' },
    { id: 'aguaHO', c: 4, ic: '💦', n: 'Água de gases', m: 'Faça água juntando hidrogênio e oxigênio.', dica: 'Gás hidrogênio com oxigênio e uma faísca. Cuidado: estoura!', ok: () => S2.r('hidrogênio e oxigênio') },
    { id: 'haber', c: 4, ic: '🌾', n: 'Haber-Bosch', m: 'Faça amônia com nitrogênio e hidrogênio.', dica: 'N₂ com H₂ bem quentes, perto de ferro, que serve de catalisador.', ok: () => S2.r('Haber') },
    { id: 'neon', c: 4, ic: '🔆', n: 'Letreiro de neon', m: 'Faça um gás nobre brilhar com corrente.', dica: 'Neônio (Ne) entre duas fontes de energia (aba Laboratório) e ⚡ faísca nelas.', ok: () => G.neon },
    { id: 'frio', c: 5, ic: '🥶', n: 'Quase zero absoluto', m: 'Chegue a −250 °C em algum ponto.', dica: 'Segure ❄️ Resfriar por bastante tempo.', ok: () => G.minT <= -250 },
    { id: 'n2liq', c: 5, ic: '🧊', n: 'Nitrogênio líquido', m: 'Tenha nitrogênio líquido na caixa.', dica: 'Nitrogênio (N) abaixo de −196 °C. A aba Líquidos muda com a temperatura do ambiente.', ok: () => S.estado('N', 1) >= 30 },
    { id: 'gelo-seco', c: 5, ic: '🌫️', n: 'Gelo seco', m: 'Tenha gás carbônico sólido.', dica: 'CO₂ abaixo de −78 °C vira gelo seco.', ok: () => S.estado('CO2', 0) >= 20 },
    { id: 't5000', c: 5, ic: '☀️', n: 'Superfície do Sol', m: 'Chegue a 5.000 °C.', dica: 'Segure ♨️ Aquecer em cima de tungstênio (W), que só derrete a 3.422 °C.', ok: () => G.maxT >= 5000 },
    { id: 'pipoca', c: 6, ic: '🍿', n: 'Pipoqueiro', m: 'Estoure pipoca.', dica: 'Milho de pipoca (aba Alimentos) numa chapa quente.', ok: () => S2.fez('Pipoca', 2), cena: '🍿 Pipoca na panela' },
    { id: 'coalhada', c: 6, ic: '🧀', n: 'Coalhada', m: 'Faça o leite coalhar.', dica: 'Leite com vinagre ou limão.', ok: () => S2.r('coalhou') },
    { id: 'caramelo', c: 6, ic: '🍬', n: 'Açúcar queimado', m: 'Transforme açúcar em carvão.', dica: 'Aqueça muito o açúcar, ou jogue ácido sulfúrico concentrado nele.', ok: () => S2.fez('Caramelo', 5) || S2.r('desidratando o açúcar') },
    { id: 'espumacor', c: 6, ic: '🎨', n: 'Espuma colorida', m: 'Faça espuma colorida com corante.', dica: 'Pingue corante (aba Casa) no peróxido 30% com detergente e jogue iodeto de potássio.', ok: () => { for (const [m, n] of STATS.cnt) { const M = MATS[m]; if (M && M.espuma && M.tinta && n >= 25) return true; } return false; }, cena: '🎨 Pasta de elefante colorida' },
    { id: 'elefante', c: 6, ic: '🐘', n: 'Pasta de dente de elefante', m: 'Quebre peróxido 30% com iodeto e faça muita espuma.', dica: 'Peróxido 30% com detergente; iodeto de potássio caindo por cima.', ok: () => S2.r('iodeto (I⁻)'), cena: '🐘 Pasta de dente de elefante' },
    { id: 'd10', c: 7, ic: '📗', n: 'Curioso', m: 'Descubra 10 reações diferentes (vale tudo que você já viu, em qualquer partida).', ok: () => nDesc() >= 10 },
    { id: 'd50', c: 7, ic: '📘', n: 'Estudioso', m: 'Descubra 50 reações diferentes.', ok: () => nDesc() >= 50 },
    { id: 'd150', c: 7, ic: '📙', n: 'Enciclopédia', m: 'Descubra 150 reações diferentes.', ok: () => nDesc() >= 150 },
    { id: 'd400', c: 7, ic: '🏆', n: 'Prêmio Nobel', m: 'Descubra 400 reações diferentes.', ok: () => nDesc() >= 400 },
  ];
  const nFeitos = () => DESAFIOS.filter(d => feitos[d.id]).length;
  let avisouConcluido = ler('concluido', false);
  function comecou() { if (G.jogou) return; G.jogou = true; G.base = new Map(L.contagem); }
  function checarDesafios() {
    if (!G.jogou) return;
    for (const d of DESAFIOS) {
      if (feitos[d.id]) continue;
      let ok = false; try { ok = d.ok(); } catch (e) {}
      if (!ok) continue;
      feitos[d.id] = Date.now(); gravar('desafios', feitos);
      toast(`🏆 Desafio: ${d.n}`, `${html(d.m)} <b style="color:#fde68a">(${nFeitos()}/${DESAFIOS.length})</b>`, 6500); som('conquista');
      anotar(`🏆 Desafio concluído: ${d.n}`); confete();
      atualizarSelo();
      if (!avisouConcluido && nFeitos() >= 20) { avisouConcluido = true; gravar('concluido', true); try { avisar('concluido', { final: 'cientista' }); } catch (e) {} }
    }
  }
  function atualizarSelo() { const b = q('#n-des'); if (b) b.textContent = `${nFeitos()}/${DESAFIOS.length}`; }
  function janelaDesafios(aba = 'desafios') {
    const n = nDesc(), t = titulo(n), px2 = proxTitulo(n), nf = nFeitos();
    const barra = (v, max, cor) => `<div class="barra"><i style="width:${Math.min(100, v / max * 100).toFixed(1)}%;background:${cor}"></i></div>`;
    let corpoH = '';
    if (aba === 'desafios') {
      corpoH = CAT.map((c, k) => { const ds = DESAFIOS.filter(d => d.c === k); return `<div class="sec">${c} · ${ds.filter(d => feitos[d.id]).length}/${ds.length}</div><div class="desafios">${ds.map(d => `<div class="desafio ${feitos[d.id] ? 'ok' : ''}"><span class="ic">${feitos[d.id] ? '✅' : d.ic}</span><div><b>${html(d.n)}</b><small>${html(d.m)}</small>${d.dica ? `<small class="dica" id="dica-${d.id}" hidden>💡 ${html(d.dica)}</small>` : ''}<div class="d-b">${d.dica && !feitos[d.id] ? `<button class="b mini" data-dica="${d.id}">💡 Dica</button>` : ''}${!feitos[d.id] && d.c !== 7 ? `<button class="b mini pri" data-tentar="${d.id}">▶ ${d.cena ? 'Montar cena' : 'Tentar'}</button>` : ''}</div></div></div>`).join('')}</div>`; }).join('');
    } else {
      const lista = Object.values(desc).sort((a, b) => b.q - a.q);
      corpoH = `<input id="d-busca" class="d-busca" placeholder="🔎 Procurar nas suas descobertas…"><div id="d-lista">${lista.length ? lista.map(d => `<div class="reacao" data-nome="${html((d.n + ' ' + d.eq).toLowerCase())}"><b>${html(d.n)}</b><br><code>${html(d.eq)}</code></div>`).join('') : '<p class="muted">Nenhuma ainda. Toda reação nova que acontecer na caixa entra aqui para sempre.</p>'}</div>`;
    }
    abrir(`<h2 class="titulo">🏆 Desafios e descobertas</h2>
      <div class="painel-t"><div class="titulo-atual">${t[1]}</div><div class="muted" style="font-size:12px">${px2 ? (px2[0] - n === 1 ? `Falta 1 descoberta para ${px2[1]}` : `Faltam ${px2[0] - n} descobertas para ${px2[1]}`) : 'Você chegou ao topo!'}</div></div>
      <div class="grade2" style="margin:8px 0"><div class="cartao"><h4>✨ Descobertas</h4><b style="font-size:20px">${n}</b> <span class="muted">de mais de ${TOTAL_REACOES.toLocaleString('pt-BR')} reações</span>${barra(n, TOTAL_REACOES, 'linear-gradient(90deg,#14b8a6,#60a5fa)')}</div>
      <div class="cartao"><h4>🏆 Desafios</h4><b style="font-size:20px">${nf}</b> <span class="muted">de ${DESAFIOS.length}</span>${barra(nf, DESAFIOS.length, 'linear-gradient(90deg,#f59e0b,#fde68a)')}</div></div>
      <div class="abas-m"><button data-dab="desafios" class="${aba === 'desafios' ? 'on' : ''}">🏆 Desafios</button><button data-dab="desc" class="${aba !== 'desafios' ? 'on' : ''}">✨ Descobertas (${n})</button></div>${corpoH}`);
    document.querySelectorAll('[data-dab]').forEach(b => b.onclick = () => janelaDesafios(b.dataset.dab));
    document.querySelectorAll('[data-dica]').forEach(b => b.onclick = () => { const e = q('#dica-' + b.dataset.dica); if (e) e.hidden = false; b.remove(); });
    document.querySelectorAll('[data-tentar]').forEach(b => b.onclick = () => { fechar(); tentar(DESAFIOS.find(d => d.id === b.dataset.tentar)); });
    const busca = q('#d-busca'); if (busca) busca.oninput = () => { const s = busca.value.trim().toLowerCase(); document.querySelectorAll('#d-lista [data-nome]').forEach(el => { el.style.display = !s || el.dataset.nome.includes(s) ? '' : 'none'; }); };
  }
  function tentar(d) {
    if (!d) return;
    const e = d.cena && EXPERIMENTOS.find(x => x.n === d.cena);
    if (e) {
      if (!e.r) e.r = { objetivo: e.d, passos: [], conclusao: '' };
      iniciarExperimento(e);
    }
    UI.rot = { e: { n: '🏆 ' + d.n, r: { objetivo: d.m, passos: [{ t: d.dica || d.m, ok: () => !!feitos[d.id] }], conclusao: 'Desafio concluído! Abra 🏆 Desafios para escolher o próximo.' } }, feitos: new Set(), fim: false, mini: celular(), t0: L.tick };
    renderRoteiro(); if (L.pausado) alternarPausa();
    if (toque) recolherPainel(true);
  }
  // confete simples por cima de tudo, quando conclui um desafio
  function confete() {
    const c = document.createElement('canvas'); c.className = 'confete'; c.width = innerWidth; c.height = innerHeight; document.body.appendChild(c);
    const x = c.getContext('2d'), ps = [...Array(90)].map(() => ({ x: innerWidth / 2 + (Math.random() - 0.5) * 120, y: innerHeight * 0.35, vx: (Math.random() - 0.5) * 11, vy: -Math.random() * 11 - 3, r: Math.random() * 6.28, c: ['#5eead4', '#fde68a', '#f472b6', '#60a5fa', '#a3e635'][Math.random() * 5 | 0] }));
    let f = 0; (function anda() { x.clearRect(0, 0, c.width, c.height); for (const p of ps) { p.vy += 0.35; p.x += p.vx; p.y += p.vy; p.r += 0.2; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-4, -2, 8, 4); x.restore(); } if (++f < 90) requestAnimationFrame(anda); else c.remove(); })();
  }

  /* ================= estatísticas para os desafios ================= */
  let corChama = null;
  const NOBRES = new Set(['He', 'Ne', 'Ar', 'Kr', 'Xe', 'Rn']);
  const CHAMA_COMUM = new Set(['#ffffff', '#ffb000', '#ffd27a', '#ff6a1a', '#ffae42', '#e0f0ff', '#c8ffd8', '#c8ffd0', '#9fd0ff', '#ff8a1a', '#ffd27a']);
  let CORES_TESTE = new Set(); setTimeout(() => { for (const M of MATS) if (M.chama) CORES_TESTE.add(M.chama); }, 0);
  function estatisticas() {
    // cores de chama que não são as de um fogo comum (laranja, amarelo, branco, azul-claro do hidrogênio)
    if (!corChama || L.tick % 120 === 0) { corChama = new Set(); for (const [hex, k] of idxFogo) if (!CHAMA_COMUM.has(hex) && CORES_TESTE.has(hex)) corChama.add(k); }
    let maxT = -300, minT = 1e9, metalLiq = 0, neon = false, chamaC = false, bolhas = 0;
    for (let i = 0; i < L.N; i++) {
      const m = mt[i]; if (!m) continue; const t = T[i];
      if (t > maxT) maxT = t; if (t < minT) minT = t;
      if (m === FOGO) { if (!chamaC && corChama.has(aux[i])) chamaC = true; continue; }
      if (bfl[i] & 1) { bolhas++; continue; }
      const M = MATS[m];
      if (M.metal && M.pf > 60 && t >= M.pf && (M.pe == null || t < M.pe)) metalLiq++;
      if (!neon && carga[i] && M.descarga && NOBRES.has(M.simb) && estadoDe(M, t) === 2) neon = true;
    }
    if (maxT > G.maxT) G.maxT = maxT; if (minT < G.minT) G.minT = minT;
    G.metalLiq = metalLiq; if (neon) G.neon = true; if (chamaC) G.chamaColorida = true; G.bolhas = bolhas; G.fogo = STATS.cnt.get(FOGO) || 0;
  }
  function zerarCena() { G.explosoes = 0; G.maxT = L.AMB; G.minT = L.AMB; G.neon = false; G.chamaColorida = false; G.colocados = new Set(); }

  /* ================= som ================= */
  let ruido = null;
  function bufRuido() { if (ruido || !AC) return ruido; const n = AC.sampleRate * 1.2 | 0, b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0); for (let k = 0; k < n; k++) d[k] = Math.random() * 2 - 1; return ruido = b; }
  function rajada(dur, freq, tipo, vol, q2 = 1) {
    const a = AC.currentTime, s = AC.createBufferSource(); s.buffer = bufRuido(); const f = AC.createBiquadFilter(); f.type = tipo; f.frequency.value = freq; f.Q.value = q2;
    const g = AC.createGain(); g.gain.setValueAtTime(vol, a); g.gain.exponentialRampToValueAtTime(0.0001, a + dur); s.connect(f).connect(g).connect(AC.destination);
    s.start(a, Math.random() * 0.8); s.stop(a + dur + 0.02);
  }
  function nota(freq, ini, dur, vol, tipo = 'sine') { const a = AC.currentTime + ini, o = AC.createOscillator(), g = AC.createGain(); o.type = tipo; o.frequency.value = freq; g.gain.setValueAtTime(0.0001, a); g.gain.exponentialRampToValueAtTime(vol, a + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, a + dur); o.connect(g).connect(AC.destination); o.start(a); o.stop(a + dur + 0.02); }
  // devolve true quando tratou o som (ou quando o som está desligado)
  function tocar(t) {
    if (!G.somLigado) return true;
    if (!AC) return false;
    try {
      if (t === 'boom') { rajada(0.9, 380, 'lowpass', 0.55); nota(55, 0, 0.6, 0.35, 'sine'); return true; }
      if (t === 'faisca') { rajada(0.08, 3500, 'highpass', 0.08); return true; }
      if (t === 'descoberta') { [784, 988, 1175, 1568].forEach((f, k) => nota(f, k * 0.07, 0.35, 0.06, 'triangle')); return true; }
      if (t === 'conquista') { [523, 659, 784, 1047, 1319].forEach((f, k) => nota(f, k * 0.09, 0.5, 0.07, 'triangle')); return true; }
    } catch (e) {}
    return false;
  }
  function ambiente() {
    if (!AC || !G.somLigado || L.pausado) return;
    try {
      if (G.fogo > 0 && Math.random() < Math.min(0.45, G.fogo / 260)) rajada(0.03 + Math.random() * 0.05, 1800 + Math.random() * 2500, 'bandpass', 0.03 + Math.random() * 0.05, 2);
      if (G.bolhas > 0 && Math.random() < Math.min(0.35, G.bolhas / 160)) { const a = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(), f0 = 380 + Math.random() * 500; o.frequency.setValueAtTime(f0, a); o.frequency.exponentialRampToValueAtTime(f0 * 1.9, a + 0.05); g.gain.setValueAtTime(0.025, a); g.gain.exponentialRampToValueAtTime(0.0001, a + 0.06); o.connect(g).connect(AC.destination); o.start(a); o.stop(a + 0.08); }
    } catch (e) {}
  }
  function alternarSom() { G.somLigado = !G.somLigado; gravar('som', G.somLigado); const b = q('#b-som'); if (b) { b.textContent = G.somLigado ? '🔊' : '🔇'; b.classList.toggle('on', G.somLigado); } }

  /* ================= materiais recentes e painel ================= */
  let recentes = ler('recentes', []);
  function lembrar(mid) {
    const M = MATS[mid]; if (!M || !M.chave) return;
    recentes = [M.chave, ...recentes.filter(k => k !== M.chave)].slice(0, 10); gravar('recentes', recentes); desenharRecentes();
  }
  function desenharRecentes() {
    const box = q('#recentes'); if (!box) return;
    const ms = recentes.map(k => POR_CHAVE.has(k) ? MATS[POR_CHAVE.get(k)] : null).filter(Boolean);
    box.innerHTML = ms.length ? ms.map(M => { const s = estadoDe(M, L.AMB), c = M.rgb[s] || M.rgb[0]; return `<button class="rc ${M.id === UI.sel ? 'sel' : ''}" data-rc="${M.id}" title="${html(M.nome)}"><i style="background:rgb(${c[0]},${c[1]},${c[2]})"></i>${html(M.simb || fmt(M.formula).slice(0, 10) || M.nome.slice(0, 8))}</button>`; }).join('') : '<span class="muted" style="font-size:12px;white-space:nowrap">Os materiais que você usar aparecem aqui.</span>';
  }
  function recolherPainel(v) {
    const c = q('#corpo'); if (!c) return;
    const on = v === undefined ? !c.classList.contains('recolhido') : v;
    c.classList.toggle('recolhido', on);
    const b = q('#r-painel'); if (b) b.innerHTML = on ? '▴ <span>Materiais</span>' : '▾ <span>Esconder</span>';
    setTimeout(() => { ajustarCanvas(); }, 30);
  }

  /* ================= ganchos ================= */
  function iniciar() {
    // explosões: contam para os desafios e deixam um clarão
    const expOrig = explosao;
    explosao = function (x, y, r) {
      const agora = performance.now();
      if (agora - G.ultExpl > 450) G.explosoes++; // uma explosão = um estrondo (várias células estouram juntas)
      G.ultExpl = agora;
      if (G.flashes.length < 10 && !G.flashes.some(f => agora - f.t < 120 && Math.abs(f.x - x) + Math.abs(f.y - y) < 10)) G.flashes.push({ x, y, t: agora });
      return expOrig.apply(this, arguments);
    };
    // materiais colocados pela pessoa ou pelos experimentos (o desafio pede que o material NASÇA numa reação)
    const pinOrig = pincel; pincel = function (cx, cy, r, matId) { G.colocados.add(matId); return pinOrig.apply(this, arguments); };
    const putOrig = put; put = function (x, y, m) { G.colocados.add(m); return putOrig.apply(this, arguments); };
    const limpOrig = limparTudo; limparTudo = function () { if (L.N && mt && mt.some(v => v)) guardar(true); zerarCena(); const res = limpOrig.apply(this, arguments); comecou(); G.base = new Map(); return res; };
    // qualquer toque ou tecla da pessoa (tabela, ferramenta, controles, caixa) conta como começar a jogar
    addEventListener('pointerdown', comecou, true); addEventListener('keydown', comecou, true);
    // desfazer: guarda a caixa antes de cada toque que muda alguma coisa
    const muda = new Set(['desenhar', 'apagar', 'aquecer', 'resfriar', 'temp', 'faisca', 'chama', 'ima', 'martelo', 'mexer']);
    cv.addEventListener('pointerdown', () => { if (muda.has(UI.ferr)) guardar(); if (UI.ferr === 'desenhar' && !G.mao) G.mao = new Map(L.contagem); }, true);
    addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z' && !/INPUT|TEXTAREA/.test(e.target.tagName)) { e.preventDefault(); desfazer(); } });
    q('#r-desf').onclick = desfazer; q('#r-painel').onclick = () => recolherPainel();
    q('#recentes').addEventListener('click', e => { const b = e.target.closest('[data-rc]'); if (b) selecionar(+b.dataset.rc); });
    q('#b-desafios').onclick = () => janelaDesafios();
    q('#b-cenas').onclick = janelaCenas;
    q('#b-hd').onclick = () => { alternarHD(); toast(G.hd ? '✨ Gráficos HD ligados' : 'Gráficos simples', G.hd ? 'Brilho do fogo, líquidos com profundidade e sólidos com relevo.' : 'Mais leve para aparelhos fracos.'); };
    q('#b-som').onclick = alternarSom;
    q('#b-menu').onclick = () => { const h = q('header'); h.classList.toggle('aberto'); q('#b-menu').textContent = h.classList.contains('aberto') ? '✕ Fechar' : '☰'; setTimeout(ajustarCanvas, 30); };
    q('#b-hd').classList.toggle('on', G.hd);
    { const b = q('#b-som'); b.textContent = G.somLigado ? '🔊' : '🔇'; b.classList.toggle('on', G.somLigado); }
    atualizarSelo(); atualizarDesfazer(); desenharRecentes();
    // as descobertas que já aconteceram na cena inicial
    for (const r of L.contagem.keys()) registrarDescoberta(r);
    ajustarCanvas();
  }
  let quadrosM = 0;
  function aCadaQuadro() {
    quadrosM++;
    if (UI.ferr === 'micro' && UI.hover) G.usouMicro = true;
    if (quadrosM % 15 === 7) { estatisticas(); checarDesafios(); }
    if (quadrosM % 3 === 0) ambiente();
  }

  window.Melhor = { celular, _z: { comprimir, descomprimir }, G, desenhar, escala, alternarHD, guardar, desfazer, registrarDescoberta, som: tocar, lembrar, desenharRecentes, recolherPainel, iniciar, aCadaQuadro, janelaDesafios, janelaCenas, salvarCena, abrirCena, DESAFIOS, estatisticas, checarDesafios, get feitos() { return feitos; }, get descobertas() { return desc; }, zerarProgresso() { desc = {}; feitos = {}; gravar('descobertas', desc); gravar('desafios', feitos); atualizarSelo(); } };
})();
