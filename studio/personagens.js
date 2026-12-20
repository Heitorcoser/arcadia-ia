/* =========================================================================
   ARCÁDIA STUDIO · personagens prontos (StarterCharacter e NPCs)
   Usado pelo Studio (para mostrar os NPCs no editor) e pelo motor dos jogos.
   - Aparência: avatar do jogador, personalizado (criador de personagem),
     monstro pronto (zumbi, esqueleto, robô...) ou um modelo 3D .fbx/.glb.
   - criar(THREE, props, op) devolve um objeto parecido com o do avatar:
     { grupo, aplicar(pose, dt, andando), dispose(), altura }
   ========================================================================= */
(function () {
  'use strict';
  const ASN = (window.ASN = window.ASN || {});

  const APARENCIAS = ['Avatar do jogador', 'Personalizado', 'Monstro', 'Modelo 3D (FBX)'];
  const COMPORTAMENTOS = ['Parado', 'Andar por aí', 'Seguir jogador', 'Atacar jogador', 'Fugir do jogador'];

  /* monstros prontos: configurações de avatar + detalhes extras */
  const MONSTROS = {
    'Zumbi': { av: { pele: '#7fb069', camisa: '#4d6b3c', calca: '#3b3f5c', sapato: '#2b2f3a', rosto: 'zumbi', corRosto: '#1d2a12', cabelo: 'curto', corCabelo: '#2f3b1f', corpo: 'normal' }, pose: 'zumbi', vel: 8 },
    'Esqueleto': { av: { pele: '#efeee2', camisa: '#efeee2', calca: '#e2e0cf', sapato: '#cfcdb9', rosto: 'caveira', corRosto: '#111111', cabelo: 'nenhum', corpo: 'magro' }, extra: 'costelas', vel: 14 },
    'Robô': { av: { pele: '#9aa3b2', camisa: '#5b6577', calca: '#3c4454', sapato: '#252a33', rosto: 'robo', corRosto: '#1b1f27', cabelo: 'nenhum', chapeu: 'nenhum', corpo: 'forte' }, extra: 'antena', metal: true, vel: 12 },
    'Demônio': { av: { pele: '#c0262d', camisa: '#2a0b0b', calca: '#1a0606', sapato: '#0d0303', rosto: 'monstro', corRosto: '#0d0303', cabelo: 'nenhum', chapeu: 'chifres', corChapeu: '#1a1a1a', corpo: 'forte' }, extra: 'rabo', vel: 16 },
    'Golem': { av: { pele: '#7d7f86', camisa: '#6b6d74', calca: '#5c5e65', sapato: '#45474d', rosto: 'brilho', corRosto: '#111111', cabelo: 'nenhum', corpo: 'forte' }, escala: 1.5, extra: 'pedras', vel: 7 },
    'Fantasma': { av: { pele: '#f4f6ff', camisa: '#f4f6ff', calca: '#f4f6ff', sapato: '#f4f6ff', rosto: 'surpreso', corRosto: '#1b1b2a', cabelo: 'nenhum', corpo: 'normal' }, fantasma: true, vel: 10 },
    'Alien': { av: { pele: '#8ee6a8', camisa: '#3b2f6b', calca: '#2a2150', sapato: '#17122e', rosto: 'alien', corRosto: '#0b0b12', cabelo: 'nenhum', cabeca: 'grande', corpo: 'magro' }, extra: 'antenas', vel: 14 },
    'Aranha gigante': { aranha: true, cor: '#2b1f2a', escala: 1.2, vel: 18 },
    'Slime': { slime: true, cor: '#4ade80', vel: 9 },
    'Floppa': { floppa: true, cor: '#c99a6b', vel: 14 },
  };
  const NOMES_MONSTROS = Object.keys(MONSTROS);

  const lerJson = s => { try { return s ? (typeof s === 'string' ? JSON.parse(s) : s) : null; } catch (e) { return null; } };
  // config de avatar a partir das propriedades de um NPC / StarterCharacter
  function avatarDe(props, avJogador) {
    const ap = props.Aparencia;
    if (ap === 'Personalizado') return lerJson(props.Avatar) || avJogador || null;
    if (ap === 'Monstro') { const m = MONSTROS[props.Monstro] || MONSTROS.Zumbi; return m.av ? Object.assign({ nome: props.Monstro }, m.av) : null; }
    return avJogador || null;
  }

  /* carregador de modelos 3D (fbx, glb/gltf, obj) — em cache por endereço */
  const cacheModelos = new Map();
  function tipoModelo(url) {
    const m = /^data:([^;,]*)/.exec(url || '');
    const nome = m ? m[1] : String(url).split('?')[0].toLowerCase();
    if (/gltf|glb/.test(nome)) return 'glb';
    if (/obj/.test(nome) && !/fbx/.test(nome)) return 'obj';
    return 'fbx';
  }
  function carregarModelo(url) {
    if (!url) return Promise.reject(new Error('sem modelo'));
    if (cacheModelos.has(url)) return cacheModelos.get(url);
    const p = (async () => {
      const tipo = tipoModelo(url);
      if (tipo === 'glb') { const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js'); const g = await new GLTFLoader().loadAsync(url); return { obj: g.scene, clips: g.animations || [] }; }
      if (tipo === 'obj') { const { OBJLoader } = await import('three/addons/loaders/OBJLoader.js'); const o = await new OBJLoader().loadAsync(url); return { obj: o, clips: [] }; }
      const { FBXLoader } = await import('three/addons/loaders/FBXLoader.js'); const o = await new FBXLoader().loadAsync(url); return { obj: o, clips: o.animations || [] };
    })();
    cacheModelos.set(url, p); p.catch(() => cacheModelos.delete(url));
    return p;
  }
  async function clonarModelo(url) {
    const base = await carregarModelo(url);
    let obj;
    try { const { clone } = await import('three/addons/utils/SkeletonUtils.js'); obj = clone(base.obj); } catch (e) { obj = base.obj.clone(true); }
    return { obj, clips: base.clips };
  }

  /* ---------------- construir o visual ---------------- */
  function criar(THREE, props, op = {}) {
    props = props || {};
    const grupo = new THREE.Group(); grupo.name = 'Personagem';
    const extras = [], geos = [], mats = [];
    const mat = (cor, x) => { const m = new THREE.MeshStandardMaterial(Object.assign({ color: cor, roughness: 0.6 }, x || {})); mats.push(m); return m; };
    const peca = (geo, m) => { geos.push(geo); const me = new THREE.Mesh(geo, m); me.castShadow = true; return me; };
    const mon = props.Aparencia === 'Monstro' ? (MONSTROS[props.Monstro] || MONSTROS.Zumbi) : null;
    const escala = Math.max(0.1, +props.Escala || 1) * (mon && mon.escala ? mon.escala : 1);
    grupo.scale.setScalar(escala);
    let avatar = null, anim = null, tipo = 'avatar', t = 0;
    let fbx = null, mixer = null, acao = null, descartado = false;
    const pernas = [];

    if (props.Aparencia === 'Modelo 3D (FBX)') {
      tipo = 'fbx';
      // enquanto carrega (ou se não tiver arquivo) mostra um boneco cinza
      avatar = ASN.avatar.construir(THREE, { pele: '#9ca3af', camisa: '#6b7280', calca: '#4b5563', rosto: 'sorriso', cabelo: 'nenhum' });
      grupo.add(avatar.grupo); anim = ASN.avatar.animador({});
      if (props.ModeloFBX) clonarModelo(props.ModeloFBX).then(({ obj, clips }) => {
        if (descartado) return;
        // tamanho: deixa com ~5 studs de altura (igual ao avatar), pés no chão, de frente para -Z
        const b = new THREE.Box3().setFromObject(obj), tam = b.getSize(new THREE.Vector3());
        const k = 5 / Math.max(0.001, tam.y); obj.scale.multiplyScalar(k);
        const b2 = new THREE.Box3().setFromObject(obj), c = b2.getCenter(new THREE.Vector3());
        const casca = new THREE.Group(); obj.position.sub(new THREE.Vector3(c.x, b2.min.y, c.z)); casca.add(obj); casca.rotation.y = Math.PI;
        obj.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
        grupo.remove(avatar.grupo); avatar.dispose(); avatar = null; fbx = casca; grupo.add(casca);
        if (clips.length) { mixer = new THREE.AnimationMixer(obj); acao = mixer.clipAction(clips[0]); acao.play(); }
        op.aoCarregar && op.aoCarregar();
      }).catch(e => { op.aoErro && op.aoErro(e); });
    } else if (mon && mon.aranha) {
      tipo = 'aranha';
      const m = mat(mon.cor, { roughness: 0.5 });
      const corpo = peca(new THREE.SphereGeometry(1.3, 20, 14), m); corpo.scale.set(1, 0.7, 1.35); corpo.position.y = 1.6; grupo.add(corpo);
      const cab = peca(new THREE.SphereGeometry(0.8, 16, 12), m); cab.position.set(0, 1.5, -1.7); grupo.add(cab);
      const olho = mat('#ff2a2a', { emissive: '#ff0000', emissiveIntensity: 1.2 });
      for (const [x, y] of [[-0.3, 1.75], [0.3, 1.75], [-0.15, 1.95], [0.15, 1.95]]) { const o = peca(new THREE.SphereGeometry(0.12, 8, 6), olho); o.position.set(x, y, -2.4); grupo.add(o); }
      for (let i = 0; i < 8; i++) {
        const lado = i < 4 ? -1 : 1, k = i % 4;
        const j = new THREE.Group(); j.position.set(lado * 0.9, 1.6, -0.9 + k * 0.6); grupo.add(j);
        const a = peca(new THREE.CylinderGeometry(0.1, 0.12, 1.8, 6), m); a.rotation.z = lado * 1.0; a.position.set(lado * 0.75, 0.45, 0); j.add(a);
        const b = peca(new THREE.CylinderGeometry(0.06, 0.1, 2, 6), m); b.rotation.z = -lado * 0.5; b.position.set(lado * 1.9, -0.55, 0); j.add(b);
        pernas.push({ j, fase: (k % 2 ? Math.PI : 0) + (lado > 0 ? Math.PI : 0) });
      }
    } else if (mon && mon.floppa) {
      // Floppa quadrado: gato caracal de blocos, em quatro patas
      tipo = 'floppa';
      const pelo = mat(mon.cor, { roughness: 0.85 }), claro = mat('#e8cfa8', { roughness: 0.85 }), preto = mat('#1b1410'), rosa = mat('#d98b8b');
      const box = (w, h, d, m) => peca(new THREE.BoxGeometry(w, h, d), m);
      const corpo = box(2.4, 1.8, 3.6, pelo); corpo.position.y = 2.2; grupo.add(corpo); extras.push(corpo);
      const barriga = box(2.0, 0.2, 3.0, claro); barriga.position.y = 1.32; grupo.add(barriga);
      const cab = new THREE.Group(); cab.position.set(0, 3.3, -1.9); grupo.add(cab); extras.push(cab);
      const cabeca = box(2.2, 1.9, 1.9, pelo); cab.add(cabeca);
      const focinho = box(1.2, 0.8, 0.5, claro); focinho.position.set(0, -0.45, -1.1); cab.add(focinho);
      const nariz = box(0.4, 0.25, 0.12, rosa); nariz.position.set(0, -0.15, -1.38); cab.add(nariz);
      for (const sx of [-1, 1]) {
        const olho = box(0.36, 0.36, 0.1, preto); olho.position.set(sx * 0.5, 0.25, -0.97); cab.add(olho);
        const brilho = box(0.1, 0.1, 0.05, mat('#ffffff')); brilho.position.set(sx * 0.5 + 0.08, 0.33, -1.03); cab.add(brilho);
        const orelha = box(0.5, 1.2, 0.3, pelo); orelha.position.set(sx * 0.72, 1.45, 0.1); orelha.rotation.z = -sx * 0.18; cab.add(orelha);
        const tufo = box(0.36, 0.6, 0.32, preto); tufo.position.set(sx * 0.82, 2.25, 0.1); tufo.rotation.z = -sx * 0.18; cab.add(tufo);
        const fora = box(0.3, 0.8, 0.06, preto); fora.position.set(sx * 0.72, 1.4, 0.27); fora.rotation.z = -sx * 0.18; cab.add(fora);
      }
      for (const [x, z, f] of [[-0.75, -1.3, 0], [0.75, -1.3, Math.PI], [-0.75, 1.3, Math.PI], [0.75, 1.3, 0]]) {
        const j = new THREE.Group(); j.position.set(x, 1.4, z); grupo.add(j);
        const pata = box(0.7, 1.4, 0.7, pelo); pata.position.y = -0.7; j.add(pata);
        const pe = box(0.75, 0.25, 0.85, claro); pe.position.set(0, -1.3, -0.05); j.add(pe);
        pernas.push({ j, fase: f });
      }
      const rabo = box(0.4, 0.4, 1.4, pelo); rabo.position.set(0, 2.6, 2.3); rabo.rotation.x = -0.5; grupo.add(rabo); extras.push(rabo);
    } else if (mon && mon.slime) {
      tipo = 'slime';
      const m = mat(mon.cor, { transparent: true, opacity: 0.78, roughness: 0.15 });
      const corpo = peca(new THREE.SphereGeometry(1.6, 24, 16), m); corpo.position.y = 1.4; corpo.scale.y = 0.85; grupo.add(corpo); extras.push(corpo);
      const ol = mat('#111111');
      for (const x of [-0.5, 0.5]) { const o = peca(new THREE.SphereGeometry(0.22, 10, 8), ol); o.position.set(x, 1.8, -1.3); grupo.add(o); }
    } else {
      const av = avatarDe(props, op.avatarJogador);
      avatar = ASN.avatar.construir(THREE, av); grupo.add(avatar.grupo); anim = ASN.avatar.animador(av || {});
      if (mon) {
        const cab = avatar.juntas.cab, tronco = avatar.juntas.tronco;
        if (mon.extra === 'antena' && cab) { const h = peca(new THREE.CylinderGeometry(0.05, 0.05, 0.7, 6), mat('#cbd5e1', { metalness: 0.8 })); h.position.y = 1.55; cab.add(h); const b = peca(new THREE.SphereGeometry(0.14, 10, 8), mat('#ef4444', { emissive: '#ff2020', emissiveIntensity: 1 })); b.position.y = 1.95; cab.add(b); }
        if (mon.extra === 'antenas' && cab) for (const sx of [-1, 1]) { const h = peca(new THREE.CylinderGeometry(0.04, 0.04, 0.8, 6), mat('#3f9b5c')); h.position.set(sx * 0.4, 2, 0); h.rotation.z = -sx * 0.4; cab.add(h); const b = peca(new THREE.SphereGeometry(0.12, 10, 8), mat('#a3ffbf', { emissive: '#4cff8a', emissiveIntensity: 0.8 })); b.position.set(sx * 0.58, 2.4, 0); cab.add(b); }
        if (mon.extra === 'rabo' && tronco) { const r = peca(new THREE.ConeGeometry(0.12, 2.2, 8), mat('#8b1a1f')); r.position.set(0, 0.2, 0.9); r.rotation.x = -2.2; tronco.add(r); }
        if (mon.extra === 'costelas' && tronco) { const m = mat('#2a2a2a'); for (let i = 0; i < 3; i++) { const c = peca(new THREE.BoxGeometry(1.3, 0.12, 0.05), m); c.position.set(0, 1.3 - i * 0.35, -0.52); tronco.add(c); } }
        if (mon.extra === 'pedras' && tronco) { const m = mat('#5a5c62', { roughness: 0.95, flatShading: true }); for (const [x, y, z, s] of [[-0.8, 1.9, 0.3, 0.5], [0.9, 1.7, 0.2, 0.45], [0.2, 2.1, 0.5, 0.4]]) { const c = peca(new THREE.DodecahedronGeometry(s), m); c.position.set(x, y, z); tronco.add(c); } }
        if (mon.metal) avatar.grupo.traverse(o => { if (o.isMesh && o.material && o.material.isMeshStandardMaterial) { o.material.metalness = 0.6; o.material.roughness = 0.35; } });
        if (mon.fantasma) {
          avatar.grupo.traverse(o => { if (o.isMesh && o.material) { o.material.transparent = true; o.material.opacity = 0.55; o.material.depthWrite = false; o.castShadow = false; if (o.material.emissive) { o.material.emissive.set('#c7d2fe'); o.material.emissiveIntensity = 0.35; } } });
          for (const n of ['pe', 'pd']) if (avatar.juntas[n]) avatar.juntas[n].scale.set(1, 0.55, 1);
        }
      }
    }

    function aplicar(pose, dt = 0, andando = false) {
      t += dt;
      if (tipo === 'fbx' && fbx) { if (mixer) { if (acao) acao.paused = false; mixer.update(dt * (andando ? 1 : 0.35)); } return; }
      if (tipo === 'aranha') { const v = andando ? 14 : 2; for (const p of pernas) { p.j.rotation.x = Math.sin(t * v + p.fase) * (andando ? 0.35 : 0.05); p.j.rotation.y = Math.cos(t * v + p.fase) * (andando ? 0.2 : 0); } return; }
      if (tipo === 'floppa') { const v = andando ? 11 : 0; for (const p of pernas) p.j.rotation.x = andando ? Math.sin(t * v + p.fase) * 0.55 : 0; extras[0].position.y = 2.2 + (andando ? Math.abs(Math.sin(t * v)) * 0.12 : Math.sin(t * 2) * 0.04); extras[1].rotation.z = Math.sin(t * 1.3) * 0.06; extras[2].rotation.y = Math.sin(t * (andando ? 8 : 2.5)) * 0.5; return; }
      if (tipo === 'slime') { const s = 1 + Math.sin(t * (andando ? 9 : 3)) * (andando ? 0.12 : 0.05); extras[0].scale.set(1 / Math.sqrt(s), 0.85 * s, 1 / Math.sqrt(s)); extras[0].position.y = 1.4 * s; return; }
      if (!avatar) return;
      if (mon && mon.pose === 'zumbi' && pose && pose.j) { pose.j.be = [1.45, 0, -0.08]; pose.j.bd = [1.45, 0, 0.08]; }
      if (mon && mon.fantasma && pose) { pose.y = 0.7 + Math.sin(t * 2) * 0.25; if (pose.j) { pose.j.pe = [0.2, 0, 0]; pose.j.pd = [0.2, 0, 0]; } }
      if (pose) avatar.aplicar(pose);
    }
    // pose + animação automática (parado / andar / pular / ataque)
    let estadoAnim = '';
    function animar(dt, { andando = false, noChao = true, velocidade = 16, atacando = false } = {}) {
      if (anim) {
        const id = !noChao ? 'pular' : andando ? 'andar' : 'parado';
        if (id !== estadoAnim) { anim.definir(id); estadoAnim = id; }
        const pose = anim.passo(dt, andando ? Math.max(0.6, velocidade / 16) : 1);
        if (atacando && pose.j) { const a = Math.sin(t * 14) * 0.9; pose.j.bd = [1.2 + a, 0, 0.1]; }
        aplicar(pose, dt, andando);
      } else aplicar(null, dt, andando);
    }
    return {
      grupo, tipo, escala, altura: 5 * escala,
      velocidadeSugerida: mon ? mon.vel : 16,
      aplicar, animar,
      dispose() {
        descartado = true;
        if (avatar) avatar.dispose(); geos.forEach(g => g.dispose()); mats.forEach(m => m.dispose());
        if (mixer) mixer.stopAllAction();
      },
    };
  }

  ASN.personagens = { APARENCIAS, COMPORTAMENTOS, MONSTROS, NOMES_MONSTROS, avatarDe, criar, carregarModelo };
})();
