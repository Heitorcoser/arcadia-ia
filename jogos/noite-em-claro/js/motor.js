/* Motor: um material só para tudo. A luz do cenário já vem calculada em 8 grupos (lua, céu, TV, lâmpadas...),
   e aqui cada grupo ganha cor e força a cada quadro. A lanterna, os faróis e as chamas entram por cima. */
import * as T from './lib/three.module.min.js';
export { T };
export const V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const v = window.VERSAO_JOGO || '1';
export async function abre(url) { const r = await fetch(`${url}?v=${v}`); if (!r.ok) throw Error(url + ' ' + r.status); return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }

/* ---------- arquivos ---------- */
function coluna(buf, o, n, c, Tp) { const t = new Tp(buf, o, n * c), out = new Tp(n * c); for (let k = 0; k < c; k++) { let s = 0; const b = k * n; for (let i = 0; i < n; i++) { s += t[b + i]; out[i * c + k] = s; s = out[i * c + k]; } } return out; }
const larga4 = (a, n, c, Tp) => { const o = new Tp(n * 4); for (let i = 0; i < n; i++) for (let k = 0; k < c; k++) o[i * 4 + k] = a[i * c + k]; return o; };
let RECORTE = new Set();
export function geo(b, base, c, luz) {
  const g = new T.BufferGeometry(), n = c.n, p = coluna(b, base + c.o[0], n, 3, Uint16Array), P = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) P[i] = p[i] * c.e[i % 3] + c.m0[i % 3];
  g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(larga4(coluna(b, base + c.o[1], n, 3, Int8Array), n, 3, Int8Array), 4, true)); g.setAttribute('uv', new T.BufferAttribute(coluna(b, base + c.o[2], n, 2, Int16Array), 2)); const cor = coluna(b, base + c.o[3], n, 4, Uint8Array); g.setAttribute('aCor', new T.BufferAttribute(cor, 4)); g.setAttribute('aEx', new T.BufferAttribute(larga4(coluna(b, base + c.o[4], n, 3, Uint8Array), n, 3, Uint8Array), 4));
  let k = 5; if (luz) { const L = coluna(b, base + c.o[5], n, 8, Uint8Array), i8 = new T.InterleavedBuffer(L, 8); g.setAttribute('aL1', new T.InterleavedBufferAttribute(i8, 4, 0, true)); g.setAttribute('aL2', new T.InterleavedBufferAttribute(i8, 4, 4, true)); k = 6; }
  if (c.osso) { const w = coluna(b, base + c.o[k++], n, 8, Uint8Array), i8 = new T.InterleavedBuffer(w, 8); g.setAttribute('skinIndex', new T.InterleavedBufferAttribute(i8, 4, 0)); g.setAttribute('skinWeight', new T.InterleavedBufferAttribute(i8, 4, 4, true)); }
  const F = coluna(b, base + c.o[k], c.f * 3, 1, Uint32Array); // separa o que tem recorte (folha, renda) do resto
  const s = [], r = []; for (let i = 0; i < F.length; i += 3) (RECORTE.has(cor[F[i] * 4 + 3]) ? r : s).push(F[i], F[i + 1], F[i + 2]); const I = n < 65536 ? new Uint16Array(F.length) : new Uint32Array(F.length); I.set(s); I.set(r, s.length); g.setIndex(new T.BufferAttribute(I, 1)); if (s.length) g.addGroup(0, s.length, 0); if (r.length) g.addGroup(s.length, r.length, 1); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
}
export const lePacote = b => { const n = new DataView(b).getUint32(0, true); return { cab: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), base: 4 + n }; };

/* ---------- materiais pintados ---------- */
const img = async u => createImageBitmap(await (await fetch(`${u}?v=${v}`)).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
export async function camadas(info, tam, tamR) {
  RECORTE = new Set(info.recorte); const [c, r, a, p] = await Promise.all([img('tex/cor.webp'), img('tex/rel.webp'), img('tex/recorte.webp'), img('tex/papeis.webp')]);
  const faz = (im, N, alfa) => { const cv = document.createElement('canvas'); cv.width = cv.height = N; const q = cv.getContext('2d', { willReadFrequently: true }), D = new Uint8Array(N * N * 4 * info.n), w = im.width; for (let i = 0; i < info.n; i++) { q.drawImage(im, 0, i * w, w, w, 0, 0, N, N); const d = q.getImageData(0, 0, N, N).data; const k = alfa ? info.recorte.indexOf(i) : -1; if (k >= 0) { q.drawImage(alfa, 0, k * w, w, w, 0, 0, N, N); const e = q.getImageData(0, 0, N, N).data; for (let j = 0; j < e.length; j += 4) d[j + 3] = e[j]; } D.set(d, i * N * N * 4); } const t = new T.DataArrayTexture(D, N, N, info.n); t.format = T.RGBAFormat; t.type = T.UnsignedByteType; t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = tam > 256 ? 4 : 2; if (alfa) t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; return t; };
  uni.uCor.value = faz(c, tam, a); uni.uRel.value = faz(r, tamR, null); const t = new T.Texture(p); t.colorSpace = T.SRGBColorSpace; t.flipY = false; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; t.needsUpdate = true; uni.uPap.value = t;
}
/* ---------- luz ---------- */
export const NPT = 3;
export const uni = {
  uCor: { value: null }, uRel: { value: null }, uPap: { value: null }, uTempo: { value: 0 }, uMx: { value: new Float32Array(8).fill(1) }, uOlho: { value: V3() },
  uFp: { value: V3() }, uFd: { value: V3(0, 0, -1) }, uFc: { value: new T.Color(0, 0, 0) }, uFa: { value: new T.Vector2(.93, .72) }, uFm: { value: new T.Matrix4() }, uFs: { value: null }, uFk: { value: 0 },
  uPp: { value: Array.from({ length: NPT }, () => new T.Vector4()) }, uPc: { value: Array.from({ length: NPT }, () => new T.Color(0, 0, 0)) },
  uCp: { value: [V3(), V3()] }, uCd: { value: [V3(1), V3(1)] }, uCc: { value: [new T.Color(0, 0, 0), new T.Color(0, 0, 0)] }, uGir: { value: [new T.Vector4(0, 0, 0, 0), new T.Vector4(0, 0, 0, 0)] },
  uNev: { value: new T.Color(.01, .015, .03) }, uNd: { value: .012 }, uTv: { value: null }, uTvK: { value: 0 }, uEm: { value: new Float32Array(16).fill(0) }, uVento: { value: 1 }, uPiso: { value: 1.7 }
};
const VERT = `
precision highp float; attribute vec4 aCor, aEx; varying vec3 vP, vN, vT, vE, vD; varying vec2 vUv; varying vec4 vC; varying vec3 vX; uniform float uTempo, uVento;
#ifdef LUZ
attribute vec4 aL1, aL2; uniform float uMx[8], uPiso;
#else
uniform vec3 uAmb[6]; uniform vec3 uAmbD;
#endif
uniform vec3 uG[8];
#include <skinning_pars_vertex>
void main(){
  vec3 transformed = position, objectNormal = normal.xyz;
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <skinning_vertex>
  vec4 m = modelMatrix * vec4(transformed, 1.); float me = aEx.z / 255.;
  if (me > .001) { float f = m.x * .9 + m.z * 1.3; float q = uTempo * 1.3 + f; m.xyz += vec3(sin(q) * .35 + sin(q * 2.3 + m.y) * .2, sin(q * 1.7) * .12, cos(q * .9 + m.x * .4) + sin(q * 2.1 + m.y * 1.7) * .4) * me * me * .16 * uVento; }
  vP = m.xyz; vN = normalize(mat3(modelMatrix) * objectNormal); vUv = uv / 1024.; vC = vec4(aCor.rgb / 255., aCor.a); vX = vec3(aEx.x / 127.5, floor(aEx.y / 16.) , mod(aEx.y, 16.) / 15.);
  #ifdef LUZ
    vec4 a = aL1 * aL1, b = aL2 * aL2; float l[8]; l[0]=a.x*uMx[0]; l[1]=a.y*uMx[1]; l[2]=a.z*uMx[2]; l[3]=a.w*uMx[3]; l[4]=b.x*uMx[4]; l[5]=b.y*uMx[5]; l[6]=b.z*uMx[6]; l[7]=b.w*uMx[7];
    vec3 POS[8]; POS[2]=P2; POS[3]=P3; POS[4]=P4; POS[5]=P5; POS[6]=P6; POS[7]=P7; vec3 e = vec3(0.), d = vec3(0.); for (int g = 0; g < 8; g++) { vec3 c = uG[g] * l[g]; e += c; vec3 di = g == 0 ? vec3(.33,.74,.585) : g == 1 ? vec3(0.,1.,0.) : normalize(POS[g] - vP); d += di * dot(c, vec3(.3,.5,.2)); } float ch = .0045 + .0035 * vN.y; vE = e + vec3(.85, 1., 1.5) * ch * uPiso; vD = d + vec3(0., .003, 0.);
  #else
    vec3 n2 = vN * vN; vE = n2.x * (vN.x > 0. ? uAmb[0] : uAmb[1]) + n2.y * (vN.y > 0. ? uAmb[2] : uAmb[3]) + n2.z * (vN.z > 0. ? uAmb[4] : uAmb[5]); vD = uAmbD;
  #endif
  gl_Position = projectionMatrix * viewMatrix * m;
}`;
const FRAG = `
precision highp float; precision highp sampler2DArray; precision highp sampler2DShadow;
varying vec3 vP, vN, vT, vE, vD; varying vec2 vUv; varying vec4 vC; varying vec3 vX;
uniform sampler2DArray uCor, uRel; uniform sampler2D uPap, uTv; uniform sampler2DShadow uFs; uniform vec3 uOlho, uFp, uFd, uFc, uNev, uTinta; uniform vec2 uFa; uniform mat4 uFm; uniform float uFk, uNd, uTvK, uTempo, uBr, uPele, uBorda; uniform vec4 uPp[${NPT}]; uniform vec3 uPc[${NPT}]; uniform float uEm[16]; uniform vec3 uPg;
#ifdef FORA
uniform vec3 uCp[2], uCd[2], uCc[2]; uniform vec4 uGir[2];
#endif
#ifdef TELA
uniform sampler2D uTela;
#endif
float luma(vec3 c){ return dot(c, vec3(.3,.55,.15)); }
void main(){
  int cam = int(vC.a + .5); vec2 dx = dFdx(vUv), dy = dFdy(vUv); vec4 t; vec3 r;
  if (cam == 31) { t = vec4(textureGrad(uPap, vUv, dx, dy).rgb, 1.); r = vec3(.5, .5, .16); }
  else { t = textureGrad(uCor, vec3(vUv, float(cam)), dx, dy); r = textureGrad(uRel, vec3(vUv, float(cam)), dx, dy).rgb; }
  #ifdef RECORTE
    if (t.a < .45) discard;
  #endif
  vec3 tin = vC.rgb; vec3 al = t.rgb * tin * tin * uTinta; vec3 V = uOlho - vP; float dist = length(V); V /= dist; vec3 Ng = normalize(vN); if (!gl_FrontFacing) Ng = -Ng;
  // relevo sem tangente guardada
  vec3 px = dFdx(vP), py = dFdy(vP); vec3 p1 = cross(py, Ng), p2 = cross(Ng, px); vec3 Tt = p1 * dx.x + p2 * dy.x, B = p1 * dx.y + p2 * dy.y; float inv = inversesqrt(max(max(dot(Tt,Tt), dot(B,B)), 1e-20)); vec2 rn = (r.xy * 2. - 1.) * smoothstep(9., 2., dist); vec3 N = normalize(Tt * inv * rn.x - B * inv * rn.y + Ng * sqrt(max(.1, 1. - dot(rn, rn))));
  float lus = clamp(r.z * vX.x, 0., 1.), g2 = lus * lus, ex = mix(6., 180., g2), NV = max(dot(N, V), 0.), fr = pow(1. - NV, 4.);
  vec3 E = max(vE, 0.); float dl = length(vD); vec3 D = dl > 1e-5 ? vD / dl : vec3(0., 1., 0.); float bate = clamp(1. + (dot(N, D) - dot(Ng, D)) * 1.25, .25, 2.2); vec3 c = al * E * bate; vec3 H = normalize(D + V); c += E * (pow(max(dot(N, H), 0.), ex) * g2 * 1.5 + fr * g2 * .35);
  #ifdef PELE
    c += al * vec3(1., .35, .22) * E * .16 * uPele + E * pow(1. - NV, 2.5) * .22 * uPele;
  #endif
  // a TV refletida no chão encerado e nos móveis
  #ifdef TVREF
  if (uTvK > .001 && lus > .18) { vec3 R = reflect(-V, N); if (R.x < -.02) { float k = (.62 - vP.x) / R.x; vec3 h = vP + R * k; vec2 q = vec2((6.88 + .26 - h.z) / .52, (h.y - .61) / .42); vec2 b = smoothstep(vec2(-.35), vec2(.12), q) * smoothstep(vec2(1.35), vec2(.88), q); if (k > 0.) c += textureLod(uTv, vec2(1. - q.x, q.y), 3.5).rgb * b.x * b.y * g2 * (.35 + fr * 1.6) * uTvK * smoothstep(0.02, .12, luma(E)); } }
  #endif
  // lanterna
  if (uFk > .001) { vec3 L = uFp - vP; float d = length(L); L /= d; float a = dot(-L, uFd); if (a > uFa.y) { float s = 1.; vec4 q = uFm * vec4(vP + Ng * (.012 + d * .004), 1.); vec3 pr = q.xyz / q.w * .5 + .5; if (pr.x > 0. && pr.x < 1. && pr.y > 0. && pr.y < 1.) { vec2 o = vec2(1.2 / 1024.); s = (texture(uFs, vec3(pr.xy + o * vec2(-.7, -.3), pr.z - .0006)) + texture(uFs, vec3(pr.xy + o * vec2(.7, -.5), pr.z - .0006)) + texture(uFs, vec3(pr.xy + o * vec2(.2, .8), pr.z - .0006)) + texture(uFs, vec3(pr.xy + o * vec2(-.3, .5), pr.z - .0006))) * .25; } float k = smoothstep(uFa.y, uFa.x, a); float anel = .75 + .25 * smoothstep(.965, .99, a) + .1 * sin(a * 420.) * smoothstep(.9, .98, a); float f = k * anel * s / (1. + d * d * .16); c += uFc * f * (al * max(dot(N, L), 0.) + pow(max(dot(N, normalize(L + V)), 0.), ex) * g2 * 1.4); } }
  for (int i = 0; i < ${NPT}; i++) { if (uPg[i] < .01) continue; vec3 L = uPp[i].xyz - vP; float d = length(L), w = uPp[i].w; if (d > w) continue; L /= d; float f = pow(1. - d / w, 2.) / (.25 + d * d) * uPg[i]; c += uPc[i] * f * (al * (max(dot(N, L), 0.) * .85 + .15) + pow(max(dot(N, normalize(L + V)), 0.), ex) * g2); }
  #ifdef FORA
  for (int i = 0; i < 2; i++) { vec3 L = uCp[i] - vP; float d = length(L); if (d > 46. || luma(uCc[i]) < .001) continue; L /= d; float a = dot(-L, uCd[i]); float f = (smoothstep(.72, .97, a) * 5. + smoothstep(.1, .8, a) * .12) / (1. + d * d * .045) * smoothstep(46., 30., d); c += uCc[i] * f * (al * max(dot(N, L), 0.) + pow(max(dot(N, normalize(L + V)), 0.), ex) * g2 * .8); }
  for (int i = 0; i < 2; i++) { vec3 L = uGir[i].xyz - vP; float d = length(L); if (d > 26.) continue; L /= d; float f = uGir[i].w * pow(1. - d / 26., 2.) / (1. + d * .5); c += (i == 0 ? vec3(1., .05, .03) : vec3(.05, .15, 1.)) * f * al * (max(dot(N, L), 0.) + .2) * 6.; }
  #endif
  float em = vX.z; if (em > 0.) { int g = int(vX.y + .5); c += al * em * (g == 0 ? uBr : uEm[g]) * 3.; }
  #ifdef TELA
    c = texture(uTela, vUv).rgb * uBr + c * .15;
  #endif
  if (uBorda > 0.) c += vec3(1., .74, .32) * pow(1. - max(dot(Ng, V), 0.), 2.) * uBorda;
  #ifdef FORA
    float nv = 1. - exp(-dist * uNd); c = mix(c, uNev, nv * .92);
  #endif
  gl_FragColor = vec4(c, 1.);
}`;
const POSD = { P2: 'vec3(.6,.85,6.88)', P3: 'vec3(2.45,2.17,2.5)', P4: 'vec3(1.9,4.05,4.25)', P5: 'vec3(11.69,.75,5.2)', P6: 'vec3(8.6,2.5,3.85)', P7: 'vec3(6.6,5.4,4.4)' }, POSF = { P2: 'vec3(2.2,1.5,9.)', P3: 'vec3(-37.3,2.3,26.)', P4: 'vec3(40.5,2.26,27.8)', P5: 'vec3(.9,1.9,-6.3)', P6: 'vec3(8.6,2.5,3.85)', P7: 'vec3(vP.x,1.5,vP.z+.01)' };
export const novosG = () => Array.from({ length: 8 }, () => new T.Color(0, 0, 0));
export function material(op = {}) { // op: luz, fora, recorte, pele, tela, tvref
  const d = { ...(op.fora ? POSF : POSD) }; for (const k of ['luz', 'fora', 'recorte', 'pele', 'tela', 'tvref']) if (op[k]) d[k.toUpperCase()] = 1; if (!op.luz) for (const k in POSD) delete d[k];
  const u = { ...uni, uG: { value: op.G || novosG() }, uAmb: { value: Array.from({ length: 6 }, () => V3()) }, uAmbD: { value: V3(0, 1, 0) }, uTinta: { value: new T.Color(1, 1, 1) }, uBr: { value: op.brilho ?? 1 }, uPele: { value: 1 }, uBorda: { value: 0 }, uPg: { value: op.pg || V3() }, uTela: { value: null } };
  const m = new T.ShaderMaterial({ uniforms: u, defines: d, vertexShader: VERT, fragmentShader: FRAG, side: op.recorte || op.dupla ? T.DoubleSide : T.FrontSide }); m.u = u; return m;
}
export const matSombra = new T.ShaderMaterial({ vertexShader: `#include <skinning_pars_vertex>
void main(){ vec3 transformed = position, objectNormal = normal.xyz;
#include <skinbase_vertex>
#include <skinning_vertex>
gl_Position = projectionMatrix * modelViewMatrix * vec4(transformed, 1.); }`, fragmentShader: 'void main(){ gl_FragColor = vec4(1.); }', side: T.DoubleSide });

/* ---------- sondas: luz para o que se mexe ---------- */
export class Sondas {
  constructor(b, info, mx) { this.d = new Uint8Array(b); this.di = info.di; this.do = info.do; this.mx = mx; this.nI = info.di[0] * info.di[1] * info.di[2]; this.t = new Float32Array(48); }
  le(x, y, z) { // soma ponderada das sondas vizinhas
    const t = this.t.fill(0), dentro = x > -.1 && x < 12.1 && z > -.1 && z < 9.1; const soma = (i, w) => { if (w <= 0) return; const o = i * 48; for (let k = 0; k < 48; k++) { const q = this.d[o + k] / 255; t[k] += q * q * this.mx[k % 8] * w; } };
    if (dentro) { const [nx, ny, nz] = this.di, X = Math.max(0, Math.min(nx - 1.001, x / .5)), Z = Math.max(0, Math.min(nz - 1.001, z / .5)), ys = [.45, 1.5, 3.45, 4.5], a = y >= 2.75 ? 2 : 0, fy = Math.max(0, Math.min(1, (y - ys[a]) / 1.05)), ix = X | 0, iz = Z | 0, fx = X - ix, fz = Z - iz; for (let k = 0; k < 8; k++) { const i = k & 1, j = k >> 1 & 1, l = k >> 2 & 1; soma((a + j) * nz * nx + (iz + l) * nx + ix + i, (i ? fx : 1 - fx) * (j ? fy : 1 - fy) * (l ? fz : 1 - fz)); } }
    else { const [nx, nz] = this.do, X = Math.max(0, Math.min(nx - 1.001, (x + 72) / 2)), Z = Math.max(0, Math.min(nz - 1.001, (z + 7) / 1.5)), ix = X | 0, iz = Z | 0, fx = X - ix, fz = Z - iz; for (let k = 0; k < 4; k++) { const i = k & 1, l = k >> 1; soma(this.nI + (iz + l) * nx + ix + i, (i ? fx : 1 - fx) * (l ? fz : 1 - fz)); } }
    return t;
  }
  poe(m, x, y, z, G) { const t = this.le(x, y, z), A = m.u.uAmb.value, D = m.u.uAmbD.value; const L = [0, 0, 0, 0, 0, 0]; for (let d = 0; d < 6; d++) { let r = 0, g = 0, b = 0; for (let k = 0; k < 8; k++) { const q = t[d * 8 + k], c = G[k]; r += q * c.r; g += q * c.g; b += q * c.b; } A[d].set(r, g, b); L[d] = r * .3 + g * .5 + b * .2; } D.set(L[0] - L[1], L[2] - L[3] + .02, L[4] - L[5]); }
}

/* ---------- filme: brilho, cor, grão, pálpebra ---------- */
const TQ = 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0., 1.); }';
export class Filme {
  constructor(r) {
    this.r = r; this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new T.Mesh(new T.PlaneGeometry(2, 2)); this.cena = new T.Scene(); this.cena.add(this.q); this.q.frustumCulled = false; this.brilho = true;
    this.mB = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, p: { value: new T.Vector2() }, l: { value: 0 } }, vertexShader: TQ, fragmentShader: 'varying vec2 vU; uniform sampler2D t; uniform vec2 p; uniform float l; void main(){ vec3 c = vec3(0.); for(int i=0;i<4;i++){ vec2 o = vec2(float(i&1)*2.-1., float(i>>1)*2.-1.); c += texture2D(t, vU+o*p).rgb; } c = c*.2 + texture2D(t, vU).rgb*.2; float m = max(c.r, max(c.g, c.b)); if(l>0.) c *= smoothstep(l, l*3.5, m); gl_FragColor = vec4(min(c, vec3(8.)), 1.); }' });
    this.u = { t: { value: null }, b1: { value: null }, b2: { value: null }, b3: { value: null }, uT: { value: 0 }, uExp: { value: 1 }, uOlhos: { value: 0 }, uSono: { value: 0 }, uMedo: { value: 0 }, uTam: { value: new T.Vector2(1, 1) }, uCamera: { value: 0 }, uPreto: { value: 0 }, uTom: { value: new T.Color(1, 1, 1) }, uSede: { value: 0 }, uFrio: { value: 1 }, uVer: { value: 0 } };
    this.mF = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: this.u, vertexShader: TQ, fragmentShader: `varying vec2 vU; uniform sampler2D t,b1,b2,b3; uniform float uT,uExp,uOlhos,uSono,uMedo,uCamera,uPreto,uSede,uFrio,uVer; uniform vec2 uTam; uniform vec3 uTom;
      float h(vec2 p){ p = fract(p*vec2(443.897,441.423)); p += dot(p, p.yx+19.19); return fract((p.x+p.y)*p.x); }
      vec3 filme(vec3 x){ x *= .92; return clamp((x*(2.35*x+.05))/(x*(2.25*x+.62)+.12), 0., 1.); }
      void main(){ vec2 u = vU, c = u-.5; float d2 = dot(c,c);
        if(uCamera>.5){ u.x += (h(vec2(floor(u.y*240.), floor(uT*14.)))-.5)*.0025; u.x += smoothstep(.985,1.,sin(u.y*3.+uT*.7))*.012; u = .5+(u-.5)*(1.-.06*(1.-d2*2.)); }
        vec2 ca = c*d2*(.006+uMedo*.03+uSede*.012); vec3 x = vec3(texture2D(t,u+ca).r, texture2D(t,u).g, texture2D(t,u-ca).b);
        vec2 e8 = 8./uTam, g8 = 14./uTam; vec3 q = texture2D(b1,u).rgb*.10; q += (texture2D(b2,u+e8).rgb+texture2D(b2,u-e8).rgb+texture2D(b2,u+vec2(e8.x,-e8.y)).rgb+texture2D(b2,u-vec2(e8.x,-e8.y)).rgb)*.03; q += (texture2D(b3,u+g8).rgb+texture2D(b3,u-g8).rgb+texture2D(b3,u+vec2(g8.x,-g8.y)).rgb+texture2D(b3,u-vec2(g8.x,-g8.y)).rgb+texture2D(b3,u+vec2(g8.x*1.7,0.)).rgb+texture2D(b3,u-vec2(g8.x*1.7,0.)).rgb+texture2D(b3,u+vec2(0.,g8.y*1.7)).rgb+texture2D(b3,u-vec2(0.,g8.y*1.7)).rgb)*.02; x += q;
        if(uSede>.0||uSono>.55){ float k = max(uSede, (uSono-.55)*1.6); vec2 o = vec2(sin(uT*.9),cos(uT*.7))*.006*k; x = mix(x, (texture2D(t,u+o).rgb+texture2D(t,u-o).rgb)*.5+texture2D(b1,u).rgb*.1, .6*min(1.,k)); }
        x *= uExp*uTom; float l = dot(x, vec3(.25,.6,.15)); vec3 noite = l*vec3(.62,.86,1.25); x = mix(x, noite, uFrio*.42*smoothstep(.11,.0,l)); x = filme(x); x = pow(x, vec3(1./2.2));
        x = mix(vec3(dot(x,vec3(.3,.6,.1))), x, 1.06-uSono*.35); x *= 1.-d2*(.85+uMedo*.9); x += (h(vU*uTam*.5+fract(uT)*61.)-.5)*(.024-.008*l);
        if(uCamera>.5){ float g = dot(x,vec3(.35,.55,.1)); x = mix(vec3(g*.8,g*1.05,g*.92), x, .35)*(.86+.14*sin(vU.y*uTam.y*1.9)); x += (h(vU*317.+uT)-.5)*.07; }
        // pálpebras
        float ab = 1.-uOlhos, cur = .5*ab*(1.-pow(abs(c.x)*1.55,2.)*.5)+.02; float e = abs(c.y+.02), p = smoothstep(cur-.10-.05*ab, cur+.05, e); p = uOlhos<=.001?0.:p; x *= 1.-p*.995*(1.-uVer*.0);
        x *= 1.-uPreto; gl_FragColor = vec4(x, 1.); }` });
  }
  tamanho(w, h, am) { for (const k of ['a', 'b', 'c', 'd']) this[k]?.dispose(); const o = { type: T.HalfFloatType, magFilter: T.LinearFilter, minFilter: T.LinearFilter, depthBuffer: false }; this.a = new T.WebGLRenderTarget(w, h, { ...o, depthBuffer: true, samples: am }); this.b = new T.WebGLRenderTarget(w >> 2, h >> 2, o); this.c = new T.WebGLRenderTarget(w >> 3, h >> 3, o); this.d = new T.WebGLRenderTarget(w >> 4, h >> 4, o); this.u.uTam.value.set(w, h); }
  passa(m, alvo) { this.q.material = m; this.r.setRenderTarget(alvo); this.r.render(this.cena, this.cam); }
  desenha(cena, cam, alvo = null) { const r = this.r; r.setRenderTarget(this.a); r.clear(); r.render(cena, cam); const B = this.mB.uniforms; let ant = this.a; for (const [k, l] of [['b', .9], ['c', 0], ['d', 0]]) { B.t.value = ant.texture; B.p.value.set(1 / ant.width, 1 / ant.height).multiplyScalar(k === 'b' ? 1.5 : 1.3); B.l.value = l; this.passa(this.mB, this[k]); ant = this[k]; } this.u.t.value = this.a.texture; this.u.b1.value = this.b.texture; this.u.b2.value = this.c.texture; this.u.b3.value = this.d.texture; this.passa(this.mF, alvo); r.setRenderTarget(null); }
}
/* ---------- sombra da lanterna ---------- */
export class Facho {
  constructor(r) { this.r = r; const d = new T.DepthTexture(1024, 1024, T.UnsignedIntType); d.compareFunction = T.LessEqualCompare; d.minFilter = d.magFilter = T.LinearFilter; this.rt = new T.WebGLRenderTarget(1024, 1024, { depthTexture: d, depthBuffer: true }); this.cam = new T.PerspectiveCamera(92, 1, .12, 26); uni.uFs.value = d; r.setRenderTarget(this.rt); r.clear(); r.setRenderTarget(null); }
  poe(p, dir, k, cor) { uni.uFk.value = k; if (k <= .001) return; uni.uFp.value.copy(p); uni.uFd.value.copy(dir).normalize(); uni.uFc.value.copy(cor).multiplyScalar(k); this.cam.position.copy(p); this.cam.up.set(0, 1, 0); this.cam.lookAt(p.x + dir.x, p.y + dir.y, p.z + dir.z); this.cam.updateMatrixWorld(); uni.uFm.value.multiplyMatrices(this.cam.projectionMatrix, this.cam.matrixWorldInverse); }
  tira(cena, esconde = []) { if (uni.uFk.value <= .001) return; const s = esconde.map(o => o.visible); esconde.forEach(o => { o.visible = false; }); cena.overrideMaterial = matSombra; this.r.setRenderTarget(this.rt); this.r.clear(); this.r.render(cena, this.cam); cena.overrideMaterial = null; this.r.setRenderTarget(null); esconde.forEach((o, i) => { o.visible = s[i]; }); }
}
/* ---------- céu ---------- */
export function ceu() { const u = { uT: uni.uTempo, uAm: { value: 0 }, uLua: { value: V3(.33, .74, .585).normalize() }, uB: { value: 1 } }; const m = new T.Mesh(new T.SphereGeometry(300, 40, 24), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: u, vertexShader: 'varying vec3 d; void main(){ d = position; vec4 p = projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position = p.xyww; }', fragmentShader: `varying vec3 d; uniform float uT,uAm,uB; uniform vec3 uLua; float h(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); } float n(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
  void main(){ vec3 v = normalize(d); float y = max(v.y,0.); vec3 c = mix(vec3(.030,.048,.085), vec3(.006,.010,.026), pow(y,.45)); float l = dot(v,uLua); c += vec3(.10,.13,.18)*pow(max(l,0.),24.)*.5+vec3(.3,.34,.4)*pow(max(l,0.),300.)*.5;
    vec3 q = v*190.; vec3 i=floor(q); float s=h(i); if(s>.9965){ vec3 f=fract(q)-.5; c += vec3(.9,.95,1.1)*smoothstep(.22,.0,length(f))*(.5+.5*sin(uT*(1.+s*3.)+s*900.))*smoothstep(.02,.3,y)*(1.-uAm)*1.2; }
    float disco = smoothstep(.99915,.9993,l); vec3 a = normalize(cross(uLua,vec3(0,1,0))), b = cross(a,uLua); vec2 m = vec2(dot(v,a),dot(v,b))/.0375; float cr = n(vec3(m*2.2,1.))*.5+n(vec3(m*5.,3.))*.3; c = mix(c, vec3(1.5,1.45,1.25)*(.62+.5*cr), disco*(1.-uAm*.6));
    vec2 w = v.xz/(v.y+.18); float nu = n(vec3(w*1.3+uT*.008,uT*.01))*.55+n(vec3(w*3.1+uT*.014,2.))*.3+n(vec3(w*7.,5.))*.15; nu = smoothstep(.5,.85,nu)*smoothstep(0.,.25,y); c = mix(c, vec3(.035,.05,.08)+vec3(.35,.38,.42)*pow(max(l,0.),10.)*.35+vec3(.9,.38,.25)*uAm*.6, nu*.75);
    float le = pow(max(dot(normalize(vec3(v.x,0.,v.z)),normalize(vec3(.8,0.,.6))),0.),2.); vec3 am = mix(vec3(1.25,.55,.22), vec3(.30,.42,.72), smoothstep(0.,.5,y)); am = mix(am*.8, am, le); c = mix(c, am*.8, uAm*mix(.75,1.,le)); gl_FragColor = vec4(c*uB,1.); }` })); m.frustumCulled = false; m.renderOrder = -1; m.u = u; return m; }
