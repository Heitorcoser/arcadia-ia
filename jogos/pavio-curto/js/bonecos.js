/* Os bichos da mesa: juntam as peças esculpidas, olham, piscam, falam e reagem. */
import { T, mat, contorno, daForma } from './gravura.js';
let MAT, LIS, TR; const mats = () => { MAT ||= mat(); LIS ||= mat({ liso: 1, aro: 0 }); TR ||= contorno(); };
const peca = (g, m = MAT, tr = true) => { const o = new T.Mesh(g, m); if (tr) { const b = new T.Mesh(g, TR); b.renderOrder = -1; o.add(b); } return o; };
const esf = (r, c, a0 = 0, a1 = Math.PI, seg = 16) => daForma(new T.SphereGeometry(r, seg, 12, 0, Math.PI * 2, a0, a1), c, (x, y) => y * 70);
const amola = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const NOMES = {};
export class Boneco {
  constructor(id, G, info) {
    mats(); this.id = id; this.info = info; const g = this.g = new T.Group(); g.name = id; this.corpo = peca(G[id + '.corpo']); g.add(this.corpo); this.pe = new T.Group(); this.pe.position.set(0, info.pesc, .02); g.add(this.pe); this.cab = new T.Group(); this.cab.scale.setScalar(1.3); this.pe.add(this.cab); this.cab.add(peca(G[id + '.cab'])); this.man = new T.Group(); this.man.position.fromArray(info.mand); this.man.add(peca(G[id + '.man'])); this.cab.add(this.man);
    this.bracos = [1, -1].map(s => { const b = new T.Group(); b.position.set(.235 * s, .075, .03); const m = peca(G[id + '.braco']); b.scale.x = s; b.add(m); b.userData.s = s; g.add(b); return b; }); this.bracos.forEach(b => b.traverse(o => { if (o.isMesh) { o.material = o.material === MAT ? mats2() : TR2(); } }));
    this.olhos = [1, -1].map(s => { const e = new T.Group(), o = { ...info.olhos, r: info.olhos.r * 1.22 }; e.position.set(o.p[0] * s, o.p[1], o.p[2]); e.rotation.y = s * .16; e.add(peca(esf(o.r, o.cor), LIS)); const pu = new T.Group(); e.add(pu); const q = o.r;
      if (o.pupila === 'brilho') { const h = new T.Mesh(esf(q * .3, 1), LIS); h.position.set(-q * .32, q * .36, q * .86); pu.add(h); const h2 = new T.Mesh(esf(q * .13, 1), LIS); h2.position.set(q * .34, -q * .2, q * .93); pu.add(h2); }
      else { const d = new T.Mesh(esf(1, 0), LIS); const [a, b] = { bola: [.52, .52], barra: [.62, .24], fenda: [.2, .7] }[o.pupila]; d.scale.set(q * a, q * b, q * .3); d.position.z = q * .82; pu.add(d); if (o.pupila === 'bola') { const h = new T.Mesh(esf(q * .15, 1), LIS); h.position.set(-q * .16, q * .2, q * 1.07); pu.add(h); } }
      const lid = new T.Group(), L = peca(esf(q * 1.16, o.palp, 0, Math.PI / 2), MAT); L.rotation.x = 0; lid.add(L); const lb = new T.Mesh(esf(q * 1.13, o.palp, Math.PI / 2, Math.PI / 2), MAT); const baixo = new T.Group(); baixo.add(lb); e.add(lid, baixo); this.cab.add(e); return { e, pu, lid, baixo }; });
    this.t = Math.random() * 20; this.pisca = 1 + Math.random() * 3; this.humor = 'calmo'; this.alvo = new T.Vector3(0, .1, 0); this.fala = 0; this.y = 0; this.p = 0; this.boca = 0; this.fe = 0; this.susto = 0; this.dorme = false; this.apagado = false; this.gesto = null; this.incl = 0; this.pulo = 0; this.v = new T.Vector3();
  }
  olha(v) { this.alvo.copy(v); }
  faz(n, d = 1) { this.gesto = { n, t: 0, d }; }
  passa(dt) {
    this.t += dt; const t = this.t, h = this.humor, dorme = this.dorme, D = this.v.copy(this.alvo); this.g.updateMatrixWorld(); this.g.worldToLocal(D); D.sub(this.pe.position); const yaw = Math.atan2(D.x, D.z), pit = Math.atan2(-(D.y - .17), Math.hypot(D.x, D.z)); this.susto = Math.max(0, this.susto - dt * 1.1); this.fala = Math.max(0, this.fala - dt);
    const lim = (x, a) => Math.max(-a, Math.min(a, x)); this.y = amola(this.y, dorme ? .12 : lim(yaw * .72, .8), 5, dt); this.p = amola(this.p, dorme ? .52 + Math.sin(t * 1.3) * .05 : lim(pit * .62, .4) + (h === 'mau' ? .1 : 0) - this.susto * .3, 6, dt);
    let gb = [0, 0], gi = 0, gy = 0; const G = this.gesto; if (G) { G.t += dt; const u = G.t / G.d; if (u >= 1) this.gesto = null; else { const s = Math.sin(Math.PI * u); if (G.n === 'bate') { gb = [Math.abs(Math.sin(u * Math.PI * 3)) * .5, 0]; } if (G.n === 'usa') { gb = [s * .8, 0]; gi = s * .08; } if (G.n === 'puxa') { gb = [0, u < .5 ? s * .9 : s * .5]; gi = -s * .1; } if (G.n === 'ri') { gy = Math.sin(t * 24) * .012 * s; gi = -s * .12; } if (G.n === 'nega') this.y += Math.sin(u * Math.PI * 5) * .12; if (G.n === 'festa') { gb = [s * 1.5, s * 1.5]; gy = Math.abs(Math.sin(u * Math.PI * 4)) * .05; } } }
    /* anda em passos, como bicho de recorte: 12 poses por segundo */
    const p = Math.floor(t * 12) / 12, resp = Math.sin(p * (dorme ? 1.3 : 2.1)) * .008; this.incl = amola(this.incl, (h === 'mau' ? .1 : h === 'medo' ? -.12 : 0) + gi - this.susto * .16, 7, dt);
    this.pe.rotation.set(this.p + Math.sin(p * 1.1) * .012, this.y, dorme ? .3 : Math.sin(p * .8) * .03 + (h === 'duvida' ? .16 : 0)); this.g.rotation.x = this.incl; this.corpo.scale.y = 1 + resp; this.corpo.position.y = resp + gy; this.pe.position.y = this.info.pesc + resp * 1.6 + gy; this.bracos.forEach((b, i) => { b.rotation.x = -gb[i] - this.susto * .25; b.position.y = .075 + resp; });
    const abre = dorme ? .12 + Math.max(0, resp) * 14 : this.susto > .15 ? .55 * this.susto : this.fala > 0 ? Math.max(0, Math.sin(p * 31) * .5 + Math.sin(p * 17) * .35) * .55 : G?.n === 'ri' ? .4 + Math.sin(t * 22) * .15 : 0; this.boca = amola(this.boca, abre, 22, dt); this.man.rotation.x = this.boca;
    this.pisca -= dt; if (this.pisca < -.13) this.pisca = 1.4 + Math.random() * 4; const base = dorme || this.apagado ? 1 : this.pisca < 0 ? 1 : this.susto > .1 ? .05 : h === 'mau' ? .62 : G?.n === 'ri' ? .85 : 1 - this.info.olhos.tp; this.fe = amola(this.fe, base, 26, dt);
    this.olhos.forEach((o, i) => { const s = i ? -1 : 1; o.lid.rotation.x = -.95 + this.fe * 1.25; o.lid.rotation.z = (h === 'mau' ? -.28 : h === 'medo' ? .3 : 0) * s; o.baixo.rotation.x = .75 - this.fe * .75; o.pu.rotation.set(lim(pit - this.p, .35), lim(yaw - this.y, .5) - s * .1, 0); const k = this.susto > .1 ? .72 : 1; o.pu.scale.set(k, k, 1); o.pu.visible = this.fe < .93; });
  }
}
let M2, C2; const mats2 = () => M2 ||= mat({ lados: true }), TR2 = () => C2 ||= Object.assign(contorno(), { side: T.DoubleSide, visible: false });
