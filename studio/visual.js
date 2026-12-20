/* =========================================================================
   ARCÁDIA STUDIO · visual (Lighting): estilos de luz e efeitos de tela
   Usado pelo Studio (editor) e pelo motor dos jogos, para os dois mostrarem igual.
   - Estilo: Padrão, Realista, Futurista, Jogo antigo, Desenho, Terror, Pôr do sol, Noite de neon
   - Efeitos (dentro de Lighting): ColorCorrectionEffect, BlurEffect, BloomEffect,
     VignetteEffect, PixelateEffect
   ========================================================================= */
(function () {
  'use strict';
  const ASN = (window.ASN = window.ASN || {});

  /* multiplicadores de cada estilo (1 = igual ao padrão) */
  const ESTILOS = {
    'Padrão': {},
    'Realista': { exp: 0.95, sol: 1.25, hemi: 0.75, amb: 0.7, satur: 0.92, contraste: 1.08, nevoa: 0.8 },
    'Futurista': { exp: 1.1, satur: 1.25, contraste: 1.15, tint: '#cfeeff', ambiente: '#4a5cff', amb: 1.3, bloom: { i: 0.9, t: 0.55, r: 0.5 } },
    'Jogo antigo': { tone: 'none', sombras: false, sol: 0.6, hemi: 1.8, amb: 1.9, satur: 1.25, contraste: 1.06, pixel: 3, nevoa: 1.6 },
    'Desenho': { tone: 'none', satur: 1.4, contraste: 1.12, hemi: 1.3, amb: 1.2, sol: 0.9 },
    'Terror': { exp: 0.65, satur: 0.5, contraste: 1.2, sol: 0.45, hemi: 0.45, ceu: '#1b1d24', ceuForca: 0.75, nevoa: 0.3, corNevoa: '#14161c', vinheta: { i: 0.85, c: '#000000' } },
    'Pôr do sol': { tint: '#ffd2a0', corSol: '#ffb070', ceu: '#ff9f6e', ceuForca: 0.45, satur: 1.1, exp: 1.05 },
    'Noite de neon': { exp: 0.9, satur: 1.45, contraste: 1.1, ceu: '#0a0620', ceuForca: 0.85, ambiente: '#7c3aed', amb: 1.4, sol: 0.35, tint: '#ecd2ff', bloom: { i: 1.3, t: 0.45, r: 0.6 } },
  };
  ASN.ESTILOS_LUZ = ESTILOS;
  // a luz "Jogo antigo" só vale no Studio antigo (plano Desenvolvedor Pro Max)
  const estiloDe = L => { const nome = L && L.Estilo; if (nome === 'Jogo antigo' && !ASN.modoAntigo) return ESTILOS['Padrão']; return ESTILOS[nome] || ESTILOS['Padrão']; };

  /* junta os efeitos (filhos de Lighting) num só pedido de tela */
  ASN.calcularEfeitos = function (L, efeitos) {
    const E = estiloDe(L);
    const r = { bri: E.brilho || 1, con: E.contraste || 1, sat: E.satur || 1, blur: 0, tints: E.tint ? [E.tint] : [], vin: E.vinheta || null, px: E.pixel || 1, bloom: E.bloom || null };
    for (const f of efeitos || []) {
      const p = f.props || {}; if (p.Enabled === false) continue;
      if (f.ClassName === 'ColorCorrectionEffect') { r.bri *= Math.max(0, 1 + (+p.Brightness || 0)); r.con *= Math.max(0, 1 + (+p.Contrast || 0)); r.sat *= Math.max(0, 1 + (+p.Saturation || 0)); if (p.TintColor && p.TintColor.toLowerCase() !== '#ffffff') r.tints.push(p.TintColor); }
      if (f.ClassName === 'BlurEffect') r.blur += Math.max(0, +p.Size || 0) * 0.3;
      if (f.ClassName === 'BloomEffect') r.bloom = { i: Math.max(0, +p.Intensity || 0), t: Math.min(1, Math.max(0, p.Threshold ?? 0.8)), r: Math.min(1, Math.max(0, (+p.Size || 24) / 56)) };
      if (f.ClassName === 'VignetteEffect') r.vin = { i: Math.min(1, Math.max(0, p.Intensity ?? 0.5)), c: p.Color || '#000000' };
      if (f.ClassName === 'PixelateEffect') r.px = Math.max(r.px, Math.min(16, Math.max(1, Math.round(+p.PixelSize || 1))));
    }
    return r;
  };
  const hexRgb = h => { const n = parseInt(String(h || '#000000').slice(1), 16) || 0; return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };

  /* céu do Studio antigo: caixa com degradê, nuvens quadradas de dia; estrelas e lua de noite */
  const ceusAntigos = {};
  function ceuAntigo(THREE, noite) {
    const k = noite ? 'noite' : 'dia'; if (ceusAntigos[k]) return ceusAntigos[k];
    const lado = (tipo, i) => {
      const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
      if (tipo === 'cima') { g.fillStyle = noite ? '#05081a' : '#3f7fd8'; g.fillRect(0, 0, 256, 256); }
      else if (tipo === 'baixo') { g.fillStyle = noite ? '#0a0d14' : '#6d8f5a'; g.fillRect(0, 0, 256, 256); }
      else { const gr = g.createLinearGradient(0, 0, 0, 256); if (noite) { gr.addColorStop(0, '#05081a'); gr.addColorStop(0.55, '#141a3a'); gr.addColorStop(1, '#2a2f4a'); } else { gr.addColorStop(0, '#3f7fd8'); gr.addColorStop(0.55, '#8cc0f2'); gr.addColorStop(1, '#d9ecff'); } g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }
      let semente = i * 97 + (noite ? 7 : 3); const rnd = () => ((semente = (semente * 9301 + 49297) % 233280) / 233280);
      if (noite && tipo !== 'baixo') { g.fillStyle = '#fff'; for (let n = 0; n < (tipo === 'cima' ? 70 : 45); n++) { const s = rnd() < 0.15 ? 2 : 1; const y = tipo === 'cima' ? rnd() * 256 : rnd() * 150; g.fillRect(Math.floor(rnd() * 256), Math.floor(y), s, s); } }
      if (noite && tipo === 'lado' && i === 0) { g.fillStyle = '#f4f1d8'; g.fillRect(150, 44, 44, 44); g.fillStyle = '#d8d3b0'; g.fillRect(160, 54, 10, 10); g.fillRect(178, 70, 8, 8); g.fillRect(164, 74, 6, 6); }
      if (!noite && tipo === 'lado') { g.fillStyle = 'rgba(255,255,255,.95)'; for (let n = 0; n < 4; n++) { const x = Math.floor(rnd() * 220), y = 40 + Math.floor(rnd() * 70), w = 24 + Math.floor(rnd() * 40); g.fillRect(x, y, w, 10); g.fillRect(x + 6, y - 8, w - 14, 8); } }
      if (!noite && tipo === 'lado' && i === 0) { g.fillStyle = '#fff6b0'; g.fillRect(60, 30, 30, 30); }
      return c;
    };
    const t = new THREE.CubeTexture([lado('lado', 0), lado('lado', 1), lado('cima', 2), lado('baixo', 3), lado('lado', 4), lado('lado', 5)]);
    t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true;
    return (ceusAntigos[k] = t);
  }

  /* ctx: { renderer, cena, camera, hemi, amb, sol, container, pixelBase } */
  ASN.ambiente = function (THREE, ctx) {
    const { renderer, cena, hemi, amb, sol } = ctx;
    const tela = renderer.domElement, cont = ctx.container;
    if (cont && getComputedStyle(cont).position === 'static') cont.style.position = 'relative';
    const camada = cls => { const d = document.createElement('div'); d.className = cls; Object.assign(d.style, { position: 'absolute', inset: '0', pointerEvents: 'none', display: 'none', zIndex: '1' }); cont && cont.appendChild(d); return d; };
    const cTint = camada('fx-tint'), cVin = camada('fx-vinheta');
    cTint.style.mixBlendMode = 'multiply';
    let composer = null, passoBloom = null, carregando = false, bloomAtual = null, pixelAtual = 1;
    const pixelBase = () => (typeof ctx.pixelBase === 'function' ? ctx.pixelBase() : ctx.pixelBase) || Math.min(devicePixelRatio || 1, 2);
    const tam = new THREE.Vector2();

    async function prepararBloom() {
      if (composer || carregando) return; carregando = true;
      try {
        const [{ EffectComposer }, { RenderPass }, { UnrealBloomPass }, { OutputPass }] = await Promise.all([
          import('three/addons/postprocessing/EffectComposer.js'), import('three/addons/postprocessing/RenderPass.js'),
          import('three/addons/postprocessing/UnrealBloomPass.js'), import('three/addons/postprocessing/OutputPass.js')]);
        renderer.getSize(tam);
        composer = new EffectComposer(renderer); composer.addPass(new RenderPass(cena, ctx.camera));
        passoBloom = new UnrealBloomPass(new THREE.Vector2(tam.x, tam.y), 1, 0.5, 0.8); composer.addPass(passoBloom);
        composer.addPass(new OutputPass());
        composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(tam.x, tam.y);
        ajustarBloom();
      } catch (e) { console.warn('Bloom indisponível:', e); }
      carregando = false;
    }
    function ajustarBloom() { if (!passoBloom || !bloomAtual) return; passoBloom.strength = bloomAtual.i; passoBloom.threshold = bloomAtual.t; passoBloom.radius = bloomAtual.r; }
    function ajustarPixel(px) {
      if (px === pixelAtual && !ajustarPixel.forcar) return; pixelAtual = px; ajustarPixel.forcar = false;
      renderer.getSize(tam); renderer.setPixelRatio(pixelBase() / px); renderer.setSize(tam.x, tam.y, false);
      tela.style.imageRendering = px > 1 ? 'pixelated' : '';
      if (composer) { composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(tam.x, tam.y); }
    }

    /* Lighting → luzes, céu, neblina e efeitos. op.editor deixa a neblina mais longe para editar melhor */
    function aplicar(L, efeitos, op = {}) {
      L = L || {};
      const E = estiloDe(L);
      const h = (((+L.ClockTime || 0) % 24) + 24) % 24;
      const ang = (h - 6) / 12 * Math.PI; // 6h nasce, 18h se põe
      const dia = Math.max(0, Math.sin(ang));
      const ceu = new THREE.Color(L.SkyColor || '#8ec5ff');
      if (E.ceu) ceu.lerp(new THREE.Color(E.ceu), E.ceuForca ?? 1);
      const corCeu = new THREE.Color('#0b1026').lerp(ceu, Math.min(1, dia * 1.6 + 0.05));
      if (h > 5 && h < 7.5 || h > 16.5 && h < 19) corCeu.lerp(new THREE.Color('#ff9a62'), 0.35 * (1 - Math.abs(dia - 0.25) * 2));
      cena.background = ASN.modoAntigo ? ceuAntigo(THREE, dia < 0.12) : corCeu;
      const fim = Math.max(1, +L.FogEnd || 900) * (E.nevoa || 1), ini = Math.min(fim - 0.5, Math.max(0, (L.FogStart ?? (+L.FogEnd || 900) * 0.25)) * (E.nevoa || 1));
      const corNevoa = new THREE.Color(E.corNevoa || L.FogColor || '#c9dcf0').lerp(corCeu, E.corNevoa ? 0.2 : 0.5);
      cena.fog = new THREE.Fog(corNevoa, op.editor ? ini * 1.5 : ini, op.editor ? fim * 1.5 : fim);
      sol.intensity = (L.Brightness ?? 2) * (0.15 + dia * 1.05) * (E.sol ?? 1);
      sol.color.set(E.corSol || '#ffffff');
      sol.castShadow = L.GlobalShadows !== false && E.sombras !== false;
      hemi.intensity = (0.3 + dia * 0.7) * (E.hemi ?? 1);
      amb.color.set(L.Ambient || '#7a8090'); if (E.ambiente) amb.color.lerp(new THREE.Color(E.ambiente), 0.5);
      amb.intensity = (0.35 + (1 - dia) * 0.2) * (E.amb ?? 1);
      sol.userData.dir = new THREE.Vector3(Math.cos(ang) * 0.8, Math.max(0.15, Math.sin(ang)), 0.45).normalize();
      renderer.toneMapping = E.tone === 'none' ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = (E.exp ?? 1.05) * Math.pow(2, Math.max(-3, Math.min(3, +L.ExposureCompensation || 0)));
      // efeitos de tela
      const f = ASN.calcularEfeitos(L, efeitos);
      const filtro = [];
      if (Math.abs(f.bri - 1) > 0.001) filtro.push(`brightness(${f.bri.toFixed(3)})`);
      if (Math.abs(f.con - 1) > 0.001) filtro.push(`contrast(${f.con.toFixed(3)})`);
      if (Math.abs(f.sat - 1) > 0.001) filtro.push(`saturate(${f.sat.toFixed(3)})`);
      if (f.blur > 0.05) filtro.push(`blur(${f.blur.toFixed(1)}px)`);
      tela.style.filter = filtro.join(' ');
      if (f.tints.length) { const c = f.tints.map(hexRgb).reduce((a, b) => a.map((v, i) => v * b[i] / 255), [255, 255, 255]); cTint.style.background = `rgb(${c.map(Math.round).join(',')})`; cTint.style.display = 'block'; } else cTint.style.display = 'none';
      if (f.vin && f.vin.i > 0) { const [r, g, b] = hexRgb(f.vin.c); cVin.style.background = `radial-gradient(ellipse at center, rgba(${r},${g},${b},0) ${Math.round(70 - f.vin.i * 35)}%, rgba(${r},${g},${b},${Math.min(1, 0.35 + f.vin.i * 0.65).toFixed(2)}) 100%)`; cVin.style.display = 'block'; } else cVin.style.display = 'none';
      ajustarPixel(f.px);
      bloomAtual = f.bloom && f.bloom.i > 0 ? f.bloom : null;
      if (bloomAtual) { if (!composer) prepararBloom(); else ajustarBloom(); }
      return f;
    }
    return {
      aplicar,
      render(camera) { if (bloomAtual && composer) composer.render(); else renderer.render(cena, camera); },
      redimensionar(w, h) { if (composer) { composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(w, h); } if (passoBloom) passoBloom.resolution.set(w, h); },
      repixelar() { ajustarPixel.forcar = true; ajustarPixel(pixelAtual); },
      get pixel() { return pixelAtual; },
    };
  };
})();
