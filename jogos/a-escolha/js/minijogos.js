/* =========================================================================
   A ESCOLHA · minijogos 2D: tiro ao alvo, pista de obstáculos (a pé, fuga
   ou de carro), cofre e prova. Tudo desenhado no canvas, funciona no toque.
   ========================================================================= */
'use strict';
(function () {
const { clamp, ri, R, pick } = AE.u;
const COR = { tinta: '#1f2a2e', papel: '#f4efe6', coral: '#e4572e', verde: '#2a9d8f', amarelo: '#e9c46a', azul: '#3d5a80', cinza: '#8d99ae' };

let ativo = null;
AE.minijogo = function (cfg, fim) {
  const caixa = $('mini');
  const dif = clamp(cfg.dif ?? .5, 0, 1);
  caixa.innerHTML = `<div class="mtopo"><b>${AE.u.esc(cfg.titulo)}</b><span id="mInfo"></span><button class="mpular" id="mPular">Pular</button></div><div class="mcorpo"><canvas id="mCanvas"></canvas><div class="mintro" id="mIntro"><div class="mcartao"><div class="micone">${AE.icone(cfg.icone || 'dado')}</div><h2>${AE.u.esc(cfg.titulo)}</h2><p>${AE.u.esc(cfg.instrucao || INSTR[cfg.tipo])}</p><button class="bt-princ" id="mComecar">Começar</button></div></div><div id="mOps" class="mops"></div></div>`;
  caixa.classList.remove('hide');
  const cv = $('mCanvas'), ctx = cv.getContext('2d');
  let W = 0, H = 0;
  const tamanho = () => { const r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
  tamanho();
  const onR = () => tamanho(); window.addEventListener('resize', onR);
  let acabou = false, raf = 0;
  const terminar = (nota, pulou) => {
    if (acabou) return; acabou = true; cancelAnimationFrame(raf); window.removeEventListener('resize', onR); document.removeEventListener('keydown', tecla);
    const passou = nota >= (cfg.meta ?? (.5 + dif * .25));
    (passou ? AE.som.bom : AE.som.ruim)();
    const div = document.createElement('div'); div.className = 'mintro';
    div.innerHTML = `<div class="mcartao"><div class="micone ${passou ? 'ok' : 'nao'}">${AE.icone(passou ? 'check' : 'x')}</div><h2>${pulou ? 'Resultado' : passou ? 'Passou!' : 'Não deu'}</h2><p>${pulou ? 'Você pulou o minijogo. O resultado foi sorteado pelas suas habilidades.' : 'Nota: ' + Math.round(nota * 100) + ' de 100.'}</p><button class="bt-princ" id="mOk">Continuar</button></div>`;
    caixa.querySelector('.mcorpo').appendChild(div);
    $('mOk').onclick = () => { AE.som.clique(); caixa.classList.add('hide'); caixa.innerHTML = ''; ativo = null; fim({ nota, passou, pulou }); };
  };
  $('mPular').onclick = () => { AE.som.clique(); const n = clamp((cfg.auto ?? .5) + (R() - .5) * .5, 0, 1); terminar(n, true); };
  let jogo = null;
  const tecla = e => { if (jogo && jogo.tecla) jogo.tecla(e); };
  document.addEventListener('keydown', tecla);
  $('mComecar').onclick = () => {
    AE.som.clique(); $('mIntro').remove();
    jogo = JOGOS[cfg.tipo]({ ctx, cv, dif, cfg, W: () => W, H: () => H, info: t => { const i = $('mInfo'); if (i) i.textContent = t; }, fim: terminar });
    cv.onpointerdown = e => { const r = cv.getBoundingClientRect(); jogo.toque && jogo.toque(e.clientX - r.left, e.clientY - r.top); e.preventDefault(); };
    let t0 = performance.now();
    const loop = t => { if (acabou) return; const dt = Math.min(.05, (t - t0) / 1000); t0 = t; ctx.clearRect(0, 0, W, H); jogo.passo(dt); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
  };
  ativo = { terminar };
};
const INSTR = {
  tiro: 'Toque nos alvos vermelhos antes que sumam. Não acerte os reféns azuis, de mãos para cima.',
  obstaculos: 'Toque na tela (ou aperte espaço) para pular os obstáculos. Você tem três chances.',
  cofre: 'O ponteiro gira sem parar. Toque quando ele estiver dentro da faixa verde para abrir cada trava.',
  prova: 'Responda o máximo de contas que conseguir antes do tempo acabar.'
};

/* ---------- desenhos auxiliares ---------- */
function silhueta(c, x, y, s, cor, maos) { // alvo de papelão com cabeça, pescoço, ombros e braços
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#d8c3a0'; c.strokeStyle = '#8a7350'; c.lineWidth = 2;
  c.beginPath(); c.roundRect(-34, -58, 68, 116, 8); c.fill(); c.stroke();
  c.fillStyle = cor;
  c.beginPath(); c.moveTo(-10, -30); c.bezierCurveTo(-13, -52, 13, -52, 10, -30); c.bezierCurveTo(9, -22, 4, -18, 0, -18); c.bezierCurveTo(-4, -18, -9, -22, -10, -30); c.fill();
  c.fillRect(-5, -20, 10, 8);
  c.beginPath(); c.moveTo(-28, 52); c.bezierCurveTo(-28, -4, -18, -12, 0, -12); c.bezierCurveTo(18, -12, 28, -4, 28, 52); c.fill();
  if (maos) { c.lineWidth = 7; c.lineCap = 'round'; c.strokeStyle = cor; c.beginPath(); c.moveTo(-20, -4); c.lineTo(-27, -38); c.moveTo(20, -4); c.lineTo(27, -38); c.stroke(); }
  else { c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 14, 12, 0, 7); c.moveTo(-5, 14); c.lineTo(5, 14); c.moveTo(0, 9); c.lineTo(0, 19); c.stroke(); }
  c.restore();
}
function corredor(c, x, y, t, cor, pulando) { // figura de corredor com braços e pernas que balançam
  c.save(); c.translate(x, y); c.strokeStyle = cor; c.fillStyle = cor; c.lineCap = 'round'; c.lineJoin = 'round';
  const a = pulando ? .9 : Math.sin(t * 14), b = pulando ? -.6 : Math.sin(t * 14 + Math.PI);
  c.lineWidth = 6;
  c.beginPath(); c.moveTo(0, -22); c.lineTo(Math.sin(a) * 12, -2 + (pulando ? -4 : 0)); c.lineTo(Math.sin(a) * 12 + 6, 14); c.stroke();
  c.beginPath(); c.moveTo(0, -22); c.lineTo(Math.sin(b) * 12, -2); c.lineTo(Math.sin(b) * 12 - 4, 14); c.stroke();
  c.lineWidth = 9; c.beginPath(); c.moveTo(0, -22); c.lineTo(3, -46); c.stroke();
  c.lineWidth = 5; c.beginPath(); c.moveTo(2, -42); c.lineTo(2 + Math.sin(b) * 12, -30); c.lineTo(8 + Math.sin(b) * 12, -22); c.stroke();
  c.beginPath(); c.moveTo(2, -42); c.lineTo(2 + Math.sin(a) * 12, -30); c.lineTo(8 + Math.sin(a) * 12, -24); c.stroke();
  c.beginPath(); c.ellipse(5, -56, 7.5, 9, .15, 0, 7); c.fill();
  c.restore();
}

const JOGOS = {
  /* ---------------- tiro ao alvo ---------------- */
  tiro(g) {
    const c = g.ctx, dur = 24, vida = 1.5 - g.dif * .75;
    let t = 0, prox = .6, acertos = 0, refens = 0, perdidos = 0, inimigos = 0;
    const alvos = [], marcas = [];
    const pos = () => { const W = g.W(), H = g.H(), cols = 3, rows = 2; const i = ri(0, cols * rows - 1); return { x: W * (.18 + (i % cols) * .32), y: H * (.32 + Math.floor(i / cols) * .38), i }; };
    return {
      passo(dt) {
        const W = g.W(), H = g.H(); t += dt; prox -= dt;
        // cenário: muro com janelas
        c.fillStyle = '#cdb99a'; c.fillRect(0, 0, W, H); c.fillStyle = '#b9a383'; for (let y = 0; y < H; y += 28) for (let x = (y / 28) % 2 ? -30 : 0; x < W; x += 60) c.fillRect(x + 2, y + 2, 56, 24);
        for (let i = 0; i < 6; i++) { const x = W * (.18 + (i % 3) * .32), y = H * (.32 + Math.floor(i / 3) * .38); c.fillStyle = '#2b2622'; c.beginPath(); c.roundRect(x - W * .13, y - H * .17, W * .26, H * .34, 6); c.fill(); }
        if (prox <= 0 && t < dur) { prox = (.75 - g.dif * .35) * (.6 + R() * .8); const p = pos(); if (!alvos.some(a => a.i === p.i)) { const refem = R() < .28; if (!refem) inimigos++; alvos.push({ ...p, refem, t: 0, vida: vida * (.8 + R() * .4), sobe: 0 }); } }
        const s = Math.min(W, H) / 330;
        for (const a of alvos.slice()) {
          a.t += dt; a.sobe = Math.min(1, a.t * 6);
          if (a.t > a.vida) { if (!a.refem) perdidos++; alvos.splice(alvos.indexOf(a), 1); continue; }
          c.save(); c.beginPath(); c.rect(a.x - W * .13, a.y - H * .17, W * .26, H * .34); c.clip();
          silhueta(c, a.x, a.y + (1 - a.sobe) * H * .3, s, a.refem ? '#3d5a80' : '#b23a2a', a.refem); c.restore();
        }
        for (const mk of marcas.slice()) { mk.t += dt; if (mk.t > .5) { marcas.splice(marcas.indexOf(mk), 1); continue; } c.globalAlpha = 1 - mk.t * 2; c.fillStyle = mk.bom ? COR.verde : COR.coral; c.font = '800 22px system-ui'; c.textAlign = 'center'; c.fillText(mk.txt, mk.x, mk.y - mk.t * 40); c.globalAlpha = 1; }
        g.info(`${Math.max(0, Math.ceil(dur - t))}s · ${acertos} acertos`);
        if (t >= dur && !alvos.length) g.fim(clamp((acertos - refens * 2 - perdidos * .4) / Math.max(1, inimigos), 0, 1));
      },
      toque(x, y) {
        const W = g.W(), H = g.H();
        for (const a of alvos) if (Math.abs(x - a.x) < W * .13 && Math.abs(y - a.y) < H * .17 && a.sobe > .5) {
          alvos.splice(alvos.indexOf(a), 1);
          if (a.refem) { refens++; AE.som.ruim(); marcas.push({ x, y, t: 0, txt: 'Refém!', bom: false }); }
          else { acertos++; AE.som.balao(); marcas.push({ x, y, t: 0, txt: '+1', bom: true }); }
          return;
        }
      }
    };
  },
  /* ---------------- pista de obstáculos / fuga / racha ---------------- */
  obstaculos(g) {
    const c = g.ctx, skin = g.cfg.skin || 'pista', dur = 22;
    let t = 0, vel = 260 + g.dif * 160, y = 0, vy = 0, vidas = 3, inv = 0, prox = 1, dist = 0;
    const obs = [];
    const chao = () => g.H() * .74;
    const pular = () => { if (y === 0) { vy = -620 - g.dif * 60; AE.som.balao(); } };
    return {
      tecla(e) { if (e.code === 'Space' || e.code === 'ArrowUp') { pular(); e.preventDefault(); } },
      toque() { pular(); },
      passo(dt) {
        const W = g.W(), H = g.H(), ch = chao();
        t += dt; dist += vel * dt; vel += dt * (14 + g.dif * 10); inv = Math.max(0, inv - dt);
        vy += 1700 * dt; y = Math.min(0, y + vy * dt); if (y === 0) vy = 0;
        // céu e chão
        const noite = skin === 'fuga';
        const ceu = c.createLinearGradient(0, 0, 0, ch); ceu.addColorStop(0, noite ? '#1d2440' : '#9cc6d9'); ceu.addColorStop(1, noite ? '#3a3f5c' : '#e8dcc0'); c.fillStyle = ceu; c.fillRect(0, 0, W, ch);
        c.fillStyle = noite ? '#2a2f45' : '#b7a98a';
        for (let i = 0; i < 6; i++) { const bx = ((i * 180 - dist * .3) % (W + 200) + W + 200) % (W + 200) - 100; c.fillRect(bx, ch - 60 - (i % 3) * 30, 110, 60 + (i % 3) * 30); }
        c.fillStyle = skin === 'carro' ? '#3b3b44' : skin === 'pista' ? '#7a6a4a' : '#55525a'; c.fillRect(0, ch, W, H - ch);
        if (skin === 'carro') { c.fillStyle = '#f2d160'; for (let x = -(dist % 80); x < W; x += 80) c.fillRect(x, ch + (H - ch) / 2, 40, 5); }
        // obstáculos
        prox -= dt;
        if (prox <= 0 && t < dur) { prox = (.95 - g.dif * .35) * (.7 + R() * .8); const tipo = pick(skin === 'carro' ? ['cone', 'carro'] : skin === 'fuga' ? ['cone', 'grade', 'lixo'] : ['barreira', 'lama', 'muro']); obs.push({ x: W + 40, tipo, w: tipo === 'muro' || tipo === 'carro' ? 54 : 34, h: tipo === 'muro' ? 58 : tipo === 'carro' ? 40 : tipo === 'lama' ? 14 : 38 }); }
        for (const o of obs.slice()) {
          o.x -= vel * dt; if (o.x < -80) { obs.splice(obs.indexOf(o), 1); continue; }
          const oy = ch - o.h;
          c.fillStyle = { barreira: '#c8553d', lama: '#5a3d22', muro: '#8d7b68', cone: '#e8762b', grade: '#6c757d', lixo: '#3f6b3a', carro: '#3d5a80' }[o.tipo];
          if (o.tipo === 'cone') { c.beginPath(); c.moveTo(o.x, ch); c.lineTo(o.x + o.w / 2, oy); c.lineTo(o.x + o.w, ch); c.fill(); c.fillStyle = '#fff'; c.fillRect(o.x + 9, ch - 22, o.w - 18, 5); }
          else if (o.tipo === 'barreira') { c.fillRect(o.x, oy, o.w, 8); c.fillRect(o.x + 2, oy, 5, o.h); c.fillRect(o.x + o.w - 7, oy, 5, o.h); c.fillStyle = '#fff'; c.fillRect(o.x + 10, oy + 1, 6, 6); }
          else if (o.tipo === 'carro') { c.beginPath(); c.roundRect(o.x, oy + 10, o.w, o.h - 16, 6); c.fill(); c.beginPath(); c.roundRect(o.x + 10, oy, o.w - 20, 16, 5); c.fill(); c.fillStyle = '#1b1b1b'; c.beginPath(); c.arc(o.x + 12, ch - 5, 6, 0, 7); c.arc(o.x + o.w - 12, ch - 5, 6, 0, 7); c.fill(); }
          else { c.beginPath(); c.roundRect(o.x, oy, o.w, o.h, 4); c.fill(); }
          const px = W * .2, py = ch + y;
          if (!inv && o.x < px + 14 && o.x + o.w > px - 12 && py > oy + 4) { vidas--; inv = 1.1; AE.som.ruim(); if (vidas <= 0) { g.fim(clamp(t / dur * .5, 0, .49)); return; } }
        }
        // jogador
        const px = W * .2, py = ch + y;
        if (!(inv > 0 && Math.floor(inv * 10) % 2)) {
          if (skin === 'carro') { c.fillStyle = COR.coral; c.beginPath(); c.roundRect(px - 30, py - 26, 64, 20, 7); c.fill(); c.beginPath(); c.roundRect(px - 14, py - 38, 34, 15, 6); c.fill(); c.fillStyle = '#cfe8f2'; c.fillRect(px - 8, py - 35, 22, 9); c.fillStyle = '#1b1b1b'; c.beginPath(); c.arc(px - 16, py - 5, 7, 0, 7); c.arc(px + 20, py - 5, 7, 0, 7); c.fill(); }
          else corredor(c, px, py - 14, t, skin === 'fuga' ? '#d9822b' : '#2f3e46', y < 0);
        }
        c.fillStyle = noite ? '#fff' : COR.tinta; c.font = '800 16px system-ui'; c.textAlign = 'left';
        for (let i = 0; i < 3; i++) { c.globalAlpha = i < vidas ? 1 : .25; c.beginPath(); c.arc(20 + i * 22, 24, 8, 0, 7); c.fill(); }
        c.globalAlpha = 1;
        g.info(`${Math.max(0, Math.ceil(dur - t))}s`);
        if (t >= dur + 1.5) g.fim(clamp(.55 + vidas * .15, 0, 1));
      }
    };
  },
  /* ---------------- cofre ---------------- */
  cofre(g) {
    const c = g.ctx, total = 3 + Math.round(g.dif * 3);
    let ang = 0, vel = 2.4 + g.dif * 1.6, abertas = 0, erros = 0, zona = R() * 6.28, larg = .7 - g.dif * .3, pisca = 0, msg = '';
    return {
      tecla(e) { if (e.code === 'Space') { this.toque(); e.preventDefault(); } },
      toque() {
        const d = Math.atan2(Math.sin(ang - zona), Math.cos(ang - zona));
        if (Math.abs(d) < larg / 2) { abertas++; AE.som.escolha(); pisca = .3; msg = 'Clique!'; zona = R() * 6.28; vel = -Math.sign(vel) * (Math.abs(vel) + .5); larg = Math.max(.25, larg - .05); if (abertas >= total) setTimeout(() => g.fim(clamp(1 - erros * .15, .6, 1)), 400); }
        else { erros++; AE.som.ruim(); pisca = -.3; msg = 'Alarme!'; if (erros >= 3) setTimeout(() => g.fim(clamp(abertas / total * .5, 0, .45)), 400); }
      },
      passo(dt) {
        const W = g.W(), H = g.H(), cx = W / 2, cy = H * .48, r = Math.min(W, H) * .32;
        ang += vel * dt; pisca *= .9;
        c.fillStyle = '#2b2d33'; c.fillRect(0, 0, W, H);
        c.fillStyle = '#5b6068'; c.beginPath(); c.roundRect(cx - r * 1.35, cy - r * 1.35, r * 2.7, r * 2.7, 18); c.fill();
        c.fillStyle = '#3a3e45'; c.beginPath(); c.arc(cx, cy, r * 1.08, 0, 7); c.fill();
        c.fillStyle = '#d7d9dc'; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill();
        c.strokeStyle = COR.verde; c.lineWidth = r * .22; c.beginPath(); c.arc(cx, cy, r * .82, zona - larg / 2, zona + larg / 2); c.stroke();
        c.strokeStyle = '#555'; c.lineWidth = 2; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.28; c.beginPath(); c.moveTo(cx + Math.cos(a) * r * .92, cy + Math.sin(a) * r * .92); c.lineTo(cx + Math.cos(a) * r * (i % 5 ? .97 : 1), cy + Math.sin(a) * r * (i % 5 ? .97 : 1)); c.stroke(); }
        c.strokeStyle = COR.coral; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(ang) * r * .9, cy + Math.sin(ang) * r * .9); c.stroke();
        c.fillStyle = '#2b2d33'; c.beginPath(); c.arc(cx, cy, r * .14, 0, 7); c.fill();
        if (pisca) { c.fillStyle = pisca > 0 ? 'rgba(42,157,143,.25)' : 'rgba(228,87,46,.3)'; c.fillRect(0, 0, W, H); }
        c.fillStyle = '#fff'; c.font = '800 18px system-ui'; c.textAlign = 'center';
        c.fillText(msg, cx, cy + r * 1.6);
        for (let i = 0; i < total; i++) { c.fillStyle = i < abertas ? COR.verde : '#777'; c.beginPath(); c.arc(cx - (total - 1) * 14 + i * 28, cy - r * 1.55, 9, 0, 7); c.fill(); }
        g.info(`Travas ${abertas}/${total} · Alarmes ${erros}/3`);
      }
    };
  },
  /* ---------------- prova (contas rápidas) ---------------- */
  prova(g) {
    const c = g.ctx, dur = 40, alvo = 10;
    let t = 0, feitas = 0, certas = 0, q = null, flash = 0;
    const ops = $('mOps');
    const nova = () => {
      const d = g.dif; let a, b, op, r;
      const tipo = R() < .3 + d * .4 ? (R() < .5 ? '×' : '−') : '+';
      if (tipo === '+') { a = ri(4, 20 + d * 60); b = ri(3, 20 + d * 50); r = a + b; }
      else if (tipo === '−') { a = ri(10, 30 + d * 70); b = ri(2, a - 1); r = a - b; }
      else { a = ri(2, 6 + Math.round(d * 7)); b = ri(2, 9 + Math.round(d * 4)); r = a * b; }
      const err = new Set([r]); while (err.size < 3) err.add(r + pick([-10, -2, -1, 1, 2, 3, 10, -3]));
      q = { txt: `${a} ${tipo} ${b}`, r, ops: AE.u.embaralhar([...err]) };
      ops.innerHTML = q.ops.map(v => `<button class="balao-op" data-v="${v}">${v}</button>`).join('');
      ops.querySelectorAll('button').forEach(b => b.onclick = () => { const ok = +b.dataset.v === q.r; feitas++; if (ok) { certas++; AE.som.balao(); flash = .3; } else { AE.som.ruim(); flash = -.3; } if (feitas >= alvo) { ops.innerHTML = ''; g.fim(certas / alvo); } else nova(); });
    };
    nova();
    return {
      passo(dt) {
        const W = g.W(), H = g.H(); t += dt; flash *= .9;
        c.fillStyle = COR.papel; c.fillRect(0, 0, W, H);
        c.strokeStyle = 'rgba(61,90,128,.15)'; c.lineWidth = 1; for (let y = 40; y < H; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
        c.fillStyle = COR.tinta; c.font = `900 ${Math.min(64, W / 7)}px Georgia, serif`; c.textAlign = 'center'; c.fillText(q.txt + ' = ?', W / 2, H * .34);
        if (flash) { c.fillStyle = flash > 0 ? 'rgba(42,157,143,.2)' : 'rgba(228,87,46,.2)'; c.fillRect(0, 0, W, H); }
        c.fillStyle = COR.coral; c.fillRect(0, H - 8, W * Math.max(0, 1 - t / dur), 8);
        g.info(`Questão ${feitas + 1}/${alvo} · ${Math.max(0, Math.ceil(dur - t))}s`);
        if (t >= dur) { ops.innerHTML = ''; g.fim(certas / alvo); }
      }
    };
  }
};
})();
