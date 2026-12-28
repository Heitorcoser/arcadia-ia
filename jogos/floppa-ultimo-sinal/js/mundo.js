// Último Sinal · a maquete na placa de vídeo: papelão, luz assada em três partes (sol, céu, lâmpadas) e cartazes.
import * as THREE from 'three';
import { LUZ, FIM } from 'sinal/massa';
export const CAMADAS = 13;
const V = `
  attribute vec4 tinta; attribute vec2 lm; attribute vec4 luz; varying vec3 vP, vN, vT, vL; varying vec2 vU, vM; varying float vF; flat varying int vC;
  void main(){ vP = position; vN = normal; vU = uv; vM = lm; vF = luz.a; vL = luz.rgb; vT = tinta.rgb; vC = int(tinta.a*255.+.5); gl_Position = projectionMatrix*viewMatrix*vec4(position,1.); }`;
const LUZES = `
  vec3 acende(vec3 k, vec3 n){ return uCorSol*k.r*1.7 + uCorCeu*k.g*1.12 + uCorLamp*k.b*uPisca; }`;
const F = `
  precision highp float; precision highp sampler2DArray; varying vec3 vP, vN, vT, vL; varying vec2 vU, vM; varying float vF; flat varying int vC; uniform sampler2DArray uMat; uniform sampler2D uLm; uniform vec3 uDir, uCorSol, uCorCeu, uCorLamp, uNevoa, uLanterna; uniform float uLongeNevoa, uPisca, uRelevo;
  ${FIM} ${LUZES}
  void main(){ vec2 q = vU*.5; vec3 t = texture(uMat, vec3(q, float(vC))).rgb; vec3 n = normalize(vN);
    vec3 l = vF > .5 ? texture2D(uLm, vM).rgb : vL; l = l*l*1.35;
    float d = distance(cameraPosition, vP); if (uRelevo > .5 && d < 14.) { vec2 e = abs(n.y)>.5 ? vec2(uDir.x,-uDir.z) : abs(n.x)>.5 ? vec2(-n.x*uDir.z, uDir.y) : vec2(n.z*uDir.x, uDir.y); float a = texture(uMat, vec3(q + e*.0035, float(vC))).g; l.r *= 1. + (t.g - a)*2.6*(1.-d/14.); }
    vec3 c = pow(t*vT, vec3(2.2))*acende(l, n); float f = 1.-exp(-pow(d/uLongeNevoa,2.)); gl_FragColor = vec4(tom(mix(c,uNevoa,f)),1.); }`;
const FP = `
  precision highp float; varying vec3 vP, vN, vT, vL; varying vec2 vU, vM; varying float vF; flat varying int vC; uniform sampler2D uPap; uniform vec3 uCorSol, uCorCeu, uCorLamp, uNevoa; uniform float uLongeNevoa, uPisca;
  ${FIM} ${LUZES}
  void main(){ vec4 t = texture2D(uPap, vU); if (t.a < .42) discard; vec3 l = vL*vL*1.35; vec3 c = pow(t.rgb*vT, vec3(2.2))*acende(l, vN); float f = 1.-exp(-pow(distance(cameraPosition,vP)/uLongeNevoa,2.)); gl_FragColor = vec4(tom(mix(c,uNevoa,f)),1.); }`;
LUZ.uPisca = { value: 1 }; LUZ.uRelevo = { value: 1 };
export async function abreEscola(bruto) { // bruto: ArrayBuffer já descomprimido
  const b = bruto, t = new DataView(b).getUint32(0, true), cab = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, t))), n = cab.n; let o = 4 + t; const le = (T, q) => { const a = new T(b, o, q); o += a.byteLength; return a; };
  const pos = le(Int16Array, n * 4), nor = le(Int8Array, n * 4), uv = le(Uint16Array, n * 2), tin = le(Uint8Array, n * 4), lm = le(Uint16Array, n * 2), lz = le(Uint8Array, n * 4), idx = le(Uint32Array, cab.ni), ia = le(Uint32Array, cab.na);
  const P = new Float32Array(n * 3), U = new Float32Array(n * 2); for (let i = 0; i < n; i++) { P[i * 3] = pos[i * 4] / 500; P[i * 3 + 1] = pos[i * 4 + 1] / 500; P[i * 3 + 2] = pos[i * 4 + 2] / 500; if (tin[i * 4 + 3] === 255) { U[i * 2] = uv[i * 2] / 65535; U[i * 2 + 1] = uv[i * 2 + 1] / 65535; } else { U[i * 2] = uv[i * 2] / 512; U[i * 2 + 1] = uv[i * 2 + 1] / 512; } }
  const at = { position: new THREE.BufferAttribute(P, 3), normal: new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(nor, 4), 3, 0, true), uv: new THREE.BufferAttribute(U, 2), tinta: new THREE.BufferAttribute(tin, 4, true), lm: new THREE.BufferAttribute(lm, 2, true), luz: new THREE.BufferAttribute(lz, 4, true) };
  return { cab, at, idx: new THREE.BufferAttribute(idx, 1), ia: new THREE.BufferAttribute(ia, 1) };
}
export function texturas({ mat, luz, pap }, aniso = 4) { // cada um: { d: Uint8Array RGBA, w, h } ou imagem
  const m = new THREE.DataArrayTexture(mat.d, mat.w, mat.h / CAMADAS, CAMADAS); m.wrapS = m.wrapT = THREE.RepeatWrapping; m.generateMipmaps = true; m.minFilter = THREE.LinearMipmapLinearFilter; m.magFilter = THREE.LinearFilter; m.anisotropy = aniso; m.needsUpdate = true;
  const simples = (i, mip) => { const t = i.d ? new THREE.DataTexture(i.d, i.w, i.h) : new THREE.Texture(i); t.flipY = false; t.generateMipmaps = mip; t.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = mip ? aniso : 1; t.needsUpdate = true; return t; };
  return { mat: m, luz: simples(luz, false), pap: simples(pap, true) };
}
export function montaMundo(cena, esc, tx) {
  const u = { ...LUZ, uMat: { value: tx.mat }, uLm: { value: tx.luz }, uPap: { value: tx.pap } }; const mm = new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: F, uniforms: u, side: THREE.FrontSide }), mp = new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: FP, uniforms: u, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  const g = new THREE.Group(); for (const [i, q, a, b, c, d, e, f] of esc.cab.faixas) { const k = new THREE.BufferGeometry(); Object.assign(k.attributes, esc.at); k.setIndex(esc.idx); k.setDrawRange(i, q); k.boundingSphere = new THREE.Sphere(new THREE.Vector3((a + d) / 2, (b + e) / 2, (c + f) / 2), Math.hypot(d - a, e - b, f - c) / 2); const me = new THREE.Mesh(k, mm); me.matrixAutoUpdate = false; g.add(me); }
  const k = new THREE.BufferGeometry(); Object.assign(k.attributes, esc.at); k.setIndex(esc.ia); const me = new THREE.Mesh(k, mp); me.frustumCulled = false; g.add(me); cena.add(g); return { g, mm, mp, u };
}
// luz num ponto do chão (para bichos e objetos)
export class GradeLuz { constructor({ d, w, h }) { this.d = d; this.w = w; this.h = h; } em(x, z, o) { const X = Math.min(this.w - 1.01, Math.max(0, x * 2 - .5)), Z = Math.min(this.h - 1.01, Math.max(0, z * 2 - .5)), i = X | 0, j = Z | 0, a = X - i, b = Z - j, p = (j * this.w + i) * 4, d = this.d, w = this.w * 4; const f = e => { const v = ((d[p + e] * (1 - a) + d[p + 4 + e] * a) * (1 - b) + (d[p + w + e] * (1 - a) + d[p + w + 4 + e] * a) * b) / 255; return v * v * 1.35; }; o.set(f(0), f(1), f(2)); return o; } }
// horas do dia: do sol dourado ao lusco-fusco e ao alarme vermelho
const H = (sol, ceu, lamp, nev, longe) => ({ sol, ceu, lamp, nev, longe });
export const HORAS = { tarde: H([1.0, .74, .42], [.50, .60, .74], [.9, .62, .32], [.86, .72, .54], 95), tardinha: H([1.0, .56, .26], [.44, .44, .62], [1.1, .72, .36], [.80, .52, .38], 80), ocaso: H([.85, .3, .14], [.34, .28, .50], [1.35, .8, .4], [.52, .28, .30], 62), noite: H([.10, .12, .24], [.16, .2, .42], [1.5, .9, .46], [.10, .11, .2], 46), alarme: H([.75, .16, .08], [.36, .16, .24], [1.7, .26, .14], [.36, .10, .10], 44) };
const mix = (a, b, k) => Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k;
export function poeHora(a, b, k, forca = 1) { const h = {}; for (const q in a) h[q] = mix(a[q], b[q], k); LUZ.uCorSol.value.setRGB(...h.sol.map(v => v * forca)); LUZ.uCorCeu.value.setRGB(...h.ceu.map(v => v * forca)); LUZ.uCorLamp.value.setRGB(...h.lamp.map(v => v * forca)); LUZ.uNevoa.value.setRGB(...h.nev.map(v => v * forca)); LUZ.uLongeNevoa.value = h.longe; return h; }
