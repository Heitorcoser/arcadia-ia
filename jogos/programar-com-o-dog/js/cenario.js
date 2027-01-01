/* Roda DENTRO da moldura. Veste a cena com o parque modelado em arte/: luz já gravada nas imagens (leve em PC fraco)
   e "peles" nas peças que a pessoa programa. Quem manda continua sendo o motor: posição, tamanho, cor e material saem da peça. */
window.CENARIO = (() => {
  'use strict';
  let T, pintor = null, grupo = null, peleG = null, ctx = null, u = 0, alvo = 0, desde = 0, nome = '', volta = 0, texHalo = null;
  const U = { aceso: { value: 0 }, hora: { value: 0 } }, peles = new Map(), texs = {}, geos = {}, malhasH = {}, imgs = {}, LAMP = {}, grupos = {}, tem = new Set();
  window.__pintor = () => pintor; window.__guardaPintor = p => { pintor = p; };
  const FRAG = `uniform sampler2D a,b;uniform float aceso,ganho,sombra;varying vec2 vU;float r(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){vec3 c=mix(texture2D(a,vU).rgb,min(texture2D(b,vU).rgb*ganho,1.),aceso);c=mix(c,pow(c,vec3(.52)),sombra*(1.-smoothstep(.0,.5,max(c.r,max(c.g,c.b)))));gl_FragColor=vec4(c+(r(gl_FragCoord.xy)-.5)/255.,1.);}`;

  // d: { nome do pacote, h: cenario.json, bin: malhas.bin, imagens: {nome: Blob}, letra: ArrayBuffer }
  async function recebe(d) {
    await Promise.all([...Object.entries(d.imagens).map(async ([k, b]) => { imgs[k] = await createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); }),
      d.letra ? new FontFace('Letreiro', d.letra).load().then(f => document.fonts.add(f)).catch(() => {}) : 0]);
    for (const [k, m] of Object.entries(d.h.malhas)) malhasH[k] = { ...m, bin: d.bin }; if (d.h.lampadas) LAMP[d.nome] = d.h; tem.add(d.nome);
  }
  const tex = (k, cor) => { if (texs[k]) return texs[k]; const t = new T.Texture(imgs[k]); t.flipY = false; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; t.colorSpace = cor ? T.SRGBColorSpace : T.NoColorSpace; if (/^fundo/.test(k)) t.wrapS = T.RepeatWrapping; if (k === 'comum-ruido') t.wrapS = t.wrapT = T.RepeatWrapping; t.needsUpdate = true; return (texs[k] = t); };
  function geo(k) {
    if (geos[k]) return geos[k]; const m = malhasH[k], g = new T.BufferGeometry(), pega = (C, x) => new C(m.bin, x[0], x[1]);
    const q = pega(Uint16Array, m.p), p = new Float32Array(m.n * 3); for (let i = 0; i < m.n; i++) for (let e = 0; e < 3; e++) p[i * 3 + e] = m.orig[e] + q[i * 4 + e] * m.passo[e];
    g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setIndex(new T.BufferAttribute(pega(Uint32Array, m.i), 1));
    if (m.uv) g.setAttribute('uv', new T.BufferAttribute(pega(Uint16Array, m.uv), 2, true));
    if (m.no) { const n = new T.InterleavedBuffer(pega(Int8Array, m.no), 4); g.setAttribute('normal', new T.InterleavedBufferAttribute(n, 3, 0, true)); }
    if (m.ca) { g.setAttribute('ca', new T.BufferAttribute(pega(Uint8Array, m.ca), 4, true)); g.setAttribute('cb', new T.BufferAttribute(pega(Uint8Array, m.cb), 4, true)); }
    g.computeBoundingSphere(); return (geos[k] = g);
  }
  const luzGravada = (k, x = {}) => new T.ShaderMaterial({ uniforms: { a: { value: tex(k + '-a') }, b: { value: tex(k + '-b') }, aceso: U.aceso, ganho: { value: /chao/.test(k) ? 1.38 : 1.08 }, sombra: { value: /tunel-fixo/.test(k) ? .35 : 0 } }, vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: FRAG, ...x });

  // cada cenário é um grupo pronto; a praça gira de quarto em quarto de volta para cada brinquedo ter outro fundo
  const CENTRO = { praca: -8 }, LUZES = { portao: [[0, 9, -5], [0, 13, 6], [7.9, 21.6, -6.9]], praca: [[0, 13, -2], [0, 13, -20], [17, 12, 12]], tunel: [[0, 9.5, -2], [0, 9.5, -22], [-8.5, 6.5, -14]] };
  function monta(nome) {
    const pre = nome === 'portao' ? '' : nome + '-', h = LAMP[nome], LZ = LUZES[nome]; grupo = new T.Group(); const poe = (g, m, o = 0) => { const x = new T.Mesh(g, m); x.renderOrder = o; x.matrixAutoUpdate = false; x.updateMatrix(); grupo.add(x); return x; };
    // céu, morros e brinquedos ao longe: uma foto panorâmica desenhada para este parque
    const g = new T.SphereGeometry(900, 64, 24), ceu = poe(g, new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { a: { value: tex('fundo-a') }, b: { value: tex('fundo-b') }, aceso: U.aceso }, vertexShader: 'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform sampler2D a,b;uniform float aceso;varying vec3 vP;float r(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){vec3 d=normalize(vP);float la=asin(d.y),lo=atan(d.x,-d.z);vec2 q=vec2(lo/6.2831853+.5,clamp(1.-(la+.20944)/1.46608,.002,.998));vec2 gx=vec2(dFdx(q.x),dFdx(q.y)),gy=vec2(dFdy(q.x),dFdy(q.y));if(abs(gx.x)>.4)gx.x=0.;if(abs(gy.x)>.4)gy.x=0.;vec3 c=mix(textureGrad(a,q,gx,gy).rgb,textureGrad(b,q,gx,gy).rgb,aceso);gl_FragColor=vec4(c+(r(gl_FragCoord.xy)-.5)/255.,1.);}` }), -10); ceu.position.set(0, 9.5, 12); ceu.updateMatrix(); ceu.frustumCulled = false;
    poe(geo(pre + 'chao1'), luzGravada(pre + 'chao1')); poe(geo(pre + 'chao2'), luzGravada(pre + 'chao2')); poe(geo(pre + 'fixo'), luzGravada(pre + 'fixo', { side: T.DoubleSide }));
    poe(geo(pre + 'fino'), new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { aceso: U.aceso, hora: U.hora }, vertexShader: 'attribute vec4 ca,cb;uniform float aceso;varying vec3 vC;void main(){vC=mix(ca.rgb,cb.rgb,aceso);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 vC;void main(){gl_FragColor=vec4(vC,1.);}' }));
    // sombra das peças e da pessoa por cima do chão gravado
    const s = new T.Mesh(new T.PlaneGeometry(60, 66).rotateX(-Math.PI / 2), new T.ShadowMaterial({ opacity: .42, color: '#0a0f14', depthWrite: false })); s.position.set(0, .1, -8); s.receiveShadow = true; s.renderOrder = 2; const firme = new T.Group(); firme.add(s);
    // lâmpadas do varal: acendem uma por uma
    const L = h.lampadas, inst = new T.InstancedMesh(new T.SphereGeometry(.24, 10, 8), new T.MeshBasicMaterial({ toneMapped: false }), L.length), mt = new T.Matrix4(); L.forEach((p, i) => { mt.makeTranslation(...p); inst.setMatrixAt(i, mt); inst.setColorAt(i, new T.Color('#6b6250')); }); inst.frustumCulled = false; grupo.add(inst);
    const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'), gr = q.createRadialGradient(32, 32, 1, 32, 32, 31); gr.addColorStop(0, 'rgba(255,214,140,1)'); gr.addColorStop(.18, 'rgba(255,186,96,.55)'); gr.addColorStop(.5, 'rgba(255,150,60,.12)'); gr.addColorStop(1, 'rgba(255,140,50,0)'); q.fillStyle = gr; q.fillRect(0, 0, 64, 64);
    const globos = nome === 'portao' ? [[-8, 13, -12], [8, 13, -12]] : [], postes = nome === 'portao' ? [[7.9, 21.6, -6.9]] : h.postes || [], pts = new T.BufferGeometry(), todos = [...L, ...globos, ...postes], pp = new Float32Array(todos.flat()), cc = new Float32Array(todos.length * 3); pts.setAttribute('position', new T.BufferAttribute(pp, 3)); pts.setAttribute('color', new T.BufferAttribute(cc, 3));
    const halo = new T.Points(pts, new T.PointsMaterial({ size: 3.4, map: (texHalo ||= new T.CanvasTexture(c)), vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); halo.frustumCulled = false; halo.renderOrder = 5; grupo.add(halo);
    const quente = [new T.PointLight('#ffb765', 0, 46, 1.3), new T.PointLight('#ffb765', 0, 40, 1.3)]; quente[0].position.set(...LZ[0]); quente[1].position.set(...LZ[1]); const rua = new T.PointLight('#ff9a4c', 420, 60, 1.6); rua.position.set(...LZ[2]); firme.add(...quente, rua);
    grupo.userData = { firme, nG: globos.length, nP: postes.length, texs: ['chao1', 'chao2', 'fixo'].flatMap(k => [pre + k + '-a', pre + k + '-b']), inst, halo, cc, L, quente, rua, ordem: L.map((_, i) => ((i * 7919) % L.length) / L.length) };
  }

  /* ---------- peles ---------- */
  // que desenho cada peça veste. Nome, forma e com quem ela mora decidem; o que não está aqui ganha a pele geral (tinta, madeira, ferro…)
  const irma = (i, n) => i.pai && i.pai.filhos.some(z => (z.Name || z.nome) === n), mora = (i, re) => i.pai && re.test(i.pai.Name || i.pai.nome || '');
  const VESTE = [[/^Pilar[ED]$/, 'Block', 'pilar'], [/^Barra$/, 'Block', 'barra'], [/^Placa$/, 'Block', 'placa', i => !irma(i, 'Quadro')], [/^Corpo$/, 'Block', 'cavalo', i => mora(i, /^Cavalo/)], [/^Base$/, 'Cylinder', 'giro-base', i => irma(i, 'Teto')], [/^Teto$/, 'Cylinder', 'giro-teto'], [/^Eixo$/, 'Cylinder', 'giro-eixo', i => irma(i, 'Teto')],
    [/^Quadro$/, 'Block', 'quadro'], [/^(Luz\d+|Lampada|Vermelha|Amarela|Azul)$/, 'Ball', 'lampada', i => !mora(i, /^Poste/)], [/^Haste$/, 'Block', 'poste'], [/^Painel$/, 'Block', 'painel'], [/^Presente$/, 'Block', 'presente'], [/^Alvo\d*$/, 'Cylinder', 'alvo'], [/^Urso$/, 'Ball', 'urso'], [/^Medalha$/, 'Cylinder', 'medalha'], [/^Moeda\d*$/, 'Cylinder', 'moeda'],
    [/^Cabine\d+$/, 'Block', 'cabine'], [/^Banco\d+$/, 'Block', 'banco'], [/^Balao$/, 'Ball', 'balao'], [/^Vagao\d*$/, 'Block', 'vagao'], [/^Motor$/, 'Block', 'motor'], [/^Trilho$/, 'Block', 'trilho'], [/^Carro$/, 'Block', 'carro'], [/^Botao$/, 'Block', 'botao'], [/^Sino$/, 'Block', 'sino'], [/^Turbo$/, 'Block', 'turbo'],
    [/^Fantasma$/, 'Block', 'fantasma'], [/^Chave$/, 'Block', 'chave'], [/^Espinhos$/, 'Block', 'espinhos'], [/^Tocha$/, 'Block', 'tocha'], [/^Porta$/, 'Block', 'porta']];
  const SOME = [[/^(Pescoco|Cabeca|Sela|Vara|Pata)$/, i => mora(i, /^Cavalo/), 'cavalo'], [/^UrsoCabeca$/, i => irma(i, 'Urso'), 'urso'], [/^(Chamine|Farol)$/, i => irma(i, 'Motor'), 'motor'], [/^Ponta$/, i => irma(i, 'Teto'), 'giro-teto'], [/^Fita$/, i => irma(i, 'Presente'), 'presente'], [/^Banco$/, i => irma(i, 'Carro'), 'carro'], [/^(Piso|Parede[ED])$/, () => nome === 'tunel', 'tocha']];
  const LISO = { Plastic: 1, SmoothPlastic: 1, Neon: 1, Metal: 1, Wood: 1 }, QUASE = { pilar: .86, cavalo: .4, lampada: .18, moeda: .35, balao: .22, urso: .95, fantasma: .9, carro: .3, presente: .35, porta: .8, quadro: .75 };
  function peleDe(i) {
    const nm = i.Name || i.nome, f = i.props.Shape || 'Block';
    for (const [re, forma, k, se] of VESTE) if (forma === f && re.test(nm) && malhasH[k] && i.props.Material in LISO && (!se || se(i))) return k;
    for (const [re, se, k] of SOME) if (re.test(nm) && malhasH[k] && se(i)) return 'some';
    return null;
  }
  const LUZ_P = '#include <emissivemap_fragment>';
  function materialPele(k) {
    const m = new T.MeshStandardMaterial({ map: tex(k + '-k', true), normalMap: tex(k + '-n'), roughness: QUASE[k] || .55, metalness: 0 }), un = { mapaW: { value: tex(k + '-w', true) }, brilho: { value: 0 } }; m.userData.un = un; m.normalScale.set(1.1, 1.1); if (k === 'giro-teto' || k === 'porta' || k === 'vagao') m.side = T.DoubleSide;
    m.onBeforeCompile = s => { Object.assign(s.uniforms, un); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D mapaW;uniform float brilho;vec3 tintaP;').replace('#include <map_fragment>', 'vec3 kP=texture2D(map,vMapUv).rgb,wP=max(texture2D(mapaW,vMapUv).rgb-kP,vec3(0.));tintaP=wP*diffuseColor.rgb;diffuseColor.rgb=kP+tintaP;').replace(LUZ_P, 'totalEmissiveRadiance+=tintaP*brilho;'); };
    m.customProgramCacheKey = () => 'pele'; return m;
  }
  /* pele geral: qualquer peça do jogo vira tábua pintada, ferro, tijolo, pedra ou espelho, com quina gasta e chanfrada. Tudo na conta do desenho, sem malha nova */
  const GERAL = { Plastic: 0, SmoothPlastic: 0, Wood: 1, WoodPlanks: 1, Metal: 2, DiamondPlate: 2, CorrodedMetal: 2, Brick: 3, Cobblestone: 3, Slate: 4, Concrete: 4, Marble: 4, Granite: 4, Pebble: 4, Sand: 4, Grass: 4, Glass: 5, Fabric: 6 };
  const VAR = 'uniform vec3 esc;varying vec3 vPl,vNl,vEx,vEy,vEz;', CHAVE_G = () => 'geral';
  const CORPO_G = `
    vec3 aN=abs(vNl),dA,dB;vec2 q,me;float sA=1.;
    if(aN.y>aN.x&&aN.y>aN.z){q=vPl.xz;me=esc.xz*.5;dA=vEx;dB=vEz;}else if(aN.x>aN.z){q=vPl.zy;me=esc.zy*.5;dA=vEz;dB=vEy;}else{q=vPl.xy;me=esc.xy*.5;dA=vEx;dB=vEy;}
    bool emPe=me.y>me.x;if(emPe&&tipo!=3.){q=q.yx;me=me.yx;vec3 t=dA;dA=dB;dB=t;}
    vec2 bo=me-abs(q);float borda=cubo>.5?min(bo.x,bo.y):9.;vec2 qs=q+semente;
    vec3 r1=texture2D(ruidoT,qs*.055).rgb,r2=texture2D(ruidoT,qs*vec2(.04,.13)).rgb,r3=texture2D(ruidoT,qs*.31).rgb;
    float sulco=1.,alt=0.,gasta=0.;vec3 corP=diffuseColor.rgb;float fio=max(.012,fwidth(q.y)*.8);
    if(tipo<.5||tipo==1.){float n=me.y>1.1?max(1.,floor(me.y*2./1.35+.5)):1.,w=me.y*2./n,f=(q.y+me.y)/w,k=floor(f);f=fract(f);if(n>1.){float d=min(f,1.-f)*w;sulco=smoothstep(.0,.05+fio,d);r2=texture2D(ruidoT,(qs+vec2(k*3.7,k*1.3))*vec2(.04,.13)).rgb;corP*=.93+.14*fract(sin(k*12.9+semente)*437.5);}}
    vec3 lenha=mix(vec3(.105,.058,.03),vec3(.33,.2,.115),r2.g);
    if(tipo<.5){float pe=1.-smoothstep(0.,.32,borda);gasta=smoothstep(.85,.88,r1.r*.72+r3.b*.28+pe*.17+(1.-sulco)*.12);corP=mix(corP*(.84+.26*r1.b),lenha,gasta);corP*=mix(.78,1.,smoothstep(.1,.5,r2.g));alt=-gasta*.5+r2.g*.18;}
    else if(tipo==1.){corP=mix(corP*.55,corP*1.25,r2.g)*(.8+.35*r1.b);corP=mix(corP,corP*.45,smoothstep(.86,.95,r2.g*.5+r1.r*.5));alt=r2.g*.5;}
    else if(tipo==2.){gasta=smoothstep(.83,.87,r1.r*.75+r3.b*.25+(1.-smoothstep(0.,.25,borda))*.14);corP=mix(corP*(.85+.25*r1.b),mix(vec3(.10,.045,.025),vec3(.30,.13,.05),r3.b),gasta);alt=-gasta*.4+r3.b*.1;}
    else if(tipo==3.){vec2 t=vec2(1.7,.72);float l=floor(q.y/t.y);vec2 b=vec2(q.x/t.x+mod(l,2.)*.5,q.y/t.y),c=floor(b);b=fract(b);vec2 d=min(b,1.-b)*t;float j=smoothstep(.03,.075+fio,min(d.x,d.y));float h=fract(sin(dot(c,vec2(12.98,78.23)))*43758.5);corP=mix(corP*.42+.03,corP*(.62+.6*h)*(.8+.4*r3.r),j);sulco=.55+.45*j;alt=j*.9+r3.b*.35;}
    else if(tipo==4.){vec2 t=vec2(3.4,3.4);float l=floor(q.y/t.y);vec2 b=vec2(q.x/t.x+mod(l,2.)*.5,q.y/t.y),c=floor(b);b=fract(b);vec2 d=min(b,1.-b)*t;float j=smoothstep(.02,.09+fio,min(d.x,d.y));float h=fract(sin(dot(c,vec2(12.98,78.23)))*43758.5);corP=mix(corP*.35,corP*(.78+.34*h)*(.7+.55*r3.b),j);corP=mix(corP,corP*.6,smoothstep(.55,.9,r1.r));sulco=.6+.4*j;alt=j*.8+r3.r*.5;}
    else if(tipo==6.){corP*=.82+.3*r1.b;corP=mix(corP,vec3(.09,.07,.05),smoothstep(.7,1.,r1.r)*.45);alt=r3.b*.1;}
    else if(tipo==8.){corP*=.75+.35*r1.b;corP+=vec3(.035)*smoothstep(.45,.9,r2.g)*smoothstep(.3,.9,r1.r);alt=r3.b*.05;}
    float moldura=0.;vec3 brilhaG=vec3(0.);
    if(tipo==5.){moldura=1.-smoothstep(.26,.28,borda);vec3 rf=inverseTransformDirection(reflect(normalize(-vViewPosition),normalize(vNormal)),viewMatrix);rf.y=abs(rf.y)*.8+.04;rf=normalize(rf);float la=asin(clamp(rf.y,-1.,1.)),lo=atan(rf.x,-rf.z);vec2 uvR=vec2(lo/6.2831853+.5,clamp(1.-(la+.20944)/1.46608,.004,.996));vec3 rx=mix(textureLod(ceuA,uvR,1.5).rgb,textureLod(ceuB,uvR,1.5).rgb,aceso);brilhaG=rx*mix(vec3(1.),diffuseColor.rgb*1.5,.55)*.85*(1.-moldura);corP=mix(vec3(.015),mix(vec3(.55,.33,.08),vec3(.8,.55,.2),r2.g),moldura);corP=mix(corP,vec3(.12,.07,.03),moldura*smoothstep(.75,.8,r1.r));diffuseColor.a=1.;alt=moldura*.5;}
    if(tipo==7.){vec2 fl=vec2(hora*.02,hora*.013);float a=texture2D(ruidoT,q*.045+fl).r,b=texture2D(ruidoT,q*.09-fl.yx*1.4).b;float v=a*.6+b*.4;float quente=smoothstep(.62,.36,v);corP=vec3(.05,.02,.015);brilhaG=mix(vec3(0.),mix(diffuseColor.rgb*1.1,vec3(1.,.72,.22),smoothstep(.45,.2,v)),quente)*1.7;alt=v;}
    corP*=mix(.45,1.,sulco)*.86;diffuseColor.rgb=corP;`;
  const NORMAL_G = `
    if(cubo>.5){float bz=min(.16,min(me.x,me.y)*.5);vec2 kk=1.-smoothstep(vec2(0.),vec2(bz),bo);kk*=kk;normal=normalize(normal+(dA*sign(q.x)*kk.x+dB*sign(q.y)*kk.y)*.85);}
    {vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1b=cross(sy,normal),r2b=cross(normal,sx);float de=dot(sx,r1b);vec3 gr=sign(de)*(dFdx(alt)*r1b+dFdy(alt)*r2b)*.09;normal=normalize(abs(de)*normal-gr);}`;
  function vesteGeral(m, i) {
    const mt = m.material; if (!mt || Array.isArray(mt) || !mt.isMeshStandardMaterial) return; let un = mt.userData.un;
    if (!un) {
      const nm = i.Name || i.nome, M = i.props.Material; let tipo = GERAL[M]; if (/^Toldo/.test(nm) || nm === 'Fita') tipo = 6; if (nm === 'Lava' && M === 'Neon') tipo = 7; if (nm === 'Placa' && irma(i, 'Quadro')) tipo = 8; if (M === 'Neon' && tipo !== 7) { mt.emissiveIntensity = 1.1; mt.userData.un = { esc: { value: new T.Vector3() } }; return; } if (tipo === undefined) tipo = 0;
      un = mt.userData.un = { esc: { value: new T.Vector3() }, tipo: { value: tipo }, cubo: { value: (i.props.Shape || 'Block') === 'Block' ? 1 : 0 }, semente: { value: (String(i.id).split('').reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7) / 997) * 13 }, ruidoT: { value: tex('comum-ruido') }, ceuA: { value: tex('fundo-a') }, ceuB: { value: tex('fundo-b') }, aceso: U.aceso, hora: U.hora };
      if (mt.map) { mt.map.dispose(); mt.map = null; } mt.metalness = 0; mt.roughness = [.55, .8, .5, .9, .85, .12, .9, .8, .9][tipo]; if (tipo === 5) { mt.transparent = false; mt.opacity = 1; mt.depthWrite = true; } else if (tipo === 7) mt.emissive.set(0);
      mt.onBeforeCompile = s => { Object.assign(s.uniforms, un);
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VAR).replace('#include <begin_vertex>', '#include <begin_vertex>\nvPl=position*esc;vNl=normal;vEx=normalize(mat3(modelViewMatrix)*vec3(1.,0.,0.));vEy=normalize(mat3(modelViewMatrix)*vec3(0.,1.,0.));vEz=normalize(mat3(modelViewMatrix)*vec3(0.,0.,1.));');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + VAR + 'uniform sampler2D ruidoT,ceuA,ceuB;uniform float tipo,cubo,semente,aceso,hora;').replace('#include <map_fragment>', CORPO_G).replace('#include <normal_fragment_maps>', NORMAL_G).replace(LUZ_P, 'totalEmissiveRadiance+=brilhaG;'); };
      mt.customProgramCacheKey = CHAVE_G; mt.needsUpdate = true;
    }
    un.esc.value.copy(m.scale);
  }
  // letreiro pintado à mão (ou a giz, no quadro), no tamanho da placa e sem esticar a letra
  function pinta(p, txt, cor, larg, altu, giz) {
    const ch = [txt, cor, larg.toFixed(1), altu.toFixed(1)].join('|'); if (p.txt === ch) return; p.txt = ch; const W = 1536, H = Math.max(64, Math.round(W * altu / larg));
    if (!p.letras) { p.c = document.createElement('canvas'); p.t = new T.CanvasTexture(p.c); p.t.colorSpace = T.SRGBColorSpace; p.t.anisotropy = 4; p.letras = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshStandardMaterial({ map: p.t, transparent: true, roughness: giz ? .95 : .6, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false, emissive: '#ffffff', emissiveMap: p.t, emissiveIntensity: giz ? .28 : .10 })); p.letras.receiveShadow = true; p.g.add(p.letras); }
    if (p.c.width !== W || p.c.height !== H) { p.c.width = W; p.c.height = H; p.t.dispose(); }
    p.letras.scale.set(larg, altu, 1); p.letras.visible = !!txt.trim(); const g = p.c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); if (!txt.trim()) { p.t.needsUpdate = true; return; }
    const pal = txt.trim().split(/\s+/), corta = n => { if (n === 1 || pal.length < n) return [pal.join(' ')]; const alvoL = txt.length / n, L = ['']; for (const w of pal) { const a = L[L.length - 1]; if (a && L.length < n && a.length + w.length / 2 > alvoL) L.push(w); else L[L.length - 1] = a ? a + ' ' + w : w; } return L; };
    const mede = L => { g.font = '100px Letreiro, Impact, sans-serif'; return Math.min(H * .84 / (L.length * .98), W * .94 / Math.max(...L.map(l => g.measureText(l).width / 100))); };
    const op = [corta(1), corta(2), corta(3)].map(L => [L, mede(L)]).sort((a, b) => b[1] - a[1])[0], L = op[0], tam = Math.min(op[1], giz ? H * .56 : H * .9); g.font = `${tam}px Letreiro, Impact, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
    L.forEach((l, k) => { const y = H / 2 + (k - (L.length - 1) / 2) * tam * .98 + tam * .355, x = W / 2;
      if (!giz) { for (let i = 14; i > 0; i--) { g.fillStyle = '#1b1512'; g.fillText(l, x + i * tam / 400, y + i * tam / 400); } g.lineWidth = tam * .035; g.strokeStyle = '#1b1512'; g.strokeText(l, x, y); }
      g.fillStyle = cor; g.fillText(l, x, y); if (!giz) { g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(176,60,34,.85)'; g.beginPath(); g.rect(0, y - tam * .30, W, tam * .055); g.fill(); g.restore(); } });
    let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; g.globalCompositeOperation = 'destination-out';
    if (giz) for (let i = 0; i < 2600; i++) { g.globalAlpha = .12 + r() * .4; g.fillRect(r() * W, r() * H, 2 + r() * 22, 1 + r() * 2); } else for (let i = 0; i < 700; i++) { g.globalAlpha = .2 + r() * .6; const w = r() * r() * 9; g.beginPath(); g.ellipse(r() * W, r() * H, w * .5, w * (1 + r()), 0, 0, 7); g.fill(); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; p.t.needsUpdate = true;
  }
  const escuta = (z, sim) => { for (const c of z.children) if (c.isSprite) c.visible = !sim; };
  function letreiro(p, m, i, giz) { const f = i.filhos.find(z => z.ClassName === 'BillboardText'); escuta(m, true); const S = m.scale; pinta(p, f && f.props.Enabled !== false ? String(f.props.Text) : '', f ? f.props.TextColor3 : '#ffffff', S.x * .945, S.y * .873, giz); if (p.letras) p.letras.position.z = S.z / 2 * (giz ? 1 : .62) + (giz ? .03 : -.005); }
  function auraNeon(p, i, r) { if (!texHalo) return; const on = i.props.Material === 'Neon'; if (on && !p.aura) { p.aura = new T.Sprite(new T.SpriteMaterial({ map: texHalo, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, opacity: .8 })); p.g.add(p.aura); } if (p.aura) { p.aura.visible = on; p.aura.scale.setScalar(r * 3.2); p.aura.material.color.set(i.props.Color).lerp(MORNA, .5); } }
  function solta(p, m) { peleG.remove(p.g); if (p.mat) p.mat.dispose(); if (p.letras) { p.letras.material.dispose(); p.letras.geometry.dispose(); } if (p.aura) p.aura.material.dispose(); if (p.postes) p.postes.forEach(x => x.geometry.dispose()); if (p.t) p.t.dispose(); peles.delete(m); }
  // placa solta no meio do nada ganha dois postes (ou duas correntes, no túnel)
  let ferroP = null; const PRESA = /^(PlacaPe[ED]|PilarE|Balcao|Pe)$/;
  function suspende(p, m, i) {
    const baixo = m.position.y - m.scale.y / 2; if (p.postes === undefined) p.postes = nome === 'portao' || baixo < 1 || (i.pai && i.pai.filhos.some(z => PRESA.test(z.Name || z.nome))) ? null : [-1, 1].map(() => { ferroP ||= new T.MeshStandardMaterial({ color: '#39423f', roughness: .6 }); const x = new T.Mesh(new T.CylinderGeometry(.5, .5, 1, 10), ferroP); x.castShadow = true; p.g.add(x); return x; });
    if (p.postes) p.postes.forEach((x, n) => { const teto = nome === 'tunel', L = teto ? 12.6 - m.position.y : m.position.y + m.scale.y * .3; x.scale.set(teto ? .1 : .34, Math.max(.1, L), teto ? .1 : .34); x.position.set((n ? 1 : -1) * m.scale.x * .4, teto ? L / 2 : m.scale.y * .3 - L / 2, -m.scale.z * .5 - .1); });
  }
  // roda-gigante: os raios e o aro ligam o eixo às cabines onde a pessoa puser cada uma
  let raios = null;
  function armaRoda() {
    let eixo = null; const cab = []; for (const [i, m] of ctx.malhas) { const n = i.Name || i.nome; if (n === 'Eixo' && i.props.Shape === 'Ball') eixo = m; else if (/^Cabine\d+$/.test(n)) cab.push(m); }
    if (raios) raios.visible = false; if (!eixo || !cab.length) return;
    if (!raios) { raios = new T.InstancedMesh(new T.CylinderGeometry(.09, .09, 1, 6), new T.MeshStandardMaterial({ color: '#c9b98e', roughness: .6 }), 80); raios.castShadow = true; raios.frustumCulled = false; }
    if (raios.parent !== peleG) peleG.add(raios); let n = 0; const A = new T.Vector3(), B = new T.Vector3(), D = new T.Vector3(), Y = new T.Vector3(0, 1, 0), Q = new T.Quaternion(), M = new T.Matrix4(), liga = (a, b, dz, g) => { A.copy(a); B.copy(b); A.z = B.z = eixo.position.z + dz; D.subVectors(B, A); const L = D.length(); if (L < .3 || n >= 80) return; Q.setFromUnitVectors(Y, D.divideScalar(L)); raios.setMatrixAt(n++, M.compose(A.add(B).multiplyScalar(.5), Q, new T.Vector3(g, L, g))); };
    const topo = cab.filter(m => Math.abs(m.position.z - eixo.position.z) < 1.5).map(m => new T.Vector3(m.position.x, m.position.y + 1.9 * m.scale.y / 2.4, 0)), ang = v => Math.atan2(v.y - eixo.position.y, v.x - eixo.position.x); topo.sort((a, b) => ang(a) - ang(b));
    topo.forEach((v, i) => { for (const dz of [-1.5, 1.5]) { liga(eixo.position, v, dz, 1); const w = topo[(i + 1) % topo.length]; let d = Math.abs(ang(w) - ang(v)); if (d > Math.PI) d = Math.PI * 2 - d; if (topo.length > 1 && d < .7) liga(v, w, dz, 1.5); } });
    raios.count = n; raios.instanceMatrix.needsUpdate = true; raios.visible = n > 0;
  }
  function veste() {
    armaRoda();
    MORNA ||= new T.Color('#ffcf7a');
    for (const [i, m] of ctx.malhas) {
      const k = peleDe(i); let p = peles.get(m);
      if (p && p.k !== k) { solta(p, m); p = null; }
      if (k === 'some') { if (m.material) m.material.visible = false; m.castShadow = false; continue; }
      if (!k) {
        if (m.material) { m.material.visible = true; vesteGeral(m, i); }
        const lousa = (i.Name || i.nome) === 'Placa' && irma(i, 'Quadro'), bola = i.props.Material === 'Neon' && i.props.Shape === 'Ball';
        if (lousa || bola) { if (!p) { p = { g: new T.Group(), k: null }; peleG.add(p.g); peles.set(m, p); } p.vivo = vez; p.g.position.copy(m.position); p.g.quaternion.copy(m.quaternion); p.g.visible = m.visible; if (lousa) letreiro(p, m, i, true); else auraNeon(p, i, m.scale.x); }
        continue;
      }
      if (!p) { p = { g: new T.Group(), mat: materialPele(k), k }; p.m = new T.Mesh(geo(k), p.mat); p.m.castShadow = p.m.receiveShadow = true; p.g.add(p.m); peleG.add(p.g); peles.set(m, p); }
      p.vivo = vez; if (m.material) m.material.visible = false; p.g.visible = m.visible; const t = malhasH[k].tam;
      p.g.position.copy(m.position); p.g.quaternion.copy(m.quaternion); p.m.scale.set(m.scale.x / t[0], m.scale.y / t[1], m.scale.z / t[2]);
      p.mat.color.set(i.props.Color); p.mat.userData.un.brilho.value = i.props.Material === 'Neon' ? (k === 'moeda' || k === 'chave' ? .35 : 1.5) : 0;
      if (i.props.Material === 'Neon' && (k === 'lampada' || k === 'urso' || k === 'vagao')) { const c = p.mat.color, sat = Math.max(c.r, c.g, c.b) - Math.min(c.r, c.g, c.b); if (sat < .2) c.lerp(MORNA, k === 'lampada' ? .9 : .5); if (k !== 'lampada') p.mat.userData.un.brilho.value = .9; }
      const tr = i.props.Transparency || 0; if (p.mat.transparent !== tr > 0) { p.mat.transparent = tr > 0; p.mat.needsUpdate = true; } p.mat.opacity = 1 - tr;
      if (k === 'placa') { letreiro(p, m, i, false); suspende(p, m, i); } else if (k === 'lampada' || k === 'tocha') auraNeon(p, i, Math.max(m.scale.x, m.scale.y));
      if (k === 'tocha') p.mat.userData.un.brilho.value *= .85 + .15 * Math.sin(U.hora.value * 11 + m.position.z);
    }
    for (const [m, p] of peles) if (p.vivo !== vez) solta(p, m);
  }
  let vez = 0, MORNA = null;
  function quadro(eu) { if (ctx !== eu) return; quadroUm(eu); requestAnimationFrame(() => quadro(eu)); }
  // PC fraco: mede o tempo entre quadros e, se ficar lento, baixa a resolução aos poucos e simplifica a sombra (nunca sobe de volta, para não piscar)
  const NIVEIS = [1, .8, .62, .5]; let nivel = 0, base = 0, soma = 0, conta = 0;
  function aplica(n) { nivel = Math.max(0, Math.min(NIVEIS.length - 1, n | 0)); if (!pintor) return; base ||= Math.min(pintor.getPixelRatio(), 2); pintor.setPixelRatio(Math.max(.5, base * NIVEIS[nivel])); if (nivel >= 2 && ctx) { ctx.sol.shadow.mapSize.set(768, 768); if (ctx.sol.shadow.map) { ctx.sol.shadow.map.dispose(); ctx.sol.shadow.map = null; } } }
  function mede(ms) { if (ms > 600 || document.hidden) return; soma += ms; if (++conta < 45) return; const m = soma / conta; soma = conta = 0; if (m > 27 && nivel < NIVEIS.length - 1) { aplica(nivel + (m > 60 ? 2 : 1)); parent.postMessage({ de: 'palco', tipo: 'ritmo', nivel }, '*'); } }
  function quadroUm(eu) {
    mede(performance.now() - desde); vez++; const agora = performance.now(), dt = Math.min(.1, (agora - desde) / 1000); desde = agora; U.hora.value += dt;
    u += Math.sign(alvo - u) * Math.min(Math.abs(alvo - u), dt * .8); const g = grupo.userData, falha = alvo > u ? (Math.sin(agora * .05) * Math.sin(agora * .031) > .35 ? .72 : 1) : 1; U.aceso.value = u * u * (3 - 2 * u) * falha;
    const cor = new T.Color(), ap = new T.Color('#6b6250'), ac = new T.Color('#fff0c4'); g.L.forEach((_, i) => { const v = Math.max(0, Math.min(1, (u - g.ordem[i] * .85) / .12)); cor.copy(ap).lerp(ac, v); g.inst.setColorAt(i, cor); g.cc[i * 3] = v * .62; g.cc[i * 3 + 1] = v * .55; g.cc[i * 3 + 2] = v * .46; }); g.inst.instanceColor.needsUpdate = true;
    let n = g.L.length; for (let e = 0; e < 3; e++) { for (let q = 0; q < g.nG; q++) g.cc[(n + q) * 3 + e] = u * [.9, .78, .6][e]; for (let q = 0; q < g.nP; q++) g.cc[(n + g.nG + q) * 3 + e] = (nome === 'portao' ? [1.3, .9, .55] : [.75, .5, .26])[e]; } g.halo.geometry.attributes.color.needsUpdate = true;
    g.quente.forEach(l => { l.intensity = (nome === 'tunel' ? 70 : 105) * U.aceso.value; }); g.rua.intensity = nome === 'tunel' ? 90 : nome === 'praca' ? 260 : 420;
    const { sol, hemi, amb, cena } = ctx; cena.fog = null; sol.color.set('#b7cdec'); sol.intensity = 1.5; (sol.userData.dir ||= new T.Vector3()).set(-.32, .74, .60).normalize(); hemi.color.set('#8f9ac8'); hemi.groundColor.set('#6b4a3a'); hemi.intensity = 1.15; amb.intensity = .25; amb.color.set('#c99a86');
    if (nome === 'tunel') { sol.color.set('#8f86c8'); sol.intensity = .5; sol.userData.dir.set(-.15, .95, .3).normalize(); hemi.color.set('#6f66a8'); hemi.groundColor.set('#3a3a34'); hemi.intensity = .75; amb.intensity = .15; }
    for (const [i, m] of ctx.malhas) if (/^Bola[ED]$/.test(i.Name || i.nome) && i.props.Material !== 'Neon' && m.material && m.material.emissive) { m.material.emissive.set('#ffc777'); m.material.emissiveIntensity = 1.25 * u; m.castShadow = false; }
    veste();
  }
  // chamado pelo motor quando a cena nova fica pronta
  window.__cenario = c => {
    if (!tem.has('portao') || !nome || !tem.has(nome)) { ctx = null; return; } T = c.THREE; if (!peleG) peleG = new T.Group(); [...peles].forEach(([m, p]) => solta(p, m));
    if (!grupos[nome]) { monta(nome); grupos[nome] = grupo; } else grupo = grupos[nome];
    for (const [n, g] of Object.entries(grupos)) if (n !== nome) for (const k of g.userData.texs) if (texs[k]) texs[k].dispose(); // só o cenário em uso fica na placa de vídeo
    const cz = CENTRO[nome] || 0, a = volta * Math.PI / 2; grupo.rotation.y = a; grupo.position.set(-Math.sin(a) * cz, 0, cz - Math.cos(a) * cz);
    ctx = c; c.cena.add(grupo, grupo.userData.firme, peleG); c.cena.background = null;
    const k = c.sol.shadow.camera; k.left = k.bottom = -34; k.right = k.top = 34; k.updateProjectionMatrix(); c.sol.shadow.mapSize.set(1536, 1536); c.sol.shadow.bias = -.0008; c.sol.shadow.normalBias = .04; desde = performance.now(); quadro(c);
    // o primeiro quadro é o mais pesado: desenha agora, antes do código da pessoa começar, para nenhum wait passar despercebido
    soma = conta = 0; aplica(nivel); try { grupo.userData.texs.forEach(t => c.renderer.initTexture(tex(t))); c.renderer.render(c.cena, c.camera); const gl = c.renderer.getContext(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); } catch (e) { console.warn('aquecer', e); } desde = performance.now();
  };
  // foto da cena com outra câmera (cartões do mapa e capa, feitos por estudio/provas/mapa.mjs)
  function foto(w, h, de, para, fov, luz) { u = alvo = luz; const t = pintor.getSize(new T.Vector2()), pr = pintor.getPixelRatio(), cam = new T.PerspectiveCamera(fov, w / h, .1, 3000); cam.position.set(...de); cam.lookAt(...para); const eu = ctx; quadroUm(eu); pintor.setPixelRatio(1); pintor.setSize(w, h, false); pintor.render(eu.cena, cam); const d = pintor.domElement.toDataURL('image/png'); pintor.setPixelRatio(pr); pintor.setSize(t.x, t.y, false); return d; }
  return { recebe, foto, set nivel(n) { if (n > nivel) nivel = n; }, usa(n, luz, v = 0) { nome = n || ''; volta = v; u = alvo = Math.max(0, Math.min(1, luz || 0)); }, acende(v = 1) { alvo = v; }, tem: n => tem.has(n), get pronto() { return tem.has('portao'); }, get estado() { return { u, alvo, nome, nivel, ritmo: conta && soma / conta, info: pintor && pintor.info.render }; } };
})();
