/* Carrega as peças e pinta tudo com um material só: cor por vértice, decalque, luz do ambiente em mapa e sol com sombra. */
import * as T from './lib/three.module.min.js';
export const uni = {
  uAtlas: { value: null }, uGente: { value: null }, uPessoas: { value: null },
  uTeto: { value: null }, uTela: { value: null }, uMapa: { value: new T.Vector4(0, 0, 1, 1) }, uPasso: { value: new T.Vector2(.01, .01) },
  uCeu: { value: new T.Color(.5, .6, .8) }, uChaoC: { value: new T.Color(.3, .25, .2) }, uSolDir: { value: new T.Vector3(0, 1, 0) }, uSolCor: { value: new T.Color(1, 1, 1) }, uOlho: { value: new T.Vector3() }, uTempo: { value: 0 }, uGanho: { value: 1 }
};
const VERT_DECL = `
attribute vec4 aCor; attribute vec4 aX; varying vec4 vCorX; varying vec3 vX; varying vec2 vUvA; varying vec3 vMundo; varying vec3 vNm;
#ifdef GENTE
attribute vec2 aPes; varying float vPes; uniform sampler2D uPessoas; varying float vZona; varying vec2 vCel;
#else
attribute vec4 aTinta; varying vec4 vTinta;
#endif
`;
const FRAG_DECL = `
varying vec4 vCorX; varying vec3 vX; varying vec2 vUvA; varying vec3 vMundo; varying vec3 vNm;
uniform sampler2D uAtlas, uTeto, uTela; uniform vec4 uMapa; uniform vec2 uPasso; uniform vec3 uCeu, uChaoC, uSolDir, uSolCor, uOlho; uniform float uGanho, uTempo;
#ifdef GENTE
varying float vPes; varying float vZona; varying vec2 vCel; uniform sampler2D uGente, uPessoas;
vec3 pes(int i){ return texelFetch(uPessoas, ivec2(i, int(vPes + .5)), 0).rgb; }
#else
varying vec4 vTinta;
#endif
vec3 linear3(vec3 c){ return pow(c, vec3(2.2)); }
/* luz do lugar: teto (vem de cima) + telas (vem de lado; a direção sai da variação do mapa) */
vec3 luzLugar(vec3 p, vec3 n, vec3 v, float lustro, out vec3 brilho){
  vec2 q = (p.xz - uMapa.xy) * uMapa.zw; vec2 d = uPasso * 1.6;
  vec4 a = texture2D(uTeto, q), b = texture2D(uTela, q);
  vec3 W = vec3(.35, .5, .15);
  float gx = dot(texture2D(uTela, q + vec2(d.x, 0.)).rgb - texture2D(uTela, q - vec2(d.x, 0.)).rgb, W), gz = dot(texture2D(uTela, q + vec2(0., d.y)).rgb - texture2D(uTela, q - vec2(0., d.y)).rgb, W);
  float lum = dot(b.rgb, W) + .02; vec3 dir = normalize(vec3(gx / lum, .35, gz / lum));
  float w = clamp(dot(n, dir) * .6 + .5, 0., 1.5);
  float alt = 1. - smoothstep(1.3, 2.9, p.y) * .7;
  vec3 teto = a.rgb * (.68 + .32 * n.y) * mix(.82, 1.12, smoothstep(0., 2.2, p.y));
  vec3 ceu = mix(uChaoC, uCeu, n.y * .5 + .5) * b.a;
  vec3 h = normalize(v + normalize(dir + vec3(0., .2, 0.))), h2 = normalize(v + normalize(vec3(.15, 1., .25))), h3 = normalize(v + uSolDir);
  float e = mix(6., 90., lustro), k = lustro * lustro;
  brilho = b.rgb * pow(max(dot(n, h), 0.), e) * k * 1.6 * alt + a.rgb * pow(max(dot(n, h2), 0.), e) * k * .9 + ceu * pow(1. - max(dot(n, v), 0.), 4.) * k * .5;
  return b.rgb * w * alt + teto + ceu;
}`;
export function remenda(mat, op = {}) {
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, uni, op.uni || {});
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VERT_DECL).replace('#include <begin_vertex>', `#include <begin_vertex>
      vCorX = aCor; vX = aX.xyz; vUvA = uv; vNm = normal;
      #ifdef GENTE
        vPes = aPes.x; vZona = floor(aX.z * 255. / 16. + .5);
      #else
        vTinta = aTinta;
      #endif
      ${op.vert || ''}`).replace('#include <project_vertex>', `vec4 mundo_ = vec4(transformed, 1.); vec3 nm_ = vNm;
      #ifdef USE_INSTANCING
        mundo_ = instanceMatrix * mundo_; nm_ = mat3(instanceMatrix) * (nm_ / vec3(dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz), dot(instanceMatrix[1].xyz, instanceMatrix[1].xyz), dot(instanceMatrix[2].xyz, instanceMatrix[2].xyz)));
      #endif
      mundo_ = modelMatrix * mundo_; vMundo = mundo_.xyz; vNm = normalize(mat3(modelMatrix) * nm_);
      #include <project_vertex>`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + FRAG_DECL + (op.decl || '')).replace('#include <color_fragment>', `
      vec3 base_ = linear3(vCorX.rgb); float ao_ = vCorX.a, brilhoP = vX.x, lustroP = vX.y; vec3 emis_ = vec3(0.);
      #ifdef GENTE
        int z_ = int(vZona + .5); vec4 conf = texelFetch(uPessoas, ivec2(6, int(vPes + .5)), 0); vec3 tn = base_;
        if (z_ == 1) { base_ = tn * linear3(pes(0)); if (vUvA.x > .004 && vUvA.y > .004) { vec2 c = vec2(mod(conf.w, 8.), floor(conf.w / 8.)); vec2 u = clamp(vUvA, .01, .99); vec4 r = texture2D(uGente, (vec2(c.x, 0.) + u * vec2(1., 1.)) / 8. + vec2(0., (7. - c.y) / 8.)); base_ = mix(base_, linear3(r.rgb), r.a); } lustroP = .12; }
        else if (z_ == 2) { base_ = lustroP > conf.x ? linear3(pes(0)) : linear3(pes(1)); if (lustroP > conf.x - .03 && lustroP <= conf.x && conf.x < .99) base_ *= .8; if (vUvA.x > .004 && vUvA.y > .004) { vec2 c = vec2(mod(conf.z, 8.), floor(conf.z / 8.)); vec2 u = clamp(vUvA, .01, .99); vec4 r = texture2D(uGente, (vec2(c.x, 0.) + u) / 8. + vec2(0., (3. - c.y) / 8.)); base_ = mix(base_, linear3(r.rgb), r.a); } lustroP = .05; }
        else if (z_ == 3) { base_ = lustroP > conf.y ? linear3(pes(0)) : linear3(pes(2)); if (lustroP > conf.y - .03 && lustroP <= conf.y && conf.y < .99) base_ *= .8; lustroP = .05; }
        else if (z_ == 4) { base_ = tn * linear3(pes(3)); }
        else if (z_ == 5) { base_ = tn * linear3(pes(4)); }
        else if (z_ == 6) { base_ = tn * linear3(pes(5)); }
        vec4 q2 = texelFetch(uPessoas, ivec2(7, int(vPes + .5)), 0); emis_ += vec3(1., .72, .25) * q2.x * pow(1. - max(dot(normalize(vNm), normalize(uOlho - vMundo)), 0.), 2.);
      #else
        #ifndef SEM_ATLAS
          vec4 dq = texture2D(uAtlas, vUvA); if (dq.a < .4) discard; base_ *= linear3(dq.rgb);
        #endif
        if (vX.z > .03) base_ *= linear3(vTinta.rgb);
        if (vTinta.a > 1.5) { base_ = mix(base_, vTinta.a > 2.5 ? vec3(.9, .12, .06) : vec3(.12, .75, .3), .55); emis_ += base_ * .35; if (mod(gl_FragCoord.x + gl_FragCoord.y, 4.) < 1.) discard; }
        else if (vTinta.a > 1.) emis_ += vec3(1., .72, .25) * (vTinta.a - 1.) * (.12 + pow(1. - max(dot(normalize(vNm), normalize(uOlho - vMundo)), 0.), 2.));
        brilhoP *= vTinta.a > 1.5 ? 0. : min(1., vTinta.a);
      #endif
      ${op.cor || ''}
      emis_ += base_ * brilhoP * brilhoP * 2.6; diffuseColor.rgb = base_ * (1. - brilhoP * .6);`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      vec3 N_ = normalize(vNm); ${op.normal || ''} vec3 V_ = normalize(uOlho - vMundo), sp_; vec3 lu_ = luzLugar(vMundo, N_, V_, lustroP, sp_); float a2_ = mix(.32, 1., ao_);
      reflectedLight.indirectDiffuse = lu_ * diffuseColor.rgb * a2_; reflectedLight.directDiffuse *= mix(.62, 1., ao_);
      vec3 solV = reflectedLight.directDiffuse / max(diffuseColor.rgb, vec3(.02)); reflectedLight.indirectDiffuse += solV * pow(max(dot(N_, normalize(V_ + uSolDir)), 0.), mix(8., 90., lustroP)) * lustroP * lustroP * 1.4;
      reflectedLight.indirectDiffuse += sp_ * a2_; ${op.luz || ''}`)
      .replace('#include <opaque_fragment>', `outgoingLight = (outgoingLight + emis_) * uGanho; ${op.fim || ''}\n#include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => op.chave || 'peca' + (mat.defines && mat.defines.GENTE ? 'g' : ''); return mat;
}
export const PECAS = {};
export async function carrega(url, passo) {
  const r = await fetch(url); if (!r.ok) throw Error('modelos ' + r.status); const b = await r.arrayBuffer(); if (passo) passo(1);
  const n = new DataView(b).getUint32(0, true), cab = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o = 4 + n;
  for (const nome in cab) { const c = cab[nome], g = new T.BufferGeometry(); const P = new Int16Array(b, o + c.p, c.v * 4), pos = new Float32Array(c.v * 3), e = c.e / 32767; for (let i = 0; i < c.v; i++) { pos[i * 3] = P[i * 4] * e; pos[i * 3 + 1] = P[i * 4 + 1] * e; pos[i * 3 + 2] = P[i * 4 + 2] * e; }
    g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(new Int8Array(b, o + c.n, c.v * 4), 4, true)); g.setAttribute('aCor', new T.BufferAttribute(new Uint8Array(b, o + c.c, c.v * 4), 4, true)); g.setAttribute('aX', new T.BufferAttribute(new Uint8Array(b, o + c.x, c.v * 4), 4, true)); g.setAttribute('uv', new T.BufferAttribute(new Uint16Array(b, o + c.u, c.v * 2), 2, true)); g.setIndex(new T.BufferAttribute(new Uint16Array(b, o + c.t, c.i), 1));
    g.boundingBox = new T.Box3(new T.Vector3(...c.mn), new T.Vector3(...c.mx)); g.boundingSphere = new T.Sphere(new T.Vector3(), 1e4); PECAS[nome] = g; }
  return PECAS;
}
/* lote de cópias da mesma peça */
export class Lote {
  constructor(cena, nome, mat, max = 16, op = {}) { this.cena = cena; this.nome = nome; this.mat = mat; this.op = op; this.n = 0; this.cria(max); }
  cria(max) { const g = PECAS[this.nome]; if (!g) throw Error('sem peça ' + this.nome); const geo = new T.BufferGeometry(); for (const k in g.attributes) geo.setAttribute(k, g.attributes[k]); geo.setIndex(g.index); geo.boundingSphere = g.boundingSphere; geo.boundingBox = g.boundingBox; const velho = this.m; const at = this.op.gente ? new T.InstancedBufferAttribute(new Float32Array(max * 2), 2) : new T.InstancedBufferAttribute(new Float32Array(max * 4).fill(1), 4); geo.setAttribute(this.op.gente ? 'aPes' : 'aTinta', at); at.setUsage(T.DynamicDrawUsage); const m = new T.InstancedMesh(geo, this.mat, max); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.frustumCulled = false; m.castShadow = this.op.sombra !== false; m.receiveShadow = true; m.count = 0; if (this.op.depth) m.customDepthMaterial = this.op.depth; if (velho) { m.instanceMatrix.array.set(velho.instanceMatrix.array); at.array.set(this.at.array); this.cena.remove(velho); velho.dispose(); } this.m = m; this.at = at; this.max = max; this.cena.add(m); }
  zera() { this.n = 0; }
  poe(mat4, a, b, c, d) { if (this.n >= this.max) this.cria(this.max * 2); const i = this.n++; mat4.toArray(this.m.instanceMatrix.array, i * 16); if (this.op.gente) { this.at.array[i * 2] = a; } else { const q = this.at.array; q[i * 4] = a ?? 1; q[i * 4 + 1] = b ?? 1; q[i * 4 + 2] = c ?? 1; q[i * 4 + 3] = d ?? 1; } return i; }
  fecha() { this.m.count = this.n; this.m.visible = this.n > 0; if (!this.n) return; this.m.instanceMatrix.clearUpdateRanges(); this.m.instanceMatrix.addUpdateRange(0, this.n * 16); this.m.instanceMatrix.needsUpdate = true; this.at.clearUpdateRanges(); this.at.addUpdateRange(0, this.n * (this.op.gente ? 2 : 4)); this.at.needsUpdate = true; }
}
export const matPeca = remenda(new T.MeshLambertMaterial({ side: T.FrontSide }));
export const matGente = remenda(Object.assign(new T.MeshLambertMaterial(), { defines: { GENTE: 1 } }));
export function texturaDe(cv, op = {}) { const t = new T.CanvasTexture(cv); t.colorSpace = T.NoColorSpace; t.anisotropy = op.an || 4; t.generateMipmaps = op.mip !== false; t.minFilter = op.mip === false ? T.LinearFilter : T.LinearMipmapLinearFilter; t.magFilter = op.duro ? T.NearestFilter : T.LinearFilter; return t; }
export { T };
