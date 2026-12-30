/* A mesa do paiol em 3D: sala, canhão, velas, cargas, itens e câmera. Só desenha; quem manda é a direcao.js. */
import { T, U, abre, mat, contorno } from './gravura.js'; import { Boneco } from './bonecos.js'; import { chamas, raios, fumacas, claroes, faiscas, ceu } from './efeitos.js';
const V3 = T.Vector3, lim = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, amola = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), DOIS = Math.PI * 2;
const ANG = { 1: [0], 2: [0, 180], 3: [0, 142, 218], 4: [0, 124, 180, 236] };
export const RAIOV = .64;
export class Cena {
  constructor(tela, op) { op ||= {};
    const R = this.R = new T.WebGLRenderer({ canvas: tela, context: op.gl, antialias: op.aa !== false, powerPreference: 'high-performance', stencil: false }); R.outputColorSpace = T.LinearSRGBColorSpace; R.setClearColor(0x17100c); R.info.autoReset = true;
    this.S = new T.Scene(); this.cam = new T.PerspectiveCamera(40, 1, .08, 14); this.t = 0; this.lug = []; this.itens = new Map(); this.treme = 0; this.sorte = Math.random; this.moscas = []; this.calmo = false; this.raio = 0; this.prox = 6; this.tempestade = .3;
  }
  monta(b1, b2) {
    const A = abre(b1), B = abre(b2); this.G = { ...A.G, ...B.G }; this.info = A.cab.bichos; const G = this.G, S = this.S; this.M = mat(); this.C = contorno(); this.Cf = contorno(.6); this.Mi = mat({ lados: true, aro: .7 });
    const p = (n, m = this.M, c = this.C) => { const o = new T.Mesh(G[n], m); if (c) o.add(new T.Mesh(G[n], c)); return o; }; this.p = p;
    S.add(p('sala', mat({ aro: 0 }), null), p('mesa', this.M, null), p('varal', mat({ lados: true, aro: 0 }), null)); this.lampiao = new T.Group(); const lp = p('lampiao'); lp.position.y = -1.55; this.lampiao.add(lp); this.lampiao.position.set(-.55, 3.05, -1.1); S.add(this.lampiao);
    const ja = 3.42, w = 1.62, h = 1.42; this.ceu = new T.Mesh(new T.PlaneGeometry(w, h), ceu()); this.ceu.position.set(Math.sin(ja) * 3.86, .86, Math.cos(ja) * 3.86); this.ceu.rotation.y = ja + Math.PI; S.add(this.ceu);
    const c = this.canhao = new T.Group(); this.prato = new T.Group(); this.prato.add(p('prato', this.M, null)); c.add(p('carreta')); this.cano = new T.Group(); this.cano.position.set(0, .135, 0); this.cano.add(p('cano')); this.pav = p('pavio', this.M, this.Cf); this.cano.add(this.pav); c.add(this.cano); c.position.y = .034; this.prato.add(c); S.add(this.prato); this.giro = 0; this.giroA = 0; this.inc = -.05; this.incA = -.05; this.coice = 0; this.queima = -1;
    this.fl = chamas(32); this.ra = raios(24); this.fu = fumacas(56); this.cl = claroes(3); this.fa = faiscas(40); S.add(this.ra.o, this.fl.o, this.fu.o, this.cl.o, this.fa.o); this.fumos = []; this.fais = []; this.clar = [];
    this.cargas = new T.Group(); S.add(this.cargas); this.gastas = new T.Group(); S.add(this.gastas); this.bola = p('bala'); this.voo = new T.Mesh(new T.SphereGeometry(.05, 14, 10), new T.MeshBasicMaterial({ color: 0x17100c })); this.voo.visible = false; S.add(this.voo);
    this.olho = new V3(0, 1, 2.1); this.mira = new V3(0, .1, -.2); this.oA = this.olho.clone(); this.mA = this.mira.clone(); this.vista = 'mesa'; this.tamanho(960, 540);
  }
  tamanho(w, h, dpr = 1) { this.w = w; this.h = h; this.R.setPixelRatio(dpr); this.R.setSize(w, h, false); this.cam.aspect = w / h; U.borda.value = .0022 * Math.max(.8, Math.min(1.5, 700 / Math.min(w, h) / 1.2)); this.ajusta(); }
  /* em pé, abre o ângulo para caber a mesa toda */
  ajusta() { const a = this.cam.aspect, n = this.lug.length, half = a < .75 ? n > 3 ? .41 : n > 2 ? .38 : .29 : n > 3 ? .47 : n > 2 ? .44 : .35, v = Math.atan(half / a) * 360 / Math.PI; this.fov = lim(v, a > 1.05 && n > 2 ? 43 : 36, a < .75 ? 76 : 62); this.deitado = a > 1.05; }

  /* ---------- lugares ---------- */
  arruma(quem) { // [{ id, i, eu }] na ordem da mesa, começando por mim
    for (const l of this.lug) { this.S.remove(l.g); if (l.b) this.S.remove(l.b.g); } this.lug = []; const n = quem.length, A = ANG[n];
    quem.forEach((q, k) => { const a = A[k] * Math.PI / 180, L = { i: q.i, k, ang: a, eu: k === 0 && !q.fora, velas: [], g: new T.Group(), n, sai: 0 }; L.g.rotation.y = a; if (!L.eu || q.mostra) { L.b = new Boneco(q.id, this.G, this.info[q.id]); this.assento(L); this.S.add(L.b.g); } L.cast = new T.Group(); L.cast.position.set(0, 0, L.eu ? .80 : RAIOV); L.g.add(L.cast); L.its = new T.Group(); L.g.add(L.its); L.vid = new T.Group(); L.vid.visible = false; L.cast.add(L.vid); this.S.add(L.g); this.lug.push(L); }); this.ajusta(); this.itens.clear();
  }
  novoBoneco(id) { return new Boneco(id, this.G, this.info[id]); }
  assento(L) { const r = 1.36 + L.sai * .9, b = L.b.g; b.position.set(Math.sin(L.ang) * r, .2 - L.sai * .75, Math.cos(L.ang) * r); b.rotation.y = L.ang + Math.PI; }
  L(i) { return this.lug.find(l => l.i === i); }
  velas(i, n, acesas) { // arruma o castiçal com n velas
    const L = this.L(i), G = this.G, esp = L.n > 2 && !L.eu ? .082 : .108; L.cast.clear(); L.velas = []; const base = new T.Mesh(G.base, this.M); base.add(new T.Mesh(G.base, this.C)); base.scale.set(1.1 + n * .42 * esp / .1, 1, 1); L.cast.add(base);
    for (let k = 0; k < n; k++) { const x = (k - (n - 1) / 2) * esp, alto = .038 + (n > 2 ? .022 * Math.cos((k - (n - 1) / 2) / n * 2.6) : 0), v = { x, y: alto, on: k < acesas, f: k < acesas ? 1 : 0, s: (k * .37 + i * .21) % 1, alt: .82 + ((k * 7 + i * 3) % 5) * .055, cai: k < acesas ? 0 : 1 }; const c = new T.Mesh(G.copo, this.M); c.position.set(x, alto, 0); c.add(new T.Mesh(G.copo, this.Cf)); v.o = new T.Group(); const m = new T.Mesh(G.vela, this.M); m.add(new T.Mesh(G.vela, this.Cf)); v.o.add(m); v.o.position.set(x, alto + .006, 0); v.o.rotation.y = k * 2.1; L.cast.add(c, v.o); L.velas.push(v); }
    L.vid = new T.Group(); const vd = new T.Mesh(G.vidro, this.matVidro()), pe = new T.Mesh(G.vidroPe, this.M); vd.scale.set(1 + n * .42 * esp / .13, .95, 1); pe.scale.copy(vd.scale); L.vid.add(vd, pe); L.vid.visible = false; L.cast.add(L.vid);
  }
  matVidro() { return this.mv ||= new T.ShaderMaterial({ uniforms: { ...U, some: { value: 0 } }, side: T.DoubleSide, depthWrite: false, vertexShader: 'attribute float fase;varying float f;varying vec3 n,v;void main(){f=fase;vec4 m=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform vec3 tinta[8];varying float f;varying vec3 n,v;void main(){float a=abs(dot(normalize(n),normalize(v))),t=abs(fract(f)-.5)*2.;float q=mod(f,20.);bool br=q>3.1&&q<3.55||q>4.3&&q<4.45||q>13.1&&q<13.4;if(a>.26&&!br)discard;gl_FragColor=vec4(a<.10?tinta[0]:br&&a>.26?tinta[1]:tinta[4],1.);}' }); }
  acende(i, k) { const v = this.L(i).velas[k]; if (v) { v.on = true; v.cai = 0; this.faisca(this.pav0(i, k), 5, .5); } }
  apaga(i, k) { const v = this.L(i).velas[k]; if (v) { v.on = false; v.cai = 1; const p = this.pav0(i, k); this.fumo(p, .07, 1.5, 0, .22); this.fumo(p, .05, 2.2, 0, .3); } }
  pav0(i, k) { const L = this.L(i), v = L.velas[k] || { x: 0, y: .04, alt: 1 }; return L.cast.localToWorld(new V3(v.x, v.y + .165 * (v.alt || 1), 0)); }
  redoma(i, on) { const L = this.L(i); if (!on && L.vid.visible) { const p = this.pav0(i, 0); this.faisca(p, 14, 1.4); } L.vid.visible = on; L.vidT = on ? 0 : 1; }
  /* itens de quem está do outro lado, na mesa */
  poeItens(i, lista) { const L = this.L(i); if (L.eu) return; const muda = L.lista !== lista.join(); if (!muda) return; L.lista = lista.join(); L.its.clear(); const ap = L.n > 2, X = ap ? [-.225, .225, -.33, .33] : [-.34, .34, -.47, .47]; lista.forEach((id, k) => { const o = new T.Mesh(this.G['i.' + id], this.Mi); o.add(new T.Mesh(this.G['i.' + id], this.Cf)); const f = k >> 2; o.position.set(X[k % 4], 0, (ap ? .66 : .63) + f * .165); o.scale.setScalar(ap ? .86 : 1.05); o.rotation.y = Math.PI + (k * 1.3 % 1 - .5) * .7; o.userData.id = id; o.userData.k = k; L.its.add(o); }); }
  /* ---------- canhão ---------- */
  vira(i, ja) { const L = this.L(i); let a = L ? L.ang : i; while (a - this.giro > Math.PI) a -= DOIS; while (a - this.giro < -Math.PI) a += DOIS; this.giroA = a; this.incA = L ? .02 : -.05; if (ja) this.giro = a; }
  boca(d = .33) { return this.cano.localToWorld(new V3(0, 0, d)); }
  acendePavio(dur) { this.queima = 0; this.qd = dur; }
  dispara(bala, i) { const b = this.boca(), dir = this.boca(1).sub(this.boca(0)).normalize(); this.queima = -1; this.pav.scale.setScalar(1); if (bala) { this.coice = 1; this.treme = Math.max(this.treme, this.L(i)?.eu ? 1 : .6); this.clar.push({ p: b.clone().addScaledVector(dir, .06), t: 0, d: .16, s: .46 }); this.luzF = 1; const meu = this.L(i)?.eu; for (let k = 0; k < (meu ? 10 : 13); k++) { const v = dir.clone().multiplyScalar(meu ? .1 + this.sorte() * .25 : .5 + this.sorte()).add(new V3((this.sorte() - .5) * (meu ? 1.5 : .6), .16 + this.sorte() * .5, meu ? -.1 - this.sorte() * .5 : (this.sorte() - .5) * .4)); this.fumo(b.clone().addScaledVector(dir, this.sorte() * (meu ? .05 : .2)), (.09 + this.sorte() * .09) * (meu ? .8 : 1), (1.0 + this.sorte() * .8) * (meu ? .8 : 1), k % 3 === 0 ? 1 : 0, 0, v); } this.faisca(b, 16, 1.8, dir); this.vooV = { a: b.clone(), b: this.L(i) ? this.L(i).g.localToWorld(new V3(0, .24, this.L(i).eu ? 1.7 : 1.05)) : b, t: 0 }; } else { for (let k = 0; k < 4; k++) this.fumo(b.clone(), .05 + this.sorte() * .04, .9 + this.sorte() * .5, 0, 0, dir.clone().multiplyScalar(.22 + this.sorte() * .16).add(new V3(0, .1, 0))); this.coice = .12; } }
  fumo(p, s, d, esc = 0, sobe = .2, v) { if (this.fumos.length > 54) this.fumos.shift(); this.fumos.push({ p: p.clone(), s, d, t: 0, esc, v: v || new V3((this.sorte() - .5) * .04, sobe, (this.sorte() - .5) * .04), k: this.sorte(), r: this.sorte() * 6 }); }
  faisca(p, n, f = 1, dir) { for (let k = 0; k < n && this.fais.length < 40; k++) this.fais.push({ p: p.clone(), v: new V3((this.sorte() - .5) * f, this.sorte() * f * .8, (this.sorte() - .5) * f).addScaledVector(dir || new V3(), f), t: 0, d: .25 + this.sorte() * .4 }); }
  /* ---------- cargas ---------- */
  mostraCargas(L, B) { this.cargas.clear(); const n = L + B; for (let k = 0; k < n; k++) { const o = this.p(k < L ? 'bala' : 'vazia'); o.userData = { k, t: -k * .09, fase: 'desce', x: (k - (n - 1) / 2) * (n > 6 ? .098 : .115), r: (k * 37 % 10) / 10 }; o.visible = false; this.cargas.add(o); } this.incA = -.62; }
  carrega() { const o = this.cargas.children, ord = o.map((_, k) => k).sort(() => this.sorte() - .5); o.forEach((x, k) => { x.userData.fase = 'entra'; x.userData.t = -ord[k] * .1; x.userData.de = x.position.clone(); }); }
  gasta(k, bala, como) { const o = this.p(bala ? 'bala' : 'vazia'), a = -2.45 + k * .235, r = .535; o.scale.setScalar(.8); o.rotation.set(Math.PI / 2 - .12, 0, 0); const g = new T.Group(); g.add(o); g.userData = { a, r, t: 0, de: como === 'gancho' ? this.boca(.2) : this.cano.localToWorld(new V3(0, .02, -.28)) }; g.rotation.y = a + 1.2; o.position.y = .03; this.gastas.add(g); }
  limpaGastas() { this.gastas.clear(); }
  /* ---------- câmera ---------- */
  camera(v, i) { this.vista = v; this.vi = i; }
  alvoCam(o, m) {
    const em = !this.deitado, L = this.vi != null ? this.L(this.vi) : null; let dz = 0;
    if (this.vista === 'mesa') { const d2 = this.lug.length < 3 ? .22 : 0; o.set(em ? d2 * .6 : d2, em ? 1.30 : 1.10, em ? 2.42 : 2.24); m.set(em ? 0 : -d2 * .12, em ? .20 : .24, -.22); }
    else if (this.vista === 'mim') { o.set(.10, em ? .62 : .60, em ? 1.72 : 1.80); m.set(0, em ? .17 : .15, -.1); }
    else if (this.vista === 'ele' && L) { const a = L.ang, s = L.k <= (this.lug.length - 1) / 2 && this.lug.length > 2 ? 1 : -1; o.set(-Math.sin(a) * 1.35 + .52 * s * (this.lug.length > 2 ? 0 : 1), em ? .74 : .66, Math.max(.9, -Math.cos(a) * 1.55 + (em ? .5 : .1))); m.set(Math.sin(a) * .55, em ? .22 : .30, Math.cos(a) * .72); }
    else if (this.vista === 'cargas') { o.set(0, em ? .86 : .78, em ? 1.95 : 1.62); m.set(0, em ? .36 : .42, 0); }
    else if (this.vista === 'cano') { o.set(.05, .36, 1.02); m.set(0, .17, .1); }
    else if (this.vista === 'menu') { const g = Math.sin(this.t * .11) * .22; o.set(Math.sin(g) * 2.5 + (em ? 0 : .1), em ? .72 : .66, Math.cos(g) * 2.6 + (em ? .7 : 0)); m.set(em ? 0 : -.42, em ? .42 : .30, -.35); }
    else if (this.vista === 'rosto' && L) { const a = L.ang; o.set(Math.sin(a) * .18 + .16, .56, Math.cos(a) * .1 + .25); m.set(Math.sin(a) * 1.3, .50, Math.cos(a) * 1.3); }
    return dz;
  }
  passa(dt) {
    this.t += dt; const t = this.t; U.tempo.value = t; const k12 = Math.floor(t * 12) / 12;
    /* canhão: gira em trancos, como catraca */
    const dg = this.giroA - this.giro; if (Math.abs(dg) > .0008) { const v = lim(Math.abs(dg) * 3.4, .25, 2.6) * (this.pressa || 1); this.giro += Math.sign(dg) * Math.min(Math.abs(dg), v * dt); const d = Math.floor(this.giro / .13); if (d !== this.dente) { this.dente = d; this.aoDente?.(); } } this.girando = Math.abs(this.giroA - this.giro) > .012; this.prato.rotation.y = Math.round(this.giro / .022) * .022 + (Math.abs(this.giroA - this.giro) < .03 ? this.giro - Math.round(this.giro / .022) * .022 : 0);
    this.inc = amola(this.inc, this.incA, 6, dt); this.coice = Math.max(0, this.coice - dt * 2.2); this.cano.rotation.x = this.inc - this.coice * .10; this.cano.position.z = -this.coice * .09; this.canhao.position.z = -this.coice * .05;
    if (this.queima >= 0) { this.queima += dt; const u = lim(this.queima / this.qd); this.pav.scale.set(1, 1 - u * .8, 1 - u * .35); this.pav.position.set(0, .09 * u * .8, -.165 * u * .35); if (this.sorte() < dt * 40) this.faisca(this.ponta(), 1, .7); } else this.pav.position.set(0, 0, 0);
    /* velas */
    const lz = U.luz.value; let nf = 0, nr = 0, claro = 0; const vento = this.vento || 0; for (let s = 0; s < 4; s++) lz[s].w = 0; this.lug.forEach((L, s) => { L.cast.updateWorldMatrix(true, false); let q = 0; const c = new V3(); for (const v of L.velas) { v.f = amola(v.f, v.on ? 1 : 0, v.on ? 5 : 26, dt); const cai = v.cai * (1 - (v.cv = amola(v.cv ?? 1 - v.cai, v.cai ? 0 : 1, 9, dt))); v.o.scale.set(1, v.alt * (1 - cai * .42), 1); v.o.rotation.z = cai * .16 * (v.s > .5 ? 1 : -1); if (v.f > .02) { const p = L.cast.localToWorld(new V3(v.x, v.y + .172 * v.o.scale.y, 0)), tr = .86 + .14 * Math.sin(t * 9 + v.s * 20) * Math.sin(t * 5.3 + v.s * 9), g = L.eu ? .9 : 1; if (nf < 30) this.fl.poe(nf++, p.x, p.y - .004, p.z, .050 * g, v.s, v.f * tr, vento + Math.sin(t * 1.7 + v.s * 8) * .16); if (nr < 24) this.ra.poe(nr++, p.x, p.y + .035, p.z, (L.eu ? .105 : .15) * tr, v.s, v.f); c.add(p); q += v.f * tr; } } claro += q; if (q > .02) { c.multiplyScalar(1 / Math.max(1, L.velas.filter(v => v.f > .02).length)); lz[s].set(c.x, c.y + .10, c.z, Math.pow(q, .62) * (L.eu ? .30 : .36) * [1, 1, 1, .74, .56][this.lug.length]); } });
    if (this.queima >= 0) { const p = this.ponta(); this.fl.poe(nf++, p.x, p.y - .01, p.z, .036, .3, .7 + this.sorte() * .3, .2); this.ra.poe(Math.min(23, nr++), p.x, p.y, p.z, .10 + this.sorte() * .05, this.sorte(), 1); }
    for (let i = nf; i < 32; i++) this.fl.poe(i, 0, 0, 0, 0); for (let i = nr; i < 24; i++) this.ra.poe(i, 0, 0, 0, 0); this.fl.sobe(); this.ra.sobe();
    /* lampião balança com o mar batendo */
    this.lampiao.rotation.z = Math.sin(t * .9) * .035; this.lampiao.rotation.x = Math.sin(t * .7 + 1) * .025; lz[4].set(-.55 + Math.sin(t * .9) * .05, 1.42, -1.0, .34 + .03 * Math.sin(t * 7) + .34 * Math.max(0, 1 - claro / 4)); this.luzF = Math.max(0, (this.luzF || 0) - dt * 7); const b = this.boca(.42); lz[5].set(b.x, b.y + .1, b.z, this.luzF * (this.calmo ? 1.1 : 2.6)); /* raio lá fora */ this.prox -= dt; if (this.prox < 0) { this.prox = 9 + this.sorte() * 16; this.raio = 1; this.aoRaio?.(); } this.raio = Math.max(0, this.raio - dt * 2.4); const r = this.calmo ? 0 : this.raio > .55 || this.raio > .2 && this.raio < .36 ? this.raio : 0; this.ceu.material.uniforms.raio.value = r; lz[6].set(-.85, 1.1, -2.6, r * 2.2 + .13);
    /* fumaça, clarão e faísca */
    const F = this.fu; let i = 0; for (const f of this.fumos) { f.t += dt; f.p.addScaledVector(f.v, dt); f.v.multiplyScalar(1 - dt * 1.5); f.v.y += dt * .05; const u = f.t / f.d; F.poe(i++, f.p.x, f.p.y, f.p.z, f.s * (1 + u * 1.1), f.k, Math.floor(u * 9) / 9, f.esc, f.r + Math.floor(f.t * 6) * .14); } this.fumos = this.fumos.filter(f => f.t < f.d); for (; i < 56; i++) F.poe(i, 0, 0, 0, 0); F.sobe();
    i = 0; for (const c of this.clar) { c.t += dt; this.cl.poe(i++, c.p.x, c.p.y, c.p.z, c.s * (this.calmo ? .55 : 1) * (1 + c.t * 2), Math.floor(c.t * 24), c.t / c.d, 0, c.t * 9); } this.clar = this.clar.filter(c => c.t < c.d).slice(-3); for (; i < 3; i++) this.cl.poe(i, 0, 0, 0, 0); this.cl.sobe();
    i = 0; for (const f of this.fais) { f.t += dt; f.v.y -= dt * 2.2; f.p.addScaledVector(f.v, dt); if (i < 40) this.fa.poe(i++, f.p.x, f.p.y, f.p.z, .016 * (1 - f.t / f.d) + .003, 0, 0, 0, f.t * 8); } this.fais = this.fais.filter(f => f.t < f.d); for (; i < 40; i++) this.fa.poe(i, 0, 0, 0, 0); this.fa.sobe();
    if (this.vooV) { const v = this.vooV; v.t += dt / .16; this.voo.visible = v.t < 1; this.voo.position.lerpVectors(v.a, v.b, Math.min(1, v.t)); if (v.t >= 1) this.vooV = null; }
    /* cargas à mostra, depois para dentro do cano */
    for (const o of [...this.cargas.children]) { const d = o.userData; d.t += dt; if (d.fase === 'desce') { const u = lim(d.t / .28); o.visible = d.t > 0; const q = u < 1 ? 1 - Math.pow(1 - u, 3) : 1; o.position.set(d.x, .36 + (1 - q) * .5 + Math.sin(k12 * 2 + d.k) * .004, .30); o.rotation.set(-.18, d.r * 2 + (1 - q) * 3, 0); if (u >= 1 && !d.bateu) { d.bateu = 1; this.aoPousar?.(d.k); } } else { const u = lim(d.t / .3); if (u > 0) { const b = this.boca(.30); b.y += .02; o.position.lerpVectors(d.de, b, u); o.position.y += Math.sin(u * Math.PI) * .2; o.rotation.x = -.18 - u * 2.2; o.scale.setScalar(1 - u * .35); if (u >= 1) { this.cargas.remove(o); this.aoEntrar?.(); if (!this.cargas.children.length) this.incA = -.05; } } } }
    for (const g of this.gastas.children) { const d = g.userData; if (d.t < 1) { d.t = Math.min(1, d.t + dt / .55); const u = d.t, x = Math.sin(d.a) * d.r, z = Math.cos(d.a) * d.r; g.position.set(mix(d.de.x, x, u), mix(d.de.y, 0, u) + Math.sin(u * Math.PI) * .22, mix(d.de.z, z, u)); g.rotation.x = (1 - u) * 7; if (u === 1) this.aoCair?.(); } }
    for (const L of this.lug) { if (L.b) { L.sai = amola(L.sai, L.fora ? 1 : 0, 2.4, dt); this.assento(L); L.b.passa(dt); } }
    /* câmera */
    this.alvoCam(this.oA, this.mA); const kc = this.corta ? 99 : this.vista === 'mim' || this.vista === 'ele' ? 3.4 : 3; this.corta = false; this.olho.x = amola(this.olho.x, this.oA.x, kc, dt); this.olho.y = amola(this.olho.y, this.oA.y, kc, dt); this.olho.z = amola(this.olho.z, this.oA.z, kc, dt); this.mira.x = amola(this.mira.x, this.mA.x, kc, dt); this.mira.y = amola(this.mira.y, this.mA.y, kc, dt); this.mira.z = amola(this.mira.z, this.mA.z, kc, dt); this.treme = Math.max(0, this.treme - dt * 1.9); const tr = this.calmo ? 0 : this.treme * this.treme, z = this.zoom = amola(this.zoom ?? 1, this.zoomA ?? 1, 2, dt);
    const c = this.cam; c.position.copy(this.olho); c.position.x += Math.sin(t * .5) * .012 + Math.sin(t * 47) * .035 * tr; c.position.y += Math.sin(t * .63) * .009 + Math.sin(t * 53 + 1) * .035 * tr; c.lookAt(this.mira.x, this.mira.y, this.mira.z); c.rotation.z += Math.sin(t * 41) * .018 * tr; const fv = this.fov * z * (this.vm = amola(this.vm ?? 1, this.deitado && this.lug.length === 2 && this.vista === 'mim' ? 1.22 : 1, 3, dt)); if (Math.abs(c.fov - fv) > .01) { c.fov = fv; } c.updateProjectionMatrix();
    if (this.margem) { const [e, d, cima, baixo] = this.margem; c.setViewOffset(this.w, this.h, (d - e) / 2, (baixo - cima) / 2, this.w, this.h); }
  }
  ponta() { const u = this.queima >= 0 ? lim(this.queima / this.qd) : 0; return this.pav.localToWorld(new V3(.008, .165, -.21)); }
  desenha() { this.R.render(this.S, this.cam); }
  /* ponto do mundo → tela */
  tela(p) { const v = p.clone().project(this.cam); return { x: (v.x + 1) / 2 * this.w, y: (1 - v.y) / 2 * this.h, z: v.z }; }
  cabeca(i) { const L = this.L(i); return L?.b ? L.b.g.localToWorld(new V3(0, L.b.info.pesc + .62, .05)) : new V3(0, .5, 1); }
  rosto(i) { const L = this.L(i); return L?.b ? L.b.g.localToWorld(new V3(0, L.b.info.pesc + .24, .12)) : new V3(0, .8, 2); }
  peito(i) { const L = this.L(i); return L?.b ? L.b.g.localToWorld(new V3(0, L.b.info.pesc - .13, .2)) : new V3(0, .5, 1); }
  castical(i) { const L = this.L(i); return L.g.localToWorld(new V3(0, .12, L.cast.position.z)); }
}
