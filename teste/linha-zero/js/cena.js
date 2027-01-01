// Construções na tela: perto com interior, longe só a casca. Portas, cercas, postes, objetos e placas ficam em coisas.js.
import { T } from './motor.js'; import { FURADO } from './destroi.js';
// camada da textura -> o que a bala encontra naquela pele da parede
const PELE = { 7: 'concreto', 8: 'tijolo', 10: 'reboco', 11: 'madeira', 12: 'telha', 13: 'chapa', 14: 'chapa', 15: 'concreto', 16: 'madeira', 17: 'concreto', 18: 'reboco', 19: 'reboco', 20: 'madeira', 21: 'pano', 22: 'reboco' };
export class Cena {
  constructor(mo, mapa, pk, cor, rel) {
    this.mo = mo; this.m = mapa; this.pk = pk; const TINTAS = [[.62, .72, .74], [.78, .7, .52], [.58, .68, .54], [.8, .78, .74], [.7, .56, .46], [.55, .6, .68]];
    const VS = `in vec3 position;in vec3 normal;in vec2 uv;in vec4 color;in vec4 iP;in vec4 iC;out vec3 vP,vN,vL;out vec2 vU;out vec3 vC;flat out vec4 vT;void main(){float c=cos(iP.w),s=sin(iP.w);mat3 R=mat3(c,0.,-s,0.,1.,0.,s,0.,c);vP=R*position+iP.xyz;vN=R*normal;vL=vec3(position.x,position.y,position.z);vU=uv;vC=color.rgb*255.;vT=iC;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`;
    const FSC = `in vec3 vP,vN,vL;in vec2 vU;in vec3 vC;flat in vec4 vT;out vec4 o;uniform sampler2DArray tC,tN;uniform sampler2D uRui;
#ifdef DANIF
`+ FURADO.cab +`
#endif
void main(){float l=floor(vC.g+.5),t=floor(vC.b+.5),ce=vC.r/255.;vec3 n=normalize(vN),a;float rug=.9,es=.04;
#ifdef DANIF
`+ FURADO.corta +`if(!gl_FrontFacing){/* a face de trás só aparece no corte: ali é o miolo da parede */if(l==12.||l==13.||l==14.)discard;l=uMi;t=0.;ce=.7;n=normalize(uCam-vP+vec3(0.,.4,0.)*distance(uCam,vP));}ce=max(ce,.75*exp(-max(bei,0.)*.55));
#endif
float L=distance(vP,uCam);if(l>23.5){a=l>24.5?vec3(.42,.41,.37):vec3(.018,.02,.022);es=l>24.5?.05:.5;rug=l>24.5?.8:.15;}else{a=texture(tC,vec3(vU,l)).rgb;if(l==10.||l==9.){float k=smoothstep(.44,.56,texture(uRui,vP.xz*.045+vP.y*.03).r);if(k>.01)a=mix(a,texture(tC,vec3(vU.x*.83+.37,vU.y*.83+.21,l)).rgb,k);}if(l==15.){a=mix(a,textureLod(tC,vec3(vU,l),7.).rgb,.35+.6*smoothstep(20.,80.,L));float g=dot(a,vec3(.3,.5,.2));a=mix(vec3(g),a,.3)*vec3(2.05,1.98,1.84);}else if(l==11.||l==20.){float g=dot(a,vec3(.3,.5,.2));a=mix(vec3(g)*vec3(1.06,1.,.92),a,.5)*2.2;}else if(l==9.){float g=dot(a,vec3(.3,.5,.2));a=mix(vec3(g),a,.45)*vec3(1.25,1.2,1.12);}if(L<60.){vec3 m=texture(tN,vec3(vU,l)).xyz;rug=m.z;vec2 g=m.xy*2.-1.;vec3 q=normalize(cross(abs(vN.y)>.7?vec3(0.,0.,1.):vec3(0.,1.,0.),vN));n=normalize(vN+q*g.x*.8+cross(vN,q)*g.y*.8);}}
if(t==1.)a*=vT.rgb*1.35;if(t==2.)a*=vec3(.8,.78,.7);if(t==3.)a*=vec3(.5,.55,.45);if(t==4.)a*=vec3(.7,.64,.59);if(t==5.)a=mix(a,vec3(.36,.27,.12),.6);if(t==6.)a*=.75;if(t==7.){/* prateleira de aço pintado: clara, com a tinta gasta */float g=dot(a,vec3(.3,.5,.2));a=mix(vec3(.40,.41,.40),vec3(.24,.17,.12),smoothstep(.60,.74,texture(uRui,vP.xz*.9+vP.y*1.3).r))*(.55+g*1.3);}float su=texture(uRui,vP.xz*.07+vP.y*.11).r;a*=.72+.5*su;
// reboco que caiu: o tijolo aparece por baixo, em lugar diferente em cada parede
if((l==9.||l==10.)&&abs(vN.y)<.4&&ce>.16&&L<160.){vec2 q=abs(vN.x)>abs(vN.z)?vP.zy:vP.xy;q.x+=vT.r*37.;
#define DANO(p) (texture(uRui,(p)*vec2(.052,.061)).r*.5+texture(uRui,(p)*vec2(.19,.23)+.3).g*.34+texture(uRui,(p)*.83).r*.2)
float lim=.655-.13*(1.-smoothstep(.1,1.3,vL.y))-.05*vT.g,d=DANO(q)-lim+(dot(a,vec3(.33))-.24)*.05,cai=smoothstep(.0,.005,d),bei=smoothstep(-.011,-.007,d+(texture(uRui,q*1.7).r-.5)*.034)*(1.-cai);if(cai+bei>0.){vec3 ti=texture(tC,vec3(q*.42,8.)).rgb*vec3(.72,.66,.62);float so2=1.;
#ifndef LEVE
if(L<30.){vec3 m=texture(tN,vec3(q*.42,8.)).xyz;vec3 k=normalize(cross(vec3(0.,1.,0.),vN));n=normalize(mix(n,normalize(vN+k*(m.x*2.-1.)*.8+vec3(0.,1.,0.)*(m.y*2.-1.)*.8),cai));float d2=DANO(q+vec2(.02,.035))-lim;so2=mix(.45,1.,smoothstep(-.004,.014,d2));}
#endif
vec3 ar=vec3(.3,.275,.235)*(.7+.6*texture(uRui,q*2.7).g);a=mix(a,mix(ti,ar,.35*smoothstep(.05,.0,d))*so2,cai);a=mix(a,ar*.82,bei*.8);}}
float fo=smoothstep(.12,.4,ce)*step(abs(vN.y),.5);if(fo>0.){vec2 q=abs(vN.x)>abs(vN.z)?vP.zy:vP.xy;float es=texture(uRui,vec2(q.x*.33,q.y*.018)).g*.6+texture(uRui,vec2(q.x*1.1,q.y*.05+.3)).r*.4;a*=1.-fo*.42*smoothstep(.45,.75,es);float pe=1.-smoothstep(.0,1.1,vL.y+(su-.5)*.8);a=mix(a,vec3(.13,.115,.08),fo*pe*.55);
if(l==15.){vec2 m=vec2(abs(fract(q.x/3.2)-.5)*3.2,abs(fract(vL.y/2.9)-.5)*2.9);float j=min(1.6-m.x,1.45-m.y);a*=1.-.5*fo*(1.-smoothstep(.02,.055,j))*(1.-smoothstep(60.,140.,L));a*=.9+.2*texture(uRui,floor(vec2(q.x/3.2,vL.y/2.9))*.137+.05).r;}}float so=mix(sombra(vP+vN*(l>24.5?.07:0.),vN),smoothstep(.45,.8,ce),smoothstep(30.,50.,L));
// molhado: escurece, brilha, água correndo na parede e empoçada no que é deitado e aberto
float mo=uMolha*smoothstep(.3,.75,ce);if(mo>.01){float co=0.;if(vN.y<.5&&uChuva>.02&&L<45.){vec2 q=abs(vN.x)>abs(vN.z)?vP.zy:vP.xy;co=smoothstep(.52,.74,texture(uRui,vec2(q.x*1.9,q.y*.07+uTempo*.33)).g*.6+texture(uRui,vec2(q.x*4.7,q.y*.11+uTempo*.47)).r*.4)*uChuva*fo;}a*=1.-mo*(.3+.16*co);rug*=1.-mo*(.42+.3*co);es+=mo*(.13+.22*co);if(vN.y>.8){float po=smoothstep(.42,.6,su)*mo;rug=mix(rug,.08,po);es=mix(es,.55,po);n=normalize(mix(n,vN,po));a*=1.-.35*po;}}

#ifdef DANIF
a=mix(a,a*vec3(.34,.32,.30),exp(-max(bei,0.)*4.)*.7);
#endif
vec3 c=ilumina(a,n,vP,ce,rug,es,0.,so);o=vec4(nevoa(c,vP),1.);}`; this.U = { tC: { value: cor }, tN: { value: rel }, uRui: mo.U.uRui }; this.mt = mo.mat(VS, FSC, this.U); this.VS = VS; this.FSC = FSC; this.dn = [];
    this.ms = mo.mat(VS, `in vec3 vP;out vec4 o;void main(){o=vec4(0.);}`, {}, { side: T.DoubleSide }); this.g = {}; for (const b of mapa.predios) { const c = TINTAS[Math.floor(b.cor * 5.99)]; b.tin = c; if (!this.g[b.t]) { const n = mapa.predios.filter(q => q.t == b.t).length, L = { iP: 4, iC: 4 }, f = k => mo.inst(mo.geo(pk.malhas[b.t + '_' + k]), L, n); const p = this.g[b.t] = { a: f(0), b: f(1), r: Math.hypot(b.w, b.p) / 2 }; mo.malha(p.a, this.mt, mo.mundo, 50); mo.malha(p.b, this.mt, mo.mundo, 300); mo.malha(p.a, this.ms, mo.somb); } }
  }
  quadro(cam) { const D = 75 * this.mo.Q.casa, F = this.mo.fr, s = this._s ||= new T.Sphere(); for (const g of Object.values(this.g)) g.a.instanceCount = g.b.instanceCount = 0; { const v = this._vz ||= { x: 1e9, z: 0, n: 0, L: [] }; if (!(Math.hypot(v.x - cam.x, v.z - cam.z) <= 15) || v.vis != this.mo.Q.vis || v.n != this.m.predios.length) { v.x = cam.x; v.z = cam.z; v.vis = this.mo.Q.vis; v.n = this.m.predios.length; v.L = this.m.predios.filter(b => Math.hypot(b.x - cam.x, b.z - cam.z) - this.g[b.t].r < v.vis + 16); } } for (const b of this.dn) b.dn.a.visible = b.dn.b.visible = b.dn.s.visible = false; for (const b of this._vz.L) { const g = this.g[b.t], d = Math.hypot(b.x - cam.x, b.z - cam.z) - g.r; s.center.set(b.x, b.y + 6, b.z); s.radius = g.r + 12; if (d > this.mo.Q.vis || (d > 45 && !F.intersectsSphere(s))) continue; if (b.dn) { (d < D ? b.dn.a : b.dn.b).visible = true; b.dn.s.visible = d < D; continue; } const q = d < D ? g.a : g.b, i = q.instanceCount++; q.lotes.iP.array.set([b.x, b.y, b.z, b.yaw], i * 4); q.lotes.iC.array.set([...b.tin, 0], i * 4); } for (const g of Object.values(this.g)) for (const q of [g.a, g.b]) if (q.instanceCount) q.lotes.iP.needsUpdate = q.lotes.iC.needsUpdate = true; }
  // casa que levou dano: desenho próprio, com os buracos e o que caiu
  danos(q) { const mo = this.mo, U = () => ({ uFu: { value: q?.u.fu || Array.from({ length: 12 }, () => new T.Vector4()) }, uCai: { value: q?.u.cai || new T.Vector4() }, uSec: { value: q?.u.sec || new T.Vector4() }, uMi: { value: 8 } }); if (!this.mD) { this.mD = mo.mat(this.VS, this.FSC, { ...this.U, ...U() }, { side: T.DoubleSide, def: { DANIF: 1 } }); this.mE = mo.mat(this.VS, `in vec3 vL;out vec4 o;uniform sampler2D uRui;` + FURADO.cab + `void main(){` + FURADO.corta + `o=vec4(0.);}`, { uRui: mo.U.uRui, ...U() }, { side: T.DoubleSide, sluz: 1 }); } }
  danada(b) {
    const mo = this.mo, G = this.g[b.t], q = b.q; this.danos(q);
    const f = (g, m, c, o) => { const i = mo.inst(g, { iP: 4, iC: 4 }, 1); i.lotes.iP.array.set([b.x, b.y, b.z, b.yaw]); i.lotes.iC.array.set([...b.tin, 0]); i.instanceCount = 1; const h = mo.malha(i, m, c, o); h.onBeforeRender = () => { const u = m.uniforms; u.uFu.value = q.u.fu; u.uCai.value = q.u.cai; u.uSec.value = q.u.sec; if (u.uMi) u.uMi.value = q.mi; m.uniformsNeedUpdate = true; }; h.visible = false; return h; }; q.mi = { predio: 22, escola: 8, galpao: 8, posto: 15, celeiro: 20, banheiro: 20, torre: 14, silo: 14, ponto: 15 }[b.t] ?? 8; b.dn = { a: f(G.a, this.mD, mo.mundo, 50), b: f(G.b, this.mD, mo.mundo, 300), s: f(G.a, this.mE, mo.somb, 0) }; this.dn.push(b);
  }
  sarada(b) { const mo = this.mo; if (!b.dn) return; mo.mundo.remove(b.dn.a, b.dn.b); mo.somb.remove(b.dn.s); for (const k of 'abs') b.dn[k].geometry.dispose(); b.dn = null; this.dn.splice(this.dn.indexOf(b), 1); }
  // que material aparece naquele ponto da construção: procura o triângulo desenhado bem ali
  casca(b, p, n) { this.achou = null;
    if (!b?.t || b.c === undefined) return null; const M = this.pk.malhas[b.t + '_0'], F = M.F ||= (() => { const P = new Float32Array(M.n * 3); for (let i = 0; i < M.n; i++) for (let k = 0; k < 3; k++) P[i * 3 + k] = M.lo[k] + M.e[k] * M.P[i * 4 + k] / 65535; return P; })(), X = p[0] + n[0] * .06 - b.x, Z = p[2] + n[2] * .06 - b.z, o = [X * b.c - Z * b.s, p[1] + n[1] * .06 - b.y, X * b.s + Z * b.c], d = [-(n[0] * b.c - n[2] * b.s), -n[1], -(n[0] * b.s + n[2] * b.c)], I = M.I; let m = .22, r = -1;
    for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, e = I[i + 1] * 3, f = I[i + 2] * 3, x0 = F[a] - o[0], y0 = F[a + 1] - o[1], z0 = F[a + 2] - o[2]; const ax = F[e] - F[a], ay = F[e + 1] - F[a + 1], az = F[e + 2] - F[a + 2], bx = F[f] - F[a], by = F[f + 1] - F[a + 1], bz = F[f + 2] - F[a + 2], px = d[1] * bz - d[2] * by, py = d[2] * bx - d[0] * bz, pz = d[0] * by - d[1] * bx, D = ax * px + ay * py + az * pz; if (Math.abs(D) < 1e-9) continue; const u = -(x0 * px + y0 * py + z0 * pz) / D; if (u < -.001 || u > 1.001) continue; const qx = -(y0 * az - z0 * ay), qy = -(z0 * ax - x0 * az), qz = -(x0 * ay - y0 * ax), v = (d[0] * qx + d[1] * qy + d[2] * qz) / D; if (v < -.001 || u + v > 1.001) continue; const t = (bx * qx + by * qy + bz * qz) / D; if (t > -.02 && t < m) { m = t; r = I[i]; } }
    if (r < 0) return null; const l = M.C[r * 4 + 1]; this.achou = { deita: l == 11 || l == 20, ceu: M.C[r * 4] / 255 }; return PELE[l] || null;
  }
}
