/* Bonecos: esqueleto, poses que se misturam, olhos que olham e caras que mudam. */
import { T, V3, geo, lePacote, material } from './motor.js';
const s = Math.sin, c = Math.cos, PI = Math.PI, mix = (a, b, k) => a + (b - a) * k, lim = (v, a, b) => Math.max(a, Math.min(b, v));
let Q, B; export function preparaGente(buf) { B = buf; Q = lePacote(buf); }
const geos = {}; const V = ['hx', 'hy', 'hz', 'rx', 'ry', 'rz', 'ex', 'ey', 'ez', 'px', 'py', 'pz', 'nx', 'cx', 'cy', 'cz', 'bEx', 'bEy', 'bEz', 'aEx', 'aEz', 'mEx', 'bDx', 'bDy', 'bDz', 'aDx', 'aDz', 'mDx', 'lEx', 'lEz', 'jE', 'fE', 'lDx', 'lDz', 'jD', 'fD', 'olho', 'boca', 'brava', 'solto'];
const I = Object.fromEntries(V.map((k, i) => [k, i])), zero = () => new Float32Array(V.length);
const poe = (p, o) => { for (const k in o) p[I[k]] = o[k]; };
/* cada pose escreve num vetor. a = ator, t = tempo. solto=1: o quadril fica onde a pose manda; 0: pé no chão */
export const POSES = {
  parado(p, a, t) { const r = s(t * 1.6) * .5; poe(p, { ex: .03 + r * .015, px: r * .02, cx: .02 - r * .01, cy: s(t * .4) * .06, bEz: -.2, bDz: .2, bEx: .05, bDx: .05, aEx: -.28, aDx: -.28, lEz: .02, lDz: -.02 }); },
  anda(p, a, t) { const f = a.fase, k = lim(a.vel / 1.4, .45, 1.15); poe(p, { ex: .05, ey: s(f) * .08 * k, py: s(f) * .1 * k, rz: s(f) * .03, cy: -s(f) * .1 * k, cx: -.02, lEx: -s(f) * .5 * k, lDx: s(f) * .5 * k, jE: Math.max(0, c(f + .35)) * .95 * k + .06, jD: Math.max(0, -c(f + .35)) * .95 * k + .06, fE: s(f) * .2 * k - .05, fD: -s(f) * .2 * k - .05, bEx: s(f) * .5 * k, bDx: -s(f) * .5 * k, bEz: -.2, bDz: .2, aEx: -.35 - .15 * k, aDx: -.35 - .15 * k }); },
  corre(p, a, t) { const f = a.fase; poe(p, { ex: .22, px: .08, ey: s(f) * .16, py: s(f) * .22, cx: -.24, cy: -s(f) * .16, lEx: -s(f) * .92 - .12, lDx: s(f) * .92 - .12, jE: Math.max(0, c(f + .4)) * 1.6 + .2, jD: Math.max(0, -c(f + .4)) * 1.6 + .2, fE: s(f) * .3, fD: -s(f) * .3, bEx: s(f) * .95, bDx: -s(f) * .95, bEz: -.15, bDz: .15, aEx: -1.35, aDx: -1.35, brava: 1, boca: .2 + Math.abs(s(t * 5)) * .1 }); },
  persegue(p, a, t) { POSES.corre(p, a, t); poe(p, { bDx: -1.75 + s(a.fase * 2) * .1, bDz: .1, aDx: -.45 + s(t * 7) * .15, mDx: -.3, boca: .42, brava: 1, olho: 1.12 }); },
  sonambula(p, a, t) { POSES.anda(p, a, t); const m = a.vel > .05 ? 1 : 0; if (!m) for (const k of ['lEx', 'lDx', 'jE', 'jD', 'fE', 'fD', 'rz']) p[I[k]] = 0; poe(p, { cx: .34 + s(t * .6) * .05, cz: s(t * .37) * .16, cy: s(t * .23) * .1, ex: .02, bEx: -.1, bDx: -.55 + s(t * .9) * .05, bDz: .16, aDx: -.5, aEx: -.1, bEz: -.14, olho: .45, ry: m ? 0 : s(t * .8) * .03, rz: s(t * .8) * .025 }); },
  sofa(p, a, t) { const r = s(t * 1.35), ins = r * .5 + .5; poe(p, { solto: 1, hy: .66 - a.L, hz: -.02, rx: -.3, ex: .06 + ins * .05, px: .12 + ins * .05, nx: -.1, cx: -.18 - ins * .05, cz: .34, cy: .16, lEx: -1.2, lDx: -1.08, jE: 1.3, jD: 1.12, lEz: .2, lDz: -.24, fE: .2, fD: .2, bEx: -.12, bEz: -.16, aEx: -1.0, aEz: .5, bDx: -.05, bDz: .26, aDx: -.55, aDz: -.12, olho: 0, boca: .12 + Math.max(0, r) * .26 }); },
  deitada(p, a, t) { const ins = s(t * 1.2) * .5 + .5; poe(p, { solto: 1, hy: .12 - a.L, rx: -PI / 2, ex: .03 + ins * .02, px: .03 + ins * .02, cx: .1, cz: .2, cy: .2, bEx: -.18, bEz: -.1, aEx: -.35, aEz: -.95, bDz: .06, bDx: .04, aDx: -.08, lEz: .02, lDz: -.02, fE: .5, fD: .5, olho: 0, boca: .05 }); },
  sentaCama(p, a, t) { poe(p, { solto: 1, hy: -a.L * .56, rx: .0, ex: .28, px: .2, cx: .3, cy: s(t * 2) * .1, lEx: -1.5, lDx: -1.5, jE: 1.45, jD: 1.4, bEx: -.4, bDx: -.95, aEx: -.7, aDx: -1.75, bDz: -.12, bEz: -.1, olho: .55, boca: .08 }); },
  bate(p, a, t) { const k = Math.max(0, s(t * 9)) * (s(t * 1.5) > -.2 ? 1 : 0); POSES.parado(p, a, t); poe(p, { ex: .08, bDx: -1.35, bDz: .02, aDx: -1.15 + k * .4, mDx: k * .2, cx: .05, cz: .1, olho: .7, brava: .5 }); },
  olha(p, a, t) { POSES.parado(p, a, t); poe(p, { ex: .1, px: .06, cx: -.02, bEx: -.1, bDx: -.2, aDx: -.6, olho: 1.05, brava: .5 }); },
  espia(p, a, t) { POSES.parado(p, a, t); poe(p, { ex: .22, ez: -.12, px: .1, cx: -.2, cz: .12, bDx: -.95, bDz: .4, aDx: -.7, olho: 1.05, brava: .35 }); },
  canal(p, a, t) { POSES.parado(p, a, t); poe(p, { ex: .62, px: .25, cx: -.45, bDx: -1.15, aDx: -.35, bEx: -.35, bEz: -.25, aEx: -1.2, lEx: -.35, lDx: -.3, jE: .5, jD: .45, fE: -.15, fD: -.15, olho: .55 }); },
  bebe(p, a, t) { const k = lim(s(t * .9) * 1.6, 0, 1); POSES.parado(p, a, t); poe(p, { cx: mix(.1, -.3, k), bDx: mix(-.5, -1.25, k), bDz: mix(.12, -.15, k), aDx: mix(-1.1, -1.95, k), olho: .5 }); },
  privada(p, a, t) { poe(p, { solto: 1, hy: -a.L * .5, ex: .32, px: .16, cx: .12 + s(t * .7) * .05, cy: s(t * .4) * .2, lEx: -1.5, lDx: -1.5, jE: 1.5, jD: 1.5, lEz: .1, lDz: -.1, bEx: -.75, bDx: -.75, bEz: -.0, bDz: .0, aEx: -.75, aDx: -.75 }); },
  conserta(p, a, t) { POSES.canal(p, a, t); const k = s(t * 6); poe(p, { bDx: -.7 + k * .3, aDx: -.9 - k * .4, py: k * .2, ex: .7, olho: .9, brava: .7 }); },
  bronca(p, a, t) { const k = s(t * 7.5); poe(p, { ex: .12, px: .06, cx: -.03 + k * .04, cy: s(t * 3) * .06, bDx: -1.5 + k * .16, bDz: .12, aDx: -.6 - k * .2, bEz: -.75, bEx: .25, aEx: -1.55, aEz: .8, boca: .18 + Math.max(0, s(t * 11)) * .32, brava: 1, olho: 1.1, lEz: .06, lDz: -.06 }); },
  susto(p, a, t) { poe(p, { ex: .3, px: .12, cx: -.34 + s(t * 31) * .02, cz: s(t * 27) * .03, bEx: -1.75, bDx: -1.85, bEz: -.3, bDz: .3, aEx: -.35, aDx: -.3, mEx: -.4, mDx: -.4, boca: .62, brava: 1, olho: 1.25, lEx: -.35, jE: .3 }); },
  baixo(p, a, t) { const f = a.fase, k = lim(a.vel / .9, 0, 1); poe(p, { ex: .5, px: .22, cx: -.5, lEx: -1.25 - s(f) * .3 * k, lDx: -1.25 + s(f) * .3 * k, jE: 1.6 + Math.max(0, c(f)) * .35 * k, jD: 1.6 + Math.max(0, -c(f)) * .35 * k, fE: -.35, fD: -.35, bEx: -.5, bDx: -.5, bEz: -.15, bDz: .15, aEx: -.95, aDx: -.95 }); },
  pc(p, a, t) { poe(p, { solto: 1, hy: -a.L * .46, ex: .12, px: .12, cx: -.02, lEx: -1.5, lDx: -1.45, jE: 1.4, jD: 1.4, bEx: -.72, bDx: -.75, aEx: -.95 + s(t * 11) * .02, aDx: -.95 + s(t * 9) * .02, bEz: -.02, bDz: .02 }); },
  cel(p, a, t) { POSES.parado(p, a, t); poe(p, { cx: .34, bDx: -.75, bDz: -.1, aDx: -1.35 + s(t * 8) * .02, bEx: -.6, bEz: .05, aEx: -1.4 }); },
  trico(p, a, t) { const k = s(t * 5.5); poe(p, { ex: .08, px: .12, cx: .22, cy: s(t * .5) * .06, bEx: -.55, bDx: -.55, bEz: .12, bDz: -.12, aEx: -1.35 + k * .05, aDx: -1.35 - k * .05, mEx: k * .15, mDx: -k * .15, olho: .62 }); },
  chao(p, a, t) { poe(p, { solto: 1, hy: -a.L * .9, ex: .3, px: .2, cx: -.12, lEx: -1.6, lDx: -1.6, lEz: .62, lDz: -.62, jE: 2.15, jD: 2.15, bEx: -.55, bDx: -.5, aEx: -.8, aDx: -.85 + s(t * 2) * .05, bEz: -.1, bDz: .1 }); },
  dirige(p, a, t) { poe(p, { solto: 1, hy: -a.L * .56, rx: -.12, ex: .02, cx: .02, cy: s(t * .7) * .35, lEx: -1.35, lDx: -1.3, jE: 1.1, jD: 1.1, bEx: -1.0, bDx: -1.05, bEz: .08, bDz: -.08, aEx: -.55, aDx: -.5, olho: .85 }); },
  pego(p, a, t) { POSES.parado(p, a, t); poe(p, { ex: .16, px: .2, cx: .4, bEx: .1, bDx: .1, aEx: -.1, aDx: -.1, bEz: -.05, bDz: .05, olho: .6 }); },
  cafe(p, a, t) { POSES.sofa(p, a, t); poe(p, { rx: -.12, cx: .1, cz: .04, cy: 0, bDx: -.75, bDz: 0, aDx: -1.55 + s(t * .8) * .12, boca: .04, olho: .85 }); },
};
const DISCO = new T.PlaneGeometry(1, 1).rotateX(-PI / 2), SOMBRA = new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: 'varying vec2 u; void main(){ u=uv-.5; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 u; void main(){ float d=length(u)*2.; gl_FragColor=vec4(0.,0.,0.,(1.-smoothstep(.15,1.,d))*.72); }' });
export class Ator {
  constructor(nome, cena, G, op = {}) {
    const d = Q.cab.itens[nome]; this.nome = nome; const g = geos[nome] || (geos[nome] = geo(B, Q.base, d)); this.mats = [material({ pele: 1, G, ...op }), material({ pele: 1, recorte: 1, G, ...op })]; const b = {}; const L = Q.cab.ossos.map((o, i) => { const x = new T.Bone(); b[o] = x; return x; });
    Q.cab.pai.forEach((p, i) => { const a = d.J[i], z = p < 0 ? [0, 0, 0] : d.J[p]; L[i].position.set(a[0] - z[0], a[1] - z[1], a[2] - z[2]); L[i].base = L[i].position.clone(); if (p >= 0) L[p].add(L[i]); });
    const m = this.m = new T.SkinnedMesh(g, this.mats); m.add(L[0]); m.updateMatrixWorld(true); m.bind(new T.Skeleton(L)); m.frustumCulled = false; this.b = b; this.J = d.J; const J = n => d.J[Q.cab.ossos.indexOf(n)]; this.L = J('quadril')[1]; this.H = J('cabeca')[1]; this.l1 = J('coxaE')[1] - J('canelaE')[1]; this.l2 = J('canelaE')[1] - J('peE')[1]; this.pe = J('peE')[1]; this.cx = this.L - J('coxaE')[1]; this.alt = J('cabeca')[1] + .3;
    this.g = new T.Group(); this.g.add(m); cena.add(this.g); this.sb = new T.Mesh(DISCO, SOMBRA); this.sb.renderOrder = 2; this.sb.sombra = 1; cena.add(this.sb); this.p = zero(); this.a = zero(); this.fase = 0; this.vel = 0; this.pose = 'parado'; this.taxa = 9; this.t = Math.random() * 9; this.pisca = 2; this.olhaY = 0; this.olhaX = 0; this.cabY = 0; this.fala = 0; this.mal = 0; this.novo = 1; this.esc = 1;
  }
  solta() { this.sb.removeFromParent(); this.g.removeFromParent(); this.mats.forEach(m => m.dispose()); this.m.skeleton.dispose(); }
  onde(x, y, z, yaw) { this.g.position.set(x, y, z); this.g.rotation.y = yaw + PI; }
  osso(n, alvo) { return this.b[n].getWorldPosition(alvo || V3()); }
  anima(dt) {
    this.t += dt; const { a, p, b } = this; a.fill(0); a[I.olho] = 1; (POSES[this.pose] || POSES.parado)(a, this, this.t); const k = this.novo ? 1 : 1 - Math.exp(-dt * this.taxa); this.novo = 0; for (let i = 0; i < p.length; i++) p[i] += (a[i] - p[i]) * k; const P = n => p[I[n]]; // passos: fase anda com a distância
    this.fase += this.vel * dt * (this.pose === 'baixo' ? 5.2 : this.vel > 2.6 ? 3.0 : 4.0) / (this.L / .93);
    // pé no chão: o quadril desce até a perna de apoio tocar
    const h = (a1, j) => c(a1) * this.l1 + c(a1 + j) * this.l2, baixo = Math.max(h(P('lEx'), P('jE')), h(P('lDx'), P('jD'))) - (this.l1 + this.l2); const so = P('solto'), y = P('hy') + baixo * (1 - so); b.quadril.position.set(P('hx'), this.L + y, P('hz')); b.quadril.rotation.set(P('rx'), P('ry'), P('rz')); const r = (n, x, yy = 0, z = 0) => b[n].rotation.set(x, yy, z);
    r('espinha', P('ex'), P('ey'), P('ez')); r('peito', P('px'), P('py'), P('pz')); r('pescoco', P('nx') + P('cx') * .35, (P('cy') + this.cabY) * .4, P('cz') * .35); r('cabeca', P('cx') * .65, (P('cy') + this.cabY) * .6, P('cz') * .65); r('bracoE', P('bEx'), P('bEy'), P('bEz')); r('antE', P('aEx'), 0, P('aEz')); r('maoE', P('mEx')); r('bracoD', P('bDx'), P('bDy'), P('bDz')); r('antD', P('aDx'), 0, P('aDz')); r('maoD', P('mDx')); r('coxaE', P('lEx'), 0, P('lEz')); r('canelaE', P('jE')); r('peE', P('fE')); r('coxaD', P('lDx'), 0, P('lDz')); r('canelaD', P('jD')); r('peD', P('fD'));
    // cara
    this.pisca -= dt; if (this.pisca < -.13) this.pisca = 1.6 + Math.random() * 4; const ab = Math.max(0, P('olho')) * (this.pisca < 0 ? .1 : 1), pa = mix(.92, -.62, Math.min(1.15, ab)); b.palpE.rotation.x = b.palpD.rotation.x = pa; b.olhoE.rotation.set(this.olhaX, this.olhaY, 0); b.olhoD.rotation.set(this.olhaX, this.olhaY, 0); this.fala = Math.max(0, this.fala - dt); const bo = Math.max(P('boca'), this.fala > 0 ? Math.max(0, s(this.t * 17) * .16 + s(this.t * 11.3) * .12 + .08) : 0); b.queixo.rotation.x = bo * .75; const br = P('brava'); b.sobrE.rotation.z = br * .32; b.sobrD.rotation.z = -br * .32; b.sobrE.position.copy(b.sobrE.base); b.sobrD.position.copy(b.sobrD.base); const sy = -br * .007 + (ab > 1 ? .006 : ab < .4 ? -.004 : 0); b.sobrE.position.y += sy; b.sobrD.position.y += sy;
    // pesadelo: braços compridos, pescoço comprido
    const m = this.mal; if (m || this._m) { this._m = m; b.antE.scale.y = b.antD.scale.y = 1 + m * .5; b.bracoE.scale.y = b.bracoD.scale.y = 1 + m * .22; b.maoE.scale.set(1 + m * .1, 1 + m * .35, 1 + m * .1); b.maoD.scale.copy(b.maoE.scale); b.cabeca.scale.set(1 - m * .06, 1 + m * .12, 1 - m * .06); b.pescoco.position.y = b.pescoco.base.y + m * .03; b.cabeca.position.y = b.cabeca.base.y + m * .07; }
  }
  olha(v) { // vira cabeça e olhos para um ponto do mundo
    if (!v) { this.olhaY *= .85; this.olhaX *= .85; this.cabY *= .92; return; } const q = this.osso('cabeca'); const dx = v.x - q.x, dy = v.y - q.y - .13, dz = v.z - q.z; let a = Math.atan2(dx, dz) - this.g.rotation.y; a = Math.atan2(s(a), c(a)); const cb = lim(a, -1.1, 1.1); this.cabY += (cb * .75 - this.cabY) * .12; this.olhaY = lim(a - this.cabY, -.5, .5); this.olhaX = lim(-Math.atan2(dy, Math.hypot(dx, dz)), -.35, .35);
  }
  sombra() { // mancha no chão: sem ela o boneco parece flutuar
    const g = this.g, P = this.pose, s = this.sb; if (!g.visible || P === 'sofa' || P === 'sentaCama' || P === 'dirige' || P === 'cafe' || P === 'privada' || P === 'pc' || P === 'deitada' && !this.noChao) { s.visible = false; return; } s.visible = true; const k = P === 'deitada' ? 1 : 0, y = g.rotation.y; s.position.set(g.position.x + (k ? Math.sin(y) * -.05 : 0), g.position.y + .014, g.position.z + (k ? Math.cos(y) * -.05 : 0)); s.rotation.y = y; s.scale.set(k ? .85 : this.alt * .46, 1, k ? this.alt * 1.15 : this.alt * .46);
  }
  luz(S, G) { this.sombra(); const q = this.g.position; for (const m of this.mats) S.poe(m, q.x, q.y + .9, q.z, G); }
  set ver(v) { this.g.visible = v; if (!v) this.sb.visible = false; }
}
export const POSE_I = I;
