// Último Sinal · desenha os bichos de massinha: esqueleto na placa de vídeo, luz da maquete e marca de dedo.
import * as THREE from 'three';
const MAX = 20;
export const LUZ = { uDir: { value: new THREE.Vector3(-.62, .6, .5).normalize() }, uCorSol: { value: new THREE.Color(1, .8, .52) }, uCorCeu: { value: new THREE.Color(.5, .6, .8) }, uCorLamp: { value: new THREE.Color(1, .7, .4) }, uNevoa: { value: new THREE.Color(.8, .7, .6) }, uLongeNevoa: { value: 90 }, uDedo: { value: null }, uTempo: { value: 0 } };
export const FIM = `
  vec3 tom(vec3 c){ c = max(c, 0.); c = c*(1.+c*.12)/(1.+c*.42); return pow(c, vec3(1./2.2)); }`;
const V = `
  attribute vec4 pesoO; attribute vec4 pesoP; attribute vec4 tinta;
  uniform mat4 uOssos[${MAX}]; varying vec3 vN, vP, vR, vC, vRN; varying float vA;
  void main(){ mat4 m = uOssos[int(pesoO.x+.5)]*pesoP.x + uOssos[int(pesoO.y+.5)]*pesoP.y + uOssos[int(pesoO.z+.5)]*pesoP.z; float s = pesoP.x+pesoP.y+pesoP.z; m /= s;
    vec4 p = modelMatrix * m * vec4(position,1.); vP = p.xyz; vN = normalize(mat3(modelMatrix)*mat3(m)*normal); vR = position; vRN = normal; vC = tinta.rgb; vA = tinta.a; gl_Position = projectionMatrix*viewMatrix*p; }`;
const F = `
  precision highp float; varying vec3 vN, vP, vR, vC, vRN; varying float vA; uniform vec3 uDir, uCorSol, uCorCeu, uCorLamp, uNevoa, uLuz, uClarao; uniform float uLongeNevoa, uAlfa; uniform sampler2D uDedo;
  ${FIM}
  void main(){ vec3 n = normalize(vN), a = abs(vRN); vec2 q = a.x>a.y&&a.x>a.z ? vR.zy : a.y>a.z ? vR.xz : vR.xy;
    float d = texture2D(uDedo, q*1.9).r, d2 = texture2D(uDedo, q*1.9 + vec2(.006,.004)).r; vec3 olho = normalize(cameraPosition - vP); float b = (d2-d)*1.5;
    vec3 cor = pow(vC, vec3(2.2))*(.9+.2*d); float nl = dot(n,uDir)+b, dif = clamp(nl*.72+.28,0.,1.); dif *= dif; float so = vA;
    vec3 l = uCorSol*uLuz.r*dif*1.55*mix(so,1.,.35) + uCorCeu*uLuz.g*(.62+.38*n.y+b*.5)*so*1.15 + uCorLamp*uLuz.b*(.7+.3*n.y)*so + uCorSol*uLuz.r*.16*(.5-.5*n.y)*so;
    vec3 h = normalize(olho+uDir); float br = pow(max(dot(n,h)+b*.12,0.),26.)*.16*uLuz.r*so, borda = pow(1.-max(dot(n,olho),0.),3.);
    cor = cor*l + uCorSol*br + uCorCeu*borda*.10*uLuz.g*so + cor*borda*l*.35; cor += uClarao;
    float f = 1.-exp(-pow(length(cameraPosition-vP)/uLongeNevoa,2.)); gl_FragColor = vec4(tom(mix(cor,uNevoa,f)),uAlfa); }`;
export async function baixaModelo(nome, v = '') {
  const r = await fetch(`modelos/${nome}.bin${v}`); if (!r.ok) throw new Error('modelo ' + nome); const b = await r.arrayBuffer(), t = new DataView(b).getUint32(0, true), cab = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, t))); let o = 4 + t; const n = cab.n, g = new THREE.BufferGeometry();
  const pos = new Int16Array(b, o, n * 4); o += n * 8; const nor = new Int8Array(b, o, n * 4); o += n * 4; const cor = new Uint8Array(b, o, n * 4); o += n * 4; const pes = new Uint8Array(b, o, n * 8); o += n * 8; const idx = n > 65535 ? new Uint32Array(b, o, cab.ni) : new Uint16Array(b, o, cab.ni);
  const P = new Float32Array(n * 3); for (let i = 0; i < n; i++) for (let e = 0; e < 3; e++) P[i * 3 + e] = pos[i * 4 + e] / 8000; g.setAttribute('position', new THREE.BufferAttribute(P, 3)); const nb = new THREE.InterleavedBuffer(nor, 4); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(nb, 3, 0, true)); g.setAttribute('tinta', new THREE.BufferAttribute(cor, 4, true));
  const pb = new THREE.InterleavedBuffer(pes, 8); g.setAttribute('pesoO', new THREE.InterleavedBufferAttribute(pb, 4, 0, false)); g.setAttribute('pesoP', new THREE.InterleavedBufferAttribute(pb, 4, 4, true)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1.2, 0), 2.6);
  return { g, faixas: cab.faixas, ossos: cab.ossos };
}
const M1 = new THREE.Matrix4(), M2 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V1 = new THREE.Vector3(), UM = new THREE.Vector3(1, 1, 1);
export class Boneco {
  constructor(modelo, cena, { transparente = false } = {}) {
    this.m = modelo; const cor = { value: new THREE.Vector3(1, 1, .3) }; this.luz = cor.value; this.clarao = new THREE.Color(0, 0, 0); this.mats = Array.from({ length: MAX }, () => new THREE.Matrix4());
    const mat = this.mat = new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: F, uniforms: { ...LUZ, uOssos: { value: this.mats }, uLuz: cor, uClarao: { value: this.clarao }, uAlfa: { value: 1 } }, transparent: transparente });
    this.g = new THREE.Group(); this.malhas = {}; for (const k in modelo.faixas) { const g = modelo.g.clone(); g.attributes = modelo.g.attributes; g.index = modelo.g.index; g.setDrawRange(...modelo.faixas[k]); const me = new THREE.Mesh(g, mat); this.malhas[k] = me; me.visible = k === 'base'; this.g.add(me); }
    this.pose = modelo.ossos.map(() => ({ x: 0, y: 0, z: 0, px: 0, py: 0, pz: 0, s: 1 })); this.i = Object.fromEntries(modelo.ossos.map((o, i) => [o.nome, i])); this.mundo = modelo.ossos.map(() => new THREE.Matrix4()); if (cena) cena.add(this.g); this.aplica();
  }
  cara(k) { for (const n in this.malhas) if (n !== 'base') this.malhas[n].visible = n === k; }
  zera() { for (const p of this.pose) { p.x = p.y = p.z = p.px = p.py = p.pz = 0; p.s = 1; } }
  o(n) { return this.pose[this.i[n]]; }
  aplica() { const O = this.m.ossos; for (let k = 0; k < O.length; k++) { const o = O[k], p = this.pose[k], pai = o.pai >= 0 && o.pai !== k ? O[o.pai] : null; Q.setFromEuler(E.set(p.x, p.y, p.z)); V1.set(o.p[0] - (pai ? pai.p[0] : 0) + p.px, o.p[1] - (pai ? pai.p[1] : 0) + p.py, o.p[2] - (pai ? pai.p[2] : 0) + p.pz); M1.compose(V1, Q, UM.setScalar(p.s)); if (pai) this.mundo[k].multiplyMatrices(this.mundo[o.pai], M1); else this.mundo[k].copy(M1); this.mats[k].multiplyMatrices(this.mundo[k], M2.makeTranslation(-o.p[0], -o.p[1], -o.p[2])); } }
}
