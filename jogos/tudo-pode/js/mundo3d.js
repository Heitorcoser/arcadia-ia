/* =========================================================================
   TUDO PODE · modo 3D: a mesma cidade, vista em 3D com câmera atrás
   A simulação continua a mesma do 2D (x → X, y → Z); aqui só desenhamos.
   ========================================================================= */
'use strict';
(function () {
const { clamp, lerp, dist } = TP.util;
const K = 1 / 16;                 // 16 px do mundo 2D = 1 metro
const CARRO_ESC = 1.35;           // carros um pouco maiores que a área de colisão
const URL3D = 'https://unpkg.com/three@0.160.0/build/three.module.js';
const CHAVE = 'tudo-pode:visao';
const fino = matchMedia('(pointer:fine)').matches;
let THREE = null, carregando = null, ren = null, cv3 = null, cena = null, cam3 = null, sol = null, hemi = null;
let mundo = null, montadoPara = -1, geracao = 0;
const gerarOrig = TP.gerarCidade; TP.gerarCidade = function () { const r = gerarOrig.apply(this, arguments); geracao++; return r; };
let yaw = Math.PI / 2, pitch = .28, distCam = 6.4, ultimoArraste = -9, tempoAtual = 0;
TP.camYaw = null; TP.modo3D = false;
TP.olhar3D = (a, p, d) => { yaw = a; if (p != null) pitch = p; if (d != null) distCam = d; ultimoArraste = tempoAtual; };

TP.preferir3D = () => { try { return localStorage.getItem(CHAVE) === '3d'; } catch (e) { return false; } };
TP.tem3D = () => !!window.WebGLRenderingContext;

/* ---------------- liga / desliga ---------------- */
TP.ligar3D = async function (on) {
  try { localStorage.setItem(CHAVE, on ? '3d' : '2d'); } catch (e) { }
  if (!on) { TP.modo3D = false; TP.camYaw = null; if (cv3) cv3.style.display = 'none'; return true; }
  try {
    if (!TP.tem3D()) throw new Error('sem WebGL');
    if (!THREE) THREE = await (carregando || (carregando = import(URL3D)));
    if (!ren) criarRenderer();
    cv3.style.display = 'block';
    yaw = TP.jogador.carro ? TP.jogador.carro.ang : -Math.PI / 2;
    const J = TP.jogador; cam3.position.set(J.x * K - Math.cos(yaw) * 6, 3, J.y * K - Math.sin(yaw) * 6);
    TP.modo3D = true; TP.camYaw = yaw;
    return true;
  } catch (e) {
    console.error(e); carregando = null; TP.modo3D = false; TP.camYaw = null; if (cv3) cv3.style.display = 'none';
    try { localStorage.setItem(CHAVE, '2d'); } catch (er) { }
    TP.msg('⚠️ Não deu para abrir o 3D neste aparelho. Continuando em 2D.', 'ruim');
    return false;
  }
};

function criarRenderer() {
  cv3 = document.createElement('canvas'); cv3.id = 'c3d';
  cv3.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;display:block';
  const c2 = $('c'); c2.parentNode.insertBefore(cv3, c2);
  ren = new THREE.WebGLRenderer({ canvas: cv3, antialias: fino, powerPreference: 'high-performance' });
  ren.outputColorSpace = THREE.SRGBColorSpace;
  ren.toneMapping = THREE.ACESFilmicToneMapping; ren.toneMappingExposure = 1.05;
  ren.shadowMap.enabled = fino; ren.shadowMap.type = THREE.PCFSoftShadowMap;
  cena = new THREE.Scene();
  cam3 = new THREE.PerspectiveCamera(60, 1, .1, 420);
  hemi = new THREE.HemisphereLight(0xcfe6ff, 0x4d5a3a, 1.1); cena.add(hemi);
  sol = new THREE.DirectionalLight(0xfff1d6, 2.4); cena.add(sol); cena.add(sol.target);
  if (fino) { sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); const sc = sol.shadow.camera; sc.left = -38; sc.right = 38; sc.top = 38; sc.bottom = -38; sc.near = 1; sc.far = 160; sol.shadow.bias = -.0006; sol.shadow.normalBias = .03; }
  cena.fog = new THREE.Fog(0x9fd0ff, 70, 230);
  ajustar(); addEventListener('resize', ajustar);
  // arrastar a tela gira a câmera (mouse no PC, dedo no celular)
  const c = $('c'); let ar = null;
  c.addEventListener('pointerdown', e => { if (!TP.modo3D) return; ar = { x: e.clientX, y: e.clientY, id: e.pointerId }; try { c.setPointerCapture(e.pointerId); } catch (er) { } });
  c.addEventListener('pointermove', e => {
    if (!TP.modo3D || !ar || ar.id !== e.pointerId) return;
    const dx = e.clientX - ar.x, dy = e.clientY - ar.y; ar.x = e.clientX; ar.y = e.clientY;
    yaw += dx * (e.pointerType === 'touch' ? .009 : .006); pitch = clamp(pitch + dy * .004, .05, 1.1); ultimoArraste = tempoAtual;
  });
  const solta = () => { ar = null; }; c.addEventListener('pointerup', solta); c.addEventListener('pointercancel', solta);
  c.addEventListener('wheel', e => { if (!TP.modo3D) return; distCam = clamp(distCam + e.deltaY * .01, 3.5, 14); }, { passive: true });
}
function ajustar() {
  if (!ren) return;
  const dpr = Math.min(window.devicePixelRatio || 1, fino ? 1.75 : 1.35);
  ren.setPixelRatio(dpr); ren.setSize(innerWidth, innerHeight, false);
  cam3.aspect = innerWidth / Math.max(1, innerHeight); cam3.fov = innerWidth < innerHeight ? 72 : 60; cam3.updateProjectionMatrix();
}

/* ---------------- ajudantes de geometria ---------------- */
const tmp = () => new THREE.Object3D();
const corCache = new Map();
function cor(hex) { let c = corCache.get(hex); if (!c) { c = new THREE.Color(hex); corCache.set(hex, c); } return c; }
// prepara uma peça: posição/rotação/escala e uma cor gravada nos vértices
function peca(geo, hex, px = 0, py = 0, pz = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  let gg = geo.index ? geo.toNonIndexed() : geo.clone();
  const o = tmp(); o.position.set(px, py, pz); o.rotation.set(rx, ry, rz); o.scale.set(sx, sy, sz); o.updateMatrix();
  gg.applyMatrix4(o.matrix);
  const c = cor(hex), n = gg.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  gg.setAttribute('color', new THREE.BufferAttribute(a, 3));
  if (gg.attributes.uv) gg.deleteAttribute('uv');
  return gg;
}
// junta várias peças numa geometria só (uma chamada de desenho)
function juntar(lista) {
  let n = 0; for (const gg of lista) n += gg.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
  for (const gg of lista) { pos.set(gg.attributes.position.array, o * 3); nor.set(gg.attributes.normal.array, o * 3); col.set(gg.attributes.color.array, o * 3); o += gg.attributes.position.count; gg.dispose(); }
  const r = new THREE.BufferGeometry();
  r.setAttribute('position', new THREE.BufferAttribute(pos, 3)); r.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); r.setAttribute('color', new THREE.BufferAttribute(col, 3));
  r.computeBoundingSphere(); return r;
}
let G = null; // geometrias base reaproveitadas
function bases() {
  if (G) return G;
  G = {
    caixa: new THREE.BoxGeometry(1, 1, 1),
    cil: new THREE.CylinderGeometry(1, 1, 1, 12),
    cil6: new THREE.CylinderGeometry(1, 1, 1, 7),
    esf: new THREE.SphereGeometry(1, 16, 12),
    esfP: new THREE.SphereGeometry(1, 10, 8),
    copa: new THREE.IcosahedronGeometry(1, 1),
    disco: new THREE.CircleGeometry(1, 24),
    tronco: (rt, rb, h, s = 12) => new THREE.CylinderGeometry(rt, rb, h, s),
    calota: (r, ate) => new THREE.SphereGeometry(r, 18, 10, 0, Math.PI * 2, 0, ate)
  };
  return G;
}

/* ---------------- materiais ---------------- */
let M = null;
function materiais() {
  if (M) return M;
  M = {
    gente: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .78 }),
    fantasma: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, transparent: true, opacity: .45, depthWrite: false }),
    carro: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .38, metalness: .15 }),
    coisas: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85 }),
    copas: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, flatShading: true }),
    lampada: new THREE.MeshStandardMaterial({ color: 0xfff3c4, emissive: 0xffe08a, emissiveIntensity: 0 }),
    farol: new THREE.MeshStandardMaterial({ color: 0xfff8dd, emissive: 0xfff3c0, emissiveIntensity: .2 }),
    lanterna: new THREE.MeshStandardMaterial({ color: 0xb91c1c, emissive: 0xff2020, emissiveIntensity: .25 }),
    sirVerm: new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xff2a2a, emissiveIntensity: 2 }),
    sirAzul: new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x2a6bff, emissiveIntensity: 2 }),
    agua: new THREE.MeshStandardMaterial({ color: 0x2f7fc1, roughness: .08, metalness: .35, transparent: true, opacity: .88 }),
    poca: new THREE.MeshBasicMaterial({ map: texPoca(), color: 0xffd98a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }),
    farolPoca: new THREE.MeshBasicMaterial({ map: texPoca(), color: 0xfff1c0, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }),
    sombra: new THREE.MeshBasicMaterial({ map: texPoca(), color: 0x000000, transparent: true, opacity: .32, depthWrite: false }),
    alvo: new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: .55, depthWrite: false, side: THREE.DoubleSide }),
    feixe: new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: .22, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })
  };
  return M;
}
function texPoca() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.55, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* ---------------- gente ---------------- */
const tomC = (hex, k) => TP.tom ? TP.tom(hex, k) : hex;
function figura(o) {
  bases(); materiais();
  const pele = o.pele || '#e0a77a', roupa = o.roupa || '#3b82f6', calca = o.calca || '#2c3e66', sapato = o.sapato || '#1c1c22', cab = o.cabelo || '#2b1a10';
  const grupo = new THREE.Group();
  const mat = o.fantasma ? M.fantasma : M.gente;
  // corpo: quadril, tronco com ombros, pescoço, cabeça, rosto e cabelo
  const p = [];
  p.push(peca(G.tronco(.17, .16, .2, 14), calca, 0, .92, 0, 0, 0, 0, 1, 1, .68));
  p.push(peca(G.tronco(.168, .168, .05, 14), tomC(calca, -.4), 0, 1.0, 0, 0, 0, 0, 1, 1, .7));
  p.push(peca(G.tronco(.215, .17, .48, 16), roupa, 0, 1.25, 0, 0, 0, 0, 1, 1, .62));
  p.push(peca(G.calota(.215, Math.PI / 2), roupa, 0, 1.49, 0, 0, 0, 0, 1, .42, .62));
  if (o.estampa) p.push(peca(G.caixa, o.estampa, .07, 1.36, .128, 0, 0, 0, .06, .05, .01));
  p.push(peca(G.tronco(.052, .058, .12, 10), pele, 0, 1.56, 0));
  p.push(peca(G.esf, pele, 0, 1.675, .005, 0, 0, 0, .104, .122, .114));      // cabeça (oval, não bola)
  p.push(peca(G.esf, pele, 0, 1.612, .022, 0, 0, 0, .078, .055, .08));            // queixo e mandíbula
  for (const s of [-1, 1]) {
    p.push(peca(G.esfP, pele, s * .108, 1.67, -.005, 0, 0, 0, .022, .034, .02));  // orelhas
    p.push(peca(G.esfP, '#f5f5f5', s * .041, 1.69, .1, 0, 0, 0, .019, .014, .01)); // olhos
    p.push(peca(G.esfP, '#1a1410', s * .041, 1.69, .109, 0, 0, 0, .01, .011, .006));
    p.push(peca(G.caixa, tomC(cab, -.1), s * .043, 1.718, .104, 0, 0, s * -.08, .034, .007, .01)); // sobrancelhas
  }
  p.push(peca(G.caixa, tomC(pele, -.08), 0, 1.655, .118, -.25, 0, 0, .022, .045, .03)); // nariz
  p.push(peca(G.caixa, '#9a4a43', 0, 1.615, .108, 0, 0, 0, .04, .008, .01));          // boca
  if (o.oculos) { for (const s of [-1, 1]) { p.push(peca(G.caixa, '#111', s * .043, 1.69, .121, 0, 0, 0, .062, .042, .008)); p.push(peca(G.caixa, '#2b3a4a', s * .043, 1.69, .124, 0, 0, 0, .05, .032, .006)); p.push(peca(G.caixa, '#111', s * .1, 1.695, .07, 0, 0, 0, .006, .01, .1)); } p.push(peca(G.caixa, '#111', 0, 1.695, .122, 0, 0, 0, .03, .008, .006)); }
  cabelo3D(p, o.estilo || 'curto', cab);
  if (o.chapeu) chapeu3D(p, o.chapeu);
  const corpo = new THREE.Mesh(juntar(p), mat); corpo.castShadow = true; grupo.add(corpo);
  // pernas e braços com articulação (para andar)
  const membro = (lista, x, y) => { const piv = new THREE.Group(); piv.position.set(x, y, 0); const m = new THREE.Mesh(juntar(lista), mat); m.castShadow = true; piv.add(m); grupo.add(piv); return piv; };
  const perna = s => membro([
    peca(G.tronco(.082, .068, .44, 10), calca, 0, -.22, 0),
    peca(G.tronco(.068, .056, .42, 10), calca, 0, -.62, 0),
    peca(G.caixa, sapato, 0, -.84, .035, 0, 0, 0, .11, .075, .25),
    peca(G.esfP, sapato, 0, -.84, .15, 0, 0, 0, .055, .037, .045)
  ], s * .092, .88);
  const braco = s => membro([
    peca(G.esfP, roupa, 0, 0, 0, 0, 0, 0, .075, .075, .075),
    peca(G.tronco(.064, .055, .3, 10), roupa, 0, -.15, 0),
    peca(G.tronco(.05, .042, .27, 10), pele, 0, -.43, 0),
    peca(G.esfP, pele, 0, -.6, .01, 0, 0, 0, .048, .058, .035)
  ], s * .235, 1.42);
  const fig = { grupo, corpo, pe: perna(-1), pd: perna(1), be: braco(-1), bd: braco(1), anda: 0 };
  fig.be.rotation.z = -.07; fig.bd.rotation.z = .07;
  const sb = new THREE.Mesh(G.disco, M.sombra); sb.rotation.x = -Math.PI / 2; sb.position.y = .02; sb.scale.set(.42, .42, 1); grupo.add(sb); fig.sombra = sb;
  return fig;
}
function cabelo3D(p, estilo, c) {
  const esc = tomC(c, -.15);
  if (estilo === 'careca') return;
  const capa = (r, ate, inc = -.32) => p.push(peca(G.calota(r + .008, ate), c, 0, 1.684, -.01, inc, 0, 0, 1.02, 1.13, 1.06));
  if (estilo === 'curto') { capa(.118, 1.5); p.push(peca(G.caixa, esc, 0, 1.73, .1, .5, 0, 0, .19, .03, .04)); }
  else if (estilo === 'longo') { capa(.12, 1.65); p.push(peca(G.caixa, c, 0, 1.55, -.07, .08, 0, 0, .23, .3, .07)); for (const s of [-1, 1]) p.push(peca(G.caixa, c, s * .105, 1.6, .02, 0, 0, s * .06, .035, .22, .09)); }
  else if (estilo === 'rabo') { capa(.12, 1.55); p.push(peca(G.tronco(.035, .022, .22, 8), c, 0, 1.6, -.15, -.5, 0, 0)); p.push(peca(G.esfP, esc, 0, 1.69, -.12, 0, 0, 0, .04, .04, .04)); }
  else if (estilo === 'coque') { capa(.12, 1.55); p.push(peca(G.esfP, c, 0, 1.79, -.07, 0, 0, 0, .065, .06, .065)); }
  else if (estilo === 'cacheado') { capa(.13, 1.7); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; p.push(peca(G.copa, c, Math.cos(a) * .1, 1.7 + Math.sin(i * 1.7) * .05, Math.sin(a) * .1 - .02, 0, 0, 0, .055, .055, .055)); } }
  else if (estilo === 'moicano') { capa(.112, 1.2, -.2); p.push(peca(G.caixa, c, 0, 1.79, -.01, 0, 0, 0, .04, .08, .24)); }
  else capa(.118, 1.5);
}
function chapeu3D(p, tipo) {
  if (tipo === 'bone') { p.push(peca(G.calota(.124, 1.45), '#ef4444', 0, 1.7, -.01, -.15)); p.push(peca(G.caixa, '#b91c1c', 0, 1.735, .14, .12, 0, 0, .2, .015, .13)); }
  else if (tipo === 'cartola') { p.push(peca(G.tronco(.16, .16, .015, 18), '#111', 0, 1.765, 0)); p.push(peca(G.tronco(.1, .1, .2, 18), '#111', 0, 1.87, 0)); p.push(peca(G.tronco(.102, .102, .035, 18), '#b91c1c', 0, 1.79, 0)); }
  else if (tipo === 'gorro') { p.push(peca(G.calota(.13, 1.5), '#7c3aed', 0, 1.69, -.01, -.2)); p.push(peca(G.esfP, '#f5f5f5', 0, 1.83, -.03, 0, 0, 0, .045, .045, .045)); }
  else if (tipo === 'policia') { p.push(peca(G.tronco(.125, .12, .09, 16), '#172554', 0, 1.77, 0)); p.push(peca(G.caixa, '#0b1020', 0, 1.735, .12, .15, 0, 0, .2, .015, .1)); p.push(peca(G.caixa, '#facc15', 0, 1.775, .122, 0, 0, 0, .04, .04, .01)); }
  else if (tipo === 'coroa') { for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; p.push(peca(G.caixa, '#facc15', Math.cos(a) * .09, 1.8, Math.sin(a) * .09, 0, -a, 0, .05, .08, .02)); } }
  else { p.push(peca(G.calota(.124, 1.45), '#64748b', 0, 1.7, -.01, -.15)); }
}
function pato3D() {
  bases(); materiais();
  const p = [peca(G.esf, '#fde047', 0, .38, 0, 0, 0, 0, .3, .26, .38), peca(G.esf, '#fde047', 0, .72, .22, 0, 0, 0, .17, .17, .17),
    peca(G.caixa, '#f97316', 0, .7, .42, 0, 0, 0, .14, .05, .14), peca(G.esfP, '#111', .08, .78, .36, 0, 0, 0, .025, .025, .02), peca(G.esfP, '#111', -.08, .78, .36, 0, 0, 0, .025, .025, .02),
    peca(G.esf, '#facc15', .28, .42, -.04, 0, 0, 0, .06, .16, .24), peca(G.esf, '#facc15', -.28, .42, -.04, 0, 0, 0, .06, .16, .24), peca(G.caixa, '#f97316', 0, .05, .05, 0, 0, 0, .28, .03, .2)];
  const g = new THREE.Group(); const m = new THREE.Mesh(juntar(p), M.gente); m.castShadow = true; g.add(m); return g;
}
function animarFigura(f, o, dt) {
  const passo = Math.sin(o.anda || 0), dz = o.danca ? Math.sin(o.danca) : 0;
  const k = o.caido ? 0 : 1;
  f.pe.rotation.x = passo * .55 * k; f.pd.rotation.x = -passo * .55 * k;
  f.be.rotation.x = -passo * .45 * k; f.bd.rotation.x = passo * .45 * k;
  if (o.danca) { f.be.rotation.z = -1.2 - dz * .9; f.bd.rotation.z = 1.2 - dz * .9; f.corpo.position.y = Math.abs(dz) * .06; }
  else { f.be.rotation.z = -.07; f.bd.rotation.z = .07; f.corpo.position.y = Math.abs(passo) * .025 * k; }
}

/* ---------------- carros ---------------- */
// cabine com colunas e vidros: perfil trapézio extrudado na largura
function cabine(cx, y0, comp, alt, larg, corC, inclF, inclT) {
  const vidro = '#1b2433', out = [];
  const prisma = (c, a, l, iF, iT, hex, dy = 0, dz = 0) => {
    const s = new THREE.Shape(); s.moveTo(-c / 2, 0); s.lineTo(c / 2, 0); s.lineTo(c / 2 - a * iF * 2.2, a); s.lineTo(-c / 2 + a * iT * 2.2, a); s.closePath();
    const gg = new THREE.ExtrudeGeometry(s, { depth: l, bevelEnabled: false }); gg.translate(0, 0, -l / 2);
    return peca(gg, hex, cx, y0 + dy, dz);
  };
  out.push(prisma(comp, alt, larg, inclF, inclT, corC));
  // vidros laterais (um pouco para fora, menores: sobram as colunas)
  out.push(prisma(comp * .8, alt * .78, larg + .03, inclF * .9, inclT * .9, vidro, alt * .1));
  // para-brisa e vidro de trás, colados na face inclinada
  for (const lado of [1, -1]) {
    const incl = lado > 0 ? inclF : inclT, dx = alt * incl * 2.2;
    const x0 = cx + lado * comp / 2, x1 = cx + lado * (comp / 2 - dx), ang = Math.atan2(alt, -lado * dx);
    const mx = (x0 + x1) / 2 + lado * .02, my = y0 + alt / 2, comprimento = Math.hypot(dx, alt);
    out.push(peca(G.caixa, vidro, mx, my, 0, 0, 0, ang, comprimento * .8, .03, larg * .84));
  }
  return out;
}
function carro3D(c) {
  bases(); materiais();
  const tp = TP.TIPOS_CARRO[c.tipo] || TP.TIPOS_CARRO.popular;
  const L = tp.w * K * CARRO_ESC, Wd = tp.h * K * CARRO_ESC, corC = c.cor || tp.cor || '#3b82f6';
  const g = new THREE.Group(); const p = [], luzF = [], luzT = [];
  const vidro = '#1b2433', pneu = '#16161a', aro = '#c7ccd6';
  const rodas = (r, lx, alt, larg = .26) => { for (const sx of [-1, 1]) for (const sz of [-1, 1]) { p.push(peca(G.cil, pneu, sx * lx, alt, sz * (Wd / 2 - larg / 2 + .02), Math.PI / 2, 0, 0, r, larg, r)); p.push(peca(G.cil6, aro, sx * lx, alt, sz * (Wd / 2 + .02), Math.PI / 2, 0, 0, r * .55, .02, r * .55)); } };
  if (tp.voa) {
    p.push(peca(G.esf, '#9ca3af', 0, 0, 0, 0, 0, 0, L * .55, .32, L * .55), peca(G.esf, '#d1d5db', 0, .14, 0, 0, 0, 0, L * .5, .22, L * .5), peca(G.tronco(.5, .7, .25, 16), '#6b7280', 0, -.28, 0));
    const m = new THREE.Mesh(juntar(p), M.carro); m.castShadow = true; g.add(m);
    const cup = new THREE.Mesh(G.calota(L * .25, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x7df9ff, roughness: .05, metalness: .2, transparent: true, opacity: .55 })); cup.position.y = .25; g.add(cup);
    const luzes = []; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const l = new THREE.Mesh(G.esfP, i % 2 ? M.sirAzul : M.sirVerm); l.scale.setScalar(.09); l.position.set(Math.cos(a) * L * .5, .02, Math.sin(a) * L * .5); g.add(l); luzes.push(l); }
    return { g, voa: true, luzes, alt: 2.2 };
  }
  if (tp.tanque) {
    p.push(peca(G.caixa, tomC(corC, -.25), 0, .45, 0, 0, 0, 0, L, .5, Wd * .78));
    for (const s of [-1, 1]) p.push(peca(G.caixa, '#27272a', 0, .32, s * Wd * .42, 0, 0, 0, L * 1.02, .55, Wd * .2));
    p.push(peca(G.tronco(Wd * .3, Wd * .34, .45, 16), corC, -.1, .92, 0), peca(G.cil, tomC(corC, -.1), L * .38, .98, 0, 0, 0, Math.PI / 2, .09, L * .6, .09), peca(G.cil, '#ff4fa3', L * .68, .98, 0, 0, 0, Math.PI / 2, .11, .08, .11));
  } else if (c.tipo === 'kart') {
    p.push(peca(G.caixa, corC, 0, .28, 0, 0, 0, 0, L * .9, .16, Wd * .55), peca(G.caixa, '#111', -L * .1, .5, 0, -.0, 0, .25, .12, .4, Wd * .4), peca(G.cil, '#333', L * .2, .55, 0, 0, 0, .9, .04, .45, .04), peca(G.tronco(.14, .14, .03, 14), '#111', L * .3, .72, 0, 0, 0, .9));
    rodas(.2, L * .34, .2, .22);
  } else {
    const alto = c.tipo === 'van' ? 1.5 : c.tipo === 'bombeiro' ? 1.55 : 1;
    const base = tp.monstro ? .95 : .32, hc = .62 * (tp.monstro ? 1.1 : 1);
    // carroceria: caixa com quina chanfrada em cima
    p.push(peca(G.caixa, corC, 0, base + hc * .4, 0, 0, 0, 0, L, hc * .8, Wd));
    p.push(peca(G.caixa, corC, 0, base + hc * .9, 0, 0, 0, 0, L * .985, hc * .2, Wd * .94));
    p.push(peca(G.caixa, tomC(corC, -.35), 0, base + .1, 0, 0, 0, 0, L * 1.01, .12, Wd * 1.01));   // saia
    p.push(peca(G.caixa, tomC(corC, -.2), 0, base + hc * .55, 0, 0, 0, 0, L * 1.003, .025, Wd * 1.003)); // friso
    if (c.tipo === 'van' || c.tipo === 'bombeiro') {
      const cab = L * .3, fx = L / 2 - cab / 2 - .1;
      p.push(peca(G.caixa, corC, -L * .14, base + hc + .45, 0, 0, 0, 0, L * .68, .9, Wd * .97));
      p.push(...cabine(fx, base + hc, cab, .62, Wd * .95, corC, .3, .08));
      if (c.tipo === 'van') { p.push(peca(G.caixa, '#ff4fa3', -L * .14, base + hc + .45, Wd * .49, 0, 0, 0, L * .5, .14, .01), peca(G.caixa, '#ff4fa3', -L * .14, base + hc + .45, -Wd * .49, 0, 0, 0, L * .5, .14, .01)); }
      else { p.push(peca(G.caixa, '#e5e7eb', -L * .1, base + hc + 1.0, 0, 0, 0, 0, L * .7, .08, .35)); for (let i = 0; i < 7; i++) p.push(peca(G.caixa, '#e5e7eb', -L * .42 + i * L * .1, base + hc + 1.0, 0, 0, 0, 0, .04, .06, .5)); }
    } else {
      const esp = c.tipo === 'esportivo' || c.tipo === 'dourado';
      const lc = c.tipo === 'limusine' ? L * .64 : esp ? L * .44 : L * .52, hcab = esp ? .42 : .55;
      p.push(...cabine(esp ? -L * .08 : -L * .06, base + hc, lc, hcab, Wd * .88, corC, esp ? .42 : .3, esp ? .32 : .22));
      if (esp) p.push(peca(G.caixa, tomC(corC, -.3), -L / 2 + .12, base + hc + .2, 0, 0, 0, 0, .14, .04, Wd * .9), peca(G.caixa, '#111', -L / 2 + .16, base + hc + .09, 0, 0, 0, 0, .05, .18, .06));
    }
    if (tp.policia) { p.push(peca(G.caixa, '#f8fafc', 0, base + hc * .5, 0, 0, 0, 0, L * .4, hc * .7, Wd * 1.005)); }
    p.push(peca(G.caixa, '#cbd5e1', L / 2 + .02, base + .2, 0, 0, 0, 0, .06, .1, Wd * .9), peca(G.caixa, '#cbd5e1', -L / 2 - .02, base + .2, 0, 0, 0, 0, .06, .1, Wd * .9)); // para-choques
    p.push(peca(G.caixa, '#0f172a', L / 2 + .01, base + hc * .45, 0, 0, 0, 0, .03, hc * .3, Wd * .35)); // grade
    for (const s of [-1, 1]) { luzF.push([L / 2 + .02, base + hc * .55, s * Wd * .36]); luzT.push([-L / 2 - .02, base + hc * .55, s * Wd * .37]); }
    rodas(tp.monstro ? .6 : .32, L * .32, tp.monstro ? .6 : .32, tp.monstro ? .5 : .26);
  }
  const m = new THREE.Mesh(juntar(p), M.carro); m.castShadow = true; m.receiveShadow = true; g.add(m);
  for (const [x, y, z] of luzF) { const l = new THREE.Mesh(G.caixa, M.farol); l.position.set(x, y, z); l.scale.set(.05, .13, .3); g.add(l); }
  for (const [x, y, z] of luzT) { const l = new THREE.Mesh(G.caixa, M.lanterna); l.position.set(x, y, z); l.scale.set(.05, .12, .26); g.add(l); }
  let sir = null;
  if (tp.policia || c.tipo === 'bombeiro') {
    const yy = c.tipo === 'bombeiro' ? 2.55 : 1.55;
    const a = new THREE.Mesh(G.caixa, M.sirVerm), b = new THREE.Mesh(G.caixa, M.sirAzul);
    a.scale.set(.28, .14, Wd * .38); b.scale.set(.28, .14, Wd * .38); a.position.set(-.1, yy, Wd * .2); b.position.set(-.1, yy, -Wd * .2); g.add(a, b); sir = [a, b];
  }
  const pc = new THREE.Mesh(G.disco, M.farolPoca); pc.rotation.x = -Math.PI / 2; pc.position.set(L / 2 + 4.2, .04, 0); pc.scale.set(4.4, 2.4, 1); g.add(pc);
  const sb = new THREE.Mesh(G.disco, M.sombra); sb.rotation.x = -Math.PI / 2; sb.position.y = .03; sb.scale.set(L * .62, Wd * .7, 1); g.add(sb);
  return { g, sir, poca: pc };
}

/* ---------------- prédios ---------------- */
const texCache = new Map();
function texParede(base, tipo) {
  const k = base + tipo; if (texCache.has(k)) return texCache.get(k);
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d');
  const e = document.createElement('canvas'); e.width = e.height = 128; const xe = e.getContext('2d'); xe.fillStyle = '#000'; xe.fillRect(0, 0, 128, 128);
  x.fillStyle = base; x.fillRect(0, 0, S, S);
  for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},${Math.random() * .04})`; x.fillRect(Math.random() * S, Math.random() * S, 3, 3); }
  const cel = S / 4;
  for (let j = 0; j < 4; j++) {
    x.fillStyle = 'rgba(0,0,0,.08)'; x.fillRect(0, j * cel, S, 3);
    for (let i = 0; i < 4; i++) {
      const wx = i * cel + cel * (tipo === 'casa' ? .2 : .18), wy = j * cel + cel * (tipo === 'casa' ? .24 : .2), ww = cel * (tipo === 'casa' ? .6 : .64), wh = cel * (tipo === 'casa' ? .5 : .58);
      x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(wx - 5, wy - 5, ww + 10, wh + 12);
      x.fillStyle = '#f3f4f6'; x.fillRect(wx - 3, wy - 3, ww + 6, wh + 6);
      const gr = x.createLinearGradient(wx, wy, wx + ww, wy + wh); gr.addColorStop(0, '#9cc6e8'); gr.addColorStop(.5, '#4e7aa3'); gr.addColorStop(1, '#2d4a6b');
      x.fillStyle = gr; x.fillRect(wx, wy, ww, wh);
      x.fillStyle = 'rgba(255,255,255,.25)'; x.beginPath(); x.moveTo(wx, wy); x.lineTo(wx + ww * .35, wy); x.lineTo(wx, wy + wh * .5); x.fill();
      x.fillStyle = '#e5e7eb'; x.fillRect(wx + ww / 2 - 2, wy, 4, wh); if (tipo !== 'casa') x.fillRect(wx, wy + wh * .55, ww, 3);
      x.fillStyle = 'rgba(0,0,0,.22)'; x.fillRect(wx - 6, wy + wh + 3, ww + 12, 5);
      if (tipo === 'casa') { x.fillStyle = tomC(base, -.35); x.fillRect(wx - 16, wy - 3, 10, wh + 6); x.fillRect(wx + ww + 6, wy - 3, 10, wh + 6); }
      if (Math.random() < .45) { xe.fillStyle = Math.random() < .3 ? '#ffd27a' : '#ffe9b0'; xe.fillRect((wx / S) * 128, (wy / S) * 128, (ww / S) * 128, (wh / S) * 128); }
    }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  const te = new THREE.CanvasTexture(e); te.colorSpace = THREE.SRGBColorSpace; te.wrapS = te.wrapT = THREE.RepeatWrapping;
  const r = { t, te }; texCache.set(k, r); return r;
}
// caixa com UV em metros, para as janelas repetirem certinho
function caixaUV(w, h, d, cel, andar) {
  const gg = new THREE.BoxGeometry(w, h, d); const uv = gg.attributes.uv;
  const faces = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) { const i = f * 4 + v; uv.setXY(i, uv.getX(i) * faces[f][0] / (cel * 4), uv.getY(i) * faces[f][1] / (andar * 4)); }
  return gg;
}
function telhado2Aguas(w, d, h, beiral) {
  const s = new THREE.Shape(); s.moveTo(-d / 2 - beiral, 0); s.lineTo(d / 2 + beiral, 0); s.lineTo(0, h); s.closePath();
  const gg = new THREE.ExtrudeGeometry(s, { depth: w + beiral * 2, bevelEnabled: false }); gg.translate(0, 0, -(w + beiral * 2) / 2); gg.rotateY(Math.PI / 2); return gg;
}
function placa(nome, icone, corFundo) {
  const c = document.createElement('canvas'); c.width = 768; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = corFundo || '#1f1b3a'; const r = 26; x.beginPath(); x.moveTo(r, 4); x.arcTo(764, 4, 764, 124, r); x.arcTo(764, 124, 4, 124, r); x.arcTo(4, 124, 4, 4, r); x.arcTo(4, 4, 764, 4, r); x.fill();
  x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 4; x.stroke();
  if (icone && TP.glifo) TP.glifo(x, icone, 66, 64, 66, '#fff');
  x.fillStyle = '#fff'; x.font = 'bold 44px system-ui,sans-serif'; x.textAlign = 'left'; x.textBaseline = 'middle';
  let n = TP.semEmoji ? TP.semEmoji(nome) : nome; while (x.measureText(n).width > 620 && n.length > 3) n = n.slice(0, -2) + '…';
  x.fillText(n, 116, 68);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

/* ---------------- montar a cidade em 3D ---------------- */
function limpar() {
  if (!mundo) return;
  cena.remove(mundo.raiz);
  mundo.raiz.traverse(o => { if (o.geometry && !Object.values(G || {}).includes(o.geometry)) o.geometry.dispose(); if (o.material && o.material.map && o.material.map.isCanvasTexture && o.material._propria) { o.material.map.dispose(); o.material.dispose(); } });
  mundo = null;
}
function montar() {
  bases(); materiais(); limpar();
  const W = TP.W, T = TP.T, MUNDO = TP.MUNDO, N = TP.N, tileEm = TP.tileEm, TL = TP.TILE;
  const raiz = new THREE.Group(); cena.add(raiz);
  mundo = { raiz, figuras: new Map(), carros: new Map(), sprites: new Map(), alturas: new Float32Array(N * N) };
  // chão: a mesma arte do 2D, em pedaços
  const partes = 2, lado = MUNDO / partes, px = fino ? 2048 : 1024, esc = px / lado;
  for (let j = 0; j < partes; j++) for (let i = 0; i < partes; i++) {
    const c = document.createElement('canvas'); c.width = c.height = px; const x = c.getContext('2d');
    TP.chaoEm(x, esc, i * lado, j * lado, lado, lado);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ren.capabilities.getMaxAnisotropy(); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
    const mat = new THREE.MeshStandardMaterial({ map: t, roughness: .92 }); mat._propria = true;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(lado * K, lado * K), mat); m.rotation.x = -Math.PI / 2; m.position.set((i + .5) * lado * K, 0, (j + .5) * lado * K); m.receiveShadow = true; raiz.add(m);
  }
  const fora = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), new THREE.MeshStandardMaterial({ color: 0x4f8a42, roughness: 1 })); fora.rotation.x = -Math.PI / 2; fora.position.set(MUNDO * K / 2, -.03, MUNDO * K / 2); raiz.add(fora);
  // meio-fio: degrau entre calçada e rua
  const mf = [];
  for (let ty = 0; ty < N; ty++) for (let tx = 0; tx < N; tx++) {
    if (tileEm(tx, ty) !== TL.CALC) continue;
    const X = tx * T * K, Z = ty * T * K, s = T * K;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (tileEm(tx + dx, ty + dy) === TL.RUA) mf.push(peca(G.caixa, '#e5e7eb', X + s / 2 + dx * (s / 2 - .08), .07, Z + s / 2 + dy * (s / 2 - .08), 0, 0, 0, dx ? .16 : s, .14, dy ? .16 : s));
  }
  const mMf = new THREE.Mesh(juntar(mf), M.coisas); mMf.receiveShadow = true; raiz.add(mMf);
  // prédios
  const portas = [], placas = [];
  for (const b of W.predios) {
    const tipo = b.tipo === 'casa' ? 'casa' : b.tipo === 'apto' ? 'apto' : 'lugar';
    const H = tipo === 'casa' ? 3.2 + (b.altura - 46) / 16 * 1.2 : tipo === 'apto' ? Math.round(b.altura / 16) * 3 * .62 + 3 : 7.5 + (b.altura > 92 ? 3 : 0);
    const w = b.w * K - .5, d = b.h * K - .5, cx = (b.x + b.w / 2) * K, cz = (b.y + b.h / 2) * K;
    for (let ty = b.ty; ty < b.ty + b.th; ty++) for (let tx = b.tx; tx < b.tx + b.tw; tx++) mundo.alturas[ty * N + tx] = H + (tipo === 'casa' ? 2 : 0);
    const { t, te } = texParede(b.cor, tipo);
    const parede = new THREE.MeshStandardMaterial({ map: t, emissiveMap: te, emissive: 0xffffff, emissiveIntensity: 0, roughness: .85 });
    const teto = new THREE.MeshStandardMaterial({ color: tipo === 'casa' ? tomC(b.cor, -.15) : tomC(b.telhado, -.1), roughness: .95 });
    const corpo = new THREE.Mesh(caixaUV(w, H, d, tipo === 'casa' ? 2.6 : 3, tipo === 'casa' ? 2.4 : 3), [parede, parede, teto, teto, parede, parede]);
    corpo.position.set(cx, H / 2, cz); corpo.castShadow = true; corpo.receiveShadow = true; raiz.add(corpo);
    b._mat3 = parede;
    const extra = [];
    if (tipo === 'casa') {
      const tel = peca(telhado2Aguas(w, d, 1.8, .45), b.telhado, cx, H, cz);
      extra.push(tel, peca(G.caixa, tomC(b.telhado, -.3), cx, H + .02, cz, 0, 0, 0, w + .95, .12, d + .95));
      extra.push(peca(G.caixa, '#9a6b4a', cx + w * .28, H + 1.4, cz - d * .15, 0, 0, 0, .5, 1.3, .5));
      // varanda e cerca baixa
      extra.push(peca(G.caixa, '#e7e5e4', cx, .1, cz + d / 2 + .7, 0, 0, 0, w * .7, .2, 1.4));
      for (const s of [-1, 1]) extra.push(peca(G.caixa, '#f5f5f4', cx + s * w * .33, 1.3, cz + d / 2 + 1.25, 0, 0, 0, .14, 2.4, .14));
      extra.push(peca(G.caixa, tomC(b.telhado, -.1), cx, 2.55, cz + d / 2 + .75, .2, 0, 0, w * .76, .1, 1.7));
    } else {
      extra.push(peca(G.caixa, tomC(b.cor, -.25), cx, H + .3, cz + d / 2 - .1, 0, 0, 0, w + .1, .6, .2), peca(G.caixa, tomC(b.cor, -.25), cx, H + .3, cz - d / 2 + .1, 0, 0, 0, w + .1, .6, .2));
      extra.push(peca(G.caixa, tomC(b.cor, -.25), cx + w / 2 - .1, H + .3, cz, 0, 0, 0, .2, .6, d), peca(G.caixa, tomC(b.cor, -.25), cx - w / 2 + .1, H + .3, cz, 0, 0, 0, .2, .6, d));
      extra.push(peca(G.caixa, '#d1d5db', cx - w * .25, H + .6, cz - d * .15, 0, 0, 0, 1.4, 1.2, 1.1), peca(G.caixa, '#9ca3af', cx + w * .2, H + .4, cz + d * .1, 0, 0, 0, 1, .8, 1));
      if (tipo === 'apto') extra.push(peca(G.cil, '#64748b', cx + w * .3, H + 1.3, cz - d * .25, 0, 0, 0, .8, 1.6, .8));
      // faixa térrea (loja / recepção)
      extra.push(peca(G.caixa, tomC(b.cor, -.12), cx, 3.15, cz + d / 2 + .06, 0, 0, 0, w, .25, .12));
    }
    // porta
    const pw = tipo === 'lugar' ? 2.2 : 1.1, ph = tipo === 'lugar' ? 2.6 : 2.2;
    extra.push(peca(G.caixa, tipo === 'lugar' ? '#1e293b' : '#6b3f1d', cx, ph / 2, cz + d / 2 + .03, 0, 0, 0, pw, ph, .08));
    extra.push(peca(G.caixa, '#f3f4f6', cx, ph + .07, cz + d / 2 + .05, 0, 0, 0, pw + .2, .14, .1));
    if (tipo === 'lugar') { extra.push(peca(G.caixa, b.lugar && b.lugar.cor ? tomC(b.lugar.cor, -.3) : '#7c3aed', cx, ph + .45, cz + d / 2 + .7, -.25, 0, 0, pw + 2.2, .12, 1.5)); }
    if (tipo === 'casa') extra.push(peca(G.esfP, '#facc15', cx + pw * .3, ph * .5, cz + d / 2 + .09, 0, 0, 0, .05, .05, .05));
    portas.push(...extra);
    if (b.lugar) placas.push([b, cx, H, cz, d, w]);
  }
  const mExtra = new THREE.Mesh(juntar(portas), M.coisas); mExtra.castShadow = true; mExtra.receiveShadow = true; raiz.add(mExtra);
  for (const [b, cx, H, cz, d, w] of placas) {
    const L = b.lugar; const mat = new THREE.MeshBasicMaterial({ map: placa(L.nome || '', L.emoji || '', L.cor ? tomC(L.cor, -.45) : null), toneMapped: false }); mat._propria = true;
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w * .92, 9), Math.min(w * .92, 9) / 6), mat); pl.position.set(cx, Math.min(H - .9, 5.2), cz + d / 2 + .09); raiz.add(pl);
    b._placa = mat;
  }
  // árvores, postes, bancos e fontes
  const tr = [], co = [], lp = [];
  for (const a of W.arvores) {
    const X = a.x * K, Z = a.y * K, r = a.r * K * 1.5, h = 1.4 + r * .6;
    tr.push(peca(G.tronco(.12, .2, h + r * .6, 8), '#6b4423', X, (h + r * .6) / 2, Z));
    const cc = a.tipo === 2 ? ['#f9a8d4', '#fbcfe8'] : a.tipo === 1 ? ['#2f7d3a', '#3c9a48'] : ['#3c8f3f', '#4fae52'];
    co.push(peca(G.copa, cc[0], X, h + r * .9, Z, 0, a.x, 0, r, r * .9, r));
    co.push(peca(G.copa, cc[1], X + r * .35, h + r * 1.35, Z - r * .2, 0, a.y, 0, r * .6, r * .55, r * .6));
    co.push(peca(G.copa, cc[0], X - r * .45, h + r * .7, Z + r * .3, 0, 0, 0, r * .55, r * .5, r * .55));
  }
  for (const p of W.postes) {
    const X = p.x * K, Z = p.y * K;
    tr.push(peca(G.tronco(.07, .1, 5, 8), '#4b5563', X, 2.5, Z), peca(G.caixa, '#4b5563', X + .5, 4.95, Z, 0, 0, 0, 1.1, .08, .08), peca(G.caixa, '#374151', X + 1, 4.85, Z, 0, 0, 0, .55, .14, .3));
    lp.push(peca(G.caixa, '#fff3c4', X + 1, 4.76, Z, 0, 0, 0, .45, .04, .22));
  }
  for (const b of W.bancos) {
    const X = b.x * K, Z = b.y * K;
    tr.push(peca(G.caixa, '#8b5a2b', X, .45, Z, 0, 0, 0, 2.1, .08, .5), peca(G.caixa, '#6b4423', X, .78, Z - .23, -.15, 0, 0, 2.1, .4, .06));
    for (const s of [-1, 1]) tr.push(peca(G.caixa, '#374151', X + s * .9, .22, Z, 0, 0, 0, .08, .45, .5));
  }
  for (const f of W.fontes) {
    const X = f.x * K, Z = f.y * K;
    tr.push(peca(G.tronco(1.85, 1.95, .5, 24), '#9ca3af', X, .25, Z), peca(G.tronco(.25, .35, 1.4, 12), '#9ca3af', X, .7, Z), peca(G.tronco(.7, .5, .2, 16), '#9ca3af', X, 1.4, Z));
    const ag = new THREE.Mesh(new THREE.CircleGeometry(1.6, 24), M.agua); ag.rotation.x = -Math.PI / 2; ag.position.set(X, .46, Z); raiz.add(ag);
  }
  const mTr = new THREE.Mesh(juntar(tr), M.coisas); mTr.castShadow = true; mTr.receiveShadow = true; raiz.add(mTr);
  const mCo = new THREE.Mesh(juntar(co), M.copas); mCo.castShadow = true; raiz.add(mCo);
  if (lp.length) raiz.add(new THREE.Mesh(juntar(lp), M.lampada));
  // poças de luz dos postes (só à noite)
  const pocas = new THREE.InstancedMesh(G.disco, M.poca, W.postes.length || 1); const o = tmp();
  W.postes.forEach((p, i) => { o.position.set(p.x * K + 1, .05, p.y * K); o.rotation.set(-Math.PI / 2, 0, 0); o.scale.set(4.2, 4.2, 1); o.updateMatrix(); pocas.setMatrixAt(i, o.matrix); });
  raiz.add(pocas);
  // lago
  if (W.lago) { const L = W.lago; const ag = new THREE.Mesh(new THREE.PlaneGeometry(L.w * K, L.h * K), M.agua); ag.rotation.x = -Math.PI / 2; ag.position.set((L.x + L.w / 2) * K, .08, (L.y + L.h / 2) * K); raiz.add(ag); mundo.lago = ag; }
  // telão da praça
  if (W.praca) {
    const t = W.praca.telao, X = t.x * K, Z = t.y * K + 1;
    const est = juntar([peca(G.caixa, '#1f2937', X, 5.4, Z, 0, 0, 0, 10.4, 4.6, .45), peca(G.caixa, '#1f2937', X - 3, 1.6, Z, 0, 0, 0, .35, 3.2, .35), peca(G.caixa, '#1f2937', X + 3, 1.6, Z, 0, 0, 0, .35, 3.2, .35)]);
    const me = new THREE.Mesh(est, M.coisas); me.castShadow = true; raiz.add(me);
    const c = document.createElement('canvas'); c.width = 640; c.height = 256; const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
    const tela = new THREE.Mesh(new THREE.PlaneGeometry(9.8, 3.92), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); tela.position.set(X, 5.4, Z + .24); raiz.add(tela);
    mundo.telao = { c, x: c.getContext('2d'), tx, t: 0 };
  }
  // marcadores
  const anel = new THREE.Mesh(new THREE.RingGeometry(1.4, 1.9, 40), M.alvo); anel.rotation.x = -Math.PI / 2; anel.visible = false; raiz.add(anel); mundo.anel = anel;
  const feixe = new THREE.Mesh(new THREE.CylinderGeometry(.8, .8, 60, 20, 1, true), M.feixe); feixe.visible = false; raiz.add(feixe); mundo.feixe = feixe;
  // partículas
  const NP = 520, pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NP * 3), 3)); pg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(NP * 3), 3));
  const pts = new THREE.Points(pg, new THREE.PointsMaterial({ size: .22, vertexColors: true, transparent: true, opacity: .95 })); pts.frustumCulled = false; raiz.add(pts); mundo.pts = pts;
  // chuva
  const NC = 1400, cg = new THREE.BufferGeometry(); const ca = new Float32Array(NC * 6);
  for (let i = 0; i < NC; i++) { const x = (Math.random() - .5) * 60, y = Math.random() * 26, z = (Math.random() - .5) * 60; ca.set([x, y, z, x + .06, y - .7, z], i * 6); }
  cg.setAttribute('position', new THREE.BufferAttribute(ca, 3));
  const chuva = new THREE.LineSegments(cg, new THREE.LineBasicMaterial({ color: 0xaec4ff, transparent: true, opacity: .5 })); chuva.frustumCulled = false; chuva.visible = false; raiz.add(chuva); mundo.chuva = chuva;
  const neve = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(NC * 3).map((_, i) => (i % 3 === 1 ? Math.random() * 26 : (Math.random() - .5) * 60)), 3)), new THREE.PointsMaterial({ color: 0xffffff, size: .14 }));
  neve.frustumCulled = false; neve.visible = false; raiz.add(neve); mundo.neve = neve;
  mundo.pocas = pocas;
  montadoPara = geracao;
}

/* ---------------- ícones flutuantes (coletáveis, fogo, pet, alvos) ---------------- */
const spriteTex = new Map();
function texIcone(s, corF) {
  const k = s + (corF || ''); if (spriteTex.has(k)) return spriteTex.get(k);
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const cr = corF || (TP.corIcone ? TP.corIcone(s) : '#ffe066') || '#ffe066';
  x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.arc(64, 66, 54, 0, 7); x.fill();
  x.fillStyle = cr; x.beginPath(); x.arc(64, 62, 52, 0, 7); x.fill();
  x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 5; x.stroke();
  if (TP.glifo) TP.glifo(x, s, 64, 62, 70, '#fff'); else { x.font = '64px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 64, 64); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; spriteTex.set(k, t); return t;
}
function sprite(chave, s, corF, tam) {
  let sp = mundo.sprites.get(chave);
  if (!sp) { sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: texIcone(s, corF), depthWrite: false })); sp._s = s; mundo.raiz.add(sp); mundo.sprites.set(chave, sp); }
  else if (sp._s !== s) { sp.material.map = texIcone(s, corF); sp._s = s; }
  sp.scale.setScalar(tam); sp._visto = true; return sp;
}
function fogo3D(chave, f, tempo) {
  let fg = mundo.sprites.get(chave);
  if (!fg) {
    const c = document.createElement('canvas'); c.width = 64; c.height = 128; const x = c.getContext('2d');
    const gr = x.createRadialGradient(32, 96, 4, 32, 80, 60); gr.addColorStop(0, '#fff7c2'); gr.addColorStop(.3, '#ffb020'); gr.addColorStop(.7, 'rgba(255,70,20,.8)'); gr.addColorStop(1, 'rgba(255,40,0,0)');
    x.fillStyle = gr; x.beginPath(); x.moveTo(32, 2); x.bezierCurveTo(60, 50, 64, 90, 32, 126); x.bezierCurveTo(0, 90, 4, 50, 32, 2); x.fill();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    fg = new THREE.Group(); for (let i = 0; i < 5; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, blending: THREE.AdditiveBlending, depthWrite: false })); s.position.set((i - 2) * .45, 0, (i % 2) * .4); fg.add(s); }
    mundo.raiz.add(fg); mundo.sprites.set(chave, fg);
  }
  const k = (f.hp / f.hpMax) * .6 + .4;
  fg.children.forEach((s, i) => { const h = (1.6 + Math.sin(tempo * 9 + i * 2) * .35) * k * 1.6; s.scale.set(h * .55, h, 1); s.position.y = h / 2; });
  fg.position.set(f.x * K, 0, f.y * K); fg._visto = true;
}

/* ---------------- quadro a quadro ---------------- */
const SKY_DIA = [0x8ccaff, 0xe8f4ff], SKY_TARDE = [0xff9a6b, 0xffd2a1], SKY_NOITE = [0x141a44, 0x1e2550];
const cA = () => new THREE.Color(), c1 = { a: null };
function corCeu(n, h, chuva) {
  const a = new THREE.Color(SKY_DIA[0]), b = new THREE.Color(SKY_NOITE[0]), t = new THREE.Color(SKY_TARDE[0]);
  const tarde = (h > 16.5 && h < 19.5) || (h > 4.5 && h < 7.2) ? 1 - Math.abs(((h > 12 ? h - 18 : h - 5.8)) / 1.5) : 0;
  const r = a.clone().lerp(b, n); r.lerp(t, clamp(tarde, 0, 1) * .55 * (1 - n * .5));
  if (chuva > .05) r.lerp(new THREE.Color(0x6b7280), chuva * .6 * (1 - n));
  return r;
}
function chaveVisual() { const v = TP.E.visual || {}; return [v.roupa, v.pele, v.cabelo, v.chapeu, v.calca, v.estilo, v.sapato, v.oculos, TP.forma(), TP.E.trap.voar].join('|'); }

TP.desenhar3D = function (tempo, dt) {
  tempoAtual = tempo;
  if (!ren) return;
  if (!mundo || montadoPara !== geracao) montar();
  const W = TP.W, J = TP.jogador, E = TP.E, n = TP.noite(), ch = TP.clima.chuva;
  // céu, luz do sol/lua e neblina
  const ceu = corCeu(n, E.hora, ch); cena.background = ceu; cena.fog.color.copy(ceu); cena.fog.near = ch > .3 ? 35 : 70; cena.fog.far = (ch > .3 ? 150 : 240) * (fino ? 1 : .75);
  hemi.intensity = lerp(1.15, .62, n) * (1 - ch * .25); hemi.color.setHex(n > .5 ? 0x8a9cff : 0xcfe6ff); hemi.groundColor.setHex(n > .5 ? 0x2a2f45 : 0x4d5a3a);
  const h = E.hora, ang = ((h - 6) / 12) * Math.PI;
  sol.intensity = n > .7 ? .7 : lerp(2.5, .7, n) * (1 - ch * .5); sol.color.setHex(n > .7 ? 0xa9bcff : 0xfff1d6);
  const cx = J.x * K, cz = J.y * K;
  sol.position.set(cx + Math.cos(ang) * 40, 22 + Math.abs(Math.sin(ang)) * 50, cz + 26); sol.target.position.set(cx, 0, cz);
  M.lampada.emissiveIntensity = n * 3; M.poca.opacity = n * .42; M.farolPoca.opacity = n * .45; M.farol.emissiveIntensity = .2 + n * 2.5; M.lanterna.emissiveIntensity = .25 + n * 1.5;
  for (const b of W.predios) if (b._mat3) b._mat3.emissiveIntensity = n * 1.15;
  // telão
  if (mundo.telao && (mundo.telao.t -= dt) <= 0) {
    mundo.telao.t = .06; const x = mundo.telao.x, c = mundo.telao.c; x.fillStyle = '#05060f'; x.fillRect(0, 0, c.width, c.height);
    let txt, corT = '#7df9ff';
    if (TP.live && TP.live.ativa) { txt = 'AO VIVO: ' + TP.util.fmt(TP.live.viewers) + ' assistindo'; corT = '#ff4fa3'; }
    else if (E.telao) { txt = TP.semEmoji ? TP.semEmoji(E.telao) : E.telao; corT = '#7dff9a'; }
    else { const ads = ['StarDEV apresenta: CIDADE SEM LEI VI', 'ZéDoLag AO VIVO na LiveZão', 'Banco Cifrão: seu dinheiro seguro*', 'Fundação C.O.F.R.E. contrata!', 'Agência Órbita: próxima parada, a Lua', 'Pizza Massa Veloz: 30 min ou é grátis']; txt = ads[Math.floor(tempo / 5) % ads.length]; }
    x.font = 'bold 64px system-ui,sans-serif'; x.textBaseline = 'middle'; x.fillStyle = corT; x.shadowColor = corT; x.shadowBlur = 18;
    const tw = x.measureText(txt).width, desl = (tempo * 160) % (tw + c.width); x.fillText(txt, c.width - desl, c.height / 2); x.shadowBlur = 0;
    x.fillStyle = 'rgba(125,249,255,.08)'; for (let i = 0; i < c.height; i += 6) x.fillRect(0, i, c.width, 2);
    mundo.telao.tx.needsUpdate = true;
  }
  if (mundo.lago) mundo.lago.material.color.setHSL(.57, .6, .38 + Math.sin(tempo) * .02);
  // gente
  const vistas = new Set(), dia = TP.leiAtiva('pato'), danca = TP.leiAtiva('danca');
  const camX = cam3.position.x, camZ = cam3.position.z;
  const ver = (x, z, r = fino ? 95 : 62) => Math.abs(x - camX) < r && Math.abs(z - camZ) < r;
  const pessoa = (chave, o, op, x, y, dir) => {
    let f = mundo.figuras.get(chave);
    const ck = op.ck || (op.roupa + op.pele + op.cabelo + op.estilo + op.chapeu + op.calca + (op.pato ? 'P' : '') + (op.fantasma ? 'F' : ''));
    if (!f || f.ck !== ck) { if (f) mundo.raiz.remove(f.grupo); f = op.pato ? { grupo: pato3D(), pato: true } : figura(op); f.ck = ck; mundo.raiz.add(f.grupo); mundo.figuras.set(chave, f); }
    vistas.add(chave); f.grupo.visible = true;
    f.grupo.position.set(x * K, op.y || 0, y * K); f.grupo.rotation.set(0, Math.PI / 2 - dir, 0); f.grupo.scale.setScalar(op.escala || 1);
    if (op.caido) { f.grupo.rotation.set(-Math.PI / 2, Math.PI / 2 - dir, 0, 'YXZ'); f.grupo.position.y = .25; }
    if (!f.pato) animarFigura(f, op, dt); else f.grupo.children[0].position.y = Math.abs(Math.sin(op.anda || 0)) * .08;
    return f;
  };
  for (const npc of W.npcs) { if (!ver(npc.x * K, npc.y * K)) continue; pessoa(npc, npc, { roupa: npc.roupa, pele: npc.pele, cabelo: npc.cabelo, chapeu: npc.chapeu, calca: npc.calca, estilo: npc.estilo, sapato: npc.sapato, oculos: npc.oculos, anda: npc.anda, caido: npc.estado === 'caido', pato: dia, danca: danca ? npc.danca : 0 }, npc.x, npc.y, npc.dir == null ? Math.PI / 2 : npc.dir); }
  for (const p of W.policiais) { if (!ver(p.x * K, p.y * K)) continue; pessoa(p, p, { roupa: '#1e3a8a', calca: '#111827', pele: p.pele || '#e0a77a', cabelo: '#111', estilo: 'curto', chapeu: 'policia', anda: p.anda, oculos: true, pato: dia }, p.x, p.y, p.ang || 0); }
  if (!J.carro) {
    const f = TP.forma(), s = (f === 'gigante' || E.trap.gigante ? 2.2 : f === 'mini' ? .5 : 1.04);
    const v = E.visual || {};
    const fig = pessoa('jogador', J, { ck: chaveVisual(), roupa: v.roupa, pele: v.pele, cabelo: v.cabelo || '#2b1a10', chapeu: v.chapeu, calca: v.calca || '#1f2937', estilo: v.estilo || 'curto', sapato: v.sapato || '#f5f5f5', oculos: v.oculos, estampa: '#ffe066', escala: s, anda: J.anda, pato: f === 'pato', fantasma: f === 'fantasma' || E.trap.voar || f === 'invisivel', y: (E.trap.voar ? 2.2 + Math.sin(tempo * 2) * .3 : 0) + (J.pulo || 0) * K }, J.x, J.y, J.ang);
    fig.grupo.visible = f !== 'invisivel' || Math.sin(tempo * 8) > .6;
    if (f === 'turbo') TP.particulas(J.x, J.y, '#7df9ff', 1, 1, .4, 4);
  }
  if (TP.petObj) { const p = TP.petObj; const sp = sprite('pet', p.emoji, '#a78bfa', .9); sp.position.set(p.x * K, .55 + Math.abs(Math.sin(p.anda)) * .2, p.y * K); }
  for (const [k, f] of mundo.figuras) if (!vistas.has(k)) { if (!W.npcs.includes(k) && !W.policiais.includes(k) && k !== 'jogador') { mundo.raiz.remove(f.grupo); mundo.figuras.delete(k); } else f.grupo.visible = false; }
  // carros
  const vistosC = new Set(), brinq = TP.leiAtiva('brinquedo'), pisca = Math.floor(tempo * 8) % 2;
  for (const c of W.carros) {
    if (!ver(c.x * K, c.y * K, fino ? 110 : 75)) continue;
    let o = mundo.carros.get(c);
    const ck = c.tipo + c.cor;
    if (!o || o.ck !== ck) { if (o) mundo.raiz.remove(o.g); o = carro3D(c); o.ck = ck; mundo.raiz.add(o.g); mundo.carros.set(c, o); }
    vistosC.add(c); o.g.visible = true;
    const e = c.ia && brinq ? .6 : 1; o.g.scale.setScalar(e);
    if (o.voa) { o.g.position.set(c.x * K, o.alt + Math.sin(tempo * 3) * .25, c.y * K); o.g.rotation.y = tempo * 1.5; o.luzes.forEach((l, i) => { l.material = (i + Math.floor(tempo * 6)) % 2 ? M.sirAzul : M.sirVerm; }); }
    else { o.g.position.set(c.x * K, 0, c.y * K); o.g.rotation.set(0, -c.ang, c === J.carro ? clamp(-(c.vel || 0) * .006, -.03, .03) : 0); }
    if (o.sir) { o.sir[0].visible = !!pisca || !c.ia; o.sir[1].visible = !pisca || !c.ia; }
    if (o.poca) o.poca.visible = n > .05 && !c.estacionado;
  }
  for (const [c, o] of mundo.carros) if (!vistosC.has(c)) { if (!W.carros.includes(c)) { mundo.raiz.remove(o.g); mundo.carros.delete(c); } else o.g.visible = false; }
  // coisas com ícone
  for (const sp of mundo.sprites.values()) sp._visto = false;
  if (TP.petObj) mundo.sprites.get('pet')._visto = true;
  W.coletaveis.forEach((k, i) => { const sp = sprite(k, k.emoji, null, 1.1); sp.position.set(k.x * K, 1.1 + Math.sin(tempo * 4 + k.x) * .15 - (k.cai || 0) * K, k.y * K); });
  W.fogos.forEach(f => fogo3D(f, f, tempo));
  if (TP.missao && TP.missao.entidades) for (const e of TP.missao.entidades()) { const sp = sprite(e, e.emoji || '❗', TP.missao.cor || '#ff5a6e', (e.tam || 30) / 26); sp.position.set(e.x * K, 1 + Math.sin(tempo * 5) * .15, e.y * K); }
  for (const [k, sp] of mundo.sprites) if (!sp._visto) { mundo.raiz.remove(sp); if (sp.material) sp.material.dispose(); mundo.sprites.delete(k); }
  // marcador da missão e feixe do GPS
  const al = TP.missao && TP.missao.alvo; mundo.anel.visible = !!al;
  if (al) { mundo.anel.position.set(al.x * K, .12, al.y * K); mundo.anel.scale.setScalar(1 + Math.sin(tempo * 5) * .12); M.alvo.color.set(TP.missao.cor || '#ffe066'); }
  const gp = TP.gps ? (TP.gps.carro || TP.gps) : null;
  mundo.feixe.visible = !!gp && dist(gp.x, gp.y, J.x, J.y) > 60;
  if (gp) { mundo.feixe.position.set(gp.x * K, 30, gp.y * K); M.feixe.opacity = .16 + Math.sin(tempo * 4) * .05; M.feixe.color.set(TP.missao && TP.missao.cor || '#ffe066'); }
  // partículas
  const pa = mundo.pts.geometry.attributes.position, pcor = mundo.pts.geometry.attributes.color; let i = 0;
  for (const p of W.parts) { if (i >= pa.count) break; const k = p.t / p.vida; pa.setXYZ(i, p.x * K, .4 + Math.sin(k * Math.PI) * 1.2, p.y * K); const c = cor(p.cor); pcor.setXYZ(i, c.r, c.g, c.b); i++; }
  mundo.pts.geometry.setDrawRange(0, i); pa.needsUpdate = true; pcor.needsUpdate = true;
  // câmera atrás do jogador
  const alvoC = J.carro || J;
  if (J.carro) { let da = J.carro.ang - yaw; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2; if (tempo - ultimoArraste > 1.2 && Math.abs(J.carro.vel) > .4) yaw += da * Math.min(1, dt * 2.6) * (J.carro.vel < 0 ? 0 : 1); }
  TP.camYaw = yaw;
  const escJ = !J.carro && (TP.forma() === 'gigante' || E.trap.gigante) ? 2.1 : 1;
  const dC = (J.carro ? distCam * 1.45 : distCam) * escJ, alturaOlho = (J.carro ? 1.4 : 1.5) * escJ + (E.trap.voar ? 2.2 : 0);
  const tx = alvoC.x * K, tz = alvoC.y * K;
  let des = { x: tx - Math.cos(yaw) * Math.cos(pitch) * dC, y: alturaOlho + Math.sin(pitch) * dC, z: tz - Math.sin(yaw) * Math.cos(pitch) * dC };
  // não deixa a câmera entrar nos prédios
  let k = 1; const T = TP.T, N = TP.N;
  for (let s = 1; s <= 14; s++) { const f = s / 14, x = lerp(tx, des.x, f), y = lerp(alturaOlho, des.y, f), z = lerp(tz, des.z, f); const ix = Math.floor(x / (T * K)), iz = Math.floor(z / (T * K)); const hh = ix >= 0 && iz >= 0 && ix < N && iz < N ? mundo.alturas[iz * N + ix] : 0; if (hh > y - .3) { k = Math.max(.12, (s - 1) / 14); break; } }
  const fx = lerp(tx, des.x, k), fy = lerp(alturaOlho, des.y, k) + (1 - k) * 1.2, fz = lerp(tz, des.z, k);
  const tm = TP.cam.treme ? (Math.random() - .5) * TP.cam.treme * .02 : 0;
  cam3.position.set(lerp(cam3.position.x || fx, fx, .25) + tm, lerp(cam3.position.y || fy, fy, .25) + tm, lerp(cam3.position.z || fz, fz, .25));
  if (Math.hypot(cam3.position.x - fx, cam3.position.z - fz) > 30) cam3.position.set(fx, fy, fz);
  cam3.lookAt(tx, alturaOlho * .85 + (J.carro ? .3 : 0), tz);
  // chuva e neve seguem a câmera
  const neveOn = TP.leiAtiva('neve') && ch > .05; mundo.chuva.visible = ch > .05 && !neveOn; mundo.neve.visible = neveOn;
  for (const m of [mundo.chuva, mundo.neve]) if (m.visible) { m.position.set(cam3.position.x, 0, cam3.position.z); const a = m.geometry.attributes.position; const vel = m === mundo.neve ? 1.2 : 26; for (let j = 0; j < a.count; j++) { let y = a.getY(j) - vel * dt; if (y < 0) y += 26; a.setY(j, y); } a.needsUpdate = true; m.material.opacity = m === mundo.neve ? .9 : .25 + ch * .35; }
  ren.render(cena, cam3);
  sobrepor(tempo);
};

/* ---------------- textos por cima (nomes, números, GPS) ---------------- */
const v3 = () => new THREE.Vector3();
let vProj = null;
function tela(x, y, z) { vProj = vProj || v3(); vProj.set(x, y, z).project(cam3); if (vProj.z > 1) return null; return { x: (vProj.x + 1) / 2 * innerWidth, y: (1 - vProj.y) / 2 * innerHeight }; }
function sobrepor(tempo) {
  const c = $('c'), g = c.getContext('2d'), dpr = c.width / innerWidth;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const J = TP.jogador;
  if (TP.alvo && TP.alvo.tipo === 'npc') { const o = TP.alvo.n, p = tela(o.x * K, 2.15, o.y * K); if (p) { g.font = 'bold 13px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const tw = g.measureText(o.nome).width + 14; g.fillStyle = 'rgba(0,0,0,.6)'; g.beginPath(); g.roundRect ? g.roundRect(p.x - tw / 2, p.y - 10, tw, 20, 7) : g.rect(p.x - tw / 2, p.y - 10, tw, 20); g.fill(); g.fillStyle = '#fff'; g.fillText(o.nome, p.x, p.y); } }
  if (TP.alvoCarro && !J.carro) { const c3 = TP.alvoCarro, p = tela(c3.x * K, 2.2, c3.y * K); if (p) { g.fillStyle = '#ffe066'; g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 3; g.beginPath(); g.moveTo(p.x - 8, p.y - 10); g.lineTo(p.x + 8, p.y - 10); g.lineTo(p.x, p.y); g.closePath(); g.stroke(); g.fill(); } }
  for (const f of TP.flutuantes) { const y0 = f.y + 40 + f.t * 30; const p = tela(f.x * K, 2.4 + f.t * 1.1, y0 * K); if (!p) continue; g.globalAlpha = clamp(1.6 - f.t, 0, 1); g.font = 'bold 18px system-ui,sans-serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = 'rgba(0,0,0,.6)'; g.strokeText(f.texto, p.x, p.y); g.fillStyle = f.cor; g.fillText(f.texto, p.x, p.y); }
  g.globalAlpha = 1;
  if (TP.gps) {
    const gp = TP.gps.carro ? TP.gps.carro : TP.gps; const dx = gp.x - J.x, dy = gp.y - J.y, d = Math.hypot(dx, dy);
    if (TP.gps.carro && (J.carro === TP.gps.carro || d < 50)) TP.gps = null;
    else if (d > 60) {
      let rel = Math.atan2(dy, dx) - yaw; const sx = Math.sin(rel), sy = -Math.cos(rel); const a = Math.atan2(sy, sx);
      const VW = innerWidth, VH = innerHeight, cx = VW / 2 + sx * Math.min(VW, VH) * .34, cy = VH / 2 + sy * Math.min(VW, VH) * .3;
      g.save(); g.translate(cx, cy); g.rotate(a); g.fillStyle = '#ffe066'; g.strokeStyle = '#000'; g.lineWidth = 3; g.beginPath(); g.moveTo(22, 0); g.lineTo(-10, -14); g.lineTo(-4, 0); g.lineTo(-10, 14); g.closePath(); g.stroke(); g.fill(); g.restore();
      g.font = 'bold 12px system-ui,sans-serif'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.strokeStyle = 'rgba(0,0,0,.7)'; g.lineWidth = 3; const tx = (TP.gps.nome || '') + ' · ' + Math.round(d / 10) + 'm'; g.strokeText(tx, cx, cy + 28); g.fillText(tx, cx, cy + 28);
    } else if (!TP.missao && !TP.gps.carro) TP.gps = null;
  }
  if (TP.pegando > 0) { const VW = innerWidth, VH = innerHeight; g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(VW / 2 - 80, VH * .7, 160, 14); g.fillStyle = '#ef4444'; g.fillRect(VW / 2 - 80, VH * .7, 160 * clamp(TP.pegando / 1.4, 0, 1), 14); g.font = 'bold 13px system-ui'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText('A polícia está te pegando!', VW / 2, VH * .7 - 10); }
}
})();
