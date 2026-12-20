/* =========================================================================
   TUDO PODE · minijogos: hack, memória, senha, mira, quiz, ritmo, cozinha,
   desvio, contenção de anomalias, cofre, troco, pesca, fuga e a live trollada
   ========================================================================= */
'use strict';
(function () {
const { clamp, esc, fmt, dinheiroTxt, lerp } = TP.util;
const { ri, pick, R, embaralhar } = TP.sorte;

/* ---------------- moldura comum ---------------- */
TP.miniAberto = false;
let loopId = 0;
function abrir(o, aoFim) {
  const el = $('mini'); const id = ++loopId; let acabou = false;
  el.innerHTML = `<div class="mtopo"><span style="font-size:26px">${o.emoji || '🎮'}</span><h3>${esc(o.titulo)}</h3><span class="minfo" id="mInfo"></span><button class="redondo" id="mSair" aria-label="Desistir" style="width:40px;height:40px;font-size:16px">✕</button></div><div class="mcorpo" id="mCorpo"></div>`;
  el.classList.remove('hide'); el.style.background = o.fundo || '#08060f'; TP.miniAberto = true; TP.pausado = true;
  const corpo = $('mCorpo');
  const api = {
    corpo, ativo: () => !acabou && id === loopId,
    info: t => { const i = $('mInfo'); if (i) i.innerHTML = t; },
    canvas() {
      const cv = document.createElement('canvas'); corpo.appendChild(cv); const ctx = cv.getContext('2d');
      const ajusta = () => { const r = corpo.getBoundingClientRect(); const d = Math.min(2, devicePixelRatio || 1); cv.width = Math.max(1, r.width * d | 0); cv.height = Math.max(1, r.height * d | 0); api.w = r.width || 360; api.h = r.height || 560; ctx.setTransform(d, 0, 0, d, 0, 0); };
      ajusta(); api.ajusta = ajusta; addEventListener('resize', ajusta); api.cv = cv; api.ctx = ctx; return ctx;
    },
    loop(fn) { let t0 = performance.now(); const passo = agora => { if (!api.ativo()) return; const dt = Math.min(.05, (agora - t0) / 1000); t0 = agora; try { fn(dt); } catch (e) { console.error(e); } requestAnimationFrame(passo); }; requestAnimationFrame(passo); },
    fim(ok, texto, extra = {}) {
      if (acabou) return; acabou = true; ok ? TP.som.vitoria() : TP.som.derrota();
      const f = document.createElement('div'); f.className = 'mfim';
      f.innerHTML = `<div style="font-size:64px">${extra.emoji || (ok ? '🏆' : '💥')}</div><h2 style="color:${ok ? 'var(--verde)' : 'var(--verm)'}">${esc(extra.titulo || (ok ? 'Conseguiu!' : 'Não deu!'))}</h2><p style="max-width:420px;margin:0">${texto || ''}</p><button class="btn ${ok ? 'verde' : 'sec'}" id="mOk">Continuar</button>`;
      corpo.appendChild(f);
      $('mOk').onclick = () => { fechar(); aoFim && aoFim(ok, extra.pontos || 0); };
    }
  };
  const fechar = () => { loopId++; el.classList.add('hide'); el.innerHTML = ''; TP.miniAberto = false; TP.pausado = TP.painel.aberto; if (api.ajusta) removeEventListener('resize', api.ajusta); };
  $('mSair').onclick = () => { if (acabou) return; acabou = true; TP.som.erro(); fechar(); aoFim && aoFim(false, 0, true); };
  TP.som.destravar();
  if (o.montar) setTimeout(() => o.montar(corpo, api), 0);
  return api;
}
TP.mini = { abrir };
const pc = (api, e) => { const r = api.cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
const temaHack = { fundo: '#020a05' };
const linhaCodigo = () => pick(['injetar_pato(0x', 'bypass.firewall(', 'senha = "', 'abrir_porta_dos_fundos(', 'baixar_memes --tudo', 'sudo rm -rf tristeza', 'while(true) piscar_led()', 'ping zedolag.livezao', 'carregar_virus_do_bem()', 'decifrar("', 'proxy.trocar(chapeu_preto)', 'import bobeira as b']) + Math.random().toString(16).slice(2, 8);

/* ---------------- 1. sequência de memória ---------------- */
TP.mg = {};
TP.mg.sequencia = function (o, cb) {
  const simb = o.simbolos || ['🔴', '🟠', '🟡', '🟢', '🔵', '🟣', '⚪', '🟤', '⚫'].slice(0, o.botoes || 9);
  const api = abrir({ titulo: o.titulo, emoji: o.emoji || '🧠', fundo: o.fundo }, cb);
  const rodadas = o.rodadas || 4; let seq = [], vez = 0, rodada = 0, ouvindo = false, erros = 0;
  const cols = simb.length <= 4 ? 2 : 3;
  api.corpo.innerHTML = `<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:16px">
    <p id="sqMsg" style="font-weight:800;font-size:18px;margin:0;color:${o.cor || '#7dff9a'}">Preste atenção…</p>
    <div id="sqGrade" style="display:grid;grid-template-columns:repeat(${cols},1fr);gap:12px;width:min(360px,86vw)">${simb.map((s, i) => `<button data-i="${i}" style="aspect-ratio:1;border-radius:18px;font-size:clamp(28px,9vw,44px);background:rgba(255,255,255,.07);border:2px solid rgba(255,255,255,.15);transition:transform .1s,background .1s">${s}</button>`).join('')}</div>
    <p class="mutado" id="sqLog" style="font-family:monospace;color:#2f8f4e;text-align:center;min-height:20px"></p></div>`;
  const bts = [...api.corpo.querySelectorAll('[data-i]')];
  const acende = (i, ms = 380) => { const b = bts[i]; b.style.background = o.cor ? o.cor + '88' : 'rgba(125,255,154,.5)'; b.style.transform = 'scale(1.08)'; TP.som.nota(300 + i * 70); setTimeout(() => { b.style.background = 'rgba(255,255,255,.07)'; b.style.transform = ''; }, ms); };
  const msg = t => $('sqMsg').textContent = t;
  const proxima = () => {
    if (!api.ativo()) return;
    rodada++; if (rodada > rodadas) return api.fim(true, o.textoVitoria || 'Sequência perfeita!');
    api.info(`Rodada ${rodada}/${rodadas}`); seq.push(ri(0, simb.length - 1)); if (rodada === 1) seq.push(ri(0, simb.length - 1));
    ouvindo = false; vez = 0; msg('Preste atenção…'); if (o.tema === 'hack') $('sqLog').textContent = linhaCodigo();
    const vel = Math.max(260, (o.vel || 620) - rodada * 40);
    seq.forEach((s, k) => setTimeout(() => api.ativo() && acende(s, vel * .6), 500 + k * vel));
    setTimeout(() => { if (api.ativo()) { ouvindo = true; msg('Sua vez! Repita'); } }, 500 + seq.length * vel);
  };
  bts.forEach(b => b.onclick = () => {
    if (!ouvindo) return; const i = +b.dataset.i; acende(i, 160);
    if (i !== seq[vez]) { erros++; TP.som.erro(); if (erros > (o.vidas ?? 1)) return api.fim(false, o.textoDerrota || 'Errou a sequência.'); msg('Errou! Vou mostrar de novo'); ouvindo = false; vez = 0; rodada--; seq.pop(); setTimeout(proxima, 700); return; }
    vez++; if (vez >= seq.length) { ouvindo = false; msg('Isso!'); TP.som.ok(); setTimeout(proxima, 600); }
  });
  setTimeout(proxima, 400);
};
/* ---------------- 2. senha (adivinhe o código) ---------------- */
TP.mg.senha = function (o, cb) {
  const api = abrir({ titulo: o.titulo || 'Quebrar a senha', emoji: o.emoji || '🔐', fundo: temaHack.fundo }, cb);
  const dig = o.digitos || 3, max = o.tentativas || 6; const cod = Array.from({ length: dig }, () => ri(0, 9)); let atual = [], tent = 0;
  const COR = { certo: ['#16a34a', '#dcfce7'], quase: ['#d97706', '#fef3c7'], nao: ['#3f3f46', '#a1a1aa'], vazio: ['#0c2415', '#7dff9a'] };
  const casa = (n, tipo, tam = 44) => `<span style="display:inline-grid;place-items:center;width:${tam}px;height:${tam}px;border-radius:10px;background:${COR[tipo][0]};color:${COR[tipo][1]};font-weight:900;font-size:${Math.round(tam * .5)}px;${tipo === 'vazio' ? 'border:2px solid #1f6b3a' : ''}">${n}</span>`;
  const linha = (nums, tipos, tam) => `<div style="display:flex;gap:6px;justify-content:center">${nums.map((n, i) => casa(n, tipos[i], tam)).join('')}</div>`;
  api.corpo.innerHTML = `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:10px;padding:14px;overflow:auto">
    <p style="margin:0;color:#e5e7eb;text-align:center;font-weight:700;max-width:420px">Adivinhe a senha de ${dig} números. Depois de cada tentativa, cada número muda de cor:</p>
    <div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center;font-size:13px;color:#d4d4d8">
      <span style="display:flex;align-items:center;gap:6px">${casa(7, 'certo', 26)} certo e no lugar certo</span>
      <span style="display:flex;align-items:center;gap:6px">${casa(7, 'quase', 26)} existe, mas em outro lugar</span>
      <span style="display:flex;align-items:center;gap:6px">${casa(7, 'nao', 26)} não está na senha</span>
    </div>
    <div id="snHist" style="display:flex;flex-direction:column;gap:6px;min-height:20px"></div>
    <div id="snAtual"></div>
    <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px;width:min(340px,90vw)">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => `<button data-n="${n}" style="height:52px;border-radius:12px;background:#0c2415;border:1px solid #1f6b3a;color:#7dff9a;font-size:22px;font-weight:800">${n}</button>`).join('')}</div>
    <div style="display:flex;gap:8px"><button class="btn sec" id="snApaga">Apagar</button><button class="btn verde" id="snOk">Testar</button></div></div>`;
  const teclas = {}; api.corpo.querySelectorAll('[data-n]').forEach(b => teclas[b.dataset.n] = b);
  const mostra = () => { $('snAtual').innerHTML = linha(Array.from({ length: dig }, (_, i) => atual[i] ?? ''), Array(dig).fill('vazio'), 48); api.info(`Tentativas: ${max - tent}`); };
  api.corpo.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { if (atual.length < dig) { atual.push(+b.dataset.n); TP.som.bip(700 + atual.length * 60); mostra(); } });
  $('snApaga').onclick = () => { atual.pop(); mostra(); };
  $('snOk').onclick = () => {
    if (atual.length < dig) { TP.som.erro(); return TP.msg(`Digite os ${dig} números antes de testar`); } tent++;
    // conta certo: primeiro os do lugar certo, depois os de outro lugar (sem contar repetido a mais)
    const res = atual.map((n, i) => n === cod[i] ? 'certo' : null), sobra = cod.filter((n, i) => atual[i] !== n);
    atual.forEach((n, i) => { if (res[i]) return; const k = sobra.indexOf(n); if (k >= 0) { res[i] = 'quase'; sobra.splice(k, 1); } else res[i] = 'nao'; });
    const d = document.createElement('div'); d.innerHTML = linha(atual, res, 40); $('snHist').appendChild(d);
    atual.forEach((n, i) => { const b = teclas[n], r = res[i], ant = b.dataset.r; const peso = { certo: 3, quase: 2, nao: 1 }; if (!ant || peso[r] > peso[ant]) { b.dataset.r = r; b.style.background = COR[r][0]; b.style.color = COR[r][1]; b.style.borderColor = COR[r][0]; } });
    if (res.every(r => r === 'certo')) return api.fim(true, 'Senha quebrada: ' + cod.join(''), { emoji: '🔓' });
    if (tent >= max) return api.fim(false, 'O código era ' + cod.join(''), { emoji: '🔒' });
    TP.som.bip(300); atual = []; mostra();
  };
  mostra();
};

/* ---------------- 3. barra de tempo (acerte a zona) ---------------- */
TP.mg.timing = function (o, cb) {
  const api = abrir({ titulo: o.titulo, emoji: o.emoji || '🎯', fundo: o.fundo }, cb);
  const ctx = api.canvas(); const meta = o.acertos || 4; let ac = 0, erros = 0, pos = 0, dir = 1, zona = o.zona || .26, zc = .5, flash = 0, flashOk = true;
  const vel0 = o.vel || .9;
  const novaZona = () => { zc = .15 + R() * .7; };
  novaZona();
  const tocar = () => {
    const ok = Math.abs(pos - zc) < zona / 2; flash = .35; flashOk = ok;
    if (ok) { ac++; TP.som.ok(); zona = Math.max(.08, zona * (o.encolhe || .85)); novaZona(); if (ac >= meta) return api.fim(true, o.textoVitoria || 'Na mosca!'); }
    else { erros++; TP.som.erro(); if (erros >= (o.vidas || 3)) return api.fim(false, o.textoDerrota || 'Errou demais.'); }
  };
  api.cv.addEventListener('pointerdown', e => { e.preventDefault(); if (api.ativo()) tocar(); });
  const tec = e => { if ((e.key === ' ' || e.key === 'Enter') && api.ativo()) { e.preventDefault(); tocar(); } }; addEventListener('keydown', tec);
  api.loop(dt => {
    const vel = vel0 * (1 + ac * .18); pos += dir * vel * dt; if (pos > 1) { pos = 1; dir = -1; } if (pos < 0) { pos = 0; dir = 1; }
    if (!api.ativo()) removeEventListener('keydown', tec);
    const W = api.w, H = api.h; ctx.clearRect(0, 0, W, H);
    if (o.desenhar) o.desenhar(ctx, W, H, ac / meta, flash > 0 ? flashOk : null);
    const bx = W * .08, bw = W * .84, by = H * .72, bh = 34;
    ctx.fillStyle = 'rgba(255,255,255,.1)'; TP.rrC(ctx, bx, by, bw, bh, 12); ctx.fill();
    ctx.fillStyle = o.corZona || '#5dff9c'; TP.rrC(ctx, bx + (zc - zona / 2) * bw, by, zona * bw, bh, 10); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillRect(bx + pos * bw - 3, by - 10, 6, bh + 20);
    if (flash > 0) { flash -= dt; ctx.fillStyle = flashOk ? 'rgba(93,255,156,.25)' : 'rgba(255,90,110,.25)'; ctx.fillRect(0, 0, W, H); }
    ctx.fillStyle = '#fff'; ctx.font = 'bold 16px system-ui'; ctx.textAlign = 'center'; ctx.fillText((o.rotulo || 'Toque quando a barra branca estiver no verde') , W / 2, by + bh + 34);
    api.info(`${ac}/${meta} ${'❤️'.repeat(Math.max(0, (o.vidas || 3) - erros))}`);
  });
};
TP.rrC = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };

/* ---------------- 4. alvos (toque nos certos, fuja dos errados) ---------------- */
TP.mg.alvos = function (o, cb) {
  const api = abrir({ titulo: o.titulo, emoji: o.emoji || '👆', fundo: o.fundo }, cb);
  const ctx = api.canvas(); const tempo = o.tempo || 25, meta = o.meta || 15; let t = 0, pts = 0, erros = 0, prox = 0; const alvos = [], efeitos = [];
  api.cv.addEventListener('pointerdown', e => {
    if (!api.ativo()) return; const p = pc(api, e);
    for (let i = alvos.length - 1; i >= 0; i--) { const a = alvos[i]; if (Math.hypot(a.x - p.x, a.y - p.y) < a.r + 8) { alvos.splice(i, 1); if (a.ruim) { erros++; pts = Math.max(0, pts - 2); TP.som.erro(); efeitos.push({ x: a.x, y: a.y, t: 0, txt: '−2', cor: '#ff5a6e' }); } else { pts++; TP.som.bip(900); efeitos.push({ x: a.x, y: a.y, t: 0, txt: '+1', cor: '#5dff9c' }); } return; } }
  });
  api.loop(dt => {
    t += dt; prox -= dt; const W = api.w, H = api.h;
    if (prox < 0) { prox = Math.max(.32, (o.intervalo || .75) - t * .012); const ruim = o.ruins && R() < (o.chanceRuim || .25); alvos.push({ x: 40 + R() * (W - 80), y: 40 + R() * (H - 120), r: o.raio || 30, vida: o.vida || 1.5, t: 0, ruim, emoji: ruim ? pick(o.ruins) : pick(o.emojis), vx: o.movem ? (R() - .5) * 120 : 0, vy: o.movem ? (R() - .5) * 120 : 0 }); }
    ctx.clearRect(0, 0, W, H); if (o.desenharFundo) o.desenharFundo(ctx, W, H, t);
    for (let i = alvos.length - 1; i >= 0; i--) { const a = alvos[i]; a.t += dt; a.x += a.vx * dt; a.y += a.vy * dt; if (a.x < 30 || a.x > W - 30) a.vx *= -1; if (a.y < 30 || a.y > H - 90) a.vy *= -1; if (a.t > a.vida) { alvos.splice(i, 1); continue; } const s = Math.min(1, a.t * 6) * (a.t > a.vida - .2 ? (a.vida - a.t) * 5 : 1); ctx.font = `${Math.round(a.r * 1.7 * s)}px system-ui,"Segoe UI Emoji",sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(a.emoji, a.x, a.y); }
    for (let i = efeitos.length - 1; i >= 0; i--) { const f = efeitos[i]; f.t += dt; if (f.t > .7) { efeitos.splice(i, 1); continue; } ctx.globalAlpha = 1 - f.t / .7; ctx.fillStyle = f.cor; ctx.font = 'bold 22px system-ui'; ctx.fillText(f.txt, f.x, f.y - f.t * 40); ctx.globalAlpha = 1; }
    api.info(`${pts}/${meta} · ⏱ ${Math.max(0, Math.ceil(tempo - t))}s`);
    if (pts >= meta) api.fim(true, o.textoVitoria || 'Pegou todos!', { pontos: pts });
    else if (t >= tempo) api.fim(false, (o.textoDerrota || 'O tempo acabou.') + ` Você fez ${pts} de ${meta}.`, { pontos: pts });
  });
};

/* ---------------- 5. quiz / escolhas ---------------- */
TP.mg.quiz = function (o, cb) {
  const api = abrir({ titulo: o.titulo, emoji: o.emoji || '❓', fundo: o.fundo }, cb);
  const pergs = embaralhar(o.perguntas.slice()).slice(0, o.qtd || 5); let i = 0, certas = 0;
  const precisa = o.precisa ?? Math.ceil(pergs.length * .6);
  const mostra = () => {
    if (i >= pergs.length) return api.fim(certas >= precisa, `Você acertou ${certas} de ${pergs.length}.`, { pontos: certas });
    const p = pergs[i]; api.info(`${i + 1}/${pergs.length} · ✅ ${certas}`);
    const ops = embaralhar(p.ops.map((t, k) => ({ t, certa: k === 0 })));
    api.corpo.innerHTML = `<div style="flex:1;overflow:auto;padding:18px;display:flex;flex-direction:column;gap:12px;align-items:center;justify-content:center">
      ${p.emoji ? `<div style="font-size:72px">${p.emoji}</div>` : ''}<p style="font-size:19px;font-weight:800;text-align:center;margin:0;max-width:520px">${esc(p.q)}</p>
      <div style="display:flex;flex-direction:column;gap:8px;width:min(480px,92vw)">${ops.map((x, k) => `<button class="op" data-k="${k}"><span class="ot"><b>${esc(x.t)}</b></span></button>`).join('')}</div></div>`;
    api.corpo.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      const x = ops[+b.dataset.k]; api.corpo.querySelectorAll('[data-k]').forEach((bb, k) => { bb.disabled = true; if (ops[k].certa) bb.style.background = 'rgba(93,255,156,.25)'; });
      if (x.certa) { certas++; TP.som.ok(); } else { b.style.background = 'rgba(255,90,110,.3)'; TP.som.erro(); }
      setTimeout(() => { i++; mostra(); }, 750);
    });
  };
  mostra();
};

/* ---------------- 6. ritmo (4 pistas) ---------------- */
TP.mg.ritmo = function (o, cb) {
  const api = abrir({ titulo: o.titulo || 'Show', emoji: o.emoji || '🎤', fundo: '#120624' }, cb);
  const ctx = api.canvas(); const dur = o.tempo || 32, bpm = o.bpm || 112, beat = 60 / bpm; let t = -1.5, pts = 0, erros = 0, combo = 0, perfeito = true; const notas = [], fx = [];
  const escala = [262, 294, 330, 392, 440, 523];
  for (let b = 0; b * beat < dur - 1; b++) { if (R() < .72) notas.push({ t: b * beat, p: ri(0, 3), ok: null }); if (b % 4 === 2 && R() < .35) notas.push({ t: (b + .5) * beat, p: ri(0, 3), ok: null }); }
  const total = notas.length; const cores = ['#ff4fa3', '#ffe066', '#4ff3ff', '#5dff9c']; const teclas = ['d', 'f', 'j', 'k'];
  const bater = p => {
    const alvoY = api.h - 110; let melhor = null, dm = .2;
    for (const n of notas) if (n.ok === null && n.p === p && Math.abs(n.t - t) < dm) { dm = Math.abs(n.t - t); melhor = n; }
    if (melhor) { melhor.ok = true; pts++; combo++; TP.som.nota(escala[(p + combo) % escala.length] * (combo % 8 === 0 ? 2 : 1)); fx.push({ p, t: 0, txt: dm < .07 ? 'PERFEITO' : 'BOM' }); }
    else { erros++; combo = 0; perfeito = false; TP.som.erro(); fx.push({ p, t: 0, txt: 'ERROU', ruim: true }); }
  };
  api.cv.addEventListener('pointerdown', e => { if (!api.ativo()) return; const p = pc(api, e); bater(clamp(Math.floor(p.x / (api.w / 4)), 0, 3)); });
  const tec = e => { const i = teclas.indexOf(e.key.toLowerCase()); if (i >= 0 && api.ativo() && !e.repeat) bater(i); }; addEventListener('keydown', tec);
  let ultBatida = -1;
  api.loop(dt => {
    t += dt; const W = api.w, H = api.h, lw = W / 4, alvoY = H - 110, velPx = 380;
    if (!api.ativo()) removeEventListener('keydown', tec);
    const b = Math.floor(t / beat); if (b !== ultBatida && t > 0) { ultBatida = b; if (b % 2 === 0) TP.som.bumbo(); else TP.som.caixa(); TP.som.chimbal(); }
    ctx.clearRect(0, 0, W, H);
    const gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#24063f'); gr.addColorStop(1, '#0b0218'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 8; i++) { ctx.fillStyle = `hsla(${(t * 60 + i * 45) % 360},90%,60%,.08)`; ctx.beginPath(); ctx.moveTo(W / 2, -20); ctx.lineTo(i * W / 7 - 40, H); ctx.lineTo(i * W / 7 + 40, H); ctx.fill(); }
    for (let p = 0; p < 4; p++) { ctx.fillStyle = 'rgba(255,255,255,.04)'; ctx.fillRect(p * lw + 4, 0, lw - 8, H); ctx.strokeStyle = cores[p]; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(p * lw + lw / 2, alvoY, 28, 0, 7); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.font = 'bold 14px system-ui'; ctx.textAlign = 'center'; ctx.fillText(teclas[p].toUpperCase(), p * lw + lw / 2, alvoY + 50); }
    for (const n of notas) {
      if (n.ok === null && t - n.t > .2) { n.ok = false; erros++; combo = 0; perfeito = false; }
      if (n.ok) continue; const y = alvoY - (n.t - t) * velPx; if (y < -40 || y > H + 40) continue;
      ctx.fillStyle = n.ok === false ? 'rgba(255,255,255,.15)' : cores[n.p]; ctx.beginPath(); ctx.arc(n.p * lw + lw / 2, y, 22, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.arc(n.p * lw + lw / 2 - 6, y - 6, 6, 0, 7); ctx.fill();
    }
    for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i]; f.t += dt; if (f.t > .5) { fx.splice(i, 1); continue; } ctx.globalAlpha = 1 - f.t * 2; ctx.fillStyle = f.ruim ? '#ff5a6e' : '#fff'; ctx.font = 'bold 15px system-ui'; ctx.fillText(f.txt, f.p * lw + lw / 2, alvoY - 46 - f.t * 40); ctx.globalAlpha = 1; }
    if (combo > 3) { ctx.fillStyle = '#ffe066'; ctx.font = 'bold 26px system-ui'; ctx.fillText(combo + 'x COMBO', W / 2, 60); }
    api.info(`🎵 ${pts}/${total}`);
    if (t > dur) { const ok = pts >= total * .6; if (ok && perfeito) TP.conta1('showPerfeito'); api.fim(ok, `Você acertou ${pts} de ${total} notas${perfeito ? ' sem errar nenhuma! Show perfeito!' : '.'}`, { pontos: pts / total, emoji: ok ? '🎤' : '🍅' }); }
  });
};

/* ---------------- 7. montar pedido (lanchonete, sorveteria, bar de sucos) ---------------- */
TP.mg.montar = function (o, cb) {
  const api = abrir({ titulo: o.titulo, emoji: o.emoji || '🍔', fundo: '#1a0f08' }, cb);
  const ing = o.ingredientes; const meta = o.pedidos || 5, tempo = o.tempo || 60; let feitos = 0, erros = 0, t = 0, pedido = [], prato = [];
  const novo = () => { const n = ri(o.min || 3, o.max || 5); pedido = [o.base ? o.base : null, ...Array.from({ length: n }, () => pick(ing.filter(x => !x.base)).id), o.topo ? o.topo : null].filter(Boolean); prato = []; desenha(); };
  const emo = id => ing.find(x => x.id === id).emoji;
  const desenha = () => {
    api.corpo.innerHTML = `<div style="flex:1;display:flex;flex-direction:column;gap:12px;padding:14px;align-items:center;overflow:auto">
      <div style="background:#fff8e7;color:#3a2410;border-radius:12px;padding:10px 14px;box-shadow:0 6px 0 #c9b48a;min-width:240px;text-align:center"><b>🧾 Pedido do cliente ${o.cliente ? pick(o.cliente) : ''}</b><div style="font-size:30px;letter-spacing:2px;margin-top:4px">${pedido.map(emo).join('')}</div><small>(de baixo para cima, da esquerda para a direita)</small></div>
      <div style="min-height:70px;font-size:36px;display:flex;align-items:flex-end;gap:2px;background:rgba(255,255,255,.06);border-radius:14px;padding:8px 14px">${prato.map(emo).join('') || '<span class="mutado" style="font-size:14px">Monte aqui</span>'}</div>
      <div style="display:grid;grid-template-columns:repeat(${Math.min(4, ing.length)},1fr);gap:8px;width:min(420px,94vw)">${ing.map(x => `<button data-id="${x.id}" class="app" style="padding:10px 2px"><span>${x.emoji}</span>${esc(x.nome)}</button>`).join('')}</div>
      <div style="display:flex;gap:8px"><button class="btn sec" id="mtLixo">🗑️ Jogar fora</button></div></div>`;
    api.corpo.querySelectorAll('[data-id]').forEach(b => b.onclick = () => {
      const id = b.dataset.id; if (id !== pedido[prato.length]) { erros++; TP.som.erro(); b.style.background = 'rgba(255,90,110,.35)'; setTimeout(() => b.style.background = '', 250); return; }
      prato.push(id); TP.som.bip(500 + prato.length * 80);
      if (prato.length === pedido.length) { feitos++; TP.som.moeda(); if (feitos >= meta) return api.fim(true, `${meta} pedidos entregues! Erros: ${erros}.`, { pontos: Math.max(0, meta * 2 - erros) }); setTimeout(novo, 250); }
      desenha();
    });
    $('mtLixo').onclick = () => { prato = []; desenha(); };
  };
  api.loop(dt => { t += dt; api.info(`✅ ${feitos}/${meta} · ⏱ ${Math.max(0, Math.ceil(tempo - t))}s`); if (t > tempo) api.fim(false, `O tempo acabou. Você entregou ${feitos} de ${meta}.`); });
  novo();
};

/* ---------------- 8. desvio (foguete, avião, surfe, kart, submarino) ---------------- */
TP.mg.desvio = function (o, cb) {
  const api = abrir({ titulo: o.titulo, emoji: o.emoji || '🚀', fundo: o.fundo || '#050816' }, cb);
  const ctx = api.canvas(); const dur = o.tempo || 30; let t = 0, x = .5, vidas = o.vidas || 3, inv = 0, pts = 0, prox = 0, alvoX = null; const obs = [], estrelas = Array.from({ length: 60 }, () => ({ x: R(), y: R(), v: .2 + R() * .8 }));
  const mover = e => { const p = pc(api, e); alvoX = clamp(p.x / api.w, .06, .94); };
  api.cv.addEventListener('pointerdown', e => { if (api.ativo()) mover(e); }); api.cv.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') mover(e); });
  api.loop(dt => {
    t += dt; const W = api.w, H = api.h, k = TP.teclas;
    if (k.has('a') || k.has('arrowleft')) { x -= dt * 1.1; alvoX = null; } if (k.has('d') || k.has('arrowright')) { x += dt * 1.1; alvoX = null; }
    if (alvoX != null) x = lerp(x, alvoX, .18); x = clamp(x, .06, .94);
    prox -= dt; const dif = 1 + t / dur * (o.acelera || 1.4);
    if (prox < 0) { prox = (o.intervalo || .55) / dif; const bom = o.coletar && R() < .28; obs.push({ x: .06 + R() * .88, y: -.08, e: bom ? pick(o.coletar) : pick(o.obstaculos), bom, v: (.32 + R() * .22) * dif }); }
    ctx.clearRect(0, 0, W, H);
    if (o.desenharFundo) o.desenharFundo(ctx, W, H, t, t / dur); else { ctx.fillStyle = '#fff'; for (const s of estrelas) { s.y += s.v * dt * .4 * dif; if (s.y > 1) s.y = 0; ctx.globalAlpha = s.v; ctx.fillRect(s.x * W, s.y * H, 2, 2); } ctx.globalAlpha = 1; }
    const py = H * .8;
    for (let i = obs.length - 1; i >= 0; i--) {
      const ob = obs[i]; ob.y += ob.v * dt; const ox = ob.x * W, oy = ob.y * H;
      ctx.font = '38px system-ui,"Segoe UI Emoji",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ob.e, ox, oy);
      if (Math.hypot(ox - x * W, oy - py) < 34) { obs.splice(i, 1); if (ob.bom) { pts++; TP.som.moeda(); } else if (inv <= 0) { vidas--; inv = 1.2; TP.som.batida(); if (vidas <= 0) return api.fim(false, o.textoDerrota || 'Bateu demais!'); } continue; }
      if (ob.y > 1.1) obs.splice(i, 1);
    }
    inv -= dt; if (inv <= 0 || Math.floor(inv * 10) % 2) { ctx.save(); ctx.translate(x * W, py); if (o.rotJogador) ctx.rotate(o.rotJogador); ctx.font = '50px system-ui,"Segoe UI Emoji",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(o.jogador || '🚀', 0, 0); ctx.restore(); if (o.rastro) { ctx.fillStyle = o.rastro; for (let i = 0; i < 4; i++) { ctx.globalAlpha = .5 - i * .1; ctx.beginPath(); ctx.arc(x * W + (R() - .5) * 8, py + 30 + i * 9, 6 - i, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; } }
    // progresso
    ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(W - 14, 20, 6, H - 140); ctx.fillStyle = o.corBarra || '#4ff3ff'; const pr = clamp(t / dur, 0, 1); ctx.fillRect(W - 14, 20 + (H - 140) * (1 - pr), 6, (H - 140) * pr);
    api.info(`${'❤️'.repeat(vidas)} ${o.coletar ? '· ' + pts + ' ' + o.coletar[0] : ''}`);
    if (t >= dur) api.fim(true, o.textoVitoria || 'Chegou!', { pontos: pts });
  });
};

/* ---------------- 9. apertar rápido (academia, braço de ferro, bomba de ar) ---------------- */
TP.mg.martelar = function (o, cb) {
  const api = abrir({ titulo: o.titulo, emoji: o.emoji || '💪', fundo: o.fundo }, cb);
  let v = .3, t = 0; const tempo = o.tempo || 12, forca = o.forca || .055, contra = o.contra || .16;
  api.corpo.innerHTML = `<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:18px;text-align:center">
    <div id="mtEmo" style="font-size:90px;transition:transform .06s">${o.icone || '💪'}</div><p style="margin:0;font-weight:800;font-size:18px">${esc(o.texto || 'Toque o mais rápido que puder!')}</p>
    <div style="width:min(380px,86vw);height:28px;border-radius:14px;background:rgba(255,255,255,.1);overflow:hidden"><div id="mtBar" style="height:100%;width:30%;background:linear-gradient(90deg,#f97316,#facc15,#4ade80);border-radius:14px"></div></div>
    <button class="btn ama" id="mtBt" style="min-height:90px;width:min(300px,80vw);font-size:24px">${esc(o.botao || 'FORÇA!')}</button><small class="mutado">ou aperte Espaço sem parar</small></div>`;
  const bate = () => { if (!api.ativo()) return; v += forca; TP.som.bip(400 + v * 500); const e = $('mtEmo'); if (e) { e.style.transform = 'scale(1.15) rotate(-5deg)'; setTimeout(() => e && (e.style.transform = ''), 60); } };
  $('mtBt').addEventListener('pointerdown', e => { e.preventDefault(); bate(); });
  const tec = e => { if (e.key === ' ' && !e.repeat) { e.preventDefault(); bate(); } }; addEventListener('keydown', tec);
  api.loop(dt => { if (!api.ativo()) return removeEventListener('keydown', tec); t += dt; v = Math.max(0, v - contra * dt * (1 + t / tempo)); const b = $('mtBar'); if (b) b.style.width = clamp(v, 0, 1) * 100 + '%'; api.info(`⏱ ${Math.max(0, Math.ceil(tempo - t))}s`); if (v >= 1) { removeEventListener('keydown', tec); api.fim(true, o.textoVitoria || 'Venceu na força!'); } else if (t >= tempo || v <= 0) { removeEventListener('keydown', tec); api.fim(false, o.textoDerrota || 'Faltou força.'); } });
};

/* ---------------- 10. contenção de anomalias (Fundação C.O.F.R.E.) ---------------- */
const FERR = { luz: ['💡', 'Luz'], musica: ['🎵', 'Música'], biscoito: ['🍪', 'Biscoito'], gelo: ['🧊', 'Gelo'], venda: ['🙈', 'Venda'], elogio: ['💬', 'Elogio'] };
TP.ANOMALIAS = [
  ['AN-012', 'Estátua Tímida', '🗿', 'Só anda quando ninguém olha. Cubra os olhos dela.', 'venda'],
  ['AN-031', 'Pato de Borracha Infinito', '🦆', 'Se multiplica no silêncio. Toque música.', 'musica'],
  ['AN-047', 'Geladeira Faminta', '🧺', 'Morde quem chega perto. Dê biscoito.', 'biscoito'],
  ['AN-066', 'Sol de Bolso', '☀️', 'Esquenta até derreter a sala. Use gelo.', 'gelo'],
  ['AN-078', 'Sombra Medrosa', '👤', 'Cresce no escuro. Acenda a luz.', 'luz'],
  ['AN-090', 'Espelho Inseguro', '🪞', 'Racha se não ouvir que é bonito. Elogie.', 'elogio'],
  ['AN-104', 'Ursinho que Sussurra', '🧸', 'Chora sem música de ninar.', 'musica'],
  ['AN-121', 'Cacto Carente', '🌵', 'Espinhos voam se ninguém elogiar.', 'elogio'],
  ['AN-150', 'Nuvem Doméstica', '🌧️', 'Chove na sala quando fica triste. Luz de sol!', 'luz'],
  ['AN-200', 'Gato Que Está e Não Está', '🐈‍⬛', 'Some se ficar com fome. Biscoito.', 'biscoito'],
  ['AN-233', 'Micro-ondas Profético', '📟', 'Superaquece com as próprias previsões. Gelo.', 'gelo'],
  ['AN-301', 'Boneca de Olhos Grandes', '🪆', 'Encara até você piscar. Venda nela.', 'venda']
];
TP.mg.contencao = function (o, cb) {
  const api = abrir({ titulo: 'Turno de contenção', emoji: '🛸', fundo: '#070b14' }, cb);
  const nv = o.nivel || 0, n = Math.min(6, 3 + Math.floor(nv / 1.5)), dur = 40 + nv * 5; let t = 0, brechas = 0, sel = null;
  const celas = embaralhar(TP.ANOMALIAS.slice()).slice(0, n).map(a => ({ a, v: .7 + R() * .3, taxa: (.045 + R() * .03) * (1 + nv * .22), shake: 0 }));
  const ferrs = [...new Set(celas.map(c => c.a[4]).concat(embaralhar(Object.keys(FERR)).slice(0, 2)))].slice(0, 6);
  api.corpo.innerHTML = `<div style="flex:1;display:flex;flex-direction:column;gap:10px;padding:12px;overflow:auto">
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px" id="ctGrade">${celas.map((c, i) => `<button data-c="${i}" style="text-align:left;background:#0f172a;border:2px solid #1e293b;border-radius:14px;padding:10px;display:flex;flex-direction:column;gap:6px;color:#e2e8f0">
      <div style="display:flex;align-items:center;gap:8px"><span style="font-size:34px" class="ctEmo">${c.a[2]}</span><span><b style="font-size:12px;color:#94a3b8">${c.a[0]}</b><br><b style="font-size:13.5px">${esc(c.a[1])}</b></span></div>
      <small style="color:#94a3b8;font-size:11.5px">${esc(c.a[3])}</small><div style="height:9px;border-radius:5px;background:#1e293b;overflow:hidden"><i class="ctBar" style="display:block;height:100%;width:80%;background:#22c55e"></i></div></button>`).join('')}</div>
    <p class="mutado" style="margin:0;text-align:center" id="ctMsg">Toque numa cela e depois na ferramenta certa (leia a ficha!)</p>
    <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">${ferrs.map(f => `<button data-f="${f}" class="app" style="min-width:74px;padding:8px"><span>${FERR[f][0]}</span>${FERR[f][1]}</button>`).join('')}</div></div>`;
  const cBts = [...api.corpo.querySelectorAll('[data-c]')];
  cBts.forEach(b => b.onclick = () => { sel = +b.dataset.c; cBts.forEach((x, i) => x.style.borderColor = i === sel ? '#4ff3ff' : '#1e293b'); TP.som.clique(); });
  api.corpo.querySelectorAll('[data-f]').forEach(b => b.onclick = () => {
    if (sel === null) { TP.som.erro(); $('ctMsg').textContent = 'Escolha uma cela primeiro'; return; }
    const c = celas[sel]; if (b.dataset.f === c.a[4]) { c.v = Math.min(1, c.v + .55); TP.som.ok(); $('ctMsg').textContent = '✅ ' + c.a[1] + ' contido(a)!'; }
    else { c.v -= .15; c.shake = .5; TP.som.erro(); $('ctMsg').textContent = '⚠️ Ferramenta errada para ' + c.a[1] + '!'; }
  });
  api.loop(dt => {
    t += dt;
    celas.forEach((c, i) => {
      c.v -= c.taxa * dt * (1 + t / dur * .6); c.shake = Math.max(0, c.shake - dt);
      if (c.v <= 0) { brechas++; c.v = .6; c.shake = 1; TP.som.explosao(); $('ctMsg').textContent = '🚨 BRECHA! ' + c.a[1] + ' escapou e foi recapturado(a) às pressas!'; }
      const bar = cBts[i].querySelector('.ctBar'); bar.style.width = clamp(c.v, 0, 1) * 100 + '%'; bar.style.background = c.v > .5 ? '#22c55e' : c.v > .25 ? '#eab308' : '#ef4444';
      cBts[i].querySelector('.ctEmo').style.transform = c.shake > 0 || c.v < .25 ? `translate(${(R() - .5) * 6}px,${(R() - .5) * 6}px)` : '';
    });
    api.info(`⏱ ${Math.max(0, Math.ceil(dur - t))}s · 🚨 ${brechas}/3`);
    if (brechas >= 3) api.fim(false, 'Três brechas de contenção. O diretor não ficou feliz.', { emoji: '🚨' });
    else if (t >= dur) api.fim(true, `Turno terminado com ${brechas} brecha${brechas === 1 ? '' : 's'}.`, { emoji: '🛸', pontos: 3 - brechas });
  });
};

/* ---------------- 11. cofre (gire o disco) ---------------- */
TP.mg.cofre = function (o, cb) {
  const api = abrir({ titulo: o.titulo || 'Cofre do Banco Cifrão', emoji: '🔐', fundo: '#0d0d12' }, cb);
  const ctx = api.canvas(); const nums = Array.from({ length: o.numeros || 3 }, () => ri(0, 39)); let idx = 0, ang = 0, t = 0, alarme = 0, arrasta = null, ultimo = -1;
  const lim = o.tempo || 40;
  const val = () => ((Math.round(-ang / (Math.PI * 2) * 40) % 40) + 40) % 40;
  api.cv.addEventListener('pointerdown', e => { const p = pc(api, e); arrasta = Math.atan2(p.y - api.h * .45, p.x - api.w / 2); });
  api.cv.addEventListener('pointermove', e => { if (arrasta === null) return; const p = pc(api, e); const a = Math.atan2(p.y - api.h * .45, p.x - api.w / 2); let d = a - arrasta; if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; ang += d; arrasta = a; });
  const solta = () => { arrasta = null; }; api.cv.addEventListener('pointerup', solta); api.cv.addEventListener('pointercancel', solta);
  const tec = e => { if (!api.ativo()) return; if (e.key === 'ArrowLeft' || e.key === 'a') ang += Math.PI * 2 / 40; if (e.key === 'ArrowRight' || e.key === 'd') ang -= Math.PI * 2 / 40; if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); testar(); } }; addEventListener('keydown', tec);
  const testar = () => { if (val() === nums[idx]) { idx++; TP.som.ok(); if (idx >= nums.length) { removeEventListener('keydown', tec); api.fim(true, 'O cofre abriu! Agora corre, porque o alarme vai tocar.', { emoji: '💰' }); } } else { alarme += .2; TP.som.erro(); } };
  let botao = null;
  api.loop(dt => {
    t += dt; const W = api.w, H = api.h, cx = W / 2, cy = H * .45, R0 = Math.min(W, H) * .3;
    alarme += dt / lim; if (alarme >= 1) { removeEventListener('keydown', tec); return api.fim(false, 'O alarme disparou antes de abrir!', { emoji: '🚨' }); }
    const v = val(); if (v !== ultimo) { ultimo = v; TP.som.tique(v === nums[idx]); }
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#2b2f3a'; ctx.beginPath(); ctx.arc(cx, cy, R0 * 1.25, 0, 7); ctx.fill(); ctx.strokeStyle = '#555c6e'; ctx.lineWidth = 10; ctx.stroke();
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
    const gr = ctx.createRadialGradient(-R0 * .3, -R0 * .3, 10, 0, 0, R0); gr.addColorStop(0, '#d1d5db'); gr.addColorStop(1, '#6b7280'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, R0, 0, 7); ctx.fill();
    for (let i = 0; i < 40; i++) { const a = -i / 40 * Math.PI * 2 - Math.PI / 2; ctx.strokeStyle = '#111'; ctx.lineWidth = i % 5 ? 1.5 : 3; ctx.beginPath(); ctx.moveTo(Math.cos(a) * R0 * .82, Math.sin(a) * R0 * .82); ctx.lineTo(Math.cos(a) * R0 * .95, Math.sin(a) * R0 * .95); ctx.stroke(); if (i % 5 === 0) { ctx.fillStyle = '#111'; ctx.font = 'bold 14px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(i, Math.cos(a) * R0 * .68, Math.sin(a) * R0 * .68); } }
    ctx.fillStyle = '#374151'; ctx.beginPath(); ctx.arc(0, 0, R0 * .25, 0, 7); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.moveTo(cx, cy - R0 - 4); ctx.lineTo(cx - 10, cy - R0 - 22); ctx.lineTo(cx + 10, cy - R0 - 22); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 30px ui-monospace,monospace'; ctx.textAlign = 'center'; ctx.fillText(String(v).padStart(2, '0'), cx, cy + R0 * 1.25 + 40);
    ctx.font = 'bold 15px system-ui'; ctx.fillStyle = '#ffe066'; ctx.fillText('Estetoscópio: ' + (Math.abs(v - nums[idx]) <= 1 ? '🔊 CLIQUE FORTE!' : Math.abs(v - nums[idx]) <= 5 ? '🔉 perto…' : '🔈 nada'), cx, cy + R0 * 1.25 + 68);
    ctx.fillStyle = '#9ca3af'; ctx.font = '14px system-ui'; ctx.fillText(`Número ${idx + 1} de ${nums.length} · arraste o disco (ou ← →) e toque em ABRIR`, cx, 26);
    const bw = 160, bh = 52, bx = cx - bw / 2, by = H - 74; botao = { bx, by, bw, bh }; ctx.fillStyle = '#16a34a'; TP.rrC(ctx, bx, by, bw, bh, 14); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = 'bold 20px system-ui'; ctx.fillText('ABRIR', cx, by + 33);
    ctx.fillStyle = 'rgba(239,68,68,.85)'; ctx.fillRect(0, H - 8, W * alarme, 8);
    api.info(`🚨 ${Math.round(alarme * 100)}%`);
  });
  api.cv.addEventListener('click', e => { if (!botao) return; const p = pc(api, e); if (p.x > botao.bx && p.x < botao.bx + botao.bw && p.y > botao.by && p.y < botao.by + botao.bh) testar(); });
};

/* ---------------- 12. troco (caixa do banco, lojas) ---------------- */
TP.mg.troco = function (o, cb) {
  const api = abrir({ titulo: o.titulo || 'Caixa', emoji: o.emoji || '🏦', fundo: '#071a12' }, cb);
  const meta = o.clientes || 5, tempo = o.tempo || 70; let feitos = 0, erros = 0, t = 0, devo = 0, dei = 0, conta = 0, pago = 0;
  const notas = [50, 20, 10, 5, 2, 1];
  const novo = () => { conta = ri(3, 95); pago = [conta < 50 ? 50 : 100, conta < 20 ? 20 : null, conta < 10 ? 10 : null].filter(Boolean)[ri(0, conta < 10 ? 2 : conta < 20 ? 1 : 0)] || 100; if (pago <= conta) pago = 100; devo = pago - conta; dei = 0; desenha(); };
  const desenha = () => {
    api.corpo.innerHTML = `<div style="flex:1;display:flex;flex-direction:column;gap:12px;padding:16px;align-items:center;overflow:auto">
      <div style="font-size:56px">${pick(['🧑', '👩', '👴', '👵', '🧔', '👩‍🦱', '🧑‍🦰'])}</div>
      <div class="linha" style="width:min(360px,92vw)"><span>Conta</span><b>$${conta}</b></div><div class="linha" style="width:min(360px,92vw)"><span>Cliente pagou</span><b>$${pago}</b></div>
      <div class="linha" style="width:min(360px,92vw);font-size:20px"><span>Troco dado</span><b style="color:${dei > devo ? '#ff5a6e' : '#5dff9c'}">$${dei}</b></div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;width:min(360px,92vw)">${notas.map(n => `<button data-n="${n}" class="app" style="padding:10px"><span style="font-size:24px">${n >= 5 ? '💵' : '🪙'}</span>$${n}</button>`).join('')}</div>
      <div style="display:flex;gap:8px"><button class="btn sec" id="trZera">Recomeçar troco</button><button class="btn verde" id="trOk">Entregar</button></div></div>`;
    api.corpo.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { dei += +b.dataset.n; TP.som.bip(); desenha(); });
    $('trZera').onclick = () => { dei = 0; desenha(); };
    $('trOk').onclick = () => { if (dei === devo) { feitos++; TP.som.moeda(); if (feitos >= meta) return api.fim(true, `${meta} clientes atendidos com ${erros} erro${erros === 1 ? '' : 's'}.`, { pontos: meta - erros }); novo(); } else { erros++; TP.som.erro(); if (erros >= 3) return api.fim(false, 'Três trocos errados. O gerente te mandou para casa.'); dei = 0; desenha(); } };
  };
  api.loop(dt => { t += dt; api.info(`🧾 ${feitos}/${meta} · ⏱ ${Math.max(0, Math.ceil(tempo - t))}s`); if (t > tempo) api.fim(false, 'A fila cresceu demais.'); });
  novo();
};

/* ---------------- 13. pesca ---------------- */
TP.PEIXES = [['🐟', 'Lambari', 15, .4], ['🐠', 'Peixe-palhaço perdido', 30, .25], ['🐡', 'Baiacu bravo', 45, .15], ['👢', 'Bota velha', 1, .1], ['🦐', 'Camarão de lago', 20, .2], ['🐙', 'Polvo que fugiu do aquário', 90, .06], ['🦑', 'Lula alienígena', 160, .04], ['🐉', 'Dragão-d’água bebê', 300, .015], ['✨🐟', 'Peixe dourado', 800, .012]];
TP.mg.pesca = function (o, cb) {
  const api = abrir({ titulo: 'Pescaria no lago', emoji: '🎣', fundo: '#062033' }, cb);
  const ctx = api.canvas(); let fase = 'espera', t = 0, espera = 2 + R() * 4, morde = 0, peixe = null, tensao = .5, prog = 0, segura = false, alvo = .5, av = 0;
  const sorteia = () => { const tot = TP.PEIXES.reduce((s, p) => s + p[3], 0); let r = R() * tot; for (const p of TP.PEIXES) { r -= p[3]; if (r <= 0) return p; } return TP.PEIXES[0]; };
  const dn = e => { e.preventDefault && e.preventDefault(); segura = true; if (fase === 'morde') { fase = 'briga'; peixe = sorteia(); TP.som.pulo(); } else if (fase === 'espera') { TP.som.erro(); espera += 1.2; } };
  const up = () => { segura = false; };
  api.cv.addEventListener('pointerdown', dn); api.cv.addEventListener('pointerup', up); api.cv.addEventListener('pointercancel', up);
  const kd = e => { if (e.key === ' ' && !e.repeat) { e.preventDefault(); dn(e); } }, ku = e => { if (e.key === ' ') up(); }; addEventListener('keydown', kd); addEventListener('keyup', ku);
  const sair = () => { removeEventListener('keydown', kd); removeEventListener('keyup', ku); };
  api.loop(dt => {
    t += dt; const W = api.w, H = api.h;
    const gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#7dd3fc'); gr.addColorStop(.35, '#1e6fa8'); gr.addColorStop(1, '#062033'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse((i * 140 + t * 20) % (W + 100) - 50, H * .36 + Math.sin(t + i) * 3, 40, 3, 0, 0, 7); ctx.fill(); }
    const bx = W * .55, by = H * .38 + Math.sin(t * 3) * 3 + (fase === 'morde' ? Math.sin(t * 40) * 5 : 0);
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(W * .1, H * .05); ctx.quadraticCurveTo(W * .4, H * .1, bx, by); ctx.stroke();
    ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(bx, by, 9, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(bx, by, 9, 0, Math.PI); ctx.fill();
    ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = 'bold 18px system-ui';
    if (fase === 'espera') { espera -= dt; ctx.fillText('Espere o peixe morder…', W / 2, H * .62); if (espera <= 0) { fase = 'morde'; morde = .9; TP.som.agua(); } }
    else if (fase === 'morde') { morde -= dt; ctx.font = 'bold 60px system-ui'; ctx.fillText('❗', bx, by - 40); ctx.font = 'bold 20px system-ui'; ctx.fillText('AGORA! Toque!', W / 2, H * .62); if (morde <= 0) { fase = 'espera'; espera = 1.5 + R() * 3; } }
    else if (fase === 'briga') {
      av += (R() - .5) * dt * 9; av = clamp(av, -1.5, 1.5); alvo = clamp(alvo + av * dt * (peixe[2] > 100 ? .9 : .6), .1, .9);
      tensao = clamp(tensao + (segura ? .7 : -.7) * dt, 0, 1);
      const dentro = Math.abs(tensao - alvo) < .13; prog = clamp(prog + (dentro ? .22 : -.12) * dt * (peixe[2] > 200 ? .6 : 1), -0.01, 1);
      const zx = W * .12, zw = W * .76, zy = H * .62;
      ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.fillRect(zx, zy, zw, 26); ctx.fillStyle = 'rgba(93,255,156,.55)'; ctx.fillRect(zx + (alvo - .13) * zw, zy, .26 * zw, 26);
      ctx.fillStyle = '#ffe066'; ctx.fillRect(zx + tensao * zw - 4, zy - 6, 8, 38);
      ctx.fillStyle = '#4ff3ff'; ctx.fillRect(zx, zy + 40, zw * Math.max(0, prog), 10);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 16px system-ui'; ctx.fillText('Segure para puxar, solte para afrouxar. Fique no verde!', W / 2, zy - 18);
      ctx.font = '40px system-ui,"Segoe UI Emoji"'; ctx.fillText('🐟', bx + Math.sin(t * 7) * 30, by + 60);
      if (prog >= 1) { sair(); return api.fim(true, `Você pescou: ${peixe[0]} ${peixe[1]}! Vale $${peixe[2]}.`, { emoji: peixe[0], pontos: peixe[2], peixe }); }
      if (prog < 0) { sair(); return api.fim(false, 'A linha arrebentou e o peixe fugiu.', { emoji: '🎣' }); }
    }
    api.info(t > 90 ? '' : '');
  });
};

/* ---------------- 14. fuga da prisão (cave quando o guarda não olha) ---------------- */
TP.mg.fuga = function (o, cb) {
  const api = abrir({ titulo: o.titulo || 'Fuga da prisão', emoji: '🕳️', fundo: '#14110d' }, cb);
  let prog = 0, olhando = false, troca = 2, t = 0, aviso = 0;
  api.corpo.innerHTML = `<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:18px;text-align:center">
    <div id="fgGuarda" style="font-size:80px;transition:transform .2s">👮</div><p id="fgMsg" style="font-weight:800;font-size:19px;margin:0">O guarda está distraído…</p>
    <div style="width:min(380px,86vw);height:24px;border-radius:12px;background:rgba(255,255,255,.1);overflow:hidden"><div id="fgBar" style="height:100%;width:0;background:linear-gradient(90deg,#92400e,#d97706)"></div></div>
    <button class="btn ama" id="fgBt" style="min-height:84px;width:min(300px,80vw);font-size:22px">⛏️ CAVAR</button><small class="mutado">Se ele te pegar cavando, a fuga acaba</small></div>`;
  const cava = () => { if (!api.ativo()) return; if (olhando && aviso <= 0) { TP.som.sirene(); return api.fim(false, (o.textoPego || 'O guarda viu! Agora você paga a fiança e mais um pouco.'), { emoji: '🚨' }); } prog += .028; TP.som.cavar(); if (prog >= 1) api.fim(true, o.textoVitoria || 'Você saiu pelo túnel no meio do parque. Livre!', { emoji: '🏃' }); };
  $('fgBt').addEventListener('pointerdown', e => { e.preventDefault(); cava(); });
  const tec = e => { if (e.key === ' ' && !e.repeat) { e.preventDefault(); cava(); } }; addEventListener('keydown', tec);
  api.loop(dt => {
    if (!api.ativo()) return removeEventListener('keydown', tec);
    t += dt; troca -= dt; aviso -= dt;
    if (troca <= 0) { olhando = !olhando; troca = olhando ? 1 + R() * 1.6 : .9 + R() * 2.2; aviso = olhando ? .25 : 0; if (olhando) TP.som.bip(300); }
    $('fgGuarda').textContent = olhando ? '👮‍♂️' : '😴'; $('fgGuarda').style.transform = olhando ? 'scale(1.15)' : 'scale(1)';
    $('fgMsg').textContent = olhando ? '👀 ELE ESTÁ OLHANDO! Pare!' : 'O guarda está distraído… cave!'; $('fgMsg').style.color = olhando ? '#ff5a6e' : '#5dff9c';
    $('fgBar').style.width = prog * 100 + '%'; api.info(Math.round(prog * 100) + '%');
  });
};

/* ---------------- 15. hack em etapas (terminal verde) ---------------- */
TP.hackear = function (o, cb) {
  const nv = TP.nivel('hacker'); const etapas = o.etapas || embaralhar(['sequencia', 'senha', 'firewall', 'pacotes']).slice(0, 2 + (o.dificil ? 1 : 0));
  let i = 0;
  const prox = () => {
    if (i >= etapas.length) return cb(true);
    const e = etapas[i++], tit = `${o.alvo} · etapa ${i}/${etapas.length}`;
    const seg = (ok, _p, desistiu) => { if (!ok) return cb(false, desistiu); prox(); };
    if (e === 'sequencia') TP.mg.sequencia({ titulo: tit + ': clonar a chave', emoji: '💻', fundo: temaHack.fundo, tema: 'hack', simbolos: ['▲', '■', '●', '◆', '✚', '★', '⬢', '♠', '♥'], rodadas: 3 + (o.dificil ? 1 : 0), vel: 600 - nv * 20, cor: '#22c55e', textoVitoria: 'Chave clonada.' }, seg);
    else if (e === 'senha') TP.mg.senha({ titulo: tit + ': quebrar a senha', digitos: o.dificil ? 4 : 3, tentativas: 7 + Math.min(2, nv) }, seg);
    else if (e === 'firewall') TP.mg.timing({ titulo: tit + ': furar o firewall', emoji: '🧱', fundo: temaHack.fundo, acertos: 3 + (o.dificil ? 1 : 0), zona: .24 + nv * .01, vel: .8, corZona: '#22c55e', rotulo: 'Toque quando o cursor estiver na brecha verde', textoVitoria: 'Firewall furado.', desenhar: (c, W, H, p, ok) => { c.font = '13px ui-monospace,monospace'; c.fillStyle = '#16a34a'; for (let k = 0; k < 14; k++) c.fillText(linhaCodigo(), 20 + (k % 2) * 8, 24 + k * 20); c.textAlign = 'center'; c.font = '70px system-ui,"Segoe UI Emoji"'; c.fillText(ok === false ? '🧱' : p >= 1 ? '🔓' : '🛡️', W / 2, H * .45); c.textAlign = 'left'; } }, seg);
    else TP.mg.alvos({ titulo: tit + ': pegar os pacotes', emoji: '📦', fundo: temaHack.fundo, tempo: 22, meta: 14, emojis: ['📦', '🔑', '💾'], ruins: ['🐛', '🦠'], chanceRuim: .3, movem: true, textoVitoria: 'Pacotes capturados.', desenharFundo: (c, W, H, t) => { c.font = '13px ui-monospace,monospace'; c.fillStyle = 'rgba(22,163,74,.35)'; for (let k = 0; k < 30; k++) c.fillText((Math.random() * 1e9 | 0).toString(2), (k * 97) % W, ((k * 53 + t * 80) % H)); } }, seg);
  };
  prox();
};

/* ---------------- 16. a live trollada do streamer fictício ---------------- */
TP.STREAMERS = [
  { nome: 'ZéDoLag', jogo: 'Bloquinhos', pele: '#e0a77a', cabelo: '#2b1a10', estilo: 'curto', roupa: '#22c55e', fone: '#ef4444' },
  { nome: 'Gabi Turbo', jogo: 'Corrida Nitro 9', pele: '#f2c29b', cabelo: '#ff4fa3', estilo: 'longo', roupa: '#a855f7', fone: '#fff' },
  { nome: 'Mestre Kiko', jogo: 'Cidade Sem Lei V', pele: '#8d5524', cabelo: '#111', estilo: 'cacheado', roupa: '#f97316', fone: '#111' },
  { nome: 'PolvoPlays', jogo: 'Terror no Shopping', pele: '#ffdbac', cabelo: '#d4a544', estilo: 'moicano', roupa: '#3b82f6', fone: '#22d3ee' }
];
TP.mg.trollarLive = function (o, cb) {
  const S = o.streamer || pick(TP.STREAMERS);
  const api = abrir({ titulo: `Live de ${S.nome} (hackeada)`, emoji: '😈', fundo: '#0b0a14' }, cb);
  let raiva = 0, chorando = false, t = 0, viewers = ri(8000, 25000), cabecaBaixo = false, fundoBatata = false, nomeLive = `${S.jogo} até zerar! 🔥`, pato = 0, falas = [], usados = new Set();
  const TROLLS = [
    ['🦆', 'Trocar a voz por pato', () => { pato = 3; TP.som.quack(); fala('QUACK?? QUACK QUACK??'); }],
    ['🥔', 'Trocar o fundo por uma batata gigante', () => { fundoBatata = true; fala('Por que meu quarto virou uma BATATA?'); }],
    ['✏️', 'Mudar o nome da live para “EU CHORO NO BANHO”', () => { nomeLive = 'EU CHORO NO BANHO 🛁'; fala('QUEM MUDOU O NOME DA LIVE??'); }],
    ['🙃', 'Virar a câmera de cabeça para baixo', () => { cabecaBaixo = true; fala('Gente, tá tudo de cabeça pra baixo aqui?'); }],
    ['🎶', 'Tocar a música do caminhão do gás no máximo', () => { for (let i = 0; i < 8; i++) setTimeout(() => TP.som.nota([659, 587, 523, 587, 659, 659, 659, 659][i]), i * 220); fala('DESLIGA ISSO! MEU OUVIDO!'); }],
    ['🪙', 'Doar 1 centavo 500 vezes seguidas', () => { for (let i = 0; i < 6; i++) setTimeout(() => chat('💰 anônimo', 'doou $0,01'), i * 150); fala('Para de doar centavo! O alerta não para!'); }],
    ['🧀', 'Colocar filtro de queijo no rosto', () => { fala('EU SOU UM QUEIJO? Isso não tem graça!'); }],
    ['🔇', 'Mutar o microfone dele', () => { fala('…(mexendo a boca sem som)…'); }]
  ];
  const fala = s => { falas.push({ s, t: 0 }); if (falas.length > 2) falas.shift(); };
  const chat = (n, s, cor) => { const c = $('tlChat'); if (!c) return; const d = document.createElement('div'); d.innerHTML = `<b style="color:${cor || pick(['#ff9ad5', '#7df9ff', '#ffe066', '#9dffb0'])}">${esc(n)}:</b> ${esc(s)}`; c.appendChild(d); while (c.children.length > 12) c.firstChild.remove(); };
  api.corpo.innerHTML = `<div style="flex:1;display:flex;flex-wrap:wrap;gap:10px;padding:10px;overflow:auto;align-content:flex-start">
    <div style="flex:2 1 320px;display:flex;flex-direction:column;gap:8px">
      <div style="position:relative;aspect-ratio:16/10;border-radius:14px;overflow:hidden;background:#000"><canvas id="tlCv" style="position:absolute;inset:0;width:100%;height:100%"></canvas></div>
      <div style="display:flex;align-items:center;gap:8px"><span style="background:#e11d48;color:#fff;font-weight:800;border-radius:6px;padding:2px 8px;font-size:12px">AO VIVO</span><b id="tlNome" style="flex:1;font-size:14px"></b><span id="tlViews" class="mutado"></span></div>
      <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px" id="tlBts"></div>
    </div>
    <div style="flex:1 1 200px;background:rgba(255,255,255,.05);border-radius:14px;padding:8px;display:flex;flex-direction:column"><b style="font-size:13px;margin-bottom:6px">💬 Chat da LiveZão</b><div id="tlChat" style="flex:1;min-height:150px;display:flex;flex-direction:column;justify-content:flex-end;gap:3px;font-size:12.5px;overflow:hidden"></div></div></div>`;
  const cv = $('tlCv'), c = cv.getContext('2d');
  const desenhaBts = () => { $('tlBts').innerHTML = TROLLS.map((x, i) => `<button class="op" data-t="${i}" ${usados.has(i) || chorando ? 'disabled style="opacity:.35;padding:8px"' : 'style="padding:8px"'}><span class="oi" style="font-size:22px;width:30px">${x[0]}</span><span class="ot"><b style="font-size:12.5px">${esc(x[1])}</b></span></button>`).join(''); $('tlBts').querySelectorAll('[data-t]').forEach(b => b.onclick = () => troll(+b.dataset.t)); };
  const troll = i => {
    if (usados.has(i) || chorando) return; usados.add(i); TROLLS[i][2](); raiva++; viewers += ri(1500, 4000); TP.som.clique();
    for (let k = 0; k < 3; k++) chat(pick(['kkkkk_br', 'LuFã', 'pao_de_queijo', 'TioDoZap', 'Nina💜', 'xX_Pedrão_Xx', 'gamerdoido23']), pick(['KKKKKKKKK', 'HACKEARAM ELE 💀', 'tô passando mal', 'CLIPA', 'quem é o hacker??', 'F', 'mds', 'chora não ' + S.nome]));
    if (raiva >= 4 && !chorando) { chorando = true; setTimeout(() => { fala('Gente… eu vou… encerrar… 😭😭😭'); TP.som.derrota(); }, 900); setTimeout(() => final(), 3600); }
    desenhaBts();
  };
  const final = () => {
    if (!api.ativo()) return;
    TP.conta1('choros');
    api.corpo.insertAdjacentHTML('beforeend', `<div class="mfim"><div style="font-size:64px">😭</div><h2 style="color:var(--ama)">${esc(S.nome)} encerrou a live chorando</h2><p style="margin:0;max-width:420px">${fmt(viewers)} pessoas viram tudo. E agora?</p>
      <div class="colunas"><button class="btn verde" id="tlBom">😇 Devolver a conta e avisar da falha</button><button class="btn" id="tlMau">😈 Sair de fininho rindo</button></div></div>`);
    $('tlBom').onclick = () => { fechaFinal(); cb(true, 'bom', S); };
    $('tlMau').onclick = () => { fechaFinal(); cb(true, 'mau', S); };
  };
  const fechaFinal = () => { loopId++; $('mini').classList.add('hide'); $('mini').innerHTML = ''; TP.miniAberto = false; TP.pausado = TP.painel.aberto; };
  desenhaBts(); chat('LiveZão', `Bem-vindo à live de ${S.nome}!`, '#ff4fa3');
  setTimeout(() => fala(`E aí chat, bora jogar ${S.jogo}!`), 300);
  api.loop(dt => {
    t += dt; pato = Math.max(0, pato - dt); falas.forEach(f => f.t += dt);
    const r = cv.getBoundingClientRect(); const d = Math.min(2, devicePixelRatio || 1); if (cv.width !== (r.width * d | 0)) { cv.width = r.width * d | 0; cv.height = r.height * d | 0; }
    const W = r.width || 480, H = r.height || 300; c.setTransform(d, 0, 0, d, 0, 0);
    if (cabecaBaixo) { c.translate(W / 2, H / 2); c.rotate(Math.PI); c.translate(-W / 2, -H / 2); }
    // quarto do streamer
    if (fundoBatata) { c.fillStyle = '#c69a5a'; c.fillRect(0, 0, W, H); c.font = `${H * .9}px system-ui,"Segoe UI Emoji"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🥔', W * .5, H * .45); }
    else { const gr = c.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#1b1036'); gr.addColorStop(1, '#0d1b2a'); c.fillStyle = gr; c.fillRect(0, 0, W, H); for (let i = 0; i < 5; i++) { c.fillStyle = `hsla(${(t * 40 + i * 70) % 360},90%,60%,.6)`; c.fillRect(i * W / 5 + 10, 8, W / 5 - 20, 5); } c.fillStyle = '#2a1f4d'; c.fillRect(W * .7, H * .25, W * .22, H * .4); c.fillStyle = '#7c3aed'; c.fillRect(W * .72, H * .28, W * .18, H * .08); c.fillRect(W * .72, H * .4, W * .14, H * .08); c.fillRect(W * .72, H * .52, W * .16, H * .08); }
    desenharStreamer(c, W * .42, H * .98, H / 120, S, chorando ? 4 : Math.min(3, raiva), t, pato > 0, usados.has(6));
    c.setTransform(d, 0, 0, d, 0, 0);
    // balões de fala
    falas.forEach((f, k) => { if (f.t > 4) return; c.font = 'bold 14px system-ui'; const tw = Math.min(W - 20, c.measureText(f.s).width + 20); c.fillStyle = 'rgba(255,255,255,.92)'; TP.rrC(c, 10, 10 + k * 34, tw, 28, 10); c.fill(); c.fillStyle = '#111'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(f.s, 20, 24 + k * 34, tw - 20); });
    $('tlNome').textContent = nomeLive; $('tlViews').textContent = '👁️ ' + fmt(viewers);
    if (R() < dt * .8) chat(pick(['gamerdoido23', 'Bia2014', 'RafaRay', 'VovóGamer', 'LoboSolitario']), chorando ? pick(['F', 'chora não 😭', 'coitado kkk', 'quem fez isso??']) : pick(['oi ' + S.nome, 'joga bem', 'primeiro', 'salve!', 'manda salve']));
    api.info(chorando ? '😭' : `😤 ${raiva}/4`);
  });
};
// desenho caprichado do streamer (rosto grande com fone, olhos, sobrancelhas e lágrimas)
function desenharStreamer(c, x, y, s, S, humor, t, pato, queijo) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const sac = humor >= 3 ? Math.sin(t * 30) * (humor === 4 ? 1.2 : .8) : 0; c.translate(sac, 0);
  const pele = queijo ? '#ffd23f' : S.pele, tom = TP.tom;
  // cadeira e ombros
  c.fillStyle = '#111827'; TP.rrC(c, -42, -78, 84, 80, 18); c.fill(); c.fillStyle = '#e11d48'; c.fillRect(-30, -74, 8, 70); c.fillRect(22, -74, 8, 70);
  const gr = c.createLinearGradient(-34, 0, 34, 0); gr.addColorStop(0, tom(S.roupa, .15)); gr.addColorStop(1, tom(S.roupa, -.2));
  c.fillStyle = gr; c.beginPath(); c.moveTo(-36, 0); c.quadraticCurveTo(-36, -34, -14, -38); c.lineTo(14, -38); c.quadraticCurveTo(36, -34, 36, 0); c.fill();
  c.fillStyle = tom(pele, -.12); c.fillRect(-6, -46, 12, 10);
  // cabeça
  const hy = -68;
  if (S.estilo === 'longo') { c.fillStyle = tom(S.cabelo, -.12); TP.rrC(c, -23, hy - 14, 46, 52, 18); c.fill(); }
  c.fillStyle = pele; c.beginPath(); c.ellipse(0, hy, 20, 24, 0, 0, 7); c.fill();
  c.fillStyle = tom(pele, -.08); c.beginPath(); c.ellipse(0, hy + 16, 12, 6, 0, 0, Math.PI); c.fill();
  c.beginPath(); c.ellipse(-20, hy + 2, 4, 6, 0, 0, 7); c.ellipse(20, hy + 2, 4, 6, 0, 0, 7); c.fill();
  // cabelo
  c.fillStyle = S.cabelo;
  if (S.estilo === 'cacheado') { for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI; c.beginPath(); c.arc(Math.cos(a) * 19, hy - 6 + Math.sin(a) * 18, 8, 0, 7); c.fill(); } }
  else { c.beginPath(); c.ellipse(0, hy - 12, 21, 15, 0, Math.PI, 0); c.fill(); c.beginPath(); c.moveTo(-21, hy - 10); c.quadraticCurveTo(-8, hy - 4, 2, hy - 14); c.quadraticCurveTo(10, hy - 6, 21, hy - 10); c.lineTo(21, hy - 14); c.lineTo(-21, hy - 14); c.fill(); if (S.estilo === 'moicano') { c.beginPath(); c.moveTo(-5, hy - 24); c.lineTo(0, hy - 42); c.lineTo(5, hy - 24); c.fill(); } }
  // olhos e sobrancelhas por humor
  const oy = hy + 1;
  const olho = (ex) => { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ex, oy, 5, humor === 4 ? 2.4 : 4.2, 0, 0, 7); c.fill(); c.fillStyle = '#2b1a10'; c.beginPath(); c.arc(ex + (humor === 1 ? Math.sin(t * 5) * 2 : 0), oy + .5, 2.6, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(ex + .8, oy - .6, .9, 0, 7); c.fill(); };
  olho(-8); olho(8);
  c.strokeStyle = tom(S.cabelo, -.2); c.lineWidth = 2.4; c.lineCap = 'round';
  const sob = [[-1, 0, 0], [-1, 3, -3], [1, -2, 3], [1, -4, 5], [1, 3, -3]][humor];
  c.beginPath(); c.moveTo(-13, oy - 8 + sob[1]); c.lineTo(-4, oy - 8 + sob[2]); c.moveTo(13, oy - 8 + sob[1]); c.lineTo(4, oy - 8 + sob[2]); c.stroke();
  // nariz e boca
  c.fillStyle = tom(pele, -.15); c.beginPath(); c.moveTo(0, hy + 3); c.lineTo(-2.5, hy + 9); c.lineTo(2.5, hy + 9); c.fill();
  c.strokeStyle = '#7a2e22'; c.lineWidth = 2;
  if (pato) { c.fillStyle = '#ff8c1a'; c.beginPath(); c.ellipse(0, hy + 15, 10, 5, 0, 0, 7); c.fill(); }
  else if (humor === 0) { c.beginPath(); c.arc(0, hy + 11, 6, .2, Math.PI - .2); c.stroke(); }
  else if (humor === 1) { c.beginPath(); c.moveTo(-5, hy + 15); c.quadraticCurveTo(0, hy + 12, 5, hy + 16); c.stroke(); }
  else if (humor === 2) { c.beginPath(); c.moveTo(-6, hy + 15); c.lineTo(6, hy + 15); c.stroke(); }
  else if (humor === 3) { c.fillStyle = '#5a1a12'; c.beginPath(); c.ellipse(0, hy + 15, 6, 4, 0, 0, 7); c.fill(); }
  else { c.fillStyle = '#5a1a12'; c.beginPath(); c.ellipse(0, hy + 16, 8, 6 + Math.sin(t * 12) * 1.5, 0, 0, 7); c.fill(); }
  if (humor >= 2) { c.fillStyle = 'rgba(255,60,60,.25)'; c.beginPath(); c.arc(-12, hy + 9, 5, 0, 7); c.arc(12, hy + 9, 5, 0, 7); c.fill(); }
  if (humor === 4) { c.fillStyle = 'rgba(120,200,255,.85)'; for (const sx of [-8, 8]) { c.fillRect(sx - 1.6, oy + 3, 3.2, 30); for (let k = 0; k < 3; k++) { const yy = oy + 6 + ((t * 60 + k * 14) % 40); c.beginPath(); c.arc(sx + (sx < 0 ? -4 : 4), yy, 2.4, 0, 7); c.fill(); } } }
  // fone de ouvido com microfone
  c.strokeStyle = S.fone; c.lineWidth = 5; c.beginPath(); c.arc(0, hy - 2, 24, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
  c.fillStyle = S.fone; TP.rrC(c, -29, hy - 8, 10, 18, 4); c.fill(); TP.rrC(c, 19, hy - 8, 10, 18, 4); c.fill();
  c.strokeStyle = '#333'; c.lineWidth = 2; c.beginPath(); c.moveTo(-22, hy + 8); c.quadraticCurveTo(-18, hy + 20, -6, hy + 20); c.stroke(); c.fillStyle = '#333'; c.beginPath(); c.arc(-5, hy + 20, 3, 0, 7); c.fill();
  // mãos no controle
  // braços: manga, antebraço e mão segurando o controle
  for (const lado of [-1, 1]) {
    c.strokeStyle = tom(S.roupa, -.08); c.lineCap = 'round'; c.lineWidth = 11; c.beginPath(); c.moveTo(lado * 30, -30); c.quadraticCurveTo(lado * 36, -16, lado * 26, -10); c.stroke();
    c.strokeStyle = pele; c.lineWidth = 8; c.beginPath(); c.moveTo(lado * 26, -10); c.lineTo(lado * 17, -12); c.stroke();
  }
  c.fillStyle = '#1f2937'; TP.rrC(c, -16, -18, 32, 12, 5); c.fill(); c.fillStyle = '#ef4444'; c.beginPath(); c.arc(8, -13, 2, 0, 7); c.fill(); c.fillStyle = '#22c55e'; c.beginPath(); c.arc(11, -15, 2, 0, 7); c.fill();
  c.fillStyle = pele; c.beginPath(); c.arc(-16, -12, 5, 0, 7); c.arc(16, -12, 5, 0, 7); c.fill();
  c.restore();
}

/* ---------------- 17. batalha de dança (na rua) ---------------- */
TP.miniDanca = function (n) {
  TP.mg.sequencia({ titulo: 'Batalha de dança com ' + n.nome, emoji: '💃', simbolos: ['⬅️', '⬆️', '➡️', '⬇️'], rodadas: 4, vel: 560, cor: '#ff4fa3', vidas: 1, textoVitoria: n.nome + ' admitiu: você dança melhor!' }, ok => { if (ok) { TP.ganhar(0, 8, '💃 Você venceu a batalha de dança!'); TP.confete(); if (TP.live) TP.live.evento('fama'); } else TP.msg('🕺 ' + esc(n.nome) + ' venceu a batalha de dança. Revanche?'); });
};
TP.miniFuga = function (multa) {
  TP.mg.fuga({}, ok => { const E = TP.E; if (ok) { TP.conta1('fugas'); TP.msg('🏃 Fugiu! Mas cuidado, estão procurando você.', 'bom'); const p = TP.W.praca; TP.jogador.x = p.x + 30; TP.jogador.y = p.y + 30; TP.procurar(2, 'fugiu da prisão'); if (TP.live) TP.live.evento('fugiu'); } else { const v = Math.round(multa * 1.5); E.dinheiro = Math.max(0, E.dinheiro - v); TP.msg('🚔 Pego cavando! Pagou ' + dinheiroTxt(v) + ' de multa.', 'ruim'); } TP.hud(); TP.salvar(); });
};
})();
