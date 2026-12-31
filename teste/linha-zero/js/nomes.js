// Nome de quem joga junto, em cima da cabeça. O do amigo aparece sempre, até atrás de parede; o do inimigo só enquanto dá para vê-lo, para não entregar quem se escondeu.
export class Nomes {
  constructor(j) { this.j = j; this.el = null; this.M = new Map(); this.n = 0; }
  // quem é gente de verdade nesta sala, fora eu
  gente() { const R = this.j.rede; if (!R?.on) return []; return R.host ? [...R.L.values()].map(c => c.s).filter(Boolean) : [...R.S.values()].filter(s => s.nome); }
  // [{ s, x, y (de 0 a 1 na tela), d, ini }] do que deve aparecer agora
  lista() {
    const j = this.j, cam = j.mo.cam, c = cam.position, v = this.v ||= c.clone(), L = []; if (j.voa && !j.piloto?.no || !j.guerra || !j.maos?.s) return L; this.n++; const ct = j.contorno; if (ct) ct.f = cam.getWorldDirection(ct._f ||= c.clone());
    for (const s of this.gente()) { if (s.fora || s.some_ || s.sd?.morto) { s.nv = 0; continue; } const d = Math.hypot(s.x - c.x, s.yv + 1 - c.y, s.z - c.z), ini = j.guerra.hostil(s, j.maos.s) ? 1 : 0, car = s.noCarro; if (d < .7 || d > (ini ? 210 * Math.max(1, j.zoom || 1) : 1500)) continue;
      if (ini) { if (car && !s.sent?.B?.ext) { s.nv = 0; continue; } if (s.nv === undefined || (this.n + s.linha) % 5 == 0) s.nv = ct?.nota(s, c, d) > 0 ? 1 : 0; if (!s.nv) continue; }
      const alto = s.queda ? .95 : s.dt_ > .5 ? 1 : car ? 1.95 : s.agacha ? 1.85 : 2.28; v.set(s.x, s.yv + alto, s.z).project(cam); if (v.z > 1 || v.z < -1 || Math.abs(v.x) > 1.02 || Math.abs(v.y) > 1.02) continue; const [px, py] = j.mo.lente ? j.mo.lente(v.x * .5 + .5, .5 - v.y * .5) : [v.x * .5 + .5, .5 - v.y * .5]; L.push({ s, x: px, y: py, d, ini }); }
    return L;
  }
  quadro() {
    const D = globalThis.document; if (!D?.body?.append) return; const on = this.j.rede?.on && this.j.partida?.on; if (!on && !this.M.size) return; if (!this.el) { this.el = D.createElement('div'); this.el.id = 'nomes'; this.el.setAttribute('aria-hidden', 'true'); D.body.append(this.el); }
    const vi = new Set(); if (on) for (const q of this.lista()) { vi.add(q.s); let m = this.M.get(q.s); if (!m) { const e = D.createElement('div'); m = { e, tx: '', c: '', t: '' }; this.el.append(e); this.M.set(q.s, m); } /* o nome veio de outra pessoa: entra só como texto */ const t = !q.ini && q.d > 25 ? `${q.s.nome} · ${Math.round(q.d / 5) * 5} m` : q.s.nome; if (t !== m.tx) m.e.textContent = m.tx = t; const cl = (q.ini ? 'ini' : 'ami') + (this.j.contorno?.modo == 2 ? ' dal' : '') + (q.d > 90 ? ' longe' : ''); if (cl !== m.c) m.e.className = m.c = cl; const tr = `translate(${(q.x * innerWidth).toFixed(1)}px,${(q.y * innerHeight).toFixed(1)}px) translate(-50%,-100%)`; if (tr !== m.t) m.e.style.transform = m.t = tr; }
    for (const [s, m] of this.M) if (!vi.has(s)) { m.e.remove(); this.M.delete(s); }
  }
}
