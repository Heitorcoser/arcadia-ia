/* Motor: um material só para o shopping inteiro. A luz das lâmpadas já vem calculada num mapa por andar;
   aqui cada ala acende ou apaga, e a lanterna e as luzes soltas entram por cima. */
import * as T from './lib/three.module.min.js';
export { T };
export const V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const v = window.VERSAO_JOGO || '1';
export const ALT = 6, NPT = 4, NF = 2;
export async function abre(url) { const r = await fetch(`${url}?v=${v}`); if (!r.ok) throw Error(url + ' ' + r.status); return r.arrayBuffer(); }
export async function abreGz(url) { return new Response(new Blob([await abre(url)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }

/* ---------- materiais pintados e mapas ---------- */
const img = async u => createImageBitmap(await (await fetch(`${u}?v=${v}`)).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
export async function pixels(u) { const i = await img(u), c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0); return { w: i.width, h: i.height, d: x.getImageData(0, 0, i.width, i.height).data }; }
function pilha(D, w, h, n, f, op = {}) { const t = new T.DataArrayTexture(D, w, h, n); t.format = f; t.type = T.UnsignedByteType; t.minFilter = op.mip ? T.LinearMipmapLinearFilter : T.LinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = !!op.mip; t.wrapS = t.wrapT = op.rep ? T.RepeatWrapping : T.ClampToEdgeWrapping; t.anisotropy = op.an || 1; if (op.srgb) t.colorSpace = T.SRGBColorSpace; t.unpackAlignment = 1; t.needsUpdate = true; return t; }
export async function camadas(info, tam, tamR) {
  const [c, r, a] = await Promise.all([img('tex/cor.webp'), img('tex/rel.webp'), img('tex/recorte.webp')]);
  const faz = (im, N, alfa) => {
    const cv = document.createElement('canvas'); cv.width = cv.height = N; const q = cv.getContext('2d', { willReadFrequently: true }), D = new Uint8Array(N * N * 4 * info.n), w = im.width / info.col;
    for (let i = 0; i < info.n; i++) {
      q.drawImage(im, i % info.col * w, (i / info.col | 0) * w, w, w, 0, 0, N, N); const d = q.getImageData(0, 0, N, N).data, k = alfa ? info.recorte.indexOf(i) : -1;
      if (k >= 0) { q.drawImage(alfa, 0, k * alfa.width, alfa.width, alfa.width, 0, 0, N, N); const e = q.getImageData(0, 0, N, N).data; for (let j = 0; j < e.length; j += 4) d[j + 3] = e[j]; } D.set(d, i * N * N * 4);
    } return pilha(D, N, N, info.n, T.RGBAFormat, { mip: 1, rep: 1, an: tam > 256 ? 8 : 2, srgb: !!alfa });
  };
  uni.uCor.value = faz(c, tam, a); uni.uRel.value = faz(r, tamR, null);
}
export async function mapas() {
  const [l, a, t] = await Promise.all([pixels('dados/luz.png'), pixels('dados/canto.png'), pixels('dados/teto.png')]); const D = new Uint8Array(l.d.length); D.set(l.d); for (let i = 0; i < D.length; i += 4) D[i + 3] = a.d[i];
  uni.uLm.value = pilha(D, 600, 360, 3, T.RGBAFormat); uni.uTe.value = pilha(new Uint8Array(t.d), 1200, 720, 3, T.RGBAFormat, { mip: 1 }); return D;
}
/* ---------- luz ---------- */
const lista = (n, f) => ({ value: Array.from({ length: n }, f) });
export const uni = {
  uCor: { value: null }, uRel: { value: null }, uLm: { value: null }, uTe: { value: null }, uPe: { value: null }, uPlaca: { value: null }, uTempo: { value: 0 }, uOlho: { value: V3() }, uOnda: { value: 0 },
  uLuz: { value: 1 }, uPisca: { value: 0 }, uCeu: { value: new T.Color(1, 1.05, 1.15) }, uFria: { value: new T.Color(1.02, 1.06, 1.0) }, uQuente: { value: new T.Color(1.16, .93, .66) }, uBreu: { value: .0035 }, uRol: { value: 0 }, uAcesa: { value: new T.Vector4(0, 0, 0, -1) },
  uFp: { value: V3() }, uFd: { value: V3(0, 0, -1) }, uFc: { value: new T.Color(0, 0, 0) }, uFm: { value: new T.Matrix4() }, uFs: { value: null }, uFk: { value: 0 }, uSomb: { value: 1 },
  uPp: lista(NPT, () => new T.Vector4()), uPc: lista(NPT, () => new T.Color(0, 0, 0)), uGp: lista(NF, () => new T.Vector4()), uGd: lista(NF, () => V3(0, 0, -1)), uGc: lista(NF, () => new T.Color(0, 0, 0)),
};
const LIGADA = `uniform float uLuz, uPisca, uTempo; uniform vec4 uAcesa;
float ligada(vec2 q, float an){ vec2 b = floor(q / vec2(25., 30.)); if (uAcesa.w == an && abs(q.x - uAcesa.x) < uAcesa.z && abs(q.y - uAcesa.y) < uAcesa.z) return .92; float h = fract(sin(dot(b, vec2(12.71, 78.23)) + an * 37.7) * 4375.85); h = h * .93 + .035; float d = uLuz - h; float p = step(.35, fract(sin(floor(uTempo * 17.) * 1.7 + h * 91.) * 43.7)); return d > .035 ? 1. - uPisca * (1. - p) * .8 : d > 0. ? p * .8 : 0.; }`;
const VERT = `
precision highp float; attribute vec4 aCor, aEx; varying vec3 vP, vN; varying vec2 vUv; varying vec4 vC, vX; uniform float uTempo, uRol; uniform vec3 uCorA;
#ifdef USE_INSTANCING
attribute vec4 iCor, iEx;
#endif
#include <skinning_pars_vertex>
float rampa(float u){ u = clamp(u, 1., 15.); return u < 2. ? .230769 * (u - 1.) * (u - 1.) : u > 14. ? 6. - .230769 * (15. - u) * (15. - u) : .461538 * (u - 1.5); }
void main(){
  vec3 transformed = position, objectNormal = normal.xyz;
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <skinning_vertex>
  vUv = uv; vC = vec4(aCor.rgb / 255., aCor.a); vX = vec4(aEx.x / 127.5, aEx.y, aEx.z / 255., aEx.w / 255.); mat4 mm = modelMatrix;
  #ifdef USE_INSTANCING
    mm = modelMatrix * instanceMatrix; float tp = aEx.y; if (tp >= 8. && tp < 12.) vC.rgb *= tp == 9. ? iCor.rgb * .55 + .12 : iCor.rgb;
    if (vC.a > 249.) { if (aEx.w / 255. > iEx.y) transformed *= 0.; vC.a = iEx.x; }
  #else
    if (aEx.y == 8.) vC.rgb *= uCorA;
    if (aEx.y == 20.) { float w = floor(aEx.w + .5), s = mod(w, 2.) > .5 ? fract(uRol) : 1. - fract(uRol), uc = .51 + floor(aEx.z + .5) * .42; transformed.x += (w > 1.5 ? .42 : -.42) * s; transformed.y += rampa(uc + .42 * s) - rampa(uc); vX.z = 0.; } // degrau rolante: z = número do degrau, w = 1 sobe + 2 lado
  #endif
  vec4 m = mm * vec4(transformed, 1.); vP = m.xyz; vN = normalize(mat3(mm) * objectNormal); gl_Position = projectionMatrix * viewMatrix * m;
}`;
const FRAG = `
precision highp float; precision highp sampler2DArray; precision highp sampler2DShadow;
varying vec3 vP, vN; varying vec2 vUv; varying vec4 vC, vX; uniform sampler2DArray uCor, uRel, uLm, uTe, uPe; uniform sampler2D uPlaca; uniform sampler2DShadow uFs;
uniform vec3 uOlho, uFp, uFd, uFc, uCeu, uFria, uQuente, uTinta; uniform mat4 uFm; uniform float uFk, uSomb, uBreu, uBorda, uFant, uOnda; uniform vec4 uPp[${NPT}], uGp[${NF}]; uniform vec3 uPc[${NPT}], uGd[${NF}], uGc[${NF}];
${LIGADA}
float h2(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); } float ru(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), f.x), f.y); }
void main(){
  float cam = floor(vC.a + .5), tipo = floor(vX.y + .5); vec2 dx = dFdx(vUv), dy = dFdy(vUv); vec4 t; vec3 r;
  if (cam > 239.5) { float s = textureGrad(uPlaca, vUv, dx * .55, dy * .55).r; t = vec4(vec3(1.), s); r = vec3(.5, .5, .3); }
  else { t = textureGrad(uCor, vec3(vUv, cam), dx, dy); r = textureGrad(uRel, vec3(vUv, cam), dx, dy).rgb; }
  #ifdef RECORTE
    if (t.a < .45) discard;
  #endif
  #ifdef FANTASMA
    if (mod(floor(gl_FragCoord.x) + floor(gl_FragCoord.y), 2.) > .5) discard;
  #endif
  vec3 al = t.rgb * pow(max(vC.rgb, 0.), vec3(1.45)) * uTinta; vec3 V = uOlho - vP; float dist = length(V); V /= dist; vec3 Ng = normalize(vN + 1e-6); if (!gl_FrontFacing) Ng = -Ng;
  vec3 px = dFdx(vP), py = dFdy(vP); vec3 p1 = cross(py, Ng), p2 = cross(Ng, px); vec3 Tt = p1 * dx.x + p2 * dy.x, B = p1 * dx.y + p2 * dy.y; float inv = inversesqrt(max(max(dot(Tt,Tt), dot(B,B)), 1e-20)); vec2 rn = (r.xy * 2. - 1.) * smoothstep(16., 3., dist); vec3 N = normalize(Tt * inv * rn.x - B * inv * rn.y + Ng * sqrt(max(.1, 1. - dot(rn, rn))));
  float lus = clamp(r.z * vX.x, 0., 1.), g2 = lus * lus, ex = mix(6., 220., g2), NV = clamp(dot(N, V), 0., 1.), fr = pow(1. - NV, 5.);
  // encardido grande, para nada se repetir igual
  { vec2 p = vP.xz * .9 + vP.y * vec2(1.3, .7); float a = ru(p * .16) * .6 + ru(p * .71) * .4; al *= mix(.70, 1.08, a); if (cam == 19.) { vec2 g = floor(vP.xz / .625); float w = ru(vP.xz * .23) * .62 + ru(vP.xz * 1.3 + 7.) * .28 + h2(g) * .06; al = mix(al, al * vec3(.62, .43, .24), clamp(exp(-pow((w - .70) / .014, 2.)) * .8 + smoothstep(.70, .76, w) * .5, 0., 1.)); if (h2(g + 3.) > .985) al *= .06; } }
  // luz calculada
  float an = clamp(floor((vP.y + .25 - Ng.y * .3) / ${ALT}.), 0., 2.), h = vP.y - an * ${ALT}.; float on = ligada(vP.xz, an);
  vec2 q = (vP.xz + N.xz * .62) / vec2(300., 180.); vec4 lm = texture(uLm, vec3(q, an)); vec3 l = lm.rgb * lm.rgb * 2.2; float up = N.y; float lado = up > 0. ? mix(.74, 1., up) : mix(.74, .40, -up);
  float ao = lm.a; float ap = 1.; if (h < 3.) { ap = texture(uPe, vec3(vP.xz / vec2(300., 180.), an)).r; ap = 1. - ap * (Ng.y > .5 && h < .05 ? .78 : .55 * exp(-h * 2.6)); }
  vec3 E = (uFria * l.r + uQuente * l.g) * on * lado + uCeu * l.b * 1.5 * lado; ao = Ng.y > .5 || Ng.y < -.5 ? ao : 1. - .45 * exp(-max(h, 0.) * 3.2) - .25 * exp(-abs(4.6 - h) * 4.); E *= ao * ap; E += vec3(.72, .9, 1.35) * uBreu * (.75 + .25 * up) * ao * ap;
  vec3 c = al * E; c += E * (pow(max(dot(N, normalize(vec3(.12, 1., .08) + V)), 0.), ex) * g2 * .5 + fr * g2 * .12);
  // teto refletido no piso encerado
  if (Ng.y > .7 && g2 > .02) { vec3 R = reflect(-V, normalize(mix(Ng, N, .35))); float tk = (h > 5. ? 4.5 : 4.55 - h) / max(R.y, .05); vec2 s = vP.xz + R.xz * min(tk, 40.); vec3 e = textureLod(uTe, vec3(s / vec2(300., 180.), an), 1.2 + (1. - lus) * 4.2 + min(tk, 24.) * .07).rgb; float k = (.10 + .75 * pow(1. - clamp(dot(Ng, V), 0., 1.), 3.)) * g2 * ap; float o2 = ligada(s, an); c += ((uFria * e.r + uQuente * e.g) * o2 * 2.6 + uCeu * e.b * 1.5) * k; }
  // lanterna de quem joga
  if (uFk > .001) { vec3 L = uFp - vP; float d = length(L); L /= d; float a = dot(-L, uFd); if (a > .70) { float s = 1.; if (uSomb > .5) { vec4 w = uFm * vec4(vP + Ng * (.02 + d * .006), 1.); vec3 pr = w.xyz / w.w * .5 + .5; if (pr.x > 0. && pr.x < 1. && pr.y > 0. && pr.y < 1.) { vec2 o = vec2(1.3 / 1024.); s = (texture(uFs, vec3(pr.xy + o * vec2(-.7, -.3), pr.z - .0004)) + texture(uFs, vec3(pr.xy + o * vec2(.7, -.5), pr.z - .0004)) + texture(uFs, vec3(pr.xy + o * vec2(.2, .8), pr.z - .0004)) + texture(uFs, vec3(pr.xy + o * vec2(-.3, .5), pr.z - .0004))) * .25; } } float k = smoothstep(.74, .955, a); k = k * k * .8 + smoothstep(.93, .975, a) * .55 + .07 * sin(a * 330.) * smoothstep(.9, .97, a); float f = k * s / (1.35 + d * d * .034); float ab = .06 * smoothstep(.70, .9, a) / (1. + d * .5); c += uFc * (f * (al * max(dot(N, L), 0.) + pow(max(dot(N, normalize(L + V)), 0.), ex) * g2 * 1.1) + al * ab); } }
  for (int i = 0; i < ${NF}; i++) { if (uGp[i].w < .01) continue; vec3 L = uGp[i].xyz - vP; float d = length(L); if (d > 30.) continue; L /= d; float a = dot(-L, uGd[i]); float f = uGp[i].w * smoothstep(.78, .96, a) / (1. + d * d * .06) * smoothstep(30., 18., d); c += uGc[i] * f * (al * max(dot(N, L), 0.) + pow(max(dot(N, normalize(L + V)), 0.), ex) * g2); }
  for (int i = 0; i < ${NPT}; i++) { vec3 L = uPp[i].xyz - vP; float d = length(L), w = uPp[i].w; if (d > w || w < .01) continue; L /= d; float f = pow(1. - d / w, 2.) / (.3 + d * d * .7); c += uPc[i] * f * (al * (max(dot(N, L), 0.) * .8 + .2) + pow(max(dot(N, normalize(L + V)), 0.), ex) * g2); }
  // o que brilha sozinho: 1 lâmpada fria, 2 quente, 3 tela, 4 letreiro, 5 claraboia, 6 sempre
  if (vX.z > 0.) { float e = tipo == 6. ? 1. : tipo == 5. ? 0. : ligada(vP.xz, an); if (tipo == 5.) { vec2 w = vP.xz * .021 + uTempo * .004; float n = ru(w) * .55 + ru(w * 2.7) * .3 + ru(w * 7.) * .15; c = uCeu * vX.z * mix(vec3(.42, .60, .92), vec3(1.35, 1.32, 1.28), smoothstep(.3, .62, n)) * (1. - .35 * ru(vP.xz * .9)); } else { float tr = tipo == 3. ? .85 + .15 * sin(uTempo * 9. + vP.x * 3.) : 1.; c += al * vX.z * e * tr * (tipo == 4. ? 1.7 : 4.); } }
  #ifdef PELE
    c += al * vec3(1., .42, .3) * E * .25 * pow(1. - NV, 1.5);
  #endif
  if (uOnda > 0. && dist < 60.) { }
  if (uBorda > 0.) c += vec3(1., .78, .36) * (pow(1. - clamp(dot(Ng, V), 0., 1.), 2.) * uBorda + uBorda * .06);
  #ifdef FANTASMA
    c = mix(c, uTinta, .6) + uTinta * .12;
  #endif
  gl_FragColor = vec4(c, 1.);
}`;
export function material(op = {}) { // op: recorte, pele, fantasma, dupla
  const d = {}; for (const k of ['recorte', 'pele', 'fantasma']) if (op[k]) d[k.toUpperCase()] = 1;
  const u = { ...uni, uTinta: { value: new T.Color(1, 1, 1) }, uCorA: { value: new T.Color(1, 1, 1) }, uBorda: { value: 0 }, uFant: { value: 0 } }; const m = new T.ShaderMaterial({ uniforms: u, defines: d, vertexShader: VERT, fragmentShader: FRAG, side: op.recorte || op.dupla ? T.DoubleSide : T.FrontSide }); m.u = u; return m;
}
export const matVidro = () => new T.ShaderMaterial({ uniforms: uni, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'varying vec3 vP, vN; void main(){ vP = position; vN = normal.xyz; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }',
  fragmentShader: `precision highp float; precision highp sampler2DArray; varying vec3 vP, vN; uniform vec3 uOlho, uCeu, uFria, uQuente, uFp, uFd, uFc; uniform float uFk, uBreu; uniform sampler2DArray uTe, uLm; ${LIGADA}
  float h2(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); } float ru(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), f.x), f.y); }
  void main(){ vec3 V = normalize(uOlho - vP), N = normalize(vN); if (dot(N, V) < 0.) N = -N; float fr = .035 + .75 * pow(1. - dot(N, V), 5.); vec3 R = reflect(-V, N); float an = clamp(floor((vP.y + .2) / 6.), 0., 2.), h = vP.y - an * 6.; vec2 s = vP.xz + R.xz * min((4.5 - h) / max(R.y, .08), 30.); vec3 e = textureLod(uTe, vec3(s / vec2(300., 180.), an), 1.2).rgb; vec3 l = texture(uLm, vec3((vP.xz + N.xz * 1.5) / vec2(300., 180.), an)).rgb; l *= l * 2.2; float o = ligada(vP.xz, an);
    vec2 g = vec2(dot(vP.xz, vec2(vN.z, -vN.x)), vP.y); float suj = ru(g * vec2(1.3, .8)) * .5 + ru(g * vec2(11., 2.2)) * .3 + ru(g * 23.) * .2; suj = smoothstep(.42, .95, suj) * .11 + .035 * exp(-h * 1.6); vec3 E = (uFria * l.r + uQuente * l.g) * o + uCeu * l.b + vec3(.7, .9, 1.3) * uBreu; vec3 c = E * suj * .7 + (R.y > .05 ? ((uFria * e.r + uQuente * e.g) * ligada(s, an) * 2.4 + uCeu * e.b * 1.2) * fr : E * .22 * fr);
    if (uFk > .001) { vec3 L = uFp - vP; float d = length(L); L /= d; float a = dot(-L, uFd); if (a > .7) { float k = smoothstep(.74, .955, a) / (1. + d * d * .042); c += uFc * k * (suj * .5 + pow(max(dot(N, normalize(L + V)), 0.), 500.) * 3.); } }
    gl_FragColor = vec4(c, clamp(suj + fr * .4, 0., .6)); }`, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor });
export const matSombra = new T.ShaderMaterial({ side: T.DoubleSide, colorWrite: false, fragmentShader: 'void main(){ gl_FragColor = vec4(1.); }', vertexShader: `attribute vec4 aEx, aCor;
#ifdef USE_INSTANCING
attribute vec4 iEx;
#endif
#include <skinning_pars_vertex>
void main(){ vec3 transformed = position, objectNormal = normal.xyz;
#include <skinbase_vertex>
#include <skinning_vertex>
if (aCor.a == 12. || aCor.a == 21. || aCor.a == 240.) transformed *= 0.; vec4 m = vec4(transformed, 1.);
#ifdef USE_INSTANCING
if (aCor.a > 249. && aEx.w / 255. > iEx.y) m.xyz *= 0.; m = instanceMatrix * m;
#endif
gl_Position = projectionMatrix * modelViewMatrix * m; }` });

/* ---------- filme: brilho, cor, grão ---------- */
const TQ = 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0., 1.); }';
export class Filme {
  constructor(r) {
    this.r = r; this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new T.Mesh(new T.PlaneGeometry(2, 2)); this.cena = new T.Scene(); this.cena.add(this.q); this.q.frustumCulled = false;
    this.mB = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, p: { value: new T.Vector2() }, l: { value: 0 } }, vertexShader: TQ, fragmentShader: 'varying vec2 vU; uniform sampler2D t; uniform vec2 p; uniform float l; void main(){ vec3 c = vec3(0.); for(int i=0;i<4;i++){ vec2 o = vec2(float(i&1)*2.-1., float(i>>1)*2.-1.); c += texture2D(t, vU+o*p).rgb; } c = c*.2 + texture2D(t, vU).rgb*.2; float m = max(c.r, max(c.g, c.b)); if(l>0.) c *= smoothstep(l, l*3.5, m); gl_FragColor = vec4(min(c, vec3(8.)), 1.); }' });
    this.u = { t: { value: null }, b1: { value: null }, b2: { value: null }, b3: { value: null }, uT: { value: 0 }, uExp: { value: 1 }, uTam: { value: new T.Vector2(1, 1) }, uPreto: { value: 0 }, uMedo: { value: 0 }, uDor: { value: 0 }, uFraco: { value: 0 }, uNoite: { value: 0 }, uTom: { value: new T.Color(1, 1, 1) } };
    this.mF = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: this.u, vertexShader: TQ, fragmentShader: `varying vec2 vU; uniform sampler2D t,b1,b2,b3; uniform float uT,uExp,uPreto,uMedo,uDor,uFraco,uNoite; uniform vec2 uTam; uniform vec3 uTom;
      float h(vec2 p){ p = fract(p*vec2(443.897,441.423)); p += dot(p, p.yx+19.19); return fract((p.x+p.y)*p.x); }
      vec3 filme(vec3 x){ x *= .92; return clamp((x*(2.35*x+.05))/(x*(2.25*x+.62)+.12), 0., 1.); }
      void main(){ vec2 u = vU, c = u-.5; float d2 = dot(c,c); vec2 ca = c*d2*(.002+uMedo*.02+uDor*.05); vec3 x = vec3(texture2D(t,u+ca).r, texture2D(t,u).g, texture2D(t,u-ca).b);
        vec2 e8 = 8./uTam, g8 = 14./uTam; vec3 q = texture2D(b1,u).rgb*.10; q += (texture2D(b2,u+e8).rgb+texture2D(b2,u-e8).rgb+texture2D(b2,u+vec2(e8.x,-e8.y)).rgb+texture2D(b2,u-vec2(e8.x,-e8.y)).rgb)*.03; q += (texture2D(b3,u+g8).rgb+texture2D(b3,u-g8).rgb+texture2D(b3,u+vec2(g8.x,-g8.y)).rgb+texture2D(b3,u-vec2(g8.x,-g8.y)).rgb)*.035; x += q;
        if(uFraco>0.){ vec2 o = vec2(sin(uT*.9),cos(uT*.7))*.007*uFraco; x = mix(x, (texture2D(t,u+o).rgb+texture2D(t,u-o).rgb)*.5+texture2D(b1,u).rgb*.1, .6*uFraco); }
        x *= uExp*uTom; float l = dot(x, vec3(.25,.6,.15)); x = mix(x, l*vec3(.62,.86,1.25), uNoite*.42*smoothstep(.11,.0,l)); x = filme(x); x = pow(x, vec3(1./2.2));
        x = mix(vec3(dot(x,vec3(.3,.6,.1))), x, .93-uFraco*.5); x *= 1.-d2*(.5+uMedo*1.1); x = mix(x, vec3(.32,.02,.02)*(.4+x.g), smoothstep(.12,.62,d2)*uDor); x += (h(vU*uTam*.5+fract(uT)*61.)-.5)*(.02+.014*uNoite);
        x *= 1.-uPreto; gl_FragColor = vec4(x, 1.); }` });
  }
  tamanho(w, h, am) { for (const k of ['a', 'b', 'c', 'd']) this[k]?.dispose(); const o = { type: T.HalfFloatType, magFilter: T.LinearFilter, minFilter: T.LinearFilter, depthBuffer: false }; this.a = new T.WebGLRenderTarget(w, h, { ...o, depthBuffer: true, samples: am }); this.b = new T.WebGLRenderTarget(w >> 2, h >> 2, o); this.c = new T.WebGLRenderTarget(w >> 3, h >> 3, o); this.d = new T.WebGLRenderTarget(w >> 4, h >> 4, o); this.u.uTam.value.set(w, h); }
  passa(m, alvo) { this.q.material = m; this.r.setRenderTarget(alvo); this.r.render(this.cena, this.cam); }
  desenha(cena, cam, alvo = null) { const r = this.r; r.setRenderTarget(this.a); r.clear(); r.render(cena, cam); this.chamadas = r.info.render.calls; this.tri = r.info.render.triangles; const B = this.mB.uniforms; let ant = this.a; for (const [k, l] of [['b', .95], ['c', 0], ['d', 0]]) { B.t.value = ant.texture; B.p.value.set(1 / ant.width, 1 / ant.height).multiplyScalar(k === 'b' ? 1.5 : 1.3); B.l.value = l; this.passa(this.mB, this[k]); ant = this[k]; } this.u.t.value = this.a.texture; this.u.b1.value = this.b.texture; this.u.b2.value = this.c.texture; this.u.b3.value = this.d.texture; this.passa(this.mF, alvo); r.setRenderTarget(null); }
}
/* ---------- sombra da lanterna ---------- */
export class Facho {
  constructor(r, tam = 1024) { this.r = r; const d = new T.DepthTexture(tam, tam, T.UnsignedIntType); d.compareFunction = T.LessEqualCompare; d.minFilter = d.magFilter = T.LinearFilter; this.rt = new T.WebGLRenderTarget(tam, tam, { depthTexture: d, depthBuffer: true }); this.cam = new T.PerspectiveCamera(90, 1, .15, 30); uni.uFs.value = d; r.setRenderTarget(this.rt); r.clear(); r.setRenderTarget(null); }
  poe(p, dir, k, cor) { uni.uFk.value = k; if (k <= .001) return; uni.uFp.value.copy(p); uni.uFd.value.copy(dir).normalize(); uni.uFc.value.copy(cor).multiplyScalar(k); this.cam.position.copy(p); this.cam.lookAt(p.x + dir.x, p.y + dir.y, p.z + dir.z); this.cam.updateMatrixWorld(); uni.uFm.value.multiplyMatrices(this.cam.projectionMatrix, this.cam.matrixWorldInverse); }
}
export { pilha };
