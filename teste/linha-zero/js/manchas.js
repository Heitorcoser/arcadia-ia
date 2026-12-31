// Sangue no carro: cada carro guarda até 10 respingos em medida dele mesmo. A placa projeta o respingo de onde saiu, então ele cobre banco, painel, vidro e porta do lado certo, anda junto e abre com a porta. Escorre, seca, e a chuva lava o que está fora.
// Não importa nada de propósito: o Studio repete o arquivo inteiro a cada lugar que o usa. Quem cria passa three e o sorteio.
const lim = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v; let acaso = Math.random;
const NM = 10, NL = 32, CAM = { nuvem: [7, 8, 9], pingo: [0, 1, 2, 3], leque: [4, 5, 6], banco: [14, 15] };
// A: de onde saiu e raio. B: rumo e desenho. C: quanto, seco, quanto já escorreu, distância até bater (+8 quando foi por fora)
export const GLSL_MANCHA = `uniform highp sampler2D uSa;uniform mediump sampler2DArray tS;float azar(float a,float b){return fract(sin(a*127.1+b*311.7)*43758.5453);}
vec2 sangueC(vec3 L,vec3 n,int l,float px,float vi){float H=0.,K=0.;
#ifdef LEVE
const int N=6;
#else
const int N=${NM};
#endif
for(int i=0;i<N;i++){ivec2 b=ivec2(i*3,l);vec4 C=texelFetch(uSa,b+ivec2(2,0),0);if(C.x<=0.)break;vec4 A=texelFetch(uSa,b,0),B=texelFetch(uSa,b+ivec2(1,0),0);float fo=step(8.,C.w),t=C.w-fo*8.;vec3 e=L-A.xyz;float z=dot(e,B.xyz);if(z<t*.25-.02||z>t+mix(.26,.13,fo)||dot(n,B.xyz)>mix(.12,2.,vi))continue;
vec3 X=abs(B.y)>.94?vec3(1.,0.,0.):normalize(vec3(B.z,0.,-B.x)),Y=cross(B.xyz,X);float se=A.x*37.+A.z*53.+B.x*11.;vec2 q=vec2(dot(e,X),dot(e,Y)),u=q*(max(t,.06)/max(z,.06))/A.w;float g=se*2.4;vec2 w=mat2(cos(g),sin(g),-sin(g),cos(g))*u;float ra=max(abs(w.x),abs(w.y)),h=0.;
if(ra<1.){float lo=log2(max(px*256./A.w,1.));h=textureLod(tS,vec3(w*.5+.5,B.w),lo).r*C.x*smoothstep(1.,.93,ra);}
// fio que escorre: nasce dentro da mancha, desce torto e engrossa na ponta
if(C.z>.004&&abs(n.y)<.86&&abs(q.x)<A.w*(.35+.35*azar(floor(q.x*40.),se))){float y=e.y-B.y*t,v=(q.x+sin(y*31.+se)*.0022+sin(y*83.+se*3.)*.0009)/.021,c=floor(v),a1=azar(c,se),a2=azar(c+7.,se),a3=azar(c+19.,se);if(a1>.42){float y0=(a2-.62)*A.w*.7,co=C.z*(.25+.75*a3*a3),k=(y0-y)/co;if(k>-.02&&k<1.){float la=mix(.0017,.0036,a2)*(1.-.35*k)+.0022*smoothstep(.80,.96,k)*smoothstep(1.,.985,k),d=abs(v-c-.5-(a3-.5)*.4)*.021,m=smoothstep(la+px*.7,la-px*.7,d)*min(1.,la*1.6/px);h=max(h,m*(.32+.34*smoothstep(.72,.96,k))*min(1.,C.x*1.5));}}}
if(h>H)K=C.y;H=max(H,h);}return vec2(H,K);}
vec3 corSg(float h,float s){return mix(mix(vec3(.115,.0052,.0036),vec3(.024,.0011,.0008),smoothstep(.10,.60,h)),vec3(.0175,.0055,.0038),s*.85);}
`;
const no3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export class Manchas {
  constructor(j, V, MT, T, sorteio) {
    acaso = sorteio;    this.j = j; this.V = V; this.MT = MT; this.A = new Float32Array(NM * 3 * NL * 4); const t = this.t = new T.DataTexture(this.A, NM * 3, NL, T.RGBAFormat, T.FloatType); t.internalFormat = 'RGBA32F'; t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; this.U = { uSa: { value: t }, tS: { value: null } }; this.C = new Array(NL).fill(null); this.te = 0;
  }
  get nivel() { return this.j.gore | 0; }
  dentro(c, l) { const s = c.t == 'seda'; const b = s ? [-.74, .15, -1.1, .74, 1.42, 1.4] : c.F.caixa; return c.t != 'quadri' && l[0] > b[0] && l[0] < b[3] && l[1] > b[1] && l[1] < b[4] && l[2] > b[2] && l[2] < b[5]; }
  linha(c) { if (c.sl) return c.sl; let i = 1; while (i < NL && this.C[i]) i++; if (i == NL) { i = 1; for (let k = 2; k < NL; k++) if ((this.C[k].d || 0) > (this.C[i].d || 0)) i = k; this.limpa(this.C[i]); } this.C[i] = c; c.sg = []; return c.sl = i; }
  limpa(c) { if (!c.sl) return; this.A.fill(0, c.sl * NM * 12, (c.sl + 1) * NM * 12); this.C[c.sl] = null; c.sl = 0; c.slv = 0; c.sg = null; this.t.needsUpdate = true; }
  // sangue que sai de S no rumo d. Se tiver carro no caminho antes de parede, mancha. Devolve o que acertou
  suja(S, d, o = {}) {
    const N = this.nivel; if (!N || !this.V.L.some(c => Math.hypot(c.g[0] - S[0], c.g[2] - S[2]) < c.raioC + (o.max || 2))) return null; const h = this.V.raio(S[0], S[1], S[2], d[0], d[1], d[2], o.max || 2); if (!h || h.parte == 'roda' || h.car.quei > .6) return null; if (h.t > .05) { const p = this.j.col.raio(S[0], S[1], S[2], d[0], d[1], d[2], h.t, { movs: 0, arvore: 1 }); if (p && p.t < h.t - .02) return null; }
    const c = h.car, m = this.V.mat(c, h.parte), l = this.MT.ip(m, ...S), dl = this.MT.id(m, ...d), f = N > 1 ? 1 : .62; this.poe(c, { p: l, d: dl, t: Math.max(.03, h.t), R: (o.R ?? .16 + .24 * h.t) * f, cam: o.cam || 'nuvem', q: (o.q ?? 1) * (N > 1 ? 1 : .7), esc: N > 1 ? o.esc ?? .16 : 0, fora: this.dentro(c, l) ? 0 : 1 }); return h;
  }
  poe(c, n) {
    this.linha(c); const L = c.sg, H = (a) => a.p.map((v, i) => v + a.d[i] * a.t), a = H(n), k = L.find(m => m.cam == n.cam && !m.cresce && m.fora == n.fora && no3(m.d, n.d) > .8 && Math.hypot(...H(m).map((v, i) => v - a[i])) < Math.min(m.R, n.R) * .55); if (k) { k.q = Math.min(1.35, k.q + n.q * .35); k.R = Math.min(.62, Math.max(k.R, n.R) * 1.06); k.alvo = Math.min(.55, k.alvo + n.esc * .5); k.i = 0; k.seca *= .4; c.sgm = 1; return k; }
    if (L.length >= NM) { let x = 0; L.forEach((m, i) => m.q * m.R * (m.cresce ? 3 : 1) < L[x].q * L[x].R * (L[x].cresce ? 3 : 1) && (x = i)); L.splice(x, 1); } const C = CAM[n.cam]; const m = { ...n, ca: C[acaso() * C.length | 0], alvo: (n.esc || 0) * (.7 + acaso() * .6), e: 0, i: 0, seca: 0 }; L.push(m); c.sgm = 1; return m;
  }
  // ferido sentado: o sangue empoça no banco e desce para o assoalho
  banco(c, lado, ml, S) { if (!this.nivel || c.t == 'quadri') return; this.linha(c); let k = c.sg.find(m => m.cresce && m.lado == lado); if (!k) { const h = this.V.raio(S[0], S[1] + .02, S[2], 0, -1, 0, .7); if (!h || h.car !== c) return; k = this.poe(c, { p: this.MT.ip(c.C, S[0], S[1] + .02, S[2]), d: this.MT.id(c.C, 0, -1, 0), t: Math.max(.05, h.t), R: .02, cam: 'banco', q: .9, esc: 0, fora: 0, cresce: 1, lado, ml: 0 }); } k.ml += ml; const R = lim(Math.sqrt(k.ml * .0011 / 3.14), .03, this.nivel > 1 ? .27 : .16); if (R > k.R + .006) { k.R = R; k.i = Math.min(k.i, 10); c.sgm = 1; } }
  quadro(dt) {
    if ((this.te += dt) < .2) return; const D = this.te; this.te = 0; const N = this.nivel, U = this.V.mo.U, ch = this.V.mo.chuva || 0, k = [18, 26, 38, 55, 75][this.V.mo.nivel] * Math.max(1, this.j.zoom || 1); let mu = 0;
    for (let i = 1; i < NL; i++) { const c = this.C[i]; if (!c) continue; if (!N || c.quei > .6) { this.limpa(c); continue; } /* longe não dá para ver: não pinta */ c.slv = (c.d ?? 1e9) < k || c.dono?.eu ? c.sl : 0; for (const m of c.sg) { m.i += D; const s = lim((m.i - 35) / 200); if (s - m.seca > .02) { m.seca = s; c.sgm = 1; } if (m.e < m.alvo && m.i > .4) { m.e = Math.min(m.alvo, m.e + D * (.004 + .075 * (1 - m.e / m.alvo) ** 1.5) * (1 - m.seca)); c.sgm = 1; } if (m.fora && ch > .05) { m.q -= D * ch * .022; m.alvo = Math.min(.6, m.alvo + D * ch * .01); if (acaso() < .4) c.sgm = 1; } } const n0 = c.sg.length; c.sg = c.sg.filter(m => m.q > .06); if (!c.sg.length) { this.limpa(c); continue; } if (n0 != c.sg.length) c.sgm = 1; if (!c.sgm || !c.slv) continue; c.sgm = 0; mu = 1; const o = i * NM * 12; this.A.fill(0, o, o + NM * 12); [...c.sg].sort((a, b) => b.q * b.R - a.q * a.R).forEach((m, x) => { this.A.set([...m.p, m.R, ...m.d, m.ca, m.q, m.seca, m.e, m.t + m.fora * 8], o + x * 12); }); }
    if (mu) this.t.needsUpdate = true;
  }
}
