/* O traço do jogo: curva suave, linha com pressão de caneta, sombra dura. O mesmo que desenhou a Shizuka. */
// Ferramentas de desenho: curvas suaves, traço com pressão, formas com recorte.
import { TAU } from './nucleo.js';
let semente=7;export const semeia=n=>{semente=n};export const sorte=()=>{semente=(semente*16807)%2147483647;return semente/2147483647};
export const mist=(a,b,t)=>a+(b-a)*t;

export function amostra(ps,passo=3,fecha=false){ // Catmull-Rom centrípeto simples; ponto com 3o valor 1 = canto
  const n=ps.length,o=[];const g=i=>fecha?ps[(i+n)%n]:ps[Math.max(0,Math.min(n-1,i))];
  const m=fecha?n:n-1;
  for(let i=0;i<m;i++){let p0=g(i-1),p1=g(i),p2=g(i+1),p3=g(i+2);
    if(p1[2])p0=p1;if(p2[2])p3=p2;
    const d=Math.hypot(p2[0]-p1[0],p2[1]-p1[1]),k=Math.max(2,Math.ceil(d/passo));
    const d0=Math.sqrt(Math.hypot(p1[0]-p0[0],p1[1]-p0[1]))||0,d1=Math.sqrt(d)||1,d2=Math.sqrt(Math.hypot(p3[0]-p2[0],p3[1]-p2[1]))||0;
    const T=(a,b,c,da,db)=>da<1e-3?(c-b)/1:((b-a)/da-(c-a)/(da+db)+(c-b)/db)*d1;
    for(let j=0;j<k;j++){const t=j/k,t2=t*t,t3=t2*t;const r=[0,0];
      for(let e=0;e<2;e++){const m1=T(p0[e],p1[e],p2[e],d0,d1),m2=d2<1e-3?(p2[e]-p1[e]):((p2[e]-p1[e])/d1-(p3[e]-p1[e])/(d1+d2)+(p3[e]-p2[e])/d2)*d1;
        r[e]=(2*t3-3*t2+1)*p1[e]+(t3-2*t2+t)*m1+(-2*t3+3*t2)*p2[e]+(t3-t2)*m2}
      o.push(r)}}
  if(!fecha)o.push([ps[n-1][0],ps[n-1][1]]);return o}
export function caminho(c,q){c.beginPath();q.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]))}
export function forma(c,ps,cor,dentro,{cru=false}={}){const q=cru?ps:amostra(ps,3,true);caminho(c,q);c.closePath();c.fillStyle=cor;c.fill();
  if(dentro){c.save();c.clip();dentro(c,q);c.restore()}return q}
export function normais(q){return q.map((p,i)=>{const a=q[Math.max(0,i-1)],b=q[Math.min(q.length-1,i+1)];let x=b[0]-a[0],y=b[1]-a[1];const l=Math.hypot(x,y)||1;return[-y/l,x/l]})}
// traço com pressão: perfil(t) de 0 a 1
export const pressao=(a=.25,b=.25,min=.12)=>t=>{let v=1;if(t<a)v=Math.sin(t/a*Math.PI/2);if(t>1-b)v=Math.min(v,Math.sin((1-t)/b*Math.PI/2));return min+(1-min)*v};
export function linha(c,ps,w,cor,{p=pressao(),cru=false,alfa=1}={}){const q=cru?ps:amostra(ps,2.5);if(q.length<2)return;const n=normais(q),L=q.length-1,a=[],b=[];
  for(let i=0;i<=L;i++){const h=w/2*p(i/L)*(1+.12*Math.sin(i*.09+w*3));a.push([q[i][0]+n[i][0]*h,q[i][1]+n[i][1]*h]);b.push([q[i][0]-n[i][0]*h,q[i][1]-n[i][1]*h])}
  c.save();c.globalAlpha*=alfa;caminho(c,a.concat(b.reverse()));c.closePath();c.fillStyle=cor;c.fill();c.restore()}
export function grad(c,x0,y0,x1,y1,...s){const g=c.createLinearGradient(x0,y0,x1,y1);s.forEach(([t,k])=>g.addColorStop(t,k));return g}
export function mancha(c,x,y,rx,ry,cor,a=1,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(rx,ry);const g=c.createRadialGradient(0,0,0,0,0,1);const k=h=>cor+Math.round(255*a*h).toString(16).padStart(2,'0');
  g.addColorStop(0,k(1));g.addColorStop(.35,k(.72));g.addColorStop(.7,k(.22));g.addColorStop(1,k(0));c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()}
export const modo=(c,m,f,a=1)=>{c.save();c.globalCompositeOperation=m;c.globalAlpha=a;f();c.restore()};

// sombra dura de anime: acompanha uma borda e solta pontas (dobras) para dentro
export function sombraBorda(c,ps,lado,prof,pontas,cor,a=1){const q=amostra(ps,3),n=normais(q),L=q.length-1,I=[];
  for(let i=0;i<=L;i++){const t=i/L;let d=typeof prof==='function'?prof(t):prof,tx=0;for(const[t0,len,w,inc=0]of pontas){const k=Math.max(0,1-Math.abs(t-t0)/w);const v=len*Math.pow(k,1.7);d+=v;tx+=v*inc}
    I.push([q[i][0]+n[i][0]*lado*d-n[i][1]*lado*0+ n[i][1]*tx, q[i][1]+n[i][1]*lado*d - n[i][0]*tx])}
  c.save();c.globalAlpha=a;caminho(c,q.concat(I.reverse()));c.closePath();c.fillStyle=cor;c.fill();c.restore()}

export const folha=(w,h,f)=>{const k=document.createElement('canvas');k.width=Math.ceil(w);k.height=Math.ceil(h);if(f)f(k.getContext('2d'));return k};
export const FT='"Zen Maru Gothic",system-ui,sans-serif';
export const texto=(c,t,x,y,tam,cor,{peso=900,al='center',borda=0,cb='#2b1a2e'}={})=>{c.font=`${peso} ${tam}px ${FT}`;c.textAlign=al;c.textBaseline='alphabetic';if(borda){c.lineJoin='round';c.lineWidth=borda;c.strokeStyle=cb;c.strokeText(t,x,y)}c.fillStyle=cor;c.fillText(t,x,y)};
