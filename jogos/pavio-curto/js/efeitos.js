/* Chamas, fumaça, clarão e faíscas: recortes chapados, em poucos quadros por segundo, como gravura animada. */
import { T, U, RUIDO_GLSL } from './gravura.js';
const quad = () => { const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
class Nuvem { // instâncias viradas para a câmera: p = posição e tamanho, q = quatro números livres
  constructor(n, frag, o = {}) {
    const g = quad(); this.n = n; this.p = new Float32Array(n * 4); this.q = new Float32Array(n * 4); this.ap = new T.InstancedBufferAttribute(this.p, 4).setUsage(T.DynamicDrawUsage); this.aq = new T.InstancedBufferAttribute(this.q, 4).setUsage(T.DynamicDrawUsage); g.setAttribute('ip', this.ap); g.setAttribute('iq', this.aq); g.instanceCount = n;
    const m = new T.ShaderMaterial({ uniforms: { ...U, ...(o.u || {}) }, transparent: false, depthWrite: !!o.fundo, side: T.DoubleSide, vertexShader: `attribute vec4 ip,iq;varying vec2 vU;varying vec4 vQ;varying vec2 vS;void main(){vU=position.xy;vQ=iq;vec4 m=viewMatrix*modelMatrix*vec4(ip.xyz,1.);float a=${o.gira ? 'iq.w' : '0.'};mat2 r=mat2(cos(a),-sin(a),sin(a),cos(a));m.xy+=r*position.xy*vec2(${o.larg || '1.'},1.)*ip.w+vec2(0.,${o.sobe || '0.'}*ip.w);m.z+=${o.frente || '0.'};gl_Position=ip.w>0.&&m.z<-.5?projectionMatrix*m:vec4(2.,2.,2.,1.);}`, fragmentShader: `uniform vec3 tinta[8];uniform float tempo;varying vec2 vU;varying vec4 vQ;${RUIDO_GLSL}${frag}` });
    this.o = new T.Mesh(g, m); this.o.frustumCulled = false; this.o.renderOrder = o.ordem || 5;
  }
  poe(i, x, y, z, s, a = 0, b = 0, c = 0, d = 0) { this.p.set([x, y, z, s], i * 4); this.q.set([a, b, c, d], i * 4); }
  sobe() { this.ap.needsUpdate = this.aq.needsUpdate = true; }
}
/* q: semente, força (0 a 1), inclinação */
export const chamas = n => new Nuvem(n, `void main(){float k=floor(tempo*11.+vQ.x*7.),h=vQ.y;vec2 u=vU;u.y=(u.y+1.)*.5/max(h,.05);if(u.y>1.)discard;float b=(rz(vec3(vQ.x*9.,u.y*2.6-k*.5,k*.31))-.5);u.x+=b*u.y*u.y*1.1+vQ.z*u.y*u.y;float w=sqrt(max(0.,u.y*1.6))*pow(1.-u.y,.72)*.98+.0;float d=abs(u.x)/max(w,.001);if(d>1.)discard;vec3 c=d>.72||u.y>.93?tinta[2]:d>.36||u.y>.6?tinta[3]:tinta[1];if(u.y<.16&&d<.5)c=tinta[4];gl_FragColor=vec4(c,1.);}`, { larg: '.46', sobe: '1.', ordem: 7, frente: '.03' });
export const raios = n => new Nuvem(n, `void main(){float r=length(vU);if(r>1.||r<.2)discard;float k=floor(tempo*6.+vQ.x*5.),a=atan(vU.y,vU.x)/6.2831853,N=26.;float id=floor(a*N+.5),f=abs(fract(a*N+.5)-.5)*2.;float l=.46+.5*hx(vec3(id,vQ.x*13.,k));float w=(1.-r/l)*.62;if(r>l*vQ.y||f>w)discard;gl_FragColor=vec4(r<.5?tinta[3]:mix(tinta[3],tinta[5],.8),1.);}`, { ordem: 2, frente: '-.02' });
/* q: semente, idade (0 a 1), cor (0 clara, 1 escura), giro */
export const fumacas = n => new Nuvem(n, `float bola(vec2 p,vec2 c,float r){return length(p-c)-r;}
void main(){float s=vQ.x,t=vQ.y;vec2 u=vU*1.05;u+=(vec2(rz(vec3(u*2.3,s)),rz(vec3(u*2.3,s+7.)))-.5)*.34;float a=s*6.28;vec2 c1=vec2(cos(a),sin(a))*.36,c2=vec2(cos(a+2.2),sin(a+2.2))*.42,c3=vec2(cos(a+4.1),sin(a+4.1))*.34;float d0=bola(u,vec2(0),.5),d1=bola(u,c1,.42),d2=bola(u,c2,.36),d3=bola(u,c3,.44);float d=min(min(d0,d1),min(d2,d3));if(d>0.)discard;float q=d==d1?d1:d==d2?d2:d==d3?d3:d0;float f=abs(fract(q*6.5+s*3.)-.5)*2.;float some=max(0.,t-.15)/.85;d+=some*(.42+.3*rz(vec3(vU*2.6,s*5.)));if(d>0.)discard;float ink=step(f,.30+vQ.z*.42+t*.1);if(d>-.045)ink=1.;gl_FragColor=vec4(mix(tinta[1],tinta[0],ink),1.);}`, { gira: 1, ordem: 9 });
/* clarão do cano: estrela recortada. q: semente, idade */
export const claroes = n => new Nuvem(n, `void main(){float r=length(vU),a=atan(vU.y,vU.x),k=vQ.x*17.;float p=abs(fract(a/6.2831853*11.+hx(vec3(floor(a/6.2831853*11.),k,1.))*.3)-.5)*2.;float R=mix(.34,1.,p*p)*(.75+.25*hx(vec3(floor(a/6.2831853*11.),k,3.)));if(r>R)discard;if(r<R*vQ.y*1.15-.1)discard;gl_FragColor=vec4(r>R*.80?tinta[2]:r>R*.52?tinta[3]:tinta[1],1.);}`, { gira: 1, ordem: 10, frente: '.06' });
export const faiscas = n => new Nuvem(n, `void main(){vec2 u=vU;float d=abs(u.x)*3.2+abs(u.y);if(d>1.)discard;gl_FragColor=vec4(d>.5?tinta[3]:tinta[1],1.);}`, { gira: 1, ordem: 11, frente: '.05' });
/* céu e mar da janela do forte */
export const ceu = () => new T.ShaderMaterial({ uniforms: { ...U, raio: { value: 0 }, chuva: { value: 1 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform vec3 tinta[8];uniform float tempo,raio,chuva;varying vec2 u;${RUIDO_GLSL}
void main(){float k=floor(tempo*7.)/7.;vec2 p=u;vec3 c=tinta[0];float w=fwidth(p.y)*60.;float mar=.36+.018*sin(p.x*9.+k*1.1)+.012*sin(p.x*21.-k*1.7);
if(p.y>mar){float n=rz(vec3(p.x*3.+k*.05,p.y*7.,2.));float f=abs(fract(p.y*26.+(n-.5)*2.2)-.5)*2.;float nu=rz(vec3(p.x*2.6-k*.09,p.y*5.,5.));c=f<.34+nu*.35?tinta[4]*.72:tinta[0];if(nu>.60){f=abs(fract((p.y+.10*sin(p.x*12.+nu*6.))*22.)-.5)*2.;c=f<.4?tinta[7]*.9:tinta[0];}
vec2 q=(p-vec2(.64,.80))*vec2(1.,1.12);float r=length(q);if(r<.105)c=(abs(fract(q.y*46.+q.x*8.)-.5)*2.<.80-smoothstep(-.02,.09,-q.x-q.y)*.55)?tinta[1]:tinta[0];else if(r<.125)c=tinta[0];
}else{float d=(mar-p.y)/mar;float f=abs(fract(pow(d,.62)*13.+.35*sin(p.x*(26.-d*15.)+k*(1.6+d))+.2*sin(p.x*61.+k*2.))-.5)*2.;float l=abs(p.x-.64)<.05+.12*d*hx(vec3(floor(d*18.),k*3.,1.))?.66:.30;c=f<l?(l>.5?tinta[1]:tinta[4]):tinta[0];}
if(chuva>.5){vec2 g=vec2(p.x*34.+p.y*7.,p.y*5.+k*13.);vec2 i=floor(g);float h=hx(vec3(i.x,floor(g.y+hx(vec3(i.x,3.,1.))*5.),1.));if(h>.80&&abs(fract(g.x)-.5)<.11)c=tinta[1];}
if(raio>.02){vec2 q=p;float x=.30+.10*sin(q.y*13.)+.05*sin(q.y*37.+raio*9.);float e=abs(q.x-x);c=q.y>mar&&e<.012+.01*q.y?tinta[1]:(q.y>mar?mix(tinta[4],tinta[1],step(abs(fract(q.y*26.)-.5)*2.,raio)):mix(c,tinta[1],step(abs(fract(q.y*40.)-.5)*2.,raio*.7)));}
gl_FragColor=vec4(c,1.);}` });
