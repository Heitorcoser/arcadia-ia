// O chão: pedaços que ficam mais finos perto e mais grossos longe, sem salto.
import { T } from './motor.js';
import { MEIO, LADO, ND, NC } from './mapa.js';
const V = 33;
export class Terreno {
  constructor(motor, mapa, cor, rel) {
    this.mo = motor; this.m = mapa; this.pool = new Map(); this.fila = []; this.livres = []; this.vis = [];
    const tx = (d, n, f, i, l = T.LinearFilter) => { const t = new T.DataTexture(d, n, n, f); if (i) t.internalFormat = i; t.magFilter = l; t.minFilter = l; t.needsUpdate = true; return t; }; const u8 = T.RGBAFormat; this.tD = tx(mapa.D, ND, T.RGFormat, 'RG8'); this.tG = tx(mapa.G, NC, u8); const FP = new Uint8Array(NC * NC * 4); for (let i = 0; i < NC * NC; i++) { FP[i * 4] = mapa.F[i]; FP[i * 4 + 1] = mapa.Pn[i]; FP[i * 4 + 2] = mapa.Cv[i]; } mapa.perto_casa(FP); this.tF = tx(FP, NC, u8);
    this.U = { tC: { value: cor }, tN: { value: rel }, tD: { value: this.tD }, tG: { value: this.tG }, tF: { value: this.tF }, uRui: motor.U.uRui };
    this.mt = motor.mat(`in vec2 position;in vec4 aH;in vec4 aN;uniform vec4 uP;uniform vec2 uMo;out vec3 vP;out vec3 vN;out float vC,vT;void main(){vT=aH.w;vec2 q=uP.xy+position*uP.z;vec3 p=vec3(q.x,aH.x,q.y);float d=distance(p,uCam);float m=clamp((d-uMo.x)/(uMo.y-uMo.x),0.,1.);p.y=mix(aH.x,aH.y,m)-aH.z;vP=p;vN=aN.xyz;vC=aN.w;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, `
in vec3 vP;in vec3 vN;in float vC,vT;out vec4 o;uniform sampler2DArray tC,tN;uniform sampler2D tD,tG,tF,uRui;
const float ES[8]=float[8](.417,.385,.33,.34,.4,.3,.27,.55);
const vec3 TI[8]=vec3[8](vec3(1.),vec3(1.),vec3(.66,.62,.56),vec3(.8,.72,.62),vec3(.44,.45,.47),vec3(.55,.72,1.25),vec3(.82,.83,.85),vec3(.36,.42,.52));
// parede de trincheira e barranco: olha de lado, misturando as duas frentes, para a terra não esticar
vec3 dX,dY;vec4 tg(sampler2DArray t,vec2 w,vec2 a,vec2 b,float e,vec2 d,float l){return textureGrad(t,vec3(w*e+d,l),a*e,b*e);}
vec3 pega(sampler2DArray t,vec2 w,vec2 a,vec2 b,float e,float l,float ing,vec2 q){vec3 c=tg(t,w,a,b,e,vec2(0.),l).rgb;if(ing>0.)c=mix(c,tg(t,vP.zy,dX.zy,dY.zy,e,vec2(0.),l).rgb*q.x+tg(t,vP.xy,dX.xy,dY.xy,e,vec2(0.),l).rgb*q.y,ing);return c;}
vec4 ru2(vec2 w,float e,float d){return textureGrad(uRui,w*e+d,dX.xz*e,dY.xz*e);}
void main(){vec3 n=normalize(vN);float L=distance(vP,uCam);dX=dFdx(vP);dY=dFdy(vP);vec2 w=vP.xz,wa_=dX.xz,wb_=dY.xz;vec2 U=(w+${MEIO}.)/${LADO}.;vec4 G=texture(tG,U),F=texture(tF,U);vec4 D=vec4(texture(tD,U).rg*16.,F.b,0.);float cs=F.a;vec4 r=texture(uRui,w*.013),r2=texture(uRui,w*.0021+.37),r3=texture(uRui,w*.11);
float ru=r.r*.6+r3.g*.4;float d=D.r+(r3.r-.5)*.7,da=D.g+(r3.r-.5)*.5;float P[8];for(int i=0;i<8;i++)P[i]=0.;
float ur=G.a,mt=smoothstep(.4,.62,r2.g*.5+r.b*.5);P[1]=.62+G.g*.3-cs*.35;P[0]=F.r*2.1*(.7+r.g*.6)+(1.-F.r)*(G.g*.1+ur*.12)*mt;P[3]=F.r*1.5*r.b+(.4-G.g*.15)*smoothstep(.45,.7,r.g);P[5]=G.r*1.5*smoothstep(.18,.5,G.r+r.r*.3-.15);P[2]=G.b*1.8*smoothstep(.35,.6,ru)+D.b*1.15+cs*.75*smoothstep(.5,.3,ru);P[7]=(ur*.35+cs*.95)*smoothstep(.44,.66,r.r*.5+r3.g*.5)+ur*.8*smoothstep(1.9,.2,abs(da-4.5))*(.5+r3.r);P[4]=(1.-smoothstep(2.1,3.1,d))*2.4+D.b*.9*r3.b+(1.-n.y)*2.6+ur*.75*smoothstep(.52,.7,r2.r*.55+r.r*.45)+cs*.5*r.g;P[6]=(1.-smoothstep(3.5,4.2,da))*3.4+ur*cs*1.7*smoothstep(.48,.56,r2.b*.6+r.g*.4);
float cen=smoothstep(.5,.2,D.r)*step(.45,r.g)*step(D.r,1.);P[1]+=cen*2.2;float tri=1.-smoothstep(.12,.34,abs(D.r-.86+(r.b-.5)*.25));P[2]+=tri*(1.6+uMolha*1.6);float bur=smoothstep(.71,.76,r.r*.5+r3.g*.5+r2.g*.1);P[6]-=bur*3.;P[4]+=bur*2.*(1.-smoothstep(3.,4.,da));P[1]+=smoothstep(.6,.72,r3.r*.6+r.b*.4)*smoothstep(2.6,3.9,da)*(1.-smoothstep(3.9,4.4,da))*3.;
// terra revirada: buraco cavado ou aberto por explosão
if(vT>.02)P[4]+=6.*smoothstep(.3,.62,vT+(r.b-.5)*.4+(ru2(w,.42,0.).g-.5)*.8+(ru2(w,1.9,.3).r-.5)*.6);
int a=0,b=1;float wa=-1.,wb=-1.,wc=-1.;for(int i=0;i<8;i++){float v=P[i];if(v>wa){wc=wb;wb=wa;b=a;wa=v;a=i;}else if(v>wb){wc=wb;wb=v;b=i;}else if(v>wc)wc=v;}wb=max(wb-max(wc,0.),0.);wa=max(wa-max(wc,0.),1e-4);
float ing=smoothstep(.86,.62,n.y);vec2 qi=abs(n.xz);qi*=qi;qi/=qi.x+qi.y+1e-4;float ea=ES[a],eb=ES[b],fa=float(a),fb=float(b);float k=wb/(wa+wb);vec3 ca=pega(tC,w,wa_,wb_,ea,fa,ing,qi),cb=ca;if(k>.05&&ing<1.)cb=tg(tC,w,wa_,wb_,eb,vec2(.31),fb).rgb;float la=dot(ca,vec3(.4)),lb=dot(cb,vec3(.4));float f=clamp((k-.5)*2.6+.5+(lb-la)*1.7,0.,1.);if(k<.06)f=0.;f*=1.-ing;ca*=TI[a];cb*=TI[b];
#ifndef LEVE
if(L<340.){vec3 c2=tg(tC,w.yx,wa_.yx,wb_.yx,ea*.27,vec2(.071,-.043),fa).rgb*TI[a];ca=mix(ca,c2,(1.-ing)*max(smoothstep(.35,.65,r.b)*.5,smoothstep(20.,90.,L)*.65));}
#endif
vec3 c=mix(ca,cb,f);float rug=.95,cav=1.;if(L<90.){
#ifdef LEVE
vec3 t=pega(tN,w,wa_,wb_,ea,fa,ing,qi);
#else
vec3 t=pega(tN,w,wa_,wb_,ea,fa,ing,qi);if(f>.03)t=mix(t,tg(tN,w,wa_,wb_,eb,vec2(.31),fb).xyz,f);
#endif
rug=t.z;vec2 g=(t.xy*2.-1.)*(1.-smoothstep(45.,90.,L))*1.35;g.y=-g.y;cav=1.-clamp(dot(g,g)*.5,0.,.35);n=normalize(n+vec3(g.x,0.,g.y)*(1.-ing*.4));}
c*=cav;float sec=r2.r;c*=mix(vec3(.74,.79,.68),vec3(1.2,1.1,.9),sec)*(.76+.5*r.r);float gr=dot(c,vec3(.35,.5,.15));c=mix(vec3(gr),c,.84);c=mix(c,c*vec3(1.2,1.1,.78),(1.-F.r)*G.g*.55*smoothstep(.3,.7,r2.g));
// mato baixo pintado no chão: dá corpo ao capim e segura a cor onde o capim já não aparece
float vd=(a==1?1.-f:b==1?f:0.)+(a==0?1.-f:b==0?f:0.);if(vd>.02){vec4 r4=texture(uRui,w*.0063+.11);float gf=.5;if(L<130.)gf=mix(ru2(w,1.3,0.).r*.55+ru2(w,.47,0.).g*.45,.5,smoothstep(30.,130.,L));c=mix(c,mix(vec3(.082,.083,.04),vec3(.205,.168,.09),clamp(smoothstep(.32,.7,r2.r*.35+r4.g*.4+r.r*.25)*.8+(gf-.5)*.9,0.,1.))*(.35+1.25*gf),vd*(.1+.3*smoothstep(25.,110.,L))*(1.-F.r));}
if(G.r>.2){float k=smoothstep(.2,.5,G.r)*(a==5?1.-f:b==5?f:0.);float ph=dot(w,vec2(.978,.208))*6.2831/.92+r.r*1.4;float fd=1.-smoothstep(40.,130.,L);float si=sin(ph);c*=1.+si*.24*k*fd;n=normalize(n+vec3(.978,0.,.208)*cos(ph)*-.4*k*fd);}
if(F.r>.3){float k=smoothstep(.3,.7,F.r);float m=smoothstep(.42,.66,ru2(w,.31,0.).g*.55+r3.b*.5);c=mix(c,vec3(.17,.092,.04)*(.55+ru2(w,1.7,0.).r),k*m*.2);}
// asfalto: remendo, mancha de óleo e beira quebrada
if(a==6){float rm=smoothstep(.56,.6,ru2(w,.045,.6).b);c*=mix(1.,.72,rm*(1.-f));c*=1.-.35*smoothstep(.6,.8,r3.b)*(1.-f);c=mix(c,c*vec3(1.12,1.02,.86),smoothstep(.45,.7,r.r)*.6);}
float moi=clamp(uMolha*(.7+.6*r.b)+tri*.35+G.b*.3,0.,1.);float baixo=float(a==2||a==4||a==5||a==6||b==2);float poca=smoothstep(.62,.74,ru+tri*.3+uMolha*.2-.1+float(a==6)*.13)*uMolha*max(baixo,tri)*step(.96,vN.y);c*=1.-moi*.4;rug=mix(rug,.35,moi*.7);
vec2 an=vec2(0.);
#ifdef LEVE
const float LA=16.;const int LN=1;
#else
const float LA=30.;const int LN=2;
#endif
if(poca>.02&&uChuva>.02&&L<LA){for(int i=0;i<LN;i++){float e=i==0?2.6:4.1;vec2 c=w*e+float(i)*3.7,q=floor(c);for(int k=0;k<2;k++){vec2 h=fract(sin(vec2(dot(q+float(k)*7.3,vec2(12.99,78.23)),dot(q+float(k)*3.1,vec2(39.35,11.13))))*43758.55);float t=fract(uTempo*(1.1+.5*h.x)+h.y),r;vec2 d=c-q-.28-.44*h;r=length(d);float z=(r-t*.36)*26.;an+=d/max(r,.01)*sin(clamp(z,-3.14,3.14))*(1.-t)*step(r,.42);}}an*=.34*uChuva*(1.-smoothstep(LA*.5,LA,L));}
float ce=vC;ce*=1.-F.r*.3*smoothstep(20.,70.,L);float so=mix(sombra(vP,vN),1.-F.r*.62,smoothstep(30.,52.,L));so*=smoothstep(.35,.8,vC);float es=.05+moi*.16;if(poca>.02){vec3 v=normalize(uCam-vP);vec2 rp=(texture(uRui,w*.6+uTempo*.05).rg-.5)*.05*uMolha;rp+=an;n=normalize(mix(n,vec3(rp.x,1.,rp.y),poca));rug=mix(rug,.05,poca);es=mix(es,.7,poca);c*=1.-poca*.55;}
vec3 l=ilumina(c,n,vP,ce,rug,es,0.,so);if(poca>.02){vec3 v=normalize(uCam-vP);float fr=.03+.97*pow(1.-max(dot(n,v),0.),5.);vec3 rr=reflect(-v,n);l=mix(l,mix(uNev*(.88-.34*uChuva),uCeu*vec3(.5,.58,.66),sqrt(max(rr.y,0.))),min(fr,.72)*poca);}
o=vec4(nevoa(l,vP),1.);}`, this.U);
    // grade comum: 33x33 e uma saia
    const p = [], I = []; for (let j = 0; j < V; j++) for (let i = 0; i < V; i++) p.push(i, j); for (let j = 0; j < V - 1; j++) for (let i = 0; i < V - 1; i++) { const o = j * V + i; (i + j) & 1 ? I.push(o, o + V, o + 1, o + 1, o + V, o + V + 1) : I.push(o, o + V, o + V + 1, o, o + V + 1, o + 1); } this.borda = []; const B = []; for (let i = 0; i < V; i++) B.push(i); for (let j = 1; j < V; j++) B.push(j * V + V - 1); for (let i = V - 2; i >= 0; i--) B.push((V - 1) * V + i); for (let j = V - 2; j >= 0; j--) B.push(j * V); const n0 = V * V; for (const b of B) { p.push(b % V, b / V | 0); this.borda.push(b); } for (let k = 0; k < B.length - 1; k++) I.push(B[k], B[k + 1], n0 + k, B[k + 1], n0 + k + 1, n0 + k); this.NV = n0 + B.length; this.gP = new T.BufferAttribute(new Uint8Array(p), 2); this.gI = new T.BufferAttribute(new Uint16Array(I), 1);
    this.agua(motor);
  }
  no(x, z, s) { const k = x + ',' + z + ',' + s; let q = this.pool.get(k); if (!q) { q = { k, x, z, s, uso: 0 }; this.pool.set(k, q); } return q; }
  faz(q) {
    const { x, z, s } = q, e = s / (V - 1), M = this.m, fino = e <= 1.01, H = q.h || (this._H ||= new Float32Array((V + 2) * (V + 2))); let lo = 1e9, hi = -1e9; const f = fino ? (a, b) => M.altura(a, b) : (a, b) => M.lisa(a, b); for (let j = -1; j <= V; j++) for (let i = -1; i <= V; i++) { const h = f(x + i * e, z + j * e); H[(j + 1) * (V + 2) + i + 1] = h; if (h < lo) lo = h; if (h > hi) hi = h; }
    let g = q.g; if (!g) { g = q.g = this.livres.pop(); if (!g) { g = q.g = new T.BufferGeometry(); g.setAttribute('position', this.gP); g.setAttribute('aH', new T.BufferAttribute(new Float32Array(this.NV * 4), 4)); g.setAttribute('aN', new T.BufferAttribute(new Int8Array(this.NV * 4), 4, true)); g.setIndex(this.gI); g.boundingSphere = new T.Sphere(new T.Vector3(), 1e9); g.o = this.mo.malha(g, this.mt, this.mo.mundo, 500); g.o.onBeforeRender = () => { const o = g.o.q; if (!o) return; const u = this.mt.uniforms; u.uP.value.set(o.x, o.z, o.s / (V - 1), 0); u.uMo.value.set(o.s * this.K * .62, o.s * this.K * .98); this.mt.uniformsNeedUpdate = true; }; } g.o.q = q; }
    const CA = fino && M.cavadas?.length ? M.cavadas.filter(c => c.x > x - c.r * 2 && c.x < x + s + c.r * 2 && c.z > z - c.r * 2 && c.z < z + s + c.r * 2) : null; const A = g.attributes.aH.array, Nn = g.attributes.aN.array, W = V + 2; for (let j = 0; j < V; j++) for (let i = 0; i < V; i++) { const o = (j + 1) * W + i + 1, k = (j * V + i) * 4, h = H[o]; let b = h; if (i & 1 && !(j & 1)) b = (H[o - 1] + H[o + 1]) / 2; else if (!(i & 1) && j & 1) b = (H[o - W] + H[o + W]) / 2; else if (i & 1) b = (i + j) & 1 ? (H[o - W + 1] + H[o + W - 1]) / 2 : (H[o - W - 1] + H[o + W + 1]) / 2; A[k] = h; A[k + 1] = b; A[k + 2] = 0; A[k + 3] = CA ? M.revirada(CA, x + i * e, z + j * e) : 0; const nx = H[o - 1] - H[o + 1], nz = H[o - W] - H[o + W], ny = 2 * e, l = Math.hypot(nx, ny, nz); Nn[k] = nx / l * 127; Nn[k + 1] = ny / l * 127; Nn[k + 2] = nz / l * 127; let c = 1; if (fino) { const d = M.fundo(x + i * e, z + j * e); if (d > .02) c = Math.max(.42, 1 - d * .4); } Nn[k + 3] = c * 127; }
    const n0 = V * V, sa = e * 2.5 + .3; this.borda.forEach((b, i) => { const k = (n0 + i) * 4; A[k] = A[b * 4]; A[k + 1] = A[b * 4 + 1]; A[k + 2] = sa; A[k + 3] = A[b * 4 + 3]; for (let c = 0; c < 4; c++) Nn[k + c] = Nn[b * 4 + c]; }); g.attributes.aH.needsUpdate = g.attributes.aN.needsUpdate = true; q.lo = lo; q.hi = hi; q.pronto = 1; q.sujo = 0;
  }
  // perto de trincheira e toca o chão fica duas vezes mais fino, para a parede sair reta
  cavado(x, z) { return this.m.mods.get((x + MEIO >> 4) * 1024 + (z + MEIO >> 4))?.some(q => q.t == 1); }
  suja(x, z, r) { for (const q of this.pool.values()) if (q.pronto && q.s <= 32 && x + r > q.x && x - r < q.x + q.s && z + r > q.z && z - r < q.z + q.s) q.sujo = 1; }
  quadro(cam, limite = 4) {
    const cx = cam.x, cz = cam.z, cy = cam.y, K = this.K = this.mo.Q.chao, F = this.mo.fr, bx = new T.Box3(); const S = this.vis; for (const q of S) q.g && (q.g.o.visible = false); S.length = 0; this.vez = (this.vez || 0) + 1; const pede = [];
    const desce = (x, z, s) => { const q = this.no(x, z, s); q.uso = this.vez; if (!q.pronto) { pede.push(q); return false; } /* fora da vista: só de quatro em quatro quadros desce para manter pronto o que está em volta */ if (s < 1024 && this.vez & 3 && !q.sujo) { bx.min.set(x - 2, q.lo - 9, z - 2); bx.max.set(x + s + 2, q.hi + 9, z + s + 2); if (!F.intersectsBox(bx)) return true; } const dx = Math.max(x - cx, 0, cx - x - s), dz = Math.max(z - cz, 0, cz - z - s), dy = Math.max(0, cy - q.hi - 5) * .8, d = Math.hypot(dx, dz, dy); if (d < s * K * .5 && (s > 16 || s == 16 && this.cavado(x, z))) { const h = s / 2; const f = [this.no(x, z, h), this.no(x + h, z, h), this.no(x, z + h, h), this.no(x + h, z + h, h)]; let ok = true; for (const c of f) { c.uso = this.vez; if (!c.pronto) { ok = false; pede.push(c); } } if (ok) { for (const c of f) desce(c.x, c.z, h); return true; } } if (q.sujo) pede.unshift(q); bx.min.set(x, q.lo - 3, z); bx.max.set(x + s, q.hi + 1, z + s); if (F.intersectsBox(bx)) { q.g.o.visible = true; q.g.o.renderOrder = 500 + Math.min(d, 9000) / 100; S.push(q); } return true; };
    const n0 = LADO / 1024; for (let i = 0; i < n0; i++) for (let j = 0; j < n0; j++) desce(-MEIO + i * 1024, -MEIO + j * 1024, 1024); pede.sort((a, b) => (b.sujo || 0) - (a.sujo || 0) || b.s - a.s); let n = 0; for (const q of pede) { if (q.pronto && !q.sujo) continue; this.faz(q); q.g.o.visible = false; if (++n >= limite) break; }
    if (this.vez % 60 == 0 && this.pool.size > 420) for (const [k, q] of this.pool) if (this.vez - q.uso > 240 && q.s < 1024) { if (q.g) { q.g.o.q = null; q.g.o.visible = false; this.livres.push(q.g); } this.pool.delete(k); } return n;
  }
  agua(mo) {
    this.mt.uniforms.uP = { value: new T.Vector4() }; this.mt.uniforms.uMo = { value: new T.Vector2() };
    const m = mo.mat(`in vec3 position;out vec3 vP;void main(){vP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`, `in vec3 vP;out vec4 o;uniform sampler2D uRui;void main(){vec2 w=vP.xz;vec2 a=texture(uRui,w*.045+uTempo*vec2(.006,.004)).rg-.5,b=texture(uRui,w*.17-uTempo*vec2(.011,-.008)).gb-.5;float ch=uMolha;vec2 g=(a*.12+b*.09)*(1.+ch);float Lg=distance(vP,uCam);if(uChuva>.02&&Lg<34.){vec2 c=w*2.4,q=floor(c);for(int k=0;k<3;k++){vec2 h=fract(sin(vec2(dot(q+float(k)*7.3,vec2(12.99,78.23)),dot(q+float(k)*3.1,vec2(39.35,11.13))))*43758.55);float t=fract(uTempo*(1.1+.5*h.x)+h.y);vec2 d=c-q-.28-.44*h;float r=length(d),z=(r-t*.36)*24.;g+=d/max(r,.01)*sin(clamp(z,-3.14,3.14))*(1.-t)*step(r,.42)*.3*uChuva*(1.-smoothstep(16.,34.,Lg));}}vec3 n=normalize(vec3(g.x,1.,g.y)),v=normalize(uCam-vP);float f=.02+.98*pow(1.-max(dot(n,v),0.),5.);vec3 r=reflect(-v,n);vec3 re=mix(uNev*.86,uCeu*vec3(.5,.58,.66),pow(max(r.y,0.),.5));re=mix(vec3(.045,.05,.032)*uHor,re,smoothstep(.0,.1,r.y+b.x*.12));vec3 c=mix(vec3(.03,.036,.022)*(uHor+uCorSol*.12),re,f);float s=pow(max(dot(r,uSol),0.),340.);c+=uCorSol*s*2.*sombra(vP,n);c+=lampadas(vec3(.03),n,vP,v,.1,.6);o=vec4(nevoa(c,vP),mix(.86,1.,f));}`, { uRui: mo.U.uRui }, { transp: true, dw: true });
    this.aguas = this.m.agua.map(a => { const g = new T.CircleGeometry(a.r * 1.45, 40); g.rotateX(-Math.PI / 2); const o = mo.malha(g, m, mo.transp, 10); o.matrix.makeTranslation(a.x, a.y, a.z); o.matrixWorldNeedsUpdate = true; return o; });
  }
}
