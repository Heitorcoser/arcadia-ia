// FNIF · o ar da serra: neblina que mora embaixo, céu, lua, montanhas e a "revelação" final da imagem.
import * as T from 'three';
import { fbm2, ruido2, lerp, clamp } from 'fnif/util';

const V3 = (x, y, z) => new T.Vector3(x, y, z), COR = h => new T.Color(h);
// valores que todo material do jogo enxerga
export const AR = {
  uT: { value: 0 }, uVento: { value: .5 }, uLuaDir: { value: V3(.35, .45, -.82).normalize() },
  uNevA: { value: .02 }, uNevB: { value: .085 }, uNevBase: { value: .0022 }, uNevCor: { value: COR(0x0b1a22) }, uNevLua: { value: COR(0x31536a) }, uMolhado: { value: 0 }
};
T.ShaderChunk.fog_pars_vertex = '#ifdef USE_FOG\n varying vec3 vNevP;\n#endif';
T.ShaderChunk.fog_vertex = '#ifdef USE_FOG\n vNevP = transpose(mat3(viewMatrix)) * mvPosition.xyz;\n#endif';
export const NEVOA = `
uniform float uNevA, uNevB, uNevBase; uniform vec3 uNevCor, uNevLua, uLuaDir;
float quantaNevoa(vec3 p){ // integral da neblina que afina com a altura
  float d = length(p), y0 = cameraPosition.y, dy = p.y, k = uNevB * dy;
  float f = abs(k) < .001 ? 1. : (1. - exp(-k)) / k;
  return 1. - exp(-(uNevA * exp(-uNevB * max(y0, -30.)) * f + uNevBase) * d);
}
vec3 corNevoa(vec3 dir){ float m = max(dot(dir, uLuaDir), 0.); return uNevCor + uNevLua * (.16 * m + .5 * pow(m, 5.) + .7 * pow(m, 32.)); }
vec3 poeNevoa(vec3 c, vec3 p){ return mix(c, corNevoa(normalize(p)), quantaNevoa(p)); }`;
T.ShaderChunk.fog_pars_fragment = '#ifdef USE_FOG\n varying vec3 vNevP;\n' + NEVOA + '\n#endif';
T.ShaderChunk.fog_fragment = '#ifdef USE_FOG\n #ifdef NEVOA_SOMA\n gl_FragColor.rgb *= 1. - quantaNevoa(vNevP);\n #else\n gl_FragColor.rgb = poeNevoa(gl_FragColor.rgb, vNevP);\n #endif\n#endif';
T.Material.prototype.onBeforeCompile = function (s) { Object.assign(s.uniforms, AR); };
const cola = (s, onde, texto, antes) => { if (!s.includes(onde)) throw new Error('sem ' + onde); return s.replace(onde, antes ? texto + '\n' + onde : onde + '\n' + texto); };
export { cola };

// ---------- céu ----------
const CEU_F = `
varying vec3 vD; uniform float uT; uniform vec3 uAlto, uMeio, uHor, uSolCor; uniform vec3 uLuaDir, uSolDir; uniform sampler2D tLua; uniform float uEstrelas, uNuvens, uLuaTam, uLuaBrilho, uAurora; uniform vec3 uLuaCor;
${NEVOA.replace('uniform vec3 uNevCor, uNevLua, uLuaDir;', 'uniform vec3 uNevCor, uNevLua;')}
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float f5(vec2 p){ float a = .5, r = 0.; for(int i = 0; i < 5; i++){ r += a*n(p); p = mat2(1.6,1.2,-1.2,1.6)*p; a *= .5; } return r; }
float h3(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
vec3 estrelas(vec3 d, float esc, float corte){ vec3 p = d*esc, i = floor(p), f = fract(p)-.5; float r = h3(i); vec3 o = (vec3(h3(i+3.1), h3(i+5.7), h3(i+9.2))-.5)*.6; float s = smoothstep(.13, .0, length(f-o)); float pisca = .75+.25*sin(uT*(1.5+r*4.)+r*90.); return step(corte, r)*s*pisca*mix(vec3(.72,.84,1.), vec3(1.,.86,.68), h3(i+1.3))*(.35+1.4*pow(h3(i+7.7), 5.)); }
void main(){
  vec3 d = normalize(vD); float y = d.y;
  vec3 c = mix(uHor, uMeio, smoothstep(-.02, .22, y)); c = mix(c, uAlto, smoothstep(.12, .8, y));
  float sol = max(dot(d, uSolDir), 0.); c += uSolCor*(pow(sol, 6.)*.5*smoothstep(.55,.0,y) + pow(sol, 60.)*.8 + smoothstep(.9994, .9997, sol)*14.);
  vec2 q = d.xz/(max(y, .0)+.16); float nv = f5(q*.85+vec2(uT*.006, uT*.0025)+.9*f5(q*.5-uT*.003)); float cob = smoothstep(.62-uNuvens*.42, .92-uNuvens*.3, nv)*smoothstep(.0,.16,y);
  if(uEstrelas > .01){ float via = smoothstep(.45, .0, abs(dot(d, normalize(vec3(.62,.25,.74)))))*f5(d.xz*4.+d.y*3.); c += (estrelas(d, 120., .986)+estrelas(d+.37, 70., .994)*1.6)*uEstrelas*smoothstep(.0,.25,y)*(1.-cob); c += vec3(.034,.045,.066)*via*via*uEstrelas*(1.-cob)*2.4; }
  float m = dot(d, uLuaDir); vec3 lx = normalize(cross(vec3(0,1,0), uLuaDir)), ly = cross(uLuaDir, lx); vec2 lu = vec2(dot(d, lx), dot(d, ly))/uLuaTam; 
  vec3 halo = uLuaCor*uLuaBrilho*(pow(max(m,0.), 900.)*.35+pow(max(m,0.), 90.)*.12+pow(max(m,0.), 9.)*.05);
  if(m > 0. && dot(lu,lu) < 1.){ vec4 t = texture2D(tLua, lu*.5+.5); c = mix(c, t.rgb*mix(vec3(dot(uLuaCor,vec3(.33))), uLuaCor, .45)*2.6*uLuaBrilho, t.a*(1.-cob*.72)); }
  vec3 nc = mix(uMeio*.55, uHor*1.1+uNevLua*.4, .35)+uLuaCor*uLuaBrilho*(pow(max(m,0.),14.)*.55+.018)*(1.25-nv)+uSolCor*pow(sol,3.)*.55*smoothstep(.6,.05,y);
  c = mix(c, nc, cob*.86); c += halo+uNevLua*pow(max(m,0.),5.)*.42;
  float k = smoothstep(.13, -.03, y); c = mix(c, corNevoa(d), k*k*.92);
  gl_FragColor = vec4(c, 1.);
}`;
export class Ceu {
  constructor(cena, tLua) {
    this.u = { uAlto: { value: COR(0) }, uMeio: { value: COR(0) }, uHor: { value: COR(0) }, uSolCor: { value: COR(0) }, uSolDir: { value: V3(-.75, .02, -.66).normalize() }, tLua: { value: tLua }, uEstrelas: { value: 1 }, uNuvens: { value: .4 }, uLuaTam: { value: .055 }, uLuaBrilho: { value: 1 }, uLuaCor: { value: COR(0xdfe8f0) }, uAurora: { value: 0 } };
    this.m = new T.Mesh(new T.IcosahedronGeometry(1400, 4), new T.ShaderMaterial({ uniforms: this.u, side: T.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position = p.xyww; }', fragmentShader: CEU_F }));
    this.m.frustumCulled = false; this.m.renderOrder = -10; cena.add(this.m);
    // serras em camadas, cada uma mais longe e mais clara
    this.serras = []; const N = 220;
    for (const [i, [r, base, alt, fx, nev]] of [[210, -34, 26, 5, .42], [330, -30, 58, 4, .6], [520, -22, 104, 3.2, .76], [820, -8, 172, 2.4, .87]].entries()) {
      const p = [], ix = [], t = [];
      for (let k = 0; k <= N; k++) { const a = k / N * Math.PI * 2, x = Math.cos(a), z = Math.sin(a); let hh = base + alt * (.42 + .75 * fbm2(x * fx + i * 9, z * fx - i * 4, 5)) ; hh += i < 2 ? (Math.abs(ruido2(k * 1.7, i * 7)) * (i ? 4 : 5.5)) : ruido2(k * .9, i) * 3; p.push(x * r, hh, z * r, x * r, -95, z * r); t.push(1, 0); if (k < N) { const o = k * 2; ix.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); } }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix);
      const u = { uK: { value: nev }, uCorS: { value: COR(0x04090c) }, uBaseY: { value: base } };
      const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, side: T.DoubleSide, vertexShader: 'varying vec3 vP; void main(){ vP = position-cameraPosition; vP.y = position.y; gl_Position = projectionMatrix*viewMatrix*vec4(position,1.); }', fragmentShader: `varying vec3 vP; uniform float uK, uBaseY, uT; uniform vec3 uCorS; ${NEVOA} float h(vec2 p){ return fract(sin(dot(p, vec2(12.98,78.2)))*43758.5); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
        void main(){ vec3 d = normalize(vec3(vP.x, vP.y-cameraPosition.y, vP.z)); float a = atan(vP.z, vP.x); float v = n(vec2(a*14.+uT*.01, vP.y*.03))*.6+n(vec2(a*40.-uT*.014, vP.y*.06))*.4; float baixo = smoothstep(46., -26., vP.y-uBaseY-v*34.); vec3 c = mix(uCorS, corNevoa(d), clamp(uK+baixo*.55, 0., 1.)); gl_FragColor = vec4(c, 1.); }` }));
      m.frustumCulled = false; m.renderOrder = -9 + i * -.1; cena.add(m); this.serras.push(m);
    }
  }
}

// ---------- climas ----------
// alto, meio, horizonte, neblina, neblina na lua, luz da lua (cor, força), luz de cima, luz de baixo, força ambiente
export const CLIMAS = {
  noite1: { alto: 0x050d18, meio: 0x0e2230, hor: 0x1f3b46, nev: 0x10242c, nevLua: 0x648893, lua: 0xa9cbe0, luaF: 1.55, cima: 0x35586a, baixo: 0x0d120f, amb: .78, A: .03, B: .11, base: .0022, est: 1, nuv: .3, luaTam: .06, luaCor: 0xc4dede, vento: .45, sat: 1.02, tom: [1, 1, 1] },
  noite2: { alto: 0x060d14, meio: 0x142630, hor: 0x2b4248, nev: 0x1b3036, nevLua: 0x6d8a8c, lua: 0xa4c0cc, luaF: 1.05, cima: 0x3b5964, baixo: 0x101512, amb: .85, A: .085, B: .1, base: .006, est: .35, nuv: .62, luaTam: .058, luaCor: 0xb8cfcc, vento: .25, sat: .9, tom: [.98, 1.02, 1] },
  noite3: { alto: 0x04070c, meio: 0x0c151d, hor: 0x18272f, nev: 0x0f1a20, nevLua: 0x2c3f49, lua: 0x86a3b8, luaF: .62, cima: 0x2b414f, baixo: 0x0a0d0d, amb: .8, A: .035, B: .07, base: .0075, est: 0, nuv: 1.15, luaTam: .05, luaCor: 0x7f93a0, vento: 1.5, sat: .85, tom: [.95, 1, 1.05] },
  noite4: { alto: 0x0b0608, meio: 0x24110f, hor: 0x4a2417, nev: 0x251510, nevLua: 0x74361f, lua: 0xe89a6a, luaF: 1.35, cima: 0x573a33, baixo: 0x120b09, amb: .8, A: .04, B: .1, base: .0032, est: .6, nuv: .34, luaTam: .1, luaCor: 0xd9643a, vento: .12, sat: 1.05, tom: [1.05, .98, .94] },
  entarde: { alto: 0x14273c, meio: 0x4c4a5a, hor: 0xc98a54, nev: 0x6a5548, nevLua: 0xe09a58, lua: 0xffb877, luaF: 2.3, cima: 0x5f7488, baixo: 0x2a2018, amb: 1.05, A: .03, B: .1, base: .0026, est: .12, nuv: .5, luaTam: .001, luaCor: 0x000000, vento: .5, sat: 1.05, tom: [1.02, 1, .98], sol: 0xff9a4a, luz: [-.72, .2, -.66] },
  manha: { alto: 0x2f5878, meio: 0x92a5a6, hor: 0xf2bf84, nev: 0xb79c80, nevLua: 0xffd08c, lua: 0xffd7a2, luaF: 3.1, cima: 0x8fa9ba, baixo: 0x3b3226, amb: 1.35, A: .06, B: .13, base: .0022, est: 0, nuv: .5, luaTam: .001, luaCor: 0x000000, vento: .35, sat: 1.04, tom: [1.02, 1, .97], sol: 0xffb060, luz: [-.75, .16, -.66] }
};
const LUZ_LUA = V3(.46, .52, -.72).normalize();
export class Clima {
  constructor(ceu, luz, hemi) { this.ceu = ceu; this.luz = luz; this.hemi = hemi; this.raio = 0; this.c = null; }
  poe(de, para = de, k = 0) {
    const A = CLIMAS[de], B = CLIMAS[para], u = this.ceu.u, c = (d, n) => d.setHex(A[n], T.LinearSRGBColorSpace).lerp(_c.setHex(B[n], T.LinearSRGBColorSpace), k), f = n => lerp(A[n], B[n], k);
    const g = d => { d.r = d.r ** 2.2; d.g = d.g ** 2.2; d.b = d.b ** 2.2; }; // as cores acima são de paleta (sRGB)
    for (const [d, n] of [[u.uAlto.value, 'alto'], [u.uMeio.value, 'meio'], [u.uHor.value, 'hor'], [AR.uNevCor.value, 'nev'], [AR.uNevLua.value, 'nevLua'], [this.luz.color, 'lua'], [this.hemi.color, 'cima'], [this.hemi.groundColor, 'baixo'], [u.uLuaCor.value, 'luaCor']]) { c(d, n); g(d); }
    this.luaF = f('luaF') * 2.3; this.amb = f('amb') * 2.4; this.luz.intensity = this.luaF; this.hemi.intensity = this.amb * 2.2;
    AR.uNevA.value = f('A'); AR.uNevB.value = f('B'); AR.uNevBase.value = f('base'); AR.uVento.value = f('vento'); u.uEstrelas.value = f('est'); u.uNuvens.value = f('nuv'); u.uLuaTam.value = f('luaTam');
    u.uSolCor.value.setHex(B.sol || A.sol || 0).convertSRGBToLinear?.(); const s = (A.sol ? 1 - k : 0) + (B.sol ? k : 0); u.uSolCor.value.multiplyScalar(Math.min(1, s)); u.uLuaBrilho.value = A.sol && B.sol ? 0 : 1 - Math.min(1, s) * (B.sol ? 1 : 0);
    const la = A.luz ? _v.set(...A.luz) : _v.copy(LUZ_LUA), lb = B.luz ? _w.set(...B.luz) : _w.copy(LUZ_LUA); AR.uLuaDir.value.copy(k < .5 && de !== para ? la : k >= .5 || de === para ? lb : la).normalize(); this.sat = f('sat'); this.tom = A.tom.map((v, i) => lerp(v, B.tom[i], k)); u.uSolDir.value.set(-.75, .02 + (B.sol ? k * .12 : 0), -.66).normalize();
    this.dir = AR.uLuaDir.value; this.nome = k < .5 ? de : para; for (const m of this.ceu.serras) m.material.uniforms.uCorS.value.copy(AR.uNevCor.value).multiplyScalar(.22); this.nevCor0 = AR.uNevCor.value.clone(); this.hor0 = u.uMeio.value.clone(); this.hemiC = this.hemi.color.clone(); this.luzC = this.luz.color.clone();
  }
  relampago(f) { // clareia tudo por um instante
    this.raio = f; this.luz.intensity = this.luaF + f * 5; this.hemi.intensity = this.amb * 2.2 * (1 + f * 2.5); AR.uNevCor.value.copy(this.nevCor0).addScalar(f * .05); this.ceu.u.uMeio.value.copy(this.hor0).addScalar(f * .09);
  }
}
const _c = new T.Color(), _v = V3(), _w = V3();

// ---------- facho de luz visível no ar ----------
export function facho(comprimento, raio, forca = 1) {
  const g = new T.CylinderGeometry(raio, .06, comprimento, 40, 12, true); g.translate(0, comprimento / 2, 0); g.rotateX(-Math.PI / 2); // aponta para -z
  const u = { uCor: { value: COR(0xffe2b4) }, uF: { value: forca }, uL: { value: comprimento }, uIni: { value: .1 } };
  const m = new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
    vertexShader: 'varying vec3 vL, vN, vV; varying vec3 vWm; void main(){ vL = position; vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vV = normalize(-mv.xyz); vWm = (modelMatrix*vec4(position,1.)).xyz; gl_Position = projectionMatrix*mv; }',
    fragmentShader: `varying vec3 vL, vN, vV; varying vec3 vWm; uniform vec3 uCor; uniform float uF, uL, uT, uIni; float h(vec3 p){ return fract(sin(dot(p, vec3(12.98,78.2,37.7)))*43758.5); } float n(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
      void main(){ float t = -vL.z/uL; float dc = length(vWm-cameraPosition); float borda = pow(abs(dot(vN, vV)), 2.2); float a = borda*pow(1.-t, 1.7)*smoothstep(.0,uIni,t)*smoothstep(1.2,7.,dc)*(.55+.75*n(vWm*.55+vec3(uT*.25,-uT*.05,uT*.12))); gl_FragColor = vec4(uCor*a*uF, 1.); }` });
  const me = new T.Mesh(g, m); me.frustumCulled = false; me.renderOrder = 20; me.u = u; return me;
}

// ---------- revelação: brilho, cor de filme, grão ----------
const TELA = 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0., 1.); }';
export class Revelador {
  constructor(r) {
    this.r = r; this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new T.Mesh(new T.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.cena = new T.Scene(); this.cena.add(this.q); this.brilho = true;
    const S = (f, u) => new T.ShaderMaterial({ vertexShader: TELA, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false });
    this.mClaro = S('varying vec2 vU; uniform sampler2D t; uniform vec2 px; void main(){ vec3 c = vec3(0.); for(int i=-1;i<=1;i+=2) for(int j=-1;j<=1;j+=2) c += min(texture2D(t, vU+vec2(float(i),float(j))*px).rgb, vec3(12.)); c *= .25; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c*smoothstep(.35, 1.5, l), 1.); }', { t: { value: null }, px: { value: new T.Vector2() } });
    this.mBorra = S('varying vec2 vU; uniform sampler2D t; uniform vec2 d; void main(){ vec3 c = texture2D(t, vU).rgb*.227; c += (texture2D(t, vU+d*1.385).rgb+texture2D(t, vU-d*1.385).rgb)*.3162; c += (texture2D(t, vU+d*3.231).rgb+texture2D(t, vU-d*3.231).rgb)*.0703; gl_FragColor = vec4(c, 1.); }', { t: { value: null }, d: { value: new T.Vector2() } });
    this.u = { t: { value: null }, b1: { value: null }, b2: { value: null }, uT: AR.uT, uExp: { value: 1.25 }, uSat: { value: 1 }, uTom: { value: V3(1, 1, 1) }, uPreto: { value: 0 }, uMedo: { value: 0 }, uChia: { value: 0 }, uDano: { value: 0 }, uAsp: { value: 1.7 }, uGrao: { value: 1 }, uPisca: { value: 0 }, uFacho: { value: 0 } };
    this.mFim = S(`varying vec2 vU; uniform sampler2D t, b1, b2; uniform float uT, uExp, uSat, uPreto, uMedo, uChia, uDano, uAsp, uGrao, uPisca, uFacho; uniform vec3 uTom;
      float h(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
      vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14), 0., 1.); }
      void main(){ vec2 u = vU, c = u-.5; float r2 = dot(c, c);
        float fx = floor(u.y*90.); u.x += uChia*(h(vec2(fx, floor(uT*24.)))-.5)*.09*step(.6, h(vec2(floor(u.y*14.), floor(uT*12.)))); 
        vec2 ab = c*(.0022+.012*uMedo+.02*uChia)*(1.+2.*r2); vec3 q; q.r = texture2D(t, u+ab).r; q.g = texture2D(t, u).g; q.b = texture2D(t, u-ab).b;
        q += texture2D(b1, u).rgb*.42+texture2D(b2, u).rgb*.5; { vec2 k = c*vec2(max(uAsp, 1.), max(1./uAsp, 1.)); float e = dot(k, k); q += uFacho*vec3(1.,.88,.68)*(exp(-e*7.)+.6*exp(-e*34.)); } q *= uExp*uTom; q = aces(q);
        float l = dot(q, vec3(.299,.587,.114)); q = mix(vec3(l), q, uSat*(1.-.35*uMedo)); q = pow(q, vec3(1./2.2)); q = mix(q, q*q*(3.-2.*q), .3); q = q*vec3(.985,.988,.975)+vec3(.010,.014,.018);
        float vg = smoothstep(.95, .22, length(c*vec2(mix(1., uAsp, .35), 1.))*(1.05+.28*uMedo)); q *= mix(.5, 1., vg); q = mix(q, vec3(.35,.01,.0)*l*1.6, uDano*(1.-vg*.7));
        float g = h(gl_FragCoord.xy*.013+fract(uT*7.13)*17.)-.5; q += g*(.042*uGrao+.3*uChia)*(1.1-l); q += uPisca; q *= 1.-uPreto; gl_FragColor = vec4(q, 1.); gl_FragColor.rgb += (h(gl_FragCoord.xy*.71)-.5)/255.; }`, this.u);
    this.fim = 0;
  }
  tamanho(w, h, amostras) {
    const o = { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: true, samples: amostras };
    for (const k of ['a', 'c1', 'c2', 'd1', 'd2']) this[k]?.dispose(); this.a = new T.WebGLRenderTarget(w, h, o); const p = { ...o, depthBuffer: false, samples: 0 }, q = (n) => new T.WebGLRenderTarget(Math.max(2, w >> n), Math.max(2, h >> n), p); this.c1 = q(2); this.c2 = q(2); this.d1 = q(4); this.d2 = q(4); this.w = w; this.h = h; this.u.uAsp.value = w / h;
  }
  passa(m, alvo) { this.q.material = m; this.r.setRenderTarget(alvo); this.r.render(this.cena, this.cam); }
  desenha(cena, camera) {
    const r = this.r; r.setRenderTarget(this.a); r.clear(); r.render(cena, camera);
    if (this.brilho) {
      this.mClaro.uniforms.t.value = this.a.texture; this.mClaro.uniforms.px.value.set(1 / this.w, 1 / this.h); this.passa(this.mClaro, this.c1);
      const b = (de, para, x, y) => { this.mBorra.uniforms.t.value = de.texture; this.mBorra.uniforms.d.value.set(x, y); this.passa(this.mBorra, para); }, a = 4 / this.w, c = 4 / this.h, a2 = 16 / this.w, c2 = 16 / this.h;
      b(this.c1, this.c2, a, 0); b(this.c2, this.c1, 0, c); b(this.c1, this.d1, a2, 0); b(this.d1, this.d2, 0, c2); b(this.d2, this.d1, a2 * 2, 0); b(this.d1, this.d2, 0, c2 * 2);
      this.u.b1.value = this.c1.texture; this.u.b2.value = this.d2.texture;
    } else { this.u.b1.value = this.u.b2.value = this.preto ||= new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); this.preto.needsUpdate = true; }
    this.u.t.value = this.a.texture; this.passa(this.mFim, null);
  }
}
