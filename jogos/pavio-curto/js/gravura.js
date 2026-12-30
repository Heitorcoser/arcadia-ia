/* O material de xilogravura: preto de tinta, cor de papel, e a luz abre os cortes da goiva.
   Cada vértice traz a "fase" (onde passa cada corte), a cor da paleta e o tom. */
import * as T from './lib/three.module.min.js';
export const TINTAS = ['#17100c', '#f3e0b5', '#cb3a22', '#e6a52e', '#2f7f80', '#b06a34', '#7c4524', '#8f8b7c'], NL = 7;
const cor = h => new T.Color(h).convertLinearToSRGB();
export const U = { luz: { value: Array.from({ length: NL }, () => new T.Vector4(0, 1, 0, 0)) }, amb: { value: .1 }, tinta: { value: TINTAS.map(cor) }, clarao: { value: 0 }, tempo: { value: 0 }, borda: { value: .0021 }, brilho: { value: 1 }, medo: { value: 0 } };
const RUIDO = `float hx(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float rz(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hx(i),hx(i+vec3(1,0,0)),f.x),mix(hx(i+vec3(0,1,0)),hx(i+vec3(1,1,0)),f.x),f.y),mix(mix(hx(i+vec3(0,0,1)),hx(i+vec3(1,0,1)),f.x),mix(hx(i+vec3(0,1,1)),hx(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const LUZ = `uniform vec4 luz[${NL}];uniform float amb,clarao,brilho;uniform vec3 tinta[8];
float claridade(vec3 p,vec3 n){float l=amb;for(int i=0;i<${NL};i++){vec3 d=luz[i].xyz-p;float r=dot(d,d);l+=luz[i].w*max(dot(n,d)/sqrt(r+1e-4)*.82+.18,0.)/(.34+r*.95);}return l*brilho;}
vec3 corta(float fase,float l,float gr,vec3 base,vec3 papel,vec3 preto,float w){float t=abs(fract(fase)-.5)*2.,e=clamp(w*1.5,.04,1.2),c=l+gr;float a=mix(smoothstep(c+e,c-e,t),clamp(c,0.,1.),smoothstep(.42,.95,w));float h=(l-1.05)*.62+gr*.6;float b=mix(smoothstep(h+e,h-e,t),clamp(h,0.,1.),smoothstep(.42,.95,w));return mix(mix(preto,base,a),papel,b*step(.001,h+e));}`;
const VERT = `attribute float fase;attribute vec2 ct;varying vec3 vP,vN,vO;varying float vF,vC,vT;uniform float passo;
void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vO=position;vN=normalize(mat3(modelMatrix)*normal);vF=fase*passo;vC=ct.x*255.;vT=ct.y*1.275;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FRAG = `${RUIDO}${LUZ}varying vec3 vP,vN,vO;varying float vF,vC,vT;uniform float aro,liso,vida;
void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 v=normalize(cameraPosition-vP);float l=claridade(vP,n)*vT*vida;l+=pow(1.-max(dot(n,v),0.),2.6)*aro*(.25+min(l,1.));
float g=rz(vO*46.),f=vF+(rz(vO*15.)-.5)*.55;vec3 b=tinta[int(vC+.5)];float w=fwidth(vF);
vec3 c;if(vC<.5){c=corta(f,l*.42-.06,(g-.5)*.2,mix(tinta[0],tinta[1],.62),tinta[1],tinta[0],w);}else if(liso>.5){c=mix(tinta[0],b,smoothstep(.12,.2,l+(g-.5)*.1));}else c=corta(f,l*1.06-.07,(g-.5)*.34,b,tinta[1],tinta[0],w);
gl_FragColor=vec4(mix(c,tinta[1],clarao*.0),1.);}`;
export const mat = (o = {}) => new T.ShaderMaterial({ uniforms: { ...U, passo: { value: o.passo ?? 1 }, aro: { value: o.aro ?? .5 }, liso: { value: o.liso ? 1 : 0 }, vida: { value: 1 } }, vertexShader: VERT, fragmentShader: FRAG, side: o.lados ? T.DoubleSide : T.FrontSide });
/* contorno preto: a mesma peça, um pouco maior, vista por dentro */
export const contorno = (g = 1) => new T.ShaderMaterial({ uniforms: { ...U, g: { value: g } }, vertexShader: `uniform float borda,g;void main(){vec4 m=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);m.xyz+=n*borda*g*max(.8,-m.z);gl_Position=projectionMatrix*m;}`, fragmentShader: `uniform vec3 tinta[8];void main(){gl_FragColor=vec4(tinta[0],1.);}`, side: T.BackSide });
/* chapado: chama, fumaça e outros recortes sem corte de goiva */
export const RUIDO_GLSL = RUIDO, LUZ_GLSL = LUZ;

export function geo(d) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(d.v, 3)); g.setAttribute('normal', new T.BufferAttribute(d.n, 3, d.n instanceof Int8Array)); g.setAttribute('fase', new T.BufferAttribute(d.f, 1)); g.setAttribute('ct', new T.BufferAttribute(d.ct, 2, true)); if (d.i) g.setIndex(new T.BufferAttribute(d.i, 1)); g.computeBoundingSphere(); return g; }
/* lê o arquivo do estúdio (formas.py → grava) */
export function abre(buf) {
  const n = new DataView(buf).getUint32(0, true), cab = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), base = 4 + n, G = {};
  for (const k in cab.m) { const h = cab.m[k]; let o = base + h.o; const q = new Uint16Array(buf, o, h.n * 4); o += h.n * 8; const nn = new Int8Array(buf, o, h.n * 4); o += h.n * 4; const ct = new Uint8Array(buf, o, h.n * 2).slice(); o += h.n * 2; o = base + Math.ceil((o - base) / 4) * 4; const i = new Uint16Array(buf, o, h.i).slice(); const v = new Float32Array(h.n * 3), f = new Float32Array(h.n), N = new Int8Array(h.n * 3); for (let j = 0; j < h.n; j++) { for (let c = 0; c < 3; c++) { v[j * 3 + c] = h.a[c] + q[j * 4 + c] * h.s; N[j * 3 + c] = nn[j * 4 + c]; } f[j] = q[j * 4 + 3] / 64 * h.e; } G[k] = geo({ v, n: N, f, ct, i }); }
  return { G, cab };
}
/* transforma uma geometria do three em peça de gravura */
export function daForma(g, c, fase, tom = 1) { g = g.index ? g : g; const p = g.attributes.position, n = p.count, f = new Float32Array(n), ct = new Uint8Array(n * 2); for (let i = 0; i < n; i++) { f[i] = fase ? fase(p.getX(i), p.getY(i), p.getZ(i), i) : 0; ct[i * 2] = c; ct[i * 2 + 1] = Math.min(255, tom * 200); } g.setAttribute('fase', new T.BufferAttribute(f, 1)); g.setAttribute('ct', new T.BufferAttribute(ct, 2, true)); g.deleteAttribute('uv'); return g; }
export { T };
