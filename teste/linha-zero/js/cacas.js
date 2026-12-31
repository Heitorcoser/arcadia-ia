// Caças: passam por cima da frente, soltam bomba ou metralham, e podem cair. MiG-29 (Rifeor) do nosso time claro, Jaguar (helijah) do outro. Créditos em licencas/LICENCAS.txt
// A rota é uma conta só do tempo: quem está na mesma sala vê o mesmo avião no mesmo lugar.
import { T, pilha, textura } from './motor.js';
import { lim, mix, suave, acaso, angulo, dist } from './nucleo.js';
const V0 = 205, LONGE = 2700, VIDA = 26, G = 9.81, CAMADAS = ['fus', 'asa', 'leme', 'flap', 'tomada', 'bocal', 'missil', 'suporte', 'cab', 'miudo', 'jag', 'jagd', 'dentro', 'banco'], NORM = 10;
// bocais dos motores e nariz de cada um, em metros
const AVIAO = [{ n: 'mig', bo: [[-.87, -.4, 6.6], [.87, -.4, 6.6]], ca: [-.75, .15, -4.6], r: .42 }, { n: 'jag', bo: [[-.47, -.55, 5.7], [.47, -.55, 5.7]], ca: [-.55, -.6, -3.4], r: .3 }];
const CANHAO = { id: 'caca', v0: 850, arrasto: .00045, forca: 3.4, som: { tiro: 'tiro' }, espalha: 1, clar: 2 };
const VS = `in vec4 position;in vec4 normal;in vec2 uv;in vec4 iA,iB,iC,iD;uniform vec4 uCx,uUv;out vec3 vP,vN,vL;out vec2 vU;flat out float vC;flat out vec4 vD;void main(){vec4 e=vec4(position.xyz*65535.*uCx.w+uCx.xyz,1.);vC=position.w*65535.;vL=e.xyz;vU=uv*uUv.zw+uUv.xy;vD=iD;vP=vec3(dot(iA,e),dot(iB,e),dot(iC,e));vec3 n=normal.xyz;vN=vec3(dot(iA.xyz,n),dot(iB.xyz,n),dot(iC.xyz,n));gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`;
const FS = `in vec3 vP,vN,vL;in vec2 vU;flat in float vC;flat in vec4 vD;out vec4 o;uniform mediump sampler2DArray uCo;
#ifdef RELEVO
uniform mediump sampler2DArray uNo;
#endif
#ifdef OITO
uniform sampler2D u8;
#endif
void main(){int c=int(vC+.5);vec3 n=normalize(vN),v=normalize(uCam-vP);if(dot(n,v)<0.)n=-n;vec3 a=vec3(.02);float ru=.5,me=0.,vi=0.;
if(c<14){vec4 k=texture(uCo,vec3(vU,float(c)));
#ifdef OITO
if(c==0)k=texture(u8,vU);
#endif
a=k.rgb;ru=clamp(k.a,.12,1.);
#ifdef RELEVO
if(c<10){vec4 m=texture(uNo,vec3(vU,float(c)));me=m.b*.7;vec3 dx=dFdx(vP),dy=dFdy(vP);vec2 ux=dFdx(vU),uy=dFdy(vU);float d=ux.x*uy.y-uy.x*ux.y;if(abs(d)>1e-12){vec3 t=normalize((dx*uy.y-dy*ux.y)*sign(d)),b=normalize((dy*ux.x-dx*uy.x)*sign(d));vec2 q=(m.rg*2.-1.)*.8;n=normalize(n+t*q.x-b*q.y);}}
#endif
}else if(c==21){
#ifdef DENTRO
if(fract(dot(floor(gl_FragCoord.xy),vec2(.5)))<.25&&abs(dot(n,v))>.35)discard;
#endif
a=vec3(.018,.024,.03);ru=.06;vi=1.;}
float q=vD.x;/* queimado */a=mix(a,vec3(.018,.016,.015),q*.92);ru=mix(ru,.95,q);me*=1.-q;vi*=1.-q;
float so=sombra(vP,n);vec3 cor=ilumina(a*(1.-me*.75),n,vP,.55+.45*clamp(n.y*.5+.5,0.,1.),ru,.05+.2*(1.-ru),0.,so);
vec3 r=reflect(-v,n);float f=pow(1.-max(dot(n,v),0.),5.);vec3 ce=mix(uBase*.6,mix(uHor,uCeu,clamp(r.y*1.4,0.,1.)),smoothstep(-.12,.1,r.y));cor+=ce*((.04+.7*f)*(1.-ru)*(1.-ru)+me*a*.8+vi*(.05+.6*f))+uCorSol*so*pow(max(dot(r,uSol),0.),mix(500.,14.,ru))*(1.-ru)*(.35+vi*2.);
if(c==5||c==10||c==11){float z=c==5?smoothstep(5.2,6.9,vL.z):smoothstep(5.,5.6,vL.z)*step(length(vec2(abs(vL.x)-.47,vL.y+.55)),.33);cor+=vec3(2.6,1.05,.3)*z*z*vD.y*max(0.,dot(normalize(vN),v))*.8;}
o=vec4(nevoa(cor,vP),1.);}`;
export class Cacas {
  constructor(j) { this.j = j; this.L = []; this.B = []; this.t = 0; this.prox = 1e9; this.nid = 0; this.g = {}; this.pronto = 0; this.ultA = 0; this.on = 1; }
  // ---------- baixar: só quando a partida já está andando ----------
  async carrega() {
    if (this.vem) return this.vem; return this.vem = (async () => { const j = this.j, mo = j.mo, N = mo.nivel, S = [256, 512, 512, 1024, 2048][N], ar = S > 1024 ? 2048 : 1024, u = CAMADAS.slice(0, N > 2 ? 14 : 11).map(n => `tex/caca/${n}_${n == 'jagd' ? 1024 : ar}.webp`);
      const [pk, alta, co] = await Promise.all([j.pacote('caca.bin'), N > 2 ? j.pacote('caca_alta.bin') : null, pilha(mo, u, S, { srgb: 1 })]); let no = null; if (N > 2) no = await pilha(mo, CAMADAS.slice(0, NORM).map(n => `tex/caca/${n}_n.webp`), 1024, {}); this.U = { uCo: { value: co }, ...(no ? { uNo: { value: no } } : {}) }; const R = no ? { RELEVO: 1 } : {};
      for (const a of AVIAO) { this.faz(a.n, pk.malhas[a.n], R); this.faz(a.n + '_l', pk.malhas[a.n + '_l'], {}); if (alta) this.faz(a.n + '_a', alta.malhas[a.n], { ...R, DENTRO: 1 }); }
      this.bomba(); this.pronto = 1; if (N > 3) this.ultra().catch(e => console.warn('pintura 8k', e)); })().catch(e => { console.warn('caças', e); this.vem = null; this.falhou = (this.falhou || 0) + 1; });
  }
  // só no Ultra: o MiG-29 com toda a malha e a pintura de 8192
  async ultra() {
    const j = this.j, mo = j.mo, g = mo.r.getContext(), pk = await j.pacote('caca_ultra.bin'), def = { RELEVO: 1, DENTRO: 1 }; let u8 = null; if (g.getParameter(g.MAX_TEXTURE_SIZE) >= 8192) { const im = await createImageBitmap(await (await fetch('tex/caca/fus_8192.webp')).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); u8 = new T.Texture(im); u8.flipY = false; u8.premultiplyAlpha = false; u8.format = T.RGBAFormat; u8.internalFormat = 'SRGB8_ALPHA8'; u8.wrapS = u8.wrapT = T.RepeatWrapping; u8.minFilter = T.LinearMipmapLinearFilter; u8.generateMipmaps = true; u8.anisotropy = 8; u8.needsUpdate = true; def.OITO = 1; } if (u8) this.U.u8 = { value: u8 }; const v = this.g.mig_a; this.faz('mig_a', pk.malhas.mig, def); if (v) this.j.mo.mundo.remove(v.o);
  }
  faz(nome, m, def) {
    const g = new T.BufferGeometry(), mo = this.j.mo; g.setAttribute('position', new T.BufferAttribute(m.P, 4, true)); g.setAttribute('normal', new T.BufferAttribute(m.N, 4, true)); g.setAttribute('uv', new T.BufferAttribute(m.U, 2, true)); g.setIndex(new T.BufferAttribute(m.I, 1)); const q = mo.inst(g, { iA: 4, iB: 4, iC: 4, iD: 4 }, 4); q.tris = m.I.length / 3; const mt = mo.mat(VS, FS, { ...this.U, uCx: { value: new T.Vector4(...m.mn, m.e / 65535) }, uUv: { value: new T.Vector4(...m.um, ...m.ue) } }, { def, side: T.DoubleSide }), o = mo.malha(q, mt, mo.mundo, 3); this.g[nome] = { q, o };
  }
  bomba() { // corpo, ogiva e quatro aletas: 1,9 m
    const P = [], N = [], C = [], I = [], L = 10, R = [[0, -.95], [.09, -.88], [.155, -.7], [.165, -.45], [.165, .25], [.12, .6], [.07, .8], [.07, .92], [0, .92]]; for (const [i, [r, z]] of R.entries()) for (let k = 0; k <= L; k++) { const a = k / L * 6.2832; P.push(Math.cos(a) * r, Math.sin(a) * r, z); N.push(Math.cos(a), Math.sin(a), 0); if (i && k) { const b = i * (L + 1) + k; I.push(b, b - 1, b - L - 2, b, b - L - 2, b - L - 1); } } for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + .785, c = Math.cos(a), s = Math.sin(a), b = P.length / 3; for (const [r, z] of [[.06, .5], [.24, .68], [.24, .95], [.06, .95]]) { P.push(c * r, s * r, z); N.push(-s, c, 0); } I.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(N), 3)); g.setIndex(I); const mo = this.j.mo, q = mo.inst(g, { iA: 4, iB: 4, iC: 4 }, 24); mo.malha(q, mo.mat(`in vec3 position,normal;in vec4 iA,iB,iC;out vec3 vP,vN;void main(){vec4 e=vec4(position,1.);vP=vec3(dot(iA,e),dot(iB,e),dot(iC,e));vN=vec3(dot(iA.xyz,normal),dot(iB.xyz,normal),dot(iC.xyz,normal));gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`, `in vec3 vP,vN;out vec4 o;void main(){vec3 n=normalize(vN);if(dot(n,uCam-vP)<0.)n=-n;o=vec4(nevoa(ilumina(vec3(.075,.085,.055),n,vP,.8,.55,.1,0.,1.),vP),1.);}`, {}, { side: T.DoubleSide }), mo.mundo, 4); this.gb = q;
  }
  // ---------- a rota ----------
  // o: lado, tipo ('bomba' ou 'tiro'), alvo x z, rumo a, base y (chão), vira -1 ou 1. s é a distância até o alvo
  onde(o, t) {
    const s = V0 * t - LONGE, d = o.tipo == 'tiro' ? mix(1, 0, suave(-1500, -560, s)) : 1, sai = Math.max(0, s - 260), al = o.tipo == 'tiro' ? 50 + d * 215 + (s > -170 ? Math.min(340, (s + 170) ** 2 * .00042) : 0)   : 100 + suave(-1000, -2600, s) * 170 + Math.min(520, sai * sai * .00032), la = o.vira * (Math.min(1, sai / 1600) ** 2 * 1150 + Math.max(0, sai - 1600) * 1.35) + o.vira * -240 * suave(-1300, -2700, s), f = [-Math.sin(o.a), -Math.cos(o.a)]; return [o.x + f[0] * s - f[1] * la, o.y + al, o.z + f[1] * s + f[0] * la];
  }
  // quem manda na sala escolhe onde e quando. Devolve o ataque, ou nada se não for bom
  planeja(lado, o = {}) {
    const j = this.j, G_ = j.guerra, P = j.partida, b = P.bases[lado], ini = G_.A[1 - lado].filter(s => !s.noCarro || 1), meus = G_.A[lado], eu = j.maos?.s, alvos = []; if (o.x === undefined) { for (const s of ini) { let n = 0; for (const q of ini) if (dist(q.x, q.z, s.x, s.z) < 35) n++; if (meus.some(q => dist(q.x, q.z, s.x, s.z) < 75) || lado == (j.lado | 0) && dist(j.p.x, j.p.z, s.x, s.z) < 85) continue; const B = P.bases[1 - lado]; if (dist(s.x, s.z, B.x, B.z) < 170) continue; /* na base ninguém é bombardeado */ const d = dist(s.x, s.z, j.p.x, j.p.z); const c = s.emCasa; /* casa com inimigo dentro: a bomba vai na casa */ alvos.push(c && !c.caiu && dist(j.p.x, j.p.z, c.x, c.z) > 45 ? [n + 2.5 + (d < 700 ? 2.5 : 0) + acaso() * 2.5, c.x, c.z, 'bomba'] : [n + (d < 700 ? 2.5 : 0) + acaso() * 2.5, s.x, s.z]); } if (lado != (j.lado | 0) && !j.voa && !j.caido && dist(j.p.x, j.p.z, P.base().x, P.base().z) > 190 && acaso() < .35) { const a = acaso() * 6.28, r = 38 + acaso() * 30; /* perto dele, nunca em cima */ alvos.push([9, j.p.x + Math.cos(a) * r, j.p.z + Math.sin(a) * r]); } if (!alvos.length) return 0; alvos.sort((p, q) => q[0] - p[0]); [, o.x, o.z] = alvos[0]; o.tipo ||= alvos[0][3]; }
    const a = o.a ?? Math.atan2(b.x - o.x, b.z - o.z) + (acaso() - .5) * 1.1, f = [-Math.sin(a), -Math.cos(a)]; let y = -1e9; for (let s = -600; s <= 700; s += 100) y = Math.max(y, j.mapa.altura(o.x + f[0] * s, o.z + f[1] * s)); return { lado, tipo: o.tipo || (acaso() < .55 ? 'bomba' : 'tiro'), x: o.x, z: o.z, a, y, vira: acaso() < .5 ? -1 : 1 };
  }
  // começa um ataque. fila: segundos já passados quando a notícia chega
  entra(o, ja = 0) { if (!o || this.L.length > 3) return 0; const c = { ...o, id: o.id ?? ++this.nid, t: ja, vida: 100, q: 0, nb: 0, nt: 0, rs: 0, est: 'voa', p: null, som: null }; this.L.push(c); this.carrega(); if (!this.j.rede?.cli) this.j.rede?.manda_?.('av', [c.id, c.lado, c.tipo == 'tiro' ? 1 : 0, c.x, c.z, c.a, c.y, c.vira]); return c; }
  chama(lado, o) { const p = this.planeja(lado, o || {}); return p ? this.entra(p) : 0; }
  zera() { for (const c of this.L) this.cala(c); this.L.length = 0; this.B.length = 0; this.prox = this.t + 45 + acaso() * 20; }
  // ---------- o tempo todo ----------
  quadro(dt) {
    const j = this.j, P = j.partida, D = P?.D; if (!P?.on || P.espera) { if (!this.L.length) return; } else if (this.dp !== D) { this.dp = D; this.zera(); } this.t += dt;
    if (P?.on && !D?.fim && !j.rede?.cli && this.on) { if (!this.vem && this.t > this.prox - 45 && (this.falhou || 0) < 3) this.carrega(); if (this.pronto && this.t > this.prox) { const l = acaso() < .5 ? 1 - this.ultA : this.ultA, o = this.planeja(l) || this.planeja(1 - l); if (o) { this.ultA = o.lado; this.prox = this.t + 75 + acaso() * 70; this.entra(o); } else this.prox = this.t + 12; } }
    /* quem está de visita baixa antes, para já ver o primeiro */ if (P?.on && j.rede?.cli && !this.vem && this.t > 8 && (this.falhou || 0) < 3) this.carrega();
    for (let i = this.L.length - 1; i >= 0; i--) if (!this.voa(this.L[i], dt)) { this.cala(this.L[i]); this.L.splice(i, 1); } this.cai(dt); this.desenha();
  }
  voa(c, dt) {
    const j = this.j, A = AVIAO[c.lado], cli = j.rede?.cli; c.t += dt; if (c.est == 'chao') { c.tch += dt; return c.tch < 150; }
    if (c.est == 'caindo') { c.v[1] -= G * dt * .8; c.v[0] *= 1 - dt * .05; c.v[2] *= 1 - dt * .05; for (let i = 0; i < 3; i++) c.p[i] += c.v[i] * dt; c.gir += dt * c.vira * 2.4; c.q = Math.min(1, c.q + dt * .5); this.rasto(c, dt, 1); const y = j.mapa.altura(c.p[0], c.p[2]); if (c.p[1] < y + 1) this.bateu(c, y); else this.pose(c, c.v); this.ouve(c); return 1; }
    if (c.t > VIDA) return 0; const p = this.onde(c, c.t), q = this.onde(c, c.t + .08), v = p.map((k, i) => (q[i] - k) / .08), s = V0 * c.t - LONGE; if (c.v) { const r0 = Math.atan2(-c.v[0], -c.v[2]), r1 = Math.atan2(-v[0], -v[2]), w = angulo(r1 - r0) / Math.max(dt, .001); c.inc = (c.inc || 0) + (lim(Math.atan(w * V0 / G), -1.25, 1.25) - (c.inc || 0)) * Math.min(1, dt * 3); } c.p = p; c.v = v; this.pose(c, v);
    if (!c.viu && s > -1500) { c.viu = 1; this.avisa(c); } if (c.tipo == 'bomba') this.solta(c, s); else this.metralha(c, s, dt); if (!cli) this.leva(c); if (c.vida < 55) this.rasto(c, dt, 0); this.ouve(c); return 1;
  }
  pose(c, v) { const M = c.M ||= new T.Matrix4(), l = Math.hypot(...v), E = this._e ||= new T.Euler(); E.set(Math.asin(lim(v[1] / l, -1, 1)), Math.atan2(-v[0], -v[2]), (c.inc || 0) + (c.gir || 0), 'YXZ'); M.makeRotationFromEuler(E).setPosition(c.p[0], c.p[1], c.p[2]); }
  mundo(c, q) { return (this._v ||= new T.Vector3()).set(...q).applyMatrix4(c.M).toArray(); }
  // quatro bombas em fila. A conta da queda faz a do meio cair no alvo
  solta(c, s) { const h = this.onde(c, c.t)[1] - c.y, tf = Math.sqrt(2 * Math.max(20, h) / G), av = V0 * tf * .72, N = 4, pa = 26; while (c.nb < N && s > -av + (c.nb - (N - 1) / 2) * pa) { const w = this.mundo(c, [(c.nb % 2 ? 1 : -1) * 2.2, -.9, .2]); this.B.push({ p: w, v: [c.v[0] * .985, c.v[1], c.v[2] * .985], k: .11, t: 0, lado: c.lado }); c.nb++; if (c.nb == 1) this.foge(c); } }
  // os do outro lado perto da fila de bombas se jogam no chão ou correm para o lado
  foge(c) { const G_ = this.j.guerra; if (!G_ || this.j.rede?.cli) return; const f = [-Math.sin(c.a), -Math.cos(c.a)]; let n = 0; for (const s of G_.A[1 - c.lado]) { const k = s.cb; if (!k?.pode || s.noCarro || s.ajuda) continue; const X = s.x - c.x, Z = s.z - c.z, ao = X * f[0] + Z * f[1], la = X * -f[1] + Z * f[0]; if (Math.abs(ao) > 110 || Math.abs(la) > 60) continue; k.sup = Math.min(1.3, k.sup + .5); if (acaso() < .35 + k.exp * .5 && !s.emCasa) { s.desvia = { t: 2.6, rumo: Math.atan2(-(la > 0 ? -f[1] : f[1]), -(la > 0 ? f[0] : -f[0])) }; k.P = null; } if (!n++) G_.fala(k, 'aviaobomba'); } }
  // mergulha e varre uma linha de chão de 150 metros que passa pelo alvo
  metralha(c, s, dt) {
    if (s < -640 || s > -215) return; const j = this.j, f = [-Math.sin(c.a), -Math.cos(c.a)], A = AVIAO[c.lado]; if (!c.nt) this.foge(c); c.nt += dt * 22; const D = c.at ||= { lado: c.lado, fp: 0, x: 0, z: 0, yv: 0, caca: 1, nid: -c.id, cb: null }; let n = 0; while (c.nt > 1 && n++ < 4) { c.nt--; c.tiros = (c.tiros || 0) + 1; const k = (s + 640) / 425, ao = -75 + k * 150, o = this.mundo(c, A.ca), x = c.x + f[0] * ao + (acaso() - .5) * 9, z = c.z + f[1] * ao + (acaso() - .5) * 9, y = j.mapa.altura(x, z), d = [x - o[0], y - o[1], z - o[2]], l = Math.hypot(...d); d[1] += l * l * .0000068 * l / l; D.x = o[0]; D.z = o[2]; D.yv = o[1]; const m = Math.hypot(...d), R = j.rede, an = R?.aplica; if (R) R.aplica = 1; try { j.balas?.solta(o, d.map(q => q / m), CANHAO, D, 1); } finally { if (R) R.aplica = an; } if (c.tiros % 3 == 0) { j.ef?.poe({ t: 2, x: o[0], y: o[1], z: o[2], vx: c.v[0], vy: c.v[1], vz: c.v[2], w: 1.3, g: 0, a: 1, cor: [1, .7, .35], s: 0, rot: acaso() * 6, vr: 0, v: 0, d: .06, ar: 0, pe: 0 }); (c.terra ||= []).push([x, y, z, j.balas ? l / 780 : .5]); } if (c.tiros % 2) j.som?.toca('longe', { p: o, v: .9, ref: 60, max: 2200, ar: 260, tom: 1.5, solto: .06 }); }
  }
  avisa(c) { const j = this.j, eu = c.lado == (j.lado | 0), G_ = j.guerra; let M = null, m = 260; for (const s of G_?.A[j.lado | 0] || []) if (s.cb?.pode) { const d = dist(s.x, s.z, j.p.x, j.p.z); if (d < m) { m = d; M = s; } } if (dist(c.x, c.z, j.p.x, j.p.z) > 900) return; if (M && !j.rede?.cli) G_.fala(M.cb, eu ? 'aviaonosso' : 'aviaodeles'); else if (!M) j.diz?.(eu ? 'Caça do seu time chegando' : 'Caça inimigo chegando! Procure abrigo'); }
  // ---------- tiro no avião ----------
  leva(c) {
    const j = this.j, B = j.balas; if (!B) return; for (let i = B.L.length - 1; i >= 0; i--) { const b = B.L[i]; if (b.dono === c.at || b.dono?.caca || Math.abs(b.p[1] - c.p[1]) > 30) continue; const X = c.p[0] - b.p[0], Y = c.p[1] - b.p[1], Z = c.p[2] - b.p[2]; if (X * X + Y * Y + Z * Z > 1600) continue; const t = X * b.d[0] + Y * b.d[1] + Z * b.d[2]; if (t < -4 || t > 32) continue; if (X * X + Y * Y + Z * Z - t * t > 6.5) continue; B.L.splice(i, 1); this.dano(c, 2.4 * (b.e || 1), b.dono); }
    for (const r of B.R || []) if (dist(r.p[0], r.p[2], c.p[0], c.p[2]) < 9 && Math.abs(r.p[1] - c.p[1]) < 7) { r.t = 99; this.dano(c, 200, r.dono); }
  }
  dano(c, n, quem) { if (c.est != 'voa') return; c.vida -= n; if (c.vida > 0) return; this.derruba(c); const j = this.j; if (quem?.fp) { j.diz?.('Você derrubou o caça!'); if (j.partida) j.partida.R.abateu++; } j.rede?.manda_?.('avx', [c.id]); }
  derruba(c) { if (c.est != 'voa' || !c.p) { c.est = 'caindo'; c.p ||= this.onde(c, c.t); c.v ||= [0, -20, 0]; } c.est = 'caindo'; c.gir = 0; c.vida = 0; const j = this.j, ef = j.ef; if (ef) for (let i = 0; i < 6; i++) ef.poe({ t: 4, x: c.p[0], y: c.p[1], z: c.p[2], vx: c.v[0] * .6, vy: c.v[1], vz: c.v[2] * .6, w: 3, g: 5, a: 1, cor: [1, 1, 1], s: acaso(), rot: acaso() * 6, vr: 0, v: 0, d: 1.4, ar: 1, pe: 0, D: [acaso() - .5, 1, acaso() - .5] }); j.som?.toca('explosaol', { p: c.p, v: 1, ref: 80, max: 4000, ar: 700 }); }
  bateu(c, y) { const j = this.j; c.est = 'chao'; c.tch = 0; c.q = 1; c.p[1] = y + .4; const v = [...c.v]; v[1] = -Math.hypot(v[0], v[2]) * .12; c.inc = .35 * c.vira; c.gir = 0; this.pose(c, v); if (!j.rede?.cli) { j.fogo?.explode([c.p[0], y + .5, c.p[2]], 2.6, null, 0); j.granada?.buraco(c.p[0], c.p[2], 3.2, 1); j.guerra?.barulho(c.p[0], c.p[2], 700, 'tiro', null); } }
  rasto(c, dt, forte) { const ef = this.j.ef; if (!ef) return; c.rs += dt * (forte ? 26 : 14); let n = 0; while (c.rs > 1 && n++ < 5) { c.rs--; const w = this.mundo(c, [(acaso() - .5) * 1.4, 0, 6]), k = .1 + acaso() * .08; ef.poe({ t: 0, x: w[0], y: w[1], z: w[2], vx: c.v[0] * .05, vy: .6, vz: c.v[2] * .05, w: forte ? 1.8 : 1, g: forte ? 2.6 : 1.7, a: forte ? .8 : .5, cor: [k, k, k], s: acaso(), rot: acaso() * 6, vr: .4, v: 0, d: forte ? 5 : 3, ar: .5, pe: -.02 }); if (forte && acaso() < .6) ef.poe({ t: 4, x: w[0], y: w[1], z: w[2], vx: c.v[0] * .5, vy: c.v[1] * .5, vz: c.v[2] * .5, w: 1.8, g: 1.5, a: 1, cor: [1, 1, 1], s: acaso(), rot: 0, vr: 0, v: 0, d: .7, ar: 1, pe: 0, D: [0, 1, 0] }); } }
  // ---------- bombas no ar ----------
  cai(dt) {
    const j = this.j; for (let i = this.B.length - 1; i >= 0; i--) { const b = this.B[i]; b.t += dt; const k = 1 - b.k * dt; b.v[0] *= k; b.v[2] *= k; b.v[1] -= G * dt; const a = [...b.p]; for (let q = 0; q < 3; q++) b.p[q] += b.v[q] * dt; if (!b.ass && b.p[1] - j.mapa.altura(b.p[0], b.p[2]) < 95) { b.ass = 1; j.som?.toca('zuni', { p: b.p, v: .8, ref: 22, max: 420, tom: .42, solto: .1 }); }
      const d = b.p.map((v, q) => v - a[q]), l = Math.hypot(...d) || 1, y = j.mapa.altura(b.p[0], b.p[2]), h = b.p[1] - y < 40 ? j.col.raio(...a, d[0] / l, d[1] / l, d[2] / l, l, { vidro: 0 }) : null; if (h || b.p[1] < y || b.t > 14) { this.B.splice(i, 1); if (j.rede?.cli) continue; const P = h ? a.map((v, q) => v + d[q] / l * Math.max(0, h.t - .3)) : [b.p[0], y + .4, b.p[2]]; this.estoura(P); } }
    for (const c of this.L) if (c.terra) for (let i = c.terra.length - 1; i >= 0; i--) { const q = c.terra[i]; if ((q[3] -= dt) < 0) { c.terra.splice(i, 1); const ef = j.ef; if (ef) for (let n = 0; n < (j.mo.nivel > 1 ? 4 : 2); n++) ef.poe({ t: 0, x: q[0] + (acaso() - .5), y: q[1] + .1, z: q[2] + (acaso() - .5), vx: (acaso() - .5) * 2, vy: 3 + acaso() * 4, vz: (acaso() - .5) * 2, w: .35, g: 1.1, a: .6, cor: [.24, .19, .13], s: acaso(), rot: acaso() * 6, vr: .5, v: 0, d: .9 + acaso() * .8, ar: 2, pe: .5 }); } }
  }
  estoura(P) { const j = this.j, y = j.mapa.altura(P[0], P[2]); j.fogo?.explode(P, 2, null, 1); j.granada?.estilhaco(P, 2, null, 34); if (P[1] - y < 1.5) j.granada?.buraco(P[0], P[2], 2.6, .85); j.guerra?.barulho(P[0], P[2], 800, 'tiro', null); }
  // ---------- o que se vê ----------
  desenha() {
    if (!this.pronto) return; const cam = this.j.mo.cam.position, N = this.j.mo.nivel, n = {}; for (const k in this.g) n[k] = 0; for (const c of this.L) { if (!c.M) continue; const d = Math.hypot(c.p[0] - cam.x, c.p[1] - cam.y, c.p[2] - cam.z), a = AVIAO[c.lado].n, k = this.g[a + '_a'] && d < 420 ? a + '_a' : d < [220, 300, 420, 900, 1200][N] ? a : a + '_l', { q } = this.g[k], i = n[k]++, e = c.M.elements, L = q.lotes; if (i > 3) continue; L.iA.setXYZW(i, e[0], e[4], e[8], e[12]); L.iB.setXYZW(i, e[1], e[5], e[9], e[13]); L.iC.setXYZW(i, e[2], e[6], e[10], e[14]); L.iD.setXYZW(i, c.q || 0, c.est == 'voa' ? 1 : 0, 0, 0);
      if (c.est == 'voa' && d < 2600) for (const b of AVIAO[c.lado].bo) { const w = this.mundo(c, b), ef = this.j.ef; ef?.poe({ t: 2, x: w[0], y: w[1], z: w[2], vx: c.v[0], vy: c.v[1], vz: c.v[2], w: .9 + acaso() * .25, g: 0, a: .8, cor: [1, .55, .28], s: 0, rot: 0, vr: 0, v: 0, d: .025, ar: 0, pe: 0 }); } }
    for (const k in this.g) { const { q } = this.g[k]; if (q.instanceCount || n[k]) for (const a of Object.values(q.lotes)) a.needsUpdate = true; q.instanceCount = Math.min(4, n[k]); }
    const q = this.gb; if (q) { let i = 0; const M = this._mb ||= new T.Matrix4(), A = new T.Vector3(), Z = new T.Vector3(), Y = new T.Vector3(0, 1, 0); for (const b of this.B) { if (i > 23) break; A.set(...b.p); Z.set(b.p[0] + b.v[0], b.p[1] + b.v[1], b.p[2] + b.v[2]); M.lookAt(A, Z, Y).setPosition(A); const e = M.elements, L = q.lotes; L.iA.setXYZW(i, e[0], e[4], e[8], e[12]); L.iB.setXYZW(i, e[1], e[5], e[9], e[13]); L.iC.setXYZW(i++, e[2], e[6], e[10], e[14]); } if (i || q.instanceCount) for (const a of Object.values(q.lotes)) a.needsUpdate = true; q.instanceCount = i; }
  }
  // ---------- o que se ouve: o ronco chega atrasado, grave e enorme quando o avião já passou ----------
  ouve(c) {
    const j = this.j, S = j.som, x = S?.x; if (!x || x.state != 'running' || !S.g) return; if (!c.som) { const n = this.ruido ||= (() => { const b = x.createBuffer(1, x.sampleRate * 3, x.sampleRate), d = b.getChannelData(0); let a = 0, e = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; a = a * .985 + w * .12; e = e * .6 + w * .4; d[i] = a * .8 + e * .22; } const m = x.sampleRate * .3 | 0; for (let i = 0; i < m; i++) { const k = i / m; d[i] = d[i] * k + d[d.length - m + i] * (1 - k); } return b; })(), s = x.createBufferSource(); s.buffer = n; s.loop = true; s.loopEnd = 2.7; const lp = x.createBiquadFilter(), ap = x.createBiquadFilter(), ga = x.createGain(), g = x.createGain(), pn = x.createStereoPanner?.(); lp.type = 'lowpass'; ap.type = 'bandpass'; ap.Q.value = 5; ga.gain.value = .5; g.gain.value = 0; s.connect(lp); lp.connect(g); s.connect(ap); ap.connect(ga); ga.connect(g); if (pn) { g.connect(pn); pn.connect(S.g); } else g.connect(S.g); s.start(0, Math.random() * 2); c.som = { s, lp, ap, ga, g, pn }; }
    // o som que chega agora saiu dele há d/343 segundos
    const cam = j.mo.cam.position; let te = c.t; if (c.est == 'voa') for (let i = 0; i < 4; i++) { const q = this.onde(c, te); te = c.t - Math.hypot(q[0] - cam.x, q[1] - cam.y, q[2] - cam.z) / 343; } const p = c.est == 'voa' ? this.onde(c, te) : c.p, q = c.est == 'voa' ? this.onde(c, te + .05) : p, D = [p[0] - cam.x, p[1] - cam.y, p[2] - cam.z], d = Math.hypot(...D) || 1, vr = c.est == 'voa' ? (Math.hypot(q[0] - cam.x, q[1] - cam.y, q[2] - cam.z) - d) / .05 : 0, dop = lim(343 / (343 + vr), .62, 2.2), t = x.currentTime, y = j.yaw, tras = suave(-120, 140, vr), v = Math.min(1.5, 170 / Math.max(60, d)) * mix(.35, 1, tras) * (te < 0 ? 0 : 1) * mix(1, .45, j.mo.dentro || 0), K = c.som;
    K.s.playbackRate.setTargetAtTime(dop * .85, t, .05); K.lp.frequency.setTargetAtTime(lim(240000 / d, 180, 5200) * mix(.6, 1, tras), t, .06); K.ap.frequency.setTargetAtTime(2100 * dop, t, .05); K.ga.gain.setTargetAtTime(.55 * lim(500 / d) * (1 - tras * .7), t, .06); K.g.gain.setTargetAtTime(v, t, .07); if (K.pn) K.pn.pan.setTargetAtTime(lim((D[0] * Math.cos(y) - D[2] * Math.sin(y)) / d, -1, 1) * .8, t, .05);
  }
  cala(c) { const K = c.som; c.som = null; if (!K) return; try { const t = this.j.som.x.currentTime; K.g.gain.setTargetAtTime(0, t, .4); K.s.stop(t + 2); setTimeout(() => (K.pn || K.g).disconnect(), 2400); } catch { } }
}
