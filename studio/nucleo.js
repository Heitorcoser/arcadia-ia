/* =========================================================================
   ARCÁDIA STUDIO · núcleo compartilhado (Studio + motor dos jogos)
   - modelo de dados (classes, propriedades, enums)
   - construtor de malhas 3D (three.js)
   - empacotador de projetos de arquivos (HTML/CSS/JS/TS/Lua/Python)
   ========================================================================= */
(function () {
  'use strict';
  const ASN = (window.ASN = {});

  /* ------------------------------------------------------------------ */
  /* Classes                                                             */
  /* ------------------------------------------------------------------ */
  const UI_BASE = { Position: [0, 0, 0, 0], Size: [0, 200, 0, 50], AnchorPoint: [0, 0], BackgroundColor3: '#1e1e2e', BackgroundTransparency: 0, Visible: true, ZIndex: 1, CornerRadius: 8 };
  const TEXTO = { Text: 'Texto', TextColor3: '#ffffff', TextSize: 22, TextTransparency: 0, Font: 'Padrão', TextXAlignment: 'Center' };
  const PARTE = { Position: [0, 0.5, 0], Size: [4, 1, 2], Orientation: [0, 0, 0], Color: '#a3a2a5', Material: 'Plastic', Transparency: 0, Reflectance: 0, Anchored: true, CanCollide: true, CanTouch: true, Shape: 'Block', CastShadow: true };
  const CLASSES = {
    DataModel: { icone: '🎮', props: {} },
    Workspace: { servico: true, icone: '🌐', props: { Gravity: 196.2, FallenPartsDestroyHeight: -100 }, desc: 'Tudo que existe no mundo 3D' },
    Players: { servico: true, icone: '👥', props: { RespawnTime: 3, CharacterWalkSpeed: 16, CharacterJumpPower: 50, Multiplayer: false, MaxPlayers: 10 }, desc: 'Configurações dos jogadores (Multiplayer liga o multijogador)' },
    Lighting: { servico: true, icone: '💡', props: { Estilo: 'Padrão', ClockTime: 14, Brightness: 2, ExposureCompensation: 0, Ambient: '#7a8090', SkyColor: '#8ec5ff', FogColor: '#c9dcf0', FogStart: 225, FogEnd: 900, GlobalShadows: true }, desc: 'Luz, céu e neblina. Estilo muda o visual todo (padrão, realista, futurista, jogo antigo...). Coloque efeitos dentro (ColorCorrection, Blur, Bloom, Vinheta, Pixelado)' },
    ReplicatedStorage: { servico: true, icone: '📦', props: {}, desc: 'Guarde modelos para clonar por script' },
    ServerScriptService: { servico: true, icone: '⚙️', props: {}, desc: 'Scripts que rodam quando o jogo começa' },
    StarterGui: { servico: true, icone: '🖼️', props: {}, desc: 'Interfaces (telas) copiadas para cada jogador' },
    SoundService: { servico: true, icone: '🔊', props: { Volume: 0.6 }, desc: 'Sons globais' },
    Part: { icone: '🧱', props: { ...PARTE }, desc: 'Um bloco, esfera, cilindro ou rampa' },
    SpawnLocation: { icone: '🏁', props: { ...PARTE, Size: [6, 1, 6], Color: '#3f8f47', Material: 'Plastic' }, desc: 'Onde o jogador nasce' },
    Model: { icone: '🧩', props: {}, desc: 'Agrupa várias partes' },
    Folder: { icone: '📁', props: {}, desc: 'Pasta para organizar' },
    Script: { icone: '📜', props: { Language: 'Lua', Enabled: true, Source: '' }, desc: 'Código que dá vida ao jogo (Lua ou JavaScript)' },
    PointLight: { icone: '🔆', props: { Color: '#fff1d6', Brightness: 2, Range: 16, Enabled: true }, desc: 'Luz que sai de uma parte' },
    BillboardText: { icone: '🏷️', props: { Text: 'Olá!', TextColor3: '#ffffff', TextSize: 28, BackgroundTransparency: 1, BackgroundColor3: '#000000', StudsOffset: [0, 3, 0], Enabled: true }, desc: 'Texto que flutua em cima de uma parte' },
    Sound: { icone: '🎵', props: { SoundId: 'coin', Volume: 0.5, Looped: false, Playing: false, PlaybackSpeed: 1 }, desc: 'Som (efeito pronto ou URL de áudio)' },
    ScreenGui: { icone: '🖥️', props: { Enabled: true, ResetOnSpawn: true }, desc: 'Uma tela de interface' },
    Frame: { icone: '⬛', props: { ...UI_BASE }, desc: 'Caixa de interface' },
    TextLabel: { icone: '🔤', props: { ...UI_BASE, Size: [0, 240, 0, 50], BackgroundTransparency: 0.35, ...TEXTO }, desc: 'Texto na tela' },
    TextButton: { icone: '🔘', props: { ...UI_BASE, Size: [0, 200, 0, 50], BackgroundColor3: '#3b82f6', ...TEXTO, Text: 'Botão' }, desc: 'Botão clicável' },
    ImageLabel: { icone: '🖼️', props: { ...UI_BASE, Size: [0, 100, 0, 100], BackgroundTransparency: 1, Image: '' }, desc: 'Imagem (URL ou arquivo do aparelho)' },
    VideoFrame: { icone: '🎬', props: { ...UI_BASE, Size: [0, 320, 0, 180], BackgroundColor3: '#000000', Video: '', Playing: true, Looped: true, Volume: 0.5 }, desc: 'Vídeo (URL ou arquivo do aparelho) dentro de uma tela, BillboardGui ou SurfaceGui' },
    ViewportFrame: { icone: '🪟', props: { ...UI_BASE, Size: [0, 200, 0, 200], BackgroundColor3: '#1e2433', CameraPosition: [8, 6, 8], CameraFocus: [0, 0, 0], FieldOfView: 50, Ambient: '#9aa3b5' }, desc: 'Mostra partes e modelos 3D dentro da interface (coloque as partes dentro dele)' },
    BillboardGui: { icone: '🪧', props: { Size: [4, 0, 2, 0], StudsOffset: [0, 3, 0], Enabled: true, AlwaysOnTop: false }, desc: 'Interface que flutua sobre uma parte e sempre olha para a câmera (coloque dentro de uma Part)' },
    SurfaceGui: { icone: '📺', props: { Face: 'Front', PixelsPerStud: 50, Enabled: true, AlwaysOnTop: false }, desc: 'Interface colada numa face de uma parte, como uma tela ou placa (coloque dentro de uma Part)' },
    IntValue: { icone: '🔢', props: { Value: 0 }, desc: 'Guarda um número inteiro' },
    NumberValue: { icone: '🔢', props: { Value: 0 }, desc: 'Guarda um número' },
    StringValue: { icone: '🔤', props: { Value: '' }, desc: 'Guarda um texto' },
    BoolValue: { icone: '✅', props: { Value: false }, desc: 'Guarda verdadeiro/falso' },
    RemoteEvent: { icone: '📡', props: {}, desc: 'Manda mensagens entre os jogadores no multijogador (FireServer, FireAllClients, FireClient)' },
    ClickDetector: { icone: '🖱️', props: { MaxActivationDistance: 32 }, desc: 'Deixa a parte clicável (evento MouseClick)' },
    Humanoid: { icone: '🧍', props: { Health: 100, MaxHealth: 100, WalkSpeed: 16, JumpPower: 50 }, desc: 'Vida e movimento de um personagem' },
    Player: { icone: '🙂', props: { UserId: 1, DisplayName: '' }, desc: 'Um jogador' },
    StarterCharacter: { icone: '🧑‍🎨', props: { Aparencia: 'Personalizado', Monstro: 'Zumbi', Avatar: '', ModeloFBX: '', Escala: 1 }, desc: 'Troca o personagem de todos os jogadores (coloque dentro de Players): personalizado, monstro ou modelo 3D .fbx/.glb' },
    NPC: { icone: '🤖', props: { Position: [0, 0, 0], Orientation: [0, 0, 0], Aparencia: 'Personalizado', Monstro: 'Zumbi', Avatar: '', ModeloFBX: '', Escala: 1, Comportamento: 'Andar por aí', Velocidade: 10, Vida: 100, Dano: 10, Visao: 40, Fala: '', Renascer: false }, desc: 'Personagem controlado pelo jogo: humano, monstro ou modelo 3D. Anda, segue, ataca ou foge do jogador. Tem um Humanoid (vida) para scripts' },
    Hint: { icone: '💬', props: { Text: 'Olá!' }, desc: 'Clássico: texto numa faixa preta no alto da tela (coloque no Workspace; mude Text por script)' },
    Message: { icone: '📢', props: { Text: 'Bem-vindo!' }, desc: 'Clássico: mensagem grande no meio da tela com fundo escuro (coloque no Workspace)' },
    Explosion: { icone: '💥', props: { Position: [0, 5, 0], BlastRadius: 12, BlastPressure: 500000, Visible: true }, desc: 'Clássico: explode ao entrar no Workspace, derruba quem estiver perto e arremessa as peças soltas' },
    Fire: { icone: '🔥', props: { Enabled: true, Size: 5, Color: '#ff6a00', SecondaryColor: '#ffd000', Heat: 9 }, desc: 'Clássico: fogo saindo da parte (coloque dentro de uma Part)' },
    Smoke: { icone: '💨', props: { Enabled: true, Color: '#9a9a9a', Opacity: 0.5, Size: 1, RiseVelocity: 2 }, desc: 'Clássico: fumaça saindo da parte (coloque dentro de uma Part)' },
    Sparkles: { icone: '✨', props: { Enabled: true, SparkleColor: '#90a0ff' }, desc: 'Clássico: brilhinhos em volta da parte (coloque dentro de uma Part)' },
    ColorCorrectionEffect: { icone: '🎨', props: { Enabled: true, Brightness: 0, Contrast: 0, Saturation: 0, TintColor: '#ffffff' }, desc: 'Correção de cor da tela (coloque dentro de Lighting)' },
    BlurEffect: { icone: '🌫️', props: { Enabled: true, Size: 12 }, desc: 'Desfoca a tela toda (coloque dentro de Lighting)' },
    BloomEffect: { icone: '✨', props: { Enabled: true, Intensity: 1, Size: 24, Threshold: 0.8 }, desc: 'Brilho em volta das coisas claras e do Neon (coloque dentro de Lighting)' },
    VignetteEffect: { icone: '🔲', props: { Enabled: true, Intensity: 0.5, Color: '#000000' }, desc: 'Escurece as bordas da tela (coloque dentro de Lighting)' },
    PixelateEffect: { icone: '👾', props: { Enabled: true, PixelSize: 4 }, desc: 'Deixa a tela pixelada, estilo jogo antigo (coloque dentro de Lighting)' },
    PlayerGui: { icone: '🖥️', props: {}, desc: '' },
  };
  const ENUMS = {
    Material: ['Plastic', 'SmoothPlastic', 'Wood', 'Brick', 'Concrete', 'Grass', 'Sand', 'Metal', 'DiamondPlate', 'Neon', 'Glass', 'Ice', 'Marble', 'Slate', 'Fabric'],
    Shape: ['Block', 'Ball', 'Cylinder', 'Wedge'],
    Language: ['Lua', 'JavaScript'],
    Font: ['Padrão', 'Arredondada', 'Mono', 'Serifada', 'Pixel'],
    TextXAlignment: ['Left', 'Center', 'Right'],
    Face: ['Front', 'Back', 'Top', 'Bottom', 'Left', 'Right'],
    Aparencia: ['Personalizado', 'Monstro', 'Modelo 3D (FBX)', 'Avatar do jogador'],
    Monstro: ['Zumbi', 'Esqueleto', 'Robô', 'Demônio', 'Golem', 'Fantasma', 'Alien', 'Aranha gigante', 'Slime', 'Floppa'],
    Comportamento: ['Parado', 'Andar por aí', 'Seguir jogador', 'Atacar jogador', 'Fugir do jogador'],
    Estilo: ['Padrão', 'Realista', 'Futurista', 'Jogo antigo', 'Desenho', 'Terror', 'Pôr do sol', 'Noite de neon'],
  };
  const SONS_PRONTOS = ['coin', 'jump', 'explosion', 'hit', 'win', 'lose', 'click', 'powerup', 'laser', 'music'];
  const EH_PARTICULA = c => c === 'Fire' || c === 'Smoke' || c === 'Sparkles';
  const EH_EFEITO = c => /^(ColorCorrection|Blur|Bloom|Vignette|Pixelate)Effect$/.test(c);
  const PODE_TER_FILHOS = c => !['Script', 'ClickDetector', 'Sound', 'IntValue', 'NumberValue', 'StringValue', 'BoolValue', 'PointLight', 'BillboardText', 'RemoteEvent', 'StarterCharacter', 'Hint', 'Message', 'Explosion', 'Fire', 'Smoke', 'Sparkles'].includes(c) && !EH_EFEITO(c);
  const EH_PARTE = c => c === 'Part' || c === 'SpawnLocation';
  const EH_UI = c => ['Frame', 'TextLabel', 'TextButton', 'ImageLabel', 'VideoFrame', 'ViewportFrame'].includes(c);
  const EH_GUI3D = c => c === 'BillboardGui' || c === 'SurfaceGui'; // interface presa numa parte
  const EH_TELA = c => c === 'ScreenGui' || EH_GUI3D(c);            // "recipientes" de interface
  Object.assign(ASN, { CLASSES, ENUMS, SONS_PRONTOS, PODE_TER_FILHOS, EH_PARTE, EH_UI, EH_GUI3D, EH_TELA, EH_EFEITO, EH_PARTICULA });

  let contador = Date.now() % 100000;
  ASN.novoId = () => (++contador).toString(36) + Math.random().toString(36).slice(2, 5);
  ASN.copia = o => JSON.parse(JSON.stringify(o));

  ASN.criar = function (classe, props = {}, nome) {
    const def = CLASSES[classe]; if (!def) throw new Error('Classe desconhecida: ' + classe);
    return { id: ASN.novoId(), ClassName: classe, Name: nome || props.Name || classe, props: { ...ASN.copia(def.props), ...ASN.copia(props) }, children: [] };
  };
  ASN.tipoProp = function (nome, valor) {
    for (const [e, lista] of Object.entries(ENUMS)) if (nome === e || (nome === 'Font' && e === 'Font')) return { t: 'enum', lista };
    if (nome === 'SoundId') return { t: 'som' };
    if (nome === 'Image' || nome === 'Video') return { t: 'midia', video: nome === 'Video' };
    if (nome === 'ModeloFBX') return { t: 'midia', modelo: true };
    if (nome === 'Avatar') return { t: 'avatar' };
    if (nome === 'Fala') return { t: 'texto' };
    if (nome === 'Source') return { t: 'codigo' };
    if (typeof valor === 'boolean') return { t: 'bool' };
    if (typeof valor === 'number') return { t: 'num' };
    if (Array.isArray(valor)) return { t: valor.length === 4 ? 'udim2' : valor.length === 2 ? 'vec2' : 'vec3' };
    if (typeof valor === 'string' && /^#[0-9a-f]{6}$/i.test(valor)) return { t: 'cor' };
    return { t: 'texto' };
  };

  /* Cena padrão (Baseplate) */
  ASN.cenaPadrao = function (modelo = 'baseplate') {
    const s = c => ASN.criar(c, {}, c);
    const ws = s('Workspace'), pl = s('Players'), li = s('Lighting'), rs = s('ReplicatedStorage'), sss = s('ServerScriptService'), sg = s('StarterGui'), so = s('SoundService');
    if (modelo !== 'vazio') {
      ws.children.push(ASN.criar('Part', { Position: [0, -2, 0], Size: [256, 4, 256], Color: '#5f9e4f', Material: 'Grass', Anchored: true }, 'Baseplate'));
      ws.children.push(ASN.criar('SpawnLocation', { Position: [0, 0.5, 0] }, 'SpawnLocation'));
    }
    return { id: 'raiz', ClassName: 'DataModel', Name: 'Jogo', props: {}, children: [ws, pl, li, rs, sss, sg, so] };
  };
  ASN.novoProjeto = function (tipo, nome, cena) {
    const p = { formato: 'arcadia-studio', versao: 1, id: 'proj-' + ASN.novoId(), nome: nome || 'Meu jogo', tipo, criado: Date.now(), atualizado: Date.now(), descricao: '', capa: '' };
    if (tipo === 'cena') p.cena = cena || ASN.cenaPadrao();
    else { p.arquivos = {}; p.entrada = 'index.html'; }
    return p;
  };
  ASN.percorrer = function (no, fn, pai = null) { fn(no, pai); for (const f of no.children || []) ASN.percorrer(f, fn, no); };
  ASN.acharPorId = function (raiz, id) { let r = null; ASN.percorrer(raiz, (n, p) => { if (!r && n.id === id) r = { no: n, pai: p }; }); return r; };
  ASN.caminhoDe = function (raiz, id) {
    const pilha = [];
    const busca = n => { if (n.id === id) return true; for (const f of n.children || []) { pilha.push(f.Name); if (busca(f)) return true; pilha.pop(); } return false; };
    return busca(raiz) ? pilha.join('.') : null;
  };
  ASN.acharPorCaminho = function (raiz, caminho) {
    const partes = String(caminho).replace(/^game\.?/, '').split('.').filter(Boolean);
    let n = raiz;
    for (const p of partes) { n = (n.children || []).find(f => f.Name === p); if (!n) return null; }
    return n;
  };
  ASN.reidentificar = function (no) { ASN.percorrer(no, n => { n.id = ASN.novoId(); }); return no; };

  /* ------------------------------------------------------------------ */
  /* Cores                                                               */
  /* ------------------------------------------------------------------ */
  ASN.hexParaRgb = h => { const n = parseInt(String(h || '#000000').slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  ASN.rgbParaHex = (r, g, b) => '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');

  /* ------------------------------------------------------------------ */
  /* Malhas (three.js)                                                   */
  /* ------------------------------------------------------------------ */
  /* ------------------------------------------------------------------ */
  /* Interface desenhada num canvas (BillboardGui, SurfaceGui), imagens  */
  /* e vídeos. Serve para os nós do Studio (children) e do jogo (filhos) */
  /* ------------------------------------------------------------------ */
  const filhosDe = n => n.children || n.filhos || [];
  const cacheImg = new Map(), cacheVid = new Map();
  ASN.imagem = url => { if (!url) return null; let i = cacheImg.get(url); if (!i) { i = new Image(); if (!/^data:/.test(url)) i.crossOrigin = 'anonymous'; i.src = url; cacheImg.set(url, i); } return i.complete && i.naturalWidth ? i : null; };
  ASN.videoMudo = false; // o editor deixa os vídeos sem som
  ASN.video = n => {
    const p = n.props; let v = cacheVid.get(n.id);
    if (!p.Video) { if (v) v.pause(); return null; }
    if (!v) { v = document.createElement('video'); v.playsInline = true; v.setAttribute('playsinline', ''); cacheVid.set(n.id, v); }
    if (v.__src !== p.Video) { v.__src = p.Video; if (!/^(data|blob):/.test(p.Video)) v.crossOrigin = 'anonymous'; v.src = p.Video; }
    v.loop = p.Looped !== false; v.volume = Math.max(0, Math.min(1, p.Volume ?? 0.5)); v.muted = ASN.videoMudo || (p.Volume ?? 0.5) <= 0 || !!v.__mudoForcado;
    if (p.Playing !== false) { if (v.paused && !v.__tentando) { v.__tentando = true; v.play().catch(() => { v.muted = true; v.__mudoForcado = true; return v.play(); }).catch(() => {}).finally(() => { v.__tentando = false; }); } }
    else if (!v.paused) v.pause();
    return v;
  };
  ASN.pararVideos = () => { for (const v of cacheVid.values()) { v.pause(); v.removeAttribute('src'); try { v.load(); } catch (e) {} } cacheVid.clear(); };
  ASN.esquecerVideo = id => { const v = cacheVid.get(id); if (v) { v.pause(); cacheVid.delete(id); } };
  function desenharContido(g, img, iw, ih, x, y, w, h) { if (!iw || !ih) return; const e = Math.min(w / iw, h / ih), dw = iw * e, dh = ih * e; g.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh); }
  const FONTES_CANVAS = { 'Padrão': '"Segoe UI",system-ui,sans-serif', 'Arredondada': '"Baloo 2","Comic Sans MS",system-ui,sans-serif', 'Mono': 'Consolas,monospace', 'Serifada': 'Georgia,serif', 'Pixel': '"Courier New",monospace' };
  // desenha os filhos de interface de "cont" num canvas W×H; devolve true se precisa redesenhar sempre (vídeo, ViewportFrame, imagem carregando)
  ASN.desenharGui = function (g, cont, W, H, opts = {}) {
    let dinamico = false;
    const caixa = (x, y, w, h, r) => { g.beginPath(); if (g.roundRect && r > 0) g.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); else g.rect(x, y, w, h); };
    const um = (n, px, py, pw, ph) => {
      if (!EH_UI(n.ClassName)) return; const p = n.props; if (p.Visible === false) return;
      const [xs, xo, ys, yo] = p.Position || [0, 0, 0, 0], [ws, wo, hs, ho] = p.Size || [0, 100, 0, 40], [ax, ay] = p.AnchorPoint || [0, 0];
      const w = ws * pw + wo, h = hs * ph + ho, x = px + xs * pw + xo - ax * w, y = py + ys * ph + yo - ay * h, r = p.CornerRadius ?? 8;
      const bt = p.BackgroundTransparency ?? 0;
      if (bt < 1) { g.globalAlpha = 1 - bt; g.fillStyle = p.BackgroundColor3 || '#000'; caixa(x, y, w, h, r); g.fill(); g.globalAlpha = 1; }
      g.save(); caixa(x, y, w, h, r); g.clip();
      if (n.ClassName === 'ImageLabel' && p.Image) { const im = ASN.imagem(p.Image); if (im) desenharContido(g, im, im.naturalWidth, im.naturalHeight, x, y, w, h); else dinamico = true; }
      if (n.ClassName === 'VideoFrame') { const v = ASN.video(n); if (v) { dinamico = true; if (v.readyState >= 2) desenharContido(g, v, v.videoWidth, v.videoHeight, x, y, w, h); } }
      if (n.ClassName === 'ViewportFrame' && opts.viewport) { const c = opts.viewport(n, Math.round(w), Math.round(h)); if (c) g.drawImage(c, x, y, w, h); dinamico = true; }
      if ('Text' in p && String(p.Text) !== '') {
        const tam = p.TextSize || 20; g.font = `bold ${tam}px ${FONTES_CANVAS[p.Font] || FONTES_CANVAS['Padrão']}`;
        g.globalAlpha = 1 - (p.TextTransparency || 0); g.fillStyle = p.TextColor3 || '#fff'; g.textBaseline = 'middle';
        const al = p.TextXAlignment || 'Center'; g.textAlign = al === 'Left' ? 'left' : al === 'Right' ? 'right' : 'center';
        const linhas = []; for (const bloco of String(p.Text).split('\n')) { let atual = ''; for (const pal of bloco.split(' ')) { const t = atual ? atual + ' ' + pal : pal; if (g.measureText(t).width > w - 16 && atual) { linhas.push(atual); atual = pal; } else atual = t; } linhas.push(atual); }
        const alt = tam * 1.2, y0 = y + h / 2 - (linhas.length - 1) * alt / 2, tx = al === 'Left' ? x + 8 : al === 'Right' ? x + w - 8 : x + w / 2;
        linhas.forEach((l, i) => g.fillText(l, tx, y0 + i * alt)); g.globalAlpha = 1;
      }
      for (const f of filhosDe(n)) um(f, x, y, w, h);
      g.restore();
    };
    for (const f of filhosDe(cont)) um(f, 0, 0, W, H);
    return dinamico;
  };

  ASN.construtor = function (THREE) {
    const texturas = {};
    function canvasTex(nome, desenhar) {
      if (texturas[nome]) return texturas[nome];
      const c = document.createElement('canvas'); c.width = c.height = 128;
      const g = c.getContext('2d'); desenhar(g, 128);
      const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
      return (texturas[nome] = t);
    }
    const ruido = (g, s, a) => { for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},${Math.random() * a})`; g.fillRect(Math.random() * s, Math.random() * s, 2, 2); } };
    const TEX = {
      Plastic: () => canvasTex('plastic', (g, s) => { g.fillStyle = '#fff'; g.fillRect(0, 0, s, s); g.strokeStyle = 'rgba(0,0,0,.08)'; g.lineWidth = 2; g.strokeRect(1, 1, s - 2, s - 2); }),
      Wood: () => canvasTex('wood', (g, s) => { g.fillStyle = '#e8e8e8'; g.fillRect(0, 0, s, s); for (let y = 0; y < s; y += 3) { g.fillStyle = `rgba(80,50,20,${0.08 + Math.random() * 0.12})`; g.fillRect(0, y + Math.sin(y) * 2, s, 1.5); } g.fillStyle = 'rgba(60,30,10,.25)'; g.fillRect(0, 0, s, 2); g.fillRect(0, s / 2, s, 2); }),
      Brick: () => canvasTex('brick', (g, s) => { g.fillStyle = '#d9d9d9'; g.fillRect(0, 0, s, s); g.fillStyle = '#fff'; const h = s / 4; for (let r = 0; r < 4; r++) for (let c = -1; c < 3; c++) { const off = r % 2 ? s / 4 : 0; g.fillRect(c * s / 2 + off + 3, r * h + 3, s / 2 - 6, h - 6); } ruido(g, s, .12); }),
      Concrete: () => canvasTex('concrete', (g, s) => { g.fillStyle = '#eee'; g.fillRect(0, 0, s, s); ruido(g, s, .18); }),
      Grass: () => canvasTex('grass', (g, s) => { g.fillStyle = '#fff'; g.fillRect(0, 0, s, s); for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(0,${40 + Math.random() * 60},0,${Math.random() * 0.25})`; g.fillRect(Math.random() * s, Math.random() * s, 1.5, 3 + Math.random() * 3); } }),
      Sand: () => canvasTex('sand', (g, s) => { g.fillStyle = '#fff'; g.fillRect(0, 0, s, s); ruido(g, s, .22); }),
      Metal: () => canvasTex('metal', (g, s) => { g.fillStyle = '#f2f2f2'; g.fillRect(0, 0, s, s); for (let y = 0; y < s; y++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.06})`; g.fillRect(0, y, s, 1); } }),
      DiamondPlate: () => canvasTex('diamond', (g, s) => { g.fillStyle = '#ececec'; g.fillRect(0, 0, s, s); g.fillStyle = 'rgba(0,0,0,.18)'; for (let y = 0; y < s; y += 16) for (let x = (y / 16) % 2 * 8; x < s; x += 16) { g.save(); g.translate(x + 4, y + 4); g.rotate(0.7); g.fillRect(-5, -1.5, 10, 3); g.restore(); } }),
      Ice: () => canvasTex('ice', (g, s) => { g.fillStyle = '#fff'; g.fillRect(0, 0, s, s); g.strokeStyle = 'rgba(255,255,255,.6)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(Math.random() * s, Math.random() * s); g.lineTo(Math.random() * s, Math.random() * s); g.stroke(); } }),
      Marble: () => canvasTex('marble', (g, s) => { g.fillStyle = '#fff'; g.fillRect(0, 0, s, s); g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 1.5; for (let i = 0; i < 5; i++) { g.beginPath(); let x = 0, y = Math.random() * s; g.moveTo(x, y); while (x < s) { x += 8; y += (Math.random() - .5) * 14; g.lineTo(x, y); } g.stroke(); } }),
      Slate: () => canvasTex('slate', (g, s) => { g.fillStyle = '#ddd'; g.fillRect(0, 0, s, s); for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.12})`; g.fillRect(Math.random() * s, Math.random() * s, 30, 18); } }),
      Encaixes: () => canvasTex('encaixes', (g, s) => { g.fillStyle = '#e4e4e4'; g.fillRect(0, 0, s, s); g.strokeStyle = 'rgba(0,0,0,.15)'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, s - 3, s - 3); const c = s / 2; g.fillStyle = 'rgba(0,0,0,.30)'; g.beginPath(); g.arc(c, c, s * 0.3, 0, 7); g.fill(); g.fillStyle = '#d6d6d6'; g.beginPath(); g.arc(c, c, s * 0.18, 0, 7); g.fill(); }),
      // "studs" dos jogos de bloco antigos: um pino por quadrado
      Studs: () => canvasTex('studs', (g, s) => { g.fillStyle = '#e9e9e9'; g.fillRect(0, 0, s, s); g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, s - 3, s - 3); const c = s / 2, r = s * 0.27; const gr = g.createRadialGradient(c - r * 0.35, c - r * 0.35, r * 0.1, c, c, r); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#bdbdbd'); g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.arc(c + 3, c + 4, r, 0, 7); g.fill(); g.fillStyle = gr; g.beginPath(); g.arc(c, c, r, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2; g.stroke(); }),
      Fabric: () => canvasTex('fabric', (g, s) => { g.fillStyle = '#eee'; g.fillRect(0, 0, s, s); g.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < s; i += 4) { g.fillRect(i, 0, 1, s); g.fillRect(0, i, s, 1); } }),
    };
    const geoCubo = new THREE.BoxGeometry(1, 1, 1), geoEsfera = new THREE.SphereGeometry(0.5, 28, 18), geoCilindro = new THREE.CylinderGeometry(0.5, 0.5, 1, 28);
    geoCilindro.rotateZ(Math.PI / 2); // como no Roblox: o cilindro deita no eixo X
    const geoCunha = (() => {
      // rampa: base no chão, sobe em direção a -Z (frente)
      const v = [-.5, -.5, .5, .5, -.5, .5, .5, -.5, -.5, -.5, -.5, -.5, -.5, .5, -.5, .5, .5, -.5];
      const idx = [0, 2, 1, 0, 3, 2, 3, 4, 5, 3, 5, 2, 0, 1, 5, 0, 5, 4, 0, 4, 3, 1, 2, 5];
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(idx);
      const ng = g.toNonIndexed(); ng.computeVertexNormals();
      const pos = ng.attributes.position, uv = [];
      for (let i = 0; i < pos.count; i++) uv.push(pos.getX(i) + pos.getZ(i) + .5, pos.getY(i) + .5);
      ng.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      return ng;
    })();
    function material(props) {
      const m = props.Material, cor = new THREE.Color(props.Color || '#a3a2a5');
      const base = { color: cor, roughness: 0.55, metalness: 0 };
      if (m === 'SmoothPlastic') base.roughness = 0.3;
      if (m === 'Wood' || m === 'Fabric' || m === 'Grass' || m === 'Sand' || m === 'Concrete' || m === 'Slate' || m === 'Brick') base.roughness = 0.9;
      if (m === 'Metal' || m === 'DiamondPlate') { base.metalness = 0.75; base.roughness = 0.35; }
      if (m === 'Marble') base.roughness = 0.25;
      if (m === 'Ice') { base.roughness = 0.08; base.metalness = 0.1; }
      if (m === 'Glass') { base.roughness = 0.03; base.metalness = 0.1; }
      const mat = new THREE.MeshStandardMaterial(base);
      if (m === 'Neon') { mat.emissive = cor.clone(); mat.emissiveIntensity = 1.6; mat.roughness = 1; }
      const tf = (ASN.modoAntigo && (m === 'Plastic' || !TEX[m]) && m !== 'Neon' && m !== 'Glass' && m !== 'SmoothPlastic') ? TEX.Studs : TEX[m] || (m !== 'Neon' && m !== 'Glass' && m !== 'SmoothPlastic' ? TEX.Plastic : null);
      if (ASN.modoAntigo) { base.roughness = Math.max(base.roughness, 0.7); }
      if (tf) { mat.map = tf().clone(); if (tf === TEX.Studs) mat.userData.studs = true; }
      const tr = m === 'Glass' ? Math.max(0.55, props.Transparency || 0) : (props.Transparency || 0);
      if (tr > 0) { mat.transparent = true; mat.opacity = 1 - tr; mat.depthWrite = tr < 0.5; }
      mat.userData.chave = m + '|' + props.Color + '|' + tr + (ASN.modoAntigo ? '|a' : '');
      return mat;
    }
    // Studio antigo: bloco com pinos em cima, encaixes embaixo e lados lisos (um material por face)
    function materialAntigo(props) {
      const cor = new THREE.Color(props.Color || '#a3a2a5'), tr = props.Transparency || 0;
      const faz = tex => { const m = new THREE.MeshStandardMaterial({ color: cor, roughness: 0.75, metalness: 0 }); if (tex) m.map = tex().clone(); if (tr > 0) { m.transparent = true; m.opacity = 1 - tr; m.depthWrite = tr < 0.5; } return m; };
      const lado = faz(TEX.Plastic), cima = faz(TEX.Studs), baixo = faz(TEX.Encaixes);
      const lista = [lado, lado.clone(), cima, baixo, lado.clone(), lado.clone()];
      lista[1].map = lado.map.clone(); lista[4].map = lado.map.clone(); lista[5].map = lado.map.clone();
      lista.userData = { chave: 'antigo|' + props.Color + '|' + tr + '|a', porFace: true };
      lista.dispose = () => lista.forEach(m => { if (m.map) m.map.dispose(); m.dispose(); });
      return lista;
    }
    function aplicar(malha, inst) {
      const p = inst.props, s = p.Size || [1, 1, 1];
      const forma = p.Shape || 'Block';
      const geo = forma === 'Ball' ? geoEsfera : forma === 'Cylinder' ? geoCilindro : forma === 'Wedge' ? geoCunha : geoCubo;
      if (malha.geometry !== geo) malha.geometry = geo;
      const esc = forma === 'Ball' ? [Math.min(...s), Math.min(...s), Math.min(...s)] : forma === 'Cylinder' ? [s[0], Math.min(s[1], s[2]), Math.min(s[1], s[2])] : s;
      malha.scale.set(Math.max(0.05, esc[0]), Math.max(0.05, esc[1]), Math.max(0.05, esc[2]));
      malha.position.set(p.Position[0], p.Position[1], p.Position[2]);
      const o = p.Orientation || [0, 0, 0], r = Math.PI / 180;
      malha.rotation.set(o[0] * r, o[1] * r, o[2] * r, 'YXZ');
      const chave = p.Material + '|' + p.Color + '|' + (p.Material === 'Glass' ? Math.max(0.55, p.Transparency || 0) : (p.Transparency || 0)) + (ASN.modoAntigo ? '|a' : '');
      const porFace = ASN.modoAntigo && forma === 'Block' && (p.Material || 'Plastic') === 'Plastic';
      const chaveF = porFace ? 'antigo|' + p.Color + '|' + (p.Transparency || 0) + '|a' : chave;
      if (!malha.material || malha.material.userData.chave !== chaveF) { if (malha.material) malha.material.dispose(); malha.material = porFace ? materialAntigo(p) : material(p); }
      if (malha.material.userData.porFace) { const M = malha.material, sx = Math.max(1, Math.round(esc[0])), sy = Math.max(1, Math.round(esc[1])), sz = Math.max(1, Math.round(esc[2])); M[2].map.repeat.set(sx, sz); M[3].map.repeat.set(sx, sz); M[0].map.repeat.set(Math.max(1, sz / 4), Math.max(1, sy / 4)); M[1].map.repeat.copy(M[0].map.repeat); M[4].map.repeat.set(Math.max(1, sx / 4), Math.max(1, sy / 4)); M[5].map.repeat.copy(M[4].map.repeat); }
      else if (malha.material.map) { if (ASN.modoAntigo && malha.material.userData.studs) malha.material.map.repeat.set(Math.max(1, Math.round(esc[0])), Math.max(1, Math.round(Math.max(esc[1], esc[2])))); else malha.material.map.repeat.set(Math.max(1, esc[0] / 4), Math.max(1, esc[1] / 4)); }
      malha.visible = (p.Transparency || 0) < 1;
      malha.castShadow = p.CastShadow !== false && (p.Transparency || 0) < 0.5; malha.receiveShadow = true;
      malha.updateMatrixWorld(true);
    }
    // Fire / Smoke / Sparkles: partículas simples (CPU), sem depender de arquivos
    const texParticula = {};
    function texPart(tipo) {
      if (texParticula[tipo]) return texParticula[tipo];
      const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
      if (tipo === 'brilho') { g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, r = i % 2 ? 9 : 30; g.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } g.fill(); }
      else { const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }
      const t = new THREE.CanvasTexture(c); return (texParticula[tipo] = t);
    }
    function particulas(f) {
      const p = f.props, tipo = f.ClassName, N_ = tipo === 'Smoke' ? 26 : tipo === 'Sparkles' ? 22 : 40;
      const pos = new Float32Array(N_ * 3), cores = new Float32Array(N_ * 3), vida = new Float32Array(N_), vel = new Float32Array(N_ * 3);
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(cores, 3));
      const tam = tipo === 'Fire' ? Math.max(0.5, +p.Size || 5) * 0.45 : tipo === 'Smoke' ? Math.max(0.3, +p.Size || 1) * 2.2 : 0.7;
      const mat = new THREE.PointsMaterial({ size: tam, map: texPart(tipo === 'Sparkles' ? 'brilho' : 'bola'), vertexColors: true, transparent: true, depthWrite: false, blending: tipo === 'Smoke' ? THREE.NormalBlending : THREE.AdditiveBlending, opacity: tipo === 'Smoke' ? Math.min(1, Math.max(0.05, p.Opacity ?? 0.5)) : 1 });
      const obj = new THREE.Points(geo, mat); obj.frustumCulled = false;
      const c1 = new THREE.Color(tipo === 'Sparkles' ? p.SparkleColor || '#90a0ff' : p.Color || '#ff6a00'), c2 = new THREE.Color(tipo === 'Fire' ? p.SecondaryColor || '#ffd000' : tipo === 'Smoke' ? p.Color || '#9a9a9a' : '#ffffff');
      const nascer = i => { const r = tipo === 'Sparkles' ? 1.6 : 0.5; vida[i] = Math.random(); pos[i * 3] = (Math.random() - 0.5) * r; pos[i * 3 + 1] = (Math.random() - 0.5) * (tipo === 'Sparkles' ? 2 : 0.3); pos[i * 3 + 2] = (Math.random() - 0.5) * r; const sobe = tipo === 'Fire' ? (+p.Heat || 9) * 0.35 : tipo === 'Smoke' ? (+p.RiseVelocity || 2) * 0.8 + 0.5 : 0.6; vel[i * 3] = (Math.random() - 0.5) * 0.6; vel[i * 3 + 1] = sobe * (0.7 + Math.random() * 0.6); vel[i * 3 + 2] = (Math.random() - 0.5) * 0.6; };
      for (let i = 0; i < N_; i++) nascer(i);
      return {
        obj,
        passo(dt) {
          const dur = tipo === 'Smoke' ? 2.6 : tipo === 'Sparkles' ? 1.2 : 0.9;
          for (let i = 0; i < N_; i++) {
            vida[i] += dt / dur; if (vida[i] >= 1) { nascer(i); vida[i] = 0; }
            pos[i * 3] += vel[i * 3] * dt; pos[i * 3 + 1] += vel[i * 3 + 1] * dt; pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
            const v = vida[i], c = c1.clone().lerp(c2, tipo === 'Fire' ? Math.min(1, v * 1.4) : v), k = tipo === 'Smoke' ? 1 : (1 - v);
            cores[i * 3] = c.r * k; cores[i * 3 + 1] = c.g * k; cores[i * 3 + 2] = c.b * k;
          }
          geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true;
        },
        dispose() { geo.dispose(); mat.dispose(); },
      };
    }
    function criarMalha(inst) { const m = new THREE.Mesh(geoCubo); m.userData.instId = inst.id; aplicar(m, inst); return m; }
    function spriteTexto(props) {
      const c = document.createElement('canvas'), g = c.getContext('2d'), fs = 64;
      g.font = `bold ${fs}px "Segoe UI", system-ui, sans-serif`;
      const w = Math.ceil(g.measureText(props.Text || ' ').width) + 40; c.width = Math.min(2048, w); c.height = fs + 30;
      g.font = `bold ${fs}px "Segoe UI", system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      if ((props.BackgroundTransparency ?? 1) < 1) { g.globalAlpha = 1 - props.BackgroundTransparency; g.fillStyle = props.BackgroundColor3 || '#000'; g.fillRect(0, 0, c.width, c.height); g.globalAlpha = 1; }
      g.lineWidth = 8; g.strokeStyle = 'rgba(0,0,0,.7)'; g.strokeText(props.Text || '', c.width / 2, c.height / 2);
      g.fillStyle = props.TextColor3 || '#fff'; g.fillText(props.Text || '', c.width / 2, c.height / 2);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: true, transparent: true }));
      const h = (props.TextSize || 28) / 28 * 1.4; sp.scale.set(h * c.width / c.height, h, 1);
      return sp;
    }
    /* ViewportFrame: as partes dentro dele, vistas por uma câmera própria (um só renderizador escondido para todos) */
    let rendVp = null; const cacheVp = new Map();
    function viewportCanvas(n, w, h) {
      w = Math.max(16, Math.min(1024, w | 0)); h = Math.max(16, Math.min(1024, h | 0));
      try { if (!rendVp) { rendVp = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); rendVp.setPixelRatio(1); } } catch (e) { return null; }
      let e = cacheVp.get(n.id); if (!e) { e = { canvas: document.createElement('canvas') }; cacheVp.set(n.id, e); }
      const partes = []; const juntar = x => { for (const f of filhosDe(x)) { if (EH_PARTE(f.ClassName) || f.ClassName === '__Limb') partes.push(f); juntar(f); } }; juntar(n);
      const p = n.props, chave = JSON.stringify([p.CameraPosition, p.CameraFocus, p.FieldOfView, p.Ambient, partes.map(x => [x.id, x.props.Position, x.props.Size, x.props.Orientation, x.props.Color, x.props.Material, x.props.Shape, x.props.Transparency])]);
      if (e.chave !== chave) {
        e.chave = chave; const cena = new THREE.Scene();
        cena.add(new THREE.AmbientLight(p.Ambient || '#9aa3b5', 1.6)); const sol = new THREE.DirectionalLight('#ffffff', 2.2); sol.position.set(5, 10, 7); cena.add(sol);
        for (const x of partes) cena.add(criarMalha(x));
        const cam = new THREE.PerspectiveCamera(p.FieldOfView || 50, w / h, 0.1, 2000); cam.position.set(...(p.CameraPosition || [8, 6, 8])); cam.lookAt(...(p.CameraFocus || [0, 0, 0]));
        if (e.cena) e.cena.traverse(o => { if (o.material && o.material.dispose) o.material.dispose(); });
        e.cena = cena; e.cam = cam;
      }
      e.cam.aspect = w / h; e.cam.updateProjectionMatrix();
      rendVp.setSize(w, h, false); rendVp.setClearColor(0x000000, 0); rendVp.render(e.cena, e.cam);
      if (e.canvas.width !== w || e.canvas.height !== h) { e.canvas.width = w; e.canvas.height = h; }
      const g = e.canvas.getContext('2d'); g.clearRect(0, 0, w, h); g.drawImage(rendVp.domElement, 0, 0, w, h);
      return e.canvas;
    }
    /* BillboardGui (sprite que olha para a câmera) e SurfaceGui (placa colada numa face da parte).
       A interface de dentro é desenhada num canvas. parteTam = Size da parte (para a SurfaceGui). */
    const FACES = { Front: [[0, 0, -0.502], [0, Math.PI, 0]], Back: [[0, 0, 0.502], [0, 0, 0]], Top: [[0, 0.502, 0], [-Math.PI / 2, 0, 0]], Bottom: [[0, -0.502, 0], [Math.PI / 2, 0, 0]], Right: [[0.502, 0, 0], [0, Math.PI / 2, 0]], Left: [[-0.502, 0, 0], [0, -Math.PI / 2, 0]] };
    function superficieGui(gui, parteTam) {
      const p = gui.props, bill = gui.ClassName === 'BillboardGui', pps = bill ? 50 : Math.max(5, Math.min(200, p.PixelsPerStud || 50));
      let wS, hS;
      if (bill) { const t = p.Size || [4, 0, 2, 0]; wS = Math.max(0.1, t[0] + t[1] / 50); hS = Math.max(0.1, t[2] + t[3] / 50); }
      else { const [sx, sy, sz] = parteTam || [4, 4, 1], f = p.Face || 'Front'; [wS, hS] = f === 'Top' || f === 'Bottom' ? [sx, sz] : f === 'Left' || f === 'Right' ? [sz, sy] : [sx, sy]; }
      let W = Math.round(wS * pps), H = Math.round(hS * pps); const k = Math.min(1, 2048 / Math.max(W, H)); W = Math.max(8, Math.round(W * k)); H = Math.max(8, Math.round(H * k));
      const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
      let obj;
      if (bill) { obj = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: !p.AlwaysOnTop })); obj.scale.set(wS, hS, 1); }
      else { const f = FACES[p.Face] || FACES.Front; obj = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: !p.AlwaysOnTop, toneMapped: false })); obj.position.set(...f[0]); obj.rotation.set(...f[1]); }
      if (p.AlwaysOnTop) obj.renderOrder = 999;
      obj.userData.gui = gui.id;
      const desenhar = () => { g.clearRect(0, 0, W, H); const d = ASN.desenharGui(g, gui, W, H, { viewport: viewportCanvas }); tex.needsUpdate = true; return d; };
      const ent = { obj, desenhar, dinamico: false, bill, offset: p.StudsOffset || [0, 3, 0] };
      ent.dinamico = desenhar();
      return ent;
    }
    return { criarMalha, aplicar, material, spriteTexto, TEX, viewportCanvas, superficieGui, particulas };
  };

  /* ------------------------------------------------------------------ */
  /* Projetos de arquivos → HTML executável                              */
  /* ------------------------------------------------------------------ */
  const MIME = { html: 'text/html', htm: 'text/html', css: 'text/css', js: 'text/javascript', mjs: 'text/javascript', ts: 'text/javascript', tsx: 'text/javascript', jsx: 'text/javascript', json: 'application/json', txt: 'text/plain', md: 'text/markdown', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', ico: 'image/x-icon', mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', m4a: 'audio/mp4', mp4: 'video/mp4', webm: 'video/webm', woff: 'font/woff', woff2: 'font/woff2', ttf: 'font/ttf', otf: 'font/otf', glb: 'model/gltf-binary', gltf: 'model/gltf+json', lua: 'text/plain', py: 'text/plain', xml: 'application/xml', csv: 'text/csv', wasm: 'application/wasm' };
  ASN.MIME = MIME;
  ASN.extensao = p => (String(p).split('/').pop().match(/\.([^.]+)$/) || [, ''])[1].toLowerCase();
  ASN.ehTexto = p => /^(text\/|application\/(json|xml))/.test(MIME[ASN.extensao(p)] || 'text/plain') || ['lua', 'py', 'ts', 'tsx', 'jsx', 'svg', 'gltf', 'md'].includes(ASN.extensao(p)) || !MIME[ASN.extensao(p)];
  const b64utf8 = s => { const b = new TextEncoder().encode(s); let r = ''; for (let i = 0; i < b.length; i += 0x8000) r += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(r); };
  ASN.b64utf8 = b64utf8;
  ASN.resolverCaminho = function (base, ref) {
    ref = String(ref).split('#')[0].split('?')[0];
    if (!ref || /^([a-z][a-z0-9+.-]*:|\/\/)/i.test(ref)) return null;
    let partes = ref.startsWith('/') ? [] : (base ? base.split('/').slice(0, -1) : []);
    for (const p of ref.replace(/^\//, '').split('/')) { if (p === '..') partes.pop(); else if (p && p !== '.') partes.push(p); }
    return partes.join('/');
  };
  ASN.carregarScript = (src, global) => new Promise((ok, erro) => {
    if (global && window[global]) return ok(window[global]);
    const s = document.createElement('script'); s.src = src; s.onload = () => ok(global ? window[global] : true); s.onerror = () => erro(new Error('não carregou ' + src)); document.head.appendChild(s);
  });
  const BABEL = 'https://cdnjs.cloudflare.com/ajax/libs/babel-standalone/7.23.5/babel.min.js';
  const FENGARI = 'https://unpkg.com/fengari-web@0.1.4/dist/fengari-web.js';
  const PYODIDE = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js';
  Object.assign(ASN, { BABEL, FENGARI, PYODIDE });

  // Jogos feitos no Claude usam `await claude.use('room')` para o multiplayer automático
  // ("quem abre a página aparece no mesmo mundo"). Essa função só existe dentro do Claude;
  // na Arcádia o jogo caía em "Modo solo". Esta versão faz o mesmo com PeerJS: todo mundo
  // que abre o mesmo jogo cai na mesma sala pública (o primeiro vira anfitrião e repassa
  // as presenças; se ele sair, outro assume). Roda dentro do iframe do jogo: não usa nada
  // de fora desta função, porque ela vai para o jogo como texto.
  function salaDoClaude(chave) {
    if (window.claude && typeof window.claude.use === 'function') return;
    var PEERJS = 'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js', MAX_SALAS = 12, CAP = 16, SEM_SINAL = 8000;
    function hash(t) { var a = 0x811c9dc5, b = 0x1234567; for (var i = 0; i < t.length; i++) { var c = t.charCodeAt(i); a = Math.imul(a ^ c, 16777619) >>> 0; b = Math.imul(b ^ c, 2246822519) >>> 0; } return a.toString(36) + b.toString(36); }
    function carregar() {
      if (window.Peer) return Promise.resolve();
      return new Promise(function (ok, erro) { var s = document.createElement('script'); s.src = PEERJS; s.onload = function () { ok(); }; s.onerror = function () { erro(new Error('Sem internet para o multiplayer')); }; document.head.appendChild(s); });
    }
    function copiar(v) { try { var t = JSON.stringify(v === undefined ? null : v); return t && t.length <= 8000 ? JSON.parse(t) : null; } catch (e) { return null; } }
    var salas = {};
    function criarSala(nome) {
      var prefixo = 'arcadia-claude-v1-' + hash(chave + '|' + nome) + '-';
      var ouvintes = [], ouvErro = [], peer = null, conn = null, souHost = false, ligado = false, fechado = false;
      var geracao = 0, timer = null, timerHb = null, sujo = false, ultHost = 0, minha = null;
      var outros = new Map(); // id → { presence, ult, c }
      function eu() { return peer && peer.id ? peer.id : 'eu'; }
      function lista() {
        var l = [{ peer: eu(), sameTab: true, self: true, presence: minha }];
        outros.forEach(function (v, k) { l.push({ peer: k, sameTab: false, self: false, presence: v.presence }); });
        return l;
      }
      function avisar() { var ch = { peers: lista() }; ouvintes.slice().forEach(function (f) { try { f(ch); } catch (e) { console.error(e); } }); }
      function erro(e) { ouvErro.slice().forEach(function (f) { try { f(e); } catch (x) { console.error(x); } }); }
      function enviar(c, m) { if (c && c.open) try { c.send(m); } catch (e) {} }
      function pacote() { var l = [[eu(), minha]]; outros.forEach(function (v, k) { l.push([k, v.presence]); }); return { t: 'l', l: l }; }
      function todos(m) { outros.forEach(function (v) { enviar(v.c, m); }); }
      function limpar() {
        clearInterval(timer); clearInterval(timerHb); timer = timerHb = null;
        var c = conn, p = peer; conn = null; peer = null;
        try { c && c.close(); } catch (e) {} try { p && p.destroy(); } catch (e) {}
        var tinha = outros.size; outros.clear(); souHost = false; ligado = false;
        if (tinha) avisar();
      }
      function procurar(n) {
        if (fechado) return;
        var g = ++geracao;
        if (n > MAX_SALAS) { erro(new Error('Salas cheias')); setTimeout(function () { if (g === geracao) procurar(1); }, 8000); return; }
        var p, resolvido = false;
        try { p = new Peer(prefixo + n, { debug: 0 }); } catch (e) { erro(e); return; }
        p.on('open', function () { if (resolvido || g !== geracao) return; resolvido = true; virarHost(p); });
        p.on('error', function (e) {
          if (resolvido) return; resolvido = true; try { p.destroy(); } catch (x) {}
          if (g !== geracao) return;
          if (e.type === 'unavailable-id') entrar(n);
          else { erro(e); setTimeout(function () { if (g === geracao) procurar(1); }, 8000); }
        });
      }
      var reconectando = false;
      function reconectar() {
        if (fechado || reconectando) return; reconectando = true; geracao++; limpar();
        setTimeout(function () { reconectando = false; procurar(1); }, 300 + Math.random() * 1500); // evita que todos tentem virar anfitrião juntos
      }
      function virarHost(p) {
        peer = p; souHost = true; ligado = true; avisar();
        p.on('connection', function (c) {
          c.on('data', function (d) {
            if (!d || typeof d !== 'object') return;
            var o = outros.get(c.peer);
            if (d.t === 'oi') {
              if (!o && outros.size + 1 >= CAP) { enviar(c, { t: 'cheio' }); setTimeout(function () { try { c.close(); } catch (e) {} }, 500); return; }
              if (!o) { o = { presence: null, ult: Date.now(), c: c }; outros.set(c.peer, o); }
              o.c = c; o.ult = Date.now(); enviar(c, pacote()); sujo = true; avisar(); return;
            }
            if (!o || o.c !== c) return;
            o.ult = Date.now();
            if (d.t === 'p') { o.presence = copiar(d.d); sujo = true; avisar(); }
          });
          var saiu = function () { var o = outros.get(c.peer); if (o && o.c === c) { outros.delete(c.peer); sujo = true; avisar(); } };
          c.on('close', saiu); c.on('error', saiu);
        });
        p.on('disconnected', function () { try { p.reconnect(); } catch (e) {} }); // perdeu só o servidor de sinalização: as conexões continuam
        p.on('error', function (e) { if (e && e.type === 'unavailable-id') reconectar(); }); // outro pegou o endereço enquanto estávamos fora
        timer = setInterval(function () { if (sujo && outros.size) { sujo = false; todos(pacote()); } }, 100);
        timerHb = setInterval(function () {
          var agora = Date.now(), mudou = false;
          outros.forEach(function (o, k) { if (agora - o.ult > SEM_SINAL) { try { o.c.close(); } catch (e) {} outros.delete(k); mudou = true; } });
          if (mudou) avisar();
          if (outros.size) todos(pacote());
        }, 1000);
      }
      function entrar(n) {
        var g = geracao, entrou = false;
        var p = new Peer({ debug: 0 }); peer = p;
        var desistir = function (prox) { if (g !== geracao) return; geracao++; try { p.destroy(); } catch (e) {} peer = null; conn = null; procurar(prox); };
        var limite = setTimeout(function () { if (!entrou) desistir(n + 1); }, 9000); // anfitrião não responde: tenta a próxima sala
        p.on('open', function () {
          if (g !== geracao) return;
          var c = p.connect(prefixo + n, { reliable: true }); conn = c;
          c.on('open', function () { enviar(c, { t: 'oi' }); if (minha !== null) enviar(c, { t: 'p', d: minha }); });
          c.on('data', function (d) {
            if (!d || typeof d !== 'object' || conn !== c) return;
            ultHost = Date.now();
            if (d.t === 'cheio') { clearTimeout(limite); desistir(n + 1); return; }
            if (d.t !== 'l' || !Array.isArray(d.l)) return;
            if (!entrou) {
              entrou = true; ligado = true; clearTimeout(limite);
              timerHb = setInterval(function () { if (conn !== c) return; if (Date.now() - ultHost > SEM_SINAL) reconectar(); else enviar(c, { t: 'hb' }); }, 1000);
            }
            var vistos = {};
            d.l.forEach(function (x) { if (!Array.isArray(x) || typeof x[0] !== 'string' || x[0] === p.id) return; vistos[x[0]] = 1; var o = outros.get(x[0]); if (!o) outros.set(x[0], o = { presence: null, ult: 0, c: null }); o.presence = x[1]; o.ult = Date.now(); });
            outros.forEach(function (o, k) { if (!vistos[k]) outros.delete(k); });
            avisar();
          });
          c.on('close', function () { if (conn !== c) return; if (entrou) reconectar(); else { clearTimeout(limite); desistir(n); } });
          c.on('error', function () { if (conn === c && !entrou) { clearTimeout(limite); desistir(n); } });
        });
        p.on('error', function (e) {
          if (peer !== p) return;
          if (!entrou) { clearTimeout(limite); desistir(e.type === 'peer-unavailable' ? 1 : n); } // anfitrião sumiu: tenta assumir a sala
          else if (e.type === 'peer-unavailable') reconectar();
        });
      }
      var sala = {
        onPeers: function (f, fe) {
          if (typeof f === 'function') { ouvintes.push(f); setTimeout(function () { if (ouvintes.indexOf(f) >= 0) try { f({ peers: lista() }); } catch (e) { console.error(e); } }, 0); }
          if (typeof fe === 'function') ouvErro.push(fe);
          return function () { var i = ouvintes.indexOf(f); if (i >= 0) ouvintes.splice(i, 1); i = ouvErro.indexOf(fe); if (i >= 0) ouvErro.splice(i, 1); };
        },
        presence: function (v) {
          minha = copiar(v);
          if (souHost) sujo = true; else enviar(conn, { t: 'p', d: minha });
          return Promise.resolve();
        },
        peers: function () { return lista(); },
        connected: function () { return ligado; },
        leave: function () { fechado = true; geracao++; limpar(); delete salas[nome]; },
      };
      addEventListener('pagehide', function () { fechado = true; geracao++; limpar(); });
      procurar(1);
      return sala;
    }
    window.claude = window.claude || {};
    window.claude.use = function (nome) {
      if (nome !== 'room') return Promise.reject(new Error('claude.use("' + nome + '") não existe na Arcádia'));
      return carregar().then(function () { return salas[nome] || (salas[nome] = criarSala(nome)); });
    };
  }

  /* ------------------------------------------------------------------ */
  /* Arcadia: os jogos perguntam se quem joga tem um plano ou um selo     */
  /*   JavaScript / TypeScript:  Arcadia.temPlano("pro"), Arcadia.temSelo("verificado")
       Lua (cenas):              Arcadia.temPlano("pro")
       Lua (arquivos, fengari):  js.global.Arcadia:temPlano("pro")
       Python (Pyodide):         from js import Arcadia; Arcadia.temPlano("pro")
       CSS:                      .plano-pro, .plano-promax, .plano-devpro, .plano-devpromax,
                                 .plano-gratis, .selo-verificado, .selo-pro ... (no <html>)
     Planos: "pro", "promax", "devpro", "devpromax" (Pro Max conta como Pro; Developer Pro Max
     conta como Developer Pro; o dono tem todos). "gratis" = sem plano nenhum.             */
  /* ------------------------------------------------------------------ */
  function fabricaArcadia(info) {
    info = info || {};
    var planos = (info.planos || []).map(String), selos = (info.selos || []).map(function (s) { return String(s).split(':')[0]; }), dono = !!info.dono;
    var FAM = { pro: ['pro', 'promax'], devpro: ['devpro', 'devpromax'] };
    var nome = function (p) { return String(p || '').toLowerCase().replace(/developer/g, 'dev').replace(/[\s_-]/g, ''); };
    var api = {
      logado: !!info.logado, nome: String(info.nome || ''), dono: dono, planos: planos.slice(), selos: selos.slice(),
      temPlano: function (p) { p = nome(p); if (p === 'gratis' || p === 'free' || p === 'nenhum') return !dono && !planos.length; if (dono) return true; return (FAM[p] || [p]).some(function (x) { return planos.indexOf(x) >= 0; }); },
      temSelo: function (s) { return selos.indexOf(nome(s)) >= 0; },
      semPlano: function () { return !dono && !planos.length; },
    };
    api.classes = ['plano-' + (dono || planos.length ? 'pago' : 'gratis')].concat(dono ? ['arcadia-dono', 'plano-pro', 'plano-promax', 'plano-devpro', 'plano-devpromax'] : [])
      .concat(planos.map(function (p) { return 'plano-' + p; })).concat(planos.indexOf('promax') >= 0 ? ['plano-pro'] : []).concat(planos.indexOf('devpromax') >= 0 ? ['plano-devpro'] : [])
      .concat(selos.map(function (s) { return 'selo-' + s; }));
    return api;
  }
  ASN.arcadiaApi = info => { const a = fabricaArcadia(info); return Object.freeze(a); };
  // vai no começo do HTML dos projetos de arquivos: cria window.Arcadia, põe as classes no <html> e avisa quando alguém mexe no jogo
  ASN.arcadiaScript = info => `<script>(function(){var a=(${fabricaArcadia.toString()})(${JSON.stringify(info || {}).replace(/</g, '\\u003c')});try{Object.defineProperty(window,'Arcadia',{value:Object.freeze(a),configurable:false})}catch(e){window.Arcadia=a}try{document.documentElement.classList.add.apply(document.documentElement.classList,a.classes)}catch(e){}var u=0;function at(){var t=Date.now();if(t-u<15000)return;u=t;try{parent.postMessage({fonte:'as-jogo',tipo:'atividade'},'*')}catch(e){}}['pointerdown','keydown','touchstart','wheel'].forEach(function(n){addEventListener(n,at,true)})})();<\/script>`;
  ASN.construirHTML = async function (proj, avisar = () => {}, opcoes = {}) {
    const arqs = proj.arquivos || {};
    const nomes = Object.keys(arqs);
    let entrada = proj.entrada && arqs[proj.entrada] ? proj.entrada : (nomes.find(n => /(^|\/)index\.html?$/i.test(n)) || nomes.find(n => /\.html?$/i.test(n)));
    let htmlBase;
    if (!entrada) {
      const principal = ['main.py', 'main.lua', 'main.js', 'main.ts', 'jogo.py', 'jogo.lua', 'jogo.js'].find(n => arqs[n]) || nomes.find(n => /\.(py|lua|js|ts)$/.test(n));
      if (!principal) return '<!doctype html><meta charset="utf-8"><body style="font-family:sans-serif;background:#111;color:#ddd;padding:30px"><h2>Projeto vazio</h2><p>Crie um arquivo <b>index.html</b> (ou main.py, main.lua, main.js).</p>';
      const ext = ASN.extensao(principal);
      const tag = ext === 'py' ? `<script type="text/python" src="${principal}"></script>` : ext === 'lua' ? `<script type="application/lua" src="${principal}"></script>` : `<script type="module" src="${principal}"></script>`;
      htmlBase = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;background:#111;color:#eee;font-family:system-ui}canvas{display:block}</style></head><body><canvas id="tela" width="800" height="600"></canvas>${tag}</body></html>`;
      entrada = '__gerado.html';
    }
    const precisaBabel = nomes.some(n => /\.(ts|tsx|jsx)$/.test(n));
    if (precisaBabel) { avisar('Compilando TypeScript/JSX…'); await ASN.carregarScript(BABEL, 'Babel'); }
    const memo = {}, montando = new Set();
    const dataDe = (caminho) => {
      if (memo[caminho]) return memo[caminho];
      const a = arqs[caminho]; if (!a) return null;
      const ext = ASN.extensao(caminho), mime = MIME[ext] || 'text/plain';
      if (a.b64) return (memo[caminho] = `data:${mime};base64,${a.conteudo}`);
      let txt = a.conteudo || '';
      if (montando.has(caminho)) return 'data:text/javascript;base64,' + b64utf8('/* import circular: ' + caminho + ' */');
      montando.add(caminho);
      try {
        if (['ts', 'tsx', 'jsx'].includes(ext) && window.Babel) {
          const presets = [['typescript', { allExtensions: true, isTSX: ext !== 'ts' }]]; if (ext !== 'ts') presets.push('react');
          txt = window.Babel.transform(txt, { presets, filename: caminho, sourceType: 'module' }).code;
        }
        if (['js', 'mjs', 'ts', 'tsx', 'jsx'].includes(ext)) txt = reescreverImports(txt, caminho);
        if (ext === 'css') txt = reescreverCss(txt, caminho);
      } catch (e) { txt = `console.error(${JSON.stringify('Erro ao compilar ' + caminho + ': ' + e.message)})`; }
      montando.delete(caminho);
      return (memo[caminho] = `data:${mime};charset=utf-8;base64,${b64utf8(txt)}`);
    };
    const trocar = (base, ref) => { const c = ASN.resolverCaminho(base, ref); if (c === null) return null; return arqs[c] ? dataDe(c) : null; };
    function reescreverImports(txt, base) {
      return txt.replace(/(\bimport\s+(?:[\w*{}\s,$]+\s+from\s+)?|\bexport\s+(?:[\w*{}\s,$]+\s+from\s+)|\bimport\s*\(\s*)(['"])([^'"]+)\2/g, (m, pre, q, spec) => {
        if (!/^(\.{1,2}\/|\/)/.test(spec)) return m;
        const d = trocar(base, spec); return d ? pre + q + d + q : m;
      });
    }
    function reescreverCss(txt, base) { return txt.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (m, q, ref) => { const d = trocar(base, ref); return d ? `url("${d}")` : m; }); }
    let html = htmlBase || (arqs[entrada].conteudo || '');
    html = html.replace(/(<(?:script|img|audio|video|source|link|iframe|embed|track|input)\b[^>]*?\s(?:src|href|poster))\s*=\s*(['"])([^'"]+)\2/gi, (m, pre, q, ref) => { const d = trocar(entrada, ref); return d ? `${pre}=${q}${d}${q}` : m; });
    html = html.replace(/(<style[^>]*>)([\s\S]*?)(<\/style>)/gi, (m, a, css, b) => a + reescreverCss(css, entrada) + b);
    html = html.replace(/(<script\b(?![^>]*\bsrc=)[^>]*type=["']module["'][^>]*>)([\s\S]*?)(<\/script>)/gi, (m, a, js, b) => a + reescreverImports(js, entrada) + b);
    // TypeScript em <script lang="ts"> / type="text/typescript"
    if (window.Babel) html = html.replace(/<script\b([^>]*)(?:type=["']text\/(?:typescript|babel|jsx)["']|lang=["']tsx?["'])([^>]*)>([\s\S]*?)<\/script>/gi, (m, a, b, code) => { try { return `<script type="module"${a}${b}>${window.Babel.transform(code, { presets: [['typescript', { allExtensions: true, isTSX: true }], 'react'], filename: 'inline.tsx' }).code}</script>`; } catch (e) { return `<script>console.error(${JSON.stringify(e.message)})</script>`; } });
    const mapa = {}; for (const n of nomes) if (!/\.html?$/.test(n)) mapa[n] = null;
    const usaLua = /type=["']application\/lua["']/i.test(html), usaPy = /type=["']text\/python["']/i.test(html);
    const mapaJs = JSON.stringify(Object.fromEntries(nomes.filter(n => !/\.html?$/.test(n)).map(n => [n, dataDe(n)])));
    const shim = `<script>(function(){
  var M=${mapaJs};
  function enviar(nivel,args){try{parent.postMessage({fonte:'as-preview',tipo:'log',nivel:nivel,texto:Array.prototype.map.call(args,function(a){try{return typeof a==='object'?JSON.stringify(a):String(a)}catch(e){return String(a)}}).join(' ')},'*')}catch(e){}}
  ['log','info','warn','error'].forEach(function(n){var o=console[n];console[n]=function(){enviar(n,arguments);o.apply(console,arguments)}});
  window.addEventListener('error',function(e){enviar('error',[(e.message||'Erro')+(e.lineno?' (linha '+e.lineno+')':'')])});
  window.addEventListener('unhandledrejection',function(e){enviar('error',['Promise: '+(e.reason&&e.reason.message||e.reason)])});
  function mapear(u){if(typeof u!=='string')return u;if(/^([a-z][a-z0-9+.-]*:|\\/\\/)/i.test(u))return u;var p=u.split('?')[0].split('#')[0].replace(/^\\.\\//,'').replace(/^\\//,'');return M[p]||u}
  window.__mapearArquivo=mapear;
  var f=window.fetch;window.fetch=function(u,o){return f.call(this,typeof u==='string'?mapear(u):u,o)};
  var xo=XMLHttpRequest.prototype.open;XMLHttpRequest.prototype.open=function(m,u){arguments[1]=mapear(u);return xo.apply(this,arguments)};
  [HTMLImageElement,HTMLMediaElement,HTMLScriptElement,HTMLSourceElement].forEach(function(C){var d=Object.getOwnPropertyDescriptor(C.prototype,'src');if(d&&d.set)Object.defineProperty(C.prototype,'src',{get:d.get,set:function(v){d.set.call(this,mapear(v))},configurable:true})});
  var A=window.Audio;if(A){window.Audio=function(u){var a=new A();if(u)a.src=mapear(u);return a};window.Audio.prototype=A.prototype}
  // celular: segurar o dedo num botão do jogo (acelerar, frear, virar) abria o menu de toque longo ou selecionava o texto,
  // e o navegador cancelava o toque no meio. Bloqueia isso fora de campos de texto e links.
  document.addEventListener('contextmenu',function(e){var t=e.target;if(t&&t.closest&&t.closest('input,textarea,select,[contenteditable],a[href]'))return;e.preventDefault()},true);
  (function(){var st=document.createElement('style');st.textContent='html,body{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}input,textarea,select,[contenteditable]{-webkit-user-select:text;user-select:text;-webkit-touch-callout:default}';var r=document.head||document.documentElement;if(r)r.appendChild(st);else document.addEventListener('DOMContentLoaded',function(){document.head.appendChild(st)})})();
  try{Object.defineProperty(window,'localStorage',{value:(function(){var s={};return{getItem:function(k){return k in s?s[k]:null},setItem:function(k,v){s[k]=String(v)},removeItem:function(k){delete s[k]},clear:function(){s={}},key:function(i){return Object.keys(s)[i]||null},get length(){return Object.keys(s).length}}})()})}catch(e){}
})();<\/script>`;
    const extraFim = (usaLua ? `<script src="${FENGARI}"><\/script>` : '') + (usaPy ? `<script src="${PYODIDE}"><\/script><script>(async function(){try{console.log('🐍 carregando Python (Pyodide)…');var py=await loadPyodide();py.setStdout({batched:function(s){console.log(s)}});py.setStderr({batched:function(s){console.error(s)}});var els=document.querySelectorAll('script[type="text/python"]');for(var i=0;i<els.length;i++){var el=els[i];var code=el.getAttribute('src')?await (await fetch(el.getAttribute('src'))).text():el.textContent;await py.runPythonAsync(code)}}catch(e){console.error(String(e))}})()<\/script>` : '');
    // multiplayer automático dos jogos feitos no Claude (ver salaDoClaude acima)
    const sala = /\bclaude\.use\s*\(/.test(html) ? `<script>(${salaDoClaude.toString()})(${JSON.stringify(String(proj.id || proj.nome || 'jogo')).replace(/</g, '\\u003c')});<\/script>` : '';
    const infoArc = opcoes.arcadia || (window.ArcadiaConta && ArcadiaConta.infoJogo ? ArcadiaConta.infoJogo() : {});
    const arc = ASN.arcadiaScript(infoArc);
    if (/<head[^>]*>/i.test(html)) html = html.replace(/<head[^>]*>/i, m => m + '<meta charset="utf-8">' + arc + shim + sala);
    else html = arc + shim + sala + html;
    if (extraFim) html = /<\/body>/i.test(html) ? html.replace(/<\/body>/i, extraFim + '</body>') : html + extraFim;
    return html;
  };

  /* ------------------------------------------------------------------ */
  /* Compactar projeto para link (#p=…)                                  */
  /* ------------------------------------------------------------------ */
  ASN.compactar = async function (obj) {
    const bytes = new TextEncoder().encode(JSON.stringify(obj));
    const cs = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
    const buf = new Uint8Array(await new Response(cs).arrayBuffer());
    let s = ''; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };
  ASN.descompactar = async function (txt) {
    const b = atob(txt.replace(/-/g, '+').replace(/_/g, '/')); const buf = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) buf[i] = b.charCodeAt(i);
    const ds = new Blob([buf]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return JSON.parse(await new Response(ds).text());
  };

  /* ------------------------------------------------------------------ */
  /* Banco local (IndexedDB) — compartilhado entre Studio e plataforma   */
  /* ------------------------------------------------------------------ */
  let dbp = null;
  ASN.db = function () {
    if (dbp) return dbp;
    dbp = new Promise((ok, erro) => {
      const r = indexedDB.open('arcadia-studio', 1);
      r.onupgradeneeded = () => { const d = r.result; if (!d.objectStoreNames.contains('projetos')) d.createObjectStore('projetos', { keyPath: 'id' }); if (!d.objectStoreNames.contains('publicados')) d.createObjectStore('publicados', { keyPath: 'id' }); };
      r.onsuccess = () => ok(r.result); r.onerror = () => erro(r.error);
    });
    return dbp;
  };
  const tx = async (loja, modo, fn) => { const d = await ASN.db(); return new Promise((ok, erro) => { const t = d.transaction(loja, modo), s = t.objectStore(loja); const r = fn(s); t.oncomplete = () => ok(r && r.result); t.onerror = () => erro(t.error); }); };
  ASN.salvarDb = (loja, obj) => tx(loja, 'readwrite', s => s.put(obj));
  ASN.lerDb = (loja, id) => tx(loja, 'readonly', s => s.get(id));
  ASN.listarDb = (loja) => tx(loja, 'readonly', s => s.getAll());
  ASN.apagarDb = (loja, id) => tx(loja, 'readwrite', s => s.delete(id));
})();
