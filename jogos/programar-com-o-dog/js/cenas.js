/* Cenários das lições, feitos com as mesmas peças que a pessoa vai usar no Studio */
window.CENAS = (() => {
  let n = 0;
  const no = (ClassName, Name, props = {}, children = []) => ({ id: 'c' + (++n), ClassName, Name, props: { ...JSON.parse(JSON.stringify(((window.FATOS.classes[ClassName] || {}).props) || {})), ...props }, children });
  const P = (Name, Position, Size, Color, x = {}, filhos = []) => no('Part', Name, { Position, Size, Color, Material: 'SmoothPlastic', ...x }, filhos);
  const luz = (Color = '#ffd9a0', Brightness = 2, Range = 18) => no('PointLight', 'Luz', { Color, Brightness, Range });
  const texto = (Text, x = {}) => no('BillboardText', 'Texto', { Text, TextSize: 40, StudsOffset: [0, 0, 0], ...x });
  const modelo = (Name, filhos) => no('Model', Name, {}, filhos);
  const TINTA = { tomate: '#ff6a4d', lampada: '#ffd166', agua: '#36b5a6', rosa: '#ff8fab', creme: '#fff1d6', noite: '#1d4a52', madeira: '#8a5a3c', ferro: '#7f9aa0', grama: '#6fae86', chao: '#f0d3a6' };

  const poste = (x, z, i = '') => modelo('Poste' + i, [P('Haste', [x, 5, z], [0.5, 10, 0.5], TINTA.ferro, { Material: 'Metal' }), P('Lampada', [x, 10.4, z], [1.4, 1.4, 1.4], TINTA.lampada, { Shape: 'Ball', Material: 'Neon', CanCollide: false }, [luz()])]);
  const arvore = (x, z, k = 1) => modelo('Arvore', [P('Tronco', [x, 3 * k, z], [1.3 * k, 6 * k, 1.3 * k], '#6b4632', { Material: 'Wood' }), P('Copa', [x, 8 * k, z], [7 * k, 6.5 * k, 7 * k], '#3a9a76', { Shape: 'Ball' }), P('Copa2', [x + 1.8 * k, 10.4 * k, z - 0.6], [4.6 * k, 4.4 * k, 4.6 * k], '#4db38a', { Shape: 'Ball' })]);
  const cerca = (x1, x2, z, nome = 'Cerca') => { const f = [P('Ripa', [(x1 + x2) / 2, 2.4, z], [Math.abs(x2 - x1), 0.4, 0.3], TINTA.creme), P('Ripa', [(x1 + x2) / 2, 1.2, z], [Math.abs(x2 - x1), 0.4, 0.3], TINTA.creme)]; for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x += 3) f.push(P('Mourao', [x, 1.6, z], [0.5, 3.2, 0.5], TINTA.tomate)); return modelo(nome, f); };
  const varal = (x1, x2, y, z, k = 8) => modelo('Varal', Array.from({ length: k }, (_, i) => { const t = (i + 0.5) / k; return P('Lampadinha', [x1 + (x2 - x1) * t, y - Math.sin(t * Math.PI) * 1.6, z], [0.6, 0.6, 0.6], [TINTA.lampada, TINTA.tomate, TINTA.agua, TINTA.rosa][i % 4], { Shape: 'Ball', Material: 'Neon', CanCollide: false, CastShadow: false }); }));

  // silhueta do parque lá no fundo: roda-gigante, tendas e bandeirinhas
  function fundo() {
    const f = [], cx = -34, cy = 25, r = 17, z = -84, t1 = '#e58f86', t2 = '#d97f83';
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; f.push(P('Cabine', [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z], [3, 3, 2], i % 2 ? t1 : TINTA.lampada, { CastShadow: false, CanCollide: false })); if (i < 6) f.push(P('Raio', [cx, cy, z], [r * 2, 0.5, 0.5], t2, { Orientation: [0, 0, i * 30], CastShadow: false, CanCollide: false })); }
    f.push(P('PeA', [cx - 5, 12, z - 1], [1, 26, 1], t2, { Orientation: [0, 0, -22], CastShadow: false }), P('PeB', [cx + 5, 12, z - 1], [1, 26, 1], t2, { Orientation: [0, 0, 22], CastShadow: false }));
    const tenda = (x, z, c, k) => { f.push(P('Tenda', [x, 4 * k, z], [14 * k, 8 * k, 10 * k], TINTA.creme, { CastShadow: false })); f.push(P('TetoA', [x - 3.5 * k, 10 * k, z], [10 * k, 4 * k, 7 * k], c, { Shape: 'Wedge', Orientation: [0, 90, 0], CastShadow: false }), P('TetoB', [x + 3.5 * k, 10 * k, z], [10 * k, 4 * k, 7 * k], c, { Shape: 'Wedge', Orientation: [0, -90, 0], CastShadow: false })); };
    tenda(32, -80, TINTA.tomate, 1.4); tenda(56, -74, TINTA.agua, 1.1); tenda(-66, -70, TINTA.rosa, 1.2);
    return modelo('Fundo', f);
  }

  // chão, caminho, árvores e luz de fim de tarde: o começo de quase toda lição
  function base(pecas = [], x = {}) {
    const z0 = x.nasce || [0, 0.2, 9];
    const ws = no('Workspace', 'Workspace', { Gravity: 196.2 }, [
      ...pecas,
      no('SpawnLocation', 'Nascer', { Position: z0, Size: [5, 0.3, 5], Color: TINTA.creme, Transparency: 1, CanCollide: false }),
      no('Folder', 'Cenario', {}, [P('Chao', [0, -1, -20], [180, 2, 160], TINTA.grama, x.vestido ? { Transparency: 1, CastShadow: false } : {}), ...(x.semCaminho ? [] : [P('Caminho', [0, 0.05, -20], [12, 0.2, 100], TINTA.chao, { CastShadow: false })]), ...(x.enfeite || []),
        ...(x.semFundo ? [] : [fundo()]), ...(x.semArvores ? [] : [arvore(-22, -22, 1.2), arvore(21, -28, 1.35), arvore(-27, -44, 1.5), arvore(30, -50, 1.4), arvore(-20, 4), arvore(23, 0, 1.1)])]),
    ]);
    return no('DataModel', 'Jogo', {}, [ws, no('Players', 'Players', {}, x.jogadores || []),
      no('Lighting', 'Lighting', { ClockTime: 15.6, Brightness: 2.5, ExposureCompensation: 0.25, SkyColor: '#ffb99a', Ambient: '#cfd6f0', FogColor: '#ffc7a6', FogStart: 60, FogEnd: 330, ...(x.luz || {}) }, x.efeitos || []),
      no('ReplicatedStorage', 'ReplicatedStorage', {}, x.guardado || []), no('ServerScriptService', 'ServerScriptService', {}, x.scripts || []), no('StarterGui', 'StarterGui', {}, x.telas || []), no('SoundService', 'SoundService')]);
  }
  const C = { no, P, luz, texto, modelo, TINTA, poste, arvore, cerca, varal, base };

  /* ---------- Portão ---------- */
  // o parque à volta é modelado (arte/portao) e tem a luz gravada; aqui ficam só as peças que a pessoa mexe e as paredes invisíveis
  const muro = (n, p, s) => P(n, p, s, TINTA.creme, { Transparency: 1, CastShadow: false });
  const portao = (x = {}) => { const d = base([
    P('PilarE', [-8, 6, -12], [2.4, 12, 2.4], x.pilar || '#b5452f'), P('PilarD', [8, 6, -12], [2.4, 12, 2.4], x.pilar || '#b5452f'),
    P('BolaE', [-8, 13.3, -12], [2.3, 2.3, 2.3], '#d8cfb6', { Shape: 'Ball' }), P('BolaD', [8, 13.3, -12], [2.3, 2.3, 2.3], '#d8cfb6', { Shape: 'Ball' }),
    P('Placa', [0, 13, -12], [13, 4.4, 0.8], x.placa || '#a9b8b8', {}, x.letreiro === false ? [] : [texto(x.texto || 'FECHADO', { StudsOffset: [0, 0, 1.2], TextSize: 46, TextColor3: '#ffffff' })]),
    P('Barra', [0, 3, -12], [13.4, 1.2, 0.8], TINTA.creme), ...(x.mais || []),
  ], { ...x, semCaminho: true, semFundo: true, semArvores: true, vestido: true, luz: { ClockTime: 19, ExposureCompensation: 0.15, FogStart: 900, FogEnd: 3000 },
    enfeite: [muro('MuroE', [-31, 4, -12.4], [43, 8, 1.2]), muro('MuroD', [31, 4, -12.4], [43, 8, 1.2]), muro('Bilheteria', [-13.4, 4, -8.2], [6.6, 8, 5.4]), muro('Pipoqueiro', [9.9, 3, -5], [4.6, 6, 3]), muro('Poste', [13.3, 8, -9.6], [1.4, 16, 1.4]), muro('LadoE', [-46, 6, -10], [1, 12, 100]), muro('LadoD', [46, 6, -10], [1, 12, 100]), muro('Atras', [0, 6, 34], [94, 12, 1]), muro('Fim', [0, 6, -36], [94, 12, 1]), ...(x.enfeite || [])] });
    d.cenario = 'portao'; return d; };
  C.portao = portao;

  /* ---------- Praça ---------- */
  // onde ficam os brinquedos: o calçamento, as barracas e as casas são modelados (arte/praca); quem dá o lado para onde se olha é a parada
  C.praca = (pecas = [], x = {}) => { const d = base(pecas, { ...x, semCaminho: true, semFundo: true, semArvores: true, vestido: true, luz: { ClockTime: 19, ExposureCompensation: 0.15, FogStart: 900, FogEnd: 3000 },
    enfeite: [muro('LadoE', [-27.5, 6, -8], [1, 12, 56]), muro('LadoD', [27.5, 6, -8], [1, 12, 56]), muro('Atras', [0, 6, 19.5], [56, 12, 1]), muro('FrenteE', [-17, 6, -35.5], [22, 12, 1]), muro('FrenteD', [17, 6, -35.5], [22, 12, 1]), muro('RuaE', [-6.8, 6, -47], [1, 12, 23]), muro('RuaD', [6.8, 6, -47], [1, 12, 23]), muro('Fim', [0, 6, -58], [14, 12, 1]), ...(x.enfeite || [])] });
    d.cenario = 'praca'; return d; };
  // trem-fantasma: um túnel fechado (arte/tunel)
  C.tunel = (pecas = [], x = {}) => { const d = base(pecas, { ...x, semCaminho: true, semFundo: true, semArvores: true, vestido: true, luz: { ClockTime: 0, ExposureCompensation: 0.15, FogStart: 900, FogEnd: 3000 }, enfeite: [muro('Atras', [0, 6, 27], [24, 12, 1]), muro('LadoE', [-11.3, 6, 10], [1, 12, 34]), muro('LadoD', [11.3, 6, 10], [1, 12, 34]), muro('Fim', [0, 6, -40.4], [24, 12, 1]), ...(x.enfeite || [])] }); d.cenario = 'tunel'; return d; };
  C.LADO = { carrossel: 0, alvo: 1, roda: 2, espelhos: 1, trem: 3, bate: 2 };
  return C;
})();
