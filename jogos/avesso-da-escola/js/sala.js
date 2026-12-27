/* Sala: abre um minijogo, cuida do palco, do toque, da dica, da vitória e da derrota */
(function () {
'use strict';
const AV = window.AV, T = AV.T, { $, cria } = AV; const S = AV.som;
const raiz = $('#sala'); let J = null, atual = null;
AV.sessao = () => J;
const lampadas = (id, nv) => { const l = AV.luzes(id); let s = ''; for (let i = 0; i < 4; i++) s += `<button class="lamp${i < l ? ' on' : ''}${i === nv ? ' aqui' : ''}" data-nv="${i}" ${i > l ? 'disabled' : ''} aria-label="Nível ${i + 1}${i < l ? ', vencido' : i > l ? ', fechado' : ''}"></button>`; return s; };
const fecha = () => { if (!J) return; J.vivo = false; cancelAnimationFrame(J.raf); for (const t of J.tempos) clearTimeout(t); removeEventListener('resize', J.mede); if (J.acaba) J.acaba(); J = null; };
AV.sai = () => { fecha(); raiz.hidden = true; raiz.innerHTML = ''; document.body.classList.remove('emsala'); S.baixinho(false); if (AV.voltou) AV.voltou(atual); };
AV.entra = (id, nv) => {
  const s = AV.salas[id]; if (!s) return; if (nv == null) nv = Math.min(3, AV.luzes(id)); fecha(); atual = id; const cor = AV.ANDARES[s.andar - 1], N = s.niveis[nv];
  raiz.hidden = false; document.body.classList.add('emsala'); S.baixinho(true); S.andar(s.andar - 1);
  for (const q of 'peabc') raiz.style.setProperty('--' + q, q === 'a' && cor.ui || cor[q]);
  raiz.innerHTML = `<header class="topo"><button class="sai" aria-label="Voltar ao prédio"><svg viewBox="0 0 24 24" width="26" height="26"><path d="M14.5 4 6 12l8.5 8" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="square"/></svg></button><div class="tit"><b>${s.nome}</b><span class="lamps">${lampadas(id, nv)}</span></div><button class="dica">Dica</button></header><p class="meta"></p><div class="palco"><canvas></canvas></div><p class="diz" role="status"></p><footer class="pe"></footer>`;
  const palco = $('.palco', raiz), cv = $('canvas', palco), ctx = cv.getContext('2d');
  J = { id, sala: s, nv, N, cor, palco, cv, ctx, k: null, pe: $('.pe', raiz), w: 0, h: 0, t: 0, vivo: true, tempos: [], acabou: false, est: {} };
  const eu = J;
  Object.assign(J, {
    mede() { const z = Math.min(AV.nitidez || 3, devicePixelRatio || 1), w = palco.clientWidth, h = palco.clientHeight; if (!w || !h) return; eu.w = w; eu.h = h; eu.z = z; cv.width = Math.round(w * z); cv.height = Math.round(h * z); ctx.setTransform(z, 0, 0, z, 0, 0); eu.k = T.lapis(ctx); eu.fundoCv = null; if (eu.aoMedir) eu.aoMedir(); },
    fundo(fn) { eu.fundoFn = fn; eu.fundoCv = null; },
    diz(t, tipo) { const d = $('.diz', raiz); d.innerHTML = t || ''; d.dataset.tipo = tipo || ''; },
    meta(t) { $('.meta', raiz).innerHTML = t; },
    depois(ms, fn) { const t = setTimeout(() => { if (eu.vivo) fn(); }, ms); eu.tempos.push(t); return t; },
    linha(cls) { const l = cria('div', 'lin ' + (cls || '')); eu.pe.append(l); return l; },
    bt(txt, fn, cls, onde) { const b = cria('button', 'bt ' + (cls || ''), txt); b.onclick = () => { if (!eu.vivo || eu.acabou && !b.dataset.sempre) return; fn(b); }; (onde || eu.pe).append(b); return b; },
    toque(o) { let id0 = null; const p = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      cv.onpointerdown = e => { if (id0 !== null || eu.acabou) return; e.preventDefault(); S.abre(); id0 = e.pointerId; try { cv.setPointerCapture(id0); } catch (x) {} const [x, y] = p(e); if (o.ini) o.ini(x, y, e); };
      cv.onpointermove = e => { const [x, y] = p(e); if (e.pointerId === id0) { if (o.move) o.move(x, y, e); } else if (id0 === null && o.paira) o.paira(x, y); };
      cv.onpointerup = cv.onpointercancel = e => { if (e.pointerId !== id0) return; id0 = null; const [x, y] = p(e); if (o.fim && !eu.acabou) o.fim(x, y, e); }; },
    vence(txt) { if (eu.acabou || !eu.vivo) return; eu.acabou = true; const nova = AV.acende(id, nv); AV.D.tent[id + nv] = 0; eu.depois(eu.espera == null ? 650 : eu.espera, () => fim(true, txt, nova)); S.venceu(); },
    perde(txt) { if (eu.acabou || !eu.vivo) return; eu.acabou = true; AV.D.tent[id + nv] = (AV.D.tent[id + nv] | 0) + 1; AV.salvar(); eu.depois(eu.espera == null ? 500 : eu.espera, () => fim(false, txt)); S.erro(); },
    refaz() { AV.entra(id, nv); }
  });
  $('.sai', raiz).onclick = () => { S.toque(); AV.sai(); };
  $('.dica', raiz).onclick = () => { S.papel(); dica(); };
  $('.lamps', raiz).onclick = e => { const b = e.target.closest('[data-nv]'); if (b && !b.disabled) { S.toque(); AV.entra(id, +b.dataset.nv); } };
  J.meta(N.meta); J.mede(); addEventListener('resize', J.mede);
  s.joga(J, nv, N); J.mede();
  /* aparelho lento: baixa a nitidez em vez de travar */
  let ult = performance.now(), nq = 0, sq = 0; const passo = a => { if (!eu.vivo) return; eu.raf = requestAnimationFrame(passo); const bruto = a - ult, dt = Math.min(.05, bruto / 1000); ult = a; if (++nq > 6 && bruto < 400) sq += bruto; if (nq === 30) { if (sq / 24 > 45 && eu.z > 1) { AV.nitidez = Math.max(1, eu.z * .7); eu.mede(); } nq = sq = 0; } eu.t += dt; if (!eu.w) return;
    ctx.clearRect(0, 0, eu.w, eu.h); if (!eu.fundoCv) { const c = eu.fundoCv = T.tela(eu.w * eu.z, eu.h * eu.z), g = c.getContext('2d'); g.scale(eu.z, eu.z); const k = T.lapis(g); g.fillStyle = cor.p; g.fillRect(0, 0, eu.w, eu.h); if (eu.fundoFn) eu.fundoFn(k, eu.w, eu.h); else AV.parede(k, eu.w, eu.h, cor); T.imprime(c, .8, eu.z); }
    ctx.drawImage(eu.fundoCv, 0, 0, eu.w, eu.h); if (eu.desenha) eu.desenha(eu.k, dt, eu.t); };
  J.raf = requestAnimationFrame(passo);
  if (!AV.luzes(id) && nv === 0 && !AV.D.tent[id + 'v']) { AV.D.tent[id + 'v'] = 1; AV.salvar(); apresenta(s); }
};
AV.parede = (k, w, h, cor) => { const d = `M0 0H${w}V${h}H0Z`; k.seca(d, T.mix(cor.p, cor.e, .16), 90, 9, .55); k.r(0, h - 16, w, 16, T.mix(cor.p, cor.e, .42)); };
/* folhas que sobem de baixo */
const folha = (cls, html) => { const f = cria('div', 'aba ' + cls), c = cria('div', 'cartao', html); f.append(c); raiz.append(f); const b = c.querySelector('button.pri') || c.querySelector('button'); if (b) b.focus({ preventScroll: true }); return f; };
const tatu = (pose, w) => { const c = T.figura('cavaco-' + pose, w, w, (k) => k.em(w / 2, w / 2, w / 100, () => AV.cavaco(k, pose))); const v = T.tela(c.width, c.height); v.getContext('2d').drawImage(c, 0, 0); v.style.width = v.style.height = w + 'px'; v.className = 'tatu'; v.setAttribute('aria-hidden', 'true'); return v; };
AV.tatu = tatu;
AV.fichaHtml = f => { const F = AV.FICHAS[f]; if (!F) return ''; const fo = AV.FONTES[F[2]]; return `<div class="ficha" data-tipo="${F[0]}"><i>${{ f: 'Fato', h: 'Hipótese', c: 'Curiosidade' }[F[0]]}</i><p>${F[1]}</p>${fo ? `<small>Fonte: ${fo[1] ? `<a href="${fo[1]}" target="_blank" rel="noopener">${fo[0]}</a>` : fo[0]}</small>` : ''}</div>`; };
const apresenta = s => { const f = folha('meio', `<h2>${s.nome}</h2><p>${s.sobre}</p><div class="bts"><button class="bt pri">Começar</button></div>`); $('.cartao', f).prepend(tatu('oi', 92)); $('.pri', f).onclick = () => { S.toque(); f.remove(); }; };
const fim = (ok, txt, nova) => {
  const { id, nv, N, sala } = J; let h;
  if (ok) { const gf = AV.guardaFicha(N.ficha), l = $('.lamps', raiz); if (l) l.innerHTML = lampadas(id, nv); if (nova) S.lampada();
    h = `<h2>${nova ? ['Primeira lâmpada', 'Segunda lâmpada', 'Terceira lâmpada', 'Sala toda acesa'][nv] : 'Venceu de novo'}</h2><p>${txt || ''}</p>${AV.fichaHtml(N.ficha)}<div class="bts">${nv < 3 ? '<button class="bt pri" data-a="prox">Próximo nível</button>' : '<button class="bt pri" data-a="sai">Voltar ao prédio</button>'}<button class="bt" data-a="${nv < 3 ? 'sai' : 'de'}">${nv < 3 ? 'Voltar ao prédio' : 'Jogar de novo'}</button></div>`;
  } else { const q = AV.D.tent[id + nv] | 0; h = `<h2>Ainda não</h2><p>${txt || ''}</p><div class="bts"><button class="bt pri" data-a="de">Tentar de novo</button>${q > 1 ? '<button class="bt" data-a="dica">Ver dica</button>' : '<button class="bt" data-a="sai">Sair</button>'}</div>`; }
  const f = folha(ok ? 'ok' : 'nao', h); $('.cartao', f).prepend(tatu(ok ? 'viva' : 'ops', 84));
  f.onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; S.toque(); const a = b.dataset.a; if (a === 'prox') AV.entra(id, nv + 1); else if (a === 'de') AV.entra(id, nv); else if (a === 'dica') { AV.entra(id, nv); dica(); } else AV.sai(); };
};
const dica = () => { if (!J || $('.aba', raiz)) return; const { id, nv, N } = J, ch = id + nv + 'd', d = N.dica || []; let i = Math.min(d.length - 1, AV.D.tent[ch] | 0);
  const f = folha('meio', ''); const mostra = () => { $('.cartao', f).innerHTML = `<h2>Dica ${i + 1} de ${d.length}</h2><p>${d[i]}</p><div class="bts"><button class="bt pri" data-a="ok">Entendi</button>${i < d.length - 1 ? '<button class="bt" data-a="mais">Mais uma</button>' : ''}</div>`; $('.cartao', f).prepend(tatu('pensa', 84)); }; mostra();
  f.onclick = e => { const b = e.target.closest('[data-a]'); if (!b && e.target !== f) return; S.papel(); if (b && b.dataset.a === 'mais') { i++; AV.D.tent[ch] = i; AV.salvar(); mostra(); } else f.remove(); }; };
AV.dicaAberta = dica;
})();
