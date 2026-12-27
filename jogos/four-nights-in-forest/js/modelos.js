// FNIF · lê os bichos esculpidos (.bin) e cuida do esqueleto: juntas, alvo de mãos e pés.
import * as T from './lib/three.module.min.js';

const guardados = new Map();
export async function carregaModelo(nome, v = '') {
  if (guardados.has(nome)) return guardados.get(nome);
  const p = fetch(`modelos/${nome}.bin?v=${v}`).then(r => { if (!r.ok) throw new Error(nome); return r.arrayBuffer(); }).then(ab => {
    const n = new Uint32Array(ab, 0, 1)[0], cab = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, n)));
    let o = 4 + n; const pega = (C, q) => { const a = new C(ab.slice(o, o + q * C.BYTES_PER_ELEMENT)); o += q * C.BYTES_PER_ELEMENT; return a; };
    const q = pega(Uint16Array, cab.v * 4), nm = pega(Int8Array, cab.v * 4), cor = pega(Uint8Array, cab.v * 4), oi = pega(Uint8Array, cab.v * 4), op = pega(Uint8Array, cab.v * 4), f = pega(Uint16Array, cab.t * 3);
    const pos = new Float32Array(cab.v * 3); for (let i = 0; i < cab.v; i++) for (let k = 0; k < 3; k++) pos[i * 3 + k] = cab.lo[k] + q[i * 4 + k] / 65535 * (cab.hi[k] - cab.lo[k]);
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nm, 4, true)); g.setAttribute('color', new T.BufferAttribute(cor, 4, true));
    g.setAttribute('skinIndex', new T.BufferAttribute(oi, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(op, 4, true)); g.setIndex(new T.BufferAttribute(f, 1));
    return { g, cab };
  });
  guardados.set(nome, p); return p;
}

const _a = new T.Vector3(), _b = new T.Vector3(), _c = new T.Vector3(), _d = new T.Vector3(), _q = new T.Quaternion(), _q2 = new T.Quaternion(), _m = new T.Matrix4(), _m2 = new T.Matrix4();
// base ortonormal a partir de uma direção e um "para cá"
function base(dir, polo, sai) { _d.copy(polo).addScaledVector(dir, -polo.dot(dir)); if (_d.lengthSq() < 1e-6) _d.set(dir.y, -dir.x, .01).addScaledVector(dir, -(dir.y * dir.x - dir.x * dir.y + .01 * dir.z)); _d.normalize(); _c.crossVectors(dir, _d); return sai.makeBasis(dir, _d, _c); }

export class Corpo {
  // cada junta guarda uma rotação em espaço do modelo; em repouso é identidade
  constructor({ g, cab }, material) {
    this.cab = cab; this.j = {}; this.lista = [];
    for (const [nome, pai, p] of cab.juntas) {
      const o = new T.Bone(); o.name = nome; const v = new T.Vector3(...p), P = pai && this.j[pai];
      o.position.copy(v); if (P) { o.position.sub(P.rep); P.o.add(o); }
      const J = { nome, o, rep: v, pai: P || null, q: new T.Quaternion(), pos: v.clone(), qm: new T.Quaternion(), des: new T.Vector3(), base: o.position.clone() };
      this.j[nome] = J; this.lista.push(J);
    }
    this.malha = new T.SkinnedMesh(g, material); this.malha.frustumCulled = false; const raiz = this.lista[0].o; this.malha.add(raiz);
    raiz.updateWorldMatrix(true, true); this.malha.bind(new T.Skeleton(this.lista.map(J => J.o))); this.ik = [];
  }
  zera() { for (const J of this.lista) { J.q.identity(); J.des.set(0, 0, 0); J.fixo = false; } }
  gira(nome, x = 0, y = 0, z = 0) { const J = this.j[nome]; if (!J) return; _q.setFromEuler(_e.set(x, y, z, 'YXZ')); J.q.multiply(_q); }
  // resolve de pai para filho: rotação do modelo = rotação do pai × rotação local
  resolve() { for (const J of this.lista) { const P = J.pai; if (J.fixo) continue; if (P) { J.pos.copy(J.base).add(J.des).applyQuaternion(P.qm).add(P.pos); J.qm.copy(P.qm).multiply(J.q); } else { J.pos.copy(J.base).add(J.des); J.qm.copy(J.q); } } }
  // dois ossos: ombro → cotovelo → mão chega no alvo (espaço do modelo), dobrando para o polo
  alcanca(na, nb, nc, alvo, polo, estica = 1) {
    const A = this.j[na], B = this.j[nb], C = this.j[nc], l1 = B.rep.distanceTo(A.rep), l2 = C.rep.distanceTo(B.rep);
    const o = A.pos, dir = new T.Vector3().subVectors(alvo, o); let d = dir.length(); const max = (l1 + l2) * .999; d = Math.min(Math.max(d, Math.abs(l1 - l2) * 1.02 + .001), max); dir.normalize();
    const cosA = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), s = Math.sqrt(Math.max(0, 1 - cosA * cosA));
    const p = _a.copy(polo).addScaledVector(dir, -polo.dot(dir)); if (p.lengthSq() < 1e-6) p.set(.01, 0, 1); p.normalize();
    const joelho = new T.Vector3().copy(o).addScaledVector(dir, cosA * l1).addScaledVector(p, s * l1), fim = new T.Vector3().copy(o).addScaledVector(dir, d);
    const poloN = p.clone(), dir0 = new T.Vector3().subVectors(C.rep, A.rep).normalize(), polo0 = new T.Vector3().subVectors(B.rep, A.rep);
    const vira = (J, de, ate) => { const r = new T.Vector3().subVectors(de[1], de[0]).normalize(), t = new T.Vector3().subVectors(ate[1], ate[0]).normalize(); base(r, polo0, _m); base(t, poloN, _m2); _q.setFromRotationMatrix(_m); _q2.setFromRotationMatrix(_m2); J.qm.copy(_q2).multiply(_q.invert()); };
    vira(A, [A.rep, B.rep], [o, joelho]); vira(B, [B.rep, C.rep], [joelho, fim]);
    A.fixo = B.fixo = C.fixo = true; B.pos.copy(joelho); C.pos.copy(fim); C.qm.copy(B.qm).multiply(C.q);
  }
  // filhos de juntas fixadas por alcanca precisam ser refeitos
  refaz(nome) { let i = this.lista.indexOf(this.j[nome]) + 1; for (; i < this.lista.length; i++) { const J = this.lista[i], P = J.pai; if (J.fixo || !P) continue; J.pos.copy(J.base).add(J.des).applyQuaternion(P.qm).add(P.pos); J.qm.copy(P.qm).multiply(J.q); } }
  // passa para o three.js
  aplica() { for (const J of this.lista) { const P = J.pai; if (P) { _q.copy(P.qm).invert(); J.o.quaternion.copy(_q).multiply(J.qm); J.o.position.subVectors(J.pos, P.pos).applyQuaternion(_q); } else { J.o.quaternion.copy(J.qm); J.o.position.copy(J.pos); } } }
}
const _e = new T.Euler();
